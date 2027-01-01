/* 建堂計畫開場底圖：新堂設計圖淡入淡出輪播。
   要換圖：把 media/newchurch-slides/ 裡的 NN.webp（1600×900）和 NN-m.webp（900×506）換掉即可。
   開啟「減少動態」時只顯示第一張；其餘圖片等頁面載入完才下載。 */
(() => {
  const box = document.querySelector('.nc-slides');
  const btn = document.querySelector('.nc-pause');
  if (!box || !btn) return;
  btn.hidden = false;
  const pics = [...box.children];
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');
  let now = 0, paused = still(), busy = false, seen = true;
  const paint = () => {
    btn.setAttribute('aria-pressed', String(paused));
    btn.setAttribute('aria-label', paused ? '播放新堂圖片輪播' : '暫停新堂圖片輪播');
    box.classList.toggle('paused', paused);
  };
  const load = pic => {
    const img = pic.querySelector('img'), src = pic.querySelector('source');
    if (src.dataset.srcset) { src.srcset = src.dataset.srcset; delete src.dataset.srcset; }
    if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
    return img.decode();
  };
  const next = async () => {
    if (paused || busy || document.hidden || !seen) return;
    busy = true;
    const to = (now + 1) % pics.length;
    try {
      await load(pics[to]);
      if (!paused) { pics[now].classList.remove('on'); pics[to].classList.add('on'); now = to; }
    } catch (e) { /* 這張載不到就留在原本那張，下一輪再試 */ }
    busy = false;
  };
  btn.addEventListener('click', () => { paused = !paused; paint(); if (!paused) next(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box);
  paint();
  const start = () => setInterval(next, 5500);
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
