/* 紀念襪相機試穿 v2（IG 限時動態的操作方式）
   相機畫面只在使用者自己的裝置上處理：不上傳、不錄影、不需要登入
   網址加 ?debugAR=1 顯示除錯資訊，並可以載入本機影片或照片重複測試 */
/* 其他檔案跟著這個檔案的版本號（?v=）一起換新，不會一半新一半舊 */
const part = n => import(new URL(n + '.js' + new URL(import.meta.url).search, import.meta.url)), [{ makeDrawer, KINDS }, { makePipe, focalOf, POINTS }, { makeSolver }, { loadBrain }] = await Promise.all(['draw', 'track', 'pose', 'think'].map(part));
const BASE = new URL('.', import.meta.url).href, VER = new URL(import.meta.url).search, PIC = k => new URL(`../../media/merch/sock-${k}.webp`, import.meta.url).href;   // VER：部署時加上的版本號，模型和網格也跟著換新
const ORDER = ['fish', 'sheep', 'water'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), DEBUG = /[?&]debugAR=1/.test(location.search);
const UA = navigator.userAgent, IN_LINE = /\bLine\//i.test(UA), IN_IG = /Instagram|FBAN|FBAV/i.test(UA), IOS = /iP(hone|ad|od)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');
const dlg = document.querySelector('.ar2'), btn = document.querySelector('.mc-try');
if (dlg && btn && dlg.showModal) {
  const $ = q => dlg.querySelector(q), stage = $('.ar2-stage'), video = $('video'), rail = $('.ar2-rail'), nameEl = $('.ar2-name'), guide = $('.ar2-guide'), panel = $('.ar2-panel'), help = $('.ar2-help'), more = $('.ar2-more'), shot = $('.ar2-shot'), sizeIn = $('.ar2-size'), prog = $('.ar2-prog');
  let cur = 'water', life = 0, run = null, photo = null, size = 1;

  /* ---------- 選襪子：左右是上一款、下一款，中間是現在穿的＋快門 ---------- */
  const at = d => ORDER[(ORDER.indexOf(cur) + d + 3) % 3];
  const thumbs = [...rail.querySelectorAll('button')];
  function paintRail(dir) {
    thumbs.forEach(b => { const k = b.dataset.k, p = k === cur ? 0 : k === at(1) ? 1 : -1; b.dataset.p = p; b.style.setProperty('--wrap', dir && p === dir ? 1 : 0); b.setAttribute('aria-label', p ? `換成${KINDS[k].name}` : `拍照（${KINDS[k].name}）`); });
    nameEl.textContent = KINDS[cur].name; stage.dataset.kind = cur;
  }
  function choose(k, dir) { if (k === cur) return; const old = cur; cur = k; paintRail(dir); if (run) run.swap(old, k); navigator.vibrate?.(8); }
  const step = d => choose(at(d), d);
  /* 手指放開就算點到：按久一點（長輩常見）也有反應，不會變成長按選單 */
  let tapped = 0; const act = e => { const b = e.target.closest('button'); if (!b || rail.dragged) return; if (e.type === 'click' && e.timeStamp - tapped < 800) return; tapped = e.timeStamp; if (b.dataset.k === cur) snap(); else choose(b.dataset.k, b.dataset.p === '1' ? 1 : -1); };
  rail.addEventListener('pointerup', act); rail.addEventListener('click', act); dlg.addEventListener('contextmenu', e => { if (!photo) e.preventDefault(); });
  /* 相機畫面和下面的選擇列都能左右滑；手動模式時單指移動、雙指縮放旋轉 */
  const pts = new Map(); let sw = null;
  const swipe = el => {
    el.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (el === stage) el.setPointerCapture?.(e.pointerId); if (pts.size === 1) { sw = { x: e.clientX, y: e.clientY, t: e.timeStamp, el }; rail.dragged = false; } else sw = null; });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; const a = pts.get(e.pointerId), b = [e.clientX, e.clientY]; pts.set(e.pointerId, b); if (sw && Math.abs(b[0] - sw.x) > 12) rail.dragged = true;
      const dx = sw ? b[0] - sw.x : 0; if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(b[1] - sw.y) * 1.5) { sw = null; step(dx < 0 ? 1 : -1); return; }
      if (el !== stage) return; const o = [...pts].find(([id]) => id !== e.pointerId)?.[1];
      if (o) { const p = [a[0] - o[0], a[1] - o[1]], q = [b[0] - o[0], b[1] - o[1]], k = Math.hypot(...q) / Math.max(20, Math.hypot(...p)); if (run?.manual) run.manual.r += Math.atan2(q[1], q[0]) - Math.atan2(p[1], p[0]); setSize(size * k); }
      else if (run?.manual && (!sw || e.timeStamp - sw.t > 220)) { run.manual.x += b[0] - a[0]; run.manual.y += b[1] - a[1]; sw = null; }
    });
    const up = e => { pts.delete(e.pointerId); sw = null; setTimeout(() => { rail.dragged = false; }, 60); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  swipe(stage); swipe(rail);
  dlg.addEventListener('keydown', e => { if (e.target.matches('input') || photo) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  function setSize(v) { size = clamp(v, 0.7, 1.45); sizeIn.value = Math.round(size * 100); }
  sizeIn.addEventListener('input', () => setSize(sizeIn.value / 100));

  /* ---------- 訊息 ---------- */
  const ICON = { cam: '<path d="M4 8h3.500l1.800-2.500h5.400L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.500" r="3.500"/>', net: '<path d="M12 4v10M8 10l4 4 4-4M5 19h14"/>' };
  function tell(title, lines, acts, icon = 'cam') {
    panel.innerHTML = ''; const i = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); i.setAttribute('viewBox', '0 0 24 24'); i.setAttribute('aria-hidden', 'true'); i.innerHTML = ICON[icon]; const h = document.createElement('h3'); h.textContent = title; panel.append(i, h);
    lines.filter(Boolean).forEach(t => { const p = document.createElement('p'); p.textContent = t; panel.append(p); }); const d = document.createElement('div');
    acts.filter(Boolean).forEach(([t, fn, main]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (main) b.className = 'main'; b.addEventListener('click', fn); d.append(b); }); panel.append(d); panel.hidden = false; guide.classList.remove('on');
  }
  const quiet = () => { panel.hidden = true; };
  const outside = () => (IN_LINE ? ['用瀏覽器開啟', () => { const u = new URL(location.href); u.searchParams.set('openExternalBrowser', '1'); u.hash = 'socks'; location.href = u; }] : null);
  const inApp = IN_IG ? '在這裡打不開相機時，請按右上角「⋯」，選「在瀏覽器開啟」。' : IN_LINE ? 'LINE 裡打不開相機時，請改用手機的瀏覽器開啟。' : '';
  const pick = ['改用手機裡的照片', () => $('.ar2-file').click()];
  const ERR = {
    NotAllowedError: ['還沒有允許使用相機', IOS ? '請到 iPhone 的「設定」→「App」→ 你用的瀏覽器 →「相機」，改成「允許」，再按重新嘗試。' : '請按網址列左邊的圖示，把「相機」改成「允許」，再按重新嘗試。'],
    NotFoundError: ['找不到相機', '這個裝置沒有可以用的相機。'], NotReadableError: ['相機正在被別的程式使用', '請先關掉其他正在用相機的 App，再按重新嘗試。'], AbortError: ['相機中斷了', '請再試一次。'],
    unsupported: ['這個瀏覽器不能使用相機', IOS ? '請用 Safari 開啟這個頁面。' : '請用 Chrome 開啟這個頁面。'], slow: ['等不到相機', '如果畫面上有跳出詢問視窗，請按「允許」。'],
  };
  const fail = e => { if (DEBUG) console.error('相機', e?.name, e?.message || e); const m = ERR[e?.name] || ERR[e] || ERR[e?.message] || ['相機沒有開啟', '請再試一次。']; tell(m[0], [m[1], inApp], [['重新嘗試', () => start(), true], outside(), pick]); };

  /* ---------- 相機 ---------- */
  async function camera(mine) {
    if (!navigator.mediaDevices?.getUserMedia) throw 'unsupported';
    const ask = c => navigator.mediaDevices.getUserMedia({ audio: false, video: c }), size = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }; let late = false;
    const open = (async () => { let s; try { s = await ask({ facingMode: { ideal: 'environment' }, ...size }); } catch (e) { if (e.name !== 'OverconstrainedError' && e.name !== 'NotFoundError') throw e; s = await ask(true); } if (late || mine !== life) { s.getTracks().forEach(t => t.stop()); throw 'AbortError'; } return s; })();
    const slow = setTimeout(() => { if (mine === life && panel.hidden) tell('請允許使用相機', ['畫面上跳出詢問時，請按「允許」。', inApp], [['重新嘗試', () => start(), true], outside(), pick]); }, 7000);
    const limit = new Promise((_, no) => setTimeout(() => { late = true; no('slow'); }, 45000));
    try { return await Promise.race([open, limit]); } finally { clearTimeout(slow); }
  }
  const halt = s => s?.getTracks().forEach(t => { t.onended = null; t.stop(); });

  /* 認腳模型只有一份：關閉後留 15 秒，馬上再開不用重新準備；超過就釋放記憶體。相機則是關閉時立刻停止 */
  let brain = null, cleaned = Promise.resolve(), idle = 0;
  function wake(onProgress) { clearTimeout(idle); if (!brain) { const b = brain = { on: null }; b.p = cleaned.then(() => loadBrain(BASE + 'footnet.bin' + VER, p => b.on?.(p))); b.p.then(n => { n.onlost = () => { if (brain !== b) return; b.busy = null; rest(true); if (run) start(run.fake); }; }, () => { if (brain === b) brain = null; }); /* 手機收回顯示記憶體時整個重來 */ } brain.on = onProgress; return brain.p; }
  function rest(now) { clearTimeout(idle); const go = () => { const b = brain; brain = null; if (b) cleaned = b.p.then(n => Promise.resolve(b.busy).catch(() => {}).then(() => n.free())).catch(() => {}); }; if (now) go(); else idle = setTimeout(go, 15000); }
  addEventListener('pagehide', () => { if (dlg.open) dlg.close(); rest(true); });

  /* ---------- 主流程 ---------- */
  async function start(source) {
    stop(); const mine = ++life; quiet(); closeShot(); $('.ar2-manual').setAttribute('aria-pressed', 'false'); dlg.classList.add('loading'); prog.hidden = false; prog.style.setProperty('--p', 0.03);
    const old = $('.ar2-canvas'), cv = old.cloneNode(false); old.replaceWith(cv);   // 每次都用新的畫布：上一次的顯示卡資源已經放掉，不能再用
    const st = { stream: null, net: null, D: null, T: null, manual: null, raf: 0, dead: false, offs: [] }; run = dlg.ar2 = st; const gone = () => mine !== life || st.dead;
    const assets = Promise.all([wake(p => { if (!gone()) prog.style.setProperty('--p', 0.05 + p * 0.9); }).then(n => { st.net = n; }, e => { st.noNet = e; }), makeDrawer(cv, BASE, PIC, VER).then(d => { if (gone()) { d.free(); throw 'gone'; } st.D = d; })]); assets.catch(() => {});
    try {
      if (source) { st.fake = source; } else { st.stream = await camera(mine); if (gone()) { halt(st.stream); return; } video.srcObject = st.stream; st.stream.getVideoTracks()[0].onended = () => { if (!gone() && !document.hidden) start(); }; await video.play(); }
    } catch (e) { if (mine === life && e !== 'AbortError') { dlg.classList.remove('loading'); prog.hidden = true; fail(e); } return; }
    if (gone()) return; quiet(); dlg.classList.add('live');
    try { await assets; } catch (e) { if (gone()) return; dlg.classList.remove('loading'); prog.hidden = true; if (e === 'gone') return; tell(String(e?.message).includes('webgl') ? '這個裝置畫不出 3D 襪子' : '襪子沒有下載完成', [String(e?.message).includes('webgl') ? '請更新瀏覽器，或換一支手機試試。' : '請確認網路連線，再試一次。'], [['重新嘗試', () => start(source), true]], 'net'); return; }
    if (gone()) return; dlg.classList.remove('loading'); prog.hidden = true;
    if (st.noNet) { tell('認腳功能沒有載入', ['可能是網路不穩。也可以先用手動的方式試穿。'], [['重新嘗試', () => start(source), true], ['手動試穿', () => { quiet(); manual(true); }]], 'net'); }
    loop(st, gone);
  }
  function stop() {
    life++; const s = run; run = null; if (!s) return; s.dead = true; cancelAnimationFrame(s.raf); if (s.vf) video.cancelVideoFrameCallback?.(s.vf); s.offs.forEach(f => f()); halt(s.stream); video.pause(); video.srcObject = null; if (s.fake?.tagName === 'VIDEO') { s.fake.pause(); URL.revokeObjectURL(s.fake.src); }
    if (brain) brain.busy = s.busy; rest(); dlg.classList.remove('live', 'ready', 'found', 'loading'); guide.classList.remove('on');
    s.D?.free();
  }
  function manual(on) { if (!run) return; run.manual = on ? { x: 0, y: 0, r: 0 } : null; $('.ar2-manual').setAttribute('aria-pressed', String(on)); }

  function loop(st, gone) {
    const { net, D } = st, cv = D.gl.canvas, pipe = net ? makePipe(net, D.kp, D.knee) : null, T = st.T = pipe?.T, src = () => st.fake || video;
    let pending = null, lastT = 0, drawT = 0, lostAt = performance.now(), dpr = Math.min(devicePixelRatio || 1, 2), slowN = 0;
    const S = st.stat = { ms: 0, run: 0, draw: 0, n: 0, r: 0, at: performance.now(), fps: 0, rps: 0, e2e: 0, flow: 0, self: 0 }, tone = { e: 1, c: [1, 1, 1] }; let fade = null, lock = true;
    st.swapTo = (a, b) => { fade = { from: a, to: b, t: performance.now() }; };
    const dims = () => { const s = src(); return [s.videoWidth || s.naturalWidth || s.width, s.videoHeight || s.naturalHeight || s.height]; };
    const resize = () => { const r = stage.getBoundingClientRect(), w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }; const ro = new ResizeObserver(resize); ro.observe(stage); st.offs.push(() => ro.disconnect());
    const visible = (w, h) => { const k = Math.max(cv.width / w, cv.height / h), a = cv.width / k, b = cv.height / k; return [(w - a) / 2, (h - b) / 2, a, b]; };
    let vw = 0, vh = 0;
    async function infer(t) {
      const t0 = performance.now(), j = pipe.job(t), r = await net.run(j.px); if (gone()) return; const ms = performance.now() - t0, keep = j.px; S.run += (ms - S.run) * (S.r < 4 ? 0.5 : 0.1); S.r++; pipe.apply(j, r, lock);
      const Y = T.info.Y, k = S.r < 4 ? 1 : 0.12; tone.e += (clamp(0.34 + 1.4 * Y, 0.3, 1.06) - tone.e) * k; let a = 0, b = 0, g = 0; for (let i = 0; i < keep.length; i += 64) { a += keep[i]; g += keep[i + 1]; b += keep[i + 2]; } const s = (a + b + g) / 3 || 1; tone.c = tone.c.map((v, i) => v + (1 + (clamp([a, g, b][i] / s, 0.7, 1.35) - 1) * 0.32 - v) * k);
    }
    /* 手動：兩隻襪子放在畫面上，用手指移動、縮放、旋轉 */
    const solver = T ? T.solver : makeSolver(D.kp, D.knee), qm = (A, B) => [A[3] * B[0] + A[0] * B[3] + A[1] * B[2] - A[2] * B[1], A[3] * B[1] - A[0] * B[2] + A[1] * B[3] + A[2] * B[0], A[3] * B[2] + A[0] * B[1] - A[1] * B[0] + A[2] * B[3], A[3] * B[3] - A[0] * B[0] - A[1] * B[1] - A[2] * B[2]];
    const placed = a => {
      const k = Math.max(cv.clientWidth / vw, cv.clientHeight / vh) * focalOf(vw, vh), z = 0.78, h = Math.SQRT1_2, c = Math.cos(-a.r), d = Math.sin(-a.r);
      const Q = qm([0, 0, Math.sin(-a.r / 2), Math.cos(a.r / 2)], qm([Math.sin(0.36), 0, 0, Math.cos(0.36)], [0, h, h, 0]));   // 從上往下看、腳尖朝畫面上方
      return [1, -1].map(s => { const x = -s * 0.075, y = -0.06; return { side: s, alpha: 1, S: solver.make(Q, [x * c - y * d + a.x / k * z, x * d + y * c - a.y / k * z, -z], 0.05, 0) }; });
    };
    function render(now) {
      const dt = Math.min(0.1, (now - drawT) / 1000); drawT = now; const t0 = performance.now(); let mix = 1, from = cur; if (fade) { mix = clamp((now - fade.t) / (still() ? 1 : 220), 0, 1); from = fade.from; if (mix >= 1) fade = null; else mix = mix * mix * (3 - 2 * mix); }
      let list = []; if (st.manual) { list = placed(st.manual); } else if (T) { T.fade(dt); list = T.feet().filter(f => f.S && f.alpha > 0.01 && f.F).map(f => { const o = { side: f.side, S: f.S, alpha: f.alpha, snap: f.snap, F: f.F }; f.snap = false; return o; }); }
      D.draw(list, { kind: cur, from, mix, foc: focalOf(vw, vh), size, e: st.manual ? 1 : tone.e, cast: tone.c, clip: !st.manual });
      const found = st.manual || (T && T.feet().some(f => f.on && f.alpha > 0.3)); if (found) lostAt = now; const show = !found && now - lostAt > 500 && panel.hidden; guide.classList.toggle('on', !!show); dlg.classList.toggle('found', !!found);
      guide.classList.toggle('long', now - lostAt > 9000); S.draw += (performance.now() - t0 - S.draw) * 0.1; S.n++;
      if (now - S.at > 1000) { S.fps = S.n * 1000 / (now - S.at); S.rps = (S.r - (S.r0 || 0)) * 1000 / (now - S.at); S.r0 = S.r; S.n = 0; S.at = now; /* 模型夠快：畫面和襪子用同一格；比較慢：中間用光流補 */ if (net) S.lock = lock = S.run + S.self < (lock ? 48 : 38);
        /* 太慢就降低畫布解析度 */ if (S.fps < 22 && ++slowN >= 3 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); slowN = 0; resize(); } else if (S.fps >= 22) slowN = 0; }
      if (!st.shown) { st.shown = true; dlg.classList.add('ready'); }
      if (DEBUG) debug(st, { T, crop: pipe?.crop, vw, vh, lock, dpr, cv });
    }
    st.redraw = () => render(performance.now());
    /* 一次只處理一格；處理期間又來新畫面，做完馬上接最新的那一格 */
    let work = false, again = false, hold = false;
    async function onFrame() {
      if (gone()) return; next(); if (work) { again = true; return; } work = true; try { do { again = false; await step(); } while (again && !gone()); } catch (e) { S.error = String(e); } work = false;
    }
    async function step() {
      if (document.hidden || photo || hold) return; if (D.lost) { start(st.fake); return; } if (st.fake ? false : video.readyState < 2) return;
      const [w, h] = dims(); if (!w) return; const seen = performance.now();
      vw = w; vh = h; if (!net || st.manual) { D.frame(src(), w, h); render(seen); return; }
      D.frame(src(), w, h); await pipe.grab(D, w, h, visible(w, h)); if (gone()) return;
      const t0 = performance.now(); pipe.follow(); S.flow += (performance.now() - t0 - S.flow) * 0.1;   // 先用光流把腳推到這一格的位置，再由模型修正
      let out = 0; if (lock) { const t1 = performance.now(); pending = infer(seen); st.busy = pending; try { await pending; } catch (e) { S.error = String(e); } pending = null; out = Math.min(S.run, performance.now() - t1); if (gone()) return; }
      else if (!pending) { pending = infer(seen).catch(e => { S.error = String(e); }).then(() => { pending = null; }); st.busy = pending; }
      render(performance.now()); const all = performance.now() - seen; S.e2e += (all - S.e2e) * 0.1; S.self += (all - out - S.self) * 0.1;
    }
    const byVideo = !st.fake && 'requestVideoFrameCallback' in HTMLVideoElement.prototype; let beat = 0;
    const next = () => { if (gone()) return; if (byVideo) { st.vf = video.requestVideoFrameCallback(n => { beat = performance.now(); onFrame(n); }); } else st.raf = requestAnimationFrame(onFrame); };
    /* 有些瀏覽器的影片事件會停掉：超過 1 秒沒有新畫面就改用一般的重畫 */
    if (byVideo) { const id = setInterval(() => { if (!document.hidden && !photo && performance.now() - beat > 1000 && !pending) onFrame(performance.now()); }, 1000); st.offs.push(() => clearInterval(id)); }
    const back = async () => { if (document.hidden || gone() || st.fake) return; const t = st.stream?.getVideoTracks()[0]; if (!t || t.readyState === 'ended') { start(); return; } T?.reset(); pipe?.still(); try { await video.play(); } catch { /* 等使用者再點一下 */ } setTimeout(() => { if (!gone() && !document.hidden && t.muted) start(); }, 2500); }; document.addEventListener('visibilitychange', back); st.offs.push(() => document.removeEventListener('visibilitychange', back));
    /* 拍照：同一格畫面、同一個姿勢，用比較高的解析度重畫一次 */
    st.take = async () => { hold = true; while (work) await new Promise(r => setTimeout(r, 4)); hold = false; const w = cv.width, h = cv.height, k = clamp(Math.max(1080 / w, 1920 / h), 1, 3); cv.width = Math.round(w * k); cv.height = Math.round(h * k); const g = guide.classList.contains('on'); render(performance.now()); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); cv.width = w; cv.height = h; render(performance.now()); guide.classList.toggle('on', g); return c; };
    st.swap = (a, b) => st.swapTo(a, b); resize(); next();
  }

  /* ---------- 拍照、紀念版、分享 ---------- */
  const shotImg = shot.querySelector('img'), tabs = [...shot.querySelectorAll('[data-v]')]; let urls = [];
  const blob = c => new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('blob'))), 'image/jpeg', 0.92));
  let snapping = false;
  async function snap() {
    if (!run?.take || photo || snapping || !dlg.classList.contains('ready')) return; snapping = true; let c; try { c = await run.take(); } finally { snapping = false; } if (!run) return; navigator.vibrate?.(20); if (!still()) { const f = $('.ar2-flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
    photo = { kind: cur, v: 'plain' }; shot.hidden = false; dlg.classList.add('shot'); const me = photo; const memo = await memory(c); const [a, b] = await Promise.all([blob(c), blob(memo)]); if (photo !== me) return;
    photo.files = { plain: new File([a], `中壢教會紀念襪-${KINDS[me.kind].name}.jpg`, { type: 'image/jpeg' }), memo: new File([b], `中壢教會140週年-${KINDS[me.kind].name}.jpg`, { type: 'image/jpeg' }) }; urls = [URL.createObjectURL(a), URL.createObjectURL(b)]; view('plain'); shot.querySelector('.ar2-share').focus();
  }
  function view(v) { if (!photo?.files) return; photo.v = v; tabs.forEach(t => t.setAttribute('aria-pressed', String(t.dataset.v === v))); shotImg.src = urls[v === 'memo' ? 1 : 0]; shotImg.alt = v === 'memo' ? '140 週年紀念版照片' : '試穿照片'; }
  tabs.forEach(t => t.addEventListener('click', () => view(t.dataset.v)));
  async function memory(c) {
    const W = 1080, H = 1920, o = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d'), k = Math.max(W / c.width, H / c.height); x.drawImage(c, (W - c.width * k) / 2, (H - c.height * k) / 2, c.width * k, c.height * k);
    const g = x.createLinearGradient(0, H - 620, 0, H); g.addColorStop(0, 'rgba(27,16,8,0)'); g.addColorStop(0.55, 'rgba(27,16,8,.5)'); g.addColorStop(1, 'rgba(27,16,8,.82)'); x.fillStyle = g; x.fillRect(0, H - 620, W, 620);
    const font = getComputedStyle(document.body).fontFamily || 'sans-serif'; try { await document.fonts.ready; } catch { /* 用系統字 */ } x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; const L = 72;
    const put = (t, size, weight, y, color = '#fff', sp = '0px') => { x.font = `${weight} ${size}px ${font}`; x.fillStyle = color; if ('letterSpacing' in x) x.letterSpacing = sp; x.fillText(t, L, y); }; x.fillStyle = '#ffb36b'; x.fillRect(L, H - 372, 64, 8);
    put('福音的腳蹤', 76, 900, H - 270, '#fff', '6px'); put('中壢長老教會', 40, 800, H - 196, '#fff', '2px'); put('ChungLi Presbyterian Church', 29, 500, H - 150, 'rgba(255,255,255,.88)'); put('1886－2026　140th Anniversary', 29, 700, H - 100, '#ffd2a3', '1px'); return o;
  }
  function closeShot() { if (!photo) return; photo = null; shot.hidden = true; dlg.classList.remove('shot'); urls.forEach(u => URL.revokeObjectURL(u)); urls = []; shotImg.removeAttribute('src'); }
  shot.querySelector('.ar2-again').addEventListener('click', closeShot);
  const save = () => { const f = photo?.files?.[photo.v]; if (!f) return; const a = document.createElement('a'); a.href = urls[photo.v === 'memo' ? 1 : 0]; a.download = f.name; document.body.append(a); a.click(); a.remove(); if (IOS || IN_LINE || IN_IG) note('沒有自動儲存時，長按照片也可以存'); };
  shot.querySelector('.ar2-save').addEventListener('click', save);
  shot.querySelector('.ar2-share').addEventListener('click', async () => { const f = photo?.files?.[photo.v]; if (!f) return; if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: '140 週年紀念襪', text: `${KINDS[photo.kind].name}｜中壢長老教會 140 週年紀念襪` }); } catch (e) { if (e.name !== 'AbortError') save(); } } else save(); });
  shot.querySelector('.ar2-shop').addEventListener('click', () => { const k = photo?.kind || cur; dlg.close(); document.querySelector(`[data-sock="${k}"]`)?.click(); document.getElementById('socks')?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' }); });
  let nt = 0; function note(t) { const n = $('.ar2-note'); n.textContent = t; n.hidden = false; clearTimeout(nt); nt = setTimeout(() => { n.hidden = true; }, 3200); }

  /* ---------- 說明、進階調整、檔案 ---------- */
  const sheet = (el, on) => { [help, more].forEach(s => { s.hidden = s !== el || !on; }); };
  $('.ar2-q').addEventListener('click', () => sheet(help, help.hidden)); $('.ar2-adj').addEventListener('click', () => sheet(more, more.hidden)); dlg.querySelectorAll('.ar2-ok').forEach(b => b.addEventListener('click', () => sheet(null, false))); stage.addEventListener('pointerdown', () => sheet(null, false));
  $('.ar2-manual').addEventListener('click', () => manual(!run?.manual)); $('.ar2-reset').addEventListener('click', () => { setSize(1); if (run?.manual) run.manual = { x: 0, y: 0, r: 0 }; });
  $('.ar2-file').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f); if (f.type.startsWith('video')) { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = u; await v.play(); start(v); } else { const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); start(c); } });
  $('.ar2-x').addEventListener('click', () => dlg.close()); dlg.addEventListener('cancel', e => { if (photo) { e.preventDefault(); closeShot(); } else if (!help.hidden || !more.hidden) { e.preventDefault(); sheet(null, false); } });
  dlg.addEventListener('close', () => { if (dlg.open) return;   /* 關掉又馬上打開：新的那次已經在跑 */ stop(); closeShot(); quiet(); sheet(null, false); pts.clear(); document.documentElement.classList.remove('ar2-on'); btn.focus({ preventScroll: true }); });
  btn.addEventListener('click', () => { const k = document.querySelector('[data-sock][aria-pressed="true"]')?.dataset.sock; if (k) cur = k; paintRail(); setSize(1); document.documentElement.classList.add('ar2-on'); dlg.showModal(); start(); });
  btn.hidden = false; paintRail();

  /* ---------- 除錯（?debugAR=1） ---------- */
  let dc = null, dx = null, dt = null;
  function debug(st, { T, crop, vw, vh, lock, dpr, cv }) {
    if (!dc) { dc = document.createElement('canvas'); dc.className = 'ar2-dbg'; dt = document.createElement('pre'); dt.className = 'ar2-dbgt'; const b = document.createElement('button'); b.type = 'button'; b.className = 'ar2-dbgb'; b.textContent = '載入測試影片／照片'; b.addEventListener('click', () => $('.ar2-file').click()); stage.append(dc, dt, b); dx = dc.getContext('2d'); }
    const w = dc.width = stage.clientWidth, h = dc.height = stage.clientHeight, k = Math.max(w / vw, h / vh), X = x => (x - vw / 2) * k + w / 2, Y = y => (y - vh / 2) * k + h / 2, foc = focalOf(vw, vh), S = st.stat; dx.lineWidth = 2; dx.font = '12px monospace';
    if (crop) { dx.strokeStyle = '#ffffff66'; dx.strokeRect(X(crop[0]), Y(crop[1]), crop[2] * k, crop[3] * k); } const rows = [];
    for (const f of T ? T.feet() : []) { const L = f.side > 0, c = L ? '#ff5a5a' : '#4dff7c'; rows.push(`${L ? '左腳' : '右腳'} ${f.on ? '#' + f.id : '—'} 信心 ${f.conf.toFixed(2)} ${f.S ? `誤差 ${(f.S.err * 1000).toFixed(0)}mm 遠 ${(-f.S.t[2] * 100).toFixed(0)}cm 小腿 ${(f.S.flex * 57.3).toFixed(0)}°/${(f.S.side * 57.3).toFixed(0)}°` : ''}${f.miss ? ` 遺失 ${f.miss.toFixed(1)}s` : ''}`); if (!f.pts || !f.on) continue;
      dx.strokeStyle = dx.fillStyle = c; const xs = f.pts.slice(0, 9).map(p => X(p[0])), ys = f.pts.slice(0, 9).map(p => Y(p[1])); dx.strokeRect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); dx.fillText(`${L ? '左' : '右'} #${f.id} ${f.conf.toFixed(2)}`, Math.min(...xs), Math.min(...ys) - 6); f.pts.forEach((p, i) => { dx.globalAlpha = clamp(p[2] * 2, 0.25, 1); dx.beginPath(); dx.arc(X(p[0]), Y(p[1]), i > 8 ? 5 : 4, 0, 7); dx.fill(); }); dx.globalAlpha = 1;
      const F = f.F; if (F) { const ch = L ? 0 : 1; dx.globalAlpha = 0.7; for (let y = 1; y < F.h - 1; y++) for (let x = 1; x < F.w - 1; x++) { const o = (y * F.w + x) * 4 + ch; if (F.m[o] > 127 && (F.m[o - 4] < 128 || F.m[o + 4] < 128 || F.m[o - F.w * 4] < 128 || F.m[o + F.w * 4] < 128)) dx.fillRect(X(F.crop[0] + x / F.w * F.crop[2]), Y(F.crop[1] + y / F.h * F.crop[3]), 2, 2); } dx.globalAlpha = 1; }
      if (f.S) { const P = (x, y, z) => { const R = f.S.R, t = f.S.t, q = -(R[6] * x + R[7] * y + R[8] * z + t[2]); return [X((R[0] * x + R[1] * y + R[2] * z + t[0]) / q * foc + vw / 2), Y(vh / 2 - (R[3] * x + R[4] * y + R[5] * z + t[1]) / q * foc)]; }, o = P(0, 0, 0); [['#f00', .08, 0, 0], ['#0f0', 0, .08, 0], ['#39f', 0, 0, .16]].forEach(([c2, x, y, z]) => { const e = P(x, y, z); dx.strokeStyle = c2; dx.beginPath(); dx.moveTo(...o); dx.lineTo(...e); dx.stroke(); }); } }
    dt.textContent = [`畫面 ${S.fps.toFixed(0)} FPS　辨識 ${S.rps.toFixed(0)} FPS（${S.run.toFixed(0)}ms）`, `畫襪子 ${S.draw.toFixed(1)}ms　光流 ${S.flow.toFixed(1)}ms　延遲 ${S.e2e.toFixed(0)}ms　${lock ? '同格' : '光流'}模式`, `相機 ${vw}×${vh}　畫布 ${cv.width}×${cv.height}（${dpr}x）`, `狀態 ${st.manual ? '手動' : T?.feet().some(f => f.on) ? '追蹤中' : '找腳中'}${S.error ? ' 錯誤 ' + S.error : ''}`, ...rows].join('\n'); window.__ar = { st, T, crop, POINTS };
  }
}
