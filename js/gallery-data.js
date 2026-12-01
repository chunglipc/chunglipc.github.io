/* =========================================================
   相簿資料：要新增照片，在對應相簿的 photos 加一行即可
   - src：大圖（建議寬 1600，WebP 或 JPG）
   - thumb：縮圖（建議寬 600）
   - w、h：大圖的寬高（像素）
   - caption：照片說明
   新增相簿：複製一整個 { id, title, … } 區塊
   ========================================================= */
window.ALBUMS = [
  {
    id: 'aerial',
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
    title: '舊堂裡的每個房間',
    en: 'INSIDE',
    desc: '主日學、副堂、教室、牧師辦公室……每個角落都有我們的故事。',
    photos: [
      { src: 'media/gallery/hall-0.webp', thumb: 'media/gallery/hall-0-t.webp', w: 1600, h: 1000, caption: '1F 副堂：講台、鋼琴與投影幕', tour: 'p01' },
      { src: 'media/gallery/hall-1.webp', thumb: 'media/gallery/hall-1-t.webp', w: 1600, h: 1000, caption: '1F 副堂：主日學孩子們的佈置', tour: 'p01' },
      { src: 'media/gallery/sundayschool-0.webp', thumb: 'media/gallery/sundayschool-0-t.webp', w: 1600, h: 1000, caption: 'B1 主日學教室', tour: 'p39' },
      { src: 'media/gallery/room305-1.webp', thumb: 'media/gallery/room305-1-t.webp', w: 1600, h: 1000, caption: '3F 305 教室：鋼琴與聖歌隊的詩班袍', tour: 'p08' },
      { src: 'media/gallery/room305-0.webp', thumb: 'media/gallery/room305-0-t.webp', w: 1600, h: 1000, caption: '3F 305 教室的書櫃', tour: 'p08' },
      { src: 'media/gallery/pastor-0.webp', thumb: 'media/gallery/pastor-0-t.webp', w: 1600, h: 1000, caption: '3F 牧師辦公室', tour: 'p11' },
      { src: 'media/gallery/room401-0.webp', thumb: 'media/gallery/room401-0-t.webp', w: 1600, h: 1000, caption: '4F 401 教室：長桌與吊扇', tour: 'p15' },
      { src: 'media/gallery/room401-1.webp', thumb: 'media/gallery/room401-1-t.webp', w: 1600, h: 1000, caption: '4F 401 教室的另一端', tour: 'p15' },
      { src: 'media/gallery/rooftop-0.webp', thumb: 'media/gallery/rooftop-0-t.webp', w: 1600, h: 1000, caption: '5F 頂樓：從背後看白色鐘塔與中平路', tour: 'p27' },
    ],
  },
  {
    id: 'life',
    title: '教會生活',
    en: 'CHURCH LIFE',
    desc: '主日、團契、聚餐、受洗、聖誕節……歡迎把你手機裡的教會照片分享給我們。',
    photos: [],
  },
];
