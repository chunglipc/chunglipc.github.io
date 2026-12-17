/* 文物典藏：信封與明信片（互動展品）
   流程：信封正面 →（打開信封）翻到背面 → 掀封口 → 一疊明信片從袋口抽出 → 攤開成十張
         → 點任一張翻面 → 「放回信封」收成一疊、放回袋內、闔封口、轉回正面。
   素材都是真實掃描（media/heritage/envelope/，公開前需審查）；封口內側沒有掃描，用示意紙色。 */
(function () {
  const root = document.querySelector('[data-ev]');
  if (!root) return;
  const DIR = 'media/heritage/envelope/';
  // 卡片標題取自每張明信片背面印的篇名與標題
  const CARDS = [
    { t: '中壢教會夜景外觀', s: '教堂篇' },
    { t: '舊教堂外觀', s: '教堂篇' },
    { t: '舊教堂外觀', s: '教堂篇', portrait: 1 },
    { t: '女皇飯店（Queen’ Hotel）', s: '古蹟篇' },
    { t: '鍾氏傳道師', s: '歷任傳教師篇' },
    { t: '懷念高端莊牧師夫婦', s: '歷任傳教師篇', portrait: 1 },
    { t: '五股陳炮長老後裔介紹', s: '歷任傳教師篇' },
    { t: '懷念吳清鎰牧師夫婦', s: '歷任傳教師篇', portrait: 1 },
    { t: '敬愛的陳蘭奇牧師', s: '歷任傳教師篇' },
    { t: '徐氏家族傳道師', s: '歷任傳教師篇' },
  ].map((c, i) => {
    const n = String(i + 1).padStart(2, '0');
    return Object.assign(c, { f: `${DIR}c${n}-f.webp`, b: `${DIR}c${n}-b.webp`, fz: `${DIR}c${n}-fz.webp`, bz: `${DIR}c${n}-bz.webp` });
  });
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => reduceMQ.matches || root.classList.contains('reduce');
  const T = { move: 800, flip: 900, flap: 750, card: 900, turn: 800 };
  const wait = ms => new Promise(r => setTimeout(r, reduced() ? 0 : ms + 40));


  const zsvg = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const Z_ICONS = {
    full: zsvg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>'),   // 放大成原尺寸
    fit: zsvg('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),                                    // 縮回符合畫面
    close: zsvg('<path d="M6 6l12 12M18 6L6 18"/>'),
  };
  function setFitBtn(full) {
    const b = zoom.querySelector('[data-z="fit"]'), t = full ? '符合畫面' : '原尺寸';
    b.innerHTML = full ? Z_ICONS.fit : Z_ICONS.full; b.title = t; b.setAttribute('aria-label', t);
  }

  // 放回信封：信封加向下箭頭
  const BACK_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="10" width="18" height="11" rx="1.5"/><path d="M3.5 11l8.5 6 8.5-6M12 2.5v7M9 6.5l3 3 3-3"/></svg>';

  root.innerHTML = `
    <div class="ev-stage">
      <div class="ev-scene">
        <div class="ev-env">
          <div class="ev-flip">
            <div class="ev-face front"><img src="${DIR}env-front-t.webp" width="720" height="555" alt="中壢長老教會歷史資料館承製的信封正面：教會徽章、教會名稱與舊禮拜堂照片，印有「歷史是上帝愛的見證」。" data-ev-front></div>
            <div class="ev-face back" role="img" aria-label="信封背面：封口與「中壢長老教會行政委員會 歷史資料館承製」字樣。"></div>
          </div>
          <div class="ev-open" aria-hidden="true">
            <div class="ev-inside"></div>
            <div class="ev-flap"><i class="out"></i><i class="in"></i></div>
            <span class="ev-card"><span class="ev-card-in"><span class="f"><img alt=""></span></span></span>
            <div class="ev-body"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="ev-cap" aria-live="polite" data-ev-cap>信封正面<small>中壢長老教會 歷史資料館承製</small></div>
    <div class="ev-bar">
      <button type="button" class="btn primary" data-act="open">打開信封</button>
      <button type="button" class="btn ev-ic" data-act="close" hidden title="放回信封" aria-label="放回信封">${BACK_ICON}</button>
    </div>
    <div class="ev-grid" hidden></div>
    <div class="ev-bar" data-ev-endbar hidden><button type="button" class="btn ev-ic" data-act="close" title="放回信封" aria-label="放回信封">${BACK_ICON}</button></div>
    <dialog class="ev-zoom" aria-label="放大檢視">
      <div class="ev-zoom-top"><b data-ev-ztitle></b><button type="button" data-z="fit"></button><button type="button" data-z="close" title="關閉" aria-label="關閉放大檢視">${Z_ICONS.close}</button></div>
      <div class="ev-zoom-sc"><img alt="" data-ev-zimg></div>
    </dialog>`;

  const $ = s => root.querySelector(s);
  const flap = $('.ev-flap'), stack = $('.ev-card'), stackImg = $('.ev-card img');
  const btn = a => root.querySelector(`[data-act="${a}"]`);
  const cap = $('[data-ev-cap]'), grid = $('.ev-grid');
  const zoom = $('.ev-zoom'), zimg = $('[data-ev-zimg]'), ztitle = $('[data-ev-ztitle]');
  const ZOOM_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></svg>';

  let state = 'closed', busy = false, focusAfter = null, built = false;
  const side = CARDS.map(() => 'f');

  function fit() {
    const w = Math.min(root.clientWidth || 640, 640);
    const vh = window.innerHeight || 800;
    const k = Math.min(1, w / 640, Math.max(.42, (vh - 150) / 760));
    root.style.setProperty('--k', k.toFixed(4));
  }
  fit(); addEventListener('resize', fit);

  const load = src => new Promise(res => { const im = new Image(); im.onload = im.onerror = () => res(im); im.src = src; });
  let assetsReady = null;
  function loadAssets() {
    if (!assetsReady) assetsReady = Promise.all([load(DIR + 'env-back.webp'), load(DIR + 'env-front.webp'),
      ...CARDS.flatMap(c => [load(c.f), load(c.b)])])
      .then(() => {
        const url = `url("${DIR}env-back.webp")`;
        $('.ev-face.back').style.backgroundImage = url; $('.ev-body').style.backgroundImage = url; flap.querySelector('.out').style.backgroundImage = url;
        $('[data-ev-front]').src = DIR + 'env-front.webp';
        stackImg.src = CARDS[0].f;
      });
    return assetsReady;
  }

  // 十張明信片：每張都是一個 button，點一下（或 Enter／空白鍵）翻面；右上角另有放大鈕
  function buildGrid() {
    if (built) return; built = true;
    grid.innerHTML = CARDS.map((c, i) => `
      <figure class="ev-gc" data-i="${i}">
        <button type="button" class="ev-gc-card"><span class="ev-gc-in">
          <span class="f"><img src="${c.f}" alt="明信片正面（${c.s}・${c.t}）"></span>
          <span class="b"><img src="${c.b}" alt="明信片背面文字（${c.s}・${c.t}）"></span>
        </span></button>
        <button type="button" class="ev-gc-zoom" title="放大" aria-label="放大第 ${i + 1} 張（${c.t}）">${ZOOM_ICON}</button>
        <figcaption><b>${c.t}</b>${c.s}</figcaption>
      </figure>`).join('');
    grid.querySelectorAll('.ev-gc').forEach((g, i) => setSide(i, 'f', g));
  }
  function setSide(i, s, g = grid.children[i]) {
    side[i] = s;
    const c = CARDS[i], b = g.querySelector('.ev-gc-card');
    // 直式照片的明信片：正面轉 90° 縮小放進格子；翻到背面時轉回橫式，背面文字永遠正向
    const p = c.portrait && s === 'f';
    b.style.setProperty('--r', p ? '90deg' : '0deg');
    b.style.setProperty('--s', p ? (105 / 148).toFixed(4) : '1');
    b.style.setProperty('--f', s === 'b' ? '180deg' : '0deg');
    b.setAttribute('aria-label', `第 ${i + 1} 張「${c.t}」${s === 'f' ? '正面' : '背面'}，按一下翻到${s === 'f' ? '背面' : '正面'}`);
  }

  // FLIP：每張卡從那一疊的位置飛到自己的格子（或反過來）
  function offsetFrom(el, r) {
    const g = el.getBoundingClientRect();
    return `translate(${r.left - g.left}px, ${r.top - g.top}px) scale(${r.width / g.width}, ${r.height / g.height})`;
  }
  async function spread() {
    const r = stack.querySelector('.f').getBoundingClientRect();
    grid.hidden = false; grid.classList.add('landing');
    const cards = [...grid.querySelectorAll('.ev-gc-card')];
    cards.forEach(el => { el.classList.remove('fly'); el.style.transform = offsetFrom(el, r); el.style.transitionDelay = ''; });
    root.classList.remove('gathering');
    grid.getBoundingClientRect();
    cards.forEach((el, i) => { el.classList.add('fly'); el.style.transitionDelay = reduced() ? '0s' : `${i * 70}ms`; el.style.transform = ''; });
    if (!reduced()) grid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    await wait(T.card + 70 * cards.length);
    cards.forEach(el => { el.classList.remove('fly'); el.style.transitionDelay = ''; });
    grid.classList.remove('landing');
  }
  async function gather() {
    root.classList.add('gathering');
    const r = stack.querySelector('.f').getBoundingClientRect();
    const cards = [...grid.querySelectorAll('.ev-gc-card')];
    grid.classList.add('landing');
    cards.forEach((el, i) => { el.classList.add('fly'); el.style.transitionDelay = reduced() ? '0s' : `${(cards.length - 1 - i) * 50}ms`; el.style.transform = offsetFrom(el, r); });
    await wait(T.card + 50 * cards.length);
    grid.hidden = true;
    cards.forEach(el => { el.classList.remove('fly'); el.style.transform = ''; el.style.transitionDelay = ''; });
  }

  function caption() {
    if (state === 'spread') cap.innerHTML = '十張明信片';
    else if (state === 'closed') cap.innerHTML = '信封正面<small>中壢長老教會 歷史資料館承製</small>';
  }
  function controls() {
    btn('open').hidden = state !== 'closed'; btn('open').disabled = busy;
    root.querySelectorAll('[data-act="close"]').forEach(b => { b.hidden = state !== 'spread'; b.disabled = busy; });
    root.querySelector('[data-ev-endbar]').hidden = state !== 'spread';   // 手機上卡片很長，底部也放一顆
    grid.querySelectorAll('button').forEach(b => { b.disabled = busy && b.classList.contains('ev-gc-zoom'); });
    root.setAttribute('aria-busy', busy ? 'true' : 'false');
  }
  const on = (...c) => root.classList.add(...c), off = (...c) => root.classList.remove(...c);
  // 讓上一步的 class 先生效再進下一步；不用 requestAnimationFrame，分頁在背景時才不會卡住
  const frame = () => { root.getBoundingClientRect(); return new Promise(r => setTimeout(r, 30)); };
  async function run(fn) {
    if (busy) return;              // 動畫進行中的連點一律忽略
    const had = document.activeElement;
    busy = true; controls();
    try { await fn(); } finally {
      busy = false; controls(); caption();
      // 停用期間焦點會掉到 body；結束後移到下一步的按鈕，或回到原本按的那顆
      const to = focusAfter || (root.contains(had) && !had.hidden ? had : null);
      if (to && (document.activeElement === document.body || focusAfter)) to.focus({ preventScroll: true });
      focusAfter = null;
    }
  }

  async function openEnvelope() {
    cap.innerHTML = '打開信封中…';
    await loadAssets();
    buildGrid();
    on('is-open', 'is-back');                // 信封移到下方，同時繞垂直軸轉到背面
    await wait(Math.max(T.flip, T.move));
    on('is-flat'); await frame();            // 換成平面圖層（畫面相同）
    on('flap-open'); await wait(T.flap);     // 封口沿摺線往上掀
    on('flap-behind');
    on('card-up'); await wait(T.card);       // 一疊明信片從袋口往上滑出
    on('card-out', 'is-spread', 'gathering'); await wait(T.move);   // 信封縮小留在上方
    state = 'spread';
    await spread();                          // 攤開成十張
    focusAfter = grid.querySelector('.ev-gc-card');
  }
  async function closeEnvelope() {
    state = 'closing';
    grid.querySelectorAll('.ev-gc').forEach((g, i) => { if (side[i] === 'b') setSide(i, 'f', g); });
    if (side.length && !reduced()) { stack.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); await wait(T.turn); }
    await gather();                          // 收成一疊
    off('card-out', 'gathering'); await frame();
    off('card-up'); await wait(T.card);      // 放回袋內
    off('flap-behind'); off('flap-open'); await wait(T.flap); // 闔上封口
    off('is-flat'); await frame();
    off('is-spread', 'is-back', 'is-open'); await wait(Math.max(T.flip, T.move)); // 轉回正面
    state = 'closed';
    focusAfter = btn('open');
  }

  function openZoom(i) {
    const c = CARDS[i], s = side[i];
    zoom.classList.remove('full'); setFitBtn(false);
    zimg.src = s === 'f' ? c.fz : c.bz;
    zimg.alt = `明信片${s === 'f' ? '正面' : '背面'}（${c.s}・${c.t}）`;
    ztitle.textContent = `${c.t}・${s === 'f' ? '正面' : '背面'}`;
    zoom._from = grid.children[i].querySelector('.ev-gc-zoom');
    if (zoom.showModal) zoom.showModal(); else zoom.setAttribute('open', '');
  }
  function toggleFull() {
    const full = zoom.classList.toggle('full');
    setFitBtn(full);
  }
  zimg.addEventListener('click', toggleFull);
  zoom.addEventListener('click', e => {
    const z = e.target.closest('[data-z]');
    if (z && z.dataset.z === 'fit') toggleFull();
    else if (z && z.dataset.z === 'close') zoom.close ? zoom.close() : zoom.removeAttribute('open');
    else if (e.target === zoom || e.target.classList.contains('ev-zoom-sc')) zoom.close && zoom.close();
  });
  zoom.addEventListener('close', () => zoom._from && zoom._from.focus({ preventScroll: true }));

  root.addEventListener('click', e => {
    if (state === 'closed' && e.target.closest('.ev-env')) { run(openEnvelope); return; }   // 點信封本身就打開
    const b = e.target.closest('[data-act]');
    if (b) {
      if (b.dataset.act === 'open' && state === 'closed') run(openEnvelope);
      else if (b.dataset.act === 'close' && state === 'spread') run(closeEnvelope);
      return;
    }
    const g = e.target.closest('.ev-gc');
    if (!g || state !== 'spread' || busy) return;
    const i = +g.dataset.i;
    if (e.target.closest('.ev-gc-zoom')) openZoom(i);
    else if (e.target.closest('.ev-gc-card')) {
      setSide(i, side[i] === 'f' ? 'b' : 'f');   // 每張各自翻面，不鎖其他卡
      cap.innerHTML = `${CARDS[i].t}<small>第 ${i + 1} 張・${side[i] === 'f' ? '正面' : '背面'}</small>`;
    }
  });

  controls();   // 首次只載入信封正面縮圖；其餘素材在按「打開信封」時才載入
})();
