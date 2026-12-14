# 中壢長老教會網站

純 HTML / CSS / JS，不需要安裝任何套件，可直接放到任何靜態網站空間（GitHub Pages、Netlify、學校或教會主機皆可）。

## 檔案
| 檔案 | 內容 |
|---|---|
| `index.html` | 首頁 |
| `about.html` | 關於我們／信仰／牧者 |
| `history.html` | 教會歷史（年代時間軸、舊堂照片） |
| `prayer.html` | 禱告 144（敬拜詩歌、默想經文、代禱卡片、引導禱告、守望時段與總表）。**每週內容改 Google 文件「禱告 144 每週內容」**（格式見 `tools/prayer-template.txt`，由 `tools/fetch-prayer.py` 每天自動更新） |
| `media.html` | 講道與靈修：最新主日禮拜（直播清單自動更新）、2018–2025 講道與 2018–2023 每日靈修（`js/media-data.js`：舊網站部分由 `tools/import-oldsite.py` 一次搬來，2023/7–2025 講道由 `tools/fetch-sermon-archive.py` 從 YouTube 主日禮拜播放清單補上）、禱告會、課程與系列播放清單（寫在 `js/media.js`） |
| `visit.html` | 第一次來：主日流程、聚會一覽、帶小孩來、新朋友常見問題、交通（頁首「第一次來 →」與右下角按鈕都連到這裡） |
| `worship.html` | 聚會時間、交通地圖 |
| `groups.html` | 團契、事工課程、講道 |
| `rebuild.html` | 建堂計劃（時間軸、奉獻帳戶） |
| `giving.html` | 奉獻：經常費帳戶與建堂專戶、線上奉獻目前是**模擬流程**（`js/giving.js`，不扣款、不送資料），之後串接金流再換成真正的付款 |
| `news.html` | 最新消息 |
| `css/style.css` | 全站樣式（顏色在最上方 `:root`） |
| `js/main.js` | 共用選單、頁尾、聯絡資訊（改這裡全站一起更新） |

## 常見修改
- **新增消息**：改 `js/news-data.js` 的 `items`，每則寫 `start`／`end`（還沒定結束日就寫 `null`，並在 `endNote` 註明待確認）和 `source`（出處，例如「2026/12/6 週報第 8 頁」）。網站依時間自動顯示「即將舉行／進行中」；有結束日的活動過了當天，隔天自動從首頁和消息頁移除，`end: null` 的會一直保留；首頁顯示最近的 4 則；`calendar: true` 的活動也會進行事曆。舊連結 `news.html#n1` 仍有效。
- **主日禮拜異動（合場、改時間）**：在 `js/news-data.js` 的 `changes` 加一筆（日期、時間、說明、`from` 公告日、出處），首頁第一屏會從公告日顯示到當天。平常的 08:30／10:15 不用動。
- **新增講道**：在 `groups.html` 的 `#sermons` 複製一個 `<div class="sermon">`。
- **直播連結**：`groups.html` 搜尋 `TODO`，把 `href="#"` 換成 YouTube 頻道網址。
- **重建進度**：`rebuild.html` 的時間軸，完成的項目 class 用 `tl-item done`，進行中用 `tl-item now`。標示「待補」的地方請補上正確資訊。

## 3D 與空拍
- **首頁 3D 導覽**（`js/hero3d.js`）：可切換「舊堂」（依 2026 年空拍影像建模）與「新堂」（示意）。熱點 A–E 的文字在檔案最上方的 `MODES`。
- **新堂 3D（建築師模型）**：`models/nc-full.dat`（桌機，約 10 MB）、`models/nc-lite.dat`（手機，約 3 MB；兩個都打亂過，只供網站瀏覽，原檔不放在程式庫），由建築師的 `中壢長老教會3D模型.skp`（SketchUp 2024）用 Blender 5.3＋開源外掛 [Sketchup_Importer](https://github.com/RedHaloStudio/Sketchup_Importer) 0.27 轉出：只留建築本體、刪掉周邊街景／家具／人物／地下室，貼圖縮到 512（手機 256），Draco 壓縮。
  - 建堂頁 `rebuild.html#model`：可旋轉縮放的展示（`js/newchurch3d.js`），捲到附近才下載；載入前顯示 `media/newchurch-poster.webp`。
  - 首頁 3D：先顯示示意模型，按「新堂」時才下載建築師模型並替換（同大小，熱點不用改）。
  - 建築師之後若改設計：重新匯入新的 `.skp`、輸出同檔名的兩個 `.glb` 覆蓋即可。
- **舊堂空拍捲動**（`rebuild.html#drone`、`js/drone.js`）：影格在 `media/drone/`（116 張，取自空拍影片 263–292 秒）。字幕在 `rebuild.html` 的 `.cap`，`data-at` 是出現的捲動進度（0–1）。

- **舊堂 360° 參觀**（`tour.html`、`js/tour.js`）：使用開源的 [Photo Sphere Viewer](https://github.com/mistic100/Photo-Sphere-Viewer)（MIT）＋虛擬導覽外掛。42 張全景在 `media/pano/`（已縮成 4096×2048，原檔在 `D:\建堂\360中壢教會`）。名稱與樓層在 `tour.js` 的 `PANOS`；網址加 `#p15` 可直接開某一張。
  - **校正地上的箭頭**：打開 `tour.html?edit`，在左側面板點一個目的地，再點畫面上通往那裡的門口或樓梯。全部校正完按「複製全部設定」，貼進 `js/tour-links.json` 存檔即可。
  - **回憶標記**：在 `tour.js` 的 `MEMORIES` 加上 `{ node, yaw, pitch, title, text }`（座標可用校正模式點選取得）。

## 相簿與行事曆
- **相簿**（`photos.html`）：使用 [PhotoSwipe](https://github.com/dimsemenov/PhotoSwipe)（MIT）。照片清單在 `js/gallery-data.js`，照片放 `media/gallery/`（大圖約 1600 寬、縮圖約 600 寬），每張填 `src`、`thumb`、`w`、`h`、`caption`；「舊堂裡的每個房間」用 360° 全景呈現（`js/rooms360.js`）：`tour: 'p01'` 是全景編號（檔案放 `media/rooms360/`，`media/pano/` 不會上線），`yaw` 是一開始面向的角度。
- **行事曆**（`news.html` 上方）：使用 [FullCalendar](https://github.com/fullcalendar/fullcalendar)（MIT）。每週聚會與特別活動在 `js/calendar.js` 的 `WEEKLY`、`EVENTS`。
  - 想改成同工直接在 Google 日曆維護：把日曆設為公開，到 Google Cloud 建立 Calendar API 金鑰，填進 `calendar.js` 最上方的 `GOOGLE.apiKey` 與 `GOOGLE.calendarId`。

## 主日週報（`bulletin.html`）
- 書架上方「閱讀本週週報」自動帶最新上架的一期；首頁「本週週報」連到 `bulletin.html#latest`，也會直接開最新一期。
- 翻閱時上方可切「原刊圖片／文字版」：文字版把禮拜程序與消息報告組成可放大、會換行的文字（由 PDF 文字層自動產生，以原刊為準）。
- 頁碼：奉獻報告、關懷小組聯絡資料那幾頁不上網，所以會跳號；翻閱器顯示「第幾張／共幾張・原刊第幾頁」，資訊欄會列出略過的原刊頁碼。
- 書架上每一期是一本 3D 小書（書背顏色取自每期封面的主要顏色）；上方切換年份，書架可用滑鼠拖曳（有慣性與傾斜），點書背抽出、點封面線上翻閱；網址加 `#2026-10-25` 可直接打開某一期。
- 「PDF 下載・歷年週報」連到教會的 Google Drive 資料夾。
- **自動上架**：同工把週報 PDF 上傳到 Google Drive「週報」資料夾的月份子資料夾（例如「2026年12月」，檔名維持「主日週報…pdf」）即可。GitHub Actions 每週六 20:00、週日 13:00／20:00 會自動抓新檔、轉檔、上架（	ools/fetch-drive.py；已上架的記在 media/bulletin/sources.json）。想立刻更新：到 GitHub 的 Actions →「Deploy site」→ Run workflow。
- **文字可選取、可搜尋**：翻閱時圖片上疊了一層透明文字（	ext.json），可以反白複製；書架上方的搜尋框會搜講題、經文、講員和每頁內文（media/bulletin/search.json）。
- **主日禮拜直播**：每一期下方會放當週的禮拜直播：兩場時並排顯示（先台語、後華語），合場只放一個。影片來自教會 YouTube 的「2026主日禮拜」播放清單（之後的年份照「YYYY主日禮拜」命名即可），標題要有日期，例如「華語禮拜LIVE直播 | 中壢長老教會 | 2026.12.6」。每次部署時由 `tools/fetch-livestreams.py` 自動更新 `js/livestreams.js`。
- **手動上架**（不想等自動時）：把新的「主日週報*.pdf」放在 `church-website` 的上一層資料夾，執行
  `python tools/build-bulletins.py`（第一次先 `pip install pymupdf pillow`），再 `git add -A`、`git commit`、`git push`。
  會自動讀出日期、週數、講題、經文、講員、金句，並把每頁轉成圖片放到 `media/bulletin/日期/`。
- **隱私**：「主日禮拜奉獻報告」（姓名與金額）和「關懷小組聚會時間地點」（電話、住家）會自動略過、不上網站——判斷方式是頁面含「奉獻報告」字樣，或除了封面外幾乎沒有文字（掃描圖片頁）。執行時畫面會列出略過了哪幾頁，請確認。

## YouTube 頻道聯動
- 首頁「在家也能一起敬拜」與團契頁「主日的話語」會自動顯示頻道最新的主日講道與短片（`js/youtube.js`）。
- 影片清單存在 `js/videos.js`，**更新方式**：在 `church-website` 資料夾執行
  `powershell -ExecutionPolicy Bypass -File update-videos.ps1`
  （讀取頻道的公開 RSS，不需要 API 金鑰）。
- **自動更新**：網站上線後改由 GitHub Actions 每週日 13:00、20:00 自動更新（`.github/workflows/deploy.yml`）。本機的 Windows 排程「ChungliChurch-UpdateYouTube」已停用（2026-12-01），需要時可在工作排程器重新啟用。
- 講道標題格式「【講題】講員 | 台語禮拜LIVE直播 | 中壢長老教會 | 2026.11.22」會自動拆成講題、講員、語言、日期；維持這個命名習慣即可。
- 播放器採「點了才載入」＋ youtube-nocookie 隱私模式，不拖慢網頁。

## 效能與分享
- 360° 全景是 WebP：桌機載 `pXX.webp`（4096 寬），手機或省流量模式載 `pXX-m.webp`（2048 寬），手機只預載同一層。
- 舊堂空拍：桌機用 `media/drone/dXXXX.jpg`，手機用 `mXXXX.webp`（640 寬）。
- 首頁 3D 在手機上關閉陰影、降低解析度、少畫一圈街廓；全站 three.js 統一為 0.185.1。
- 分享預覽圖：`media/og.jpg`（1200×630）。網站上線後，請把各頁 `og:image` 改成完整網址（例如 `https://你的網域/media/og.jpg`），LINE/Facebook 才抓得到。
- 首頁有 schema.org「Church」結構化資料（地址、電話、聚會時間），方便 Google 顯示。

## 上線（GitHub Pages）
**已上線**：https://chunglipc.github.io/ （程式庫：https://github.com/chunglipc/chunglipc.github.io，屬於教會帳號 chunglipc）

舊網址 https://felixleong3636.github.io/clpc-website/ 會自動轉到新網址。

**之後要改網站**：在這個資料夾改好檔案後執行 `git add -A`、`git commit -m "說明"`、`git push`，約 1 分鐘後網站自動更新。

首次設定步驟（已完成，留作紀錄）：
1. 用教會的 GitHub 帳號 `chunglipc` 建立 repository `chunglipc.github.io`（名稱用「帳號.github.io」，網址就不會多一層路徑），把 `church-website` 資料夾裡的所有檔案（含 `.github`）上傳到 `main` 分支。
2. 到 repository 的 **Settings → Pages**，Source 選 **GitHub Actions**。
3. 到 **Actions** 分頁，打開「Deploy site」，按 **Run workflow**。完成後會顯示網址。
4. 之後每週日 13:00、20:00 會自動抓 YouTube 新影片並重新部署，本機排程可以停用。
5. 部署時會自動：把 `og:image` 改成完整網址、GitHub 版加 `noindex` 並用 canonical 指向正式站 https://clpc.myds.me 、填好 `robots.txt`。網站地圖 `sitemap.xml` 由 NAS 同步腳本產生（正式站才給 Google 收錄）。
6. 要用自己的網域：Settings → Pages → Custom domain 填網域，再到網域商設定 DNS（CNAME 指向 `帳號.github.io`）。

## 本機預覽
在 PowerShell 執行：`powershell -ExecutionPolicy Bypass -File church-website\serve.ps1`，再打開 http://localhost:8080

## 無障礙

- 依 WCAG 2.1 AA：文字對比至少 4.5:1。橘色文字用 `--red-ink`，白字的橘色底用 `--red-strong`，原本的 `--red` 只用在裝飾（線條、進度條、圓點）
- 每頁都有 `<main>`、「跳到主要內容」連結、鍵盤焦點框；區塊標題標成第二層標題
- 頁尾「開啟無障礙模式」（右下角浮動按鈕目前關閉，`js/main.js` 的 `SHOW_A11Y_BUTTON` 改 true 可恢復）：一鍵開關無障礙模式，同時套用 大字、高對比、連結加底線、減少動態效果
  - CSS 另外保留 `a11y-size-2`（特大字）和 `a11y-spacing`（加大行距字距），目前按鈕沒有用到
  - 設定存在瀏覽器的 localStorage（`clpc-a11y`），每頁 `<head>` 的一行小程式會在畫面出現前先套用
  - 新增頁面時，記得複製 `<head>` 裡那一行 `clpc-a11y` 的 `<script>`
