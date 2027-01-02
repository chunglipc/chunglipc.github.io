/* 載入認腳模型。能用獨立執行緒就用，相機畫面和按鈕才不會被計算卡住；不行就在網頁裡直接算
   （Apple 的瀏覽器在獨立執行緒裡等顯示卡的方式不可靠，一律在網頁裡算） */
const HERE = new URL(import.meta.url), UA = navigator.userAgent, APPLE = /iP(hone|ad|od)/.test(UA) || (/Safari/.test(UA) && !/Chrom|Android/.test(UA));
function far(url, onProgress) {
  return new Promise((ok, no) => {
    const w = new Worker(new URL('worker.js' + HERE.search, HERE), { type: 'module' }), wait = new Map(); let n = 0, late = 0;
    const end = e => { clearTimeout(late); w.terminate(); no(e); wait.forEach(([, f]) => f(e)); wait.clear(); }, soon = ms => { clearTimeout(late); late = setTimeout(() => end(new Error('slow')), ms); };
    const net = { far: true, onlost: null, run(px) { return new Promise((f, g) => { const id = ++n, c = px.slice(); wait.set(id, [f, g]); w.postMessage(['run', c, id], [c.buffer]); }); }, lose() { w.postMessage(['lose']); }, free() { end(new Error('closed')); } };
    w.onerror = e => { e.preventDefault?.(); end(new Error('worker')); };
    w.onmessage = ({ data: [what, a, b] }) => {
      if (what === 'progress') { onProgress?.(a); if (a >= 1) soon(25000); }
      else if (what === 'ready') { clearTimeout(late); net.w = a; net.h = b; ok(net); }
      else if (what === 'done') { wait.get(a)?.[0](b); wait.delete(a); }
      else if (what === 'lost') net.onlost?.();
      else if (what === 'fail') { if (a) { wait.get(a)?.[1](new Error(b)); wait.delete(a); } else end(new Error(b)); }
    };
    w.postMessage(['load', url]);
  });
}
export async function loadBrain(url, onProgress) {
  if (!APPLE && typeof Worker === 'function' && typeof OffscreenCanvas === 'function') { try { return await far(url, onProgress); } catch (e) { if (/^net |fetch/i.test(e.message)) throw e; } }
  const net = await (await import(new URL('net.js' + HERE.search, HERE))).loadNet(url, onProgress); net.onlost = null; net.gl.canvas.addEventListener('webglcontextlost', () => net.onlost?.()); net.lose = () => net.gl.getExtension('WEBGL_lose_context').loseContext(); return net;
}
