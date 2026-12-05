"""
一次性搬移：把舊網站 www.chunglipc.org 的「主日講道、每日靈修、其他課程」整理成 js/media-data.js

    python tools/import-oldsite.py

- 只抓清單上的標題、日期、講員、經文與 YouTube 影片 ID，影片仍放在 YouTube（嵌入播放）
- 禱告會文章多為書籍摘錄（有著作權），不搬
- 成人主日學頁只有 2019 年的課表（已過時），不搬
- 舊站已不再更新，所以這支只需要跑一次；之後的講道用 YouTube 直播清單（fetch-livestreams.py）
"""
import html, json, os, re, sys, threading, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = 'https://www.chunglipc.org/'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'js', 'media-data.js')
UA = {'User-Agent': 'Mozilla/5.0 (church-website migration)'}
CACHE = os.path.join(os.environ.get('TEMP', '.'), 'clpc-oldsite-cache.json')   # 抓過的內頁先存起來，中斷可以接著跑
cache = json.load(open(CACHE, encoding='utf-8')) if os.path.exists(CACHE) else {}
lock = threading.Lock()


def get(path):
    for n in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(BASE + path, headers=UA), timeout=15) as r:
                time.sleep(0.2)              # 慢慢抓，不要對舊站造成負擔
                return r.read().decode('utf-8', 'replace')
        except Exception as e:
            print('  重試', path, e, file=sys.stderr)
            time.sleep(2)
    return ''


def text(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()


def items(page, pat=r'thisTopic\.php\?topic_id=(\d+)'):
    return [(m.group(1), text(m.group(2)))
            for m in re.finditer(rf'<a[^>]+href=["\']{pat}["\'][^>]*>(.*?)</a>', page, re.S)]


def video(tid):
    if tid in cache:
        return tuple(cache[tid])
    t = get(f'thisTopic.php?topic_id={tid}')
    if not t:
        return None, None
    v = re.search(r'(?:embed/|youtu\.be/|[?&]v=)([\w-]{11})', t)
    s = text(re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S))
    verse = re.search(r'經文\s*[:：]\s*([^\s]{2,40}?\d+\s*[:：]\s*\d+(?:\s*[~～-]\s*\d+)?)', s)
    r = (v.group(1) if v else None), (verse.group(1).replace(' ', '') if verse else None)
    with lock:
        cache[tid] = r
        if len(cache) % 20 == 0:
            json.dump(cache, open(CACHE, 'w', encoding='utf-8'))
            print('  已抓', len(cache), '頁', flush=True)
    return r


def videos(tids):
    with ThreadPoolExecutor(4) as ex:          # 同時 4 條連線
        return list(ex.map(video, tids))


def sermons():
    out = []
    lst = items(get('speak.php'))
    for (tid, title), (vid, verse) in zip(lst, videos([t for t, _ in lst])):
        m = re.match(r'(\d{8})\s*(.*?)\s*-\s*(.+)$', title)
        if not m:
            continue
        d, who, topic = m.groups()
        if vid:
            out.append({'date': f'{d[:4]}-{d[4:6]}-{d[6:]}', 'who': who.strip(), 'title': topic.strip(),
                        'verse': verse, 'id': vid})

    return out


def devotions():
    months = sorted(set(re.findall(r'daily(\d{6})\.php', get('daily.php'))))
    y, m = int(months[-1][:4]), int(months[-1][4:]) + 1      # daily.php 本身是最後一個月（沒有編號）
    latest = f'{y + (m > 12)}{(m - 1) % 12 + 1:02d}'
    out = []
    for ym in months + [latest]:
        lst = items(get('daily.php' if ym == latest else f'daily{ym}.php'))
        for (tid, title), (vid, _) in zip(lst, videos([t for t, _ in lst])):
            m = re.match(r'(\d{1,2})/(\d{1,2})\s*(.*?)\s*-\s*(.+)$', title)
            if not m:
                continue
            mo, dd, who, passage = m.groups()
            if vid:
                out.append({'date': f'{ym[:4]}-{int(mo):02d}-{int(dd):02d}', 'who': who.strip(),
                            'title': passage.strip(), 'id': vid})
        print('靈修', ym, len(out), flush=True)
    return sorted(out, key=lambda x: x['date'], reverse=True)


def others():
    return [{'title': t, 'id': i} for i, t in items(get('other.php'), r'other/([\w-]{11})\.php')]


def fix_date(x):
    # 舊站把 20180121 打成 20160121（排在 2018 年 1 月之間，且 2016/1/21 不是主日）
    if x['date'] == '2016-01-21' and x['who'] == '鄭正人牧師':
        x['date'] = '2018-01-21'
    # 其他打錯的日期（依舊站排列位置與主日判斷）
    x['date'] = {'2018-93-18': '2018-03-18', '2010-10-18': '2020-10-18', '2011-12-05': '2021-12-05'}.get(x['date'], x['date'])
    return x


def dedupe(items):
    # 舊站同一天同一則重複列出時只留一筆
    seen, out = set(), []
    for x in items:
        k = (x['date'], x['id'])
        if k not in seen:
            seen.add(k)
            out.append(x)
    return out


def main():
    print('開始抓主日講道', flush=True)
    data = {'sermons': [fix_date(x) for x in sermons()], 'devotions': dedupe(devotions()), 'others': others()}
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* 由 tools/import-oldsite.py 從舊網站 www.chunglipc.org 搬來（2018–2023），請勿手動修改 */\n')
        f.write('window.OLD_MEDIA = ' + json.dumps(data, ensure_ascii=False, indent=0) + ';\n')
    print('完成：講道', len(data['sermons']), '／每日靈修', len(data['devotions']), '／其他課程', len(data['others']))


if __name__ == '__main__':
    main()
