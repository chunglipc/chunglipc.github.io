/* =========================================================
   新堂建築師模型載入（首頁 hero3d.js 與建堂頁 newchurch3d.js 共用）
   - models/nc-lite.dat：約 18 萬面、3.3 MB（手機、首頁、建堂頁先顯示）
   - models/nc-full.dat：約 61 萬面、10 MB（桌機建堂頁在背景補上高畫質）
   兩個都打亂過，只供網站瀏覽，直接下載打不開。

   載入後順手整理材質：
   - SketchUp 匯出時，很多不透明的貼圖（地毯、木頭、金屬、磚）被標成半透明。
     半透明物件要排序、不能擋住後面的東西，又慢又容易前後錯亂。
     這些改成不透明（alphaTest 保留鏤空效果）；真正的玻璃（透明度 < 1）維持半透明，而且不投影。
   - 解碼器（Draco）用完就釋放，不佔記憶體。
   ========================================================= */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export const DRACO_PATH = 'https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/libs/draco/gltf/';
export const MODEL_LITE = 'models/nc-lite.dat';
export const MODEL_FULL = 'models/nc-full.dat';

async function fetchPacked(url, onProgress) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`模型讀取失敗（${r.status}）`);
  const total = +r.headers.get('content-length') || 0, parts = [];
  let got = 0;
  for (const rd = r.body.getReader(); ;) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value); got += value.length;
    if (total) onProgress?.(Math.min(1, got / total));
  }
  const all = new Uint8Array(got);
  let o = 0;
  for (const p of parts) { all.set(p, o); o += p.length; }
  const w = new Uint32Array(all.buffer), n = (w[1] ^ w[0]) >>> 0;
  let x = (w[0] ^ 0x5A17C3E9) || 1;
  for (let i = 2; i < w.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; w[i] ^= x; }
  return all.buffer.slice(8, 8 + n);
}

export async function loadNewChurch(url = MODEL_LITE, onProgress, { anisotropy = 4 } = {}) {
  const draco = new DRACOLoader().setDecoderPath(DRACO_PATH);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  try {
    const g = url.endsWith('.dat')
      ? await loader.parseAsync(await fetchPacked(url, onProgress), '')
      : await loader.loadAsync(url, e => e.total && onProgress?.(e.loaded / e.total));
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      let glass = false;
      mats.forEach(m => {
        if (!m) return;
        m.side = THREE.DoubleSide;
        if (m.map) m.map.anisotropy = anisotropy;
        if (m.transparent && m.opacity >= 0.99) {   // 被誤標成半透明的不透明材質
          m.transparent = false; m.depthWrite = true;
          if (m.map) m.alphaTest = 0.5;
        }
        if (m.transparent) glass = true;
      });
      o.userData.glass = glass;
    });
    return g.scene;
  } finally {
    draco.dispose();
  }
}

/* 把模型從場景拿掉時釋放 GPU 記憶體 */
export function disposeTree(root) {
  root.traverse(o => {
    o.geometry?.dispose?.();
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    mats.forEach(m => { for (const k in m) if (m[k]?.isTexture) m[k].dispose(); m.dispose(); });
  });
}
