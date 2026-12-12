/* =========================================================
   相簿：PhotoSwipe 5（MIT）https://github.com/dimsemenov/PhotoSwipe
   照片清單在 js/gallery-data.js
   ========================================================= */
import PhotoSwipeLightbox from 'https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe-lightbox.esm.min.js';
import { roomsHTML, initRooms } from './rooms360.js';

const albums = (window.ALBUMS || []).filter(a => !a.hidden);
const wrap = document.getElementById('albums');
const filter = document.getElementById('album-filter');
filter.hidden = albums.length < 2;   // 只有一本相簿時不需要跳轉按鈕

albums.forEach((a, i) => {
  const sec = document.createElement('section');
  sec.className = 'pad album' + (i % 2 ? ' on-white' : '');
  sec.id = a.id;
  sec.dataset.album = a.id;
  sec.innerHTML = `
    <div class="wrap">
      <div class="album-head reveal is-in">
        <p class="eyebrow">${a.en} · ${a.photos.length} 張</p>
        <h2 class="stack-title" style="margin-top:10px">${a.title}</h2>
        <p class="prose" style="margin-top:10px">${a.desc}</p>
        ${a.fb && a.fb.length ? `<p class="album-fb"><span>在教會 Facebook 看更多：</span>${a.fb.map(f => `<a href="${f.url}" target="_blank" rel="noopener">${f.label}</a>`).join('')}</p>` : ''}
      </div>
      ${a.pano ? roomsHTML(a.photos) : a.photos.length ? `<div class="masonry" id="g-${a.id}">${a.photos.map(p => `
        <a class="ph" href="${p.src}" data-pswp-width="${p.w}" data-pswp-height="${p.h}" data-tour="${p.tour || ''}">
          <img src="${p.thumb}" alt="${p.caption}" loading="lazy" width="600" height="${Math.round(600 * p.h / p.w)}">
          <span class="ph-cap">${p.caption}</span>
        </a>`).join('')}</div>`
      : `<div class="album-empty">📷<p>這本相簿還在等你的照片。</p></div>`}
    </div>`;
  wrap.append(sec);

  const chip = document.createElement('button');
  chip.className = 'chip' + (i === 0 ? ' on' : '');
  chip.type = 'button';
  chip.textContent = a.title;
  chip.addEventListener('click', () => sec.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  filter.append(chip);

  if (a.pano) { initRooms(sec, a.photos); return; }
  if (!a.photos.length) return;
  const lb = new PhotoSwipeLightbox({
    gallery: `#g-${a.id}`,
    children: 'a.ph',
    pswpModule: () => import('https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.esm.min.js'),
    bgOpacity: 0.92,
    padding: { top: 40, bottom: 90, left: 20, right: 20 },
    closeTitle: '關閉', zoomTitle: '放大', arrowPrevTitle: '上一張', arrowNextTitle: '下一張', errorMsg: '照片載入失敗',
  });
  // 下方說明文字
  lb.on('uiRegister', () => {
    lb.pswp.ui.registerElement({
      name: 'caption', order: 9, isButton: false, appendTo: 'root',
      onInit: (el, pswp) => {
        el.className = 'pswp-caption';
        pswp.on('change', () => {
          const a = pswp.currSlide.data.element;
          el.innerHTML = `<span>${a?.querySelector('img')?.alt || ''}</span>` +
            `<small>${pswp.currIndex + 1} / ${pswp.getNumItems()}</small>`;
        });
      },
    });
  });
  lb.init();
});
