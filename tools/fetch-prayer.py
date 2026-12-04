"""
從教會的 Google 文件「禱告 144 每週內容」抓本週詩歌、經文、代禱事項，產生 js/prayer-data.js

    python tools/fetch-prayer.py                      # 從 Google 文件抓
    python tools/fetch-prayer.py --file 範本.txt       # 用本機文字檔測試

- Google 文件要設成「知道連結的任何人都能檢視」，不需要帳號或金鑰
- 文件格式見 tools/prayer-template.txt（用【】標出每一段）
- 讀不到或格式不對（例如一項代禱都沒有）時不會覆蓋，網站沿用上一版
GitHub Actions 每天早上、週六晚上、週日會自動執行（.github/workflows/deploy.yml）
"""
import datetime, json, os, re, sys, urllib.parse, urllib.request

DOC_ID = ''   # Google 文件網址 docs.google.com/document/d/【這一段】/edit
CLAIM_URL = 'https://calendar.app.google/ucBDtbNRn6obGo749'
CALENDAR = 'https://calendar.google.com/calendar/embed?src=chunglipc%40gmail.com&ctz=Asia%2FTaipei'

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'js', 'prayer-data.js')
UA = {'User-Agent': 'Mozilla/5.0 (church-website prayer sync)'}
YT = re.compile(r'(?:youtu\.be/|[?&]v=|/embed/|/shorts/|/live/)([\w-]{11})')
HEAD = re.compile(r'^【\s*([^】]+?)\s*】\s*(.*)$')
NUM = re.compile(r'^(?:[*\-•]\s*)?(\d{1,2})(?:\s*[.、．)）]|\s)\s*(\D.*)$')
TAG = re.compile(r'\s*[（(]\s*([^）)]{1,8})\s*[）)]\s*$')


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read().decode('utf-8-sig', 'replace')


def yt_title(vid):
    try:
        q = urllib.parse.quote(f'https://www.youtube.com/watch?v={vid}', safe='')
        return json.loads(get(f'https://www.youtube.com/oembed?url={q}&format=json'))['title']
    except Exception:
        return 'YouTube 詩歌'


def sections(text):
    """把文件切成 {段名: (標題列後面的字, [內容行])}"""
    out, cur = {}, None
    for raw in text.replace('\r', '').split('\n'):
        line = raw.replace(' ', ' ').strip()
        if line.startswith(('（以下是說明', '(以下是說明', '（說明')):
            cur = None
            continue
        m = HEAD.match(line)
        if m:
            cur = m.group(1)
            out[cur] = (m.group(2).strip(), [])
        elif cur and line:
            out[cur][1].append(line)
    return out


def verses(lines):
    vs = []
    for l in lines:
        m = re.match(r'^(\d{1,3})\s*[.、．:：]?\s*(\D.*)$', l)
        if m:
            vs.append({'n': int(m.group(1)), 't': m.group(2).strip()})
        elif vs:
            vs[-1]['t'] += l
        else:
            vs.append({'t': l})
    return vs


def parse(text):
    S = sections(text)
    pick = lambda *names: next((S[n] for n in names if n in S), ('', []))
    data = {}

    upd = pick('更新日期', '日期')[0] or ' '.join(pick('更新日期', '日期')[1])
    m = re.search(r'(\d{4})\D+(\d{1,2})\D+(\d{1,2})', upd)
    tw = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8)))
    data['updated'] = f'{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3)):02d}' if m else tw.strftime('%Y-%m-%d')
    data['claimUrl'], data['calendar'] = CLAIM_URL, CALENDAR

    songs = []
    for l in pick('詩歌', '敬拜詩歌', '敬拜')[1]:
        m = YT.search(l)
        if not m:
            continue
        rest = re.sub(r'(?:https?://|www\.|youtu)\S+', '', l)
        parts = [p.strip(' -–—') for p in re.split(r'[|｜/／]', rest) if p.strip(' -–—')]
        songs.append({'id': m.group(1), 'title': parts[0] if parts else yt_title(m.group(1)), 'by': parts[1] if len(parts) > 1 else ''})
    data['songs'] = songs

    ref, lines = pick('經文', '默想經文')
    data['verse'] = {'ref': ref, 'lines': verses(lines)}
    cuv = pick('和合本')[1]
    if cuv:
        data['verse']['cuv'] = verses(cuv)
    ask = pick('默想', '默想問題', '提問')
    if ask[0] or ask[1]:
        data['verse']['ask'] = ' '.join(filter(None, [ask[0]] + ask[1]))

    items = []
    for l in pick('代禱事項', '代禱', '禱告事項')[1]:
        m = NUM.match(l)
        if m:
            title = m.group(2).strip().rstrip('：:')
            tag = ''
            t = TAG.search(title)
            if t:
                tag, title = t.group(1), title[:t.start()].rstrip('：: ')
            items.append({'tag': tag, 'title': title, 'text': ''})
        elif items:
            items[-1]['text'] += l
    data['items'] = items
    return data


def main():
    if '--file' in sys.argv:
        text = open(sys.argv[sys.argv.index('--file') + 1], encoding='utf-8-sig').read()
    elif DOC_ID:
        text = get(f'https://docs.google.com/document/d/{DOC_ID}/export?format=txt')
    else:
        print('還沒設定 DOC_ID，沿用目前的 js/prayer-data.js')
        return
    if '<html' in text[:500].lower():
        sys.exit('讀到的是網頁不是文件內容：請確認 Google 文件已設成「知道連結的任何人都能檢視」')
    data = parse(text)
    problems = []
    if not data['items']:
        problems.append('找不到代禱事項（【代禱事項】底下每項標題要用 1. 2. 3. 開頭）')
    if not data['verse']['lines']:
        problems.append('找不到經文（【經文】）')
    if problems:
        sys.exit('格式有問題，網站沿用上一版：\n  ' + '\n  '.join(problems))
    body = json.dumps(data, ensure_ascii=False, indent=2)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* 由 tools/fetch-prayer.py 從 Google 文件「禱告 144 每週內容」自動產生，請改 Google 文件，不要直接改這個檔 */\n')
        f.write(f'window.PRAYER144 = {body};\n')
    print(f"更新禱告 144：{data['updated']}，詩歌 {len(data['songs'])} 首、經文 {len(data['verse']['lines'])} 節、代禱 {len(data['items'])} 項")


if __name__ == '__main__':
    main()
