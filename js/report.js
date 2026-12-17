/* 建堂月報：左右滑動切換月份，上方可切換年份（rebuild.html #report，內容由 tools/fetch-building-fund.py 產生） */
(function () {
  const track = document.querySelector('.rp-track');
  if (!track) return;
  const panels = [...track.querySelectorAll('.rp-panel')];
  const tabs = [...document.querySelectorAll('.rp-tab')];
  const years = [...document.querySelectorAll('.rp-year')];
  let cur = panels.length - 1;

  // 高度跟著目前這一期，避免短的月份下面留一大片空白
  const fit = () => { track.style.height = panels[cur].offsetHeight + 'px'; };

  function mark(i) {
    cur = i;
    tabs.forEach((t, k) => {
      t.classList.toggle('on', k === i);
      t.setAttribute('aria-selected', k === i);
    });
    // 年份：只顯示這一年的月份頁籤
    const y = tabs[i].dataset.y;
    years.forEach(b => {
      b.classList.toggle('on', b.dataset.y === y);
      b.setAttribute('aria-pressed', b.dataset.y === y);
    });
    tabs.forEach(t => { t.hidden = !!y && t.dataset.y !== y; });
    fit();
  }

  function go(i, smooth = true) {
    track.scrollTo({ left: panels[i].offsetLeft - track.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
    mark(i);
  }

  tabs.forEach((t, i) => t.addEventListener('click', () => go(i)));
  // 點年份：往年從第一期看起，今年跳到最新一期
  years.forEach((b, k) => b.addEventListener('click', () => {
    const own = tabs.filter(t => t.dataset.y === b.dataset.y);
    if (own.length) go(tabs.indexOf(k === years.length - 1 ? own[own.length - 1] : own[0]));
  }));

  // 滑動停下來時，看停在哪一期
  let timer;
  track.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== cur && panels[i]) mark(i);
    }, 90);
  }, { passive: true });

  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' && cur > 0) go(cur - 1);
    if (e.key === 'ArrowRight' && cur < panels.length - 1) go(cur + 1);
  });

  addEventListener('resize', () => go(cur, false));
  go(cur, false);                     // 一開始停在最新一期
  addEventListener('load', fit);
})();
