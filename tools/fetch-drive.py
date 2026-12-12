"""
從教會公開的 Google Drive「週報」資料夾，自動抓新上傳的週報並上架

    python tools/fetch-drive.py

- 讀取資料夾裡「YYYY年M月」的子資料夾（含之後新增的月份），找出「主日週報*.pdf」
- 已上架過的檔案記在 media/bulletin/sources.json，只下載新的
- 下載後交給 build-bulletins.py 轉檔（同樣會略過奉獻報告、遮掉關懷小組的聯絡資料）
- 資料夾是公開分享的，不需要帳號或金鑰
GitHub Actions 每週六晚上、週日會自動執行（.github/workflows/deploy.yml）
"""
import html, json, os, re, subprocess, sys, tempfile, urllib.request

ROOT_FOLDER = '1OSJsgO5AKr8HDMRHtzCEL_OwC4og3E-s'   # 「週報」資料夾
MIN_YEAR = 2026                                      # 從這一年開始上架
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCES = os.path.join(ROOT, 'media', 'bulletin', 'sources.json')
UA = {'User-Agent': 'Mozilla/5.0 (church-website bulletin sync)'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def list_folder(fid):
    """回傳 (子資料夾[(id, 名稱)], 檔案[(id, 名稱)])"""
    page = get(f'https://drive.google.com/embeddedfolderview?id={fid}').decode('utf-8', 'replace')
    entries = re.findall(r'<a href="https://drive\.google\.com/(drive/folders|file/d)/([\w-]+)[^"]*"[^>]*>.*?'
                         r'class="flip-entry-title">([^<]+)<', page, re.S)
    folders = [(i, html.unescape(n).strip()) for k, i, n in entries if k == 'drive/folders']
    files = [(i, html.unescape(n).strip()) for k, i, n in entries if k == 'file/d']
    return folders, files


def main():
    seen = json.load(open(SOURCES, encoding='utf-8')) if os.path.exists(SOURCES) else {}
    folders, files = list_folder(ROOT_FOLDER)
    for fid, name in folders:
        m = re.match(r'(\d{4})年', name)
        if m and int(m.group(1)) >= MIN_YEAR:
            files += list_folder(fid)[1]
    new = [(i, n) for i, n in files if n.startswith('主日週報') and n.lower().endswith('.pdf') and i not in seen]
    if not new:
        print('沒有新的週報')
        return
    tmp = tempfile.mkdtemp()
    for i, n in new:
        data = get(f'https://drive.usercontent.google.com/download?id={i}&export=download')
        if not data.startswith(b'%PDF'):
            print('  不是 PDF，略過：', n)
            continue
        open(os.path.join(tmp, n), 'wb').write(data)
        print('  下載：', n)
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build-bulletins.py'), tmp], check=True)
    for i, n in new:
        seen[i] = n
    json.dump(seen, open(SOURCES, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'上架 {len(new)} 份新週報')


if __name__ == '__main__':
    main()
