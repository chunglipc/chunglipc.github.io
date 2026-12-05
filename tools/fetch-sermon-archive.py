"""
補講道資料庫：從新 YouTube 頻道的「2023／2024／2025主日禮拜」播放清單，
把舊網站（到 2023/6）之後的講道併進 js/media-data.js

    python tools/fetch-sermon-archive.py

- 標題格式：【講題】講員 | 華語禮拜LIVE直播 | 中壢長老教會 | 2024.12.29
- 同一主日以華語（或合場、聖誕讚美）為主，台語版放在 tw
- 只補舊網站最後一則之後的日期，不會改動舊網站搬來的資料
- 2026 年起的主日直播由 fetch-livestreams.py 自動更新（講道與靈修頁「最新主日禮拜」）
"""
import html, importlib.util, json, os, re, urllib.request
from datetime import date, timedelta

YEARS = (2023, 2024, 2025)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'js', 'media-data.js')

spec = importlib.util.spec_from_file_location('live', os.path.join(ROOT, 'tools', 'fetch-livestreams.py'))
live = importlib.util.module_from_spec(spec)
spec.loader.exec_module(live)


def tokens(o, out):
    """找出「載入更多」的 continuation token"""
    if isinstance(o, dict):
        t = o.get('continuationCommand')
        if isinstance(t, dict) and t.get('token') and t.get('request') == 'CONTINUATION_REQUEST_TYPE_BROWSE':
            out.append(t['token'])
        for x in o.values():
            tokens(x, out)
    elif isinstance(o, list):
        for x in o:
            tokens(x, out)
    return out


def playlist(pid):
    """播放清單網頁一次只給 100 部，接著用 continuation 把整份清單抓完"""
    data = live.initial_data(f'https://www.youtube.com/playlist?list={pid}')
    items, seen = live.lockups(data, []), set()
    tok = tokens(data, [])
    while tok and tok[-1] not in seen:
        seen.add(tok[-1])
        body = json.dumps({'context': {'client': {'clientName': 'WEB', 'clientVersion': '2.20241120.01.00', 'hl': 'zh-TW'}},
                           'continuation': tok[-1]}).encode()
        req = urllib.request.Request('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', body,
                                     {**live.UA, 'Content-Type': 'application/json'})
        with urllib.request.urlopen(req, timeout=30) as r:
            data = json.load(r)
        items += live.lockups(data, [])
        tok = tokens(data, [])
    return items


def main():
    src = open(DATA, encoding='utf-8').read()
    head, body = src.split('window.OLD_MEDIA = ', 1)
    data = json.loads(body.rstrip().rstrip(';'))
    old = [x for x in data['sermons'] if not x.get('src')]           # 舊網站搬來的
    last = max(x['date'] for x in old)

    lists = {t.strip(): i for c, i, t in live.lockups(
        live.initial_data(f'https://www.youtube.com/channel/{live.CHANNEL}/playlists'), []) if 'PLAYLIST' in c}
    days = {}
    for y in YEARS:
        pid = lists.get(f'{y}主日禮拜')
        if not pid:
            print(f'找不到「{y}主日禮拜」播放清單')
            continue
        for c, vid, title in playlist(pid):
            title = html.unescape(title)
            m = re.search(r'(\d{4})\.(\d{1,2})\.(\d{1,2})\s*$', title)
            if 'VIDEO' not in c or not m or '禱告會' in title:
                continue
            day = f'{int(m.group(1)):04d}-{int(m.group(2)):02d}-{int(m.group(3)):02d}'
            if day <= last:
                continue
            t = re.match(r'【\s*(.+?)\s*】\s*([^|｜]*)', title)
            if t:
                topic, who = t.group(1).strip(), t.group(2).strip()
            else:                               # 沒有【】的特別禮拜，例如「受難日聖餐禮拜 LIVE直播 | …」
                topic, who = re.split(r'\s*[|｜]', title)[0].replace('LIVE直播', '').strip(), ''
            if re.search(r'\d{4}\.\d|中壢長老教會', who):
                who = ''
            d = days.setdefault(day, {'date': day, 'who': who, 'title': topic, 'verse': None, 'src': 'yt'})
            if '台語' in title:
                d['tw'] = vid
            else:
                d['id'] = vid
            d['who'] = d['who'] or who
            d['title'] = d['title'] or topic
        print(f'  {y}主日禮拜：累計 {len(days)} 個主日', flush=True)
    for day in sorted(days):
        # 少數主日的標題日期誤打成週六（華語、台語都有，下一天又沒有資料）→ 移到主日
        d, nxt = days[day], str(date.fromisoformat(day) + timedelta(days=1))
        if date.fromisoformat(day).weekday() == 5 and 'tw' in d and nxt not in days:
            days[nxt] = dict(d, date=nxt)
            del days[day]
    new = []
    for d in days.values():
        if 'id' not in d:                      # 只有台語版
            d['id'] = d.pop('tw')
        new.append(d)
    data['sermons'] = sorted(old + new, key=lambda x: x['date'], reverse=True)
    with open(DATA, 'w', encoding='utf-8', newline='\n') as f:
        f.write(head + 'window.OLD_MEDIA = ' + json.dumps(data, ensure_ascii=False, indent=0) + ';\n')
    print(f'完成：補上 {len(new)} 個主日（{last} 之後），講道資料庫共 {len(data["sermons"])} 則')


if __name__ == '__main__':
    main()
