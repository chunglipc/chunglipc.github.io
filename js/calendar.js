/* =========================================================
   教會行事曆：FullCalendar 6（MIT）https://github.com/fullcalendar/fullcalendar

   兩種資料來源，可以並用：
   1. 下面的 WEEKLY（每週固定聚會）與 EVENTS（特別活動），直接改這個檔案
   2. Google 日曆：填入 GOOGLE.apiKey 與 GOOGLE.calendarId，
      同工在 Google 日曆新增活動，網站就會自動出現（日曆須設為公開）
   ========================================================= */
const GOOGLE = { apiKey: '', calendarId: '' };

const CATS = {
  worship:  { label: '主日禮拜', color: '#c94c0a' },
  group:    { label: '團契小組', color: '#8a5a44' },
  prayer:   { label: '禱告會',   color: '#25774a' },
  special:  { label: '特別活動', color: '#2f5bd3' },
};

// daysOfWeek：0=禮拜日 … 6=禮拜六
const WEEKLY = [
  { title: '台語禮拜', daysOfWeek: [0], startTime: '08:30', endTime: '10:00', cat: 'worship' },
  { title: '成人主日學', daysOfWeek: [0], startTime: '09:00', endTime: '10:00', cat: 'group' },
  { title: '華語禮拜', daysOfWeek: [0], startTime: '10:15', endTime: '11:45', cat: 'worship' },
  { title: '兒童主日學', daysOfWeek: [0], startTime: '10:15', endTime: '11:45', cat: 'group' },
  { title: '少年團契', daysOfWeek: [0], startTime: '10:15', endTime: '11:30', cat: 'group' },
  { title: '社青團契', daysOfWeek: [0], startTime: '13:30', endTime: '15:00', cat: 'group' },
  { title: '婦女團契', daysOfWeek: [2], startTime: '09:00', endTime: '11:00', cat: 'group' },
  { title: '禱告會', daysOfWeek: [2], startTime: '20:00', endTime: '21:30', cat: 'prayer' },
  { title: '客語團契', daysOfWeek: [4], startTime: '09:00', endTime: '11:00', cat: 'group' },
  { title: '松年團契', daysOfWeek: [5], startTime: '09:00', endTime: '11:30', cat: 'group' },
  { title: '聖歌隊練習', daysOfWeek: [5], startTime: '19:45', endTime: '21:30', cat: 'group' },
];

const EVENTS = [
  { title: '慶 140 週年：跟著馬偕遊中壢', start: '2026-10-31T14:30', cat: 'special', place: '新勢公園出發', url: 'news.html#n2' },
  { title: '舊堂拆除動土禮拜（合場）', start: '2026-11-01T09:00', end: '2026-11-01T11:30', cat: 'special', place: '禮拜後移往舊堂廣場', url: 'rebuild.html' },
  { title: '長執同工退修／事工研討會', start: '2026-11-07T09:00', end: '2026-11-07T16:00', cat: 'special', place: '教會大堂' },
  ...['2026-11-07', '2026-11-14', '2026-11-21', '2026-11-28', '2026-12-12', '2026-12-19', '2026-12-26'].map(d => ({ title: '小組型態轉變訓練課程', start: `${d}T19:00`, end: `${d}T21:00`, cat: 'group', place: '副堂' })),
];

// 最新消息裡標了 calendar: true 的活動（js/news-data.js）
if (window.CHURCH_NEWS) {
  const have = new Set(EVENTS.map(e => e.start));
  window.CHURCH_NEWS.items.filter(i => i.calendar && !have.has(i.start)).forEach(i =>
    EVENTS.push({ title: i.title, start: i.start, end: i.end || undefined, cat: 'special', place: i.place, url: `news.html#${i.id}` }));
}

const PLACE = '桃園市中壢區中平路 155 號 6 樓（臨時會堂）';

const el = document.getElementById('calendar');
if (el && window.FullCalendar) {
  const narrow = matchMedia('(max-width: 700px)').matches;
  const hidden = new Set();
  const withCat = e => ({ ...e, backgroundColor: CATS[e.cat].color, borderColor: CATS[e.cat].color, extendedProps: { cat: e.cat, place: e.place || PLACE, link: e.url } , url: undefined });

  const cal = new FullCalendar.Calendar(el, {
    locale: 'zh-tw',
    initialView: narrow ? 'listMonth' : 'dayGridMonth',
    // 手機：月份標題自己一行，下一行左邊換月、右邊切換「清單／月」
    headerToolbar: narrow
      ? { left: 'prev,next today', center: 'title', right: 'listMonth,dayGridMonth' }
      : { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,listMonth' },
    buttonText: { today: '今天', month: '月', week: '週', list: '清單' },
    height: 'auto',
    firstDay: 0,
    dayMaxEvents: 4,
    eventDisplay: 'block', // 用分類顏色的色塊顯示
    nowIndicator: true,
    eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
    googleCalendarApiKey: GOOGLE.apiKey || undefined,
    eventSources: [
      { id: 'weekly', events: WEEKLY.map(withCat) },
      { id: 'events', events: EVENTS.map(withCat) },
      ...(GOOGLE.apiKey && GOOGLE.calendarId ? [{ id: 'google', googleCalendarId: GOOGLE.calendarId, color: CATS.special.color }] : []),
    ],
    eventDidMount: info => { if (hidden.has(info.event.extendedProps.cat)) info.el.style.display = 'none'; },
    eventClick: info => { info.jsEvent.preventDefault(); showDetail(info.event); },
  });
  cal.render();

  /* 分類開關 */
  const legend = document.getElementById('cal-legend');
  Object.entries(CATS).forEach(([k, c]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip on';
    b.innerHTML = `<i style="background:${c.color}"></i>${c.label}`;
    b.addEventListener('click', () => {
      hidden.has(k) ? hidden.delete(k) : hidden.add(k);
      b.classList.toggle('on', !hidden.has(k));
      cal.getEvents().forEach(ev => ev.setProp('display', hidden.has(ev.extendedProps.cat) ? 'none' : 'auto'));
    });
    legend.append(b);
  });

  /* 活動詳細＋加到我的 Google 日曆 */
  const box = document.getElementById('cal-detail');
  function showDetail(ev) {
    const p = ev.extendedProps;
    const fmt = d => d ? d.toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }) : '';
    const g = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
    const end = ev.end || new Date(ev.start.getTime() + 60 * 60 * 1000);
    const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.title + '｜中壢教會')}&dates=${g(ev.start)}/${g(end)}&location=${encodeURIComponent(p.place)}`;
    box.innerHTML = `
      <button type="button" class="close" aria-label="關閉">×</button>
      <p class="k" style="color:${CATS[p.cat]?.color || 'inherit'}">${CATS[p.cat]?.label || ''}</p>
      <h3>${ev.title}</h3>
      <p>🕘 ${fmt(ev.start)}${ev.end ? ' – ' + ev.end.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false }) : ''}</p>
      <p>📍 ${p.place}</p>
      <p class="acts"><a class="btn primary" href="${gcal}" target="_blank" rel="noopener">加到我的 Google 日曆 ↗</a>${p.link ? `<a class="btn" href="${p.link}">看詳情 →</a>` : ''}</p>`;
    box.hidden = false;
    box.querySelector('.close').onclick = () => (box.hidden = true);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}
