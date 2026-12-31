/* =========================================================
   建堂頁：新堂 3D 模型（建築師 SketchUp 模型轉檔）
   - 載入順序：先顯示靜態圖 → 捲到附近才下載 Three.js 與模型
     → 先載輕量版（3.3 MB）馬上能看 → 桌機且網路快時，背景補上高畫質版
   - 不支援 WebGL、載入失敗、或 GPU 被重置：保留靜態圖
   - 省流量模式／2G：不自動下載，點「載入 3D 模型」才下載
   - 操作：拖曳旋轉；手機單指上下滑＝捲動頁面、左右滑＝旋轉、雙指＝縮放
     桌機滾輪預設捲動頁面，按住 Ctrl（Mac ⌘）或觸控板雙指捏合才縮放模型
   - 效能：影子只算一次（模型不會動）、沒在動就不重畫、畫面外暫停、自動調解析度
   ========================================================= */
import { webglOK, tier, slowNet, fastNet, reduceMotion, createLoop } from './three-perf.js';

async function init(root) {
  const [THREE, { OrbitControls }, M] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
    import('./newchurch-model.js'),
  ]);
  const stage = root.querySelector('.nc-stage');
  const bar = root.querySelector('.nc-load i');
  const reduce = reduceMotion();
  const T = tier();

  const renderer = new THREE.WebGLRenderer({ antialias: T >= 1, alpha: true, powerPreference: T === 2 ? 'high-performance' : 'default' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = T >= 1;
  renderer.shadowMap.type = THREE.PCFShadowMap;     // r185 的 PCFSoft 已停用，本來就會退回 PCF
  renderer.shadowMap.autoUpdate = false;           // 建築不會動：影子只在換模型時重算
  renderer.shadowMap.needsUpdate = true;           // 第一張先建立影子貼圖
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 2000);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xc9d3ea, 2.4));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-60, 110, 70);
  sun.castShadow = true;
  sun.shadow.mapSize.set(T === 2 ? 2048 : 1024, T === 2 ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 10, far: 300 });
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 48), new THREE.ShadowMaterial({ opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  /* 大門口特寫：1 樓大門（中平路側、內縮那一段）正中央，與正對大門的方向。
     模型沒有路面，近看會露出地下室，所以特寫時淡入一片人行道 */
  const DOOR = new THREE.Vector3(0.2, 9, 11), OUT = new THREE.Vector3(-0.4, 0, 0.917);
  const pave = new THREE.Mesh(new THREE.CircleGeometry(70, 48),
    new THREE.MeshStandardMaterial({ color: 0xd9d2c8, roughness: 1, transparent: true, opacity: 0 }));
  pave.rotation.x = -Math.PI / 2; pave.position.y = 7.5; pave.receiveShadow = true; pave.visible = false; pave.renderOrder = -1;
  scene.add(pave);
  /* 直式手機畫面窄：站遠一點，左右至少看得到 8 公尺 */
  const doorView = () => {
    const d = Math.max(15, 4 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
    return { pos: DOOR.clone().addScaledVector(OUT, d).setY(DOOR.y + d * 0.06), target: DOOR };
  };
  /* 特寫可以靠近，但不能轉進建築裡；其他視角維持原本範圍 */
  function limits(close) {
    controls.minDistance = close ? 8 : H * 0.5;
    controls.minAzimuthAngle = close ? -1.5 : -Infinity;
    controls.maxAzimuthAngle = close ? 0.7 : Infinity;
  }

  /* 滾輪：沒按 Ctrl／⌘ 就讓頁面正常捲動（在外層攔下，OrbitControls 收不到） */
  const hint = document.createElement('div');
  hint.className = 'nc-hint';
  hint.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '按住 ⌘ 再滾動可以縮放' : '按住 Ctrl 再滾動可以縮放';
  stage.append(hint);
  let hintT = 0;
  stage.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) return;
    e.stopPropagation();
    hint.classList.add('show');
    clearTimeout(hintT); hintT = setTimeout(() => hint.classList.remove('show'), 1400);
  }, { capture: true, passive: true });

  const controls = new OrbitControls(camera, renderer.domElement);
  stage.addEventListener('contextmenu', e => e.preventDefault());   // 只供瀏覽：不給右鍵另存
  if (location.hostname === 'localhost' && /debug3d/.test(location.search)) window.__nc = { renderer, scene, camera, controls, THREE, get loop() { return loop; } };
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.52;
  controls.autoRotate = !reduce;
  controls.autoRotateSpeed = 0.5;
  renderer.domElement.style.touchAction = 'pan-y';  // 單指上下＝捲動頁面
  let interacting = false;
  controls.addEventListener('start', () => { controls.autoRotate = false; interacting = true; loop.kick(); });
  controls.addEventListener('end', () => { interacting = false; loop.kick(); });

  let dirty = true;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    dirty = true; loop?.kick();
  }

  let H = 60, views = {}, tween = null, model = null;
  function go(name) {
    const door = name === 'street', v = door && model ? doorView() : views[name]; if (!v) return;
    controls.autoRotate = false;
    tween = { p0: camera.position.clone(), p1: v.pos, t0: controls.target.clone(), t1: v.target, s: performance.now(), d: reduce ? 1 : 1100, door, o0: pave.material.opacity };
    controls.minDistance = 1; controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity;   // 移動途中不限制
    root.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === name));
    loop.kick();
  }
  root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => go(b.dataset.view)));

  const loop = createLoop({
    renderer, el: root,
    maxDpr: Math.min(devicePixelRatio, T === 2 ? 2 : 1.5), minDpr: T === 2 ? 1 : 0.85,
    ambientFps: T === 2 ? 60 : 30,
    frame(now, dt) {
      let busy = 0;
      if (tween) {
        const k = Math.min(1, (now - tween.s) / tween.d), e = 1 - Math.pow(1 - k, 3);
        camera.position.lerpVectors(tween.p0, tween.p1, e);
        controls.target.lerpVectors(tween.t0, tween.t1, e);
        pave.material.opacity = tween.o0 + ((tween.door ? 1 : 0) - tween.o0) * e;
        pave.visible = pave.material.opacity > 0.01;
        if (k === 1) { limits(tween.door); tween = null; }
        busy = 2;
      }
      const moved = controls.update(dt / 1000);
      if (!moved && !busy && !dirty) return 0;
      renderer.render(scene, camera);
      dirty = false;
      return busy || (interacting ? 2 : controls.autoRotate ? 1 : 2);
    },
  });
  new ResizeObserver(resize).observe(stage); resize();

  renderer.domElement.addEventListener('webglcontextlost', e => {
    e.preventDefault(); loop.stop(); root.classList.remove('is-ready'); root.classList.add('no-3d');
  });

  function place(m) {
    m.traverse(o => { if (o.isMesh) { o.castShadow = !o.userData.glass; o.receiveShadow = true; } });
    const box = new THREE.Box3().setFromObject(m);
    const c = box.getCenter(new THREE.Vector3());
    m.position.x -= c.x; m.position.z -= c.z; m.position.y -= box.min.y;
    return box;
  }

  const first = await M.loadNewChurch(M.MODEL_LITE, p => { bar.style.width = (p * 100).toFixed(0) + '%'; });
  const box = place(first);
  scene.add(first); model = first;
  H = box.max.y - box.min.y;
  const R = H * 2.4;
  views = {
    back:   { pos: new THREE.Vector3(R * 0.62, H * 0.95, R * 0.62), target: new THREE.Vector3(0, H * 0.45, 0) },
    top:    { pos: new THREE.Vector3(H * 0.5, H * 2.1, H * 0.5), target: new THREE.Vector3(0, H * 0.6, 0) },
    front:  { pos: new THREE.Vector3(-R * 0.62, H * 0.7, -R * 0.62), target: new THREE.Vector3(0, H * 0.45, 0) },
  };
  camera.position.copy(views.front.pos);
  controls.target.copy(views.front.target);
  limits(false); controls.maxDistance = H * 3.2;
  renderer.shadowMap.needsUpdate = true; dirty = true;
  loop.kick();
  root.classList.add('is-ready');

  /* 桌機＋網路正常：閒置時在背景換成高畫質模型（同樣位置、大小） */
  if (T === 2 && fastNet()) {
    await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 2500 }));
    try {
      const full = await M.loadNewChurch(M.MODEL_FULL);
      place(full);
      scene.add(full); scene.remove(model); M.disposeTree(model); model = full;
      renderer.shadowMap.needsUpdate = true; dirty = true; loop.kick();
      root.dataset.detail = 'full';
    } catch (err) { console.warn('高畫質模型載入失敗，維持一般畫質', err); }
  }
}

/* ---------- 啟動：先確認能不能顯示 3D，捲到附近才下載 ---------- */
const box = document.querySelector('[data-newchurch]');
if (box) {
  if (!webglOK()) box.classList.add('no-3d');
  else {
    const start = () => init(box).catch(err => { console.warn('新堂 3D 載入失敗', err); box.classList.add('no-3d'); });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (slowNet()) {                              // 省流量：讓使用者自己決定
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn nc-start'; b.textContent = '載入 3D 模型（約 3 MB）';
        b.addEventListener('click', () => { b.remove(); box.classList.add('is-loading'); start(); }, { once: true });
        box.querySelector('.nc-stage').append(b);
        box.classList.add('is-waiting');
      } else { box.classList.add('is-loading'); start(); }
    }, { rootMargin: '400px' });
    io.observe(box);
  }
}
