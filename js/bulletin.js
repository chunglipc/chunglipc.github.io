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
    books.forEach(el => el.addEventListener('animationend', e => {
      if (e.target === el) el.classList.remove('enter'); else el.classList.remove('closing');
    }));
    cur = -1;
    select(pick ?? list.at(-1)[1], 'instant');
  }

  /* 選到的書打開後，書架要捲到哪裡才會在正中間（用最終尺寸計算，不受動畫影響） */
  function centerOn(el, behavior) {
    const k = books.indexOf(el);
    const D = px('--D'), H = px('--H'), gap = parseFloat(getComputedStyle(shelf).columnGap) || 0;
    const W = H / (parseFloat(el.style.getPropertyValue('--r')) || 1.414);
    const openW = D * 0.42 + W * 0.906 + 14;
    const total = books.length * D + (books.length - 1) * gap - D + openW;
    if (total <= shelf.clientWidth - px('padding-left') * 2) { shelf.scrollLeft = 0; return; }
    const left = parseFloat(getComputedStyle(shelf).paddingLeft) + k * (D + gap) + openW / 2 - shelf.clientWidth / 2;
    shelf.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'instant' : behavior });
  }

  function select(i, behavior = 'smooth') {
    if (i === cur) return;
    const prev = books.find(el => +el.dataset.i === cur);
    if (prev) { prev.classList.remove('open'); prev.classList.add('closing'); }
    cur = i;
    const el = books.find(el => +el.dataset.i === i);
    books.forEach(b => b.querySelector('.box').setAttribute('aria-pressed', b === el));
    el.classList.remove('closing'); el.classList.add('open');
    el.querySelector('.cover img').loading = 'eager';   // 轉向的封面原本看不到，lazy 不會載入
    centerOn(el, behavior);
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
    info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
  }

  /* 往左／右移幾本 */
  function step(n) {
    const k = books.findIndex(el => +el.dataset.i === cur);
    const t = Math.max(0, Math.min(books.length - 1, k + n));
    if (t !== k) { select(+books[t].dataset.i); return true; }
    return false;
  }

  /* ---------- 拖曳換書：手指／滑鼠往左拉＝下一本（較新），往右拉＝上一本 ---------- */
  const STEP = () => Math.max(90, px('--D') * 2);  // 拉過約兩本書背的距離換一本：拉得慢就慢慢換，拉得快就換得快
  let drag = null, moved = false, fling = 0;
  shelf.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    clearTimeout(fling);
    drag = { x: e.clientX, y: e.clientY, base: e.clientX, lx: e.clientX, t: performance.now(), v: 0, axis: null };
    moved = false;
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis && Math.hypot(dx, dy) > 6) drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (drag.axis !== 'x') return;
    if (!moved) { moved = true; shelf.classList.add('dragging'); }
    const now = performance.now();
    drag.v = drag.v * 0.5 + ((e.clientX - drag.lx) / Math.max(8, now - drag.t)) * 0.5;
    drag.lx = e.clientX; drag.t = now;
    setLean(drag.v);
    const s = STEP();
    while (e.clientX - drag.base <= -s) { drag.base -= s; step(1); }
    while (e.clientX - drag.base >= s) { drag.base += s; step(-1); }
  });
  const endDrag = () => {
    if (!drag) return;
    const v = drag.v; drag = null;
    shelf.classList.remove('dragging');
    setLean(0);
    // 放手時若是用力一甩，才依速度多滑幾本（最多 4 本）
    let n = moved && Math.abs(v) > 0.9 ? Math.round(Math.max(-4, Math.min(4, -v * 1.2))) : 0;
    const roll = () => { if (!n) return; const d = Math.sign(n); n -= d; if (step(d)) fling = setTimeout(roll, 180); };
    roll();
  };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);

  /* 觸控板左右滑 */
  let wheelAcc = 0, wheelT = 0;
  shelf.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = performance.now(); if (now - wheelT > 300) wheelAcc = 0; wheelT = now;
    wheelAcc += e.deltaX;
    const s = STEP();
    while (wheelAcc >= s) { wheelAcc -= s; step(1); }
    while (wheelAcc <= -s) { wheelAcc += s; step(-1); }
    setLean(-e.deltaX / 30); clearTimeout(shelf._lt); shelf._lt = setTimeout(() => setLean(0), 120);
  }, { passive: false });

  /* 拖曳時書本順著方向傾斜 */
  function setLean(v) {
    shelf.style.setProperty('--lean', (reduce ? 0 : Math.max(-10, Math.min(10, v * 6))).toFixed(2) + 'deg');
  }

  shelf.addEventListener('click', e => {
    if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; return; }
    const box = e.target.closest('.box'); if (!box) return;
    const i = +box.dataset.i;
    if (i === cur) openReader(i); else select(i);
  }, true);
  shelf.addEventListener('dragstart', e => e.preventDefault());
  shelf.addEventListener('keydown', e => {                // 鍵盤左右鍵換書
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    if (step(e.key === 'ArrowRight' ? 1 : -1)) books.find(el => +el.dataset.i === cur).querySelector('.box').focus({ preventScroll: true });
  });
  addEventListener('resize', () => { const el = books.find(el => +el.dataset.i === cur); if (el) centerOn(el, 'instant'); });
  document.getElementById('bk-read').addEventListener('click', () => openReader(cur));

  /* ---------- 翻閱 ---------- */
  const rd = document.getElementById('reader');
  const spread = rd.querySelector('.rd-spread');
  const thumbs = rd.querySelector('.rd-thumbs');
  const wide = matchMedia('(min-width: 900px) and (orientation: landscape)');
  let book = null, pos = 0, spreads = [], lastFocus = null;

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
      `<img src="${dir(book)}${book.pages[k]}" alt="第 ${parseInt(book.pages[k])} 頁" decoding="async">`).join('');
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

  function openReader(i) {
    book = DATA[i]; pos = 0; makeSpreads();
    rd.querySelector('.rd-title').textContent = `${ymd(book.date)}　第 ${book.week} 週　${book.title || ''}`;
    thumbs.innerHTML = book.pages.map((p, k) =>
      `<button type="button" role="tab" data-k="${k}" aria-label="第 ${parseInt(p)} 頁"><img src="${dir(book)}${p}" alt="" loading="lazy"><span>${parseInt(p)}</span></button>`).join('');
    lastFocus = document.activeElement;
    rd.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => rd.classList.add('show'));
    render();
    rd.querySelector('.rd-close').focus();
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
  spread.addEventListener('click', e => {            // 點左半邊上一頁、右半邊下一頁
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
  /* 網址 #2026-10-25 可直接開某一期 */
  const hash = decodeURIComponent(location.hash.slice(1));
  const hit = DATA.findIndex(b => b.date === hash);
  if (hit >= 0) { showYear(DATA[hit].date.slice(0, 4), hit); openReader(hit); }
  else showYear(years.at(-1));
})();