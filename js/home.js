/* =========================================================
   首頁：本週金句、主日資訊的「合場／時間異動」與「最新消息」
   資料：js/bulletins.js、js/news-data.js
   ========================================================= */
(() => {
  // 本週金句：最新一期週報裡的「本週金句」，週報更新時自動跟著換；那一期沒讀到金句就不顯示
  const el = document.getElementById('home-verse');
  const b = (window.BULLETINS || [])[0];
  if (!el || !b || !b.verse || !b.verseRef) return;
  const text = b.verse.replace(/^[『「]+|[』」]+$/g, '');
  const [, m, d] = b.date.split('-').map(Number);
  el.innerHTML = `<div class="wrap">
      <p class="hv-k">本週金句</p>
      <blockquote></blockquote>
      <p class="hv-ref"></p>
      <p class="hv-more"><a href="bulletin.html#latest">${m}/${d} 主日週報 →</a></p>
    </div>`;
  const q = el.querySelector('blockquote');
  // 依標點分段，只在標點後面換行
  q.append(...splitPhrases(`「${text}」`).map(t => Object.assign(document.createElement('span'), { className: 'vph', textContent: t })));
  q.classList.toggle('is-long', text.length > 45);
  el.querySelector('.hv-ref').textContent = b.verseRef;
  el.hidden = false;
})();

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
