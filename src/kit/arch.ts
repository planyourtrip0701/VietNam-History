import * as THREE from 'three';
import { C, type Kit, type Mat } from './kit.ts';

type P3 = [number, number, number];

// ------------------------------------------------------------------ mái
export interface RoofOpt { ridge?: number; lift?: number; color?: number; gable?: boolean; mat?: Mat; orn?: 'dragon' | 'plain' | 'none'; ridgeColor?: number; sag?: number }
/** Mái cong Việt: eave w×d tại y=0, cao h, bốn góc hất lên (đầu đao). */
export function roof(k: Kit, w: number, d: number, h: number, o: RoofOpt = {}) {
  const hw = w / 2, hd = d / 2, gable = !!o.gable, rl = gable ? hw : hw * (o.ridge ?? 0.55), lift = o.lift ?? Math.min(1.3, w * 0.07);
  const color = o.color ?? C.tile, mat = o.mat ?? 'tile', sag = o.sag ?? 0.45, rc = o.ridgeColor ?? 0xb9a58c;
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
    k.sheet('wood', C.dark, 10, 2, (u, v) => { const p = pt(s, 1 - u, v * 0.9); return [p[0] * 0.995, p[1] - 0.16, p[2] * 0.995]; }, [len, sl]);
    k.sheet('wood', 0x5a3420, 14, 1, (u, v) => { const p = pt(s, u, 0); return [p[0], p[1] - 0.18 * (1 - v) + 0.02, p[2]]; }, [len, 0.2]);
  }
  if (o.orn === 'none') return;
  // bờ nóc, bờ dải và đầu đao
  const rs = Math.max(0.09, Math.min(0.22, w * 0.016));
  k.box('plaster', rc, rl * 2 + rs * 2, rs * 2.6, rs * 1.8, 0, h - rs * 0.4, 0);
  for (const sx of [-1, 1]) {
    if (gable) for (const s of [0, 1]) k.tube('plaster', rc, [0, 0.35, 0.7, 1].map((v) => { const p = pt(s, sx * (s ? -1 : 1) > 0 ? 1 : 0, v); return [p[0], p[1] + rs * 0.5, p[2]] as P3; }), rs * 0.8, 5);
    else for (const s of [0, 1]) {
      const u = sx * (s ? -1 : 1) > 0 ? 1 : 0, z = s ? -1 : 1;
      k.tube('plaster', rc, [0, 0.2, 0.45, 0.7, 1].map((v) => { const p = pt(s, u, v); return [p[0], p[1] + rs * 0.5, p[2]] as P3; }), rs * 0.8, 5);
      const c = pt(s, u, 0), q = Math.min(1, w * 0.07);
      k.tube('plaster', rc, [c, [c[0] + sx * q * 0.45, c[1] + q * 0.28, c[2] + z * q * 0.45], [c[0] + sx * q * 0.62, c[1] + q * 0.8, c[2] + z * q * 0.62], [c[0] + sx * q * 0.3, c[1] + q * 1.05, c[2] + z * q * 0.3]], rs * 0.62, 5);
    }
    // con kìm đầu nóc
    const q = Math.min(1, w * 0.06);
    k.tube('plaster', rc, [[sx * rl, h, 0], [sx * (rl + q * 0.3), h + q * 0.6, 0], [sx * (rl - q * 0.1), h + q * 1.15, 0], [sx * (rl - q * 0.5), h + q * 0.9, 0]], rs * 0.8, 5);
  }
  if (o.orn === 'dragon') {
    const s = Math.min(1.5, w * 0.07);
    for (const sx of [-1, 1]) k.tube('gold', 0xd9b56a, [[sx * rl * 0.85, h + s * 0.9, 0], [sx * rl * 0.66, h + s * 0.45, 0], [sx * rl * 0.5, h + s * 1, 0], [sx * rl * 0.34, h + s * 0.5, 0], [sx * rl * 0.2, h + s * 1.1, 0], [sx * rl * 0.13, h + s * 0.9, 0]], s * 0.13, 6);
    k.ball('gold', 0xe06a2c, s * 0.3, 0, h + s * 0.85, 0);
    k.ring(6, s * 0.1, () => k.cyl('gold', C.gold, 0.01, s * 0.08, s * 0.5, 0, h + s * 1, 0, 5));
  }
}

// ------------------------------------------------------------------ nền, cột, tường
export function plinth(k: Kit, w: number, d: number, h: number, o: { color?: number; mat?: Mat; steps?: number; back?: boolean; sides?: boolean } = {}) {
  const mat = o.mat ?? 'stone', color = o.color ?? C.stone;
  k.box(mat, color, w, h + 1.4, d, 0, -1.4, 0); k.box(mat, 0xd0ccc0, w + 0.24, 0.14, d + 0.24, 0, h - 0.14, 0);
  k.floor(w, d, h);
  const sw = o.steps ?? Math.min(w * 0.5, 7);
  if (sw > 0) {
    const dd = k.stairs(sw, h, d / 2, 0, color, mat);
    for (const s of [-1, 1]) k.box(mat, color, 0.3, h * 0.75, dd * 0.9, s * (sw / 2 + 0.15), 0, d / 2 + dd * 0.45);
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
  if (o.cap) k.box('stone', 0xd8d2c2, r * 3, r * 0.9, r * 3, x, y + h - r * 0.9, z);
  if (o.dragon) k.tube('gold', C.gold, Array.from({ length: 13 }, (_, i): P3 => { const a = i * 1.05; return [x + Math.sin(a) * r * 1.15, y + 0.4 + (h - 0.8) * (i / 12), z + Math.cos(a) * r * 1.15]; }), r * 0.24, 5);
  k.post(x, z, r, h, y);
}
/** Dãy cửa bức bàn. */
export function doors(k: Kit, w: number, h: number, z: number, n: number, color: number = C.wood) {
  const p = w / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + p * (i + 0.5);
    k.box('wood', color, p * 0.94, h, 0.09, x, 0, z);
    k.box('wood', C.dark, p * 0.72, h * 0.42, 0.13, x, h * 0.5, z); k.box('gold', 0xb98a3a, p * 0.62, h * 0.36, 0.14, x, h * 0.53, z);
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
    if (!o.open) {
      const fz = cd / 2 - porch;
      k.box(wm, wallC, cw, h, 0.28, 0, 0, -cd / 2 + 0.15); k.solid(cw, 0.4, h, 0, -cd / 2 + 0.15);
      for (const s of [-1, 1]) { k.box(wm, wallC, 0.28, h, cd - porch, s * (cw / 2 - 0.1), 0, -porch / 2); k.solid(0.4, cd - porch, h, s * (cw / 2 - 0.1), -porch / 2); }
      const side = (cw - gap) / 2, nb = (bays - 1) / 2;
      for (const s of [-1, 1]) { k.at(s * (gap / 2 + side / 2), 0, 0, 0, () => doors(k, side - 0.2, h - 0.35, fz, Math.max(2, Math.round(nb * 2)), o.door ?? C.wood)); k.solid(side, 0.3, h, s * (gap / 2 + side / 2), fz); }
      for (const s of [-1, 1]) k.box('wood', o.door ?? C.wood, 0.08, h - 0.35, gap * 0.42, s * gap * 0.48, 0, fz - gap * 0.2);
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
  k.at(x, 0, z, 0, () => { k.lathe('metal', C.bronze, [[0, 0.45], [0.5, 0.5], [0.72, 0.85], [0.6, 1.15], [0.72, 1.25], [0.6, 1.25], [0, 1.1]], 16); k.ring(3, 0.42, () => k.cyl('metal', C.bronze, 0.1, 0.07, 0.6, 0, 0, 0, 8)); for (const a of [-1, 1]) k.tube('metal', C.bronze, [[a * 0.66, 1.1, 0], [a * 0.95, 1.3, 0], [a * 0.9, 1.6, 0]], 0.06, 6); for (let i = 0; i < 9; i++) k.cyl('wood', 0xc23a2a, 0.012, 0.012, 0.5, (i % 3 - 1) * 0.15, 1.1, (Math.floor(i / 3) - 1) * 0.15, 4); k.post(0, 0, 0.7, 1.2); }, s);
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
}
export function wall(k: Kit, x0: number, z0: number, x1: number, z1: number, h = 2, o: { color?: number; mat?: Mat; t?: number; cap?: number | null; crenel?: boolean; y?: number } = {}) {
  const len = Math.hypot(x1 - x0, z1 - z0), t = o.t ?? 0.4, a = (Math.atan2(-(z1 - z0), x1 - x0) * 180) / Math.PI;
  k.at((x0 + x1) / 2, o.y ?? 0, (z0 + z1) / 2, a, () => {
    k.box(o.mat ?? 'plaster', o.color ?? C.wall, len, h + 1, t, 0, -1, 0); k.solid(len, t, h);
    if (o.cap !== null) k.box('tile', o.cap ?? C.tileOld, len, 0.22, t + 0.4, 0, h, 0);
    if (o.crenel) for (let i = 0; i < len / 1.6; i++) k.box(o.mat ?? 'plaster', o.color ?? C.wall, 0.9, 0.7, t * 0.5, -len / 2 + 0.8 + i * 1.6, h, t * 0.25);
  });
}
/** Tường bao chữ nhật, chừa cổng ở mặt nam rộng `gate`. */
export function court(k: Kit, w: number, d: number, gate = 6, h = 1.9, o: Parameters<typeof wall>[6] = {}) {
  const a = w / 2, b = d / 2;
  wall(k, -a, -b, a, -b, h, o); wall(k, -a, -b, -a, b, h, o); wall(k, a, -b, a, b, h, o); wall(k, -a, b, -gate / 2, b, h, o); wall(k, gate / 2, b, a, b, h, o);
}
/** Bảo tháp nhiều tầng (n cạnh). */
export function stupa(k: Kit, r: number, levels: number, lh: number, o: { n?: number; color?: number; mat?: Mat; roof?: number; taper?: number; base?: number; spire?: number; roofMat?: Mat; win?: boolean } = {}) {
  const n = o.n ?? 8, c = o.color ?? C.brick, mat = o.mat ?? 'brick', tp = o.taper ?? 0.9, b = o.base ?? 1, ro = 180 / n;
  k.cyl('stone', C.stone, r * 1.5, r * 1.6, b, 0, 0, 0, n, { ry: ro }); k.cyl('stone', 0xc6c1b3, r * 1.25, r * 1.32, b * 0.5, 0, b, 0, n, { ry: ro });
  k.post(0, 0, r * 1.45, b + levels * lh);
  let y = b * 1.5, q = r;
  for (let i = 0; i < levels; i++) {
    const hh = lh * (1 - i * 0.03);
    k.cyl(mat, c, q * 0.96, q, hh, 0, y, 0, n, { ry: ro });
    if (o.win !== false) k.ring(n, q * Math.cos(Math.PI / n) * 0.985, () => { k.slab('wood', 0x33241b, [[-q * 0.13, 0], [q * 0.13, 0], [q * 0.13, hh * 0.42], [0, hh * 0.56], [-q * 0.13, hh * 0.42]], 0.12, 0, y + hh * 0.14, 0); });
    k.cyl(o.roofMat ?? 'tile', o.roof ?? C.tileOld, q * 1.02, q * 1.26, lh * 0.17, 0, y + hh, 0, n, { ry: ro }); k.cyl('stone', 0xcfc7b4, q * 1.12, q * 1.04, lh * 0.08, 0, y + hh - lh * 0.08, 0, n, { ry: ro });
    y += hh + lh * 0.15; q *= tp;
  }
  const s = o.spire ?? 1;
  k.cyl(o.roofMat ?? 'tile', o.roof ?? C.tileOld, q * 0.15, q * 1.2, lh * 0.45, 0, y, 0, n, { ry: ro });
  k.lathe('gold', C.gold, [[q * 0.3, 0], [q * 0.4, 0.25 * s], [q * 0.15, 0.6 * s], [q * 0.3, 0.9 * s], [q * 0.08, 1.4 * s], [0, 2.4 * s]], 12, 0, y + lh * 0.42, 0);
}
/** Tháp Chăm (kalan) gạch nung nhiều tầng thu nhỏ. */
export function chamTower(k: Kit, w = 7, h = 16, o: { tiers?: number; color?: number; ruined?: number; long?: number; arch?: boolean } = {}) {
  const c = o.color ?? C.cham, n = o.tiers ?? 3, l = o.long ?? 1, body = h * 0.44;
  k.box('brick', 0x80604e, w * 1.28, 1.5, w * 1.28 * l, 0, -0.7, 0); k.box('brick', c, w * 1.15, 0.5, w * 1.15 * l, 0, 0.8, 0);
  const lvl = (s: number, y: number, hh: number, main: boolean) => {
    const a = w * s, b = a * l;
    k.box('brick', c, a, hh, b, 0, y, 0);
    for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const t of [-0.4, -0.2, 0.2, 0.4]) {
      if (ax) k.box('brick', 0xa65637, a * 0.06, hh * 0.94, a * 0.1, (ax * a) / 2, y, t * b); else k.box('brick', 0xa65637, a * 0.1, hh * 0.94, a * 0.06, t * a, y, (az * b) / 2);
    }
    for (let i = 0; i < 3; i++) k.box('brick', i % 2 ? 0x9c5236 : c, a * (1.05 + i * 0.05), hh * 0.05, a * (1.05 + i * 0.05) + (b - a), 0, y + hh * (0.86 + i * 0.05), 0);
    // cửa giả hình mũi giáo ở các mặt
    for (const r of [0, 90, 180, 270]) k.at(0, y, 0, r, () => {
      const z = (r % 180 ? a : b) / 2, dw = a * 0.2, dh = hh * 0.62;
      k.slab('brick', 0xa65637, [[-dw, 0], [dw, 0], [dw, dh * 0.6], [dw * 1.15, dh * 0.72], [0, dh * 1.25], [-dw * 1.15, dh * 0.72], [-dw, dh * 0.6]], a * 0.16, 0, 0, z);
      k.slab('stone', main && r === 0 ? 0x1c1410 : 0x7c4530, [[-dw * 0.55, 0], [dw * 0.55, 0], [dw * 0.55, dh * 0.62], [0, dh * 0.9], [-dw * 0.55, dh * 0.62]], a * 0.18, 0, 0, z);
    });
  };
  lvl(1, 1.3, body, true);
  let y = 1.3 + body, s = 0.76; const cut = o.ruined ?? 0;
  for (let i = 0; i < n - cut; i++) {
    const hh = (h * 0.4 / n) * (1 - i * 0.12); lvl(s, y, hh, false);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.lathe('brick', c, [[w * 0.07, 0], [w * 0.075, hh * 0.35], [w * 0.05, hh * 0.45], [w * 0.055, hh * 0.6], [0, hh * 1.05]], 6, sx * w * s * 0.62, y, sz * w * s * l * 0.62);
    y += hh; s *= 0.74;
  }
  if (!cut) k.lathe('stone', 0x9a7a5e, [[w * s * 0.6, 0], [w * s * 0.72, h * 0.03], [w * s * 0.45, h * 0.08], [w * s * 0.2, h * 0.12], [0, h * 0.17]], 8, 0, y, 0);
  else { for (let i = 0; i < 9; i++) k.box('brick', 0x8f4b33, w * 0.16, w * (0.05 + k.rand() * 0.13), w * 0.16, (k.rand() - 0.5) * w * s, y, (k.rand() - 0.5) * w * s * l); }
  k.solid(w * 1.28, w * 1.28 * l, h);
  // tiền sảnh
  k.box('brick', c, w * 0.42, body * 0.62, w * 0.34, 0, 1.3, (w * l) / 2 + w * 0.14); k.slab('brick', 0xa65637, [[-w * 0.26, 0], [w * 0.26, 0], [0, w * 0.42]], w * 0.36, 0, 1.3 + body * 0.62, (w * l) / 2 + w * 0.15);
  k.slab('stone', 0x1c1410, [[-w * 0.1, 0], [w * 0.1, 0], [w * 0.1, body * 0.4], [0, body * 0.52], [-w * 0.1, body * 0.4]], w * 0.38, 0, 1.3, (w * l) / 2 + w * 0.15);
  k.stairs(w * 0.5, 1.3, (w * l) / 2 + w * 0.32, 0, 0x9c5236, 'brick');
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
    k.tube('plaster', 0xb9a58c, [0, 0.3, 0.6, 1].map((v): P3 => [hw * (1 - v), h * (0.4 * v + 0.6 * v * v) + r * 0.13 * (1 - v) ** 2 + 0.04, z * (1 - v)]), 0.07, 5);
  });
  if (top) k.lathe('gold', C.gold, [[0.22, 0], [0.3, 0.18], [0.12, 0.4], [0.2, 0.58], [0, 1]], 10, 0, h - 0.05, 0);
}

// ------------------------------------------------------------------ tượng
export interface StatueOpt { pose?: 'stand' | 'sit' | 'point' | 'horse' | 'wave' | 'hold' | 'robe'; color?: number; mat?: Mat; hat?: 'mu' | 'non' | 'none' | 'hair'; spear?: boolean; flag?: boolean; child?: boolean }
export function statue(k: Kit, h: number, o: StatueOpt = {}) {
  const m = o.mat ?? 'stone', c = o.color ?? 0xb9b4a6;
  k.at(0, 0, 0, 0, () => {
    let y = 0;
    if (o.pose === 'horse') {
      k.at(0, 0, 0, 0, () => {
        k.ball(m, c, 0.42, 0, 0.98, -0.35, 0.9); k.ball(m, c, 0.4, 0, 1, 0.35, 0.95); k.cyl(m, c, 0.36, 0.38, 0.8, 0, 0.6, 0, 12, { rx: 90 });
        k.tube(m, c, [[0, 1.1, 0.55], [0, 1.6, 0.85], [0, 1.9, 0.95]], 0.18, 8); k.ball(m, c, 0.17, 0, 1.86, 1.15, 0.85); k.ball(m, c, 0.12, 0, 1.76, 1.35);
        k.tube(m, c, [[-0.2, 0.9, 0.55], [-0.2, 0.75, 1], [-0.2, 0.4, 0.85]], 0.08, 6); k.tube(m, c, [[0.2, 0.9, 0.5], [0.2, 0.5, 0.6], [0.2, 0, 0.55]], 0.08, 6); for (const s of [-0.2, 0.2]) k.tube(m, c, [[s, 0.9, -0.5], [s, 0.45, -0.65], [s, 0, -0.5]], 0.09, 6);
        k.tube(m, c, [[0, 1.1, -0.7], [0, 1, -1.05], [0, 0.5, -1.1]], 0.08, 6);
      });
      y = 1.25;
    }
    k.at(0, y, y ? -0.05 : 0, 0, () => {
      const sit = o.pose === 'sit' || o.pose === 'horse', by = sit ? 0.1 : 0.82;
      if (sit) for (const s of [-1, 1]) k.tube(m, c, [[s * 0.12, 0.2, 0], [s * 0.26, 0.2, 0.38], [s * 0.26, -0.28, 0.42]], 0.11, 7);
      else if (o.pose === 'robe') k.lathe(m, c, [[0.36, 0], [0.33, 0.3], [0.24, 0.8], [0.2, 0.95]], 16);
      else for (const s of [-1, 1]) { k.cyl(m, c, 0.11, 0.095, 0.85, s * 0.13, 0, 0, 10); k.box(m, c, 0.14, 0.08, 0.28, s * 0.13, 0, 0.05); }
      k.lathe(m, c, [[0.24, by - 0.2], [0.21, by + 0.1], [0.25, by + 0.42], [0.2, by + 0.58], [0.07, by + 0.64]], 14);
      k.cyl(m, c, 0.06, 0.07, 0.12, 0, by + 0.6, 0, 8); k.ball(m, c, 0.13, 0, by + 0.82, 0, 1.2, 14);
      if (o.hat === 'mu') { k.cyl(m, c, 0.13, 0.15, 0.13, 0, by + 0.86, 0, 12); k.box(m, c, 0.5, 0.05, 0.05, 0, by + 0.9, -0.1); } else if (o.hat === 'non') k.cyl(m, c, 0.01, 0.34, 0.2, 0, by + 0.86, 0, 18); else if (o.hat === 'hair') k.ball(m, c, 0.13, 0, by + 0.84, -0.06, 1.1, 10);
      const arm = (s: number, p: P3[]) => k.tube(m, c, [[s * 0.22, by + 0.52, 0], ...p], 0.065, 7);
      const L = (s: number) => arm(s, [[s * 0.33, by + 0.25, 0.02], [s * 0.28, by, 0.1]]);
      if (o.pose === 'point') { L(-1); arm(1, [[0.35, by + 0.42, 0.25], [0.38, by + 0.5, 0.6]]); } else if (o.pose === 'wave') { L(-1); arm(1, [[0.42, by + 0.7, 0.05], [0.4, by + 1, 0.08]]); }
      else if (o.pose === 'hold' || o.pose === 'robe') { for (const s of [-1, 1]) arm(s, [[s * 0.3, by + 0.25, 0.14], [s * 0.08, by + 0.27, 0.27]]); } else { L(-1); L(1); }
      if (o.spear) k.cyl(m, c, 0.018, 0.018, 2.1, 0.33, sit ? -0.4 : 0, 0.18, 6); if (o.child) k.at(-0.05, by + 0.12, 0.26, 0, () => statue(k, 0.5, { ...o, child: false, pose: 'sit', spear: false }));
      if (o.flag) k.flag(0.4, by + 1.1, 0.1, 1);
    });
  }, h / (o.pose === 'horse' ? 2.35 : o.pose === 'sit' ? 1.05 : 1.78));
}
/** Phật toạ thiền trên toà sen. */
export function buddha(k: Kit, h: number, color = 0xf0eee6, mat: Mat = 'smooth') {
  k.at(0, 0, 0, 0, () => {
    lotusBase(k, 0.78, 0.26, color, mat); k.at(0, 0.24, 0, 0, () => {
      k.ball(mat, color, 0.6, 0, 0.12, 0.05, 0.32, 18); for (const s of [-1, 1]) k.tube(mat, color, [[s * 0.2, 0.14, -0.05], [s * 0.56, 0.12, 0.12], [s * 0.3, 0.12, 0.42], [-s * 0.15, 0.14, 0.42]], 0.13, 8);
      k.lathe(mat, color, [[0.36, 0.1], [0.3, 0.35], [0.35, 0.65], [0.3, 0.82], [0.1, 0.92]], 18); for (const s of [-1, 1]) k.tube(mat, color, [[s * 0.33, 0.76, 0], [s * 0.46, 0.45, 0.08], [s * 0.3, 0.26, 0.34], [s * 0.05, 0.24, 0.42]], 0.09, 8);
      k.cyl(mat, color, 0.1, 0.11, 0.14, 0, 0.86, 0, 12); k.ball(mat, color, 0.2, 0, 1.12, 0.01, 1.2, 18); k.ball(mat, 0x59503f, 0.205, 0, 1.17, -0.025, 1.05, 16); k.ball(mat, 0x59503f, 0.09, 0, 1.4, -0.02); for (const s of [-1, 1]) k.ball(mat, color, 0.045, s * 0.2, 1.08, 0, 2.2, 8);
      k.tube(mat, color, [[-0.28, 0.78, 0.13], [0, 0.55, 0.32], [0.25, 0.3, 0.3]], 0.03, 5);
    });
  }, h / 1.75);
}
export function lotusBase(k: Kit, r: number, h: number, color: number, mat: Mat = 'smooth') {
  k.cyl(mat, color, r * 0.86, r * 0.86, h, 0, 0, 0, 20);
  for (const [n, s, y] of [[14, 1, 0], [14, 0.94, h * 0.35]] as const) k.ring(n, r * 0.86 * s, () => k.add(mat, color, petal(r * 0.24, h * 0.95, y)), y ? 13 : 0);
}
function petal(w: number, h: number, y: number) { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(w, h * 0.62, w * 0.5); g.translate(0, y + h * 0.35, 0); return g; }
/** Quan Thế Âm đứng, tay bắt ấn, đầu đội khăn. */
export function quanAm(k: Kit, h: number, color = 0xf4f3ee) {
  k.at(0, 0, 0, 0, () => {
    lotusBase(k, 1.05, 0.45, color); k.at(0, 0.42, 0, 0, () => {
      k.lathe('smooth', color, [[0.72, 0], [0.68, 0.5], [0.56, 1.6], [0.5, 2.5], [0.56, 3.1], [0.48, 3.55], [0.17, 3.75]], 24);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; k.tube('smooth', color, [[Math.sin(a) * 0.71, 0, Math.cos(a) * 0.71], [Math.sin(a + 0.1) * 0.6, 1.4, Math.cos(a + 0.1) * 0.6], [Math.sin(a) * 0.49, 2.6, Math.cos(a) * 0.49]], 0.05, 5); }
      for (const s of [-1, 1]) { k.tube('smooth', color, [[s * 0.5, 3.4, 0], [s * 0.72, 2.8, 0.15], [s * 0.3, s > 0 ? 3.05 : 2.55, 0.6]], 0.17, 8); k.sheet('smooth', color, 3, 6, (u, v) => [s * (0.45 + u * 0.32 * Math.sin(v * 2.5)), 2.8 - v * 2, 0.3 + 0.2 * Math.sin(v * 3)]); }
      k.cyl('smooth', color, 0.14, 0.17, 0.3, 0, 3.65, 0, 12); k.ball('smooth', color, 0.29, 0, 4.1, 0.03, 1.22, 18); k.lathe('smooth', color, [[0.52, 3.4], [0.4, 3.9], [0.36, 4.3], [0.24, 4.62], [0.1, 4.8], [0, 4.86]], 18, 0, 0, -0.1);
      k.lathe('smooth', color, [[0.05, 0], [0.09, 0.12], [0.04, 0.3], [0.07, 0.38]], 8, -0.3, 2.62, 0.66);
    });
  }, h / 5.3);
}
export function pedestal(k: Kit, w: number, h: number, o: { mat?: Mat; color?: number; text?: string } = {}) {
  const m = o.mat ?? 'stone', c = o.color ?? 0xb8b2a4;
  k.box(m, c, w * 1.4, h * 0.14, w * 1.4); k.box(m, c, w * 1.16, h * 0.1, w * 1.16, 0, h * 0.14, 0); k.box(m, c, w, h * 0.68, w, 0, h * 0.24, 0); k.box(m, c, w * 1.16, h * 0.08, w * 1.16, 0, h * 0.92, 0); k.solid(w * 1.4, w * 1.4, h);
  if (o.text) k.sign(o.text, w * 0.86, h * 0.34, 0, h * 0.58, w / 2 + 0.03, { bg: '#6b655a', fg: '#ffe9a8' });
}

// ------------------------------------------------------------------ nhà dân gian
export function house(k: Kit, w = 9, d = 6, o: { wall?: number; mat?: Mat; roofMat?: Mat; roofC?: number; h?: number; stilts?: number; rh?: number; gable?: boolean; porch?: boolean } = {}) {
  const st = o.stilts ?? 0, h = o.h ?? 2.6, m = o.mat ?? 'bamboo', wm: Mat = m === 'bamboo' ? 'wood' : (m as Mat), wc = o.wall ?? 0x9a6b40;
  if (st) {
    for (let i = 0; i < 4; i++) for (const z of [-1, 0, 1]) { const x = -w / 2 + 0.4 + (i * (w - 0.8)) / 3; k.cyl('wood', C.dark, 0.13, 0.15, st + 0.8, x, -0.8, z * (d / 2 - 0.4), 8); k.post(x, z * (d / 2 - 0.4), 0.16, st); }
    k.box('wood', 0x7d5532, w + 0.6, 0.18, d + 1.8, 0, st - 0.18, 0.6); k.floor(w + 0.6, d + 1.8, st, st, 0, 0.6);
    k.at(w * 0.3, 0, 0, 0, () => { const dd = st * 1.3; for (let i = 0; i < st / 0.25; i++) k.box('wood', C.wood, 1.2, 0.07, 0.3, 0, st - 0.12 - i * 0.25, d / 2 + 1.5 + (dd * i * 0.25) / st); k.floor(1.4, dd + 0.4, st, 0, 0, d / 2 + 1.5 + dd / 2); });
    for (const s of [-1, 1]) k.box('wood', C.wood, 0.07, 0.08, 1.6, s * (w / 2 + 0.25), st + 0.85, d / 2 + 0.7); k.box('wood', C.wood, w * 0.62, 0.08, 0.07, -w * 0.19, st + 0.85, d / 2 + 1.45);
  } else k.box('stone', C.stone, w + 0.6, 1.2, d + 1.6, 0, -1, 0.4);
  k.at(0, st || 0.2, 0, 0, () => {
    k.box(wm, wc, w, h, d); k.solid(w, d, h + 1);
    k.box('wood', 0x2f1f14, 1.3, h * 0.82, 0.1, 0, 0, d / 2 + 0.02); for (const s of [-1, 1]) { k.box('wood', 0x3f2a1a, 1, 0.9, 0.1, s * w * 0.31, h * 0.38, d / 2 + 0.02); k.box('glow', 0xffcf80, 0.8, 0.7, 0.11, s * w * 0.31, h * 0.42, d / 2 + 0.02); }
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
  k.box('wood', 0x9a6b40, w - 0.8, 2, d - 0.6, 0, st, 0); k.solid(w - 0.8, d - 0.6, 3, 0, 0, st); k.box('wood', 0x24170f, 1.7, 1.8, 0.1, 0, st, d / 2 - 0.27);
  for (let i = 0; i < 12; i++) if (Math.abs(i - 5.5) > 1.5) { k.box('wood', i % 2 ? 0xc23a2a : 0xe0b050, 0.5, 0.5, 0.06, -w / 2 + 1.1 + i * ((w - 2.2) / 11), st + 1, d / 2 - 0.26, { rz: 45 }); }
  k.at(0, st + 1.6, 0, 0, () => {
    const rh = h - st - 1.6, f = (s: number) => (u: number, v: number): P3 => { const t = (u * 2 - 1) * s, bow = 1 + 0.1 * Math.sin(v * Math.PI); return [t * (w / 2 + 0.9) * (1 - v * 0.14) * (1 + 0.05 * v * Math.abs(t)), rh * v + 0.5 * t * t * v, s * (d / 2 + 0.9) * (1 - v) * bow]; };
    for (const s of [1, -1]) k.sheet('thatch', C.thatch, 12, 12, f(s), [w, rh]);
    for (const s of [1, -1]) k.sheet('thatch', 0x9c7f4c, 6, 10, (u, v) => { const t = (1 - u * 2) * s, bow = 1 + 0.1 * Math.sin(v * Math.PI); return [s * (w / 2 + 0.9) * (1 - v * 0.14) * (1 + 0.05 * v) - s * 0.25 * (1 - v), rh * v + 0.5 * v, t * (d / 2 + 0.9) * (1 - v) * bow]; }, [d, rh]);
    k.sheet('wood', C.dark, 2, 2, (u, v) => [(0.5 - u) * w, 0.1, (v - 0.5) * d * -1]);
    k.box('wood', 0xd9b070, w * 0.9, 0.5, 0.12, 0, rh + 0.1, 0); for (let i = 0; i < 9; i++) k.box('wood', i % 2 ? 0xc23a2a : 0xf0d890, 0.14, 1.1, 0.14, (i - 4) * w * 0.1, rh, 0);
  });
}
/** Cây nêu Tây Nguyên. */
export function cayNeu(k: Kit, x: number, z: number, h = 11) {
  k.at(x, 0, z, 0, () => { k.cyl('wood', 0x7a4a2a, 0.16, 0.22, h * 0.6, 0, 0, 0, 8); for (let i = 0; i < 8; i++) k.cyl('wood', [0xc23a2a, 0x222222, 0xe8c060, 0xf0e8d8][i % 4], 0.24, 0.24, 0.35, 0, 0.6 + i * 0.6, 0, 8); k.tube('wood', C.bamboo, [[0, h * 0.6, 0], [0.1, h * 0.85, 0], [0.7, h, 0], [1.6, h * 0.97, 0]], 0.05, 5); for (const s of [0, 90]) k.box('wood', 0xe0b050, 2, 0.1, 0.1, 0, h * 0.55, 0, { ry: s }); for (let i = 0; i < 4; i++) k.cyl('thatch', 0xe8d8a8, 0.02, 0.14, 0.8, 1.5 - i * 0.02, h * 0.84 - i * 0.6, 0, 6); k.post(0, 0, 0.3, 6); });
}
/** Nhà phố cổ hai tầng tường vàng. */
export function shop(k: Kit, w = 5.5, d = 9, o: { color?: number; floors?: number; roofC?: number; sign?: string; style?: 'hoian' | 'hanoi' | 'dongvan' | 'cholon' } = {}) {
  const f = o.floors ?? 2, fh = 3, c = o.color ?? 0xe4a93c, H = f * fh, wm: Mat = o.style === 'dongvan' ? 'stone' : 'plaster';
  k.box('stone', C.stone, w, 0.9, d + 1.4, 0, -0.75, 0.6); k.box(wm, c, w - 0.1, H, d, 0, 0.1, 0); k.solid(w, d, H + 3);
  for (let i = 0; i < f; i++) {
    const y = 0.15 + i * fh;
    if (i === 0) { k.box('wood', 0x3b2415, w * 0.86, fh * 0.8, 0.12, 0, y, d / 2 + 0.02); for (let j = 0; j < 7; j++) k.box('wood', j % 2 ? 0x6b4226 : 0x56331d, (w * 0.8) / 7, fh * 0.76, 0.16, -w * 0.34 + j * (w * 0.114), y, d / 2 + 0.03); k.box('glow', 0xffc470, w * 0.24, fh * 0.6, 0.18, 0, y + 0.1, d / 2 + 0.03); }
    else {
      for (const s of w > 5 ? [-1, 0, 1] : [-0.7, 0.7]) { k.box('wood', 0x2d5b4a, w * 0.17, 1.6, 0.14, s * w * 0.3, y + 0.55, d / 2 + 0.02); for (const q of [-1, 1]) k.box('wood', 0x3f7a62, w * 0.075, 1.65, 0.08, s * w * 0.3 + q * w * 0.125, y + 0.52, d / 2 + 0.08); }
      k.box('wood', 0x5a3822, w, 0.16, 1.4, 0, y - 0.12, d / 2 + 0.7); k.box('wood', 0x5a3822, w, 0.09, 0.09, 0, y + 0.9, d / 2 + 1.35); for (let j = 0; j <= 10; j++) k.box('wood', 0x6b4226, 0.05, 0.9, 0.05, -w / 2 + (j * w) / 10, y, d / 2 + 1.35);
    }
    if (i === 0) k.at(0, y + fh - 0.35, d / 2 + 0.75, 0, () => k.sheet('tile', o.roofC ?? C.tileOld, 6, 3, (u, v) => [(u - 0.5) * (w + 0.1), v * 0.6 - 0.25, (1 - v) * 1.5 - 0.75], [w, 1.6]));
  }
  for (const s of [-1, 1]) { k.cyl('wood', C.dark, 0.1, 0.1, fh, s * (w / 2 - 0.25), 0.1, d / 2 + 1.2, 8); lantern(k, s * w * 0.22, fh - 0.05, d / 2 + 1.3, 0.75, s > 0 ? 0xf0a020 : 0xe0341c); }
  if (o.sign) k.sign(o.sign, w * 0.6, 0.55, 0, fh - 0.55, d / 2 + 0.2);
  k.at(0, H + 0.05, 0, 0, () => { roof(k, w + 0.05, d + 1.4, d * 0.27, { gable: true, color: o.roofC ?? C.tileOld, orn: 'none', sag: 0.12 }); for (const s of [-1, 1]) k.slab(wm, c, [[-d / 2, 0], [d / 2, 0], [0, d * 0.24]], 0.14, s * (w / 2 - 0.08), 0, 0, [], { ry: 90 }); k.box('plaster', 0xb9a58c, w, 0.25, 0.3, 0, d * 0.27, 0); });
}
/** Dãy phố dọc trục z, hai bên lối đi rộng `gap`. */
export function street(k: Kit, n: number, gap: number, o: { colors?: number[]; style?: 'hoian' | 'hanoi' | 'dongvan' | 'cholon'; z0?: number; signs?: string[]; roofC?: number } = {}) {
  const cs = o.colors ?? [0xe4a93c, 0xdf9a3a, 0xecc060, 0xd8b070, 0xe8b248];
  for (const s of [-1, 1]) { let z = o.z0 ?? 0; for (let i = 0; i < n; i++) { const w = 5 + k.rand() * 1.8; k.at(s * (gap / 2 + 6), 0, z - w / 2, s > 0 ? -90 : 90, () => shop(k, w, 9, { color: cs[Math.floor(k.rand() * cs.length)], floors: k.rand() < 0.75 ? 2 : 1, style: o.style, roofC: o.roofC, sign: o.signs?.[(i * 2 + (s > 0 ? 1 : 0)) % (o.signs.length || 1)] })); z -= w + 0.05; } }
}

// ------------------------------------------------------------------ kiến trúc phương Tây, hiện đại
export const archWin = (w: number, h: number, pointed = false): [number, number][] => pointed ? [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.62], [w * 0.3, h * 0.84], [0, h], [-w * 0.3, h * 0.84], [-w / 2, h * 0.62]] : [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: 7 }, (_, i): [number, number] => [(Math.cos((i / 6) * Math.PI) * w) / 2, h - w / 2 + (Math.sin((i / 6) * Math.PI) * w) / 2])];
/** Khối nhà nhiều tầng cửa vòm/chữ nhật kiểu Đông Dương. */
export function block(k: Kit, w: number, h: number, d: number, o: { floors?: number; color?: number; trim?: number; bays?: number; arch?: boolean; mat?: Mat; roof?: number | null; roofH?: number; shutter?: number; door?: boolean; win?: number; sides?: boolean } = {}) {
  const f = o.floors ?? 2, c = o.color ?? 0xe6b84e, tr = o.trim ?? 0xf6eedc, n = o.bays ?? Math.max(3, Math.round(w / 3.4)), fh = h / f, mat = o.mat ?? 'plaster';
  k.box(mat, c, w, h + 1, d, 0, -1, 0); k.solid(w, d, h); k.box('stone', C.stone, w + 0.4, 1.4, d + 0.4, 0, -0.9, 0);
  const face = (len: number, m: number, z: number, front: boolean) => {
    for (let i = 0; i < f; i++) {
      k.box('plaster', tr, len + 0.3, 0.24, 0.3, 0, fh * (i + 1) - 0.24, z);
      for (let j = 0; j < m; j++) {
        const x = (j - (m - 1) / 2) * (len / m), ww = Math.min(1.5, (len / m) * 0.5), wh = fh * 0.62, mid = front && o.door !== false && i === 0 && j === Math.floor(m / 2);
        const sh = o.arch === false ? ([[-ww / 2, 0], [ww / 2, 0], [ww / 2, wh], [-ww / 2, wh]] as [number, number][]) : archWin(ww, wh);
        k.slab('plaster', tr, sh.map(([a, b]) => [a * 1.28, b * 1.09]), 0.16, x, fh * i + fh * (mid ? 0.02 : 0.16), z); k.slab(mid ? 'wood' : 'glass', mid ? 0x4a2d1a : 0x9fc4cc, sh, 0.22, x, fh * i + fh * (mid ? 0.02 : 0.16), z);
        if (o.shutter && !mid) for (const s of [-1, 1]) k.box('wood', o.shutter, ww * 0.46, wh * 0.88, 0.08, x + s * ww * 0.92, fh * i + fh * 0.18, z + 0.12);
      }
    }
    for (let j = 0; j <= m; j++) k.box('plaster', tr, 0.32, h, 0.2, (j / m - 0.5) * len, 0, z);
  };
  face(w, n, d / 2, true); if (o.sides !== false) { k.at(0, 0, 0, 180, () => face(w, n, d / 2, false)); const m = Math.max(2, Math.round((n * d) / w)); for (const r of [90, -90]) k.at(0, 0, 0, r, () => face(d, m, w / 2, false)); }
  if (o.roof === null) { k.box('plaster', tr, w + 0.5, 0.7, d + 0.5, 0, h, 0); } else k.at(0, h, 0, 0, () => roof(k, w + 1, d + 1, o.roofH ?? d * 0.3, { color: o.roof ?? C.tile, lift: 0, orn: 'none', sag: 0, ridge: 1 - d / w }));
}
/** Nhà thờ: hai tháp hoặc một tháp, thân dài về -z. */
export function church(k: Kit, w = 16, len = 34, h = 12, o: { towers?: 1 | 2; th?: number; color?: number; mat?: Mat; spire?: number; spireC?: number; trim?: number; gothic?: boolean; rose?: boolean; roof?: number } = {}) {
  const c = o.color ?? 0xb7b2a6, m = o.mat ?? 'stone', th = o.th ?? h * 2, tr = o.trim ?? 0xd8d2c4, g = o.gothic !== false, sp = o.spire ?? h * 0.7, tw = w * 0.3;
  k.box('stone', C.stone, w + 2, 1.6, len + 3, 0, -1, -len / 2 + 1);
  k.box(m, c, w * 0.9, h * 0.62, len, 0, 0.6, -len / 2); k.box(m, c, w * 0.52, h, len, 0, 0.6, -len / 2); k.solid(w * 0.9, len, h, 0, -len / 2);
  k.at(0, h + 0.6, -len / 2, 90, () => { roof(k, len + 0.6, w * 0.52 + 1, h * 0.38, { gable: true, color: o.roof ?? C.tile, orn: 'none', sag: 0 }); for (const s of [-1, 1]) k.slab(m, c, [[-w * 0.26, 0], [w * 0.26, 0], [0, h * 0.36]], 0.3, s * (len / 2 - 0.15), 0, 0, [], { ry: 90 }); });
  for (const s of [-1, 1]) k.sheet('tile', o.roof ?? C.tile, 4, 2, (u, v) => { const q = s > 0 ? u : 1 - u; return [s * (w * 0.47 - v * w * 0.22), h * 0.62 + 0.6 + v * h * 0.16, -q * len]; }, [len, w * 0.24]);
  const nb = Math.round(len / 4.4);
  for (let i = 0; i < nb; i++) for (const s of [-1, 1]) { const z = -(i + 0.7) * (len / nb) + 0.6; k.slab('glass', 0x86a9c9, archWin(1.3, h * 0.36, g), 0.2, s * w * 0.45, 1.6, z, [], { ry: 90 }); k.slab('glass', 0xd9a35c, archWin(1, h * 0.2, g), 0.2, s * w * 0.26, h * 0.8, z, [], { ry: 90 }); k.box(m, tr, 0.9, h * 0.6, 0.6, s * w * 0.46, 0.6, z + len / nb / 2); }
  const tower = (x: number) => k.at(x, 0.6, 0.3, 0, () => {
    k.box(m, c, tw, th * 0.72, tw); k.solid(tw, tw, th); const q = tw / 2;
    for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(m, tr, tw * 0.2, th * 0.72, tw * 0.2, a * q, 0, b * q); if (g) k.cyl(m, tr, 0.02, tw * 0.12, th * 0.12, a * q, th * 0.72, b * q, 4); }
    for (const y of [0.24, 0.46, 0.71]) k.box(m, tr, tw * 1.14, 0.3, tw * 1.14, 0, th * y, 0);
    for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { k.slab('wood', 0x2c2723, archWin(tw * 0.4, th * 0.18, g), 0.2, 0, th * 0.5, q); k.slab('glass', 0x7f9fb8, archWin(tw * 0.3, th * 0.13, g), 0.2, 0, th * 0.28, q); });
    if (sp > 0) k.cyl('metal', o.spireC ?? 0x6f7f86, 0.06, tw * 0.62, sp, 0, th * 0.72, 0, g ? 8 : 4, { ry: g ? 22.5 : 45 }); cross(k, 0, th * 0.72 + Math.max(sp, 0.5) - 0.1, 0, 1.6);
  });
  if ((o.towers ?? 2) === 2) for (const s of [-1, 1]) tower(s * (w / 2 - tw / 2)); else tower(0);
  if ((o.towers ?? 2) === 2) { k.box(m, c, w * 0.42, h * 1.06, 1.4, 0, 0.6, 0.2); k.slab(m, c, [[-w * 0.21, 0], [w * 0.21, 0], [0, h * 0.34]], 1.2, 0, h * 1.06 + 0.6, 0.2); if (o.rose !== false) { k.cyl(m, tr, w * 0.11, w * 0.11, 0.3, 0, h * 0.78, 0.95, 24, { rx: 90 }); k.cyl('glass', 0x7f6fb0, w * 0.09, w * 0.09, 0.36, 0, h * 0.78, 0.95, 24, { rx: 90 }); k.ring(1, 0, () => { for (let i = 0; i < 6; i++) k.box(m, tr, 0.1, w * 0.18, 0.1, 0, h * 0.78 + 0.15 - w * 0.09, 1.14, { rz: i * 30 }); }); } }
  const fz = (o.towers === 1 ? tw / 2 + 0.3 : 0.95);
  for (const [x, dw] of (o.towers === 1 ? [[0, tw * 0.55]] : [[0, w * 0.15], [-w * 0.35, w * 0.1], [w * 0.35, w * 0.1]])) { const zz = x ? tw / 2 + 0.35 : fz; k.slab(m, tr, archWin(dw * 1.4, h * 0.42, g), 0.3, x, 0.6, zz); k.slab('wood', 0x4a2d1a, archWin(dw, h * 0.36, g), 0.42, x, 0.6, zz); }
  k.stairs(w * 0.8, 0.6, tw / 2 + 1.6); k.floor(w + 2, 3.6, 0.6, 0.6, 0, 1.4);
}
export function cross(k: Kit, x: number, y: number, z: number, h: number, mat: Mat = 'metal', c = 0xe8dfc8) { k.box(mat, c, h * 0.09, h, h * 0.09, x, y, z); k.box(mat, c, h * 0.56, h * 0.09, h * 0.09, x, y + h * 0.62, z); }
export function lighthouse(k: Kit, h = 22, o: { color?: number; bands?: number; n?: number; mat?: Mat; r?: number } = {}) {
  const r = o.r ?? h * 0.12, n = o.n ?? 20, m = o.mat ?? 'plaster'; k.cyl('stone', C.stone, r * 1.7, r * 1.8, 1.8, 0, -0.8, 0, n); k.post(0, 0, r * 1.2, h);
  const b = 6; for (let i = 0; i < b; i++) k.cyl(m, o.bands && i % 2 ? o.bands : o.color ?? C.white, r * (1 - (i + 1) * 0.055), r * (1 - i * 0.055), h / b, 0, 1 + (i * h) / b, 0, n);
  for (let i = 0; i < 4; i++) k.box('glass', 0x2f3f46, 0.5, 1, 0.3, 0, 3 + i * h * 0.21, r * (0.95 - i * 0.075)); k.box('wood', 0x5a3822, 1.2, 2.3, 0.4, 0, 1, r * 0.97);
  k.at(0, h + 1, 0, 0, () => { k.cyl(m, C.white, r * 1.05, r * 0.7, 0.5, 0, 0, 0, n); k.ring(14, r, () => k.cyl('metal', 0x333333, 0.03, 0.03, 1, 0, 0.5, 0, 5)); k.cyl('metal', 0x333333, r, r, 0.05, 0, 1.45, 0, n); k.cyl('glass', 0xbfe4ea, r * 0.55, r * 0.55, 1.9, 0, 0.5, 0, 12); k.cyl('glow', 0xfff0b0, r * 0.25, r * 0.25, 1.2, 0, 0.8, 0, 10); k.cyl('metal', 0xa8281c, 0.05, r * 0.72, 1.2, 0, 2.4, 0, 16); }); k.stairs(2, 1, r * 1.7);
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
    const zc = e * (len / 2 + L / 2), a = (Math.atan2(drop, L) * 180) / Math.PI * e, sl = Math.hypot(L, drop); k.box(o.mat ?? 'wood', o.color ?? 0x8a5a36, w, 0.25, sl, 0, (y + gy) / 2 - 0.25, zc, { rx: a }); k.floor(w, L + 0.2, e < 0 ? gy : y, e < 0 ? y : gy, 0, zc); for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, top = y - drop * ((i + 1) / 6) - 0.05; if (top - gy > 0.4) k.solid(w - 0.2, L / 6, top - gy + 0.5, 0, e * (len / 2 + t * L), gy - 0.5); }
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
