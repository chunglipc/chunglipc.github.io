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
  gen2: {
    note: '第二代禮拜堂・依 1972 年建築圖面建模',
    marker: [11.2, 18, 0.25],
    spots: [
      { id: 'A', pos: [-3, 11.5, 0.25], en: 'SANCTUARY', zh: '三層樓禮拜堂', desc: '1970 年成立建堂委員會，1972 年拆除舊禮拜堂在原地重建；1974 年 10 月 27 日新禮拜堂獻堂，面積是舊堂五倍以上。', href: 'history.html', cta: '教會歷史' },
      { id: 'B', pos: [-9, 9.5, 8], en: 'WINDOWS', zh: '折板凸窗', desc: '依 1972 年的建築圖面建模：禮拜堂長約 26 公尺、三層樓，兩側二、三樓是一排排折板凸窗。', href: 'history.html', cta: '教會歷史' },
      { id: 'C', pos: [11.2, 15.5, 0.25], en: 'GABLE', zh: '山形牆・十字架', desc: '正面中央凸出的量體是聖壇，山形頂端立著十字架。', href: 'about.html', cta: '關於我們' },
      { id: 'D', pos: [7.6, 11.5, 2.5], en: 'SKYLIGHT', zh: '聖壇採光', desc: '圖面上聖壇上方的屋頂有三個圓形採光罩，讓光從上方灑進聖壇。', href: 'history.html', cta: '教會歷史' },
      { id: 'E', pos: [18, 2, 5], en: 'VISIT', zh: '臨時會堂・來教會', desc: '重建期間在中平路 155 號 6 樓（第一銀行大樓）的臨時會堂聚會，歡迎你來。', href: 'visit.html', cta: '第一次來看這裡' },
    ],
  },
  old: {
    note: '第三代（改建外觀）・依 2026 年空拍影像建模',
    marker: [11.3, 26.5, 3.6],
    spots: [
      { id: 'A', pos: [-3, 12, -1], en: 'SANCTUARY', zh: '禮拜堂', desc: '1974 年 10 月 27 日落成獻堂的三層樓禮拜堂，承載了半世紀受洗、婚禮與主日敬拜的記憶。', href: 'history.html', cta: '教會歷史' },
      { id: 'B', pos: [-13.3, 19.5, -10.5], en: 'EDUCATION', zh: '教育館', desc: '1978 年興建、1986 年百週年增建的教育館，陪伴了許多主日學、團契與小組的時光。', href: 'photos.html', cta: '看舊堂照片' },
      { id: 'C', pos: [11.3, 23.5, 3.6], en: '140 YEARS', zh: '白色鐘塔・十字架', desc: '中平路上的白色鐘塔，是許多中壢人熟悉的地標。1886 年至今，福音在中壢扎根 140 年。', href: 'about.html', cta: '關於我們' },
      { id: 'D', pos: [-9, 9, 8], en: 'FAREWELL', zh: '告別舊堂', desc: '2025 年 10 月 26 日惜別感恩禮拜，11 月 2 日起改在臨時會堂聚會。來看舊堂的空拍影像。', href: 'photos.html#aerial', cta: '看空拍照片' },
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
const place = pos => mode === 'new' ? newPos(pos) : oldPos(pos);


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
  const gen2 = buildGen2();
  const models = { gen2, old: oldChurch, new: newChurch };
  [gen2, newChurch].forEach(m => { m.visible = false; m.scale.y = 0.001; });
  world.add(gen2, oldChurch, newChurch);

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

  /* ---------- 各代切換：一棟往下收、另一棟從地面長出來 ---------- */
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
   第二代禮拜堂（1974 年獻堂）：依 1972 年建築圖面建模（1 單位＝1 公尺）
   - 長 26.31（端跨 3.31＋4.60×5）、深約 13.5；樓高 3.6＋3.0＋3.0，女兒牆 0.9
   - 洗石子外牆，頂部斬假石壓頂
   - 兩側長向立面：每跨兩扇折板凸窗（二、三樓），一樓開窗
   - 正面（+x）中央 7 公尺寬的聖壇量體凸出，山形頂＋十字架；屋頂三個圓形採光罩
   - 背側（-z）靠正面一端有樓梯間凸出
   ========================================================= */
function buildGen2() {
  const g = new THREE.Group();
  const WASH = 0xe2dccf, COPING = 0xcfc7b6, GLASS = 0xb7c7cf, DARK = 0x6f6d68, ROOF = 0xd3cab5;
  const X0 = -16.31, X1 = 10, Z0 = -6.5, Z1 = 7, H = 10.5;
  const L = X1 - X0, D = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;

  // 本體（屋頂高 9.6）＋屋面＋女兒牆（斬假石壓頂，略外凸）
  const RF = 9.6;
  block(g, box(L, RF, D), WASH, [cx, RF / 2, cz]);
  block(g, box(L - 0.6, 0.1, D - 0.6), ROOF, [cx, RF + 0.05, cz], { soft: true, shadow: false });
  block(g, box(L + 0.3, H - RF, 0.45), COPING, [cx, (RF + H) / 2, Z1 - 0.07]);
  block(g, box(L + 0.3, H - RF, 0.45), COPING, [cx, (RF + H) / 2, Z0 + 0.07]);
  block(g, box(0.45, H - RF, D), COPING, [X0 + 0.07, (RF + H) / 2, cz]);
  block(g, box(0.45, H - RF, D), COPING, [X1 - 0.07, (RF + H) / 2, cz]);

  // 柱線（從正面端算：3.31，再每 4.60 一跨）
  const lines = [X1, X1 - 3.31];
  while (lines.at(-1) - 4.6 > X0 - 0.01) lines.push(lines.at(-1) - 4.6);
  // 折板凸窗：平面是外凸的梯形，往上擠出（二樓地板 3.6 → 三樓頂 9.3）
  const fold = (() => {
    const s = new THREE.Shape();
    s.moveTo(-1, 0); s.lineTo(-0.55, -0.5); s.lineTo(0.55, -0.5); s.lineTo(1, 0); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 5.5, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);                     // 擠出方向朝上，外凸朝 +z
    return geo;
  })();
  [1, -1].forEach(side => {
    const zf = side > 0 ? Z1 : Z0;
    lines.forEach(x => block(g, box(0.5, H - 0.45, 0.4), WASH, [x, (H - 0.45) / 2, zf + side * 0.2], { soft: true }));
    for (let i = 1; i < lines.length; i++) {
      const a = lines[i], b = lines[i - 1], w = b - a;
      if (w < 4) continue;                         // 正面那一跨不開折板窗
      const end = i === lines.length - 1;          // 最後一跨（樓梯端）：小窗
      [a + w * 0.27, a + w * 0.73].forEach(x => {
        if (end) {
          [5, 7.8].forEach(y => block(g, box(1.1, 1.3, 0.1), DARK, [x, y, zf + side * 0.05], { edges: false, shadow: false }));
        } else {
          const geo = fold.clone();
          if (side < 0) geo.rotateY(Math.PI);
          block(g, geo, GLASS, [x, 3.7, zf], { soft: true });
          block(g, box(2.1, 0.12, 0.1), COPING, [x, 6.6, zf + side * 0.55], { soft: true, shadow: false }); // 樓層橫框
        }
        block(g, box(1.4, 1.5, 0.1), DARK, [x, 1.9, zf + side * 0.05], { edges: false, shadow: false });     // 一樓窗
      });
    }
  });

  // 正面：中央聖壇量體凸出，山形頂（牆頂 11.6、頂點 12.8）＋十字架
  const tz = cz, CW = 7, PX = 1.2;
  const s = new THREE.Shape();
  s.moveTo(-CW / 2, 0); s.lineTo(CW / 2, 0); s.lineTo(CW / 2, 11.6); s.lineTo(0, 12.8); s.lineTo(-CW / 2, 11.6); s.closePath();
  const front = new THREE.ExtrudeGeometry(s, { depth: PX + 1, bevelEnabled: false });
  front.rotateY(Math.PI / 2);                      // 擠出朝 +x，寬度沿 z
  block(g, front, WASH, [X1 - 1, 0, tz]);
  const FX = X1 + PX + 0.02;
  block(g, box(0.4, 2, 0.4), 0xffffff, [X1 + PX / 2, 12.8 + 0.9, tz]);
  block(g, box(0.4, 0.4, 1.3), 0xffffff, [X1 + PX / 2, 13.3, tz]);
  // 正面入口與兩側開口
  block(g, box(0.1, 3.4, 5.6), DARK, [FX, 1.7, tz], { edges: false, shadow: false });
  [-1, 1].forEach(k => block(g, box(0.1, 3, 2.2), DARK, [X1 + 0.02, 1.5, tz + k * (CW / 2 + 1.6)], { edges: false, shadow: false }));
  // 斬假石邊帶
  [-1, 1].forEach(k => block(g, box(0.2, 11.6, 0.35), COPING, [FX - 0.05, 5.8, tz + k * (CW / 2 - 0.17)], { soft: true, shadow: false }));

  // 屋頂三個圓形採光罩（聖壇上方）
  [-1.9, 0, 1.9].forEach(dz => block(g, new THREE.CylinderGeometry(0.6, 0.7, 0.35, 16), 0xdfe8ec, [X1 - 2.4, RF + 0.2, tz + dz], { soft: true }));

  // 背側樓梯間
  block(g, box(2.6, H - 0.3, 2.2), WASH, [X1 - 3.31 - 1.3, (H - 0.3) / 2, Z0 - 1.1]);
  block(g, box(0.1, 6, 0.6), DARK, [X1 - 3.31 - 1.3, 5.5, Z0 - 2.25], { edges: false, shadow: false });

  [[15.5, -3], [16, -7.5]].forEach(([x, z]) => tree(g, x, z, 1.3));
  bake(g);
  g.scale.setScalar(OLD_SCALE);
  g.position.set(-1 * OLD_SCALE, 0, 3 * OLD_SCALE);
  const outer = new THREE.Group();
  outer.add(g);
  return outer;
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
function buildOldChurch() {
  const g = new THREE.Group();
  const GRAY = 0xd9d8d3, FIN = 0xc9c8c2, CREAM = 0xf2ebdd, ROOF = 0xd6c7ab, DARK = 0x6f6d68,
    CONCRETE = 0xbdbab2, GREEN = 0x9fc9a6;
  const X0 = -16.31, X1 = 10, Z0 = -6.5, Z1 = 7, H = 10.5, GF = 3.6;   // 長 26.31、深 13.5（同第二代圖面）   // 量體範圍、總高、一樓高
  const L = X1 - X0, D = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;

  // 禮拜堂本體（一樓沿街退縮 1 單位做店面）
  const RX = X1 - 3, LH = H - 1.8;                                // 靠鐘塔這段屋頂較低
  block(g, box(RX - X0, H - GF, D), GRAY, [(X0 + RX) / 2, GF + (H - GF) / 2, cz]);
  block(g, box(X1 - RX, LH - GF, D), GRAY, [(RX + X1) / 2, GF + (LH - GF) / 2, cz]);
  block(g, box(L, GF, D - 1), GRAY, [cx, GF / 2, cz - 0.5]);
  // 店面：深色玻璃＋招牌
  block(g, box(L - 0.4, GF - 0.6, 0.1), 0x9a9893, [cx, (GF - 0.6) / 2, Z1 - 0.95], { edges: false, shadow: false });
  [[-12, 2.6, 0x2f6b4a], [-7.5, 3, 0xffffff], [-3, 2.4, 0x3d6fb6], [1.5, 2.8, 0xffffff], [6, 2.2, 0x2f6b4a]]
    .forEach(([x, w, c]) => block(g, box(w, 0.7, 0.15), c, [x, GF - 0.55, Z1 - 0.88], { soft: true, shadow: false }));
  // 沿街立面：細長鰭板（上兩層），頂部飾帶
  for (let x = X0 + 1; x < X1 - 0.5; x += 2) block(g, box(0.35, H - GF - 1.1, 0.6), FIN, [x, GF + (H - GF - 1.1) / 2, Z1 + 0.3], { soft: true });
  block(g, box(L + 0.2, 1.1, 0.7), GRAY, [cx, H - 0.55, Z1 + 0.25]);
  // 左端兩欄窗（沿街面與側面）
  [5.2, 7.6].forEach(y => {
    [X0 + 2, X0 + 4].forEach(x => block(g, box(1.1, 1.3, 0.1), DARK, [x, y, Z1 + 0.05], { edges: false, shadow: false }));
    [-4, 1].forEach(z => block(g, box(0.1, 1.3, 1.6), DARK, [X0 - 0.05, y, z], { edges: false, shadow: false }));
  });

  // 屋頂：女兒牆（後側較高）＋米褐色平屋頂；靠鐘塔一段較低
  block(g, box(RX - X0 - 0.6, 0.1, D - 1.2), ROOF, [(X0 + RX) / 2, H + 0.05, cz], { soft: true, shadow: false });
  block(g, box(L, 0.7, 0.4), GRAY, [cx, H + 0.35, Z1 - 0.2]);
  block(g, box(RX - X0, 1.6, 0.5), CONCRETE, [(X0 + RX) / 2, H + 0.8, Z0 + 0.25]);
  block(g, box(0.4, 0.7, D), GRAY, [X0 + 0.2, H + 0.35, cz]);
  block(g, box(X1 - RX, 0.1, D - 1.2), 0xa9a8a3, [(RX + X1) / 2, LH + 0.05, cz], { soft: true, shadow: false });   // 低屋頂
  block(g, box(0.4, 1.2, D - 1.2), GRAY, [RX, H + 0.1, cz], { soft: true });
  // 水塔
  block(g, new THREE.CylinderGeometry(0.9, 0.9, 1.4, 12), 0xb8b8b4, [-6, H + 0.4, -3.5], { soft: true });
  block(g, new THREE.SphereGeometry(0.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xb8b8b4, [-6, H + 1.1, -3.5], { soft: true });

  // ---------- 鐘塔 ----------
  const TX0 = X1, TX1 = X1 + 2.6, tz = Z1 - 3.4, tx = (TX0 + TX1) / 2;   // 塔身厚 2.6，中心 z
  const CW = 4.2, SW = 1.3, LOW = 10.8;                                  // 中央塔寬、側尖塔寬、下段高
  const gable = (w, h, peak) => {                                        // 山形頂的正面輪廓，往 x 方向擠出
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + peak); s.lineTo(-w / 2, h); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: TX1 - TX0, bevelEnabled: false });
    geo.rotateY(Math.PI / 2);                                            // 擠出方向轉成 +x，寬度沿 -z
    geo.translate(-(TX1 - TX0) / 2, 0, 0);
    return geo;
  };
  const front = TX1 + 0.02;
  // 下段（含兩側）
  block(g, box(TX1 - TX0, LOW, CW + SW * 2), CREAM, [tx, LOW / 2, tz]);
  // 中央高塔＋山形頂（頂點約 19）
  block(g, gable(CW, 6.2, 2), CREAM, [tx, LOW, tz]);
  // 大十字架
  block(g, box(0.4, 4.3, 0.4), 0xffffff, [tx, 19 + 2.15, tz]);
  block(g, box(0.4, 0.4, 2.1), 0xffffff, [tx, 21.9, tz]);
  // 兩側細尖塔＋白十字＋小飾板
  [-1, 1].forEach(s => {
    const z = tz + s * (CW / 2 + SW / 2);
    block(g, gable(SW, 1.2, 0.7), CREAM, [tx, LOW, z]);
    block(g, box(0.2, 1.6, 0.2), 0xffffff, [tx, LOW + 1.9 + 0.8, z]);
    block(g, box(0.2, 0.2, 1), 0xffffff, [tx, LOW + 2.9, z]);
    block(g, box(0.05, 0.6, 0.6), 0x9b4a32, [front, LOW + 0.6, z], { soft: true, shadow: false });
  });
  // 塔正面：彩繪玻璃、直書、飾板畫在一張貼圖上
  const face = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.4, 12), new THREE.MeshLambertMaterial({ map: towerTexture(), transparent: true }));
  face.rotation.y = Math.PI / 2;
  face.position.set(front + 0.01, 5 + 6, tz);
  g.add(face);
  // 入口（深色尖拱門）
  const door = new THREE.Shape();
  door.moveTo(-1.2, 0); door.lineTo(-1.2, 2.2); door.quadraticCurveTo(-1.2, 3.1, 0, 3.4); door.quadraticCurveTo(1.2, 3.1, 1.2, 2.2); door.lineTo(1.2, 0); door.closePath();
  const dg = new THREE.ShapeGeometry(door); dg.rotateY(Math.PI / 2);
  block(g, dg, 0x4a4844, [front + 0.02, 0, tz], { edges: false, shadow: false });

  // 鐘塔後方：綠色屋頂附屬建物
  const AZ1 = tz - (CW / 2 + SW), AX0 = X1 - 0.5, AX1 = X1 + 3.4;
  block(g, box(AX1 - AX0, 7, AZ1 - Z0), 0xf3f2ee, [(AX0 + AX1) / 2, 3.5, (Z0 + AZ1) / 2]);
  const rs = new THREE.Shape();
  rs.moveTo(-(AZ1 - Z0) / 2 - 0.3, 0); rs.lineTo(0, 1.1); rs.lineTo((AZ1 - Z0) / 2 + 0.3, 0); rs.closePath();
  const rg = new THREE.ExtrudeGeometry(rs, { depth: AX1 - AX0 + 0.6, bevelEnabled: false });
  rg.rotateY(-Math.PI / 2); rg.translate(AX1 + 0.3, 0, 0);
  block(g, rg, GREEN, [0, 7, (Z0 + AZ1) / 2], { soft: true });

  // 左後方教育館：灰色清水模多層樓（階梯狀）
  block(g, box(7, 16, 9), CONCRETE, [X0 + 3, 8, Z0 - 4]);
  block(g, box(4, 2.2, 4), CONCRETE, [X0 + 2.5, 17.1, Z0 - 5]);
  block(g, box(3, 12.5, 4), CONCRETE, [X0 + 8, 6.25, Z0 - 2], { soft: true });
  for (let f = 0; f < 4; f++) block(g, box(0.1, 1, 4), DARK, [X0 + 6.55, 3.5 + f * 3.4, Z0 - 6], { edges: false, shadow: false });

  // 巷子邊的大樹
  [[15.5, -3], [16, -7.5], [14.5, -11]].forEach(([x, z]) => tree(g, x, z, 1.3));
  bake(g);
  // 舊堂量體比新堂大，整體縮小並置中，外層 group 留給「長出來」動畫用
  g.scale.setScalar(OLD_SCALE);
  g.position.set(-1 * OLD_SCALE, 0, 3 * OLD_SCALE);
  const outer = new THREE.Group();
  outer.add(g);
  return outer;
}
const OLD_SCALE = 0.8;
const oldPos = ([x, y, z]) => [(x - 1) * OLD_SCALE, y * OLD_SCALE, (z + 3) * OLD_SCALE];

/* 鐘塔正面貼圖（寬 3.8 × 高 12 單位，從地面 5 起）：
   五扇尖拱彩繪玻璃、紅色直書「中壢教會」、上方三條鏤空飾板 */
function towerTexture() {
  const S = 64, c = document.createElement('canvas');           // 每單位 64px
  c.width = 3.8 * S; c.height = 12 * S;
  const ctx = c.getContext('2d');
  const Y = u => c.height - (u - 5) * S;                       // 高度（單位）→ canvas y
  const brick = '#9b4a32';
  // 五扇尖拱窗（高度 5.7–7.5）
  for (let i = 0; i < 5; i++) {
    const w = 0.5 * S, x = c.width / 2 + (i - 2) * 0.68 * S - w / 2, top = Y(7.5), bot = Y(5.7);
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
  ctx.font = `900 ${0.92 * S}px "Noto Serif TC", "Noto Sans TC", serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [...'中壢教會'].forEach((ch, i) => ctx.fillText(ch, c.width / 2, Y(11.5 - i * 1.05)));
  // 三條鏤空飾板（13.6–16.2）
  [-1, 0, 1].forEach(i => {
    const w = 0.66 * S, x = c.width / 2 + i * 1.05 * S - w / 2, top = Y(16.2), h = 2.6 * S;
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
