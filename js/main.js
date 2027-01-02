/* =========================================================
   中壢長老教會 — 共用頁首／頁尾與互動
   要修改選單或聯絡資訊，只需改這個檔案，所有頁面會一起更新。
   ========================================================= */

const CHURCH = {
  name: '中壢長老教會',
  en: 'CHUNGLI PRESBYTERIAN CHURCH',
  address: '桃園市中壢區中平路 155 號 6 樓',
  placeName: '臨時會堂',
  placeText: ['第一銀行大樓 6 樓', '（中壢區中平路 155 號）'],   // 頁尾顯示；兩段各自不拆行
  phone: '(03) 422-4354',
  email: 'chungli.pc@msa.hinet.net',
};

/* 外部連結：教會既有的線上服務 */
const LINKS = {
  youtube:  'https://www.youtube.com/@clpc_church',
  facebook: 'https://www.facebook.com/chunglipc',
  instagram:'https://instagram.com/clpc_church',
  line:     'https://lin.ee/EyG9WRlk',
  prayer:   'prayer.html',
  giving:   'giving.html',
  island:   'https://chungli-church-island-3d-test.himori0710.chatgpt.site/',   // 教會島（3D 測試版）
};

/* 選單：分成幾類，桌機滑鼠碰到就全部一起展開、手機是分組清單 */
const NAV_GROUPS = [
  { href: 'news.html',   label: '最新消息' },
  { label: '認識我們', items: [
    { href: 'about.html',   label: '關於我們' },
    { href: 'history.html', label: '教會歷史' },
    { href: 'rebuild.html', label: '建堂計畫' },
    { href: 'merch.html',   label: '教會周邊' },
  ] },
  { label: '聚會', items: [
    { href: 'visit.html',   label: '第一次來' },
    { href: 'worship.html', label: '聚會資訊' },
    { href: 'groups.html',  label: '團契小組' },
    { href: 'prayer.html',  label: '禱告 144' },
  ] },
  { label: '講道與資源', items: [
    { href: 'bulletin.html', label: '週報' },
    { href: 'media.html',    label: '講道靈修' },
    { href: 'videos.html',   label: '影音專欄' },
    { href: 'photos.html',   label: '相簿' },
    { href: 'events.html',   label: '活動回顧' },
    { href: 'heritage.html', label: '文物典藏' },
    { href: LINKS.island,    label: '教會島', ext: true },   // ext：外部網站，另開分頁
  ] },
  { href: 'giving.html', label: '奉獻' },
];
const ext = n => (n.ext ? ' target="_blank" rel="noopener"' : '');
const extMark = n => (n.ext ? ' ↗' : '');
// 頁尾「網站導覽」用：分類跟上方選單一樣，沒有子項目的（最新消息、奉獻）合成一組放最後
const FOOT_GROUPS = [...NAV_GROUPS.filter(g => g.items), { label: '消息與奉獻', items: NAV_GROUPS.filter(g => !g.items) }];

/* 圖示（線條風格；社群為品牌標誌簡化版） */
const svg = (d, fill = false) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
const ICON = {
  pin:   svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  phone: svg('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>'),
  mail:  svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  youtube:   svg('<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1z"/>', true),
  facebook:  svg('<path d="M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.6c-4 0-4.9 3-4.9 4.9v2H6.5v4h2.6V23H14V12.5h3.4l.5-4z"/>', true),
  instagram: svg('<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/>'),
  line:      svg('<path d="M12 2.5C6.2 2.5 1.5 6.3 1.5 11c0 4.2 3.7 7.7 8.8 8.4.3.1.8.2.9.5.1.3.1.7 0 1l-.2.9c0 .3-.2 1 .9.6 1.1-.5 6-3.5 8.2-6.1 1.5-1.6 2.3-3.4 2.3-5.3 0-4.7-4.7-8.5-10.4-8.5zM8 13.6H5.9a.6.6 0 0 1-.6-.6V8.8a.6.6 0 0 1 1.2 0v3.6H8a.6.6 0 0 1 0 1.2zm2.2-.6a.6.6 0 0 1-1.2 0V8.8a.6.6 0 0 1 1.2 0zm5 0a.6.6 0 0 1-1.1.4l-2.1-2.9V13a.6.6 0 0 1-1.2 0V8.8a.6.6 0 0 1 1.1-.4l2.1 2.9V8.8a.6.6 0 0 1 1.2 0zm3.4-2.7a.6.6 0 0 1 0 1.2H17v.9h1.6a.6.6 0 0 1 0 1.2h-2.2a.6.6 0 0 1-.6-.6V8.8a.6.6 0 0 1 .6-.6h2.2a.6.6 0 0 1 0 1.2H17v.9z"/>', true),
};

/* 台灣基督長老教會會徽（焚而不燬）：荊棘底下墊一層火焰圖、上面是原本的黑色會徽；滑鼠移上去火焰會晃動 */
const PIXEL_CROSS = `
<svg class="brand-mark" viewBox="0 0 128 128" aria-hidden="true">
  <defs>
    <filter id="pct-fire" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.06 0.12" numOctaves="2" seed="3" result="n">
        <animate attributeName="baseFrequency" dur="1.6s" values="0.06 0.12;0.07 0.16;0.06 0.12" repeatCount="indefinite"/>
        <animate attributeName="seed" dur="0.9s" values="1;2;3;4;5;6" repeatCount="indefinite" calcMode="discrete"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
  <image class="brand-fire" href="media/logo-pct-flame.png" width="128" height="128"/>
  <image href="media/logo-pct.png" width="128" height="128"/>
</svg>`;

function renderHeader() {
  const page = location.pathname.split('/').pop() || 'index.html';
  const here = page === 'exhibition.html' ? 'history.html' : page;   // 壢歷在目特展從「教會歷史」進入，選單亮教會歷史
  const cur = h => (h === here ? ' aria-current="page"' : '');
  const caret = '<svg class="nav-caret" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // 「奉獻」在電腦版是右上角的按鈕，中間的選單用 nav-dup 隱藏；手機選單照樣顯示
  const links = NAV_GROUPS.map((g, i) => g.items
    ? `<li class="has-sub${g.items.some(n => n.href === here) ? ' is-current' : ''}">
        <button type="button" class="nav-group" aria-expanded="false" aria-controls="nav-mega">${g.label}${caret}</button>
        <ul class="nav-sub" id="nav-sub-${i}">${g.items.map(n => `<li><a href="${n.href}"${cur(n.href)}${ext(n)}>${n.label}${extMark(n)}</a></li>`).join('')}</ul>
      </li>`
    : `<li${g.href === 'giving.html' ? ' class="nav-dup"' : ''}><a href="${g.href}"${cur(g.href)}>${g.label}</a></li>`
  ).join('');
  // 電腦版展開面板：每個分類一欄，對齊上方的選單文字（位置由 alignMega 計算）
  const item = n => `<a href="${n.href}"${cur(n.href)}${ext(n)}>${n.label}${extMark(n)}</a>`;
  const mega = NAV_GROUPS.filter(g => g.items).map(g => `<ul aria-label="${g.label}">${g.items.map(n => `<li>${item(n)}</li>`).join('')}</ul>`).join('');
  const el = document.createElement('header');
  el.className = 'site-header';
  el.innerHTML = `
    <nav class="nav-bar" aria-label="主選單">
      <a class="brand" href="index.html">${PIXEL_CROSS}
        <span class="brand-text"><strong>${CHURCH.name}</strong><small><b>C</b>hung<b>L</b>i <b>P</b>resbyterian <b>C</b>hurch</small></span>
      </a>
      <ul class="nav-links">${links}</ul>
      <a class="nav-cta" href="giving.html"${cur('giving.html')}>奉獻</a>
      <button class="menu-btn" aria-label="開啟選單" aria-expanded="false"><span></span><span></span><span></span></button>
      <div class="nav-mega" id="nav-mega">${mega}</div>
    </nav>`;
  document.body.prepend(el);

  // 平板、手機：往下捲收起頁首，往上捲再出現（選單開著或焦點在頁首時不收）
  const small = matchMedia('(max-width: 1024px)');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    const keep = !small.matches || el.classList.contains('menu-open') || el.contains(document.activeElement) || y < 120;
    if (keep || y < lastY - 6) el.classList.remove('nav-hidden');
    else if (y > lastY + 6) el.classList.add('nav-hidden');
    if (Math.abs(y - lastY) > 6 || keep) lastY = y;
  }, { passive: true });

  const btn = el.querySelector('.menu-btn');
  // 手機選單：高度限制在畫面內，項目多時在選單裡面滑動
  const listEl = el.querySelector('.nav-links');
  const fitMenu = () => listEl.style.setProperty('--menu-top', `${Math.round(listEl.getBoundingClientRect().top)}px`);
  const setMenu = open => {
    el.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
    if (open) { fitMenu(); listEl.scrollTop = 0; }
  };
  btn.addEventListener('click', () => setMenu(!el.classList.contains('menu-open')));
  addEventListener('resize', () => { if (el.classList.contains('menu-open')) fitMenu(); });
  // 點選單外面只關閉選單，不會誤開底下的內容
  document.addEventListener('click', e => {
    if (!el.classList.contains('menu-open') || el.contains(e.target) || btn.offsetParent === null) return;
    e.preventDefault(); e.stopPropagation();
    setMenu(false);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && el.classList.contains('menu-open')) { setMenu(false); btn.focus(); }
  });

  // 電腦版：滑鼠碰到選單就把所有分類一次展開，離開頁首後收起；觸控、鍵盤則按一下開／關，Esc 收起
  const groups = [...el.querySelectorAll('.nav-group')];
  const bar = el.querySelector('.nav-bar');
  const linksEl = el.querySelector('.nav-links');
  let timer;
  // 每一欄的中線對準上方分類文字的中線（不含小箭頭）
  const megaEl = el.querySelector('.nav-mega');
  const alignMega = () => {
    const x0 = bar.getBoundingClientRect().left + bar.clientLeft;
    const cols = [...megaEl.children].map((ul, i) => {
      const r = document.createRange();
      r.selectNodeContents(groups[i].firstChild);
      const t = r.getBoundingClientRect();
      return { ul, w: ul.offsetWidth, x: t.left + t.width / 2 - x0 - ul.offsetWidth / 2 };
    });
    const pad = 14;
    const left = cols[0].x - pad;
    megaEl.style.left = `${left}px`;
    megaEl.style.width = `${cols.at(-1).x + cols.at(-1).w + pad - left}px`;
    megaEl.style.height = `${Math.max(...cols.map(c => c.ul.offsetHeight)) + 30 + (megaEl.classList.contains('has-art') ? 96 : 0)}px`;
    cols.forEach(c => { c.ul.style.left = `${c.x - left - megaEl.clientLeft}px`; });
  };
  addEventListener('resize', () => { if (el.classList.contains('mega-open')) alignMega(); });
  const setMega = on => {
    clearTimeout(timer);
    el.classList.toggle('mega-open', on);
    groups.forEach(b => b.setAttribute('aria-expanded', String(on)));
    if (on) alignMega();
  };
  const closeAll = () => setMega(false);
  linksEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') setMega(true); });
  bar.addEventListener('pointerenter', () => clearTimeout(timer));
  bar.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') timer = setTimeout(closeAll, 250); });
  groups.forEach(b => b.addEventListener('click', e => setMega(e.pointerType === 'mouse' || !el.classList.contains('mega-open'))));
  document.addEventListener('click', e => { if (!bar.contains(e.target)) closeAll(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !el.classList.contains('mega-open')) return;
    const inside = el.querySelector('.nav-mega').contains(document.activeElement);
    closeAll();
    if (inside) groups[0].focus();
  });
  el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) closeAll(); });
}

function renderFooter() {
  const el = document.createElement('footer');
  el.className = 'site-footer';
  el.innerHTML = `
    <div class="wrap">
      <div class="foot-grid">
        <div>
          <h4>聯絡我們</h4>
          <ul>
            <li><strong>台灣基督長老教會 中壢教會</strong></li>
            <li class="ico">${ICON.pin}<span><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CHURCH.address)}" target="_blank" rel="noopener"><strong>${CHURCH.placeName}</strong><br>${CHURCH.placeText.map(t => `<span class="keep">${t}</span>`).join('')}</a></span></li>
            <li class="ico">${ICON.phone}<span><a href="tel:034224354">${CHURCH.phone}</a>・<a href="tel:034271863">(03) 427-1863</a></span></li>
            <li class="ico">${ICON.mail}<span><a href="mailto:${CHURCH.email}">${CHURCH.email}</a></span></li>
          </ul>
          <p class="socials">
            <a href="${LINKS.youtube}" target="_blank" rel="noopener" aria-label="YouTube" title="YouTube">${ICON.youtube}</a>
            <a href="${LINKS.facebook}" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook">${ICON.facebook}</a>
            <a href="${LINKS.instagram}" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram">${ICON.instagram}</a>
            <a href="${LINKS.line}" target="_blank" rel="noopener" aria-label="LINE" title="LINE">${ICON.line}</a>
          </p>
        </div>
        <div>
          <h4>線上資源</h4>
          <ul>
            <li><a href="${LINKS.youtube}" target="_blank" rel="noopener">主日直播・講道 ↗</a></li>
            <li><a href="visit.html">第一次來教會</a></li>
            <li><a href="bulletin.html">主日週報</a></li>
            <li><a href="${LINKS.prayer}">禱告 144</a></li>
            <li><a href="${LINKS.giving}">奉獻</a></li>
          </ul>
        </div>
      </div>
      <nav class="foot-map" aria-label="網站導覽">
        <h4>網站導覽</h4>
        <div class="foot-map-in">${FOOT_GROUPS.map(g => `
          <div class="foot-map-g${g.items.length > 4 ? ' is-wide' : ''}">
            <h5>${g.label}</h5>
            <ul>${g.items.map(n => `<li><a href="${n.href}"${ext(n)}>${n.label}${extMark(n)}</a></li>`).join('')}</ul>
          </div>`).join('')}
        </div>
      </nav>
      <div class="foot-bottom">
        <span>© ${new Date().getFullYear()} 台灣基督長老教會中壢教會</span>
        <button type="button" class="foot-a11y" data-a11y-open>開啟無障礙模式</button>
      </div>
    </div>`;
  document.body.append(el);

  const fab = document.createElement('a');
  fab.className = 'float-btn';
  fab.href = 'visit.html';
  fab.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
      來教會`;
  const stack = document.createElement('div');
  stack.className = 'float-stack';
  stack.innerHTML = `<a class="float-pill line" href="${LINKS.line}" target="_blank" rel="noopener" aria-label="加入教會 LINE">${ICON.line}<span>加入 LINE</span></a>`;
  stack.append(fab);
  document.body.append(stack);
}

/* =========================================================
   無障礙
   - 內容放進 <main>、加「跳到主要內容」、區塊標題標成第二層標題
   - 無障礙模式：一個按鈕開關（大字、高對比、連結底線、減少動態）
     設定存在 localStorage（clpc-a11y），各頁 <head> 的小程式會在畫面出現前先套用
   ========================================================= */
function initA11yStructure() {
  const header = document.querySelector('.site-header');
  const main = document.createElement('main');
  main.id = 'main';
  main.tabIndex = -1;
  [...document.body.children].forEach(el => {
    if (el === header || el.matches('footer, script, .float-stack, .skip-link, .sr-only')) return;
    if (getComputedStyle(el).position === 'fixed') return;     // 播放視窗等浮動層留在外面
    main.append(el);
  });
  if (header) header.after(main); else document.body.prepend(main);

  const skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = '#main';
  skip.textContent = '跳到主要內容';
  skip.addEventListener('click', e => { e.preventDefault(); main.focus(); main.scrollIntoView(); });
  document.body.prepend(skip);

  // 「英文小字＋中文大標」的區塊標題，讓螢幕報讀器當成標題
  document.querySelectorAll('.sec-title').forEach(t => {
    if (t.querySelector('h1, h2, h3')) return;
    t.setAttribute('role', 'heading');
    t.setAttribute('aria-level', '2');
  });
}

const A11Y_KEY = 'clpc-a11y';
const SHOW_A11Y_BUTTON = false;   // 右下角／手機頁首的「無障礙」按鈕：先不放
/* 無障礙模式：一個按鈕開／關，同時套用 大字＋高對比＋連結底線＋減少動態 */
const A11Y_MODE = ['a11y-size-1', 'a11y-contrast', 'a11y-links', 'a11y-motion'];
function initA11yToggle() {
  const root = document.documentElement;
  const ICON_A11Y = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="1.8" fill="currentColor"/><path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.5v4.5M12 14l-3 6M12 14l3 6"/></svg>`;
  // 頁尾用：國際通用的無障礙標誌（圓圈裡張開雙手的人）
  const ICON_ACCESS = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="6.7" r="1.55" fill="currentColor"/><path d="M6.8 9.7c1.7.5 3.4.8 5.2.8s3.500-.3 5.200-.8M12 10.500v3.400M12 13.700l-2.100 4.700M12 13.700l2.100 4.700" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const live = document.createElement('p');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');
  document.body.append(live);

  // 浮動「無障礙」按鈕暫時不放（SHOW_A11Y_BUTTON 改成 true 就會恢復）；頁尾的「開啟無障礙模式」照常可用
  let btn = null;
  if (SHOW_A11Y_BUTTON) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'a11y-btn';
    btn.innerHTML = `${ICON_A11Y}<span>無障礙</span>`;
    // 電腦：放右下角浮動按鈕；手機：放進頁首（選單按鈕旁）
    const stack = document.querySelector('.float-stack');
    const navBar = document.querySelector('.nav-bar');
    const phone = matchMedia('(max-width: 700px)');
    const place = () => {
      if (phone.matches && navBar) navBar.insertBefore(btn, navBar.querySelector('.menu-btn'));
      else if (stack) stack.prepend(btn); else document.body.append(btn);
    };
    place();
    phone.addEventListener('change', place);
  }
  const all = [btn, ...document.querySelectorAll('[data-a11y-open]')].filter(Boolean);

  const isOn = () => root.classList.contains('a11y-contrast');
  function sync() {
    const on = isOn();
    all.forEach(b => b.setAttribute('aria-pressed', String(on)));
    if (btn) {
      btn.title = on ? '關閉無障礙模式' : '開啟無障礙模式（大字、高對比、連結底線、減少動態）';
      btn.setAttribute('aria-label', btn.title);
    }
    document.querySelectorAll('[data-a11y-open]').forEach(b => (b.innerHTML = `${ICON_ACCESS}<span>${on ? '關閉無障礙模式' : '開啟無障礙模式'}</span>`));
  }
  function toggle() {
    const on = !isOn();
    [...root.classList].filter(c => c.startsWith('a11y-')).forEach(c => root.classList.remove(c));
    if (on) root.classList.add(...A11Y_MODE);
    try { localStorage.setItem(A11Y_KEY, on ? A11Y_MODE.join(' ') : ''); } catch (_) { /* 無痕模式略過 */ }
    live.textContent = on ? '已開啟無障礙模式' : '已關閉無障礙模式';
    sync();
  }
  all.forEach(b => b.addEventListener('click', toggle));
  sync();
}

/* 捲動進場 */
function initReveal() {
  const targets = document.querySelectorAll('.reveal, .circled, .line-draw, [data-progress]');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(t => { t.classList.add('is-in'); fillProgress(t); });
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      fillProgress(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18 });
  targets.forEach(t => io.observe(t));
}
function fillProgress(el) {
  if (!el.dataset.progress) return;
  const bar = el.querySelector('.bar');
  if (bar) bar.style.width = el.dataset.progress + '%';
}

/* 複製帳號 */
function initCopy() {
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        const old = btn.textContent;
        btn.textContent = '已複製 ✓';
        setTimeout(() => (btn.textContent = old), 1600);
      } catch (_) { /* 瀏覽器不允許時略過 */ }
    });
  });
}

/* 最新消息分類篩選 */
function initFilter() {
  const btns = document.querySelectorAll('[data-filter]');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.toggle('on', x === b));
    const cat = b.dataset.filter;
    document.querySelectorAll('[data-cat]').forEach(card => {
      card.hidden = cat !== 'all' && card.dataset.cat !== cat;
    });
  }));
}

/* 卡片跟著滑鼠傾斜（只在有滑鼠的裝置） */
function initTilt() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.tilt-card, .news-card, .group').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
      card.style.setProperty('--mx', `${(x + .5) * 100}%`);
      card.style.setProperty('--my', `${(y + .5) * 100}%`);
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

/* 數字從 0 跳到目標值：<span data-count="140">140</span> */
function initCount() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, start = +(el.dataset.from || 0), t0 = performance.now(), dur = 1400;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), v = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3)));
      el.textContent = end >= 10000 ? v.toLocaleString('en-US') : v;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .5 });
  els.forEach(el => io.observe(el));
}

/* 經文依標點分段：在「，、。；：！？」後面切開（連同後面的下引號），配合 .vph 只在標點後換行。
   一段比畫面還寬時才在段內換行 */
function splitPhrases(text) {
  return text.match(/[^，、。；：！？,;:!?]*[，、。；：！？,;:!?]+[」』”’）)]*|[^，、。；：！？,;:!?]+$/gu) || [text];
}

/* 手機：中文依「詞」換行，不會把一個詞拆成兩行（例如「過／去」「負／責人」）
   用瀏覽器內建的斷詞，在詞與詞之間放 <wbr>；不支援斷詞的瀏覽器照原本方式換行 */
function initWordBreak() {
  if (!window.Intl?.Segmenter) return;
  const phone = matchMedia('(max-width: 700px)');
  if (!phone.matches) { phone.addEventListener('change', initWordBreak, { once: true }); return; }   // 視窗縮小到手機寬度時再處理
  const root = document.querySelector('main') || document.body;
  const seg = new Intl.Segmenter('zh-Hant', { granularity: 'word' });
  const SEL = 'p, li, dd, dt, td, h1, h2, h3, h4, figcaption, blockquote, summary';
  const SKIP = 'script, style, svg, textarea, select, button, input, .hero3d-view, .fc, .site-header, .site-footer, [contenteditable], .wb-off';
  // 教會常用、瀏覽器會斷錯的詞：整個詞不拆（要加就用 | 隔開）
  const JOIN = /[一二三四五六七八九十百\d]+ ?週年|第?[一二三四五六七八九十百]+[週月日年次屆代期]|[\d,]+ ?[年月日元人點分樓號戶位週次]|建堂專欄|建堂月報|建堂|代禱事項|講道經文|小組分享|忽隱忽現|週年|苦茶油|台灣小菓|禱告會|讚美禮拜|感恩禮拜|讚美|報佳音|中壢教會|長老教會|中壢長老教會|臨時會堂|禮拜堂|主日學|慕道友|馬偕博士|幼稚園|佈道所|教育館|牧師館|弟兄姊妹|松年|社青|財團法人|中平路/g;
  const han = /[\u3400-\u9fff]/;
  const run = el => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(t => {
      const p = t.parentElement, s = t.data;
      if (!p || s.length < 4 || !han.test(s) || t.nextSibling?.nodeName === 'WBR' || t.previousSibling?.nodeName === 'WBR') return;
      const box = p.closest(SEL);
      if (!box || p.closest(SKIP) || /flex|grid/.test(getComputedStyle(p).display)) return;   // flex 裡放 <wbr> 會拆開版面
      const f = document.createDocumentFragment();
      let buf = '', prev = null;
      const inside = new Set();
      for (const m of s.matchAll(JOIN)) for (let i = m.index + 1; i < m.index + m[0].length; i++) inside.add(i);
      for (const x of seg.segment(s)) {
        if (prev && prev.isWordLike && !inside.has(x.index) && !/^[的了呢嗎吧們]/.test(x.segment) && (x.isWordLike || /^[「『（《〈【]/.test(x.segment))) { f.append(buf, document.createElement('wbr')); buf = ''; }
        buf += x.segment; prev = x;
      }
      f.append(buf);
      p.classList.add('wb');
      t.replaceWith(f);
    });
  };
  run(root);
  // 之後才由程式放進來的內容（消息、週報…）也一起處理
  const mo = new MutationObserver(list => {
    list.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.nodeName !== 'WBR' && n.isConnected) run(n); }));
    mo.takeRecords();
  });
  mo.observe(document.body, { childList: true, subtree: true });
}

renderHeader();
renderFooter();
initFilter();
initTilt();
initCount();
initReveal();
initCopy();
initA11yStructure();
initA11yToggle();
initWordBreak();

/* 給打開開發者工具或用程式讀網站的人 */
console.log('%c馬太福音 3:2　天國近了，你們應當悔改！\nMatthew 3:2　Repent, for the kingdom of heaven is at hand.',
  'font-size:16px;font-weight:700;color:#c94c0a;line-height:1.8');
