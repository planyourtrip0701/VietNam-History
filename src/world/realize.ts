import * as THREE from 'three';
import { fbm, rng, smooth } from '../core/random.ts';
import type { Biome, Bucket, Kit, Mat, Pave, PaveOp } from '../kit/kit.ts';
import { XA } from '../kit/kit.ts';
import { canvasTex, flagTex, signTex } from './textures.ts';
import { doSoi, dungThac } from './thac.ts';
import { isHd, LAYER, LGAIN, LSIZE, NOISE2, ground as GR, packedNormal, tex, texRieng } from './pbr.ts';
import { anhBien, DEM, facade, vatPhong } from './facade.ts';
import { waterMaterial } from './env.ts';
import { PlantField } from './field.ts';
import { BIEN, matDatThat, VI_TU, type Vung } from '../kit/vung.ts';

const D2 = Math.PI / 180;
export const INNER = 200, OUTER = 1300;
export const wind = { value: 0 };
export interface Backdrop { n: number; size: number; elev: number; data: Int16Array; sat?: THREE.Texture | null }
export type HeightFn = (x: number, z: number) => number;

/** Địa hình thật xung quanh, thu nhỏ đồng dạng 1/10 nên góc nhìn từ tâm vẫn đúng. */
export function heightField(kit: Kit, bd: Backdrop | null, rong = false): HeightFn {
  const R0 = Math.min(kit.radius * 1.15, 165), low = !bd || bd.elev < 40;
  const nc = Math.cos(kit.north * D2), ns = Math.sin(kit.north * D2);
  /** Độ cao thật (m) tại điểm cách tâm (x, z) mét ngoài đời. */
  const that = (x0: number, z0: number) => { const x = x0 * nc - z0 * ns, z = x0 * ns + z0 * nc; if (!bd) return 0;
    const u = (x / bd.size + 0.5) * (bd.n - 1), v = (z / bd.size + 0.5) * (bd.n - 1), i = Math.max(0, Math.min(bd.n - 2, Math.floor(u))), j = Math.max(0, Math.min(bd.n - 2, Math.floor(v)));
    const a = Math.min(1, Math.max(0, u - i)), b = Math.min(1, Math.max(0, v - j)), at = (p: number, q: number) => bd.data[q * bd.n + p];
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };
  const far = (x: number, z: number) => {
    if (!bd || !kit.backdrop) return kit.water === 'sea' ? -5 : 0; const h = that(x * 10, z * 10);
    if (low && h <= 0.3) return -4;
    const y = ((h - bd.elev) / 10) * 1.6; return low ? Math.max(y, 0.12) : y;
  };
  if (rong) { // có vành ngoài: quanh di tích là địa hình tỉ lệ 1:1, núi xa đẩy ra theo phép vị tự nên góc nhìn từ tâm không đổi
    let a = 1e9, b = -1e9; for (let i = 0; i < 24; i++) for (const r of [200, 430]) { const h = that(Math.sin(i * 0.2618) * r, Math.cos(i * 0.2618) * r); a = Math.min(a, h); b = Math.max(b, h); }
    const phang = !bd || b - a < 8, giu = low || kit.water === 'local', bien = kit.water === 'sea', gan = matDatThat(that, phang, giu), ngoai = (x: number, z: number) => far(x / VI_TU, z / VI_TU) * VI_TU;
    return (x, z) => {
      const d = Math.hypot(x, z); if (d < 120) return kit.ground(x, z); if (d > 517) return ngoai(x, z);
      const t = smooth(R0, 262, d); let h = bien || t < 1 ? kit.ground(x, z) : 0; if (!bien && t > 0) h += (gan(x, z) + (phang ? 0 : 0.9 * fbm(x * 0.03, 4, z * 0.03, 3) * smooth(0.2, 6, Math.abs(gan(x, z)))) - h) * t; if (kit.vung && d < BIEN) h = kit.vung.khoet(x, z, h);
      const u = smooth(438, 517, d); return u > 0 ? h * (1 - u) + ngoai(x, z) * u : h;
    };
  }
  return (x, z) => { const d = Math.hypot(x, z), t = smooth(R0, 235, d); return t <= 0 ? kit.ground(x, z) : t >= 1 ? far(x, z) : kit.ground(x, z) * (1 - t) + far(x, z) * t; };
}

/** Mỗi vùng: lớp nền chính, lớp xen và màu phủ ở xa khi thiếu ảnh vệ tinh. */
const BIOME: Record<Biome, [number, number, number]> = { grass: [LAYER.grass, LAYER.forest, 0x55703a], forest: [LAYER.forest, LAYER.grass, 0x3f5a2e], sand: [LAYER.beach, LAYER.sand, 0x8f8a62], dry: [LAYER.dry, LAYER.dirt, 0x84804e], rock: [LAYER.rock, LAYER.grass, 0x66705a], red: [LAYER.red, LAYER.grass, 0x6d5a3a], mud: [LAYER.mud, LAYER.grass, 0x55643a], city: [LAYER.grass, LAYER.dirt, 0x6a7258] };
const lin = (h: number) => new THREE.Color(h);

const PAVE: Record<Pave, [string, string]> = { brick: ['#ffffff', '#ffffff'], stone: ['#ffffff', '#ffffff'], dirt: ['#ffffff', '#ffffff'], sand: ['#ffffff', '#ffffff'], asphalt: ['#ffffff', '#ffffff'], grass: ['#ffffff', '#ffffff'], concrete: ['#ffffff', '#ffffff'], wood: ['#ffffff', '#ffffff'], rice: ['#6c8a38', '#587530'], riceripe: ['#a08c44', '#7c6b30'], tea: ['#64763a', '#6a5a3a'], flower: ['#74883f', '#6a803c'], salt: ['#aeb4b2', '#9ca3a2'] };
const PLAYER: Partial<Record<Pave, number>> = { brick: LAYER.brick, stone: LAYER.stone, dirt: LAYER.dirt, sand: LAYER.beach, asphalt: LAYER.asphalt, grass: LAYER.grass, concrete: LAYER.concrete, wood: LAYER.wood };
/** Mỗi điểm nền thuộc loại lát nào (0 = không lát), nới rộng nửa mét để mép không lẫn. */
function paveIds(paves: PaveOp[], INNER: number, vung: Vung | null) {
  const n = INNER > 200 ? 2760 : 1600, k = n / (INNER * 2), a = new Uint8Array(n * n), D = Math.PI / 180;
  const put = (x0: number, z0: number, x1: number, z1: number, f: (x: number, z: number) => number, id: number) => { for (let j = Math.max(0, Math.floor((z0 + INNER) * k)); j < Math.min(n, (z1 + INNER) * k); j++) for (let i = Math.max(0, Math.floor((x0 + INNER) * k)); i < Math.min(n, (x1 + INNER) * k); i++) { const d = f((i + 0.5) / k - INNER, (j + 0.5) / k - INNER); if (d < 0 || (d < 0.5 && !a[j * n + i])) a[j * n + i] = id; } };
  for (const o of paves) {
    const id = (PLAYER[o.s] ?? 14) + 1;
    if (o.t === 'circle') put(o.x - o.rad - 1, o.z - o.rad - 1, o.x + o.rad + 1, o.z + o.rad + 1, (x, z) => Math.hypot(x - o.x, z - o.z) - o.rad, id);
    else if (o.t === 'rect') { const c = Math.cos(o.r * D), s = Math.sin(o.r * D), R = Math.hypot(o.w, o.d) / 2 + 1; put(o.x - R, o.z - R, o.x + R, o.z + R, (x, z) => { const dx = x - o.x, dz = z - o.z; return Math.max(Math.abs(dx * c - dz * s) - o.w / 2, Math.abs(dx * s + dz * c) - o.d / 2); }, id); }
    else for (let q = 0; q < o.p.length - 1; q++) { const [ax, az] = o.p[q], [bx, bz] = o.p[q + 1], w = o.w / 2, ux = bx - ax, uz = bz - az, l = ux * ux + uz * uz || 1; put(Math.min(ax, bx) - w - 1, Math.min(az, bz) - w - 1, Math.max(ax, bx) + w + 1, Math.max(az, bz) + w + 1, (x, z) => { const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / l)); return Math.hypot(x - ax - ux * t, z - az - uz * t) - w; }, id); }
  }
  if (vung) { // loại đất chỉ cần dò theo ô 1 m
    const S = BIEN * 2, v = vung.nen, ma = [0, 15, LAYER.sand + 1, LAYER.stone + 1], D0 = BIEN - INNER;
    for (let j = 0; j < n; j++) { const o = (Math.floor((j + 0.5) / k) + D0) * S + D0; for (let i = 0; i < n; i++) if (!a[j * n + i]) a[j * n + i] = ma[v[o + Math.floor((i + 0.5) / k)]]; }
  }
  const t = new THREE.DataTexture(a, n, n, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}
function pavePattern(s: Pave): HTMLCanvasElement {
  const cv = document.createElement('canvas'), n = 128; cv.width = cv.height = n; const c = cv.getContext('2d')!, r = rng(s.length * 77), [a, b] = PAVE[s]; c.fillStyle = a; c.fillRect(0, 0, n, n);
  if (s === 'rice' || s === 'riceripe' || s === 'tea' || s === 'flower') { const q = s === 'tea' ? 32 : 16; const lua = s === 'rice' || s === 'riceripe'; /* lúa đã khép tán: hàng cấy chỉ còn lờ mờ */ for (let j = 0; j < n / q; j++) { c.fillStyle = b; c.globalAlpha = lua ? 0.28 : 1; c.fillRect(0, j * q, n, q * 0.45); c.globalAlpha = 1; if (lua) for (let i = 0; i < 160; i++) { c.fillStyle = r() < 0.55 ? 'rgba(40,42,10,.3)' : 'rgba(250,236,170,.24)'; c.fillRect(r() * n, j * q + r() * q, 1 + r() * 2.5, 1 + r() * 3); } if (s === 'flower') { c.fillStyle = ['#d8507a', '#e2b53d', '#f4f2ee', '#b44ac0'][j % 4]; for (let i = 0; i < 40; i++) c.fillRect(r() * n, j * q + r() * 8, 3, 3); } } }
  else if (s === 'salt') { c.strokeStyle = '#8f9a94'; c.lineWidth = 5; c.strokeRect(0, 0, n, n); for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(r() * n, r() * n, 6, 3); } }
  return cv;
}
/** Ruộng: mỗi thửa một sắc, bờ đất ngăn thửa. Vẽ trong khuôn ô ruộng thật của bản đồ. */
function veRuong(c: CanvasRenderingContext2D, vung: Vung, size: number, half: number, fill: (s: Pave) => CanvasPattern) {
  const n = half * 2, D0 = BIEN - half, nen = vung.nen, m = document.createElement('canvas'); m.width = m.height = n; const q = m.getContext('2d')!, im = q.createImageData(n, n); let co = false, g!: CanvasRenderingContext2D; const o = document.createElement('canvas');
  for (const [loai, ve] of [[1, () => { const r = rng(31), a = r() * 1.2; g.rotate(a); for (let x = -half * 1.45; x < half * 1.45; x += 34) for (let z = -half * 1.45; z < half * 1.45; z += 21) { g.fillStyle = fill(r() < 0.62 ? 'rice' : 'riceripe'); g.fillRect(x, z, 34, 21); g.fillStyle = `rgba(${r() < 0.5 ? '40,60,10' : '210,200,120'},${(r() * 0.22).toFixed(2)})`; g.fillRect(x, z, 34, 21); } g.strokeStyle = '#8f8350'; g.lineWidth = 0.8; for (let x = -half * 1.45; x < half * 1.45; x += 34) { g.beginPath(); g.moveTo(x, -half * 1.45); g.lineTo(x, half * 1.45); g.stroke(); } for (let z = -half * 1.45; z < half * 1.45; z += 21) { g.beginPath(); g.moveTo(-half * 1.45, z); g.lineTo(half * 1.45, z); g.stroke(); } }], [2, () => { g.fillStyle = '#fff'; g.fillRect(-half, -half, half * 2, half * 2); }], [3, () => { const t = document.createElement('canvas'); t.width = t.height = 512; const w = t.getContext('2d')!, r = rng(9); for (let x = 0; x < 8; x++) for (let z = 0; z < 8; z++) { const v = 222 + r() * 26; w.fillStyle = `rgb(${v},${v - 3},${v - 9})`; w.fillRect(x * 64, z * 64, 64, 64); w.strokeStyle = 'rgba(96,90,82,.75)'; w.lineWidth = 2.6; w.strokeRect(x * 64, z * 64, 64, 64); } const p = g.createPattern(t, 'repeat')!; p.setTransform(new DOMMatrix().scale(19.2 / 512)); g.fillStyle = p; g.fillRect(-half, -half, half * 2, half * 2); }]] as [number, () => void][]) {
    co = false; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const e = nen[(j + D0) * BIEN * 2 + i + D0] === loai; im.data[(j * n + i) * 4 + 3] = e ? 255 : 0; co ||= e; } if (!co) continue; q.putImageData(im, 0, 0); if (!g) { o.width = o.height = size; g = o.getContext('2d')!; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, size, size); const k = size / (half * 2); g.scale(k, k); g.translate(half, half); ve(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0, size, size); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, 0, 0); c.restore();
  }
}
/** Vạch sơn đường: tim nét đứt, mép liền, vạch người đi bộ ở đầu phố lớn. Tô xanh lam hay xanh lục thuần để shader nhận ra là sơn trắng hay sơn vàng. */
function veVach(c: CanvasRenderingContext2D, paves: PaveOp[]) {
  const d = paves.flatMap((o) => (o.t === 'path' && o.s === 'asphalt' && o.w >= 6 ? [o] : [])), hop = d.map((o) => { let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const [x, z] of o.p) { a = Math.min(a, x); b = Math.min(b, z); e = Math.max(e, x); f = Math.max(f, z); } return [a, b, e, f]; });
  const khac = (i: number, x: number, z: number) => d.some((o, j) => { if (i === j) return false; const w = o.w / 2 + 0.6, h = hop[j]; if (x < h[0] - w || z < h[1] - w || x > h[2] + w || z > h[3] + w) return false; for (let e = 0; e + 1 < o.p.length; e++) { const [ax, az] = o.p[e], [bx, bz] = o.p[e + 1], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < w) return true; } return false; });
  c.save(); c.lineCap = 'butt'; const net = (x0: number, z0: number, x1: number, z1: number, w: number, m: string) => { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); c.moveTo(x0, z0); c.lineTo(x1, z1); c.stroke(); };
  d.forEach((o, i) => { let s = 0; const L = o.p.reduce((q, v, e) => (e ? q + Math.hypot(v[0] - o.p[e - 1][0], v[1] - o.p[e - 1][1]) : 0), 0); for (let e = 0; e + 1 < o.p.length; e++) { const [ax, az] = o.p[e], [bx, bz] = o.p[e + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.1) continue; const ux = (bx - ax) / l, uz = (bz - az) / l;
    for (let t = 0; t < l; t += 2) { const u = Math.min(l, t + 2), x = ax + (ux * (t + u)) / 2, z = az + (uz * (t + u)) / 2, g = s + t; if (khac(i, x, z)) continue; if (Math.floor(g / 2) % 3 === 0) net(ax + ux * t, az + uz * t, ax + ux * u, az + uz * u, 0.18, '#00ff00'); if (o.w >= 8) for (const v of [-1, 1]) { const q = v * (o.w / 2 - 0.35), y = x + uz * q, r = z - ux * q; if (!khac(i, y, r)) net(ax + ux * t + uz * q, az + uz * t - ux * q, ax + ux * u + uz * q, az + uz * u - ux * q, 0.16, '#0000ff'); }
      if (o.w >= 9 && L > 40 && (Math.abs(g - 10) < 1 || Math.abs(L - g - 11) < 1)) for (let v = -o.w / 2 + 0.7; v < o.w / 2 - 0.4; v += 1) net(x + uz * v - ux * 1.5, z - ux * v - uz * 1.5, x + uz * v + ux * 1.5, z - ux * v + uz * 1.5, 0.45, '#0000ff'); } s += l; } }); c.restore();
}
function groundCanvas(paves: PaveOp[], size: number, INNER: number, vung: Vung | null, /** Số mảng đầu danh sách là của vành ngoài: không làm mềm mép vì bóng nhoè rất tốn máy. */ dau = 0) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d')!, k = size / (INNER * 2); c.scale(k, k); c.translate(INNER, INNER); c.lineCap = c.lineJoin = 'round';
  const pats = new Map<Pave, CanvasPattern>(); const fill = (s: Pave) => { let p = pats.get(s); if (!p) { p = c.createPattern(pavePattern(s), 'repeat')!; const m = s === 'tea' ? 6.4 : s === 'salt' ? 14 : s === 'rice' || s === 'riceripe' || s === 'flower' ? 5 : 4; p.setTransform(new DOMMatrix().scale(m / 128)); pats.set(s, p); } return p; };
  const hard = (s: Pave) => !['dirt', 'sand', 'grass', 'rice', 'riceripe', 'tea', 'flower', 'salt'].includes(s), line = (p: [number, number][]) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); };
  // Viền bó vỉa vẽ trước cho mọi mảng lát, để chỗ các lối giao nhau không còn vệt viền cắt ngang.
  if (vung) veRuong(c, vung, size, INNER, fill);
  c.strokeStyle = 'rgba(178,172,165,1)'; for (const o of paves) if (hard(o.s)) { c.save(); c.lineWidth = 0.4; if (o.t === 'circle') { c.beginPath(); c.arc(o.x, o.z, o.rad, 0, 7); c.stroke(); } else if (o.t === 'path') { c.lineWidth = o.w + 0.4; line(o.p); } else { c.translate(o.x, o.z); c.rotate((-o.r * Math.PI) / 180); c.strokeRect(-o.w / 2, -o.d / 2, o.w, o.d); } c.restore(); }
  for (const [thu, o] of paves.entries()) {
    const soft = (thu >= dau && INNER <= 200) && (o.s === 'dirt' || o.s === 'sand' || o.s === 'grass'); c.save(); c.fillStyle = c.strokeStyle = fill(o.s); if (!['brick', 'stone', 'concrete'].includes(o.s)) c.globalAlpha = 0.9; if (soft) { c.shadowColor = '#fff'; c.shadowBlur = 8 * k / 5; }
    if (o.t === 'circle') { c.beginPath(); c.arc(o.x, o.z, o.rad, 0, 7); c.fill(); } else if (o.t === 'path') { c.lineWidth = o.w; line(o.p); }
    else { c.translate(o.x, o.z); c.rotate((-o.r * Math.PI) / 180); c.fillRect(-o.w / 2, -o.d / 2, o.w, o.d); if (['rice', 'riceripe'].includes(o.s)) { c.strokeStyle = '#8f8350'; c.lineWidth = 0.8; c.strokeRect(-o.w / 2, -o.d / 2, o.w, o.d); } }
    c.restore();
  }
  if (vung) veVach(c, paves); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Tán cây rậm nhìn từ ngoài: ghép các cụm lá thật thành ảnh lặp liền mạch. */
const ROCKLEAF = () => { const t = canvasTex('tanla', 512, (c, s, r) => { c.fillStyle = '#1c2612'; c.fillRect(0, 0, s, s); const im = tex('leaf_broad.webp', true, false).image as HTMLImageElement | undefined; if (!im?.width) return; const o = document.createElement('canvas'); o.width = o.height = 512; const q = o.getContext('2d')!; q.drawImage(im, 0, 0, 512, 512); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#6f8a48'; q.fillRect(0, 0, 512, 512); q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0, 512, 512); for (let i = 0; i < 90; i++) { const x = r() * s, y = r() * s, k = 130 + r() * 90; c.globalAlpha = 1; for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { c.fillStyle = 'rgba(14,20,8,.25)'; if (Math.abs(x + dx - s / 2) > s || Math.abs(y + dy - s / 2) > s) continue; c.save(); c.translate(x + dx, y + dy); c.rotate(i); c.drawImage(o, (i % 2) * 256, (i >> 1) % 2 * 256, 256, 256, -k / 2, -k / 2, k, k); c.restore(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** Số mét một ô ảnh vật liệu phủ. */
const MSIZE: Record<string, number> = { plaster: 3.2, voico: 3.2, smooth: 3.2, brick: 1.7, cham: 0.92, stone: 2, dakhoi: 2, dahoc: 3, daong: 1.5, betong: 2.7, wood: 1.5, tile: 2.2, thatch: 2.4, rock: 5.5 };
/** Gạch bông xi măng 20 cm: hoa văn tự vẽ theo mô-típ phổ biến đầu thế kỷ 20, bốn viên ghép thành một bông. */
const BONG = () => { const t = canvasTex('gachbong', 1024, (c, s, r) => {
  const T = s / 4; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.save(); c.beginPath(); c.rect(i * T, j * T, T, T); c.clip(); const sh = 0.94 + r() * 0.1, q = (a: number, b: number, d: number) => `rgb(${a * sh},${b * sh},${d * sh})`; c.translate(i * T + T / 2, j * T + T / 2); c.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1);
    c.fillStyle = q(222, 206, 172); c.fillRect(-T / 2, -T / 2, T, T); const arc = (R: number, a: string, x: number, y: number) => { c.fillStyle = a; c.beginPath(); c.arc(x, y, R * T, 0, 7); c.fill(); }, H = T / 2;
    arc(0.62, q(118, 52, 40), H, H); arc(0.55, q(222, 206, 172), H, H); arc(0.5, q(70, 98, 96), H, H); for (let k = 0; k < 3; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 6; c.save(); c.translate(H, H); c.rotate(a); c.fillStyle = q(226, 212, 180); c.beginPath(); c.ellipse(T * 0.27, 0, T * 0.19, T * 0.075, 0, 0, 7); c.fill(); c.fillStyle = q(150, 66, 46); c.beginPath(); c.ellipse(T * 0.29, 0, T * 0.12, T * 0.032, 0, 0, 7); c.fill(); c.restore(); } arc(0.1, q(196, 150, 70), H, H); arc(0.05, q(118, 52, 40), H, H);
    arc(0.3, q(118, 52, 40), -H, -H); arc(0.25, q(214, 178, 108), -H, -H); arc(0.15, q(70, 98, 96), -H, -H); c.strokeStyle = q(118, 52, 40); c.lineWidth = 5; for (const e of [-1, 1]) { c.beginPath(); c.arc(e * H, -e * H, T * 0.17, 0, 7); c.stroke(); c.fillStyle = q(70, 98, 96); c.beginPath(); c.arc(e * H, -e * H, T * 0.1, 0, 7); c.fill(); }
    c.restore(); c.strokeStyle = 'rgba(60,46,34,.6)'; c.lineWidth = 2; c.strokeRect(i * T, j * T, T, T); }
  for (let n = 0; n < 9000; n++) { c.fillStyle = r() < 0.5 ? 'rgba(40,30,20,.07)' : 'rgba(255,250,235,.07)'; c.fillRect(r() * s, r() * s, 1 + r() * 3, 1 + r() * 3); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1.25); t.anisotropy = 16; return t; };
const mats = new Map<string, THREE.MeshStandardMaterial>();
/** 1 khi người xem đứng trong phòng: tường, trần trong nhà không dính vệt mưa nắng. */
export const TRONG = { value: 0 };
/** Độ phong hoá gạch lộ thiên của cảnh đang xem, 0–1. */
export const REU = { value: 0 };
export { DEM };
/** Bán kính bo mép (m), độ sứt và độ đổi màu ở mép theo vật liệu. */
const VAT: Partial<Record<Mat, [number, number, number]>> = { stone: [0.018, 0.7, 1.16], dakhoi: [0.018, 0.7, 1.16], dahoc: [0.022, 1, 1.28], daong: [0.03, 1.4, 1.1], betong: [0.012, 0.5, 1.08], plaster: [0.014, 0.8, 0.9], voico: [0.02, 1.2, 0.8], brick: [0.014, 1, 1.12], cham: [0.016, 1.2, 1.15], wood: [0.009, 0.35, 1.3], tile: [0.01, 0.5, 1.12], smooth: [0.008, 0, 1.06], gold: [0.006, 0, 1.12], metal: [0.005, 0, 1.2], glass: [0.004, 0, 1.1] };
/** Bo tròn, sứt mòn mép khối ngay trong shader: bẻ pháp tuyến ở dải sát cạnh gãy, không thêm tam giác. Ở xa, dải được nới tới một điểm ảnh rồi giảm lực nên không nhấp nháy. */
function boCanh(q: THREE.MeshStandardMaterial, m: Mat) {
  const [R, sut, mau] = VAT[m]!, old = q.onBeforeCompile; q.onBeforeCompile = (s, r) => { old.call(q, s, r); const wp = s.vertexShader.includes('vWp=');
    s.vertexShader = `attribute vec4 gay;varying vec4 vGay;${wp ? '' : 'varying vec3 vWp;'}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vGay=gay;${wp ? '' : 'vWp=(modelMatrix*vec4(position,1.)).xyz;'}`);
    s.fragmentShader = `varying vec4 vGay;${wp ? '' : 'varying vec3 vWp;' + NOISE2}\n` + s.fragmentShader.replace('#include <color_fragment>', `
 vec3 gT=vec3(0.);float gR=min(${R.toFixed(4)},-vGay.w);
 if(gR>.0004){vec3 gd=vGay.xyz,gw=fwidth(gd);gw=mix(gw,vec3(1.),step(vec3(3e4),gd));
  ${sut ? `float gn=ns(vec2(vWp.x+vWp.z*.7,vWp.y+vWp.z*.6)*38.)*.6+ns(vec2(vWp.x-vWp.z,vWp.y*1.3-vWp.x*.4)*11.)*.7;gd-=gR*${sut.toFixed(2)}*max(0.,gn-.55)*2.2;` : ''}
  vec3 re=max(vec3(gR),gw*1.3);gT=clamp(1.-gd/re,0.,1.)*min(vec3(1.),gR*1.6/re)*step(gd,vec3(3e4));}
 float gE=max(gT.x,max(gT.y,gT.z));diffuseColor.rgb*=mix(1.,${mau.toFixed(2)},gE*gE);\n#include <color_fragment>`)
      .replace('#include <clearcoat_normal_fragment_begin>', ` if(gE>.001){vec3 gx=dFdx(vViewPosition),gy=dFdy(vViewPosition),gN=normalize(cross(gx,gy)),g1=cross(gy,gN),g2=cross(gN,gx);float gD=dot(gx,g1);gD=sign(gD)*max(abs(gD),1e-9);
  for(int i=0;i<3;i++)if(gT[i]>0.){vec3 gg=(g1*dFdx(vGay[i])+g2*dFdy(vGay[i]))/gD;normal+=gg*(-gT[i]*.95/max(length(gg),1e-5));}normal=normalize(normal);}\n#include <clearcoat_normal_fragment_begin>`); };
  q.customProgramCacheKey = () => 'vat-' + m;
}
/**
 * Phong hoá theo chất liệu, tính bằng toạ độ thật nên không lặp theo ảnh.
 * Vôi cổ: nước mưa kéo địa y đen thành vệt dọc, mặt ngửa lên trời gần như đen. Gạch: mảng thâm, địa y xám trắng và rêu ở chỗ ẩm.
 */
const PHONG_HOA: Partial<Record<Mat, string>> = {
  voico: `
 {float u=vWp.x+vWp.z*.93,l1=ns(vec2(u*2.3,vWp.y*.17)+3.),l2=ns(vec2(u*7.,vWp.y*.5)+17.),l3=ns(vec2(u*.55,vWp.y*.42)+31.),l4=ns(vec2(u*19.,vWp.y*15.));
 float L=smoothstep(.34,.74,l1*.5+l2*.22+l3*.38)*mix(.72,1.12,l4);L=max(L,smoothstep(.25,.85,vWn.y)*mix(.7,1.,l4));float hoen=smoothstep(.45,.8,l3*.6+l2*.4);
 diffuseColor.rgb*=mix(vec3(1.),vec3(1.02,.94,.8),hoen*.6);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.2+vec3(.022,.023,.018),clamp(L,0.,1.)*.86*(1.-uTr*.7));}`,
  brick: `
 if(uRe>.01){float u=vWp.x+vWp.z*.93,b1=ns(vec2(u*.42,vWp.y*.7)+5.),b2=ns(vec2(u*2.1,vWp.y*1.9)+13.),b3=ns(vec2(u*11.,vWp.y*9.));float th=smoothstep(.38,.64,b1*.55+b2*.45)*mix(.7,1.15,b3),dy=smoothstep(.62,.78,b2*.7+b3*.35)*smoothstep(.4,.7,ns(vec2(u*.8,vWp.y)+41.));
 diffuseColor.rgb*=mix(1.,.3,clamp(th,0.,1.)*uRe*(1.-uTr*.7));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4,.35,.25))),.3*uRe);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.95,.5),smoothstep(.5,.75,b1)*uRe*.55*(1.-uTr));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.235,.2),dy*uRe*.4*(1.-uTr));}`,
  cham: `
 if(uRe>.01){float u=vWp.x+vWp.z*.93,b1=ns(vec2(u*.33,vWp.y*.28)+5.),b2=ns(vec2(u*1.7,vWp.y*1.1)+13.),b3=ns(vec2(u*9.,vWp.y*8.)),v0=ns(vec2(u*1.3,vWp.y*.12)+23.);float th=smoothstep(.42,.64,b1*.45+b2*.3+v0*.3+max(vWn.y,0.)*.25)*mix(.65,1.15,b3),dy=smoothstep(.53,.68,b2*.6+b3*.45);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4,.4,.2)))*vec3(.95,1.,.93),.9*uRe);diffuseColor.rgb*=mix(1.12,.27,clamp(th,0.,1.)*min(1.,uRe*1.25));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.26,.21)*mix(.6,1.1,b3),dy*uRe*.55);diffuseColor.rgb*=mix(vec3(1.),vec3(.8,1.,.55),smoothstep(.45,.85,b1+max(vWn.y,0.)*.4)*uRe*.6);}`,
};
export function material(m: Mat): THREE.MeshStandardMaterial {
  let q = mats.get(m); if (q) return q;
  if (m === 'glow') q = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.6 });
  else if (m === 'ruong') { // khóm lúa san sát: ngọn sáng, kẽ tối, hàng cấy lờ mờ; mặt đứng là bờ đất đắp tay
    q = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }); q.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vWp;varying vec3 vWn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp=position;vWn=normal;');
      s.fragmentShader = `varying vec3 vWp;varying vec3 vWn;${NOISE2}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 float dung=1.-smoothstep(.3,.6,abs(vWn.y)),cR=length(vWp-cameraPosition),gR=1.-smoothstep(14.,60.,cR);vec2 pR=vWp.xz;float to=ns(pR*.35)*.5+ns(pR*1.1+4.)*.5,kh=ns(pR*5.2),ng=ns(vec2(pR.x*21.+pR.y*6.,pR.y*19.-pR.x*5.)),da=ns(vec2((pR.x+pR.y)*3.,vWp.y*9.))*.6+ns(vec2((pR.x-pR.y)*11.,vWp.y*24.))*.4;
 diffuseColor.rgb*=mix(mix(.74,1.2,to)*mix(1.,mix(.5,1.32,kh*.55+ng*.45),gR*.9),mix(.55,1.15,da),dung);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.8,1.08,.72),smoothstep(.55,.85,ns(pR*.13+9.))*.5*(1.-dung));`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(gR>.01)normal=normalize(normal+(viewMatrix*vec4(ng-.5,0.,kh-.5,0.)).xyz*.55*gR*(1.-dung));'); }; q.customProgramCacheKey = () => 'ruong'; }
  else if (m === 'glass') q = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.6 });
  else if (m === 'phong') q = vatPhong();
  else if (m === 'bien') { q = new THREE.MeshStandardMaterial({ map: anhBien(), roughness: 0.42 }); q.onBeforeCompile = (s) => { s.uniforms.uDem = DEM; s.fragmentShader = 'uniform float uDem;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*uDem*.75;'); }; }
  else if (m === 'gold' || m === 'metal') q = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: m === 'gold' ? 0.34 : 0.45, metalness: m === 'gold' ? 0.72 : 0.6, envMapIntensity: 1.5 });
  else if (m === 'kinh') { // vách kính cao tầng: từng tấm lệch nhau rất nhẹ nên trời phản chiếu bị gãy khúc như thật
    q = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.07, metalness: 0.85, envMapIntensity: 1.25 }); q.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vWp;varying vec3 vWn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);');
      s.fragmentShader = `varying vec3 vWp;varying vec3 vWn;${NOISE2}\n` + s.fragmentShader.replace('#include <map_fragment>', ' vec3 kn=normalize(vWn);float ku=abs(kn.y)>.9?vWp.x:dot(vWp.xz,normalize(vec2(-kn.z,kn.x)));vec2 kp=vec2(ku/1.5,vWp.y/1.8),ki=floor(kp),kf=abs(fract(kp)-.5),kw=fwidth(kp);float kd=1.-smoothstep(60.,220.,length(vWp-cameraPosition)),kr=hs(ki+floor(kn.xz*7.)*13.),km=max(smoothstep(.5-.03-kw.x,.5-.012,kf.x),smoothstep(.5-.025-kw.y,.5-.01,kf.y))*mix(.35,1.,kd);diffuseColor.rgb*=mix(.72,1.1,kr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.18,.2),km*.75);')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.5,km);').replace('#include <normal_fragment_maps>', ' normal=normalize(normal+(vec3(hs(ki+3.7),hs(ki+9.1),hs(ki+1.3))-.5)*.05);'); }; }
  else if (m === 'bong') { q = new THREE.MeshStandardMaterial({ vertexColors: true, map: BONG(), roughness: 0.42, envMapIntensity: 0.8 }); q.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n /* chỗ hay đi lại mòn và ố nhẹ */ diffuseColor.rgb*=mix(.86,1.06,texture2D(map,vMapUv*.043).g);'); }; }
  else if (m === 'nha1' || m === 'nha2' || m === 'nha3') { const [c, n] = facade(m); q = new THREE.MeshStandardMaterial({ vertexColors: true, map: c, normalMap: n, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 1 }); q.onBeforeCompile = (s) => { packedNormal(s); s.uniforms.uDem = DEM; s.fragmentShader = 'uniform float uDem;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vColor.rgb*1.18,sampledDiffuseColor.a);diffuseColor.a=1.;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 if(uDem>0.){vec4 kn=texture2D(normalMap,vNormalMapUv);float kin=(1.-smoothstep(.2,.3,kn.b))*(1.-sampledDiffuseColor.a);vec2 oc=floor(vMapUv*4.);float hv=fract(sin(dot(oc+floor(vColor.rg*97.),vec2(12.9898,78.233)))*43758.5453);float sang=step(oc.y<.5&&oc.y>-.5?.35:.52,hv);totalEmissiveRadiance+=kin*sang*uDem*mix(vec3(1.,.62,.28),vec3(.82,.9,1.),step(.86,hv))*(.55+.7*fract(hv*17.));}`); }; q.customProgramCacheKey = () => 'nha'; }
  else {
    const file = m === 'smooth' || m === 'voico' ? 'plaster' : m === 'cham' ? 'brick' : m === 'dakhoi' ? 'stone' : m, mp = texRieng(`${file}_c.jpg`), nm = texRieng(`${file}_n.jpg`, false), k = 1 / MSIZE[m]; mp.repeat.setScalar(k); nm.repeat.setScalar(k);
    q = new THREE.MeshStandardMaterial({ vertexColors: true, map: mp, normalMap: nm, normalScale: new THREE.Vector2(1, 1).multiplyScalar(m === 'smooth' ? 0.25 : m === 'plaster' ? 0.42 : m === 'voico' ? 0.7 : m === 'cham' ? 0.5 : m === 'stone' || m === 'dakhoi' ? 0.55 : m === 'betong' ? 0.6 : 1.1), roughness: m === 'smooth' ? 0.6 : 1 });
    const age = { plaster: 0.62, voico: 0.7, stone: 0.75, dakhoi: 0.75, dahoc: 0.7, daong: 0.8, betong: 0.85, brick: 0.9, cham: 1.25, tile: 0.8, wood: 0.35, thatch: 0.5, rock: 0.8, smooth: 0.25 }[m as string] ?? 0.5, moss = { stone: 0.26, dakhoi: 0.26, dahoc: 0.26, daong: 0.35, betong: 0.14, tile: 0.4, rock: 0.75, brick: 0.35, cham: 0.6, plaster: 0.12, thatch: 0.15 }[m as string] ?? 0;
    // Ảnh đã chuẩn hoá quanh 0,3 nên nhân 3,3 để trả về đúng màu công trình; thêm vệt ố và rêu theo vị trí thật.
    q.onBeforeCompile = (s) => { packedNormal(s); s.uniforms.uTr = TRONG; s.uniforms.uRe = REU; s.vertexShader = 'varying vec3 vWp;varying vec3 vWn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);'); s.fragmentShader = `uniform float uTr,uRe;varying vec3 vWp;varying vec3 vWn;${NOISE2}\n` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
${m === 'plaster' || m === 'voico' ? ' /* vữa quét vôi: mặt mịn, chỉ còn nửa độ gồ của ảnh vữa thô */ diffuseColor.rgb=mix(vec3(.3),diffuseColor.rgb,.5);' : m === 'smooth' ? ' diffuseColor.rgb=mix(vec3(.3),diffuseColor.rgb,.4);' : m === 'cham' ? ' /* gạch Chăm mài khít: mạch mờ, sắc gạch đổi theo mảng lớn */ float gl=dot(diffuseColor.rgb,vec3(.4,.35,.25));gl=mix(gl,.2,smoothstep(.36,.52,gl));diffuseColor.rgb=mix(vec3(.3),vec3(gl),.8)*mix(.62,1.08,smoothstep(.2,.62,ns(vec2((vWp.x+vWp.z)*.8,vWp.y*.16)+7.)))*mix(vec3(1.06,.95,.86),vec3(.88,1.,1.04),ns(vWp.xz*.35+vWp.y*.5));' : ''}${m === 'stone' || m === 'dakhoi' || m === 'dahoc' || m === 'betong' || m === 'plaster' ? ' /* Bỏ mảng ố lớn của ảnh (thứ lộ ra khi lặp ô), thay bằng mảng ố lấy ở tỉ lệ khác. */ diffuseColor.rgb*=mix(vec3(1.),vec3(.3)/max(texture2D(map,vMapUv,4.).rgb,vec3(.06)),.88)*mix(1.,dot(texture2D(map,vMapUv.yx*.31+.37,1.).rgb,vec3(1.1)),' + (m === 'plaster' ? '.28*(1.-uTr*.8)' : '.26') + ');\n' : ''} float a1=ns(vec2(vWp.x+vWp.z,vWp.y*.8)*.55+vWp.xz*.21),a2=ns(vec2((vWp.x+vWp.z)*3.1,vWp.y*.45));float ag=a1*.6+a2*.4;diffuseColor.rgb*=3.33*mix(1.,mix(.66,1.12,smoothstep(.2,.72,ag)),${age.toFixed(2)}${m === 'plaster' || m === 'smooth' ? '*(1.-uTr*.82)' : ''});
 float mo=smoothstep(.5,.78,a1+max(0.,vWn.y)*.16)*${moss.toFixed(2)}*smoothstep(-.5,.5,vWn.y);diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.74,.42),mo);${PHONG_HOA[m] ?? ''}`); };
    // Núi đá vôi: chỗ sườn thoải (tô xanh) phủ tán cây thật thay vì sơn màu xanh.
    // Hạt vữa, thớ đá rất nhỏ khi đứng sát: một ảnh hạt dùng chung, tan dần từ 2 tới 9 m.
    if (isHd()) { const old = q.onBeforeCompile; q.onBeforeCompile = (s, r) => { old(s, r); s.uniforms.uGr = { value: tex('plaster_c.jpg') }; s.uniforms.uGm = { value: tex('plaster_n.jpg', false) }; const g = m === 'smooth' ? 0.25 : m === 'wood' ? 0.4 : m === 'thatch' ? 0.3 : m === 'plaster' ? 0.3 : 0.75, at = `vMapUv*${(MSIZE[m] / 0.7).toFixed(2)}+.13`; s.fragmentShader = 'uniform sampler2D uGr,uGm;\n' + s.fragmentShader.replace('#include <color_fragment>', ` float nd=(1.-smoothstep(2.,9.,length(vWp-cameraPosition)))*${g.toFixed(2)};diffuseColor.rgb*=mix(1.,clamp(dot(texture2D(uGr,${at}).rgb,vec3(1.11)),.55,1.45),nd);\n#include <color_fragment>`).replace('mapN.z = sqrt(', `mapN.xy += (texture2D(uGm,${at}).xy*2.-1.)*nd*.9; mapN.z = sqrt(`); }; }
    // Ngói tráng men (hoàng lưu ly, thanh lưu ly) nhận ra từ màu: vàng ít lam, hoặc lục và lam trội hơn đỏ. Men bóng, sắc đổi theo từng viên và loang ở chỗ men mòn.
    if (m === 'tile') { const old = q.onBeforeCompile; q.onBeforeCompile = (s, r) => { old(s, r); s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
 float men=max(smoothstep(.34,.44,vColor.g/max(vColor.r,.004))*(1.-smoothstep(.18,.3,vColor.b/max(vColor.r,.004))),smoothstep(1.02,1.3,max(vColor.g,vColor.b)/max(vColor.r,.004)));float mon=smoothstep(.45,.8,ns(vec2(vWp.x+vWp.z*.7,vWp.y*1.3+vWp.z)*1.7)*.6+ns(vec2(vWp.x-vWp.z,vWp.y)*7.)*.45);roughnessFactor=mix(roughnessFactor,mix(.36,.72,mon),men);
 vec2 mv=vMapUv*vec2(11.,13.),mw=fwidth(mv);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.82),vec3(1.16),hs(floor(mv))),men*.55*(1.-smoothstep(.25,.8,max(mw.x,mw.y))));`); }; }
    // Khối đá đục xây so le: khối 1,1 × 0,5 m, mạch 8 mm, mỗi khối một sắc; mạch tan dần ở xa.
    if (m === 'dakhoi') { const old = q.onBeforeCompile; q.onBeforeCompile = (s, r) => { old(s, r); s.fragmentShader = s.fragmentShader.replace(' float a1=ns(', ` vec2 jp=vMapUv*2./vec2(1.1,.5);jp.x+=mod(floor(jp.y),2.)*.5+hs(vec2(floor(jp.y),3.))*.18;vec2 ji=floor(jp),jf=.5-abs(fract(jp)-.5),jw=max(fwidth(jp),vec2(1e-4)),jt=vec2(.0055,.012);vec2 jm=1.-smoothstep(jt,jt+jw*1.2,jf);float jn=max(jm.x,jm.y)*min(1.,min(jt.x/jw.x,jt.y/jw.y)*1.6+.12);diffuseColor.rgb*=mix(.84,1.12,hs(ji+7.))*mix(vec3(1.),mix(vec3(1.03,1.,.95),vec3(.95,.99,1.03),hs(ji+19.)),.8)*mix(1.,.42,jn);
 float a1=ns(`); }; }
    if (m === 'brick') { const old = q.onBeforeCompile; q.onBeforeCompile = (s, r) => { old(s, r); s.fragmentShader = s.fragmentShader.replace(' float a1=ns(', ' diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.4,.35,.25))),diffuseColor.rgb,.25);float a1=ns('); }; }
    if (m === 'rock') { const old = q.onBeforeCompile; q.onBeforeCompile = (s, r) => { old(s, r); s.uniforms.uLf = { value: ROCKLEAF() }; s.fragmentShader = 'uniform sampler2D uLf;\n' + s.fragmentShader.replace('void main() {', `vec2 gTan=vec2(0.);vec4 vomLa(vec2 p){p+=(vec2(ns(p*1.9),ns(p*2.1+5.))-.5)*.6;vec2 i=floor(p),f=fract(p),o=vec2(0.);float m=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),h=i+g,r=fract(sin(vec2(dot(h,vec2(127.1,311.7)),dot(h,vec2(269.5,183.3))))*43758.5453),d=g+.15+r*.7-f;float s=dot(d,d)*mix(.8,1.4,r.x);if(s<m){m=s;o=d;id=fract(r.x*7.3+r.y*3.1);}}return vec4(clamp(1.-m*1.6,0.,1.),id,-o);}\nvoid main() {`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(gTan!=vec2(0.)){vec3 tx=abs(vWn.y)>.6?vec3(gTan.x,0.,gTan.y):abs(vWn.x)>abs(vWn.z)?vec3(0.,gTan.y,gTan.x):vec3(gTan.x,gTan.y,0.);normal=normalize(mix(normal,normalize((viewMatrix*vec4(normalize(vWn*.75+vec3(0.,.35,0.)+tx),0.)).xyz)*faceDirection,.85));}').replace('#include <color_fragment>', `float g0=clamp((vColor.g-max(vColor.r,vColor.b))/max(vColor.g,.01)*3.2,0.,1.);vec2 lu=abs(vWn.y)>.6?vWp.xz:abs(vWn.x)>abs(vWn.z)?vWp.zy:vWp.xy;
 // Đá: thớ ngang, vệt nước chảy dọc và mảng ố; đá phiến xám chứ không trắng.
 float bed=ns(vec2(lu.x*.07,vWp.y*.62)),strk=ns(vec2((vWp.x+vWp.z)*.9,vWp.y*.07)),big=ns(lu*.05+9.);vec3 rc=vec3(dot(vColor.rgb,vec3(.33)))*mix(vec3(.66,.63,.57),vec3(.52,.54,.55),big)*mix(.72,1.12,bed)*mix(.55,1.1,smoothstep(.22,.6,strk));
 // Tán cây bám đá: từng vòm lá to nhỏ chồng nhau, sườn vòm bắt nắng, kẽ giữa các vòm tối, trên đó là vân lá thật.
 float cr=ns(lu*.62),cb=ns(lu*.17+5.);vec4 v1=g0>.02?vomLa(lu/3.1):vec4(0.),v2=g0>.02?vomLa(lu*.94+7.3):vec4(0.);vec3 lf=texture2D(uLf,lu*.33,-.9).rgb*.85+texture2D(uLf,lu*.11+.3,-.6).rgb*.3;lf*=mix(.2,1.05,smoothstep(0.,.8,v1.x*.55+v2.x*.45))*(.72+.5*cb)*mix(vec3(.62,.78,.8),vec3(1.12,.98,.7),v1.y*.6+v2.y*.4);
 // Cây bám theo gờ đá: mép tán lởm chởm cỡ mét, kèm bóng đổ dưới tán.
 float jag=ns(lu*.24+3.)*.42+ns(lu*.85)*.3+ns(lu*2.7)*.2+dot(lf,vec3(1.1))*.25,th=1.02-g0*.86,cov=smoothstep(th-.03,th+.03,jag+(bed-.5)*.16),und=smoothstep(th-.17,th,jag);
 diffuseColor.rgb=mix(diffuseColor.rgb*rc*mix(1.,.5,und),lf,cov);gTan=(v1.zw*.75+v2.zw*.55)*cov;`); }; }
    q.customProgramCacheKey = () => 'mat-' + m;
  }
  if (m === 'glow') q.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); };
  if (m === 'rock' || m === 'smooth' || m === 'glass') q.side = THREE.DoubleSide;
  if (isHd() && VAT[m]) boCanh(q, m);
  mats.set(m, q); return q;
}
/**
 * Đá chiếu ba mặt (triplanar): ảnh lấy theo toạ độ thật của từng điểm nên không bị kéo giãn ở cửa hang, vòm và vách cong, nơi không có cách trải ảnh nào đều.
 * Chỉ dùng cho khối hang; đá khác đã trải ảnh riêng và rẻ hơn.
 */
const baMat = (() => {
  let q: THREE.MeshStandardMaterial | null = null;
  return () => {
    if (q) return q; const g = material('rock') as THREE.MeshStandardMaterial, cu = g.onBeforeCompile; q = g.clone(); q.map = g.map; q.normalMap = g.normalMap;
    q.onBeforeCompile = (s, r) => {
      cu.call(g, s, r);
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', ` vec3 tpG=normalize(vWn),tpB=pow(abs(tpG),vec3(5.));tpB/=tpB.x+tpB.y+tpB.z;vec3 tpP=vWp/${MSIZE.rock.toFixed(1)};
 vec2 tpUv=tpB.x>max(tpB.y,tpB.z)?tpP.zy:tpB.y>tpB.z?tpP.xz:tpP.xy;
 vec3 tpX=texture2D(normalMap,tpP.zy).xyz,tpY=texture2D(normalMap,tpP.xz).xyz,tpZ=texture2D(normalMap,tpP.xy).xyz;float tpNham=tpX.b*tpB.x+tpY.b*tpB.y+tpZ.b*tpB.z;tpX=tpX*2.-1.;tpY=tpY*2.-1.;tpZ=tpZ*2.-1.;
 diffuseColor*=vec4(texture2D(map,tpP.zy).rgb*tpB.x+texture2D(map,tpP.xz).rgb*tpB.y+texture2D(map,tpP.xy).rgb*tpB.z,1.);`)
        .replace('texture2D( normalMap, vNormalMapUv ).b', 'tpNham')
        .replace(/vec3 mapN;[\s\S]*?normal = normalize\( tbn \* mapN \);/, ` vec3 tpO=vec3(0.,tpX.y,tpX.x)*tpB.x+vec3(tpY.x,0.,tpY.y)*tpB.y+vec3(tpZ.x,tpZ.y,0.)*tpB.z;normal=normalize(normal+(viewMatrix*vec4(tpO,0.)).xyz*normalScale.x);`)
        .replace(/vMapUv\*/g, 'tpUv*');
    };
    q.customProgramCacheKey = () => 'mat-rock3'; return q;
  };
})();
/** Nén pháp tuyến, màu thành số nguyên để cảnh nhiều chi tiết vẫn nhẹ bộ nhớ. */
const pack = <T extends Int8Array | Uint16Array>(a: number[], T: new (n: number) => T, k: number, s: number) => { const n = a.length / 3, o = new T(n * s); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) o[i * s + j] = Math.max(-k, Math.min(k, Math.round(a[i * 3 + j] * k))); o[i * s + 3] = k; } return o; };
/** Các ô chi tiết gần; hàm trả về bật tắt theo khoảng cách tới camera. */
export function nearCells(kit: Kit, group: THREE.Group) {
  const l: { o: THREE.Object3D; x: number; z: number; half: number; k: number }[] = [];
  for (const c of kit.near.values()) { const g = buckets(new Map([[c.mat, c.b]])); g.children.forEach((o) => { o.castShadow = false; }); g.visible = false; group.add(g); l.push({ o: g, x: c.x, z: c.z, half: c.half, k: c.k }); }
  return (x: number, z: number, r: number) => { for (const c of l) { const d = Math.max(Math.abs(c.x - x), Math.abs(c.z - z)) - c.half, q = r * c.k; c.o.visible = c.o.visible ? d < q + 6 * c.k : d < q; } };
}
/**
 * Chia khối tĩnh lớn thành ô vuông để card đồ hoạ bỏ qua ô nằm ngoài khung nhìn và ngoài vùng bóng. Chỉ xếp lại thứ tự tam giác, không bỏ hay sửa tam giác nào.
 * Khối nhỏ giữ nguyên: thêm lệnh vẽ sẽ đắt hơn phần tam giác tiết kiệm được.
 */
export function chiaO(b: Map<Mat, Bucket>, canh = 36, nguong = 24000, it = 3000): [Mat, Bucket][] {
  const out: [Mat, Bucket][] = [];
  for (const [m, q] of b) {
    const n = q.pos.length / 9; if (n < nguong) { out.push([m, q]); continue; }
    const o = new Map<string, number[]>(); for (let t = 0; t < n; t++) { const i = t * 9, k = `${Math.floor((q.pos[i] + q.pos[i + 3] + q.pos[i + 6]) / 3 / canh)},${Math.floor((q.pos[i + 2] + q.pos[i + 5] + q.pos[i + 8]) / 3 / canh)}`, l = o.get(k); if (l) l.push(t); else o.set(k, [t]); }
    const le: number[] = [], nhom: number[][] = []; for (const l of o.values()) if (l.length < it) for (const t of l) le.push(t); else nhom.push(l); if (le.length) nhom.push(le);
    const lay = (a: number[], s: number, l: number[]) => { if (!a.length) return []; const r = new Array<number>(l.length * s); let w = 0; for (const t of l) for (let j = t * s, e = j + s; j < e; j++) r[w++] = a[j]; return r; };
    for (const l of nhom) out.push([m, { pos: lay(q.pos, 9, l), nor: lay(q.nor, 9, l), uv: lay(q.uv, 6, l), col: lay(q.col, 9, l), gay: lay(q.gay, 4, l) }]);
    q.pos = []; q.nor = []; q.uv = []; q.col = []; q.gay = [];
  }
  return out;
}
export function buckets(b: Iterable<[Mat, Bucket]>): THREE.Group {
  const g = new THREE.Group();
  for (const [m, q] of b) { if (!q.pos.length) continue; const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); e.setAttribute('normal', new THREE.BufferAttribute(pack(q.nor, Int8Array, 127, 4), 4, true)); e.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); e.setAttribute('color', new THREE.BufferAttribute(pack(q.col, Uint16Array, 65535, 4), 4, true)); if (q.gay.length) { const n = q.gay.length / 4, a = new Uint16Array(n * 12), H = THREE.DataUtils.toHalfFloat; for (let t = 0; t < n; t++) for (let j = 0; j < 3; j++) { const o = t * 12 + j * 4; for (let i = 0; i < 3; i++) { const v = q.gay[t * 4 + i]; a[o + i] = i === j || v >= XA ? H(Math.min(v, XA)) : 0; } a[o + 3] = H(-q.gay[t * 4 + 3]); } e.setAttribute('gay', new THREE.Float16BufferAttribute(a, 4)); } q.gay = []; q.pos = []; q.nor = []; q.uv = []; q.col = []; const o = new THREE.Mesh(e, material(m)); o.castShadow = m !== 'glow'; o.receiveShadow = m !== 'glow'; g.add(o); }
  return g;
}

export interface Built { group: THREE.Group; plants: PlantField; height: HeightFn; anim: ((t: number, dt: number) => void)[]; grassMask: (x: number, z: number) => boolean; water: THREE.ShaderMaterial | null; matNuoc: THREE.Mesh | null; falls: THREE.ShaderMaterial[] | null; clouds: THREE.ShaderMaterial | null; color: (x: number, z: number, h: number, out: THREE.Color) => THREE.Color; dispose: () => void }

export function realize(kit: Kit, bd: Backdrop | null, q: { tex: number; plants: number }): Built {
  const group = new THREE.Group(), anim: Built['anim'] = [], base = heightField(kit, bd, !!kit.vung), height: HeightFn = kit.field ? (x, z) => { let h = base(x, z); for (let i = 0; i < 9; i++) { const q = kit.field!.h(x + ((i % 3) - 1) * 1.6, z + (Math.floor(i / 3) - 1) * 1.6); if (q != null) h = Math.min(h, q - 0.35); } return h; } : base, own: { dispose(): void }[] = [];
  const st = buckets(chiaO(kit.buckets)); group.add(st);
  // -------- nền
  const [lA, lB, far0] = BIOME[kit.biome], shore = kit.water === 'sea' ? 1 : kit.water === 'local' ? 0.6 : 0, mA = GR.mean[lA] ?? new THREE.Color(0.1, 0.13, 0.05), mB = GR.mean[lB] ?? mA, mS = GR.mean[LAYER.beach] ?? mA, farC = lin(far0);
  /** Màu nền gần đúng tại một điểm, dùng để nhuộm cỏ cho khớp mặt đất. */
  const colorAt = (x: number, z: number, h: number, out: THREE.Color) => { const n = smooth(-0.1, 0.3, fbm(x * 0.05, 1, z * 0.05, 3)); out.copy(mA).lerp(mB, n * 0.6); if (kit.xanh) out.lerp(GR.mean[LAYER.grass] ?? out, smooth(kit.xanh - 0.6, kit.xanh + 1.6, h)); if (shore) out.lerp(mS, smooth(-0.02, -0.4, h + (kit.water === 'local' ? 0.36 : 0)) * shore); return out.multiplyScalar(1.15); };
  const vung = kit.vung, NGOAI = vung ? OUTER * VI_TU : OUTER;
  {
    const N = 200, S = N + 1, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color(), nh = lin(kit.nhuom);
    const push = (x: number, z: number) => { const h = height(x, z) - (kit.chim?.(x, z) ?? 0); pos.push(x, h, z); const n = fbm(x * 0.03, 2, z * 0.03, 3); c.setRGB(1 + n * 0.3, 1 + n * 0.22, 1 + n * 0.1); if (kit.nhuom !== 0xffffff) c.multiply(nh); col.push(c.r, c.g, c.b); uv.push(x / (2 * INNER) + 0.5, 0.5 - z / (2 * INNER)); };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) push((i / N - 0.5) * 2 * INNER, (j / N - 0.5) * 2 * INNER);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * S + i; idx.push(a, a + S, a + 1, a + 1, a + S, a + S + 1); }
    if (!kit.cave) {
      const rim: [number, number, number][] = []; for (let i = 0; i < N; i++) rim.push([i / N * 2 - 1, -1, i]); for (let i = 0; i < N; i++) rim.push([1, i / N * 2 - 1, i * S + N]); for (let i = 0; i < N; i++) rim.push([1 - (i / N) * 2, 1, N * S + N - i]); for (let i = 0; i < N; i++) rim.push([-1, 1 - (i / N) * 2, (N - i) * S]);
      let prev = rim.map((r) => r[2]); const K = 42, noi = (cur: number[]) => { for (let i = 0; i < rim.length; i++) { const j = (i + 1) % rim.length; idx.push(prev[i], prev[j], cur[i], prev[j], cur[j], cur[i]); } prev = cur; }; let INNER = 200;
      if (vung) { const b = q.tex > 2048 ? 3.25 : q.tex > 1024 ? 4 : 6.5; for (let s = 200 + b; s < BIEN + 0.1; s += b) noi(rim.map(([a, c]) => { push(a * s, c * s); return pos.length / 3 - 1; })); INNER = BIEN; }
      for (let k = 1; k <= K; k++) { const s = INNER * Math.pow(NGOAI / INNER, k / K), cur: number[] = []; const f = k / K; for (const [a, b] of rim) { const l = Math.hypot(a, b), rr = 1 + (1 / l - 1) * f; cur.push(pos.length / 3); push(a * s * rr, b * s * rr); } noi(cur); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const lat = vung ? [...vung.lat(), ...kit.paves] : kit.paves, dau = lat.length - kit.paves.length, map = groundCanvas(lat, q.tex, INNER, vung, dau), ids = paveIds(lat, INNER, vung), map2 = vung ? groundCanvas(lat, q.tex, BIEN, vung, dau) : map, ids2 = vung ? paveIds(lat, BIEN, vung) : ids; own.push(g, map, ids, map2, ids2); if (bd?.sat) own.push(bd.sat);
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, map, roughness: 1 }); m.defines = { ...m.defines, DAT: 1 }; own.push(m);
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uMap2: { value: map2 }, uId2: { value: ids2 }, uR: { value: vung ? new THREE.Vector4(1, BIEN, 445, 640) : new THREE.Vector4(0, BIEN, 130, 270) }, uGC: { value: GR.c }, uGN: { value: GR.n }, uId: { value: ids }, uSat: { value: bd?.sat ?? null }, uL: { value: new THREE.Vector4(lA, lB, shore, bd?.sat && kit.backdrop ? 1 : 0) }, uF: { value: farC }, uN: { value: new THREE.Vector2(Math.cos(kit.north * D2), Math.sin(kit.north * D2)) }, uX: { value: kit.xanh || 1e4 }, uBT: { value: kit.batTrang ? 1 : 0 }, uRg: { value: kit.rung }, uCat: { value: new THREE.Color(...kit.cat) }, uK: { value: new THREE.Vector3(kit.steepRock ? 1 : 0, bd ? 10 / bd.size / (vung ? VI_TU : 1) : 0, kit.backdrop ? 1 : 0) } });
      s.vertexShader = 'varying vec3 vWp;varying vec3 vWn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp=position;vWn=normal;');
      s.fragmentShader = `varying vec3 vWp;varying vec3 vWn;uniform sampler2DArray uGC,uGN;uniform sampler2D uId,uSat,uMap2,uId2;uniform vec4 uR;uniform vec4 uL;uniform vec2 uN;uniform vec3 uF,uK,uCat;uniform float uX,uBT,uRg;const float INR=${INNER.toFixed(1)};vec2 gBT=vec2(0.);const float LS[14]=float[14](${LSIZE.map((v) => v.toFixed(2)).join()});const vec3 LG[14]=vec3[14](${LGAIN.map((v) => `vec3(${v.map((q) => q.toFixed(2)).join()})`).join()});${NOISE2}
vec2 vTan=vec2(0.);/* chỗ nước đọng: nền lát, đường nhựa đọng nhiều, bãi cỏ thấm hết */float vDong=.12;vec4 tanCay(vec2 p){p+=(vec2(ns(p*1.7),ns(p*1.9+5.))-.5)*.75+(vec2(ns(p*5.3),ns(p*5.7+3.))-.5)*.22;vec2 i=floor(p),f=fract(p),o=vec2(0.);float m=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),h=i+g;vec2 r=fract(sin(vec2(dot(h,vec2(127.1,311.7)),dot(h,vec2(269.5,183.3))))*43758.5453);vec2 d=g+.15+r*.7-f;float s=dot(d,d)*mix(.8,1.35,r.x);if(s<m){m=s;o=d;id=fract(r.x*7.3+r.y*3.1);}}return vec4(clamp(1.-m*1.5,0.,1.),id,-o*1.1);}
vec2 lp(float l,vec2 p){return p/LS[int(l)];}
vec2 rt(vec2 p){return vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)+31.7;}
` + s.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', `
 vec2 P=vWp.xz;float D=length(P);vec3 wn=normalize(vWn);float mac=ns(P*.07)*.55+ns(P*.31)*.45,brk=smoothstep(.38,.62,ns(P*.42+9.));
 vec3 cA=mix(texture(uGC,vec3(lp(uL.x,P),uL.x)).rgb,texture(uGC,vec3(lp(uL.x,rt(P)),uL.x)).rgb,brk),cB=texture(uGC,vec3(lp(uL.y,rt(P)),uL.y)).rgb*LG[int(uL.y)];cA*=LG[int(uL.x)];
 float wB=smoothstep(.46,.66,mac+(dot(cB,vec3(.33))-dot(cA,vec3(.33)))*1.2)*.85;vec3 gc=mix(cA,cB,wB)*vColor.rgb;{/* đồng cỏ thật có mảng úa, mảng rậm, chỗ mòn */float ua=smoothstep(.5,.8,ns(P*.045+40.)*.6+ns(P*.17+11.)*.4),ram=ns(P*.55+70.)*.6+ns(P*2.1+3.)*.4;gc*=mix(vec3(1.),vec3(1.38,1.06,.66),ua*.62)*mix(.74,1.2,ram);}gc*=uCat;
 if(uX<999.){float gx=smoothstep(uX-.6,uX+1.6,vWp.y+(mac-.5)*3.);gc=mix(gc,mix(texture(uGC,vec3(lp(0.,P),0.)).rgb*LG[0],texture(uGC,vec3(lp(1.,rt(P)),1.)).rgb*LG[1],smoothstep(.35,.65,mac))*vColor.rgb,gx);}
 float st=smoothstep(uK.x>.5?.86:.8,uK.x>.5?.62:.55,wn.y+(mac-.5)*.12);vec2 rp=wn.y>.7+(brk-.5)*.08?P:abs(wn.x)>abs(wn.z)?vWp.zy:vWp.xy;vec2 rq=vec2(rp.x*.83-rp.y*.56,rp.x*.56+rp.y*.83);float ra=smoothstep(.36,.64,ns(rp*.13+3.)*.6+ns(rp*.41)*.4),rb=ns(vec2(rp.x*.035,vWp.y*.3+ns(rp*.05)*3.)),rv=ns(vec2(rp.x*.45,vWp.y*.05));
 // Vách đá: hai cỡ ảnh xoay lệch để không lộ ô lặp, thêm tầng đá, vệt nước và mảng rêu.
 vec3 rk=mix(texture(uGC,vec3(lp(4.,rp),4.)).rgb,texture(uGC,vec3(lp(4.,rq*.62)+.43,4.)).rgb,ra)*LG[4]*mix(.62,1.18,rb)*mix(.7,1.08,rv);/* ảnh đá gốc ngả tím và vàng rêu: kéo về xám đá, rêu do mảng dưới đây tô lại */rk=mix(vec3(dot(rk,vec3(.34,.4,.26))),rk,.38)*vec3(1.03,1.,.94);rk=mix(rk,rk*vec3(.62,.8,.42),smoothstep(.5,.75,ns(rp*.09+21.))*.7);gc=mix(gc,rk,st);
 float ds=smoothstep(uRg,uRg*1.76,D)*max(uK.z,step(uRg,169.));st*=mix(1.,smoothstep(uK.x>.5?.8:.42,uK.x>.5?.6:.26,wn.y+(mac-.5)*.2),ds);
 // Sườn đồi ngoài khu di tích phủ rừng, càng dốc càng kín; bãi thoải giữ cỏ.
 float rung=ds*(1.-st)*smoothstep(.985,.93,wn.y+(mac-.5)*.05)*smoothstep(3.,10.,vWp.y);if(rung>.02){vec4 c1=tanCay(P/8.5);vec3 la=mix(uF*1.25,gc,.35)*mix(vec3(.5,.52,.42),vec3(1.),step(169.,uRg))*mix(.56,1.3,smoothstep(.0,.85,c1.x))*mix(.75,1.25,ns(P*1.1)*.6+ns(P*2.9)*.4)*mix(vec3(.8,.92,.8),vec3(1.26,1.12,.7),c1.y);gc=mix(gc,la,rung);vTan=c1.zw*rung*.6;}
 /* ao hồ: chỉ mép nước lộ bùn, chỗ trũng khác vẫn là cỏ */float bo=uL.z>.1&&uL.z<.9?.36:0.;float sh=uL.z*smoothstep(-.04,-.42,vWp.y+bo+(mac-.5)*(bo>0.?.12:.3))*(1.-st*.8),wet=uL.z*smoothstep(-.3,-.62,vWp.y+bo*.3);vec3 sd=texture(uGC,vec3(lp(13.,P),13.)).rgb*LG[13]*uCat;gc=mix(gc,sd,sh)*mix(1.,.55,wet);
 float fr=smoothstep(uR.z,uR.w,D)*uK.z;if(fr>0.){vec3 sc=uL.w>.5?texture2D(uSat,vec2((P.x*uN.x-P.y*uN.y)*uK.y+.5,.5-(P.x*uN.y+P.y*uN.x)*uK.y)).rgb*vec3(.6,.66,.55):uF*(.8+mac*.5);float mk=smoothstep(.1,.22,dot(sc,vec3(.33)))*smoothstep(14.,34.,vWp.y);sc=mix(sc,uF*(.7+mac*.6),mk);/* mây trắng trong ảnh vệ tinh trên núi: thay bằng màu rừng */float gr=smoothstep(-.01,.05,sc.g-max(sc.r,sc.b)*.96);sc=mix(sc,vec3(dot(sc,vec3(.33)))*vec3(.92,1.06,.66),.45*gr);
  // Tán rừng xa: nhiều cỡ hạt xoay lệch nhau nên không lộ ô lặp; hõm giữa các tán tối hơn.
  float d1=dot(texture(uGC,vec3(P/23.,1.)).rgb,vec3(.33)),d2=dot(texture(uGC,vec3(rt(P)/71.+.37,1.)).rgb,vec3(.33)),lp1=ns(P*.31),lp2=ns(P*.083+7.),lump=smoothstep(.12,.75,lp1*.6+lp2*.4);float dl=mix(clamp((d1+d2)/.15,.5,1.7),1.,.35)*mix(1.,.42+.95*lump,gr);
  float cl=smoothstep(uK.x>.5?.8:.42,uK.x>.5?.62:.26,wn.y+(mac-.5)*.2),gk=mix(.35,1.,gr)*(1.-cl*.9),xm=1.-smoothstep(900.,2200.,D);sc=mix(sc,rk*.62,cl*.75);
  // Từng tán cây: ô ngẫu nhiên hai cỡ, mỗi ô một vòm có sườn sáng, kẽ tối và sắc lá riêng.
  if(gk*xm>.02){vec4 c1=tanCay(P/9.5),c2=tanCay(rt(P)/21.);float k2=smoothstep(200.,900.,D),vo=mix(c1.x,c2.x,k2*.6),sac=mix(c1.y,c2.y,.45);vTan=vTan*(1.-fr)+(c1.zw*(1.-k2*.6)+vec2(c2.z*.8+c2.w*.6,-c2.z*.6+c2.w*.8)*.8*k2)*gk*xm*fr*.6;vec3 la=sc*mix(.6,1.24,smoothstep(.0,.85,vo))*mix(.8,1.2,ns(P*.9))*mix(vec3(.8,.92,.8),vec3(1.24,1.12,.72),sac);sc=mix(sc,la,gk*xm);}
  gc=mix(gc,sc*mix(1.,dl,.5*(1.-smoothstep(500.,1300.,D))),fr);st*=1.-fr;}
 vec2 u2=P/(2.*uR.y)+.5;vec4 pv=texture2D(map,vMapUv),pw=texture2D(uMap2,vec2(u2.x,1.-u2.y));float ng=max(abs(P.x),abs(P.y)),pid=texture2D(uId,vec2(vMapUv.x,1.-vMapUv.y)).r;if(ng>199.6){pv=uR.x>.5&&ng<uR.y?pw:vec4(0.);pid=texture2D(uId2,u2).r;}pid=floor(pid*255.+.5)-1.;
 // Mép đất, cát với cỏ: dò lại ở điểm lệch theo nhiễu nên ranh giới lồi lõm từng mảng như bị giẫm mòn, không còn đường cắt thẳng. Nền lát giữ mép thẳng.
 float cdg=length(vWp-cameraPosition),me=0.;bool mem=pid<0.||(pid>10.5&&pid<11.5)||(pid>1.5&&pid<2.5)||(pid>-.5&&pid<.5);if(mem&&ng<199.&&cdg<150.){vec2 lc=((vec2(ns(P*.55),ns(P*.6+31.))-.5)*1.7+(vec2(ns(P*2.3+5.),ns(P*2.1+17.))-.5)*.8+(vec2(ns(P*8.),ns(P*7.+3.))-.5)*.25)/(2.*INR),q=vMapUv+vec2(lc.x,-lc.y);float p2=floor(texture2D(uId,vec2(q.x,1.-q.y)).r*255.+.5)-1.;if(p2<0.||(p2>10.5&&p2<11.5)||(p2>1.5&&p2<2.5)||(p2>-.5&&p2<.5)){pid=p2;pv=texture2D(map,q);}}
 float pa=smoothstep(.1,.9,pv.a);float nl=uL.x,nk=1.;
 // Nền lát sát bãi cỏ: đất và rêu lấn vào mép, đọng trong mạch.
 if(!mem&&cdg<70.&&ng<199.){for(int i=0;i<4;i++){float a=float(i)*1.5708+.4;vec2 q=vMapUv+vec2(cos(a),sin(a))*(.22+.5*ns(P*1.3+float(i)*7.))/(2.*INR);float p2=texture2D(uId,vec2(q.x,1.-q.y)).r*255.;me+=p2<.5||(p2>11.5&&p2<12.5)||(p2>.5&&p2<1.5)?.5:0.;}me=min(me,1.)*smoothstep(.3,.62,ns(P*1.9)*.55+ns(P*6.3)*.45)*(1.-smoothstep(45.,70.,cdg));}
 if(pid>=0.&&pa>0.){vec3 pc=pv.rgb/max(pv.a,.001);if(pid<13.5){if(abs(pid-10.)>.5)pc=mix(pc,vec3(max(pc.r,max(pc.g,pc.b))),step(.06,max(pc.b,pc.g)-pc.r));/* vạch sơn chỉ nằm trên nhựa đường, không tràn sang gạch */vec3 q=texture(uGC,vec3(lp(pid,P),pid)).rgb*LG[int(pid)];if(pid>6.5&&pid<7.5)q=dot(q,vec3(.4,.35,.25))*vec3(1.42,.86,.68);
  // Gạch Bát Tràng 30 cm lát so le: mỗi viên một sắc, viên mòn viên rêu, mạch vữa tối.
  if(uBT>.5&&pid>6.5&&pid<7.5){vec2 g=P/.3;float hg=floor(g.y);g.x+=mod(hg,2.)*.5;vec2 id=floor(g),f=fract(g)-.5;float r1=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453),r2=fract(r1*57.31),am=ns(P*.23+3.)*.6+ns(P*.9)*.4,w=max(fwidth(g.x),fwidth(g.y)),mach=smoothstep(.455-w,.485,max(abs(f.x),abs(f.y)))*(1.-smoothstep(.25,.9,w));
   vec3 vien=mix(vec3(.2,.088,.052),vec3(.27,.135,.085),r1);vien=mix(vien,vec3(.115,.085,.07),step(.8,r2)*.75);vien*=mix(.8,1.12,dot(q,vec3(1.1)));vien=mix(vien,vien*vec3(.55,.62,.45),smoothstep(.45,.72,am+(r2-.5)*.25)*.8);q=mix(vien,vec3(.055,.05,.04),mach*.85);gBT=f*smoothstep(.36,.5,abs(f))*(1.-smoothstep(.1,.5,w));}
  float son=abs(pid-10.)<.5?clamp(max(pc.b,pc.g)-pc.r,0.,1.):0.;vec3 mau=pc.b>pc.g?vec3(.6,.6,.57):vec3(.62,.42,.07);if(son>0.)pc=vec3(1.);pc*=q*mix(.72,1.12,smoothstep(.25,.7,ns(P*.18)*.6+ns(P*1.1)*.4));pc=mix(pc,mau,son*mix(.45,.92,smoothstep(.2,.55,ns(P*2.3)*.6+ns(P*9.)*.4)));if(me>0.)pc=mix(pc,mix(vec3(.062,.05,.032),vec3(.05,.062,.022),ns(P*3.1))*(.6+.8*dot(q,vec3(1.2))),me*.5);}else pc*=.55+1.1*dot(cA,vec3(.33))/.13*.5;gc=mix(gc,pc,pa);if(pa>.5&&pid<13.5){nl=pid;st=0.;sh=0.;vDong=pid<.5||pid>1.5&&pid<2.5?.12:1.;}}
 vec3 nt;vec2 np=P;if(st>.5){nl=4.;np=rp;}else if(sh>.5)nl=13.;nt=texture(uGN,vec3(lp(nl,np),nl)).rgb;float cd=length(vWp-cameraPosition),nf=1.-smoothstep(60.,170.,cd);${isHd() ? 'float nd=(1.-smoothstep(2.,9.,cd))*(nl>6.5&&nl<10.5?.7:nl>3.5&&nl<4.5?.6:0.);nt.xy+=(texture(uGN,vec3(np*1.7,9.)).xy-.5)*nd;gc*=mix(1.,clamp(dot(texture(uGC,vec3(np*1.7,9.)).rgb*LG[9],vec3(1.)),.6,1.4),nd*.6);' : ''}diffuseColor.rgb=gc;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.75,1.,nt.b),.32,wet);')
        .replace('#include <normal_fragment_maps>', 'vec2 nx=(nt.xy*2.-1.)*1.25*nf;if(gBT!=vec2(0.))nx+=vec2(gBT.x,-gBT.y)*.9;if(vTan!=vec2(0.))wn=normalize(wn+vec3(vTan.x,0.,vTan.y));vec3 wn2=st>.5?normalize(wn+(abs(wn.x)>abs(wn.z)?vec3(0.,nx.y,nx.x):vec3(nx.x,nx.y,0.))):normalize(wn+vec3(nx.x,0.,-nx.y));normal=normalize((viewMatrix*vec4(wn2,0.)).xyz);');
    };
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; group.add(mesh);
  }
  // -------- hang
  if (kit.hang) { const { trong, ngoai } = kit.hang.luoi(); for (const q of [trong, ngoai]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(q.col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); g.setIndex(q.idx); g.computeVertexNormals(); own.push(g); const m = new THREE.Mesh(g, kit.hang.dat ? material('plaster') : baMat()); m.castShadow = m.receiveShadow = true; group.add(m); } }
  if (kit.cave) {
    const { r, h, long } = kit.cave, nu = 96, nv = 40, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], base = lin(kit.cave.color), dk = lin(0x6b5a48), c = new THREE.Color();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = (i / nu) * 6.28319, b = -0.22 + (j / nv) * 1.79, n = fbm(Math.sin(a) * 2.6 + 9, b * 3.2, Math.cos(a) * 2.6, 5), k = 1 + 0.3 * n, cb = Math.cos(b); pos.push(Math.sin(a) * cb * r * k * 1.08, Math.sin(b) * h * k * 1.08, Math.cos(a) * cb * r * k * long * 1.08); c.copy(dk).lerp(base, smooth(-0.35, 0.3, n)); col.push(c.r, c.g, c.b); uv.push((i / nu) * r * 0.8, b * h * 0.12); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); own.push(g); group.add(new THREE.Mesh(g, material('rock')));
  }
  // -------- nước
  const thac = kit.falls.length ? dungThac(kit.falls) : null;
  let water: THREE.ShaderMaterial | null = null, matNuoc: THREE.Mesh | null = null;
  if (kit.water !== 'none' || vung?.coNuoc) {
    const sea = kit.water === 'sea', n = vung ? 230 : 150, R = sea ? 3600 : vung?.coNuoc ? BIEN : INNER, G0 = vung ? 450 : 210, G1 = vung ? 0.84 : 0.72, ngoai = (x: number, z: number) => kit.water !== 'none' && Math.max(Math.abs(x), Math.abs(z)) <= INNER + 2 || sea || !!vung && vung.uot(x, z) > 0.02, pos: number[] = [], dep: number[] = [], idx: number[] = [], warp = (t: number) => { const s = Math.abs(t); return Math.sign(t) * (s < G1 ? (s / G1) * G0 : G0 + ((s - G1) / (1 - G1)) ** 2 * (R - G0)); };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 - 1, b = j / n * 2 - 1, x = sea ? warp(a) : a * R, z = sea ? warp(b) : b * R; pos.push(x, 0, z); dep.push(ngoai(x, z) ? -0.6 - height(x, z) : -9); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, d = [a, a + 1, a + n + 1, a + n + 2].map((k) => dep[k]); if (Math.max(...d) < 0) continue; for (const k of [a, a + 1, a + n + 1, a + n + 2]) if (dep[k] === -9) dep[k] = -0.3; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('depth', new THREE.Float32BufferAttribute(dep, 1)); { const so = new Float32Array(dep.length); if (thac?.chan.length) for (let i = 0; i < so.length; i++) if (dep[i] > -9) so[i] = doSoi(thac.chan, pos[i * 3], pos[i * 3 + 2]); g.setAttribute('soi', new THREE.BufferAttribute(so, 1)); } g.setIndex(idx); water = waterMaterial(); own.push(g, water);
    const duc = kit.duc ?? (sea ? 0 : 0.35), base = new THREE.Color(!sea && kit.waterColor === 0x2f7f86 ? 0x567a56 : kit.waterColor); /* ao hồ nước ngọt thường xanh rêu */ if (!sea && base.b > base.r) base.lerp(new THREE.Color(0x5a7348), 0.45); water.uniforms.deep.value = base.clone().multiplyScalar(0.62 + 0.3 * duc); water.uniforms.duc.value = duc; water.uniforms.shallow.value = base.clone().lerp(new THREE.Color(sea ? 0xd9f2df : 0xb4c096), (sea ? 0.42 : 0.3) * (1 - duc));
    const m = new THREE.Mesh(g, water); m.position.y = -0.6; m.renderOrder = 1; group.add(m); matNuoc = m; const w = water; anim.push((t) => { w.uniforms.t.value = t; });
  }
  // -------- thác
  let falls: THREE.ShaderMaterial[] | null = null;
  if (thac) { const h = thac; falls = [h.mat, h.suong]; own.push(h); group.add(...h.vat); anim.push((t) => { h.mat.uniforms.t.value = h.suong.uniforms.t.value = t; }); }
  // -------- cây
  const plants = new PlantField(kit, q.plants, height, bd, q.tex > 2048); group.add(plants.group);
  // -------- biển chữ
  const bien = new Map<string, THREE.MeshStandardMaterial>(); // biển giống hệt nhau dùng chung một ảnh
  for (const s of kit.signs) { const khoa = [s.text, s.w, s.h, s.bg, s.fg, s.vertical, s.tron].join('|'); let m = bien.get(khoa); if (!m) { const t = signTex(s.text, s.w, s.h, s.bg, s.fg, s.vertical, s.tron); m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 }); bien.set(khoa, m); own.push(t, m); } const o = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, 0.07), m); o.applyMatrix4(s.m); own.push(o.geometry); group.add(o); }
  // -------- cờ
  if (kit.flags.length) flagMeshes(kit, group, own);
  // -------- vật chuyển động
  for (const d of kit.dyn) {
    const o = buckets(d.kit.buckets); o.position.set(d.x, d.y, d.z); o.rotation.y = d.r; group.add(o); if (d.kit.flags.length) flagMeshes(d.kit, o, own); own.push({ dispose: () => o.traverse((m) => m instanceof THREE.Mesh && m.geometry.dispose()) });
    const ph = d.x * 0.7 + d.z * 0.3; if (d.kind === 'spin') anim.push((t) => { o.rotation.set(0, d.r, 0); o.rotateZ(t * d.speed * 0.8 + ph); }); else anim.push((t) => { o.position.y = d.y + Math.sin(t * 0.9 + ph) * 0.09; o.rotation.x = Math.sin(t * 0.7 + ph) * 0.022; o.rotation.z = Math.cos(t * 0.8 + ph) * 0.03; if (d.kind === 'sail') { const s = Math.sin(t * 0.04 * d.speed + ph) * 26; o.position.x = d.x + Math.sin(d.r) * s; o.position.z = d.z + Math.cos(d.r) * s; } });
  }
  // -------- cảnh xa: rừng / làng / phố
  if (kit.backdrop && !kit.cave) distant(kit, height, group, own, bd);
  // -------- mặt nạ cỏ
  const lat = (x: number, z: number) => { const q = kit.paved(x, z, 0.35); return !!q && q !== 'grass'; };
  const nuocCo = kit.water === 'sea' ? -0.12 : kit.water === 'local' ? -0.5 : -99, G = 280, mask = new Uint8Array(G * G); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = i - G / 2 + 0.5, z = j - G / 2 + 0.5; if (kit.grassy > 0 && !(kit.hang && kit.hang.at(x, z).o < 0 && kit.hang.toi(x, z) + (kit.hang.lo.length ? 0 : 1) > 0.1) && height(x, z) > nuocCo && kit.field?.h(x, z) == null && (kit.biome !== 'sand' || (kit.xanh > 0 && height(x, z) > kit.xanh + 0.4) || Math.sin(x * 0.21 + Math.sin(z * 0.13) * 2.1) * Math.cos(z * 0.17 + Math.sin(x * 0.09) * 1.7) > 0.72) && !lat(x, z)) mask[j * G + i] = 1; }
  for (const b of [...kit.boxes, ...kit.floors]) { const R = Math.hypot(b.hw, b.hd) + 1; for (let z = Math.floor(b.z - R); z <= b.z + R; z++) for (let x = Math.floor(b.x - R); x <= b.x + R; x++) { const dx = x + 0.5 - b.x, dz = z + 0.5 - b.z, i = x + G / 2, j = z + G / 2; if (i >= 0 && j >= 0 && i < G && j < G && Math.abs(dx * b.c - dz * b.s) < b.hw + 0.4 && Math.abs(dx * b.s + dz * b.c) < b.hd + 0.4) mask[j * G + i] = 0; } }
  const grassMask = (x: number, z: number) => { const i = Math.floor(x + G / 2), j = Math.floor(z + G / 2); if (i >= 0 && j >= 0 && i < G && j < G) return mask[j * G + i] === 1 && !vung?.tham(x, z); return !!vung && kit.grassy > 0 && kit.biome !== 'sand' && !vung.tren(x, z) && !vung.tham(x, z) && !(vung.pho && [0, 1, 2, 3].some((e) => vung.tren(x + [2.6, -2.6, 0, 0][e], z + [0, 0, 2.6, -2.6][e]))) && vung.dat(x, z) !== 1 && vung.dat(x, z) !== 7 && vung.uot(x, z) < 0.12 && height(x, z) > nuocCo && !kit.gan(x, z).boxes.some((b) => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c - dz * b.s) < b.hw + 1 && Math.abs(dx * b.s + dz * b.c) < b.hd + 1; }) && !lat(x, z); };
  let clouds: THREE.ShaderMaterial | null = null; if (kit.clouds !== null) { clouds = cloudMaterial(); const cm = clouds, g = new THREE.PlaneGeometry(1700, 1700); g.rotateX(-Math.PI / 2); own.push(g, cm); const o = new THREE.InstancedMesh(g, cm, CLOUDS), m = new THREE.Matrix4(); for (let i = 0; i < CLOUDS; i++) o.setMatrixAt(i, m.makeTranslation(0, kit.clouds + i * 1.15, 0)); o.frustumCulled = false; o.renderOrder = 4; group.add(o); anim.push((t) => { cm.uniforms.t.value = t; }); }
  return { group, plants, height, anim, grassMask, water, matNuoc, falls, clouds, color: colorAt, dispose: () => { own.forEach((o) => o.dispose()); st.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose()); plants.dispose(); } };
}
export const puffTex = () => canvasTex('puff', 64, (c, s) => { const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, s, s); c.fillStyle = g; c.fillRect(0, 0, s, s); });

const flagMat = new Map<string, THREE.MeshStandardMaterial>();
function flagMeshes(kit: Kit, g: THREE.Group, own: { dispose(): void }[]) {
  for (const f of kit.flags) {
    let m = flagMat.get(f.kind); if (!m) { m = new THREE.MeshStandardMaterial({ map: flagTex(f.kind), side: THREE.DoubleSide, roughness: 0.75, emissive: 0xffffff, emissiveMap: flagTex(f.kind), emissiveIntensity: 0.14 }); m.onBeforeCompile = (s) => { s.uniforms.uW = wind; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float fw=uv.x;transformed.z+=sin(uv.x*7.-uW*4.6+uv.y)*.11*fw*max(1.,position.x*.5);transformed.y-=fw*fw*.12*max(1.,position.x*.4);'); }; flagMat.set(f.kind, m); }
    const sq = f.kind !== 'vn' ? 1 : 0.667, e = new THREE.PlaneGeometry(f.w, f.w * sq, 16, 6); e.translate(f.w / 2, (f.w * sq) / 2, 0); own.push(e); const o = new THREE.Mesh(e, m); o.applyMatrix4(f.m); o.castShadow = true; g.add(o);
  }
}
function distant(kit: Kit, height: HeightFn, g: THREE.Group, own: { dispose(): void }[], bd: Backdrop | null) {
  const r = rng(kit.id.length * 911), m4 = new THREE.Matrix4(), c = new THREE.Color(), qu = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), city = kit.biome === 'city', bdx = bd; void bdx;
  const place = (n: number, r0: number, r1: number) => { const o: [number, number, number][] = []; for (let i = 0; i < n * 2 && o.length < n; i++) { const a = r() * 6.283, d = r0 + (r1 - r0) * r() ** 0.8, x = Math.sin(a) * d, z = Math.cos(a) * d, h = height(x, z); if (h > (kit.water === 'none' ? -1e9 : 0)) o.push([x, h, z]); } return o; };
  if (city) {
    const xa = kit.vung ? VI_TU : 1, pts = place((kit.skyline ? 560 : 260) * (kit.vung ? 2 : 1), kit.vung ? 462 : kit.real ? 245 : 172, 640 * xa), e = new THREE.BoxGeometry(1, 1, 1); e.translate(0, 0.5, 0); const wt = canvasTex('win', 256, (k, s, q) => { k.fillStyle = '#eee'; k.fillRect(0, 0, s, s); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { k.fillStyle = q() < 0.5 ? '#7f96a4' : '#97a9b2'; k.fillRect(i * 42.6 + 8, j * 32 + 8, 26, 18); } }), m = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.8 }), im = new THREE.InstancedMesh(e, m, pts.length); own.push(e, m, im);
    const cs = [0xf0e2c4, 0xe6cfa0, 0xdcd8cc, 0xe8c0a0, 0xc9d6d6, 0xf2efe6, 0xd9b48c]; pts.forEach(([x, y, z], i) => { const t = r() < kit.skyline, s = (8 + r() * 12) * (1 + (xa - 1) * 0.35); m4.compose(new THREE.Vector3(x, y - 1, z), qu.setFromAxisAngle(up, Math.round(r() * 4) * 0.3), new THREE.Vector3(s, t ? 34 + r() * 50 : 7 + r() * 13, s * (0.8 + r() * 0.6))); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(t ? 0xb9ccd4 : cs[Math.floor(r() * cs.length)])); }); im.computeBoundingSphere(); g.add(im);
  }
}

const CLOUDS = 9;
/** Biển mây: nhiều lớp mỏng chồng nhau, lớp trên chỉ còn phần mây dày nên mặt mây có khối phồng mềm. */
function cloudMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, light: { value: 1 }, sun: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: `varying vec3 w;varying float f;void main(){vec4 p=instanceMatrix*vec4(position,1.);f=float(gl_InstanceID)/${(CLOUDS - 1).toFixed(1)};w=(modelMatrix*p).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 w;varying float f;uniform float t,light;uniform vec3 sun;${NOISE2}
float d(vec2 p){float a=t*.35;return ns(p*.016+a*.01)*.5+ns(p*.047-a*.013)*.27+ns(p*.13+a*.02)*.15+ns(p*.37+a*.03)*.08;}
void main(){float n=d(w.xz),th=.22+f*.42,al=smoothstep(th,th+.13,n);if(al<.01)discard;float s=clamp((n-d(w.xz+vec2(5.,3.)))*3.2+.5,0.,1.);
vec3 c=mix(vec3(.60,.67,.76),vec3(1.),clamp(f*.55+s*.6,0.,1.))*mix(vec3(1.),sun,.35)*light;gl_FragColor=vec4(c,al*.62*(1.-smoothstep(420.,820.,length(w.xz))));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
}
