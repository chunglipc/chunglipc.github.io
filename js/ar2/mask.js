/* 把模型切出來的輪廓整理成畫襪子用的遮罩（RGBA，一格＝模型輸入的 2 個像素）
   r 左腳、g 右腳（腳趾縫補起來、破洞補滿、邊緣柔化）、b 褲管、a 這隻腳上真實的明暗（128＝平均） */
const boxes = (A, B, w, h, r, pass = 2) => { for (let p = 0; p < pass; p++) { for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += A[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { B[o + x] = s; s += A[o + Math.min(w - 1, x + r + 1)] - A[o + Math.max(0, x - r)]; } } const k = 1 / ((2 * r + 1) ** 2); for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += B[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { A[y * w + x] = s * k; s += B[Math.min(h - 1, y + r + 1) * w + x] - B[Math.max(0, y - r) * w + x]; } } } };
/* 擴大（sign 1）、縮小（-1），八角形近似圓；只算 [x0,x1)×[y0,y1) 這一塊 */
const morph = (A, B, w, x0, y0, x1, y1, r, sign) => {
  for (let i = 0; i < r; i++) {
    for (let y = y0; y < y1; y++) for (let o = y * w + x0, e = y * w + x1; o < e; o++) {
      let v = A[o], a = A[o - 1], b = A[o + 1], c = A[o - w], d = A[o + w];
      if (sign > 0) { if (a > v) v = a; if (b > v) v = b; if (c > v) v = c; if (d > v) v = d; if (i & 1) { a = A[o - w - 1]; b = A[o - w + 1]; c = A[o + w - 1]; d = A[o + w + 1]; if (a > v) v = a; if (b > v) v = b; if (c > v) v = c; if (d > v) v = d; } }
      else { if (a < v) v = a; if (b < v) v = b; if (c < v) v = c; if (d < v) v = d; if (i & 1) { a = A[o - w - 1]; b = A[o - w + 1]; c = A[o + w - 1]; d = A[o + w + 1]; if (a < v) v = a; if (b < v) v = b; if (c < v) v = c; if (d < v) v = d; } }
      B[o] = v;
    }
    for (let y = y0; y < y1; y++) for (let o = y * w + x0, e = y * w + x1; o < e; o++) A[o] = B[o];
  } };
/* 一圈點的外框，裡面每一格呼叫一次 */
const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const H = []; for (const p of L) { while (H.length > 1 && cr(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); } H.pop(); return H; };
const solid = (pts, w, h, fn) => { const S = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), H = half(S).concat(half(S.slice().reverse())), n = H.length; if (n < 3) return; const ys = H.map(p => p[1]); for (let y = Math.max(0, Math.ceil(Math.min(...ys))); y <= Math.min(h - 1, Math.max(...ys)); y++) { let a = 1e9, b = -1e9; for (let i = 0; i < n; i++) { const p = H[i], q = H[(i + 1) % n]; if ((p[1] <= y) === (q[1] <= y)) continue; const x = p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); if (x < a) a = x; if (x > b) b = x; } for (let x = Math.max(0, Math.ceil(a)); x <= Math.min(w - 1, b); x++) fn(y * w + x); } };
/* 離這隻腳（腳底、腳背、小腿的骨架）多近：1 在腳上，遠了就是 0。旁邊別的東西不會被算進來 */
const BONES = [[0, 3], [3, 6], [6, 8], [1, 5], [5, 8], [2, 4], [4, 7], [7, 8], [3, 4], [5, 9]];
const bones = (P, L, n = 10) => (x, y) => { let m = 1e9; for (let z = 0; z < n; z++) { const [a, b] = BONES[z]; const [ax, ay] = P[a], dx = P[b][0] - ax, dy = P[b][1] - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy + 1e-6))); m = Math.min(m, (ax + dx * t - x) ** 2 + (ay + dy * t - y) ** 2); } return Math.min(1, Math.max(0, (0.34 - Math.sqrt(m) / L) / 0.12)); };
/* 小腿兩側應該是平順的直線：背景顏色太像時，輪廓會有一段鼓出去，這裡算出該修掉哪裡（只在看得到小腿側面時用） */
const shin = (A, w, h, P, L, K) => {
  const a = [(P[6][0] + P[7][0]) / 2, (P[6][1] + P[7][1]) / 2], b = P[10], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.65 * L || len > 1.9 * L) return false;
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (x, y) => { const i = Math.round(x), j = Math.round(y); return i < 0 || j < 0 || i >= w || j >= h ? -1 : A[j * w + i]; }, S = [[], []];
  for (let t = 0.16; t < 1.25; t += 0.07) { const x = a[0] + ux * len * t, y = a[1] + uy * len * t; let o = -1; for (let d = 0; d < 0.16 * L && o < 0; d += 0.5) for (const g of [1, -1]) if (at(x - uy * d * g, y + ux * d * g) > 0.5) { o = d * g; break; } if (o < 0 && at(x + uy * -o, y + ux * o) < 0.5) continue;
    for (const g of [0, 1]) { const q = g ? -1 : 1; let d = o * q; for (let n = 0; n < L; n++, d += 0.5) { const v = at(x - uy * d * q, y + ux * d * q); if (v < 0) { d = -1e9; break; } if (v < 0.5) break; } if (d > -1e8) S[g].push([t, d]); } }
  const line = D => { if (D.length < 7) return null; let best = null, e = 1e9; for (let i = 0; i < D.length; i++) for (let j = i + 3; j < D.length; j++) { const m = (D[j][1] - D[i][1]) / (D[j][0] - D[i][0]), c = D[i][1] - m * D[i][0]; let s = 0, k = 0; for (const [t, d] of D) { const r = d - c - m * t; s += (r > 0 ? Math.min(r, 0.08 * L) * 0.7 : Math.min(-r, 0.08 * L)) * (t < 0.8 ? 1 : 0.5); if (Math.abs(r) < 0.045 * L) k++; } if (s < e) { e = s; best = k >= D.length * 0.44 ? [c, m] : null; } } return best; };   // 大部分的位置都在同一條線上才算數
  const Q = S.map(line); if (!Q[0] && !Q[1]) return false; K.fill(1); const near = bones(P, L, 9); let hit = false;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (A[i] < 0.05) continue; const dx = x - a[0], dy = y - a[1], t = (dx * ux + dy * uy) / len; if (t < 0.1 || t > 1.4) continue; const d = -dx * uy + dy * ux, q = Q[d > 0 ? 0 : 1]; if (!q) continue; const v = (Math.abs(d) - q[0] - q[1] * t) / L; if (v < 0.045) continue; const k = Math.max(near(x, y), 1 - Math.min(1, (v - 0.045) / 0.03), 1 - Math.min(1, (t - 0.1) / 0.08)); if (k < 1) { K[i] = k; hit = true; } }
  return hit;
};
/* 連在一起的區塊：回傳每格的編號（0＝沒有）和各區塊 { n 格數, b 外框 }。at(i)：第 i 格是不是 */
export function makeBlobs(w, h) {
  const id = new Uint8Array(w * h), st = new Int32Array(w * h);
  return at => { id.fill(0); const L = [null]; for (let s = 0; s < w * h; s++) { if (id[s] || !at(s)) continue; const c = Math.min(255, L.length), q = { n: 0, b: [w, h, 0, 0] }; let k = 0; st[k++] = s; id[s] = c; while (k) { const i = st[--k], x = i % w, y = (i / w) | 0; q.n++; if (x < q.b[0]) q.b[0] = x; if (x > q.b[2]) q.b[2] = x; if (y < q.b[1]) q.b[1] = y; if (y > q.b[3]) q.b[3] = y; if (x > 0 && !id[i - 1] && at(i - 1)) id[st[k++] = i - 1] = c; if (x < w - 1 && !id[i + 1] && at(i + 1)) id[st[k++] = i + 1] = c; if (y > 0 && !id[i - w] && at(i - w)) id[st[k++] = i - w] = c; if (y < h - 1 && !id[i + w] && at(i + w)) id[st[k++] = i + w] = c; } L.push(q); } return { id, L }; };
}
export function makeMask(w, h) {
  const blobs = makeBlobs(w, h);
  const n = w * h, out = new Uint8Array(n * 4), A = new Float32Array(n), B = new Float32Array(n), C = new Float32Array(n), D = new Float32Array(n), K = new Float32Array(n), keep = [new Float32Array(n), new Float32Array(n)]; out.fill(128);
  /* prob：[左, 右, 褲] 三張 0~1；lum：每格亮度；feet：[{side, box:[x0,y0,x1,y1](格), len(格)}] */
  return { out, build(prob, lum, feet) {
    for (let i = 0; i < n; i++) { out[i * 4 + 2] = prob[2][i] * 255; out[i * 4 + 3] = 128; }
    for (const ch of [0, 1]) {
      let P = prob[ch]; const f = feet.find(t => (t.side > 0 ? 0 : 1) === ch); if (!f) { for (let i = 0; i < n; i++) out[i * 4 + ch] = P[i] * 255; continue; }
      /* 旁邊別人的腳、別的東西：和這隻腳沒有連在一起、也不在骨架附近的區塊，不算 */
      if (f.P) { const { id, L } = blobs(i => P[i] > 0.35); if (L.length > 2) { const near = bones(f.P, f.len), ok = new Uint8Array(256); for (let i = 0; i < n; i++) if (id[i] && !ok[id[i]] && near(i % w, (i / w) | 0) > 0.5) ok[id[i]] = 1; if (ok.includes(1)) for (let i = 0; i < n; i++) if (id[i] && !ok[id[i]]) P[i] = 0; } }
      A.set(P); const Z = prob[1 - ch], T = prob[2]; if (f.twin) { const near = bones(f.P, f.len), g = f.len * 0.45, E = [1e9, 1e9, -1e9, -1e9]; for (const p of f.P.slice(0, 10)) { E[0] = Math.min(E[0], p[0]); E[1] = Math.min(E[1], p[1]); E[2] = Math.max(E[2], p[0]); E[3] = Math.max(E[3], p[1]); } for (let y = Math.max(0, (E[1] - g) | 0); y < Math.min(h, E[3] + g); y++) for (let x = Math.max(0, (E[0] - g) | 0); x < Math.min(w, E[2] + g); x++) { const i = y * w + x; if (Z[i] < 0.05) continue; A[i] = Math.min(1, A[i] + Z[i] * near(x, y) * Math.max(0, 1 - 1.6 * T[i])); } }   // 只有一隻腳：模型分不清左右的地方也算這隻腳
      if (f.hull?.length > 2) solid(f.hull, w, h, i => { if (T[i] < 0.45 && (f.twin || Z[i] < 0.45)) A[i] = Math.max(A[i], 0.9); });   // 認到的腳趾、腳跟之間一定是腳
      const cut = f.P ? shin(A, w, h, f.P, f.len, K) : false; if (cut) for (let i = 0; i < n; i++) A[i] *= K[i];
      P = prob[ch]; const r = Math.max(2, Math.min(6, Math.round(f.len * 0.085))); const e = f.twin ? Math.round(f.len * 0.7) : 0, X0 = Math.max(1, Math.floor(f.box[0]) - 3 - e), Y0 = Math.max(1, Math.floor(f.box[1]) - 3 - e), X1 = Math.min(w - 1, Math.ceil(f.box[2]) + 4 + e), Y1 = Math.min(h - 1, Math.ceil(f.box[3]) + 4 + e); if (X1 > X0 && Y1 > Y0) { morph(A, B, w, X0, Y0, X1, Y1, r, 1); morph(A, B, w, X0, Y0, X1, Y1, r, -1); } boxes(A, B, w, h, 1, 1);
      const x0 = f.box[0] - e, y0 = f.box[1] - e, x1 = f.box[2] + e, y1 = f.box[3] + e; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, inn = x > x0 && x < x1 && y > y0 && y < y1; const p = cut ? P[i] * K[i] : P[i]; keep[ch][i] = inn ? Math.max(A[i], p) : p; out[i * 4 + ch] = keep[ch][i] * 255; if (f.twin && A[i] > 0.3) { out[i * 4 + 1 - ch] = 0; out[i * 4 + ch] = Math.max(out[i * 4 + ch], A[i] * 255); } }
      /* 真實明暗：只在這隻腳上取平均，抹掉花紋，留下大片的影子 */
      let s = 0, m = 0; for (let i = 0; i < n; i++) { const a = P[i] > 0.6 ? 1 : 0; C[i] = lum[i] * a; D[i] = a; s += C[i]; m += a; } if (m < 30) continue; s /= m; const q = Math.max(2, Math.round(f.len * 0.09)); boxes(C, B, w, h, q); boxes(D, B, w, h, q);
      for (let i = 0; i < n; i++) if (D[i] > 0.02 && keep[ch][i] > keep[1 - ch][i]) out[i * 4 + 3] = Math.max(64, Math.min(184, 128 * (C[i] / D[i]) / Math.max(s, 0.02)));
      f.Y = s;
    }
    return out;
  } };
}
