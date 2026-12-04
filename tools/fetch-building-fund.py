"""
建堂奉獻進度：依「最新一個月第一週」週報封底的「建堂專欄」更新 rebuild.html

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
        <div style="text-align:right">
          <p style="font-size:14px;opacity:.75">第一階段目標</p>
          <p style="font-family:Inter,sans-serif;font-weight:500;font-size:clamp(22px,3vw,32px)">${goal:,}</p>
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
