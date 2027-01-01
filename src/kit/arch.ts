import * as THREE from 'three';
import { C, type Kit, type Mat } from './kit.ts';
import * as D from './detail.ts';
import * as N from './noi.ts';
import * as NR from './noi-rieng.ts';

type P3 = [number, number, number];

// ------------------------------------------------------------------ mái
export interface RoofOpt { ridge?: number; lift?: number; color?: number; gable?: boolean; mat?: Mat; orn?: 'dragon' | 'plain' | 'none'; ridgeColor?: number; sag?: number }
/** Mái cong Việt: eave w×d tại y=0, cao h, bốn góc hất lên (đầu đao). */
export function roof(k: Kit, w: number, d: number, h: number, o: RoofOpt = {}) {
  const hw = w / 2, hd = d / 2, gable = !!o.gable, rl = gable ? hw : hw * (o.ridge ?? 0.55), lift = o.lift ?? Math.min(1.3, w * 0.07);
  const co = k.ngoi !== null && !o.mat && (o.color === undefined || o.color === C.tileOld), color = co ? k.ngoi! : o.color ?? C.tile, mat = o.mat ?? 'tile', sag = o.sag ?? 0.45, rc = o.ridgeColor ?? 0xb9a58c;
  const pt = (side: number, u: number, v: number): P3 => {
    const t = u * 2 - 1, c = gable ? 0 : lift * Math.abs(t) ** 4 * (1 - v) ** 2.2, out = 1 + (gable ? 0 : 0.05 * Math.abs(t) ** 6 * (1 - v));
    const y = h * ((1 - sag) * v + sag * v * v) + c;
    const ex = t * hw * out, ez = hd * out, tx = t * rl;
    if (side === 0) return [ex + (tx - ex) * v, y, ez * (1 - v)];
    if (side === 1) return [-(ex + (tx - ex) * v), y, -ez * (1 - v)];
    const a = hw * out, b = -t * hd * out;
    return side === 2 ? [a + (rl - a) * v, y, b * (1 - v)] : [-(a + (rl - a) * v), y, -b * (1 - v)];
  };
  const sl = Math.hypot(hd, h);
  for (let s = 0; s < (gable ? 2 : 4); s++) {
    const len = s < 2 ? w : d;
    k.sheet(mat, color, 14, 7, (u, v) => pt(s, u, v), [len, sl]);
    k.sheet('wood', C.dark, 10, 2, (u, v) => { const p = pt(s, 1 - u, v * 0.998); return [p[0] * 0.995, p[1] - 0.16, p[2] * 0.995]; }, [len, sl]);
    k.sheet('wood', 0x5a3420, 14, 1, (u, v) => { const p = pt(s, u, 0); return [p[0], p[1] - 0.18 * (1 - v) + 0.02, p[2]]; }, [len, 0.2]);
  }
  k.fine(() => {
    for (let s = 0; s < (gable ? 2 : 4); s++) {
      const len = s < 2 ? w : d, n = Math.max(4, Math.round(len / (mat === 'thatch' ? 0.5 : 0.24)));
      if (mat === 'tile') { // diềm ngói lượn sóng và đầu ngói ống
        k.sheet(mat, color, n * 4, 1, (u, v) => { const p = pt(s, u, 0.004), c = Math.abs(Math.cos(u * n * Math.PI)); return [p[0] * (1 + v * 0.002), p[1] + 0.05 - v * (0.1 + 0.07 * c), p[2] * (1 + v * 0.002)]; }, [len, 0.2]);
        if (h > 1.6) for (let r = 1; r < 5; r++) k.sheet(mat, color, 14, 1, (u, v) => { const p = pt(s, u, r * 0.2 - v * 0.004), q = pt(s, u, r * 0.2 + 0.012); return v ? [p[0], p[1] + 0.012, p[2]] : [q[0], q[1] + 0.045, q[2]]; }, [len, 0.05]);
      }
      // rui, hoành lộ dưới hiên
      const m = Math.max(3, Math.round(len / 0.62)); for (let i = 1; i < m; i++) { const a = pt(s, i / m, 0.015), b = pt(s, i / m, 0.34); a[1] -= 0.24; b[1] -= 0.26; k.beam('wood', 0x6a4228, a, b, 0.075, 0.1); }
      for (const v of [0.1, 0.24]) { const a = pt(s, 0.04, v), c = pt(s, 0.5, v), b = pt(s, 0.96, v); a[1] -= 0.33; b[1] -= 0.33; c[1] -= 0.33; k.beam('wood', 0x5d3822, a, c, 0.11); k.beam('wood', 0x5d3822, c, b, 0.11); }
    }
  });
  if (o.orn === 'none') return;
  // bờ nóc, bờ dải và đầu đao
  const rs = Math.max(0.09, Math.min(0.22, w * 0.016));
  k.box('plaster', rc, rl * 2 + rs * 2, rs * 2.6, rs * 1.8, 0, h - rs * 0.4, 0);
  k.fine(() => { for (const y of [-0.5, 2]) k.box('plaster', rc, rl * 2 + rs * 2.6, rs * 0.45, rs * 2.5, 0, h + rs * y, 0); const n = Math.floor((rl * 2) / (rs * 2.4)); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * rs * 2.4; k.cyl('plaster', new THREE.Color(rc).multiplyScalar(0.62).getHex(), rs * 0.72, rs * 0.72, rs * 2.02, x, h - rs * 0.12, 0, 8, { rx: 90 }); k.cyl('plaster', rc, rs * 0.34, rs * 0.34, rs * 2.3, x, h - rs * 0.28, 0, 6, { rx: 90 }); } });
  for (const sx of [-1, 1]) {
    if (gable) for (const s of [0, 1]) k.tube('plaster', rc, [0, 0.35, 0.7, 1].map((v) => { const p = pt(s, sx * (s ? -1 : 1) > 0 ? 1 : 0, v); return [p[0], p[1] + rs * 0.5, p[2]] as P3; }), rs * 0.8, 5);
    else for (const s of [0, 1]) {
      const u = sx * (s ? -1 : 1) > 0 ? 1 : 0, z = s ? -1 : 1;
      k.tube('plaster', rc, [0, 0.2, 0.45, 0.7, 1].map((v) => { const p = pt(s, u, v); return [p[0], p[1] + rs * 0.5, p[2]] as P3; }), rs * 0.8, 5);
      const c = pt(s, u, 0), q = Math.min(1, w * 0.07);
      k.fine(() => { for (const [f, l] of [[0.5, 0.5], [0.62, 0.42], [0.3, 0.36]]) k.tube('plaster', rc, [[c[0] + sx * q * f, c[1] + q * (f + 0.1), c[2] + z * q * f], [c[0] + sx * q * (f + l * 0.6), c[1] + q * (f + 0.25), c[2] + z * q * (f + l * 0.6)], [c[0] + sx * q * (f + l * 0.55), c[1] + q * (f + 0.6), c[2] + z * q * (f + l * 0.55)]], rs * 0.32, 4); });
      k.tube('plaster', rc, [c, [c[0] + sx * q * 0.45, c[1] + q * 0.28, c[2] + z * q * 0.45], [c[0] + sx * q * 0.62, c[1] + q * 0.8, c[2] + z * q * 0.62], [c[0] + sx * q * 0.3, c[1] + q * 1.05, c[2] + z * q * 0.3]], rs * 0.62, 5);
    }
    // con kìm đầu nóc
    const q = Math.min(1, w * 0.06);
    k.tube('plaster', rc, [[sx * rl, h, 0], [sx * (rl + q * 0.3), h + q * 0.6, 0], [sx * (rl - q * 0.1), h + q * 1.15, 0], [sx * (rl - q * 0.5), h + q * 0.9, 0]], rs * 0.8, 5);
  }
  if (o.orn === 'dragon') {
    const s = Math.min(1.5, w * 0.075), lux = color === C.tileYellow || color === C.tileGreen || color === 0x3f8a5c;
    k.at(0, h + rs * 2.1, 0, 0, () => D.rongChau(k, rl * 0.9, s, lux ? { color: 0x6f9a86, mane: 0xd8a83a, sun: 0xc8482c } : { color: 0xb7a68a, mane: 0x9c8b70, sun: 0xb06a48 }));
  }
}

// ------------------------------------------------------------------ nền, cột, tường
export function plinth(k: Kit, w: number, d: number, h: number, o: { color?: number; mat?: Mat; steps?: number; back?: boolean; sides?: boolean } = {}) {
  const mat = o.mat ?? 'stone', color = o.color ?? C.stone;
  k.box(mat, color, w, h + 1.4, d, 0, -1.4, 0); k.box(mat, 0xd0ccc0, w + 0.24, 0.14, d + 0.24, 0, h - 0.14, 0);
  k.floor(w, d, h); if (h > 0.5) k.solid(w, d, h - 0.02); // thềm cao hơn một bậc chân: chặn chui xuống dưới nền
  if (h > 0.3) k.fine(() => { for (const s of [-1, 1]) { const n = Math.round(w / 1.5); for (let i = 1; i < n; i++) k.box(mat, 0x6d6a60, 0.018, h - 0.16, 0.02, (i / n - 0.5) * w, 0, (s * d) / 2); k.box(mat, 0xbcb8ac, w + 0.16, 0.1, 0.14, 0, 0, (s * (d + 0.08)) / 2); const m = Math.round(d / 1.5); for (let i = 1; i < m; i++) k.box(mat, 0x6d6a60, 0.02, h - 0.16, 0.018, (s * w) / 2, 0, (i / m - 0.5) * d); } });
  const sw = o.steps ?? Math.min(w * 0.5, 7);
  if (sw > 0) {
    const dd = k.stairs(sw, h, d / 2, 0, color, mat);
    for (const s of [-1, 1]) { k.box(mat, color, 0.3, h * 0.75, dd * 0.9, s * (sw / 2 + 0.15), 0, d / 2 + dd * 0.45); if (h > 0.5) k.solid(0.3, dd * 0.9, h * 0.75, s * (sw / 2 + 0.15), d / 2 + dd * 0.45); }
    if (h > 0.5) for (const s of [-1, 1]) k.fine(() => { const x = s * (sw / 2 + 0.15); k.slab(mat, 0xc4c0b4, [[0, h + 0.05], [dd * 0.25, h + 0.02], [dd * 0.55, h * 0.72], [dd * 0.82, h * 0.42], [dd * 1.02, h * 0.42], [dd * 1.1, h * 0.16], [dd * 1.06, 0], [0, 0]].map(([a, b]): [number, number] => [-a, b]), 0.36, x, 0, d / 2, [], { ry: 90 }); k.cyl(mat, 0xb4b0a4, h * 0.2, h * 0.2, 0.4, x, h * 0.2, d / 2 + dd * 0.92, 14, { rz: 90 }); if (w > 14 && h > 0.6) D.dragon(k, [[x, h + 0.1, d / 2 + 0.05], [x, h * 1.02 + 0.12, d / 2 + dd * 0.25], [x, h * 0.72 + 0.1, d / 2 + dd * 0.5], [x, h * 0.62 + 0.14, d / 2 + dd * 0.75], [x, h * 0.72 + 0.2, d / 2 + dd * 0.95]], 0.1, { mat, color: 0xbab6a9, legs: false }); });
    if (o.back) k.at(0, 0, 0, 180, () => k.stairs(sw, h, d / 2, 0, color, mat));
    if (o.sides) for (const s of [90, -90]) k.at(0, 0, 0, s, () => k.stairs(Math.min(sw, d * 0.5), h, w / 2, 0, color, mat));
  }
  if (h > 0.55) {
    const side = (w - sw) / 2;
    k.solid(w, 0.3, h, 0, -d / 2 + (o.back ? -99 : 0)); if (sw < w) for (const s of [-1, 1]) k.solid(side, 0.3, h - 0.35, s * (w / 2 - side / 2), d / 2);
    if (!o.sides) for (const s of [-1, 1]) k.solid(0.3, d, h - 0.35, s * w / 2, 0);
  }
}
export function column(k: Kit, x: number, z: number, h: number, o: { r?: number; color?: number; mat?: Mat; y?: number; cap?: boolean; dragon?: boolean } = {}) {
  const r = o.r ?? 0.2, y = o.y ?? 0;
  k.cyl('stone', 0xbdb8aa, r * 1.35, r * 1.6, 0.22, x, y, z, 12); k.cyl(o.mat ?? 'wood', o.color ?? C.lacquer, r * 0.9, r, h, x, y, z, 12);
  k.fine(() => { k.box('stone', 0xb2ada0, r * 3.5, 0.08, r * 3.5, x, y, z); k.lathe('stone', 0xc6c1b4, [[r * 1.6, 0.08], [r * 1.75, 0.14], [r * 1.6, 0.22], [r * 1.25, 0.28], [r, 0.3]], 16, x, y, z); });
  if (o.cap) k.box('stone', 0xd8d2c2, r * 3, r * 0.9, r * 3, x, y + h - r * 0.9, z);
  if (o.dragon) k.fine(() => D.dragon(k, Array.from({ length: 13 }, (_, i): P3 => { const a = i * 0.95, q = r * 1.32 + (i === 12 ? r * 0.7 : 0); return [x + Math.sin(a) * q, y + h * (0.1 + i * 0.063), z + Math.cos(a) * q]; }), r * 0.26, { color: 0xd8a83a, mane: 0x4a9a7a, legs: false }));
  k.post(x, z, r, h, y);
}
/** Dãy cửa bức bàn. */
export function doors(k: Kit, w: number, h: number, z: number, n: number, color: number = C.wood) {
  const p = w / n; k.fine(() => { k.box('wood', 0x4a2c1a, w + 0.1, 0.12, 0.2, 0, -0.02, z); k.box('wood', 0x4a2c1a, w + 0.1, 0.14, 0.18, 0, h, z); });
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + p * (i + 0.5);
    k.box('wood', color, p * 0.94, h, 0.09, x, 0, z);
    k.box('wood', C.dark, p * 0.72, h * 0.42, 0.13, x, h * 0.5, z); k.box('gold', 0xb98a3a, p * 0.62, h * 0.36, 0.14, x, h * 0.53, z);
    k.fine(() => { const F = 0x57341f; D.frame(k, 'wood', F, p * 0.9, h, x, 0, z + 0.05, 0.075, 0.05); k.box('wood', F, p * 0.86, 0.075, 0.05, x, h * 0.42, z + 0.05); k.box('wood', F, p * 0.86, 0.075, 0.05, x, h * 0.06, z + 0.05); D.frame(k, 'wood', 0x7a4c2e, p * 0.6, h * 0.24, x, h * 0.13, z + 0.07, 0.03, 0.03); k.box('wood', 0x8a5834, Math.min(p * 0.3, h * 0.14), Math.min(p * 0.3, h * 0.14), 0.04, x, h * 0.18, z + 0.075, { rz: 45 }); k.box('wood', 0x8a5834, p * 0.62, h * 0.035, 0.04, x, h * 0.455, z + 0.07); k.cyl('metal', 0x8a7434, 0.035, 0.035, 0.05, x + p * 0.36, h * 0.44, z + 0.08, 8, { rx: 90 }); });
    for (let j = 1; j < 5; j++) k.box('wood', C.dark, 0.05, h * 0.36, 0.17, x - p * 0.31 + p * 0.124 * j, h * 0.53, z);
    k.box('wood', C.dark, p * 0.72, h * 0.3, 0.12, x, h * 0.1, z);
  }
}
export interface HallOpt {
  h?: number; base?: number; wall?: number; wallMat?: Mat; col?: number; roofH?: number; roof?: RoofOpt; tiers?: number; porch?: number; bays?: number;
  altar?: 'buddha' | 'ancestor' | 'hero' | 'none'; open?: boolean; name?: string; steps?: number; dragon?: boolean; door?: number; upper?: number;
}
/** Toà nhà gỗ truyền thống (đình, chùa, đền, điện) vào được bên trong. */
export function hall(k: Kit, w: number, d: number, o: HallOpt = {}) {
  const base = o.base ?? 0.7, h = o.h ?? 3.4, col = o.col ?? C.lacquer, bays = o.bays ?? Math.max(3, Math.round(w / 3.4) | 1), porch = o.porch ?? Math.min(2.2, d * 0.22);
  const rh = o.roofH ?? Math.min(d * 0.42, 5.4), wallC = o.wall ?? C.cream, wm = o.wallMat ?? 'plaster', tiers = o.tiers ?? 1;
  plinth(k, w, d, base, { steps: o.steps });
  k.at(0, base, 0, 0, () => {
    k.box('brick', 0xb8674a, w - 0.4, 0.03, d - 0.4, 0, 0, 0);
    const cw = w - 1, cd = d - 1, gap = cw / bays;
    for (let i = 0; i <= bays; i++) {
      const x = -cw / 2 + gap * i;
      column(k, x, cd / 2, h, { color: col, r: 0.19, dragon: o.dragon }); column(k, x, -cd / 2, h, { color: col, r: 0.17 });
      if (i > 0 && i < bays && d > 8) column(k, x, cd / 2 - porch * 2, h + rh * 0.35, { color: col, r: 0.22 });
    }
    k.box('wood', 0x5d3520, cw + 0.6, 0.32, 0.2, 0, h - 0.32, cd / 2); k.box('wood', 0x5d3520, cw + 0.6, 0.32, 0.2, 0, h - 0.32, -cd / 2);
    k.fine(() => {
      const F = 0x6a3d24, G = 0x8a5532;
      for (let i = 0; i <= bays; i++) for (const s of [-1, 1]) { // kẻ, bẩy chạm đỡ hiên và xà nách
        const x = -cw / 2 + gap * i, z = (s * cd) / 2; k.slab('wood', F, [[0, 0], [0.18, 0.1], [0.42, 0.3], [0.85, 0.42], [1.02, 0.5], [0.98, 0.62], [0.1, 0.62], [0, 0.62]].map(([a, b]): [number, number] => [-a * s, b]), 0.11, x, h - 0.66, z + s * 0.15, [], { ry: 90 }); k.cyl('wood', G, 0.09, 0.09, 0.15, x, h - 0.42, z + s * 0.36, 8, { rz: 90 }); k.cyl('wood', G, 0.06, 0.06, 0.15, x, h - 0.26, z + s * 0.66, 8, { rz: 90 });
        k.box('wood', F, 0.16, 0.24, porch, x, h - 0.34, z - (s * porch) / 2);
      }
      for (let i = 0; i < bays; i++) { const x = -cw / 2 + gap * (i + 0.5), z = cd / 2 + 0.06; for (const s of [-1, 1]) k.slab('wood', G, [[0, 0], [0, -0.55], [0.07, -0.5], [0.16, -0.26], [0.42, -0.12], [0.62, 0]].map(([a, b]): [number, number] => [-s * a, b]), 0.06, x + s * (gap / 2 - 0.17), h - 0.32, cd / 2); k.at(x, 0, 0, 0, () => D.frieze(k, 'wood', 0xa0683c, gap * 0.8, 0.22, h - 0.28, z + 0.05)); }
      for (const s of [-1, 1]) { D.cauDoi(k, s * (gap / 2), 0.75, cd / 2 + 0.21, Math.min(2.1, h * 0.62)); k.box('wood', 0x5d3520, 0.18, 0.28, cd + 0.4, s * (cw / 2), h - 0.3, 0); }
      if (o.altar !== 'none' && d > 6) { D.cuaVong(k, Math.min(4.4, cw * 0.36), h + 0.35, -cd / 2 + 3.1); D.offerings(k, Math.min(3.6, cw * 0.3), 1.15, -cd / 2 + 1.95); k.box('thatch', 0xc8a468, 2.2, 0.03, 1.4, 0, 0.03, -cd / 2 + 4); for (const s of [-1, 1]) { k.cyl('wood', 0x8a1f14, 0.34, 0.34, 0.7, s * Math.min(4.2, cw * 0.34), 0.7, -cd / 2 + 2, 16, { rz: 90 }); for (const q of [-0.3, 0.3]) k.beam('wood', 0x5a2a18, [s * Math.min(4.2, cw * 0.34) + q, 0, -cd / 2 + 2], [s * Math.min(4.2, cw * 0.34) + q, 0.75, -cd / 2 + 2], 0.07); k.cyl('gold', C.gold, 0.02, 0.02, 2.3, s * 1.5, 0, -cd / 2 + 3, 6); k.lathe('gold', C.gold, [[0, 0], [0.2, 0], [0.1, 0.1], [0, 0.12]], 10, s * 1.5, 0, -cd / 2 + 3); k.lathe('smooth', s > 0 ? 0xc8322a : 0xe0b040, [[0.16, 0], [0.2, 0.15], [0.2, 0.75], [0.1, 0.9], [0, 0.95]], 10, s * 1.5, 1.45, -cd / 2 + 3); } }
      if (!o.open && wm !== 'wood') for (const s of [-1, 1]) for (const z of [-1, 1]) { // hồi nhà: chân tường, trụ, cửa sổ chữ thọ
        if (z > 0) k.box(wm, 0x9a8a70, 0.36, 0.42, cd - porch + 0.05, s * (cw / 2 - 0.08), 0, -porch / 2); k.box(wm, new THREE.Color(wallC).multiplyScalar(0.92).getHex(), 0.42, h, 0.42, s * (cw / 2 - 0.06), 0, z > 0 ? cd / 2 - porch - 0.1 : -cd / 2 + 0.15);
        if (z > 0) k.at(s * (cw / 2 + 0.04), h * 0.55, -porch / 2, 90, () => { k.cyl('wood', 0x3a261a, 0.52, 0.52, 0.06, 0, -0.03, 0, 26, { rx: 90 }); k.add('plaster', 0xd8cbb0, new THREE.TorusGeometry(0.56, 0.06, 6, 28), new THREE.Matrix4().makeTranslation(0, 0, s * 0.02)); for (const a of [0, 60, 120]) k.box('plaster', 0xcfc0a2, 0.05, 1.02, 0.05, 0, -0.51, s * 0.03, { rz: a }); k.add('plaster', 0xcfc0a2, new THREE.TorusGeometry(0.27, 0.03, 5, 20), new THREE.Matrix4().makeTranslation(0, 0, s * 0.04)); });
      }
      for (const s of [-1, 1]) if (w > 11 && !o.open) k.at(s * (gap * 0.5 + 0.75), 0, cd / 2 - 0.55, 0, () => D.potted(k, Math.round(w + s), 0.85));
    });
    if (!o.open) {
      const fz = cd / 2 - porch;
      k.box(wm, wallC, cw, h, 0.28, 0, 0, -cd / 2 + 0.15); k.solid(cw, 0.4, h, 0, -cd / 2 + 0.15);
      for (const s of [-1, 1]) { k.box(wm, wallC, 0.28, h, cd - porch, s * (cw / 2 - 0.1), 0, -porch / 2); k.solid(0.4, cd - porch, h, s * (cw / 2 - 0.1), -porch / 2); }
      const side = (cw - gap) / 2, nb = (bays - 1) / 2;
      for (const s of [-1, 1]) { k.at(s * (gap / 2 + side / 2), 0, 0, 0, () => doors(k, side - 0.2, h - 0.35, fz, Math.max(2, Math.round(nb * 2)), o.door ?? C.wood)); k.solid(side, 0.3, h, s * (gap / 2 + side / 2), fz); }
      k.cua('ban', o.door ?? C.wood, gap * 0.97, h - 0.35, 0, fz);
    }
    if (o.altar !== 'none' && d > 6) altar(k, 0, -cd / 2 + 1.7, Math.min(3.6, cw * 0.3), o.altar ?? 'ancestor');
    if (o.name) k.sign(o.name, Math.min(gap * 1.1, 3.4), 0.75, 0, h + 0.12, cd / 2 + 0.2);
    for (const s of [-1, 1]) lantern(k, s * gap, h - 0.35, cd / 2 - 0.5, 0.8);
    k.at(0, h - 0.15, 0, 0, () => {
      const ov = Math.min(2.6, 1 + w * 0.05);
      if (tiers === 1) roof(k, w + ov, d + ov, rh, { orn: 'dragon', ...o.roof });
      else {
        for (let i = 0; i < tiers; i++) {
          const f = 1 - i * 0.26, up = o.upper ?? 1.5, hh = rh * 0.52 * (i === tiers - 1 ? 1.5 : 1);
          k.at(0, i * (rh * 0.34 + up), 0, 0, () => {
            if (i) { k.box('plaster', wallC, (w - 1) * f, up + 1.2, (d - 1) * f, 0, -up - 0.6, 0); for (let j = 0; j <= bays; j++) k.box('wood', col, 0.18, up + 0.8, 0.12, ((w - 1) * f * (j / bays - 0.5)), -up - 0.5, ((d - 1) * f) / 2 + 0.04); }
            roof(k, (w + ov) * f, (d + ov) * f, hh, { orn: i === tiers - 1 ? 'dragon' : 'plain', ridge: i === tiers - 1 ? 0.6 : 0.8, ...o.roof });
          });
        }
      }
    });
  });
}
export function altar(k: Kit, x: number, z: number, w = 3, kind: string = 'ancestor') {
  k.at(x, 0, z, 0, () => {
    k.box('wood', C.lacquer, w, 1.05, 1.1); k.box('gold', C.gold, w * 0.9, 0.12, 1.14, 0, 0.75, 0); k.box('wood', 0x6d1a12, w * 1.06, 0.1, 1.2, 0, 1.05, 0);
    k.solid(w, 1.3, 1.2);
    k.box('gold', 0xc89530, w * 1.1, 2.1, 0.12, 0, 1.0, -0.75);
    if (kind === 'buddha') k.at(0, 1.15, -0.2, 0, () => buddha(k, 1.7, C.gold, 'gold'));
    else if (kind === 'hero') k.at(0, 1.15, -0.2, 0, () => statue(k, 1.7, { pose: 'sit', color: C.gold, mat: 'gold' }));
    else { k.box('gold', C.gold, 0.5, 1.1, 0.14, 0, 1.15, -0.2); k.box('wood', C.vermilion, 0.32, 0.8, 0.16, 0, 1.3, -0.19); }
    k.fine(() => { D.frame(k, 'gold', C.gold, w * 1.1, 2.1, 0, 1, -0.68, 0.09, 0.07); D.frieze(k, 'wood', 0x7a1812, w, 0.2, 2.86, -0.66); for (const s of [-1, 1]) D.dragon(k, [[s * w * 0.5, 1.1, -0.6], [s * w * 0.46, 1.6, -0.58], [s * w * 0.52, 2.1, -0.6], [s * w * 0.42, 2.6, -0.56], [s * w * 0.3, 2.85, -0.5]], 0.055, { mat: 'gold', color: C.gold, legs: false }); });
    k.lathe('metal', C.bronze, [[0, 0], [0.16, 0], [0.22, 0.16], [0.17, 0.27], [0.2, 0.3]], 12, 0, 1.15, 0.36);
    for (const s of [-1, 1]) { k.cyl('glow', 0xffb45a, 0.045, 0.045, 0.35, s * w * 0.3, 1.15, 0.36, 8); k.ball('glow', 0xffa030, 0.05, s * w * 0.3, 1.55, 0.36, 1.6, 8); crane(k, s * (w / 2 + 0.6), 0.4, 1.9); }
    k.lamp(0, 2.2, 1, 0xffa84a, 1.2);
  });
}
/** Hạc đứng trên lưng rùa. */
export function crane(k: Kit, x: number, z: number, h = 1.8, color: number = C.bronze) {
  k.at(x, 0, z, 0, () => {
    k.ball('metal', color, 0.32, 0, 0.12, 0, 0.5, 10); k.cyl('metal', color, 0.03, 0.03, 0.75, -0.07, 0.2, 0, 6); k.cyl('metal', color, 0.03, 0.03, 0.75, 0.07, 0.2, 0, 6);
    k.ball('metal', color, 0.22, 0, 1.05, -0.05, 0.85, 10); k.tube('metal', color, [[0, 1.12, 0.1], [0, 1.35, 0.26], [0, 1.55, 0.16], [0, 1.72, 0.2], [0, 1.68, 0.44]], 0.04, 6);
  }, h / 1.8);
}
export function lantern(k: Kit, x: number, y: number, z: number, s = 1, color = 0xe0341c) {
  k.lamp(x, y - 0.6 * s, z, 0xffa45c, 1.5, true);
  if (!k.phu) { k.at(x, y, z, 0, () => k.dens.push({ m: k.m.clone(), mau: color }), s); return; }
  k.at(x, y, z, 0, () => { k.cyl('wood', C.dark, 0.01, 0.01, 0.3, 0, -0.3, 0, 4); k.lathe('glow', color, [[0.09, -0.86], [0.24, -0.72], [0.28, -0.58], [0.24, -0.44], [0.09, -0.3]], 10); k.cyl('gold', C.gold, 0.1, 0.1, 0.05, 0, -0.32, 0, 8); k.cyl('gold', C.gold, 0.1, 0.1, 0.05, 0, -0.9, 0, 8); k.cyl('gold', 0xd9a02a, 0.02, 0.05, 0.25, 0, -1.14, 0, 6); }, s);
}
export function stoneLamp(k: Kit, x: number, z: number, s = 1) {
  k.lamp(x, 1.9 * s, z, 0xffb860, 1.3, true);
  k.at(x, 0, z, 0, () => { k.cyl('stone', C.stone, 0.3, 0.38, 0.25, 0, 0, 0, 6); k.cyl('stone', C.stone, 0.12, 0.16, 0.8, 0, 0.25, 0, 6); k.cyl('stone', C.stone, 0.32, 0.2, 0.15, 0, 1.05, 0, 6); k.cyl('glow', 0xffb860, 0.19, 0.19, 0.3, 0, 1.2, 0, 6); k.cyl('stone', C.darkstone, 0.05, 0.42, 0.3, 0, 1.5, 0, 6); k.ball('stone', C.stone, 0.08, 0, 1.85, 0); k.post(0, 0, 0.35, 1.8); }, s);
}
export function lampPost(k: Kit, x: number, z: number, h = 4) {
  k.lamp(x, h - 0.1, z, 0xffd2a0, 3.2, true);
  k.at(x, 0, z, 0, () => { k.cyl('metal', 0x2c3a36, 0.05, 0.1, h, 0, 0, 0, 8); k.ball('glow', 0xffe0a0, 0.2, 0, h + 0.15, 0); k.post(0, 0, 0.12, h); });
}
export function incense(k: Kit, x: number, z: number, s = 1) {
  k.at(x, 0, z, 0, () => { k.lathe('metal', C.bronze, [[0, 0.45], [0.5, 0.5], [0.72, 0.85], [0.6, 1.15], [0.72, 1.25], [0.6, 1.25], [0, 1.1]], 16); k.ring(3, 0.42, () => k.cyl('metal', C.bronze, 0.1, 0.07, 0.6, 0, 0, 0, 8)); for (const a of [-1, 1]) k.tube('metal', C.bronze, [[a * 0.66, 1.1, 0], [a * 0.95, 1.3, 0], [a * 0.9, 1.6, 0]], 0.06, 6); for (let i = 0; i < 9; i++) k.cyl('wood', 0xc23a2a, 0.012, 0.012, 0.5, (i % 3 - 1) * 0.15, 1.1, (Math.floor(i / 3) - 1) * 0.15, 4); k.post(0, 0, 0.7, 1.2); if (!k.phu) k.khois.push(k.world(0, 1.62, 0)); }, s);
}

// ------------------------------------------------------------------ cổng, tường, tháp, bia
/** Tam quan ba lối. */
export function tamQuan(k: Kit, w = 14, o: { h?: number; tiers?: number; name?: string; color?: number; roof?: number; mat?: Mat; bell?: boolean } = {}) {
  const h = o.h ?? 4.6, c = o.color ?? C.cream, mat = o.mat ?? 'plaster', d = 2.6, mw = w * 0.36, sw = w * 0.22, rc = o.roof ?? C.tile;
  const arch = (aw: number, ah: number): [number, number][] => [[-aw / 2, 0], [aw / 2, 0], ...Array.from({ length: 9 }, (_, i): [number, number] => [Math.cos((i / 8) * Math.PI) * aw / 2, ah - aw / 2 + Math.sin((i / 8) * Math.PI) * aw / 2])];
  const part = (x: number, pw: number, ph: number, aw: number, ah: number) => {
    k.at(x, 0, 0, 0, () => {
      k.slab(mat, c, [[-pw / 2, 0], [-aw / 2, 0], ...arch(aw, ah).slice(2).reverse(), [aw / 2, 0], [pw / 2, 0], [pw / 2, ph], [-pw / 2, ph]], d);
      const s = (pw - aw) / 2; for (const q of [-1, 1]) { k.solid(s, d, ph, q * (aw / 2 + s / 2)); k.box(mat, 0xc89a5a, 0.35, ph, d + 0.2, q * (pw / 2 - 0.17)); }
      k.box(mat, 0xc89a5a, pw + 0.3, 0.3, d + 0.4, 0, ph - 0.3, 0);
      k.fine(() => { for (const q of [-1, 1]) { const z = (q * d) / 2, ring = arch(aw, ah).slice(2); for (let i = 0; i < ring.length - 1; i++) k.beam(mat, 0xb98a4c, [ring[i][0], ring[i][1], z], [ring[i + 1][0], ring[i + 1][1], z], 0.16, 0.16); k.box(mat, 0xb98a4c, 0.3, 0.42, 0.24, 0, ah - 0.06, z); for (const e of [-1, 1]) { k.box(mat, 0xb98a4c, 0.16, ah - aw / 2, 0.16, e * aw / 2, 0, z); k.box(mat, 0xa88050, 0.5, 0.35, 0.36, e * (pw / 2 - 0.17), 0, z); const s2 = (pw - aw) / 2 - 0.5; if (s2 > 0.25) D.frame(k, mat, 0xc4a06a, s2, ah * 0.6, e * (aw / 2 + 0.08 + s2 / 2 + 0.05), ah * 0.2, z, 0.06, 0.08); } for (const [y, t] of [[0.06, 0.12], [-0.38, 0.08]]) k.box(mat, 0xd8b070, pw + 0.36, t, 0.16, 0, ph + y - 0.1, z + q * 0.18); k.at(0, 0, 0, 0, () => D.frieze(k, mat, 0xd8b070, pw * 0.86, 0.3, ph - 0.78, z + q * 0.02)); } });
    });
  };
  part(0, mw, h, mw * 0.55, h * 0.72);
  for (const s of [-1, 1]) {
    part(s * (mw / 2 + sw / 2), sw, h * 0.76, sw * 0.5, h * 0.52);
    k.at(s * (mw / 2 + sw / 2), h * 0.76, 0, 0, () => roof(k, sw + 1, d + 1.6, 1.2, { color: rc, orn: 'plain' }));
    k.at(s * (w / 2 + 1.2), 0, 0, 0, () => pillar(k, h * 1.05, mat, c));
  }
  const t = o.tiers ?? 2;
  for (let i = 0; i < t; i++) k.at(0, h + i * 2.2, 0, 0, () => { roof(k, (mw + 1.6) * (1 - i * 0.2), (d + 2) * (1 - i * 0.15), i === t - 1 ? 1.7 : 1.1, { color: rc, orn: i === t - 1 ? 'dragon' : 'plain', ridge: 0.6 }); if (i < t - 1) k.box(mat, c, mw * 0.68, 1.7, d * 0.8, 0, 0.6, 0); });
  if (o.name) { k.sign(o.name, mw * 0.8, 0.8, 0, h * 0.84, d / 2 + 0.06); k.sign(o.name, mw * 0.8, 0.8, 0, h * 0.84, -d / 2 - 0.06, { r: 180 }); }
  if (o.bell) k.at(0, h + 1.2, 0, 0, () => bell(k, 0.9));
}
export function pillar(k: Kit, h = 5, mat: Mat = 'plaster', color: number = C.cream) {
  k.box(mat, color, 0.95, h * 0.18, 0.95); k.box(mat, color, 0.72, h, 0.72); k.box(mat, 0xc89a5a, 0.92, 0.18, 0.92, 0, h * 0.8, 0); k.box(mat, 0xc89a5a, 1, 0.2, 1, 0, h, 0);
  k.lathe('plaster', 0xd8cbb0, [[0.34, 0], [0.42, 0.2], [0.2, 0.55], [0.3, 0.75], [0.05, 1.3], [0, 1.35]], 8, 0, h + 0.2, 0); k.solid(0.95, 0.95, h);
  k.fine(() => { for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { D.frame(k, mat, 0xc4a06a, 0.54, h * 0.5, 0, h * 0.24, 0.37, 0.05, 0.05); D.cauDoiVua(k, mat, h * 0.27, h * 0.43, 0.375); D.frame(k, mat, 0xb98a4c, 0.6, h * 0.16, 0, h * 0.83, 0.37, 0.06, 0.06); k.box(mat, 0x5a4030, 0.4, h * 0.12, 0.02, 0, h * 0.85, 0.365); for (const y of [0.18, 0.78]) k.box(mat, 0xd8b87a, 0.86, 0.07, 0.1, 0, h * y, 0.36); }); });
}
export function wall(k: Kit, x0: number, z0: number, x1: number, z1: number, h = 2, o: { color?: number; mat?: Mat; t?: number; cap?: number | null; crenel?: boolean; y?: number } = {}) {
  const len = Math.hypot(x1 - x0, z1 - z0), t = o.t ?? 0.4, a = (Math.atan2(-(z1 - z0), x1 - x0) * 180) / Math.PI;
  k.at((x0 + x1) / 2, o.y ?? 0, (z0 + z1) / 2, a, () => {
    k.box(o.mat ?? 'plaster', o.color ?? C.wall, len, h + 1, t, 0, -1, 0); k.solid(len, t, h);
    if (o.cap !== null) k.box('tile', o.cap ?? (k.ngoi ?? C.tileOld), len, 0.22, t + 0.4, 0, h, 0);
    k.fine(() => { const m = o.mat ?? 'plaster', c = new THREE.Color(o.color ?? C.wall), dk = c.clone().multiplyScalar(0.8).getHex(), lt = c.clone().lerp(new THREE.Color(1, 1, 1), 0.18).getHex(), n = Math.max(1, Math.round(len / 3.6)); k.box(m, dk, len, 0.32, t + 0.12, 0, 0, 0); if (o.cap !== null) { for (const s of [-1, 1]) k.box('tile', o.cap ?? (k.ngoi ?? C.tileOld), len, 0.05, t * 0.5 + 0.3, 0, h + 0.24, s * (t * 0.25 + 0.1), { rx: s * 24 }); k.box('plaster', 0xb9a58c, len, 0.1, 0.14, 0, h + 0.33, 0); k.box(m, lt, len, 0.08, t + 0.16, 0, h - 0.1, 0); } if (h > 1.2) for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * (len - t); k.box(m, lt, 0.42, h + 0.1, t + 0.14, x, 0, 0); k.box(m, dk, 0.52, 0.1, t + 0.26, x, h + 0.08, 0); if (i < n && !o.crenel && m === 'plaster') for (const s of [-1, 1]) D.frame(k, m, lt, len / n - 0.9, h * 0.52, x + len / n / 2, h * 0.27, (s * t) / 2, 0.05, 0.05); } });
    if (o.crenel) for (let i = 0; i < len / 1.6; i++) k.box(o.mat ?? 'plaster', o.color ?? C.wall, 0.9, 0.7, t * 0.5, -len / 2 + 0.8 + i * 1.6, h, t * 0.25);
  });
}
/** Tường bao chữ nhật, chừa cổng ở mặt nam rộng `gate`. */
export function court(k: Kit, w: number, d: number, gate = 6, h = 1.9, o: Parameters<typeof wall>[6] = {}) {
  const a = w / 2, b = d / 2;
  wall(k, -a, -b, a, -b, h, o); wall(k, -a, -b, -a, b, h, o); wall(k, a, -b, a, b, h, o); wall(k, -a, b, -gate / 2, b, h, o); wall(k, gate / 2, b, a, b, h, o);
}
/** Bảo tháp nhiều tầng (n cạnh). */
export function stupa(k: Kit, r: number, levels: number, lh: number, o: { n?: number; color?: number; mat?: Mat; roof?: number; taper?: number; base?: number; spire?: number; roofMat?: Mat; win?: boolean; /** Tầng trệt vào được. */ rong?: boolean } = {}) {
  const n = o.n ?? 8, c = o.color ?? C.brick, mat = o.mat ?? 'brick', tp = o.taper ?? 0.9, b = o.base ?? 1, ro = 180 / n;
  k.cyl('stone', C.stone, r * 1.5, r * 1.6, b, 0, 0, 0, n, { ry: ro }); k.cyl('stone', 0xc6c1b3, r * 1.25, r * 1.32, b * 0.5, 0, b, 0, n, { ry: ro });
  if (o.rong) { k.at(0, b * 1.5, 0, 0, () => NR.vanh(k, r, lh, mat, c, { n, t: 0.7, w: 2.4, dh: 3.2, cao: levels * lh, ten: 'Trong bảo tháp', san: 0x8a6a4a })); for (const a of [0, 45]) { k.at(0, 0, 0, a, () => { k.floor(r * 2.05, r * 2.05, b * 1.5); }); } k.at(0, 0, 0, 0, () => k.stairs(4, b * 1.5, r * 1.3)); } else k.post(0, 0, r * 1.45, b + levels * lh);
  let y = b * 1.5, q = r;
  for (let i = 0; i < levels; i++) {
    const hh = lh * (1 - i * 0.03);
    if (!o.rong || i) k.cyl(mat, c, q * 0.96, q, hh, 0, y, 0, n, { ry: ro });
    if (o.win !== false && !(o.rong && !i)) k.ring(n, q * Math.cos(Math.PI / n) * 0.985, () => { k.slab('wood', 0x33241b, [[-q * 0.13, 0], [q * 0.13, 0], [q * 0.13, hh * 0.42], [0, hh * 0.56], [-q * 0.13, hh * 0.42]], 0.12, 0, y + hh * 0.14, 0); });
    if (!o.rong || i) k.fine(() => k.ring(n, q * Math.cos(Math.PI / n), () => { const W = 2 * q * Math.sin(Math.PI / n), lt = new THREE.Color(c).lerp(new THREE.Color(0xd8cbb0), 0.45).getHex(); if (o.win !== false) { const a = archWin(q * 0.36, hh * 0.6); for (let j = 1; j < a.length; j++) k.beam('plaster', lt, [a[j][0], y + hh * 0.12 + a[j][1], 0.02], [a[(j + 1) % a.length][0], y + hh * 0.12 + a[(j + 1) % a.length][1], 0.02], 0.09, 0.09); k.box('plaster', lt, q * 0.46, 0.09, 0.2, 0, y + hh * 0.08, 0.02); }
      for (const e of [-1, 1]) k.box('plaster', lt, W * 0.075, hh, 0.1, e * W * 0.46, y, -0.02); for (const [f, d] of [[0.02, 0.14], [0.8, 0.1], [0.88, 0.18]]) k.box('plaster', lt, W * (1 + d * 0.3), hh * 0.055, d + 0.05, 0, y + hh * f, 0); const m = Math.max(3, Math.round(W / 0.3)); for (let j = 0; j < m; j++) k.box('plaster', lt, 0.12, hh * 0.07, 0.24, ((j + 0.5) / m - 0.5) * W, y + hh * 0.945, 0.08); }));
    k.fine(() => k.ring(n, q * 1.24, () => { k.lathe('metal', C.bronze, [[0.07, 0], [0.05, 0.1], [0, 0.13]], 7, 0, y + hh - 0.16, 0); k.tube('plaster', 0xb9a58c, [[0, y + hh, -q * 0.2], [0, y + hh + 0.06, 0.02], [0, y + hh + 0.3, 0.12]], 0.045, 5); }, ro));
    k.cyl(o.roofMat ?? 'tile', o.roof ?? C.tileOld, q * 1.02, q * 1.26, lh * 0.17, 0, y + hh, 0, n, { ry: ro }); k.cyl('stone', 0xcfc7b4, q * 1.12, q * 1.04, lh * 0.08, 0, y + hh - lh * 0.08, 0, n, { ry: ro });
    y += hh + lh * 0.15; q *= tp;
  }
  const s = o.spire ?? 1;
  k.cyl(o.roofMat ?? 'tile', o.roof ?? C.tileOld, q * 0.15, q * 1.2, lh * 0.45, 0, y, 0, n, { ry: ro });
  k.lathe('gold', C.gold, [[q * 0.3, 0], [q * 0.4, 0.25 * s], [q * 0.15, 0.6 * s], [q * 0.3, 0.9 * s], [q * 0.08, 1.4 * s], [0, 2.4 * s]], 12, 0, y + lh * 0.42, 0);
}
/** Cỏ dại, dương xỉ mọc trên gờ gạch của tháp hoang: `n` khóm quanh mép chữ nhật w × d ở độ cao y. */
export function coDai(k: Kit, w: number, d: number, y: number, n: number) {
  k.fine(() => { for (let i = 0; i < n; i++) { const t = k.rand() * 4, q = Math.floor(t), a = t - q - 0.5, x = q % 2 ? (q - 2) * w * 0.5 : a * w, z = q % 2 ? a * d : (q - 1) * d * 0.5, h = 0.25 + k.rand() * 0.55, c = [0x5d6f34, 0x74803f, 0x4b612f, 0x8d8a4a][i % 4]; for (let j = 0; j < 9; j++) k.cyl('thatch', c, 0.002, 0.011, h * (0.6 + k.rand() * 0.6), x + (k.rand() - 0.5) * 0.3, y - 0.03, z + (k.rand() - 0.5) * 0.3, 3, { rx: (k.rand() - 0.5) * 70, rz: (k.rand() - 0.5) * 70 }); } });
}
/** Tháp Chăm (kalan) gạch nung nhiều tầng thu nhỏ. */
export function chamTower(k: Kit, w = 7, h = 16, o: { tiers?: number; color?: number; ruined?: number; long?: number; arch?: boolean; /** Cỏ dại mọc trên gờ tháp. */ co?: boolean; /** Mái chóp gạch trơn cong (tháp Nam Po Nagar). */ chop?: boolean } = {}) {
  const c = o.color ?? C.cham, n = o.tiers ?? 3, l = o.long ?? 1, body = h * 0.44;
  k.box('cham', 0x80604e, w * 1.28, 1.5, w * 1.28 * l, 0, -0.7, 0); k.box('cham', c, w * 1.15, 0.5, w * 1.15 * l, 0, 0.8, 0);
  const lvl = (s: number, y: number, hh: number, main: boolean) => {
    const a = w * s, b = a * l;
    if (!main) k.box('cham', c, a, hh, b, 0, y, 0);
    for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const t of [-0.4, -0.2, 0.2, 0.4]) {
      if (ax) k.box('cham', 0xab6f56, a * 0.06, hh * 0.94, a * 0.1, (ax * a) / 2, y, t * b); else k.box('cham', 0xab6f56, a * 0.1, hh * 0.94, a * 0.06, t * a, y, (az * b) / 2);
    }
    for (let i = 0; i < 3; i++) k.box('cham', i % 2 ? 0xa26a54 : c, a * (1.05 + i * 0.05), hh * 0.05, a * (1.05 + i * 0.05) + (b - a), 0, y + hh * (0.86 + i * 0.05), 0);
    k.fine(() => { for (const r of [0, 90, 180, 270]) k.at(0, y, 0, r, () => { const W = r % 180 ? b : a, z = (r % 180 ? a : b) / 2, m = Math.round(W / 0.42); // trụ ốp khía dọc, gờ chỉ và hoa văn sa thạch góc
      for (const t of [-0.4, -0.2, 0.2, 0.4]) for (const e of [-1, 0, 1]) k.box('cham', 0xb0684a, W * 0.018, hh * 0.76, 0.06, t * W + e * W * 0.033, hh * 0.06, z + a * 0.03);
      for (let i = 0; i < 6; i++) k.box('cham', i % 2 ? 0xa26a54 : 0xb0684a, W * (1.015 + (i % 3) * 0.018), hh * 0.018, 0.12 + (i % 3) * 0.06, 0, hh * (0.012 + i * 0.026), z);
      for (let i = 0; i < m; i++) k.box('cham', 0xa65a3e, 0.2, hh * 0.05, 0.16, ((i + 0.5) / m - 0.5) * W, hh * 0.815, z + 0.06, { rz: 0 });
      for (const e of [-1, 1]) for (let i = 0; i < 4; i++) k.box('stone', 0xb8a284, a * (0.05 - i * 0.008), a * 0.035, a * 0.07, e * W * (0.53 + i * 0.012), hh * (0.86 + i * 0.05) + a * 0.02 * i, z + a * 0.02 * i, { rz: -e * 18 }); }); });
    // cửa giả hình mũi giáo ở các mặt
    for (const r of [0, 90, 180, 270]) k.at(0, y, 0, r, () => {
      const z = (r % 180 ? a : b) / 2, dw = a * 0.2, dh = hh * 0.62;
      if (main && r === 0) return; k.slab('cham', 0xab6f56, [[-dw, 0], [dw, 0], [dw, dh * 0.6], [dw * 1.15, dh * 0.72], [0, dh * 1.25], [-dw * 1.15, dh * 0.72], [-dw, dh * 0.6]], a * 0.16, 0, 0, z);
      k.fine(() => { const o2: [number, number][] = [[-dw * 1.05, 0], [-dw * 1.05, dh * 0.62], [-dw * 1.18, dh * 0.74], [0, dh * 1.28], [dw * 1.18, dh * 0.74], [dw * 1.05, dh * 0.62], [dw * 1.05, 0]]; for (let i = 0; i < 6; i++) k.beam('cham', 0xb97a58, [...o2[i], z + a * 0.09], [...o2[i + 1], z + a * 0.09], a * 0.024, 0.1); if (hh > 2) k.at(0, dh * 0.1, z + a * 0.09, 0, () => k.figure('person', 'phat', dh * 0.6, { pose: 'hold', mat: 'stone', color: 0xa07a5c })); });
      k.slab('stone', 0x7c4530, [[-dw * 0.55, 0], [dw * 0.55, 0], [dw * 0.55, dh * 0.62], [0, dh * 0.9], [-dw * 0.55, dh * 0.62]], a * 0.18, 0, 0, z);
    });
  };
  // thân tháp rỗng: bốn vách dày, cửa trước thông qua tiền sảnh vào hốc thờ
  const cw = Math.max(1.3, w * 0.2), ch = Math.max(2.1, body * 0.42), t = w * 0.2, ia = w - 2 * t, ib = w * l - 2 * t, mui: [number, number][] = [[-cw / 2, 0], [cw / 2, 0], [cw / 2, ch * 0.8], [0, ch * 1.12], [-cw / 2, ch * 0.8]], tuong = (W: number, H: number, dd: number, z: number, y = 1.3) => { k.slab('cham', c, [[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]], dd, 0, y, z, [mui.map(([p, q]): [number, number] => [p, q || 0.003])]); for (const s of [-1, 1]) k.solid((W - cw) / 2, dd, H, s * (cw / 2 + (W - cw) / 4), z, y); k.solid(cw, dd, H - ch, 0, z, y + ch); };
  tuong(w, body, t, (w * l) / 2 - t / 2); k.box('cham', c, w, body, t, 0, 1.3, -(w * l) / 2 + t / 2); k.solid(w, t, body, 0, -(w * l) / 2 + t / 2, 1.3); for (const s of [-1, 1]) { k.box('cham', c, t, body, ib, s * (w / 2 - t / 2), 1.3, 0); k.solid(t, ib, body, s * (w / 2 - t / 2), 0, 1.3); }
  k.solid(w, w * l, h - body, 0, 0, 1.3 + body); k.solid(w * 1.28, w * 1.28 * l, 0.5, 0, 0, 0.3); k.floor(w * 1.15, w * 1.15 * l, 1.3); k.at(0, 1.3, 0, 0, () => N.longThapCham(k, ia, ib, body * 0.96)); lvl(1, 1.3, body, true);
  if (o.co) { coDai(k, w * 1.12, w * l * 1.12, 1.3 + body, 34); coDai(k, w * 1.2, w * l * 1.2, 0.8, 26); } let y = 1.3 + body, s = 0.76; const cut = o.ruined ?? 0;
  if (o.chop) { for (let i = 0; i < 3; i++) k.box('cham', i % 2 ? 0xa26a54 : c, w * (1.12 - i * 0.05), h * 0.022, w * l * (1.12 - i * 0.05), 0, y + i * h * 0.022, 0); y += h * 0.066; const Hc = h * 0.62, f = (v: number) => (w * 0.52) * (1 - v) ** 0.78; for (const r of [0, 90, 180, 270]) k.at(0, y, 0, r, () => k.sheet('cham', c, 6, 16, (u, v) => [(u - 0.5) * 2 * f(v), v * Hc, f(v)], [w, Hc])); k.lathe('stone', 0x9a7a5e, [[w * 0.06, -0.3], [w * 0.08, 0], [w * 0.03, w * 0.08], [0, w * 0.2]], 8, 0, y + Hc, 0); }
  else for (let i = 0; i < n - cut; i++) {
    const hh = (h * 0.4 / n) * (1 - i * 0.12); lvl(s, y, hh, false);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.lathe('cham', c, [[w * 0.07, 0], [w * 0.075, hh * 0.35], [w * 0.05, hh * 0.45], [w * 0.055, hh * 0.6], [0, hh * 1.05]], 6, sx * w * s * 0.62, y, sz * w * s * l * 0.62);
    if (o.co) coDai(k, w * s, w * s * l, y + hh, 22); y += hh; s *= 0.74;
  }
  if (o.chop) { /* đã có chóp */ } else if (!cut) k.lathe('stone', 0x9a7a5e, [[w * s * 0.6, 0], [w * s * 0.72, h * 0.03], [w * s * 0.45, h * 0.08], [w * s * 0.2, h * 0.12], [0, h * 0.17]], 8, 0, y, 0);
  else { for (let i = 0; i < 9; i++) k.box('cham', 0x8f4b33, w * 0.16, w * (0.05 + k.rand() * 0.13), w * 0.16, (k.rand() - 0.5) * w * s, y, (k.rand() - 0.5) * w * s * l); }
  // tiền sảnh
  const sw = Math.max(w * 0.42, cw + 0.8), sh = Math.max(body * 0.62, ch * 1.2); tuong(sw, sh, w * 0.34, (w * l) / 2 + w * 0.14); k.floor(sw, w * 0.34, 1.3, 1.3, 0, (w * l) / 2 + w * 0.14); k.slab('cham', 0xab6f56, [[-sw * 0.62, 0], [sw * 0.62, 0], [0, w * 0.42]], w * 0.36, 0, 1.3 + sh, (w * l) / 2 + w * 0.15);
  k.stairs(Math.max(1.6, w * 0.5), 1.3, (w * l) / 2 + w * 0.32, 0, 0xa26a54, 'cham');
}
export function stele(k: Kit, x: number, z: number, h = 1.8, o: { turtle?: boolean; r?: number; color?: number; text?: string } = {}) {
  k.at(x, 0, z, o.r ?? 0, () => {
    const w = h * 0.55, c = o.color ?? 0x8d8c84; let y = 0.25;
    if (o.turtle !== false) { k.ball('stone', c, w * 0.75, 0, 0.12, 0, 0.45, 12); k.ball('stone', c, w * 0.22, 0, 0.3, w * 0.85, 0.9, 8); for (const a of [-1, 1]) for (const b of [-1, 1]) k.ball('stone', c, w * 0.17, a * w * 0.6, 0.08, b * w * 0.45, 0.7, 8); y = 0.4; } else k.box('stone', C.stone, w * 1.4, 0.3, 0.8);
    k.slab('stone', c, [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.85], [w * 0.3, h * 0.97], [0, h], [-w * 0.3, h * 0.97], [-w / 2, h * 0.85]], 0.2, 0, y, 0); k.box('stone', 0x6f6e68, w * 0.8, h * 0.62, 0.23, 0, y + h * 0.12, 0);
    if (o.text) k.sign(o.text, w * 0.85, h * 0.3, 0, y + h * 0.5, 0.13, { bg: '#55544e', fg: '#efe4c0' });
    k.solid(w * 1.4, w, h);
  });
}
export function bell(k: Kit, s = 1) { k.lathe('metal', C.bronze, [[0.5, 0], [0.46, 0.1], [0.42, 0.6], [0.34, 0.95], [0.12, 1.1], [0, 1.12]], 18, 0, 0, 0); void s; }
export function pavilion(k: Kit, r = 2.6, n = 6, o: { h?: number; color?: number; tiers?: number; base?: number; bell?: boolean; roof?: number; stele?: string } = {}) {
  const h = o.h ?? 3, b = o.base ?? 0.45, ro = 180 / n;
  k.cyl('stone', C.stone, r * 1.25, r * 1.3, b + 1, 0, -1, 0, n, { ry: ro }); k.floor(r * 2, r * 2, b); k.stairs(1.8, b, r * 1.12);
  k.at(0, b, 0, 0, () => {
    k.ring(n, r, () => column(k, 0, 0, h, { r: 0.14, color: o.color ?? C.lacquer }), ro);
    for (let t = 0; t < (o.tiers ?? 1); t++) k.at(0, h - 0.1 + t * 1.5, 0, 0, () => polyRoof(k, r * (1.5 - t * 0.45), n, 1.7 - t * 0.2, o.roof ?? C.tile, t === (o.tiers ?? 1) - 1));
    if (o.bell) k.at(0, 1.1, 0, 0, () => bell(k)); if (o.stele) stele(k, 0, 0, 2.1, { text: o.stele });
  });
}
export function polyRoof(k: Kit, r: number, n: number, h: number, color: number, top = true) {
  for (let i = 0; i < n; i++) k.at(0, 0, 0, (360 / n) * i, () => {
    const a = Math.PI / n, hw = Math.sin(a) * r, z = Math.cos(a) * r;
    k.sheet('tile', color, 8, 6, (u, v) => { const t = u * 2 - 1, q = 1 - v; return [t * hw * q * (1 + 0.04 * t ** 6), h * (0.4 * v + 0.6 * v * v) + r * 0.13 * Math.abs(t) ** 4 * q * q, z * q]; }, [hw * 2, Math.hypot(r, h)]);
    k.sheet('wood', C.dark, 6, 1, (u, v) => { const t = 1 - u * 2, q = 1 - v * 0.9; return [t * hw * q, h * 0.4 * v * 0.9 + r * 0.13 * Math.abs(t) ** 4 * q * q - 0.12, z * q]; });
    k.fine(() => { const nt = Math.max(3, Math.round((hw * 2) / 0.24)); k.sheet('tile', color, nt * 4, 1, (u, v) => { const t = u * 2 - 1; return [t * hw * (1 + 0.04 * t ** 6), r * 0.13 * Math.abs(t) ** 4 + 0.04 - v * (0.09 + 0.06 * Math.abs(Math.cos(u * nt * Math.PI))), z + 0.005]; }, [hw * 2, 0.2]); const m = Math.max(2, Math.round((hw * 2) / 0.5)); for (let j = 1; j < m; j++) { const x = (j / m) * 2 - 1; k.beam('wood', 0x6a4228, [x * hw * 0.97, -0.13 + r * 0.13 * x ** 4, z * 0.97], [x * hw * 0.6, h * 0.17, z * 0.6], 0.06, 0.08); } k.beam('wood', 0x6a3d24, [-hw * 0.66, -0.02, z * 0.68], [hw * 0.66, -0.02, z * 0.68], 0.1, 0.2); k.tube('plaster', 0xb9a58c, [[hw, r * 0.13, z], [hw * 1.07, r * 0.17, z * 1.07], [hw * 1.09, r * 0.17 + 0.25, z * 1.09], [hw * 1.03, r * 0.17 + 0.36, z * 1.03]], 0.05, 5); });
    k.tube('plaster', 0xb9a58c, [0, 0.3, 0.6, 1].map((v): P3 => [hw * (1 - v), h * (0.4 * v + 0.6 * v * v) + r * 0.13 * (1 - v) ** 2 + 0.04, z * (1 - v)]), 0.07, 5);
  });
  if (top) k.lathe('gold', C.gold, [[0.22, 0], [0.3, 0.18], [0.12, 0.4], [0.2, 0.58], [0, 1]], 10, 0, h - 0.05, 0);
}

// ------------------------------------------------------------------ tượng
export interface StatueOpt { pose?: 'stand' | 'sit' | 'point' | 'horse' | 'wave' | 'hold' | 'robe'; color?: number; mat?: Mat; hat?: 'mu' | 'non' | 'linh' | 'none' | 'hair'; spear?: boolean; flag?: boolean; child?: boolean }
/** Tượng tạc theo cơ thể người thật, cao tổng cộng `h`. */
export function statue(k: Kit, h: number, o: StatueOpt = {}) {
  const mat = o.mat ?? 'stone', color = o.color ?? 0xb9b4a6, p = o.pose ?? 'stand', id = o.hat === 'mu' ? 'quan' : o.hat === 'non' ? 'dan' : o.hat === 'linh' ? 'linh' : o.hat === 'hair' ? 'nu' : p === 'robe' ? 'quan' : 'nam', m = { mat, color };
  if (p === 'robe' && h >= 4.2) return void quanLon(k, h, color, mat, o.hat !== 'hair');
  if (p === 'horse') { const u = h / 2.35; k.figure('animal', 'ngua', u * 1.62, m); k.at(0, u * 1.2, u * 0.06, 0, () => k.figure('person', id, u * 1.12, { ...m, pose: 'horse' })); k.box(mat, color, u * 0.46, u * 0.05, u * 0.55, 0, u * 1.2, 0); if (o.spear) k.cyl(mat, color, u * 0.02, u * 0.02, u * 2.3, u * 0.42, u * 0.6, u * 0.45, 6); return; }
  if (p === 'sit') { // ngồi ngai chạm rồng
    k.at(0, 0, h * 0.06, 0, () => k.figure('person', id, h, { ...m, pose: 'sit' })); k.box(mat, color, h * 0.5, h * 0.3, h * 0.36, 0, 0, -h * 0.16); k.box(mat, color, h * 0.46, h * 0.5, h * 0.05, 0, h * 0.3, -h * 0.33); for (const s of [-1, 1]) k.tube(mat, color, [[s * h * 0.23, h * 0.72, -h * 0.33], [s * h * 0.27, h * 0.56, -h * 0.18], [s * h * 0.27, h * 0.5, h * 0.02], [s * h * 0.28, h * 0.56, h * 0.1]], h * 0.026, 6); return; }
  k.figure('person', id, h, { ...m, pose: p }); const u = h / 1.7;
  if (p === 'robe') k.slab(mat, color, [[-0.035 * u, 0], [0.035 * u, 0], [0.045 * u, 0.34 * u], [0, 0.37 * u], [-0.045 * u, 0.34 * u]], 0.014 * u, 0, u * 1.03, u * 0.335, [], { rx: -8 });
  if (o.spear) k.cyl(mat, color, u * 0.018, u * 0.018, u * 2.1, u * 0.34, 0, u * 0.2, 6);
  if (o.child) k.at(u * 0.02, u * 0.92, u * 0.22, 0, () => k.figure('person', 'be', h * 0.36, { ...m, pose: 'sit' }));
  if (o.flag) k.flag(u * 0.4, u * 1.95, u * 0.1, u);
}
/** Tượng đài quan tướng mặc áo bào cỡ lớn: áo giao lĩnh nhiều nếp, tay áo thụng, đai ngọc, râu dài, mũ cánh chuồn; tay trái tựa đốc kiếm, tay phải cầm cuộn hịch. */
function quanLon(k: Kit, h: number, c: number, mat: Mat, mu: boolean) {
  k.at(0, 0, 0, 0, () => {
    const W: [number, number, number][] = [[0, 0.21, 0.165], [0.1, 0.19, 0.15], [0.3, 0.158, 0.125], [0.5, 0.135, 0.105], [0.57, 0.128, 0.1], [0.68, 0.148, 0.106], [0.76, 0.15, 0.095], [0.795, 0.118, 0.078], [0.82, 0.06, 0.055], [0.86, 0.043, 0.045]];
    const at = (y: number): [number, number] => { let i = 0; while (i < W.length - 2 && y > W[i + 1][0]) i++; const [a, w0, d0] = W[i], [b, w1, d1] = W[i + 1], u = Math.min(1, Math.max(0, (y - a) / (b - a))), t = u * u * (3 - 2 * u); return [w0 + (w1 - w0) * t, d0 + (d1 - d0) * t]; };
    k.box(mat, c, 0.52, 0.03, 0.42, 0, 0, 0); for (const e of [-1, 1]) k.ball(mat, c, 0.055, e * 0.07, 0.05, 0.155, 0.6, 12);
    k.sheet(mat, c, 72, 44, (u, v) => { const a = u * 6.2832 + Math.PI, y = 0.03 + v * 0.83, [w, d] = at(y), s = Math.sin(a), q = Math.cos(a), ha = Math.max(0, 1 - y / 0.56), n = ha ** 0.7 * (0.013 * Math.sin(a * 13 + y * 3) + 0.006 * Math.sin(a * 29 + 1)) + (y > 0.6 && y < 0.8 ? 0.0035 * Math.sin((y * 1.5 + Math.abs(s) * 0.5) * 80) : 0); return [s * (w + n), y, q * (d + n)]; }, [4, 6]);
    // Tà trước, dải đai, đai ngọc, cổ giao lĩnh, vạt vai
    const mt = (y: number) => at(y)[1] + 0.006; k.sheet(mat, c, 10, 16, (u, v) => { const y = 0.56 - v * 0.47; return [(u - 0.5) * (0.075 + v * 0.03), y, mt(y) + 0.012 + 0.004 * Math.sin(u * 19)]; }, [0.5, 3]);
    k.sheet(mat, c, 40, 2, (u, v) => { const a = u * 6.2832 + Math.PI, y = 0.565 + v * 0.035, [w, d] = at(y); return [Math.sin(a) * (w + 0.012), y, Math.cos(a) * (d + 0.012)]; }, [4, 0.3]); for (let i = -3; i <= 3; i++) { const a = i * 0.3, [w, d] = at(0.58); k.box(mat, c, 0.026, 0.026, 0.012, Math.sin(a) * (w + 0.014), 0.57, Math.cos(a) * (d + 0.014), { ry: i * 17 }); }
    for (const e of [-1, 1]) k.tube(mat, c, [[e * 0.05, 0.82, 0.035], [e * 0.045, 0.78, 0.078], [0, 0.7, 0.112], [-e * 0.05, 0.62, 0.108]], 0.0085, 6);
    // Tay áo thụng rủ xuống, bàn tay, kiếm và cuộn hịch
    for (const e of [-1, 1]) {
      const p: [number, number, number][] = e > 0 ? [[0.13, 0.765, 0], [0.185, 0.67, 0.005], [0.2, 0.59, 0.05], [0.165, 0.565, 0.13]] : [[0.13, 0.765, 0], [0.19, 0.68, 0.01], [0.185, 0.615, 0.08], [0.12, 0.655, 0.15]], R = [0.05, 0.056, 0.056, 0.05];
      k.ball(mat, c, 0.055, e * 0.125, 0.757, 0, 0.9, 14);
      k.sheet(mat, c, 26, 18, (u, v) => { const g = u * 3, i = Math.min(2, Math.floor(g)), t = g - i, L = (j: number) => { const a0 = p[Math.max(0, i - 1)][j], a1 = p[i][j], a2 = p[i + 1][j], a3 = p[Math.min(3, i + 2)][j]; return 0.5 * (2 * a1 + (a2 - a0) * t + (2 * a0 - 5 * a1 + 4 * a2 - a3) * t * t + (3 * a1 - a0 - 3 * a2 + a3) * t * t * t); }, a = v * 6.2832, r = R[i] + (R[i + 1] - R[i]) * t, ru = Math.cos(a) < 0 ? Math.max(0, u - 0.3) * 0.34 : 0; return [e * (L(0) + Math.sin(a) * r * 0.72), L(1) + Math.cos(a) * (r + ru) + 0.004 * Math.sin(u * 40), L(2) - Math.sin(a) * r * 0.3 - ru * 0.35 * Math.max(0, -Math.cos(a))]; }, [2, 1]);
      k.sheet(mat, c, 26, 18, (u, v) => { const g = u * 3, i = Math.min(2, Math.floor(g)), t = g - i, L = (j: number) => p[i][j] + (p[i + 1][j] - p[i][j]) * t, a = -v * 6.2832, r = (R[i] + (R[i + 1] - R[i]) * t) * 0.96; return [e * (L(0) + Math.sin(a) * r * 0.72), L(1) + Math.cos(a) * r, L(2) - Math.sin(a) * r * 0.3]; }, [2, 1]);
      const b = p[3]; k.ball(mat, c, 0.03, e * b[0], b[1], b[2] + 0.03, 0.85, 12); for (let j = 0; j < 4; j++) k.tube(mat, c, [[e * (b[0] + 0.012), b[1] + 0.018 - j * 0.012, b[2] + 0.045], [e * (b[0] - 0.012), b[1] + 0.018 - j * 0.012, b[2] + 0.062], [e * (b[0] - 0.026), b[1] + 0.018 - j * 0.012, b[2] + 0.048]], 0.0065, 5);
    }
    k.cyl(mat, c, 0.007, 0.007, 0.09, 0.165, 0.53, 0.165, 8); k.box(mat, c, 0.055, 0.014, 0.022, 0.165, 0.52, 0.165); k.box(mat, c, 0.03, 0.47, 0.014, 0.165, 0.04, 0.165); k.cyl(mat, c, 0.016, 0.016, 0.15, -0.12, 0.585, 0.19, 12, { rz: 14 });
    // Đầu: mặt nghiêm, râu ba chòm, mũ
    k.at(0, 0.905, 0.008, 0, () => {
      k.sheet(mat, c, 40, 26, (u, v) => { const a = u * 6.2832 + Math.PI, t = v * Math.PI, s = Math.sin(a), q = Math.cos(a), st = Math.sin(t), y = -Math.cos(t), mui = q > 0 ? 0.011 * Math.exp(-((s / 0.13) ** 2)) * Math.exp(-(((y + 0.1) / 0.2) ** 2)) : 0, hoc = q > 0 ? -0.006 * Math.exp(-(((Math.abs(s) - 0.38) / 0.2) ** 2)) * Math.exp(-(((y - 0.08) / 0.1) ** 2)) : 0, moi = q > 0 ? 0.004 * Math.exp(-((s / 0.2) ** 2)) * (Math.exp(-(((y + 0.44) / 0.05) ** 2)) + Math.exp(-(((y + 0.55) / 0.05) ** 2))) : 0; return [s * st * 0.046 * (y < 0 ? 1 - 0.22 * y * y : 1), y * 0.062, q * (st * 0.052 + mui + hoc + moi)]; }, [1, 0.6]);
      for (const e of [-1, 1]) { k.ball(mat, c, 0.011, e * 0.047, -0.002, 0, 1.5, 8); k.tube(mat, c, [[e * 0.009, 0.017, 0.053], [e * 0.022, 0.022, 0.049], [e * 0.036, 0.016, 0.037]], 0.0032, 5); k.tube(mat, c, [[e * 0.01, 0.005, 0.051], [e * 0.022, 0.006, 0.047], [e * 0.033, 0.004, 0.038]], 0.0022, 5); k.tube(mat, c, [[e * 0.003, -0.023, 0.056], [e * 0.018, -0.028, 0.05], [e * 0.026, -0.05, 0.044]], 0.0035, 5); }
      k.sheet(mat, c, 16, 12, (u, v) => { const a = (u - 0.5) * 2.2, w = 0.036 * (1 - v) ** 0.6; return [Math.sin(a) * w, -0.045 - v * 0.09, 0.028 + Math.cos(a) * 0.022 * (1 - v * 0.5) + v * 0.016 + 0.0015 * Math.sin(u * 40)]; }, [0.5, 1]);
      if (mu) { k.lathe(mat, c, [[0.056, 0.02], [0.058, 0.03], [0.055, 0.052], [0.05, 0.07], [0.03, 0.078], [0, 0.08]], 24); k.ball(mat, c, 0.034, 0, 0.078, -0.016, 1.15, 14); for (const e of [-1, 1]) k.slab(mat, c, [[e * 0.03, 0.03], [e * 0.12, 0.04], [e * 0.135, 0.052], [e * 0.12, 0.062], [e * 0.03, 0.05]].sort(() => 0) as [number, number][], 0.006, 0, 0, -0.045); k.box(mat, c, 0.05, 0.03, 0.01, 0, 0.034, 0.052); } else k.sheet(mat, c, 24, 10, (u, v) => { const a = u * 6.2832 + Math.PI, t = v * 1.5; return [Math.sin(a) * Math.cos(t) * 0.051, 0.018 + Math.sin(t) * 0.052, Math.cos(a) * Math.cos(t) * 0.055 - 0.004]; }, [1, 0.3]);
    });
  }, h);
}
/** Phật toạ thiền trên toà sen. */
export function buddha(k: Kit, h: number, color = 0xf0eee6, mat: Mat = 'smooth') {
  if (h >= 4) return void phatLon(k, h, color, mat);
  k.at(0, 0, 0, 0, () => { lotusBase(k, 0.72, 0.28, color, mat); k.at(0, 0.27, -0.08, 0, () => k.figure('person', 'phat', 1.48, { pose: 'thien', mat, color })); }, h / 1.75);
}
/** Đại tượng ngồi kiết già: toà sen, đùi xếp bằng, cà sa vắt vai trái có nếp, tay kết định ấn, tóc xoắn ốc, nhục kháo. Cao tổng h, tính cả toà sen. */
function phatLon(k: Kit, h: number, c: number, mat: Mat) {
  const sm = (a: number, b: number, t: number) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  // Thân tính theo đơn vị: đỉnh nhục kháo ở y = 1
  const than = () => {
    // Đùi và gối: khối bầu dục dẹt, hai gối nhô ra, vạt áo phủ giữa
    k.sheet(mat, c, 56, 14, (u, v) => { const a = u * 6.2832 + Math.PI, t = v * Math.PI * 0.5, s = Math.sin(a), d = Math.cos(a), r = Math.max(0, Math.cos(t)), goi = Math.abs(s) ** 1.5, nep = 0.006 * Math.sin(a * 26 + v * 9) * sm(0, 0.4, d) * (1 - v); return [s * (0.4 + nep) * r ** 0.55, 0.01 + Math.sin(t) * (0.15 - 0.03 * goi) + 0.012 * Math.sin(d * 9) * (1 - goi) * r, (d > 0 ? 0.265 * (1 - 0.16 * goi) : 0.2) * d * r ** 0.6 + 0.03]; }, [6, 2]);
    // Cẳng chân gác chéo, bàn chân ngửa trên đùi
    for (const e of [-1, 1]) { k.sheet(mat, c, 26, 12, (u, v) => { const t = u, a = v * 6.2832, x = e * (0.36 - t * 0.5), y = 0.075 + (e > 0 ? 0.05 : 0.02) + 0.02 * Math.sin(t * 3), z = 0.17 + 0.1 * Math.sin(t * Math.PI), r = 0.066 * (1 - t * 0.35) * Math.sqrt(Math.max(0.02, 1 - (2 * t - 1) ** 8)), q = e > 0 ? -a : a; return [x, y + Math.cos(q) * r, z + Math.sin(q) * r]; }, [2, 1]); }
    // Mình: tiết diện bầu dục, eo thon, ngực nở, vai xuôi
    const W: [number, number, number][] = [[0.08, 0.215, 0.155], [0.18, 0.178, 0.135], [0.26, 0.165, 0.122], [0.36, 0.188, 0.126], [0.46, 0.216, 0.128], [0.54, 0.232, 0.118], [0.595, 0.214, 0.1], [0.63, 0.14, 0.082], [0.655, 0.074, 0.064], [0.73, 0.054, 0.055]];
    const at = (y: number): [number, number] => { let i = 0; while (i < W.length - 2 && y > W[i + 1][0]) i++; const [a, w0, d0] = W[i], [b, w1, d1] = W[i + 1], t = sm(a, b, y); return [w0 + (w1 - w0) * t, d0 + (d1 - d0) * t]; };
    k.sheet(mat, c, 48, 34, (u, v) => { const a = u * 6.2832 + Math.PI, y = 0.08 + v * 0.65, [w, d] = at(y), s = Math.sin(a), q = Math.cos(a), cheo = y * 1.9 + s * 0.52, phu = sm(0.84, 0.9, cheo + (s > 0 ? 0.36 : 0)), n = q > -0.4 ? 0.0052 * Math.sin(cheo * 62) * (0.35 + 0.65 * phu) * (1 - sm(0.56, 0.64, y)) : 0, nguc = q > 0 ? 0.012 * Math.exp(-(((Math.abs(s) - 0.42) / 0.2) ** 2)) * Math.exp(-(((y - 0.47) / 0.06) ** 2)) : 0; return [s * (w + n), y, q * (d + n + nguc)]; }, [4, 3]);
    // Viền cà sa vắt từ sườn phải lên vai trái và vạt thả sau
    const vien: P3[] = []; for (let i = 0; i <= 16; i++) { const t = i / 16, y = 0.27 + t * 0.335, [w, d] = at(y), s = -0.93 + t * 1.6; vien.push([s * w * 1.02, y, Math.sqrt(Math.max(0, 1 - Math.min(1, s * s))) * d * 1.06 + 0.006]); } for (const o of [0, 0.02, 0.04]) k.tube(mat, c, vien.map(([x, y, z]): P3 => [x + o * 0.4, y - o, z + 0.004]), 0.0075, 6);
    // Hai tay xuôi, tay áo rủ, bàn tay chồng nhau trong lòng
    for (const e of [-1, 1]) { k.ball(mat, c, 0.064, e * 0.2, 0.556, -0.004, 0.95, 18); const p: P3[] = [[0.17, 0.585, -0.004], [0.262, 0.48, -0.01], [0.285, 0.36, 0.0], [0.285, 0.265, 0.045], [0.22, 0.215, 0.13], [0.13, 0.195, 0.195], [0.04, 0.187, 0.222]], R = [0.04, 0.066, 0.059, 0.055, 0.05, 0.036, 0.024], n = p.length - 1; k.sheet(mat, c, 36, 14, (u, v) => { const f = u * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, L = (j: number) => { const a0 = p[Math.max(0, i - 1)][j], a1 = p[i][j], a2 = p[i + 1][j], a3 = p[Math.min(n, i + 2)][j]; return 0.5 * (2 * a1 + (a2 - a0) * t + (2 * a0 - 5 * a1 + 4 * a2 - a3) * t * t + (3 * a1 - a0 - 3 * a2 + a3) * t * t * t); }, T = (j: number) => { const m0 = (p[i + 1][j] - p[Math.max(0, i - 1)][j]) * (i ? 0.5 : 1), m1 = (p[Math.min(n, i + 2)][j] - p[i][j]) * (i < n - 1 ? 0.5 : 1); return m0 + (m1 - m0) * t; }, a = v * 6.2832 * -e, r = (R[i] + (R[i + 1] - R[i]) * t) * (1 + 0.05 * Math.sin(u * 60) * (u > 0.12 && u < 0.85 ? 1 : 0)), dx = T(0), dy = T(1), dz = T(2), l = Math.hypot(dx, dy, dz), hx = -dy / l, hy = dx / l, m = Math.hypot(hx, hy) || 1; const ux = hx / m, uy = hy / m, vx = (-dz * uy) / l, vy = (dz * ux) / l, vz = (dx * uy - dy * ux) / l; return [e * (L(0) + (ux * Math.cos(a) + vx * Math.sin(a) * e) * r), L(1) + (uy * Math.cos(a) + vy * Math.sin(a) * e) * r, L(2) + vz * Math.sin(a) * e * r]; }, [3, 1]); k.at(e * 0.012, 0.18 + (e > 0 ? 0.018 : 0), 0.225, 0, () => { k.ball(mat, c, 0.055, 0, 0, 0, 0.32, 12); for (let j = 0; j < 4; j++) k.tube(mat, c, [[-e * 0.02, 0, 0.012 + j * 0.012 - 0.02], [-e * 0.095, 0.006, 0.008 + j * 0.013 - 0.02]], 0.0085, 5); k.tube(mat, c, [[e * 0.01, 0.01, 0], [-e * 0.012, 0.05, 0.005]], 0.0085, 5); }); }
    // Đầu
    k.at(0, 0.805, 0.012, 0, () => {
      k.sheet(mat, c, 40, 26, (u, v) => { const a = u * 6.2832 + Math.PI, t = v * Math.PI, s = Math.sin(a), q = Math.cos(a), st = Math.sin(t), y = -Math.cos(t), ham = y < 0 ? 1 - 0.2 * y * y * Math.abs(s) : 1, mui = q > 0 ? 0.017 * Math.exp(-((s / 0.13) ** 2)) * Math.exp(-(((y + 0.12) / 0.2) ** 2)) : 0, mat1 = q > 0 ? -0.008 * Math.exp(-(((Math.abs(s) - 0.38) / 0.2) ** 2)) * Math.exp(-(((y - 0.06) / 0.1) ** 2)) : 0, moi = q > 0 ? 0.006 * Math.exp(-((s / 0.22) ** 2)) * (Math.exp(-(((y + 0.45) / 0.05) ** 2)) + Math.exp(-(((y + 0.56) / 0.05) ** 2))) : 0; return [s * st * 0.082 * ham, y * 0.104, q * (st * 0.09 + mui + mat1 + moi)]; }, [2, 1]);
      for (const e of [-1, 1]) { k.tube(mat, c, [[e * 0.082, 0.03, 0.0], [e * 0.092, 0.012, -0.002], [e * 0.09, -0.03, 0], [e * 0.086, -0.075, 0.004], [e * 0.08, -0.084, 0.006]], 0.0095, 6); k.tube(mat, c, [[e * 0.012, 0.03, 0.09], [e * 0.034, 0.038, 0.084], [e * 0.056, 0.028, 0.067]], 0.0032, 5); k.tube(mat, c, [[e * 0.013, 0.006, 0.0885], [e * 0.033, 0.0, 0.086], [e * 0.054, 0.007, 0.068]], 0.0036, 5); }
      // Tóc xoắn ốc và nhục kháo
      for (let j = 0; j < 9; j++) { const t = 0.12 + j * 0.155, y = Math.cos(t), r = Math.sin(t), n = Math.max(1, Math.round(r * 24)); for (let i = 0; i < n; i++) { const a = ((i + (j % 2) * 0.5) / n) * 6.2832, q = Math.cos(a); if (q > 0.25 && y < 0.55) continue; if (y < 0.02 && q > -0.3) continue; k.ball(mat, c, 0.0128, Math.sin(a) * r * 0.085, y * 0.108, q * r * 0.092, 0.9, 6); } }
      k.ball(mat, c, 0.036, 0, 0.112, -0.012, 0.95, 12); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Math.sqrt(i / 14) * 0.034; k.ball(mat, c, 0.0105, Math.sin(a) * r, 0.116 + Math.sqrt(Math.max(0, 0.035 * 0.035 - r * r)), -0.012 + Math.cos(a) * r, 1, 6); } k.ball(mat, c, 0.0055, 0, 0.044, 0.0885, 1, 6);
    });
  };
  const sen = h * 0.15; lotusBase(k, h * 0.42, sen, c, mat); k.at(0, sen, 0, 0, than, (h - sen) / 0.97);
}
export function lotusBase(k: Kit, r: number, h: number, color: number, mat: Mat = 'smooth') {
  k.cyl(mat, color, r * 0.86, r * 0.86, h, 0, 0, 0, 20);
  for (const [n, s, y] of [[14, 1, 0], [14, 0.94, h * 0.35]] as const) k.ring(n, r * 0.86 * s, () => k.add(mat, color, petal(r * 0.24, h * 0.95, y)), y ? 13 : 0);
}
function petal(w: number, h: number, y: number) { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(w, h * 0.62, w * 0.5); g.translate(0, y + h * 0.35, 0); return g; }
/** Quan Thế Âm đứng, tay bắt ấn, đầu đội khăn. */
export function quanAm(k: Kit, h: number, color = 0xf4f3ee) {
  k.at(0, 0, 0, 0, () => {
    lotusBase(k, 0.95, 0.45, color); k.at(0, 0.42, 0, 0, () => { k.figure('person', 'quan-am', 4.85, { pose: 'sinh', mat: 'smooth', color }); k.lathe('smooth', color, [[0.62, 0], [0.6, 0.35], [0.5, 1.1], [0.42, 1.9]], 26); for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.28; k.tube('smooth', color, [[Math.sin(a) * 0.61, 0, Math.cos(a) * 0.61], [Math.sin(a + 0.09) * 0.53, 0.9, Math.cos(a + 0.09) * 0.53], [Math.sin(a) * 0.4, 1.95, Math.cos(a) * 0.4]], 0.035, 5); } });
  }, h / 5.3);
}
export function pedestal(k: Kit, w: number, h: number, o: { mat?: Mat; color?: number; text?: string } = {}) {
  const m = o.mat ?? 'stone', c = o.color ?? 0xb8b2a4;
  k.box(m, c, w * 1.4, h * 0.14, w * 1.4); k.box(m, c, w * 1.16, h * 0.1, w * 1.16, 0, h * 0.14, 0); k.box(m, c, w, h * 0.68, w, 0, h * 0.24, 0); k.box(m, c, w * 1.16, h * 0.08, w * 1.16, 0, h * 0.92, 0); k.solid(w * 1.4, w * 1.4, h);
  if (o.text) k.sign(o.text, w * 0.86, h * 0.34, 0, h * 0.58, w / 2 + 0.03, { bg: '#6b655a', fg: '#ffe9a8' });
}

// ------------------------------------------------------------------ nhà dân gian
export function house(k: Kit, w = 9, d = 6, o: { wall?: number; mat?: Mat; roofMat?: Mat; roofC?: number; h?: number; stilts?: number; rh?: number; gable?: boolean; porch?: boolean; trong?: 'kinh' | 'san' | 'dat' | ((k: Kit, w: number, d: number, h: number) => void) } = {}) {
  const st = o.stilts ?? 0, h = o.h ?? 2.6, m = o.mat ?? 'bamboo', wm: Mat = m === 'bamboo' ? 'wood' : (m as Mat), wc = o.wall ?? 0x9a6b40;
  if (st) {
    for (let i = 0; i < 4; i++) for (const z of [-1, 0, 1]) { const x = -w / 2 + 0.4 + (i * (w - 0.8)) / 3; k.cyl('wood', C.dark, 0.13, 0.15, st + 0.8, x, -0.8, z * (d / 2 - 0.4), 8); k.post(x, z * (d / 2 - 0.4), 0.16, st); }
    k.box('wood', 0x7d5532, w + 0.6, 0.18, d + 1.8, 0, st - 0.18, 0.6); k.floor(w + 0.6, d + 1.8, st, st, 0, 0.6);
    k.at(w * 0.3, 0, 0, 0, () => { const dd = st * 1.3; for (let i = 0; i < st / 0.25; i++) k.box('wood', C.wood, 1.2, 0.07, 0.3, 0, st - 0.12 - i * 0.25, d / 2 + 1.5 + (dd * i * 0.25) / st); k.floor(1.4, dd + 0.4, st, 0, 0, d / 2 + 1.5 + dd / 2); });
    for (const s of [-1, 1]) k.box('wood', C.wood, 0.07, 0.08, 1.6, s * (w / 2 + 0.25), st + 0.85, d / 2 + 0.7); k.box('wood', C.wood, w * 0.62, 0.08, 0.07, -w * 0.19, st + 0.85, d / 2 + 1.45);
  } else k.box('stone', C.stone, w + 0.6, 1.2, d + 1.6, 0, -1, 0.4);
  k.at(0, st || 0.2, 0, 0, () => {
    const t = wm === 'wood' ? 0.12 : 0.24, cua = { x: 0, w: 1.36, h: h * 0.82 }, so = [-1, 1].map((s) => ({ x: s * w * 0.31, w: 1, h: 0.9, y: h * 0.38 }));
    N.vach(k, w, h, t, wm, wc, [cua, ...so], { z: d / 2 - t / 2, cao: h + 0.6 }); N.vach(k, w, h, t, wm, wc, so, { z: -d / 2 + t / 2, cao: h + 0.6 }); for (const s of [-1, 1]) k.at(s * (w / 2 - t / 2), 0, 0, 90, () => N.vach(k, d - t, h, t, wm, wc, [], { cao: h + 0.6 })); k.solid(w, d, 0.15, 0, 0, h + 0.35); if (!st) k.floor(w + 0.6, d + 1.6, 0, 0, 0, 0.4);
    k.cua('van', 0x8a5c3e, cua.w - 0.04, cua.h - 0.02, 0, d / 2 - t / 2); const kieu = o.trong ?? (st ? 'san' : wm === 'wood' && (o.roofMat ?? 'thatch') === 'tile' ? 'dat' : 'kinh'); if (typeof kieu === 'function') kieu(k, w - t * 2, d - t * 2, h); else (kieu === 'san' ? N.trongNhaSan : kieu === 'dat' ? N.trongNhaDat : N.trongNhaKinh)(k, w - t * 2, d - t * 2, h);
    k.fine(() => {
      const F = 0x5a3a24, z = d / 2; for (const s of [-1, 1]) { const x = s * w * 0.31; D.frame(k, 'wood', F, 1.12, 1.02, x, h * 0.36, z + 0.07, 0.07, 0.06); for (let i = -3; i <= 3; i++) k.box('wood', 0x7a5232, 0.045, 0.9, 0.045, x + i * 0.13, h * 0.38, z + 0.08); for (const q of [-1, 1]) { k.box('wood', 0x6b4630, 0.5, 0.94, 0.04, x + q * 0.8, h * 0.37, z + 0.06); D.frame(k, 'wood', 0x5a3a24, 0.5, 0.94, x + q * 0.8, h * 0.37, z + 0.085, 0.05, 0.03); } }
 D.frame(k, 'wood', F, 1.5, h * 0.86, 0, 0, z + 0.05, 0.1, 0.1);
      for (const x of [-0.5, -0.17, 0.17, 0.5]) k.box('wood', F, 0.14, h, 0.14, x * (w - 0.1), 0, z); for (const s of [-1, 1]) for (const q of [-0.5, 0, 0.5]) k.box('wood', F, 0.14, h, 0.14, (s * w) / 2, 0, q * (d - 0.1)); for (const y of [0.02, h - 0.16]) { k.box('wood', F, w + 0.1, 0.13, 0.13, 0, y, z); for (const s of [-1, 1]) k.box('wood', F, 0.13, 0.13, d + 0.1, (s * w) / 2, y, 0); } if (m === 'bamboo') for (const y of [0.33, 0.66]) k.beam('wood', C.bamboo, [-w / 2, h * y, z + 0.03], [w / 2, h * y, z + 0.03], 0.04);
      if (o.porch !== false) { k.beam('wood', F, [-w / 2, h - 0.12, z + 1.1], [w / 2, h - 0.12, z + 1.1], 0.12); if (!st) { const v = Math.abs(Math.round(k.m.elements[12] * 3 + k.m.elements[14])); k.at(w * 0.42, -0.1, z + 0.75, 0, () => D.jar(k, 0.85, 0x5e4430)); k.at(-w * 0.3, -0.1, z + 0.62, 0, () => { k.box('wood', 0x7a5232, 1.7, 0.06, 0.6, 0, 0.42, 0); for (const a of [-0.75, 0.75]) for (const b of [-0.24, 0.24]) k.box('wood', 0x6b4630, 0.07, 0.42, 0.07, a, 0, b); }); k.at(-w * 0.1, h - 0.35, z + 1.05, 0, () => D.potted(k, v, 0.55)); k.at(w * 0.16, -0.1, z + 1.3, 0, () => D.potted(k, v + 1, 0.9)); } else for (let i = 0; i < 9; i++) k.box('wood', C.wood, 0.05, 0.85, 0.05, -w / 2 + 0.2 + i * w * 0.075, 0, z + 1.45); }
    });
    if (!st) k.at(w / 2 + 1.7, -0.2, -d * 0.2, 90, () => { const v = Math.abs(Math.round(k.m.elements[12])) % 3; k.fine(() => (v === 0 ? D.woodpile(k) : v === 1 ? D.clothesline(k, 3) : D.dryTray(k))); });
    if (o.porch !== false) for (const s of [-1, -0.33, 0.33, 1]) k.cyl('wood', C.wood, 0.08, 0.08, h - 0.1, s * (w / 2 - 0.1), 0, d / 2 + 1.1, 7);
    k.at(0, h - 0.15, 0.3, 0, () => { const rh = o.rh ?? d * 0.5; roof(k, w + 1.4, d + 2.6, rh, { mat: o.roofMat ?? 'thatch', color: o.roofC ?? C.thatch, gable: o.gable ?? true, lift: 0.1, orn: 'none', sag: 0.15 }); if (o.gable !== false) for (const s of [-1, 1]) k.slab(wm, wc, [[-d / 2, 0], [d / 2, 0], [0, rh * 0.8]], 0.1, s * (w / 2 - 0.05), 0.05, -0.3, [], { ry: 90 }); });
  });
}
/** Nhà rông Tây Nguyên: mái lưỡi rìu cao vút. */
export function nhaRong(k: Kit, w = 14, d = 7, h = 13) {
  const st = 2;
  for (let i = 0; i < 5; i++) for (const z of [-1, 1]) { const x = -w / 2 + 0.6 + (i * (w - 1.2)) / 4; k.cyl('wood', C.dark, 0.2, 0.24, st + 3, x, -0.7, z * (d / 2 - 0.4), 10); k.post(x, z * (d / 2 - 0.4), 0.25, 2); }
  k.box('wood', 0x7d5532, w, 0.2, d + 2, 0, st - 0.2, 1); k.floor(w, d + 2, st, st, 0, 1);
  for (let i = 0; i < 9; i++) k.box('wood', C.wood, 1.8, 0.09, 0.32, 0, st - 0.15 - i * 0.22, d / 2 + 2.1 + i * 0.3); k.floor(2, 3.2, st, 0, 0, d / 2 + 3.5);
  k.at(0, st, 0, 0, () => { N.vach(k, w - 0.8, 2.3, 0.12, 'wood', 0x9a6b40, [{ x: 0, w: 1.7, h: 2 }], { z: d / 2 - 0.36, cao: 3 }); N.vach(k, w - 0.8, 2.3, 0.12, 'wood', 0x9a6b40, [], { z: -d / 2 + 0.36, cao: 3 }); for (const s of [-1, 1]) k.at(s * (w / 2 - 0.46), 0, 0, 90, () => N.vach(k, d - 0.72, 2.3, 0.12, 'wood', 0x9a6b40, [{ x: 0, w: 1, h: 0.8, y: 0.8 }], { cao: 3 })); k.solid(w - 0.8, d - 0.6, 0.2, 0, 0, 5.4); N.trongNhaRong(k, w - 1, d - 0.8); });
  for (let i = 0; i < 12; i++) if (Math.abs(i - 5.5) > 1.5) { k.box('wood', i % 2 ? 0xc23a2a : 0xe0b050, 0.5, 0.5, 0.06, -w / 2 + 1.1 + i * ((w - 2.2) / 11), st + 1, d / 2 - 0.26, { rz: 45 }); }
  k.at(0, st + 1.6, 0, 0, () => {
    const rh = h - st - 1.6, f = (s: number) => (u: number, v: number): P3 => { const t = (u * 2 - 1) * s, bow = 1 + 0.1 * Math.sin(v * Math.PI); return [t * (w / 2 + 0.9) * (1 - v * 0.14) * (1 + 0.05 * v * Math.abs(t)), rh * v + 0.5 * t * t * v, s * (d / 2 + 0.9) * (1 - v) * bow]; };
    for (const s of [1, -1]) k.sheet('thatch', C.thatch, 12, 12, f(s), [w, rh]);
    for (const s of [1, -1]) k.sheet('thatch', 0x9c7f4c, 6, 10, (u, v) => { const t = (1 - u * 2) * s, bow = 1 + 0.1 * Math.sin(v * Math.PI); return [s * (w / 2 + 0.9) * (1 - v * 0.14) * (1 + 0.05 * v) - s * 0.25 * (1 - v), rh * v + 0.5 * v, t * (d / 2 + 0.9) * (1 - v) * bow]; }, [d, rh]);
    for (const s of [1, -1]) k.sheet('thatch', 0x8a6e40, 8, 8, (u, v) => { const p = f(s)(1 - u, v); return [p[0] * 0.985, p[1] - 0.08, p[2] * 0.97]; }, [w, rh]); // mặt trong mái
    k.fine(() => { for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) { const u = i / 8; let a = f(s)(u, 0.02); for (let j = 1; j <= 6; j++) { const b = f(s)(u, j / 6.2); k.beam('wood', 0x5a3a24, [a[0] * 0.97, a[1] - 0.14, a[2] * 0.95], [b[0] * 0.97, b[1] - 0.14, b[2] * 0.95], 0.08); a = b; } } });
    k.box('wood', 0xd9b070, w * 0.9, 0.5, 0.12, 0, rh + 0.1, 0); for (let i = 0; i < 9; i++) k.box('wood', i % 2 ? 0xc23a2a : 0xf0d890, 0.14, 1.1, 0.14, (i - 4) * w * 0.1, rh, 0);
  });
}
/** Cây nêu Tây Nguyên. */
export function cayNeu(k: Kit, x: number, z: number, h = 11) {
  k.at(x, 0, z, 0, () => { k.cyl('wood', 0x7a4a2a, 0.16, 0.22, h * 0.6, 0, 0, 0, 8); for (let i = 0; i < 8; i++) k.cyl('wood', [0xc23a2a, 0x222222, 0xe8c060, 0xf0e8d8][i % 4], 0.24, 0.24, 0.35, 0, 0.6 + i * 0.6, 0, 8); k.tube('wood', C.bamboo, [[0, h * 0.6, 0], [0.1, h * 0.85, 0], [0.7, h, 0], [1.6, h * 0.97, 0]], 0.05, 5); for (const s of [0, 90]) k.box('wood', 0xe0b050, 2, 0.1, 0.1, 0, h * 0.55, 0, { ry: s }); for (let i = 0; i < 4; i++) k.cyl('thatch', 0xe8d8a8, 0.02, 0.14, 0.8, 1.5 - i * 0.02, h * 0.84 - i * 0.6, 0, 6); k.post(0, 0, 0.3, 6); });
}
/** Kiểu mặt tiền nhà phố Hội An: một tầng vách gỗ, hai tầng có mái hiên, hai tầng vách gỗ có ban công, hai tầng tường gạch. */
export type Lau = 'go' | 'hien' | 'bancong' | 'gach';
/** Nhà phố cổ hai tầng tường vàng. */
export function shop(k: Kit, w = 5.5, d = 9, o: { color?: number; floors?: number; roofC?: number; sign?: string; style?: 'hoian' | 'hanoi' | 'dongvan' | 'cholon'; /** Phía giáp vách nhà bên: khỏi trang trí mặt khuất. */ giap?: number[]; lau?: Lau } = {}) {
  const bc = !o.lau || o.lau === 'bancong', go = o.lau === 'go' || o.lau === 'hien' || o.lau === 'bancong';
  const f = o.floors ?? 2, fh = 3, c = o.color ?? 0xe4a93c, H = f * fh, wm: Mat = o.style === 'dongvan' ? 'stone' : 'plaster';
  k.box('stone', C.stone, w, 0.9, d + 1.4, 0, -0.75, 0.6); k.floor(w, d + 1.4, 0.15, 0.15, 0, 0.6);
  N.vach(k, w - 0.1, fh, 0.24, wm, c, [{ x: 0, w: w * 0.342, h: fh * 0.8 }], { y: 0.1, z: d / 2 - 0.12 }); for (let i = 1; i < f; i++) N.vach(k, w - 0.1, fh, 0.24, wm, c, [bc ? { x: 0, w: 1.15, h: 2.2 } : { x: 0, w: 1.05, h: 1.3, y: 0.8 }], { y: 0.1 + i * fh, z: d / 2 - 0.12 });
  N.vach(k, w - 0.1, H, 0.24, wm, c, [], { y: 0.1, z: -d / 2 + 0.12 }); for (const s of [-1, 1]) k.at(s * (w / 2 - 0.17), 0.1, 0, 90, () => N.vach(k, d - 0.48, H, 0.24, wm, c, [])); k.solid(w, d, 0.3, 0, 0, H + 0.6);
  const v0 = Math.abs(Math.round(k.m.elements[12] + k.m.elements[14] * 3)); k.indoor(() => k.at(0, 0, 0, 90, () => N.longNha(k, d + 0.2, H + 0.1, w + 0.1, f, { b: 0.15, san: 'brick', sanC: 0xa8705a, tuongC: 0xe8dcc0, ten: o.sign ? 'Tiệm ' + o.sign.toLowerCase() : 'Nhà phố cổ', bai: (q, i, W, D1) => { const Z = D1 / 2 - 0.3; if (!i) { for (const [e, x] of [[0, -W * 0.27], [1, W * 0.04]]) q.at(x, 0, Z, 180, () => N.keHang(q, 2.3, v0 + e)); q.at(W * 0.3, 0, Z - 0.1, 180, () => N.quay(q, 1.5)); q.at(W / 2 - 0.5, 0, Math.min(1, D1 / 2 - 1.1), -90, () => N.banThoNha(q, 1.5)); } else { q.at(-W * 0.12, 0, Z - 0.75, 90, () => N.trangKy(q)); q.at(W / 2 - 1.2, 0, Z - 0.7, 0, () => N.giuong(q)); q.at(W * 0.16, 1.7, D1 / 2 - 0.05, 180, () => N.tranh(q, 1, 0.8, v0)); } } })));
  for (let i = 0; i < f; i++) {
    const y = 0.15 + i * fh;
    if (i === 0) { for (let j = 0; j < 7; j++) if (Math.abs(j - 3) > 1) k.box('wood', j % 2 ? 0x6b4226 : 0x56331d, (w * 0.8) / 7, fh * 0.76, 0.16, -w * 0.34 + j * (w * 0.114), y, d / 2 + 0.03); k.fine(() => { for (const s of [-1, 1]) k.at(s * w * 0.171, y, d / 2 - 0.1, s * 74, () => { for (let j = 0; j < 2; j++) k.box('wood', j ? 0x6b4226 : 0x56331d, w * 0.08, fh * 0.76, 0.05, s * w * (0.04 + j * 0.08), 0, 0); }); }); }
    else {
      for (const s of [-1, 1]) { k.box('wood', 0x2d5b4a, w * 0.17, 1.6, 0.14, s * w * 0.3, y + 0.55, d / 2 + 0.02); for (const q of [-1, 1]) k.box('wood', 0x3f7a62, w * 0.075, 1.65, 0.08, s * w * 0.3 + q * w * 0.125, y + 0.52, d / 2 + 0.08); }
      if (!bc) { for (const s of [-1, 1]) k.at(s * 0.53, y + 0.75, d / 2 + 0.02, s * 70, () => k.box('wood', 0x3f7a62, 0.52, 1.3, 0.05, s * 0.26, 0, 0)); continue; }
      for (const s of [-1, 1]) k.at(s * 0.58, y, d / 2, s * 80, () => k.box('wood', 0x3f7a62, 0.55, 2.15, 0.05, s * 0.28, 0, 0)); k.floor(w, 1.4, y, y, 0, d / 2 + 0.7); k.solid(w, 0.12, 1, 0, d / 2 + 1.35, y); for (const s of [-1, 1]) k.solid(0.1, 1.4, 1, s * (w / 2 - 0.05), d / 2 + 0.7, y);
      k.box('wood', 0x5a3822, w, 0.16, 1.4, 0, y - 0.12, d / 2 + 0.7); k.box('wood', 0x5a3822, w, 0.09, 0.09, 0, y + 0.9, d / 2 + 1.35); for (let j = 0; j <= 10; j++) k.box('wood', 0x6b4226, 0.05, 0.9, 0.05, -w / 2 + (j * w) / 10, y, d / 2 + 1.35);
    }
    if (i === 0) k.at(0, y + fh - 0.35, d / 2 + 0.75, 0, () => k.sheet('tile', o.roofC ?? C.tileOld, 6, 3, (u, v) => [(u - 0.5) * (w + 0.1), v * 0.6 - 0.25, (1 - v) * 1.5 - 0.75], [w, 1.6]));
  }
  for (const s of [-1, 1]) { k.cyl('wood', C.dark, 0.1, 0.1, fh, s * (w / 2 - 0.25), 0.1, d / 2 + 1.2, 8); lantern(k, s * w * 0.22, fh - 0.05, d / 2 + 1.3, 0.75, s > 0 ? 0xf0a020 : 0xe0341c); }
  if (o.sign) k.sign(o.sign, w * 0.6, 0.55, 0, fh - 0.55, d / 2 + 0.2);
  if (go && o.lau) for (let i = 0; i < f; i++) { const y = 0.15 + i * fh, z = d / 2 + 0.015, T = 0x5f3d26; for (const s of [-1, 1]) { k.box('wood', T, w * 0.31, fh - 0.25, 0.05, s * w * 0.335, y, z); k.fine(() => { for (let j = 0; j < 4; j++) k.box('wood', j % 2 ? 0x6e4930 : 0x54341f, 0.06, fh - 0.3, 0.03, s * w * (0.205 + j * 0.085), y, z + 0.035); }); } k.box('wood', T, w * 0.36, i ? (bc ? 0.55 : 0.75) : 0.4, 0.05, 0, i && !bc ? y : y + fh - (i ? 0.8 : 0.6), z); }
  k.fine(() => {
    const z = d / 2, v = Math.abs(Math.round(k.m.elements[12] + k.m.elements[14] * 3)), F = 0x4a2d1a, cc = new THREE.Color(c), lt = cc.clone().lerp(new THREE.Color(0xffffff), 0.3).getHex(), dk = cc.clone().multiplyScalar(0.72).getHex();
    for (const s of [-1, 1]) k.box(wm, dk, w * 0.32, 0.55, 0.12, s * w * 0.337, 0.1, z + 0.005); for (const s of [-1, 1]) { k.box(wm, lt, 0.24, H, 0.16, s * (w / 2 - 0.17), 0.1, z); for (let i = 1; i <= f; i++) k.box(wm, lt, 0.36, 0.14, 0.26, s * (w / 2 - 0.17), i * fh - 0.1, z); } for (let i = 1; i <= f; i++) k.box(wm, lt, w, 0.12, 0.24, 0, i * fh - 0.02, z);
    D.frame(k, 'wood', F, w * 0.88, fh * 0.82, 0, 0.14, z + 0.1, 0.1, 0.08); for (let j = 0; j < 7; j++) { const x = -w * 0.34 + j * w * 0.114; if (Math.abs(x) < w * 0.18) continue; for (const [a, b] of [[0.06, 0.3], [0.4, 0.34]]) D.frame(k, 'wood', 0x7a5030, w * 0.09, fh * b, x, 0.15 + fh * a, z + 0.13, 0.035, 0.03); }
    if (f > 1) for (const s of [-1, 1]) for (const q of [-1, 1]) D.louvre(k, 0x4c8a72, w * 0.062, 1.5, s * w * 0.3 + q * w * 0.125, 0.15 + fh + 0.55, z + 0.122, 10);
    for (const x of [-0.42, -0.14, 0.14, 0.42]) k.slab('wood', F, [[0, 0], [0, -0.5], [0.12, -0.42], [0.35, -0.16], [0.95, 0]].map(([a, b]): [number, number] => [-a, b]), 0.09, x * w, fh - 0.2, z, [], { ry: 90 });
    // hàng bày trước cửa
    const goods = v % 5; k.hien(() => k.at(-w * 0.32, 0.15, z + 0.72, 0, () => { if (goods < 2) { k.box('wood', 0x7a5232, 1.3, 0.5, 0.6); for (let i = 0; i < 10; i++) k.box('smooth', [0xc8322a, 0x2f6a8a, 0xe0b040, 0x5a8a4a, 0xd8d0c0][(i + v) % 5], 0.22, 0.1, 0.26, -0.5 + (i % 5) * 0.25, 0.5 + (i > 4 ? 0.1 : 0), i > 4 ? -0.05 : 0.06); } else if (goods < 4) for (let i = 0; i < 3; i++) k.at(-0.4 + i * 0.45, 0, 0, 0, () => { k.lathe('thatch', 0xb08850, [[0, 0], [0.16, 0], [0.22, 0.3], [0.2, 0.3], [0, 0.24]], 12); for (let j = 0; j < 10; j++) k.ball('smooth', [0xd8602a, 0x8a9a3a, 0xb8302a][i], 0.055, Math.sin(j * 2.4) * 0.14 * Math.sqrt(j / 10), 0.29, Math.cos(j * 2.4) * 0.14 * Math.sqrt(j / 10), 1, 6); }); else k.box('wood', 0x7a5232, 1.2, 0.42, 0.4); }));
    k.hien(() => k.at(w * 0.36, 0.15, z + 0.75, 0, () => D.potted(k, v, 1))); if (f > 1 && bc) for (const x of [-0.36, 0.36]) k.hien(() => k.at(x * w, fh + 0.15, z + 1.12, 0, () => D.potted(k, (v + Math.round(x * 9) + 4) * 3 + 2, 0.6)));
    if (v % 3 === 0) k.hien(() => { const g = 0x4f7a34, fl = v % 2 ? 0xd8488a : 0xe87a2c; for (let i = 0; i < 46; i++) { const t = i / 46, x = w * (0.46 - t * 0.85), y = H - 0.1 + Math.sin(i * 1.7) * 0.22 - Math.max(0, 0.25 - t) * 5.5, zz = z + 1.05 + Math.cos(i * 2.3) * 0.28; D.leaf(k, i % 3 === 1 ? fl : g, 0.24, x, Math.max(1.2, y), zz, i); } k.tube('wood', 0x6a5642, [[w * 0.46, 0, z + 1], [w * 0.44, H * 0.5, z + 0.95], [w * 0.3, H - 0.2, z + 1.05], [-w * 0.3, H - 0.1, z + 1.1]], 0.035, 5); });
    k.beam('smooth', 0x1c1c1c, [-w / 2, H - 0.7, z + 1.5], [w / 2, H - 0.7, z + 1.5], 0.014); k.beam('smooth', 0x1c1c1c, [-w / 2, H - 0.85, z + 1.52], [w / 2, H - 0.85, z + 1.52], 0.012); if (v % 2) k.box('smooth', 0xc8c8c0, 0.24, 0.32, 0.14, w * 0.42, H - 0.95, z + 0.12);
    const n = Math.round(w / 0.34); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * (w - 0.1), D2 = (d + 1.4) / 2; const rc = new THREE.Color(o.roofC ?? C.tileOld).multiplyScalar(1.12).getHex(), h = d * 0.27, y = (v: number) => H + 0.065 + h * (0.88 * v + 0.12 * v * v); k.beam('tile', rc, [x, y(0), s * D2], [x, y(0.5), s * D2 * 0.5], 0.1, 0.07); k.beam('tile', rc, [x, y(0.5), s * D2 * 0.5], [x, y(0.98), 0.02 * D2 * s], 0.1, 0.07); }
    k.hien(() => k.at(0, 0, -d / 2, 180, () => { for (let i = 0; i < f; i++) { k.box(wm, lt, w, 0.1, 0.1, 0, (i + 1) * fh - 0.02, 0); for (const x of [-0.24, 0.24]) k.at(x * w, i * fh + 1.1, 0.02, 0, () => { k.box('wood', 0x2d5b4a, 0.95, 1.2, 0.05); D.frame(k, 'wood', 0x3f7a62, 1.05, 1.3, 0, -0.05, 0.05, 0.07, 0.05); D.louvre(k, 0x4c8a72, 0.92, 1.16, 0, 0.02, 0.028, 7); }); } }));
    for (const s of [-1, 1]) if (!o.giap?.includes(s)) k.at(s * (w / 2 - 0.05), 0, 0, s * 90, () => { for (const e of [-1, 1]) k.box(wm, lt, 0.3, H, 0.1, e * (d / 2 - 0.15), 0.1, 0); for (let i = 0; i < f; i++) { k.box(wm, lt, d, 0.1, 0.1, 0, (i + 1) * fh - 0.02, 0); k.at(-d * 0.18, i * fh + 1.1, 0.02, 0, () => { k.box('wood', 0x2d5b4a, 0.95, 1.2, 0.05); D.frame(k, 'wood', 0x3f7a62, 1.05, 1.3, 0, -0.05, 0.05, 0.07, 0.05); D.louvre(k, 0x4c8a72, 0.92, 1.16, 0, 0.02, 0.028, 7); }); } k.cyl('smooth', 0xb8b6ae, 0.05, 0.05, H, d * 0.32, 0, 0.08, 6); });
  });
  k.at(0, H + 0.05, 0, 0, () => { roof(k, w + 0.05, d + 1.4, d * 0.27, { gable: true, color: o.roofC ?? C.tileOld, orn: 'none', sag: 0.12 }); for (const s of [-1, 1]) k.slab(wm, c, [[-d / 2, 0], [d / 2, 0], [0, d * 0.24]], 0.14, s * (w / 2 - 0.08), 0, 0, [], { ry: 90 }); k.box('plaster', 0xb9a58c, w, 0.25, 0.3, 0, d * 0.27, 0); });
}
/** Dãy phố dọc trục z, hai bên lối đi rộng `gap`. */
export function street(k: Kit, n: number, gap: number, o: { colors?: number[]; style?: 'hoian' | 'hanoi' | 'dongvan' | 'cholon'; z0?: number; signs?: string[]; roofC?: number } = {}) {
  const cs = o.colors ?? [0xe4a93c, 0xdf9a3a, 0xecc060, 0xd8b070, 0xe8b248];
  for (const s of [-1, 1]) { let z = o.z0 ?? 0; for (let i = 0; i < n; i++) { const w = 5 + k.rand() * 1.8; k.at(s * (gap / 2 + 6), 0, z - w / 2, s > 0 ? -90 : 90, () => shop(k, w, 9, { color: cs[Math.floor(k.rand() * cs.length)], floors: k.rand() < 0.75 ? 2 : 1, style: o.style, roofC: o.roofC, sign: o.signs?.[(i * 2 + (s > 0 ? 1 : 0)) % (o.signs.length || 1)], giap: [-1, 1].filter((e) => { const j = i + (s > 0 ? -e : e); return j >= 0 && j < n; }) })); z -= w + 0.05; } }
}

// ------------------------------------------------------------------ kiến trúc phương Tây, hiện đại
export const archWin = (w: number, h: number, pointed = false): [number, number][] => pointed ? [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.62], [w * 0.3, h * 0.84], [0, h], [-w * 0.3, h * 0.84], [-w / 2, h * 0.62]] : [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: 15 }, (_, i): [number, number] => [(Math.cos((i / 14) * Math.PI) * w) / 2, h - w / 2 + (Math.sin((i / 14) * Math.PI) * w) / 2])];
/** Khối nhà nhiều tầng cửa vòm/chữ nhật kiểu Đông Dương. */
export function block(k: Kit, w: number, h: number, d: number, o: { floors?: number; color?: number; trim?: number; bays?: number; arch?: boolean; mat?: Mat; roof?: number | null; roofH?: number; shutter?: number; door?: boolean; win?: number; sides?: boolean; trong?: N.LongOpt } = {}) {
  const f = o.floors ?? 2, c = o.color ?? 0xe6b84e, tr = o.trim ?? 0xf6eedc, n = o.bays ?? Math.max(3, Math.round(w / 3.4)), fh = h / f, mat = o.mat ?? 'plaster';
  const xuyen = d < 5, T = 0.3; k.box('stone', C.stone, w + 0.4, 1.4, d + 0.4, 0, -0.9, 0); if (o.door !== false) k.at((Math.floor(n / 2) - (n - 1) / 2) * (w / n), 0, d / 2, 0, () => { k.box('stone', C.stone, Math.min(3, w / n), 0.3, 0.9, 0, -0.04, 0.5); k.floor(Math.min(3, w / n), 0.9, 0.26, 0.26, 0, 0.5); });
  N.longNha(k, w, h, d, o.trong?.tang ?? f, { bays: n, kieu: xuyen ? 'trong' : 'dinh', thang: !xuyen, cot: xuyen ? false : undefined, ten: 'Bên trong', ...o.trong });
  const face = (len: number, m: number, z: number, front: boolean) => {
    const blind = o.sides === false && !front, mm = Math.floor(m / 2), ww0 = Math.min(1.5, (len / m) * 0.5), los: N.Lo[] = []; if (!blind) for (let i = 0; i < f; i++) for (let j = 0; j < m; j++) { const mid = (front || (xuyen && len === w)) && o.door !== false && i === 0 && j === mm; los.push({ x: (j - (m - 1) / 2) * (len / m), w: mid ? Math.max(1.4, ww0) : ww0, h: fh * (mid ? 0.68 : 0.62), y: mid ? 0 : fh * i + fh * 0.16, vom: o.arch === false ? undefined : 'tron' }); }
    N.vach(k, len - (len === w ? 0 : T * 2), h, T, mat, c, los, { z: z - T / 2, lot: mat === 'wood' ? undefined : [o.trong?.tuongC ?? 0xf6ecdc, -1] }); if (blind) return;
    for (let i = 0; i < f; i++) {
      k.box('plaster', tr, len + 0.3, 0.24, 0.3, 0, fh * (i + 1) - 0.24, z);
      for (let j = 0; j < m; j++) {
        const x = (j - (m - 1) / 2) * (len / m), ww = Math.min(1.5, (len / m) * 0.5), wh = fh * 0.62, mid = (front || (xuyen && len === w)) && o.door !== false && i === 0 && j === mm;
        const sh = o.arch === false ? ([[-ww / 2, 0], [ww / 2, 0], [ww / 2, wh], [-ww / 2, wh]] as [number, number][]) : archWin(ww, wh);
        if (mid) { k.at(x, 0, 0, 0, () => D.archRing(k, 'plaster', tr, o.arch === false ? [[ww0 / 2 + 0.1, 0], [ww0 / 2 + 0.1, fh * 0.68], [-ww0 / 2 - 0.1, fh * 0.68], [-ww0 / 2 - 0.1, 0]] : [...archWin(Math.max(1.4, ww0) + 0.12, fh * 0.68 + 0.06).slice(1), [-Math.max(1.4, ww0) / 2 - 0.06, 0]], z + 0.02, 0.2)); { const cw = Math.max(1.4, ww0) - 0.04; k.cua('kinh', o.shutter ?? 0x7a4c2e, cw, fh * 0.68 - 0.1 /* góc cánh giấu trong bề dày tường quanh vòm */, x, z - T * 0.7, 0.02); } continue; }
        k.slab('plaster', tr, sh.map(([a, b]): [number, number] => [a * 1.28, b * 1.09]), 0.1, x, fh * i + fh * 0.16, z + 0.02, [sh.map(([a, b]): [number, number] => [a * 0.99, Math.max(0.004, b * 0.99)])]);
        k.fine(() => { const y0 = fh * i + fh * (mid ? 0.02 : 0.16), fr = mid ? 0x3a2416 : 0xe9e2d2; if (!mid) { k.box('plaster', tr, ww * 1.5, 0.1, 0.42, x, y0 - 0.1, z); for (const s of [-1, 1]) k.box('plaster', tr, 0.12, 0.2, 0.28, x + s * ww * 0.55, y0 - 0.28, z); } for (const e of [0, 1 / 3, 2 / 3]) k.box('wood', fr, ww, 0.05, 0.05, x, y0 + wh * e * 0.86, z + 0.11); k.box('wood', fr, 0.06, wh * (o.arch === false ? 1 : 0.94), 0.05, x, y0, z + 0.11); for (const s of [-1, 1]) k.box('wood', fr, 0.06, wh * 0.8, 0.06, x + s * (ww / 2 - 0.03), y0, z + 0.11); if (o.arch !== false) { k.box('plaster', tr, 0.2, 0.34, 0.3, x, y0 + wh * 0.96, z); for (const s of [-1, 1]) k.box('plaster', tr, 0.2, 0.12, 0.26, x + s * ww * 0.62, y0 + wh - ww / 2 - 0.05, z); }
          if (o.shutter && !mid) for (const s of [-1, 1]) for (let q = 0; q < 9; q++) k.box('wood', o.shutter, ww * 0.38, 0.05, 0.05, x + s * ww * 0.92, y0 + wh * (0.08 + q * 0.09), z + 0.17, { rx: 35 }); });
        if (o.shutter && !mid) for (const s of [-1, 1]) k.box('wood', o.shutter, ww * 0.46, wh * 0.88, 0.08, x + s * ww * 0.92, fh * i + fh * 0.18, z + 0.12);
      }
    }
    for (let j = 0; j <= m; j++) k.box('plaster', tr, 0.32, h, 0.2, (j / m - 0.5) * len, 0, z);
    k.fine(() => { for (let j = 0; j <= m; j++) { const x = (j / m - 0.5) * len; k.box('plaster', tr, 0.46, 0.45, 0.32, x, 0, z); for (let i = 0; i < f; i++) k.box('plaster', tr, 0.46, 0.12, 0.34, x, fh * (i + 1) - 0.4, z); } const q = Math.round(len / 0.42); for (let j = 0; j < q; j++) k.box('plaster', tr, 0.17, 0.17, 0.3, ((j + 0.5) / q - 0.5) * len, h - 0.44, z + 0.08); k.box('plaster', tr, len + 0.6, 0.1, 0.5, 0, h - 0.04, z); });
  };
  face(w, n, d / 2, true); k.at(0, 0, 0, 180, () => face(w, n, d / 2, false)); const m = Math.max(2, Math.round((n * d) / w)); for (const r of [90, -90]) k.at(0, 0, 0, r, () => face(d, m, w / 2, false));
  if (o.roof === null) { k.box('plaster', tr, w + 0.5, 0.7, d + 0.5, 0, h, 0); } else k.at(0, h, 0, 0, () => roof(k, w + 1, d + 1, o.roofH ?? d * 0.3, { color: o.roof ?? C.tile, lift: 0, orn: 'none', sag: 0, ridge: 1 - d / w }));
}
/** Nhà thờ: hai tháp hoặc một tháp, thân dài về -z. */
export function church(k: Kit, w = 16, len = 34, h = 12, o: { towers?: 1 | 2; th?: number; color?: number; mat?: Mat; spire?: number; spireC?: number; trim?: number; gothic?: boolean; rose?: boolean; roof?: number; /** bề rộng tháp */ tw?: number; /** mái bằng bê tông có tường chắn */ phang?: boolean; /** mặt tiền dựng riêng, thay cho tháp mặc định */ mat_tien?: () => void } = {}) {
  const c = o.color ?? 0xb7b2a6, m = o.mat ?? 'stone', th = o.th ?? h * 2, tr = o.trim ?? 0xd8d2c4, g = o.gothic !== false, sp = o.spire ?? h * 0.7, tw = o.tw ?? w * 0.3;
  k.box('stone', C.stone, w + 2, 1.6, len + 3, 0, -1, -len / 2 + 1);
  const nb = Math.round(len / 4.4), one = o.towers === 1, dm = one ? Math.max(1.5, tw * 0.5) : Math.max(1.6, w * 0.15), dh = h * 0.36, vm = g ? 'nhon' : 'tron', lot = (e: number): [number, -1 | 1] | undefined => (m === 'wood' ? undefined : [0xf2e9d8, e > 0 ? 1 : -1]), bay = (i: number) => -(i + 0.7) * (len / nb) + 0.6;
  k.at(0, 0.6, 0, 0, () => { // tường rỗng quanh lòng nhà thờ, ô cửa kính trổ thật
    for (const s of [-1, 1]) { k.at(s * (w * 0.45 - 0.2), 0, -len / 2, 90, () => N.vach(k, len, h * 0.62, 0.4, m, c, Array.from({ length: nb }, (_, i) => ({ x: -(bay(i) + len / 2), w: 1.3, h, y: 1 })).map((l) => ({ ...l, h: h * 0.36, vom: vm as 'nhon' })), { lot: lot(-s) })); k.at(s * (w * 0.26 - 0.15), h * 0.55, -len / 2, 90, () => N.vach(k, len, h * 0.45, 0.3, m, c, Array.from({ length: nb }, (_, i) => ({ x: -(bay(i) + len / 2), w: 1, h: h * 0.2, y: h * 0.2, vom: vm as 'nhon' })), { lot: lot(-s) })); }
    N.vach(k, w * 0.9, h * 0.62, 0.4, m, c, [], { z: -len + 0.2, lot: lot(1) }); k.box(m, c, w * 0.52, h * 0.42, 0.4, 0, h * 0.58, -len + 0.2);
    N.vach(k, w * 0.9, h * 0.62, 0.4, m, c, [{ x: 0, w: dm, h: dh, vom: vm }], { z: -0.2, lot: lot(-1) }); k.box(m, c, w * 0.52, h * 0.42, 0.4, 0, h * 0.58, -0.2);
    k.at(0, 0, -0.4, 0, () => N.longNhaTho(k, w * 0.9 - 0.8, len - 0.8, h - 0.15, h * 0.62, w * 0.52 - 0.6, nb, { gothic: g, go: m === 'wood', c: m === 'wood' ? 0xb88a5c : 0xf0e6d0 }));
  });
  if (o.phang) { k.box(m, c, w * 0.52 + 0.4, 0.5, len + 0.4, 0, h + 0.5, -len / 2); for (const s of [-1, 1]) { k.box(m, tr, 0.35, 1, len + 0.6, s * (w * 0.26 + 0.1), h + 0.8, -len / 2); k.box(m, c, w * 0.22, 0.4, len, s * w * 0.36, h * 0.62 + 0.55, -len / 2); k.box(m, tr, 0.35, 0.9, len + 0.4, s * w * 0.46, h * 0.62 + 0.6, -len / 2); k.fine(() => { const n = Math.round(len / 1.1); for (let i = 0; i < n; i++) { k.box(m, tr, 0.42, 0.55, 0.5, s * (w * 0.26 + 0.1), h + 1.75, -(i + 0.5) * (len / n)); k.box(m, tr, 0.4, 0.5, 0.5, s * w * 0.46, h * 0.62 + 1.45, -(i + 0.5) * (len / n)); } }); } k.box(m, tr, w * 0.52, 1, 0.35, 0, h + 0.8, -len); } else k.at(0, h + 0.6, -len / 2, 90, () => { roof(k, len + 0.6, w * 0.52 + 1, h * 0.38, { gable: true, color: o.roof ?? C.tile, orn: 'none', sag: 0 }); for (const s of [-1, 1]) k.slab(m, c, [[-w * 0.26, 0], [w * 0.26, 0], [0, h * 0.36]], 0.3, s * (len / 2 - 0.15), 0, 0, [], { ry: 90 }); });
  if (!o.phang) for (const s of [-1, 1]) k.sheet('tile', o.roof ?? C.tile, 4, 2, (u, v) => { const q = s > 0 ? u : 1 - u; return [s * (w * 0.47 - v * w * 0.22), h * 0.62 + 0.6 + v * h * 0.16, -q * len]; }, [len, w * 0.24]);
  for (let i = 0; i < nb; i++) for (const s of [-1, 1]) { const z = -(i + 0.7) * (len / nb) + 0.6; k.at(s * (w * 0.45 - 0.2), 1.6, z, s * 90, () => N.kinhMau(k, 1.3, h * 0.36, g, i)); k.at(s * (w * 0.26 - 0.1), h * 0.75 + 0.6, z, s * 90, () => N.kinhMau(k, 1, h * 0.2, g, i + 2)); k.box(m, tr, 0.9, h * 0.6, 0.6, s * w * 0.46, 0.6, z + len / nb / 2); }
  const tower = (x: number) => k.at(x, 0.6, 0.3, 0, () => {
    const q = tw / 2, rong = one, H1 = h * 0.5; if (!rong) { k.box(m, c, tw, th * 0.72, tw); k.solid(tw, tw, th); } else { // tháp một: tầng trệt là tiền sảnh đi xuyên vào lòng nhà thờ
      k.box(m, c, tw, th * 0.72 - H1, tw, 0, H1, 0); k.solid(tw, tw, th - H1, 0, 0, H1); for (const s of [-1, 1]) { N.vach(k, tw, H1, 0.35, m, c, [{ x: 0, w: dm, h: dh, vom: vm }], { z: s * (q - 0.175) }); k.box(m, c, 0.35, H1, tw - 0.7, s * (q - 0.175), 0, 0); k.solid(0.35, tw, H1, s * (q - 0.175), 0); } k.floor(tw, tw, 0); k.room(tw - 0.8, tw - 0.8, H1, 0, 0, 0, 'Tiền sảnh dưới tháp chuông'); k.lamp(0, H1 - 0.6, 0, 0xffd9a0, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(m, tr, tw * 0.2, th * 0.72, tw * 0.2, a * q, 0, b * q); if (g) k.cyl(m, tr, 0.02, tw * 0.12, th * 0.12, a * q, th * 0.72, b * q, 4); }
    for (const y of [0.24, 0.46, 0.71]) k.box(m, tr, tw * 1.14, 0.3, tw * 1.14, 0, th * y, 0);
    for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { k.slab('wood', 0x2c2723, archWin(tw * 0.4, th * 0.18, g), 0.2, 0, th * 0.5, q); k.slab('glass', 0x7f9fb8, archWin(tw * 0.3, th * 0.13, g), 0.2, 0, th * 0.28, q); });
    if (sp > 0) k.cyl('metal', o.spireC ?? 0x6f7f86, 0.06, tw * 0.62, sp, 0, th * 0.72, 0, g ? 8 : 4, { ry: g ? 22.5 : 45 }); cross(k, 0, th * 0.72 + Math.max(sp, 0.5) - 0.1, 0, 1.6);
  });
  if ((o.towers ?? 2) === 2) for (const s of [-1, 1]) tower(s * (w / 2 - tw / 2)); else if (o.mat_tien) o.mat_tien(); else tower(0);
  if ((o.towers ?? 2) === 2) { N.vach(k, w * 0.42, h * 1.06, 1.4, m, c, [{ x: 0, w: dm, h: dh, vom: vm }], { y: 0.6, z: 0.2 }); k.slab(m, c, [[-w * 0.21, 0], [w * 0.21, 0], [0, h * 0.34]], 1.2, 0, h * 1.06 + 0.6, 0.2); if (o.rose !== false) { k.cyl(m, tr, w * 0.11, w * 0.11, 0.3, 0, h * 0.78, 0.95, 24, { rx: 90 }); k.cyl('glass', 0x7f6fb0, w * 0.09, w * 0.09, 0.36, 0, h * 0.78, 0.95, 24, { rx: 90 }); k.ring(1, 0, () => { for (let i = 0; i < 6; i++) k.box(m, tr, 0.1, w * 0.18, 0.1, 0, h * 0.78 + 0.15 - w * 0.09, 1.14, { rz: i * 30 }); }); } }
  const fz = (o.towers === 1 ? tw / 2 + 0.3 : 0.95);
  for (const [x, dw] of (o.towers === 1 ? [[0, tw * 0.55]] : [[0, w * 0.15], [-w * 0.35, w * 0.1], [w * 0.35, w * 0.1]])) { const zz = x ? tw / 2 + 0.35 : fz; if (!x) { for (const s of [-1, 1]) k.at(s * dm / 2, 0.6, zz - 0.5, s * 84, () => k.box('wood', 0x4a2d1a, dm * 0.48, dh * 0.66, 0.07, s * dm * 0.24, 0, 0)); continue; } k.slab(m, tr, archWin(dw * 1.4, h * 0.42, g), 0.3, x, 0.6, zz); k.slab('wood', 0x4a2d1a, archWin(dw, h * 0.36, g), 0.42, x, 0.6, zz); }
  if (!o.mat_tien) k.stairs(w * 0.8, 0.6, tw / 2 + 1.6); k.floor(w + 2, 3.6, 0.6, 0.6, 0, 1.4);
  k.fine(() => {
    const two = (o.towers ?? 2) === 2, q = tw / 2, rim = (x: number, y: number, z: number, W: number, H: number, t: number, mt: Mat, cl: number) => { const a = archWin(W, H, g); for (let i = 1; i < a.length; i++) { const e = a[(i + 1) % a.length]; k.beam(mt, cl, [x + a[i][0], y + a[i][1], z], [x + e[0], y + e[1], z], t, t); } };
    for (const [x, dw] of (o.mat_tien ? [] : two ? [[0, w * 0.15], [-w * 0.35, w * 0.1], [w * 0.35, w * 0.1]] : [[0, tw * 0.55]])) { const zz = (x ? tw / 2 + 0.35 : fz) + 0.18, H = h * 0.36; for (let i = 0; i < 3; i++) rim(x, 0.6, zz - 0.02 + i * 0.05, dw * (1.36 - i * 0.12), H * (1.14 - i * 0.05), 0.1, m, tr); // vòm lồng nhiều lớp
      if (x) k.box('wood', 0x2a1a10, 0.05, H * 0.62, 0.05, x, 0.6, zz + 0.06); for (const s of [-1, 1]) { if (!x) { k.cyl(m, tr, 0.09, 0.09, H * 0.62, s * dm * 0.62, 0.6, zz, 10); continue; } for (const y of [0.12, 0.36, 0.56]) k.box('metal', 0x2c2a28, dw * 0.4, 0.07, 0.04, x + s * dw * 0.25, 0.6 + H * y, zz + 0.06); k.box('wood', 0x5e3a22, dw * 0.34, H * 0.18, 0.05, x + s * dw * 0.25, 0.6 + H * 0.17, zz + 0.05); k.cyl(m, tr, 0.09, 0.09, H * 0.62, x + s * dw * 0.72, 0.6, zz, 10); k.box(m, tr, 0.3, 0.16, 0.3, x + s * dw * 0.72, 0.6 + H * 0.62, zz); } }
    for (const x of o.mat_tien ? [] : two ? [-(w / 2 - tw / 2), w / 2 - tw / 2] : [0]) k.at(x, 0.6, 0.3, 0, () => { for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { rim(0, th * 0.28, q + 0.1, tw * 0.33, th * 0.135, 0.12, m, tr); rim(0, th * 0.5, q + 0.1, tw * 0.44, th * 0.185, 0.14, m, tr); k.box(m, tr, 0.07, th * 0.12, 0.08, 0, th * 0.28, q + 0.11); k.cyl(m, tr, 0.07, 0.07, th * 0.13, 0, th * 0.5, q + 0.08, 8); for (let i = 0; i < 8; i++) k.box('wood', 0x4a3a2c, tw * 0.38, 0.05, 0.12, 0, th * (0.51 + i * 0.0155), q + 0.09, { rx: 35 }); k.box(m, tr, tw * 0.42, 0.12, 0.3, 0, th * 0.278, q); for (const y of [0.225, 0.445, 0.695]) { const n = Math.round(tw / 0.5); for (let i = 0; i < n; i++) k.box(m, tr, 0.2, 0.26, 0.24, ((i + 0.5) / n - 0.5) * tw, th * y - 0.02, q + 0.06); } }); if (sp > 1) for (let i = 0; i < 4; i++) for (const r of [0, 90, 180, 270]) k.at(0, th * 0.72 + sp * (0.06 + i * 0.17), 0, r, () => k.box('metal', 0x55636a, 0.22, 0.4, 0.16, 0, 0, tw * 0.57 * (1 - 0.06 - i * 0.17))); });
    if (two && o.rose !== false) { k.add(m, tr, new THREE.TorusGeometry(w * 0.1, 0.13, 8, 32), new THREE.Matrix4().makeTranslation(0, h * 0.78 + 0.18, 1.12)); k.add(m, tr, new THREE.TorusGeometry(w * 0.035, 0.05, 6, 20), new THREE.Matrix4().makeTranslation(0, h * 0.78 + 0.18, 1.16)); for (let i = 0; i < 12; i++) k.add(m, tr, new THREE.TorusGeometry(w * 0.018, 0.035, 5, 12), new THREE.Matrix4().makeTranslation(Math.sin(i * 0.5236) * w * 0.069, h * 0.78 + 0.18 + Math.cos(i * 0.5236) * w * 0.069, 1.16)); k.at(0, h * 0.5, 1, 0, () => { k.box(m, tr, 1.1, 0.14, 0.5, 0, 0, 0); k.at(0, 0.14, 0.05, 0, () => k.figure('person', 'nu', Math.min(1.7, h * 0.12), { pose: 'robe', mat: 'stone', color: 0xe4dfd2 })); }); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.box(m, tr, 0.2, 0.3, 0.2, s * w * 0.2 * (1 - i / 7), h * 1.06 + 0.6 + h * 0.34 * (i / 7) - 0.2, 0.86); }
    for (let i = 0; i < nb; i++) for (const s of [-1, 1]) { const z = -(i + 0.7) * (len / nb) + 0.6, H = h * 0.36; k.at(s * (w * 0.45 + 0.12), 1.6, z, 90, () => { rim(0, 0, 0, 1.45, H * 1.03, 0.13, m, tr); k.box(m, tr, 0.07, H * 0.92, 0.07, 0, 0, 0); for (const y of [0.3, 0.6]) k.box(m, tr, 1.3, 0.06, 0.06, 0, H * y, 0); k.box(m, tr, 1.7, 0.12, 0.34, 0, -0.12, 0); }); const b = s * w * 0.46, zb = z + len / nb / 2; k.box(m, tr, 1.05, 0.4, 0.75, b, 0.6, zb); k.box(m, tr, 1.05, 0.14, 0.72, b, 0.6 + h * 0.36, zb); k.box(m, tr, 0.95, 0.12, 0.72, b + s * 0.05, 0.62 + h * 0.6, zb, { rz: -s * 24 }); }
  });
}
export function cross(k: Kit, x: number, y: number, z: number, h: number, mat: Mat = 'metal', c = 0xe8dfc8) { k.box(mat, c, h * 0.09, h, h * 0.09, x, y, z); k.box(mat, c, h * 0.56, h * 0.09, h * 0.09, x, y + h * 0.62, z); }
export function lighthouse(k: Kit, h = 22, o: { color?: number; bands?: number; n?: number; mat?: Mat; r?: number } = {}) {
  const r = o.r ?? h * 0.12, n = o.n ?? 20, m = o.mat ?? 'plaster'; k.cyl('stone', C.stone, r * 1.7, r * 1.8, 1.8, 0, -0.8, 0, n); for (const a of [0, 30, 60]) k.at(0, 0, 0, a, () => k.floor(r * 2.45, r * 2.45, 1));
  if (h < 12) k.at(0, 1, 0, 0, () => { /* đèn nhỏ, lòng không đủ chỗ đặt thang */ k.cyl(m, o.color ?? C.white, r * 0.67, r, h, 0, 0, 0, n); k.post(0, 0, r, h + 2); k.box('wood', 0x5a3a24, r * 0.7, 1.7, 0.08, 0, 0, r * 0.97); }); else k.at(0, 1, 0, 0, () => NR.thapXoan(k, r, r * 0.67, h, { mat: m, c: o.color ?? C.white, bang: o.bands || undefined, n, t: Math.min(0.32, r * 0.13), top: r * 1.05, lan: false, ten: 'Hải đăng' })); for (let i = 0; i < 14; i++) k.at(0, h + 1, 0, i * 25.7, () => k.solid(r * 0.5, 0.12, 1.2, 0, r));
  for (let i = 0; i < 4; i++) k.box('glass', 0x2f3f46, 0.5, 1, 0.3, 0, 3 + i * h * 0.21, r * (0.95 - i * 0.075));
  k.at(0, h + 1, 0, 0, () => { k.lathe(m, C.white, [[r * 0.67, -0.6], [r * 1.05, -0.1], [r * 1.05, 0.05]], n); k.ring(14, r, () => k.cyl('metal', 0x333333, 0.03, 0.03, 1, 0, 0, 0, 5)); k.add('metal', 0x333333, new THREE.TorusGeometry(r, 0.03, 6, 32), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 1, 0)); k.ring(8, r * 0.72, () => k.box('metal', 0x333333, 0.06, 2.4, 0.06)); k.cyl('metal', 0x7a7a76, 0.16, 0.2, 1.3, 0, 0, 0, 12); k.lathe('glow', 0xfff0b0, [[0, 1.3], [0.3, 1.35], [0.4, 1.7], [0.3, 2.05], [0, 2.1]], 14); k.cyl('metal', 0xa8281c, 0.05, r * 0.72, 1.2, 0, 2.4, 0, 16); }); k.stairs(2, 1, r * 1.7);
}
export function turbine(k: Kit, x: number, z: number, h = 34, r = 30, speed = 1) {
  k.at(x, 0, z, r, () => { k.cyl('smooth', 0xf4f5f3, 0.55, 1.1, h, 0, -5, 0, 16); k.cyl('stone', C.concrete, 2.4, 2.8, 6, 0, -5, 0, 16); k.post(0, 0, 2.6, 8); k.box('smooth', 0xeef0ee, 1.4, 1.4, 3.6, 0, h - 5.6, 0); k.move('spin', 0, h - 4.9, 2.1, 0, (q) => { q.ball('smooth', 0xeef0ee, 0.75); for (let i = 0; i < 3; i++) q.add('smooth', 0xf6f7f5, blade(h * 0.42, i * 120)); }, speed); });
}
function blade(l: number, a: number) { const g = new THREE.ConeGeometry(0.55, l, 6); g.scale(1, 1, 0.25); g.translate(0, l / 2, 0); g.rotateZ((a * Math.PI) / 180); return g; }

// ------------------------------------------------------------------ mộ, đài, cầu, thuyền
export function graves(k: Kit, nx: number, nz: number, o: { gx?: number; gz?: number; color?: number } = {}) {
  const gx = o.gx ?? 2.2, gz = o.gz ?? 3.2;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = (i - (nx - 1) / 2) * gx, z = (j - (nz - 1) / 2) * gz; k.box('stone', o.color ?? 0xd6d3ca, 1, 0.35, 1.9, x, 0, z); k.box('stone', 0xe6e3da, 0.8, 0.85, 0.16, x, 0.3, z - 0.8); k.box('gold', C.gold, 0.2, 0.2, 0.18, x, 0.8, z - 0.8, { rz: 45 }); k.cyl('stone', 0x9d9a90, 0.09, 0.07, 0.18, x, 0.35, z + 0.6, 7); k.box('glow', 0xc8341f, 0.12, 0.14, 0.12, x, 0.5, z + 0.6); }
  for (let i = 0; i < nx; i++) k.solid(1, nz * gz, 1, (i - (nx - 1) / 2) * gx, 0);
}
export function obelisk(k: Kit, h = 16, o: { text?: string; star?: boolean; color?: number; mat?: Mat } = {}) {
  const c = o.color ?? 0xcfc8b8, m = o.mat ?? 'stone'; for (let i = 0; i < 3; i++) k.box(m, c, h * (0.62 - i * 0.12), 0.45, h * (0.62 - i * 0.12), 0, i * 0.45, 0); k.solid(h * 0.5, h * 0.5, 2);
  k.slab(m, c, [[-h * 0.1, 0], [h * 0.1, 0], [h * 0.065, h * 0.88], [0, h], [-h * 0.065, h * 0.88]], h * 0.13, 0, 1.3, 0); if (o.star !== false) star(k, 0, h * 0.78, h * 0.08, h * 0.065);
  if (o.text) k.sign(o.text, h * 0.13, h * 0.5, 0, h * 0.4 + 1, h * 0.068, { vertical: true, bg: '#8c1f14' });
}
export function star(k: Kit, x: number, y: number, z: number, r: number, c: number = C.gold) { k.slab('gold', c, Array.from({ length: 10 }, (_, i): [number, number] => { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.4 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), r * 0.2, x, y, z); }
export function flagpole(k: Kit, x: number, z: number, h = 12, w = 3) { k.at(x, 0, z, 0, () => { k.box('stone', C.stone, 1.6, 0.6, 1.6); k.cyl('metal', 0xd8d8d2, 0.05, 0.09, h, 0, 0.5, 0, 8); k.ball('gold', C.gold, 0.15, 0, h + 0.6, 0); k.flag(0, h + 0.3 - w * 0.67, 0, w); k.post(0, 0, 0.8, 1); }); }
/** Mặt cầu dọc trục z, dài len, cong lên `arch`. */
export function deck(k: Kit, w: number, len: number, y: number, arch = 0, o: { color?: number; mat?: Mat; rail?: number | null; railMat?: Mat; piers?: number; pierC?: number; railH?: number; open?: [side: -1 | 1, z: number][] } = {}) {
  const n = Math.max(4, Math.round(len / 3)), hy = (t: number) => y + arch * Math.sin(Math.PI * t), rh = o.railH ?? 1;
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, a = hy(t0), b = hy(t1), z = len / 2 - (t0 + t1) * 0.5 * len, sl = Math.hypot(len / n, b - a), rx = (Math.atan2(b - a, len / n) * 180) / Math.PI;
    k.box(o.mat ?? 'wood', o.color ?? 0x8a5a36, w, 0.25, sl + 0.05, 0, (a + b) / 2 - 0.25, z, { rx }); k.floor(w, len / n + 0.05, b, a, 0, z); { const q = k.world(0, 0, z), g = k.ground(q[0], q[2]) - q[1], lo = Math.min(a, b) - 0.3; if (lo - g > 0.3 && lo - g < 1.7) k.solid(w - 0.3, len / n, lo - g, 0, z, g); }
    if (o.rail !== null) for (const s of [-1, 1]) { if (o.open?.some(([q, p]) => q === s && Math.abs(p - z) < len / n / 2 + 1.3)) continue; const c = o.rail ?? C.vermilion, m = o.railMat ?? 'wood'; k.box(m, c, 0.12, 0.12, sl + 0.05, s * (w / 2 - 0.08), (a + b) / 2 + rh - 0.06, z, { rx }); k.box(m, c, 0.07, 0.07, sl + 0.05, s * (w / 2 - 0.08), (a + b) / 2 + rh * 0.5, z, { rx }); k.box(m, c, 0.16, rh + 0.15, 0.16, s * (w / 2 - 0.08), a - 0.05, len / 2 - t0 * len); k.solid(0.25, len / n, rh + 0.3, s * (w / 2), z, Math.min(a, b) - 0.3); }
  }
  // Dốc dẫn từ mặt đất lên sàn ở đầu nào chạm bờ; đầu nằm trên nước thì để nguyên.
  const y0 = k.world(0, 0, 0)[1]; for (const e of [-1, 1]) {
    let L = y / 0.42; const g = (d: number) => { const q = k.world(0, 0, e * (len / 2 + d)); return k.ground(q[0], q[2]) - y0; }; L = Math.min(16, Math.max(1, (y - g(L)) / 0.42)); const gy = g(L), drop = y - gy; if (drop < 0.3 || gy + y0 < -0.8) continue;
    const zc = e * (len / 2 + L / 2), a = (Math.atan2(drop, L) * 180) / Math.PI * e, sl = Math.hypot(L, drop); k.box(o.mat ?? 'wood', o.color ?? 0x8a5a36, w, 0.25, sl, 0, (y + gy) / 2 - 0.25, zc, { rx: a }); k.floor(w, L + 0.2, e < 0 ? gy : y, e < 0 ? y : gy, 0, zc); for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, top = y - drop * ((i + 1) / 6) - 0.25; if (top - gy > 0.4) k.solid(w - 0.2, L / 6, top - gy + 0.5, 0, e * (len / 2 + t * L), gy - 0.5); }
    if (drop > 1.4 && o.mat !== 'wood') for (const s of [-1, 1]) k.box(o.mat ?? 'wood', o.color ?? 0x8a5a36, 0.3, 0.9, sl, s * (w / 2 - 0.1), (y + gy) / 2, zc, { rx: a });
  }
  const p = o.piers ?? 0; for (let i = 0; i < p; i++) { const t = (i + 1) / (p + 1); for (const s of [-1, 1]) k.cyl('stone', o.pierC ?? 0x8f8c84, 0.3, 0.35, hy(t) + 4, s * w * 0.35, -4.2, len / 2 - t * len, 10); k.box('stone', o.pierC ?? 0x8f8c84, w * 0.95, 0.5, 0.7, 0, hy(t) - 0.75, len / 2 - t * len); }
}
/** Nhịp cầu giàn thép kiểu Eiffel. */
export function truss(k: Kit, w: number, span: number, h: number, y: number, color: number, bow = 0) {
  const n = 8, top = (t: number) => y + h * (bow ? 0.35 + 0.65 * Math.sin(Math.PI * t) : t < 0.12 || t > 0.88 ? 0.5 : 1);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, z0 = span / 2 - t0 * span, z1 = span / 2 - t1 * span, x = (s * w) / 2, bar = (a: P3, b: P3, r: number) => k.tube('metal', color, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], r, 4);
    bar([x, top(t0), z0], [x, top(t1), z1], 0.17); bar([x, y, z0], [x, y, z1], 0.17); bar([x, y, z0], [x, top(t0), z0], 0.1); if (i % 2) bar([x, y, z0], [x, top(t1), z1], 0.09); else bar([x, top(t0), z0], [x, y, z1], 0.09);
    if (s > 0 && i > 1 && i < n - 1) bar([-w / 2, top(t0), z0], [w / 2, top(t0), z0], 0.08);
  }
}
export type BoatKind = 'sampan' | 'market' | 'basket' | 'fishing' | 'dragon' | 'junk' | 'ship';
export function boat(k: Kit, kind: BoatKind, x: number, z: number, r = 0, s = 1) {
  k.move('bob', x, -0.62, z, r, (q) => q.at(0, 0, 0, 0, () => {
    if (kind === 'basket') { q.lathe('thatch', 0xb08a50, [[0, -0.15], [0.6, -0.1], [0.95, 0.25], [1.05, 0.6], [0.98, 0.6], [0.88, 0.25], [0.5, 0], [0, 0]], 18); q.box('wood', C.bamboo, 0.06, 0.06, 1.8, 0.4, 0.7, 0.2, { rx: 20 }); return; }
    const L = { sampan: 6, market: 7, fishing: 11, dragon: 15, junk: 16, ship: 34 }[kind], W = L * (kind === 'sampan' ? 0.2 : 0.27), H = L * (kind === 'ship' ? 0.13 : 0.1), c = { sampan: 0x7a4e2c, market: 0x84552f, fishing: 0x2f6fa0, dragon: 0xc0392b, junk: 0x6b3f22, ship: 0x5c6a70 }[kind];
    const hull = (u: number, v: number): P3 => { const t = v * 2 - 1, half = (W / 2) * (1 - Math.abs(t) ** 2.6), a = (u - 0.5) * Math.PI; return [Math.sin(a) * half, -Math.cos(a) * H * 0.7 + H * 0.55 + H * 0.75 * Math.abs(t) ** 3, (-t * L) / 2]; };
    q.sheet('wood', c, 10, 16, (u, v) => hull(1 - u, v), [W * 2, L]); q.sheet('wood', 0x5c3a20, 10, 16, (u, v) => { const p = hull(u, v); return [p[0] * 0.92, p[1] + 0.06, p[2] * 0.97]; }, [W * 2, L]);
    q.box('wood', 0x9a6b40, W * 0.8, 0.06, L * 0.6, 0, H * 0.18, 0);
    if (kind === 'sampan') { q.box('wood', C.bamboo, 0.05, 0.05, 3.2, 0.5, H + 0.4, -1.6, { rx: 18 }); q.sheet('thatch', C.thatch, 8, 3, (u, v) => { const a = (0.5 - u) * Math.PI; return [Math.sin(a) * W * 0.46, 0.3 + Math.cos(a) * 0.95, (0.5 - v) * 2]; }); }
    if (kind === 'market') { const fr = [0xe8a020, 0xd8482c, 0x5f9a3a, 0xf0d040, 0xb8562c]; for (let i = 0; i < 26; i++) q.ball('smooth', fr[i % 5], 0.2, (q.rand() - 0.5) * W * 0.6, H * 0.2 + 0.25 + q.rand() * 0.25, (q.rand() - 0.5) * L * 0.55 + 0.5, 0.9, 7); q.cyl('wood', C.bamboo, 0.04, 0.05, 4.5, 0, 0, L * 0.36, 6); for (let i = 0; i < 3; i++) q.ball('smooth', fr[i], 0.2, 0.12, 3.4 + i * 0.4, L * 0.36, 1, 7); q.box('wood', 0x3f7a62, W * 0.8, 1.4, 1.7, 0, H * 0.2, -L * 0.3); q.box('thatch', C.thatch, W * 0.95, 0.1, 2, 0, H * 0.2 + 1.4, -L * 0.3); }
    if (kind === 'fishing') { q.box('wood', 0xe8e4d8, W * 0.62, 1.9, 2.6, 0, H * 0.4, -L * 0.22); q.box('wood', 0xc23a2a, W * 0.72, 0.14, 3, 0, H * 0.4 + 1.9, -L * 0.22); q.box('glass', 0x7fb0c0, W * 0.5, 0.6, 2.65, 0, H * 0.4 + 1, -L * 0.22); q.cyl('wood', C.dark, 0.07, 0.1, 5, 0, H * 0.3, L * 0.12, 7); q.flag(0, 4.6, -L * 0.22, 1.1); for (const e of [-1, 1]) q.ball('smooth', 0xffffff, 0.2, e * W * 0.2, H * 0.72, L * 0.43, 1, 8); }
    if (kind === 'dragon') { q.box('wood', 0xa8281c, W * 0.75, 2, L * 0.5, 0, H * 0.3, -0.6); q.at(0, H * 0.3 + 2, -0.6, 90, () => roof(q, L * 0.56, W * 1.05, 1.2, { color: C.tileYellow, lift: 0.4 })); for (let i = 0; i < 5; i++) for (const e of [-1, 1]) q.box('glow', 0xffc870, 0.1, 1, L * 0.06, e * W * 0.38, H * 0.3 + 0.6, -0.6 + (i - 2) * L * 0.095); q.tube('gold', C.gold, [[0, H * 0.7, L * 0.42], [0, H + 1.2, L * 0.52], [0, H + 2.1, L * 0.47], [0, H + 2.2, L * 0.55]], 0.26, 8); q.ball('gold', C.gold, 0.42, 0, H + 2.2, L * 0.56, 0.9); }
    if (kind === 'junk') { q.box('wood', 0x7a4a2a, W * 0.62, 1.8, L * 0.42, 0, H * 0.4, -L * 0.1); q.box('wood', 0x5a3420, W * 0.72, 0.15, L * 0.46, 0, H * 0.4 + 1.8, -L * 0.1); for (const [zz, hh] of [[L * 0.2, 11], [-L * 0.16, 9.5]]) { q.cyl('wood', C.dark, 0.09, 0.14, hh, 0, H * 0.3, zz, 7); q.sheet('smooth', 0xb5532a, 6, 8, (u, v) => { const ww = (1 - v * 0.35) * hh * 0.42; return [Math.sin(u * 3) * 0.6 + 0.12, H + 1.6 + v * hh * 0.72, zz + (0.35 - u) * ww]; }, [1, 1]); q.sheet('smooth', 0xa04723, 6, 8, (u, v) => { const ww = (1 - v * 0.35) * hh * 0.42, uu = 1 - u; return [Math.sin(uu * 3) * 0.6 + 0.09, H + 1.6 + v * hh * 0.72, zz + (0.35 - uu) * ww]; }); } }
    if (kind === 'ship') { q.box('smooth', 0xe8e8e2, W * 0.62, 3, L * 0.3, 0, H * 0.45, -L * 0.12); q.box('smooth', 0xf4f4f0, W * 0.5, 2.4, L * 0.16, 0, H * 0.45 + 3, -L * 0.1); q.box('glass', 0x46606c, W * 0.52, 0.8, L * 0.165, 0, H * 0.45 + 4, -L * 0.1); q.cyl('smooth', 0xc23a2a, 0.9, 1, 3, 0, H * 0.45 + 4, -L * 0.2, 12); q.cyl('metal', 0x555555, 0.12, 0.16, 7, 0, H * 0.45 + 5, -L * 0.08, 7); q.flag(0, H * 0.45 + 10, -L * 0.08, 1.8); }
  }, s));
}
