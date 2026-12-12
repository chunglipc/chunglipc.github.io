/* =========================================================
   相簿資料：要新增照片，在對應相簿的 photos 加一行即可
   - src：大圖（建議寬 1600，WebP 或 JPG）
   - thumb：縮圖（建議寬 600）
   - w、h：大圖的寬高（像素）
   - caption：照片說明
   新增相簿：複製一整個 { id, title, … } 區塊
   - fb：在教會 Facebook 上的相關相簿（照片還沒放進網站前，先連過去看）
   - hidden: true：先不顯示這本相簿；要放回來就把這一行刪掉
   - 只放可以長久留存的照片；活動海報、報名通知這類有時效的不放
   ========================================================= */
window.ALBUMS = [
  {
    id: 'aerial',
    hidden: true,
    title: '從天空看舊堂',
    en: 'AERIAL',
    desc: '2025 年拆除前，用空拍機留下中平路上白色鐘塔的模樣。',
    photos: [
      { src: 'media/gallery/aerial-facade.webp', thumb: 'media/gallery/aerial-facade-t.webp', w: 1000, h: 528, caption: '鐘塔正面：紅色直書「中壢教會」與五扇尖拱彩繪玻璃' },
      { src: 'media/gallery/aerial-street.webp', thumb: 'media/gallery/aerial-street-t.webp', w: 1000, h: 528, caption: '中平路與禮拜堂，後方是教育館' },
      { src: 'media/gallery/aerial-orbit.webp', thumb: 'media/gallery/aerial-orbit-t.webp', w: 960, h: 507, caption: '空拍機環繞鐘塔' },
      { src: 'media/gallery/aerial-roof.webp', thumb: 'media/gallery/aerial-roof-t.webp', w: 1000, h: 528, caption: '十字架的影子落在禮拜堂屋頂上' },
      { src: 'media/gallery/aerial-top.webp', thumb: 'media/gallery/aerial-top-t.webp', w: 1000, h: 528, caption: '從正上方看舊堂與街角' },
    ],
  },
  {
    id: 'rooms',
    pano: true,   // 用 360° 全景呈現（js/rooms360.js）
    title: '舊堂裡的每個房間',
    en: 'INSIDE',
    desc: '主日學、副堂、教室、牧師辦公室……每個角落都有我們的故事。',
    photos: [
      { src: 'media/gallery/hall-0.webp', thumb: 'media/gallery/hall-0-t.webp', w: 1600, h: 1000, caption: '1F 副堂：講台、鋼琴與投影幕', tour: 'p01', yaw: 180 },
      { src: 'media/gallery/hall-1.webp', thumb: 'media/gallery/hall-1-t.webp', w: 1600, h: 1000, caption: '1F 副堂：主日學孩子們的佈置', tour: 'p01', yaw: -90 },
      { src: 'media/gallery/sundayschool-0.webp', thumb: 'media/gallery/sundayschool-0-t.webp', w: 1600, h: 1000, caption: 'B1 主日學教室', tour: 'p39', yaw: -90 },
      { src: 'media/gallery/room305-1.webp', thumb: 'media/gallery/room305-1-t.webp', w: 1600, h: 1000, caption: '3F 305 教室：鋼琴與聖歌隊的詩班袍', tour: 'p08', yaw: 90 },
      { src: 'media/gallery/room305-0.webp', thumb: 'media/gallery/room305-0-t.webp', w: 1600, h: 1000, caption: '3F 305 教室的書櫃', tour: 'p08', yaw: -90 },
      { src: 'media/gallery/pastor-0.webp', thumb: 'media/gallery/pastor-0-t.webp', w: 1600, h: 1000, caption: '3F 牧師辦公室', tour: 'p11', yaw: -90 },
      { src: 'media/gallery/room401-0.webp', thumb: 'media/gallery/room401-0-t.webp', w: 1600, h: 1000, caption: '4F 401 教室：長桌與吊扇', tour: 'p15', yaw: 180 },
      { src: 'media/gallery/room401-1.webp', thumb: 'media/gallery/room401-1-t.webp', w: 1600, h: 1000, caption: '4F 401 教室的另一端', tour: 'p15', yaw: 0 },
      { src: 'media/gallery/rooftop-0.webp', thumb: 'media/gallery/rooftop-0-t.webp', w: 1600, h: 1000, caption: '5F 頂樓：從背後看白色鐘塔與中平路', tour: 'p27', yaw: -152 },
    ],
  },
  {
    id: 'feasts',
    hidden: true,
    title: '節期與特別主日',
    en: 'FEASTS',
    desc: '受難復活、待降節點燈、聖誕報佳音，還有收割主日、福音主日、青年主日——一年四季一起記念上帝的作為。',
    fb: [
      { label: '2026 受難復活', url: 'https://www.facebook.com/media/set/?set=a.1402049298630703&type=3' },
      { label: '2024 聯合點燈', url: 'https://www.facebook.com/media/set/?set=a.999497635552540&type=3' },
      { label: '2024 一家一菜＋報佳音', url: 'https://www.facebook.com/media/set/?set=a.1016836500485320&type=3' },
      { label: '2024 收割主日', url: 'https://www.facebook.com/media/set/?set=a.973650491470588&type=3' },
      { label: '2025 福音主日', url: 'https://www.facebook.com/media/set/?set=a.1142199787948990&type=3' },
      { label: '2025 青年主日', url: 'https://www.facebook.com/media/set/?set=a.1122663439902625&type=3' },
    ],
    photos: [],
  },
  {
    id: 'camps',
    hidden: true,
    title: '營會與退修',
    en: 'CAMPS & RETREATS',
    desc: '營會、領袖生命更新營、長執同工退修會，在主裡一起被更新。',
    fb: [
      { label: '2025 領袖生命更新營', url: 'https://www.facebook.com/media/set/?set=a.1121512270017742&type=3' },
      { label: '2024 長執同工退修會', url: 'https://www.facebook.com/media/set/?set=a.968350045333966&type=3' },
      { label: '2024 傳說對決營會', url: 'https://www.facebook.com/media/set/?set=a.926406779528293&type=3' },
    ],
    photos: [],
  },
  {
    id: 'outreach',
    hidden: true,
    title: '福音與社區',
    en: 'OUTREACH',
    desc: '社區福音音樂會、報佳音，把好消息帶到中壢的街頭巷尾。',
    fb: [
      { label: '2024 社區福音音樂會', url: 'https://www.facebook.com/media/set/?set=a.984022390433398&type=3' },
    ],
    photos: [],
  },
  {
    id: 'life',
    hidden: true,
    title: '教會生活',
    en: 'CHURCH LIFE',
    desc: '主日、團契小組、愛宴聚餐、受洗、見證分享……歡迎把你手機裡的教會照片分享給我們。',
    fb: [
      { label: '2024 見證分享', url: 'https://www.facebook.com/media/set/?set=a.1001670212001949&type=3' },
    ],
    photos: [],
  },
];
