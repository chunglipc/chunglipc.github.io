/* =========================================================
   3D 共用工具（首頁 hero3d.js、建堂頁 newchurch3d.js）
   - webglOK()：瀏覽器能不能跑 WebGL，不行就只顯示靜態圖
   - tier()：依裝置粗分畫質 0 低／1 中（手機、平板）／2 高（桌機）
   - slowNet()：省流量模式或 2G／3G 網路
   - createLoop()：繪圖迴圈
       ・畫面外、分頁切到背景就完全停止
       ・沒有東西在動時不重畫（只在需要時繪製）
       ・自動調整解析度：太慢就降，持續順暢再慢慢升回來
       ・低階裝置自動旋轉時限 30fps，手動拖曳時維持全速
   這個檔案不載入 Three.js，可以在決定要不要顯示 3D 之前先用。
   ========================================================= */
export function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl');
  } catch { return false; }
}

export function tier() {
  const mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 8;
  if (navigator.connection?.saveData || mem <= 2 || cores <= 2) return 0;
  if (matchMedia('(max-width: 900px), (pointer: coarse)').matches || mem <= 4 || cores <= 4) return 1;
  return 2;
}

/* 省流量模式或 2G：不自動下載大檔（effectiveType 是瀏覽器估的，3G 也常誤判，所以只看 2G） */
export function slowNet() {
  const c = navigator.connection;
  return !!c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''));
}
/* 網路夠快（或瀏覽器不提供資訊）才在背景補高畫質模型 */
export function fastNet() {
  const c = navigator.connection;
  return !c || (!c.saveData && (!c.effectiveType || c.effectiveType === '4g'));
}

export const reduceMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');

/* frame(now, dt) 回傳：0 = 沒變化（不用畫）、1 = 背景動畫（自動旋轉）、2 = 使用者正在操作／轉場 */
export function createLoop({ renderer, el, frame, maxDpr, minDpr = 1, ambientFps = 60 }) {
  let inView = false, pageOn = !document.hidden, raf = 0, extra = 0, last = 0, lastDraw = 0, state = 2;
  let dpr = maxDpr, win = [], calm = 0;
  renderer.setPixelRatio(dpr);
  const minGap = 1000 / ambientFps - 2;

  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) kick(2); }, { rootMargin: '80px' });
  io.observe(el);
  const onVis = () => { pageOn = !document.hidden; if (pageOn) kick(2); };
  document.addEventListener('visibilitychange', onVis);

  function start() { if (!raf && inView && pageOn) { last = 0; raf = requestAnimationFrame(tick); } }
  function kick(frames = 2) { extra = Math.max(extra, frames); start(); }

  function tick(now) {
    raf = 0;
    if (!inView || !pageOn) return;
    // 背景旋轉時，低階裝置每秒最多畫 ambientFps 張
    if (state === 1 && now - lastDraw < minGap) { raf = requestAnimationFrame(tick); return; }
    const dt = last ? now - last : 16.7;
    last = now;
    state = frame(now, Math.min(dt, 100));
    if (state) { lastDraw = now; adapt(dt); }
    if (state || extra-- > 0) raf = requestAnimationFrame(tick);
  }

  /* 自動畫質：每 40 張統計一次平均間隔 */
  function adapt(dt) {
    if (dt > 120) return;                          // 分頁剛回來、或被瀏覽器節流，不算
    win.push(state === 1 ? Math.min(dt, 1000 / ambientFps) : dt);
    if (win.length < 40) return;
    const avg = win.reduce((a, b) => a + b, 0) / win.length;
    win = [];
    const budget = state === 1 ? 1000 / ambientFps : 1000 / 60;
    if (avg > budget * 1.45 && dpr > minDpr) { dpr = Math.max(minDpr, +(dpr - .25).toFixed(2)); calm = 0; renderer.setPixelRatio(dpr); }
    else if (avg < budget * 1.08 && dpr < maxDpr && ++calm >= 4) { dpr = Math.min(maxDpr, +(dpr + .25).toFixed(2)); calm = 0; renderer.setPixelRatio(dpr); }
  }

  return {
    kick,
    get dpr() { return dpr; },
    stop() { cancelAnimationFrame(raf); raf = 0; io.disconnect(); document.removeEventListener('visibilitychange', onVis); },
  };
}
