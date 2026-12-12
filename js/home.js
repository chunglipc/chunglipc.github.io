/* =========================================================
   首頁：主日資訊的「合場／時間異動」與「最新消息」
   資料：js/news-data.js
   ========================================================= */
(() => {
  const N = window.CHURCH_NEWS;
  if (!N) return;
  const WD = '日一二三四五六';
  const md = d => { const x = new Date(d + 'T00:00:00'); return `${x.getMonth() + 1}/${x.getDate()}（${WD[x.getDay()]}）`; };

  // 有公告的合場或時間異動才顯示
  const box = document.getElementById('hi-change');
  const ch = N.activeChanges();
  if (box && ch.length) {
    // 「・」分開的詞組各自不拆行；太長時只在「讚美禮拜」「感恩禮拜」這類詞的前面換行
    const keep = t => String(t).split(/(?<=・)|(?=讚美禮拜|感恩禮拜|聯合禮拜)/).map(x => `<span class="keep">${x}</span>`).join('');
    box.innerHTML = ch.map(c => `<b class="keep">${md(c.date)} ${c.time}</b> ${keep(c.text)}`).join('<br>');
    box.hidden = false;
  }

  // 最新消息：近期（45 天內）即將舉行的先，再來是進行中的公告，最多 3 則（手機是兩欄，放 4 則）
  const grid = document.getElementById('home-news');
  if (!grid) return;
  const { upcoming, ongoing } = N.sorted();
  const soon = upcoming.filter(x => new Date(x.start) - Date.now() < 45 * 864e5);
  const list = [...soon, ...ongoing].slice(0, 4);
  grid.innerHTML = list.length
    ? list.map(it => N.card(it, { link: true })).join('')
    : '<p class="home-news-none">近期沒有新的公告。可以閱讀本週週報裡的消息報告。</p>';
})();
