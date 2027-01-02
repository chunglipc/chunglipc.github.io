/* 讓襪子的外緣貼滿真實的腳：任何角度都適用（從上面、側面、後面看）
   1. 找出襪子模型在畫面上的外緣（腳跟、腳底、腳尖、腳背、腳踝兩側）
   2. 每個外緣點沿著垂直方向，量到真實輪廓還差多少；褲管蓋住、超出畫面的地方不量
   3. 差距平滑後分給整個網格，花色跟著伸縮，不會斷開
   4. 輪廓中間的小破洞用模型補起來 */
export function makeFit(RN, UN, V) {
  const RS = [], CS = []; for (let j = 0; j < RN - 2; j += 3) RS.push(j); RS.push(RN - 1); for (let i = 0; i < UN; i += 4) CS.push(i);   // 計算用的節點比網格少，手機才跑得動
  const NJ = RS.length, NI = CS.length, NN = NJ * NI, X = new Float32Array(NN), Y = new Float32Array(NN), A = new Float32Array(NN), B = new Float32Array(NN), G = new Float32Array(NN), U = new Float32Array(NN * 2), x0 = new Float32Array(NN), y0 = new Float32Array(NN);
  const table = (L, n) => { const a = new Uint8Array(n), t = new Float32Array(n); for (let i = 0; i < n; i++) { let k = 0; while (k < L.length - 2 && L[k + 1] <= i) k++; a[i] = k; t[i] = (i - L[k]) / (L[k + 1] - L[k]); } return [a, t]; }, [JA, JT] = table(RS, RN), [IA, IT] = table(CS, UN);
  const MAX = 400, cx = new Float32Array(MAX), cy = new Float32Array(MAX), cu = new Float32Array(MAX), cv = new Float32Array(MAX), cd = new Float32Array(MAX), cw = new Float32Array(MAX), sd = new Float32Array(MAX), sw = new Float32Array(MAX); let cov = null, tmp = null, W = 0, H = 0, M = null, n = 0;
  const box = [0, 0, 0, 0];
  const at = (x, y, c) => { x = x < 0 ? 0 : x > W - 1.001 ? W - 1.001 : x; y = y < 0 ? 0 : y > H - 1.001 ? H - 1.001 : y; const a = x | 0, b = y | 0, u = x - a, v = y - b, o = (b * W + a) * 4 + c, r = W * 4; return (M[o] * (1 - u) + M[o + 4] * u) * (1 - v) + (M[o + r] * (1 - u) + M[o + r + 4] * u) * v; };
  /* 網格蓋住哪些格子 */
  function raster() {
    cov.fill(0); box[0] = box[1] = 1e9; box[2] = box[3] = -1e9;
    const tri = (a, b, c) => {
      const ax = X[a], ay = Y[a], bx = X[b], by = Y[b], qx = X[c], qy = Y[c], x0 = Math.max(0, Math.ceil(Math.min(ax, bx, qx))), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, qx))), y0 = Math.max(0, Math.ceil(Math.min(ay, by, qy))), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, qy))); if (x1 < x0 || y1 < y0) return;
      const d = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax); if (Math.abs(d) < 1e-6) return; if (x0 < box[0]) box[0] = x0; if (y0 < box[1]) box[1] = y0; if (x1 > box[2]) box[2] = x1; if (y1 > box[3]) box[3] = y1;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const s = ((x - ax) * (qy - ay) - (y - ay) * (qx - ax)) / d, t = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / d; if (s >= -1e-3 && t >= -1e-3 && s + t <= 1.001) cov[y * W + x] = 1; }
    };
    for (let j = 0; j < NJ - 1; j++) for (let i = 0; i < NI - 1; i++) { const p = j * NI + i, q = p + NI; tri(p, q, p + 1); tri(q, q + 1, p + 1); }
  }
  const inside = (x, y) => { const a = Math.round(x), b = Math.round(y); return a >= 0 && b >= 0 && a < W && b < H && cov[b * W + a]; };
  /* 一個外緣點離真實輪廓多遠（正：要往外）；回傳可信度，0＝量不到 */
  let gap = 0;
  function probe(x, y, u, v, out, inn, ch) {
    let p = at(x, y, ch);
    if (p >= 128) { for (let s = 0.5; s <= out; s += 0.5) { const a = x + u * s, b = y + v * s; if (a < 0.5 || b < 0.5 || a > W - 1.5 || b > H - 1.5) return 0; const q = at(a, b, ch); if (q < 128) { gap = s - 0.5 * (128 - q) / Math.max(1, p - q); return at(x + u * (gap + 1.3), y + v * (gap + 1.3), 2) > 105 ? 0 : 1 - 0.5 * gap / out; } p = q; } return 0; }
    if (at(x, y, 2) > 105 || at(x, y, 1 - ch) > 128 || x < 0 || y < 0 || x > W - 1 || y > H - 1) return 0;
    for (let s = 0.5; s <= inn; s += 0.5) { const q = at(x - u * s, y - v * s, ch); if (q >= 128) { gap = -(s - 0.5 * (q - 128) / Math.max(1, q - p)); return 1 + 0.6 * gap / inn; } p = q; } return 0;
  }
  function edges(L, ch, far, over) {
    n = 0; const add = (a, b) => {
      if (n >= MAX || (G[a] > 0) === (G[b] > 0)) return; const t = G[a] / (G[a] - G[b]), x = X[a] + (X[b] - X[a]) * t, y = Y[a] + (Y[b] - Y[a]) * t; let u = A[a] + (A[b] - A[a]) * t, v = B[a] + (B[b] - B[a]) * t; const l = Math.hypot(u, v); if (l < 0.3) return; u /= l; v /= l;
      if (inside(x + u * 1.7, y + v * 1.7) || inside(x + u * 3.2, y + v * 3.2)) return;   // 裡面的轉折，不是外緣
      const w = probe(x, y, u, v, far * L, far * 0.75 * L, ch); cx[n] = x; cy[n] = y; cu[n] = u; cv[n] = v; cw[n] = w; cd[n] = w ? gap + over : 0; n++;
    };
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NI - 1; i++) add(j * NI + i, j * NI + i + 1); for (let j = 0; j < NJ - 1; j++) for (let i = 0; i < NI - 1; i++) add(j * NI + i, j * NI + NI + i);
    if (n > 170) { const st = n / 170; for (let a = 0; a < 170; a++) { const b = (a * st) | 0; cx[a] = cx[b]; cy[a] = cy[b]; cu[a] = cu[b]; cv[a] = cv[b]; cw[a] = cw[b]; cd[a] = cd[b]; } n = 170; }
  }
  /* 外緣的差距先沿著外緣平滑，再分給每個節點 */
  function spread(L, sg) {
    const k = 1 / (2 * (sg * L) ** 2); let m = 0;
    for (let a = 0; a < n; a++) { let s = 0, w = 0.04; for (let b = 0; b < n; b++) { if (!cw[b]) continue; const dx = cx[a] - cx[b], dy = cy[a] - cy[b], e = (dx * dx + dy * dy) * k; if (e > 6) continue; const c = cu[a] * cu[b] + cv[a] * cv[b]; if (c <= 0) continue; const g = Math.exp(-e) * c * c * cw[b]; s += g * cd[b]; w += g; } sd[a] = s / w; sw[a] = Math.min(1, w - 0.04) + 0.03; }
    const st = Math.max(1, Math.ceil(n / 85)); for (let a = 0; a < n; a += st) { cx[m] = cx[a]; cy[m] = cy[a]; cu[m] = cu[a] * sd[a] * sw[a]; cv[m] = cv[a] * sd[a] * sw[a]; sw[m] = sw[a]; m++; } if (m < 6) return 0;
    const e2 = (0.05 * L) ** 2; for (let p = 0; p < NN; p++) { const x = X[p], y = Y[p]; let a = 0, b = 0, s = 1e-9; for (let q = 0; q < m; q++) { const dx = x - cx[q], dy = y - cy[q], r = dx * dx + dy * dy + e2, g = 1 / (r * Math.sqrt(r)); a += g * cu[q]; b += g * cv[q]; s += g * sw[q]; } U[p * 2] += a / s; U[p * 2 + 1] += b / s; }
    return m;
  }
  /* 先整體放大縮小、移動、轉一點（襪子算得太小或偏掉時），再處理細部 */
  function whole(L) {
    const S = Array.from({ length: 4 }, () => new Float64Array(5)); let mx = 0, my = 0, c = 0, m = 0; for (let a = 0; a < n; a++) if (cw[a]) { mx += cx[a]; my += cy[a]; c++; } if (c < 10) return; mx /= c; my /= c;
    for (let a = 0; a < n; a++) { if (!cw[a]) continue; const x = (cx[a] - mx) / L, y = (cy[a] - my) / L, j = [cu[a] * x + cv[a] * y, cv[a] * x - cu[a] * y, cu[a], cv[a]], d = cd[a] / L, w = cw[a] / (1 + (d / 0.12) ** 2); m += w; for (let p = 0; p < 4; p++) { for (let q = 0; q < 4; q++) S[p][q] += w * j[p] * j[q]; S[p][4] += w * j[p] * d; } }
    S[0][0] += m * 0.01; S[1][1] += m * 0.03; S[2][2] += m * 0.03; S[3][3] += m * 0.03; for (let i = 0; i < 4; i++) for (let k = i + 1; k < 4; k++) { const f = S[k][i] / S[i][i]; for (let j = i; j < 5; j++) S[k][j] -= f * S[i][j]; } const v = [0, 0, 0, 0]; for (let i = 3; i >= 0; i--) { let q = S[i][4]; for (let j = i + 1; j < 4; j++) q -= S[i][j] * v[j]; v[i] = q / S[i][i]; }
    const k = Math.max(-0.2, Math.min(0.35, v[0])), g = Math.max(-0.2, Math.min(0.2, v[1])), tx = Math.max(-0.2, Math.min(0.2, v[2])) * L, ty = Math.max(-0.2, Math.min(0.2, v[3])) * L;
    for (let p = 0; p < NN; p++) { const x = X[p] - mx, y = Y[p] - my; U[p * 2] += k * x - g * y + tx; U[p * 2 + 1] += k * y + g * x + ty; }
  }
  /* 襪口維持圓順的橢圓：靠近襪口的幾圈只留平移、放大和傾斜，不留零碎的折角 */
  function round() {
    const K = NI - 1; for (let j = 0; j < 4; j++) { const g = [1, 0.85, 0.55, 0.25][j], o = j * NI * 2; for (let c = 0; c < 2; c++) { let m = 0, a = 0, b = 0; for (let i = 0; i < K; i++) { const v = U[o + i * 2 + c], t = i / K * 6.28319; m += v / K; a += v * Math.cos(t) * 2 / K; b += v * Math.sin(t) * 2 / K; } for (let i = 0; i <= K; i++) { const t = i / K * 6.28319, k = o + i * 2 + c; U[k] += (m + a * Math.cos(t) + b * Math.sin(t) - U[k]) * g; } } }
  }
  /* 從正上方往下看：鞋子比小腿粗很多，襪口不能跟著鞋子的外緣撐大，要收回小腿的粗細，中間才不會露出鞋子 */
  const GV = RS.map(j => Math.max(0, Math.min(1, (0.4 - V[j]) / 0.24))), AJ = RS.findIndex(j => V[j] >= 0.4);
  function narrow(len) {
    const K = NI - 1, mid = j => { let x = 0, y = 0; for (let i = 0; i < K; i++) { x += x0[j * NI + i]; y += y0[j * NI + i]; } return [x / K, y / K]; }, a = mid(0), b = mid(AJ), o = Math.max(0, Math.min(1, (0.72 - Math.hypot(a[0] - b[0], a[1] - b[1]) / len) / 0.3)); if (o <= 0) return;
    for (let j = 0; j < AJ; j++) for (let c = 0; c < 2; c++) { let m = 0; for (let i = 0; i < K; i++) m += U[(j * NI + i) * 2 + c] / K; for (let i = 0; i <= K; i++) { const k = (j * NI + i) * 2 + c; U[k] += (m - U[k]) * o * GV[j]; } }
  }
  const shift = (x0, y0) => { for (let p = 0; p < NN; p++) { X[p] = x0[p] + U[p * 2]; Y[p] = y0[p] + U[p * 2 + 1]; } };
  /* 中間的小破洞（反光、花紋造成）：四周都是這隻腳、模型也在這裡，就補起來 */
  function fill(ch, L) {
    const r = Math.max(2, Math.round(0.11 * L)), e = Math.max(1, Math.round(0.035 * L)), a = Math.max(r, box[0]), b = Math.max(r, box[1]), c = Math.min(W - 1 - r, box[2]), d = Math.min(H - 1 - r, box[3]); if (c <= a || d <= b) return; const S = tmp;   // 積分圖
    for (let y = 0, i = 0, o = ch; y < H; y++) { let s = 0; for (let x = 0; x < W; x++, i++, o += 4) { s += M[o]; S[i] = s + (y ? S[i - W] : 0); } } const k = 1 / (2 * r) ** 2;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const i = y * W + x, o = i * 4; if (M[o + ch] > 200 || !cov[i] || !cov[i - e] || !cov[i + e] || !cov[i - e * W] || !cov[i + e * W] || M[o + 2] > 100 || M[o + 1 - ch] > 110) continue; const m = (S[i + r * W + r] - S[i - r * W + r] - S[i + r * W - r] + S[i - r * W - r]) * k, v = Math.min(1, Math.max(0, (m - 84) / 50)) * 235; if (v > M[o + ch]) M[o + ch] = v; }
  }
  return { NN, NJ, NI, get cov() { return cov; },
    /* Q：投影後的頂點（影片像素）；D：每個頂點 6 個數（後 3 個是法線）；du：這隻腳上一次的位移（公尺）；px：一公尺幾個影片像素 */
    run(Q, D, F, ch, du, k, { vw, vh, foc, px }) {
      if (F.w !== W || F.h !== H) { W = F.w; H = F.h; cov = new Uint8Array(W * H); tmp = new Float64Array(W * H); } M = F.m; const u = W / F.crop[2], bx = (vw / 2 - F.crop[0]) * u - 0.5, by = (vh / 2 - F.crop[1]) * u - 0.5, L = 0.235 * px * u;
      for (let j = 0, p = 0; j < NJ; j++) for (let i = 0; i < NI; i++, p++) { const v = RS[j] * UN + CS[i], a = Q[v * 3], b = Q[v * 3 + 1], nx = D[v * 6 + 3], ny = D[v * 6 + 4], nz = D[v * 6 + 5]; X[p] = x0[p] = a * u + bx; Y[p] = y0[p] = by - b * u; A[p] = nx; B[p] = -ny; G[p] = nz - (nx * a + ny * b) / foc; }
      U.fill(0); const over = 0.0042 * px * u + 0.03 * L; raster(); edges(L, ch, 0.34, over); whole(L); shift(x0, y0); raster(); edges(L, ch, 0.28, over); const ok = spread(L, 0.07); if (ok) { shift(x0, y0); raster(); edges(L, ch, 0.14, over); spread(L, 0.035); round(); narrow(0.1 * px * u); }
      if (ok || k === 1) { const s = 1 / (u * px); for (let p = 0; p < NN * 2; p += 2) { du[p] += (U[p] * s - du[p]) * k; du[p + 1] += (-U[p + 1] * s - du[p + 1]) * k; } }
      if (!F.filled) { F.filled = true; for (let p = 0; p < NN; p++) { U[p * 2] = du[p * 2] * u * px; U[p * 2 + 1] = -du[p * 2 + 1] * u * px; } shift(x0, y0); raster(); fill(ch, L); return true; } return false;
    },
    /* 節點的位移內插回完整網格：回傳第 j 圈第 i 點的 [x, y]（公尺） */
get(du, j, i, out) { const t = JT[j], u = IT[i], p = (JA[j] * NI + IA[i]) * 2, q = p + NI * 2; for (let c = 0; c < 2; c++) out[c] = (du[p + c] * (1 - u) + du[p + 2 + c] * u) * (1 - t) + (du[q + c] * (1 - u) + du[q + 2 + c] * u) * t; return out; },
  };
}
