/* =========================================================
   首頁 3D 新堂模型（Three.js）
   - 拖曳旋轉視角、點選 A–E 熱點跳到對應介紹
   - 新堂：先顯示程式畫的示意模型，切到「新堂」時才下載建築師模型
     （models/newchurch-m.glb，首頁顯示尺寸小，一律用輕量版），載好後自動替換。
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
  old: {
    note: '舊堂模型・依 2026 年空拍影像建模',
    marker: [14, 31, 0],
    spots: [
      { id: 'A', pos: [-3, 12, 0], en: 'SANCTUARY', zh: '禮拜堂', desc: '1974 年 10 月 27 日落成獻堂的三層樓禮拜堂，承載了半世紀受洗、婚禮與主日敬拜的記憶。', href: 'history.html', cta: '教會歷史' },
      { id: 'B', pos: [-5, 14.5, -11], en: 'EDUCATION', zh: '教育館', desc: '1978 年興建、1986 年百週年增建的教育館，陪伴了許多主日學、團契與小組的時光。', href: 'photos.html', cta: '看舊堂照片' },
      { id: 'C', pos: [14, 28, 0], en: '140 YEARS', zh: '白色鐘塔・十字架', desc: '中平路上的白色鐘塔，是許多中壢人熟悉的地標。1886 年至今，福音在中壢扎根 140 年。', href: 'about.html', cta: '關於我們' },
      { id: 'D', pos: [-11, 11, 7.5], en: 'FAREWELL', zh: '告別舊堂', desc: '2025 年 10 月 26 日惜別感恩禮拜，11 月 2 日起改在臨時會堂聚會。來看舊堂的空拍影像。', href: 'photos.html#aerial', cta: '看空拍照片' },
      { id: 'E', pos: [18, 2, 5], en: 'VISIT', zh: '臨時會堂・來教會', desc: '重建期間在中平路 155 號 6 樓（第一銀行大樓）的臨時會堂聚會，歡迎你來。', href: 'visit.html', cta: '第一次來看這裡' },
    ],
  },
  new: {
    note: '新堂設計模型・建築師提供，實際以施工圖為準',
    marker: [10.8, 49, 0],
    spots: [
      { id: 'A', pos: [10.5, 6, 0], en: 'OPEN DOOR', zh: '廣傳福音的平台', desc: '向社區打開大門，讓未信者進入上帝的家。', href: 'worship.html', cta: '聚會資訊' },
      { id: 'B', pos: [0, 11, 5.6], en: 'SERVE', zh: '服務共好的中心', desc: '結合托育、日照等事工，關懷社區、回應需要。', href: 'groups.html', cta: '認識事工' },
      { id: 'C', pos: [10.8, 33, 0], en: 'DISCIPLE', zh: '培育門徒的搖籃', desc: '使信徒在真理中紮根，生命不斷成長。', href: 'groups.html#ministry', cta: '課程與小組' },
      { id: 'D', pos: [-9, 46, 9], en: 'REBUILD', zh: '同心建造・代代蒙福', desc: '第一階段奉獻目標 1 億 7 千萬元。邀請你一同為建堂禱告、奉獻與參與。', href: 'rebuild.html', cta: '建堂計劃' },
      { id: 'E', pos: [-4, 30, 5.6], en: 'PRAY', zh: '禱告 144', desc: '一人一時段，齊心為主站立。認領禱告時段，為建堂與教會守望。', href: 'prayer.html', cta: '進入禱告 144' },
    ],
  },
};
let mode = 'old';
const spots = () => MODES[mode].spots;
// 熱點座標轉成場景座標（舊堂有縮放）
const place = pos => mode === 'old' ? oldPos(pos) : newPos(pos);


async function init(root) {
  [THREE, { OrbitControls }, { mergeGeometries }] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
    import('three/addons/utils/BufferGeometryUtils.js'),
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

  scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe6ff, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-30, 50, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 140 });
  scene.add(sun);

  const world = new THREE.Group();
  scene.add(world);
  const city = new THREE.Group();
  buildCity(city, LITE ? 3 : 4); // 手機少畫一圈街廓
  bake(city);
  world.add(city);

  // 新堂外層群組：先放示意模型，之後換成建築師模型（同樣大小、位置，熱點不用改）
  const sketch = buildChurch();
  const newChurch = new THREE.Group();
  newChurch.add(sketch);
  const sketchBox = new THREE.Box3().setFromObject(sketch);
  let realLoading = false;
  function loadReal() {
    if (realLoading) return; realLoading = true;
    import('./newchurch-model.js').then(m => m.loadNewChurch(m.MODEL_LITE)).then(model => {
      const b = new THREE.Box3().setFromObject(model), sz = b.getSize(new THREE.Vector3());
      const k = (sketchBox.max.y - sketchBox.min.y) / sz.y;
      model.scale.setScalar(k);
      const c = b.getCenter(new THREE.Vector3()), sc = sketchBox.getCenter(new THREE.Vector3());
      model.position.set(sc.x - c.x * k, sketchBox.min.y - b.min.y * k, sc.z - c.z * k);
      model.traverse(o => { if (o.isMesh) { o.castShadow = !LITE && !o.userData.glass; o.receiveShadow = !LITE; } });
      newChurch.remove(sketch);
      sketch.traverse(o => { o.geometry?.dispose(); });
      newChurch.add(model);
      renderer.shadowMap.needsUpdate = true; dirty = true; loop.kick();
    }).catch(err => console.warn('新堂模型載入失敗，保留示意模型', err));
  }
  const oldChurch = buildOldChurch();
  const models = { old: oldChurch, new: newChurch };
  newChurch.visible = false;
  newChurch.scale.y = 0.001;
  world.add(oldChurch, newChurch);

  /* 橘色指標箭頭（adidas arena 的定位箭頭） */
  const marker = new THREE.Group();
  const mMat = new THREE.MeshLambertMaterial({ color: COLORS.orange });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3, 4), mMat);
  cone.rotation.x = Math.PI;
  const stem = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 1.2), mMat);
  stem.position.y = 2.4;
  marker.add(cone, stem);
  marker.position.set(...MODES[mode].marker);
  world.add(marker);

  /* ---------- 控制 ---------- */
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minPolarAngle = 0.75;
  controls.maxPolarAngle = 1.2;
  controls.autoRotate = !reduce;
  controls.autoRotateSpeed = 0.6;
  renderer.domElement.style.touchAction = 'pan-y'; // 手機上下滑仍可捲動頁面，左右滑旋轉

  let userTouched = false;
  let interacting = false;
  controls.addEventListener('start', () => {
    userTouched = true; controls.autoRotate = false; interacting = true;
    root.classList.add('is-dragging'); loop.kick();
  });
  controls.addEventListener('end', () => { interacting = false; root.classList.remove('is-dragging'); loop.kick(); });

  /* ---------- 熱點 ---------- */
  const pinLayer = root.querySelector('.hero3d-pins');
  const card = root.querySelector('.hero3d-card');
  const areaBtns = root.querySelectorAll('[data-area]');
  const pins = spots().map(s => {
    const el = document.createElement('button');
    el.className = 'pin';
    el.type = 'button';
    el.innerHTML = `<span>${s.id}</span>`;
    el.addEventListener('click', () => select(s.id));
    pinLayer.append(el);
    return { id: s.id, el, v: new THREE.Vector3() };
  });
  function syncPins() {
    pins.forEach(p => {
      const s = spots().find(x => x.id === p.id);
      p.v.set(...place(s.pos));
      p.el.setAttribute('aria-label', `${s.id}：${s.zh}`);
    });
    marker.position.set(...place(MODES[mode].marker));
    root.querySelector('.hero3d-note').textContent = MODES[mode].note;
  }
  syncPins();

  /* ---------- 舊堂／新堂切換：一棟往下收、另一棟從地面長出來 ---------- */
  let grow = null;
  root.querySelectorAll('[data-mode]').forEach(btn => btn.addEventListener('click', () => {
    const next = btn.dataset.mode;
    if (next === 'new') loadReal();
    if (next === mode || grow) return;
    root.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b === btn));
    select(null);
    const from = models[mode], to = models[next];
    mode = next;
    syncPins();
    pinLayer.classList.add('hide');
    to.visible = true;
    grow = { from, to, t0: performance.now(), dur: reduce ? 1 : 1400 };
    loop.kick();
  }));
  areaBtns.forEach(b => b.addEventListener('click', () => select(b.dataset.area)));
  root.querySelector('.hero3d-reset')?.addEventListener('click', () => {
    select(null); turnTo(Math.PI / 4); controls.autoRotate = !reduce; userTouched = false; loop.kick();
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

  /* ---------- 尺寸 ---------- */
  let dirty = true, loop = null;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    const wide = aspect > 1.15;
    const view = wide ? 44 : Math.max(44, 30 / aspect); // 直式螢幕拉遠，確保整棟放得下
    const hw = view * aspect / 2, hh = view / 2;
    // 寬螢幕：模型往右，讓出左邊標題；直式：模型往下，讓出上方標題
    const sx = wide ? hw * 0.22 : 0;
    const sy = wide ? hh * 0.02 : hh * 0.22;
    camera.left = -hw - sx; camera.right = hw - sx;
    camera.top = hh + sy; camera.bottom = -hh + sy;
    camera.updateProjectionMatrix();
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
        if (k === 1) tween = null;
        busy = 2;
      }
      if (grow) {
        const k = Math.min(1, (now - grow.t0) / grow.dur);
        const out = Math.min(1, k * 2), inn = Math.max(0, k * 2 - 1); // 前半收、後半長
        grow.from.scale.y = Math.max(0.001, 1 - easeInOut(out));
        grow.to.scale.y = Math.max(0.001, easeOutBack(inn));
        marker.visible = k === 1;
        renderer.shadowMap.needsUpdate = true;
        if (k === 1) { grow.from.visible = false; grow = null; pinLayer.classList.remove('hide'); }
        busy = 2;
      }
      // 橘色箭頭上下浮動：只在自動旋轉時（停下來就不必一直重畫）
      if (!reduce && controls.autoRotate) marker.position.y = place(MODES[mode].marker)[1] + Math.sin(now / 420) * 0.8;
      const moved = controls.update(dt / 1000);
      if (!moved && !busy && !dirty) return 0;
      renderer.render(scene, camera);
      dirty = false;

      const w = stage.clientWidth, h = stage.clientHeight;
      pins.forEach(p => {
        v.copy(p.v).project(camera);
        p.el.style.transform = `translate(${(v.x * .5 + .5) * w}px, ${(-v.y * .5 + .5) * h}px)`;
      });
      return busy || (interacting ? 2 : controls.autoRotate ? 1 : 2);
    },
  });
  new ResizeObserver(resize).observe(stage);
  resize();
  renderer.shadowMap.needsUpdate = true;
  loop.kick();
  renderer.domElement.addEventListener('webglcontextlost', e => {
    e.preventDefault(); loop.stop(); root.classList.remove('is-ready'); root.classList.add('no-3d');
  });
  if (/debug3d/.test(location.search)) window.__hero = { renderer, scene, camera, controls, loop };
  root.classList.add('is-ready');
}

const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOutBack = t => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

/* =========================================================
   舊堂：依空拍影像建模
   - 長向的灰色禮拜堂，沿街立面有一排壁柱，一樓是店面
   - 淺坡度的磚色屋頂，外圍女兒牆
   - 街角米白色鐘塔：尖頂＋大十字架、兩側小尖塔各有十字架、
     紅色直書「中壢教會」、五扇尖拱彩繪玻璃
   - 後方白色多層教育館、綠色屋頂附屬建物
   ========================================================= */
function buildOldChurch() {
  const g = new THREE.Group();
  const GRAY = 0xe3e3df, CREAM = 0xf4eddc, TILE = 0xd8c7ad, RED = 0xb0362b, GREEN = 0x9cc9a4;

  // 禮拜堂本體（x：-16 → 12，z：-7 → 7）
  block(g, box(28, 8.5, 14), GRAY, [-2, 4.25, 0]);
  // 壁柱（沿街面 +z 與背面 -z）
  for (let x = -15; x <= 10.5; x += 2.6) {
    block(g, box(0.45, 8.5, 0.5), GRAY, [x, 4.25, 7.2], { soft: true });
    block(g, box(0.45, 8.5, 0.5), GRAY, [x, 4.25, -7.2], { soft: true });
  }
  // 一樓店面雨遮（藍綠色）
  block(g, box(27, 0.35, 1.6), 0x6aa98f, [-2.5, 3.1, 8], { soft: true });
  block(g, box(27, 2.6, 0.1), 0x8d8d88, [-2.5, 1.3, 7.05], { edges: false, shadow: false });
  // 女兒牆
  block(g, box(28.4, 1.2, 0.5), GRAY, [-2, 9.1, 7]);
  block(g, box(28.4, 1.2, 0.5), GRAY, [-2, 9.1, -7]);
  block(g, box(0.5, 1.2, 14), GRAY, [-16, 9.1, 0]);
  // 淺坡屋頂（磚色）
  const rs = new THREE.Shape();
  rs.moveTo(-6.6, 0); rs.lineTo(0, 1.6); rs.lineTo(6.6, 0); rs.closePath();
  const roof = new THREE.ExtrudeGeometry(rs, { depth: 27, bevelEnabled: false });
  roof.rotateY(Math.PI / 2); roof.translate(-15.5, 0, 0);
  block(g, roof, TILE, [0, 8.5, 0], { soft: true });

  // 鐘塔正面量體（街角，正面朝 +x）
  block(g, box(4, 12, 9), CREAM, [14, 6, 0]);
  // 中央高塔＋尖頂＋大十字架
  block(g, box(4.4, 9, 4.2), CREAM, [14, 16.5, 0]);
  const cap = new THREE.ConeGeometry(3.1, 2.6, 4); cap.rotateY(Math.PI / 4);
  block(g, cap, CREAM, [14, 22.3, 0]);
  block(g, box(0.45, 5.5, 0.45), 0xffffff, [14, 25.6, 0]);
  block(g, box(0.45, 0.45, 3), 0xffffff, [14, 26.8, 0]);
  // 兩側小尖塔＋十字架
  [-3.4, 3.4].forEach(z => {
    block(g, box(1.6, 3.2, 1.6), CREAM, [14, 13.6, z]);
    const c = new THREE.ConeGeometry(1.2, 1.8, 4); c.rotateY(Math.PI / 4);
    block(g, c, CREAM, [14, 16.1, z]);
    block(g, box(0.25, 2.6, 0.25), 0xffffff, [14, 18.2, z]);
    block(g, box(0.25, 0.25, 1.6), 0xffffff, [14, 18.8, z]);
    block(g, box(0.1, 1.4, 0.8), 0x5c7fb8, [15.82, 13.8, z], { soft: true, shadow: false }); // 彩繪玻璃
  });
  // 五扇尖拱彩繪玻璃
  for (let i = -2; i <= 2; i++) {
    const arch = new THREE.Shape();
    arch.moveTo(-0.45, 0); arch.lineTo(-0.45, 3.2); arch.lineTo(0, 3.9); arch.lineTo(0.45, 3.2); arch.lineTo(0.45, 0); arch.closePath();
    const ag = new THREE.ExtrudeGeometry(arch, { depth: 0.15, bevelEnabled: false });
    ag.rotateY(Math.PI / 2);
    block(g, ag, RED, [16.02, 1.8, i * 1.25], { soft: true, shadow: false });
  }
  // 塔頂三條彩繪玻璃
  [-1.1, 0, 1.1].forEach(z => block(g, box(0.1, 2.6, 0.6), 0x5c7fb8, [16.22, 18.8, z], { soft: true, shadow: false }));
  // 紅色直書「中壢教會」
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 6.4), new THREE.MeshBasicMaterial({ map: textTexture('中壢教會'), transparent: true }));
  sign.rotation.y = Math.PI / 2;
  sign.position.set(16.23, 9.4, 0);
  g.add(sign);

  // 後方白色教育館（多層、水平窗帶＋綠色面板）
  block(g, box(15, 13, 11), 0xffffff, [0, 6.5, -14]);
  for (let f = 0; f < 3; f++) block(g, box(15.1, 1.2, 0.2), 0x4b5563, [0, 5 + f * 3, -8.45], { soft: true, shadow: false });
  block(g, box(4, 4.5, 0.25), GREEN, [5.2, 7.8, -8.4], { soft: true, shadow: false });
  block(g, box(15.6, 0.5, 11.6), 0xffffff, [0, 13.25, -14]); // 屋頂
  block(g, box(4, 2.4, 4), 0xffffff, [-4, 14.7, -15]);       // 屋突
  // 綠色屋頂附屬建物
  block(g, box(6, 4, 6), 0xffffff, [12, 2, -10]);
  block(g, box(6.4, 0.4, 6.4), GREEN, [12, 4.2, -10]);

  // 行道樹
  [[19, -6], [20, -2.5], [18, -10], [-12, 11], [-4, 11], [4, 11]].forEach(([x, z]) => tree(g, x, z, .9));
  bake(g);
  // 舊堂量體比新堂大，整體縮小並置中，外層 group 留給「長出來」動畫用
  g.scale.setScalar(OLD_SCALE);
  g.position.set(-1 * OLD_SCALE, 0, 3 * OLD_SCALE);
  const outer = new THREE.Group();
  outer.add(g);
  return outer;
}
const OLD_SCALE = 0.7;
const oldPos = ([x, y, z]) => [(x - 1) * OLD_SCALE, y * OLD_SCALE, (z + 3) * OLD_SCALE];

/* 用 canvas 畫直書紅字，貼在鐘塔正面 */
function textTexture(text) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b0362b';
  ctx.font = '900 104px "Noto Serif TC", "Noto Sans TC", serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [...text].forEach((ch, i) => ctx.fillText(ch, 64, 64 + i * 128));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* =========================================================
   幾何：白色量體＋黑色描邊（adidas arena 的線稿感）
   ========================================================= */
const matCache = {};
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

  // 一樓玻璃＋入口雨遮
  block(g, box(20, 3.4, 10), COLORS.glass, [0, 1.7, 0], { soft: true });
  block(g, box(3, 0.3, 10.8), WHITE, [10.4, 3.5, 0]);
  // 下段 2–5F 紅磚
  block(g, box(20, 13.6, 10), RED, [0, 3.4 + 6.8, 0]);
  for (let f = 0; f <= 4; f++) {
    block(g, box(20.2, 0.35, 10.2), WHITE, [0, 3.4 + f * 3.4, 0], { soft: true });            // 白色樓板線
  }
  for (let f = 0; f < 4; f++) {
    [-2.6, 2.6].forEach(z => block(g, box(0.1, 2.4, 0.7), 0x2d3a55, [10.06, 5.1 + f * 3.4, z], { soft: true, shadow: false })); // 正面直條窗
    for (let x = -8; x <= 8; x += 4) block(g, box(0.7, 2.4, 0.1), 0x2d3a55, [x, 5.1 + f * 3.4, 5.06], { soft: true, shadow: false });
  }
  // 上段 6F 以上：外推、斜紋紅板
  const upper = new THREE.Mesh(box(20.6, 22, 10.8), hatchMaterial());
  upper.position.set(0.3, 17.4 + 11, 0);
  upper.castShadow = upper.receiveShadow = true;
  lineMats();
  upper.add(new THREE.LineSegments(new THREE.EdgesGeometry(upper.geometry), lineMat));
  g.add(upper);
  block(g, box(21, 0.5, 11.2), WHITE, [0.3, 17.2, 0]);                                   // 分段白帶
  // 正面白色十字分割
  block(g, box(0.15, 22, 0.5), WHITE, [10.68, 28.4, 0], { soft: true, shadow: false });
  block(g, box(0.15, 0.5, 10.8), WHITE, [10.68, 32.5, 0], { soft: true, shadow: false });
  // 側面分割線＋靠正面的直條玻璃與橘色鰭片
  [-5, 0, 5].forEach(x => block(g, box(0.4, 22, 0.15), WHITE, [x, 28.4, 5.45], { soft: true, shadow: false }));
  block(g, box(0.4, 0.4, 0.15), WHITE, [0.3, 32.5, 5.45], { edges: false });
  block(g, box(20.6, 0.4, 0.15), WHITE, [0.3, 32.5, 5.45], { soft: true, shadow: false });
  for (let f = 0; f < 6; f++) block(g, box(1.2, 2.6, 0.2), COLORS.orange, [9.2, 19.4 + f * 3.4, 5.5], { soft: true, shadow: false });
  // 屋突
  block(g, box(6, 2.4, 5), WHITE, [-5, 40.6, 0]);

  // 施工吊車（重建中）
  const cx = -17, cz = 9;
  for (let y = 0; y < 15; y++) block(g, box(1.4, 3, 1.4), COLORS.orange, [cx, 1.5 + y * 3, cz]);
  block(g, box(24, 1, 1), COLORS.orange, [cx + 8, 45.5, cz]);
  block(g, box(0.12, 10, 0.12), COLORS.line, [cx + 16, 40, cz], { edges: false, shadow: false });
  block(g, box(1.8, 1, 1.8), WHITE, [cx + 16, 34.5, cz]);

  // 行道樹
  [[13, -4], [13, 4], [6, 8.5], [-2, 8.5], [-10, 8.5]].forEach(([x, z]) => tree(g, x, z));
  bake(g);

  g.scale.setScalar(NEW_SCALE);
  const outer = new THREE.Group();
  outer.add(g);
  return outer;
}
const NEW_SCALE = 0.5;
const newPos = ([x, y, z]) => [x * NEW_SCALE, y * NEW_SCALE, z * NEW_SCALE];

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

/* 周邊街廓：淺色量體＋灰線，襯托主建築 */
function buildCity(world, R = 4) {
  block(world, box(200, 0.2, 200), COLORS.ground, [0, -0.1, 0], { edges: false });
  // 道路標線
  const road = new THREE.MeshBasicMaterial({ color: 0xe2ded6 });
  [[0, 22, 200, 6], [0, -24, 200, 6]].forEach(([x, z, w, d]) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), road); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.02, z); r.receiveShadow = true; world.add(r);
  });
  [[26, 0], [-28, 0]].forEach(([x]) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(6, 200), road); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.02, 0); r.receiveShadow = true; world.add(r);
  });
  // 偽隨機（固定種子，每次長得一樣）
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let gx = -R; gx <= R; gx++) {
    for (let gz = -R; gz <= R; gz++) {
      if (Math.abs(gx) <= 1 && Math.abs(gz) <= 1) continue; // 中間留給教會
      const cx = gx * 18 + (gx > 0 ? 6 : gx < 0 ? -6 : 0);
      const cz = gz * 18 + (gz > 0 ? 6 : gz < 0 ? -6 : 0);
      const n = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < n; i++) {
        const w = 4 + rnd() * 6, d = 4 + rnd() * 6, h = 3 + rnd() * (Math.abs(gx) + Math.abs(gz) > 4 ? 18 : 10);
        block(world, box(w, h, d), 0xfbfaf7, [cx + (rnd() - .5) * 8, h / 2, cz + (rnd() - .5) * 8], { soft: true });
      }
      if (rnd() > .5) tree(world, cx + (rnd() - .5) * 10, cz + (rnd() - .5) * 10, .8);
    }
  }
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
