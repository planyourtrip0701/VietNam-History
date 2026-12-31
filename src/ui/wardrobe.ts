import * as THREE from 'three';
import type { App } from '../app/app.ts';
import { persist, save } from '../core/store.ts';
import { Character, OUTFITS } from '../world/character.ts';
import { dialog, el } from './dom.ts';

const WEARABLE = OUTFITS.filter((o) => !o.npc), portraits = new Map<string, string>();
/** Chụp chân dung từng bộ trang phục một lần, bằng chính nhân vật trong cảnh. */
function takePortraits(r: THREE.WebGLRenderer) {
  if (portraits.size) return;
  const w = 240, h = 320, rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, w / h, 0.1, 20), sun = new THREE.DirectionalLight(0xfff0dc, 3); cam.position.set(0.9, 1.25, 4.4); cam.lookAt(0, 0.93, 0); sun.position.set(2, 3, 4); scene.add(sun, new THREE.HemisphereLight(0xe8f4ff, 0xb09a78, 2));
  const cv = document.createElement('canvas'), c = cv.getContext('2d')!, px = new Uint8Array(w * h * 4), old = r.toneMappingExposure; cv.width = w; cv.height = h; r.toneMappingExposure = 1;
  for (const o of WEARABLE) {
    const ch = new Character(o); ch.root.rotation.y = 0.12; for (let i = 0; i < 6; i++) ch.update(0.1, 0); scene.add(ch.root);
    r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, px); const im = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w * 4; x++) { const v = px[(h - 1 - y) * w * 4 + x]; im.data[y * w * 4 + x] = x % 4 === 3 ? v : 255 * Math.pow(v / 255, 1 / 2.2); }
    c.putImageData(im, 0, 0); portraits.set(o.id, cv.toDataURL()); scene.remove(ch.root); ch.dispose();
  }
  r.setRenderTarget(null); r.toneMappingExposure = old; rt.dispose();
}
export function openWardrobe(app: App) {
  takePortraits(app.renderer); const { body, close } = dialog('Trang phục Việt Nam'), now = app.world!.hero.outfit.id, box = el('input', ''), grid = el('div', 'wear');
  box.type = 'checkbox'; box.checked = save.localOutfit; box.onchange = () => { save.localOutfit = box.checked; persist(); };
  for (const o of WEARABLE) {
    const im = el('img', ''), b = el('button', '', im, el('span', '', o.name, el('small', '', o.region))); im.src = portraits.get(o.id)!; im.alt = ''; b.type = 'button'; b.title = o.note; b.setAttribute('aria-pressed', String(o.id === now));
    b.onclick = () => { save.outfit = o.id; save.localOutfit = false; persist(); app.world!.setOutfit(o.id); close(); }; grid.append(b);
  }
  body.append(el('label', 'chk', box, el('span', '', 'Tự đổi trang phục theo vùng khi đến nơi mới')), grid);
}
