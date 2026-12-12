/* =========================================================
   首頁 3D 新堂模型（Three.js）
   - 拖曳旋轉視角、滾輪縮放、點選 A–E 熱點跳到對應介紹
   - 新堂：先顯示程式畫的示意模型，切到「新堂」時才下載建築師模型
     （輕量版，首頁顯示尺寸小，一律用輕量版），載好後自動替換。
   - 模型載入共用 js/newchurch-model.js 的 loadNewChurch()。

   效能（2026-12）：
   - 先顯示靜態圖（media/hero3d-poster*.webp），頁面載完、瀏覽器閒置時才下載 Three.js
   - 不支援 WebGL／省流量模式：只顯示靜態圖
   - 街廓、舊堂、示意新堂各自合併成少數幾個網格（約 170 → 20 次繪製）
   - 影子只在切換舊堂／新堂時重算；沒在動就不重畫；畫面外、背景分頁暫停
   - 自動旋轉時手機限 30fps；太慢會自動降解析度
   ========================================================= */
import { webglOK, tier, reduceMotion, createLoop } from './three-perf.js';

let THREE, OrbitControls, mergeGeometries;


const COLORS = {
  wall: 0xffffff, ground: 0xf4f2ee, line: 0x111111,
  blue: 0x1f2bff, glass: 0x8fc8f0, orange: 0xff6a13,
};

/* 兩個模式：舊堂（依 2026 空拍影像建模）／新堂（示意）
   每個模式有自己的熱點位置、說明卡內容、橘色箭頭位置 */
const MODES = {
  first: {
    note: '第一代禮拜堂・依口述與老照片復刻示意',
    // photo：點橘色箭頭跳出的實景照片（沒有就不能點）；說明只寫照片上或網站已有的資訊
    photo: { src: 'media/eras/gen1-1915.webp', w: 848, h: 597, cap: '第一代禮拜堂・1915 年',
      alt: '1915 年第一代禮拜堂的黑白老照片：山牆上有十字架的小禮拜堂，前面是圍牆與拱形院門' },
    view: 44, ty: 4,
    // 第一代座標是 Blender 模型座標（U）：[x, y, 高]，見 firstPos()
    marker: [-2.5, 5.3, 13],
    spots: [
      { id: 'A', pos: [-2.5, 5.3, 9.5], en: 'FIRST CHAPEL', zh: '第一代禮拜堂', desc: '依老照片比例重建的示意模型：雙坡屋頂、山牆正面朝大水溝。屋瓦、柱色與細部工法為暫估，仍待史料確認。', href: 'history.html', cta: '教會歷史' },
      { id: 'B', pos: [-14.9, 20.7, 3.5], en: 'GATE', zh: '院門與石路', desc: '院門的鐵拱面向石頭路，門旁掛著布告欄；牆外有窄水溝，以石板跨過。位置與尺寸為示意。', href: 'history.html', cta: '教會歷史' },
      { id: 'C', pos: [-10.6, 4.8, 9.5], en: 'BANYAN', zh: '院內榕樹', desc: '禮拜堂側窗旁的榕樹，經同工確認約與禮拜堂同高。', href: 'history.html', cta: '教會歷史' },
      { id: 'D', pos: [-21.7, 12.5, 3], en: 'LIGHT RAIL', zh: '輕便車', desc: '石頭路上的窄軌輕便車，有人坐車、有人在後面推。教會前實際的軌道位置與年代，仍待中壢地方史料確認。', href: 'history.html', cta: '教會歷史' },
      { id: 'E', pos: [-2.5, 16.5, 1], en: 'VISIT', zh: '臨時會堂・來教會', desc: '重建期間在中平路 155 號 6 樓（第一銀行大樓）的臨時會堂聚會，歡迎你來。', href: 'visit.html', cta: '第一次來看這裡' },
    ],
  },
  gen2: {
    note: '第二代禮拜堂・依 1972 年建築圖面建模',
    photo: { src: 'media/eras/gen2.webp', w: 840, h: 538, cap: '第二代禮拜堂・重建後原外觀',
      alt: '第二代禮拜堂重建後的外觀老照片：白色三層樓，正面掛大十字架，一樓沿街是一排店面招牌' },
    view: 44, ty: 7,
    marker: [10.2, 18, 0.25],
    spots: [
      { id: 'A', pos: [-3, 11.5, 0.25], en: 'SANCTUARY', zh: '三層樓禮拜堂', desc: '1970 年成立建堂委員會，1972 年拆除舊禮拜堂在原地重建；1974 年 10 月 27 日新禮拜堂獻堂，面積是舊堂五倍以上。', href: 'history.html', cta: '教會歷史' },
      { id: 'B', pos: [-6, 4.8, 8], en: 'STOREFRONTS', zh: '沿街店面', desc: '依老照片建模：一樓沿延平路、中平路是一整排店面與直立招牌，二、三樓是白色牆面。禮拜堂長約 26 公尺、三層樓（依 1972 年建築圖面）。', href: 'history.html', cta: '教會歷史' },
      { id: 'C', pos: [7.8, 12.5, 4.8], en: 'CROSS', zh: '街角十字架', desc: '街角一樓是斜面，二、三樓往內凹成直角，凹處立著十字架。', href: 'about.html', cta: '關於我們' },
      { id: 'D', pos: [10.4, 8, -1.45], en: 'NAME', zh: '教會名稱', desc: '街角十字架下方三行字由右往左寫：「禮拜堂」、「台灣基督長老教會」、「中壢教會」；中平路正面直書「中壢基督長老教會」。', href: 'history.html', cta: '教會歷史' },
      { id: 'E', pos: [12, 1, 9], en: 'VISIT', zh: '臨時會堂・來教會', desc: '重建期間在中平路 155 號 6 樓（第一銀行大樓）的臨時會堂聚會，歡迎你來。', href: 'visit.html', cta: '第一次來看這裡' },
    ],
  },
  old: {
    note: '第二代禮拜堂改建外觀・2023 年記錄',
    photo: { src: 'media/eras/gen3.webp', w: 1400, h: 942, cap: '第三代禮拜堂・改建外觀',
      alt: '第三代禮拜堂街角正面：米色鐘塔頂上有十字架，塔身直書紅字「中壢教會」，一樓尖拱入口兩旁是店面' },
    view: 44, ty: 7,
    marker: [7.6, 26, 5.1],
    spots: [
      { id: 'A', pos: [-3, 12, -1], en: 'SANCTUARY', zh: '禮拜堂', desc: '1974 年 10 月 27 日落成獻堂的三層樓禮拜堂，承載了半世紀受洗、婚禮與主日敬拜的記憶。', href: 'history.html', cta: '教會歷史' },
      { id: 'B', pos: [-12, 14.5, -15], en: 'EDUCATION', zh: '教育館', desc: '1978 年興建、1986 年百週年增建的教育館，陪伴了許多主日學、團契與小組的時光。', href: 'photos.html', cta: '看舊堂照片' },
      { id: 'C', pos: [8.2, 20.5, 5.8], en: '140 YEARS', zh: '白色鐘塔・十字架', desc: '中平路上的白色鐘塔，是許多中壢人熟悉的地標。1886 年至今，福音在中壢扎根 140 年。', href: 'about.html', cta: '關於我們' },
      { id: 'D', pos: [-9, 9, 8], en: 'FAREWELL', zh: '告別舊堂', desc: '2025 年 10 月 26 日惜別感恩禮拜，11 月 2 日起改在臨時會堂聚會。來看舊堂的空拍影像。', href: 'history.html#old-church', cta: '看空拍照片' },
      { id: 'E', pos: [12, 1, 9], en: 'VISIT', zh: '臨時會堂・來教會', desc: '重建期間在中平路 155 號 6 樓（第一銀行大樓）的臨時會堂聚會，歡迎你來。', href: 'visit.html', cta: '第一次來看這裡' },
    ],
  },
  temp: {
    note: '重建期間臨時會堂・中平路 155 號 6 樓',
    view: 86, ty: 6, tall: 1.45,                   // tall：直式螢幕再拉遠（長條大樓要整個放得下）
    // 臨時會堂座標是 OSM 公尺：[往東, 高度, 往北]（原點＝延平路與中平路中心線交點，見 osmScene()）
    tc: 'mid',                                      // 取景中心：原址與第一銀行大樓中間
    marker: [-62.4, 26.6, 14.7],                 // 中平路那頭（6 樓暖色那段）上方
    spots: [
      { id: 'A', pos: [-59, 18, 15], en: 'TEMPORARY HALL', zh: '臨時會堂', desc: '重建期間，主日禮拜在第一銀行大樓 6 樓的臨時會堂舉行。', href: 'worship.html', cta: '聚會資訊' },
      { id: 'B', pos: [-62, 2, 21], en: 'ADDRESS', zh: '中平路 155 號', desc: '桃園市中壢區中平路 155 號 6 樓（第一銀行大樓）。', href: 'visit.html', cta: '交通資訊' },
      { id: 'C', pos: [-8, 2, -12], en: 'REBUILD', zh: '原址重建中', desc: '舊堂原址正在重建新堂。邀請你一同為建堂禱告、奉獻與參與。', href: 'rebuild.html', cta: '建堂計畫' },
      { id: 'D', pos: [-25, 2, 10], en: 'SINCE 2025.11', zh: '2025 年 11 月起', desc: '2025 年 10 月 26 日惜別感恩禮拜，11 月 2 日起改在臨時會堂聚會。', href: 'news.html', cta: '最新消息' },
      { id: 'E', pos: [-50, 1, 22], en: 'VISIT', zh: '來教會', desc: '第一次來？從中平路 155 號第一銀行大樓上 6 樓，歡迎你來。', href: 'visit.html', cta: '第一次來看這裡' },
    ],
  },
  new: {
    note: '新堂設計模型・建築師提供，實際以施工圖為準',
    view: 66, ty: 17,
    // 新堂座標是基地公尺：[往中平路, 高度, 往延平路]（見下方 site()）
    marker: [13.2, 60, -12],
    spots: [
      { id: 'A', pos: [24, 4, -26], en: 'OPEN DOOR', zh: '廣傳福音的平台', desc: '向社區打開大門，讓未信者進入上帝的家。', href: 'worship.html', cta: '聚會資訊' },
      { id: 'B', pos: [22.5, 13, -8], en: 'SERVE', zh: '服務共好的中心', desc: '結合托育、日照等事工，關懷社區、回應需要。', href: 'groups.html', cta: '認識事工' },
      { id: 'C', pos: [21.5, 32, -16], en: 'DISCIPLE', zh: '培育門徒的搖籃', desc: '使信徒在真理中紮根，生命不斷成長。', href: 'groups.html#ministry', cta: '課程與小組' },
      { id: 'D', pos: [13.2, 54, -33], en: 'REBUILD', zh: '同心建造・代代蒙福', desc: '第一階段奉獻目標 1 億 7 千萬元。邀請你一同為建堂禱告、奉獻與參與。', href: 'rebuild.html', cta: '建堂計畫' },
      { id: 'E', pos: [13.2, 46, -6], en: 'PRAY', zh: '禱告 144', desc: '一人一時段，齊心為主站立。為建堂與教會守望。', href: 'prayer.html', cta: '進入禱告 144' },
    ],
  },
};
let mode = 'temp';   // 打開首頁先看到的模式（要跟 index.html 的 class="on"、說明文字與 hero3d-poster 靜態圖一致）
const spots = () => MODES[mode].spots;
// 熱點座標轉成場景座標（舊堂用模型座標，新堂用基地公尺）
const place = pos => mode === 'new' ? newPos(pos) : mode === 'first' ? firstPos(pos) : mode === 'temp' ? tempPos(pos) : oldPos(pos);


async function init(root) {
  let osm;
  [THREE, { OrbitControls }, { mergeGeometries }, osm] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
    import('three/addons/utils/BufferGeometryUtils.js'),
    import('./hero3d-osm.js'),
  ]);
  const stage = root.querySelector('.hero3d-stage');
  const reduce = reduceMotion();

  /* ---------- 場景 ---------- */
  // 手機：降低解析度、關閉陰影，省電不發燙
  const T = tier(), LITE = T < 2;
  const renderer = new THREE.WebGLRenderer({ antialias: !LITE, alpha: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = !LITE;
  renderer.shadowMap.type = THREE.PCFShadowMap;      // r185 的 PCFSoft 已停用，本來就會退回 PCF
  renderer.shadowMap.autoUpdate = false;            // 場景不動，影子只在切換模型時重算
  renderer.shadowMap.needsUpdate = true;
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);
  const target = new THREE.Vector3(0, 7, 0);
  camera.position.set(60, 52, 60);
  // 取景中心：臨時會堂模式在原址與第一銀行大樓中間，其他在原址
  const centerOf = m => { const t = tempPos([-71.9, 0, 0.2]); return MODES[m].tc === 'mid' ? [t[0] / 2, t[2] / 2] : [0, 0]; };
  { const [cx, cz] = centerOf(mode); target.x = cx; target.z = cz; camera.position.x += cx; camera.position.z += cz; }

  const hemi = new THREE.HemisphereLight(0xffffff, 0xdfe6ff, 2.2);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-30, 50, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 160 });
  scene.add(sun);

  const world = new THREE.Group();
  scene.add(world);
  const city = new THREE.Group();
  buildCity(city, osm);
  buildNeighbours(city);
  bake(city);
  world.add(city);
  const lot = new THREE.Group();  // 基地鋪面、虛線地界、街道（虛線不能合併，另外放）
  buildSite(lot);
  for (let z = LOT_Z1 - 8; z > -28; z -= 6) tree(lot, LOT_X1 + 1, z, 0.8);   // 中平路行道樹（第一代的年代沒有，跟著 lot 隱藏）
  world.add(lot);

  // 新堂外層群組：先放示意模型，之後換成建築師模型（兩者都放在基地上同一位置，熱點不用改）
  const sketch = buildChurch();
  const newChurch = new THREE.Group();
  newChurch.add(sketch);
  let realLoading = false;
  function loadReal() {
    if (realLoading) return; realLoading = true;
    import('./newchurch-model.js').then(m => m.loadNewChurch(m.MODEL_LITE)).then(model => {
      placeNew(model);
      model.traverse(o => { if (o.isMesh) { o.castShadow = !LITE && !o.userData.glass; o.receiveShadow = !LITE; } });
      newChurch.remove(sketch);
      sketch.traverse(o => { o.geometry?.dispose(); });
      newChurch.add(model);
      if (night) setNight(true);                     // 夜景中才載好：玻璃也要亮
      renderer.shadowMap.needsUpdate = true; dirty = true; loop.kick();
    }).catch(err => console.warn('新堂模型載入失敗，保留示意模型', err));
  }
  // 第一代：點到才載入（約 1.3 MB）
  const first = new THREE.Group();
  let firstLoading = false;
  function loadFirst() {
    if (firstLoading) return; firstLoading = true;
    import('./newchurch-model.js').then(m => m.loadNewChurch(FIRST_GLB)).then(model => {
      placeFirst(model);
      model.traverse(o => { if (o.isMesh) { o.castShadow = !LITE && !o.userData.glass; o.receiveShadow = !LITE; } });
      first.add(model);
      renderer.shadowMap.needsUpdate = true; dirty = true; loop.kick();
    }).catch(err => { console.warn('第一代模型載入失敗', err); firstLoading = false; });
  }
  const oldChurch = buildOldChurch();
  const gen2 = buildGen2();
  const campusG = buildCampus();                                 // 牧師館與 C 棟：二、三代共用
  const campusB = buildCampus({ shared: false });                // 中間那棟教育館（B 棟）與電梯間：第三代才有
  const temp = buildTempHall();                                  // 臨時會堂（第一銀行大樓）：本體一直都在，6 樓暖色只在臨時會堂模式
  bake(temp.body); bake(temp.hl);
  temp.hl.visible = mode === 'temp';
  const models = { first, gen2, old: oldChurch, new: newChurch };
  const PARTS = { first: [first], gen2: [gen2, campusG], old: [oldChurch, campusG, campusB], temp: [oldChurch, campusG, campusB], new: [newChurch] };
  [first, gen2, newChurch].forEach(m => { m.visible = false; m.scale.y = 0.001; });
  world.add(first, gen2, oldChurch, newChurch, campusG, campusB, temp.body, temp.hl);
  // 第二代⇄第三代：轉角禮拜堂原地淡入淡出（暫時換成半透明材質，結束後換回共用材質）
  function fadePrep(grp, on) {
    grp.traverse(o => {
      if (!(o.isMesh || o.isLine) || !o.material) return;
      if (on) { o.userData.m0 = o.material; o.material = o.material.clone(); o.material.transparent = true; }
      else if (o.userData.m0) { o.material.dispose(); o.material = o.userData.m0; delete o.userData.m0; }
    });
  }
  const setOpacity = (grp, a) => grp.traverse(o => { if (o.userData.m0) o.material.opacity = a * (o.userData.m0.opacity ?? 1); });

  /* ---------- 聖誕節（12 月～1/6，或網址加 ?xmas）：第三代中庭的大聖誕樹、飄雪 ---------- */
  const XMAS = isXmas();
  const xmas = XMAS ? buildXmasTree() : null;
  if (xmas) oldChurch.add(xmas.group);
  const snow = XMAS && !reduce ? buildSnow(LITE ? 450 : 1100) : null;
  if (snow) scene.add(snow.points);

  /* ---------- 夜景（第三代、新堂）：天色變暗、窗戶與彩繪玻璃亮燈 ---------- */
  const NIGHT_GLOW = [0x6f6d68, 0x9a9893, 0x4a4844, 0x56524d];   // 窗、店面玻璃、入口
  const glowTex = [];
  [oldChurch, gen2, campusG, campusB].forEach(m => m.traverse(o => {
    if (o.isMesh && o.material?.map) { o.material.emissiveMap = o.material.map.userData.glow || o.material.map; o.material.emissive.set(0); glowTex.push(o.material); }
  }));
  let night = false;
  function setNight(on) {
    night = on;
    hemi.intensity = on ? 0.5 : 2.2; hemi.color.set(on ? 0x8fa3d9 : 0xffffff); hemi.groundColor.set(on ? 0x1b2140 : 0xdfe6ff);
    sun.intensity = on ? 0.3 : 1.6; sun.color.set(on ? 0xa9bcff : 0xffffff);
    renderer.setClearColor(0x111a36, on ? 1 : 0);
    NIGHT_GLOW.forEach(c => { const m = matCache[c]; if (m) { m.emissive.set(on ? 0xffc46b : 0); m.emissiveIntensity = 0.9; } });
    glowTex.forEach(m => { m.emissive.set(on ? 0xffffff : 0); m.emissiveIntensity = m.map.userData.glow ? 1.3 : 0.6; });
    { const m = matCache[CROSS_RED]; if (m) { m.emissive.set(on ? 0xff2416 : 0); m.emissiveIntensity = 1.2; } }
    newChurch.traverse(o => {                       // 建築師模型的玻璃：夜裡不透明、透出暖光
      if (!o.isMesh) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
        if (!m?.emissive || !/glass|玻璃/i.test(m.name)) return;
        m.userData.op ??= m.opacity;
        m.opacity = on ? Math.max(m.userData.op, 0.9) : m.userData.op;
        m.emissive.set(on ? 0xffcf86 : 0); m.emissiveIntensity = 0.85;
      });
    });
    mMat.emissive.set(on ? 0xff6a13 : 0); mMat.emissiveIntensity = 0.7;
    xmas?.setNight(on);
    xmas?.light(on);                                  // 聖誕季：切到晚上就自動點燈
    root.classList.toggle('is-night', on);
    // 按鈕寫「按下去會變成什麼」：夜景時顯示 ☀ 日景，白天顯示 ☾ 夜景
    fxNight.classList.toggle('on', on);
    fxNight.firstElementChild.textContent = on ? '☀' : '☾';
    fxNight.lastChild.textContent = on ? ' 日景' : ' 夜景';
    fxNight.setAttribute('aria-label', on ? '切換成日景' : '切換成夜景');
    dirty = true; loop.kick();
  }
  const fxNight = root.querySelector('.fx-night');
  fxNight?.addEventListener('click', () => setNight(!night));
  function updateFx() {
    const nightOK = mode === 'old' || mode === 'temp' || mode === 'new';
    if (fxNight) fxNight.hidden = !nightOK;
    if (!nightOK && night) setNight(false);
    if (snow) snow.points.visible = true;              // 聖誕季：每一代都下雪
  }

  /* 橘色指標箭頭（adidas arena 的定位箭頭） */
  const marker = new THREE.Group();
  const mMat = new THREE.MeshLambertMaterial({ color: COLORS.orange });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3, 4), mMat);
  cone.rotation.x = Math.PI;
  const stem = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 1.2), mMat);
  stem.position.y = 2.4;
  marker.add(cone, stem);
  marker.position.set(...place(MODES[mode].marker));
  world.add(marker);

  /* ---------- 控制 ---------- */
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target);
  controls.enableZoom = true;                       // 滑鼠滾輪縮放（正交相機改 zoom）
  controls.minZoom = 0.5;
  controls.maxZoom = 3;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minPolarAngle = 0.75;
  controls.maxPolarAngle = 1.2;
  controls.autoRotate = !reduce;
  controls.autoRotateSpeed = 0.8;                  // 約 75 秒轉一圈
  renderer.domElement.style.touchAction = 'pan-y'; // 手機上下滑仍可捲動頁面，左右滑旋轉

  let userTouched = false;
  let interacting = false;
  // 沒人操作 3 秒後自動慢慢環繞（拖曳、滾輪、雙指縮放、切換年代都會先停下；減少動態偏好不轉）
  let idleT = 0;
  const idle = () => {
    clearTimeout(idleT);
    if (reduce) return;
    idleT = setTimeout(() => { if (interacting || tween || grow) return idle(); controls.autoRotate = true; loop.kick(); }, 3000);
  };
  const hold = () => { clearTimeout(idleT); controls.autoRotate = false; };
  controls.addEventListener('start', () => {
    userTouched = true; hold(); interacting = true;
    root.classList.add('is-dragging'); loop.kick();
  });
  controls.addEventListener('end', () => { interacting = false; root.classList.remove('is-dragging'); idle(); loop.kick(); });

  /* ---------- 熱點（A～E 先暫停顯示；內容準備好後把 SHOW_SPOTS 改回 true，並拿掉 index.html 的 Area 按鈕 hidden） ---------- */
  const SHOW_SPOTS = false;
  const pinLayer = root.querySelector('.hero3d-pins');
  const card = root.querySelector('.hero3d-card');
  const areaBtns = root.querySelectorAll('[data-area]');
  const pins = (SHOW_SPOTS ? spots() : []).map(s => {
    const el = document.createElement('button');
    el.className = 'pin';
    el.type = 'button';
    el.innerHTML = `<span>${s.id}</span>`;
    el.addEventListener('click', () => select(s.id));
    pinLayer.append(el);
    return { id: s.id, el, v: new THREE.Vector3() };
  });
  /* ---------- 橘色箭頭：有實景照片的時代可以點開（鍵盤也能按） ---------- */
  const markerBtn = document.createElement('button');
  markerBtn.type = 'button';
  markerBtn.className = 'marker-hit';
  pinLayer.append(markerBtn);
  let photoDlg = null;
  function openPhoto() {
    const ph = MODES[mode].photo;
    if (!ph) return;
    if (!photoDlg) {
      photoDlg = document.createElement('dialog');
      photoDlg.className = 'era-photo';
      photoDlg.innerHTML = '<figure><img decoding="async"><figcaption></figcaption></figure><button type="button" class="era-close" aria-label="關閉照片">×</button>';
      photoDlg.querySelector('.era-close').addEventListener('click', () => photoDlg.close());
      photoDlg.addEventListener('click', e => { if (e.target === photoDlg) photoDlg.close(); });   // 點照片外面關閉
      photoDlg.addEventListener('close', () => markerBtn.focus({ preventScroll: true }));
      document.body.append(photoDlg);
    }
    const img = photoDlg.querySelector('img');
    img.width = ph.w; img.height = ph.h; img.alt = ph.alt; img.src = ph.src;   // 第一次打開才載入
    photoDlg.querySelector('figcaption').textContent = ph.cap;
    photoDlg.setAttribute('aria-label', ph.cap);
    photoDlg.showModal();
  }
  markerBtn.addEventListener('click', openPhoto);
  const markerV = new THREE.Vector3();
  function placeMarkerBtn() {
    const ph = MODES[mode].photo;
    markerBtn.hidden = !ph || !marker.visible;
    if (markerBtn.hidden) return;
    markerV.copy(marker.position).add(new THREE.Vector3(0, 1, 0)).applyMatrix4(world.matrixWorld).project(camera);
    markerBtn.style.transform = `translate(${(markerV.x * .5 + .5) * stage.clientWidth}px, ${(-markerV.y * .5 + .5) * stage.clientHeight}px)`;
  }

  function syncPins() {
    pins.forEach(p => {
      const s = spots().find(x => x.id === p.id);
      p.v.set(...place(s.pos));
      p.el.setAttribute('aria-label', `${s.id}：${s.zh}`);
    });
    marker.position.set(...place(MODES[mode].marker));
    root.querySelector('.hero3d-note').textContent = MODES[mode].note;
    const ph = MODES[mode].photo;
    markerBtn.setAttribute('aria-label', ph ? `看照片：${ph.cap}` : '');
    markerBtn.title = ph ? '點箭頭看當時的照片' : '';
  }
  syncPins();

  /* ---------- 各代切換：一棟往下收、另一棟從地面長出來 ---------- */
  let grow = null;
  root.querySelectorAll('[data-mode]').forEach(btn => btn.addEventListener('click', () => {
    const next = btn.dataset.mode;
    if (next === 'new') loadReal();
    if (next === 'first') loadFirst();
    if (next === mode || grow) return;
    root.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b === btn));
    select(null);
    // 兩代都有的建築不動；第二代⇄第三代的禮拜堂原地淡入淡出；其他的一棟往下收、一棟從地面長出來
    const a = PARTS[mode], b = PARTS[next];
    const fade = (mode === 'gen2' && next === 'old') || (mode === 'old' && next === 'gen2') ? [models[mode], models[next]] : null;
    const outs = a.filter(m => !b.includes(m) && !fade?.includes(m)), ins = b.filter(m => !a.includes(m) && !fade?.includes(m));
    if (fade) { fadePrep(fade[0], true); fadePrep(fade[1], true); fade[1].scale.y = 1; setOpacity(fade[1], 0); fade[1].visible = true; }
    ins.forEach(m => { m.visible = true; m.scale.y = 0.001; });
    hold();
    mode = next;
    temp.hl.visible = next === 'temp';
    lot.visible = next !== 'first';                  // 第一代：現代街道與地界鋪面隱藏，周圍現代建築留著對照
    updateFx();
    syncPins();
    pinLayer.classList.add('hide');
    const tc0 = [controls.target.x, controls.target.z], tc1 = centerOf(next);
    grow = { outs, ins, fade, tc0, tc1, t0: performance.now(), dur: reduce ? 1 : 1400,
      v0: camView, v1: MODES[next].view, y0: camTy, y1: MODES[next].ty, k0: camTall, k1: MODES[next].tall || 1 };
    loop.kick();
  }));
  areaBtns.forEach(b => b.addEventListener('click', () => select(b.dataset.area)));
  root.querySelector('.hero3d-reset')?.addEventListener('click', () => {
    select(null); turnTo(Math.PI / 4); controls.autoRotate = !reduce; userTouched = false;
    camera.zoom = 1; camera.updateProjectionMatrix(); loop.kick();
  });
  card.querySelector('.close').addEventListener('click', () => select(null));

  function select(id) {
    const s = spots().find(x => x.id === id);
    pins.forEach(p => p.el.classList.toggle('on', p.id === id));
    areaBtns.forEach(b => b.classList.toggle('on', b.dataset.area === id));
    if (!s) { card.classList.remove('show'); return; }
    controls.autoRotate = false;
    card.querySelector('.k').textContent = 'AREA ' + s.id;
    card.querySelector('.en').textContent = s.en;
    card.querySelector('.zh').textContent = s.zh;
    card.querySelector('.desc').textContent = s.desc;
    const a = card.querySelector('a');
    a.href = s.href; a.firstChild.textContent = s.cta + ' ';
    card.classList.add('show');
    // 轉到正對熱點的角度（稍微偏 45° 保持立體感）
    const [px, , pz] = place(s.pos);
    turnTo(Math.atan2(px, pz) + 0.35);
  }

  let tween = null;
  function turnTo(theta) {
    const off = camera.position.clone().sub(controls.target);
    const sph = new THREE.Spherical().setFromVector3(off);
    let d = theta - sph.theta;
    d = Math.atan2(Math.sin(d), Math.cos(d)); // 走最短路徑
    tween = { from: sph.theta, to: sph.theta + d, t0: performance.now(), dur: reduce ? 1 : 900, sph };
    loop.kick();
  }

  /* ---------- 尺寸 ----------
     每一代的取景大小不同（新堂約 54 公尺高要拉遠），切換時跟著長高動畫一起變 */
  let dirty = true, loop = null;
  let camView = MODES[mode].view, camTy = MODES[mode].ty, camTall = MODES[mode].tall || 1;
  function frameCamera() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const aspect = w / h;
    const wide = aspect > 1.15;
    const view = wide ? camView : Math.max(camView * camTall, 50 / aspect);  // 直式螢幕拉遠，確保整塊基地放得下（約 50 單位寬）
    const hw = view * aspect / 2, hh = view / 2;
    // 寬螢幕：模型往右，讓出左邊標題；直式：模型往下，讓出上方標題
    const sx = wide ? hw * 0.22 : 0;
    const sy = (wide ? hh * 0.02 : hh * 0.22) + (camTy - target.y) * 0.85; // 高樓：畫面往上移
    camera.left = -hw - sx; camera.right = hw - sx;
    camera.top = hh + sy; camera.bottom = -hh + sy;
    camera.updateProjectionMatrix();
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    frameCamera();
    dirty = true; loop?.kick();
  }

  /* ---------- 動畫：只在需要時繪製 ---------- */
  const v = new THREE.Vector3();
  loop = createLoop({
    renderer, el: root,
    maxDpr: Math.min(devicePixelRatio, LITE ? 1.5 : 2), minDpr: LITE ? 0.85 : 1,
    ambientFps: LITE ? 30 : 60,
    frame(now, dt) {
      let busy = 0;
      if (tween) {
        const k = Math.min(1, (now - tween.t0) / tween.dur);
        const e = 1 - Math.pow(1 - k, 3);
        tween.sph.theta = tween.from + (tween.to - tween.from) * e;
        camera.position.setFromSpherical(tween.sph).add(controls.target);
        if (k === 1) { tween = null; if (!controls.autoRotate) idle(); }
        busy = 2;
      }
      if (grow) {
        const k = Math.min(1, (now - grow.t0) / grow.dur);
        const out = Math.min(1, k * 2), inn = Math.max(0, k * 2 - 1); // 前半收、後半長
        grow.outs.forEach(m => { m.scale.y = Math.max(0.001, 1 - easeInOut(out)); });
        grow.ins.forEach(m => { m.scale.y = Math.max(0.001, easeOutBack(inn)); });
        const e = easeInOut(k);
        if (grow.fade) { setOpacity(grow.fade[0], 1 - e); setOpacity(grow.fade[1], e); }
        camView = grow.v0 + (grow.v1 - grow.v0) * e; camTy = grow.y0 + (grow.y1 - grow.y0) * e; camTall = grow.k0 + (grow.k1 - grow.k0) * e;
        // 取景中心跟著移（臨時會堂在西邊約 60 公尺）：相機一起平移，角度不變
        const tx = grow.tc0[0] + (grow.tc1[0] - grow.tc0[0]) * e, tz = grow.tc0[1] + (grow.tc1[1] - grow.tc0[1]) * e;
        camera.position.x += tx - controls.target.x; camera.position.z += tz - controls.target.z;
        controls.target.x = tx; controls.target.z = tz;
        frameCamera();
        marker.visible = k === 1;
        renderer.shadowMap.needsUpdate = true;
        if (k === 1) {
          grow.outs.forEach(m => { m.visible = false; });
          if (grow.fade) { grow.fade[0].visible = false; fadePrep(grow.fade[0], false); fadePrep(grow.fade[1], false); }
          grow = null; pinLayer.classList.remove('hide'); idle(); }
        busy = 2;
      }
      // 橘色箭頭上下浮動：只在自動旋轉時（停下來就不必一直重畫）
      if (!reduce && controls.autoRotate) marker.position.y = place(MODES[mode].marker)[1] + Math.sin(now / 420) * 0.8;
      const fxOn = !!(snow?.points.visible || xmas?.busy);
      if (snow?.points.visible) snow.update(dt / 1000, now / 1000);
      xmas?.update(now);
      const moved = controls.update(dt / 1000);
      if (!moved && !busy && !dirty && !fxOn) return 0;
      renderer.render(scene, camera);
      dirty = false;

      const w = stage.clientWidth, h = stage.clientHeight;
      placeMarkerBtn();
      pins.forEach(p => {
        v.copy(p.v).project(camera);
        p.el.style.transform = `translate(${(v.x * .5 + .5) * w}px, ${(-v.y * .5 + .5) * h}px)`;
      });
      return busy || (interacting ? 2 : (controls.autoRotate || fxOn) ? 1 : 2);
    },
  });
  updateFx();
  new ResizeObserver(resize).observe(stage);
  resize();
  renderer.shadowMap.needsUpdate = true;
  loop.kick();
  renderer.domElement.addEventListener('webglcontextlost', e => {
    e.preventDefault(); loop.stop(); root.classList.remove('is-ready'); root.classList.add('no-3d');
  });
  if (location.hostname === 'localhost' && /debug3d/.test(location.search)) window.__hero = { renderer, scene, camera, controls, loop, setNight, xmas };
  root.classList.add('is-ready');
}

/* 聖誕季：12 月到隔年 1/6；網址加 ?xmas 可隨時預覽 */
function isXmas() {
  const d = new Date();
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6) || /[?&]xmas/.test(location.search);
}

/* 第三代中庭的大聖誕樹（依教會照片）：綠色毛線編織的高圓錐，頂點掛在電梯間（樓梯塔）靠中庭那個角的頂端，
   往中庭張開；從頂點拉下多條彩色燈串、底部一圈白色燈，頂上一顆黃色星星（朝向蠟燭），
   前面紅色桌布的桌子上點著 5 根蠟燭。
   另外兩串建築燈：樹左邊禮拜堂背面二樓紫白燈、樹右邊教育館二到四樓藍白燈。
   燈平常是暗的；切到夜景就由下往上一顆顆亮起，最後點亮星星，之後閃爍 */
function buildXmasTree() {
  const deco = new THREE.Group();                         // 舊堂模型座標（跟 placeOld 一樣放到基地上）
  const g = new THREE.Group();
  deco.add(g);
  const H = 14.8, R = 2.7;                                // 頂點＝電梯間屋頂高 14.8
  const BASE = [-3.2, -12.3], TOP = [-4.15, -9.48];       // 樹底中心（往教育館裡面靠）、頂點（電梯間 x −4.3、z −9.33 角落）
  const dx = TOP[0] - BASE[0], dz = TOP[1] - BASE[1];
  const lean = (x, y, z) => [x + dx * y / H, y, z + dz * y / H];
  const cg = new THREE.ConeGeometry(R, H, 32, 6, true);
  cg.translate(0, H / 2, 0);
  const pa = cg.attributes.position;
  for (let i = 0; i < pa.count; i++) { const [x, y, z] = lean(pa.getX(i), pa.getY(i), pa.getZ(i)); pa.setXYZ(i, x, y, z); }
  cg.computeVertexNormals();
  const cone = new THREE.Mesh(cg, new THREE.MeshLambertMaterial({ color: 0x2f9443 }));
  cone.castShadow = true; cone.receiveShadow = true;
  g.add(cone);

  const COLS = [0xff3b30, 0x2f7bff, 0x33d17a, 0xffa22e].map(c => new THREE.Color(c));
  const pts = [];                                         // [x, y, z, 顏色, 亮起順序 0–1]
  const STR = 16, N = 24;
  for (let s = 0; s < STR; s++) for (let i = 1; i <= N; i++) {
    const t = i / N, a = s / STR * Math.PI * 2, r = R * t + 0.06, y = H * (1 - t);
    pts.push([...lean(Math.cos(a) * r, y, Math.sin(a) * r), COLS[s % 4], y / H]);
  }
  for (let k = 0; k < 40; k++) {                          // 底部一圈白色燈
    const a = k / 40 * Math.PI * 2;
    pts.push([Math.cos(a) * (R + 1), 0.6, Math.sin(a) * (R + 1), new THREE.Color(0xffffff), 0]);
  }
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), pts.length);
  const m4 = new THREE.Matrix4(), c = new THREE.Color();
  pts.forEach(([x, y, z], i) => { m4.makeTranslation(x, y, z); bulbs.setMatrixAt(i, m4); });
  g.add(bulbs);

  // 頂端黃色五角星（面向中庭與路口）
  const ss = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.42 : 1, a = Math.PI / 2 + i * Math.PI / 5;
    i ? ss.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ss.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const sg = new THREE.ExtrudeGeometry(ss, { depth: 0.18, bevelEnabled: false }); sg.translate(0, 0, -0.09);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xe8b81e });
  const star = new THREE.Mesh(sg, starMat);
  star.position.set(dx, H + 1, dz);
  g.add(star);

  // 紅色桌布的桌子＋5 根點亮的蠟燭（樹前、朝中庭）
  const tb = new THREE.Group();
  const table = new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 3), new THREE.MeshLambertMaterial({ color: 0xc8322b }));
  table.position.y = 0.45; table.castShadow = true;
  tb.add(table);
  // 蠟燭顏色（從中庭看過去由左到右：紫、紫、白、粉紅、紫；陣列第 0 根在右邊）
  const WAX = [0x6b3fa0, 0xe88fb4, 0xf5f2ea, 0x6b3fa0, 0x6b3fa0].map(c => new THREE.MeshLambertMaterial({ color: c })), fireMat = new THREE.MeshBasicMaterial({ color: 0xffc13a });
  const flames = [];
  for (let i = 0; i < 5; i++) {
    const z = -1.1 + i * 0.55, h = 0.45 + (i % 2) * 0.12;
    const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h, 8), WAX[i]);
    cd.position.set(0, 0.9 + h / 2, z); tb.add(cd);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), fireMat);
    fl.position.set(0, 0.9 + h + 0.14, z); fl.scale.set(0.8, 1.6, 0.8); tb.add(fl); flames.push(fl);
  }
  const front = R + 1.7;                                  // 放在底部白燈圈外面
  tb.position.set(front * Math.SQRT1_2, 0, -front * Math.SQRT1_2);
  tb.rotation.y = Math.PI / 4;
  g.add(tb);
  star.rotation.y = Math.atan2(tb.position.x - dx, tb.position.z - dz);   // 星星正面朝向蠟燭

  // 建築燈串（每段兩點之間微微下垂）：[起點, 終點, 高度, 顏色]，舊堂模型座標
  const sp = [];
  const run = (x0, z0, x1, z1, y, cols) => {
    const L = Math.hypot(x1 - x0, z1 - z0), segs = Math.max(1, Math.round(L / 2.4)), per = 9;
    for (let s = 0; s < segs; s++) for (let i = 0; i < per; i++) {
      const t = (s + i / per) / segs, u = i / per;
      sp.push([x0 + (x1 - x0) * t, y - 0.35 * Math.sin(Math.PI * u), z0 + (z1 - z0) * t, cols[(s * per + i) % cols.length]]);
    }
  };
  const PW = [0xb06bff, 0xffffff].map(c => new THREE.Color(c)), BW = [0x3f86ff, 0xffffff].map(c => new THREE.Color(c));
  run(-4.1, -6.75, 9.9, -6.75, 6.4, PW);                  // 樹左邊：禮拜堂背面二樓（電梯間到聖壇端整段）
  const bx = -17 + 9.9 + 0.25;                            // 教育館 B 棟面向中庭的牆（x −7.3）外側
  [1, 2, 3].forEach(f => run(bx, -9.8, bx, -23.4, 1.8 + f * 3.1 - 0.9, BW));   // 樹右邊：二到四樓
  const strings = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), sp.length);
  sp.forEach(([x, y, z], i) => { m4.makeTranslation(x, y, z); strings.setMatrixAt(i, m4); });
  deco.add(strings);

  const state = { lit: false, t0: 0, prog: 0, night: false };
  function paint(now) {
    pts.forEach(([, , , col, order], i) => {
      const on = order <= state.prog;
      const tw = on ? 0.72 + 0.28 * Math.sin(now / 260 + i * 1.7) : (state.night ? 0.12 : 0.3);
      bulbs.setColorAt(i, c.copy(col).multiplyScalar(tw));
    });
    bulbs.instanceColor.needsUpdate = true;
    sp.forEach(([, , , col], i) => {
      const tw = state.prog > 0 ? 0.65 + 0.35 * Math.sin(now / 340 + i * 0.9) : (state.night ? 0.1 : 0.25);
      strings.setColorAt(i, c.copy(col).multiplyScalar(tw));
    });
    strings.instanceColor.needsUpdate = true;
    starMat.color.set(state.prog >= 1 ? 0xffe14d : 0xe8b81e);
    star.scale.setScalar(state.prog >= 1 ? 1.15 + 0.08 * Math.sin(now / 300) : 1);
  }
  paint(0);
  g.position.set(BASE[0], 0, BASE[1]);
  deco.scale.setScalar(SITE_S);
  deco.position.set(...site([OLD_OFF[0], 0, OLD_OFF[1]]));
  return {
    group: deco,
    get lit() { return state.lit; },
    get busy() { return state.lit; },                     // 點亮後持續閃爍
    light(on) { state.lit = on; state.t0 = performance.now(); if (!on) { state.prog = 0; paint(0); } },
    setNight(on) { state.night = on; paint(performance.now()); },
    update(now) {
      flames.forEach((f, i) => { f.scale.y = 1.6 + 0.25 * Math.sin(now / 90 + i * 2.1); });   // 燭火搖曳
      if (!state.lit) return;
      state.prog = Math.min(1, (now - state.t0) / 2600);
      paint(now);
    },
  };
}

/* 飄雪：一團白點在畫面範圍內往下飄，左右輕晃；掉到地面再從上面出現 */
function buildSnow(n) {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const ctx = c.getContext('2d'), gr = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.95)');
  gr.addColorStop(0.7, 'rgba(120,135,160,.45)'); gr.addColorStop(1, 'rgba(120,135,160,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  const pos = new Float32Array(n * 3), sp = new Float32Array(n), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 100; pos[i * 3 + 1] = Math.random() * 50; pos[i * 3 + 2] = (Math.random() - 0.5) * 100;
    sp[i] = 2 + Math.random() * 2.5; ph[i] = Math.random() * 6.3;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({ size: 6, sizeAttenuation: false, map: tex, transparent: true, depthWrite: false }));
  points.frustumCulled = false; points.renderOrder = 10;
  return {
    points,
    update(dt, t) {
      for (let i = 0; i < n; i++) {
        let y = pos[i * 3 + 1] - sp[i] * dt;
        if (y < 0) y += 50;
        pos[i * 3 + 1] = y;
        pos[i * 3] += Math.sin(t * 0.8 + ph[i]) * 0.6 * dt;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOutBack = t => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

/* =========================================================
   基地：依 2026 年拆除平面圖（壹層現況平面圖，1/100）量出的地界
   - 平面圖座標（公尺）：原點＝左上角地界，x 往右（沿中平路），y 往下（往中平路）
   - 基地座標（公尺）：sx＝平面圖 y（往中平路為 +），sz＝−平面圖 x（往延平路為 +）
   - 延平路（20 m）在 +z 側、中平路（10 m）在 +x 側，街角是截角；鏡頭從路口方向看
   - 各代教會共用同一塊地、同一個比例（1 公尺＝SITE_S 單位）
   ========================================================= */
const SITE_S = 0.8;
const LOT = [[0, 0], [43.73, 0], [43.73, 9.5], [41.63, 9.5], [41.63, 27.43], [3.53, 27.43], [0, 23.94]];
const LOT_C = [13.72, -21.87];                                   // 地的中心（基地公尺）
const site = ([sx, y, sz]) => [(sx - LOT_C[0]) * SITE_S, y * SITE_S, (sz - LOT_C[1]) * SITE_S];
const lotW = ([px, py]) => { const [x, , z] = site([py, 0, -px]); return [x, z]; };   // 平面圖點 → 場景 (x, z)
const LOT_X1 = lotW([0, 27.43])[0], LOT_Z1 = lotW([0, 0])[1];   // 中平路、延平路側的地界
// OSM 公尺（原點＝延平路與中平路中心線交點，x 東、y 北）→ 場景 (x, z)；buildCity 也用這個
const OSM_XC = LOT_X1 + 2.5 * SITE_S + 10 * SITE_S / 2, OSM_ZC = LOT_Z1 + 2.5 * SITE_S + 20 * SITE_S / 2;
const osmScene = (e, n) => [OSM_XC + SITE_S * (-0.401 * e - 0.916 * n), OSM_ZC + SITE_S * (-0.916 * e + 0.401 * n)];
const tempPos = ([e, y, n]) => { const [x, z] = osmScene(e, n); return [x, y * SITE_S, z]; };

// 跟 buildCity 一樣：切掉伸進延平路、中平路（含人行道）的部分，臨街面才會跟左右建築切齊
function clipStreets(p, pad = 0) {
  const SW = 2.5 * SITE_S;
  const zNear = LOT_Z1 + pad, zFar = LOT_Z1 + 2 * SW + 20 * SITE_S - pad, xNear = LOT_X1 + pad, xFar = LOT_X1 + 2 * SW + 10 * SITE_S - pad;
  const clip = (pts, k, c, keepBelow) => {
    const inside = q => keepBelow ? q[k] <= c : q[k] >= c, out = [];
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length], ia = inside(a), ib = inside(b);
      if (ia) out.push(a);
      if (ia !== ib) { const t = (c - a[k]) / (b[k] - a[k]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    });
    return out;
  };
  const mx = p.reduce((s, v) => s + v[0], 0) / p.length, mz = p.reduce((s, v) => s + v[1], 0) / p.length;
  p = mz < (zNear + zFar) / 2 ? clip(p, 1, zNear, true) : clip(p, 1, zFar, false);
  if (p.length < 3) return p;
  return mx < (xNear + xFar) / 2 ? clip(p, 0, xNear, true) : clip(p, 0, xFar, false);
}

/* 臨時會堂：第一銀行大樓。平面依衛星俯視比例（以 OSM 街廓深度 61 公尺當比例尺）：
   中平路臨街一段約 27 公尺寬、16 公尺深，西端接一條約 9 公尺寬的長條通到中正路，靠中正路那段再寬一條，整體像「7」字形。
   暖色是教會使用的空間（只標位置，對外地址寫「中平路 155 號 6 樓」）；高度畫 7 層示意 */
function buildTempHall() {
  let g = new THREE.Group();
  const A = [-26.2, 6.7], B = [-66.4, 24.0];                         // 中平路臨街線兩點（OSM 公尺）
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], nIn = [-u[1], u[0]];   // u：沿中平路往西；nIn：往中正路
  const t = (-59 - A[0]) * u[0] + (15.1 - A[1]) * u[1];
  const F1 = [A[0] + u[0] * t, A[1] + u[1] * t];                      // 中平路 155 號門牌點投影到臨街線
  const at = (a, d) => osmScene(F1[0] + u[0] * a + nIn[0] * d, F1[1] + u[1] * a + nIn[1] * d);
  // 平面 [沿街 a, 往內 d]（公尺），取自 OSM 輪廓
  // 臨街前緣先畫到 −8（伸進中平路），再用 clipStreets 切齊左右建築
  const HEAD = [[-12, -8], [15, -8], [15, 16], [-12, 16]];                                   // 中平路這一段（約 27 × 16 公尺）
  const STEM = [[6, 16], [15, 16], [15, 30], [21, 30], [21, 60.5], [6, 60.5]];               // 通到中正路（靠中正路一段再加西側一條）
  const BOTH = [[-12, -8], [15, -8], [15, 30], [21, 30], [21, 60.5], [6, 60.5], [6, 16], [-12, 16]];
  let GROW = 0.15;                                                  // 稍微外擴，蓋住同一塊地上的城市白色量體
  const vol = (poly, y0, h, color) => {
    // 每條邊往外平移 GROW（凹角那幾面也往外，不會縮進白牆裡）
    const sgn = Math.sign(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) || 1;
    const nrm = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [sgn * dy / l, -sgn * dx / l]; };
    const pts = clipStreets(poly.map((v, i) => {
      const n1 = nrm(poly[(i + poly.length - 1) % poly.length], v), n2 = nrm(v, poly[(i + 1) % poly.length]);
      let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
      const k = GROW / Math.max(0.3, mx * n1[0] + my * n1[1]);
      return at(v[0] + mx * k, v[1] + my * k);
    }), CLIP);
    if (pts.length < 3) return;
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    block(g, geo, color, [0, y0, 0], { soft: true });
  };
  let CLIP = -0.08;                                                   // 臨街面切齊的位置（暖色那圈再往外一點，不和白牆同一個平面）
  // 大樓本體：跟周圍城市建築同色，每一代都在；臨時會堂模式才在 6 樓套一圈暖色（hl）
  const FL = 3.3, HALL = 0xffb27a, Y = f => (f - 1) * FL * SITE_S, H1 = FL * SITE_S;
  const WHITE = 0xfbfaf7, PAR = 0.4 * SITE_S;
  vol(BOTH, 0, Y(7) + PAR, WHITE);                                    // 一到六樓（屋頂在六樓上面）
  // 屋頂上只有兩塊加蓋（中平路那頭、中正路那頭），中間用有頂棚的走道接起來
  const UP1 = [[6, 16], [15, 16], [15, 36.5], [6, 36.5]], UP2 = [[6, 49.5], [21, 49.5], [21, 60.5], [6, 60.5]];
  const TOP = [[6, 16], [15, 16], [15, 28], [6, 28]];               // 中平路那塊加蓋前段再高一層（邊緣和下面切齊；從中平路那段屋頂的後緣開始，不佔到那塊屋頂）
  // 中平路那塊加蓋：前段高一層，用側面 L 形一次擠出，上下兩層之間沒有分界線
  { const [a0, a1] = [UP1[0][0], UP1[1][0]], d0 = UP1[0][1], d1 = UP1[2][1], dT = TOP[2][1];
    const yA = Y(7) + H1 + PAR, yB = Y(9) + H1 + PAR;                  // 最上層再加一層：前段一路拉高，同一塊擠出，沒有分界線
    const prof = new THREE.Shape([[d0, Y(7)], [d1, Y(7)], [d1, yA], [dT, yA], [dT, yB], [d0, yB]].map(([d, y]) => new THREE.Vector2(d, y)));
    const geo = new THREE.ExtrudeGeometry(prof, { depth: a1 - a0, bevelEnabled: false });
    const O = at(0, 0), A = at(1, 0), D = at(0, 1);
    const ua = [A[0] - O[0], A[1] - O[1]], ud = [D[0] - O[0], D[1] - O[1]];
    const flip = ud[0] * ua[1] - ud[1] * ua[0] < 0;                     // 保持面朝外
    const s0 = flip ? a1 : a0, k = flip ? -1 : 1;
    geo.applyMatrix4(new THREE.Matrix4().set(
      ud[0], 0, ua[0] * k, O[0] + ua[0] * s0,
      0, 1, 0, 0,
      ud[1], 0, ua[1] * k, O[1] + ua[1] * s0,
      0, 0, 0, 1));
    block(g, geo, WHITE, [0, 0, 0], { soft: true }); }
  vol(UP2, Y(7), H1 + PAR, WHITE);
  { // 走道：細柱＋上方白色浪板，四周不圍牆
    const W0 = 10.5, W1 = 13.5, D0 = 36.5, D1 = 49.5, CH = 2.6 * SITE_S;
    const sheet = [[W0 - 0.4, D0], [W1 + 0.4, D0], [W1 + 0.4, D1], [W0 - 0.4, D1]];
    vol(sheet, Y(7) + PAR + CH, 0.12, 0xf8f8f5);
    for (let d = D0 + 1.5; d < D1; d += 3.5) [W0 + 0.3, W1 - 0.3].forEach(a0 => {
      const [x, z] = at(a0, d);
      block(g, box(0.16, CH, 0.16), 0x8c8a84, [x, Y(7) + PAR + CH / 2, z], { edges: false });
    });
  }
  const body = g, hl = new THREE.Group();
  g = hl; GROW = 0.35; CLIP = 0.06;                                                // 6 樓那圈稍微外擴，包住白色本體
  vol(BOTH, Y(6), H1, HALL);
  vol(UP2, Y(7), H1 + PAR + 0.05, HALL);                              // 中正路那頭的屋頂加蓋：教會也在用（整塊含屋頂都標暖色）
  // 教會樓層的窗帶（兩側臨街面）
  const band = (a0, a1, d, floors, flip) => floors.forEach(f => {
    const [x, z] = at((a0 + a1) / 2, d), [x1, z1] = at((a0 + a1) / 2 + 1, d);
    const w = block(g, box((a1 - a0) * SITE_S - 0.8, 1.1 * SITE_S, 0.12), 0xfff1c9, [x, Y(f) + 1.2 * SITE_S, z], { edges: false, shadow: false });
    w.rotation.y = Math.atan2(-(z1 - z), x1 - x) + (flip ? Math.PI : 0);
  });
  // 中平路臨街面切齊後的位置：從街上往內找第一個不被切掉的點
  const ok = d => { const [x, z] = at(0, d); return clipStreets([[x - 0.01, z - 0.01], [x + 0.01, z - 0.01], [x, z + 0.01]], -0.08).length >= 3; };
  let dF = -8; while (dF < 10 && !ok(dF + 0.3)) dF += 0.1;
  band(-12, 15, dF - 0.3, [6]);
  band(6, 21, 61.2, [6, 7], true);
  return { body, hl };
}

/* 第二、三代的模型座標：X1＝10 是聖壇正面、Z1＝7 是延平路側外牆
   → 基地公尺 sx＝x＋17.2、sz＝z−7.77（對到平面圖上禮拜堂的位置） */
const OLD_OFF = [17.2, -7.77];
const oldPos = ([x, y, z]) => site([x + OLD_OFF[0], y, z + OLD_OFF[1]]);
function placeOld(g) {
  g.scale.setScalar(SITE_S);
  g.position.set(...site([OLD_OFF[0], 0, OLD_OFF[1]]));
}
// 平面圖上的矩形（x0–x1, y0–y1）→ 舊堂模型座標的範圍
const oldRect = (px0, px1, py0, py1) => ({
  x0: py0 - OLD_OFF[0], x1: py1 - OLD_OFF[0], z0: -px1 - OLD_OFF[1], z1: -px0 - OLD_OFF[1],
});
// 平面圖騎樓線（沿兩條街各退 3.64 m）→ 舊堂模型座標：一樓外牆退到這裡
const ARC_X = 27.43 - 3.64 - OLD_OFF[0], ARC_Z = -3.64 - OLD_OFF[1];

/* 新堂：建築師模型（公尺）。檔案裡塔樓長向轉了 23.6°、機房那端在 +長向；
   對照新堂 1F／R1F 平面圖：塔樓長向沿中平路、屋頂平台那端靠延平路、機房在另一端，
   塔樓中心約在平面圖 (21.7, 13.2)，裙樓範圍也對得上（誤差約半公尺） */
const NEW_GLB = { rot: (23.6 + 90) * Math.PI / 180, c: [-0.62, 1.72], at: [13.2, -21.7] };
const newPos = site;
function placeNew(model) {
  const { rot, c, at } = NEW_GLB, cs = Math.cos(rot), sn = Math.sin(rot);
  const rx = c[0] * cs + c[1] * sn, rz = -c[0] * sn + c[1] * cs;   // 模型裡的塔樓中心轉過之後的位置
  const [wx, , wz] = site([at[0], 0, at[1]]);
  model.scale.setScalar(SITE_S);
  model.rotation.set(0, rot, 0);
  model.position.set(wx - rx * SITE_S, 0, wz - rz * SITE_S);
}

/* 第一代：Blender 重建示意（V0.4，models/firstchapel.glb，整個院地一起）。
   圍牆裡才是教會的地，跟現在是同一塊：院地圍牆（Blender x −15.1～16.33、y −26.19～24.44，31.4 × 50.6 U）
   對到現在的地界（27.43 × 43.73 m），比例幾乎一樣 → 1 U ≈ 0.865 m。
   石頭路那側（Blender −x）＝中平路、大水溝那側（Blender +y）＝延平路；牆外的水溝、石路落在現在的街上。
   年代不同，現代街廓與基地鋪面會隱藏 */
const FIRST_GLB = 'models/firstchapel.glb', FIRST_K = 0.865 * SITE_S;
const FIRST_C = [(-15.1 + 16.33) / 2, (-26.19 + 24.44) / 2];                     // 院地圍牆中心（Blender）
const FIRST_AT = [(lotW([0, 0])[0] + LOT_X1) / 2, (lotW([43.73, 0])[1] + LOT_Z1) / 2];   // 地界中心（場景）
const firstPos = ([bx, by, bz]) => [FIRST_AT[0] - FIRST_K * (bx - FIRST_C[0]), FIRST_K * bz, FIRST_AT[1] + FIRST_K * (by - FIRST_C[1])];
function placeFirst(model) {
  model.scale.setScalar(FIRST_K);
  model.rotation.set(0, Math.PI, 0);
  // 大水溝水面在模型地面下 0.31 U：整組抬高一點，才不會被現代街廓的地面蓋住
  model.position.set(FIRST_AT[0] + FIRST_K * FIRST_C[0], 0.35 * FIRST_K, FIRST_AT[1] - FIRST_K * FIRST_C[1]);
}

/* 基地本身：鋪面、騎樓、虛線地界、人行道、兩條街（不合併網格，虛線要保留） */
function buildSite(world) {
  const flat = (pts, color, y) => {
    const s = new THREE.Shape();
    pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat(color));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; world.add(m);
  };
  const rect = (x0, x1, z0, z1, color, y) => flat([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], color, y);
  const lot = LOT.map(lotW);
  const [, , , , E, F, G] = lot, A = lot[0];
  flat(lot, 0xece7dd, 0.03);                                                 // 基地鋪面
  // 騎樓：沿兩條街退 3.64 m
  const ax = LOT_X1 - 3.64 * SITE_S, az = LOT_Z1 - 3.64 * SITE_S;
  flat([A, G, F, E, [ax, E[1]], [ax, az], [A[0], az]], 0xe3ddd0, 0.04);
  // 地界（虛線）
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(lot.concat([A]).map(([x, z]) => new THREE.Vector3(x, 0.08, z))),
    new THREE.LineDashedMaterial({ color: 0xc8684a, dashSize: 0.9, gapSize: 0.6 }));
  line.computeLineDistances(); world.add(line);
  // 人行道（2.5 m）、延平路（20 m，+z）、中平路（10 m，+x）、對街人行道
  const SW = 2.5 * SITE_S, YP = 20 * SITE_S, ZP = 10 * SITE_S, far = 100, WALK = 0xe9e4da, ROAD = 0xe0dcd3;
  rect(-far, LOT_X1 + SW, LOT_Z1, LOT_Z1 + SW, WALK, 0.02);
  rect(LOT_X1, LOT_X1 + SW, -far, LOT_Z1, WALK, 0.02);
  flat([G, [LOT_X1, LOT_Z1], F], WALK, 0.02);                                // 截角外的三角形
  rect(-far, far, LOT_Z1 + SW, LOT_Z1 + SW + YP, ROAD, 0.015);
  rect(LOT_X1 + SW, LOT_X1 + SW + ZP, -far, LOT_Z1 + SW, ROAD, 0.016);
  rect(LOT_X1 + SW, LOT_X1 + SW + ZP, LOT_Z1 + SW + YP, far, ROAD, 0.016);
  rect(-far, LOT_X1 + SW, LOT_Z1 + SW + YP, LOT_Z1 + SW * 2 + YP, WALK, 0.02);
  rect(LOT_X1 + SW * 2 + ZP, far, LOT_Z1 + SW + YP, LOT_Z1 + SW * 2 + YP, WALK, 0.02);
  rect(LOT_X1 + SW + ZP, LOT_X1 + SW * 2 + ZP, -far, LOT_Z1 + SW + YP, WALK, 0.02);
  // 道路中線
  const dash = new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 2, gapSize: 1.6 });
  const zc = LOT_Z1 + SW + YP / 2, xc = LOT_X1 + SW + ZP / 2;
  [[[-far, zc], [far, zc]], [[xc, -far], [xc, far]]].forEach(([a, b]) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a[0], 0.05, a[1]), new THREE.Vector3(b[0], 0.05, b[1])]), dash);
    l.computeLineDistances(); world.add(l);
  });
}

/* 兩條街的行道樹（鄰地建築改由 OSM 輪廓畫在 buildCity）；跟街廓一起合併 */
function buildNeighbours(world) {
}

/* =========================================================
   第二代禮拜堂（1974 年獻堂）：量體依 1972 年建築圖面，外觀依「第二重建後原外觀」老照片（1 單位＝1 公尺）
   - 長 26.31、深 13.5、三層樓；白色外牆，平屋頂與女兒牆同第三代
   - 街角：一樓 45° 斜面，二、三樓往內凹成直角，凹處立十字架；
     一樓斜面上三行由右往左的字：「禮拜堂」「台灣基督長老教會」「中壢教會」
   - 中平路正面中央一道白色直條，紅色直書「中壢基督長老教會」
   - 一樓沿兩條街退到騎樓線（3.64 m）是店面，外緣柱子，二樓凸出直立招牌；背側（-z）保留圖面上的折板凸窗與樓梯間
   ========================================================= */
function buildGen2() {
  const g = new THREE.Group();
  const WHITE = 0xf3f1ec, COPING = 0x5f5249, GLASS = 0xb7c7cf, DARK = 0x56524d, ROOF = 0xd6c7ab;
  const X0 = -16.31, X1 = 10, Z0 = -6.5, Z1 = 7, H = 10.5, GF = 3.6;
  const L = X1 - X0, D = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;

  // 街角：一樓切 45° 斜面（平面 x＋z＝CH，約同第三代鐘塔正面）；二、三樓往內凹成直角
  const CH = 13.6;
  const RT = [X1, CH - X1], LT = [CH - Z1, Z1];                       // 斜面兩端（中平路側、延平路側）＝直角凹口兩邊
  const MID = [(RT[0] + LT[0]) / 2, (RT[1] + LT[1]) / 2], CW = Math.hypot(RT[0] - LT[0], RT[1] - LT[1]);
  const PH = 5.2, PA = 0.8;                                           // 斜面招牌牆頂、女兒牆高
  const prism = (pts, y0, h, color, opt) => {                         // 平面多邊形往上擠出
    const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    block(g, geo, color, [0, y0, 0], opt);
  };
  // 一樓沿兩條街退到平面圖騎樓線（ARC_X、ARC_Z），外緣留柱子；街角斜面牆留在地界上
  prism([[X0, Z0], [ARC_X, Z0], [ARC_X, ARC_Z], [X0, ARC_Z]], 0, GF, WHITE);
  for (let x = X0 + 0.35; x < LT[0] - 0.8; x += 4.6) block(g, box(0.7, GF, 0.7), WHITE, [x, GF / 2, Z1 - 0.35]);
  for (let z = Z0 + 0.35; z < RT[1] - 0.8; z += 3.3) block(g, box(0.7, GF, 0.7), WHITE, [X1 - 0.35, GF / 2, z]);
  prism([[X0, Z0], [X1, Z0], RT, [LT[0], RT[1]], LT, [X0, Z1]], GF, H - GF, WHITE);

  // 平屋頂（同第三代）：米褐色屋面、四周女兒牆（後側較高）、深色壓頂、水塔
  prism([[X0 + 0.4, Z0 + 0.5], [X1 - 0.4, Z0 + 0.5], [X1 - 0.4, RT[1] - 0.4], [LT[0] - 0.4, RT[1] - 0.4], [LT[0] - 0.4, Z1 - 0.4], [X0 + 0.4, Z1 - 0.4]],
    H, 0.1, ROOF, { soft: true, shadow: false });
  [
    [LT[0] - X0, 0.4, (X0 + LT[0]) / 2, Z1 - 0.2],                     // 延平路側
    [0.4, RT[1] - Z0, X1 - 0.2, (Z0 + RT[1]) / 2],                     // 中平路側
    [0.4, Z1 - RT[1], LT[0] + 0.2, (RT[1] + Z1) / 2],                  // 凹口兩面
    [X1 - LT[0], 0.4, (LT[0] + X1) / 2, RT[1] + 0.2],
    [0.4, D, X0 + 0.2, cz],
  ].forEach(([w, d, x, z]) => block(g, box(w, PA, d), 0xd9d8d3, [x, H + PA / 2, z]));   // 女兒牆配色同第三代（淺灰、無深色壓頂）
  block(g, box(L, 1.6, 0.5), 0xbdbab2, [cx, H + 0.8, Z0 + 0.25]);
  block(g, new THREE.CylinderGeometry(0.9, 0.9, 1.4, 12), 0xb8b8b4, [-13, H + 0.8, -4], { soft: true });
  block(g, new THREE.SphereGeometry(0.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xb8b8b4, [-13, H + 1.5, -4], { soft: true });

  // 一樓斜面（區域座標：+x 朝外）：入口＋往上到 PH 的招牌牆，三行由右往左的字
  {
    const cf = new THREE.Group();
    block(cf, box(0.3, PH, CW), WHITE, [-0.15, PH / 2, 0]);
    block(cf, box(0.4, 0.22, CW + 0.1), COPING, [-0.15, PH + 0.11, 0], { soft: true });
    const SH = PH - 2.4;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.4, SH), new THREE.MeshLambertMaterial({ map: gen2SignTexture(CW - 0.4, SH) }));
    sign.rotation.y = Math.PI / 2;
    sign.position.set(0.02, 2.4 + SH / 2, 0);
    cf.add(sign);
    block(cf, box(0.08, 2.3, 2.4), DARK, [0.04, 1.15, 0], { edges: false, shadow: false });
    cf.rotation.y = -Math.PI / 4;
    cf.position.set(MID[0], 0, MID[1]);
    g.add(cf);
  }
  // 凹口裡的大十字架（斜 45° 朝路口，在二、三樓牆面範圍內）＋背後放射狀光芒圈（老照片）
  {
    const cr = new THREE.Group();
    const CY = H - 2.0, R = 2.2, T = 0.6;                     // 橫臂高度＝光芒圈中心；十字架粗一點、橫臂伸到光芒圈邊
    block(cr, box(T, H - 0.2 - (GF + 0.4), T), 0xffffff, [0, (GF + 0.4 + H - 0.2) / 2, 0]);
    block(cr, box(T, T, 4.4), 0xffffff, [0, CY, 0]);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      if (Math.abs(Math.cos(a)) > 0.98 || Math.abs(Math.sin(a)) > 0.98) continue;   // 跟十字架重疊的四條不畫
      const ray = box(0.06, R, 0.06);
      ray.translate(0, R / 2, 0); ray.rotateX(a);
      block(cr, ray, 0xd9d6cf, [-0.15, CY, 0], { edges: false, shadow: false });
    }
    const ring = new THREE.TorusGeometry(R, 0.05, 4, 48);
    ring.rotateY(Math.PI / 2);
    block(cr, ring, 0xd9d6cf, [-0.15, CY, 0], { edges: false, shadow: false });
    cr.rotation.y = -Math.PI / 4;
    cr.position.set(7.8, 0, 4.8);
    g.add(cr);
  }
  const FX = X1 + 0.2;                                         // 正面外側
  // 中平路正面中央：紅色直書「中壢基督長老教會」（直接寫在牆上）
  {
    const BW = 1.6, BZ = -1.45;
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.2, H - GF), new THREE.MeshLambertMaterial({ map: gen2NameTexture(BW - 0.2, H - GF), transparent: true }));
    nm.rotation.y = Math.PI / 2;
    nm.position.set(X1 + 0.02, (GF + H) / 2, BZ);
    g.add(nm);
  }

  // 一樓店面：深色開口、白色雨遮帶、直立招牌（沿延平路 +z、中平路 +x），到街角斜面前為止
  const SIGN = [0xe9c13b, 0x2f4f9a, 0xffffff, 0x2f6b4a, 0xc0392b, 0xf2e6c8];
  const sx = LT[0] - 0.4, sz = RT[1] - 0.4;
  block(g, box(ARC_X - X0 - 0.8, GF - 0.7, 0.1), DARK, [(X0 + ARC_X) / 2, (GF - 0.7) / 2, ARC_Z + 0.05], { edges: false, shadow: false });
  block(g, box(0.1, GF - 0.7, ARC_Z - Z0 - 0.9), DARK, [ARC_X + 0.05, (GF - 0.7) / 2, (Z0 + ARC_Z) / 2], { edges: false, shadow: false });
  block(g, box(sx + 0.2 - X0, 0.5, 0.5), 0xffffff, [(X0 + sx + 0.2) / 2, GF - 0.3, Z1 + 0.25], { soft: true });
  block(g, box(0.5, 0.5, sz + 0.2 - Z0), 0xffffff, [FX + 0.25, GF - 0.3, (Z0 + sz + 0.2) / 2], { soft: true });
  for (let x = X0 + 1.5, i = 0; x < sx - 0.8; x += 2.3, i++) {
    if (i % 3 === 2) continue;
    const h = 1.6 + (i * 7 % 5) * 0.35;
    block(g, box(0.18, h, 0.9), SIGN[i % SIGN.length], [x, GF + 0.2 + h / 2, Z1 + 0.6], { soft: true });
  }
  [-4.5, 1.5].forEach((z, i) => block(g, box(0.9, 2.2, 0.18), SIGN[(i + 2) % 6], [FX + 0.6, GF + 1.3, z], { soft: true }));
  // 柱線（淡）＋左端兩欄窗
  const lines = [X1, X1 - 3.31];
  while (lines.at(-1) - 4.6 > X0 - 0.01) lines.push(lines.at(-1) - 4.6);
  lines.slice(1, -1).filter(x => x < sx).forEach(x => block(g, box(0.3, H - GF - 0.6, 0.12), 0xe6e2da, [x, GF + (H - GF - 0.6) / 2, Z1 + 0.06], { soft: true, shadow: false }));
  [5.4, 8].forEach(y => [X0 + 1.2, X0 + 2.8].forEach(x => block(g, box(1, 1.4, 0.1), DARK, [x, y, Z1 + 0.05], { edges: false, shadow: false })));

  // 背側：圖面上的折板凸窗（二、三樓）＋樓梯間
  const fold = (() => {
    const s = new THREE.Shape();
    s.moveTo(-1, 0); s.lineTo(-0.55, -0.5); s.lineTo(0.55, -0.5); s.lineTo(1, 0); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 5.5, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2); geo.rotateY(Math.PI);
    return geo;
  })();
  for (let i = 2; i < lines.length - 1; i++) {
    const a = lines[i], b = lines[i - 1], w = b - a;
    [a + w * 0.27, a + w * 0.73].forEach(x => block(g, fold.clone(), GLASS, [x, 3.7, Z0], { soft: true }));
  }
  block(g, box(2.6, H - 0.3, 2.2), WHITE, [X1 - 3.31 - 1.3, (H - 0.3) / 2, Z0 - 1.1]);

  bake(g);
  placeOld(g);
  const outer = new THREE.Group();
  outer.add(g);
  return outer;
}

/* 第二代街角一樓斜面招牌（寬 W × 高 SH）：三行由右往左的字 堂拜禮／會教老長督基灣台／會教壢中 */
function gen2SignTexture(W, SH) {
  const S = 96, c = document.createElement('canvas');
  c.width = W * S; c.height = SH * S;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3f1ec'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#2f5aa8'; ctx.fillRect(0.12 * S, 0.12 * S, c.width - 0.24 * S, c.height - 0.24 * S);   // 老照片：藍底白字招牌
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [['堂拜禮', 0.72, 0.78, 1.05], ['會教老長督基灣台', 0.4, 0.47, 0.47], ['會教壢中', 0.56, 0.2, 0.72]].forEach(([txt, size, fy, step]) => {
    ctx.font = `900 ${size * S}px "Noto Serif TC", "Noto Sans TC", serif`;
    const chars = [...txt], x0 = c.width / 2 - (chars.length - 1) * step * S / 2;
    chars.forEach((ch, i) => ctx.fillText(ch, x0 + i * step * S, c.height * (1 - fy)));
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

/* 第二代中平路正面直條（寬 W × 高 HH）：紅色直書「中壢基督長老教會」 */
function gen2NameTexture(W, HH) {
  const S = 64, c = document.createElement('canvas');
  c.width = W * S; c.height = HH * S;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b0362b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${0.66 * S}px "Noto Serif TC", "Noto Sans TC", serif`;
  const chars = [...'中壢基督長老教會'], step = (HH - 0.8) / chars.length;
  chars.forEach((ch, i) => ctx.fillText(ch, c.width / 2, (0.4 + step * (i + 0.5)) * S));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

/* 第二、三代共用：教育館（B、C 棟）、電梯間、中平路側兩層樓附屬建物（拆除平面圖） */
function campus(g, { shared = true, withB = true } = {}) {   // shared：二、三代都一樣的牧師館與 C 棟；withB：第三代才有的 B 棟與電梯間
  const DARK = 0x6f6d68, CONCRETE = 0xbdbab2, GREEN = 0x9fc9a6;
  // 中平路側的兩層樓牧師館（屋頂 +7.56；頂樓約一半搭綠色棚子）
  if (shared) {
    const r = oldRect(31.3, 41.5, 16, 27.3), w = r.z1 - r.z0, H2 = 7.56, G1 = 3.4, WK = r.x1 - ARC_X;
    const zc = (r.z0 + r.z1) / 2;
    // 一樓沿中平路（+x）退到騎樓線當走道，外緣留細柱
    block(g, box(r.x1 - WK - r.x0, G1, w), 0xf3f2ee, [(r.x0 + r.x1 - WK) / 2, G1 / 2, zc]);
    block(g, box(r.x1 - r.x0, H2 - G1, w), 0xf3f2ee, [(r.x0 + r.x1) / 2, (G1 + H2) / 2, zc]);
    // 街景（中平路 120 號）：四根方柱分三跨；由街上看左跨玻璃門、中跨藍色「YOU ARE LOVED」壁畫、右跨鐵捲門
    const PC = 0.7, pz = [0, 1, 2, 3].map(i => r.z0 + PC / 2 + i * (w - PC) / 3), xb = r.x1 - WK;
    pz.forEach(z => block(g, box(PC, G1, PC), 0xf3f2ee, [r.x1 - PC / 2, G1 / 2, z]));
    const bay = i => [(pz[i] + pz[i + 1]) / 2, pz[i + 1] - pz[i] - PC];
    { const [z, bw] = bay(2); block(g, box(0.1, 2.6, bw - 0.6), DARK, [xb + 0.05, 1.3, z], { edges: false, shadow: false }); }
    { const [z, bw] = bay(0); block(g, box(0.1, 2.8, bw - 0.4), 0x9a9893, [xb + 0.05, 1.4, z], { edges: false, shadow: false }); }
    { const [z, bw] = bay(1), mw = bw - 0.5;
      const mural = new THREE.Mesh(new THREE.PlaneGeometry(mw, 1.9), new THREE.MeshLambertMaterial({ map: lovedTexture(mw, 1.9) }));
      mural.rotation.y = Math.PI / 2; mural.position.set(xb + 0.03, 0.6 + 0.95, z); g.add(mural); }
    // 平屋頂：四周矮女兒牆；靠中平路那一半搭單坡綠色棚子（細柱撐起，往街側微微下斜）
    const PH = 0.9, PT = 0.25, L2 = r.x1 - r.x0;
    block(g, box(L2, PH, PT), 0xf3f2ee, [(r.x0 + r.x1) / 2, H2 + PH / 2, r.z0 + PT / 2]);
    block(g, box(L2, PH, PT), 0xf3f2ee, [(r.x0 + r.x1) / 2, H2 + PH / 2, r.z1 - PT / 2]);
    block(g, box(PT, PH, w), 0xf3f2ee, [r.x0 + PT / 2, H2 + PH / 2, zc]);
    block(g, box(PT, PH, w), 0xf3f2ee, [r.x1 - PT / 2, H2 + PH / 2, zc]);
    const cx0 = r.x0, cx1 = (r.x0 + r.x1) / 2, cl = cx1 - cx0, CH0 = 2.5, CH1 = 3.0;   // 棚子在裡面那一半（往中庭側 2.5、屋頂中線 3.0 高）
    [cx0 + 0.3, cx1 - 0.3].forEach((x, i) => [r.z0 + 0.4, zc, r.z1 - 0.4].forEach(z =>
      block(g, box(0.18, i ? CH1 : CH0, 0.18), 0x8c8a84, [x, H2 + (i ? CH1 : CH0) / 2, z], { edges: false })));
    const cg = box(cl + 0.4, 0.12, w + 0.4);
    cg.rotateZ(Math.atan2(CH1 - CH0, cl));
    block(g, cg, GREEN, [cx0 + cl / 2, H2 + (CH0 + CH1) / 2 + 0.06, zc], { soft: true });
    for (let x = r.x0 + 1.5; x < r.x1 - 1; x += 2.4) [1.6, 5].filter(y => y > G1 || x < r.x1 - WK - 1).forEach(y =>
      block(g, box(1.2, 1.2, 0.1), DARK, [x, y, r.z1 + 0.05], { edges: false, shadow: false }));
  }

  // 教育館：灰色清水模四層樓（拆除平面圖 B、C 棟，屋頂 +12.47），廣場邊的電梯間突出屋頂（+14.8）
  const HB = 12.47;
  const EDU = withB ? 0xe8e6e0 : CONCRETE;                            // 第三代空拍：教育館外牆是白色
  [withB && oldRect(14.1, 31.3, 0.2, 9.9), shared && oldRect(31.3, 41.6, 1.9, 16.6), shared && oldRect(41.6, 43.7, 1.9, 9.3)].filter(Boolean).forEach(r =>
    block(g, box(r.x1 - r.x0, HB, r.z1 - r.z0), EDU, [(r.x0 + r.x1) / 2, HB / 2, (r.z0 + r.z1) / 2]));
  if (withB) { const r = oldRect(14.1, 17.1, 9.9, 12.9);
    block(g, box(r.x1 - r.x0, 14.8, r.z1 - r.z0), 0x8f8d88, [(r.x0 + r.x1) / 2, 7.4, (r.z0 + r.z1) / 2]);   // 深色樓梯／電梯間
    const y = oldRect(14.3, 31.3, 9.9, 24.0);                                                               // 兩翼之間的中庭：綠色地坪
    block(g, box(y.x1 - y.x0, 0.06, y.z1 - y.z0), 0x8fb79a, [(y.x0 + y.x1) / 2, 0.06, (y.z0 + y.z1) / 2], { edges: false, shadow: false }); }
  // 第三代：B 棟、C 棟頂樓搭一整片白色鐵皮棚（跟牧師館綠色棚子一樣，只有細柱和上面的浪板，四周不圍牆）
  if (withB) {
    const P = (px, py) => { const r = oldRect(px, px, py, py); return [r.x0, r.z0]; };
    const L = [[14.9, 1.0], [31.3, 1.0], [31.3, 2.7], [40.8, 2.7], [40.8, 15.8], [31.3, 15.8], [31.3, 9.1], [14.9, 9.1]].map(([a, b]) => P(a, b));
    const CH = 2.6;
    const sh = new THREE.Shape(L.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    block(g, geo, 0xf8f8f5, [0, HB + CH, 0], { soft: true });
    { const r = oldRect(33.5, 37.2, 8.3, 11.8);                        // 棚頂上凸起的方盒（大小依使用者標註）
      block(g, box(r.x1 - r.x0, 1.0, r.z1 - r.z0), 0xf8f8f5, [(r.x0 + r.x1) / 2, HB + CH + 0.56, (r.z0 + r.z1) / 2], { soft: true }); }
    // 細柱：沿棚子外緣約每 3.5 公尺一根
    for (let i = 0; i < L.length; i++) {
      const [x0, z0] = L[i], [x1, z1] = L[(i + 1) % L.length], len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 3.5));
      for (let k = 0; k < n; k++) {
        const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
        const ix = x + Math.sign((L.reduce((s, p) => s + p[0], 0) / L.length) - x) * 0.25, iz = z + Math.sign((L.reduce((s, p) => s + p[1], 0) / L.length) - z) * 0.25;
        block(g, box(0.18, CH, 0.18), 0x8c8a84, [ix, HB + CH / 2, iz], { edges: false });
      }
    }
  }
  const BAND = 0x6a6964;   // 教育館窗帶：夜景不亮（不在 NIGHT_GLOW 裡）
  { const b = oldRect(14.1, 31.3, 0.2, 9.9), c = oldRect(31.3, 41.6, 1.9, 16.6);   // 面向廣場的窗帶
    for (let f = 0; f < 4; f++) {
      const y = 1.8 + f * 3.1;
      if (withB) block(g, box(0.1, 1.1, b.z1 - b.z0 - 4.5), BAND, [b.x1 + 0.05, y, (b.z0 + b.z1) / 2 - 1.5], { edges: false, shadow: false });
      if (shared) block(g, box(c.x1 - c.x0 - 6, 1.1, 0.1), BAND, [(c.x0 + c.x1) / 2 - 2, y, c.z1 + 0.05], { edges: false, shadow: false });
    } }
}

/* =========================================================
   舊堂：依 2026 年空拍影片與正上方空拍照建模（1 單位約 1 公尺）
   - 長向三層禮拜堂（x：-14 → 10，z：-9 → 7），沿街面（+z）
     上兩層是一排細長灰色鰭板＋頂部飾帶，一樓退縮成店面
   - 平屋頂（米褐色）四周女兒牆，後側較高；靠鐘塔處有一段較低的屋頂；屋頂左後方一個水塔
   - 街角鐘塔（正面朝 +x）是一片薄的米白色牆面：
     下段較寬、兩側各一支細尖塔＋白十字；中央高塔山形頂＋大十字架
     由下往上：入口、五扇尖拱彩繪玻璃、紅色直書「中壢教會」、三條鏤空飾板
   - 鐘塔後方綠色屋頂附屬建物；左後方灰色清水模多層樓是教育館
   ========================================================= */
/* 二、三代共用的牧師館與 C 棟：第二代⇄第三代切換時不動，只有轉角禮拜堂重建 */
function buildCampus(opts = { withB: false }) {
  const g = new THREE.Group();
  campus(g, opts);
  bake(g);
  placeOld(g);
  const outer = new THREE.Group();
  outer.add(g);
  return outer;
}
function buildOldChurch() {
  const g = new THREE.Group();
  const GRAY = 0xd9d8d3, FIN = 0xc9c8c2, CREAM = 0xf2ebdd, ROOF = 0xd6c7ab, DARK = 0x6f6d68,
    CONCRETE = 0xbdbab2, GREEN = 0x9fc9a6;
  const X0 = -16.31, X1 = 10, Z0 = -6.5, Z1 = 7, H = 10.5, GF = 3.6;   // 長 26.31、深 13.5（同第二代圖面）   // 量體範圍、總高、一樓高
  const L = X1 - X0, D = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;

  // 禮拜堂本體（一樓沿兩條街退到平面圖騎樓線，外緣留柱子）
  // 靠中平路的最後一跨（x 6.5 起）：中間聖壇、背側樓梯，街角那格是鐘塔（拆除平面圖）
  // 二、三樓跟本體齊平到中平路
  const RX = 6.5, ZC = 4.07, WK = X1 - ARC_X, bx = (X0 + RX) / 2;
  // 靠停車場那面山牆整面平的；標語只畫在靠延平路那一段（ZS 到 Z1）
  const ZS = Z1 - 6.4;
  block(g, box(RX - X0, H - GF, D), GRAY, [bx, GF + (H - GF) / 2, cz]);
  block(g, box(X1 - RX, H - GF, ZC - Z0), GRAY, [(RX + X1) / 2, GF + (H - GF) / 2, (Z0 + ZC) / 2]);
  block(g, box(RX - X0, GF, ARC_Z - Z0), GRAY, [bx, GF / 2, (Z0 + ARC_Z) / 2]);
  for (let x = X0 + 0.35; x < RX; x += 4.6) block(g, box(0.7, GF, 0.7), GRAY, [x, GF / 2, Z1 - 0.35]);   // 延平路騎樓柱
  block(g, box(X1 - WK - RX, GF, ZC - Z0), GRAY, [(RX + X1 - WK) / 2, GF / 2, (Z0 + ZC) / 2]);
  block(g, box(0.1, GF - 0.6, ZC - Z0 - 0.6), 0x9a9893, [X1 - WK + 0.05, (GF - 0.6) / 2, (Z0 + ZC) / 2], { edges: false, shadow: false });
  [Z0 + 0.35, (Z0 + ZC) / 2, ZC - 0.35].forEach(z => block(g, box(0.7, GF, 0.7), GRAY, [X1 - 0.35, GF / 2, z]));
  // 店面：深色玻璃＋招牌
  block(g, box(RX - X0 - 0.4, GF - 0.6, 0.1), 0x9a9893, [bx, (GF - 0.6) / 2, ARC_Z + 0.05], { edges: false, shadow: false });
  [[-12, 2.6, 0x2f6b4a], [-7.5, 3, 0xffffff], [-3, 2.4, 0x3d6fb6], [1.5, 2.8, 0xffffff], [4.6, 2.2, 0x2f6b4a]]
    .forEach(([x, w, c]) => block(g, box(w, 0.7, 0.15), c, [x, GF - 0.55, ARC_Z + 0.12], { soft: true, shadow: false }));
  // 沿街立面：細長鰭板（上兩層），頂部飾帶
  for (let x = X0 + 1; x < RX - 0.3; x += 2) block(g, box(0.35, H - GF - 1.1, 0.6), FIN, [x, GF + (H - GF - 1.1) / 2, Z1 + 0.3], { soft: true });
  block(g, box(RX - X0 + 0.2, 1.1, 0.7), GRAY, [bx, H - 0.55, Z1 + 0.25]);
  // 左端兩欄窗（沿街面與側面）
  [5.2, 7.6].forEach(y => {
    [X0 + 2, X0 + 4].forEach(x => block(g, box(1.1, 1.3, 0.1), DARK, [x, y, Z1 + 0.05], { edges: false, shadow: false }));
  });

  // 屋頂：女兒牆（後側較高）＋米褐色平屋頂，最後一跨同高
  block(g, box(RX - X0 - 0.6, 0.1, D - 1.2), ROOF, [(X0 + RX) / 2, H + 0.05, cz], { soft: true, shadow: false });
  block(g, box(X1 - RX + 0.3, 0.7, ZC - Z0 - 4.1), GREEN, [(RX + X1) / 2 - 0.15, H + 0.35, (Z0 + ZC) / 2 + 1.75], { soft: true });   // 鐘塔那端一條綠色屋面：凸起到跟旁邊女兒牆一樣高，靠中庭那頭留一段一般屋面
  block(g, box(RX - X0, 0.7, 0.4), GRAY, [bx, H + 0.35, Z1 - 0.2]);
  block(g, box(L, 1.6, 0.5), CONCRETE, [cx, H + 0.8, Z0 + 0.25]);
  block(g, box(0.4, 0.7, D), GRAY, [X0 + 0.2, H + 0.35, cz]);
  block(g, box(0.4, 0.7, ZC - Z0 - 0.5), GRAY, [X1 - 0.2, H + 0.35, (Z0 + 0.5 + ZC) / 2]);   // 中平路側
  block(g, box(X1 - RX + 0.2, 0.7, 0.4), GRAY, [(RX + X1) / 2 - 0.1, H + 0.35, ZC - 0.2]);  // 面向鐘塔那格
  block(g, box(0.4, 0.7, Z1 - ZC), GRAY, [RX - 0.2, H + 0.35, (ZC + Z1) / 2]);
  // 水塔
  block(g, new THREE.CylinderGeometry(0.9, 0.9, 1.4, 12), 0xb8b8b4, [-13, H + 0.4, -4], { soft: true });
  block(g, new THREE.SphereGeometry(0.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xb8b8b4, [-13, H + 1.1, -4], { soft: true });

  // 靠停車場那面山牆：大白牆上紅框直書標語（2010 年小會決議漆上），一樓是拉下鐵捲門的店面
  { const sw = D - 0.6, sh = H - GF - 0.1;                                  // 整面平牆（米白）：一樓店面雨遮以上到女兒牆下
    const fh = sh - 0.5, fw = fh / 1.25;                                    // 紅框直立，上貼女兒牆、下貼雨遮
    const frame = { x: (ZS - Z0 - 0.3) + (Z1 - ZS - fw) / 2, y: 0.3, w: fw, h: fh };   // 放在靠延平路那段（ZS～Z1）的中間
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshLambertMaterial({ map: endSignTexture(sw, sh, frame) }));
    sign.rotation.y = -Math.PI / 2; sign.position.set(X0 - 0.03, GF + sh / 2, cz); g.add(sign);
    block(g, box(0.6, 0.18, D - 0.6), 0xcfcac0, [X0 - 0.3, GF - 0.05, cz], { soft: true });   // 店面雨遮
    [[-4.4, 3.2], [-0.9, 3.2], [2.4, 3.2]].forEach(([z, w]) => block(g, box(0.1, GF - 0.9, w), 0xa89f92, [X0 - 0.05, (GF - 0.9) / 2, z], { edges: false, shadow: false })); }

  // ---------- 鐘塔：站在街角截角上，正面斜 45° 朝路口（寬約 5 公尺＝截角長度） ----------
  const tw = new THREE.Group();
  const TD = 2.6, CW = 3.2, SW = 0.9, LOW = 10.8;                        // 塔身厚、中央塔寬、側翼寬、下段高
  const CH = 6.2;                                                        // 中央塔在下段以上的牆高
  const pyramid = (w, d, h) => {                                         // 四稜錐頂：底面 d（x）× w（z），尖端在正中
    const geo = new THREE.ConeGeometry(Math.SQRT1_2, h, 4, 1);
    geo.rotateY(Math.PI / 4); geo.scale(d, 1, w); geo.translate(0, h / 2, 0);
    return geo;
  };
  const front = TD / 2 + 0.02;
  // 塔身：下段＋兩側尖塔＋中央高塔做成一整塊（正面輪廓往 x 擠出），正面不會有橫的分界線
  { const W2 = CW / 2 + SW, sh = new THREE.Shape();
    sh.moveTo(-W2, 0); sh.lineTo(W2, 0); sh.lineTo(W2, LOW); sh.lineTo(CW / 2, LOW); sh.lineTo(CW / 2, LOW + CH);
    sh.lineTo(-CW / 2, LOW + CH); sh.lineTo(-CW / 2, LOW); sh.lineTo(-W2, LOW); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: TD, bevelEnabled: false });
    geo.rotateY(Math.PI / 2); geo.translate(-TD / 2, 0, 0);
    block(tw, geo, CREAM, [0, 0, 0]); }
  // 中央高塔四稜錐頂（頂點約 19）
  block(tw, pyramid(CW, TD, 2), CREAM, [0, LOW + CH, 0]);
  // 大十字架
  block(tw, box(0.4, 4.3, 0.4), CROSS_RED, [0, 19 + 2.15, 0]);   // 中央大十字架：夜裡亮紅燈
  block(tw, box(0.4, 0.4, 1.8), CROSS_RED, [0, 21.9, 0]);
  // 兩側尖塔（街景照片）：接近正方形的方柱，頂到中央塔飾板下緣前一點；正面比中央塔退約 0.35 m，
  //   上段一扇方形彩繪玻璃（黃／綠／藍花窗），矮四稜錐頂＋細白十字
  const rose = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#2f4f8f'; x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#d9b23a'; x.fillRect(4, 4, 56, 56);
    x.fillStyle = '#3f8f5a'; x.beginPath(); x.arc(32, 32, 24, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#e8c94a'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.ellipse(32 + Math.cos(a) * 13, 32 + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#3a63b0'; x.beginPath(); x.arc(32, 32, 7, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#e9dcc6'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 61, 61);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  [-1, 1].forEach(s => {
    const PW = 0.95, PD = 1.05, PH = 2.5, z = s * (CW / 2 + 0.04 + PW / 2), pf = TD / 2 - 0.35, px = pf - PD / 2;
    block(tw, box(PD, PH, PW), CREAM, [px, LOW + PH / 2, z]);
    const capH = 0.6 * PW, top = LOW + PH + capH;
    block(tw, pyramid(PW, PD, capH), CREAM, [px, LOW + PH, z]);
    block(tw, box(0.12, 0.95, 0.12), 0xffffff, [px, top + 0.42, z]);
    block(tw, box(0.12, 0.12, 0.7), 0xffffff, [px, top + 0.62, z]);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), new THREE.MeshLambertMaterial({ map: rose }));
    win.rotation.y = Math.PI / 2; win.position.set(pf + 0.01, LOW + PH - 0.6, z); tw.add(win);
  });
  // 塔正面：彩繪玻璃、直書、飾板畫在一張貼圖上
  const face = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.4, 12), new THREE.MeshLambertMaterial({ map: towerTexture(CW - 0.4), transparent: true }));
  face.rotation.y = Math.PI / 2;
  face.position.set(front + 0.01, 5 + 6, 0);
  tw.add(face);
  // 入口（深色尖拱門）
  // 街景：塔底是凸出的米白尖拱門框，裡面深色入口
  const arch = (hw, hs, top) => {
    const a = new THREE.Shape();
    a.moveTo(-hw, 0); a.lineTo(-hw, hs); a.quadraticCurveTo(-hw, top - 0.2, 0, top);
    a.quadraticCurveTo(hw, top - 0.2, hw, hs); a.lineTo(hw, 0); a.closePath();
    return a;
  };
  const fg = new THREE.ExtrudeGeometry(arch(1.55, 2.9, 4.5), { depth: 0.3, bevelEnabled: false }); fg.rotateY(Math.PI / 2);
  block(tw, fg, CREAM, [front - 0.05, 0, 0]);
  const dg = new THREE.ShapeGeometry(arch(1.1, 2.6, 3.8)); dg.rotateY(Math.PI / 2);
  block(tw, dg, 0x4a4844, [front + 0.27, 0, 0], { edges: false, shadow: false });
  // 截角：平面圖 (0, 23.94)–(3.53, 27.43) → 模型座標中點 (8.49, 6.01)，往內退半個塔身
  tw.rotation.y = -Math.PI / 4;
  tw.position.set(8.49 - TD / 2 / Math.SQRT2, 0, 6.01 - TD / 2 / Math.SQRT2);
  g.add(tw);

  bake(g);
  placeOld(g);   // 外層 group 留給「長出來」動畫用
  const outer = new THREE.Group();
  outer.add(g);
  return outer;
}

/* 鐘塔正面貼圖（寬 W × 高 12 單位，從地面 5 起）：
   五扇尖拱彩繪玻璃、紅色直書「中壢教會」、上方三條鏤空飾板 */
/* 舊堂靠停車場那面山牆的標語（街景照片）：整面米白牆，靠延平路那側一個直立紅框（粗紅線＋細內線、小圓角），
   框內紅色直書由右往左：「神愛世人，」從框頂排到約七成高、「耶穌愛你。」從約三成高排到近底，左邊一行小字「中壢基督長老教會」。
   W×H 是整面牆（公尺），f 是紅框 {x, y, w, h}（公尺，從左上量）；畫布每公尺像素相同，字不會被拉扁 */
function endSignTexture(W, H, f) {
  const S = 80, c = document.createElement('canvas');
  c.width = Math.round(W * S); c.height = Math.round(H * S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#eeebe4'; ctx.fillRect(0, 0, c.width, c.height);
  const bx = f.x * S, by = f.y * S, bw = f.w * S, bh = f.h * S;
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  ctx.fillStyle = '#f7f5ef'; rr(bx, by, bw, bh, bw * 0.03); ctx.fill();
  ctx.strokeStyle = '#c4302a'; ctx.lineWidth = bw * 0.028; rr(bx, by, bw, bh, bw * 0.03); ctx.stroke();
  ctx.lineWidth = bw * 0.006; const ins = bw * 0.035; rr(bx + ins, by + ins, bw - 2 * ins, bh - 2 * ins, bw * 0.02); ctx.stroke();
  ctx.fillStyle = '#c4302a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const FONT = '"Noto Serif TC", "Noto Sans TC", serif';
  const col = (txt, fx, fy0, step, size) => { ctx.font = `700 ${size}px ${FONT}`; ctx.lineWidth = size * 0.015;
    [...txt].forEach((ch, i) => { const x = bx + bw * fx, y = by + bh * (fy0 + i * step); ctx.strokeText(ch, x, y); ctx.fillText(ch, x, y); }); };
  const big = Math.min(bh * 0.15, bw * 0.24), stepB = 0.158;              // 照片量的：每字約框高 15.5%
  col('神愛世人', 0.72, 0.13, stepB, big);
  col('，', 0.72 + big / bw * 0.25, 0.13 + stepB * 3.75, 0, big);
  col('耶穌愛你', 0.42, 0.28, stepB, big);
  col('。', 0.42, 0.28 + stepB * 3.8, 0, big);
  col('中壢基督長老教會', 0.17, 0.42, 0.064, big * 0.36);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

/* 綠屋頂附屬建物騎樓中跨的藍色壁畫（街景）：深藍底、彩色筆觸、「YOU ARE LOVED」 */
function lovedTexture(W, H) {
  const S = 96, c = document.createElement('canvas');
  c.width = W * S; c.height = H * S;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#23409a'; ctx.fillRect(0, 0, c.width, c.height);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ['#c9583a', '#e0a04a', '#3a6fd0', '#7a3a6a'].forEach(col => {
    ctx.strokeStyle = col; ctx.globalAlpha = 0.55; ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      ctx.beginPath(); ctx.moveTo(rnd() * c.width, rnd() * c.height);
      ctx.quadraticCurveTo(rnd() * c.width, rnd() * c.height, rnd() * c.width, rnd() * c.height); ctx.stroke();
    }
  });
  ctx.globalAlpha = 1; ctx.fillStyle = '#d27a3a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let fs = 0.42 * S;
  do { ctx.font = `900 ${fs}px "Noto Sans TC", sans-serif`; fs *= 0.95; } while (ctx.measureText('YOU ARE LOVED').width > c.width * 0.88);
  ctx.fillText('YOU ARE LOVED', c.width / 2, c.height * 0.48);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function towerTexture(W = 3.8) {
  const S = 64, c = document.createElement('canvas');           // 每單位 64px
  c.width = W * S; c.height = 12 * S;
  const k = Math.min(1, W / 3.6);                               // 塔面較窄時，窗與飾板間距跟著縮
  const ctx = c.getContext('2d');
  const Y = u => c.height - (u - 5) * S;                       // 高度（單位）→ canvas y
  const brick = '#9b4a32';
  // 五扇尖拱窗（高度 5.7–7.5）
  for (let i = 0; i < 5; i++) {
    const w = 0.5 * k * S, x = c.width / 2 + (i - 2) * 0.68 * k * S - w / 2, top = Y(7.5), bot = Y(5.7);
    ctx.beginPath();
    ctx.moveTo(x, bot); ctx.lineTo(x, top + w * 0.6);
    ctx.quadraticCurveTo(x, top, x + w / 2, top - w * 0.15);
    ctx.quadraticCurveTo(x + w, top, x + w, top + w * 0.6);
    ctx.lineTo(x + w, bot); ctx.closePath();
    ctx.fillStyle = '#b0442f'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#e9dcc6'; ctx.stroke();
    ctx.fillStyle = '#d9a04a'; ctx.fillRect(x + w / 2 - 2, top + 6, 4, bot - top - 12);
  }
  // 紅色直書（7.8–12）
  ctx.fillStyle = '#b0362b';
  ctx.font = `900 ${0.92 * Math.max(k, 0.85) * S}px "Noto Serif TC", "Noto Sans TC", serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [...'中壢教會'].forEach((ch, i) => ctx.fillText(ch, c.width / 2, Y(11.5 - i * 1.05)));
  // 「中」上面、飾板下面兩行小字（照片）：右行「台灣基督」、左行「長老教會」
  const small = x => { x.save(); x.font = `900 ${0.3 * S}px "Noto Serif TC", "Noto Sans TC", serif`;
    [['台灣基督', 1], ['長老教會', -1]].forEach(([t, d]) => [...t].forEach((ch, i) => x.fillText(ch, c.width / 2 + d * 0.32 * S, Y(13.28 - i * 0.35)))); x.restore(); };
  small(ctx);
  // 三條鏤空飾板（13.6–16.2）
  [-1, 0, 1].forEach(i => {
    const w = 0.66 * k * S, x = c.width / 2 + i * 1.05 * k * S - w / 2, top = Y(16.2), h = 2.6 * S;
    ctx.fillStyle = brick; ctx.fillRect(x, top, w, h);
    ctx.fillStyle = '#f2ebdd';
    for (let r = 0; r < 9; r++) for (let k = 0; k < 2; k++) {
      const cx = x + w * (0.3 + k * 0.4), cy = top + h * (r + 0.5) / 9;
      ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx + 5, cy); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx - 5, cy); ctx.fill();
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  // 夜景用的發光貼圖：只有紅字「中壢教會」亮紅燈、彩繪玻璃透出暖光，其餘是黑的（不發光）
  const gc = document.createElement('canvas'); gc.width = c.width; gc.height = c.height;
  const gx = gc.getContext('2d');
  gx.fillStyle = '#000'; gx.fillRect(0, 0, gc.width, gc.height);
  for (let i = 0; i < 5; i++) {
    const w = 0.5 * k * S, x = gc.width / 2 + (i - 2) * 0.68 * k * S - w / 2, top = Y(7.5), bot = Y(5.7);
    gx.beginPath(); gx.moveTo(x, bot); gx.lineTo(x, top + w * 0.6);
    gx.quadraticCurveTo(x, top, x + w / 2, top - w * 0.15); gx.quadraticCurveTo(x + w, top, x + w, top + w * 0.6);
    gx.lineTo(x + w, bot); gx.closePath(); gx.fillStyle = '#d2873c'; gx.fill();
  }
  gx.fillStyle = '#ff2416'; gx.shadowColor = '#ff2416'; gx.shadowBlur = 14;
  gx.font = ctx.font; gx.textAlign = 'center'; gx.textBaseline = 'middle';
  [...'中壢教會'].forEach((ch, i) => gx.fillText(ch, gc.width / 2, Y(11.5 - i * 1.05)));
  gx.shadowBlur = 6; small(gx);
  t.userData.glow = new THREE.CanvasTexture(gc);
  t.userData.glow.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* =========================================================
   幾何：白色量體＋黑色描邊（adidas arena 的線稿感）
   ========================================================= */
const matCache = {};
const CROSS_RED = 0xfffffe;   // 第三代鐘塔中央十字架（白天白色，夜裡亮紅燈）；顏色跟一般白色錯開，材質才分得開
function mat(color) {
  return matCache[color] ||= new THREE.MeshLambertMaterial({ color });
}
let lineMat, lineMatSoft;
function lineMats() {
  lineMat ||= new THREE.LineBasicMaterial({ color: COLORS.line });
  lineMatSoft ||= new THREE.LineBasicMaterial({ color: 0x9a9a9a });
}

function block(parent, geo, color, pos, { edges = true, soft = false, shadow = true } = {}) {
  lineMats();
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(...pos);
  m.castShadow = shadow; m.receiveShadow = true;
  if (edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), soft ? lineMatSoft : lineMat));
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/* =========================================================
   新堂：依建堂網站的外觀示意圖建模
   - 約 12 層的細長塔樓，窄面（正面）朝街角
   - 下段（1–5F）紅磚，每層一道白色樓板線，正面直條窗；一樓玻璃
   - 上段（6F 以上）略外推，斜紋紅色金屬板，正面白色分割線形成大十字
   ========================================================= */
function buildChurch() {
  const g = new THREE.Group();
  const RED = 0xc4472f, WHITE = 0xffffff;

  // 建築師模型還在下載時先顯示「蓋到一半」：下面幾層已完成，上面是裸露的柱子和樓板＋鷹架（量體範圍和新堂相同）
  const CONC = 0xc9c6bf, SCAF = 0x8c8a84;
  block(g, box(20, 3.4, 10), COLORS.glass, [0, 1.7, 0], { soft: true });                       // 一樓玻璃
  block(g, box(20, 6.8, 10), RED, [0, 3.4 + 3.4, 0]);                                          // 已完成的紅磚兩層
  for (let f = 0; f <= 2; f++) block(g, box(20.2, 0.35, 10.2), WHITE, [0, 3.4 + f * 3.4, 0], { soft: true });
  for (let f = 0; f < 2; f++) {
    [-2.6, 2.6].forEach(z => block(g, box(0.1, 2.4, 0.7), 0x2d3a55, [10.06, 5.1 + f * 3.4, z], { soft: true, shadow: false }));
    for (let x = -8; x <= 8; x += 4) block(g, box(0.7, 2.4, 0.1), 0x2d3a55, [x, 5.1 + f * 3.4, 5.06], { soft: true, shadow: false });
  }
  // RC 結構施工中：上面四層只有清水混凝土的柱、梁、樓板；最上一層還在立模板、柱頭露出鋼筋
  const Y0 = 10.2, FLR = 3.4, NF = 4, FORM = 0xc9a66b, REBAR = 0x5a4a3c;
  const XS = [-9.55, -4.775, 0, 4.775, 9.55], ZS = [-4.55, 0, 4.55];
  for (let f = 1; f <= NF; f++) {
    const y = Y0 + f * FLR;
    block(g, box(20, 0.35, 10), CONC, [0, y - 0.175, 0]);                                      // 樓板
    [-4.55, 4.55].forEach(z => block(g, box(20, 0.7, 0.9), CONC, [0, y - 0.55, z], { soft: true }));   // 外圍大梁
    [-9.55, 9.55].forEach(x => block(g, box(0.9, 0.7, 10), CONC, [x, y - 0.55, 0], { soft: true }));
  }
  XS.forEach(x => ZS.forEach(z => block(g, box(0.9, NF * FLR, 0.9), CONC, [x, Y0 + NF * FLR / 2, z], { soft: true })));   // 柱子
  const YT = Y0 + NF * FLR;
  XS.slice(0, 3).forEach(x => ZS.forEach(z => block(g, box(1.1, FLR, 1.1), FORM, [x, YT + FLR / 2, z], { soft: true })));   // 正在灌的柱：木模板
  XS.slice(3).forEach(x => ZS.forEach(z => [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(([dx, dz]) =>
    block(g, box(0.08, 1.6, 0.08), REBAR, [x + dx, YT + 0.8, z + dz], { edges: false, shadow: false }))));   // 柱頭鋼筋
  // 鷹架：正面與側面外圍一層細桿
  const sy0 = Y0, sy1 = Y0 + NF * FLR + 1.2;
  for (let x = -10; x <= 10.1; x += 2.5) block(g, box(0.12, sy1 - sy0, 0.12), SCAF, [x, (sy0 + sy1) / 2, 5.9], { edges: false, shadow: false });
  for (let y = sy0 + 1.7; y <= sy1; y += 1.7) block(g, box(20.2, 0.12, 0.12), SCAF, [0, y, 5.9], { edges: false, shadow: false });
  for (let z = -5; z <= 5.1; z += 2.5) block(g, box(0.12, sy1 - sy0, 0.12), SCAF, [10.9, (sy0 + sy1) / 2, z], { edges: false, shadow: false });
  for (let y = sy0 + 1.7; y <= sy1; y += 1.7) block(g, box(0.12, 0.12, 11.8), SCAF, [10.9, y, 0], { edges: false, shadow: false });

  bake(g);

  // 放到基地上和建築師模型同一位置：長向沿中平路、正面朝延平路（示意模型 20×10×42 → 實際約 35×16×54 公尺）
  g.scale.set(1.75 * SITE_S, 1.29 * SITE_S, 1.6 * SITE_S);
  g.rotation.y = -Math.PI / 2;
  g.position.set(...site([NEW_GLB.at[0], 0, NEW_GLB.at[1]]));
  const outer = new THREE.Group();
  outer.add(g);
  // 施工塔吊：立在基地左前方角落的地面上（在建物旁邊，不在屋頂上）
  const k = g.scale.y, cr = new THREE.Group(), T = 2.2;
  for (let y = 0; y < 12; y++) block(cr, box(T, 3 * k, T), COLORS.orange, [0, (1.5 + y * 3) * k, 0]);
  const top = 36 * k;
  block(cr, box(2.4, 2.4, 2.4), COLORS.orange, [0, top + 1.2, 0]);                              // 駕駛室
  block(cr, box(1.2, 1.2, 40), COLORS.orange, [0, top + 2.9, -14]);                              // 吊臂（往建物方向伸）
  block(cr, box(1.2, 1.2, 10), COLORS.orange, [0, top + 2.9, 9]);                                // 配重臂
  block(cr, box(2.6, 2.2, 3), 0x8c8a84, [0, top + 2.4, 12.5]);                                   // 配重
  block(cr, box(0.12, 14, 0.12), COLORS.line, [0, top + 2.3 - 7, -26], { edges: false, shadow: false });
  block(cr, box(2.2, 1.2, 2.2), WHITE, [0, top + 2.3 - 14.6, -26]);
  bake(cr);
  cr.position.set(lotW([0, 0])[0] + 1.6 * SITE_S, 0, LOT_Z1 - 1.6 * SITE_S);   // 延平路那條地界的另一端（畫面左前方）
  cr.rotation.y = -Math.PI / 4;
  outer.add(cr);
  return outer;
}

/* 斜紋紅色金屬板（canvas 畫斜線，重複貼圖） */
function hatchMaterial() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#c4472f'; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = '#a5341f'; x.lineWidth = 5;
  for (let i = -128; i < 256; i += 16) { x.beginPath(); x.moveTo(i, 128); x.lineTo(i + 128, 0); x.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  return new THREE.MeshLambertMaterial({ map: t });
}

function tree(g, x, z, s = 1) {
  block(g, new THREE.CylinderGeometry(0.15 * s, 0.2 * s, 1.6 * s, 6), 0xdddddd, [x, 0.8 * s, z], { edges: false });
  block(g, new THREE.IcosahedronGeometry(1.3 * s, 0), W(), [x, 2.4 * s, z]);
}
function W() { return COLORS.wall; }

/* 周邊街廓：依 OpenStreetMap 的建築輪廓與巷道（js/hero3d-osm.js），白色量體＋灰線襯托主建築
   - OSM 公尺座標（原點＝延平路、中平路中心線交點，x 東、y 北）→ 場景：
     場景 +x＝往中平路（南南西），+z＝往延平路（西北西），兩條街交點對到 buildSite 畫的路口
   - 建築一律退到延平路、中平路的人行道外，不會蓋到馬路上；基地內的舊建物不畫（由各代模型負責） */
function buildCity(world, osm) {
  block(world, box(400, 0.2, 400), COLORS.ground, [0, -0.1, 0], { edges: false });
  const S = SITE_S, SW = 2.5 * S, YP = 20 * S, ZP = 10 * S;
  const toScene = osmScene;
  const HALL_C = osmScene(-71.9, 0.2);                                // 第一銀行大樓中心
  const [sax, , saz] = oldPos([-16.31, 0, -6.5]), [sbx, , sbz] = oldPos([-16.31, 0, 7]), SIGN_A = [sax, saz], SIGN_B = [sbx, sbz];
  const HALL_A = osmScene(-71.9, 0.2), HALL_B = osmScene(-94, -33);   // 大樓長向兩端（中平路那頭 → 中正路那頭）
  const segDist = ([x, z], [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - ax - t * dx, z - az - t * dz); };
  const pairs = a => { const r = []; for (let i = 0; i < a.length; i += 2) r.push(toScene(a[i], a[i + 1])); return r; };

  // 巷道（延平路、中平路在 buildSite）
  const ROAD = 0xe2ded6;
  osm.OSM_ROADS.forEach(([w, a]) => {
    const p = pairs(a);
    for (let i = 1; i < p.length; i++) {
      const [x0, z0] = p[i - 1], [x1, z1] = p[i], len = Math.hypot(x1 - x0, z1 - z0);
      if (len < 0.01) continue;
      const m = block(world, box(len + w * S * 0.5, 0.02, w * S), ROAD, [(x0 + x1) / 2, 0.012, (z0 + z1) / 2], { edges: false, shadow: false });
      m.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    }
  });

  // 建築：先切掉伸進兩條大街（含人行道）的部分，再擠出
  const zNear = LOT_Z1, zFar = LOT_Z1 + 2 * SW + YP, xNear = LOT_X1, xFar = LOT_X1 + 2 * SW + ZP;
  const clip = (pts, k, c, keepBelow) => {                               // 軸向半平面裁切（k：0＝x、1＝z）
    const inside = p => keepBelow ? p[k] <= c : p[k] >= c, out = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], a = inside(p), b = inside(q);
      if (a) out.push(p);
      if (a !== b) { const t = (c - p[k]) / (q[k] - p[k]); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
    return out;
  };
  const area = pts => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const xL = lotW([0, 0])[0], zB = lotW([43.73, 0])[1];                // 基地範圍（後側、側邊地界）
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const extrude = (p, h) => {
    if (p.length < 3 || area(p) < 6) return;
    const s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    block(world, geo, 0xfbfaf7, [0, 0, 0], { soft: true });
  };
  osm.OSM_BUILDINGS.forEach(([lv, a]) => {
    // 樓層不明：靠近基地 2–4 層（不擋住教會），遠一點 3–7 層
    let p = pairs(a);
    const mx = p.reduce((s, v) => s + v[0], 0) / p.length, mz = p.reduce((s, v) => s + v[1], 0) / p.length;
    const far = Math.hypot(mx - (xL + LOT_X1) / 2, mz - (zB + LOT_Z1) / 2) > 70;
    let h = (lv || (far ? 3 + Math.floor(rnd() * 5) : 2 + Math.floor(rnd() * 3))) * 3.3 * S;
    // 第一銀行大樓四周樓層不明的建築最多 4 層，臨時會堂 6 樓那圈才看得到
    if (!lv && Math.hypot(mx - HALL_C[0], mz - HALL_C[1]) < 32 * S) h = Math.min(h, 4 * 3.3 * S);
    // 緊貼大樓的鄰棟（不論樓層）壓到 5 層，6 樓那圈每一面都不會被擋到
    if (p.some(v => segDist(v, HALL_A, HALL_B) < 14 * S)) h = Math.min(h, 5 * 3.3 * S - 0.05);
    // 舊堂靠停車場那面山牆西側的大樓（屋頂是停車場）：4 層樓。使用者畫的綠線：
    //   臨延平路那面從山牆角一路直直的，約在山牆深度一半前一點；前面到街上是空地，路過的人看得到標語；
    //   靠教會那側幾乎貼著，只留一條細縫
    if (mx < SIGN_A[0] && mx > SIGN_A[0] - 25 && mz > SIGN_A[1] - 15 && mz < SIGN_B[1] + 2) {
      h = 4 * 3.3 * S;
      p = clip(p, 1, SIGN_A[1] + 0.46 * (SIGN_B[1] - SIGN_A[1]), true).map(([x, z]) => [Math.min(x, SIGN_A[0] - 0.4 * S), z]);
    }
    p = mz < (zNear + zFar) / 2 ? clip(p, 1, zNear, true) : clip(p, 1, zFar, false);
    if (p.length < 3) return;
    p = mx < (xNear + xFar) / 2 ? clip(p, 0, xNear, true) : clip(p, 0, xFar, false);
    if (p.length < 3) return;
    // 扣掉基地（各代教會自己畫）：拆成地界外側兩塊
    const xs = p.map(v => v[0]), zs = p.map(v => v[1]);
    if (Math.max(...xs) > xL && Math.min(...xs) < LOT_X1 && Math.max(...zs) > zB && Math.min(...zs) < LOT_Z1) {
      extrude(clip(p, 0, xL, true), h);
      const q = clip(p, 0, xL, false);
      if (q.length >= 3) extrude(clip(q, 1, zB, true), h);
    } else extrude(p, h);
  });
}

/* =========================================================
   合併網格：同一種材質（且投影設定相同）的方塊合成一個網格，
   描邊線也依顏色合成一組。外觀完全一樣，繪製次數大幅減少。
   有貼圖的（紅字招牌、斜紋紅板）保留原樣。
   ========================================================= */
function bake(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const groups = new Map(), keep = [], m4 = new THREE.Matrix4();
  root.traverse(o => {
    if (o === root) return;
    if (o.isLineSegments) {
      const k = 'L' + o.material.uuid;
      if (!groups.has(k)) groups.set(k, { line: true, mat: o.material, items: [] });
      groups.get(k).items.push(o);
    } else if (o.isMesh) {
      if (o.material.map) { keep.push(o); return; }
      const k = o.material.uuid + (o.castShadow ? '|s' : '|n');
      if (!groups.has(k)) groups.set(k, { line: false, mat: o.material, cast: o.castShadow, items: [] });
      groups.get(k).items.push(o);
    }
  });
  const merged = [];
  for (const g of groups.values()) {
    const geos = g.items.map(o => {
      const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      for (const name of Object.keys(src.attributes)) if (name !== 'position' && (g.line || name !== 'normal')) src.deleteAttribute(name);
      src.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld));
      return src;
    });
    const geo = mergeGeometries(geos, false);
    geos.forEach(x => x.dispose());
    if (!geo) continue;
    const obj = g.line ? new THREE.LineSegments(geo, g.mat) : new THREE.Mesh(geo, g.mat);
    if (!g.line) { obj.castShadow = g.cast; obj.receiveShadow = true; }
    merged.push(obj);
  }
  keep.forEach(o => { o.children.filter(c => c.isLineSegments).forEach(c => o.remove(c)); });
  const old = [];
  root.traverse(o => { if (o !== root && (o.isMesh || o.isLineSegments) && !keep.includes(o)) old.push(o); });
  keep.forEach(o => root.attach(o));
  [...root.children].forEach(c => { if (!keep.includes(c)) root.remove(c); });
  old.forEach(o => o.geometry.dispose());
  root.add(...merged);
}

/* ---------- 啟動：先顯示靜態圖，頁面載完、閒置時才下載 3D ---------- */
const hero = document.querySelector('[data-hero3d]');
if (hero) {
  const fail = err => { console.warn('3D 載入失敗，改用靜態圖', err); hero.classList.add('no-3d'); };
  if (!webglOK() || navigator.connection?.saveData) hero.classList.add('no-3d');
  else {
    const go = () => {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        init(hero).catch(fail);
      });
      io.observe(hero);
    };
    const idle = () => (window.requestIdleCallback || setTimeout)(go, { timeout: 1200 });
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
  }
}
