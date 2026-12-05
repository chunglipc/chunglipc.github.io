/* =========================================================
   奉獻頁：線上奉獻「模擬流程」
   - 目前不扣款、不送出任何資料，只示範操作
   - 之後串接金流時，把 submit 裡的 showDone() 換成導向付款頁／呼叫金流 API
   ========================================================= */
(function () {
  const form = document.getElementById('gv-form');
  if (!form) return;
  const done = document.getElementById('gv-done');
  const custom = document.getElementById('gv-custom');
  const customBox = form.querySelector('.gv-custom');
  const err = document.getElementById('gv-err');
  const sum = document.getElementById('gv-sum');
  const val = n => form.querySelector(`input[name="${n}"]:checked`).value;
  const amount = () => Number(val('amt') || custom.value) || 0;
  const fmt = n => 'NT$ ' + n.toLocaleString('en-US');

  function update() {
    customBox.hidden = val('amt') !== '';
    const a = amount();
    sum.textContent = `${val('item')}・${a ? fmt(a) : '請輸入金額'}・${val('pay')}`;
    err.hidden = true;
  }
  form.addEventListener('change', update);
  custom.addEventListener('input', update);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const a = amount();
    if (!Number.isInteger(a) || a < 100) {
      err.textContent = '請輸入至少 100 元的整數金額。';
      err.hidden = false;
      custom.focus();
      return;
    }
    // TODO 串接金流：這裡改成導向付款頁
    document.getElementById('gv-done-t').textContent = `奉獻項目：${val('item')}　金額：${fmt(a)}　付款方式：${val('pay')}`;
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });

  document.getElementById('gv-again').addEventListener('click', () => {
    done.hidden = true;
    form.hidden = false;
    update();
  });
  update();
})();
