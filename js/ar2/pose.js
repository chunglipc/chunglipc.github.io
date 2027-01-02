/* 由 11 個關鍵點算出一隻腳的 3D 姿勢（腳掌 6 個自由度＋小腿前後、左右傾斜）
   座標：公尺，腳踝是原點，x 往外側（左腳）、y 往上、z 往腳尖；鏡頭座標 x 右、y 上、z 朝向拿手機的人
   直接辨識：11 個點在畫面上的位置、腳的輪廓、褲管；推估：3D 角度、遠近（假設腳長約 24.5 公分）、小腿傾斜 */
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qnorm = q => { const n = Math.hypot(...q) || 1; return q.map(v => v / n); };
const qexp = (x, y, z) => { const a = Math.hypot(x, y, z), s = a < 1e-9 ? 0.5 : Math.sin(a / 2) / a; return [x * s, y * s, z * s, Math.cos(a / 2)]; };
export const qmat = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
export const slerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1; d = Math.min(1, Math.abs(d)); const o = Math.acos(d); if (o < 1e-4) return b.slice(); const k = Math.sin(o), p = Math.sin((1 - t) * o) / k, q = Math.sin(t * o) / k * s; return a.map((v, i) => v * p + b[i] * q); };
export const qang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])));
/* 小腿的旋轉：先左右（side）再前後（flex） */
export const shinMat = (flex, side) => { const c = Math.cos(flex), s = Math.sin(flex), d = Math.cos(side), e = Math.sin(side); return [d, -e, 0, c * e, c * d, -s, s * e, s * d, c]; };
const mv = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];

export function makeSolver(kp, knee) {
  const rest = { 1: kp, [-1]: kp.map(([x, y, z]) => [-x, y, z]) };
  /* side：1 左腳、-1 右腳。pts：[x, y, 信心]，以畫面中心為原點、y 往上、除以焦距 */
  const point = (i, S, side) => {
    let p = rest[side][i];
    if (i > 8) { const k = i === 9 ? 0.34 : 0.68; p = mv(shinMat(S.flex, S.side), side * knee[0] * k, knee[1] * k, knee[2] * k); }
    const R = S.R, t = S.t; return [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] + t[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] + t[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] + t[2]];
  };
  const make = (q, t, flex, side) => ({ q, t, flex, side, R: qmat(q) });
  const bump = (S, d) => make(qnorm(qmul(qexp(d[0], d[1], d[2]), S.q)), [S.t[0] + d[3], S.t[1] + d[4], S.t[2] + d[5]], S.flex + d[6], S.side + d[7]);
  const PRI = 0.035, F0 = 0.05, W = [1, 1, 0.9, 1, 1, 0.9, 0.9, 0.9, 1, 0.8, 0.6];
  function res(S, pts, side, out) {
    let n = 0;
    for (let i = 0; i < 11; i++) {
      const c = pts[i][2] * W[i], p = point(i, S, side), z = Math.max(0.05, -p[2]); let a = (p[0] / z - pts[i][0]), b = (p[1] / z - pts[i][1]);
      const e = Math.hypot(a, b) * -S.t[2] / 0.03, h = c * (e > 1 ? 1 / Math.sqrt(e) : 1); out[n++] = a * h; out[n++] = b * h;   // 離太遠的點影響變小
    }
    const k = PRI / -S.t[2]; out[n++] = (S.flex - F0) * k; out[n++] = S.side * k * 2.2; return n;
  }
  const r0 = new Float64Array(24), r1 = new Float64Array(24), J = Array.from({ length: 8 }, () => new Float64Array(24)), E = [1e-4, 1e-4, 1e-4, 1e-4, 1e-4, 1e-4, 1e-4, 1e-4];
  const cost = (r, n) => { let s = 0; for (let i = 0; i < n; i++) s += r[i] * r[i]; return s; };
  function refine(S, pts, side, iters) {
    let n = res(S, pts, side, r0), c = cost(r0, n), lam = 1e-3; const d = new Array(8).fill(0);
    for (let it = 0; it < iters; it++) {
      for (let k = 0; k < 8; k++) { d.fill(0); d[k] = E[k]; res(bump(S, d), pts, side, r1); for (let i = 0; i < n; i++) J[k][i] = (r1[i] - r0[i]) / E[k]; }
      const A = [], b = []; for (let i = 0; i < 8; i++) { A.push(new Array(8)); let s = 0; for (let k = 0; k < n; k++) s -= J[i][k] * r0[k]; b.push(s); for (let j = 0; j <= i; j++) { let q = 0; for (let k = 0; k < n; k++) q += J[i][k] * J[j][k]; A[i][j] = q; if (j < i) A[j][i] = q; } }
      let moved = false;
      for (let tries = 0; tries < 4; tries++) {
        const M = A.map((r, i) => { const q = r.slice(); q[i] += lam * (r[i] + 1e-7); q.push(b[i]); return q; });
        for (let i = 0; i < 8; i++) { let p = i; for (let k = i + 1; k < 8; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; const v = M[i][i] || 1e-12; for (let k = i + 1; k < 8; k++) { const f = M[k][i] / v; if (f) for (let j = i; j < 9; j++) M[k][j] -= f * M[i][j]; } }
        const x = new Array(8); for (let i = 7; i >= 0; i--) { let s = M[i][8]; for (let j = i + 1; j < 8; j++) s -= M[i][j] * x[j]; x[i] = s / (M[i][i] || 1e-12); }
        const a = Math.hypot(x[0], x[1], x[2]); if (a > 0.6) for (let i = 0; i < 8; i++) x[i] *= 0.6 / a;
        const N = bump(S, x); N.flex = Math.max(-1.2, Math.min(1.2, N.flex)); N.side = Math.max(-0.7, Math.min(0.7, N.side)); if (N.t[2] > -0.12) { lam *= 8; continue; }
        const m = res(N, pts, side, r1), e = cost(r1, m);
        if (e < c) { const gain = (c - e) / c; S = N; c = e; r0.set(r1); lam = Math.max(1e-6, lam / 5); moved = gain > 1e-4; break; } lam *= 6;
      }
      if (!moved) break;
    }
    S.err = Math.sqrt(c / 11) * -S.t[2]; return S;   // 平均誤差（公尺）
  }
  /* 第一次看到這隻腳：從幾個可能的角度開始，挑最吻合的 */
  function fresh(pts, side) {
    const A = pts[8], T = [0, 1].map(k => (pts[0][k] + pts[2][k] + pts[1][k]) / 3), dx = T[0] - A[0], dy = T[1] - A[1], L = Math.hypot(dx, dy) || 0.01, spin = Math.atan2(-dx, dy); let best = null;
    for (const tilt of [0.15, 0.75, 1.25, -0.5, -1.1]) for (const roll of [-0.45, 0.45]) {
      /* 從正上方看：腳尖(z)朝畫面上方(y)、腳背(y)朝鏡頭(z)；再往前後左右傾 */
      const q = qnorm(qmul(qexp(0, 0, spin), qmul(qexp(-tilt, 0, 0), qmul([0, Math.SQRT1_2, Math.SQRT1_2, 0], qexp(0, 0, roll))))), z = -0.235 * Math.max(0.35, Math.cos(tilt)) / L;
      let S = make(q, [0, 0, z], F0, 0); const c = point(5, S, side), g = pts[5]; S.t[0] = g[0] * -c[2] - c[0]; S.t[1] = g[1] * -c[2] - c[1];
      S = refine(S, pts, side, 14); const R = S.R, back = Math.max(0, -R[7]) * 0.004;   // 腳底朝鏡頭比較少見，同樣吻合時選腳背
      S.score = S.err + back; if (!best || S.score < best.score) best = S;
    }
    return best;
  }
  return { fresh, refine, point, make };
}
