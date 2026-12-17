"""
文物典藏：把掃描 PDF 轉成網站用的封面縮圖與頁圖，並產生 js/heritage-data.js（閱讀器只讀這個清單）

    python tools/build-heritage.py              # 全部重做
    python tools/build-heritage.py hsq-2003-winter   # 只做某一期

清單在 tools/heritage-list.json，每一期的欄位：
  id        固定 ID（英數與連字號，網址會用到，定了就不要改）
  title     完整名稱，例如「活水泉 2002 春季號」
  label     書背／選書畫面上的短標示；看不清楚就寫「期別待確認」，不要猜
  year      排序用的年份（可省略）
  pdf       掃描 PDF 在本機的位置（原檔只讀不改，也不會複製到網站）
  cover     封面取自第幾頁，side 為 right／left／full（掃描是左右跨頁時，封面通常在右半）
  exclude   （可省略）不放上網站的掃描張數，例如 [12, 13]（重複掃描、壞掉的掃描或不公開的頁）；這些張不會產生任何圖檔
  masks     （可省略）要遮蔽的區塊，例如 {"29": [[0.55, 0.62, 0.95, 0.80]]}，
            數字是該頁寬高的比例（左、上、右、下）。遮蔽直接塗在圖上，網站上不會留下未遮的版本
  notes     （可省略）給讀者看的附註
  split     （可省略）每張掃描是左右兩頁的跨頁時設 true：從中間的摺線切成左右兩個單頁（先左後右，不改順序），
            閱讀器從封面那一頁開始，雙頁模式再把同一張掃描的左右兩頁並排；整個刊物都是時，寫在刊物那一層
  crop      （可省略）某一張掃描只取其中一塊，例如 {"2": [0.298, 0, 1, 0.718]}（左、上、右、下，整張掃描的比例）；
            用在刊物只占掃描紙一角的情形（例如用 A3 掃的那一張），先裁出刊物再切單頁
  masks、crop 的比例一律以「整張掃描」為準；先塗遮蔽，再裁，再切單頁

輸出：media/heritage/<id>/cover.webp、p01-m.webp（一般閱讀）、p01-l.webp（放大用）；切單頁時是 p01a／p01b
每次會先清空該期的資料夾，所以排除或遮蔽後不會殘留舊圖。
"""
import json, os, shutil, sys
import pymupdf as fitz
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIST = os.path.join(ROOT, 'tools', 'heritage-list.json')
OUT_DIR = os.path.join(ROOT, 'media', 'heritage')
OUT_JS = os.path.join(ROOT, 'js', 'heritage-data.js')
M_W, L_W, COVER_W = 1500, 3000, 560   # 一般頁圖寬、放大頁圖寬、封面縮圖寬


def render(page, width):
    """整頁照原方向輸出（不裁切、不轉向）"""
    z = width / page.rect.width
    pix = page.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False)
    return Image.frombytes('RGB', (pix.width, pix.height), pix.samples)


def trim(im):
    """只用在封面縮圖：去掉掃描器留下的白邊（頁圖不裁切）。
    「白邊」是接近純白、沒有顏色的像素（封面紙有顏色或略帶米色，不會被當成白邊）；
    從外側往內，一列／一行過半是白邊就裁掉。先做移動平均，夾在白邊裡的細黑線（紙張邊緣）會一起裁掉；
    最後再往內收一點，去掉紙張邊緣的陰影"""
    import numpy as np
    a = np.asarray(im.convert('RGB'), dtype=int)
    white = (a.min(2) > 245) & (a.max(2) - a.min(2) < 7)
    k = max(9, im.width // 60)
    def span(v, n):
        keep = np.where(np.convolve(v, np.ones(k) / k, mode='same') < 0.5)[0]
        if len(keep) < n * 0.5:
            return 0, n
        return keep[0], keep[-1] + 1   # 只從外側往內裁，封面中間較白的地方不影響
    y0, y1 = span(white.mean(1), im.height)
    x0, x1 = span(white.mean(0), im.width)
    m = round(min(x1 - x0, y1 - y0) * 0.006) + k // 2
    return im.crop((x0 + m, y0 + m, x1 - m, y1 - m))


def make_cover(issue, doc, out, exclude, masks):
    c = issue['cover']
    if c['page'] in exclude:
        sys.exit(f"{issue['id']}：封面頁被排除了")
    im = render(doc[c['page'] - 1], 1600)
    if c['page'] in masks:
        im = apply_masks(im, masks[c['page']])
    if c.get('side', 'full') == 'right':
        im = im.crop((im.width // 2, 0, im.width, im.height))
    elif c['side'] == 'left':
        im = im.crop((0, 0, im.width // 2, im.height))
    im = trim(im)
    im = im.resize((COVER_W, round(im.height * COVER_W / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, 'cover.webp'), quality=80, method=6)
    return [im.width, im.height]


def apply_masks(im, boxes):
    d = ImageDraw.Draw(im)
    for x0, y0, x1, y1 in boxes:
        d.rectangle([x0 * im.width, y0 * im.height, x1 * im.width, y1 * im.height], fill=(236, 232, 224))
    return im


def fold_x(im):
    """找跨頁中間的摺線：只在兩頁之間的空白溝（寬度 47.5%～54.5%）裡找，取比左右鄰近更暗的那一條直線
    （紙張邊緣或裝訂的陰影）；看不出來就用正中間"""
    import numpy as np
    a = np.asarray(im.convert('L'), dtype=float)
    h, w = a.shape
    col = a[int(h * .1):int(h * .9)].mean(0)
    lo, hi = int(w * .475), int(w * .545)
    k = 15
    base = np.convolve(col, np.ones(2 * k + 1) / (2 * k + 1), mode='same')
    dip = (base - col)[lo:hi]
    j = int(dip.argmax())
    return (lo + j) / w if dip[j] > 3 else None


def build_issue(issue, split=False):
    doc = fitz.open(issue['pdf'])
    out = os.path.join(OUT_DIR, issue['id'])
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    exclude = set(issue.get('exclude', []))
    masks = {int(k): v for k, v in issue.get('masks', {}).items()}
    split = issue.get('split', split)
    crops = {int(k): v for k, v in issue.get('crop', {}).items()}
    def cut(i, im):
        if i not in crops:
            return im
        x0, y0, x1, y1 = crops[i]
        return im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
    cov = issue['cover']
    pages, start = [], 0
    if split:   # 先找每張的摺線；看不出摺線的（多半是中間的騎馬釘頁）用這一期其他張的中位數
        folds = {i: fold_x(cut(i, render(p, 1500))) for i, p in enumerate(doc, 1) if i not in exclude}
        seen = sorted(v for v in folds.values() if v)
        typical = seen[len(seen) // 2] if seen else 0.5

    def save(im, name, n, side=None):
        im.save(os.path.join(out, f'{name}-l.webp'), quality=72, method=6)
        mw = M_W // 2 if side else M_W
        mid = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS) if im.width > mw else im
        mid.save(os.path.join(out, f'{name}-m.webp'), quality=74, method=6)
        pages.append({'n': n, 'src': name, 'w': mid.width, 'h': mid.height} | ({'side': side} if side else {}))

    for i, page in enumerate(doc, 1):
        if i in exclude:
            continue
        src_w = max((x[2] for x in page.get_images()), default=L_W)   # 掃描原圖的寬，不放大超過原圖
        big = render(page, min(L_W, max(src_w, M_W)))
        if i in masks:
            big = apply_masks(big, masks[i])
        big = cut(i, big)
        name = f'p{i:02d}'
        if split:
            x = round((folds[i] or typical) * big.width)
            for side, box in (('L', (0, 0, x, big.height)), ('R', (x, 0, big.width, big.height))):
                if i == cov['page'] and side == {'left': 'L', 'right': 'R'}.get(cov.get('side'), 'L'):
                    start = len(pages)
                save(big.crop(box), name + ('a' if side == 'L' else 'b'), i, side)
        else:
            if i == cov['page']:
                start = len(pages)
            save(big, name, i)
    size = make_cover(issue, doc, out, exclude, masks)
    print(f"{issue['id']}：{len(doc)} 張掃描，輸出 {len(pages)} 頁" + (f"（不放 {sorted(exclude)}）" if exclude else ''))
    return {'id': issue['id'], 'title': issue['title'], 'label': issue.get('label') or '期別待確認',
            'year': issue.get('year'), 'cover': f"media/heritage/{issue['id']}/cover.webp",
            'coverSize': size, 'dir': f"media/heritage/{issue['id']}/", 'scans': len(doc),
            'split': split, 'start': start, 'pages': pages, 'notes': issue.get('notes', '')}


def covers_only(data):
    """python tools/build-heritage.py --covers：只重做封面縮圖（頁圖不動）"""
    txt = open(OUT_JS, encoding='utf-8').read()
    prev = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
    cur = {i['id']: i for c in prev['collections'] for i in c['issues']}
    for col in data['collections']:
        for issue in col['issues']:
            if issue['id'] in cur:
                cur[issue['id']]['coverSize'] = make_cover(issue, fitz.open(issue['pdf']), os.path.join(OUT_DIR, issue['id']),
                                                           set(issue.get('exclude', [])), {int(k): v for k, v in issue.get('masks', {}).items()})
                print(issue['id'], '封面', cur[issue['id']]['coverSize'])
    write(prev)


def write(obj):
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* 由 tools/build-heritage.py 依 tools/heritage-list.json 產生，請改清單後重跑，不要直接改這個檔 */\n')
        f.write('window.HERITAGE = ' + json.dumps(obj, ensure_ascii=False, indent=1) + ';\n')


def main():
    data = json.load(open(LIST, encoding='utf-8'))
    if sys.argv[1:] == ['--covers']:
        return covers_only(data)
    only = set(sys.argv[1:])
    old = {}
    if only and os.path.exists(OUT_JS):   # 只重做某幾期時，其他期沿用上一版的資料
        txt = open(OUT_JS, encoding='utf-8').read()
        prev = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
        old = {i['id']: i for c in prev['collections'] for i in c['issues']}
    cols = []
    for col in data['collections']:
        issues = []
        for issue in col['issues']:
            if only and issue['id'] not in only:
                if issue['id'] in old:
                    issues.append(old[issue['id']])
                continue
            issues.append(build_issue(issue, col.get('split', False)))
        cols.append({k: col[k] for k in ('id', 'title', 'en', 'intro') if k in col} | {'issues': issues})
    write({'collections': cols})


if __name__ == '__main__':
    main()
