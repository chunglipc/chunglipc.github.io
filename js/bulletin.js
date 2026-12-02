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
    fillInfo(i, true);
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
  const LANGS = { 華語: '華語禮拜', 台語: '台語禮拜', 聯合: '聯合禮拜' };
  let lang = (() => { try { return localStorage.getItem('bk-lang') || '華語'; } catch { return '華語'; } })();
  function showLive(b) {
    const v = LIVE[b.date] || {};
    const ks = Object.keys(LANGS).filter(k => v[k]);
    if (!ks.length) {
      live.innerHTML = `<p class="bk-live-none">這週的直播影片可以到 <a href="https://www.youtube.com/channel/${window.YT_CHANNEL || 'UCh0NKtcg5sdtNdFpf2KW4Fw'}/streams" target="_blank" rel="noopener">教會 YouTube 頻道</a> 找找看</p>`;
      return;
    }
    const k = ks.includes(lang) ? lang : ks[0];
    const id = v[k].id;
    const later = b.date > new Date().toISOString().slice(0, 10);
    live.innerHTML = `
      <div class="bk-live-head">
        <h3>主日禮拜直播</h3>
        ${ks.length > 1 ? `<div class="bk-live-tabs" role="tablist">${ks.map(x =>
          `<button type="button" role="tab" data-k="${x}" aria-selected="${x === k}"${x === k ? ' class="on"' : ''}>${LANGS[x]}</button>`).join('')}</div>` : `<span class="bk-live-one">${LANGS[k]}</span>`}
      </div>
      <button class="bk-player" type="button" data-id="${id}" aria-label="播放 ${ymd(b.date)} ${LANGS[k]}直播">
        <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">
        <span class="bk-play" aria-hidden="true"></span>
        ${later ? '<span class="bk-soon">預定直播・尚未開始</span>' : ''}
      </button>
      <a class="bk-live-yt" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">在 YouTube 觀看 ↗</a>`;
  }
  live.addEventListener('click', e => {
    const t = e.target.closest('[data-k]');
    if (t) {
      lang = t.dataset.k; try { localStorage.setItem('bk-lang', lang); } catch {}
      showLive(DATA[shown]); return;
    }
    const p = e.target.closest('.bk-player');
    if (p) p.outerHTML = `<div class="bk-player"><iframe src="https://www.youtube-nocookie.com/embed/${p.dataset.id}?autoplay=1&rel=0" title="主日禮拜直播" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
  });

  /* 往左／右移幾本 */
  function step(n) {
    const k = books.findIndex(el => +el.dataset.i === cur);
    const t = Math.max(0, Math.min(books.length - 1, k + n));
    if (t !== k) { select(+books[t].dataset.i); return true; }
    return false;
  }

  /* ---------- 拖曳：書架跟著手指走，經過中間的那本會浮起來，放手時打開正中間那本 ---------- */
  let drag = null, moved = false, peek = null, raf = 0, anchor = 0;
  /* 對準點：開始拖曳時，目前打開那本書的中心（最新、最舊那幾本在書架邊上，不一定在正中間） */
  function setAnchor() {
    const el = books.find(el => +el.dataset.i === cur), r = shelf.getBoundingClientRect();
    const b = el?.getBoundingClientRect();
    anchor = (b ? b.left + b.width / 2 : r.left + r.width / 2) - r.left;
  }
  /* 哪一本書最靠近對準點（可以先假設書架捲到 at 的位置） */
  function nearest(at = shelf.scrollLeft) {
    const r = shelf.getBoundingClientRect(), mid = r.left + anchor + (at - shelf.scrollLeft);
    let best = null, bd = Infinity;
    for (const el of books) {
      const b = el.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - mid);
      if (d < bd) { bd = d; best = el; }
    }
    return best;
  }
  function setPeek(el) {
    if (el === peek) return;
    peek?.classList.remove('peek');
    peek = el;
    if (!el) return;
    if (+el.dataset.i !== cur) el.classList.add('peek');
    fillInfo(+el.dataset.i, false);
  }
  const release = el => { setPeek(null); if (el && +el.dataset.i !== cur) select(+el.dataset.i); else if (el) { fillInfo(cur, false); centerOn(el, 'smooth'); } };

  shelf.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, s: shelf.scrollLeft, lx: e.clientX, t: performance.now(), v: 0, axis: null };
    moved = false;
    cancelAnimationFrame(raf); raf = 0;
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis && Math.hypot(dx, dy) > 6) drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (drag.axis !== 'x') return;
    if (!moved) {
      moved = true; shelf.classList.add('dragging');
      shelf.scrollTo({ left: shelf.scrollLeft, behavior: 'instant' });   // 停下還在進行的捲動
      drag.s = shelf.scrollLeft; drag.x = e.clientX;
      setAnchor();
    }
    const now = performance.now();
    drag.v = drag.v * 0.6 + ((e.clientX - drag.lx) / Math.max(8, now - drag.t)) * 0.4;
    drag.lx = e.clientX; drag.t = now; drag.cx = e.clientX;
    if (!raf) raf = requestAnimationFrame(() => {     // 每一格畫面只更新一次
      raf = 0; if (!drag) return;
      shelf.scrollLeft = drag.s - (drag.cx - drag.x);
      setLean(drag.v);
      setPeek(nearest());
    });
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!moved) return;
    shelf.classList.remove('dragging');
    setLean(0);
    // 放手時照當下的速度再往前滑一段（甩得越快滑越遠），停在最靠近中間的那本
    const fresh = performance.now() - d.t < 80 ? d.v : 0;
    release(nearest(shelf.scrollLeft - fresh * 260));
  };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);

  /* 觸控板左右滑：一樣跟著手指，停下來就打開中間那本 */
  shelf.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (!shelf._ws) setAnchor();
    clearTimeout(shelf._ws);
    shelf.scrollTo({ left: shelf.scrollLeft + e.deltaX, behavior: 'instant' });
    setLean(-e.deltaX / 25);
    setPeek(nearest());
    shelf._ws = setTimeout(() => { shelf._ws = 0; setLean(0); release(nearest()); }, 160);
  }, { passive: false });

  /* 拖曳時書本順著方向傾斜 */
  function setLean(v) {
    shelf.style.setProperty('--lean', (reduce ? 0 : Math.max(-8, Math.min(8, v * 5))).toFixed(2) + 'deg');
  }

  shelf.addEventListener('click', e => {
    if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; return; }
    const box = e.target.closest('.box'); if (!box) return;
    const i = +box.dataset.i;
    // 點哪一本就打開哪一本：先抽出來，動畫結束後直接翻閱
    if (i === cur) openReader(i);
    else { select(i); clearTimeout(shelf._open); shelf._open = setTimeout(() => cur === i && openReader(i), reduce ? 0 : 650); }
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