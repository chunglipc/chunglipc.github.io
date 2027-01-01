"""
建堂月報與奉獻進度：依「最新一個月第一週」週報封底的「建堂專欄」更新 rebuild.html
- 建堂月報（文字）：直接用週報的文字（text.json），不需要 OCR
- 建堂奉獻（表格）：表格是圖片，用 OCR 讀

    python tools/fetch-building-fund.py            # 讀週報封底圖片（需要 tesseract OCR）並更新
    python tools/fetch-building-fund.py --need     # 只檢查：有新的月初週報還沒讀過就回傳 0，否則回傳 1
    python tools/fetch-building-fund.py --nums 170000000,62012474,8500000,43125649,56361877 [--date 2026-12-06]
                                                    # OCR 讀不到時手動輸入表格數字（目標、各項已籌、最後一個是尚需金額）

- 封底的「建堂奉獻金」表格是圖片，所以用 OCR 讀數字
- 用表格本身驗算：目標 ＝ 各項已籌金額 ＋ 尚需金額；對不上就不更新，沿用上一版
- GitHub Actions 每次部署時執行（.github/workflows/deploy.yml）
"""
import json, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BULLETIN = os.path.join(ROOT, 'media', 'bulletin')
PAGE = os.path.join(ROOT, 'rebuild.html')
START, END = '<!-- FUND:START', '<!-- FUND:END -->'
R_START, R_END = '<!-- REPORT:START', '<!-- REPORT:END -->'
# 週報原文的錯字，月報上網站時順手更正（經使用者同意）
FIXES = [('臨房鑑定', '鄰房鑑定'), ('建照執照', '建造執照'), ('---歷代志上：28：20', '— 歷代志上 28:20')]
CN = '一二三四五六七八九十'
NUM = re.compile(r'\d{1,3}(?:[,.]\d{3})+')


def source():
    """最新一期每月第一個主日（1–7 號）的週報裡，寫著「建堂進度／建堂專欄」的那一頁"""
    for d in sorted(os.listdir(BULLETIN), reverse=True):
        m = re.fullmatch(r'\d{4}-\d{2}-(\d{2})', d)
        tj = os.path.join(BULLETIN, d, 'text.json')
        if not m or int(m.group(1)) > 7 or not os.path.exists(tj):
            continue
        pages = json.load(open(tj, encoding='utf-8'))
        hits = [p for p, blocks in pages.items()
                if re.search(r'建堂(進度|專欄)', ''.join(b[4] for b in blocks))]
        if hits:
            return d, os.path.join(BULLETIN, d, sorted(hits)[-1])
    return None, None


def esc(t):
    return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def report_html(date, img):
    """把封底「建堂進度」的文字整理成段落：PDF 的換行是排版折行，要接回原本的段落"""
    blocks = json.load(open(os.path.join(os.path.dirname(img), 'text.json'), encoding='utf-8'))[os.path.basename(img)]
    lines = [b[4].strip() for b in blocks if b[4].strip() and not b[4].strip().isdigit()]
    i = next((k for k, l in enumerate(lines) if re.search(r'【建堂(進度|專欄)', l)), None)
    if i is None:
        return None
    issue = re.search(r'【[^｜|】]*[｜|]?\s*([^】]*)】', lines[i]).group(1).strip()
    if '建堂' in issue:                 # 只有【建堂專欄】、沒有月份
        issue = ''
    # 「3月刊」「2 月刊」統一成「三月刊」「二月刊」
    num = lambda n: CN[n - 1] if n <= 10 else '十' + CN[n - 11]
    issue = re.sub(r'(\d{1,2})\s*月', lambda m: num(int(m.group(1))) + '月', issue)
    tail = re.sub(r'^.*?】\s*', '', lines[i]) if '】' in lines[i] else ''   # 【…月刊】後面直接接標題的
    lines = lines[i + 1:]
    if tail and lines and lines[0] == tail:       # 同一句標題在 PDF 裡重複一次
        lines = lines[1:]
    lines = [l for l in lines if re.search(r'[\w一-鿿]', l)]       # 去掉只有符號的行（例如單獨的 *）
    full = max(len(l) for l in lines)
    marker = re.compile(rf'^(\d+[.、．]|[{CN}]+、|[※*＊†‧•●◎]|「)')
    cnhead = re.compile(rf'^[{CN}]+、')
    paras = []                    # [段落文字, 最後一行, 行數]
    for l in lines:
        if paras:
            text, last, n = paras[-1]
            short = len(last) < full * 0.8
            new = (marker.match(l)
                   or re.search(r'[。！？」：:]$', last)                       # 上一行是句尾
                   or (short and not re.search(r'[，、；。]', last))           # 沒有標點的短行＝標題
                   or re.search(r'\d+\s*[:：]\s*\d+\s*[）)]?$', last)        # 經文出處（哥林多前書14:40）結尾
                   or (n == 1 and short and (cnhead.match(text) or re.match(r'[※*＊†]', text))))  # 短標題
        else:
            new = True
        if new:
            paras.append([l, l, 1])
        else:
            paras[-1] = [paras[-1][0] + l, l, paras[-1][2] + 1]
    paras = [p[0] for p in paras]
    merged = []                       # 跨行的經文（「……」——出處）接成一段
    for p in paras:
        if merged and merged[-1].startswith('「') and '」' not in merged[-1]:
            merged[-1] += p
        else:
            merged.append(p)
    paras = merged
    VERSE = re.compile(r'^(「.*」)\s*(?:[—─－-]{1,2})\s*(\S.*\d+\s*[:：]\s*\d.*)$')
    VERSE2 = re.compile(r'^(\S+?\d+\s*[:：]\s*\d[\d–-]*)\s*(「[^」]*」)$')   # 出處寫在前面
    tagline, verse = (tail if 0 < len(tail) <= 30 and '月刊' not in tail else None), None
    out = []
    for p in paras:
        m = re.match(r'^\d+[.、．]\s*(.*)$', p)
        if not out and not tagline and not verse and len(p) <= 30 and not m and not re.search(r'[:：。]$', p)                 and '「' not in p and '進度' not in p:
            tagline = p
        elif VERSE2.match(p) and not verse and not out:
            q = VERSE2.match(p)
            verse = (q.group(2), q.group(1))
        elif VERSE.match(p):
            q = VERSE.match(p)
            if not verse and not out:
                verse = (q.group(1), q.group(2))
            else:
                out.append(f'<blockquote class="rp-verse">{esc(q.group(1))}<cite>{esc(q.group(2))}</cite></blockquote>')
        elif m:
            label, _, body = m.group(1).partition('：')
            item = f'<li><b>{esc(label)}</b>{esc(body)}</li>' if body else f'<li>{esc(label)}</li>'
            if out and out[-1].startswith('<ol'):
                out[-1] = out[-1][:-5] + item + '</ol>'
            else:
                out.append(f'<ol class="rp-list">{item}</ol>')
        elif re.match(rf'^[{CN}]+、', p) and len(p) > 24 and '：' in p:
            h, _, body = p.partition('：')
            out.append(f'<h3>{esc(h)}</h3>')
            out.append(f'<p>{esc(body)}</p>')
        elif re.match(rf'^[{CN}]+、', p) or (len(p) <= 18 and not re.search(r'[，。」]|[:：].', p)) or re.search(r'[:：]$', p):
            if not out and not tagline and not re.search(r'[:：]$', p) and not re.match(rf'^[{CN}]+、', p) and '進度' not in p:
                tagline = p
            else:
                out.append(f'<h3>{esc(re.sub(r"^[※*＊†]\s*|[:：]$", "", p))}</h3>')
        else:
            out.append(f'<p>{esc(re.sub(r"^[*＊]\s*", "", p))}</p>')
    # 去掉空段落、連續重複的小標
    out = [o for k, o in enumerate(out) if o not in ('<p></p>', '<h3></h3>') and not (k and o.startswith('<h3') and o == out[k - 1])]
    y, mo, d = (int(x) for x in date.split('-'))
    issue = num(mo) + '月刊'          # 依刊登的週報月份命名（12 月第一週週報刊登的＝十二月刊）
    head =f'<p class="rp-issue">{esc(issue)}</p>' if issue else ''
    tag = f'<p class="rp-tag">{esc(tagline)}</p>' if tagline else ''
    ver = (f'<blockquote class="rp-verse">{esc(verse[0])}<cite>{esc(verse[1])}</cite></blockquote>' if verse else '')
    body = '\n'.join(x for x in (head, tag, ver) if x)
    body += '\n<div class="rp-body">\n' + '\n'.join(out) + '\n</div>'
    body += f'\n<p class="rp-src">資料來源：<a href="bulletin.html#{date}">{y} 年 {mo} 月 {d} 日週報</a>封底</p>'
    return issue or '建堂專欄', body


ARCHIVE = os.path.join(ROOT, 'tools', 'building-report-archive.json')


def month_issues():
    """每個月第一份有「建堂進度／建堂專欄」的週報（有時不在第一週，例如 4 月刊在 4/12），不分年份"""
    found = {}
    for d in sorted(os.listdir(BULLETIN)):
        m = re.fullmatch(r'(\d{4}-\d{2})-\d{2}', d)
        tj = os.path.join(BULLETIN, d, 'text.json')
        if not m or m.group(1) in found or not os.path.exists(tj):
            continue
        pages = json.load(open(tj, encoding='utf-8'))
        hits = [p for p, blocks in pages.items()
                if re.search(r'建堂(進度|專欄)', ''.join(b[4] for b in blocks))]
        if hits:
            found[m.group(1)] = (d, os.path.join(BULLETIN, d, sorted(hits)[-1]))
    return [found[k] for k in sorted(found)]


def archive_cards():
    """2024–2025 的建堂專欄：那時的週報沒有放上網站，內容另外整理在 building-report-archive.json（照週報原文）"""
    if not os.path.exists(ARCHIVE):
        return []
    cards = []
    for it in json.load(open(ARCHIVE, encoding='utf-8')):
        y, mo, d = (int(x) for x in it['date'].split('-'))
        issue = (CN[mo - 1] if mo <= 10 else '十' + CN[mo - 11]) + '月刊'
        head = [f'<p class="rp-issue">{issue}</p>']
        if it.get('tag'):
            head.append(f'<p class="rp-tag">{esc(it["tag"])}</p>')
        if it.get('verse'):
            head.append(it['verse'])
        body = '\n'.join(head) + '\n<div class="rp-body">\n' + '\n'.join(it['body']) + '\n</div>'
        body += f'\n<p class="rp-src">資料來源：{y} 年 {mo} 月 {d} 日週報封底</p>'
        cards.append((it['date'], (issue, body)))
    return cards


def section_html(date):
    cards = [(d, report_html(d, img)) for d, img in month_issues()]
    cards = [(d, c) for d, c in cards if c]
    if not cards:
        return None
    have = {d[:7] for d, _ in cards}
    cards = [c for c in archive_cards() if c[0][:7] not in have] + cards
    cards.sort(key=lambda c: c[0])
    last = len(cards) - 1
    years = sorted({d[:4] for d, _ in cards})
    ly = cards[last][0][:4]
    yrs = ''.join(
        f'<button type="button" class="rp-year{" on" if y == ly else ""}" data-y="{y}">{y}</button>'
        for y in years)
    tabs = ''.join(
        f'<button type="button" class="rp-tab{" on" if i == last else ""}" data-i="{i}" data-y="{d[:4]}"'
        f'{"" if d[:4] == ly else " hidden"}>{esc(t)}</button>'
        for i, (d, (t, c)) in enumerate(cards))
    panels = ''.join(
        f'<article class="rp-card rp-panel" data-i="{i}" aria-label="{d[:4]} 年{esc(t)}">\n{c.replace(f">{t}</p>", f">{d[:4]} 年{t}</p>", 1)}\n</article>\n'
        for i, (d, (t, c)) in enumerate(cards))
    return f'''{R_START} 由 tools/fetch-building-fund.py 依每月第一週週報封底「建堂進度」自動更新（2024–2025 取自 tools/building-report-archive.json） -->
<section class="pad rp" id="report">
<div class="wrap rp-wrap">
<div class="sec-title reveal"><span class="en">Building Report</span><span class="zh">建堂月報</span></div>
<div class="rp-years" role="group" aria-label="年份">{yrs}</div>
<div class="rp-tabs" role="tablist" aria-label="建堂月報月份">{tabs}</div>
<div class="rp-track" tabindex="0">
{panels}</div>
</div>
</section>
<script src="js/report.js" defer></script>
{R_END}'''


def write_report(date, img):
    h = section_html(date)
    if not h:
        return print('封底找不到「建堂進度」文字，月報沿用上一版')
    for a, b in FIXES:
        h = h.replace(a, b)
    s = open(PAGE, encoding='utf-8').read()
    a, b = s.index(R_START), s.index(R_END) + len(R_END)
    if s[a:b] != h:
        open(PAGE, 'w', encoding='utf-8', newline='').write(s[:a] + h + s[b:])
        print(f'建堂月報更新（{date} 週報，含今年往期）')


def current_date():
    m = re.search(r'<!-- FUND:(\d{4}-\d{2}-\d{2}) -->', open(PAGE, encoding='utf-8').read())
    return m.group(1) if m else None


def solve(nums):
    """找出「目標 ＝ 已籌各項 ＋ 尚需」成立的那幾個數字，回傳 (目標, 已籌, 尚需)
    封底旁邊有時還有別的小表（例如無息借款名單），OCR 會把數字讀成交錯的一串，所以允許略過中間的數字"""
    from itertools import combinations
    for i, goal in enumerate(nums):
        if goal < 10 ** 8:
            continue
        after = [n for n in nums[i + 1:i + 13] if 0 < n < goal]
        for k in range(3, 7):
            for pick in combinations(range(len(after)), k):
                vals = [after[p] for p in pick]
                if sum(vals) == goal:
                    return goal, goal - vals[-1], vals[-1]
    return None


def ocr(img):
    from PIL import Image
    im = Image.open(img).convert('L')
    tmp = tempfile.mkdtemp()
    for scale in (2, 3, 1):
        f = os.path.join(tmp, f'p{scale}.png')
        im.resize((im.width * scale, im.height * scale), Image.LANCZOS).save(f)
        for psm in ('6', '4', '11'):
            out = subprocess.run(['tesseract', f, '-', '--psm', psm],
                                 capture_output=True, text=True).stdout
            nums = [int(re.sub(r'\D', '', n)) for n in NUM.findall(out)]
            r = solve(nums)
            if r:
                return r
    return None


def render(date, goal, raised, left):
    y, m, d = (int(x) for x in date.split('-'))
    pct = f'{raised / goal * 100:.1f}'
    return f'''{START} 由 tools/fetch-building-fund.py 依每月第一週週報封底「建堂專欄」自動更新 -->
      <!-- FUND:{date} -->
      <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:16px">
        <div>
          <p style="font-size:14px;opacity:.75">已籌得（{y} 年 {m} 月 {d} 日週報）</p>
          <p style="font-family:Inter,sans-serif;font-weight:500;font-size:clamp(40px,7vw,80px);line-height:1;letter-spacing:-.02em">$<span data-count="{raised}">{raised:,}</span></p>
        </div>
        <div class="fund-goal">
          <p style="font-size:14px;opacity:.75">第一階段目標</p>
          <p style="font-family:Inter,sans-serif;font-weight:500;font-size:clamp(22px,3vw,32px)">${goal:,}</p>
          <p style="margin-top:6px;font-size:16px;font-weight:700">總募款目標 6 億元</p>
        </div>
      </div>
      <div class="progress" data-progress="{pct}"><div class="bar"></div><div class="lbl"><span>{pct}%</span><span>尚需 ${left:,}</span></div></div>
      <p style="margin-top:16px;font-size:13.5px;opacity:.75">已籌得含建堂基金、會友無息借款與歷年奉獻及利息；依每月第一週週報封底「建堂專欄」更新，最新數字以教會報告為準</p>
      {END}'''


def write(date, r):
    s = open(PAGE, encoding='utf-8').read()
    a, b = s.index(START), s.index(END) + len(END)
    open(PAGE, 'w', encoding='utf-8', newline='').write(s[:a] + render(date, *r) + s[b:])
    print(f'建堂奉獻更新（{date} 週報）：已籌得 {r[1]:,} / 目標 {r[0]:,}，尚需 {r[2]:,}')


def main():
    args = sys.argv[1:]
    date, img = source()
    if '--report' in args:
        return write_report(date, img) if date else print('找不到月初週報的建堂專欄')
    if '--need' in args:
        sys.exit(0 if date and date != current_date() else 1)
    if '--nums' in args:
        nums = [int(n) for n in args[args.index('--nums') + 1].split(',')]
        if '--date' in args:
            date = args[args.index('--date') + 1]
        r = solve(nums)
        if not r:
            sys.exit('數字對不上：目標應該等於各項已籌加上尚需金額')
        return write(date, r)
    if not date:
        return print('找不到月初週報的建堂專欄，沿用目前的數字')
    if date == current_date():
        return print(f'建堂奉獻已是 {date} 週報的數字')
    r = ocr(img)
    if not r:
        return print(f'{date} 週報封底的建堂表格讀不出來或驗算不合，沿用目前的數字')
    write(date, r)


if __name__ == '__main__':
    main()
