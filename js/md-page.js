/* =========================================================
   影音專欄（videos.html）、講道與靈修（media.html）共用的瀏覽輔助
   - 最新主日禮拜先顯示 4 支，按「看更多」再展開
   - 分區按鈕（直播／牧師聊聊天／回顧影片）往下捲時固定在畫面上方，目前所在的區會亮起來
   - 搜尋：在講道資料庫、每日靈修（media.html 才有）和所有播放清單的影片標題裡找
     （資料：js/media-data.js、js/playlist-items.js、js/livestreams.js）
   播放一律交給 js/media.js（點 data-play 的按鈕就會開播放視窗）
   ========================================================= */
(function () {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const thumb = v => `https://i.ytimg.com/vi/${v}/mqdefault.jpg`;
  let searching = false;   // 有輸入關鍵字時：只顯示搜尋結果

  /* ---------- 最新主日禮拜：先 4 支 ---------- */
  const latest = document.getElementById('md-latest');
  const moreBtn = document.getElementById('md-latest-more');
  if (latest && moreBtn) {
    const limit = +latest.dataset.limit || 4;
    const cards = [...latest.children];
    if (cards.length > limit) {
      cards.slice(limit).forEach(c => (c.hidden = true));
      moreBtn.hidden = false;
      moreBtn.addEventListener('click', () => {
        cards.forEach(c => (c.hidden = false));
        moreBtn.hidden = true;
        cards[limit]?.focus();
      });
    }
  }

  /* ---------- 固定的分區列 ---------- */
  const nav = document.querySelector('.md-nav');
  if (!nav) return;
  const header = document.querySelector('.site-header');
  const chips = [...nav.querySelectorAll('.chip')];
  const secs = chips.map(c => document.querySelector(c.getAttribute('href')));
  // 網站頁首往下捲會收起、往上捲會出現：分區列跟著停在頁首下面或畫面最上面
  let raf = 0;
  const place = () => {
    raf = 0;
    // 用頁首原本的位置（不看收起動畫進行到哪），頁首一出現分區列就讓位
    const hb = header && !header.classList.contains('nav-hidden') ? header.offsetTop + header.offsetHeight + 8 : 0;
    nav.style.setProperty('--md-top', Math.max(0, Math.round(hb)) + 'px');
    nav.classList.toggle('stuck', nav.getBoundingClientRect().top <= Math.max(0, hb) + 1);
    // 目前在哪一區：分區列下緣往下一點點的位置落在哪一區
    const y = nav.getBoundingClientRect().bottom + 40;
    let on = 0;
    secs.forEach((s, i) => { if (s && !s.hidden && s.getBoundingClientRect().top <= y) on = i; });
    chips.forEach((c, i) => c.classList.toggle('on', i === on && !searching));
  };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(place); }, { passive: true });
  addEventListener('resize', () => { raf ||= requestAnimationFrame(place); });
  if (header) new MutationObserver(() => { raf ||= requestAnimationFrame(place); }).observe(header, { attributes: true, attributeFilter: ['class'] });
  chips.forEach((c, i) => c.addEventListener('click', e => {
    e.preventDefault();
    if (searching) clearSearch();
    const s = secs[i];
    const top = s.getBoundingClientRect().top + scrollY - nav.offsetHeight - 8;
    scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', c.getAttribute('href'));
  }));
  place();

  /* ---------- 搜尋 ---------- */
  const q = document.getElementById('md-q');
  const box = document.getElementById('md-results');
  const kText = document.getElementById('md-results-k');
  const list = document.getElementById('md-results-list');
  const more = document.getElementById('md-results-more');
  let all = null, shown = 20, timer = 0;

  const loadItems = () => new Promise(res => {
    if (window.PLAYLIST_ITEMS) return res();
    const sc = Object.assign(document.createElement('script'), { src: 'js/playlist-items.js' });
    sc.onload = sc.onerror = () => res();
    document.head.append(sc);
  });
  // 所有影片：播放清單裡的每一集（標上清單名稱）＋最近的主日直播；同一支影片只列一次
  async function build() {
    if (all) return all;
    await loadItems();
    const names = {};
    Object.values(window.MD_PLAYLISTS || {}).flat().forEach(p => { if (p.list) names[p.list] = p.t; });
    const seen = new Set(), out = [];
    // 講道與每日靈修（只有講道與靈修頁有這份資料）
    const md = window.MD_DATA || {};
    const ymd = d => { const [y, m, dd] = d.split('-').map(Number); return `${y}/${m}/${dd}`; };
    [['sermons', '主日講道'], ['devotions', '每日靈修']].forEach(([key, label]) => (md[key] || []).forEach(x => {
      if (!x.id || seen.has(x.id)) return;
      seen.add(x.id);
      out.push({ v: x.id, t: x.title || label, from: [ymd(x.date), label, x.who, x.verse].filter(Boolean).join('・') });
    }));
    const live = window.LIVESTREAMS || {}, today = new Date().toISOString().slice(0, 10);
    Object.keys(live).filter(d => d <= today).sort().reverse().forEach(d => {
      const [y, m, dd] = d.split('-').map(Number);
      ['華語', '台語'].forEach(k => {
        const w = live[d][k];
        if (!w || !w.id || seen.has(w.id)) return;
        seen.add(w.id);
        out.push({ v: w.id, t: `${y}/${m}/${dd} ${k}禮拜${w.title ? `｜${w.title}` : ''}`, from: `${y} 年主日禮拜` });
      });
    });
    // 單支影片的卡片（沒有播放清單）
    Object.values(window.MD_PLAYLISTS || {}).flat().forEach(p => {
      if (p.list || !p.v || seen.has(p.v)) return;
      seen.add(p.v);
      out.push({ v: p.v, t: p.t, from: p.who || '' });
    });
    Object.entries(window.PLAYLIST_ITEMS || {}).forEach(([lid, items]) => items.forEach(([v, t]) => {
      if (seen.has(v)) return;
      seen.add(v);
      out.push({ v, t, from: names[lid] || '' });
    }));
    return (all = out);
  }
  const norm = s => s.toLowerCase().replace(/\s+/g, '');

  function clearSearch() {
    q.value = '';
    render('');
  }
  async function render(raw, keepScroll) {
    const k = norm(raw);
    searching = !!k;
    box.hidden = !searching;
    secs.forEach(s => s && (s.hidden = searching));
    if (!searching) { place(); return; }
    const items = await build();
    if (norm(q.value) !== k) return;   // 打字中又變了
    const words = raw.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const hit = items.filter(x => { const h = (x.t + ' ' + x.from).toLowerCase(); return words.every(w => h.includes(w)); });
    kText.textContent = hit.length ? `找到 ${hit.length} 支影片` : `找不到「${raw.trim()}」相關的影片，試試其他關鍵字`;
    list.innerHTML = hit.slice(0, shown).map(x => `
      <li class="md-li"><button type="button" class="md-row md-row-v" data-play data-v="${esc(x.v)}" data-title="${esc(x.t)}">
        <img src="${thumb(x.v)}" alt="" loading="lazy" width="120" height="68">
        <span class="md-main"><b>${esc(x.t)}</b>${x.from ? `<small>${esc(x.from)}</small>` : ''}</span>
        <span class="md-go" aria-hidden="true">▶</span></button></li>`).join('');
    more.hidden = hit.length <= shown;
    more.textContent = `看更多（還有 ${hit.length - shown} 支）`;
    // 其他分區收起來後頁面變短：把結果開頭捲到分區列下面
    if (!keepScroll) scrollTo({ top: Math.max(0, kText.getBoundingClientRect().top + scrollY - nav.offsetHeight - parseFloat(nav.style.getPropertyValue('--md-top') || 0) - 8) });
    place();
  }
  q.addEventListener('focus', build, { once: true });
  q.addEventListener('input', () => {
    shown = 20;
    clearTimeout(timer);
    timer = setTimeout(() => {
      render(q.value);

    }, 180);
  });
  q.addEventListener('keydown', e => { if (e.key === 'Escape' && q.value) { e.preventDefault(); clearSearch(); } });
  more.addEventListener('click', () => { shown += 30; render(q.value, true); });
})();
