"""
從教會 YouTube 頻道公開的「YYYY主日禮拜」播放清單，整理出每個主日的直播影片
存成 js/livestreams.js，週報頁會在每一期下方放對應的直播

    python tools/fetch-livestreams.py

- 影片標題要有日期，例如「華語禮拜LIVE直播 | 中壢長老教會 | 2026.11.29」
- 依標題分成 華語／台語／合場（聯合）禮拜
- 已記錄的影片會保留（播放清單網頁一次只列 100 部，舊的不會因此消失）
- 只讀公開網頁，不需要帳號或金鑰；GitHub Actions 每次部署時自動執行
"""
import html, json, os, re, urllib.request

CHANNEL = 'UCh0NKtcg5sdtNdFpf2KW4Fw'
MIN_YEAR = 2026                                     # 和週報一樣從這一年開始
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'js', 'livestreams.js')
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36',
      'Accept-Language': 'zh-TW'}


def initial_data(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        page = r.read().decode('utf-8', 'replace')
    return json.loads(re.search(r'var ytInitialData = (\{.*?\});</script>', page).group(1))


def lockups(o, out):
    """找出網頁資料裡所有的 (類型, id, 標題)"""
    if isinstance(o, dict):
        if 'lockupViewModel' in o:
            v = o['lockupViewModel']
            out.append((v.get('contentType', ''), v.get('contentId'),
                        v['metadata']['lockupMetadataViewModel']['title']['content']))
        if 'playlistVideoRenderer' in o:
            v = o['playlistVideoRenderer']
            out.append(('LOCKUP_CONTENT_TYPE_VIDEO', v['videoId'], ''.join(r['text'] for r in v['title']['runs'])))
        for x in o.values():
            lockups(x, out)
    elif isinstance(o, list):
        for x in o:
            lockups(x, out)
    return out


def kind(title):
    for k in ('華語', '台語'):
        if k + '禮拜' in title:
            return k
    if re.search(r'合場|聯合|合併', title):
        return '聯合'
    return None


def main():
    data = {}
    if os.path.exists(OUT):
        m = re.search(r'=\s*(\{.*\});', open(OUT, encoding='utf-8').read(), re.S)
        if m:
            data = json.loads(m.group(1))
    lists = [(i, t) for c, i, t in lockups(initial_data(f'https://www.youtube.com/channel/{CHANNEL}/playlists'), [])
             if 'PLAYLIST' in c and re.fullmatch(r'(\d{4})主日禮拜', t.strip()) and int(t[:4]) >= MIN_YEAR]
    found = 0
    for pid, name in lists:
        for c, vid, title in lockups(initial_data(f'https://www.youtube.com/playlist?list={pid}'), []):
            title = html.unescape(title)
            m = re.search(r'(\d{4})\.(\d{1,2})\.(\d{1,2})\s*$', title)
            k = kind(title)
            if 'VIDEO' not in c or not m or not k or '禱告會' in title:
                continue
            day = f'{int(m.group(1)):04d}-{int(m.group(2)):02d}-{int(m.group(3)):02d}'
            t = re.match(r'【(.+?)】', title)
            data.setdefault(day, {})[k] = {'id': vid, 'title': t.group(1) if t else ''}
            found += 1
        print(f'  {name}：{found} 部直播')
    data = dict(sorted(data.items(), reverse=True))
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('/* 由 tools/fetch-livestreams.py 自動產生，請勿手動修改 */\n')
        f.write('window.LIVESTREAMS = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
    print(f'完成：共 {len(data)} 個主日 → js/livestreams.js')


if __name__ == '__main__':
    main()
