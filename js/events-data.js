/* =========================================================
   活動回顧（events.html）的資料
   每個活動一筆，新增時照下面的格式加一段就好（順序不拘，頁面會自動依日期排）：
   {
     id: 'legend-2025',                 // 英文代號，照片資料夾 media/events/<id>/ 用同一個
     type: 'camp',                      // 類型，代號見下面的 EVENT_TYPES
     date: '2025-08-22',                // 活動日期；只知道年份就寫 '2025'（同一年裡照這裡的先後排）
     when: '2025.8.22–23',              // 顯示的日期文字（可省略，省略就用 date）
     title: '2025 傳說對決營會',
     place: '',                         // 地點（可省略）
     desc: '',                          // 一段介紹（可省略）
     videos: ['YouTube 影片代號', …],    // 可省略
     photos: ['01.jpg', …],             // 放在 media/events/<id>/ 的照片（可省略）
     fb: [{ label: '相簿名稱', url: 'Facebook 相簿網址' }],   // 可省略
     album: 'Google 雲端硬碟資料夾網址',  // 「看全部照片」按鈕（可省略；網站上只放精選）
     thumbs: true,                      // 每張照片另有 -t.webp 縮圖（可省略）
   }
   第一張照片（沒有照片就用第一支影片）當封面。
   影片標題、日期取自教會 YouTube 頻道與網站相簿裡的原始名稱。
   ========================================================= */
/* 類型：[代號, 顯示名稱]，頁面照這裡的先後排 */
window.EVENT_TYPES = [
  ['camp', '營會與退修'],
  ['kids', '兒童營會'],
  ['season', '節期與主日'],
  ['special', '特別聚會'],
  ['church', '建堂與教會回顧'],
];
window.EVENTS = [
  /* ---------- 2026 ---------- */
  { id: 'newyear-eve-2026', type: 'season', date: '2026-12-31', title: '2026 跨年禱告會', place: '6 樓大堂',
    desc: '晚上 10 點開始，從敬拜、信息、感恩見證到燭光中的禱告，一起倒數迎接 2027 年。',
    photos: Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0') + '.webp'), thumbs: true, album: 'https://drive.google.com/drive/folders/1UmnMAkOTHKBxC9Kf3amyZqkP0ftm8pmu' },
  { id: 'baptism-2026', type: 'season', date: '2026-12-27', title: '洗禮與聖餐主日', place: '6 樓大堂',
    desc: '第二場禮拜舉行成人洗禮、堅信禮，並接納轉籍的弟兄姊妹，大家獻上祝福。',
    photos: Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0') + '.webp'), thumbs: true, album: 'https://drive.google.com/drive/folders/1GRt4_qc7f7eEcncWtzyoXc6Ia6-Y63xb' },
  { id: 'carols-2026', type: 'season', date: '2026-12-24', title: '2026 聖誕報佳音', place: '6 樓大堂集合',
    desc: '19:00 在大堂練詩歌，20:00 戴上聖誕帽出發，到中壢街頭報佳音。',
    photos: Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0') + '.webp'), thumbs: true, album: 'https://drive.google.com/drive/folders/136-lcjBsIIXVUCbfzJeRYlhxgxgAfKlK' },
  { id: 'christmas-140-2026', type: 'season', date: '2026-12-20', title: '聖誕暨 140 週年讚美禮拜與愛宴', place: '6 樓大堂',
    desc: '兩堂合為一場，詩班、青年與主日學孩子一起獻上讚美；禮拜後在錦家御宴舉行愛宴。',
    photos: Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0') + '.webp'), thumbs: true, album: 'https://drive.google.com/drive/folders/1CJw2jidc_5GGfxOSVWO-R2tW4uJh35f1' },
  { id: 'demolition-2026', type: 'church', date: '2026-11-01', title: '舊堂拆除動土禮拜',
    desc: '當天以合場禮拜為舊堂獻上感恩，禮拜後在舊堂廣場舉行拆除動土祝福禱告，大家也在地上用粉筆寫下對新堂的祝福。',
    photos: Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0') + '.webp'), thumbs: true, album: 'https://drive.google.com/drive/folders/1pLWXDr8ocZwqNYAixnhtsf-1ZF-61Vpi' },
  { id: 'anniv140-walk-2026', type: 'special', date: '2026-10-31', title: '慶 140 週年：跟著馬偕遊中壢', place: '新勢公園出發',
    desc: '從新勢公園出發，透過走讀與闖關，一起回憶與數算上帝在中壢 140 年的恩典。',
    photos: Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0') + '.webp'), thumbs: true, album: 'https://drive.google.com/drive/folders/1Gvp-JQfL3KR3Eyv1bBDJBhMbwNVcfZlk' },
  { id: 'easter-2026', type: 'season', date: '2026', title: '2026 受難復活',
    fb: [{ label: '2026 受難復活', url: 'https://www.facebook.com/media/set/?set=a.1402049298630703&type=3' }] },

  /* ---------- 2025 ---------- */
  { id: 'legend-2025', type: 'camp', date: '2025-08-22', when: '2025.8.22–23', title: '2025 傳說對決營會：成為神隊友',
    videos: ['7gUF40Dkq8o'] },
  { id: 'kids-camp-2025', type: 'kids', date: '2025', title: '2025 兒童夏令營', videos: ['t1tQdC0DD1E'] },
  { id: 'leaders-2025', type: 'camp', date: '2025', title: '2025 領袖生命更新營',
    fb: [{ label: '2025 領袖生命更新營', url: 'https://www.facebook.com/media/set/?set=a.1121512270017742&type=3' }] },
  { id: 'gospel-sunday-2025', type: 'season', date: '2025', title: '2025 福音主日',
    fb: [{ label: '2025 福音主日', url: 'https://www.facebook.com/media/set/?set=a.1142199787948990&type=3' }] },
  { id: 'youth-sunday-2025', type: 'season', date: '2025', title: '2025 青年主日',
    fb: [{ label: '2025 青年主日', url: 'https://www.facebook.com/media/set/?set=a.1122663439902625&type=3' }] },

  /* ---------- 2024 ---------- */
  { id: 'review-2024', type: 'church', date: '2024', title: '2024 回顧感恩', videos: ['DUaVtgCNSOU'] },
  { id: 'christmas-2024', type: 'season', date: '2024', title: '2024 一家一菜＋報佳音',
    fb: [{ label: '2024 一家一菜＋報佳音', url: 'https://www.facebook.com/media/set/?set=a.1016836500485320&type=3' }] },
  { id: 'lighting-2024', type: 'season', date: '2024', title: '2024 聯合點燈',
    fb: [{ label: '2024 聯合點燈', url: 'https://www.facebook.com/media/set/?set=a.999497635552540&type=3' }] },
  { id: 'harvest-2024', type: 'season', date: '2024', title: '2024 收割主日',
    fb: [{ label: '2024 收割主日', url: 'https://www.facebook.com/media/set/?set=a.973650491470588&type=3' }] },
  { id: 'concert-2024', type: 'special', date: '2024', title: '2024 社區福音音樂會',
    fb: [{ label: '2024 社區福音音樂會', url: 'https://www.facebook.com/media/set/?set=a.984022390433398&type=3' }] },
  { id: 'elders-retreat-2024', type: 'camp', date: '2024', title: '2024 長執同工退修會',
    fb: [{ label: '2024 長執同工退修會', url: 'https://www.facebook.com/media/set/?set=a.968350045333966&type=3' }] },
  { id: 'legend-2024', type: 'camp', date: '2024-08-23', when: '2024.8.23–24', title: '2024 傳說對決營會：遇見神隊友',
    videos: ['Rqrsw73qlmI'],
    fb: [{ label: '2024 傳說對決營會', url: 'https://www.facebook.com/media/set/?set=a.926406779528293&type=3' }] },
  { id: 'kids-camp-2024', type: 'kids', date: '2024', title: '2024 兒童夏令營', videos: ['eLE8T_ROAkE'] },
  { id: 'gls-2024', type: 'special', date: '2024', when: '2023/24', title: '2023/24 GLS 台灣領袖高峰會：中壢開放場',
    videos: ['nVk_QHuFyxU'] },

  /* ---------- 2023 ---------- */
  { id: 'hsinchu-60-2023', type: 'special', date: '2023-10-28', title: '新竹大專學生中心 60 週年感恩禮拜', videos: ['Q7PhL37mgfg'] },
  { id: 'outdoor-2023', type: 'special', date: '2023-10-15', title: '野外禮拜：淡江中學', videos: ['KS5VA7qyzlQ'] },
  { id: 'retreat-2023', type: 'camp', date: '2023', title: '2023 退修會：從心合一', videos: ['Rnt4ih0efU0'] },
  { id: 'teachers-2023', type: 'camp', date: '2023', title: '2023 主日學老師退修會：回到原(圓)點', videos: ['DuS8egyQp-Q'] },
  { id: 'music-camp-2023', type: 'kids', date: '2023', title: '2023 暑假快樂兒童音樂營', videos: ['MRmkzgQOFk4'] },
  { id: 'kids-camp-2023', type: 'kids', date: '2023', title: '2023 兒童夏令營', videos: ['oFwFV4Lx2QM'] },

  /* ---------- 2022 ---------- */
  { id: 'christmas-2022', type: 'season', date: '2022-12-24', title: '2022 聖誕節',
    desc: '', videos: ['nU5NFmEEk8g', '728byrjAnEw', 'SGuqJPJGCzM', 'xRWvtMv_aEw', 'Lh80nPjd99Y'] },
  { id: 'music-camp-2022', type: 'kids', date: '2022', title: '2022 暑假快樂兒童音樂營', videos: ['lRysO-oSk3Y', 'vCPrAS7wuGs'] },
  { id: 'kids-camp-2022', type: 'kids', date: '2022', title: '2022 兒童夏令營', videos: ['1yzPyo4vLlA'] },

  /* ---------- 2021 ---------- */
  { id: 'christmas-2021', type: 'season', date: '2021-12-19', title: '2021 聖誕節：以愛之名耶穌罩你',
    videos: ['gWlaFPGVTh4', 'ncoqu8t-mTU', '52cZaffpSEc', 'QFmKyHR4HzE'] },
  { id: 'building-2021', type: 'church', date: '2021', title: '2021 建堂異象', videos: ['dcJphHWN56g', 'sbS7lJuG_Xo'] },

  /* ---------- 更早 ---------- */
  { id: 'anniv-130', type: 'church', date: '2016', title: '設教 130 週年', videos: ['_3IE4mnVqyk'] },
];
