/* =========================================================
   講道與靈修（media.html）
   - 最新主日禮拜：js/livestreams.js（tools/fetch-livestreams.py 自動更新）
   - 講道資料庫、每日靈修：js/media-data.js（2018–2023/6 舊網站 tools/import-oldsite.py；
     2023/7–2025 YouTube 主日禮拜播放清單 tools/fetch-sermon-archive.py）
   - 播放清單：下面的 PLAYLISTS（舊 YouTube 頻道 @Chunglipc）
   ========================================================= */
(function () {
  const PLAYLISTS = {
    prayer: [
      { list: 'PLL_HL6hbmoFhRZcnnKL5BjuBM_HTQK26T', v: 'y4krnEc2i78', t: '禱告的操練系列', who: '陳克安牧師', n: 10 },
      { list: 'PLL_HL6hbmoFgwp29KCqsaZ1cP77JRyyqy', v: 'FuUe7Jj5h7w', t: '認識神的聲音', who: '中壢教會', n: 4 },
    ],
    /* 裝備課程（單支影片；資料來源：教會 Wix 網站「裝備課程」頁，標題取自 YouTube） */
    training: [
      { v: 'FLHZ610N9LA', t: '十個改變生命的屬靈操練', who: '長執同工訓練・陳克安牧師' },
      { v: '2VJG7AJ3BqU', t: '司會訓練：如何作個稱職的司會？', who: '長執同工訓練・陳克安牧師' },
      { v: 'jmpto9SZhM8', t: '5 指禱告法', who: 'RPG 禱告' },
      { v: 'NB1g3yhrh8k', t: 'RPG 復興禱告小組示範影片', who: 'RPG 禱告' },
    ],
    courses: [
      { list: 'PLbNPhdWaXbY-0MYVW3n2uqe3KItiQZ5Xk', v: 'HiYdx8Dv-sU', t: '在敬拜中與上帝相遇', who: '陳琇玟老師・2024', n: 2 },
      { list: 'PLbNPhdWaXbY-Oyi5QbLUiOCMXpIKxPQ9c', v: '8MZrzrSLLCQ', t: '職場見證 & RPG 復興禱告小組見證分享會', who: '2024.5.26' },
      { list: 'PLbNPhdWaXbY_f5Bysfl7LrfHILT0D2mMT', v: 'FCSVP0nzAFM', t: '備課靈修大補貼', who: '郭春吟傳道師・沈傳家弟兄', n: 12 },
      { list: 'PLL_HL6hbmoFjHqO8YnteAIRaC3g1tiA89', v: 'Yl1TwTTjk0k', t: '靈命更新課程', n: 3 },
      { list: 'PLL_HL6hbmoFihlnWrWBXFNV0vZ3iS_HzZ', v: 'o3Eeh7bY91o', t: '小組課程：屬靈家長', who: '陳克安牧師', n: 4 },
      { list: 'PLL_HL6hbmoFh4xA2tJZv0PBfwCfjBcEjI', v: '7g75EnG_kKM', t: '小組課程：開放式小組訓練', who: '陳克安牧師', n: 7 },
      { list: 'PLL_HL6hbmoFidEBZNwUR-13DWQamVcux3', v: '3LKi2Atx8Hw', t: '跟耶穌學傳福音', n: 8 },
      { list: 'PLL_HL6hbmoFjccE501aZ2u7Aiq4Yt_bkh', v: 'vD32jWNml-c', t: '個人談道訓練課程複習', who: '陳宏文牧師', n: 6 },
      { list: 'PLL_HL6hbmoFg3azzeLMxOOoyQCcZwCCxW', v: 'maMZWbm6U9Y', t: '主導文系列', who: '陳宏文牧師', n: 4 },
    ],
    series: [
      { list: 'PLL_HL6hbmoFjsxOK7IOIiJoyBrPts-ug1', v: 'du0VhtZyErk', t: '申命記系列證道', n: 9 },
      { list: 'PLL_HL6hbmoFgMquiGNfL7HyFse-3IJicz', v: 'fgouo7n_Woo', t: '十誡專題', n: 4 },
      { list: 'PLL_HL6hbmoFil8boIY3S9Km07MsL8j-B4', v: 'xFrf02D3WiY', t: '但以理書系列', n: 9 },
      { list: 'PLL_HL6hbmoFhP1I2XEuUQo_FyS77shNpE', v: 'oPiQQnuHTM4', t: '啟示錄', n: 6 },
      { list: 'PLL_HL6hbmoFjnVSGrdbxPDO-EHtsvNNk7', v: 'MoiKST2C9vk', t: '尼希米系列', n: 13 },
      { list: 'PLL_HL6hbmoFgpMl8A8rpsxSN019yEmy8W', v: 'vb5ouTEftLE', t: '敬拜生活系列', who: '陳克安牧師', n: 3 },
    ],
    others: [
      { list: 'PLL_HL6hbmoFh3sgjgungR4_Q-282OkOCK', v: 'ZKvko8LKrII', t: '陳百加牧師靈修系列', who: '天下復興', n: 11 },
      { list: 'PLL_HL6hbmoFgAt9UTu9OgGtusZFMTtxQ-', v: 'r3wbZQJZAAA', t: '安慰之聲～生命之詩', n: 12 },
      { list: 'PLL_HL6hbmoFijexjLVYpOcHlW96pQmMyv', v: 'LvN7Q-mgovo', t: '2022 聖歌隊聖誕讚美禮拜獻詩', n: 6 },
      { list: 'PLL_HL6hbmoFjyVzJ-G0YxFpLxPnNQ9Nv3', v: 'VAcZOzFLMBk', t: '2021 聖誕讚美禮拜', n: 5 },
    ],
    /* 影音專欄（videos.html）：新頻道 @clpc_church 的播放清單 */
    live: [
      { list: 'PLbNPhdWaXbY_m5OQ-484iglhtPq2QKCwi', v: 'exh6STTt0vQ', t: '2026 主日禮拜' },
      { list: 'PLbNPhdWaXbY-Xb46r68JXlgOFpiPkNn01', v: 'i85wpkh8ngw', t: '2026 禱告會' },
      { list: 'PLbNPhdWaXbY9LpEUBIwjTF-cmoKprqb0R', v: 'NZKNalyYQ-o', t: '2025 主日禮拜' },
      { list: 'PLbNPhdWaXbY_21ZJQUagEYXpuKAT7ZWLA', v: 'TDcp-htQW2w', t: '2025 禱告會' },
      { list: 'PLbNPhdWaXbY-NM1GNJefmyziGvs3TbrZt', v: 'k42qOmI4NW4', t: '2024 主日禮拜' },
      { list: 'PLbNPhdWaXbY_jYjFWRn2g1OyXANw35dFT', v: 'VMnaENdZYzY', t: '2023 主日禮拜' },
      { list: 'PLbNPhdWaXbY8LXZbwbwSg6knWWjRbRMQY', v: 'ckzGn66Tf2U', t: '2022 主日禮拜' },
      { list: 'PLbNPhdWaXbY8SyLgA3AeeH5ulDycacKEr', v: 'zH3nEuw_3Qg', t: '2022 禱告會' },
      { list: 'PLbNPhdWaXbY97IKBYRhJwAIMatxLPGjrF', v: 'lUykEqZ8bRU', t: '2021 禱告會' },
    ],
    talk: [
      { list: 'PLbNPhdWaXbY9Nsr85SHunB6B5-Bw_JiyY', v: 'F-JFfbUOOwo', t: '牧師聊聊天', n: 25 },
      { list: 'PLbNPhdWaXbY_XdB-EOzRqQmTQheBoF1Av', v: 'ANPsRf9Fly0', t: 'Ya 牧師！', n: 2 },
      { list: 'PLbNPhdWaXbY_7pa98sO4yuDlF0htPZDHl', v: 'Y5Vkf7zDrl8', t: '10 問安', n: 13 },
    ],
    /* 回顧影片分 5 組（2026-12 使用者確認） */
    reviewCamp: [
      { list: 'PLbNPhdWaXbY-lo15RGYHdk9hJNarkn4z-', v: 'FjQTvLyrY-Q', t: '團契活動', n: 10 },
      { list: 'PLbNPhdWaXbY8AzpC2RBpLuboylD8ceywh', v: '7gUF40Dkq8o', t: '【傳說對決】營會', n: 2 },
    ],
    reviewKids: [
      { list: 'PLbNPhdWaXbY-bwlB7NqJrOGWoQdCKFb0p', v: 'hPepsIa_CEY', t: '兒童主日學', n: 11 },
    ],
    reviewWitness: [
      { list: 'PLbNPhdWaXbY-aNLEz71pxYua_c8JnC0AM', v: 'g5K5AeL5c3A', t: '彩虹雲集', n: 64 },
      { list: 'PLbNPhdWaXbY8VJ_YDrO9OLLUvmkrKYIRW', v: 'sq0F3g11_SQ', t: '新媒體小組訪談集', n: 6 },
      { list: 'PLbNPhdWaXbY-XgeoFcoO0r5FKtTfL96Nv', v: 'jIqi6g6h57s', t: '每日靈修．七週年特輯', n: 3 },
    ],
    reviewSeason: [
      { list: 'PLbNPhdWaXbY-9_1TXWIAkqdOJrIGkYiFS', v: 'Lh80nPjd99Y', t: '2022 聖誕節', n: 5 },
      { list: 'PLbNPhdWaXbY9VQblSQ_dc6kvPrS9u5FM4', v: 'BP0Us4w1I3I', t: '2021 聖誕節活動', n: 12 },
      { list: 'PLbNPhdWaXbY8G6gIi6dnU1_dMnA4X0shZ', v: 'Q7PhL37mgfg', t: '感恩禮拜', n: 1 },
      { v: 'nVk_QHuFyxU', t: '【2023/24GLS台灣領袖高峰會】中壢開放場-精彩回顧' },
    ],
    reviewChurch: [
      { list: 'PLbNPhdWaXbY97MVGykAgUZ6R23_HFzXoz', v: 'dcJphHWN56g', t: '建堂', n: 6 },
      { list: 'PLbNPhdWaXbY87_pceBVUgcZ84E0tmKhJ9', v: 'vCPrAS7wuGs', t: '中壢教會影片集錦', n: 31 },
    ],
  };

  window.MD_PLAYLISTS = PLAYLISTS;   // 影音專欄的搜尋要用播放清單名稱
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const thumb = v => `https://i.ytimg.com/vi/${v}/mqdefault.jpg`;
  const D = window.OLD_MEDIA || { sermons: [], devotions: [] };

  /* ---------- 播放視窗 ---------- */
  const player = document.getElementById('md-player');
  const frame = player.querySelector('.md-frame');
  let lastFocus;
  function play({ v, list, title }) {
    lastFocus = document.activeElement;
    const src = list
      ? `https://www.youtube-nocookie.com/embed/videoseries?list=${list}&autoplay=1&rel=0`
      : `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0`;
    frame.innerHTML = `<iframe src="${src}" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    document.getElementById('md-player-t').textContent = title;
    document.getElementById('md-player-yt').href = list
      ? `https://www.youtube.com/playlist?list=${list}` : `https://www.youtube.com/watch?v=${v}`;
    player.hidden = false;
    document.body.style.overflow = 'hidden';
    player.querySelector('.md-x').focus();
  }
  function close() {
    player.hidden = true;
    frame.innerHTML = '';
    frame.classList.remove('is-list');
    if (typeof back !== 'undefined') back.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  player.addEventListener('click', e => { if (e.target === player || e.target.closest('.md-x')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !player.hidden) close(); });
  document.addEventListener('click', e => {
    const ep = e.target.closest('[data-ep]');
    if (ep) {                                   // 集數清單裡點一集
      const { v, list } = ep.dataset;
      frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v}?list=${list}&autoplay=1&rel=0" title="${esc(ep.dataset.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      frame.classList.remove('is-list');
      document.getElementById('md-player-t').textContent = ep.dataset.title;
      document.getElementById('md-player-yt').href = `https://www.youtube.com/watch?v=${v}&list=${list}`;
      back.hidden = false;
      return;
    }
    if (e.target.closest('.md-back')) { showList(curList); return; }
    const b = e.target.closest('[data-play]');
    if (!b) return;
    e.preventDefault();
    if (b.dataset.list) openList(b); else play({ v: b.dataset.v, title: b.dataset.title });
  });

  /* ---------- 播放清單：多集先列出每一集，只有一集就直接播 ---------- */
  const back = Object.assign(document.createElement('button'), { type: 'button', className: 'md-back', textContent: '← 全部集數', hidden: true });
  player.querySelector('.md-player-head').prepend(back);
  let itemsReady, curList;
  const loadItems = () => itemsReady ||= new Promise(res => {
    if (window.PLAYLIST_ITEMS) return res();
    const sc = Object.assign(document.createElement('script'), { src: 'js/playlist-items.js' });
    sc.onload = sc.onerror = () => res();
    document.head.append(sc);
  });
  async function openList(b) {
    await loadItems();
    const list = b.dataset.list, items = (window.PLAYLIST_ITEMS || {})[list] || [];
    if (items.length === 1) return play({ v: items[0][0], title: b.dataset.title });
    if (!items.length) return play({ list, title: b.dataset.title });   // 清單資料還沒抓到：整個清單直接播
    curList = { list, title: b.dataset.title, items };
    lastFocus = document.activeElement;
    showList(curList);
    player.hidden = false;
    document.body.style.overflow = 'hidden';
    player.querySelector('.md-x').focus();
  }
  function showList({ list, title, items }) {
    frame.classList.add('is-list');
    frame.innerHTML = `<ol class="md-eps">${items.map(([v, t], i) => `
      <li><button type="button" data-ep data-v="${v}" data-list="${list}" data-title="${esc(t)}">
        <img src="${thumb(v)}" alt="" loading="lazy" width="160" height="90"><span><small>第 ${items.length - i} 集</small>${esc(t)}</span></button></li>`).join('')}</ol>`;
    frame.scrollTop = 0;
    document.getElementById('md-player-t').textContent = `${title}（${items.length} 集）`;
    document.getElementById('md-player-yt').href = `https://www.youtube.com/playlist?list=${list}`;
    back.hidden = true;
  }

  /* ---------- 最新主日禮拜（直播） ---------- */
  const live = window.LIVESTREAMS || {};
  const today = new Date().toISOString().slice(0, 10);
  const weeks = Object.keys(live).filter(d => d <= today).sort().reverse().slice(0, 6);
  const latest = document.getElementById('md-latest');
  if (latest) latest.innerHTML = weeks.map(d => {
    const w = live[d];
    const [y, m, dd] = d.split('-').map(Number);
    return ['華語', '台語'].filter(k => w[k]).map(k => `
      <button type="button" class="md-card" data-play data-v="${w[k].id}" data-title="${y}/${m}/${dd} ${k}禮拜">
        <span class="md-thumb"><img src="${thumb(w[k].id)}" alt="" loading="lazy" width="320" height="180"><i>▶</i></span>
        <b>${m}/${dd} ${k}禮拜</b><small>${y} 年主日禮拜</small>
      </button>`).join('');
  }).join('') || '<p class="md-note">直播清單更新中。</p>';

  /* ---------- 可搜尋的清單 ---------- */
  function listing(prefix, items, line) {
    const q = document.getElementById(prefix + '-q');
    const sel = document.getElementById(prefix + '-year');
    const ol = document.getElementById(prefix + '-list');
    const more = document.getElementById(prefix + '-more');
    if (!ol) return;                            // 影音專欄頁沒有清單
    const years = [...new Set(items.map(x => x.date.slice(0, 4)))].sort().reverse();
    sel.innerHTML = '<option value="">全部年份</option>' + years.map(y => `<option>${y}</option>`).join('');
    let shown = 12;
    function render() {
      const k = q.value.trim().toLowerCase();
      const hit = items.filter(x => (!sel.value || x.date.startsWith(sel.value)) &&
        (!k || [x.title, x.who, x.verse].join(' ').toLowerCase().includes(k)));
      ol.innerHTML = hit.slice(0, shown).map(line).join('') || '<li class="md-empty">找不到符合的項目</li>';
      more.hidden = hit.length <= shown;
      more.textContent = `看更多（還有 ${hit.length - shown} 則）`;
    }
    q.addEventListener('input', () => { shown = 12; render(); });
    sel.addEventListener('change', () => { shown = 12; render(); });
    more.addEventListener('click', () => { shown += 24; render(); });
    render();
  }
  // 一則講道／靈修：像 YouTube 一樣的縮圖卡片（有台語禮拜的另外放一個「台語」按鈕）
  const row = x => {
    const [y, m, d] = x.date.split('-').map(Number);
    const t = [x.title, x.who].filter(Boolean).map(esc).join('｜');
    return `<li class="md-vc"><button type="button" class="md-vc-main" data-play data-v="${x.id}" data-title="${t}">
      <span class="md-thumb"><img src="${thumb(x.id)}" alt="" loading="lazy" width="320" height="180"><i>▶</i><em>${y}/${m}/${d}</em></span>
      <b>${esc(x.title)}</b><small>${[x.who, x.verse].filter(Boolean).map(esc).join('・')}</small></button>${x.tw ? `
      <button type="button" class="md-vc-tw" data-play data-v="${x.tw}" data-title="${t}（台語）" aria-label="台語禮拜：${esc(x.title)}">台語</button>` : ''}</li>`;
  };
  /* 舊網站／YouTube 封存只到 2025；之後的主日由直播清單＋週報講題補上 */
  (() => {
    const have = new Set(D.sermons.map(x => x.date));
    const bul = Object.fromEntries((window.BULLETINS || []).map(b => [b.date, b]));
    const add = Object.keys(live).filter(d => d <= today && !have.has(d)).flatMap(d => {
      const w = live[d], b = bul[d] || {};
      const main = w['華語'] || w['台語'] || Object.values(w).find(v => v && v.id);
      if (!main) return [];
      return [{
        date: d, id: main.id, tw: w['華語'] && w['台語'] ? w['台語'].id : undefined,
        title: b.title || main.title || '主日禮拜', who: b.speaker || '', verse: b.scripture || null,
      }];
    });
    D.sermons = add.concat(D.sermons).sort((x, y) => y.date.localeCompare(x.date));
  })();
  window.MD_DATA = D;   // 頁面上方的全站搜尋要用
  listing('sm', D.sermons, row);
  listing('dv', D.devotions, row);

  /* ---------- 播放清單卡片 ---------- */
  document.querySelectorAll('[data-playlists]').forEach(g => {
    g.innerHTML = (PLAYLISTS[g.dataset.playlists] || []).map(p => `
      <button type="button" class="md-card" data-play ${p.list ? `data-list="${p.list}"` : `data-v="${p.v}"`} data-title="${esc(p.t)}">
        <span class="md-thumb"><img src="${thumb(p.v)}" alt="" loading="lazy" width="320" height="180"><i>▶</i>${p.n ? `<em>${p.n} 集</em>` : ''}</span>
        <b>${esc(p.t)}</b>${p.who ? `<small>${esc(p.who)}</small>` : ''}
      </button>`).join('');
  });
})();
