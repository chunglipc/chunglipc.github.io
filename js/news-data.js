/* =========================================================
   最新消息與聚會異動（首頁、最新消息頁、行事曆共用）

   ▸ changes：主日禮拜「時間異動／合場」。只放週報或辦公室已公告的，
     首頁從 from（公告那天；沒寫就是前 14 天）開始顯示，過了當天自動消失。
   ▸ items：消息卡片。依 start / end 自動分成
       即將舉行（start 還沒到）→ 進行中（start～end 之間，或 end 為 null）→ 已結束（當天仍顯示）→ 隔天自動移除
     例：12/20 的活動，12/21 零時起就不顯示（跨午夜的活動算前一天）。資料不用刪，留著備查。
     end 為 null ＝ 持續進行、結束日未定；endNote 寫下需要再確認的事。
     calendar: true 的活動也會出現在行事曆。
   ▸ label 可換掉「即將舉行／進行中」的標籤字（例如停辦通知）。
   ▸ 每一則都寫 source（出處），方便日後核對。
   ========================================================= */
window.CHURCH_NEWS = {
  changes: [
    { date: '2026-12-20', time: '09:00', from: '2026-12-06', text: '合場・聖誕暨 140 週年讚美禮拜', source: '2026/12/6 週報第 9 頁' },  // 已向教會確認：兩堂合為一場 09:00
    { date: '2027-01-03', time: '09:00', from: '2026-12-27', text: '合場・新任長執暨會長就任典禮', source: '2026/12/27 週報第 7 頁' },
  ],

  items: [
    /* ---------- 即將舉行／本週 ---------- */
    {
      id: 'n16', cat: '活動', cover: 'c-red', big: '就任<br>典禮', calendar: true,
      title: '新任長執暨會長就任典禮（合場禮拜）',
      when: '2027.01.03（日）09:00', start: '2027-01-03T09:00', end: '2027-01-03T11:30', place: '6 樓大堂',
      body: '當天兩堂合為一場，9:00 開始，主日學也是 9:00。禮拜中舉行新任長老、執事，以及各團契新任會長、隊長、校長就任典禮。',
      source: '2026/12/27 週報第 7 頁',
    },
    {
      id: 'n17', cat: '活動', cover: 'c-terra', big: '堅果<br>甜點', calendar: false,
      title: '亞東劇團烘焙堅果、甜點義賣',
      when: '2027.01.03（日）', start: '2027-01-03T09:00', end: '2027-01-03T13:00',
      body: '禮拜結束後，請到玄關處支持選購。12/27 主日已登記的兄姊，請向亞東同工領貨並繳費。',
      source: '2027/1/3 週報第 7 頁',
    },
    {
      id: 'n21', cat: '活動', cover: 'c-ink', big: '會員<br>和會', calendar: false,
      title: '2027 年定期會員和會',
      when: '2027.02.21（日）', start: '2027-02-21T00:00', end: '2027-02-21T23:59',
      body: '本會訂於 2 月 21 日召開定期會員和會。請各委員會及團契單位於 1/24 前，繳交 2026 年度事工與會計報告，以及 2027 年度事工計劃與預算。',
      source: '2027/1/3 週報第 8 頁',
    },
    {
      id: 'n7', cat: '活動', cover: 'c-red', big: '聖誕<br>140', calendar: true,
      title: '聖誕暨 140 週年讚美禮拜（合場）',
      when: '2026.12.20（日）09:00', start: '2026-12-20T09:00', end: '2026-12-20T11:30', place: '6 樓大堂',
      body: '當天兩堂合為一場，9:00 開始。禮拜後 12:00 有愛宴（錦家御宴，採報名制，每人 300 元）。',
      source: '2026/12/6 週報第 9 頁',
    },
    {
      id: 'n15', cat: '活動', cover: 'c-paper', big: '禱告會<br>休息', calendar: false,
      title: '12/22、12/29 禱告會休息',
      when: '2026.12.22（二）、12.29（二）', label: '暫停通知', start: '2026-12-22T00:00', end: '2026-12-29T21:30',
      body: '這兩週的週二禱告會暫停。歡迎參加 12/24（四）19:00 報佳音，以及 12/31（四）22:00 跨年禱告會。',
      source: '2026/12/13 週報第 8 頁',
    },
    {
      id: 'n8', cat: '活動', cover: 'c-sky', big: '報<br>佳音', calendar: true,
      title: '聖誕報佳音',
      when: '2026.12.24（四）19:00', start: '2026-12-24T19:00', end: '2026-12-24T22:00', place: '6 樓大堂集合',
      body: '19:00 練詩歌，20:00 出發報佳音。',
      source: '2026/12/6 週報第 9 頁',
    },
    {
      id: 'n9', cat: '活動', cover: 'c-ink', big: '跨年<br>禱告', calendar: true,
      title: '跨年禱告會',
      when: '2026.12.31（四）22:00–24:00', start: '2026-12-31T22:00', end: '2027-01-01T00:30', place: '6 樓大堂',
      body: '敬拜讚美、講道、感恩見證、委身禱告，一起倒數迎接新年。講道：洪以琳牧師「一人領一羊，盼望的未來」（馬太福音 18:12–14）。',
      source: '2026/12/27 週報第 6 頁',
    },
    {
      id: 'n10', cat: '活動', cover: 'c-terra', big: '受洗', calendar: false,
      title: '本年度第三次受洗：12 月 27 日',
      when: '報名至 2026.12.27', start: '2026-12-06T00:00', end: '2026-12-27T12:00',
      body: '在本會穩定參加禮拜 6 個月以上，並完成基要真理課程的慕道友；小兒洗禮、轉入籍也可報名。請到辦公室填寫受洗（入籍）報名表。',
      source: '2026/12/6 週報第 8 頁',
    },
    {
      id: 'n11', cat: '建堂', cover: 'c-sky', big: '苦茶油<br>義賣', calendar: false,
      title: '「台灣小菓苦茶油」建堂義賣',
      when: '2026.12.13（日）', start: '2026-12-13T08:00', end: '2026-12-13T13:00',
      body: '榮獲 115 年度桃園市苦茶油品評「優選獎」。500 毫升每瓶 2,000 元、600 毫升每瓶 2,200 元，數量有限，所得作為建堂奉獻。',
      source: '2026/12/6 週報第 8 頁',
    },
    {
      id: 'n12', cat: '活動', cover: 'c-red', big: '福音<br>行動', calendar: true,
      title: '福音行動小組：走出教會發單張',
      when: '2026.12.06（日）13:30', start: '2026-12-06T13:30', end: '2026-12-06T16:00', place: '6 樓電梯口集合',
      body: '走出教會傳福音、發單張，歡迎兄姊一起參加。',
      source: '2026/12/6 週報第 8 頁',
    },

    /* ---------- 進行中 ---------- */
    {
      id: 'n3', cat: '課程', cover: 'c-ink', big: '小組<br>訓練',
      title: '小組型態轉變訓練課程',
      when: '2026.11.07 起 每週六 19:00–21:00', start: '2026-11-07T19:00', end: null, place: '副堂',
      body: '成立原型聯繫小組計畫，共 16 堂課，由陳克安牧師授課。教材費 200 元／人，請小組長、長執同工踴躍參加。1/2 休息，1/9（六）上課。',
      endNote: '最後一堂日期尚未公告，週報目前排到 2027/1/9',
      source: '2026/10 月週報、2026/12/27 週報第 7 頁',
    },
    {
      id: 'n22', cat: '課程', cover: 'c-blue', big: '聖經<br>陪讀',
      title: '聖經陪讀班：新一季課程',
      when: '每週三 09:00–10:30', start: '2027-01-01T00:00', end: null, place: 'LINE 線上',
      body: '新一季課程開始了，歡迎大家參加。報名聯絡人請看週報第 8 頁。',
      source: '2027/1/3 週報第 8 頁',
    },
    {
      id: 'n18', cat: '建堂', cover: 'c-sky', big: '140<br>紀念襪',
      title: '140 週年紀念襪建堂義賣：福音的腳蹤',
      when: '2026.12.20 起', start: '2026-12-20T00:00', end: null,
      body: '三款設計，吸濕排汗，小孩、成人都有，送禮自用都合適。一雙 200 元，三雙 500 元（不挑款），所得作為建堂奉獻。',
      source: '2026/12/27 週報第 7 頁',
    },
    {
      id: 'n19', cat: '活動', cover: 'c-red', big: '2027<br>春聯',
      title: '2027 年春聯，每戶一份',
      when: '2026.12.20 起', start: '2026-12-20T00:00', end: null, place: '6 樓招待處',
      body: '教會贈送春聯，每戶一份，還沒領的兄姊請到 6 樓招待處領取。',
      source: '2027/1/3 週報第 7 頁',
    },
    {
      id: 'n20', cat: '讀經', cover: 'c-blue', big: '新眼光<br>讀經',
      title: '新眼光讀經 2027 年 1–3 月《準備好了嗎？》',
      when: '2026.12.20 起登記領取', start: '2026-12-20T00:00', end: '2027-03-31T23:59', place: '6 樓招待處',
      body: '請到 6 樓招待處登記領取，養成每日靈修、與主親近的好習慣。',
      source: '2027/1/3 週報第 7 頁',
    },
    {
      id: 'n13', cat: '活動', cover: 'c-terra', big: '140<br>月曆',
      title: '140 週年紀念 2027 年月曆',
      when: '2026.12.06 起，數量有限', start: '2026-12-06T00:00', end: null,
      body: '教會一戶贈送一本，還沒領的兄姊請禮拜後到招待處簽名領取。想多領轉送親友，採自由奉獻，每本工本費 200 元，請洽招待處登記。',
      source: '2027/1/3 週報第 7 頁',
    },
    {
      id: 'n14', cat: '建堂', cover: 'c-sky', big: '舊堂<br>清潔',
      title: '感恩告別：認養舊堂清潔',
      when: '每週二、五、六 15:00–17:00', start: '2026-12-06T00:00', end: null,
      body: '一個人、全家或幾人組隊都歡迎。請到公佈欄「舊堂清潔認養登記表」登記日期，來清潔時先和辦公室聯絡拿鑰匙。',
      source: '2026/12/6 週報第 8 頁',
    },
    {
      id: 'n5', cat: '讀經', cover: 'c-terra', big: '365',
      title: '「與神同行 365」讀經運動',
      when: '持續進行中', start: '2026-01-01T00:00', end: null,
      body: '每日讀經後在表單中分享默想與心得，讓神的話語成為生命的泉源。歡迎加入 LINE 群組一起讀經。',
      source: '2026 年週報',
    },

    /* ---------- 已結束（不再顯示，只留紀錄） ---------- */
    {
      id: 'n4', cat: '活動', cover: 'c-blue', big: '同工<br>退修',
      title: '明年度長執同工退修／事工研討會',
      when: '2026.11.07（六）09:00–16:00', start: '2026-11-07T09:00', end: '2026-11-07T16:00', place: '教會大堂',
      body: '地點：教會大堂。請所有長執、各團契會長、聖歌隊隊長、小組長及各團契輔導出席參加。',
    },
    {
      id: 'n1', cat: '建堂', cover: 'c-sky', big: '拆除<br>動土',
      title: '舊堂拆除動土禮拜',
      when: '2026.11.01（日）09:00', start: '2026-11-01T09:00', end: '2026-11-01T11:30',
      body: '當天為合場禮拜，9:00 開始（主日學也是 9:00 開始，請家長留意）。禮拜後請全體弟兄姊妹移往舊堂廣場，舉行拆除動土祝福禱告。請大家為建堂過程每一步迫切禱告。',
      recap: '當天以合場禮拜為舊堂獻上感恩，禮拜後在舊堂廣場舉行拆除動土祝福禱告。',
      link: { href: 'rebuild.html', text: '看建堂計畫' },
    },
    {
      id: 'n2', cat: '活動', cover: 'c-red', big: '140<br>週年',
      title: '慶 140 週年：跟著馬偕遊中壢',
      when: '2026.10.31（六）14:30', start: '2026-10-31T14:30', end: '2026-10-31T17:30',
      body: '透過走讀與闖關活動，一起回憶與數算上帝的恩典，還有精美小禮物。出發地點：新勢公園。報名費 200 元（全程完成後退 100 元）。',
      recap: '從新勢公園出發，透過走讀與闖關，一起回憶與數算上帝在中壢 140 年的恩典。',
    },
  ],
};

/* ---------- 共用：判斷狀態、排序 ---------- */
window.CHURCH_NEWS.status = function (it, now = new Date()) {
  const s = new Date(it.start), e = it.end ? new Date(it.end) : null;
  if (e && e < now) {
    const day = new Date(e - 6 * 36e5);            // 清晨 6 點前結束的，算前一天的活動
    const gone = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
    return now >= gone ? 'past' : 'done';
  }
  if (s > now) return 'upcoming';
  return 'ongoing';
};
/* 首頁和消息頁的排列：即將舉行（近的先）→ 進行中（新的先）→ 今天剛結束的；隔天起歸到 past，頁面不顯示 */
window.CHURCH_NEWS.sorted = function (now = new Date()) {
  const st = it => window.CHURCH_NEWS.status(it, now);
  const list = window.CHURCH_NEWS.items.map(it => ({ ...it, status: st(it) }));
  const by = (a, b) => new Date(a.start) - new Date(b.start);
  return {
    upcoming: list.filter(x => x.status === 'upcoming').sort(by),
    ongoing: list.filter(x => x.status === 'ongoing').sort((a, b) => by(b, a)),
    done: list.filter(x => x.status === 'done').sort(by),
    past: list.filter(x => x.status === 'past').sort((a, b) => by(b, a)),
  };
};
/* 首頁要顯示的禮拜異動：從公告日（from，預設前 14 天）到當天結束 */
window.CHURCH_NEWS.activeChanges = function (now = new Date()) {
  return window.CHURCH_NEWS.changes.filter(c => {
    const end = new Date(c.date + 'T23:59:59');
    const from = c.from ? new Date(c.from + 'T00:00:00') : new Date(end - 15 * 864e5);
    return now >= from && now <= end;
  });
};

/* 消息卡片的 HTML（首頁用連結卡，消息頁用 article） */
window.CHURCH_NEWS.card = function (it, { link = false } = {}) {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LABEL = { upcoming: '即將舉行', ongoing: '進行中', done: '已結束', past: '已結束' };
  const past = it.status === 'past' || it.status === 'done';
  // 手機兩欄卡片用的短日期：「2026.12.20（日）09:00」→「12/20（日）09:00」，不是今年的才保留年份
  const year = String(new Date().getFullYear());
  // 有兩個日期時省略星期，才放得進一行
  const short = esc(it.when.includes('、20') || /、\d\d\.\d\d/.test(it.when) ? it.when.replace(/（.）/g, '') : it.when)
    .replace(/(20\d\d)\.(\d\d)\.(\d\d)/g, (m, y, a, b) => `<b>${y === year ? '' : y + '/'}${+a}/${+b}</b>`)
    .replace(/、(\d\d)\.(\d\d)/g, (m, a, b) => `、<b>${+a}/${+b}</b>`)
    .replace(/（(.)）/g, ' ($1) ');
  const tag = link ? 'a' : 'article';
  const attrs = link ? `href="news.html#${it.id}"` : `id="${it.id}" data-cat="${esc(it.cat)}"`;
  return `<${tag} class="news-card${past ? ' is-past' : ''}" ${attrs}>
    <div class="cover ${it.cover}"><span class="big">${it.big}</span><span class="badge">${esc(it.cat)}</span></div>
    <div class="body">
      <p class="news-when"><span class="cat-s">#${esc(it.cat)}</span><span class="news-status s-${past ? 'past' : it.status}">${!past && it.label || LABEL[it.status]}</span><span class="date">${esc(it.when)}</span><span class="date-s">${short}</span></p>
      <h3>${esc(it.title)}</h3>
      <p>${esc(it.status === 'past' && it.recap ? it.recap : it.body)}</p>
      ${!link && it.place ? `<p class="news-meta">地點：${esc(it.place)}</p>` : ''}
      ${!link && it.endNote ? `<p class="news-meta">※ ${esc(it.endNote)}</p>` : ''}
      ${!link && it.link ? `<p class="news-meta"><a href="${it.link.href}">${esc(it.link.text)} →</a></p>` : ''}
      ${!link && it.source ? `<p class="news-src">資料來源：${esc(it.source)}</p>` : ''}
    </div>
    ${link ? '' : `<button type="button" class="news-open" aria-haspopup="dialog" aria-label="看詳細：${esc(it.title)}"></button>`}
  </${tag}>`;
};
