/* =========================================================
   相簿「舊堂裡的每個房間」：360° 全景（Photo Sphere Viewer 5，MIT）
   - 照片清單在 js/gallery-data.js：tour 是全景編號（media/rooms360/pXX.webp；media/pano 整個資料夾不會上線，要用的另外複製過來），
     yaw／pitch 是一開始面向的角度（度），和原本那張照片取景相同
   - 全景載入前（或裝置不支援時）先顯示原本的照片
   ========================================================= */
const CORRECTION = { pan: 0, tilt: 0, roll: -Math.PI / 2 };   // 原始照片拍攝時轉了 90°
const LITE = navigator.connection?.saveData;
const panoUrl = id => `media/rooms360/${id}${LITE ? '-m' : ''}.webp`;
const rad = d => (d * Math.PI) / 180;
const ZOOM = 22;

export function roomsHTML(photos) {
  return `
    <div class="r360">
      <div class="r360-box">
        <div class="r360-stage"></div>
        <img class="r360-poster" src="${photos[0].src}" alt="${photos[0].caption}">
        <p class="r360-cap" aria-live="polite">${photos[0].caption}</p>
        <span class="r360-hint" aria-hidden="true">360°　按住拖曳，看看四周</span>
        <div class="r360-ctl">
          <button type="button" data-act="in" aria-label="放大">＋</button>
          <button type="button" data-act="out" aria-label="縮小">－</button>
          <button type="button" data-act="full" aria-label="全螢幕" aria-pressed="false">⛶</button>
        </div>
      </div>
      <div class="r360-list" role="group" aria-label="選擇房間">
        ${photos.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}" aria-label="${p.caption}">
          <img src="${p.thumb}" alt="" loading="lazy" width="600" height="375"><span>${p.caption.split('：')[0]}</span></button>`).join('')}
      </div>
    </div>`;
}

export function initRooms(root, photos) {
  const box = root.querySelector('.r360-box');
  const poster = root.querySelector('.r360-poster');
  const cap = root.querySelector('.r360-cap');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');
  let cur = 0, shown = null, viewer = null, auto = null, starting = false, loading = false;

  const pos = p => ({ yaw: rad(p.yaw), pitch: rad(p.pitch ?? -5) });
  const ready = () => box.classList.add('is-ready');

  async function start() {
    if (starting) return;
    starting = true;
    try {
      const [{ Viewer }, { AutorotatePlugin }] = await Promise.all([
        import('@photo-sphere-viewer/core'),
        import('@photo-sphere-viewer/autorotate-plugin'),
      ]);
      const p = photos[cur];
      shown = p.tour;
      viewer = new Viewer({
        container: root.querySelector('.r360-stage'),
        panorama: panoUrl(p.tour), sphereCorrection: CORRECTION,
        defaultYaw: pos(p).yaw, defaultPitch: pos(p).pitch, defaultZoomLvl: ZOOM,
        navbar: false, mousewheel: false, loadingTxt: '載入中', lang: { loadError: '全景載入失敗' },
        plugins: [[AutorotatePlugin, { autostartDelay: still ? null : 4000, autostartOnIdle: !still, autorotateSpeed: '0.6rpm', autorotatePitch: rad(-5) }]],
      });
      auto = viewer.getPlugin(AutorotatePlugin);
      viewer.addEventListener('ready', () => { ready(); if (photos[cur] !== p) show(cur); }, { once: true });
      // 捲出畫面就停止轉動，省電
      new IntersectionObserver(([e]) => { if (!e.isIntersecting) auto.stop(); else if (!still && box.classList.contains('is-ready')) auto.start(); }).observe(box);
    } catch (err) { console.warn('360° 無法載入，改顯示照片', err); }
  }

  function show(i) {
    cur = i;
    const p = photos[i];
    cap.textContent = p.caption;
    poster.src = p.src; poster.alt = p.caption;
    root.querySelectorAll('.r360-list button').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    if (!viewer || !box.classList.contains('is-ready') || loading) return;   // 載入中就等這張載完再換
    auto.stop();
    if (shown === p.tour) { viewer.animate({ ...pos(p), zoom: ZOOM, speed: still ? 1 : '12rpm' }); return; }
    shown = p.tour;
    loading = true;
    viewer.setPanorama(panoUrl(p.tour), { position: pos(p), zoom: ZOOM, sphereCorrection: CORRECTION, showLoader: true, transition: still ? false : { speed: 800, rotation: false, effect: 'fade' } })
      .catch(() => { shown = null; }).finally(() => { loading = false; if (cur !== i) show(cur); });
  }

  function full(on) {
    box.classList.toggle('is-full', on);
    document.documentElement.classList.toggle('r360-lock', on);
    const b = box.querySelector('[data-act="full"]');
    b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? '離開全螢幕' : '全螢幕'); b.textContent = on ? '✕' : '⛶';
    viewer?.autoSize();
  }

  root.querySelector('.r360-list').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    show(+b.dataset.i);
    const r = box.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight) box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  });
  box.querySelector('[data-act="in"]').addEventListener('click', () => viewer?.zoom(Math.min(100, viewer.getZoomLevel() + 15)));
  box.querySelector('[data-act="out"]').addEventListener('click', () => viewer?.zoom(Math.max(0, viewer.getZoomLevel() - 15)));
  box.querySelector('[data-act="full"]').addEventListener('click', () => full(!box.classList.contains('is-full')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('is-full')) full(false); });
  box.addEventListener('pointerdown', e => { if (!e.target.closest('button')) box.classList.add('is-touched'); }, true);

  // 快捲到這一區時才載入全景
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '300px' });
  io.observe(box);
}
