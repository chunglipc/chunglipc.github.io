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

  /* ---------- 年份 ---------- */
  const years = [...new Set(DATA.map(b => b.date.slice(0, 4)))];
  const yearBar = document.getElementById('bk-years');
  yearBar.innerHTML = years.map(y =>
    `<button type="button" role="tab" data-y="${y}"><b>${y}</b><small>${DATA.filter(b => b.date.startsWith(y)).length} 期</small></button>`).join('');
  yearBar.hidden = false;
  yearBar.addEventListener('click', e => {
    const t = e.target.closest('[data-y]'); if (t) showYear(t.dataset.y);
  });

  /* ---------- 書架 ---------- */
  const info = document.getElementById('bk-info');
  let books = [], cur = -1, year = null;

  function showYear(y, pick) {
    if (y === year && pick === undefined) return;
    year = y;
    yearBar.querySelectorAll('[data-y]').forEach(t => {
      const on = t.dataset.y === y; t.classList.toggle('on', on); t.setAttribute('aria-selected', on);
    });
    const list = DATA.map((b, i) => [b, i]).filter(([b]) => b.date.startsWith(y));
    shelf.innerHTML = list.map(([b, i], k) => {
      const [bg, fg] = spineOf(b);
      return `
      <div class="book${reduce ? '' : ' enter'}" role="listitem" data-i="${i}" style="--bg:${bg};--fg:${fg};--r:${b.ratio || 1.414};--k:${k}">
        <button class="box" type="button" data-i="${i}" aria-label="${esc(ymd(b.date))} 第${b.week}週 ${esc(b.title)}">
          <span class="spine">
            <span class="sp-no">${b.week}</span>
            <span class="sp-title">${esc(b.title || '主日週報')}</span>
            <span class="sp-date">${md(b.date)}</span>
            <span class="sp-mark">中壢教會</span>
          </span>
          <span class="cover"><img src="${dir(b)}cover.webp" alt="" ${k < 8 ? '' : 'loading="lazy" '}decoding="async" width="520" height="${Math.round(520 * (b.ratio || 1.414))}"></span>
        </button>
        ${i === 0 ? '<span class="book-new">NEW</span>' : ''}
      </div>`;
    }).join('');
    books = [...shelf.querySelectorAll('.book')];
    books.forEach(el => el.addEventListener('animationend', () => el.classList.remove('enter', 'closing'), { once: false }));
    shelf.scrollLeft = 0;
    cur = -1;
    select(pick ?? list[0][1], false);
  }

  function select(i, scroll = true) {
    if (i === cur) return;
    const prev = books.find(el => +el.dataset.i === cur);
    if (prev) { prev.classList.remove('open'); prev.classList.add('closing'); }
    cur = i;
    const el = books.find(el => +el.dataset.i === i);
    books.forEach(b => b.querySelector('.box').setAttribute('aria-pressed', b === el));
    el.classList.remove('closing'); el.classList.add('open');
    el.querySelector('.cover img').loading = 'eager';   // 轉向的封面原本看不到，lazy 不會載入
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
        shelf.scrollTo({ left: el.offsetLeft - (shelf.clientWidth - el.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      }, 420);
    }
  }

  /* ---------- 拖曳書架：慣性滑動，書本隨速度傾斜 ---------- */
  let drag = null, moved = false, pull = 0, lean = 0, vel = 0, lastX = 0, raf = 0;
  const maxScroll = () => shelf.scrollWidth - shelf.clientWidth;
  function tick() {
    const x = shelf.scrollLeft + pull;
    const v = x - lastX; lastX = x;
    if (!drag) {
      if (Math.abs(vel) > 0.3) {                       // 慣性
        const before = shelf.scrollLeft;
        shelf.scrollLeft += vel; vel *= 0.94;
        if (shelf.scrollLeft === before) { pull -= vel * 0.6; vel = 0; }   // 撞到邊緣，轉成回彈
      } else vel = 0;
      pull *= 0.82; if (Math.abs(pull) < 0.3) pull = 0; // 回彈
    }
    lean += (Math.max(-12, Math.min(12, -v * 0.5)) - lean) * 0.2;
    shelf.style.setProperty('--pull', pull.toFixed(1) + 'px');
    shelf.style.setProperty('--lean', lean.toFixed(2) + 'deg');
    if (drag || vel || pull || Math.abs(lean) > 0.05) raf = requestAnimationFrame(tick);
    else { raf = 0; shelf.style.setProperty('--lean', '0deg'); }
  }
  const kick = () => { if (!raf && !reduce) { lastX = shelf.scrollLeft + pull; raf = requestAnimationFrame(tick); } };
  shelf.addEventListener('scroll', kick, { passive: true });       // 手機用手指滑也會傾斜
  shelf.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, s: shelf.scrollLeft, p: pull, t: performance.now(), lx: e.clientX };
    moved = false; vel = 0; kick();
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5 && !moved) { moved = true; shelf.classList.add('dragging'); }
    if (!moved) return;
    const want = drag.s - dx, max = maxScroll();
    shelf.scrollLeft = Math.max(0, Math.min(max, want));
    const over = want < 0 ? want : want > max ? want - max : 0;
    pull = over * 0.35;                                  // 超出邊界：像橡皮筋
    const now = performance.now();
    vel = vel * 0.6 + (-(e.clientX - drag.lx) / Math.max(8, now - drag.t) * 16) * 0.4;
    drag.lx = e.clientX; drag.t = now;
  });
  addEventListener('pointerup', () => {
    if (!drag) return;
    drag = null; shelf.classList.remove('dragging');
    if (!moved) vel = 0;
    kick();
  });
  shelf.addEventListener('click', e => {
    if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; return; }
    const box = e.target.closest('.box'); if (!box) return;
    const i = +box.dataset.i;
    if (i === cur) openReader(i); else select(i);
  }, true);
  shelf.addEventListener('dragstart', e => e.preventDefault());
  shelf.addEventListener('keydown', e => {                // 鍵盤左右鍵換書
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const k = books.findIndex(el => +el.dataset.i === cur) + (e.key === 'ArrowRight' ? 1 : -1);
    if (books[k]) { e.preventDefault(); select(+books[k].dataset.i); books[k].querySelector('.box').focus({ preventScroll: true }); }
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
  const hit = DATA.findIndex(b => b.date === hash);
  if (hit >= 0) { showYear(DATA[hit].date.slice(0, 4), hit); openReader(hit); }
  else showYear(years[0]);
})();