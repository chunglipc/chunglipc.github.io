/* 紀念襪試穿：從鏡頭畫面找到腳，算出腳的位置和角度（全部在使用者自己的裝置上算，不上傳畫面）
   1. 認腳：WebAR.rocks.hand（MIT 授權，js/webar/LICENSE），光腳、穿襪子、穿鞋都可以，
      但只認得「從上往下拍、腳尖朝畫面上方」的腳，所以先把畫面裁好、轉正再給它看，裁的範圍跟著腳走
   2. 跟腳：比對前後兩格畫面裡腳上的紋理（flow），手機或腳移動時立刻跟上；認腳的結果只用來慢慢校正，
      一時認不到也能撐一下
   3. 切輪廓：MediaPipe 互動切割（Apache 2.0，js/webar/magic_touch.tflite）切出腳的實際外形，
      沿著腳的中線量左右邊，sock3d.js 再把襪子變形貼上去；認不到時點一下腳也能直接切
   4. 畫面和襪子用同一格：onFrame 先畫這一格的畫面，算完 onFeet 才畫襪子，動再快也不會慢半拍 */
/* 模型認的 9 個點（腳踝前後內外、腳跟內外、三個腳趾根部），換成 sock3d.js 襪子的座標：x 腳尖、y 往上、z 右腳外側 */
const toSock = ([x, y, z]) => [y * 1.06 + 0.318, z * 1.06 + 0.24, x * 1.06];
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
/* 焦距（像素）：手機主鏡頭長邊視角約 65 度 */
export const focal = v => Math.max(v.videoWidth, v.videoHeight) / 2 / 0.637;

/* 前後兩格畫面的比對：給一群點，找出整群一起平移、旋轉、縮放了多少（Lucas–Kanade，由粗到細三層） */
function makeFlow() {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
  let A = null, B = null, rgba = null, k = 1, ready = 0;
  const make = (w, h) => [0, 1, 2].map(l => ({ w: w >> l, h: h >> l, g: new Float32Array((w >> l) * (h >> l)) }));
  function grab(video) {
    const vw = video.videoWidth, vh = video.videoHeight; k = 320 / Math.max(vw, vh);
    const w = Math.round(vw * k / 4) * 4, h = Math.round(vh * k / 4) * 4;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; A = make(w, h); B = make(w, h); ready = 0; }
    x.drawImage(video, 0, 0, w, h); rgba = x.getImageData(0, 0, w, h).data; [A, B] = [B, A]; ready++;
    const g = B[0].g; for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = rgba[j] * 0.3 + rgba[j + 1] * 0.59 + rgba[j + 2] * 0.11;
    for (let l = 1; l < 3; l++) { const s = B[l - 1], d = B[l]; for (let y = 0, i = 0; y < d.h; y++) for (let X = 0, j = 2 * y * s.w; X < d.w; X++, i++, j += 2) d.g[i] = (s.g[j] + s.g[j + 1] + s.g[j + s.w] + s.g[j + s.w + 1]) / 4; }
  }
  const at = (L, px, py) => { const X = px | 0, Y = py | 0, a = px - X, b = py - Y, i = Y * L.w + X, g = L.g; return (g[i] * (1 - a) + g[i + 1] * a) * (1 - b) + (g[i + L.w] * (1 - a) + g[i + L.w + 1] * a) * b; };
  /* p：影片像素 [x, y]…；回傳 { a, b, dx, dy, cx, cy, ncc }：新位置 = 中心 + (1+a, b 旋轉縮放)×(點−中心) + d */
  function follow(p, init) {
    if (ready < 2) return null;
    const n = p.length; let cx = 0, cy = 0; for (const q of p) { cx += q[0] / n; cy += q[1] / n; }
    let a = 0, b = 0, dx = init ? init[0] : 0, dy = init ? init[1] : 0, ncc = 0;
    for (let l = 2; l >= 0; l--) {
      const s = k / (1 << l), P = A[l], Q = B[l], ok = (u, v, L) => u > 1.5 && v > 1.5 && u < L.w - 2.5 && v < L.h - 2.5, rows = [];
      for (const q of p) {
        const u = q[0] * s - 0.5, v = q[1] * s - 0.5; if (!ok(u, v, P)) continue;
        const gx = (at(P, u + 1, v) - at(P, u - 1, v)) / 2, gy = (at(P, u, v + 1) - at(P, u, v - 1)) / 2, X = (q[0] - cx) * s, Y = (q[1] - cy) * s;
        rows.push([at(P, u, v), X, Y, [gx, gy, gx * X + gy * Y, gy * X - gx * Y]]);
      }
      if (rows.length < 30) { if (l) continue; return null; }
      const m = [0, 0, 0, 0]; for (const r of rows) for (let i = 0; i < 4; i++) m[i] += r[3][i] / rows.length;
      for (const r of rows) for (let i = 0; i < 4; i++) r[3][i] -= m[i];          // 扣掉平均：整體變亮變暗不受影響
      for (let it = 0; it < 8; it++) {
        const H = [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0]), E = []; let se = 0, cnt = 0;
        for (const r of rows) { const u = cx * s - 0.5 + (1 + a) * r[1] - b * r[2] + dx * s, v = cy * s - 0.5 + b * r[1] + (1 + a) * r[2] + dy * s, e = ok(u, v, Q) ? at(Q, u, v) - r[0] : NaN; E.push(e); if (e === e) { se += e; cnt++; } }
        if (cnt < 25) return null; se /= cnt;
        let sd = 0; for (const e of E) if (e === e) sd += Math.abs(e - se); sd = Math.max(1.5, sd / cnt * 1.5);
        rows.forEach((r, i) => { let e = E[i]; if (e !== e) return; e -= se; const w = Math.abs(e) > sd ? sd / Math.abs(e) : 1, J = r[3]; for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) H[i][j] += w * J[i] * J[j]; H[i][4] -= w * J[i] * e; } });
        for (let i = 0; i < 4; i++) H[i][i] = H[i][i] * 1.01 + 1e-3;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (j !== i) { const f = H[j][i] / H[i][i]; for (let q = i; q < 5; q++) H[j][q] -= f * H[i][q]; }
        const d = H.map((r, i) => r[4] / r[i]); if (d.some(v => !isFinite(v))) return null;
        dx += d[0] / s; dy += d[1] / s; a += d[2]; b += d[3];
        if (Math.hypot(d[0], d[1]) < 0.02) break;
      }
      if (!l) {   // 對得像不像
        let st = 0, sq = 0, n2 = 0; const v = []; for (const r of rows) { const u = cx * s - 0.5 + (1 + a) * r[1] - b * r[2] + dx * s, w = cy * s - 0.5 + b * r[1] + (1 + a) * r[2] + dy * s; if (ok(u, w, Q)) { const q = at(Q, u, w); v.push([r[0], q]); st += r[0]; sq += q; n2++; } }
        if (n2 < rows.length * 0.6) return null; st /= n2; sq /= n2; let ab = 0, aa = 0, bb = 0; for (const [e, f] of v) { ab += (e - st) * (f - sq); aa += (e - st) ** 2; bb += (f - sq) ** 2; }
        ncc = ab / Math.sqrt(aa * bb + 1e-6);
      }
    }
    return Math.abs(a) < 0.25 && Math.abs(b) < 0.3 ? { a, b, dx, dy, cx, cy, ncc } : null;
  }
  /* 現場光線：整體亮度與色調，加上腳面左右、上下的明暗差（推算光從哪邊來） */
  function light(grid) {
    const w = c.width, h = c.height; let r = 0, g = 0, b = 0, n = 0;
    for (let y = 4; y < h; y += 9) for (let X = 4; X < w; X += 9) { const i = (y * w + X) * 4; r += rgba[i]; g += rgba[i + 1]; b += rgba[i + 2]; n++; }
    r /= n * 255; g /= n * 255; b /= n * 255; const Y = r * 0.3 + g * 0.59 + b * 0.11; let s = 0, su = 0, sv = 0, uu = 0, vv = 0, m = 0;
    for (const [x, y, u, v] of grid) { const X = Math.round(x * k), Z = Math.round(y * k); if (X < 0 || Z < 0 || X >= w || Z >= h) continue; const l = B[1].g[(Z >> 1) * B[1].w + (X >> 1)] / 255; s += l; su += l * u; sv += l * v; uu += u * u; vv += v * v; m++; }
    return { Y, rgb: [r / Y, g / Y, b / Y], x: m ? su / uu / Math.max(0.15, s / m) : 0, y: m ? sv / vv / Math.max(0.15, s / m) : 0 };
  }
  return { grab, follow, light, get small() { return rgba && { data: rgba, w: c.width, h: c.height, k }; } };
}

/* 從切出來的輪廓量腳：沿著中線一段一段量左右邊。回傳 { W, P, L, R }，像素：
   W 前腳掌半寬；P 從腳尖往小腿每隔 W×STEP 一點 [x, y]；L、R 該處左邊、右邊的寬（腳尖朝上看的左右） */
export const COUNT = 44, STEP = 0.25;
function outline(m, S, kx, ky, wall, most = 1e9) {
  /* wall：另一隻腳的那一邊不算，兩腳靠在一起時才分得開 */
  const on = (x, y) => { if (wall && (x - wall[0]) * wall[2] + (y - wall[1]) * wall[3] > 0) return false; x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] > 0.5; }, MAX = S * 0.3;
  const edge = (x, y, nx, ny, max) => { let last = 0, gap = 0; for (let d = 1; d <= max; d++) { if (on(x + nx * d, y + ny * d)) { last = d; gap = 0; } else if (++gap > 3) break; } return last; };
  for (let r = 0; r < 40 && !on(kx, ky); r += 4) for (let a = 0; a < 8; a++) { const X = kx + r * Math.cos(a * 0.785), Y = ky + r * Math.sin(a * 0.785); if (on(X, Y)) { kx = X; ky = Y; break; } }
  if (!on(kx, ky)) return null;
  let x = kx, y = ky, dx = 0, dy = -1, W = 1;
  const mid = (X, Y) => { const r = edge(X, Y, -dy, dx, MAX), l = edge(X, Y, dy, -dx, MAX); return [X - dy * (r - l) / 2, Y + dx * (r - l) / 2, (r + l) / 2]; };
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) [x, y, W] = mid(x, y); if (W < 5) return null;
    const c = [-1, -0.5, 0.5, 1].map(t => [x + dx * W * t, y + dy * W * t]).filter(p => on(...p)).map(p => mid(...p));
    if (c.length > 2) { const a = c[0], b = c[c.length - 1], X = b[0] - a[0], Y = b[1] - a[1], n = Math.hypot(X, Y); if (n > W * 0.5 && Y < 0) { dx = X / n; dy = Y / n; } }
  }
  const h = 3;
  const walk = sg => {   // 沿中線往腳尖（1）或往小腿（-1）走
    let X = x, Y = y, ux = dx, uy = dy, top = W; const out = [];
    for (let i = 0; i < 400; i++) {
      X += ux * h * sg; Y += uy * h * sg; if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) { out.end = 'edge'; break; }
      const r = edge(X, Y, -uy, ux, MAX), l = edge(X, Y, uy, -ux, MAX), w = (r + l) / 2; if (w < 2) { out.end = 'tip'; break; }
      if (sg < 0 && out.length > 8 && (w > top * 1.5 || w < top * 0.35)) break;
      top = sg > 0 ? Math.max(top, w) : top * 0.9 + w * 0.1;
      if (sg < 0 || w > top * 0.85) {
        const c = Math.max(-1.2, Math.min(1.2, (r - l) / 2 * 0.5)); X -= uy * c; Y += ux * c;
        const q = out[out.length - 8]; if (q) { const a = (X - q[0]) * sg, b = (Y - q[1]) * sg, n = Math.hypot(a, b); ux = ux * 0.8 + a / n * 0.2; uy = uy * 0.8 + b / n * 0.2; const e = Math.hypot(ux, uy); ux /= e; uy /= e; }
      }
      out.push([X, Y, w]);
    }
    return out;
  };
  const up = walk(1), down = walk(-1); if (up.end !== 'tip' || up.length + down.length < 12) return null;
  const path = [...up.reverse(), [x, y, W], ...down];
  /* 前腳掌：從腳尖往後，第一個寬度不再增加的地方 */
  let F = 0; for (let n = 0; n < path.length; n++) { F = Math.max(F, path[n][2]); if (n * h < 0.8 * F) continue; let g = 0; for (let j = n; j < path.length && (j - n) * h < 0.8 * F; j++) g = Math.max(g, path[j][2]); if (g < F * 1.05 || n * h >= 2.2 * F) break; }
  if (F < S * 0.025 || F > S * 0.28 || F > most * 1.6) return null; F = Math.min(F, most);   // most：另一隻腳的大小，兩隻應該差不多
  /* 腳趾那一段中線拉直（大拇趾比較長，中線會歪），再找到最前面 */
  const len = path.length - 1, A = path[Math.min(len, Math.round(1.2 * F / h))], B = path[Math.min(len, Math.round(2.6 * F / h))];
  let tx = A[0] - B[0], ty = A[1] - B[1]; const tn = Math.hypot(tx, ty); if (tn < F * 0.5) return null; tx /= tn; ty /= tn;
  const any = (X, Y, max) => { let lo = 1e9, hi = -1e9; for (let d = -max; d <= max; d++) if (on(X - ty * d, Y + tx * d)) { if (d < lo) lo = d; hi = d; } return hi >= lo ? [lo, hi] : null; };
  let T = 0; while (T < 3 * F && any(A[0] + tx * (T + 1), A[1] + ty * (T + 1), 1.1 * F)) T++;
  const line = [[A[0] + tx * T, A[1] + ty * T], ...path.slice(path.indexOf(A))], P = [], L = [], R = [], d = F * STEP;
  for (let t = 0; t < 30; t++) for (let q = 6; q < line.length - 1; q++) { line[q][0] = (line[q - 1][0] + 2 * line[q][0] + line[q + 1][0]) / 4; line[q][1] = (line[q - 1][1] + 2 * line[q][1] + line[q + 1][1]) / 4; }   // 中線順一點
  let i = 0, left = 0; const last = line.length - 1, back = line[Math.max(0, last - 12)], ex = line[last][0] - back[0], ey = line[last][1] - back[1], en = Math.hypot(ex, ey) || 1;
  for (let n = 0; n < COUNT; n++) {
    let want = n ? d : 0, [X, Y] = n ? P[n - 1] : line[0];
    while (want > 0 && i < last) { const q = line[i + 1], g = Math.hypot(q[0] - X, q[1] - Y); if (g > want) { X += (q[0] - X) * want / g; Y += (q[1] - Y) * want / g; want = 0; } else { want -= g; X = q[0]; Y = q[1]; i++; } }
    if (want > 0) { X += ex / en * want; Y += ey / en * want; if (!left) left = n; }
    P.push([X, Y]);
  }
  if (left && left < 9) return null;
  for (let n = 0; n < COUNT; n++) {
    const a = P[Math.max(0, n - 1)], b = P[Math.min(COUNT - 1, n + 1)], g = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [X, Y] = P[n], RX = (b[1] - a[1]) / g, RY = (a[0] - b[0]) / g, cap = F * (n < 13 ? 1.35 : 1.35 + (n - 13) * 0.05);
    let l, r;
    if (left && n >= left - 1) { l = L[n - 1]; r = R[n - 1]; }
    else if (n * STEP < 1.2) { const q = any(X, Y, Math.round(1.25 * F)); l = q ? Math.max(0, -q[0]) : 0; r = q ? Math.max(0, q[1]) : 0; }
    else { l = edge(X, Y, -RX, -RY, cap); r = edge(X, Y, RX, RY, cap); }
    L.push(l); R.push(r);
  }
  /* 像不像一隻腳：切得夠不夠確定（sure）、腳尖圓不圓（tip）、左右有沒有真的邊（open 越少越好） */
  let sure = 0, cnt = 0, open = 0;
  for (let n = 2; n < Math.min(13, left || 13); n++) {
    const a = P[n - 1], b = P[n + 1], g = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, rx = (b[1] - a[1]) / g, ry = (a[0] - b[0]) / g;
    for (let j = -3; j <= 3; j++) { const w = (j < 0 ? L[n] : R[n]) * j * 0.28, X = Math.round(P[n][0] + rx * w), Y = Math.round(P[n][1] + ry * w); if (X >= 0 && Y >= 0 && X < S && Y < S) { sure += m[Y * S + X]; cnt++; } }
    if (L[n] > 1.3 * F) open++; if (R[n] > 1.3 * F) open++;
  }
  const lean = Math.abs(Math.atan2(P[0][0] - P[9][0], P[9][1] - P[0][1]));   // 跟畫面上方差幾度
  const info = { lean, sure: sure / Math.max(1, cnt), open, tip: (L[1] + R[1]) / 2 / F };
  const soft = a => { for (let t = 0; t < 3; t++) a = a.map((v, n) => (n < 3 || n > COUNT - 2 ? v : (a[n - 1] + 2 * v + a[n + 1]) / 4)); return a; };
  return { W: F, P, L: soft(L), R: soft(R), info };
}
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
async function loadSeg() {
  const V = await import(`${MP}/vision_bundle.mjs`), fs = await V.FilesetResolver.forVisionTasks(`${MP}/wasm`);
  const make = delegate => V.InteractiveSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: 'js/webar/magic_touch.tflite', delegate }, outputCategoryMask: false, outputConfidenceMasks: true });
  return make('GPU').catch(() => make('CPU'));
}

export async function startTracker({ THREE, video, view, onFrame, onFeet }) {
  if (!window.WEBARROCKSHAND) await script('js/webar/WebARRocksHand.js');
  const W = window.WEBARROCKSHAND, V3 = THREE.Vector3, Q4 = THREE.Quaternion, canvas = document.createElement('canvas');
  canvas.width = canvas.height = 448;
  /* 給模型看的畫面：從影片裁一塊正方形（中心 x y、邊長 s、轉角 a，都是影片像素） */
  const src = document.createElement('canvas'), sx = src.getContext('2d', { alpha: false }), N = src.width = src.height = 448;
  const flow = makeFlow(), crop = { x: 0, y: 0, s: 0, a: 0 }; let cut = { ...crop }, clock = 1, lastT = -1, fresh = false, frame = 0;
  let pts = null, tracks = [], dead = false;
  const v = new V3(), dq = new Q4(), Z = new V3(0, 0, 1), C = new V3(0.39, 0.25, 0);
  /* 腳面上的取樣點，用來比對前後兩格 */
  const SKIN = []; for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) { const x = -0.12 + i * 0.066, z = (j - 4) * 0.04 * (x > 0.5 ? 1.05 : 0.85); SKIN.push(new V3(x, x < 0.22 ? 0.36 : 0.36 - (x - 0.22) * 0.36, z)); }

  /* 9 個點在畫面上的位置 → 腳在鏡頭前的位置與方向（逐步逼近，讓誤差最小） */
  const errs = (obj, img, q, t, out) => {
    let s = 0;
    for (let i = 0; i < 9; i++) { v.copy(obj[i]).applyQuaternion(q).add(t); const d = Math.max(0.05, -v.z), a = v.x / d - img[i][0], b = v.y / d - img[i][1]; if (out) { out[2 * i] = a; out[2 * i + 1] = b; } s += a * a + b * b; }
    return s;
  };
  const step = (q, t, d) => { const a = new V3(d[0], d[1], d[2]), n = a.length(); dq.setFromAxisAngle(n ? a.divideScalar(n) : a.set(1, 0, 0), n); return [dq.clone().multiply(q), t.clone().add(new V3(d[3], d[4], d[5]))]; };
  function solve(obj, img, q, t, loops) {
    let lam = 1e-3, e = errs(obj, img, q, t); const r0 = [], r1 = [];
    for (let n = 0; n < loops; n++) {
      errs(obj, img, q, t, r0); const J = [];
      for (let k = 0; k < 6; k++) { const d = [0, 0, 0, 0, 0, 0]; d[k] = 1e-4; const [a, b] = step(q, t, d); errs(obj, img, a, b, r1); J.push(r1.map((x, i) => (x - r0[i]) / 1e-4)); }
      const M = J.map((a, i) => [...J.map((b, j) => a.reduce((s, x, c) => s + x * b[c], 0) * (i === j ? 1 + lam : 1) + (i === j ? 1e-9 : 0)), -a.reduce((s, x, c) => s + x * r0[c], 0)]);
      for (let i = 0; i < 6; i++) { let m = i; for (let j = i + 1; j < 6; j++) if (Math.abs(M[j][i]) > Math.abs(M[m][i])) m = j; [M[i], M[m]] = [M[m], M[i]]; for (let j = 0; j < 6; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = i; k < 7; k++) M[j][k] -= f * M[i][k]; } }
      const d = M.map((row, i) => row[6] / row[i]); if (d.some(x => !isFinite(x))) break;
      const [a, b] = step(q, t, d), e2 = errs(obj, img, a, b);
      if (e2 < e) { const done = e - e2 < e * 1e-4; q = a; t = b; e = e2; lam *= 0.3; if (done) break; } else { lam *= 6; if (lam > 1e6) break; }
    }
    return { q, t, e };
  }
  const half = () => [video.videoWidth / 2, video.videoHeight / 2, focal(video)];
  const px = (p, q, t) => { const [w, h, f] = half(); v.copy(p).applyQuaternion(q).add(t); const d = Math.max(0.05, -v.z); return [w + v.x / d * f, h - v.y / d * f]; };
  const measure = T => {
    if (T.shape) { const p = T.shape.P[9]; T.c = [p[0], p[1]]; T.len = T.shape.W * 4.8; T.key = [T.shape.P[7][0], T.shape.P[7][1]]; return; }
    const a = px(C.clone().setX(0.9), T.q, T.t), b = px(C.clone().setX(-0.12), T.q, T.t); T.c = px(C, T.q, T.t); T.len = Math.hypot(a[0] - b[0], a[1] - b[1]); };

  /* 沒認到腳時輪流找的範圍：[邊長倍數, 上下偏移, 轉角, 搜尋框大小, 幾層]。先找中間小的，兩腳併攏才不會被當成一隻大腳 */
  const SCAN = [[1, 0, 0, 0.5, 1], [1, 0, 0, 0.35, 1], [1, 0.3, 0, 0.5, 1], [1, 0, 0, 0.7, 1], [1, -0.3, 0, 0.5, 1], [1, 0, 0.6, 0.5, 1], [1.4, 0, 0, 0.55, 1], [1, 0, -0.6, 0.5, 1], [1, 0, 0, 0.8, 2]];
  let turn = 0, since = 0, bad = 0, stray = 0;
  const scan = () => { const [k, y, a] = SCAN[turn], s = Math.min(video.videoWidth, video.videoHeight) * k; Object.assign(crop, { x: video.videoWidth / 2, y: video.videoHeight / 2 + y * s, s, a }); };
  const next = t => { since = t; bad = 0; turn = (turn + 1) % SCAN.length; W.set_scanSettings({ scale0Factor: SCAN[turn][3], nScaleLevels: SCAN[turn][4] }); };

  /* 輪廓裡的取樣點，用來比對前後兩格 */
  const right = (P, n) => { const a = P[Math.max(0, n - 1)], b = P[Math.min(P.length - 1, n + 1)], g = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / g, (a[0] - b[0]) / g]; };
  const grid = S => { const o = []; for (let n = 2; n < 14; n++) { const [x, y] = S.P[n], [rx, ry] = right(S.P, n); for (let j = -3; j <= 3; j++) { const w = (j < 0 ? S.L[n] : S.R[n]) * j * 0.27; o.push([x + rx * w, y + ry * w, j / 3, (8 - n) / 6]); } } return o; };
  const inside = S => { const o = []; for (let n = 1; n < 17; n++) { const [x, y] = S.P[n], [rx, ry] = right(S.P, n); for (let j = -3; j <= 3; j++) { const w = (j < 0 ? S.L[n] : S.R[n]) * j * 0.27; o.push([x + rx * w, y + ry * w]); } } return o; };

  /* 切輪廓：一次切一隻腳，輪流更新；跟上一次差太多的先不理，連續好幾次都一樣才換 */
  let seg = null, segAt = 0, pairAt = 0, tries = 0, cost = 20; loadSeg().then(s => { if (dead) s.close(); else seg = s; }).catch(() => {});
  const toCut = p => { const k = N / cut.s, ca = Math.cos(cut.a), sa = Math.sin(cut.a), x = p[0] - cut.x, y = p[1] - cut.y; return [N / 2 + k * (ca * x + sa * y), N / 2 + k * (ca * y - sa * x)]; };
  const fromCut = ([x, y]) => { const b = cut.s / N, X = (x - N / 2) * b, Y = (y - N / 2) * b, ca = Math.cos(cut.a), sa = Math.sin(cut.a); return [cut.x + ca * X - sa * Y, cut.y + sa * X + ca * Y]; };
  /* 從影片上的一點切出輪廓；other 是另一隻腳，以兩腳中間為界 */
  function slice(at, other) {
    const [kx, ky] = toCut(at); let o = null, wall = null; if (kx < 4 || ky < 4 || kx > N - 4 || ky > N - 4) return null;
    if (other) { const b = toCut(other.P[6]), g = Math.hypot(b[0] - kx, b[1] - ky); if (g < 6) return null; wall = [(kx + b[0]) / 2, (ky + b[1]) / 2, (b[0] - kx) / g, (b[1] - ky) / g]; }
    const t0 = performance.now(), r = seg.segment(src, { keypoint: { x: kx / N, y: ky / N } }), m = r.confidenceMasks.at(-1); if (m.width === N) o = outline(m.getAsFloat32Array(), N, kx, ky, wall, other?.W ? other.W * 1.2 * N / cut.s : 1e9); r.close(); segAt = performance.now(); cost += (segAt - t0 - cost) * 0.2;
    if (o) { const k = cut.s / N; o.W *= k; o.L = o.L.map(v => v * k); o.R = o.R.map(v => v * k); o.P = o.P.map(fromCut); } return o;
  }
  /* 輪廓裡的顏色分布，兩隻腳應該差不多 */
  const hue = S => { const { data, w, h, k } = flow.small, H = new Float32Array(64), p = inside(S).slice(7, 56); let n = 0; for (const [x, y] of p) { const X = Math.round(x * k), Y = Math.round(y * k); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = (Y * w + X) * 4; H[(data[i] >> 6) * 16 + (data[i + 1] >> 6) * 4 + (data[i + 2] >> 6)]++; n++; } return H.map(v => v / Math.max(1, n)); };
  const alike = (a, b) => { const A = hue(a), B = hue(b); let s = 0; for (let i = 0; i < 64; i++) s += Math.min(A[i], B[i]); return s; };
  const real = o => o.info.sure > 0.86 && o.info.tip < 0.87 && o.info.open < 5 && o.info.lean < 0.9;
  const sharp = o => o.info.sure > 0.92 && o.info.lean < 0.75 && o.info.tip > 0.2 && o.info.tip < 0.8 && !o.info.open && o.W > 0.03 * Math.min(video.videoWidth, video.videoHeight) && o.W < 0.24 * Math.min(video.videoWidth, video.videoHeight);
  const gap = (a, b) => Math.hypot(a.P[6][0] - b.P[6][0], a.P[6][1] - b.P[6][1]) / Math.min(a.W, b.W);
  /* 兩隻都有了，在左邊的就是左腳 */
  const sides = () => { const [a, b] = tracks.filter(T => T.shape); if (!b) return; const [rx, ry] = right(a.shape.P, 7), d = (b.shape.P[6][0] - a.shape.P[6][0]) * rx + (b.shape.P[6][1] - a.shape.P[6][1]) * ry; a.side = d < 0; b.side = d >= 0; };
  const fresher = (side, shape, t, q) => { const T = { side, q, t: new V3(0, 0, -3), rq: q.clone(), rt: new V3(0, 0, -3), ok: 30, miss: 0, flip: 0, nn: t, shape, cuts: 1, cutAt: t, v: null }; measure(T); return T; };
  const level = (a, b) => Math.hypot(a.P[0][0] - b.P[0][0], a.P[0][1] - b.P[0][1]) / a.W;
  /* 還沒認到腳：看看畫面上那雙襪子框的位置是不是剛好有一雙腳（兩隻都要像腳，而且彼此相像） */
  let seekAt = 0, seeks = 0;
  function seek(t) {
    if (t - seekAt < (tracks.some(T => T.shape) ? 800 : 230) || (cut.a && !tracks.length)) return false; seekAt = t; const { k, guide: [gx, gy] } = view(), w = video.videoWidth / 2, h = video.videoHeight / 2, [f, e] = [[1, 1], [0.7, 0.8], [1.7, 1], [0.45, 0.8], [1.2, 0.5], [0.7, 1.5], [1.7, 0.2], [1, 0.1]][seeks++ % 8];
    const a = [w - gx * f / k, h - gy * e / k], b = [w + gx * f / k, h - gy * e / k], A = slice(a, { P: { 6: b } }); if (!A || !sharp(A)) return true;
    const B = slice(b, { P: { 6: a } }); if (!B || !sharp(B) || A.W / B.W > 1.35 || B.W / A.W > 1.35 || level(A, B) > 6 || gap(A, B) < 1.3 || alike(A, B) < 0.5) return true;
    const K = tracks.find(T => T.shape); if (K && K.cuts > 3 && ![A, B].some(o => gap(o, K.shape) < 0.8 && o.W < K.shape.W * 1.35 && o.W > K.shape.W * 0.6)) return true;   // 已經跟著一隻：新的一雙要包含它
    const q = new Q4().setFromRotationMatrix(pose(THREE, 0.5)); tracks = [fresher(false, A, t, q), fresher(true, B, t, q.clone())]; sides(); return true;
  }
  const copy = S => ({ ...S, P: S.P.map(p => [...p]), L: [...S.L], R: [...S.R] });
  /* 最近幾次輪廓的中間值：偶爾一次切歪了不會跳 */
  const mid = a => { a.sort((x, y) => x - y); const n = a.length >> 1; return a.length % 2 ? a[n] : (a[n - 1] + a[n]) / 2; };
  const middle = H => ({ W: mid(H.map(S => S.W)), P: H[0].P.map((_, n) => [mid(H.map(S => S.P[n][0])), mid(H.map(S => S.P[n][1]))]), L: H[0].L.map((_, n) => mid(H.map(S => S.L[n]))), R: H[0].R.map((_, n) => mid(H.map(S => S.R[n]))) });
  const ease = (S, G, g) => { const mix = (a, b) => a + (b - a) * g; S.W = mix(S.W, G.W); S.P.forEach((p, n) => { p[0] = mix(p[0], G.P[n][0]); p[1] = mix(p[1], G.P[n][1]); }); S.L = S.L.map((v, n) => mix(v, G.L[n])); S.R = S.R.map((v, n) => mix(v, G.R[n])); };
  function carve(t) {
    if (!seg || t - segAt < Math.max(60, cost * 2)) return; const have = tracks.filter(T => T.shape); if (have.length < 2 && seek(t)) return; if (!tracks.length) return;
    /* 只有一隻：到旁邊找另一隻；也試試偏左、偏右的點，看是不是兩隻腳黏成一塊 */
    if (have.length === 1 && have[0].cuts > 1 && t - pairAt > 160) {
      const A = have[0], S = A.shape, [rx, ry] = right(S.P, 7), fat = A.ln && S.W > 0.48 * A.ln, turn = fat && tries % 2 === 0 ? (tries++, 0) : (tries++ + 7) % 9; pairAt = t;   // 寬得不像一隻腳：先試著拆開
      if (!turn) {   // 從中間切開，兩邊的腳尖都偏外側，就是兩隻腳黏在一起
        const p = d => [S.P[7][0] + rx * d * S.W, S.P[7][1] + ry * d * S.W], a = p(-0.5), b = p(0.5), out = (o, s) => ((o.P[0][0] - S.P[0][0]) * rx + (o.P[0][1] - S.P[0][1]) * ry) * s > 0.25 * S.W;
        const l = slice(a, { P: { 6: b } }), r = l && real(l) && out(l, -1) && slice(b, { P: { 6: a } });
        if (r && real(r) && out(r, 1) && l.W / r.W < 1.4 && r.W / l.W < 1.4) { tracks = [fresher(false, l, t, A.q.clone()), fresher(true, r, t, A.q.clone())]; sides(); }
        return;
      }
      const d = [0, 2.1, 4.3, 0.5, -2.6, -0.5, -3.4, 2.7, 3.4][turn], e = d * S.W * (A.side ? -1 : 1), o = slice([S.P[7][0] + rx * e, S.P[7][1] + ry * e], Math.abs(d) > 1 ? S : null);
      if (!o || !real(o)) return;
      if (Math.abs(d) < 1) { if (o.W < S.W * 0.72 && o.W > S.W * 0.35) { A.shape = o; A.hist = []; A.goal = null; A.cuts = 1; A.size = 0; measure(A); } return; }
      if (alike(o, S) > 0.33 && o.W / S.W > 0.66 && o.W / S.W < 1.4 && gap(o, S) > 1.3 && Math.hypot(o.P[0][0] - S.P[0][0], o.P[0][1] - S.P[0][1]) < 7 * S.W) {
        tracks = [A, fresher(!A.side, o, t, A.q.clone())]; sides(); tries = 0;
      }
      return;
    }
    const T = tracks.reduce((a, b) => ((b.cutAt || 0) < (a.cutAt || 0) ? b : a)); T.cutAt = t;
    const S = T.shape, O = have.find(o => o !== T), j = (T.sb || 0) % 5, o = slice(S ? S.P[7] : [T.key[0] + [0, 0, 0, 1, -1][j] * cut.s * 0.05, T.key[1] + [0, -1, 1, 0, 0][j] * cut.s * 0.07], O?.shape);
    const B = O?.shape;
    const grown = o && T.size && o.W > T.size * 1.35;
    if (!o || !real(o) || grown || (!S && T.ln && o.W > (B ? 0.75 : sharp(o) ? 0.62 : 0.5) * T.ln) || (B && (gap(o, B) < 1.2 || o.W > B.W * 1.4 || alike(o, B) < 0.25))) { if ((T.sb = (T.sb || 0) + 1) > (grown ? 30 : 12)) { T.shape = null; T.cuts = 0; T.size = 0; } else if (S && T.cuts < 3 && T.sb > 2) T.miss = 99; return; }   // 剛找到就對不起來：不是腳
    /* 兩隻差太多：連續幾次都這樣，大的那隻多半是把旁邊的東西也切進來了；只有一次就是這次切歪 */
    if (B && B.W > o.W * 1.4) { if (S && (T.small = (T.small || 0) + 1) < 5) return; O.shape = null; O.cuts = 0; }
    T.small = 0;
    T.sb = 0; if (B || T.cuts > 8) T.nn = Math.max(T.nn, t - (B ? 0 : 1000));   // 輪廓一直像腳，就算認腳模型一時沒認到也留著
    if (!S || T.lost || Math.hypot(o.P[6][0] - S.P[6][0], o.P[6][1] - S.P[6][1]) > 2.5 * S.W) { if (S && !T.lost && (T.odd = (T.odd || 0) + 1) < 4) return; T.hist = []; }
    T.odd = 0; T.lost = false; T.hist = [...(T.hist || []).slice(-4), o]; T.goal = middle(T.hist); if (T.hist.length < 2) T.shape = copy(o);
    T.cuts = (T.cuts || 0) + 1; if (T.cuts > 4) T.size = T.size ? T.size + (T.goal.W - T.size) * 0.1 : T.goal.W; measure(T); sides();
  }

  /* 換一格新畫面：腳先跟著紋理移動，裁切範圍再跟著腳移動 */
  function advance() {
    flow.grab(video); let n = 0; const mv = { x: 0, y: 0, k: 0, r: 0 };
    for (const T of tracks) {
      const m = flow.follow(T.shape ? inside(T.shape) : SKIN.map(p => px(p, T.q, T.t)), T.v); T.flow = !!m && m.ncc > 0.8; T.v = null; if (!T.flow) { if (T.shape) T.lost = true; continue; }
      const [w, h, f] = half(), s = Math.hypot(1 + m.a, m.b), r = Math.atan2(m.b, 1 + m.a), o = C.clone().applyQuaternion(T.q).add(T.t), d = -o.z;
      const X = w + o.x / d * f - m.cx, Y = h - o.y / d * f - m.cy, nx = m.cx + (1 + m.a) * X - m.b * Y + m.dx, ny = m.cy + m.b * X + (1 + m.a) * Y + m.dy, z = d / s;
      T.q.premultiply(dq.setFromAxisAngle(Z, -r)); T.t.set((nx - w) / f * z, (h - ny) / f * z, -z).sub(o.copy(C).applyQuaternion(T.q));
      if (T.size) T.size *= s; if (T.shape) { [T.shape, T.goal, ...(T.hist || [])].forEach(S => { if (!S) return; S.W *= s; S.P = S.P.map(([x, y]) => [m.cx + (1 + m.a) * (x - m.cx) - m.b * (y - m.cy) + m.dx, m.cy + m.b * (x - m.cx) + (1 + m.a) * (y - m.cy) + m.dy]); S.L = S.L.map(v => v * s); S.R = S.R.map(v => v * s); }); if (T.goal) ease(T.shape, T.goal, 0.3); }
      T.v = [m.dx, m.dy]; measure(T); n++; mv.x += m.dx; mv.y += m.dy; mv.k += s; mv.r += r;
    }
    if (!tracks.length) { scan(); return; }
    if (n) { crop.x += mv.x / n; crop.y += mv.y / n; crop.s *= mv.k / n; crop.a += mv.r / n; }
    const g = tracks.length, tx = tracks.reduce((s, T) => s + T.c[0], 0) / g, ty = tracks.reduce((s, T) => s + T.c[1], 0) / g, len = Math.max(...tracks.map(T => T.len));
    const far = g > 1 ? Math.hypot(tracks[0].c[0] - tracks[1].c[0], tracks[0].c[1] - tracks[1].c[1]) : 0, S = Math.min(video.videoWidth, video.videoHeight);
    const want = Math.min(S * 1.5, Math.max(S * 0.4, len * 2.2, far * 1.2 + len * 1.3));
    crop.x += (tx - crop.x) * 0.1; crop.y += (ty - crop.y) * 0.1; crop.s += (want - crop.s) * 0.06;
  }
  const grab = () => {
    if (!video.videoWidth || video.currentTime === lastT) return clock;
    lastT = video.currentTime; frame++; fresh = true; onFrame(); advance(); cut = { ...crop };
    const k = N / cut.s, c = k * Math.cos(cut.a), s = k * Math.sin(cut.a);
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.fillStyle = '#777'; sx.fillRect(0, 0, N, N);
    sx.setTransform(c, -s, s, c, N / 2 - c * cut.x - s * cut.y, N / 2 + s * cut.x - c * cut.y); sx.drawImage(video, 0, 0);
    return clock += 0.04;
  };
  /* 程式庫把 src 當成影片，每一輪開始前會讀 currentTime，正好在這時候換新畫面 */
  src.videoWidth = src.videoHeight = N; Object.defineProperty(src, 'currentTime', { get: grab });

  const mean = (a, k) => a.reduce((s, p) => s + p[k], 0) / a.length;
  function foot(d) {
    if (!d.isDetected || d.landmarks?.length !== 9) return;
    const [w, h, f] = half(), side = !!d.isRightHand, ca = Math.cos(cut.a) * cut.s / 2, sa = Math.sin(cut.a) * cut.s / 2;
    const img = d.landmarks.map(([x, y]) => [(cut.x + ca * x + sa * y - w) / f, (h - (cut.y + sa * x - ca * y)) / f]);
    const toe = [mean(img.slice(6), 0), mean(img.slice(6), 1)], heel = [mean(img.slice(0, 6), 0), mean(img.slice(0, 6), 1)];
    const len = Math.max(0.01, Math.hypot(toe[0] - heel[0], toe[1] - heel[1])), roll = Math.atan2(toe[0] - heel[0], toe[1] - heel[1]), mid = [w + mean(img, 0) * f, h - mean(img, 1) * f];
    let T = tracks.find(o => !o.used && Math.hypot(o.c[0] - mid[0], o.c[1] - mid[1]) < 0.6 * len * f);
    if (T && T.side !== side) {   // 左右腳偶爾認錯，連續很多次才換
      if (++T.flip < 12 || tracks.length > 1) { T.used = true; return; }
      if (T.shape) { T.side = side; T.flip = 0; } else { tracks = []; T = null; }
    }
    stray = T ? 0 : stray + 1;
    if (!T && stray > 15 && tracks.length && tracks.every(o => performance.now() - o.nn > 1500)) tracks = [];   // 原本的都很久沒被認到，別的地方卻一直有腳：換過去
    if (!T && tracks.some(o => o.side === side && o.miss < 8)) return;
    const obj = pts[side], tries = [], spread = r => Math.sqrt(r.e / 9) / len;
    if (T) tries.push(solve(obj, img, T.rq, T.rt, 10), solve(obj, img, T.q.clone(), T.t.clone(), 8));
    if (!T || Math.min(...tries.map(spread)) > 0.1) for (const a of [-0.5, 0.15, 0.7, 1.15]) {
      const q = new Q4().setFromRotationMatrix(pose(THREE, a)).premultiply(new Q4().setFromAxisAngle(Z, -roll));
      const z = 0.7 * Math.cos(a) / len, t = new V3(mean(img, 0) * z, mean(img, 1) * z, -z).sub(new V3(0.25, 0.3, 0).applyQuaternion(q));
      tries.push(solve(obj, img, q, t, 14));
    }
    const r = tries.sort((a, b) => a.e - b.e)[0], up = new V3(0, 1, 0).applyQuaternion(r.q), fwd = new V3(1, 0, 0).applyQuaternion(r.q).applyAxisAngle(Z, cut.a);
    /* 看起來不像腳的就不要：點對不起來、從腳底看、腳尖朝下、太小 */
    if (!(r.t.z < -0.3 && spread(r) < 0.1 && up.z > -0.15 && fwd.y > 0 && len > 0.06)) return;
    if (!T) {
      tracks = tracks.filter(o => o.side !== side); T = { side, q: r.q.clone(), t: r.t.clone(), ok: 0, flip: 0, flow: false, v: null }; tracks.push(T);
    } else {
      /* 剛認到時取平均，之後慢慢校正（不抖）；跟紋理差很多、或紋理看不清楚時才快速修正 */
      const a = C.clone().applyQuaternion(r.q).add(r.t), b = C.clone().applyQuaternion(T.q).add(T.t), off = Math.hypot(a.x / a.z - b.x / b.z, a.y / a.z - b.y / b.z) / len + T.q.angleTo(r.q) * 0.3;
      const k = Math.min(0.7, Math.max(T.flow ? 0.06 : 0.14, 1 / (T.ok + 1)) + Math.max(0, off - 0.14) * (T.flow ? 0.8 : 3));
      b.lerp(a, k); T.q.slerp(r.q, k); T.t.copy(b).sub(a.copy(C).applyQuaternion(T.q));
    }
    T.key = [w + (img[3][0] + img[6][0] + img[7][0] + img[8][0]) / 4 * f, h - (img[3][1] + img[6][1] + img[7][1] + img[8][1]) / 4 * f]; T.ln = T.ln ? T.ln * 0.85 + len * f * 0.15 : len * f; T.rq = r.q; T.rt = r.t; T.used = true; T.miss = 0; T.flip = Math.max(0, T.flip - 1); T.ok++; T.p = d.detected; measure(T);
  }
  await new Promise((ok, no) => W.init({
    canvas, NNsPaths: ['js/webar/NN_FOOT_23.json'], maxHandsDetected: 2, freeZRot: false, videoSettings: { videoElement: src },
    scanSettings: { threshold: 0.75, multiDetectionSearchSlotsRate: 0.5, multiDetectionMaxOverlap: 0.3, multiDetectionOverlapScaleXY: [0.5, 1], multiDetectionEqualizeSearchSlotScale: true, multiDetectionForceSearchOnOtherSide: true, multiDetectionForceChirality: 1, disableIsRightHandNNEval: true, overlapFactors: [1, 1, 1], translationScalingFactors: [0.3, 0.3, 1], nScaleLevels: SCAN[0][4], scale0Factor: SCAN[0][3] },
    stabilizationSettings: { NNSwitchMask: { isRightHand: false, isFlipped: false } },
    callbackReady: e => {
      if (e) { no(new Error(e)); return; }
      const P = W.get_LM().map(l => toSock(l.position));
      pts = { true: P.map(p => new V3(...p)), false: P.map(([x, y, z]) => new V3(x, y, -z)) }; ok();
    },
    callbackTrack: a => {
      if (!pts || !cut.s || !view()) return;
      a = [].concat(a); tracks.forEach(T => { T.used = false; }); a.forEach(foot);
      const t = performance.now(), seen = a.some(d => d.isDetected);
      if (!fresh) return; fresh = false; carve(t);
      tracks.forEach(T => { if (T.used) T.nn = t; else T.miss = T.miss < 90 && T.cuts && !T.sb && t - T.nn < (T.ok > 25 ? 20000 : 6000) ? Math.min(T.miss, 3) : T.miss + 1; });
      tracks = tracks.filter(T => T.miss < (seg && !T.shape ? 24 : T.ok < 6 ? 3 : T.flow ? 45 : 9));
      if (tracks.length > 1 && Math.hypot(tracks[0].c[0] - tracks[1].c[0], tracks[0].c[1] - tracks[1].c[1]) < 0.25 * tracks[0].len) tracks.sort((x, y) => y.ok - x.ok).pop();
      if (tracks.length) since = t;
      else if (seen && ++bad < 60) since = Math.max(since, t - 300);   // 看到了但還不確定，多等一下
      else if (t - since > 500) next(t);
      onFeet(tracks.filter(T => (T.shape ? T.cuts > 1 : !seg && T.ok > 4)).map(T => ({ right: T.side, q: T.q, t: T.t, shape: T.shape })), () => flow.light(tracks.flatMap(T => (T.shape ? grid(T.shape) : []))));
    },
  }));
  return {
    stop: () => { dead = true; seg?.close(); seg = null; return W.destroy(); },
    /* 點一下腳：直接從那一點切輪廓 */
    tap(x, y) {
      if (!seg) return false; tracks = tracks.filter(T => (T.shape ? T.shape.P.slice(0, 16).every(p => Math.hypot(p[0] - x, p[1] - y) > T.shape.W * 1.15) : Math.hypot(T.c[0] - x, T.c[1] - y) > T.len * 0.55));   // 點到的那隻重新切
      const o = tracks[0], side = o ? x > o.c[0] : x > video.videoWidth / 2, z = focal(video) * 1.2 / (Math.min(video.videoWidth, video.videoHeight) * 0.45), [w, h, f] = half();
      const q = new Q4().setFromRotationMatrix(pose(THREE, 0.5)), t = new V3((x - w) / f * z, (h - y) / f * z, -z).sub(C.clone().applyQuaternion(q));
      tracks = tracks.filter(T => T.side !== side); const T = { side, q, t, rq: q.clone(), rt: t.clone(), ok: 30, miss: -90, flip: 0, nn: performance.now(), key: [x, y], v: null }; measure(T); T.c = [x, y]; tracks.push(T);
      if (!o) Object.assign(crop, { x, y, s: Math.min(w, h) * 1.7, a: 0 }); stray = 0; segAt = 0; seekAt = performance.now(); return true;
    },
  };
}

/* 腳尖朝畫面上方、小腿往鏡頭和畫面下方傾 a 弧度的方向 */
export const pose = (THREE, a) => new THREE.Matrix4().makeBasis(new THREE.Vector3(0, Math.cos(a), Math.sin(a)), new THREE.Vector3(0, -Math.sin(a), Math.cos(a)), new THREE.Vector3(1, 0, 0));
