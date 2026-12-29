"""
抓禱告 144 本週的詩歌、經文、代禱事項，產生 js/prayer-data.js

來源：
  1. 2026 年底以前：教會的禱告 144 Wix 網站（WIX_URL，每週二或週三早上更新）
  2. 2027-01-01 起（WIX_UNTIL）：直接在這個網站發佈，不再抓 Wix。每週的文字存成檔案，用 --paste 產生
  3. Google 文件「禱告 144 每週內容」（DOC_ID，有設定才用）

    python tools/fetch-prayer.py --paste 本週.txt      # 直接發佈：同工給的原稿（經文：…／詩歌：網址／1. 標題／禱告文）

    python tools/fetch-prayer.py                      # 從 Wix 網站抓
    python tools/fetch-prayer.py --wix 存下來的.html    # 用存下來的 Wix 網頁測試
    python tools/fetch-prayer.py --file 範本.txt       # 用本機文字檔（Google 文件格式）測試

- 內容跟上一版一樣時不改檔（更新日期、分類都保留；只有缺台語經文時會補上）

- Google 文件要設成「知道連結的任何人都能檢視」，不需要帳號或金鑰
- 文件格式見 tools/prayer-template.txt（用【】標出每一段）
- 手動先更新 js/prayer-data.js 時，資料裡的 wixOld 記著 Wix 舊內容的指紋；Wix 換成新內容後會自動接手
- 讀不到或格式不對（例如一項代禱都沒有）時不會覆蓋，網站沿用上一版
GitHub Actions 每天早上、週二週三上午與中午、週六晚上、週日會自動執行（.github/workflows/deploy.yml）
"""
import datetime, json, os, re, sys, urllib.parse, urllib.request

WIX_URL = 'https://chunglipc.wixsite.com/clpcprayer144'
WIX_UNTIL = datetime.date(2027, 1, 1)   # 這一天起不再抓 Wix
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
    tai = pick('台語')[1]
    if tai:
        data['verse']['tai'] = verses(tai)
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


# ---------- Wix 網站 ----------
BOOKS = ('創世記 出埃及記 利未記 民數記 申命記 約書亞記 士師記 路得記 撒母耳記上 撒母耳記下 列王紀上 列王紀下 歷代志上 歷代志下 '
         '以斯拉記 尼希米記 以斯帖記 約伯記 詩篇 箴言 傳道書 雅歌 以賽亞書 耶利米書 耶利米哀歌 以西結書 但以理書 何西阿書 約珥書 '
         '阿摩司書 俄巴底亞書 約拿書 彌迦書 那鴻書 哈巴谷書 西番雅書 哈該書 撒迦利亞書 瑪拉基書 馬太福音 馬可福音 路加福音 約翰福音 '
         '使徒行傳 羅馬書 哥林多前書 哥林多後書 加拉太書 以弗所書 腓立比書 歌羅西書 帖撒羅尼迦前書 帖撒羅尼迦後書 提摩太前書 提摩太後書 '
         '提多書 腓利門書 希伯來書 雅各書 彼得前書 彼得後書 約翰一書 約翰二書 約翰三書 猶大書 啟示錄').split()
# 信望愛網站用的書卷縮寫，順序和 BOOKS 一樣
ABBR = ('創 出 利 民 申 書 士 得 撒上 撒下 王上 王下 代上 代下 拉 尼 斯 伯 詩 箴 傳 歌 賽 耶 哀 結 但 何 珥 摩 俄 拿 彌 鴻 哈 番 該 亞 瑪 '
        '太 可 路 約 徒 羅 林前 林後 加 弗 腓 西 帖前 帖後 提前 提後 多 門 來 雅 彼前 彼後 約一 約二 約三 猶 啟').split()
# 分類（兩個字）：依標題關鍵字，第一個對到的為準；都沒對到就只顯示編號
TAGS = [('建堂', '建堂'), ('未得之民|宣教', '宣教'), ('聖誕', '聖誕'), ('台海|兩岸|區域安全', '台海'), ('校園|學生', '校園'),
        ('教會|聖靈|同工|小組', '教會'), ('經濟|產業|青年|就業', '經濟'), ('龍捲風|風暴|洪|颱風|颶風|地震|災', '災害'),
        ('高溫|乾旱|野火|氣候|天氣', '氣候'), ('戰|世界|國際', '世界'), ('選舉|社會|對立', '社會'), ('家庭|婚姻|親子', '家庭'), ('台灣', '台灣')]
SUB = re.compile(r'^(?:[a-zA-Z]|[①-⑩]|[（(]\d+[）)])\s*[.、．)）]\s*')


def wix_lines(page):
    """Wix 網頁裡每個文字方塊（richTextElement）依序轉成一行一行"""
    import html as H
    lines = []
    for blk in re.findall(r'data-testid="richTextElement">(.*?)</div>', page, re.S):
        blk = re.sub(r'<br[^>]*>|</(?:p|h\d|li)>', '\n', blk)
        for l in H.unescape(re.sub(r'<[^>]+>', '', blk)).split('\n'):
            l = l.replace('\u200b', '').replace('\xa0', ' ').strip()
            if l:
                lines.append(l)
    return lines


def wix_videos(page):
    """影片網址不在網頁本文，在 Wix 的頁面資料檔（siteassets.parastorage.com）裡；依出現順序回傳所有影片 id"""
    ids = []
    for u in dict.fromkeys(u.replace('&amp;', '&') for u in re.findall(r'https://siteassets\.parastorage\.com/pages/pages/thunderbolt[^"\s]+', page)):
        try:
            ids += YT.findall(get(u))
        except Exception:
            continue
    return list(dict.fromkeys(ids))


PROMO = re.compile(r'禱告\s*144')   # Wix 頁首的「禱告144」宣傳影片不是敬拜詩歌


def wix_songs(page):
    """「敬拜歌頌祈求主（詩歌）」的影片：排除禱告 144 宣傳片；都排除光了就全部保留"""
    vids = [{'id': v, 'title': re.sub(r'^【(.*)】$', r'\1', yt_title(v).strip()), 'by': ''} for v in wix_videos(page)]
    return [v for v in vids if not PROMO.search(v['title'])] or vids


def join_sents(parts):
    out = ''
    for t in parts:
        t = t.strip()
        if t and t[-1] not in '。！？；':
            t += '。'
        out += t
    return out


def tai_lines(book, ch, v1, v2):
    """台語經文：信望愛網站的「聖經公會巴克禮台漢本」（tghg）；抓不到就不提供切換，下次執行再補"""
    try:
        abbr = ABBR[BOOKS.index(book)]
        d = json.loads(get(f'https://bible.fhl.net/json/qb.php?chineses={urllib.parse.quote(abbr)}&chap={ch}&sec={v1}-{v2}&version=tghg&gb=0'))
        rows = [r for r in d['record'] if r['chineses'] == abbr and r['chap'] == ch and v1 <= r['sec'] <= v2]
        if d.get('version') != 'tghg' or len(rows) != v2 - v1 + 1:
            raise ValueError(f"回傳的版本或節數不對（{d.get('version')}，{len(rows)} 節）")
        out = [{'n': r['sec'], 't': re.sub(r'<[^>]+>', '', r['bible_text']).strip()} for r in rows]
        # 只取幾節時，引號常常只剩一半：拿掉開頭或結尾落單的那個
        for a, b in ('「」', '『』'):
            full = ''.join(v['t'] for v in out)
            if full.count(b) > full.count(a) and out[-1]['t'].endswith(b):
                out[-1]['t'] = out[-1]['t'][:-1]
            elif full.count(a) > full.count(b) and out[0]['t'].startswith(a):
                out[0]['t'] = out[0]['t'][1:]
        return out
    except Exception as e:
        print('台語經文抓不到，先不提供切換：', e)
        return []


def group_items(lines):
    """「1.標題」開頭是一項，後面的行接成禱告文（A. B. 這類小編號拿掉）"""
    items, subs = [], []
    for l in lines:
        n = NUM.match(l)
        if n:
            if items:
                items[-1]['text'] = join_sents(subs)
            title, _, rest = n.group(2).strip().partition('：')   # 標題和禱告文也可能寫在同一行：「1.標題：禱告文」
            title, rest = title.rstrip(': '), rest.strip()
            tag = next((t for k, t in TAGS if re.search(k, title)), '')
            items.append({'tag': tag, 'title': title, 'text': ''})
            subs = [rest] if rest else []
        elif items:
            subs.append(SUB.sub('', l))
    if items:
        items[-1]['text'] = join_sents(subs)
    return items


def check_ref(book, ch, v1, v2, text):
    """經文內容跟出處對不上時提醒（例如寫 2:16 但內文是 2:14）；只提醒，不改內容"""
    import difflib
    zh = lambda t: re.sub(r'[^\u4e00-\u9fff]', '', re.sub(r'<[^>]+>', '', t)).replace('神', '上帝').replace('上上帝', '上帝')
    try:
        best = 0
        for ver in ('unv', 'tcv2019', 'rcuv'):
            d = json.loads(get(f'https://bible.fhl.net/json/qb.php?chineses={urllib.parse.quote(ABBR[BOOKS.index(book)])}&chap={ch}&sec={v1}-{v2}&version={ver}&gb=0'))
            best = max(best, difflib.SequenceMatcher(None, zh(text), zh(''.join(x['bible_text'] for x in d['record'])), autojunk=False).ratio())
        if best < 0.45:
            print(f'⚠ 經文內容跟出處「{book} {ch}:{v1}」對不上（相似度 {best:.0%}），發佈前請確認出處')
    except Exception as e:
        print('經文出處沒辦法核對，請自己看一下：', e)


def parse_paste(text):
    """同工給的原稿：經文：書卷章：節／經文內容／詩歌：／YouTube 網址／1.標題：／禱告文…"""
    L = [l.replace('\u200b', '').replace('\xa0', ' ').strip() for l in text.replace('\r', '').split('\n')]
    L = [l for l in L if l]
    first = next((i for i, l in enumerate(L) if re.match(r'^1\s*[.、．)）]', l)), len(L))
    head, verse, m = L[:first], [], None
    for l in head:
        if YT.search(l) or re.match(r'^(敬拜)?詩歌|^敬拜|^代禱', l):
            continue
        n = re.match(r'^(?:默想)?經文\s*[:：]?\s*(.*)$', l)
        l = n.group(1) if n else l
        k = None if m else re.match(r'^(\D+?)\s*(\d+)\s*(?:章|篇|:|：)\s*(\d+)(?:\s*[-–~～至]\s*(\d+))?\s*節?\s*(.*)$', l)
        if k:
            m, l = k, k.group(5)
        if m and l:
            verse.append(l)
    if not m or m.group(1).strip() not in BOOKS or not verse:
        sys.exit('原稿裡找不到經文出處或內容（例如「經文：路加福音2：14」，下一行是經文）')
    book, ch, v1 = m.group(1).strip(), int(m.group(2)), int(m.group(3))
    v2 = int(m.group(4) or v1)
    t = ''.join(verse).strip().strip('「」『』"“”').strip()
    check_ref(book, ch, v1, v2, t)
    data = {'claimUrl': CLAIM_URL, 'calendar': CALENDAR,
            'songs': [{'id': v, 'title': yt_title(v), 'by': ''} for v in dict.fromkeys(YT.findall('\n'.join(head)))],
            'verse': {'ref': f'{book} {ch}:{v1}' + (f'–{v2}' if v2 != v1 else ''), 'lines': [{'n': v1, 't': t}] if v1 == v2 else [{'t': t}]}}
    tai = tai_lines(book, ch, v1, v2)
    if tai:
        data['verse']['tai'] = tai
    data['items'] = group_items(L[first:])
    if not data['items'] or not data['songs'] or any(not i['text'] for i in data['items']):
        sys.exit('原稿少了代禱事項、禱告文或詩歌網址，沒有更新')
    return data


def parse_wix(page, video=None):
    L = wix_lines(page)
    find = lambda key, start=0: next((i for i in range(start, len(L)) if key in L[i]), None)
    iv, ii = find('默想經文'), find('代禱事項')
    if iv is None or ii is None:
        return None
    end = find('想一同守望', ii) or len(L)
    data = {'claimUrl': CLAIM_URL, 'calendar': CALENDAR}

    data['songs'] = [{'id': video, 'title': yt_title(video), 'by': ''}] if video else wix_songs(page)

    head, body = (L[iv + 1] if iv + 1 < ii else ''), L[iv + 2:ii]
    m = re.match(r'^(\D+?)\s*(\d+)\s*(?:章|:|：)\s*(\d+)(?:\s*[-–~～至]\s*(\d+))?\s*節?\s*(.*)$', head)
    if not m:
        return None
    book, ch, v1 = m.group(1).strip(), int(m.group(2)), int(m.group(3))
    v2 = int(m.group(4) or v1)
    if m.group(5):
        body = [m.group(5)] + body
    text = ''.join(body).strip().strip('「」『』"“”').strip()
    data['verse'] = {'ref': f'{book} {ch}:{v1}' + (f'–{v2}' if v2 != v1 else ''), 'lines': [{'n': v1, 't': text}] if v1 == v2 else [{'t': text}]}
    tai = tai_lines(book, ch, v1, v2)
    if tai:
        data['verse']['tai'] = tai

    data['items'] = group_items(L[ii + 1:end])
    return data


def same_content(a, b):
    key = lambda d: ([x.get('id') for x in d.get('songs', [])], d['verse']['ref'], d['verse']['lines'],
                     [(i['title'], i['text']) for i in d['items']])
    return key(a) == key(b)


def content_id(d):
    """內容指紋：手動先更新網站時記下 Wix 當時的舊內容，之後看到一樣的舊內容就不蓋回去"""
    import hashlib
    raw = json.dumps([d['verse']['ref'], d['verse']['lines'], [(i['title'], i['text']) for i in d['items']]], ensure_ascii=False)
    return hashlib.sha1(raw.encode('utf-8')).hexdigest()[:12]


def load_current():
    try:
        s = open(OUT, encoding='utf-8').read()
        return json.loads(s[s.index('{'):s.rindex('}') + 1])
    except Exception:
        return None


def main():
    tw = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8)))
    if '--paste' in sys.argv:
        data = parse_paste(open(sys.argv[sys.argv.index('--paste') + 1], encoding='utf-8-sig').read())
        extra = {}
        if tw.date() < WIX_UNTIL:   # 還在抓 Wix 的期間：記下 Wix 目前的內容，避免被舊內容蓋回去
            old = parse_wix(get(WIX_URL))
            extra = {'wixOld': content_id(old)} if old and not same_content(old, data) else {}
        write({'updated': tw.strftime('%Y-%m-%d'), 'publishedAt': tw.strftime('%Y-%m-%dT%H:%M:%S'), **extra, **data}, '同工提供的每週原稿（--paste）')
        return
    if '--wix' not in sys.argv and '--file' not in sys.argv and not DOC_ID and tw.date() >= WIX_UNTIL:
        print('禱告 144 已改成直接在網站發佈，不抓 Wix，沿用目前內容')
        return
    if '--wix' in sys.argv or not ('--file' in sys.argv or DOC_ID):
        page = open(sys.argv[sys.argv.index('--wix') + 1], encoding='utf-8').read() if '--wix' in sys.argv else get(WIX_URL)
        data = parse_wix(page)
        if not data or len(data['items']) < 3 or not data['verse']['lines'][0]['t']:
            sys.exit('Wix 網站的版面跟預期不同（找不到默想經文或代禱事項），網站沿用上一版')
        cur = load_current()
        if cur and cur.get('wixOld') == content_id(data):
            print(f"Wix 還是上一期的內容，保留手動更新的版本（{cur.get('updated')}）")
            return
        if cur and same_content(cur, data) and 'tai' in data['verse'] and 'tai' not in cur['verse']:
            cur['verse'].pop('cuv', None)
            cur['verse']['tai'] = data['verse']['tai']
            write(cur, '教會禱告 144 網站（' + WIX_URL + '）')
            return
        if cur and same_content(cur, data):
            print(f"禱告 144 內容沒變（{cur.get('updated')}），沿用上一版")
            return
        data = {'updated': tw.strftime('%Y-%m-%d'), **data}
        write(data, '教會禱告 144 網站（' + WIX_URL + '）')
        return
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
    write(data, 'Google 文件「禱告 144 每週內容」')


def write(data, src):
    body = json.dumps(data, ensure_ascii=False, indent=2)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(f'/* 由 tools/fetch-prayer.py 從{src}自動產生，請改來源，不要直接改這個檔 */\n')
        f.write(f'window.PRAYER144 = {body};\n')
    print(f"更新禱告 144：{data['updated']}，詩歌 {len(data['songs'])} 首、經文 {len(data['verse']['lines'])} 節、代禱 {len(data['items'])} 項")


if __name__ == '__main__':
    main()
