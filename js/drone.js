/* =========================================================
   舊堂空拍：捲動畫面 → 播放空拍環繞影格
   影格來源：2026 年舊堂空拍影片 263–292 秒，每 0.25 秒一張（media/drone/d0000.jpg…）
   ========================================================= */
(() => {
  const sec = document.querySelector('[data-drone]');
  if (!sec) return;
  const canvas = sec.querySelector('.drone-canvas');
  const ctx = canvas.getContext('2d');
  const bar = sec.querySelector('.drone-bar span');
  const caps = [...sec.querySelectorAll('.cap')];
  const N = +sec.dataset.frames;
  // WebP；手機或省流量模式用 640 寬的版本
  const small = matchMedia('(max-width: 700px)').matches || navigator.connection?.saveData;
  const path = small ? 'media/drone/m' : sec.dataset.path;
  const imgs = new Array(N);
  let current = -1, loaded = 0, started = false;

  // 接近時才開始下載（先載每 4 張，讓畫面盡快可用，再補齊其他張）
  function load() {
    if (started) return;
    started = true;
    const order = [];
    for (let step of [8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
    order.forEach(i => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { loaded++; if (i === 0 || current === -1) draw(true); if (loaded > N / 8) sec.classList.add('is-ready'); };
      im.src = `${path}${String(i).padStart(4, '0')}.${small ? 'webp' : 'jpg'}`; // 桌機 JPG 反而比 WebP 小
      imgs[i] = im;
    });
  }
  new IntersectionObserver(([e]) => e.isIntersecting && load(), { rootMargin: '1500px 0px' }).observe(sec);

  // 找最近一張已載入的影格
  function nearest(i) {
    for (let d = 0; d < N; d++) {
      for (const j of [i - d, i + d]) if (imgs[j] && imgs[j].complete && imgs[j].naturalWidth) return imgs[j];
    }
    return null;
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    draw(true);
  }

  function progress() {
    const r = sec.getBoundingClientRect();
    const total = sec.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / total));
  }

  function draw(force) {
    const p = progress();
    const i = Math.min(N - 1, Math.round(p * (N - 1)));
    bar.style.width = (p * 100) + '%';
    caps.forEach((c, k) => {
      const next = caps[k + 1] ? +caps[k + 1].dataset.at : 1.01;
      c.classList.toggle('on', p >= +c.dataset.at && p < next);
    });
    const im = nearest(i);
    if (!im) return;
    current = i;
    // 像 object-fit: cover 一樣鋪滿，加一點隨捲動的推近
    const cw = canvas.width, ch = canvas.height;
    const zoom = 1 + p * 0.08;
    const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight) * zoom;
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
  }

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; draw(); });
  }, { passive: true });
  addEventListener('resize', resize);
  resize();
})();
