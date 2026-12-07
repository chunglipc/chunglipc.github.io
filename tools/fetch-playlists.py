"""
把 js/media.js 裡 PLAYLISTS 的每個 YouTube 播放清單，整理出單集清單
存成 js/playlist-items.js；講道靈修、影音專欄點開多集卡片時，先列出每一集

    python tools/fetch-playlists.py

- 只讀公開網頁，不需要帳號或金鑰；GitHub Actions 每次部署時自動執行
- 抓不到的清單沿用上一版（播放清單網頁一次只列 100 部，已記錄的影片會保留）
"""
import html, json, os, re, sys, urllib.request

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


def main():
    data = {}
    if os.path.exists(OUT):
        m = re.search(r'=\s*(\{.*\});', open(OUT, encoding='utf-8').read(), re.S)
        if m:
            data = json.loads(m.group(1))
    ids = list(dict.fromkeys(re.findall(r"list: '([\w-]+)'", open(SRC, encoding='utf-8').read())))
    for pid in ids:
        try:
            items = [(v, clean(t)) for c, v, t in yt.lockups(yt.initial_data(f'https://www.youtube.com/playlist?list={pid}'), [])
                     if 'VIDEO' in c and v]
        except Exception as e:                      # 單一清單失敗不影響其他
            print(f'  {pid}：抓不到（{e}），沿用上一版')
            continue
        items = list(dict.fromkeys(items))
        old = [x for x in data.get(pid, []) if x[0] not in {v for v, _ in items}]
        data[pid] = [list(x) for x in items] + old
        print(f'  {pid}：{len(data[pid])} 集')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('/* 由 tools/fetch-playlists.py 自動產生，請勿手動修改；[影片 id, 標題] */\n')
        f.write('window.PLAYLIST_ITEMS = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'完成：{len(data)} 個播放清單 → js/playlist-items.js')


if __name__ == '__main__':
    main()
