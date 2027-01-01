/* 頁面開場的底圖輪播（建堂計畫＝新堂設計圖、教會歷史＝老照片），淡入淡出。
   建堂計畫要換圖：換掉 media/newchurch-slides/ 的 NN.webp（1600×900）和 NN-m.webp（900×506）。
   教會歷史要換圖：換掉 media/history-slides/ 的 NN.webp，說明文字在 history.html 的 data-cap。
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
    btn.setAttribute('aria-label', (paused ? '播放' : '暫停') + btn.dataset.name);
    box.classList.toggle('paused', paused);
  };
  const load = pic => {
    const img = pic.querySelector('img'), src = pic.querySelector('source');
    if (src && src.dataset.srcset) { src.srcset = src.dataset.srcset; delete src.dataset.srcset; }
    if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
    return img.decode();
  };
  const next = async () => {
    if (paused || busy || document.hidden || !seen) return;
    busy = true;
    const to = (now + 1) % pics.length;
    try {
      await load(pics[to]);
      if (!paused) { pics[now].classList.remove('on'); pics[to].classList.add('on'); now = to; if (pics[to].dataset.cap) btn.querySelector('span').textContent = pics[to].dataset.cap; }
    } catch (e) { /* 這張載不到就留在原本那張，下一輪再試 */ }
    busy = false;
  };
  btn.addEventListener('click', () => { paused = !paused; paint(); if (!paused) next(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box);
  paint();
  const start = () => setInterval(next, 5500);
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
