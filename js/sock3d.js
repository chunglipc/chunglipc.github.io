/* 教會周邊：紀念襪 3D（點「3D 轉著看」或款式名稱才下載 Three.js，平常只有照片）
   - 襪子形狀用程式算出來，花色是設計檔的攤平圖：media/merch/sock-*.webp
     橫向＝繞襪子一圈（正中間是正面、兩側是背面／腳底），直向＝襪口到腳尖
   - 手機左右滑＝旋轉、上下滑＝捲動頁面；電腦可以四面拖曳；沒在動就不重畫
   - 試穿：像 IG 限時動態的相機，下面滑動換襪子、按中間拍照；認到腳就自動穿上（js/sock-track.js），
     認不到時襪子停在畫面上，把腳對進去或用手指移動／雙指縮放
     畫面只在使用者自己的裝置上處理，不會上傳 */
import { webglOK, reduceMotion } from './three-perf.js';

const box = document.querySelector('[data-sock3d]');
const KINDS = { fish: 0xf8f4eb, sheep: 0x1d1d1d, water: 0xf8f4eb };
/* 穿上後襪口離地的高度（1 單位約 21 公分）。原廠模板從襪口量到腳跟：運動襪 18 公分、薄款 16 公分；
   撐開後會縮短一些，再加上腳跟離地的高度，約 19.5 和 17.5 公分 */
const TALL = { fish: 0.93, sheep: 0.93, water: 0.835 };

/* 穿在腳上的側面輪廓：[直向位置, 前緣 x, 前緣 y, 後緣 x, 後緣 y, 半寬]
   比例參考亞洲人常見的腳型：前腳掌較寬、足弓和腳背較低（1 單位約 21 公分） */
const PROFILE = [
  [0,    0.176, 1.12, -0.208, 1.12, 0.180],
  [0.05, 0.174, 1.05, -0.204, 1.05, 0.177],
  [0.16, 0.168, 0.86, -0.184, 0.86, 0.162],
  [0.28, 0.158, 0.63, -0.150, 0.60, 0.139],
  [0.37, 0.164, 0.46, -0.132, 0.36, 0.130],
  [0.42, 0.196, 0.372, -0.176, 0.19, 0.138],
  [0.46, 0.245, 0.315, -0.160, 0.055, 0.144],
  [0.51, 0.315, 0.272, -0.060, 0.002, 0.146],
  [0.60, 0.450, 0.226, 0.170, 0.000, 0.160],
  [0.72, 0.630, 0.186, 0.450, 0.000, 0.196],
  [0.84, 0.800, 0.152, 0.710, 0.002, 0.198],
  [0.91, 0.890, 0.136, 0.862, 0.008, 0.188],
  [0.96, 0.943, 0.118, 0.936, 0.024, 0.162],
  [0.988, 0.961, 0.094, 0.960, 0.044, 0.112],
  [1,    0.965, 0.068, 0.965, 0.068, 0],
];
/* 小腿（襪口以上）：[高度, 前緣 x, 後緣 x, 半寬] */
const LEG = [[0.60, 0.150, -0.142, 0.130], [0.72, 0.153, -0.158, 0.140], [0.86, 0.160, -0.176, 0.153], [0.98, 0.158, -0.184, 0.160], [1.12, 0.165, -0.198, 0.170], [1.28, 0.170, -0.222, 0.183], [1.45, 0.172, -0.232, 0.188], [1.62, 0.172, -0.222, 0.184], [1.8, 0.172, -0.200, 0.176]];
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bell = (x, c, w) => Math.exp(-((x - c) ** 2) / (w * w));
/* 左右腳不對稱的地方：腳趾斜線、腳踝骨、足弓、腳趾輪廓。inner＝內側（大拇趾那邊）的 z 方向 */
function footShape(p, inner) {
  let [x, y, z] = p;
  const m = z * inner / 0.2, toe = smooth(0.62, 0.95, x);
  x -= toe * 0.085 * Math.max(0, 0.45 - m) ** 1.5;                                        // 大拇趾最長、往小趾斜
  z += inner * (0.02 * bell(x, 0.68, 0.12) - 0.014 * toe);                               // 前腳掌內側的骨頭
  if (y < 0.1) y += 0.022 * bell(x, 0.34, 0.15) * Math.max(0, m);                        // 足弓（偏低）
  if (y > 0.07) y += toe * (0.007 * Math.cos(m * Math.PI * 4.6 - 0.5) + 0.01 * Math.max(0, m));  // 腳趾在襪子裡的起伏
  const ank = z * inner > 0 ? bell(y, 0.37, 0.055) * bell(x, 0.03, 0.065) : bell(y, 0.325, 0.055) * bell(x, -0.02, 0.065);
  z += Math.sign(z) * 0.022 * ank * smooth(0.05, 0.12, Math.abs(z));                     // 腳踝骨：內側高、外側低
  return [x, y, z];
}
/* 不等距的平滑內插（Catmull-Rom 切線） */
function at(v) {
  let i = 0; while (i < PROFILE.length - 2 && v > PROFILE[i + 1][0]) i++;
  const p0 = PROFILE[Math.max(0, i - 1)], p1 = PROFILE[i], p2 = PROFILE[i + 1], p3 = PROFILE[Math.min(PROFILE.length - 1, i + 2)];
  const h = p2[0] - p1[0], t = (v - p1[0]) / h, t2 = t * t, t3 = t2 * t;
  return [1, 2, 3, 4, 5].map(k => {
    const m1 = (p2[k] - p0[k]) / (p2[0] - p0[0]) * h, m2 = (p3[k] - p1[k]) / (p3[0] - p1[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * p1[k] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[k] + (t3 - t2) * m2;
  });
}

/* 花色的直向位置 -> 腳上的位置：襪口落在 top 的高度，襪口到腳跟平均分布（襪子比小腿短，圖案才不會被拉長） */
const HEEL = 0.46, FRONT = (() => { const r = [0]; for (let i = 1; i <= 92; i++) { const a = at(HEEL * (i - 1) / 92), b = at(HEEL * i / 92); r.push(r[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); } return r; })();   // 沿著正面從上到下的長度
const along = s => { let i = 0; while (i < 91 && FRONT[i + 1] < s) i++; return HEEL * (i + (s - FRONT[i]) / (FRONT[i + 1] - FRONT[i])) / 92; };
function place(top) { let a = 0, b = HEEL; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (at(m)[1] > top) a = m; else b = m; } const s0 = FRONT[Math.floor(a / HEEL * 92)], s1 = FRONT[92]; return v => (v >= HEEL ? v : along(s0 + (s1 - s0) * v / HEEL)); }

async function start(kind) {
  const THREE = await import('three');
  const stage = box.querySelector('.mc-stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9cbb8, 2.15));
  const key = new THREE.DirectionalLight(0xfff4e4, 1.55); key.position.set(2.2, 3, 2.6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfeaff, 0.9); rim.position.set(-2.5, 1.6, -2.5); scene.add(rim);

  /* 襪身：左右腳各一隻，花色位置相同 */
  const U = 96, V = 170, ring = i => (i / U - 0.5) * Math.PI * 2;
  const quad = (cols, rows) => { const arr = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + cols + 1; arr.push(a, b, a + 1, b, b + 1, a + 1); } return arr; };
  const mesh = (pos, rows, uv) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(quad(U, rows)); geo.computeVertexNormals();
    /* 接縫兩邊的法線取平均，背面才不會有一條線 */
    const N = geo.attributes.normal;
    for (let j = 0; j <= rows; j++) {
      const a = j * (U + 1), b = a + U, n = new THREE.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
      N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z);
    }
    return geo;
  };
  const sockGeo = (inner, top, worn) => {
    const pos = [], uv = [], put = place(top);
    for (let j = 0; j <= V; j++) {
      const v = j / V, [fx, fy, bx, by, w] = at(put(v)), cx = (fx + bx) / 2, cy = (fy + by) / 2, flat = smooth(0.48, 0.62, v);
      for (let i = 0; i <= U; i++) {
        const c = Math.cos(ring(i)), n = Math.sin(ring(i));
        const side = c < 0 ? Math.sign(n) * Math.abs(n) ** (1 - 0.38 * flat) : n;   // 腳底比較平
        const p = footShape([cx + (fx - cx) * c, cy + (fy - cy) * c, -Math.max(0, w) * side], inner);
        if (worn) {   // 穿在腳上才有的：腳踝前面的皺摺、布料微微不平、腳趾縫線
          const a = ring(i), f = bell(v, 0.4, 0.075) * (0.55 + 0.45 * Math.cos(a)), k = 0.0062 * f * Math.sin(v * 190 + 1.5 * Math.sin(a * 2 + inner)) + 0.0025 * bell(v, 0.24, 0.13) * Math.sin(v * 88 + 1.3 * Math.sin(a * 3)) + 0.0032 * Math.sin(v * 41 + a * 2) * Math.sin(a * 3 + v * 17) + 0.006 * bell(v, 0.915, 0.006) * Math.max(0, c);
          p[0] += k * c * (v < 0.45 ? 1 : 0.2); p[1] += k * (v < 0.45 ? 0 : Math.max(0, c)); p[2] -= k * n;
        }
        pos.push(...p); uv.push(i / U, 1 - v);
      }
    }
    return mesh(pos, V, uv);
  };
  /* 襪口：往內翻一圈有厚度，再往下到看不見的地方 */
  const innerGeo = top => { const ip = [], [fx, , bx, , w] = at(place(top)(0)), rim0 = [[1, 0], [0.99, 0.01], [0.965, 0.011], [0.94, 0], [0.92, -0.06], [0.88, -0.12], [0, -0.12]];
  rim0.forEach(([k, dy]) => { for (let i = 0; i <= U; i++) ip.push((fx + bx) / 2 + (fx - bx) / 2 * k * Math.cos(ring(i)), top + dy, -w * k * Math.sin(ring(i))); });
    return mesh(ip, rim0.length - 1); };
  /* 小腿：往上漸漸淡出 */
  const skinGeo = top => { const lp = [], lc = [], LN = 40, legTop = top + 0.68;
  for (let j = 0; j <= LN; j++) {
    const y = legTop - (legTop - top + 0.14) * j / LN; let k = 0; while (k < LEG.length - 2 && y > LEG[k + 1][0]) k++;
    const t = smooth(LEG[k][0], LEG[k + 1][0], y), [f, b, w] = [1, 2, 3].map(n => LEG[k][n] + (LEG[k + 1][n] - LEG[k][n]) * t);
    for (let i = 0; i <= U; i++) { lp.push((f + b) / 2 + (f - b) / 2 * Math.cos(ring(i)), y, -w * Math.sin(ring(i))); const d = 1 - 0.13 * bell(y, top - 0.02, 0.07); lc.push(1, d, d, 1 - smooth(top + 0.2, top + 0.62, y)); }
  }
  const g = mesh(lp, LN); g.setAttribute('color', new THREE.Float32BufferAttribute(lc, 4)); return g; };
  const made = {}, shapes = k => (made[TALL[k]] ||= { R: sockGeo(-1, TALL[k]), L: sockGeo(1, TALL[k]), inner: innerGeo(TALL[k]), leg: skinGeo(TALL[k]) }), { leg: legGeo } = shapes(kind), worn = [];

  /* 針織紋：小 V 字針目＋襪筒直條羅紋，只做凹凸、不改顏色 */
  const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 1536;
  const g = bc.getContext('2d'); g.fillStyle = '#777'; g.fillRect(0, 0, 1024, 1536);
  const t = document.createElement('canvas'); t.width = 8; t.height = 8;
  const q = t.getContext('2d'); q.fillStyle = '#6a6a6a'; q.fillRect(0, 0, 8, 8); q.strokeStyle = '#b4b4b4'; q.lineWidth = 2.4;
  [-8, 0, 8].forEach(y => { q.beginPath(); q.moveTo(0.6, y); q.lineTo(4, y + 5); q.lineTo(7.4, y); q.stroke(); });
  g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, 1024, 1536);
  const ribs = (y0, y1, a) => { for (let x = 0; x < 1024; x += 16) { const l = g.createLinearGradient(x, 0, x + 16, 0); l.addColorStop(0, `rgba(0,0,0,${a})`); l.addColorStop(0.5, `rgba(255,255,255,${a * 0.6})`); l.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = l; g.fillRect(x, y0, 16, y1 - y0); } };
  ribs(0, 575, 0.42);
  const bump = new THREE.CanvasTexture(bc); bump.wrapS = THREE.RepeatWrapping; bump.anisotropy = 8;

  const [skinR, skinL] = [0, 1].map(() => new THREE.MeshStandardMaterial({ roughness: 0.96, bumpMap: bump, bumpScale: 1.6 }));
  const lining = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide, transparent: true });
  const legSkin = new THREE.MeshStandardMaterial({ color: 0xf0c8a6, roughness: 0.62, vertexColors: true, transparent: true });
  const rig = new THREE.Group(), tilt = new THREE.Group(), pair = new THREE.Group();
  scene.add(rig); rig.add(tilt); tilt.add(pair);
  /* 右腳在前、左腳稍後，腳尖微微朝外 */
  [[0, 0.27, -0.08, -1], [-0.1, -0.27, 0.12, 1]].forEach(([x, z, r, side]) => {
    const s = new THREE.Group(), l = new THREE.Mesh(shapes(kind).inner, lining), leg = new THREE.Mesh(legGeo, legSkin), b = new THREE.Mesh(shapes(kind)[side < 0 ? 'R' : 'L'], side < 0 ? skinR : skinL); worn.push([b, side < 0 ? 'R' : 'L', l, leg]); l.renderOrder = 2; leg.renderOrder = 1;   // 先畫小腿再畫襪口內裡，淡出處才不會透出裡面
    s.add(b, l, leg); s.position.set(x - 0.3, 0, z); s.rotation.y = r; pair.add(s);
  });
  /* 腳下的柔和影子 */
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sg = sc.getContext('2d'), rg = sg.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(70,45,25,.42)'); rg.addColorStop(0.55, 'rgba(70,45,25,.2)'); rg.addColorStop(1, 'rgba(70,45,25,0)'); sg.fillStyle = rg; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0.02, -0.005, 0); pair.add(shadow);

  const maps = {}, loader = new THREE.TextureLoader(); let feet = null;
  async function show(k) {
    maps[k] ||= loader.loadAsync(`media/merch/sock-${k}.webp`).then(m => {
      const set = t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
      if (k !== 'sheep') return [set(m), m];
      /* 我是主羊：有角的羊要朝外，所以右腳襪筒的圖案左右對調（下半部的 CLPC 不動） */
      const { width: w, height: h } = m.image, c = document.createElement('canvas'), x = c.getContext('2d'), top = Math.round(h * 0.375);
      c.width = w; c.height = h; x.drawImage(m.image, 0, 0); x.translate(w, 0); x.scale(-1, 1); x.drawImage(m.image, 0, 0, w, top, 0, 0, w, top);
      return [set(new THREE.CanvasTexture(c)), set(m)];
    });
    const [r, l] = await maps[k], G = shapes(k); worn.forEach(([b, s, i, g]) => { b.geometry = G[s]; i.geometry = G.inner; g.geometry = G.leg; });   // 兩種高度
    skinR.map = r; skinL.map = l; skinR.needsUpdate = skinL.needsUpdate = true; if (feet) [[feet.R, r], [feet.L, l]].forEach(([f, t]) => { f.skin.map = t; f.skin.needsUpdate = true; }); lining.color.setHex(KINDS[k]);
    box.querySelectorAll('[data-sock]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sock === k)));
    paint();
  }

  /* 旋轉：拖曳、方向鍵；一開始慢慢轉，碰了就停 */
  let yaw = -0.75, pitch = 0.2, vel = 0, spin = !reduceMotion(), drag = null, raf = 0, last = 0, seen = true;
  let ar = null, host = stage;   // ar：試穿中；手動時襪子在畫面上的位置、大小、傾斜
  const draw = () => {
    if (ar) { arDraw(); renderer.render(scene, camera); return; }
    pair.rotation.y = yaw; pair.position.y = -0.7; tilt.rotation.x = pitch; camera.position.set(0, 0, dist);
    renderer.render(scene, camera);
  };
  const active = () => !document.hidden && (ar || (box.classList.contains('is-3d') && seen));
  function tick(now) {
    raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (spin) yaw += dt * 0.5; else if (!drag) { yaw += vel * dt; vel *= Math.exp(-4 * dt); if (Math.abs(vel) < 0.02) vel = 0; }
    draw(); if ((spin || vel || drag) && active()) raf = requestAnimationFrame(tick);
  }
  function paint() { if (!raf && active()) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  let dist = 4;
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
    camera.fov = 28; camera.aspect = w / h; camera.updateProjectionMatrix(); if (ar) { paint(); return; }
    const tan = Math.tan(THREE.MathUtils.degToRad(14)); dist = Math.max(0.86 / tan, 0.9 / (tan * camera.aspect)) + 0.45; paint();
  };
  const el = renderer.domElement; el.tabIndex = 0; el.setAttribute('role', 'img'); el.setAttribute('aria-label', '紀念襪 3D 模型，可以用左右方向鍵旋轉');
  el.addEventListener('pointerdown', e => { if (ar) return; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; spin = false; vel = 0; el.setPointerCapture(e.pointerId); paint(); });
  el.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(8, e.timeStamp - drag.t) / 1000;
    yaw += dx * 0.011; vel = THREE.MathUtils.clamp(dx * 0.011 / dt, -7, 7);
    pitch = THREE.MathUtils.clamp(pitch + dy * 0.007, -0.9, 1.15); drag = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  });
  const end = e => { if (drag && (reduceMotion() || e.timeStamp - drag.t > 90)) vel = 0; drag = null; paint(); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', e => {
    if (ar) return;
    const d = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.15], ArrowDown: [0, -0.15] }[e.key]; if (!d) return;
    e.preventDefault(); spin = false; yaw += d[0]; pitch = THREE.MathUtils.clamp(pitch + d[1], -0.9, 1.15); paint();
  });
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); box.classList.remove('is-3d'); });
  const ro = new ResizeObserver(fit); ro.observe(stage);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; paint(); }).observe(stage);
  document.addEventListener('visibilitychange', paint);
  await show(kind); stage.append(el); fit();

  /* ---- 試穿 ---- */
  /* 左右各一隻，直接放在鏡頭座標裡。看不見的小腿負責把襪筒後面擋掉，襪口裡才會露出真的腿 */
  const arRoot = new THREE.Group(), hand = new THREE.Group(), ghost = new THREE.MeshBasicMaterial({ colorWrite: false });
  arRoot.visible = false; arRoot.add(hand); scene.add(arRoot);
  /* 試穿時的燈：方向、亮度、色調跟著鏡頭畫面 */
  const room = new THREE.HemisphereLight(0xffffff, 0xb9aa9a, 1.5), lamp = new THREE.DirectionalLight(0xffffff, 2.1), studio = scene.children.filter(o => o.isLight), glow = { x: 0, y: 0.25, Y: 0.55, c: [1, 1, 1], at: 0 };
  lamp.position.set(0, 0.25, 1); arRoot.add(room, lamp);
  function relight(read) {
    const t = performance.now(); if (t - glow.at < 200) return; const l = read(), k = glow.at ? 0.2 : 1, c = THREE.MathUtils.clamp, mix = (a, b) => a + (b - a) * k; glow.at = t;
    glow.x = mix(glow.x, c(l.x * 2.2, -0.9, 0.9)); glow.y = mix(glow.y, c(0.2 + l.y * 1.2, -0.5, 0.9)); glow.Y = mix(glow.Y, l.Y); glow.c = glow.c.map((v, i) => mix(v, 1 + (c(l.rgb[i], 0.6, 1.5) - 1) * 0.3));
    const e = c(0.42 + 1.05 * glow.Y, 0.5, 1.06); lamp.position.set(glow.x, glow.y, 1); [room, lamp].forEach(o => o.color.setRGB(...glow.c)); room.intensity = 1.5 * e; lamp.intensity = 2.1 * e;
  }
  const wear = right => {
    const s = new THREE.Group(), leg = new THREE.Mesh(legGeo, ghost), sock = new THREE.Mesh(shapes(kind)[right ? 'R' : 'L'], right ? skinR : skinL);
    leg.renderOrder = -1; s.add(leg, sock); return s;
  };
  const still = { R: wear(true), L: wear(false) };
  /* 貼著腳輪廓的襪子：把模型的每一段，沿著量到的中線擺好、左右拉到剛好蓋住真的腳（在顯示卡上算） */
  const COUNT = 44, v3 = new THREE.Vector3(), U96 = U;
  const fitted = right => {
    const U = { uP: { value: new Float32Array(COUNT * 4) }, uQ: { value: new Float32Array(COUNT * 2) }, uS: { value: new THREE.Vector4() }, uH: { value: new THREE.Vector2(1, 1) }, uOn: { value: 0 }, uN: { value: 0 } };
    const bend = (m, lit) => { const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => {
      old?.call(m, s, r); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform vec4 uP[${COUNT}]; uniform vec2 uQ[${COUNT}]; uniform vec4 uS; uniform vec2 uH; uniform float uOn;`).replace('#include <project_vertex>', `#include <project_vertex>
if (uOn > .5) {
  vec3 q = mat3(modelViewMatrix) * transformed;
  float m = (uS.x - q.y) / uS.y, f = uS.z * m - (uS.z - 1.) * 8., a = clamp(m, 0., ${COUNT - 1}.), b = clamp(f, 0., ${COUNT - 1}.);
  int i = int(min(a, ${COUNT - 2}.)), j = int(min(b, ${COUNT - 2}.));
  vec2 k = mix(uQ[i], uQ[i + 1], a - float(i)); vec4 A = mix(uP[j], uP[j + 1], b - float(j));
  vec2 n = normalize(A.zw), t = vec2(n.y, -n.x), p = A.xy + n * q.x * (q.x < 0. ? k.x : k.y) + t * (f - b) * uS.w;
  gl_Position = vec4(p / uH, -q.z * .2, 1.);
  ${lit ? 'vNormal = vec3(mat2(n.x, n.y, -n.y, n.x) * vNormal.xy, vNormal.z);' : ''}
}`);
      if (lit) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uN;`).replace('#include <dithering_fragment>', `#include <dithering_fragment>
float side = smoothstep(.05, .8, normalize(vNormal).z); gl_FragColor.rgb *= mix(.68, 1., side);
gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + uN, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .035;`);   // 一點點顆粒，跟鏡頭畫面的質感接近
    }; m.customProgramCacheKey = () => 'fit' + lit; return m; };
    const skin = bend((right ? skinR : skinL).clone(), true), shade = bend(new THREE.MeshBasicMaterial({ color: 0x1a0d06, vertexColors: true, transparent: true, depthWrite: false }), false), cover = bend(new THREE.MeshBasicMaterial({ colorWrite: false }), false);
    const g = new THREE.Group(), geo = sockGeo(right ? -1 : 1, TALL[kind], true), cuffGeo = legGeo.clone(), C0 = legGeo.attributes.position, tone = [];
    /* 襪口壓在小腿上的淡淡陰影 */
    for (let i = 0; i < C0.count; i++) { const y = C0.getY(i); tone.push(1, 1, 1, y < 1.1 ? 0 : 0.42 * Math.exp(-(((y - 1.1) / 0.07) ** 2))); }
    cuffGeo.setAttribute('color', new THREE.Float32BufferAttribute(tone, 4));
    const leg = new THREE.Mesh(legGeo, cover), sock = new THREE.Mesh(geo, skin), cuff = new THREE.Mesh(cuffGeo, shade); leg.renderOrder = -1; cuff.renderOrder = 3; cuff.scale.set(1.012, 1, 1.012);
    g.add(leg, sock, cuff); g.traverse(o => { o.frustumCulled = false; });
    /* 抽一部分頂點來量模型自己的輪廓 */
    const pick = []; const S = geo.attributes.position; for (let j = 0; j <= V; j += 3) for (let i = 0; i < U96; i += 4) { const n = j * (U96 + 1) + i; pick.push([S.getX(n), S.getY(n), S.getZ(n)]); }
    const more = []; for (let i = 0; i < C0.count; i += 5) if (C0.getY(i) > 1.1) more.push([C0.getX(i), C0.getY(i), C0.getZ(i)]);
    return Object.assign(g, { U, skin, cuff, pick, more, model: null, tilt: 0.6, roll: 0 });
  };
  /* 從認腳的角度取「往前傾多少、往側邊轉多少」；畫面上的方向改由輪廓決定 */
  const qz = new THREE.Quaternion(), ax = new THREE.Vector3(), ay = new THREE.Vector3(), Zv = new THREE.Vector3(0, 0, 1), Xv = new THREE.Vector3(1, 0, 0);
  feet = { R: fitted(true), L: fitted(false) };
  function stance(g, q) {
    ax.set(1, 0, 0).applyQuaternion(q); const spin = Math.atan2(ax.x, ax.y); qz.setFromAxisAngle(Zv, spin).multiply(q); ax.set(1, 0, 0).applyQuaternion(qz); ay.set(0, 1, 0).applyQuaternion(qz);
    const a = Math.atan2(ax.z, ax.y), roll = Math.atan2(ay.x, -ay.y * Math.sin(a) + ay.z * Math.cos(a));
    const A = THREE.MathUtils.clamp(a, 0.42, 0.95), B = THREE.MathUtils.clamp(roll * 0.7, -0.6, 0.6);
    if (g.model && Math.abs(A - g.tilt) < 0.02 && Math.abs(B - g.roll) < 0.02) return;
    g.tilt = A; g.roll = B; g.quaternion.setFromRotationMatrix(poseOf(THREE, A)).premultiply(qz.setFromAxisAngle(Xv.set(0, Math.cos(A), Math.sin(A)), B));
    /* 這個角度下模型的輪廓：腳尖位置、每一段的左右寬 */
    const P = [...g.pick, ...g.more].map(p => { v3.set(...p).applyQuaternion(g.quaternion); return [v3.x, v3.y]; }), tip = Math.max(...P.map(p => p[1]));
    let w = 0.19; for (let n = 0; n < 3; n++) { let lo = 0, hi = 0; for (const [x, y] of P) if (tip - y < 2.2 * w) { lo = Math.min(lo, x); hi = Math.max(hi, x); } w = (hi - lo) / 2; }
    const d = w * 0.25, L = Array(COUNT).fill(0), R = Array(COUNT).fill(0);
    for (const [x, y] of P) { const n = Math.round((tip - y) / d); if (n >= 0 && n < COUNT) { L[n] = Math.max(L[n], -x); R[n] = Math.max(R[n], x); } }
    for (const a of [L, R]) { for (let n = 1; n < COUNT; n++) if (a[n] < w * 0.25) a[n] = Math.max(a[n - 1], w * 0.25); const b = a.slice(); for (let n = 1; n < COUNT - 1; n++) a[n] = (b[n - 1] + 2 * b[n] + b[n + 1]) / 4; }
    g.model = { tip, d, w, L, R };
  }
  function drape(g, f, w, h) {
    stance(g, f.q); const S = f.shape, M = g.model, vw = ar.video.videoWidth, vh = ar.video.videoHeight, k = Math.max(w / vw, h / vh), P = g.U.uP.value, Q = g.U.uQ.value, step = S.W * 0.25 * k, base = S.W * k / M.w;
    for (let n = 0; n < COUNT; n++) {
      const a = S.P[Math.max(0, n - 1)], b = S.P[Math.min(COUNT - 1, n + 1)], e = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      P.set([(S.P[n][0] - vw / 2) * k, (vh / 2 - S.P[n][1]) * k, (b[1] - a[1]) / e, -(a[0] - b[0]) / e], n * 4);
      const i = THREE.MathUtils.clamp(fitK * n - (fitK - 1) * 8, 0, COUNT - 1), j = Math.min(COUNT - 2, i | 0), t = i - j, at = A => A[j] + (A[j + 1] - A[j]) * t, lim = v => THREE.MathUtils.clamp(v, base * 0.55, base * 1.9) * fitK * 1.075;
      Q[n * 2] = lim(at(S.L) * k / M.L[n]); Q[n * 2 + 1] = lim(at(S.R) * k / M.R[n]);
    }
    for (let c = 0; c < 2; c++) Q[c] = Q[c + 2] = Q[c + 4];   // 腳尖太窄，比例量不準，用後面一點的
    g.U.uS.value.set(M.tip, M.d, fitK * 1.05, step); g.U.uH.value.set(w / 2, h / 2); g.U.uOn.value = 1; g.U.uN.value = (g.U.uN.value + 7.3) % 97;
  }
  Object.values(feet).forEach(f => { f.visible = false; arRoot.add(f); }); hand.add(still.R, still.L);
  let fitK = 1;   // 使用者調的襪子大小（滑桿或雙指縮放），換款、換角度、認到腳都沿用
  const setFit = k => { fitK = THREE.MathUtils.clamp(k, 0.6, 1.7); ar?.onSize(fitK); paint(); };
  const view = () => {
    /* 手機主鏡頭長邊視角約 65 度；畫面裁成跟螢幕一樣，換算出直向視角 */
    const w = host.clientWidth, h = host.clientHeight, vw = ar.video.videoWidth || 720, vh = ar.video.videoHeight || 1280, k = Math.max(w / vw, h / vh);
    const tan = 0.637 * h / (Math.max(vw, vh) * k);
    const size = Math.min(h * 0.336, w * 0.6);
    return { w, h, tan, k, guide: [0.28 * size, h * (h < 500 ? 0.11 : 0.03) + 0.25 * size] };   // guide：畫面上那雙襪子框的前腳掌，離中心多遠
  };
  const D = 4, C = new THREE.Vector3(0.39, 0.3, 0);
  let poseOf = null, tracker = null, life = 0, busy = Promise.resolve();
  /* 鏡頭畫面也由這裡畫：跟算襪子用的是同一格，手機移動時襪子才不會慢半拍。認腳程式停了就換回原本的影片 */
  const bg = document.createElement('canvas'), bx = bg.getContext('2d', { alpha: false }); let beat = 0; bg.className = 'mc-ar-bg'; bg.hidden = true;
  const onFrame = () => { if (!ar) return; const s = ar.video; if (bg.width !== s.videoWidth || bg.height !== s.videoHeight) { bg.width = s.videoWidth; bg.height = s.videoHeight; } bx.drawImage(s, 0, 0); bg.hidden = false; clearTimeout(beat); beat = setTimeout(() => { bg.hidden = true; }, 900); };
  function arDraw() {
    const { w, h, tan } = view(), tx = tan * w / h;
    camera.position.set(0, 0, 0); camera.fov = THREE.MathUtils.radToDeg(Math.atan(tan)) * 2; camera.updateProjectionMatrix();
    const live = ar.mode === 0 && ar.feet.length > 0;
    hand.visible = !live; feet.R.visible = feet.L.visible = false;
    if (live) { ar.feet.forEach(f => { const g = feet[f.right ? 'R' : 'L']; g.visible = true; g.cuff.visible = !!f.shape; if (f.shape) { g.scale.setScalar(1); g.position.set(0, 0, -D); drape(g, f, w, h); return; } g.U.uOn.value = 0; g.model = null; g.quaternion.copy(f.q); g.scale.setScalar(fitK); g.position.copy(C).multiplyScalar(1 - fitK).applyQuaternion(f.q).add(f.t); }); return; }   // 從腳的中間放大縮小
    const top = ar.mode === 0, size = top ? Math.min(2 * tan * D * 0.42 / 1.25, 2 * tx * D * 0.6 / 1.0) : Math.min(2 * tan * D * 0.5 / 1.2, 2 * tx * D * 0.78 / 1.2);
    hand.position.set(ar.x, ar.y + tan * D * (h < 500 ? 0.22 : 0.06), -D); hand.rotation.z = ar.roll; hand.scale.setScalar(size * fitK);
    still.R.visible = ar.mode !== 2; still.L.visible = ar.mode !== 1;
    [[still.R, 1], [still.L, -1]].forEach(([g, d]) => {
      if (top) { g.quaternion.setFromRotationMatrix(poseOf(THREE, 0.5)); g.rotateY(-0.1 * d); }
      else g.rotation.set(0.28, d > 0 ? 0 : Math.PI, 0, 'XYZ');
      g.position.copy(C).applyQuaternion(g.quaternion).negate(); if (top) g.position.x += 0.28 * d; else g.position.y -= 0.2;
    });
  }
  const pts = new Map(); let swipe = null;
  const unit = () => 2 * D * view().tan / host.clientHeight;   // 1 像素＝幾個 3D 單位
  const loose = () => ar.mode !== 0 || !ar.feet.length;         // 自動跟著腳的時候不用手動
  el.addEventListener('pointerdown', e => {
    if (!ar) return; pts.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId);
    swipe = pts.size === 1 ? { x: e.clientX, y: e.clientY, t: e.timeStamp, ax: ar.x, ay: ar.y } : null;
  });
  el.addEventListener('pointermove', e => {
    if (!ar || !pts.has(e.pointerId)) return;
    const old = pts.get(e.pointerId), now = [e.clientX, e.clientY], u = unit(); pts.set(e.pointerId, now);
    if (pts.size === 1) { if (!loose()) return; ar.x += (now[0] - old[0]) * u; ar.y -= (now[1] - old[1]) * u; }
    else {
      const other = [...pts].find(([id]) => id !== e.pointerId)[1];
      const a = [old[0] - other[0], old[1] - other[1]], b = [now[0] - other[0], now[1] - other[1]];
      const k = Math.hypot(...b) / Math.max(20, Math.hypot(...a)), r = Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]);
      setFit(fitK * k); if (!loose()) return;   // 自動跟著腳時，雙指只調大小
      ar.roll += Math.atan2(Math.sin(r), Math.cos(r));
      ar.x += (now[0] - old[0]) * u / 2; ar.y -= (now[1] - old[1]) * u / 2;
    }
    paint();
  });
  ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, e => {
    pts.delete(e.pointerId); if (!ar || !swipe) return;
    /* 在畫面上快速左右滑＝換下一款（跟 IG 一樣），慢慢拖＝移動襪子 */
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    if (t === 'pointerup' && e.timeStamp - swipe.t < 320 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.8) { ar.x = swipe.ax; ar.y = swipe.ay; ar.onSwipe(dx < 0 ? 1 : -1); paint(); }
    else if (t === 'pointerup' && e.timeStamp - swipe.t < 350 && Math.hypot(dx, dy) < 10 && ar.mode === 0) tryon.tap(e.clientX, e.clientY);   // 點一下腳：指定要穿在哪裡
    swipe = null;
  }));
  el.addEventListener('wheel', e => { if (ar) { e.preventDefault(); setFit(fitK * Math.exp(-e.deltaY * 0.0012)); } }, { passive: false });
  const tryon = {
    async enter(h, video, { onSwipe, onState, onSize }) {
      poseOf ||= (await import('./sock-track.js')).pose;
      spin = false; vel = 0; host = h; h.append(bg, el); ro.observe(h); pts.clear();
      ar = { x: 0, y: 0, roll: 0, mode: 0, feet: [], video, onSwipe, onState, onSize }; setFit(1); glow.at = 0; rig.visible = false; arRoot.visible = true; studio.forEach(o => { o.visible = false; }); fit();
    },
    /* 相機開好之後才開始找腳；載入失敗就維持手動 */
    track() {
      const mine = ++life;
      /* 一個接一個：上一次還沒關完就不開新的 */
      busy = busy.catch(() => {}).then(async () => {
        if (mine !== life || !ar) return;
        const { startTracker } = await import('./sock-track.js');
        const t = await startTracker({ THREE, video: ar.video, view: () => ar && view(), onFrame, onFeet: (f, light) => {
          if (!ar) return; const was = ar.feet.length; if (f.length) relight(light); ar.feet = f; if (!!was !== !!f.length) ar.onState(f.length > 0);
          if ((f.length || was) && ar.mode === 0) draw();   // 馬上畫，跟剛換上的那一格畫面一起出現
        } });
        if (mine !== life || !ar) await t.stop(); else tracker = t;
      });
      return busy;
    },
    leave() {
      life++; const t = tracker; tracker = null; if (t) busy = t.stop(); ar = null; rig.visible = true; arRoot.visible = false; studio.forEach(o => { o.visible = true; });
      clearTimeout(beat); bg.hidden = true; bg.remove(); ro.unobserve(host); host = stage; stage.append(el); fit();
    },
    get mode() { return ar.mode; },
    turn() { ar.mode = (ar.mode + 1) % 3; Object.assign(ar, { x: 0, y: 0, roll: 0 }); paint(); return ar.mode; },
    size: setFit,
    tap(x, y) { const r = el.getBoundingClientRect(), w = ar.video.videoWidth, h = ar.video.videoHeight, k = Math.max(r.width / w, r.height / h); return !!tracker?.tap((x - r.left - r.width / 2) / k + w / 2, (y - r.top - r.height / 2) / k + h / 2); },
    get found() { return ar.feet.length > 0; },
    /* 相機畫面（裁成跟螢幕一樣）＋襪子 → 一張 JPG */
    shot(video) {
      const src = bg.hidden ? video : bg, vw = video.videoWidth, vh = video.videoHeight;
      const c = document.createElement('canvas'), W = c.width = el.width, H = c.height = el.height, x = c.getContext('2d');
      const k = Math.max(W / vw, H / vh), sw = vw * k, sh = vh * k;
      x.drawImage(src, (W - sw) / 2, (H - sh) / 2, sw, sh); draw(); x.drawImage(el, 0, 0);
      return new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
    },
  };
  return { show, paint, fit, tryon };
}

if (box && webglOK()) {
  const tog = box.querySelector('.mc-3d'), label = tog.querySelector('span');
  let app = null;
  const mode = on => {
    box.classList.toggle('is-3d', on); label.textContent = on ? '看照片' : '3D 轉著看';
    if (!on) box.querySelectorAll('[data-sock]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  };
  async function open(kind) {
    tog.disabled = true; if (!app) label.textContent = '載入中…';
    try {
      app ||= start(kind); const a = await app; mode(true); a.fit(); await a.show(kind);
    } catch (_) { app = null; mode(false); label.textContent = '3D 載入失敗，再試一次'; }
    tog.disabled = false;
  }
  tog.hidden = false;
  tog.addEventListener('click', () => (box.classList.contains('is-3d') ? mode(false) : open('water')));
  box.querySelectorAll('[data-sock]').forEach(b => { b.disabled = false; b.addEventListener('click', () => open(b.dataset.sock)); });

  /* 試穿相機 */
  const btn = document.querySelector('.mc-try'), dlg = document.querySelector('.mc-ar');
  if (btn && dlg && dlg.showModal && navigator.mediaDevices?.getUserMedia) {
    const $ = q => dlg.querySelector(q), video = $('video'), msg = $('.mc-ar-msg'), tip = $('.mc-ar-tip'), name = $('.mc-ar-name'), rail = $('.mc-ar-rail'), done = $('.mc-ar-done'), size = $('.mc-ar-size input');
    const items = [...rail.querySelectorAll('[data-try]')], TIPS = ['低頭拍腳，或點一下腳', '把腳對進襪子裡', '把腳對進襪子裡'];
    let stream = null, on = false, token = 0, cur = 'water', file = null, url = '';
    const say = t => { msg.textContent = t; msg.hidden = !t; };
    const hint = t => { if (!stream) t = ''; tip.textContent = t; tip.hidden = !t; };
    const stop = () => { token++; stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; };
    const again = () => { done.hidden = true; file = null; if (url) URL.revokeObjectURL(url); url = ''; };
    async function choose(k) {
      cur = k;
      items.forEach(b => { const me = b.dataset.try === k; b.setAttribute('aria-pressed', String(me)); b.setAttribute('aria-label', me ? `拍照（${b.title}）` : b.title); if (me) name.textContent = b.title; });
      if (on) await (await app).show(k);
    }
    const center = (b, smoothly) => rail.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - rail.clientWidth / 2, behavior: smoothly && !reduceMotion() ? 'smooth' : 'instant' });
    const go = d => { const b = items[items.findIndex(i => i.dataset.try === cur) + d]; if (b) center(b, true); };
    /* 滑到中間的那一款就是現在穿的 */
    rail.addEventListener('scroll', () => {
      const mid = rail.scrollLeft + rail.clientWidth / 2, off = b => Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid);
      const b = items.reduce((a, c) => (off(c) < off(a) ? c : a)); if (b.dataset.try !== cur) choose(b.dataset.try);
    }, { passive: true });
    async function shoot() {
      if (!on) return; if (!video.videoWidth) { say('請先允許使用相機。'); return; }
      const blob = await (await app).tryon.shot(video); again();
      file = new File([blob], '中壢教會紀念襪試穿.jpg', { type: 'image/jpeg' }); url = URL.createObjectURL(blob); const im = $('.mc-ar-done img'); im.src = url; await im.decode().catch(() => {}); if (!file) return; done.hidden = false; $('.mc-ar-save').focus();
    }
    items.forEach(b => b.addEventListener('click', () => (b.dataset.try === cur ? shoot() : center(b, true))));
    addEventListener('resize', () => { if (dlg.open) center(items.find(b => b.dataset.try === cur)); });
    async function camera() {
      stop(); const mine = token; say('正在開啟相機…');
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
        if (mine !== token || !dlg.open) { s.getTracks().forEach(t => t.stop()); return false; }
        stream = s; video.srcObject = s; await video.play(); say(''); return true;
      } catch (_) { if (mine === token) say('相機沒有開啟，請允許這個網站使用相機，再重新打開。'); return false; }
    }
    btn.hidden = false;
    btn.addEventListener('click', async () => {
      const now = box.querySelector('[data-sock][aria-pressed="true"]')?.dataset.sock || 'water';
      dlg.showModal(); hint(''); choose(now); center(items.find(b => b.dataset.try === now));
      const ready = camera();
      try {
        app ||= start(now); const a = await app; await a.show(now); if (!dlg.open) return;
        await a.tryon.enter(dlg.querySelector('.mc-ar-view'), video, { onSwipe: go, onState: f => { if (a.tryon.mode === 0) hint(f ? '' : TIPS[0]); }, onSize: k => { size.value = Math.round(k * 100); } }); on = true;
        if (cur !== now) a.show(cur);
        if (await ready && dlg.open) { hint(TIPS[a.tryon.mode]); a.tryon.track().catch(() => { if (dlg.open) hint(TIPS[1]); }); }
      } catch (_) { app = null; say('載入失敗，請關閉後再試一次。'); }
    });
    dlg.addEventListener('close', async () => {
      stop(); say(''); hint(''); again();
      if (on) { on = false; const a = await app; a.tryon.leave(); if (!box.classList.contains('is-3d')) mode(false); }
    });
    size.addEventListener('input', async () => { if (on) (await app).tryon.size(size.value / 100); });
    $('.mc-ar-x').addEventListener('click', () => dlg.close());
    $('.mc-ar-turn').addEventListener('click', async () => { if (!on) return; const t = (await app).tryon, m = t.turn(); hint(m === 0 && t.found ? '' : TIPS[m]); });
    $('.mc-ar-again').addEventListener('click', again);
    $('.mc-ar-save').addEventListener('click', async () => {
      if (!file) return;
      if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files: [file] }); } catch (_) { /* 使用者取消 */ } return; }
      const a = document.createElement('a'); a.href = url; a.download = file.name; a.click();
    });
  }
}
