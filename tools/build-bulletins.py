"""
週報上架：把主日週報 PDF 轉成網頁用的圖片，並更新 js/bulletins.js

用法（在 church-website 資料夾）：
    python tools/build-bulletins.py                 # 預設讀上一層資料夾的「主日週報*.pdf」
    python tools/build-bulletins.py D:/某資料夾      # 或指定放 PDF 的資料夾
    python tools/build-bulletins.py D:/某資料夾 --text   # 只更新文字層與搜尋索引（不重轉圖片）

- 自動讀出日期、週數、講題、經文、講員、本週金句
- 「奉獻報告」（姓名與金額）自動略過，不放上網站
- 「關懷小組聚會時間地點」照原刊放上，但先從 PDF 刪掉個資再轉圖：姓名中間的字換成 O（蔡O唯）、
  教會以外的電話（住家、手機）換成「洽辦公室」；認不出表格或沒刪乾淨時整頁不放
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
CHURCH_TEL = '422-4354'       # 小組表裡只有教會電話照登
NOT_NAME = ('關懷探訪',)        # 主理者、司會者欄裡不是人名的字
PLACE = re.compile(r'\d|線上|[家會園堂室樓館廳院所店廠區號]$')      # 地點欄：不像地點的（例如直接寫人名）當成人名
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
    """關懷小組表：姓名中間的字換成 O、教會以外的電話換成「洽辦公室」，其餘照原刊。
    成功回傳 True；有任何一點對不上就回傳 False（整頁不放）"""
    t = flat(page.get_text())
    if GROUPS not in t or '奉獻' in t or page.get_images():
        return False
    heads = [page.search_for(k) for k in ('電話', '主理者', '司會者')]
    if any(len(h) != 1 for h in heads):
        return False
    tel, lead, host = (h[0] for h in heads)
    xs, bottom = set(), 0                            # 表格的直線、最下緣
    for d in page.get_drawings():
        for it in d['items']:
            if it[0] == 'l' and abs(it[1].x - it[2].x) < 1:
                xs.add(it[1].x); bottom = max(bottom, it[1].y, it[2].y)
            elif it[0] == 're' and it[1].width < 2:
                xs.add(it[1].x0); bottom = max(bottom, it[1].y1)
    edge = lambda x: max((v for v in xs if v < x), default=None)      # 左邊最近的直線
    after = lambda x: min((v for v in xs if v > x), default=None)
    x_tel, x_lead, x_host, x_end = edge(tel.x0), edge(lead.x0), edge(host.x0), after(host.x1)
    x_place = edge(x_tel - 5) if x_tel else None
    if None in (x_place, x_tel, x_lead, x_host, x_end) or not x_place < x_tel < x_lead < x_host < x_end:
        return False

    lines = []                                       # 表頭以下每一行字：[文字, [(字, 位置)]]
    for b in page.get_text('rawdict')['blocks']:
        for ln in b.get('lines', []):
            for sp in ln['spans']:
                ch = [(c['c'], pymupdf.Rect(c['bbox'])) for c in sp['chars'] if c['c'].strip()]
                if ch and lead.y1 < ch[0][1].y0 < bottom:        # 表格下面的頁碼不算
                    lines.append((''.join(c for c, _ in ch), ch, sp['size']))
    mid = lambda ch: (ch[0][1].x0 + ch[-1][1].x1) / 2
    names, phones, puts = set(), set(), []
    for text, ch, size in lines:
        lead_col, place_col = x_lead < mid(ch) < x_end, x_place < mid(ch) < x_tel
        if (lead_col and text not in NOT_NAME) or (place_col and not PLACE.search(text)):
            if not re.fullmatch(r'[\u3400-\u9fff\U00020000-\U0003ffff]{2,4}', text):
                return False                         # 不是一般姓名的寫法，不冒險
            names.add(text)
            hide = range(1, max(2, len(ch) - 1))     # 三個字遮中間、兩個字遮後面、四個字遮中間兩個
            keep = [(b, page.get_pixmap(dpi=300, clip=b)) for i, (_, b) in enumerate(ch) if i not in hide]
            puts.append((ch, size, hide, keep, ''.join('O' if i in hide else c for i, (c, _) in enumerate(ch))))
        elif x_tel < mid(ch) < x_lead and text != CHURCH_TEL:
            phones.add(text)
            puts.append((ch, size, (), [], '洽辦公室'))
    if len(names) < 3:
        return False
    boxes = []
    for ch, *_ in puts:
        box = pymupdf.Rect(ch[0][1])
        for _, q in ch:
            box |= q
        boxes.append(box)
        page.add_redact_annot(box + (0, 2, 0, -2), fill=False)
    page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
    # 再查一次：沒有任何完整姓名、沒有教會以外的電話
    t = flat(page.get_text())
    if any(n in t for n in names | phones) or re.search(r'\d{3,4}-\d{3,4}|\d{7,}', t.replace(CHURCH_TEL, '')):
        return False
    for (ch, size, hide, keep, text), box in zip(puts, boxes):
        y = (box.y0 + box.y1) / 2 + size * .36
        if not hide:                                 # 電話
            fs = size * .86
            page.insert_text(((box.x0 + box.x1 - pymupdf.get_text_length(text, fontname='china-t', fontsize=fs)) / 2, y), text, fontname='china-t', fontsize=fs)
            continue
        for b, pix in keep:                          # 留下來的字用原刊的字形（圖），位置不變
            page.insert_image(b, pixmap=pix)
        for i in hide:
            b = ch[i][1]
            page.draw_circle(((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2), size * .33, color=(0, 0, 0), width=.7)
        page.insert_text((box.x0, y), text, fontname='china-t', fontsize=size, render_mode=3)   # 看不見的字，給選取和搜尋用
    return True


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
