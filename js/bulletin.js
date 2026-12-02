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
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      if (o > 0 && !el._eager) { el._eager = 1; el.querySelector('.cover img').loading = 'eager'; }
    });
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
    if (mode !== 'jump') fillInfo(+books[Math.max(0, Math.min(n - 1, Math.round(f)))].dataset.i, false);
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

  /* 下方的資訊：日期、講題、經文、講員、金句、主日直播 */
  let shown = -1;
  function fillInfo(i, animate) {
    if (i === shown) return;
    shown = i;
    const b = DATA[i];
    info.querySelector('.bk-date').textContent = `${ymd(b.date)}　第 ${b.week} 週`;
    info.querySelector('.bk-title').textContent = b.title || '主日週報';
    info.querySelector('.bk-meta').innerHTML =
      (b.scripture ? `<div><dt>經文</dt><dd>${esc(b.scripture)}</dd></div>` : '') +
      (b.speaker ? `<div><dt>講員</dt><dd>${esc(b.speaker)}</dd></div>` : '') +
      `<div><dt>頁數</dt><dd>${b.pages.length} 頁</dd></div>`;
    const v = info.querySelector('.bk-verse');
    v.hidden = !b.verse;
    v.querySelector('p').textContent = b.verse || '';
    v.querySelector('cite').textContent = b.verseRef ? `— ${b.verseRef}` : '';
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
        <a class="bk-live-yt" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">在 YouTube 觀看 ↗</a>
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
    if (mode === 'coast' || mode === 'snap') { mode = 'drag'; fv = 0; drag.axis = 'x'; drag.caught = true; }   // 滑動中按住＝停下來
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis && Math.hypot(dx, dy) > 5) drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (drag.axis !== 'x') return;
    if (!moved) {
      if (!drag.caught && Math.abs(dx) <= 5) return;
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
    const box = e.target.closest('.box'); if (!box) return;
    const i = +box.dataset.i, k = books.indexOf(box.closest('.book'));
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

  /* ---------- 翻閱 ---------- */
  const rd = document.getElementById('reader');
  const spread = rd.querySelector('.rd-spread');
  const thumbs = rd.querySelector('.rd-thumbs');
  const wide = matchMedia('(min-width: 900px) and (orientation: landscape)');
  let book = null, pos = 0, spreads = [], lastFocus = null, term = '';

  /* ---------- 文字層：疊在圖片上的透明文字，可以選取、複製 ---------- */
  const textCache = {};
  const loadText = b => textCache[b.date] ??= fetch(dir(b) + 'text.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const ctx = document.createElement('canvas').getContext('2d');
  const FONT = '"Noto Sans TC","Microsoft JhengHei",sans-serif';
  const fitRO = new ResizeObserver(es => es.forEach(e => { e.target.style.fontSize = e.contentRect.height + 'px'; }));
  async function fillText(pageEl, b, name) {
    const lines = (await loadText(b))[name];
    const layer = pageEl.querySelector('.rd-text');
    if (!lines || !layer) return;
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

  function makeSpreads() {
    const n = book.pages.length;
    spreads = [];
    if (!wide.matches) { for (let k = 0; k < n; k++) spreads.push([k]); return; }
    spreads.push([0]);                                    // 封面單頁
    for (let k = 1; k < n; k += 2) spreads.push(k + 1 < n ? [k, k + 1] : [k]);
  }
  const spreadOf = page => spreads.findIndex(s => s.includes(page));

  function render(dirn = 0) {
    const s = spreads[pos];
    spread.className = 'rd-spread' + (s.length === 1 ? ' single' : '') + (dirn ? (dirn > 0 ? ' in-next' : ' in-prev') : '');
    spread.innerHTML = s.map(k =>
      `<div class="rd-page"><img src="${dir(book)}${book.pages[k]}" alt="第 ${parseInt(book.pages[k])} 頁" decoding="async"><div class="rd-text"></div></div>`).join('');
    spread.querySelectorAll('.rd-page').forEach((el, j) => fillText(el, book, book.pages[s[j]]));
    rd.querySelector('.rd-count').textContent =
      s.map(k => parseInt(book.pages[k])).join('–') + ` / ${parseInt(book.pages.at(-1))}`;
    rd.querySelector('.prev').disabled = pos === 0;
    rd.querySelector('.next').disabled = pos === spreads.length - 1;
    thumbs.querySelectorAll('button').forEach((t, k) => {
      const on = s.includes(k);
      t.classList.toggle('on', on); t.setAttribute('aria-selected', on);
      if (on && k === s[0]) t.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
    // 預先載入前後頁
    [pos - 1, pos + 1].forEach(p => spreads[p]?.forEach(k => { new Image().src = dir(book) + book.pages[k]; }));
  }

  function go(d) {
    const p = Math.max(0, Math.min(spreads.length - 1, pos + d));
    if (p !== pos) { pos = p; render(d); }
  }

  function openReader(i, startPage, q = '') {
    book = DATA[i]; term = q; makeSpreads();
    pos = Math.max(0, spreadOf(Math.max(0, book.pages.indexOf(startPage))));
    rd.querySelector('.rd-title').textContent = `${ymd(book.date)}　第 ${book.week} 週　${book.title || ''}`;
    thumbs.innerHTML = book.pages.map((p, k) =>
      `<button type="button" role="tab" data-k="${k}" aria-label="第 ${parseInt(p)} 頁"><img src="${dir(book)}${p}" alt="" loading="lazy"><span>${parseInt(p)}</span></button>`).join('');
    lastFocus = document.activeElement;
    rd.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => rd.classList.add('show'));
    render();
    rd.querySelector('.rd-close').focus({ preventScroll: true });
  }

  function closeReader() {
    rd.classList.remove('show');
    document.documentElement.style.overflow = '';
    setTimeout(() => { rd.hidden = true; spread.innerHTML = ''; }, 250);
    lastFocus?.focus();
  }

  rd.querySelector('.prev').addEventListener('click', () => go(-1));
  rd.querySelector('.next').addEventListener('click', () => go(1));
  rd.querySelector('.rd-close').addEventListener('click', closeReader);
  thumbs.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const p = spreadOf(+t.dataset.k); const d = p - pos; pos = p; render(Math.sign(d));
  });
  spread.addEventListener('click', e => {            // 點左半邊上一頁、右半邊下一頁（正在選文字時不翻頁）
    if (String(getSelection())) return;
    const r = spread.getBoundingClientRect();
    go(e.clientX < r.left + r.width / 2 ? -1 : 1);
  });
  document.addEventListener('keydown', e => {
    if (rd.hidden) return;
    if (e.key === 'Escape') closeReader();
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') go(1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(-1);
  });
  let sx = null;
  spread.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  spread.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) { e.preventDefault(); go(dx < 0 ? 1 : -1); }
  });
  wide.addEventListener('change', () => {
    if (!book) return;
    const page = spreads[pos][0]; makeSpreads(); pos = spreadOf(page); render();
  });
  /* ---------- 搜尋：講題、經文、講員，以及每一頁的內文 ---------- */
  const sInput = document.getElementById('bk-q');
  const sOut = document.getElementById('bk-results');
  let index = null, sTimer = 0;
  const loadIndex = () => index ??= fetch('media/bulletin/search.json').then(r => r.json()).catch(() => []);
  sInput.addEventListener('focus', loadIndex, { once: true });
  sInput.addEventListener('input', () => { clearTimeout(sTimer); sTimer = setTimeout(search, 220); });
  sInput.form.addEventListener('submit', e => { e.preventDefault(); search(); });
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
          return `<button type="button" data-i="${h.i}" data-pg="${h.pg}"><b>${ymd(b.date)}・第 ${b.week} 週・${esc(b.title || '主日週報')}</b><small>第 ${+h.pg} 頁</small><span>${h.snip}</span></button>`;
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

  /* 網址 #2026-10-25 可直接開某一期 */
  const hash = decodeURIComponent(location.hash.slice(1));
  const hit = DATA.findIndex(b => b.date === hash);
  if (hit >= 0) { showYear(DATA[hit].date.slice(0, 4), hit); openReader(hit); }
  else showYear(years.at(-1));
})();