/* =========================================================
   奉獻頁
   - 複製帳號提示
   - 線上奉獻「模擬流程」：目前不扣款、不送出任何資料，只示範操作
     之後串接金流時，把 submit 裡標了 TODO 的地方換成導向付款頁／呼叫金流 API
   - 建堂進度：讀 rebuild.html 裡自動更新的數字（tools/fetch-building-fund.py）
   ========================================================= */
(function () {
  const $ = id => document.getElementById(id);
  const fmt = n => n.toLocaleString('en-US');
  const digits = s => Number(String(s).replace(/[^\d]/g, '')) || 0;

  /* ---------- 複製帳號：按鈕變綠＋底部提示 ---------- */
  const toast = $('gv-toast');
  let tt;
  document.querySelectorAll('.gv-copy').forEach(b => b.addEventListener('click', () => {
    b.classList.add('ok');
    setTimeout(() => b.classList.remove('ok'), 1600);
    toast.textContent = `已複製帳號 ${b.dataset.copy}`;
    toast.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(() => toast.classList.remove('show'), 2000);
  }));

  const form = $('gv-form');
  if (!form) return;

  /* ---------- 付款方式圖示 ---------- */
  const line = s => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
  const IC = {
    card: line('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6 15h4"/>'),
    globe: line('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    store: line('<path d="M3.5 9 5 4h14l1.5 5M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M8 14v3M10.5 14v3M13 14v3M15.5 14v3"/>'),
    line: typeof ICON !== 'undefined' ? ICON.line : '',
  };
  form.querySelectorAll('[data-ic]').forEach(i => (i.innerHTML = IC[i.dataset.ic] || ''));

  /* ---------- 表單狀態 ---------- */
  const custom = $('gv-custom');
  const income = $('gv-income');
  const val = n => (form.querySelector(`input[name="${n}"]:checked`) || {}).value || '';
  const amount = () => (val('amt') === 'custom' ? digits(custom.value) : Number(val('amt')) || 0);
  const ok = { item: () => !!val('item'), amt: () => amount() >= 100, pay: () => !!val('pay') };

  // 輸入時自動加千分位
  function money(input) {
    input.addEventListener('input', () => {
      const n = digits(input.value);
      input.value = n ? fmt(n) : '';
    });
  }
  money(custom);
  money(income);

  function update() {
    // 項目說明（十一試算、建堂進度）
    form.querySelectorAll('.gv-extra').forEach(x => (x.hidden = x.dataset.for !== val('item')));
    form.querySelector('.gv-custom').hidden = val('amt') !== 'custom';

    // 步驟條：完成的打勾，下一個待填的亮起
    let next = true;
    form.querySelectorAll('.gv-steps li').forEach(li => {
      const done = ok[li.dataset.step]();
      li.classList.toggle('ok', done);
      li.classList.toggle('on', !done && next);
      if (!done) next = false;
    });

    // 摘要
    const a = amount();
    const parts = [val('item') || '請選擇項目', val('freq') === '每月定期' ? '每月定期' : '', val('pay')].filter(Boolean);
    $('gv-sum').innerHTML = `${parts.join('・')}<br><b>${a ? 'NT$ ' + fmt(a) : 'NT$ —'}</b>`;
    $('gv-submit').setAttribute('aria-disabled', String(!Object.values(ok).every(f => f())));
    $('gv-err').hidden = true;

    // 十一試算
    const tenth = Math.round(digits(income.value) / 10);
    $('gv-tenth').textContent = tenth ? 'NT$ ' + fmt(tenth) : '—';
    $('gv-use-tenth').disabled = tenth < 100;
  }
  form.addEventListener('change', update);
  form.addEventListener('input', update);

  $('gv-use-tenth').addEventListener('click', () => {
    form.querySelector('input[name="amt"][value="custom"]').checked = true;
    custom.value = fmt(Math.round(digits(income.value) / 10));
    update();
  });

  /* ---------- 建堂進度（讀建堂頁的自動更新數字） ---------- */
  let fundLoaded = false;
  form.addEventListener('change', e => {
    if (fundLoaded || e.target.value !== '建堂奉獻') return;
    fundLoaded = true;
    fetch('rebuild.html').then(r => r.text()).then(h => {
      const block = (h.split('<!-- FUND:START')[1] || '').split('<!-- FUND:END')[0];
      const pct = (block.match(/data-progress="([\d.]+)"/) || [])[1];
      const raised = (block.match(/data-count="(\d+)"/) || [])[1];
      const left = (block.match(/尚需 \$([\d,]+)/) || [])[1];
      const date = (block.match(/（(\d{4} 年 \d+ 月 \d+ 日)週報）/) || [])[1];
      if (!pct) throw new Error('no fund');
      $('gv-fund-pct').textContent = pct + '%';
      requestAnimationFrame(() => ($('gv-fund-bar').style.width = Math.min(100, pct) + '%'));
      $('gv-fund-txt').innerHTML = `已籌得 NT$ ${fmt(Number(raised))}，尚需 NT$ ${left}${date ? `（${date}週報）` : ''}。<a href="rebuild.html">看建堂計劃 →</a>`;
    }).catch(() => {
      $('gv-fund-txt').innerHTML = '<a href="rebuild.html">看建堂進度 →</a>';
    });
  });

  /* ---------- 手機：表單在畫面中時先收起右下角浮動按鈕，避免擋住確認鍵 ---------- */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => document.body.classList.toggle('gv-in-form', e.isIntersecting))
      .observe(form);
  }

  /* ---------- 送出（示範） ---------- */
  form.addEventListener('submit', e => {
    e.preventDefault();
    const miss = !ok.item() ? '請選擇奉獻項目。' : !ok.amt() ? '請選擇金額，自訂金額至少 100 元。' : !ok.pay() ? '請選擇付款方式。' : '';
    if (miss) {
      $('gv-err').textContent = miss;
      $('gv-err').hidden = false;
      return;
    }
    // TODO 串接金流：這裡改成導向付款頁（帶入項目、金額、頻率、付款方式）
    const rows = [['奉獻項目', val('item')], ['金額', 'NT$ ' + fmt(amount())], ['頻率', val('freq')], ['付款方式', val('pay')]];
    $('gv-receipt').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    form.hidden = true;
    const done = $('gv-done');
    // 重新播放打勾動畫
    const svg = done.querySelector('.gv-check');
    svg.replaceWith(svg.cloneNode(true));
    done.hidden = false;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  $('gv-again').addEventListener('click', () => {
    $('gv-done').hidden = true;
    form.reset();
    form.hidden = false;
    update();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  update();
})();
