import * as THREE from 'three';
import { rng } from '../core/random.ts';

/**
 * Mặt tiền nhà Việt Nam vẽ thành ô lặp 4 gian × 4 tầng: cửa sổ khung nhôm, cửa cuốn, ban công, điều hoà, vệt ố.
 * Kênh alpha = chỗ là tường (nhận màu sơn của từng nhà); ảnh thứ hai chứa pháp tuyến và độ nhám.
 */
const cache = new Map<string, [THREE.Texture, THREE.Texture]>();
export function facade(kind: 'nha1' | 'nha2' | 'nha3'): [THREE.Texture, THREE.Texture] {
  const hit = cache.get(kind); if (hit) return hit; const S = 1024, B = S / 4, r = rng(kind.charCodeAt(3) * 77), mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d', { willReadFrequently: true })!; };
  const c = mk(), a = mk(), h = mk(), q = mk(); c.fillStyle = '#e8e6e0'; c.fillRect(0, 0, S, S); a.fillStyle = '#fff'; a.fillRect(0, 0, S, S); h.fillStyle = 'rgb(150,150,150)'; h.fillRect(0, 0, S, S); q.fillStyle = 'rgb(215,215,215)'; q.fillRect(0, 0, S, S);
  const put = (x: number, y: number, w: number, d: number, col: string, ht: number, ro: number, wall = 0) => { c.fillStyle = col; c.fillRect(x, y, w, d); a.fillStyle = wall ? '#fff' : '#000'; a.fillRect(x, y, w, d); h.fillStyle = `rgb(${ht},${ht},${ht})`; h.fillRect(x, y, w, d); q.fillStyle = `rgb(${ro},${ro},${ro})`; q.fillRect(x, y, w, d); };
  const glass = (x: number, y: number, w: number, d: number) => { put(x, y, w, d, '#3c4850', 60, 40); const g = c.createLinearGradient(x, y, x + w, y + d); g.addColorStop(0, 'rgba(170,190,205,.75)'); g.addColorStop(0.45, 'rgba(70,84,96,.35)'); g.addColorStop(0.5, 'rgba(130,150,165,.5)'); g.addColorStop(1, 'rgba(30,38,44,.6)'); c.fillStyle = g; c.fillRect(x, y, w, d); if (r() < 0.5) { c.fillStyle = `rgba(${200 + r() * 40},${190 + r() * 40},${170 + r() * 40},.55)`; c.fillRect(x, y, w * (0.25 + r() * 0.4), d); } };
  const win = (x: number, y: number, w: number, d: number, frame: string) => { put(x - 7, y - 7, w + 14, d + 16, '#d8d4ca', 185, 200, 1); put(x - 3, y - 3, w + 6, d + 6, frame, 90, 150); const n = w > 90 ? 3 : 2; for (let i = 0; i < n; i++) glass(x + (i * w) / n + 2, y + 2, w / n - 4, d - 4); put(x - 10, y + d + 8, w + 20, 6, '#cfcabf', 215, 210, 1); };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const x = i * B, y = (3 - j) * B; // j = 0 là tầng trệt
    if (kind === 'nha3') { for (const u of [18, 138]) { glass(x + u, y + 58, 100, 130); put(x + u + 49, y + 58, 3, 130, '#aab2b6', 120, 90); } put(x, y + B - 14, B, 14, '#c9c7c0', 185, 210, 1); continue; }
    if (j === 0) {
      const t = kind === 'nha1' ? (i % 2 ? 1 : 3) : i % 4; put(x, y + B - 22, B, 22, '#8d8478', 175, 220);
      if (t === 0) { put(x + 22, y + 62, 212, 172, '#8b9298', 90, 110); for (let k = 0; k < 21; k++) put(x + 22, y + 62 + k * 8.2, 212, 2, '#6a7177', 60, 130); put(x + 14, y + 26, 228, 34, ['#b03a2e', '#2d5f8a', '#d8d5cc'][i % 3], 205, 120); }
      else if (t === 1) { put(x + 64, y + 58, 128, 176, '#5b3f2b', 95, 130); for (const u of [0, 1]) for (const v of [0, 1, 2]) put(x + 72 + u * 60, y + 68 + v * 54, 50, 44, '#6e4d35', 75, 120); }
      else if (t === 2) { put(x + 20, y + 40, 216, 194, '#ced2d2', 100, 90); for (let k = 0; k < 4; k++) glass(x + 26 + k * 52, y + 46, 46, 184); }
      else { win(x + 28, y + 86, 74, 88, '#6b4a32'); put(x + 134, y + 58, 84, 176, '#6b4a32', 90, 130); put(x + 142, y + 66, 68, 78, '#7f5a3d', 75, 120); }
    } else {
      const bal = kind === 'nha2' && (i + j) % 3 !== 0; if (bal) { put(x + 40, y + 48, 176, 176, '#e4e0d6', 85, 160); for (let k = 0; k < 3; k++) glass(x + 46 + k * 57, y + 54, 51, 166); c.fillStyle = 'rgba(20,20,20,.28)'; c.fillRect(x + 40, y + 48, 176, 26); put(x + 12, y + 156, 232, 8, '#8f9498', 235, 90); for (let k = 0; k < 22; k++) put(x + 16 + k * 10.4, y + 160, 3, 78, k % 2 ? '#7d8286' : '#9a9fa2', 220, 90); put(x + 8, y + 236, 240, 16, '#d5d0c4', 245, 215, 1); c.fillStyle = 'rgba(20,20,20,.3)'; c.fillRect(x + 8, y + 252, 240, 4); }
      else { win(x + 34, y + 72, 84, 104, '#dfe2e2'); win(x + 146, y + 72, 78, 104, '#dfe2e2'); if (r() < 0.6) { put(x + 118, y + 196, 46, 32, '#dcdedd', 235, 130); c.strokeStyle = '#9aa0a2'; c.lineWidth = 2; c.beginPath(); c.arc(x + 134, y + 212, 11, 0, 7); c.stroke(); } }
      put(x, y + B - 6, B, 6, '#cfcabf', 190, 215, 1);
    }
  }
  // Vệt nước mưa và rêu mốc trên tường.
  for (let i = 0; i < 260; i++) { const x = r() * S, y = r() * S, l = 30 + r() * 190, g = c.createLinearGradient(0, y, 0, y + l), k = 0.05 + r() * 0.12; g.addColorStop(0, `rgba(58,54,44,${k})`); g.addColorStop(1, 'rgba(58,54,44,0)'); c.fillStyle = g; c.fillRect(x, y, 2 + r() * 14, l); }
  const ci = c.getImageData(0, 0, S, S), ai = a.getImageData(0, 0, S, S).data, hi = h.getImageData(0, 0, S, S).data, qi = q.getImageData(0, 0, S, S).data, rgba = new Uint8Array(S * S * 4), nr = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const s = (y * S + x) * 4, d = ((S - 1 - y) * S + x) * 4, H = (u: number, v: number) => hi[(((v + S) % S) * S + ((u + S) % S)) * 4], dx = (H(x - 1, y) - H(x + 1, y)) / 90, dy = (H(x, y + 1) - H(x, y - 1)) / 90, l = 1 / Math.hypot(dx, dy, 1), n = (r() - 0.5) * 9; for (let k = 0; k < 3; k++) rgba[d + k] = Math.max(0, Math.min(255, ci.data[s + k] + n)); rgba[d + 3] = ai[s]; nr[d] = 128 + dx * l * 127; nr[d + 1] = 128 + dy * l * 127; nr[d + 2] = qi[s]; nr[d + 3] = 255; }
  const tx = (p: Uint8Array, srgb: boolean) => { const t = new THREE.DataTexture(p, S, S, THREE.RGBAFormat); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
  const o: [THREE.Texture, THREE.Texture] = [tx(rgba, true), tx(nr, false)]; cache.set(kind, o); return o;
}
