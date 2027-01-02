/* 把襪子畫在鏡頭畫面上（WebGL2，不用 Three.js）：鏡頭畫面和襪子在同一張畫布、同一格，拍照直接取這張
   1. 人腳形狀的襪子網格（CC0 人體模型產生）照 3D 姿勢擺好，腳掌和襪筒分開彎
   2. 襪子的外緣整圈貼到真實輪廓（fit.js），從上面、側面、後面看都蓋滿真的腳
   3. 邊緣用真實輪廓裁切；褲管、另一隻腳擋在前面的地方不畫
   4. 明暗：3D 光線 × 鏡頭畫面裡這隻腳真正的光影 */
const [{ qmat, shinMat }, { makeFit }] = await Promise.all(['pose', 'fit'].map(n => import(new URL(n + '.js' + new URL(import.meta.url).search, import.meta.url))));
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const bell = (x, c, w) => Math.exp(-((x - c) ** 2) / (w * w));
/* 各款的實際差別：襪口離地的高度（公尺，照原廠模板：運動襪 18 公分、薄款 16 公分，從襪口量到腳跟，穿上後會縮短一些）、厚度（公尺）、針目大小、羅紋深淺、腳踝皺摺 */
export const KINDS = {
  fish: { name: '五餅二魚', tall: 0.195, thick: 0.0032, knit: 1, rib: 1, wrinkle: 0, lining: [0.93, 0.9, 0.83] },
  sheep: { name: '我是主羊', tall: 0.195, thick: 0.0032, knit: 1, rib: 0.85, wrinkle: 0, lining: [0.1, 0.1, 0.1] },
  water: { name: '行在水面上', tall: 0.175, thick: 0.0014, knit: 1.35, rib: 0.55, wrinkle: 0, lining: [0.93, 0.9, 0.83] },
};
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 uv; out vec3 N; out vec2 U; out vec2 S; uniform vec2 puff;
/* puff：往外多撐一圈、畫在後面的底布，萬一外緣還差一點點，也不會露出皮膚 */
void main(){ N = n; U = uv; vec3 q = p; if (puff.x > 0.) { q.xy += n.xy / max(length(n.xy), .5) * puff * smoothstep(.01, .08, uv.y) * mix(.35, 1., smoothstep(.2, .34, uv.y)); q.z += .05; } S = q.xy * .5 + .5; gl_Position = vec4(q, 1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec3 N; in vec2 U; in vec2 S; out vec4 O; uniform sampler2D tex, mask; uniform vec4 crop; uniform float side, alpha;
/* mask：r 這張圖的左腳、g 右腳、b 褲管、a 真實光影；crop：螢幕座標 -> 遮罩座標 */
vec4 M(){ vec2 z = vec2(textureSize(mask, 0)), p = (S * crop.xy + crop.zw) * z - .5, f = fract(p), g = 1. - f; p -= f;   // 平滑取樣，邊緣才不會一格一格
  vec2 a = g * g * g / 6., b = (4. - 6. * f * f + 3. * f * f * f) / 6., d = f * f * f / 6., c = 1. - a - b - d, l = a + b, h = c + d, u = (p - .5 + b / l) / z, v = (p + 1.5 + d / h) / z;
  return (texture(mask, vec2(u.x, u.y)) * l.x + texture(mask, vec2(v.x, u.y)) * h.x) * l.y + (texture(mask, vec2(u.x, v.y)) * l.x + texture(mask, vec2(v.x, v.y)) * h.x) * h.y; }
float own(vec4 m){ return side > 0. ? m.r : m.g; } float other(vec4 m){ return side > 0. ? m.g : m.r; }`;
const FS = HEAD + `
uniform sampler2D tex2; uniform float mixk, knit, rib, ek, time, clip; uniform vec3 tint;
void main(){
  vec3 n = normalize(N); vec4 m = M(); float face = n.z;
  vec3 c = mix(texture(tex, U).rgb, texture(tex2, U).rgb, mixk); c = pow(c, vec3(2.2));
  /* 針織：直行的 V 字針目；太遠看不清楚時自動淡掉，不閃爍 */
  vec2 k = vec2(U.x * 150. / knit, U.y * 250. / knit); vec2 fw = fwidth(k); float vis = 1. - smoothstep(.25, .7, max(fw.x, fw.y));
  float col = fract(k.x) - .5, v = fract(k.y + abs(col) * 1.1) - .5; float st = (1. - smoothstep(.12, .5, abs(v))) * (1. - smoothstep(.34, .5, abs(col)) * .8);
  float h = mix(.62, st, vis);
  /* 襪筒羅紋、襪口鬆緊帶、腳尖縫線 */
  float ribs = (1. - smoothstep(.33, .39, U.y)) * smoothstep(.028, .034, U.y) * rib, rv = 1. - smoothstep(.2, .6, fwidth(U.x * 52.)); float rc = cos(U.x * 52. * 6.28318);
  n.x += -sin(U.x * 52. * 6.28318) * .22 * ribs * rv; n = normalize(n);
  float seam = exp(-pow((U.y - .918) / .0035, 2.)) * smoothstep(.2, .3, U.x) * smoothstep(.8, .7, U.x), welt = exp(-pow((U.y - .031) / .004, 2.));
  float wrap = clamp(dot(n, normalize(vec3(.22, .5, .84))) * .5 + .5, 0., 1.), key = wrap * wrap;
  float lit = .34 + .80 * key; lit *= .86 + .2 * h; lit *= 1. - ribs * rv * .13 * (1. - rc) ; lit *= 1. - .24 * seam - .2 * welt;
  lit *= mix(.66, 1., smoothstep(.0, .62, face));                                   // 邊緣往下彎，比較暗
  lit *= mix(1., mix(.72, 1., smoothstep(.3, .95, own(m))), clip);                    // 靠近輪廓的地方往下彎
  vec3 col3 = c * lit + .035 * pow(1. - clamp(face, 0., 1.), 3.) * (c + .15);        // 布料邊緣的細毛
  float real = mix(1., m.a * 2., .62); col3 *= real * ek * tint; col3 = pow(max(col3, 0.), vec3(1. / 2.2));
  col3 += (fract(sin(dot(gl_FragCoord.xy + time, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .028;
  /* 裁切：邊緣照真實輪廓，中間只有褲管或另一隻腳蓋住時才不畫 */
  float edge = smoothstep(.28, .5, own(m)), block = max(smoothstep(.45, .7, m.b), smoothstep(.55, .8, other(m)) * (1. - smoothstep(.3, .5, own(m))));
  float a = mix(edge, smoothstep(.08, .22, own(m)), smoothstep(.86, .97, face)) * (1. - block); a = mix(1., a, clip);
  a *= alpha * mix(1., smoothstep(-.3, -.08, face), max(smoothstep(.18, .28, abs(U.x - .5)), smoothstep(.36, .3, U.y)));                                            // 襪子裡面那一側：腿會塞滿，看不到
  if (a < .02) discard; O = vec4(col3 * a, a);
}`;
const FLAT = HEAD + `
uniform vec3 color; uniform float mode, clip; void main(){ vec4 m = M(); float block = max(smoothstep(.45, .7, m.b), smoothstep(.55, .8, other(m)) * (1. - smoothstep(.3, .5, own(m)))); float a = alpha * mix(1., (1. - block) * smoothstep(.3, .55, own(m)), clip);
  if (mode < .5) { O = vec4(0.); return; }                                            // 看不見的小腿：只擋住襪子背面
  if (mode < 1.5) { a *= smoothstep(-.14, -.02, N.z); if (a < .02) discard; O = vec4(color * mix(.55, .8, U.y) * a, a); return; }             // 襪口的厚度
  a *= U.y * .5 * smoothstep(0., .5, N.z); O = vec4(vec3(.06, .03, .02) * a, a); }`;      // 襪口壓在腿上的淡影
const BGV = `#version 300 es
in vec2 q; out vec2 t; uniform vec4 fit; void main(){ t = q * .5 * fit.xy + fit.zw; t.y = 1. - t.y; gl_Position = vec4(q, 0., 1.); }`;
const BGF = `#version 300 es
precision highp float; in vec2 t; out vec4 O; uniform sampler2D tex; void main(){ O = vec4(texture(tex, t).rgb, 1.); }`;

/* 把鏡頭畫面的某一塊縮成模型輸入的大小：每格平均 16 個點，縮小後不會有雜點；超出畫面的地方填灰色 */
const SMF = `#version 300 es
precision highp float; in vec2 t; out vec4 O; uniform sampler2D tex; uniform vec4 crop; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { vec2 u = crop.xy + (vec2(t.x, t.y) + (vec2(i, j) - .5) * .5 * px) * crop.zw; vec2 k = step(vec2(0.), u) * step(u, vec2(1.)); c += mix(vec3(.467), texture(tex, u).rgb, k.x * k.y); } O = vec4(c * .25, 1.); }`;
const SMV = `#version 300 es
in vec2 q; out vec2 t; void main(){ t = q * .5 + .5; gl_Position = vec4(q, 0., 1.); }`;

export async function makeDrawer(canvas, base, pics, ver = '') {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl');
  const [J, B] = await Promise.all([fetch(base + 'sock.json' + ver).then(r => { if (!r.ok) throw new Error('sock'); return r.json(); }), fetch(base + 'sock.bin' + ver).then(r => { if (!r.ok) throw new Error('sock'); return r.arrayBuffer(); })]);
  const RN = J.v.length, UN = J.u, NV = RN * UN, raw = new Int16Array(B), P0 = new Float32Array(NV * 3), W0 = new Float32Array(NV), UV = new Float32Array(NV * 2);
  for (let i = 0; i < NV; i++) { for (let k = 0; k < 3; k++) P0[i * 3 + k] = raw[i * 4 + k] / 32767 * 0.32; W0[i] = raw[i * 4 + 3] / 32767; UV[i * 2] = (i % UN) / (UN - 1); UV[i * 2 + 1] = J.v[(i / UN) | 0]; }
  const normals = P => {
    const N = new Float32Array(P.length);
    for (let j = 0; j < RN; j++) for (let i = 0; i < UN; i++) {
      const a = (Math.min(RN - 1, j + 1) * UN + i) * 3, b = (Math.max(0, j - 1) * UN + i) * 3, c = (j * UN + (i + 1) % (UN - 1)) * 3, d = (j * UN + (i + UN - 2) % (UN - 1)) * 3, o = (j * UN + i) * 3;
      const x = P[a] - P[b], y = P[a + 1] - P[b + 1], z = P[a + 2] - P[b + 2], e = P[c] - P[d], f = P[c + 1] - P[d + 1], g = P[c + 2] - P[d + 2]; let X = y * g - z * f, Y = z * e - x * g, Z = x * f - y * e; const L = Math.hypot(X, Y, Z) || 1; N[o] = X / L; N[o + 1] = Y / L; N[o + 2] = Z / L;
    } return N;
  };
  /* 撫平表面：布料繃在腳上，不會跟著每個小起伏凹進去；腳尖收口的地方也補齊方向 */
  const calm = (N, n) => { const A = new Float32Array(N.length); for (let r = 0; r < n; r++) { A.set(N); for (let j = 0; j < RN; j++) for (let i = 0; i < UN; i++) { const o = (j * UN + i) * 3, a = (Math.max(0, j - 2) * UN + i) * 3, b = (Math.min(RN - 1, j + 2) * UN + i) * 3, c = (j * UN + (i + 2) % (UN - 1)) * 3, d = (j * UN + (i + UN - 3) % (UN - 1)) * 3; for (let k = 0; k < 3; k++) N[o + k] = A[o + k] * 0.4 + (A[a + k] + A[b + k] + A[c + k] + A[d + k]) * 0.15; } } for (let i = 0; i < N.length; i += 3) { const L = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= L; N[i + 1] /= L; N[i + 2] /= L; } return N; };
  /* 網格原本做到小腿中段：照每一款的高度，把襪口到腳跟的花色平均分布到實際的長度 */
  const HJ = J.v.findIndex(v => v >= 0.46), fo = j => (j * UN + (UN >> 1)) * 3, sole = Math.min(...P0.filter((_, i) => i % 3 === 1)), FL = [0]; for (let j = 1; j <= HJ; j++) FL.push(FL[j - 1] + Math.hypot(P0[fo(j) + 1] - P0[fo(j - 1) + 1], P0[fo(j) + 2] - P0[fo(j - 1) + 2]));   // 沿著正面從上到下的長度
  const cut = tall => {
    const P = P0.slice(), W = W0.slice(); let n = 0; while (n < HJ - 1 && P0[fo(n + 1) + 1] > sole + tall) n++; const s0 = FL[n] + (FL[n + 1] - FL[n]) * clamp((P0[fo(n) + 1] - sole - tall) / (P0[fo(n) + 1] - P0[fo(n + 1) + 1]), 0, 1);
    for (let j = 0; j < HJ; j++) { const s = s0 + (FL[HJ] - s0) * J.v[j] / J.v[HJ]; let k = 0; while (k < HJ - 1 && FL[k + 1] < s) k++; const t = clamp((s - FL[k]) / (FL[k + 1] - FL[k]), 0, 1); for (let i = 0; i < UN; i++) { const a = k * UN + i, b = a + UN, o = j * UN + i; for (let c = 0; c < 3; c++) P[o * 3 + c] = P0[a * 3 + c] + (P0[b * 3 + c] - P0[a * 3 + c]) * t; W[o] = W0[a] + (W0[b] - W0[a]) * t; } }
    return [P, W];
  };
  const flip = (() => { const N0 = normals(P0), i = ((RN * 0.1 | 0) * UN + (UN >> 1)) * 3; return N0[i + 2] < 0 ? -1 : 1; })();   // 正面應該朝腳尖
  /* 每一款各有厚度和皺摺 */
  const bodies = {}; for (const [k, K] of Object.entries(KINDS)) {
    const P = new Float32Array(P0.length), [C, W] = cut(K.tall), N0 = normals(C);
    for (let i = 0; i < NV; i++) { const v = UV[i * 2 + 1], a = (UV[i * 2] - 0.5) * 6.28318, f = bell(v, 0.395, 0.07) * (0.5 + 0.5 * Math.cos(a)), t = K.thick + (v < 0.03 ? 0.0007 : 0) + K.wrinkle * (f * Math.sin(v * 175 + 1.4 * Math.sin(a * 2)) + 0.35 * bell(v, 0.25, 0.1) * Math.sin(v * 90 + 1.2 * Math.sin(a * 3)) + 0.3 * Math.sin(v * 37 + a * 2) * Math.sin(a * 3 + v * 15)); for (let c = 0; c < 3; c++) P[i * 3 + c] = C[i * 3 + c] + N0[i * 3 + c] * flip * t; }
    const N = calm(normals(P), 14); for (let i = 0; i < N.length; i++) N[i] *= flip; bodies[k] = { P, N, W };
  }
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  const sock = prog(VS, FS), flat = prog(VS, FLAT), back = prog(BGV, BGF), small = prog(SMV, SMF);
  const buf = () => gl.createBuffer(), grid = (rows, cols) => { const a = []; for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const p = j * cols + i, q = p + cols; a.push(p, q, p + 1, q, q + 1, p + 1); } return new Uint16Array(a); };
  const LN = 9, mk = (n, rows) => { const vao = gl.createVertexArray(), vb = buf(), ub = buf(), ib = buf(), data = new Float32Array(n * 6), ix = grid(rows, UN); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, n * 8, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); return { vao, vb, ub, ib, data, n: ix.length }; };
  const put = (b, data, where = gl.ARRAY_BUFFER) => { gl.bindBuffer(where, b); gl.bufferSubData(where, 0, data); };
  const fit = makeFit(RN, UN, J.v), feet = {}; for (const s of [1, -1]) {
    const f = feet[s] = { body: mk(NV, RN), leg: mk(LN * UN, LN), rim: mk(3 * UN, 3), du: new Float32Array(fit.NN * 2), warm: false };
    const uv = UV.slice(); if (s < 0) for (let i = 0; i < NV; i++) uv[i * 2] = 1 - uv[i * 2]; put(f.body.ub, uv);
    const lu = new Float32Array(LN * UN * 2); for (let j = 0; j < LN; j++) for (let i = 0; i < UN; i++) { lu[(j * UN + i) * 2] = i / (UN - 1); lu[(j * UN + i) * 2 + 1] = j === 0 ? 1 : j === 1 ? 0.45 : 0; } put(f.leg.ub, lu);
    const ru = new Float32Array(3 * UN * 2); for (let j = 0; j < 3; j++) for (let i = 0; i < UN; i++) { ru[(j * UN + i) * 2] = i / (UN - 1); ru[(j * UN + i) * 2 + 1] = [1, 1, 0.1][j]; } put(f.rim.ub, ru);
  }
  const qv = gl.createVertexArray(), qb = buf(); gl.bindVertexArray(qv); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); for (const pr of [back, small]) { const ql = gl.getAttribLocation(pr.p, 'q'); gl.enableVertexAttribArray(ql); gl.vertexAttribPointer(ql, 2, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(null);
  const tx = (w, h, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const vid = tx(), mt = tx(), an = gl.getExtension('EXT_texture_filter_anisotropic'), T = {};
  const slots = []; const slot = (i, w, h) => { const o = slots[i]; if (o && o.w === w && o.h === h) return o; const t = tx(), f = gl.createFramebuffer(), b = gl.createBuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, w * h * 4, gl.DYNAMIC_READ); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); return (slots[i] = { w, h, f, b, px: new Uint8Array(w * h * 4) }); };
  let vw = 720, vh = 1280, mw = 0, lost = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  /* 三款的花色一次載好，切換時只換貼圖。「我是主羊」有角的羊要朝外，所以左腳襪筒的圖案左右對調（下半部 CLPC 不動） */
  await Promise.all(Object.keys(KINDS).map(async k => {
    const im = new Image(); im.src = pics(k); await im.decode(); const up = src => { const t = tx(0, 0, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
    const c = document.createElement('canvas'), w = c.width = 1024, h = c.height = 1536, x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h); T[k] = { 1: up(c) };
    if (k === 'sheep') { const top = Math.round(h * 0.375); x.save(); x.translate(w, 0); x.scale(-1, 1); x.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * 0.375, 0, 0, w, top); x.restore(); T[k][-1] = up(c); } else T[k][-1] = T[k][1];
  }));

  const Q = new Float32Array(NV * 3), XY = [0, 0];
  function shape(f, S, side, kind, F, foc, size, snap) {
    const { P, N, W } = bodies[kind], R = S.R, t = S.t, M = shinMat(S.flex, S.side), D = f.body.data, k2 = canvas.width / canvas.height, kv = Math.max(canvas.width / vw, canvas.height / vh), sx = 2 * kv / canvas.width, sy = 2 * kv / canvas.height;
    for (let i = 0; i < NV; i++) {
      const o = i * 3, w = W[i]; let x = P[o] * side * size, y = P[o + 1] * size, z = P[o + 2] * size, nx = N[o] * side, ny = N[o + 1], nz = N[o + 2];
      if (w > 0.002) { const a = M[0] * x + M[1] * y + M[2] * z, b = M[3] * x + M[4] * y + M[5] * z, c = M[6] * x + M[7] * y + M[8] * z, d = M[0] * nx + M[1] * ny + M[2] * nz, e = M[3] * nx + M[4] * ny + M[5] * nz, g = M[6] * nx + M[7] * ny + M[8] * nz; x += (a - x) * w; y += (b - y) * w; z += (c - z) * w; nx += (d - nx) * w; ny += (e - ny) * w; nz += (g - nz) * w; }
      const X = R[0] * x + R[1] * y + R[2] * z + t[0], Y = R[3] * x + R[4] * y + R[5] * z + t[1], Z = Math.max(0.04, -(R[6] * x + R[7] * y + R[8] * z + t[2])); Q[o] = X / Z * foc; Q[o + 1] = Y / Z * foc; Q[o + 2] = Z;   // 影片像素，中心原點，y 往上
      const d = i * 6; D[d + 3] = R[0] * nx + R[1] * ny + R[2] * nz; D[d + 4] = R[3] * nx + R[4] * ny + R[5] * nz; D[d + 5] = R[6] * nx + R[7] * ny + R[8] * nz;
    }
    /* 外緣貼到真實輪廓：位移跟著網格走，前後幾格混合，不會抖 */
    const px = size * foc / -t[2]; let dirty = false; if (F && !(F.filled && f.warm)) { dirty = fit.run(Q, D, F, side > 0 ? 0 : 1, f.du, f.warm && !snap ? 0.5 : 1, { vw, vh, foc, px }); f.warm = true; }   // 有新的辨識結果才重算
    for (let j = 0, i = 0; j < RN; j++) for (let c = 0; c < UN; c++, i++) { const o = i * 3, d = i * 6; let x = Q[o], y = Q[o + 1]; if (F) { fit.get(f.du, j, c, XY); x += XY[0] * px; y += XY[1] * px; } D[d] = x * sx; D[d + 1] = y * sy; D[d + 2] = clamp((Q[o + 2] - 0.05) / 2.4, 0, 1) * 1.9 - 0.95; }
    { const e = (RN - 1) * UN * 6, m = [0, 0, 0]; for (let c = 0; c < UN - 1; c++) for (let k = 0; k < 3; k++) m[k] += D[e + c * 6 + k] / (UN - 1); for (let c = 0; c < UN; c++) for (let k = 0; k < 3; k++) D[e + c * 6 + k] = m[k]; }   // 襪尖收口
    put(f.body.vb, D);
    /* 看不見的小腿：從襪口往上延伸；襪口的厚度 */
    const E = f.leg.data, G = f.rim.data, cx = D, top = 0, c = [0, 0, 0], up = [0, 0]; for (let i = 0; i < UN - 1; i++) for (let k = 0; k < 3; k++) c[k] += cx[(top + i) * 6 + k] / (UN - 1);
    { const z = -t[2], K = J.knee, a = mv(R, mv(M, side * K[0] * 0.3 * size, K[1] * 0.3 * size, K[2] * 0.3 * size)), b = mv(R, mv(M, side * K[0] * 0.95 * size, K[1] * 0.95 * size, K[2] * 0.95 * size)), pz = q => Math.max(0.05, z - q[2]); const za = pz(a), zb = pz(b); up[0] = ((b[0] + t[0]) / zb - (a[0] + t[0]) / za) * foc * sx; up[1] = ((b[1] + t[1]) / zb - (a[1] + t[1]) / za) * foc * sy; up[2] = (zb - za) / 2.4 * 1.9; up[3] = za / zb; }
    for (let j = 0; j < LN; j++) { const h = [0, 0.035, 0.08, 0.16, 0.28, 0.42, 0.58, 0.78, 1][j], g = (1 + (up[3] - 1) * h) * (0.965 + 0.13 * sm(0, 0.12, h) + 0.05 * sm(0.1, 0.5, h)); for (let i = 0; i < UN; i++) { const o = (j * UN + i) * 6, q = (top + i) * 6; for (let k = 0; k < 3; k++) E[o + k] = c[k] + (cx[q + k] - c[k]) * g + up[k] * h; E[o + 2] = clamp(E[o + 2] + 0.001, -0.98, 0.98); E[o + 3] = cx[q + 3]; E[o + 4] = cx[q + 4]; E[o + 5] = cx[q + 5]; } }
    for (let j = 0; j < 3; j++) { const g = [1, 0.985, 0.93][j], h = [0, 0.006, 0][j]; for (let i = 0; i < UN; i++) { const o = (j * UN + i) * 6, q = (top + i) * 6; for (let k = 0; k < 3; k++) G[o + k] = c[k] + (cx[q + k] - c[k]) * g + up[k] * h; G[o + 2] -= 0.0015; G[o + 3] = cx[q + 3]; G[o + 4] = cx[q + 4]; G[o + 5] = cx[q + 5]; } }
    /* 襪口靠小腿那一側會被小腿擋住：從正上方看時，不能讓那一圈邊浮在腿上 */
    for (let i = 0; i < UN; i++) { const o = i * 6, x = (cx[o] - c[0]) * canvas.width, y = (cx[o + 1] - c[1]) * canvas.height, r = Math.hypot(x, y) + 1e-6, go = (x * up[0] * canvas.width + y * up[1] * canvas.height) / (r * r) + 0.5 * (up[3] - 1), n = cx[o + 5], k = clamp((0.6 - n) / 0.35, 0, 1) * clamp(go / 0.3, 0, 1); for (let j = 0; j < 3; j++) G[(j * UN + i) * 6 + 5] = n - 0.7 * k; }
    /* 小腿算成往腳尖倒時多半是看錯：這時小腿不遮襪子，免得整隻襪子不見 */
    { let tx = 0, ty = 0; const o = (RN - 1) * UN * 6; for (let i = 0; i < UN - 1; i++) { tx += D[o + i * 6]; ty += D[o + i * 6 + 1]; } tx = (tx / (UN - 1) - c[0]) * canvas.width; ty = (ty / (UN - 1) - c[1]) * canvas.height; const ux = up[0] * canvas.width, uy = up[1] * canvas.height; f.hide = tx * ux + ty * uy < 0.3 * Math.hypot(tx, ty) * Math.hypot(ux, uy);
      /* 小腿把朝向鏡頭的腳面蓋掉一大片，也是看錯 */
      if (f.hide) { let rad = 0, near = 1, all = 0, hid = 0; for (let i = 0; i < UN - 1; i++) { rad = Math.max(rad, Math.hypot((D[i * 6] - c[0]) * canvas.width, (D[i * 6 + 1] - c[1]) * canvas.height)); near = Math.min(near, D[i * 6 + 2]); }
        for (let v = (RN * 0.45 | 0) * UN; v < NV; v += 7) { const d = v * 6; if (D[d + 5] < 0.35) continue; all++; const x = (D[d] - c[0]) * canvas.width, y = (D[d + 1] - c[1]) * canvas.height; for (const q of [0.08, 0.16, 0.28, 0.42, 0.58, 0.78, 1]) if (D[d + 2] > near + up[2] * q && Math.hypot(x - ux * q, y - uy * q) < rad * (1 + (up[3] - 1) * q)) { hid++; break; } }
        f.part = hid / Math.max(1, all); if (f.part > 0.05) f.hide = false; } }
    put(f.leg.vb, E); put(f.rim.vb, G); return dirty;
  }
  const mv = (m, x, y, z) => Array.isArray(x) ? mv(m, x[0], x[1], x[2]) : [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  return {
    gl, fit, part: s => feet[s].part, kp: J.kp, knee: J.knee, get lost() { return lost; },
    frame(src, w, h) { vw = w; vh = h; gl.bindTexture(gl.TEXTURE_2D, vid); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); },
    /* 讀回目前這一格的一塊或兩塊區域（影片像素 [x,y,w,h]），縮成 w×h。不會卡住網頁：顯示卡做好了才拿 */
    async grab(crops, w, h) {
      gl.activeTexture(gl.TEXTURE0); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(small.p); gl.uniform1i(small.u.tex, 0); gl.uniform2f(small.u.px, 1 / w, 1 / h); gl.bindVertexArray(qv); gl.viewport(0, 0, w, h);
      const L = crops.map((c, i) => { const o = slot(i, w, h); gl.bindTexture(gl.TEXTURE_2D, vid); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.uniform4f(small.u.crop, c[0] / vw, c[1] / vh, c[2] / vw, c[3] / vh); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, o.b); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); return o; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null);
      const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); for (let n = 0; n < 400 && !lost; n++) { await new Promise(r => setTimeout(r, 1)); const k = gl.clientWaitSync(s, 0, 0); if (k === gl.ALREADY_SIGNALED || k === gl.CONDITION_SATISFIED) break; } gl.deleteSync(s); if (lost) throw new Error('lost');
      for (const o of L) { gl.bindBuffer(gl.PIXEL_PACK_BUFFER, o.b); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, o.px); } gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); return L.map(o => o.px);
    },
    /* list：[{side, S(姿勢), alpha, snap, F:{m(RGBA 遮罩), w, h, crop}}] */
    draw(list, { kind, from = kind, mix = 1, foc, size = 1, e = 1, cast = [1, 1, 1], clip = true }) {
      if (lost) return; const W = canvas.width, H = canvas.height, k = Math.max(W / vw, H / vh);
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(back.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, vid); gl.uniform1i(back.u.tex, 0); gl.uniform4f(back.u.fit, W / (vw * k), H / (vh * k), 0.5, 0.5); gl.bindVertexArray(qv); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!list.length) return;
      let up = null;
      /* 螢幕(0~1, y 往上) -> 影片像素 -> 遮罩(0~1, y 往下) */
      const toMask = c => [W / k / c[2], -H / k / c[3], (vw / 2 - W / k / 2 - c[0]) / c[2], (vh / 2 + H / k / 2 - c[1]) / c[3]];
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const order = list.slice().sort((p, q) => p.S.t[2] - q.S.t[2]);   // 遠的先畫
      for (const o of order) {
        gl.clear(gl.DEPTH_BUFFER_BIT);   // 兩隻腳各算各的前後；誰蓋住誰由輪廓決定
        const f = feet[o.side], K = KINDS[kind], K0 = KINDS[from], G = o.F || null, crop = toMask(G ? G.crop : [0, 0, vw, vh]); const dirty = shape(f, o.S, o.side, mix < 0.5 ? from : kind, clip ? G : null, foc, size, o.snap); if (G && (G.m !== up || dirty)) { up = G.m; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, mt); if (mw !== G.w * 1000 + G.h) { mw = G.w * 1000 + G.h; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, G.w, G.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, G.m); } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, G.w, G.h, gl.RGBA, gl.UNSIGNED_BYTE, G.m); }
        const common = P => { gl.useProgram(P.p); gl.uniform1i(P.u.mask, 2); gl.uniform4fv(P.u.crop, crop); gl.uniform1f(P.u.side, o.side); gl.uniform1f(P.u.alpha, o.alpha); gl.uniform1f(P.u.clip, clip && o.F ? 1 : 0); };
        common(flat); gl.uniform1f(flat.u.mode, 0); gl.colorMask(false, false, false, false); gl.bindVertexArray(f.leg.vao); if (f.hide) gl.drawElements(gl.TRIANGLES, f.leg.n, gl.UNSIGNED_SHORT, 0); gl.colorMask(true, true, true, true);
        common(sock); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[from][o.side]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T[kind][o.side]); gl.uniform1i(sock.u.tex, 0); gl.uniform1i(sock.u.tex2, 1); gl.uniform1f(sock.u.mixk, mix); gl.uniform1f(sock.u.knit, K0.knit + (K.knit - K0.knit) * mix); gl.uniform1f(sock.u.rib, K0.rib + (K.rib - K0.rib) * mix); gl.uniform1f(sock.u.ek, e); gl.uniform3fv(sock.u.tint, cast); gl.uniform1f(sock.u.time, (performance.now() * 0.06) % 97);
        gl.bindVertexArray(f.body.vao); gl.uniform2f(sock.u.puff, 0, 0); gl.drawElements(gl.TRIANGLES, f.body.n, gl.UNSIGNED_SHORT, 0); if (G && clip) { const q = 0.016 * size * foc / -o.S.t[2] * k * 2; gl.uniform2f(sock.u.puff, q / W, q / H); gl.drawElements(gl.TRIANGLES, f.body.n, gl.UNSIGNED_SHORT, 0); }
        common(flat); gl.uniform1f(flat.u.mode, 1); gl.uniform3fv(flat.u.color, K.lining.map(v => v * e)); gl.bindVertexArray(f.rim.vao); gl.drawElements(gl.TRIANGLES, f.rim.n, gl.UNSIGNED_SHORT, 0);
        gl.depthMask(false); gl.uniform1f(flat.u.mode, 2); gl.bindVertexArray(f.leg.vao); gl.drawElements(gl.TRIANGLES, f.leg.n, gl.UNSIGNED_SHORT, 0); gl.depthMask(true);
      }
      gl.bindVertexArray(null);
    },
    reset(side) { feet[side].warm = false; feet[side].du.fill(0); },
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
