/* =========================================================
   建堂頁：新堂 3D 模型（建築師 SketchUp 模型轉檔）
   - 模型：models/newchurch.glb（桌機）、models/newchurch-m.glb（手機／省流量）
   - 捲到這一區才開始下載，不拖慢頁面
   - 拖曳旋轉、滾輪／雙指縮放；下方按鈕切換視角
   ========================================================= */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export const DRACO_PATH = 'https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/libs/draco/gltf/';
export const LITE = matchMedia('(max-width: 900px), (pointer: coarse)').matches || !!navigator.connection?.saveData;
export const MODEL = LITE ? 'models/newchurch-m.glb' : 'models/newchurch.glb';

export function loadNewChurch(onProgress) {
  const draco = new DRACOLoader().setDecoderPath(DRACO_PATH);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  return loader.loadAsync(MODEL, e => e.total && onProgress?.(e.loaded / e.total)).then(g => {
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m) { m.side = THREE.DoubleSide; if (m.map) m.map.anisotropy = 4; }
    });
    return g.scene;
  });
}

function init(root) {
  const stage = root.querySelector('.nc-stage');
  const bar = root.querySelector('.nc-load i');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, LITE ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !LITE;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 2000);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xc9d3ea, 2.4));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-60, 110, 70);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 10, far: 300 });
  scene.add(sun);

  // 地面＋柔和影子
  const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 48), new THREE.ShadowMaterial({ opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.52;
  controls.autoRotate = !reduce;
  controls.autoRotateSpeed = 0.5;
  renderer.domElement.style.touchAction = 'pan-y';
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  let H = 60, views = {};
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  let tween = null;
  function go(name) {
    const v = views[name]; if (!v) return;
    controls.autoRotate = false;
    tween = { p0: camera.position.clone(), p1: v.pos, t0: controls.target.clone(), t1: v.target, s: performance.now(), d: reduce ? 1 : 1100 };
    root.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === name));
  }
  root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => go(b.dataset.view)));

  loadNewChurch(p => { bar.style.width = (p * 100).toFixed(0) + '%'; }).then(model => {
    model.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = !LITE; } });
    const box = new THREE.Box3().setFromObject(model);
    const c = box.getCenter(new THREE.Vector3());
    model.position.x -= c.x; model.position.z -= c.z; model.position.y -= box.min.y;
    scene.add(model);
    H = box.max.y - box.min.y;
    const R = H * 2.4;
    views = {
      back:     { pos: new THREE.Vector3(R * 0.62, H * 0.95, R * 0.62), target: new THREE.Vector3(0, H * 0.45, 0) },
      street:   { pos: new THREE.Vector3(H * 0.15, 2.2, H * 1.05), target: new THREE.Vector3(0, H * 0.4, 0) },
      top:      { pos: new THREE.Vector3(H * 0.5, H * 2.1, H * 0.5), target: new THREE.Vector3(0, H * 0.6, 0) },
      front:    { pos: new THREE.Vector3(-R * 0.62, H * 0.7, -R * 0.62), target: new THREE.Vector3(0, H * 0.45, 0) },
    };
    camera.position.copy(views.front.pos);
    controls.target.copy(views.front.target);
    controls.minDistance = H * 0.5; controls.maxDistance = H * 3.2;
    root.classList.add('is-ready');
  }).catch(err => {
    console.warn('新堂 3D 載入失敗', err);
    root.classList.add('no-3d');
  });

  let visible = false, running = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }).observe(root);
  function loop() {
    if (running) return; running = true;
    const tick = now => {
      if (!visible) { running = false; return; }
      if (tween) {
        const k = Math.min(1, (now - tween.s) / tween.d), e = 1 - Math.pow(1 - k, 3);
        camera.position.lerpVectors(tween.p0, tween.p1, e);
        controls.target.lerpVectors(tween.t0, tween.t1, e);
        if (k === 1) tween = null;
      }
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

/* 捲到附近才啟動（不搶首屏流量） */
const box = document.querySelector('[data-newchurch]');
if (box) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    try { init(box); } catch (err) { console.warn(err); box.classList.add('no-3d'); }
  }, { rootMargin: '400px' });
  io.observe(box);
}
