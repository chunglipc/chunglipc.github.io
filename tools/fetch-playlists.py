"""
把 js/media.js 裡 PLAYLISTS 的每個 YouTube 播放清單，整理出單集清單
存成 js/playlist-items.js；講道靈修、影音專欄點開多集卡片時，先列出每一集

    python tools/fetch-playlists.py

- 只讀公開網頁，不需要帳號或金鑰；GitHub Actions 每次部署時自動執行
- 新的在上面：標題有日期就用日期，沒有就用 YouTube 上的「N 年前」，同樣新舊再依集數（大的在上）
- 抓不到的清單沿用上一版（播放清單網頁一次只列 100 部，已記錄的影片會保留）
"""
import datetime, html, json, os, re, sys, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module
yt = import_module('fetch-livestreams')            # 共用 initial_data()、lockups()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'js', 'media.js')
OUT = os.path.join(ROOT, 'js', 'playlist-items.js')


def clean(title):
    """去掉標題裡的「| 中壢長老教會」之類固定字樣"""
    t = re.sub(r'^【中壢(長老)?教會】\s*', '', html.unescape(title))
    parts = [p.strip() for p in t.split('|')]
    parts = [p for p in parts if p and not re.search(r'中壢長老教會|ChungLi', p)]
    return '｜'.join(parts) or html.unescape(title).strip()


UNIT = {'年': 365, '個月': 30, '月': 30, '週': 7, '星期': 7, '天': 1, '小時': 0, '分鐘': 0, '秒': 0}


def videos(pid):
    """播放清單裡每部影片的 (id, 標題, 大約幾天前)"""
    out = []
    def walk(o):
        if isinstance(o, dict):
            if 'lockupViewModel' in o and 'VIDEO' in o['lockupViewModel'].get('contentType', ''):
                v = o['lockupViewModel']
                age = re.search(r'(\d+)\s*(年|個月|月|週|星期|天|小時|分鐘|秒)前', json.dumps(v, ensure_ascii=False))
                out.append((v['contentId'], v['metadata']['lockupMetadataViewModel']['title']['content'],
                            int(age.group(1)) * UNIT[age.group(2)] if age else None))
            if 'playlistVideoRenderer' in o:
                v = o['playlistVideoRenderer']
                out.append((v['videoId'], ''.join(r['text'] for r in v['title']['runs']), None))
            for x in o.values():
                walk(x)
        elif isinstance(o, list):
            for x in o:
                walk(x)
    walk(yt.initial_data(f'https://www.youtube.com/playlist?list={pid}'))
    return out


def order(items):
    """新的在上面"""
    today = datetime.date.today()
    def key(x):
        i, (v, t, age) = x
        m = re.search(r'(20\d\d)[./-](\d{1,2})[./-](\d{1,2})', t)
        if m:
            try:
                age = (today - datetime.date(*map(int, m.groups()))).days
            except ValueError:
                pass
        ep = re.search(r'EP\s*(\d+)', t, re.I) or re.search(r'(\d+)(?!.*\d)', re.sub(r'20\d\d[./-]\d{1,2}[./-]\d{1,2}', '', t))
        return (age if age is not None else 10 ** 6, -int(ep.group(1)) if ep else 0, i)
    # 標題日期還沒到的（預定直播）先不列
    return [x for _, x in sorted(enumerate(items), key=key) if key((0, x))[0] >= 0]


def main():
    data = {}
    if os.path.exists(OUT):
        m = re.search(r'=\s*(\{.*\});', open(OUT, encoding='utf-8').read(), re.S)
        if m:
            data = json.loads(m.group(1))
    ids = list(dict.fromkeys(re.findall(r"list: '([\w-]+)'", open(SRC, encoding='utf-8').read())))
    for pid in ids:
        try:
            raw = list({v: (v, t, a) for v, t, a in videos(pid)}.values())
        except Exception as e:                      # 單一清單失敗不影響其他
            print(f'  {pid}：抓不到（{e}），沿用上一版')
            continue
        seen = {v for v, _, _ in raw}
        raw += [(v, t, None) for v, t in data.get(pid, []) if v not in seen]   # 網頁沒列到的舊影片保留
        data[pid] = [[v, clean(t)] for v, t, a in order(raw)]
        print(f'  {pid}：{len(data[pid])} 集')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('/* 由 tools/fetch-playlists.py 自動產生，請勿手動修改；[影片 id, 標題] */\n')
        f.write('window.PLAYLIST_ITEMS = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'完成：{len(data)} 個播放清單 → js/playlist-items.js')


if __name__ == '__main__':
    main()
