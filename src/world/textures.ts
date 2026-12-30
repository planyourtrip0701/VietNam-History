import * as THREE from 'three';
import { rng } from '../core/random.ts';

type Draw = (c: CanvasRenderingContext2D, s: number, r: () => number) => void;
const cache = new Map<string, THREE.CanvasTexture>();

export function canvasTex(key: string, size: number, draw: Draw, srgb = true): THREE.CanvasTexture {
  const hit = cache.get(key); if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  draw(cv.getContext('2d')!, size, rng(key.length * 7919 + key.charCodeAt(0)));
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t); return t;
}
const g = (v: number, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
const speck = (c: CanvasRenderingContext2D, s: number, r: () => number, n: number, lo: number, hi: number, a: number, m = 3) => { for (let i = 0; i < n; i++) { c.fillStyle = g(lo + r() * (hi - lo), a * r()); const q = 1 + r() * m; c.fillRect(r() * s, r() * s, q, q); } };
const blot = (c: CanvasRenderingContext2D, s: number, r: () => number, n: number, v: number, a: number, m: number) => { for (let i = 0; i < n; i++) { const x = r() * s, y = r() * s, q = m * (0.4 + r()); for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { const gr = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); gr.addColorStop(0, g(v, a)); gr.addColorStop(1, g(v, 0)); c.fillStyle = gr; c.fillRect(x + dx - q, y + dy - q, q * 2, q * 2); } } };

/** Texture xám nhân với vertex color. */
export const DRAW: Record<string, Draw> = {
  plaster: (c, s, r) => { c.fillStyle = g(238); c.fillRect(0, 0, s, s); blot(c, s, r, 26, 175, 0.16, s * 0.2); blot(c, s, r, 20, 255, 0.3, s * 0.15); speck(c, s, r, 3000, 190, 255, 0.25, 2); c.strokeStyle = g(150, 0.18); for (let i = 0; i < 5; i++) { c.beginPath(); let x = r() * s, y = r() * s; c.moveTo(x, y); for (let j = 0; j < 8; j++) c.lineTo((x += (r() - 0.5) * 40), (y += r() * 26)); c.stroke(); } },
  brick: (c, s, r) => { c.fillStyle = g(150); c.fillRect(0, 0, s, s); const n = 16, m = 6, h = s / n, w = s / m; for (let j = 0; j < n; j++) for (let i = -1; i < m; i++) { const v = 195 + r() * 60; c.fillStyle = g(v); c.fillRect(i * w + (j % 2 ? w / 2 : 0) + 1.5, j * h + 1.5, w - 3, h - 3); } speck(c, s, r, 5000, 110, 255, 0.3, 3); blot(c, s, r, 12, 90, 0.2, s * 0.18); },
  stone: (c, s, r) => { c.fillStyle = g(168); c.fillRect(0, 0, s, s); const n = 6, h = s / n; for (let j = 0; j < n; j++) { let x = -r() * 60; while (x < s) { const w = s * (0.14 + r() * 0.16); c.fillStyle = g(205 + r() * 45); c.fillRect(x + 1.5, j * h + 1.5, w - 3, h - 3); x += w; } } speck(c, s, r, 9000, 130, 255, 0.35, 3); blot(c, s, r, 20, 110, 0.18, s * 0.15); },
  wood: (c, s, r) => { c.fillStyle = g(215); c.fillRect(0, 0, s, s); for (let i = 0; i < 260; i++) { const x = r() * s; c.strokeStyle = g(120 + r() * 135, 0.22); c.lineWidth = 0.6 + r() * 2.4; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + (r() - 0.5) * 12, s * 0.3, x + (r() - 0.5) * 12, s * 0.7, x, s); c.stroke(); } for (let i = 0; i < 4; i++) { c.fillStyle = g(90, 0.5); c.fillRect((i * s) / 4, 0, 1.6, s); } },
  tile: (c, s, r) => { c.fillStyle = g(95); c.fillRect(0, 0, s, s); const n = 8, m = 8, h = s / n, w = s / m; for (let j = n; j >= 0; j--) for (let i = -1; i <= m; i++) { const x = i * w + (j % 2 ? w / 2 : 0), y = j * h, v = 190 + r() * 60, gr = c.createLinearGradient(0, y - h * 0.2, 0, y + h * 1.1); gr.addColorStop(0, g(v * 0.62)); gr.addColorStop(1, g(v)); c.fillStyle = gr; c.beginPath(); c.moveTo(x + 1, y - h * 0.4); c.lineTo(x + w - 1, y - h * 0.4); c.lineTo(x + w - 1, y + h * 0.5); c.quadraticCurveTo(x + w / 2, y + h * 1.35, x + 1, y + h * 0.5); c.fill(); c.strokeStyle = g(60, 0.6); c.stroke(); } blot(c, s, r, 8, 70, 0.16, s * 0.2); },
  thatch: (c, s, r) => { c.fillStyle = g(165); c.fillRect(0, 0, s, s); for (let j = 0; j < 6; j++) { const y = (j * s) / 6; for (let i = 0; i < 420; i++) { c.strokeStyle = g(120 + r() * 135, 0.55); c.lineWidth = 1 + r(); const x = r() * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 8, y + s / 6 + 4); c.stroke(); } c.fillStyle = g(50, 0.35); c.fillRect(0, y, s, 4); } },
  rock: (c, s, r) => { c.fillStyle = g(205); c.fillRect(0, 0, s, s); blot(c, s, r, 60, 120, 0.22, s * 0.12); blot(c, s, r, 50, 255, 0.3, s * 0.1); for (let i = 0; i < 90; i++) { c.strokeStyle = g(70 + r() * 60, 0.35); c.lineWidth = 0.6 + r() * 2.2; c.beginPath(); let x = r() * s, y = r() * s; c.moveTo(x, y); for (let j = 0; j < 7; j++) c.lineTo((x += (r() - 0.5) * 22), (y += 6 + r() * 22)); c.stroke(); } speck(c, s, r, 7000, 90, 255, 0.35, 3); },
  smooth: (c, s, r) => { c.fillStyle = g(245); c.fillRect(0, 0, s, s); speck(c, s, r, 900, 215, 255, 0.2, 3); },
  paver: (c, s, r) => { c.fillStyle = g(128); c.fillRect(0, 0, s, s); const n = 8, q = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = g(198 + r() * 52); c.fillRect(i * q + 1.5, j * q + 1.5, q - 3, q - 3); } speck(c, s, r, 6000, 140, 255, 0.3, 3); blot(c, s, r, 16, 120, 0.13, s * 0.18); },
  ground: (c, s, r) => { c.fillStyle = g(200); c.fillRect(0, 0, s, s); blot(c, s, r, 70, 130, 0.2, s * 0.08); blot(c, s, r, 70, 250, 0.22, s * 0.08); for (let i = 0; i < 9000; i++) { c.strokeStyle = g(120 + r() * 135, 0.35); const x = r() * s, y = r() * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 5, y - 2 - r() * 5); c.stroke(); } },
};
/** Số mét mà một ô texture phủ. */
export const SCALE: Record<string, number> = { plaster: 5, brick: 1.5, stone: 2.4, wood: 1.6, tile: 1.9, thatch: 2.4, rock: 8, smooth: 4 };

export const leafTex = () => canvasTex('leaf', 256, (c, s, r) => {
  c.clearRect(0, 0, s, s);
  for (let i = 0; i < 95; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * s * 0.4, x = s / 2 + Math.cos(a) * d, y = s / 2 + Math.sin(a) * d, l = s * (0.06 + r() * 0.06); c.save(); c.translate(x, y); c.rotate(r() * 6.28); const v = 150 + r() * 105; c.fillStyle = `rgb(${v},${v},${v * 0.9})`; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -l * 0.62, l, 0); c.quadraticCurveTo(0, l * 0.62, -l, 0); c.fill(); c.strokeStyle = g(110, 0.5); c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); c.stroke(); c.restore(); }
});
export const frondTex = () => canvasTex('frond', 256, (c, s, r) => {
  c.clearRect(0, 0, s, s); c.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const y = s * 0.98 - (i / 46) * s * 0.96, w = s * 0.46 * Math.sin(Math.min(1, (i + 5) / 22) * 1.57) * (1 - (i / 46) ** 3 * 0.75); for (const d of [-1, 1]) { const v = 165 + r() * 90; c.strokeStyle = `rgb(${v},${v},${v * 0.85})`; c.lineWidth = 4.2; c.beginPath(); c.moveTo(s / 2, y); c.quadraticCurveTo(s / 2 + d * w * 0.6, y - 12, s / 2 + d * w, y - 4 + r() * 12); c.stroke(); } }
  c.strokeStyle = g(235); c.lineWidth = 5; c.beginPath(); c.moveTo(s / 2, s); c.lineTo(s / 2, 6); c.stroke();
});
export const flagTex = (kind: string) => canvasTex('flag-' + kind, 256, (c, s) => {
  const starAt = (x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.382 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 1.5); } c.fill(); };
  if (kind === 'vn') { c.fillStyle = '#da251d'; c.fillRect(0, 0, s, s); c.fillStyle = '#ffff00'; starAt(s / 2, s / 2, s * 0.2); }
  else if (kind === 'buddha') { ['#2456a8', '#f3c623', '#d5302a', '#ffffff', '#ee7f22'].forEach((x, i) => { c.fillStyle = x; c.fillRect((i * s) / 6, 0, s / 6 + 1, s); c.fillRect((5 * s) / 6, (i * s) / 5, s / 6, s / 5 + 1); }); }
  else ['#2f8f5b', '#e23a2e', '#f2c53d', '#2d6cb5', '#d8232a'].forEach((x, i) => { c.fillStyle = x; const p = (i * s) / 10; c.fillRect(p, p, s - 2 * p, s - 2 * p); });
});
export function signTex(text: string, w: number, h: number, bg: string, fg: string, vertical: boolean, tron = false) {
  const cv = document.createElement('canvas'), W = 512, H = Math.max(64, Math.min(1024, Math.round((512 * h) / w))); cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!; c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.min(W, H) * 0.035; const p = Math.min(W, H) * 0.06; if (!tron) c.strokeRect(p, p, W - 2 * p, H - 2 * p);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  const lines = vertical ? text.split(' ') : text.split('\n'); let f = (H * 0.72) / lines.length;
  const font = (q: number) => `700 ${q}px "Phudu Variable", Phudu, "Be Vietnam Pro", sans-serif`;
  c.font = font(f); const m = Math.max(...lines.map((l) => c.measureText(l).width)); if (m > W * 0.84) f *= (W * 0.84) / m; c.font = font(f);
  lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * f * 1.12 + f * 0.05));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
