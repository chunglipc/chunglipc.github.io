"""部署時給網站自己的 JS／CSS 加上版本標記（?v=提交代號），
讓瀏覽器每次更新後馬上抓新檔，不會沿用 10 分鐘內的舊版快取。

只改部署用的檔案（GitHub Actions 裡），程式庫裡的原始檔不動，本機預覽照常。
  - *.html：src="js/x.js"、href="css/x.css"
  - js/*.js、js/ar2/*.js：import './x.js'、import('./x.js')、字串裡的 'js/x.js'
用法：python tools/stamp-assets.py <版本>
"""
import re, sys, pathlib

ver = sys.argv[1]
root = pathlib.Path(__file__).resolve().parent.parent
html_re = re.compile(r'((?:src|href)=")((?:js|css)/[\w./-]+\.(?:js|css))(")')
js_re = re.compile(r"""(['"`])((?:\./|js/)[\w./-]+\.js)\1""")

n = 0
for f in root.glob('*.html'):
    s = f.read_text(encoding='utf-8')
    t = html_re.sub(lambda m: f'{m[1]}{m[2]}?v={ver}{m[3]}', s)
    if t != s: f.write_text(t, encoding='utf-8'); n += 1
for f in [*(root / 'js').glob('*.js'), *(root / 'js').glob('ar2/*.js')]:
    s = f.read_text(encoding='utf-8')
    t = js_re.sub(lambda m: f'{m[1]}{m[2]}?v={ver}{m[1]}', s)
    if t != s: f.write_text(t, encoding='utf-8'); n += 1
print(f'stamped v={ver} in {n} files')
