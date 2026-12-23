/* =========================================================
   文物典藏：刊物書扇 → 選書 → 漸變開啟 → 掃描頁閱讀器
   - 書目只讀 js/heritage-data.js（tools/build-heritage.py 產生），新增一期不必改這支程式
   - 3D 只用在開合過場（CSS 3D + Web Animations），正文一律平面顯示
   - 減少動態（系統設定或本站無障礙模式）時不做過場，直接切換
   ========================================================= */
(() => {
  const DATA = window.HERITAGE;
  const root = document.documentElement;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('a11y-motion');
  const has3d = CSS.supports('transform-style', 'preserve-3d') && typeof Element.prototype.animate === 'function';
  const motion = () => has3d && !reduce();
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = a => (a && a.finished ? a.finished.catch(() => {}) : Promise.resolve());
  const EASE = 'cubic-bezier(.22,.8,.26,1)';

  document.querySelectorAll('[data-hq-shelf]').forEach(shelf => {
    const col = DATA?.collections.find(c => c.id === shelf.dataset.collection);
    if (!col || !col.issues.length) { shelf.innerHTML = '<p>刊物資料還沒準備好。</p>'; return; }
    const intro = shelf.parentElement.querySelector('[data-hq-intro]');
    if (intro) intro.textContent = col.intro || '';
    Shelf(shelf, col);
  });

  /* ---------- 書扇與選書 ---------- */
  function Shelf(shelf, col) {
    const issues = col.issues;
    shelf.innerHTML = `
      <div class="hq-fan" role="button" tabindex="0" aria-expanded="false"
           aria-label="${esc(col.title)}：${issues.length} 期刊物，展開選書">
        <div class="hq-books">
          ${issues.map((it, i) => `
            <button type="button" class="hq-book" data-i="${i}" tabindex="-1" aria-hidden="true"
                    aria-label="${esc(it.title)}，${it.pages.length} 頁，開始閱讀">
              <span class="hq-cover" style="aspect-ratio:${it.coverSize[0]}/${it.coverSize[1]}">
                <img src="${esc(it.cover)}" alt="" width="${it.coverSize[0]}" height="${it.coverSize[1]}" decoding="async">
              </span>
              <span class="hq-label">${esc(it.label || '期別待確認')}</span>
            </button>`).join('')}
        </div>
        <div class="hq-fan-cap"><b>${esc(col.title)}</b><span class="ic" title="展開選書"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></div>
      </div>
      <div class="hq-bar" hidden>
        <button type="button" class="hq-collapse" title="收合" aria-label="收合"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>
      </div>`;
    const fan = shelf.querySelector('.hq-fan');
    const books = [...shelf.querySelectorAll('.hq-book')];
    const bar = shelf.querySelector('.hq-bar');
    let open = false, busy = false;

    // 收合時：依寬度算每本露出多少、角度與弧度（手機也要每本都看得到，不被左右裁切）
    function layoutFan() {
      if (open) return;
      const n = books.length, W = fan.clientWidth;
      const maxA = Math.min(13, 4 + n * 1.5);
      const lean = Math.sin(maxA * Math.PI / 180) * 1.42 * 1.05;     // 轉角後頂端往外多出的寬度（相對封面寬）
      const cw = Math.round(Math.min(190, Math.max(92, W / (n > 5 ? 3.4 : 3.1))));
      const pad = Math.ceil(cw * lean) + 8;
      const step = n > 1 ? Math.min(cw * 0.66, (W - cw - pad * 2) / (n - 1)) : 0;
      const span = step * (n - 1) + cw;
      const x0 = (W - span) / 2;
      books.forEach((b, i) => {
        const t = n > 1 ? i / (n - 1) - 0.5 : 0;
        b.style.setProperty('--x', `${x0 + i * step}px`);
        b.style.setProperty('--y', `${Math.round(t * t * 4 * 22)}px`);
        b.style.setProperty('--a', `${(t * 2 * maxA).toFixed(2)}deg`);
        b.style.setProperty('--cw', `${cw}px`);
      });
      fan.style.setProperty('--fan-h', `${Math.round(cw * 1.42 + 40)}px`);
    }
    new ResizeObserver(layoutFan).observe(fan);
    layoutFan();

    // FLIP：記下每本書目前的位置，換版面後從舊位置滑到新位置
    const rects = () => books.map(b => b.querySelector('.hq-cover').getBoundingClientRect());
    function flip(before, dur, stagger) {
      const after = rects();
      return Promise.all(books.map((b, i) => {
        const a = before[i], z = after[i], c = b.querySelector('.hq-cover');
        const dx = a.left - z.left, dy = a.top - z.top, s = a.width / z.width;
        const from = c.style.getPropertyValue('--from-a') || '0deg';
        return wait(c.animate([
          { transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(${from})`, transformOrigin: '0 0' },
          { transform: 'none', transformOrigin: '0 0' }],
          { duration: dur, delay: i * stagger, easing: EASE, fill: 'backwards' }));
      }));
    }

    async function expand() {
      if (open || busy) return;
      busy = true;
      const before = rects();
      books.forEach(b => b.querySelector('.hq-cover').style.setProperty('--from-a', b.style.getPropertyValue('--a')));
      open = true;
      shelf.classList.add('is-open');
      fan.setAttribute('aria-expanded', 'true');
      fan.removeAttribute('role'); fan.removeAttribute('tabindex'); fan.removeAttribute('aria-label');
      books.forEach(b => { b.removeAttribute('tabindex'); b.removeAttribute('aria-hidden'); });
      bar.hidden = false;
      if (motion()) await flip(before, 720, 45);
      books.forEach(b => b.querySelector('.hq-cover').style.removeProperty('--from-a'));
      busy = false;
      const top = shelf.getBoundingClientRect().top;   // 第一排被頁首蓋住時往回捲一點
      if (top < 90) scrollBy({ top: top - 100, behavior: reduce() ? 'auto' : 'smooth' });
      books[0].focus({ preventScroll: true });
    }

    async function collapse() {
      if (!open || busy) return;
      busy = true;
      const before = rects();
      open = false;
      shelf.classList.remove('is-open');
      bar.hidden = true;
      layoutFan();
      fan.setAttribute('role', 'button'); fan.tabIndex = 0;
      fan.setAttribute('aria-label', `${col.title}：${issues.length} 期刊物，展開選書`);
      fan.setAttribute('aria-expanded', 'false');
      books.forEach(b => { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); });
      fan.focus({ preventScroll: true });
      if (motion()) {
        const after = rects();
        await Promise.all(books.map((b, i) => {
          const a = before[i], z = after[i], c = b.querySelector('.hq-cover');
          return wait(c.animate([
            { transform: `translate(${a.left - z.left}px,${a.top - z.top}px) scale(${a.width / z.width})`, transformOrigin: '0 0' },
            { transform: 'none', transformOrigin: '0 0' }], { duration: 520, easing: EASE }));
        }));
      }
      if (shelf.getBoundingClientRect().top < 60) shelf.scrollIntoView({ block: 'center', behavior: reduce() ? 'auto' : 'smooth' });
      busy = false;
    }

    fan.addEventListener('click', e => {
      if (!open) { e.preventDefault(); expand(); return; }
      const b = e.target.closest('.hq-book');
      if (b && !busy) Reader.open(issues[+b.dataset.i], b);
    });
    fan.addEventListener('keydown', e => {
      if (!open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); expand(); }
    });
    bar.querySelector('.hq-collapse').addEventListener('click', collapse);
  }

  /* ---------- 閱讀器 ---------- */
  const Reader = (() => {
    let el, issue, book, idx = 0, mode = 'single', twoUp = false, zoom = null, lastFocus = null, closing = false, pushed = false;
    // 電腦（橫向、夠寬）像真的書一樣左右兩頁攤開；手機、直向螢幕一次一頁
    const wide = () => matchMedia('(min-width: 900px) and (orientation: landscape)').matches;
    const src = (p, size) => `${issue.dir}${p.src}-${size}.webp`;
    const pageAlt = p => `${issue.title} 第 ${p.n} 張掃描${p.side ? (p.side === 'L' ? '左頁' : '右頁') : ''}（掃描影像，無文字版）`;

    function build() {
      el = document.createElement('div');
      el.className = 'hq-reader';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-labelledby', 'hq-rd-title');
      el.hidden = true;
      el.innerHTML = `
        <div class="hq-rd-top">
          <p class="hq-rd-title" id="hq-rd-title"></p>
          <div class="hq-rd-tools">
            <button type="button" data-act="mode"><span class="ic" aria-hidden="true">☰</span><span class="tx">連續閱讀</span></button>
            <button type="button" data-act="two" aria-pressed="false" hidden><span class="ic" aria-hidden="true">▯▯</span><span class="tx">雙頁</span></button>
            <button type="button" data-act="fs" class="icon-only" title="全螢幕" hidden><span class="ic" aria-hidden="true">⤢</span><span class="tx">全螢幕</span></button>
            <button type="button" data-act="close" class="hq-rd-close icon-only" title="關閉"><span class="ic" aria-hidden="true">✕</span><span class="tx">關閉</span></button>
          </div>
        </div>
        <div class="hq-stage" tabindex="-1" aria-live="polite">
          <div class="hq-spread"></div>
          <p class="hq-status" hidden></p>
          <button type="button" data-act="prev" class="hq-side prev icon-only" title="上一頁"><span class="ic" aria-hidden="true">‹</span><span class="tx">上一頁</span></button>
          <button type="button" data-act="next" class="hq-side next icon-only" title="下一頁"><span class="tx">下一頁</span><span class="ic" aria-hidden="true">›</span></button>
        </div>
        <div class="hq-scroll" hidden></div>
        <div class="hq-rd-bot">
          <label class="hq-jump">第 <input type="number" inputmode="numeric" min="1" aria-label="跳到第幾頁"> / <span class="hq-total"></span> 頁</label>
          <span class="hq-zoomer">
            <button type="button" data-act="zoom-out" aria-label="縮小"><span aria-hidden="true">−</span></button>
            <button type="button" data-act="zoom-in" aria-label="放大"><span aria-hidden="true">＋</span></button>
          </span>
        </div>`;
      document.body.appendChild(el);
      el.querySelector('[data-act="fs"]').hidden = !document.fullscreenEnabled;
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-act]');
        if (!b) return;
        ({ close: () => close(), prev: () => go(-1), next: () => go(1), mode: toggleMode, two: toggleTwo,
           fs: toggleFs, 'zoom-in': () => zoom.step(1.6), 'zoom-out': () => zoom.step(1 / 1.6) })[b.dataset.act]?.();
      });
      const input = el.querySelector('.hq-jump input');
      input.addEventListener('change', () => {
        const n = Math.max(1, Math.min(issue.pages.length, Math.round(+input.value) || 1));
        show(n - 1, 0);
        if (mode === 'scroll') scrollTo(n - 1);
      });
      el.addEventListener('keydown', onKey);
      document.addEventListener('fullscreenchange', () => {
        const b = el.querySelector('[data-act="fs"] .tx');
        if (b) b.textContent = b.parentNode.title = document.fullscreenElement ? '離開全螢幕' : '全螢幕';
        if (!el.hidden) requestAnimationFrame(() => zoom.fit());
      });
      addEventListener('resize', () => { if (!el.hidden) { finishFlip(); updateTwo(); zoom.fit(); placeSides(); } });
      addEventListener('popstate', () => { if (!el.hidden && pushed) { pushed = false; close(true); } });
      zoom = Zoom(el.querySelector('.hq-stage'), (dir, c) => go(dir, c),
        { begin: flipBegin, move: flipDrag, end: flipEnd });
    }

    // 一次顯示的頁。雙頁：切過的跨頁掃描就把同一張掃描的左右兩頁並排（封面那頁單獨）；
    // 原本就是單頁的掃描則封面單獨，之後兩頁一組
    const groups = () => {
      const ps = issue.pages, st = issue.start || 0;
      if (!(twoUp && wide())) return ps.map((_, i) => [i]);
      const g = [];
      if (issue.split) {
        ps.forEach((p, i) => {
          const last = g[g.length - 1];
          if (last && i !== st && last[0] !== st && ps[last[0]].n === p.n) last.push(i); else g.push([i]);
        });
        return g;
      }
      for (let i = 0; i <= st; i++) g.push([i]);
      for (let i = st + 1; i < ps.length; i += 2) g.push(i + 1 < ps.length ? [i, i + 1] : [i]);
      return g;
    };
    const groupOf = i => groups().findIndex(g => g.includes(i));

    function updateTwo() {
      const b = el.querySelector('[data-act="two"]');
      b.hidden = !wide() || mode === 'scroll';
    }

    function pageImg(i, size = 'm') {
      const p = issue.pages[i];
      const box = document.createElement('figure');
      box.className = 'hq-pg';
      box.style.aspectRatio = `${p.w}/${p.h}`;
      box.style.setProperty('--ar', (p.w / p.h).toFixed(4));
      box.innerHTML = `<img alt="${esc(pageAlt(p))}" width="${p.w}" height="${p.h}" decoding="async" draggable="false">
        <figcaption class="hq-pg-msg" hidden></figcaption>`;
      const img = box.querySelector('img'), msg = box.querySelector('figcaption');
      const load = () => {
        box.classList.add('loading'); msg.hidden = false; msg.textContent = '載入中…';
        img.src = src(p, size) + (img.dataset.retry ? `?r=${img.dataset.retry}` : '');
      };
      img.addEventListener('load', () => { box.classList.remove('loading', 'failed'); msg.hidden = true; });
      img.addEventListener('error', () => {
        box.classList.remove('loading'); box.classList.add('failed');
        msg.hidden = false;
        msg.innerHTML = '這一頁載入失敗 <button type="button">重新載入</button>';
        msg.querySelector('button').onclick = e => { e.stopPropagation(); img.dataset.retry = Date.now(); load(); };
      });
      box.load = load; box.img = img;
      return box;
    }

    /* 單頁、雙頁模式的頁面只做一次，翻頁時搬來搬去重複使用：
       每次重做一張圖都要重新載入，中間會露出深色底，看起來就是閃一下 */
    const pool = new Map();
    function page(i) {
      let f = pool.get(i);
      if (!f) {
        f = pageImg(i);
        f.img.decoding = 'sync';   // 圖和頁面同一個畫面出現
        // 同一本書的紙一樣大（各頁掃描差幾個百分點），翻過去落定時才不會跳一下；圖本身不拉伸
        const ars = issue.pages.map(p => p.w / p.h).sort((a, b) => a - b), ar = ars[ars.length >> 1];
        f.style.aspectRatio = ar;
        f.style.setProperty('--ar', ar.toFixed(4));
        pool.set(i, f);
        f.load();
      }
      f.classList.remove('front', 'back', 'under');
      f.style.clipPath = f.style.transform = '';
      return f;
    }
    // 前後各一組先做好、解碼好；離太遠的放掉，不佔記憶體
    function preload(gs, gi) {
      const near = new Set([gi - 1, gi, gi + 1, gi + 2].flatMap(k => gs[k] || []));
      near.forEach(i => { if (!pool.has(i)) page(i).img.decode?.().catch(() => {}); });
      [...pool.keys()].forEach(i => { if (!near.has(i) && !pool.get(i).isConnected) pool.delete(i); });
    }

    // 做出一組頁（一頁，或雙頁模式並排的兩頁）
    function makeSpread(g) {
      const sp = document.createElement('div');
      sp.className = 'hq-spread';
      const zl = document.createElement('div');   // 放大縮小只動這一層，翻頁效果只動外層
      zl.className = 'hq-zl';
      g.forEach(k => zl.appendChild(page(k)));
      sp.appendChild(zl);
      sp.classList.toggle('two', g.length > 1);
      return sp;
    }
    // 換好頁之後：接上放大、更新頁碼與按鈕、預先載入前後頁
    // 上一頁／下一頁貼在書的左右兩邊；空間不夠（手機）就疊在頁緣
    function placeSides() {
      const st = el.querySelector('.hq-stage'), zl = el.querySelector('.hq-spread:not(.leaving) .hq-zl');
      if (!zl || st.hidden) return;
      const b = el.querySelector('.hq-side'), gap = (st.clientWidth - zl.offsetWidth) / 2 - b.offsetWidth - 14;
      st.style.setProperty('--side', Math.max(4, gap) + 'px');
    }
    function settle(gs, gi, sp) {
      const zl = sp.querySelector('.hq-zl');
      idx = gs[gi][0];
      zoom.attach(zl, () => zl.querySelectorAll('.hq-pg').forEach((f, k) => {
        // 放大時換成高解析度的頁圖
        const p = issue.pages[gs[gi][k]];
        if (p && !f.img.src.includes('-l.webp')) { const hi = new Image(); hi.onload = () => (f.img.src = hi.src); hi.src = src(p, 'l'); }
      }));
      el.querySelector('.hq-jump input').value = idx + 1;
      el.querySelector('[data-act="prev"]').disabled = gi === 0;
      el.querySelector('[data-act="next"]').disabled = gi === gs.length - 1;
      el.querySelector('.hq-status').hidden = true;
      placeSides();
      preload(gs, gi);
    }

    // 顯示第 i 頁（dir：-1／1 有換頁效果，0 直接換）
    function show(i, dir) {
      finishFlip();
      const gs = groups(), gi = Math.max(0, Math.min(gs.length - 1, groupOf(i)));
      // 連按時：上一次的換頁效果直接做完，不疊在一起
      el.querySelectorAll('.hq-spread.leaving').forEach(x => x.remove());
      const spread = el.querySelector('.hq-spread');
      spread.getAnimations().forEach(a => a.finish());
      const next = makeSpread(gs[gi]);
      if (dir && motion()) {
        spread.classList.add('leaving');
        spread.setAttribute('aria-hidden', 'true');
        const out = spread.animate([{ transform: 'none', opacity: 1 },
          { transform: `perspective(1400px) translateX(${-dir * 6}%) rotateY(${dir * 14}deg)`, opacity: 0 }],
          { duration: 220, easing: 'ease-in', fill: 'forwards' });
        out.finished.then(() => spread.remove(), () => spread.remove());
        spread.after(next);
        next.animate([{ transform: `translateX(${dir * 5}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 300, delay: 60, easing: EASE, fill: 'backwards' });
      } else {
        spread.replaceWith(next);
      }
      settle(gs, gi, next);
    }

    /* 翻頁：
       手指滑動時頁面跟著手指走；放開時依拉的距離和速度決定翻過去或落回，收尾的速度接著手指的速度 */
    /* c：抓的位置（-1 上角、0 中間、1 下角）。抓角落翻時，那個角先翻起來，紙會斜斜地翻過去 */
    let flip = null;
    function flipBegin(dir, c = .8) {
      finishFlip();
      if (mode !== 'single' || !motion()) return false;
      const gs = groups(), gi = groupOf(idx), ti = gi + dir;
      if (ti < 0 || ti >= gs.length) return false;
      if (gs[gi].length > 1 && gs[ti].length > 1) return bookBegin(dir, c, gs, ti);
      if (gs[gi].length > 1 || gs[ti].length > 1) return false;
      return singleBegin(dir, c, gs, ti);
    }
    /* 單頁翻頁（手機、直向）：頁面以左邊為軸，書角沿折線折起，背面是紙色。
       往後翻＝現在這頁折走、露出下一頁；往前翻＝上一頁從左邊攤回來蓋住現在這頁 */
    function singleBegin(dir, c, gs, ti) {
      const gi = groupOf(idx);
      const topI = gs[dir > 0 ? gi : ti][0], underI = gs[dir > 0 ? ti : gi][0];
      el.querySelectorAll('.hq-spread.leaving').forEach(x => x.remove());
      const cur = el.querySelector('.hq-spread');
      cur.getAnimations().forEach(x => x.finish());
      const nxt = makeSpread([underI]);
      nxt.classList.add('book');
      nxt.setAttribute('aria-hidden', 'true');
      const zl = nxt.querySelector('.hq-zl');
      const leaf = document.createElement('div');
      leaf.className = 'hq-leaf curl r solo';
      const front = page(topI), back = document.createElement('div');
      front.classList.add('front'); back.className = 'hq-pg back hq-paper';
      const flap = document.createElement('div');
      flap.className = 'hq-flap';
      flap.appendChild(back);
      leaf.append(front, flap);
      zl.appendChild(leaf);
      cur.replaceWith(nxt);
      const ref = zl.children[0];
      ref.classList.add('under');
      const W = ref.offsetWidth, H = ref.offsetHeight;
      Object.assign(leaf.style, { left: ref.offsetLeft + 'px', top: ref.offsetTop + 'px', width: W + 'px', height: H + 'px' });
      const k = Math.max(-1, Math.min(1, c)), cy = Math.abs(k) > .5 ? (k > 0 ? H : 0) : H * (k + 1) / 2;
      flip = { book: true, single: true, dir, gs, ti, cur, nxt, leaf, front, back, W, H, cy, lift: Math.abs(k), c, p: 0, want: 0, raf: 0 };
      leafAt(0);
      return true;
    }
    /* 雙頁翻頁：像翻開的書，右頁（往後翻）或左頁（往前翻）以中間書脊為軸翻到另一邊；
       紙的正面是現在這頁，背面是下一組的另一邊；翻起來時底下露出的頁先畫好 */
    function bookBegin(dir, c, gs, ti) {
      const a = gs[groupOf(idx)], b = gs[ti];
      el.querySelectorAll('.hq-spread.leaving').forEach(x => x.remove());
      const cur = el.querySelector('.hq-spread');
      cur.getAnimations().forEach(x => x.finish());
      const nxt = makeSpread(dir > 0 ? [a[0], b[1]] : [b[0], a[1]]);
      nxt.classList.add('book');
      nxt.setAttribute('aria-hidden', 'true');
      const zl = nxt.querySelector('.hq-zl');
      const leaf = document.createElement('div');
      leaf.className = 'hq-leaf curl ' + (dir > 0 ? 'r' : 'l');
      const front = page(dir > 0 ? a[1] : a[0]), back = page(dir > 0 ? b[0] : b[1]);
      front.classList.add('front'); back.classList.add('back');
      const flap = document.createElement('div');   // 折起來那一角（紙的背面），帶一點陰影
      flap.className = 'hq-flap';
      flap.appendChild(back);
      leaf.append(front, flap);
      zl.appendChild(leaf);
      cur.replaceWith(nxt);
      const ref = zl.children[dir > 0 ? 1 : 0];
      ref.classList.add('under');   // 只有翻起來時露出的這頁有陰影，沒在動的那頁不變
      const W = ref.offsetWidth, H = ref.offsetHeight;
      Object.assign(leaf.style, { left: ref.offsetLeft + 'px', top: ref.offsetTop + 'px', width: W + 'px', height: H + 'px' });
      // 抓靠上、靠下就從那個角折起來；抓中間就整邊直直翻
      const k = Math.max(-1, Math.min(1, c)), cy = Math.abs(k) > .5 ? (k > 0 ? H : 0) : H * (k + 1) / 2;
      flip = { book: true, dir, gs, ti, cur, nxt, leaf, front, back, W, H, cy, lift: Math.abs(k), c, p: 0, want: 0, raf: 0 };
      leafAt(0);
      return true;
    }
    // p：這次翻頁完成了多少（0～1）
    function leafAt(p) {
      const f = flip;
      f.p = p = Math.max(0, Math.min(1, p));
      curlAt(f, p);
    }
    /* 書角彎曲：抓住的角（C）被拉到 P，紙沿 C、P 的垂直平分線折起來。
       折線靠書脊這邊是還沒翻的正面；另一邊翻到折線另一側，露出紙背（下一組的另一頁）。
       p＝0 平放，p＝1 整張翻到書脊另一邊 */
    function curlAt(f, p) {
      const { W, H, cy } = f, dir = f.single ? 1 : f.dir;
      if (f.single && f.dir < 0) p = 1 - p;   // 單頁往前翻：上一頁從翻走的位置攤回來
      const k = Math.sin(p * Math.PI);
      const cx = dir > 0 ? W : 0;
      const px = dir > 0 ? W - 2 * W * p : 2 * W * p;
      const py = cy + (cy > H / 2 ? -1 : cy < H / 2 ? 1 : 0) * H * .1 * f.lift * k;   // 角翻起來時往中間微微抬高
      const dx = cx - px, dy = cy - py, len = Math.hypot(dx, dy);
      f.nxt.style.setProperty('--shade', ((1 - p) * .28).toFixed(3));
      if (len < .5) { f.front.style.clipPath = ''; f.back.style.clipPath = 'polygon(0 0,0 0,0 0)'; return; }
      const nx = dx / len, ny = dy / len, mx = (cx + px) / 2, my = (cy + py) / 2;
      const side = ([x, y]) => (x - mx) * nx + (y - my) * ny;
      // 紙張矩形用折線切成兩塊
      const cut = keep => {
        const r = [[0, 0], [W, 0], [W, H], [0, H]], out = [];
        r.forEach((a, i) => {
          const b = r[(i + 1) % 4], sa = side(a) * (keep ? -1 : 1), sb = side(b) * (keep ? -1 : 1);
          if (sa >= 0) out.push(a);
          if ((sa >= 0) !== (sb >= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
        });
        return out;
      };
      const poly = pts => pts.length ? `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
      f.front.style.clipPath = poly(cut(true));
      // 紙背：背面那頁左右相反地貼在紙的另一面，再沿折線鏡射到折線另一側
      f.back.style.clipPath = poly(cut(false).map(([x, y]) => [W - x, y]));
      const a11 = 1 - 2 * nx * nx, a12 = -2 * nx * ny, a22 = 1 - 2 * ny * ny, d = mx * nx + my * ny;
      f.back.style.transform = `matrix(${-a11},${-a12},${a12},${a22},${a11 * W + 2 * d * nx},${a12 * W + 2 * d * ny})`;
      f.back.style.setProperty('--fold', (k * .3).toFixed(3));
      f.back.parentNode.style.setProperty('--fold', (k * .3).toFixed(3));
    }
    // 手指移動時只記下位置，每個畫面更新一次，比較順
    function flipDrag(p) {
      const f = flip;
      if (!f || f.commit !== undefined) return;
      f.want = p;
      if (!f.raf) f.raf = requestAnimationFrame(() => { f.raf = 0; if (flip === f && f.commit === undefined) leafAt(f.want); });
    }
    // v：放開時手指的速度（每毫秒完成多少，往翻頁方向為正）；按鈕翻頁不給 v
    function flipEnd(commit, v) {
      const f = flip;
      if (!f) return;
      cancelAnimationFrame(f.raf);
      f.commit = commit;
      const from = f.p, to = commit ? 1 : 0, dist = Math.abs(to - from);
      const speed = v === undefined ? 0 : Math.abs(v);
      // 手指快就收得快；按鈕翻頁用固定、前後放慢的節奏
      const dur = v === undefined ? 520 : Math.max(140, Math.min(480, speed > .0008 ? dist / speed * 1.8 : 160 + 320 * dist));
      const ease = v === undefined ? (k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2) : (k => 1 - Math.pow(1 - k, 3));
      const t0 = performance.now();
      const step = now => {
        if (flip !== f) return;
        const k = Math.min(1, (now - t0) / dur);
        leafAt(from + (to - from) * ease(k));
        if (k < 1) f.raf = requestAnimationFrame(step); else flipDone();
      };
      f.raf = requestAnimationFrame(step);
    }
    // 連按、切換模式或關閉時，正在翻的那一頁直接翻完
    function finishFlip() {
      if (!flip) return;
      if (flip.commit === undefined) flip.commit = flip.p > .5;
      flipDone();
    }
    function flipDone() {
      const f = flip;
      flip = null;
      cancelAnimationFrame(f.raf);
      const keep = f.commit ? makeSpread(f.gs[f.ti]) : f.cur;
      if (!f.commit) keep.querySelector('.hq-zl').replaceChildren(...f.gs[groupOf(idx)].map(page));   // 沒翻過去：頁面放回原位
      f.nxt.replaceWith(keep);
      if (f.commit) settle(f.gs, f.ti, keep); else placeSides();
    }

    function go(dir, c) {
      if (mode === 'scroll') { scrollTo(Math.max(0, Math.min(issue.pages.length - 1, idx + dir))); return; }
      const gs = groups(), gi = groupOf(idx) + dir;
      if (gi < 0 || gi >= gs.length) return;
      if (flipBegin(dir, c)) flipEnd(true);   // 按鈕、方向鍵也用同樣的翻頁
      else show(gs[gi][0], dir);
    }

    /* 連續閱讀：上下捲動，頁圖接近畫面才載入 */
    let io;
    function buildScroll() {
      const box = el.querySelector('.hq-scroll');
      box.innerHTML = '';
      io?.disconnect();
      io = new IntersectionObserver(es => es.forEach(e => {
        const f = e.target;
        if (e.isIntersecting && !f.img.getAttribute('src')) f.load();
      }), { root: box, rootMargin: '120% 0px' });
      const seen = new IntersectionObserver(es => {
        const v = es.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (v) { idx = +v.target.dataset.i; el.querySelector('.hq-jump input').value = idx + 1; }
      }, { root: box, threshold: [0.35, 0.6] });
      issue.pages.forEach((_, i) => {
        const f = pageImg(i); f.dataset.i = i;
        box.appendChild(f); io.observe(f); seen.observe(f);
      });
    }
    function scrollTo(i) {
      const f = el.querySelector(`.hq-scroll .hq-pg[data-i="${i}"]`);
      f?.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' });
      idx = i; el.querySelector('.hq-jump input').value = i + 1;
    }

    function setMode(m) {
      mode = m;
      const b = el.querySelector('[data-act="mode"]');
      b.querySelector('.tx').textContent = m === 'scroll' ? '單頁閱讀' : '連續閱讀';
      b.querySelector('.ic').textContent = m === 'scroll' ? '▭' : '☰';
      el.classList.toggle('is-scroll', m === 'scroll');
      el.querySelector('.hq-stage').hidden = m === 'scroll';
      el.querySelector('.hq-scroll').hidden = m !== 'scroll';
      el.querySelector('.hq-zoomer').hidden = m === 'scroll';
      updateTwo();
      if (m === 'scroll') { buildScroll(); requestAnimationFrame(() => scrollTo(idx)); }
      else { el.querySelector('.hq-scroll').innerHTML = ''; io?.disconnect(); show(idx, 0); }
    }
    const toggleMode = () => setMode(mode === 'scroll' ? 'single' : 'scroll');
    function toggleTwo() {
      twoUp = !twoUp;
      el.querySelector('[data-act="two"]').setAttribute('aria-pressed', twoUp);
      show(idx, 0);
    }
    function toggleFs() {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else el.requestFullscreen?.().catch(() => {});
    }

    function onKey(e) {
      if (e.target.matches('input')) { if (e.key === 'Escape') e.target.blur(); return; }
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {   // 焦點留在閱讀器裡
        const f = [...el.querySelectorAll('button:not([disabled]), input, [tabindex="0"]')].filter(x => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        return;
      }
      if (mode === 'scroll') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
      else if (e.key === 'Home') { e.preventDefault(); show(0, 0); }
      else if (e.key === 'End') { e.preventDefault(); show(issue.pages.length - 1, 0); }
      else if (e.key === '+' || e.key === '=') zoom.step(1.6);
      else if (e.key === '-') zoom.step(1 / 1.6);
    }

    async function open(it, from) {
      if (!el) build();
      issue = it; book = from; lastFocus = from; idx = it.start || 0; twoUp = true;   // 從封面那一頁開始；電腦版預設雙頁
      el.querySelector('.hq-rd-title').textContent = it.title;
      el.querySelector('.hq-total').textContent = it.pages.length;
      el.querySelector('.hq-jump input').max = it.pages.length;
      el.querySelector('[data-act="two"]').setAttribute('aria-pressed', 'true');
      root.classList.add('hq-lock');
      history.pushState({ hq: it.id }, ''); pushed = true;
      el.hidden = false;
      setMode('single');
      // 點書之後閱讀器直接漸變出現
      if (motion()) await wait(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' }));
      el.querySelector('[data-act="next"]').focus({ preventScroll: true });
    }

    async function close(fromPop) {
      if (!el || el.hidden || closing) return;
      closing = true;
      finishFlip();
      if (document.fullscreenElement) await document.exitFullscreen?.().catch(() => {});
      if (!fromPop && pushed) { pushed = false; history.back(); }
      if (motion()) {   // 關閉也是漸變
        await wait(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' }));
        el.getAnimations().forEach(a => a.cancel());
      }
      el.hidden = true;
      el.querySelectorAll('.hq-spread').forEach((x, k) => (k ? x.remove() : (x.innerHTML = '')));
      el.querySelector('.hq-scroll').innerHTML = '';
      pool.clear();
      io?.disconnect();
      root.classList.remove('hq-lock');
      lastFocus?.focus({ preventScroll: true });
      closing = false;
    }

    return { open };
  })();

  /* ---------- 單頁模式的手勢：放大、拖曳、滑動翻頁 ----------
     放大後拖曳只移動畫面，不翻頁；回到原大小才可以左右滑動翻頁 */
  function Zoom(stage, flipPage, drag) {
    let target = null, onZoom = null, s = 1, x = 0, y = 0, hi = false;
    let dragDir = 0, trail = [];   // 正在用手指翻頁：1 往後、-1 往前；'nudge' 是到頭了或不做動畫，只輕輕跟著動
    const pts = new Map();
    let start = null, pinch = null, moved = false, lastTap = 0, lastType = 'mouse', tapTimer = 0;
    const MAX = 5;

    function apply(anim) {
      if (!target) return;
      const r = stage.getBoundingClientRect(), w = target.offsetWidth * s, h = target.offsetHeight * s;
      const mx = Math.max(0, (w - r.width) / 2), my = Math.max(0, (h - r.height) / 2);
      x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
      target.style.transition = anim && !reduce() ? 'transform .22s ease-out' : 'none';
      target.style.transform = s === 1 ? '' : `translate(${x}px,${y}px) scale(${s})`;
      stage.classList.toggle('zoomed', s > 1.01);
      if (s > 1.3 && !hi) { hi = true; onZoom?.(); }
    }
    function zoomAt(ns, cx, cy, anim) {
      ns = Math.max(1, Math.min(MAX, ns));
      const r = stage.getBoundingClientRect();
      const px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2;
      x = px - (px - x) * ns / s; y = py - (py - y) * ns / s; s = ns;
      if (s === 1) { x = 0; y = 0; }
      apply(anim);
    }
    // 抓的位置在頁面的哪個高度：-1 上緣、0 中間、1 下緣
    const corner = cy => { const r = (target || stage).getBoundingClientRect(); return Math.max(-1, Math.min(1, ((cy - r.top) / r.height - .5) * 2)); };
    const centre = () => { const r = stage.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      try { stage.setPointerCapture(e.pointerId); } catch {}
      lastType = e.pointerType;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { start = { x: e.clientX, y: e.clientY, ox: x, oy: y, t: Date.now() }; moved = false; }
      if (pts.size === 2) {
        if (dragDir && dragDir !== 'nudge') drag.end(false);   // 第二根手指放上來：取消翻頁，改成縮放
        dragDir = 0;
        if (target) target.style.transform = '';
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2 };
      }
    });
    stage.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()];
        zoomAt(pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, pinch.cx, pinch.cy, false);
        moved = true;
      } else if (pts.size === 1 && start) {
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        if (s > 1.01) { x = start.ox + dx; y = start.oy + dy; apply(false); }
        else {
          if (!dragDir && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            dragDir = drag.begin(dx < 0 ? 1 : -1, corner(start.y)) ? (dx < 0 ? 1 : -1) : 'nudge';
            trail = [];
          }
          if (dragDir === 'nudge') { if (target) target.style.transform = `translateX(${dx * 0.35}px)`; }
          else if (dragDir) {
            const p = -dx * dragDir / (stage.clientWidth * 0.85), now = performance.now();
            trail.push([now, p]);
            while (trail.length > 2 && now - trail[0][0] > 90) trail.shift();
            drag.move(p);
          }
        }
      }
    });
    const end = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size === 1) { const [p] = pts.values(); start = { x: p[0], y: p[1], ox: x, oy: y, t: Date.now() }; pinch = null; return; }
      if (pts.size) return;
      pinch = null;
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y, fast = Date.now() - start.t < 600;
      if (dragDir && dragDir !== 'nudge') {
        // 放開前最後一小段的速度：往翻頁方向撥就翻過去，往回撥就落回；慢慢放開則看拉過三成沒有
        const p = -dx * dragDir / (stage.clientWidth * 0.85), now = performance.now();
        const t = trail.find(x => now - x[0] < 120) || trail[0];
        const v = t && now - t[0] > 8 ? (p - t[1]) / (now - t[0]) : 0;
        const commit = e.type !== 'pointercancel' && (v > .0012 ? p > .03 : v < -.0012 ? false : p > .3);
        drag.end(commit, v);
      } else if (s <= 1.01) {
        if (target) target.style.transform = '';
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && (fast || Math.abs(dx) > 120)) flipPage(dx < 0 ? 1 : -1, corner(start.y));
      }
      dragDir = 0;
      if (!moved && e.type === 'pointerup' && (e.pointerType !== 'mouse' || e.button === 0)) {
        // 點一下：左半邊回上一頁、右半邊翻下一頁（放大時不翻）；很快點兩下則是放大／還原
        clearTimeout(tapTimer);
        if (Date.now() - lastTap < 300) { zoomAt(s > 1.01 ? 1 : 2.5, e.clientX, e.clientY, true); lastTap = 0; }
        else {
          lastTap = Date.now();
          const cx = e.clientX, c = corner(e.clientY), r = stage.getBoundingClientRect();
          if (s <= 1.01) tapTimer = setTimeout(() => { lastTap = 0; if (s <= 1.01) flipPage(cx < r.left + r.width / 2 ? -1 : 1, c); }, 260);
        }
      }
      start = null;
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('wheel', e => {
      if (e.ctrlKey || s > 1.01) {
        e.preventDefault();
        if (e.ctrlKey) zoomAt(s * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY, false);
        else { x -= e.deltaX; y -= e.deltaY; apply(false); }
      }
    }, { passive: false });

    return {
      attach(t, cb) { target = t; onZoom = cb; s = 1; x = 0; y = 0; hi = false; stage.classList.remove('zoomed'); },
      step(f) { const [cx, cy] = centre(); zoomAt(s * f, cx, cy, true); },
      fit() { apply(false); },
    };
  }
})();
