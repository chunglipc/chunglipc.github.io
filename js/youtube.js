/* =========================================================
   YouTube 頻道聯動
   - 影片清單來自 js/videos.js（由 update-videos.ps1 從頻道 RSS 自動產生）
   - 點縮圖才載入播放器（省流量、頁面更快），使用 youtube-nocookie 隱私模式
   - 放置位置：
     <div data-yt="feature"></div>   最新一場主日講道（大播放器）
     <div data-yt="sermons"></div>   過去的主日講道清單
     <div data-yt="shorts"></div>    其他短片
   ========================================================= */
(() => {
  const list = window.YT_VIDEOS || [];
  const channel = window.YT_CHANNEL;
  const CH_URL = 'https://www.youtube.com/@clpc_church';

  // 解析標題：「【講題】講員 | 台語禮拜LIVE直播 | 中壢長老教會 | 2026.11.22」
  const parse = v => {
    const isService = /禮拜/.test(v.title) && /直播/.test(v.title);
    const m = v.title.match(/【(.+?)】\s*(.*?)\s*\|/);
    const lang = (v.title.match(/(台語|華語|合場|聯合)/) || [])[1] || '';
    const date = (v.title.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/) || []);
    return {
      ...v, isService, lang,
      topic: m ? m[1] : (isService ? `${lang}禮拜` : v.title),
      speaker: m ? m[2] : '',
      dateText: date[0] || new Date(v.published).toLocaleDateString('zh-TW'),
      dateObj: date[0] ? new Date(+date[1], +date[2] - 1, +date[3]) : new Date(v.published),
    };
  };
  const all = list.map(parse);
  const services = all.filter(v => v.isService);
  const shorts = all.filter(v => !v.isService);
  // 有講題的才算「講道」，最新的放前面
  const sermons = services.filter(v => v.speaker).sort((a, b) => b.dateObj - a.dateObj);
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const thumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const play = (box, id) => {
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="YouTube 影片" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
  };
  const lite = (v, cls = '') => `
    <button type="button" class="yt-lite ${cls}" data-id="${v.id}" aria-label="播放：${v.title.replace(/"/g, '')}">
      <img src="${thumb(v.id)}" alt="" loading="lazy">
      <span class="yt-play" aria-hidden="true">▶</span>
      ${v.dateObj >= today && v.isService ? '<span class="yt-live">今天・直播</span>' : ''}
    </button>`;
  const bind = root => root.querySelectorAll('.yt-lite').forEach(b => b.addEventListener('click', () => play(b, b.dataset.id)));

  /* 最新一場禮拜直播：來自 js/livestreams.js（GitHub Actions 每次部署自動更新）
     取今天以前（含今天）最新的主日；主日當天 10:00 前放台語、之後放華語 */
  const latestLive = () => {
    const ls = window.LIVESTREAMS;
    if (!ls) return null;
    const now = new Date();
    const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const todayKey = key(now);
    const day = Object.keys(ls).filter(k => k <= todayKey).sort().pop();
    if (!day) return null;
    const s = ls[day];
    const order = day === todayKey && now.getHours() >= 10 ? ['華語', '台語'] : ['台語', '華語'];
    const lang = [...order, ...Object.keys(s)].find(l => s[l] && s[l].id);
    if (!lang) return null;
    const known = all.find(x => x.id === s[lang].id);
    if (known) return known;
    const [y, m, d] = day.split('-').map(Number);
    return {
      id: s[lang].id, title: `${lang}禮拜`, isService: true, lang: lang === '聯合' ? '合場' : lang,
      topic: s[lang].title || `${lang}禮拜`, speaker: '',
      dateText: day.replace(/-/g, '.'), dateObj: new Date(y, m - 1, d),
    };
  };

  /* 最新一場講道 */
  document.querySelectorAll('[data-yt="feature"]').forEach(el => {
    const v = latestLive() || (services[0] ? [...services].sort((a, b) => b.dateObj - a.dateObj)[0] : all[0]);
    if (!v) { el.innerHTML = `<p><a class="btn" href="${CH_URL}" target="_blank" rel="noopener">前往 YouTube 頻道 ↗</a></p>`; return; }
    el.innerHTML = `
      <div class="yt-feature">
        ${lite(v, 'big')}
        <div class="yt-info">
          <p class="k">${v.dateObj >= today ? '本週主日' : '最新一場主日'}・${v.lang}禮拜</p>
          <h3>${v.topic}</h3>
          ${v.speaker ? `<p class="who">${v.speaker}</p>` : ''}
          <p class="when">${v.dateText}</p>
          <p class="acts">
            <a class="btn primary btn-yt" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" aria-label="在 YouTube 觀看（另開分頁）" title="在 YouTube 觀看">${typeof ICON !== 'undefined' ? ICON.youtube : 'YouTube'}</a>
          </p>
        </div>
      </div>`;
    bind(el);
  });

  /* 講道清單 */
  document.querySelectorAll('[data-yt="sermons"]').forEach(el => {
    const max = +(el.dataset.max || 8);
    const items = sermons.slice(0, max);
    el.innerHTML = `<div class="yt-grid">${items.map(v => `
      <article class="yt-card">
        ${lite(v)}
        <div class="yt-meta">
          <span class="d">${v.dateText}・${v.lang}</span>
          <h4>${v.topic}</h4>
          ${v.speaker ? `<span class="who">${v.speaker}</span>` : ''}
        </div>
      </article>`).join('')}</div>`;
    bind(el);
  });

  /* 短片 */
  document.querySelectorAll('[data-yt="shorts"]').forEach(el => {
    if (!shorts.length) { el.closest('[data-yt-wrap]')?.remove(); return; }
    el.innerHTML = `<div class="yt-grid">${shorts.slice(0, +(el.dataset.max || 4)).map(v => `
      <article class="yt-card">${lite(v)}<div class="yt-meta"><span class="d">${v.dateText}</span><h4>${v.title}</h4></div></article>`).join('')}</div>`;
    bind(el);
  });
})();
