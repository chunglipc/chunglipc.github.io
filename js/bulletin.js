/* =========================================================
   主日週報：書架（3D 書本）＋線上翻閱
   - 資料：js/bulletins.js（由 tools/build-bulletins.py 產生）
   - 點書背：把書抽出來、轉到封面；點封面：開始翻閱
   ========================================================= */
(() => {
  const DATA = window.BULLETINS || [];
  const shelf = document.getElementById('shelf');
  if (!shelf || !DATA.length) return;

  const dir = b => `media/bulletin/${b.date}/`;
  const ymd = d => d.replace(/-/g, '.');
  const md = d => d.slice(5).replace('-', '.');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');

  /* 頁碼：網站上的「第幾張」和原刊（PDF）的「第幾頁」不一定相同——
     奉獻報告（姓名與金額）、關懷小組聯絡資料那幾頁不公開，所以會跳號 */
  const pno = p => parseInt(p, 10);
  const totalOf = b => b.total || pno(b.pages.at(-1));
  const skippedOf = b => b.skipped || Array.from({ length: totalOf(b) }, (_, k) => k + 1).filter(n => !b.pages.some(p => pno(p) === n));

  /* 書背顏色：取自每期封面的主要顏色（build-bulletins.py 算好），依週數輪替讓相鄰的書不同色 */
  const FALLBACK = [['#c8684a', '#fff'], ['#88634d', '#fff'], ['#e1b193', '#2a1d16']];
  const spineOf = b => {
    const p = (b.palette && b.palette.length ? b.palette.slice(0, 3) : FALLBACK);
    return p[b.week % p.length];
  };

  /* ---------- 年份（左舊右新） ---------- */
  const years = [...new Set(DATA.map(b => b.date.slice(0, 4)))].sort();
  const yearBar = document.getElementById('bk-years');
  yearBar.innerHTML = years.map(y =>
    `<button type="button" role="tab" data-y="${y}"><b>${y}</b><small>${DATA.filter(b => b.date.startsWith(y)).length} 期</small></button>`).join('');
  yearBar.hidden = years.length < 2;      // 只有一個年份時不用選
  yearBar.addEventListener('click', e => {
    const t = e.target.closest('[data-y]'); if (t) showYear(t.dataset.y);
  });

  /* ---------- 書架：左邊舊、右邊新 ---------- */
  const info = document.getElementById('bk-info');
  let books = [], cur = -1, year = null;
  const px = v => parseFloat(getComputedStyle(shelf).getPropertyValue(v)) || 0;

  function showYear(y, pick) {
    if (y === year && pick === undefined) return;
    year = y;
    yearBar.querySelectorAll('[data-y]').forEach(t => {
      const on = t.dataset.y === y; t.classList.toggle('on', on); t.setAttribute('aria-selected', on);
    });
    const list = DATA.map((b, i) => [b, i]).filter(([b]) => b.date.startsWith(y)).reverse();
    shelf.innerHTML = list.map(([b, i], k) => {
      const [bg, fg] = spineOf(b);
      const delay = Math.max(0, k - list.length + 14);   // 只讓最右邊（較新）的幾本有進場動畫
      return `
      <div class="book${reduce ? '' : ' enter'}" role="listitem" data-i="${i}" style="--bg:${bg};--fg:${fg};--r:${b.ratio || 1.414};--k:${delay}">
        <button class="box" type="button" data-i="${i}" aria-label="${esc(ymd(b.date))} 第${b.week}週 ${esc(b.title)} ${esc(b.speaker)}">
          <span class="spine">
            <span class="sp-no">${b.week}</span>
            <span class="sp-date">${md(b.date)}</span>
            <span class="sp-title">${esc(b.title || '主日週報')}</span>
            ${b.speaker ? `<span class="sp-who">${esc(b.speaker)}</span>` : ''}
          </span>
          <span class="cover"><img src="${dir(b)}cover.webp" alt="" loading="lazy" decoding="async" width="520" height="${Math.round(520 * (b.ratio || 1.414))}"></span>
        </button>
        ${i === 0 ? '<span class="book-new">NEW</span>' : ''}
      </div>`;
    }).join('');
    books = [...shelf.querySelectorAll('.book')];
    books.forEach(el => el.addEventListener('animationend', e => { if (e.target === el) el.classList.remove('enter'); }));
    O = books.map(() => 0);
    cur = -1; sel = -1; mode = null;
    measure();
    select(pick ?? list.at(-1)[1], 'instant');
  }

  /* ---------- 書架動畫 ----------
     f = 目前對準第幾本（可以是小數，例如 3.4 表示在第 3、4 本之間）
     每本書的打開程度 O[k]（0 書背 ～ 1 封面）跟著 f 連續變化：拖到哪裡，那裡的書就慢慢轉開 */
  let f = 0, fv = 0, ft = 0, mode = null, loop = 0, lastT = 0, sel = -1, O = [], geo = null;
  function measure() {
    const cs = getComputedStyle(shelf), D = px('--D'), H = px('--H');
    geo = { D, gap: parseFloat(cs.columnGap) || 0, pad: parseFloat(cs.paddingLeft) || 0,
      OW: books.map(el => D * .42 + H / (parseFloat(el.style.getPropertyValue('--r')) || 1.414) * .906 + 14) };
  }
  const ease = a => a * a * (3 - 2 * a);
  const bump = t => ease(Math.max(0, 1 - Math.abs(t)));
  function centers() {
    let x = geo.pad;
    return O.map((o, k) => { const w = geo.D + (geo.OW[k] - geo.D) * o, c = x + w / 2; x += w + geo.gap; return c; });
  }
  /* 手指移動 1px，f 要變多少（讓書架大約跟著手指走） */
  function segLen() {
    const c = centers(), n = c.length;
    if (n < 2) return 1;
    const k = Math.max(0, Math.min(n - 2, Math.floor(f)));
    return Math.max(20, c[k + 1] - c[k]);
  }
  function paint() {
    books.forEach((el, k) => {
      const o = Math.round(O[k] * 1000) / 1000;
      if (el._o === o) return;
      el._o = o;
      el.style.setProperty('--o', o);
      el.style.setProperty('--lift', (o * (1 - o) * 80).toFixed(1) + 'px');   // 轉開途中稍微抽高
      el.classList.toggle('open', o > .5);
      el.classList.toggle('shut', o === 0);          // 完全闔上時封面是側面、看不到，不用畫
    });
    // 提早載入附近幾本的封面，拖到時才不會卡一下
    const near = Math.round(f);
    for (let k = Math.max(0, near - 3); k <= Math.min(books.length - 1, near + 3); k++) {
      const el = books[k];
      if (!el._eager) { el._eager = 1; const img = el.querySelector('.cover img'); img.loading = 'eager'; img.decode?.().catch(() => {}); }
    }
    const c = centers(), n = c.length;
    const k0 = Math.max(0, Math.min(n - 1, Math.floor(f))), k1 = Math.min(n - 1, k0 + 1);
    shelf.scrollLeft = c[k0] + (c[k1] - c[k0]) * (f - k0) - shelf.clientWidth / 2;
  }
  function run() { if (!loop) { lastT = performance.now(); loop = requestAnimationFrame(tick); } }
  function tick(now) {
    loop = 0;
    const dt = Math.min(40, Math.max(1, now - lastT)); lastT = now;
    const n = books.length;
    if (mode === 'coast') {                          // 放手後照速度繼續滑，慢慢停下
      fv *= Math.pow(0.95, dt / 16);
      f += fv * dt;
      if (f <= 0 || f >= n - 1) { f = Math.max(0, Math.min(n - 1, f)); fv = 0; }
      if (Math.abs(fv) < 0.0012) { mode = 'snap'; ft = Math.round(f); }
    }
    if (mode === 'snap' || mode === 'jump') {        // 停到最近的一本／點選的那本
      f += (ft - f) * (1 - Math.exp(-dt / (mode === 'jump' ? 140 : 120)));
      if (Math.abs(ft - f) < 0.002) f = ft;
    }
    let busy = mode === 'drag' || mode === 'coast' || mode === 'wheel' || f !== ft;
    const tau = mode === 'drag' || mode === 'coast' || mode === 'wheel' ? 60 : 130;
    for (let k = 0; k < n; k++) {
      // 拖曳時：越靠近對準點的書打開越多；點選時：只有點的那本打開，其他闔上
      const g = mode === 'jump' ? +(k === ft) : bump(k - f);
      O[k] += (g - O[k]) * (1 - Math.exp(-dt / tau));
      if (Math.abs(g - O[k]) < 0.002) O[k] = g; else busy = true;
    }
    if (mode !== 'jump') fillInfo(+books[Math.max(0, Math.min(n - 1, Math.round(f)))].dataset.i, false, true);
    paint();
    if (!busy && (mode === 'snap' || mode === 'jump')) { mode = null; settle(ft); }
    if (busy) run();
  }
  function settle(k) {
    sel = k; cur = +books[k].dataset.i;
    books.forEach((el, j) => el.querySelector('.box').setAttribute('aria-pressed', j === k));
    fillInfo(cur, false);
  }

  function select(i, behavior = 'smooth') {
    const k = books.findIndex(el => +el.dataset.i === i);
    if (k < 0) return;
    if (behavior === 'instant' || reduce) {
      f = ft = k; mode = null;
      O = O.map((_, j) => +(j === k));
      paint(); settle(k); fillInfo(i, true);
      return;
    }
    cur = i; sel = k;
    fillInfo(i, true);
    mode = 'jump'; ft = k; run();
  }

  /* 講題、經文、金句照標點分段，一段不夠寬才整段換行（避免「使／命」「26:20-／25」） */
  const PART = /[^，、。；：！？,;:!?–—-]*[，、。；：！？,;:!?–—-]+[」』”’）)]*|[^，、。；：！？,;:!?–—-]+$/gu, REF = /[^、；;，,]*[、；;，,]+|[^、；;，,]+$/gu;
  const lay = (el, text, re = PART) => { el.replaceChildren(...(String(text).match(re) || [text]).map(t => { const s = document.createElement('span'); s.className = 'keep'; s.textContent = t; return s; })); return el; };
  /* 下方的資訊：日期、講題、經文、講員、金句、主日直播 */
  let shown = -1, shownFull = -1;
  function fillInfo(i, animate, light = false) {
    if (i === shownFull || (light && i === shown)) return;
    const b = DATA[i];
    if (i !== shown) {
      info.querySelector('.bk-date').textContent = `${ymd(b.date)}　第 ${b.week} 週`;
      lay(info.querySelector('.bk-title'), b.title || '主日週報');
    }
    shown = i;
    if (light) return;                                // 拖曳中只換日期與講題，停下來再補完整資訊
    shownFull = i;
    info.querySelector('.bk-meta').innerHTML =
      (b.scripture ? '<div><dt>經文</dt><dd class="bk-ref"></dd></div>' : '') +
      (b.speaker ? `<div><dt>講員</dt><dd>${esc(b.speaker)}</dd></div>` : '');
    if (b.scripture) lay(info.querySelector('.bk-ref'), b.scripture, REF);
    const v = info.querySelector('.bk-verse');
    v.hidden = !b.verse;
    lay(v.querySelector('p'), b.verse || '', /[^，、。；：！？,;:!?]*[，、。；：！？,;:!?]+[」』”’）)]*|[^，、。；：！？,;:!?]+$/gu);
    v.querySelector('cite').textContent = b.verseRef || '';
    showLive(b);
    if (animate) { info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap'); }
  }

  /* ---------- 主日直播（js/livestreams.js，由 tools/fetch-livestreams.py 從 YouTube 播放清單產生） ---------- */
  const LIVE = window.LIVESTREAMS || {};
  const live = document.getElementById('bk-live');
  const LANGS = { 台語: '台語禮拜', 華語: '華語禮拜', 聯合: '聯合禮拜' };   // 兩場時先台語、後華語
  function showLive(b) {
    const v = LIVE[b.date] || {};
    const ks = v.聯合 ? ['聯合'] : Object.keys(LANGS).filter(k => v[k]);   // 合場只放一個
    if (!ks.length) {
      live.innerHTML = `<p class="bk-live-none">這週的直播影片可以到 <a href="https://www.youtube.com/channel/${window.YT_CHANNEL || 'UCh0NKtcg5sdtNdFpf2KW4Fw'}/streams" target="_blank" rel="noopener">教會 YouTube 頻道</a> 找找看</p>`;
      return;
    }
    const later = b.date > new Date().toISOString().slice(0, 10);
    live.innerHTML = `<h3>主日禮拜直播</h3><div class="bk-live-grid${ks.length > 1 ? ' two' : ''}">` + ks.map(k => {
      const id = v[k].id;
      return `<figure>
        <figcaption>${LANGS[k]}</figcaption>
        <button class="bk-player" type="button" data-id="${id}" aria-label="播放 ${ymd(b.date)} ${LANGS[k]}直播">
          <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">
          <span class="bk-play" aria-hidden="true"></span>
          ${later ? '<span class="bk-soon">預定直播・尚未開始</span>' : ''}
        </button>
      </figure>`;
    }).join('') + '</div>';
  }
  live.addEventListener('click', e => {
    const p = e.target.closest('.bk-player');
    if (p) p.outerHTML = `<div class="bk-player"><iframe src="https://www.youtube-nocookie.com/embed/${p.dataset.id}?autoplay=1&rel=0" title="主日禮拜直播" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
  });

  /* 往左／右移幾本 */
  function step(n) {
    const t = Math.max(0, Math.min(books.length - 1, sel + n));
    if (t !== sel) { select(+books[t].dataset.i); return true; }
    return false;
  }

  /* ---------- 拖曳：慢慢拉就慢慢轉、用力甩就滑得遠，停下來時對準最近的一本 ---------- */
  let drag = null, moved = false;
  const clampF = v => Math.max(0, Math.min(books.length - 1, v));
  shelf.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, lx: e.clientX, axis: null, pts: [] };
    moved = false;
    if (mode === 'coast' || mode === 'snap') { mode = 'drag'; fv = 0; drag.caught = true; }   // 滑動中按住＝停下來
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis && Math.hypot(dx, dy) > 5) drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (drag.axis !== 'x') return;
    if (!moved) {
      if (Math.abs(dx) <= 6) return;                  // 點一下時手會微微晃動，不算拖曳
      moved = true; shelf.classList.add('dragging');
      mode = 'drag'; drag.lx = e.clientX;
    }
    f = clampF(f - (e.clientX - drag.lx) / segLen());
    drag.lx = e.clientX;
    const now = performance.now();
    drag.pts.push([now, f]);
    while (drag.pts.length > 2 && now - drag.pts[0][0] > 100) drag.pts.shift();
    run();
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    shelf.classList.remove('dragging');
    if (!moved) { if (mode === 'drag') { mode = 'snap'; ft = Math.round(f); run(); } return; }
    // 放手時的速度（最後 0.1 秒）：甩得越快滑得越遠
    const p = d.pts, now = performance.now();
    fv = 0;
    if (p.length > 1 && now - p.at(-1)[0] < 60) fv = (p.at(-1)[1] - p[0][1]) / Math.max(16, p.at(-1)[0] - p[0][0]);
    fv = Math.max(-0.03, Math.min(0.03, fv));
    mode = 'coast'; run();
  };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);

  /* 觸控板左右滑：一樣慢慢轉，停下來就對準最近的一本 */
  shelf.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    mode = 'wheel';
    f = clampF(f + e.deltaX / segLen());
    run();
    clearTimeout(shelf._ws);
    shelf._ws = setTimeout(() => { mode = 'snap'; ft = Math.round(f); run(); }, 140);
  }, { passive: false });

  /* 點書背：那本轉過來（下方顯示那期的資訊）；點已經轉開的封面：開始翻閱 */
  shelf.addEventListener('click', e => {
    if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; return; }
    // 書背是 3D 轉過去的面，點到的常常是外層 .book 而不是按鈕本身
    const el = e.target.closest('.book'); if (!el) return;
    const i = +el.dataset.i, k = books.indexOf(el);
    if (i === cur && O[k] > .8) openReader(i);
    else select(i);
  }, true);
  shelf.addEventListener('dragstart', e => e.preventDefault());
  shelf.addEventListener('keydown', e => {                // 鍵盤左右鍵換書
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    if (step(e.key === 'ArrowRight' ? 1 : -1)) books[sel].querySelector('.box').focus({ preventScroll: true });
  });
  addEventListener('resize', () => { if (books.length) { measure(); books.forEach(el => { el._o = null; }); paint(); } });
  document.getElementById('bk-read').addEventListener('click', () => openReader(cur));

  /* ---------- 翻閱：所有頁面由上往下排，上下滑動閱讀 ---------- */
  const rd = document.getElementById('reader');
  const stage = rd.querySelector('.rd-stage');
  const spread = rd.querySelector('.rd-spread');
  const thumbs = rd.querySelector('.rd-thumbs');
  let book = null, lastFocus = null, term = '', curPage = -1;
  const tip = rd.querySelector('.rd-tip');
  const jump = rd.querySelector('.rd-jump');
  /* 捲動時浮出「第幾頁」，停下來一會兒就淡出 */
  let tipT = 0, hintUntil = 0;
  const pageTip = () => { if (book && curPage >= 0) tip.textContent = `${pno(book.pages[curPage])} / ${totalOf(book)}`; };
  const showTip = ms => { tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove('on'), ms); };
  const say = (text, ms) => { tip.textContent = text; hintUntil = performance.now() + ms; showTip(ms); };   // 短暫提示（縮放比例、操作說明）
  stage.addEventListener('scroll', () => {
    if (performance.now() < hintUntil) return;
    pageTip(); showTip(1200);
  }, { passive: true });

  /* ---------- 大小：整頁⇄滿寬按鈕；手機兩指縮放、點兩下放大／還原；電腦 Ctrl＋滾輪 ---------- */
  const fitBtn = rd.querySelector('.rd-fit');
  const svg = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const FIT_ICONS = {
    page: svg('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
    wide: svg('<path d="M3 5v14M21 5v14M7 12h10M10 9l-3 3 3 3M14 9l3 3-3 3"/>'),
    reset: svg('<circle cx="11" cy="11" r="6.5"/><path d="M8 11h6M16 16l4.5 4.5"/>'),
  };
  const MAX_ZOOM = 4;
  let zoom = 1, fit = false;
  const ratio = () => (book && book.ratio) || 1.414;
  const padX = () => { const c = getComputedStyle(stage); return parseFloat(c.paddingLeft) + parseFloat(c.paddingRight); };
  const wideW = () => Math.min(860, stage.clientWidth - padX());                  // 滿寬
  const pageW = () => Math.min(wideW(), (stage.clientHeight - 8) / ratio());  // 一頁剛好放進畫面
  function layout() {
    if (!stage.clientWidth) return;
    spread.style.width = Math.floor((fit ? pageW() : wideW()) * zoom) + 'px';
    stage.classList.toggle('is-fit', fit && zoom === 1);
    const zoomed = zoom > 1.01;
    fitBtn.hidden = !zoomed && pageW() > wideW() - 24;                        // 直式手機本來就看得到整頁，不需要切換
    // 只放圖示：整頁＝四角往內收、滿寬＝左右撐開、還原＝放大鏡減號（文字放在 aria-label 和 title）
    const kind = zoomed ? 'reset' : fit ? 'wide' : 'page';
    if (fitBtn.dataset.icon !== kind) { fitBtn.dataset.icon = kind; fitBtn.innerHTML = FIT_ICONS[kind]; }
    fitBtn.title = zoomed ? '還原大小' : fit ? '滿寬' : '整頁';
    fitBtn.setAttribute('aria-label', zoomed ? '還原成原本大小' : fit ? '切換成滿寬，字比較大' : '切換成一次看一整頁');
  }
  /* 記住畫面上 (x, y) 指著哪一頁的哪裡；改完大小後，把同一個地方放回 (x2, y2) */
  function anchor(x, y) {
    const pages = [...spread.children];
    const el = pages.find(p => p.getBoundingClientRect().bottom > y) || pages.at(-1);
    if (!el) return () => {};
    const r = el.getBoundingClientRect(), u = (x - r.left) / r.width, v = (y - r.top) / r.height;
    return (x2 = x, y2 = y) => {
      const n = el.getBoundingClientRect();
      stage.scrollLeft += n.left + u * n.width - x2;
      stage.scrollTop += n.top + v * n.height - y2;
    };
  }
  const clampZoom = z => Math.max(1, Math.min(MAX_ZOOM, z));
  function zoomTo(z, x, y) {
    const put = anchor(x, y);
    zoom = clampZoom(z); if (zoom < 1.04) zoom = 1;
    layout(); put();
    say(Math.round(zoom * 100) + '%', 900);
  }
  fitBtn.addEventListener('click', () => {
    const k = curPage;
    if (zoom > 1.01) { const r = stage.getBoundingClientRect(); zoomTo(1, r.left + r.width / 2, r.top + r.height / 2); }
    else { fit = !fit; layout(); goPage(k, 'instant'); }
    if (fitBtn.hidden) rd.querySelector('.rd-close').focus({ preventScroll: true });
  });
  new ResizeObserver(() => {
    if (rd.hidden || stage.hidden || !book) return;
    const r = stage.getBoundingClientRect(), put = anchor(r.left + r.width / 2, r.top + 20);
    layout(); put();
  }).observe(stage);

  // 兩指縮放：過程只用 transform（順），放開才真正改大小（文字才清楚）
  let pinch = null;
  const two = t => ({ x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2, d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1 });
  stage.addEventListener('touchstart', e => {
    if (e.touches.length !== 2 || pinch) return;
    if (e.cancelable) e.preventDefault();
    const p = two(e.touches), r = spread.getBoundingClientRect();
    pinch = { p, z: zoom, s: 1, now: p, put: anchor(p.x, p.y) };
    spread.style.transformOrigin = `${p.x - r.left}px ${p.y - r.top}px`;
  }, { passive: false });
  stage.addEventListener('touchmove', e => {
    if (!pinch || e.touches.length < 2) return;
    if (e.cancelable) e.preventDefault();
    const p = two(e.touches);
    pinch.now = p; pinch.s = clampZoom(pinch.z * p.d / pinch.p.d) / pinch.z;
    spread.style.transform = `translate(${p.x - pinch.p.x}px, ${p.y - pinch.p.y}px) scale(${pinch.s})`;
    say(Math.round(pinch.z * pinch.s * 100) + '%', 900);
  }, { passive: false });
  function endPinch() {
    if (!pinch) return;
    const { z, s, now, put } = pinch; pinch = null; lastTap = null;
    spread.style.transform = spread.style.transformOrigin = '';
    zoom = clampZoom(z * s); if (zoom < 1.04) zoom = 1;
    layout(); put(now.x, now.y);
  }
  // 點兩下：放大兩倍／還原
  let lastTap = null, tapFrom = null;
  stage.addEventListener('touchstart', e => { tapFrom = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (pinch) { if (e.touches.length < 2) endPinch(); tapFrom = null; return; }
    const t = e.changedTouches[0];
    if (!tapFrom || e.touches.length || Math.hypot(t.clientX - tapFrom.x, t.clientY - tapFrom.y) > 12) { lastTap = null; return; }
    const now = performance.now();
    if (lastTap && now - lastTap.t < 320 && Math.hypot(t.clientX - lastTap.x, t.clientY - lastTap.y) < 30) {
      if (e.cancelable) e.preventDefault();
      lastTap = null; zoomTo(zoom > 1.01 ? 1 : 2, t.clientX, t.clientY);
    } else lastTap = { t: now, x: t.clientX, y: t.clientY };
  }, { passive: false });
  stage.addEventListener('touchcancel', endPinch);
  stage.addEventListener('gesturestart', e => e.preventDefault());            // iOS：不要連整個網頁一起放大
  stage.addEventListener('wheel', e => {
    if (!e.ctrlKey) return;
    e.preventDefault(); zoomTo(zoom * Math.exp(-e.deltaY / 300), e.clientX, e.clientY);
  }, { passive: false });
  jump.addEventListener('click', () => {
    if (jump.dataset.to === 'last') goPage(book.pages.length - 1);
    else stage.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
  });

  /* ---------- 文字層：疊在圖片上的透明文字，可以選取、複製 ---------- */
  const textCache = {};
  const loadText = b => textCache[b.date] ??= fetch(dir(b) + 'text.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const ctx = document.createElement('canvas').getContext('2d');
  const FONT = '"Noto Sans TC","Microsoft JhengHei",sans-serif';
  const fitRO = new ResizeObserver(es => es.forEach(e => { e.target.style.fontSize = e.contentRect.height + 'px'; }));
  async function fillText(pageEl, b, name) {
    const lines = (await loadText(b))[name];
    const layer = pageEl.querySelector('.rd-text');
    if (!lines || !layer || b !== book) return;
    const q = term.toLowerCase();
    layer.innerHTML = lines.map(([x, y, w, s, t]) => {
      ctx.font = `100px ${FONT}`;
      // 1em = 頁高；把字水平縮放到和原本那一行一樣寬
      const k = (w * (b.ratio ? 1 / b.ratio : 0.707)) / (ctx.measureText(t).width / 100 * s) || 1;
      const hit = q && t.toLowerCase().includes(q) ? ' class="hit"' : '';
      return `<span${hit} style="left:${x * 100}%;top:${y * 100}%;font-size:${s}em;transform:scaleX(${k.toFixed(3)})">${esc(t)}</span>`;
    }).join('<br>');
    fitRO.observe(layer);
  }

  /* 快捲到某一頁時才載入圖片與文字層 */
  const nearIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; nearIO.unobserve(el);
    el.querySelector('img').src = dir(book) + el.dataset.p;
    fillText(el, book, el.dataset.p);
  }), { root: stage, rootMargin: '150% 0px' });
  /* 目前看到第幾頁 */
  const seenIO = new IntersectionObserver(() => {
    const mid = stage.getBoundingClientRect().top + stage.clientHeight / 3;
    const pages = [...spread.children];
    let k = pages.findIndex(el => el.getBoundingClientRect().bottom > mid);
    if (k < 0) k = pages.length - 1;
    markPage(k);
  }, { root: stage, threshold: [0, .25, .5, .75, 1] });

  function markPage(k) {
    if (k === curPage || !book) return;
    curPage = k;
    rd.querySelector('.rd-count').textContent = `第 ${k + 1} 張／共 ${book.pages.length} 張・原刊第 ${pno(book.pages[k])} 頁`;
    if (performance.now() >= hintUntil) pageTip();
    const first = k === 0;
    jump.dataset.to = first ? 'last' : 'top';
    jump.textContent = first ? '↓' : '↑';
    jump.setAttribute('aria-label', first ? '到最後一頁' : '回到第一頁');
    thumbs.querySelectorAll('button').forEach((t, j) => {
      const on = j === k;
      t.classList.toggle('on', on); t.setAttribute('aria-selected', on);
      if (on) t.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
  }
  function goPage(k, behavior = 'smooth') {
    const el = spread.children[k]; if (!el) return;
    stage.scrollTo({ top: stage.scrollTop + el.getBoundingClientRect().top - stage.getBoundingClientRect().top - 4, behavior: reduce ? 'instant' : behavior });
  }

  function openReader(i, startPage, q = '') {
    book = DATA[i]; term = q; curPage = -1;
    rd.querySelector('.rd-title').textContent = `${ymd(book.date)}　第 ${book.week} 週　${book.title || ''}`;
    spread.style.setProperty('--r', book.ratio || 1.414);
    spread.innerHTML = book.pages.map(p =>
      `<div class="rd-page" data-p="${p}"><img alt="原刊第 ${pno(p)} 頁" decoding="async"><div class="rd-text"></div></div>`).join('');
    thumbs.innerHTML = book.pages.map((p, k) =>
      `<button type="button" role="tab" data-k="${k}" aria-label="第 ${k + 1} 張，原刊第 ${pno(p)} 頁">${pno(p)}</button>`).join('');
    const sk = skippedOf(book);
    const skip = document.getElementById('rd-skip');
    skip.hidden = !sk.length;
    skip.innerHTML = sk.length ? `<span class="sk-long">第 ${sk.join('、')} 頁是奉獻報告或小組聯絡資料，不放上網站。</span><span class="sk-short">第 ${sk.join('、')} 頁含個資，未放上網站</span>` : '';
    lastFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    setView('img');
    rd.hidden = false;
    // 視窗開著時，背後的網頁不能被 Tab 到、也不會被螢幕報讀器讀到
    [...document.body.children].forEach(el => { if (el !== rd && !el.inert) { el.inert = true; el.dataset.rdInert = '1'; } });
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => rd.classList.add('show'));
    [...spread.children].forEach(el => { nearIO.observe(el); seenIO.observe(el); });
    zoom = 1; layout();
    stage.scrollTop = 0; stage.scrollLeft = 0;
    const k = Math.max(0, book.pages.indexOf(startPage));
    markPage(k);
    if (k) goPage(k, 'instant');
    rd.querySelector('.rd-close').focus({ preventScroll: true });
    if (matchMedia('(pointer: coarse)').matches) say('兩指放大・點兩下還原', 2600);
  }

  function closeReader() {
    if (rd.hidden) return;
    document.querySelectorAll('[data-rd-inert]').forEach(el => { el.inert = false; delete el.dataset.rdInert; });
    rd.classList.remove('show');
    document.documentElement.style.overflow = '';
    nearIO.disconnect(); seenIO.disconnect();
    setTimeout(() => { rd.hidden = true; spread.innerHTML = ''; }, 250);
    // 焦點回到原本按的按鈕或搜尋結果；從網址直接開的就回到「翻閱這期週報」
    const back = lastFocus && lastFocus.isConnected ? lastFocus : document.getElementById('bk-read');
    back?.focus({ preventScroll: !!(lastFocus && lastFocus.isConnected) });
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }

  rd.querySelector('.rd-close').addEventListener('click', closeReader);
  thumbs.addEventListener('click', e => {
    const t = e.target.closest('button'); if (t) goPage(+t.dataset.k);
  });
  document.addEventListener('keydown', e => {
    if (rd.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeReader(); return; }
    if (e.key !== 'Tab') return;
    // Tab／Shift+Tab 只在視窗裡面循環
    const items = [...rd.querySelectorAll('button, a[href], input, [tabindex]:not([tabindex="-1"])')]
      .filter(el => !el.disabled && !el.closest('[hidden]') && el.getClientRects().length);
    if (!items.length) return;
    const first = items[0], last = items.at(-1), at = document.activeElement;
    if (!rd.contains(at)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- 文字版：禮拜程序與消息報告，可放大、自動換行 ---------- */
  const tv = rd.querySelector('.rd-textview');
  const tvBody = tv.querySelector('.rd-tv-body');
  const viewBtns = rd.querySelectorAll('[data-view]');
  let tvSize = 0;
  try { tvSize = +localStorage.getItem('clpc-bk-size') || 0; } catch (_) {}
  function setView(v) {
    viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
    stage.hidden = thumbs.hidden = v === 'text';
    tv.hidden = v !== 'text';
    rd.classList.toggle('is-text', v === 'text');
    if (v === 'text' && book) renderTextView(book);
  }
  viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  tv.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', () => {
    tvSize = Math.max(-1, Math.min(4, tvSize + +b.dataset.size));
    tvBody.style.setProperty('--tv', tvSize);
    try { localStorage.setItem('clpc-bk-size', tvSize); } catch (_) {}
  }));
  tvBody.style.setProperty('--tv', tvSize);

  // 把文字層（每行的位置）組回一行一行：同一高度的字接在一起
  const CJK = /(?<=[\u3000-\u9fff\uff00-\uffef])\s+(?=[\u3000-\u9fff\uff00-\uffef])/g;
  function rows(lines) {
    const out = [];
    [...lines].sort((a, b) => a[1] - b[1] || a[0] - b[0]).forEach(l => {
      const r = out.at(-1);
      if (r && Math.abs(r.y - l[1]) < l[3] * .45) r.parts.push(l); else out.push({ y: l[1], x: l[0], parts: [l] });
    });
    return out.map(r => {
      const ps = r.parts.sort((a, b) => a[0] - b[0]);
      return { x: ps[0][0], t: ps.map(p => p[4]).join(' ').trim(), cells: ps.map(p => p[4].trim()) };
    });
  }
  function programHTML(rs) {
    const head = [], items = [], tail = [];
    rs.forEach(r => {
      if (/…{2,}/.test(r.t)) {
        const c = r.t.split(/\s*…+\s*/).map(x => x.replace(CJK, '').trim()).filter(Boolean);
        items.push(`<tr><th scope="row">${esc(c[0] || '')}</th><td>${esc(c.length > 2 ? c.slice(1, -1).join(' ') : '')}</td><td>${esc(c.length > 1 ? c.at(-1) : '')}</td></tr>`);
      } else (items.length ? tail : head).push(...r.cells);   // 同一行左右兩欄（時間／司禮…）分開列
    });
    const title = head.find(t => /禮拜程序/.test(t)) || '禮拜程序';
    const info = head.filter(t => t !== title && !/^\d+$/.test(t) && !/記號時/.test(t));
    return `<h3>${esc(title.replace(CJK, ''))}</h3>` +
      (info.length ? `<p class="tv-info">${info.map(esc).join('<br>')}</p>` : '') +
      `<table class="tv-prog"><thead><tr><th scope="col">程序</th><th scope="col">內容</th><th scope="col">負責</th></tr></thead><tbody>${items.join('')}</tbody></table>` +
      (tail.length ? `<p class="tv-info">${tail.map(esc).join('<br>')}</p>` : '');
  }
  function newsHTML(rs) {
    const paras = [];
    rs.forEach(r => {
      const t = r.t;
      if (/^\d+$/.test(t) || /^消息報告$/.test(t.replace(CJK, ''))) return;
      if (!paras.length || /^(\d{1,2}[.．、]|【|※|\*)/.test(t)) paras.push(t);
      else paras[paras.length - 1] += (/[A-Za-z0-9]$/.test(paras.at(-1)) && /^[A-Za-z0-9]/.test(t) ? ' ' : '') + t;
    });
    return paras.map(p => /^【[^】]+】$/.test(p) ? `<h4>${esc(p)}</h4>` : `<p>${esc(p)}</p>`).join('');
  }
  async function renderTextView(b) {
    tvBody.innerHTML = '<p class="tv-loading">讀取文字中…</p>';
    const txt = await loadText(b);
    if (b !== book) return;
    const secs = [];
    let news = '';
    b.pages.forEach(p => {
      const ls = txt[p]; if (!ls) return;
      const rs = rows(ls), all = rs.map(r => r.t).join('');
      const label = `<p class="tv-page">原刊第 ${pno(p)} 頁</p>`;
      if (/禮\s*拜\s*程\s*序/.test(all)) secs.push(`<section class="tv-sec">${label}${programHTML(rs)}</section>`);
      else if (/消\s*息\s*報\s*告/.test(all)) news += label + newsHTML(rs);
    });
    if (news) secs.push(`<section class="tv-sec tv-news"><h3>消息報告</h3>${news}</section>`);
    tvBody.innerHTML = secs.length ? secs.join('')
      : '<p class="tv-loading">這一期沒有可以轉成文字的禮拜程序或消息報告，請看原刊圖片。</p>';
    tv.scrollTop = 0;
  }
  /* ---------- 搜尋：講題、經文、講員，以及每一頁的內文 ---------- */
  const sInput = document.getElementById('bk-q');
  const sOut = document.getElementById('bk-results');
  let index = null, sTimer = 0;
  const loadIndex = () => index ??= fetch('media/bulletin/search.json').then(r => r.json()).catch(() => []);
  sInput.addEventListener('focus', loadIndex, { once: true });
  sInput.addEventListener('input', () => { clearTimeout(sTimer); sTimer = setTimeout(search, 220); });
  sInput.form.addEventListener('submit', e => {        // 按放大鏡或鍵盤的「搜尋」
    e.preventDefault(); clearTimeout(sTimer);
    if (!sInput.value.trim()) { sInput.focus(); return; }
    sInput.blur(); search();
  });
  async function search() {
    const q = sInput.value.trim();
    if (!q) { sOut.hidden = true; sOut.innerHTML = ''; return; }
    const idx = await loadIndex();
    const lq = q.toLowerCase(), hits = [];
    const byDate = Object.fromEntries(DATA.map((b, i) => [b.date, i]));
    for (const it of idx) {
      const i = byDate[it.d]; if (i === undefined) continue;
      const b = DATA[i];
      const metaHit = [b.title, b.speaker, b.scripture, b.verse, b.verseRef].some(v => v && v.toLowerCase().includes(lq));
      let pages = 0;
      for (const [pg, t] of Object.entries(it.p)) {
        const at = t.toLowerCase().indexOf(lq);
        if (at < 0) continue;
        pages++;
        if (pages > 3) continue;                       // 每期最多列 3 頁
        const a = Math.max(0, at - 28), z = Math.min(t.length, at + q.length + 40);
        hits.push({ i, pg, meta: metaHit,
          snip: (a ? '…' : '') + esc(t.slice(a, at)) + '<mark>' + esc(t.slice(at, at + q.length)) + '</mark>' + esc(t.slice(at + q.length, z)) + (z < t.length ? '…' : '') });
      }
      if (metaHit && !pages) hits.push({ i, pg: '01', meta: true, snip: esc([b.title, b.speaker, b.scripture].filter(Boolean).join('・')) });
    }
    hits.sort((a, b) => (b.meta - a.meta) || (a.i - b.i));
    sOut.hidden = false;
    sOut.innerHTML = hits.length
      ? `<p class="bk-rcount">找到 ${new Set(hits.map(h => h.i)).size} 期、${hits.length} 處</p>` +
        hits.slice(0, 60).map(h => {
          const b = DATA[h.i];
          return `<button type="button" data-i="${h.i}" data-pg="${h.pg}"><b><span class="keep">${ymd(b.date)}・</span><span class="keep">第 ${b.week} 週・</span>${((b.title || '主日週報').match(PART) || []).map(t => `<span class="keep">${esc(t)}</span>`).join('')}</b><small>原刊第 ${+h.pg} 頁</small><span>${h.snip}</span></button>`;
        }).join('')
      : `<p class="bk-rcount">找不到「${esc(q)}」</p>`;
  }
  sOut.addEventListener('click', e => {
    const t = e.target.closest('button[data-i]'); if (!t) return;
    const i = +t.dataset.i;
    showYear(DATA[i].date.slice(0, 4), i);
    select(i, 'instant');
    openReader(i, t.dataset.pg + '.webp', sInput.value.trim());
  });

  /* ---------- 本週週報：最新上架的一期 ---------- */
  const latest = DATA[0];
  const lb = document.getElementById('bk-latest');
  if (lb) {
    lay(document.getElementById('bk-latest-date'), `${ymd(latest.date)}　第 ${latest.week} 週`, /^[^　]+　|.+$/g);
    // 講題與講員各自不拆行（避免「洪／以琳牧師」）
    const lt = document.getElementById('bk-latest-title');
    lt.textContent = '';
    const parts = [latest.title, latest.speaker].filter(Boolean);
    parts.forEach((t, i) => {             // 「・」放在前一段尾，換行時不會出現在行首
      const s = document.createElement('span'); s.className = t === latest.title ? 'keep bk-latest-name' : 'keep';
      lay(s, t); if (i < parts.length - 1) { const d = document.createElement('i'); d.textContent = '・'; s.lastChild.append(d); } lt.append(s);
    });
    lb.hidden = false;
    document.getElementById('bk-latest-btn').addEventListener('click', () => {
      showYear(latest.date.slice(0, 4), 0); select(0, 'instant'); openReader(0);
    });
  }

  /* 網址 #2026-10-25 可直接開某一期；#latest 開最新一期（首頁「本週週報」） */
  function openFromHash() {
    const hash = decodeURIComponent(location.hash.slice(1));
    const hit = hash === 'latest' ? 0 : DATA.findIndex(b => b.date === hash);
    if (hit < 0) return false;
    showYear(DATA[hit].date.slice(0, 4), hit);
    openReader(hit);
    return true;
  }
  if (!openFromHash()) showYear(years.at(-1));
  addEventListener('hashchange', openFromHash);
})();