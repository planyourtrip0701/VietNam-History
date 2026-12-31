import { DATA } from '../app/packs.ts';
import { SCAN_IDS, SCANS } from '../data/credits.ts';
import { button, el, iconButton, link } from './dom.ts';

/** Xoay, phóng to một bản quét 3D. Chỉ tải khi người xem bấm, và giải phóng bộ nhớ đồ hoạ khi rời trang. */
export function scanViewer(id: string, name: string): HTMLElement {
  const credit = SCANS[SCAN_IDS.indexOf(id)], box = el('div', 'viewer'), msg = el('p', 'vw-msg', 'Bản quét nặng vài MB, chỉ tải khi bạn mở.'), start = el('div', 'vw-start');
  const open = async () => {
    start.replaceChildren(el('p', 'vw-msg', 'Đang tải bản quét…'));
    try {
      const [THREE, { OrbitControls }, { loadScan, scanMesh }] = await Promise.all([import('three'), import('three/addons/controls/OrbitControls.js'), import('../world/scan.ts')]), d = await loadScan(DATA + 'scan/', id); if (!box.isConnected) return;
      const canvas = el('canvas', ''); canvas.setAttribute('aria-label', `Mô hình quét 3D: ${name}. Kéo để xoay, cuộn hoặc chụm để phóng to.`); canvas.tabIndex = 0;
      const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 0.01, 500), m = scanMesh({ s: { id, x: 0, y: 0, z: 0, r: 0, s: 1, w: 1, d: 1, solid: false }, d }), bounds = new THREE.Box3().setFromObject(m.g), mid = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3()).length();
      r.toneMapping = THREE.NeutralToneMapping; scene.add(m.g, new THREE.HemisphereLight(0xffffff, 0xb9a98a, 2.4)); const sun = new THREE.DirectionalLight(0xfff2dd, 2); sun.position.set(1, 2, 1.5); scene.add(sun);
      cam.near = size / 300; cam.far = size * 8; const c = new OrbitControls(cam, canvas), home = () => { cam.position.copy(mid).add(new THREE.Vector3(0.55, 0.35, 1).normalize().multiplyScalar(size * 1.15)); c.target.copy(mid); c.update(); }; c.enableDamping = true; c.minDistance = size * 0.12; c.maxDistance = size * 2.4; c.autoRotate = !matchMedia('(prefers-reduced-motion:reduce)').matches; c.autoRotateSpeed = 1.2; c.addEventListener('start', () => { c.autoRotate = false; }); home();
      const fit = () => { const w = box.clientWidth, h = box.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }, zoom = (k: number) => { cam.position.sub(c.target).multiplyScalar(k).add(c.target); c.autoRotate = false; };
      box.replaceChildren(canvas, el('div', 'vw-tools', iconButton('plus', 'Phóng to', () => zoom(0.8)), iconButton('minus', 'Thu nhỏ', () => zoom(1.25)), iconButton('rew', 'Về góc nhìn đầu', home))); fit(); const ro = new ResizeObserver(fit); ro.observe(box);
      r.setAnimationLoop(() => { if (!box.isConnected) { r.setAnimationLoop(null); ro.disconnect(); c.dispose(); m.dispose(); r.dispose(); r.forceContextLoss(); return; } c.update(); r.render(scene, cam); });
    } catch { start.replaceChildren(el('p', 'vw-msg', 'Chưa tải được bản quét. Kiểm tra mạng rồi thử lại.'), button('btn', 'Thử lại', () => void open())); }
  };
  start.append(button('btn red', 'Xem bản quét 3D', () => void open(), 'vase'), msg); box.append(start);
  return el('figure', 'vw', box, credit ? el('figcaption', '', 'Bản quét: ', link(credit[4], credit[1]), ` của ${credit[2]}, CC BY 4.0. Đã giảm lưới.`) : null);
}
