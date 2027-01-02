/* 認腳模型的獨立執行緒：相機畫面只在這支手機裡傳遞，不會送到網路上 */
let net = null;
onmessage = async ({ data: [what, a, id] }) => {
  try {
    if (what === 'load') {
      if (typeof OffscreenCanvas === 'undefined' || !new OffscreenCanvas(4, 4).getContext('webgl2')) throw new Error('unsupported');
      const { loadNet } = await import(new URL('net.js' + new URL(import.meta.url).search, import.meta.url)); let last = 0; net = await loadNet(a, p => { const t = performance.now(); if (p === 1 || t - last > 60) { last = t; postMessage(['progress', p]); } });
      net.gl.canvas.addEventListener('webglcontextlost', () => postMessage(['lost'])); postMessage(['ready', net.w, net.h]);
    } else if (what === 'run') {
      const r = (await net.run(a)).map(v => (v.byteLength === v.buffer.byteLength ? v : v.slice())); postMessage(['done', id, r], r.map(v => v.buffer));
    } else if (what === 'lose') net.gl.getExtension('WEBGL_lose_context').loseContext();
  } catch (e) { postMessage(['fail', id, String(e?.message || e)]); }
};
