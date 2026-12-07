/* =========================================================
   歷史照片牆：<div class="archive" data-archive="a04 a05 …"></div>
   照片資料在 js/archive-data.js；點開用 PhotoSwipe 5（和相簿頁同一套）
   - 縮圖 640px、延遲載入；只有點開時才下載 PhotoSwipe 與大圖
   ========================================================= */
const DATA = window.ARCHIVE || {};
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

document.querySelectorAll('[data-archive]').forEach((box, n) => {
  const ids = box.dataset.archive.trim().split(/\s+/).filter(id => DATA[id]);
  box.classList.add('masonry');
  box.id ||= 'archive-' + n;
  box.innerHTML = ids.map(id => {
    const [w, h, cap] = DATA[id];
    const tw = Math.min(640, w), th = Math.round(tw * h / w);
    return `<a class="ph" href="media/archive/${id}.webp" data-pswp-width="${w}" data-pswp-height="${h}">
      <img src="media/archive/t/${id}.webp" alt="${esc(cap)}" loading="lazy" decoding="async" width="${tw}" height="${th}">
      <span class="ph-cap">${esc(cap)}</span></a>`;
  }).join('');

  let lb = null;
  box.addEventListener('click', async e => {
    const a = e.target.closest('a.ph');
    if (!a || lb) return;                       // 第一次點才載入看圖工具
    e.preventDefault();
    const { default: PhotoSwipeLightbox } = await import('https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe-lightbox.esm.min.js');
    if (!document.querySelector('link[data-pswp]')) {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.dataset.pswp = '';
      l.href = 'https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.css';
      document.head.append(l);
    }
    lb = new PhotoSwipeLightbox({
      gallery: '#' + box.id, children: 'a.ph',
      pswpModule: () => import('https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.esm.min.js'),
      bgOpacity: 0.92, padding: { top: 40, bottom: 90, left: 20, right: 20 },
      closeTitle: '關閉', zoomTitle: '放大', arrowPrevTitle: '上一張', arrowNextTitle: '下一張', errorMsg: '照片載入失敗',
    });
    lb.on('uiRegister', () => {
      lb.pswp.ui.registerElement({
        name: 'caption', order: 9, isButton: false, appendTo: 'root',
        onInit: (el, pswp) => {
          el.className = 'pswp-caption';
          pswp.on('change', () => {
            const cur = pswp.currSlide.data.element;
            el.innerHTML = `<span>${esc(cur?.querySelector('img')?.alt || '')}</span><small>${pswp.currIndex + 1} / ${pswp.getNumItems()}</small>`;
          });
        },
      });
    });
    lb.init();
    lb.loadAndOpen([...box.querySelectorAll('a.ph')].indexOf(a));
  });
});
