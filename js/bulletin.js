/* =========================================================
   主日週報：書架（3D 書本）＋線上翻閱
   - 資料：js/bulletins.js（由 tools/build-bulletins.py 產生）
   - 點書背：把書抽出來、轉到封面；點封面：開始翻閱
   ========================================================= */
(() => {
  const DATA = window.BULLETINS || [];
  const shelf = document.getElementById('shelf');
  if (!shelf || !DATA.length) return;

  /* 書背顏色：依週數輪替，像一排不同顏色的書 */
  const SPINES = [
    ['#c8684a', '#fff'], ['#1d3b6e', '#fff'], ['#e9b949', '#111'], ['#2f5d50', '#fff'],
    ['#8a2f3c', '#fff'], ['#f4f2ee', '#111'], ['#1f2bff', '#fff'], ['#3d3a6b', '#fff'],
    ['#ff6a13', '#111'], ['#111111', '#fff'],
  ];
  const dir = b => `media/bulletin/${b.date}/`;
  const ymd = d => d.replace(/-/g, '.');
  const md = d => d.slice(5).replace('-', '.');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- 書架 ---------- */
  shelf.innerHTML = DATA.map((b, i) => {
    const [bg, fg] = SPINES[b.week % SPINES.length];
    return `
    <div class="book" role="listitem" style="--bg:${bg};--fg:${fg};--r:${b.ratio || 1.414}">
      <button class="box" type="button" data-i="${i}" aria-label="${esc(ymd(b.date))} 第${b.week}週 ${esc(b.title)}">
        <span class="spine">
          <span class="sp-no">${b.week}</span>
          <span class="sp-title">${esc(b.title || '主日週報')}</span>
          <span class="sp-date">${md(b.date)}</span>
          <span class="sp-mark">中壢教會</span>
        </span>
        <span class="cover"><img src="${dir(b)}cover.webp" alt="" ${i < 8 ? '' : 'loading="lazy" '}decoding="async" width="520" height="${Math.round(520 * (b.ratio || 1.414))}"></span>
      </button>
      ${i === 0 ? '<span class="book-new">NEW</span>' : ''}
    </div>`;
  }).join('');

  const books = [...shelf.querySelectorAll('.book')];
  const info = document.getElementById('bk-info');
  let cur = -1;

  function select(i, scroll = true) {
    if (i === cur) return;
    cur = i;
    books.forEach((el, k) => {
      el.classList.toggle('open', k === i);
      el.querySelector('.box').setAttribute('aria-pressed', k === i);
    });
    books[i].querySelector('.cover img').loading = 'eager';   // 轉向的封面原本看不到，lazy 不會載入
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
    if (scroll) {
      // 等書本展開後再把它捲到書架中間
      setTimeout(() => {
        const el = books[i], s = shelf;
        s.scrollTo({ left: el.offsetLeft - (s.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
      }, 380);
    }
  }

  shelf.addEventListener('click', e => {
    const box = e.target.closest('.box'); if (!box) return;
    const i = +box.dataset.i;
    if (i === cur) openReader(i); else select(i);
  });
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
  const start = Math.max(0, DATA.findIndex(b => b.date === hash));
  select(start, false);
  if (hash && DATA[start]?.date === hash) openReader(start);
})();
