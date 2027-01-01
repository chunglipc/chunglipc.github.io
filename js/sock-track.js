/* 紀念襪試穿：從鏡頭畫面找到腳，算出腳的位置和角度（全部在使用者自己的裝置上算，不上傳畫面）
   找腳用 WebAR.rocks.hand（MIT 授權，js/webar/LICENSE），只認得「從上往下拍、腳尖朝畫面上方」的腳 */
/* 模型認的 9 個點（腳踝前後內外、腳跟內外、三個腳趾根部），換成 sock3d.js 襪子的座標：x 腳尖、y 往上、z 右腳外側 */
const P = [[-0.003, -0.483, 0.071], [0.155, -0.349, 0.077], [-0.100, -0.271, 0.197], [0.009, -0.114, 0.210], [0.060, -0.496, -0.146], [-0.079, -0.438, -0.144], [0.161, 0.246, -0.109], [0.036, 0.286, -0.060], [-0.124, 0.327, -0.057]]
  .map(([x, y, z]) => [y * 1.06 + 0.318, z * 1.06 + 0.24, x * 1.06]);
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });

export async function startTracker({ THREE, video, view, onFeet }) {
  if (!window.WEBARROCKSHAND) await script('js/webar/WebARRocksHand.js');
  const W = window.WEBARROCKSHAND, canvas = document.createElement('canvas');
  canvas.width = canvas.height = 640;   // 只看鏡頭畫面正中央的正方形：瘦長畫面整張找會常常找不到
  const pts = { true: P.map(p => new THREE.Vector3(...p)), false: P.map(([x, y, z]) => new THREE.Vector3(x, y, -z)) };
  const v = new THREE.Vector3(), dq = new THREE.Quaternion();

  /* 9 個點在畫面上的位置 → 腳在鏡頭前的位置與方向（逐步逼近，讓誤差最小） */
  const errs = (obj, img, q, t, out) => {
    let s = 0;
    for (let i = 0; i < 9; i++) { v.copy(obj[i]).applyQuaternion(q).add(t); const d = Math.max(0.05, -v.z), a = v.x / d - img[i][0], b = v.y / d - img[i][1]; if (out) { out[2 * i] = a; out[2 * i + 1] = b; } s += a * a + b * b; }
    return s;
  };
  const step = (q, t, d) => { const a = new THREE.Vector3(d[0], d[1], d[2]), n = a.length(); dq.setFromAxisAngle(n ? a.divideScalar(n) : a.set(1, 0, 0), n); return [dq.clone().multiply(q), t.clone().add(new THREE.Vector3(d[3], d[4], d[5]))]; };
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
  /* 腳太大或太小都認不到，所以沒認到時輪流換搜尋框的大小 */
  const SCAN = [[0.5, 2], [0.3, 1], [0.8, 2]]; let turn = 0, since = 0;
  const mean = (a, k) => a.reduce((s, p) => s + p[k], 0) / a.length;
  const slots = [0, 1].map(() => ({ ok: 0, miss: 0, side: null, q: null, t: null }));
  function foot(s, d, view) {
    const lm = d.landmarks, side = !!d.isRightHand;
    let good = null;
    if (d.isDetected && lm?.length === 9) {
      const img = lm.map(l => [l[0] * view.half, l[1] * view.half]);
      const toe = [mean(img.slice(6), 0), mean(img.slice(6), 1)], heel = [mean(img.slice(0, 6), 0), mean(img.slice(0, 6), 1)];
      const len = Math.max(0.01, Math.hypot(toe[0] - heel[0], toe[1] - heel[1])), roll = Math.atan2(toe[0] - heel[0], toe[1] - heel[1]), obj = pts[side];
      if (s.side !== side) { s.q = null; s.ok = 0; }
      const tries = [];
      if (s.q) tries.push(solve(obj, img, s.rq, s.rt, 10));
      const spread = r => Math.sqrt(r.e / 9) / len;
      if (!tries.length || spread(tries[0]) > 0.1) for (const a of [-0.5, 0.15, 0.7, 1.15]) {
        const q = new THREE.Quaternion().setFromRotationMatrix(pose(THREE, a)).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -roll));
        const z = 0.7 * Math.cos(a) / len, t = new THREE.Vector3(mean(img, 0) * z, mean(img, 1) * z, -z).sub(new THREE.Vector3(0.25, 0.3, 0).applyQuaternion(q));
        tries.push(solve(obj, img, q, t, 14));
      }
      const r = tries.sort((a, b) => a.e - b.e)[0], up = new THREE.Vector3(0, 1, 0).applyQuaternion(r.q), fwd = new THREE.Vector3(1, 0, 0).applyQuaternion(r.q);
      /* 看起來不像腳的就不要：點對不起來、從腳底看、腳尖朝下、太小 */
      if (r.t.z < -0.3 && spread(r) < 0.1 && up.z > -0.15 && fwd.y > 0 && len > 0.1) good = r;
    }
    if (!good) { if (++s.miss > 12) { s.ok = 0; s.q = null; } return; }
    s.miss = 0; s.ok++; s.side = side; s.p = d.detected; s.rq = good.q; s.rt = good.t;
    if (!s.q) { s.q = good.q.clone(); s.t = good.t.clone(); return; }
    /* 動得慢就多平滑（不抖），動得快就跟緊（不拖） */
    const mv = s.t.distanceTo(good.t) / Math.abs(good.t.z) + s.q.angleTo(good.q) * 0.25, k = Math.min(1, 0.12 + mv * 6);
    s.q.slerp(good.q, k); s.t.lerp(good.t, k);
  }
  await new Promise((ok, no) => W.init({
    canvas, NNsPaths: ['js/webar/NN_BAREFOOT_3.json'], maxHandsDetected: 2, freeZRot: false, videoSettings: { videoElement: video },
    scanSettings: { threshold: 0.6, multiDetectionSearchSlotsRate: 0.5, multiDetectionMaxOverlap: 0.3, multiDetectionOverlapScaleXY: [0.5, 1], multiDetectionEqualizeSearchSlotScale: true, multiDetectionForceSearchOnOtherSide: true, multiDetectionForceChirality: 1, disableIsRightHandNNEval: true, overlapFactors: [1, 1, 1], translationScalingFactors: [0.3, 0.3, 1], nScaleLevels: 2, scale0Factor: 0.5 },
    stabilizationSettings: { NNSwitchMask: { isRightHand: false, isFlipped: false } },
    callbackReady: e => (e ? no(new Error(e)) : ok()),
    callbackTrack: a => {
      const now = view(); if (!now) return; [].concat(a).forEach((d, i) => foot(slots[i], d, now));
      const t = performance.now();
      if ([].concat(a).some(d => d.isDetected)) since = t;
      else if (t - since > 700) { since = t; turn = (turn + 1) % SCAN.length; W.set_scanSettings({ scale0Factor: SCAN[turn][0], nScaleLevels: SCAN[turn][1] }); }
      const feet = slots.filter(s => s.ok > 5 && s.q).sort((x, y) => y.p - x.p);
      onFeet(feet.filter((s, i) => feet.findIndex(o => o.side === s.side) === i).map(s => ({ right: s.side, q: s.q, t: s.t })));
    },
  }));
  return { stop: () => W.destroy() };
}

/* 腳尖朝畫面上方、小腿往鏡頭和畫面下方傾 a 弧度的方向 */
export const pose = (THREE, a) => new THREE.Matrix4().makeBasis(new THREE.Vector3(0, Math.cos(a), Math.sin(a)), new THREE.Vector3(0, -Math.sin(a), Math.cos(a)), new THREE.Vector3(1, 0, 0));
