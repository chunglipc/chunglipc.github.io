"""
週報上架：把主日週報 PDF 轉成網頁用的圖片，並更新 js/bulletins.js

用法（在 church-website 資料夾）：
    python tools/build-bulletins.py                 # 預設讀上一層資料夾的「主日週報*.pdf」
    python tools/build-bulletins.py D:/某資料夾      # 或指定放 PDF 的資料夾
    python tools/build-bulletins.py D:/某資料夾 --text   # 只更新文字層與搜尋索引（不重轉圖片）

- 自動讀出日期、週數、講題、經文、講員、本週金句
- 「奉獻報告」（姓名與金額）自動略過，不放上網站
- 「關懷小組聚會時間地點」只公開組別、時間、地點；電話、主理者、司會者、出席人數和個人住家先從 PDF 刪掉再轉圖，
  認不出表格時整頁不放
- 已上架的週次會重新產生（覆蓋）
- 每頁另存文字位置（text.json），網頁上可以選取、複製、搜尋
需要：pip install pymupdf pillow
"""
import colorsys, glob, json, os, re, sys
import pymupdf
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
TEXT_ONLY = '--text' in sys.argv
SRC = ARGS[0] if ARGS else os.path.dirname(ROOT)
OUT_IMG = os.path.join(ROOT, 'media', 'bulletin')
OUT_JS = os.path.join(ROOT, 'js', 'bulletins.js')
GROUPS = '關懷小組聚會時間地點'
SKIP = ('奉獻報告', GROUPS)    # 含這些字的頁面不上網（奉獻名單；小組表要先遮蔽成功才放）
PLACES = re.compile(r'(\d{3}教室|\d樓(副堂|親子室)|線上|視訊|教會|普慶公園)')   # 可公開的地點，其他（住家、姓名）一律遮掉
PAGE_W = 1100                 # 內頁寬度（px）
COVER_W = 520                 # 書架封面寬度（px）


def flat(s):
    return re.sub(r'\s+', '', s)


def meta_from(doc):
    t1 = doc[0].get_text()
    m = re.search(r'(\d{4})年(\d{1,2})月(\d{1,2})日\s*第\s*(\d+)\s*週', t1)
    if not m:
        return None
    y, mo, d, wk = map(int, m.groups())
    info = {'date': f'{y:04d}-{mo:02d}-{d:02d}', 'week': wk}
    lines = []                                   # 封面字有陰影，同一行會重複出現
    for l in t1[:m.start()].splitlines():
        l = flat(l)
        if l and l not in lines:
            lines.append(l)
    head = ''.join(lines)
    vm = re.search(r'^(.*?)[（(]([^）)]+)[）)]', head)
    if vm:
        info['verse'] = vm.group(1)
        info['verseRef'] = vm.group(2).replace('：', ':')
    D = '[…\\.]+'
    for p in list(doc)[1:6]:
        t = flat(p.get_text())
        sm = re.search(f'證道{D}(.+?){D}([^…\\.]{{2,12}}?(?:牧師|師母|傳道|宣教師|長老|執事|幹事|老師|教授|弟兄|姊妹))', t)
        cm = re.search(f'恭受聖經{D}(.+?){D}', t)
        if sm and 'title' not in info:
            info['title'], info['speaker'] = sm.group(1), sm.group(2)
        if cm and 'scripture' not in info:
            info['scripture'] = cm.group(1)
    return info


def is_private(i, page):
    """奉獻報告（姓名＋金額）、關懷小組表（電話、住家）：關鍵字，或封面以外幾乎沒有文字的掃描頁"""
    t = flat(page.get_text())
    return (any(k in t for k in SKIP) or (i > 0 and len(t) < 20)
            or len(re.findall(r'\$\d', t)) >= 5)          # 一頁出現很多「$金額」也視為奉獻名單


def mask_groups(page):
    try:
        return _mask_groups(page)
    except Exception as e:                           # 出錯就整頁不放，不影響其他頁上架
        print('  小組表遮蔽失敗，整頁不放：', e)
        return False


def _mask_groups(page):
    """關懷小組表：刪掉電話以右的欄位和個人住家。成功回傳 True；有任何一點對不上就回傳 False（整頁不放）"""
    t = flat(page.get_text())
    if GROUPS not in t or '奉獻' in t or page.get_images():
        return False
    heads = [page.search_for(k) for k in ('電話', '主理者', '司會者')]
    if any(len(h) != 1 for h in heads):
        return False
    xs, hs = set(), []                               # 表格的直線、橫線
    for d in page.get_drawings():
        for it in d['items']:
            if it[0] == 'l':
                a, b = it[1], it[2]
                if abs(a.x - b.x) < 1:
                    xs.add(a.x)
                elif abs(a.y - b.y) < 1:
                    hs.append((a.y, min(a.x, b.x), max(a.x, b.x)))
            elif it[0] == 're':
                if it[1].width < 2:
                    xs.add(it[1].x0)
                if it[1].height < 2:
                    hs.append((it[1].y0, it[1].x0, it[1].x1))
    tel = heads[0][0]
    if not xs or not any(x < tel.x0 - 5 for x in xs) or max(xs) < heads[2][0].x1:
        return False
    left = max(x for x in xs if x < tel.x0)          # 電話欄的左邊線
    place = max((x for x in xs if x < left - 5), default=None)
    right = max(xs)
    if place is None:
        return False
    rows = []                                        # 橫跨「地點」欄的橫線
    for y in sorted(y for y, a, b in hs if a <= place + 2 and b >= left - 2):
        if not rows or y - rows[-1] > 8:
            rows.append(y)
    top = max((y for y in rows if y < tel.y0), default=None)
    if top is None or len(rows) < 8:
        return False
    body = [y for y in rows if y > tel.y0]
    boxes = [pymupdf.Rect(left, top, right, rows[-1])]
    for a, b in zip(body, body[1:]):
        cell = pymupdf.Rect(place, a, left, b)
        if not PLACES.fullmatch(flat(page.get_text(clip=cell))):
            boxes.append(cell)
    for b in boxes:
        page.add_redact_annot(b + (.6, .6, -.6, -.6), fill=(.93, .91, .88))
    page.apply_redactions()
    for k, b in enumerate(boxes):                    # 遮住的地方標示清楚，不會看成缺字
        label, size = ('聯絡資料不公開', 16) if k == 0 else ('不公開', 10)
        page.insert_text(((b.x0 + b.x1 - size * len(label)) / 2, (b.y0 + b.y1) / 2 + size * .36), label,
                         fontname='china-t', fontsize=size, color=(.42, .38, .34))
    # 最後再查一次：遮蔽範圍內沒有原來的字，整頁也沒有電話號碼
    t = flat(page.get_text())
    if re.search(r'\d{3,4}-\d{3,4}|\d{7,}', t) or any(k in t for k in ('電話', '主理者', '司會者')):
        return False
    box = boxes[0]
    inside = ''.join(w[4] for w in page.get_text('words') if w[2] > box.x0 + 1 and w[0] < box.x1 and w[3] > box.y0 + 2 and w[1] < box.y1 - 2)
    return flat(inside) == '聯絡資料不公開'


def cover_palette(img, n=6):
    """從封面取出幾個主要顏色（書背配色用），回傳 [[底色, 字色], ...]"""
    small = img.convert('RGB').resize((160, 226), Image.LANCZOS)
    q = small.quantize(colors=24, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()
    cands = []
    for count, idx in q.getcolors():
        r, g, b = pal[idx * 3: idx * 3 + 3]
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        chroma = (max(r, g, b) - min(r, g, b)) / 255
        cands.append((count ** 0.5 * (0.08 + chroma) ** 2, h, l, s))   # 面積大、又鮮明的顏色優先
    picks = []
    for _, h, l, s in sorted(cands, reverse=True):
        if s < 0.12 and 0.2 < l < 0.85:      # 灰濁色不好看，略過
            continue
        # 和已選顏色太像就略過
        if any(abs(h - h2) < 0.04 and abs(l - l2) < 0.12 for h2, l2, _ in picks):
            continue
        picks.append((h, l, s))
        if len(picks) == n:
            break
    out = []
    for h, l, s in picks:
        s = min(0.75, s * 1.15)                      # 書背顏色稍微飽和一點
        r, g, b = colorsys.hls_to_rgb(h, l, s)
        lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
        out.append(['#%02x%02x%02x' % (round(r * 255), round(g * 255), round(b * 255)),
                    '#2a1d16' if lum > 0.55 else '#ffffff'])
    return out


def text_layer(page):
    """每一行字的位置（以頁寬／頁高的比例表示）：[x, y, 寬, 字高, 文字]"""
    W, H = page.rect.width, page.rect.height
    lines, seen = [], set()
    for blk in page.get_text('dict')['blocks']:
        for ln in blk.get('lines', []):
            if abs(ln['dir'][1]) > 0.1:              # 直排字略過
                continue
            spans = [s for s in ln['spans'] if s['text'].strip()]
            if not spans:
                continue
            text = ''.join(s['text'] for s in spans).strip()
            x0, y0, x1, y1 = ln['bbox']
            size = max(s['size'] for s in spans)
            key = (text, round(x0 / 4), round(y0 / 4))  # 陰影字會重複，去掉
            if key in seen:
                continue
            seen.add(key)
            top = (y0 + y1) / 2 - size * 0.55              # 讓文字垂直置中在原本那一行
            lines.append([round(x0 / W, 4), round(top / H, 4), round((x1 - x0) / W, 4), round(size / H, 4), text])
    return lines


def build(path, issues):
    doc = pymupdf.open(path)
    info = meta_from(doc)
    if not info:
        print('  讀不到日期，略過：', os.path.basename(path))
        return
    folder = os.path.join(OUT_IMG, info['date'])
    os.makedirs(folder, exist_ok=True)
    texts, pages, skipped = {}, [], []
    if TEXT_ONLY:
        if info['date'] not in issues:
            print('  尚未上架，略過：', os.path.basename(path)); return
        for i, p in enumerate(doc):
            name = f'{i + 1:02d}.webp'
            if (not is_private(i, p) or mask_groups(p)) and name in issues[info['date']]['pages']:
                texts[name] = text_layer(p)
        json.dump(texts, open(os.path.join(folder, 'text.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(f"  {info['date']} 文字層：{len(texts)} 頁")
        return
    for f in glob.glob(os.path.join(folder, '*.webp')):
        os.remove(f)
    for i, p in enumerate(doc):
        if is_private(i, p) and not mask_groups(p):
            skipped.append(i + 1)
            continue
        texts[f'{i + 1:02d}.webp'] = text_layer(p)
        pix = p.get_pixmap(matrix=pymupdf.Matrix(PAGE_W / p.rect.width, PAGE_W / p.rect.width), alpha=False)
        img = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
        name = f'{i + 1:02d}.webp'
        img.save(os.path.join(folder, name), 'WEBP', quality=74, method=4)
        pages.append(name)
        if i == 0:
            info['ratio'] = round(pix.height / pix.width, 4)
            info.pop('color', None)
            info['palette'] = cover_palette(img)
            img.resize((COVER_W, round(COVER_W * pix.height / pix.width)), Image.LANCZOS) \
               .save(os.path.join(folder, 'cover.webp'), 'WEBP', quality=82, method=6)
    info['pages'] = pages
    info['total'] = len(doc)          # 原刊頁數（網站上會標「第幾張／共幾張・原刊第幾頁」）
    info['skipped'] = skipped         # 不公開的原刊頁碼
    issues[info['date']] = info
    json.dump(texts, open(os.path.join(folder, 'text.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f"  {info['date']} 第{info['week']}週 {info.get('title', '')}：{len(pages)} 頁" +
          (f"（略過第 {', '.join(map(str, skipped))} 頁：奉獻報告等不公開的頁面）" if skipped else ''))


def main():
    issues = {}
    if os.path.exists(OUT_JS):
        m = re.search(r'=\s*(\[.*\]);', open(OUT_JS, encoding='utf-8').read(), re.S)
        if m:
            issues = {b['date']: b for b in json.loads(m.group(1))}
    pdfs = sorted(glob.glob(os.path.join(SRC, '主日週報*.pdf')))
    if not pdfs:
        print('找不到 PDF：', SRC)
        return
    print(f'讀取 {len(pdfs)} 份週報…')
    for p in pdfs:
        build(p, issues)
    data = sorted(issues.values(), key=lambda b: b['date'], reverse=True)
    with open(OUT_JS, 'w', encoding='utf-8') as f:
        f.write('/* 由 tools/build-bulletins.py 自動產生，請勿手動修改 */\n')
        f.write('window.BULLETINS = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
    # 搜尋索引：每期每頁的純文字（網頁按下搜尋時才下載）
    index = []
    for b in data:
        tf = os.path.join(OUT_IMG, b['date'], 'text.json')
        if os.path.exists(tf):
            t = json.load(open(tf, encoding='utf-8'))
            index.append({'d': b['date'], 'p': {k[:2]: re.sub(r'(?:[…\.．·]{2,}|\s+)', ' ', ' '.join(l[4] for l in v)).strip()
                                                for k, v in t.items()}})
    json.dump(index, open(os.path.join(OUT_IMG, 'search.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'完成：共 {len(data)} 期 → js/bulletins.js、media/bulletin/search.json')


if __name__ == '__main__':
    main()
