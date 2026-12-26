/* =========================================================
   活動回顧（events.html）
   資料：js/events-data.js；照片放 media/events/<活動 id>/
   - 可切換「依年份」或「依類型」（網址 ?by=type），新的在上面；分區列往下捲時固定在上方
   - 點活動卡片開視窗：介紹、影片、照片（可放大）、Facebook 相簿
   ========================================================= */
(function () {
  const E = (window.EVENTS || []).slice();
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const yt = v => `https://i.ytimg.com/vi/${v}/mqdefault.jpg`;
  const photo = (e, f) => `media/events/${e.id}/${f}`;
  const thumb = (e, f) => photo(e, e.thumbs ? f.replace(/\.webp$/, '-t.webp') : f);   // thumbs: true＝有 -t 縮圖
  const when = e => {
    if (e.when) return e.when;
    const [y, m, d] = e.date.split('-').map(Number);
    return d ? `${y}.${m}.${d}` : m ? `${y}.${m}` : `${y}`;
  };
  const cover = e => e.photos?.length ? thumb(e, e.photos[0]) : e.videos?.length ? yt(e.videos[0]) : '';

  /* ---------- 依年份排 ---------- */
  const years = {};
  E.forEach((e, i) => { e._i = i; (years[e.date.slice(0, 4)] ||= []).push(e); });
  const ys = Object.keys(years).sort().reverse();
  ys.forEach(y => years[y].sort((a, b) => (b.date.length > 4 && a.date.length > 4 ? b.date.localeCompare(a.date) : 0) || a._i - b._i));

  // 依類型：同類型放一起，裡面一樣新的在上面；沒填類型的放「其他活動」
  const sorted = ys.flatMap(y => years[y]);
  const types = window.EVENT_TYPES || [];
  const known = new Set(types.map(t => t[0]));
  const GROUPS = {
    year: ys.map(y => ({ id: 'y' + y, name: y, items: years[y] })),
    type: [...types.map(([k, name]) => ({ id: 't-' + k, name, items: sorted.filter(e => e.type === k) })),
      { id: 't-other', name: '其他活動', items: sorted.filter(e => !known.has(e.type)) }].filter(g => g.items.length),
  };

  const list = document.getElementById('ev-list');
  const bar = document.getElementById('ev-years');
  const nav = document.querySelector('.ev-nav'), header = document.querySelector('.site-header');
  const card = e => {
    const n = [e.photos?.length && `${e.photos.length} 張照片`, e.videos?.length && `${e.videos.length} 支影片`, !e.photos?.length && e.fb?.length && 'Facebook 相簿'].filter(Boolean).join('・');
    const c = cover(e);
    return `<button type="button" class="ev-card" data-ev="${esc(e.id)}">
      <span class="ev-cover${c ? '' : ' none'}">${c ? `<img src="${c}" alt="" loading="lazy" width="320" height="180">` : `<span>${esc(e.title)}</span>`}</span>
      <small>${esc(when(e))}${e.place ? `・${esc(e.place)}` : ''}</small>
      <b>${esc(e.title)}</b>${n ? `<em>${n}</em>` : ''}
    </button>`;
  };
  const modes = [...document.querySelectorAll('[data-by]')];
  let chips = [], secs = [];
  function render(by) {
    const g = GROUPS[by];
    list.innerHTML = g.map(x => `
      <section class="ev-year" id="${x.id}">
        <h2 class="ev-y${by === 'type' ? ' zh' : ''}">${esc(x.name)}</h2>
        <div class="ev-grid">${x.items.map(card).join('')}</div>
      </section>`).join('');
    bar.innerHTML = g.map((x, i) => `<a class="chip${i ? '' : ' on'}" href="#${x.id}">${esc(x.name)}</a>`).join('');
    bar.scrollLeft = 0;
    nav.setAttribute('aria-label', by === 'type' ? '活動類型' : '年份');
    chips = [...bar.children];
    secs = g.map(x => document.getElementById(x.id));
    modes.forEach(b => b.setAttribute('aria-pressed', b.dataset.by === by));
  }
  render(new URLSearchParams(location.search).get('by') === 'type' ? 'type' : 'year');

  /* ---------- 分區列：捲動時固定、標出目前位置 ---------- */
  let raf = 0;
  const place = () => {
    raf = 0;
    const hb = header && !header.classList.contains('nav-hidden') ? header.offsetTop + header.offsetHeight + 8 : 0;
    nav.style.setProperty('--md-top', hb + 'px');
    nav.classList.toggle('stuck', nav.getBoundingClientRect().top <= hb + 1);
    const y = nav.getBoundingClientRect().bottom + 40;
    let on = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= y) on = i; });
    chips.forEach((c, i) => c.classList.toggle('on', i === on));
  };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(place); }, { passive: true });
  addEventListener('resize', () => { raf ||= requestAnimationFrame(place); });
  if (header) new MutationObserver(() => { raf ||= requestAnimationFrame(place); }).observe(header, { attributes: true, attributeFilter: ['class'] });
  const toTop = (el, smooth) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - nav.offsetHeight - 12, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
  bar.addEventListener('click', ev => {
    const i = chips.indexOf(ev.target.closest('.chip'));
    if (i < 0) return;
    ev.preventDefault();
    toTop(secs[i], true);
  });
  modes.forEach(b => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    const past = nav.classList.contains('stuck');
    render(b.dataset.by);
    history.replaceState(null, '', location.pathname + (b.dataset.by === 'type' ? '?by=type' : ''));
    if (past) toTop(secs[0]);          // 已經往下捲：換排法後回到第一區
    place();
  }));
  place();

  /* ---------- 活動視窗 ---------- */
  const dlg = document.getElementById('ev-dlg'), body = document.getElementById('ev-dlg-body');
  let last, cur;
  function open(e) {
    cur = e;
    last = document.activeElement;
    document.getElementById('ev-dlg-t').textContent = e.title;
    document.getElementById('ev-dlg-d').textContent = when(e) + (e.place ? `・${e.place}` : '');
    const v = e.videos || [], p = e.photos || [];
    body.innerHTML = `
      ${e.desc ? `<p class="ev-desc">${esc(e.desc).replace(/\n/g, '<br>')}</p>` : ''}
      ${v.length ? `<div class="ev-video"><iframe src="https://www.youtube-nocookie.com/embed/${v[0]}?rel=0" title="${esc(e.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
        ${v.length > 1 ? `<div class="ev-vlist">${v.map((id, i) => `<button type="button" data-v="${id}"${i ? '' : ' aria-current="true"'}><img src="${yt(id)}" alt="第 ${i + 1} 支影片" loading="lazy" width="160" height="90"></button>`).join('')}</div>` : ''}` : ''}
      ${p.length ? `<h3 class="ev-h">照片</h3><div class="ev-photos">${p.map((f, i) => `<button type="button" data-ph="${i}"><img src="${thumb(e, f)}" alt="${esc(e.title)} 照片 ${i + 1}" loading="lazy"></button>`).join('')}</div>` : ''}
      ${e.fb?.length || e.album ? `<p class="ev-fb">${e.album ? `<a class="btn" href="${esc(e.album)}" target="_blank" rel="noopener">看全部照片（Google 雲端硬碟）↗</a>` : ''}${(e.fb || []).map(f => `<a class="btn" href="${esc(f.url)}" target="_blank" rel="noopener">在 Facebook 看「${esc(f.label)}」相簿 ↗</a>`).join('')}</p>` : ''}`;
    dlg.hidden = false;
    document.body.style.overflow = 'hidden';
    dlg.querySelector('.ev-x').focus();
    history.replaceState(null, '', '#' + e.id);
  }
  function close() {
    dlg.hidden = true;
    body.innerHTML = '';
    document.body.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
    last?.focus();
  }
  list.addEventListener('click', ev => {
    const b = ev.target.closest('[data-ev]');
    if (b) open(E.find(e => e.id === b.dataset.ev));
  });
  dlg.addEventListener('click', ev => {
    if (ev.target === dlg || ev.target.closest('.ev-x')) return close();
    const vb = ev.target.closest('[data-v]');
    if (vb) {
      dlg.querySelector('.ev-video iframe').src = `https://www.youtube-nocookie.com/embed/${vb.dataset.v}?autoplay=1&rel=0`;
      dlg.querySelectorAll('.ev-vlist button').forEach(x => x.toggleAttribute('aria-current', x === vb));
      return;
    }
    const pb = ev.target.closest('[data-ph]');
    if (pb) zoom(+pb.dataset.ph);
  });

  /* ---------- 照片放大（左右切換） ---------- */
  const lb = Object.assign(document.createElement('div'), { className: 'ev-lb', hidden: true });
  lb.innerHTML = '<img alt=""><button type="button" class="ev-lb-p" aria-label="上一張">‹</button><button type="button" class="ev-lb-n" aria-label="下一張">›</button><button type="button" class="md-x ev-lb-x" aria-label="關閉照片">×</button>';
  document.body.append(lb);
  let li = 0;
  function zoom(i) {
    const p = cur.photos;
    li = (i + p.length) % p.length;
    lb.querySelector('img').src = photo(cur, p[li]);
    lb.querySelector('img').alt = `${cur.title} 照片 ${li + 1}／${p.length}`;
    lb.hidden = false;
    lb.querySelector('.ev-lb-x').focus();
  }
  lb.addEventListener('click', ev => {
    if (ev.target.closest('.ev-lb-p')) return zoom(li - 1);
    if (ev.target.closest('.ev-lb-n')) return zoom(li + 1);
    if (ev.target === lb || ev.target.closest('.ev-lb-x')) lb.hidden = true;
  });
  addEventListener('keydown', ev => {
    if (!lb.hidden) {
      if (ev.key === 'Escape') lb.hidden = true;
      if (ev.key === 'ArrowLeft') zoom(li - 1);
      if (ev.key === 'ArrowRight') zoom(li + 1);
      return;
    }
    if (ev.key === 'Escape' && !dlg.hidden) close();
  });

  // 網址帶 #活動代號 就直接打開那個活動（方便分享）
  const h = decodeURIComponent(location.hash.slice(1));
  const hit = E.find(e => e.id === h);
  if (hit) open(hit);
})();
