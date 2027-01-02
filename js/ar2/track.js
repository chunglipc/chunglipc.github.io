/* 追蹤：模型輸出 -> 左右腳各自的身份、3D 姿勢、平滑、暫時看不到時的處理
   - 模型直接偵測：22 個關鍵點（每隻腳 11 個）、左腳／右腳／褲管三張輪廓
   - 兩次辨識之間：比對前後兩格畫面的紋理（光流）把腳往前推，畫面不會等模型
   - 平滑：位置、角度、輪廓各自調整；靜止時穩、動得快時跟得緊（One Euro 的做法） */
const [{ makeSolver, slerp, qang, qmat }, { makeMask, makeBlobs }] = await Promise.all(['pose', 'mask'].map(n => import(new URL(n + '.js' + new URL(import.meta.url).search, import.meta.url))));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const focalOf = (w, h) => Math.max(w, h) / 2 / 0.637;   // 手機主鏡頭長邊視角約 65 度
export const POINTS = ['大拇趾尖', '中趾尖', '小趾尖', '前腳掌內側', '前腳掌外側', '腳背', '內踝', '外踝', '腳跟', '小腿下段', '小腿中段'];

/* 一個數值一個濾波器：速度越快、截止頻率越高 */
class Euro {
  constructor(min, beta) { this.min = min; this.beta = beta; this.x = null; this.dx = 0; }
  next(v, dt, conf = 1, unit = 1) { if (this.x === null) { this.x = v; return v; } const a = f => { const r = 2 * Math.PI * f * dt; return r / (r + 1); }; const d = (v - this.x) / dt; this.dx += (d - this.dx) * a(1.5); const k = a(this.min + this.beta * Math.abs(this.dx) * unit) * conf; this.x += (v - this.x) * k; return this.x; }
  shift(d) { if (this.x !== null) this.x += d; }
  reset() { this.x = null; this.dx = 0; }
}

/* 光流：腳上取一些點，找前後兩格整體的平移、旋轉、縮放（Lucas–Kanade，四層） */
export function makeFlow(w, h) {
  const LV = 4, mk = () => Array.from({ length: LV }, (_, l) => ({ w: w >> l, h: h >> l, g: new Float32Array((w >> l) * (h >> l)) })); let A = mk(), B = mk(), n = 0;
  const load = px => { [A, B] = [B, A]; n++; const g = B[0].g; for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = px[j] * 0.3 + px[j + 1] * 0.59 + px[j + 2] * 0.11; for (let l = 1; l < LV; l++) { const s = B[l - 1], d = B[l]; for (let y = 0, i = 0; y < d.h; y++) for (let x = 0, j = y * 2 * s.w; x < d.w; x++, i++, j += 2) d.g[i] = (s.g[j] + s.g[j + 1] + s.g[j + s.w] + s.g[j + s.w + 1]) / 4; } };
  const at = (I, x, y) => { const a = x | 0, b = y | 0, u = x - a, v = y - b, o = b * I.w + a, g = I.g; return (g[o] * (1 - u) + g[o + 1] * u) * (1 - v) + (g[o + I.w] * (1 - u) + g[o + I.w + 1] * u) * v; };
  const R = 3;
  function point(x, y, gx, gy) {
    for (let l = LV - 1; l >= 0; l--) {
      const P = A[l], N = B[l], k = 1 / (1 << l), px = (x + 0.5) * k - 0.5, py = (y + 0.5) * k - 0.5; if (px < R + 2 || py < R + 2 || px > P.w - R - 3 || py > P.h - R - 3) { if (l) continue; return null; }
      let a = 0, b = 0, c = 0; const T = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = px + i, Y = py + j, ix = (at(P, X + 1, Y) - at(P, X - 1, Y)) / 2, iy = (at(P, X, Y + 1) - at(P, X, Y - 1)) / 2; T.push(at(P, X, Y), ix, iy); a += ix * ix; b += ix * iy; c += iy * iy; }
      const det = a * c - b * b; if (a + c - Math.sqrt((a - c) ** 2 + 4 * b * b) < 60 || det < 1) { if (l) continue; return null; }
      let e = 0; for (let it = 0; it < 6; it++) { let p = 0, q = 0, o = 0; e = 0; const ox = px + gx * k, oy = py + gy * k; if (ox < R + 1 || oy < R + 1 || ox > P.w - R - 2 || oy > P.h - R - 2) return null; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++, o += 3) { const d = T[o] - at(N, ox + i, oy + j); p += d * T[o + 1]; q += d * T[o + 2]; e += Math.abs(d); } const dx = (c * p - b * q) / det, dy = (a * q - b * p) / det; gx += dx / k; gy += dy / k; if (dx * dx + dy * dy < 0.0009) break; }
      if (l === 0 && e / ((2 * R + 1) ** 2) > 16) return null;
    } return [gx, gy];
  }
  return { load, get ready() { return n > 1; }, clear() { n = 0; },
    /* pts：[[x,y]…]，guess：預測的位移。回傳 {m:[a,b,tx,ty], n}：x' = a x - b y + tx, y' = b x + a y + ty */
    move(pts, guess = [0, 0]) {
      const M = []; for (const [x, y] of pts) { const d = point(x, y, guess[0], guess[1]); if (d) M.push([x, y, x + d[0], y + d[1]]); } if (M.length < 6) return null; let best = null;
      const fit = S => { let n = S.length, a = 0, b = 0, c = 0, d = 0; for (const m of S) { a += m[0]; b += m[1]; c += m[2]; d += m[3]; } a /= n; b /= n; c /= n; d /= n; let s = 0, p = 0, q = 0; for (const m of S) { const x = m[0] - a, y = m[1] - b, u = m[2] - c, v = m[3] - d; s += x * x + y * y; p += x * u + y * v; q += x * v - y * u; } if (s < 20) return null; p /= s; q /= s; return [p, q, c - p * a + q * b, d - q * a - p * b]; };
      for (let t = 0; t < 24; t++) { const i = M[(t * 7) % M.length], j = M[(t * 13 + 5) % M.length]; if (i === j) continue; const f = fit([i, j]); if (!f || Math.abs(Math.hypot(f[0], f[1]) - 1) > 0.3) continue; const I = M.filter(m => Math.hypot(f[0] * m[0] - f[1] * m[1] + f[2] - m[2], f[1] * m[0] + f[0] * m[1] + f[3] - m[3]) < 1.3); if (!best || I.length > best.length) best = I; }
      if (!best || best.length < Math.max(5, M.length * 0.4)) return null; const f = fit(best); return f && Math.abs(Math.hypot(f[0], f[1]) - 1) < 0.25 ? { m: f, n: best.length } : null;
    } };
}

export function makeTracker(net, kp, knee) {
  const W = net.w, H = net.h, kw = W / 4, kh = H / 4, mw = W / 2, mh = H / 2, solver = makeSolver(kp, knee), mask = makeMask(mw, mh), blobs = makeBlobs(mw, mh), prob = [0, 1, 2].map(() => new Float32Array(mw * mh)), lum = new Float32Array(mw * mh);
  const feet = {}; let uid = 0, now = 0, vote = 0; const info = { raw: null, err: 0 };
  const blank = side => ({ side, on: false, alpha: 0, conf: 0, seen: 0, miss: 0, good: 0, S: null, f: null, pts: null, id: 0, snap: true, sure: 0.25, vel: [0, 0] });
  for (const s of [1, -1]) feet[s] = blank(s);
  /* 熱圖 -> 點（最高的格子，再用旁邊的格子算到小數） */
  function decode(K, s, use) {
    const P = [], off = s > 0 ? 0 : 11; for (let k = 0; k < 11; k++) { const ch = off + k; let m = -1, b = 0; for (let i = ch, n = 0; n < kw * kh; i += 22, n++) if (K[i] > m && (!use || use[n])) { m = K[i]; b = n; } const bx = b % kw, by = (b / kw) | 0; let x = 0, y = 0, q = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const X = bx + i, Y = by + j; if (X < 0 || Y < 0 || X >= kw || Y >= kh) continue; const v = K[(Y * kw + X) * 22 + ch] ** 2; x += X * v; y += Y * v; q += v; } P.push([(x / q + 0.5) * 4, (y / q + 0.5) * 4, m]); } return P;   // 模型輸入的像素
  }
  const FOOT = [0, 1, 2, 3, 4, 5, 6, 7, 8], hit = (P, c) => { let n = 0; for (const k of FOOT) if (P[k][2] > c) n++; return n; }, avg = (P, L) => L.reduce((a, k) => a + P[k][2], 0) / L.length, mean = P => Math.max(avg(P, FOOT), avg(P, [0, 1, 2, 3, 4]) * 0.85);   // 褲管蓋住腳踝、腳跟時，看得到前腳掌就算
  const sizeOf = P => Math.max(Math.hypot(P[0][0] - P[8][0], P[0][1] - P[8][1]), 1.6 * Math.hypot(P[3][0] - P[4][0], P[3][1] - P[4][1]), 8);

  /* 旁邊還有別人的左腳（或右腳）：點不可以一半在這隻、一半在那隻。各自只看一隻，留下完整的那一隻（已經在追蹤的優先） */
  function pick(K, M, s, P, crop, mate) {
    const c = s > 0 ? 0 : 1, { id, L } = blobs(i => M[i * 3 + c] > 0.5), big = L.map((q, i) => [q, i]).filter(([q]) => q && q.n > 40), top = Math.max(0, ...big.map(([q]) => q.n)), C = big.filter(([q]) => q.n > top * 0.3); if (C.length < 2 || C.length > 5) return P;
    const gap = (v, a, b) => Math.max(a - v, v - b, 0), seen = new Set(FOOT.map(k => { if (P[k][2] < 0.15) return 0; let m = 1e9, r = 0; for (const [q, i] of C) { const d = Math.hypot(gap(P[k][0] / 2, q.b[0], q.b[2]), gap(P[k][1] / 2, q.b[1], q.b[3])); if (d < m) { m = d; r = i; } } return r; })); seen.delete(0); if (seen.size < 2) return P;
    const N = new Uint8Array(mw * mh), Z = new Int32Array(mw * mh); let e = 0; for (let i = 0; i < N.length; i++) if (C.some(q => q[1] === id[i])) { N[i] = id[i]; Z[e++] = i; } for (let b = 0; b < e; b++) { const i = Z[b], x = i % mw; for (const j of [x ? i - 1 : -1, x < mw - 1 ? i + 1 : -1, i - mw, i + mw]) if (j >= 0 && j < N.length && !N[j]) { N[j] = N[i]; Z[e++] = j; } }   // 每一格離哪一隻最近
    const f = feet[s], all = mean(P); let best = null, top2 = all * 0.72 - (mate ? 0.1 : 0); for (const [q, me] of C) { const use = new Uint8Array(kw * kh), gx = (q.b[2] - q.b[0]) * 0.9 + 4, gy = (q.b[3] - q.b[1]) * 0.9 + 4; for (let y = 0, i = 0; y < kh; y++) for (let x = 0; x < kw; x++, i++) { const X = x * 2 + 1, Y = y * 2 + 1, o = Y * mw + X; use[i] = X > q.b[0] - gx && X < q.b[2] + gx && Y > q.b[1] - gy && Y < q.b[3] + gy && N[o] === me ? 1 : 0; }
      const R = decode(K, s, use); let v = mean(R); if (f.on && f.pts) { const k = W / crop[2], d = Math.hypot((f.pts[1][0] - crop[0]) * k - R[1][0], (f.pts[1][1] - crop[1]) * k - R[1][1]) / sizeOf(R); if (d < 0.5) v += 0.12; } if (mate) v -= 0.1 * clamp(Math.hypot(mate[1][0] - R[1][0], mate[1][1] - R[1][1]) / sizeOf(R) - 0.8, 0, 2.5); if (v > top2) { top2 = v; best = R; } }
    return best || P;
  }

  /* 一隻腳不會走到一半從左腳變成右腳：側面時模型的左右常常忽高忽低，所以把證據累積起來，要持續一陣子都像另一邊才換。
     還沒換之前，直接借用另一邊的點（左右對調：大拇趾<->小趾、內側<->外側） */
  const SWAP = [2, 1, 0, 4, 3, 5, 7, 6, 8, 9, 10];
  function keep(cand, crop, dt) {
    const held = {}; for (const s of [1, -1]) {
      const f = feet[s], o = feet[-s]; if (!f.on || !f.pts) continue; if (o.on && o.miss < 0.3) { f.sure = Math.min(1, f.sure + dt * 2); continue; }
      const Q = cand[-s], a = mean(cand[s]), b = mean(Q), k = W / crop[2], L = sizeOf(Q); let d = 0; for (const i of [1, 5, 8]) d += Math.hypot((f.pts[i][0] - crop[0]) * k - Q[i][0], (f.pts[i][1] - crop[1]) * k - Q[i][1]) / 3 / L;
      const here = d < 0.35; f.sure = clamp(f.sure + (a - (here ? b : 0)) * dt * 4, 0, 1); if (here && b > a && f.sure > 0) { cand[s] = SWAP.map(i => Q[i]); cand[-s] = Q.map(([x, y, q]) => [x, y, q * 0.2]); held[s] = true; }
    } return held;
  }

  /* 模型跑完一格。crop：這次送進模型的範圍（影片像素 [x,y,w,h]）；carry：模型計算期間，每隻腳又移動了多少（光流） */
  function update(K, M, rgba, crop, vw, vh, t, carry) {
    const dt = clamp((t - now) / 1000, 0.008, 0.25), foc = focalOf(vw, vh); now = t; const fresh = {};
    for (let y = 0, i = 0; y < mh; y++) for (let x = 0; x < mw; x++, i++) { const o = (y * 2 * W + x * 2) * 4, p = o + 4, q = o + W * 4, r = q + 4; lum[i] = ((rgba[o] + rgba[p] + rgba[q] + rgba[r]) * 0.3 + (rgba[o + 1] + rgba[p + 1] + rgba[q + 1] + rgba[r + 1]) * 0.59 + (rgba[o + 2] + rgba[p + 2] + rgba[q + 2] + rgba[r + 2]) * 0.11) / 1020; }
    const cand = { 1: decode(K, 1), [-1]: decode(K, -1) }; { const mate = P => (mean(P) > 0.35 ? P : null), a = mate(cand[1]), b = mate(cand[-1]); cand[1] = pick(K, M, 1, cand[1], crop, b); cand[-1] = pick(K, M, -1, cand[-1], crop, a && mate(cand[1])); }   // 兩隻腳通常在附近：挑離另一隻近的 
    const held = keep(cand, crop, dt);
    /* 輪廓跨格穩定：腳幾乎沒動時和前一格混合，不會抖；一動就馬上用新的 */
    const same = info.raw && info.raw.crop.every((v, i) => Math.abs(v - crop[i]) < 0.5), kc = [1, 1, 1]; if (same) { for (const s of [1, -1]) { const a = info.raw.pts[s], b = cand[s]; let d = 0; for (const k of [1, 5, 8]) d = Math.max(d, Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1]) / 2); kc[s > 0 ? 0 : 1] = clamp(0.3 + d * 0.3, 0.3, 1); } kc[2] = Math.max(kc[0], kc[1]); }
    for (let i = 0, j = 0; i < mw * mh; i++, j += 3) for (let c = 0; c < 3; c++) prob[c][i] += (M[j + c] - prob[c][i]) * kc[c];
    info.raw = { crop: crop.slice(), pts: cand };
    /* 輪廓裡真的有腳：腳背到腳趾之間要落在自己的輪廓上 */
    const on = (P, ch) => Math.max(part(P, ch, [[5, 1, 0.3], [5, 1, 0.6], [5, 3, 0.5], [5, 4, 0.5], [5, 8, 0.3]]), part(P, ch, [[1, 3, 0.3], [1, 3, 0.7], [1, 4, 0.5], [3, 4, 0.3], [3, 4, 0.7]])), part = (P, ch, L) => { let s = 0; for (const [a, b, u] of L) { const x = (P[a][0] + (P[b][0] - P[a][0]) * u) / 2, y = (P[a][1] + (P[b][1] - P[a][1]) * u) / 2; const i = clamp(y | 0, 0, mh - 1) * mw + clamp(x | 0, 0, mw - 1); s += ch === 3 ? Math.min(1, prob[0][i] + prob[1][i]) : prob[ch][i]; } return s / 5; };
    for (const s of [1, -1]) { const P = cand[s], c = mean(P), m = on(P, held[s] ? 3 : s > 0 ? 0 : 1); const ok = hit(P, 0.25) >= 4 && c > (feet[s].on ? 0.22 : 0.3) && m > 0.3, soft = !ok && hit(P, 0.1) >= 7 && c > (feet[s].on ? 0.18 : 0.235) && m > 0.6; fresh[s] = { P, c, m, size: sizeOf(P), ok: ok || soft, half: soft }; }   // soft：側面、遮住一部分時信心比較低，但輪廓很完整，而且等一下算出來的姿勢要很準才算數
    /* 側面只看到一隻腳時，模型常常分不清左右，信心被分成兩半：兩邊加起來夠高、位置一樣、輪廓完整，就認比較像的那一邊 */
    if (!fresh[1].ok && !fresh[-1].ok) { const a = fresh[1], b = fresh[-1], n = Math.min(a.size, b.size); let d = 0; for (const k of [1, 5, 8]) d += Math.hypot(a.P[k][0] - b.P[k][0], a.P[k][1] - b.P[k][1]) / 3;
      const s = a.c + (feet[1].on ? 0.08 : 0) >= b.c + (feet[-1].on ? 0.08 : 0) ? 1 : -1, f = fresh[s], go = feet[s].on ? 0.8 : 1; if (d < 0.3 * n && Math.max(a.size, b.size) < 1.6 * n && f.c > 0.16 * go && a.c + b.c > 0.34 * go && hit(f.P, 0.12) >= 6 && on(f.P, 3) > 0.7) { f.ok = f.half = f.twin = true; } }
    /* 同一隻腳被同時當成左腳和右腳：留比較像的，已經在追蹤的優先。兩腳併攏時各有自己的輪廓，不算重複 */
    if (fresh[1].ok && fresh[-1].ok) { const a = fresh[1], b = fresh[-1]; let d = 0; for (const k of [1, 5, 8]) d += Math.hypot(a.P[k][0] - b.P[k][0], a.P[k][1] - b.P[k][1]) / 3; if (d < (Math.min(a.m, b.m) > 0.6 ? 0.1 : 0.3) * Math.min(a.size, b.size)) { vote += (a.c + a.m * 0.5 - b.c - b.m * 0.5 - vote) * (feet[1].on || feet[-1].on ? 0.2 : 0.6); const A = vote + (feet[1].on ? 0.12 : 0) - (feet[-1].on ? 0.12 : 0); (A > 0 ? b : a).ok = false; (A > 0 ? a : b).twin = true; } else vote = 0; } else if (fresh[1].ok !== fresh[-1].ok) { const s = fresh[1].ok ? 1 : -1, a = fresh[s], b = fresh[-s]; let d = 0; for (const k of [1, 5, 8]) d += Math.hypot(a.P[k][0] - b.P[k][0], a.P[k][1] - b.P[k][1]) / 3; const o = feet[-s], k = W / crop[2]; /* 另一隻腳剛剛還在別的地方，就不是同一隻 */ const two = o.on && o.pts && Math.hypot((o.pts[5][0] - crop[0]) * k - a.P[5][0], (o.pts[5][1] - crop[1]) * k - a.P[5][1]) > a.size * 0.4; const mid = P => FOOT.reduce((m, k) => [m[0] + P[k][0] / 9, m[1] + P[k][1] / 9], [0, 0]), A = mid(a.P), B = mid(b.P), away = Math.hypot(A[0] - B[0], A[1] - B[1]) / a.size; a.twin = !two && !(b.m > 0.6 && away > 0.5) && (b.c < 0.15 || d < 0.35 * a.size || away < 0.4);
      if (a.twin && away < 0.4) for (const k of [1, 5, 8, 9, 10]) if (b.P[k][2] > 0.25 && b.P[k][2] > a.P[k][2] * 1.5) a.P[k] = b.P[k]; }   // 同一隻腳：腳跟、小腿這些不分左右的點，用比較有把握的那一邊
    const list = [];
    for (const s of [1, -1]) {
      const f = feet[s], c = fresh[s]; f.conf = c.c;
      if (!c.ok) { f.why = `點${c.c.toFixed(2)} 輪廓${c.m.toFixed(2)}`; f.miss += dt; f.good = 0; if (f.miss > 0.45) { f.target = 0; } if (f.miss > 1.2) { const k = blank(s); k.alpha = 0; feet[s] = k; } continue; }
      const cm = carry?.[s], px = c.P.map(([x, y, q]) => { const X = crop[0] + x / W * crop[2], Y = crop[1] + y / H * crop[3]; return cm ? [cm[0] * X - cm[1] * Y + cm[2], cm[1] * X + cm[0] * Y + cm[3], q] : [X, Y, q]; });
      const len = c.size / W * crop[2], jump = f.pts ? Math.hypot(px[5][0] - f.pts[5][0], px[5][1] - f.pts[5][1]) / len : 9;
      /* 突然跳到很遠的地方：要連續兩次都在那裡才相信 */
      if (f.on && jump > 1.1 && f.miss < 0.4 && !(f.far && Math.hypot(px[5][0] - f.far[0], px[5][1] - f.far[1]) < len * 0.5)) { f.far = [px[5][0], px[5][1]]; f.why = '跳太遠'; f.miss += dt; continue; } f.far = null;
      if (!f.f || (f.on && jump > 1.1)) { f.f = c.P.map(() => [new Euro(0.7, 0.01), new Euro(0.7, 0.01)]); f.S = null; f.snap = true; }
      const scale = 300 / len; f.pts = px.map(([x, y, q], k) => { const w = clamp(q * 1.6, 0.05, 1); return [f.f[k][0].next(x, dt, w, scale), f.f[k][1].next(y, dt, w, scale), q]; });
      const n = f.pts.map(([x, y, q]) => [(x - vw / 2) / foc, (vh / 2 - y) / foc, q > 0.12 ? q : q * 0.2]);
      let S = f.S ? solver.refine(solver.make(f.S.q, f.S.t.slice(), f.S.flex, f.S.side), n, s, 7) : solver.fresh(n, s);
      if (f.S && (S.err > 0.03 || (f.tick = (f.tick || 0) + 1) % 20 === 0)) { const A = solver.fresh(n, s); if (A.err < S.err * 0.75) S = A; }
      if (!S || S.err > (!f.on && c.c < 0.42 ? 0.0125 : c.half ? 0.022 : 0.06)) { f.why = `姿勢差${S ? S.err.toFixed(3) : ''}`; f.miss += dt; continue; }
      if (f.P0) { /* 角度：動得慢就慢慢跟，轉得快就跟緊 */ const a = qang(f.P0.q, S.q), k = clamp(1 - Math.exp(-dt * (3.5 + 70 * a)), 0, 1), kz = clamp(1 - Math.exp(-dt * (3 + 50 * Math.abs(S.t[2] - f.P0.t[2]) / 0.1)), 0, 1); const q = slerp(f.P0.q, S.q, a > 1.2 ? 1 : k), z = f.P0.t[2] + (S.t[2] - f.P0.t[2]) * kz, r = z / S.t[2]; S = Object.assign(solver.make(q, [S.t[0] * r, S.t[1] * r, z], f.P0.flex + (S.flex - f.P0.flex) * clamp(k * 0.8, 0, 1), f.P0.side + (S.side - f.P0.side) * clamp(k * 0.8, 0, 1)), { err: S.err }); }
      if (!f.on || !f.P0) f.snap = true; f.P0 = S; f.S = S; if (!f.on) { f.id = ++uid; const o = feet[-s]; if (o.on && o.pts && !fresh[-s].ok && Math.hypot(o.pts[5][0] - px[5][0], o.pts[5][1] - px[5][1]) < len * 0.4) { f.alpha = o.alpha; f.target = o.target; f.good = 2; feet[-s] = blank(-s); } } f.on = true; f.miss = 0; f.hid = false; f.good += 1; if (f.good >= 2 || c.c > 0.5) f.target = 1;
      const b = [1e9, 1e9, -1e9, -1e9]; for (const k of FOOT) { const x = c.P[k][0] / 2, y = c.P[k][1] / 2; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } const g = c.size / 2 * 0.3; f.len = c.size / 2; f.box = [b[0] - g, b[1] - g, b[2] + g, b[3] + g]; list.push({ side: s, box: f.box, len: f.len, twin: c.twin, hull: c.P.slice(0, 9).filter(p => p[2] > 0.35).map(p => [p[0] / 2, p[1] / 2]), P: c.P.map((_, k) => { const p = solver.point(k, S, s); let X = p[0] / -p[2] * foc + vw / 2, Y = vh / 2 - p[1] / -p[2] * foc; if (cm) { const d = cm[0] * cm[0] + cm[1] * cm[1], a = X - cm[2], b = Y - cm[3]; X = (cm[0] * a + cm[1] * b) / d; Y = (cm[0] * b - cm[1] * a) / d; } return [(X - crop[0]) / crop[2] * mw, (Y - crop[1]) / crop[3] * mh]; }) });
    }
    mask.build(prob, lum, list); info.Y = lum.reduce((a, b) => a + b, 0) / lum.length;
    /* 這一格認不到的腳：如果是被另一隻腳或褲管蓋住，蓋住的地方馬上不畫；蓋掉一半以上就淡出 */
    for (const s of [1, -1]) { const f = feet[s]; if (!f.on || !f.miss || !f.F || !f.F.crop.every((v, i) => Math.abs(v - crop[i]) < crop[2] * 0.03)) continue; const a = s > 0 ? 0 : 1, m = f.F.m, o = mask.out; let all = 0, hid = 0; for (let i = a, j = 1 - a, k = 2; i < m.length; i += 4, j += 4, k += 4) { m[j] = o[j]; m[k] = o[k]; if (m[i] > 128) { all++; if (o[j] > 128 || o[k] > 128) hid++; } } if (hid > all * 0.5) { f.target = 0; f.hid = true; } }
    /* 每隻腳留一份自己的輪廓：下一格認不到時，襪子先照原來的樣子留在原地 */
    for (const { side } of list) { const f = feet[side], m = f.F?.m || new Uint8Array(mask.out.length); m.set(mask.out); f.F = { m, w: mw, h: mh, crop: crop.slice() }; const c = carry?.[side]; if (c) slide(f, c); }
  }
  /* 輪廓跟著腳移動（平移＋縮放；兩格之間的旋轉很小，由網格自己轉） */
  const slide = (f, m) => { const P = f.pts[5], k = Math.hypot(m[0], m[1]), d = k * k, x = (m[0] * (P[0] - m[2]) + m[1] * (P[1] - m[3])) / d, y = (-m[1] * (P[0] - m[2]) + m[0] * (P[1] - m[3])) / d, r = f.F.crop; f.F.crop = [P[0] + (r[0] - x) * k, P[1] + (r[1] - y) * k, r[2] * k, r[3] * k]; };
  /* 兩次辨識之間用光流推：m 是影片像素上的相似變換 */
  function push(s, m, vw, vh) {
    const f = feet[s]; if (!f.S || !f.pts) return; const foc = focalOf(vw, vh), k = Math.hypot(m[0], m[1]), r = Math.atan2(m[1], m[0]), c = f.S.t, z = -c[2], x = c[0] / z * foc + vw / 2, y = vh / 2 - c[1] / z * foc, X = m[0] * x - m[1] * y + m[2], Y = m[1] * x + m[0] * y + m[3], Z = z / k, a = -r / 2, q = f.S.q, e = [0, 0, Math.sin(a), Math.cos(a)];
    const Q = [e[3] * q[0] - e[2] * q[1], e[3] * q[1] + e[2] * q[0], e[3] * q[2] + e[2] * q[3], e[3] * q[3] - e[2] * q[2]]; f.S = f.P0 = Object.assign(solver.make(Q, [(X - vw / 2) / foc * Z, (vh / 2 - Y) / foc * Z, -Z], f.S.flex, f.S.side), { err: f.S.err });
    f.pts = f.pts.map(([px, py, q], i) => { const nx = m[0] * px - m[1] * py + m[2], ny = m[1] * px + m[0] * py + m[3]; f.f[i][0].shift(nx - px); f.f[i][1].shift(ny - py); return [nx, ny, q]; }); if (f.F) slide(f, m);
  }
  const fade = dt => { for (const s of [1, -1]) { const f = feet[s], g = f.target || 0; f.alpha = g > f.alpha ? Math.min(g, f.alpha + dt / 0.18) : Math.max(g, f.alpha - dt / (f.hid ? 0.12 : 0.35)); } };
  /* 下一次要看的範圍：平常看整個畫面；腳太小時靠近一點看 */
  const full = ([x, y, w, h]) => { const A = W / H; if (w / h > A) { const q = w / A; return [x, y - (q - h) / 2, w, q]; } const q = h * A; return [x - (q - w) / 2, y, q, h]; };
  function crop(vis) {
    const A = W / H, [x, y, w, h] = full(vis), on = [1, -1].map(s => feet[s]).filter(f => f.on && f.pts && f.miss < 0.3);
    if (on.length) { const P = on.flatMap(f => f.pts.slice(0, 9)), xs = P.map(p => p[0]), ys = P.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), L = Math.max(...on.map(f => Math.hypot(f.pts[0][0] - f.pts[8][0], f.pts[0][1] - f.pts[8][1]))); const nh = Math.max((d - c) + L * 2.2, ((b - a) + L * 1.6) / A, h * 0.4); if (nh < h * 0.85) { const nw = nh * A; return [clamp((a + b) / 2 - nw / 2, x, x + w - nw), clamp((c + d) / 2 - nh / 2 + L * 0.25, y, y + h - nh), nw, nh]; } } return [x, y, w, h];
  }
  return { feet: () => [feet[1], feet[-1]], foot: s => feet[s], update, push, fade, crop, full, info, solver, probs: prob, reset() { for (const s of [1, -1]) feet[s] = blank(s); } };
}

/* 一格畫面的處理流程：取樣 -> 光流往前推 -> 模型 -> 修正。網頁和測試用同一份 */
const LINES = [[0, 3], [2, 4], [3, 4], [0, 5], [2, 5], [5, 6], [5, 7], [3, 6], [4, 7], [1, 5]], GRID = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) GRID.push([(x + 0.5) / 5, (y + 0.5) / 8]);
const compose = (m, p) => (p ? [m[0] * p[0] - m[1] * p[1], m[1] * p[0] + m[0] * p[1], m[0] * p[2] - m[1] * p[3] + m[2], m[1] * p[2] + m[0] * p[3] + m[3]] : m);
export function makePipe(net, kp, knee) {
  const T = makeTracker(net, kp, knee), W = net.w, H = net.h, flow = makeFlow(W, H);
  let vw = 0, vh = 0, view = null, crop = null, pv = null, pn = null, carry = {};
  const near = (p, q, t) => p && p.every((v, i) => Math.abs(v - q[i]) < q[2] * t);
  return {
    T, get crop() { return crop; }, get size() { return [vw, vh]; },
    /* D：畫布（已經放進這一格鏡頭畫面），由顯示卡縮小後讀回來 */
    async grab(D, w, h, vis) {
      if (w !== vw || h !== vh) { vw = w; vh = h; T.reset(); crop = view = null; } const f = T.full(vis); if (!near(view, f, 0.002)) { view = f; flow.clear(); }
      const want = T.crop(vis); if (near(f, want, 0.1)) crop = f; else if (!near(crop, want, 0.12)) crop = want;
      const one = crop === f || near(crop, view, 0.002), r = await D.grab(one ? [view] : [view, crop], W, H); pv = r[0]; pn = one ? pv : r[1];
    },
    still() { flow.clear(); },
    /* 每隻腳各自往前推；腳上紋理不夠時，用整個畫面的移動（手機在動）代替 */
    follow() {
      flow.load(pv); if (!flow.ready) return; const k = view[2] / W, toVideo = ([p, q, c, d]) => [p, q, c * k + view[0] - p * view[0] + q * view[1], d * k + view[1] - q * view[0] - p * view[1]]; let all;
      for (const f of T.feet()) {
        if (!f.on || !f.pts) continue; const p = f.pts.map(([x, y]) => [(x - view[0]) / k, (y - view[1]) / k]), G = []; for (const [i, j] of LINES) for (const u of [0.15, 0.5, 0.85]) G.push([p[i][0] + (p[j][0] - p[i][0]) * u, p[i][1] + (p[j][1] - p[i][1]) * u]);
        let r = flow.move(G, f.v || [0, 0]); if (!r) { if (all === undefined) all = flow.move(GRID.map(([x, y]) => [x * W, y * H]), f.v || [0, 0]); r = all; }
        const m = r ? r.m : [1, 0, (f.v?.[0] || 0) * 0.7, (f.v?.[1] || 0) * 0.7], o = p[5]; f.v = [m[0] * o[0] - m[1] * o[1] + m[2] - o[0], m[1] * o[0] + m[0] * o[1] + m[3] - o[1]];
        const q = toVideo(m); T.push(f.side, q, vw, vh); carry[f.side] = compose(q, carry[f.side]);
      }
    },
    job(t) { carry = {}; return { t, crop: crop.slice(), px: pn.slice(), vw, vh }; },
    /* lock：這一格算完才畫，不需要補位移 */
    apply(j, r, lock) { if (j.vw !== vw || j.vh !== vh) return; T.update(r[0], r[1], j.px, j.crop, vw, vh, j.t, lock ? null : carry); },
  };
}
