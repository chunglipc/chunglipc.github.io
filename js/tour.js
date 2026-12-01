/* =========================================================
   舊堂 360° 參觀（Photo Sphere Viewer 5 + 虛擬導覽外掛）
   https://github.com/mistic100/Photo-Sphere-Viewer（MIT 授權）

   - 全景：media/pano/pXX.webp（桌機 4096×2048）、pXX-m.webp（手機 2048×1024）、縮圖 pXX-t.webp
   - 原始照片拍攝時轉了 90°，用 sphereCorrection.roll = -90° 校正
   - 房間之間的「走過去」箭頭：位置存在 js/tour-links.json
     網址加 ?edit 進入校正模式，可以用滑鼠把每個箭頭放到正確的門口
   - 回憶標記：在 MEMORIES 加上 { node, yaw, pitch, title, text }
   ========================================================= */
import { Viewer } from '@photo-sphere-viewer/core';
import { VirtualTourPlugin } from '@photo-sphere-viewer/virtual-tour-plugin';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { CompassPlugin } from '@photo-sphere-viewer/compass-plugin';
import { AutorotatePlugin } from '@photo-sphere-viewer/autorotate-plugin';
import { GyroscopePlugin } from '@photo-sphere-viewer/gyroscope-plugin';

const CORRECTION = { pan: 0, tilt: 0, roll: -Math.PI / 2 };
// 手機或省流量模式載入 2048 寬的版本（約 1/4 大小），桌機用 4096
const SMALL = matchMedia('(max-width: 900px)').matches || navigator.connection?.saveData;
const panoUrl = id => `media/pano/${id}${SMALL ? '-m' : ''}.webp`;

const PANOS = [
  ['p39', 'B1', '主日學', '中'], ['p40', 'B1', '主日學', '前'], ['p41', 'B1', '主日學', '後'], ['p42', 'B1', '樓梯口', ''],
  ['p01', '1F', '副堂', '中'], ['p02', '1F', '副堂', '前'], ['p03', '1F', '副堂', '後'],
  ['p04', '2.5F', '樓梯間', ''],
  ['p06', '3F', '304 教室', '中'], ['p07', '3F', '304 教室', '後'], ['p08', '3F', '305 教室', '中'], ['p09', '3F', '305 教室', '前'], ['p10', '3F', '305 教室', '後'],
  ['p11', '3F', '牧師辦公室', ''], ['p12', '3F', '牧師辦公室', '後'], ['p13', '3F', '樓梯口', ''],
  ['p05', '3.5F', '樓梯間', ''],
  ['p15', '4F', '401 教室', '中 1'], ['p16', '4F', '401 教室', '中 2'], ['p17', '4F', '401 教室', '前'], ['p18', '4F', '401 教室', '後'],
  ['p19', '4F', '403 教室', '中'], ['p20', '4F', '403 教室', '前'], ['p21', '4F', '403 教室', '後'],
  ['p22', '4F', '404 教室', '門口'], ['p23', '4F', '404 教室', '前'], ['p24', '4F', '404 教室', '後'], ['p25', '4F', '404 廁所', ''], ['p26', '4F', '樓梯口', ''],
  ['p14', '4.5F', '樓梯間', ''],
  ['p27', '5F', '五樓', '中 1'], ['p28', '5F', '五樓', '中 2'], ['p29', '5F', '五樓', '前 1'], ['p30', '5F', '五樓', '前 2'], ['p31', '5F', '五樓', '前 3'],
  ['p32', '5F', '五樓', '後 1'], ['p33', '5F', '五樓', '後 2'], ['p34', '5F', '五樓', '後 3'],
  ['p35', '5F', '樓梯口 1', ''], ['p36', '5F', '樓梯口 1', '旁'], ['p37', '5F', '樓梯口 2', ''],
  ['p38', '6F', '樓梯口', ''],
].map(([id, floor, room, pos]) => ({ id, floor, room, pos, label: room + (pos ? `・${pos}` : '') }));
const byId = Object.fromEntries(PANOS.map(p => [p.id, p]));
const FLOORS = [...new Set(PANOS.map(p => p.floor))];
const FLOOR_LABEL = { B1: '地下一樓', '1F': '一樓', '2.5F': '2–3 樓間', '3F': '三樓', '3.5F': '3–4 樓間', '4F': '四樓', '4.5F': '4–5 樓間', '5F': '五樓', '6F': '六樓' };

/* 回憶標記（範例：之後可請會友提供故事與老照片） */
const MEMORIES = [
  // { node: 'p01', yaw: 0.2, pitch: 0, title: '副堂的聖誕晚會', text: '每年聖誕節，主日學的孩子都在這裡表演。' },
];

/* ---------- 房間之間的連結 ---------- */
const STAIRS = ['p42', 'p01', 'p04', 'p13', 'p05', 'p26', 'p14', 'p37', 'p35', 'p38']; // 由下往上
function buildLinks() {
  const links = Object.fromEntries(PANOS.map(p => [p.id, new Set()]));
  const add = (a, b) => { if (a !== b) { links[a].add(b); links[b].add(a); } };
  // 同一間房間的各個位置互通
  const rooms = {};
  PANOS.forEach(p => (rooms[p.floor + p.room.replace(/ \d$/, '')] ||= []).push(p.id));
  Object.values(rooms).forEach(ids => ids.forEach(a => ids.forEach(b => add(a, b))));
  // 同一層：每間房間的第一個位置連到該層樓梯口
  FLOORS.forEach(f => {
    const stair = STAIRS.find(s => byId[s].floor === f);
    Object.values(rooms).filter(ids => byId[ids[0]].floor === f).forEach(ids => stair && add(ids[0], stair));
  });
  // 樓梯上下串起來
  STAIRS.forEach((s, i) => STAIRS[i + 1] && add(s, STAIRS[i + 1]));
  return Object.fromEntries(Object.entries(links).map(([k, v]) => [k, [...v]]));
}

async function loadPositions() {
  let saved = {};
  try { saved = await fetch('js/tour-links.json').then(r => r.ok ? r.json() : {}); } catch (_) {}
  try { Object.assign(saved, JSON.parse(localStorage.getItem('tour-links') || '{}')); } catch (_) {}
  return saved;
}

/* 箭頭預設位置：還沒校正前，平均分散在腳邊一圈 */
function defaultPos(i, n) { return { yaw: (i / n) * Math.PI * 2, pitch: -0.35 }; }

const root = document.querySelector('.tour');
const stage = root.querySelector('.tour-stage');
const editMode = new URLSearchParams(location.search).has('edit');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

(async () => {
  const graph = buildLinks();
  const positions = await loadPositions();

  const nodes = PANOS.map(p => ({
    id: p.id,
    panorama: panoUrl(p.id),
    thumbnail: `media/pano/${p.id}-t.webp`,
    name: `${p.floor} ${p.label}`,
    sphereCorrection: CORRECTION,
    links: graph[p.id].map((to, i, arr) => ({
      nodeId: to,
      position: positions[`${p.id}>${to}`] || defaultPos(i, arr.length),
    })),
    markers: MEMORIES.filter(m => m.node === p.id).map((m, i) => ({
      id: `${p.id}-m${i}`,
      position: { yaw: m.yaw, pitch: m.pitch },
      html: `<span class="memo-pin">♥</span>`,
      tooltip: { content: `<b>${m.title}</b><br>${m.text}`, position: 'top center' },
    })),
  }));

  const start = PANOS.find(p => '#' + p.id === location.hash)?.id || 'p01';

  const viewer = new Viewer({
    container: stage,
    navbar: false,
    loadingTxt: '全景載入中…',
    defaultZoomLvl: 30,
    sphereCorrection: CORRECTION,
    touchmoveTwoFingers: false,
    mousewheelCtrlKey: false,
    lang: { loadError: '全景載入失敗', twoFingers: '請用兩指移動', ctrlZoom: '按住 Ctrl 再捲動可縮放' },
    plugins: [
      [MarkersPlugin, {}],
      [CompassPlugin, { size: '90px', position: 'top right', navigation: true, coneColor: 'rgba(242,107,29,.35)', navigationColor: 'rgba(242,107,29,.6)' }],
      [AutorotatePlugin, { autostartDelay: reduce ? null : 4000, autostartOnIdle: !reduce, autorotateSpeed: '1rpm', autorotatePitch: 0 }],
      [GyroscopePlugin, { touchmove: true }],
      [VirtualTourPlugin, {
        positionMode: 'manual',
        renderMode: '3d',
        nodes,
        startNodeId: start,
        preload: (node, link) => !SMALL || byId[link.nodeId]?.floor === byId[node.id]?.floor, // 手機只預載同一層
        transitionOptions: { showLoader: false, speed: '20rpm', effect: 'fade', rotation: true },
        linksOnCompass: true,
        getLinkTooltip: (content, link) => byId[link.nodeId] ? `往 ${byId[link.nodeId].floor} ${byId[link.nodeId].label}` : '',
        arrowStyle: { color: 0xffffff, hoverColor: 0xf26b1d, outlineColor: 0x2e2622, scale: [0.6, 1.4] },
      }],
    ],
  });

  const tour = viewer.getPlugin(VirtualTourPlugin);
  const auto = viewer.getPlugin(AutorotatePlugin);
  const gyro = viewer.getPlugin(GyroscopePlugin);
  const go = id => tour.setCurrentNode(id);

  /* ---------- 自訂介面：樓層、同層位置、上一個／下一個 ---------- */
  const floorsEl = root.querySelector('.floors');
  const viewsEl = root.querySelector('.views');
  FLOORS.slice().reverse().forEach(f => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.floor = f;
    b.className = f.includes('.') ? 'mid' : '';
    b.innerHTML = `<b>${f}</b><span>${FLOOR_LABEL[f] || ''}</span>`;
    b.addEventListener('click', () => go(PANOS.find(p => p.floor === f).id));
    floorsEl.append(b);
  });

  let current = start;
  function renderUI(id) {
    current = id;
    const p = byId[id];
    root.querySelector('.tour-floor').textContent = p.floor;
    root.querySelector('.tour-room').textContent = p.label;
    floorsEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.floor === p.floor));
    viewsEl.innerHTML = '';
    PANOS.filter(x => x.floor === p.floor).forEach(x => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = x.id === id ? 'on' : '';
      b.innerHTML = `<canvas width="240" height="120"></canvas><span>${x.label}</span>`;
      thumb(x.id, b.querySelector('canvas'));
      b.addEventListener('click', () => go(x.id));
      viewsEl.append(b);
    });
    viewsEl.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    history.replaceState(null, '', location.search + '#' + id);
    if (editMode && editorReady) renderEditor();
  }
  let editorReady = false;
  tour.addEventListener('node-changed', ({ node }) => renderUI(node.id));
  renderUI(start);

  const step = d => { const i = PANOS.findIndex(p => p.id === current); go(PANOS[(i + d + PANOS.length) % PANOS.length].id); };
  root.querySelector('[data-act="prev"]').addEventListener('click', () => step(-1));
  root.querySelector('[data-act="next"]').addEventListener('click', () => step(1));
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });

  const autoBtn = root.querySelector('[data-act="auto"]');
  const syncAuto = () => autoBtn.classList.toggle('on', auto.isEnabled());
  autoBtn.addEventListener('click', () => { auto.toggle(); syncAuto(); });
  auto.addEventListener('autorotate', syncAuto);
  syncAuto();

  const gyroBtn = root.querySelector('[data-act="gyro"]');
  gyro.isSupported().then(ok => { if (ok) gyroBtn.hidden = false; });
  gyroBtn.addEventListener('click', async () => { await gyro.toggle(); gyroBtn.classList.toggle('on', gyro.isEnabled()); });

  root.querySelector('[data-act="full"]').addEventListener('click', () => viewer.toggleFullscreen());

  /* ---------- 校正模式（?edit）：點畫面放箭頭 ---------- */
  let picking = null;
  const edits = JSON.parse(localStorage.getItem('tour-links') || '{}');
  const editor = document.createElement('div');
  editor.className = 'tour-editor';
  if (editMode) { root.append(editor); editorReady = true; }

  function renderEditor() {
    const links = graph[current];
    editor.innerHTML = `<b>箭頭校正</b><small>選一個目的地，再點畫面上「門口」的位置</small>` +
      links.map(to => `<button type="button" data-to="${to}" class="${picking === to ? 'on' : ''}">→ ${byId[to].floor} ${byId[to].label}${edits[`${current}>${to}`] ? ' ✓' : ''}</button>`).join('') +
      `<button type="button" data-copy>複製全部設定（貼到 js/tour-links.json）</button>`;
    editor.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { picking = b.dataset.to; renderEditor(); });
    editor.querySelector('[data-copy]').onclick = async () => {
      await navigator.clipboard.writeText(JSON.stringify({ ...positions, ...edits }, null, 2));
      editor.querySelector('[data-copy]').textContent = '已複製 ✓';
    };
  }
  viewer.addEventListener('click', ({ data }) => {
    if (!editMode || !picking) return;
    const pos = { yaw: +data.yaw.toFixed(3), pitch: +data.pitch.toFixed(3) };
    edits[`${current}>${picking}`] = pos;
    localStorage.setItem('tour-links', JSON.stringify(edits));
    // 立即套用到目前節點
    const node = nodes.find(n => n.id === current);
    node.links.find(l => l.nodeId === picking).position = pos;
    tour.updateNode({ id: current, links: node.links });
    picking = null;
    renderEditor();
  });

  if (editMode) renderEditor();
  root.classList.add('is-ready');
})();

/* 縮圖：從原始全景中間取一條「水平視線」的帶狀區域，轉正後畫成橫幅 */
function thumb(id, cv) {
  const im = new Image();
  im.onload = () => {
    const g = cv.getContext('2d');
    g.save();
    g.translate(0, cv.height);
    g.rotate(-Math.PI / 2);
    g.drawImage(im, im.width * 0.375, 0, im.width * 0.25, im.height, 0, 0, cv.height, cv.width);
    g.restore();
  };
  im.src = `media/pano/${id}-t.webp`;
}
