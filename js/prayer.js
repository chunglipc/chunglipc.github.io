/* =========================================================
   禱告 144 — 互動
   所有個人紀錄只存在瀏覽器（localStorage），不會上傳。
   ========================================================= */
(() => {
  const D = window.PRAYER144;
  if (!D) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0');
  /* 內容來自 Google 文件，放進 HTML 前先跳脫 */
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tagOf = (it, i) => it.tag ? `${pad(i + 1)}・${it.tag}` : pad(i + 1);
  (D.songs ||= []).splice(0, D.songs.length, ...D.songs.filter(x => /^[\w-]{11}$/.test(x.id)));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 個人紀錄 ---------- */
  const KEY = 'clpc-pray144';
  let S = { days: {}, amen: 0 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => (S.days[dayKey()] ||= { items: [], min: 0 });

  /* ---------- 星空 ---------- */
  const stars = $('.pr-stars');
  if (stars) {
    const sh = [];
    for (let i = 0; i < 90; i++) sh.push(`${(Math.random() * 100).toFixed(2)}vw ${(Math.random() * 100).toFixed(2)}% 0 ${Math.random() < .15 ? 1 : 0}px rgba(255,255,255,${(.25 + Math.random() * .6).toFixed(2)})`);
    stars.style.boxShadow = sh.join(',');
  }

  /* ---------- 默想經文 ---------- */
  $('#pr-ref').textContent = D.verse.ref;
  $('#pr-ask').textContent = D.verse.ask || '';
  $('#pr-ask').hidden = !D.verse.ask;              // 這週沒有默想問題就不顯示
  const lines = $('#pr-lines');
  if (!D.verse.tai) $('#pr-ver').hidden = true;
  $$('#pr-ver button').forEach(b => b.addEventListener('click', () => {
    $$('#pr-ver button').forEach(x => x.setAttribute('aria-selected', x === b));
    lines.classList.add('fade');
    setTimeout(() => { renderVerse(D.verse[b.dataset.v]); $('#pr-src').hidden = b.dataset.v !== 'tai'; lines.classList.remove('fade'); }, 250);
  }));
  function renderVerse(list) {
  lines.innerHTML = ''; lines.classList.remove('has-lit', 'slow');
  list.forEach(v => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pr-line';
    // 依標點分段（.vph），只在標點後面換行；段裡一字一個 span，給「慢讀」逐字出現
    let k = 0;
    b.innerHTML = splitPhrases(v.t).map((ph, i) => '<span class="vph">' + (i === 0 && v.n ? `<sup>${esc(v.n)}</sup>` : '')
      + (ph.match(/\([^)]*\)|./gsu) || []).map(ch => `<span${ch.length > 2 ? ' class="rm"' : ''} style="--k:${k++}">${esc(ch)}</span>`).join('') + '</span>').join('');
    b.addEventListener('click', () => {
      const on = !b.classList.contains('lit');
      $$('.pr-line', lines).forEach(x => x.classList.remove('lit'));
      b.classList.toggle('lit', on);
      lines.classList.toggle('has-lit', on);
    });
    lines.appendChild(b);
  });
  }
  renderVerse(D.verse.lines);
  let slowT = [];
  $('#pr-slow').addEventListener('click', () => {
    slowT.forEach(clearTimeout); slowT = [];
    const ls = $$('.pr-line', lines);
    lines.classList.remove('has-lit'); ls.forEach(l => l.classList.remove('lit', 'shown'));
    lines.classList.add('slow');
    $('#pr-ask').classList.remove('shown');
    let t = 300;
    ls.forEach(l => {
      slowT.push(setTimeout(() => l.classList.add('shown'), t));
      t += 600 + l.textContent.length * 140;
    });
    slowT.push(setTimeout(() => $('#pr-ask').classList.add('shown'), t));
  });

  /* 長按（滑鼠停留）「慢讀」跳出功能說明 */
  const slow = $('#pr-slow'), tip = $('#pr-slow-tip');
  let pressT = 0, tipT = 0, held = false;
  const showTip = on => { clearTimeout(tipT); tip.classList.toggle('on', on); };
  slow.addEventListener('pointerdown', () => {
    held = false; clearTimeout(pressT);
    pressT = setTimeout(() => { held = true; showTip(true); }, 450);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => slow.addEventListener(n, () => {
    clearTimeout(pressT);
    if (held) { clearTimeout(tipT); tipT = setTimeout(() => showTip(false), 5000); }
  }));
  slow.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') showTip(true); });
  slow.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') showTip(false); });
  slow.addEventListener('contextmenu', e => e.preventDefault());
  // 長按只看說明，放開時不要開始慢讀
  slow.addEventListener('click', e => { if (held && e.detail) { held = false; e.stopImmediatePropagation(); } else showTip(false); }, true);
  document.addEventListener('pointerdown', e => { if (!slow.contains(e.target)) showTip(false); });

  /* ---------- 代禱事項：一項一行，點了看完整禱告文 ---------- */
  const cards = $('#pr-cards');
  $('#pr-total').textContent = D.items.length;
  if (D.updated) $('#pr-updated').textContent = `・事項更新於 ${D.updated.replace(/-/g, '/')}`;
  D.items.forEach((it, i) => {
    it.text ||= it.title;
    const li = document.createElement('li');
    li.innerHTML = `
      <button type="button" class="pr-row" data-i="${i}" aria-haspopup="dialog">
        <span class="pr-no">${pad(i + 1)}</span>
        <span class="pr-row-t">${it.tag ? `<small>${esc(it.tag)}</small>` : ''}<b>${esc(it.title)}</b></span>
        <span class="pr-mark"><i aria-hidden="true"></i><span class="sr-only"></span></span>
      </button>`;
    cards.appendChild(li);
  });
  function renderProgress() {
    const done = new Set(today().items);
    $$('.pr-row', cards).forEach(c => {
      const ok = done.has(+c.dataset.i);
      c.classList.toggle('prayed', ok);
      $('.pr-mark i', c).textContent = ok ? '✓' : '›';
      $('.pr-mark .sr-only', c).textContent = ok ? '已禱告' : '';
    });
    $('#pr-done').textContent = done.size;
    $('#pr-bar').style.width = `${done.size / D.items.length * 100}%`;
    renderStats();
  }
  function markPrayed(i) {
    const t = today();
    if (!t.items.includes(i)) t.items.push(i);
    S.amen++; save(); renderProgress();
  }
  cards.addEventListener('click', e => {
    const c = e.target.closest('.pr-row');
    if (c) openSheet(+c.dataset.i);
  });

  /* 完整禱告文 */
  const sheet = $('#pr-sheet');
  let sheetI = -1;
  function openSheet(i) {
    const it = D.items[sheetI = i];
    $('#pr-sheet-tag').textContent = tagOf(it, i);
    $('#pr-sheet-t').textContent = it.title;
    // 一句一段，長的禱告文比較好讀
    $('#pr-sheet-text').innerHTML = (it.text.match(/[^。！？]+[。！？]*[」』]?/g) || [it.text]).map(t => `<span>${esc(t.trim())}</span>`).join('');
    sheet.hidden = false; document.documentElement.classList.add('pr-lock');
    requestAnimationFrame(() => sheet.classList.add('on'));
    $('[data-sheet-close]', sheet).focus();
  }
  function closeSheet() {
    sheet.classList.remove('on'); document.documentElement.classList.remove('pr-lock');
    setTimeout(() => { sheet.hidden = true; }, 300);
    $(`.pr-row[data-i="${sheetI}"]`, cards)?.focus({ preventScroll: true });
  }
  $('[data-sheet-close]', sheet).addEventListener('click', closeSheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  $('#pr-sheet-amen').addEventListener('click', e => { markPrayed(sheetI); burst(e.currentTarget); setTimeout(closeSheet, 700); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });

  /* 光點粒子 */
  function burst(el) {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    const plus = document.createElement('span');
    plus.className = 'pr-plus'; plus.textContent = '阿門';
    plus.style.left = `${r.left + r.width / 2}px`; plus.style.top = `${r.top}px`;
    document.body.appendChild(plus);
    setTimeout(() => plus.remove(), 1100);
    for (let k = 0; k < 14; k++) {
      const p = document.createElement('i');
      p.className = 'pr-spark';
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      p.style.left = `${r.left + r.width / 2}px`; p.style.top = `${r.top + r.height / 2}px`;
      p.style.setProperty('--x', `${Math.cos(a) * d}px`); p.style.setProperty('--y', `${Math.sin(a) * d - 30}px`);
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  }

  /* ---------- 我的足跡 ---------- */
  function renderStats() {
    const keys = Object.keys(S.days).filter(k => S.days[k].items.length || S.days[k].min);
    let streak = 0;
    const d = new Date();
    if (!keys.includes(dayKey(d))) d.setDate(d.getDate() - 1);
    while (keys.includes(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
    $('#st-days').textContent = keys.length;
    $('#st-streak').textContent = streak;
    $('#st-min').textContent = Math.round(keys.reduce((s, k) => s + (S.days[k].min || 0), 0));
    $('#st-amen').textContent = S.amen;
    const wk = $('#pr-week'); wk.innerHTML = '';
    for (let k = 13; k >= 0; k--) {
      const x = new Date(); x.setDate(x.getDate() - k);
      const v = S.days[dayKey(x)], n = v ? v.items.length + (v.min ? 1 : 0) : 0;
      const s = document.createElement('span');
      s.className = 'pr-day'; s.style.setProperty('--n', Math.min(n, 6) / 6);
      s.classList.toggle('on', n > 0); s.classList.toggle('today', k === 0);
      s.innerHTML = `<i></i><small>${'日一二三四五六'[x.getDay()]}</small>`;
      s.title = `${x.getMonth() + 1}/${x.getDate()}${n ? '・有禱告' : ''}`;
      wk.appendChild(s);
    }
  }

  /* ---------- 引導禱告 ---------- */
  const F = $('#pr-focus');
  let fx = null; // { per, idx, start, paused, pausedAt, timer, total }
  const step = name => $$('.pr-f-step', F).forEach(s => s.hidden = s.dataset.step !== name);
  function openFocus() {
    F.hidden = false; document.documentElement.classList.add('pr-lock');
    step('pick'); requestAnimationFrame(() => F.classList.add('on'));
    $('[data-min="5"]', F).focus();
  }
  function closeFocus() {
    if (fx) { clearInterval(fx.timer); if (fx.idx > 0 || fx.elapsed > 20) addMinutes(); fx = null; }
    bgm(false);
    F.classList.remove('on'); document.documentElement.classList.remove('pr-lock');
    setTimeout(() => { F.hidden = true; }, 300);
  }
  function addMinutes() {
    const el = fx.elapsed / 60;
    today().min = (today().min || 0) + el; save(); renderStats();
  }
  let actx = null;
  function chime() {
    if (!$('#pr-chime').checked) return;
    try {
      actx ||= new (window.AudioContext || window.webkitAudioContext)();
      [523.25, 783.99].forEach((f, k) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + k * .18;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 1.7);
      });
    } catch (e) {}
  }
  function showItem() {
    const it = D.items[fx.idx];
    $('#pr-f-count').textContent = `${fx.idx + 1} / ${D.items.length}`;
    $('#pr-f-tag').textContent = tagOf(it, fx.idx);
    $('#pr-f-title').textContent = it.title;
    $('#pr-f-guide').textContent = it.text;
    $('#pr-f-prev').disabled = fx.idx === 0;
    $('#pr-f-next').textContent = fx.idx === D.items.length - 1 ? '阿門 ✓' : '下一項 →';
    const box = $('[data-step="pray"]', F);
    box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
    fx.itemStart = fx.elapsed;
  }
  function go(n) {
    const t = today();
    if (!t.items.includes(fx.idx)) t.items.push(fx.idx);
    S.amen++; save();
    if (n >= D.items.length) return finish();
    fx.idx = Math.max(0, n); chime(); showItem(); renderProgress();
  }
  function finish() {
    clearInterval(fx.timer);
    addMinutes();
    const m = Math.max(1, Math.round(fx.elapsed / 60));
    $('#pr-f-sum').textContent = `你剛剛用了 ${m} 分鐘，為 ${D.items.length} 項事情禱告。願主垂聽，也親自安慰你。`;
    fx = null; renderProgress(); step('amen'); chime();
  }
  function loop() {
    if (!fx || fx.paused) return;
    const now = performance.now();
    fx.elapsed += (now - fx.last) / 1000; fx.last = now;
    const inItem = fx.elapsed - fx.itemStart;
    if (inItem >= fx.per) return go(fx.idx + 1);
    const left = fx.per - inItem;
    $('#pr-f-left').textContent = `${Math.floor(left / 60)}:${pad(Math.floor(left % 60))}`;
    $('#pr-f-track').style.width = `${Math.min(1, (fx.idx + inItem / fx.per) / D.items.length) * 100}%`;
    $('#pr-breath-t').textContent = (fx.elapsed % 10) < 4 ? '吸氣' : '吐氣';
  }
  $$('[data-min]', F).forEach(b => b.addEventListener('click', () => {
    const total = +b.dataset.min * 60;
    fx = { per: total / D.items.length, idx: 0, elapsed: 0, itemStart: 0, last: performance.now(), paused: false };
    step('pray'); F.classList.remove('paused'); $('#pr-f-pause').textContent = '暫停';
    if ($('#pr-bgm').checked && D.songs?.length) { stopWorship(); bgm(true); }
    showItem(); chime();
    fx.timer = setInterval(loop, 250); loop();
  }));
  $('#pr-f-next').addEventListener('click', () => fx && go(fx.idx + 1));
  $('#pr-f-prev').addEventListener('click', () => { if (fx && fx.idx > 0) { fx.idx--; showItem(); } });
  $('#pr-f-pause').addEventListener('click', () => {
    if (!fx) return;
    fx.paused = !fx.paused; fx.last = performance.now();
    F.classList.toggle('paused', fx.paused);
    $('#pr-f-pause').textContent = fx.paused ? '繼續' : '暫停';
  });
  function bgm(on) {
    const box = $('#pr-f-music');
    box.innerHTML = ''; box.hidden = !on;
    if (!on) return;
    const ids = D.songs.map(x => x.id);
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${ids[0]}?autoplay=1&playsinline=1&rel=0&loop=1&playlist=${ids.join(',')}" title="敬拜詩歌" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  }
  $$('[data-focus]').forEach(b => b.addEventListener('click', openFocus));
  $$('[data-close]', F).forEach(b => b.addEventListener('click', closeFocus));
  addEventListener('keydown', e => {
    if (F.hidden) return;
    if (e.key === 'Escape') closeFocus();
    if (fx && e.key === 'ArrowRight') go(fx.idx + 1);
    if (fx && e.key === 'ArrowLeft' && fx.idx > 0) { fx.idx--; showItem(); }
  });
  document.addEventListener('visibilitychange', () => { if (fx) fx.last = performance.now(); });

  /* ---------- 敬拜詩歌 ---------- */
  const stage = $('#pr-stage'), screen = $('#pr-screen'), songList = $('#pr-songs');
  let songI = 0, playing = false;
  function cueSong(i) {
    songI = i;
    const sg = D.songs[i];
    $('#pr-poster-img').src = `https://i.ytimg.com/vi/${sg.id}/hqdefault.jpg`;
    $('#pr-poster-img').alt = sg.title;
    $('#pr-mini-t').textContent = sg.title;
    $$('li', songList).forEach((li, k) => li.classList.toggle('cur', k === i));
  }
  function dropFrame() { const f = $('iframe', screen); if (f) f.parentNode.removeChild(f); }
  function playSong(i) {
    cueSong(i);
    dropFrame();
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${D.songs[i].id}?autoplay=1&playsinline=1&rel=0`;
    f.title = D.songs[i].title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    screen.prepend(f);
    playing = true; stage.classList.add('playing'); songList.classList.add('playing');
  }
  function stopWorship() {
    dropFrame();
    playing = false; stage.classList.remove('playing', 'mini'); songList.classList.remove('playing');
  }
  if (D.songs?.length) {
    D.songs.forEach((sg, i) => {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button"><span class="pr-sn">${pad(i + 1)}</span><img src="https://i.ytimg.com/vi/${sg.id}/mqdefault.jpg" alt="" loading="lazy"><span class="pr-st"><b>${esc(sg.title)}</b><small>${esc(sg.by)}</small></span><span class="pr-eq" aria-hidden="true"><i></i><i></i><i></i></span></button>`;
      $('button', li).addEventListener('click', () => playSong(i));
      songList.appendChild(li);
    });
    cueSong(0);
    $('#pr-poster').addEventListener('click', () => playSong(songI));
    $('#pr-mini-x').addEventListener('click', stopWorship);
    $('#pr-mini-up').addEventListener('click', () => $('#worship').scrollIntoView({ behavior: 'smooth' }));
    new IntersectionObserver(([en]) => {
      stage.classList.toggle('mini', playing && !en.isIntersecting && en.boundingClientRect.top < 0);
    }, { threshold: 0 }).observe(stage);
  } else $('#worship').hidden = true;

  /* ---------- 啟動 ---------- */
  renderProgress();
  if (location.hash === '#pray') openFocus();
})();
