/* =========================================================
   最新消息頁：依 js/news-data.js 的起迄時間分成
   「近期活動與公告」（本週異動＋即將舉行＋進行中）與「活動回顧」
   ========================================================= */
(() => {
  const N = window.CHURCH_NEWS;
  const now = document.getElementById('news-now-grid');
  const past = document.getElementById('news-past-grid');
  if (!N || !now || !past) return;
  const WD = '日一二三四五六';
  const md = d => { const x = new Date(d + 'T00:00:00'); return `${x.getMonth() + 1}/${x.getDate()}（${WD[x.getDay()]}）`; };

  const g = N.sorted();
  const changes = N.activeChanges().map(c => `
    <article class="news-card news-change" data-cat="活動">
      <div class="body">
        <p class="news-when"><span class="news-status s-upcoming">禮拜異動</span><span class="date">${md(c.date)} ${c.time}</span></p>
        <h3>${c.text}</h3>
        <p>當天主日禮拜時間與平常不同，請留意。</p>
        <p class="news-src">資料來源：${c.source}</p>
      </div>
    </article>`).join('');
  const cur = [...g.upcoming, ...g.ongoing];
  now.innerHTML = changes + (cur.length ? cur.map(it => N.card(it)).join('')
    : '<p class="home-news-none">近期沒有新的公告。可以看看下方的教會行事曆，或閱讀本週週報。</p>');
  past.innerHTML = g.past.map(it => N.card(it)).join('');
  document.getElementById('recap').hidden = !g.past.length;

  // 分類篩選後，整組都沒有就收起標題
  const sync = () => document.querySelectorAll('.news-group').forEach(sec => {
    const cards = sec.querySelectorAll('[data-cat]');
    sec.hidden = cards.length > 0 && [...cards].every(c => c.hidden);
  });
  document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => setTimeout(sync)));

  // 舊連結 news.html#n1 仍能跳到那一則
  const id = location.hash.slice(1);
  const el = id && document.getElementById(id);
  if (el) requestAnimationFrame(() => { el.scrollIntoView({ block: 'start' }); el.classList.add('is-target'); });
})();
