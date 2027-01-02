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
export function makeMask(w, h) {
  const n = w * h, out = new Uint8Array(n * 4), A = new Float32Array(n), B = new Float32Array(n), C = new Float32Array(n), D = new Float32Array(n), keep = [new Float32Array(n), new Float32Array(n)]; out.fill(128);
  /* prob：[左, 右, 褲] 三張 0~1；lum：每格亮度；feet：[{side, box:[x0,y0,x1,y1](格), len(格)}] */
  return { out, build(prob, lum, feet) {
    for (let i = 0; i < n; i++) { out[i * 4 + 2] = prob[2][i] * 255; out[i * 4 + 3] = 128; }
    for (const ch of [0, 1]) {
      const P = prob[ch], f = feet.find(t => (t.side > 0 ? 0 : 1) === ch); if (!f) { for (let i = 0; i < n; i++) out[i * 4 + ch] = P[i] * 255; continue; }
      A.set(P); const r = Math.max(2, Math.min(6, Math.round(f.len * 0.085))); const X0 = Math.max(1, Math.floor(f.box[0]) - 3), Y0 = Math.max(1, Math.floor(f.box[1]) - 3), X1 = Math.min(w - 1, Math.ceil(f.box[2]) + 4), Y1 = Math.min(h - 1, Math.ceil(f.box[3]) + 4); if (X1 > X0 && Y1 > Y0) { morph(A, B, w, X0, Y0, X1, Y1, r, 1); morph(A, B, w, X0, Y0, X1, Y1, r, -1); } boxes(A, B, w, h, 1, 1);
      const [x0, y0, x1, y1] = f.box; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, inn = x > x0 && x < x1 && y > y0 && y < y1; keep[ch][i] = inn ? Math.max(A[i], P[i]) : P[i]; out[i * 4 + ch] = keep[ch][i] * 255; }
      /* 真實明暗：只在這隻腳上取平均，抹掉花紋，留下大片的影子 */
      let s = 0, m = 0; for (let i = 0; i < n; i++) { const a = P[i] > 0.6 ? 1 : 0; C[i] = lum[i] * a; D[i] = a; s += C[i]; m += a; } if (m < 30) continue; s /= m; const q = Math.max(2, Math.round(f.len * 0.09)); boxes(C, B, w, h, q); boxes(D, B, w, h, q);
      for (let i = 0; i < n; i++) if (D[i] > 0.02 && keep[ch][i] > keep[1 - ch][i]) out[i * 4 + 3] = Math.max(64, Math.min(184, 128 * (C[i] / D[i]) / Math.max(s, 0.02)));
      f.Y = s;
    }
    return out;
  } };
}
