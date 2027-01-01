import * as THREE from 'three';
import { C, type Kit, type Mat, type Plant } from './kit.ts';
import * as A from './arch.ts';
import * as D from './detail.ts';
import { trees } from './presets.ts';

/** Cấu kiện riêng cho chùa Việt: điện có bộ vì gỗ, dãy nhà chữ Công, hành lang, gác chuông, tháp, cầu đá, tượng thờ. */
type V3 = [number, number, number];
export const NAU = C.tileOld, LIM = 0x5f3c26, SON = 0x8a2a1a;
const SAG = 0.45, dim = (c: number, f: number) => new THREE.Color(c).multiplyScalar(f).getHex(), smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Rải cây sau khi dựng xong để cây tránh sân, lối đi và nhà. */
export const cay = (k: Kit, list: [Plant, number][], r0 = 34, r1 = 125) => { k.later.push(() => trees(k, list, r0, r1)); };
// ------------------------------------------------------------------ toà điện
export interface DienOpt {
  h?: number; rh?: number; base?: number; bays?: number; col?: number; wall?: number; mat?: Mat; roofC?: number; steps?: number; name?: string; lift?: number; orn?: 'dragon' | 'plain';
  /** Mái bốn góc đầu đao hay hai mái đầu hồi bít đốc có tay ngai. */ kieu?: 'dao' | 'bit';
  tiers?: number; front?: 'cua' | 'mo' | 'tuong'; gapF?: number; back?: 'tuong' | 'mo'; gapB?: number; side?: 'tuong' | 'mo'; den?: boolean; carve?: boolean; /** Mỗi vì bốn hàng cột: hai cột cái, hai cột quân, không có hàng hiên riêng. */ bonCot?: boolean;
}
/** Toà nhà gỗ có hàng cột, vì chồng rường, hoành và cửa; đi xuyên được theo trục z ở gian giữa. */
export function dien(k: Kit, w: number, d: number, o: DienOpt = {}) {
  const h = o.h ?? 2.9, base = o.base ?? 0.5, bays = o.bays ?? Math.max(3, Math.round(w / 3.2) | 1), col = o.col ?? LIM, wc = o.wall ?? 0xd9c79c, wm = o.mat ?? 'plaster', tiers = o.tiers ?? 1, hip = o.kieu !== 'bit';
  const cw = w - 1.2, cd = d - 1.2, gap = cw / bays, porch = Math.min(1.6, d * 0.19), ov = 1.7, hw = (w + ov) / 2, hd = (d + ov) / 2, rh = o.rh ?? d * (tiers > 1 ? 0.36 : 0.52), ridge = hip ? 0.66 : 1, rl = hip ? hw * ridge : hw, e = h - 0.42, rc = o.roofC ?? NAU;
  const top = (x: number, z: number) => { let v = 1 - Math.abs(z) / hd; if (hip) v = Math.min(v, (hw - Math.abs(x)) / (hw - rl)); v = Math.max(0, Math.min(1, v)); return e + rh * ((1 - SAG) * v + SAG * v * v); };
  if (base) A.plinth(k, w, d, base, { steps: o.steps ?? Math.min(gap * 1.5, 6), back: o.back === 'mo' });
  k.at(0, base, 0, 0, () => {
    k.box('brick', 0x9c5b42, w - 0.4, 0.03, d - 0.4); k.room(cw - 0.5, cd - porch * 2 - 0.4, h + rh * 0.6, 0, 0, 0, o.name ? o.name.charAt(0) + o.name.slice(1).toLowerCase() : '', 0, cd / 2 - porch - 0.7);
    const big = d > 7, rows = o.bonCot ? [cd / 2, cd * 0.15] : big ? [cd / 2, cd / 2 - porch, cd * 0.15] : [cd / 2, cd / 2 - porch], fz = cd / 2 - porch;
    for (let i = 0; i <= bays; i++) for (const zr of rows) for (const s of [-1, 1]) { const x = -cw / 2 + gap * i, z = zr * s; if (zr < cd / 4 && big && !o.bonCot && tiers === 1 && (i === 0 || i === bays)) continue; A.column(k, x, z, top(x, z) - 0.3, { r: zr === cd / 2 ? 0.15 : zr < cd / 4 ? 0.21 : 0.18, color: col }); }
    k.fine(() => { // bộ vì: xà nách, câu đầu, con chồng, bẩy hiên và hoành
      const F = dim(col, 0.9), G = dim(col, 1.25);
      for (let i = 0; i <= bays; i++) {
        const x = -cw / 2 + gap * i, m = Math.max(3, Math.round(cd / 2.2)), H = (z: number) => top(x, z) - 0.36;
        for (const s of [-1, 1]) { k.beam('wood', F, [x, H(s * cd / 2) - 0.12, s * cd / 2], [x, H(s * cd / 2) - 0.05, s * fz], 0.14, 0.22); k.beam('wood', G, [x, h - 0.95, s * cd / 2], [x, e + 0.02, s * (cd / 2 + 0.78)], 0.13, 0.2); k.box('wood', G, 0.16, 0.2, 0.26, x, h - 0.62, s * (cd / 2 + 0.3)); }
        for (let j = 0; j < m; j++) { const z = fz * (1 - j / m), y = H(z); if (y < h - 0.3) continue; k.box('wood', j % 2 ? G : F, 0.15, 0.24, z * 2 + 0.5, x, y - 0.24, 0); for (const s of [-1, 1]) k.box('wood', G, 0.24, 0.16, 0.3, x, y, s * z); }
      }
      for (let j = 0, n = Math.max(4, Math.round(hd / 0.75)); j <= n; j++) { const v = j / n, z = hd * (1 - v) * 0.94, L = Math.min(cw / 2 + 0.4, hip ? hw + (rl - hw) * v - 0.35 : 99), y = top(0, z) - 0.2; for (const s of v > 0.98 ? [1] : [-1, 1]) k.beam('wood', 0x70462c, [-L, y, s * z], [L, y, s * z], 0.1); }
      for (const s of [-1, 1]) { k.box('wood', F, cw + 0.4, 0.26, 0.16, 0, h - 0.62, s * cd / 2); if (o.carve !== false) for (let i = 0; i < bays; i++) k.at(-cw / 2 + gap * (i + 0.5), 0, 0, s > 0 ? 0 : 180, () => { D.frieze(k, 'wood', G, gap * 0.8, 0.2, h - 0.58, cd / 2 + 0.06); for (const q of [-1, 1]) k.slab('wood', G, [[0, 0], [0, -0.5], [0.08, -0.46], [0.18, -0.24], [0.42, -0.1], [0.6, 0]].map(([a, b]): [number, number] => [-q * a, b]), 0.06, q * (gap / 2 - 0.15), h - 0.62, cd / 2); }); }
    });
    // tường hồi
    const wallT = 0.34, zb = -cd / 2, zf = o.front === 'mo' ? cd / 2 : fz, L = zf - zb, zc = (zf + zb) / 2;
    if (o.side !== 'mo') for (const s of [-1, 1]) {
      const x = s * cw / 2; k.solid(wallT + 0.1, L, h, x, zc);
      if (hip) k.box(wm, wc, wallT, h - 0.45, L, x, 0, zc);
      else { // bít đốc: tường tam giác cao hơn mái, giật cấp hai đầu
        const p: [number, number][] = [[cd / 2 + 0.3, 0], [cd / 2 + 0.3, h + 0.25], [cd / 2 - 0.5, h + 0.25], [cd / 2 - 0.5, top(0, cd / 2 - 0.5) + 0.42]]; for (let j = 1; j <= 5; j++) { const z = (cd / 2 - 0.5) * (1 - j / 5); p.push([z, top(0, z) + 0.42]); } const q = p.slice(0, -1).reverse().map(([a, b]): [number, number] => [-a, b]); k.slab(wm, wc, [...p, ...q], wallT, x, 0, 0, [], { ry: 90 });
        k.fine(() => { for (let j = 0; j < 5; j++) { const z0 = (cd / 2 - 0.5) * (1 - j / 5), z1 = (cd / 2 - 0.5) * (1 - (j + 1) / 5); for (const g of [-1, 1]) k.beam('plaster', 0xb9a58c, [x, top(0, z0) + 0.45, g * z0], [x, top(0, z1) + 0.45, g * z1], 0.46, 0.12); } for (const g of [-1, 1]) k.box('plaster', 0xb9a58c, 0.5, 0.14, 0.95, x, h + 0.22, g * (cd / 2 - 0.1)); k.lathe('plaster', 0xb9a58c, [[0.26, 0], [0.32, 0.2], [0.14, 0.4], [0.2, 0.56], [0, 0.9]], 10, x, top(0, 0) + 0.45, 0); });
        k.at(x, 0, cd / 2 + 0.75, 0, () => A.pillar(k, h + 1.4, 'plaster', wc));
      }
      k.fine(() => { k.box(wm, dim(wc, 0.72), wallT + 0.1, 0.4, L + 0.02, x, 0, zc); k.at(x + s * (wallT / 2 + 0.01), h * 0.52, zc, s * 90, () => { k.cyl('wood', 0x2c1d14, 0.5, 0.5, 0.05, 0, -0.025, 0, 24, { rx: 90 }); k.add('plaster', 0xcdbd98, new THREE.TorusGeometry(0.55, 0.06, 6, 26)); for (const a of [0, 60, 120]) k.box('plaster', 0xcdbd98, 0.05, 1, 0.06, 0, -0.5, 0.01, { rz: a }); k.add('plaster', 0xcdbd98, new THREE.TorusGeometry(0.26, 0.03, 5, 18)); }); });
    }
    // mặt trước, mặt sau
    const face = (z: number, g: number, kind: 'cua' | 'tuong') => { const s2 = (cw - g) / 2; if (s2 < 0.3) return; for (const s of [-1, 1]) { const x = s * (g / 2 + s2 / 2); k.solid(s2, 0.34, h, x, z); if (kind === 'cua') k.at(x, 0, 0, 0, () => A.doors(k, s2 - 0.2, h - 0.72, z, Math.max(2, Math.round(s2 / 0.95)), col === LIM ? C.wood : 0x7a2a18)); else k.box(wm, wc, s2, h - 0.45, wallT, x, 0, z); } };
    if (o.front !== 'mo') face(fz, o.gapF ?? gap - 0.3, o.front === 'tuong' ? 'tuong' : 'cua');
    if (o.front !== 'mo' && o.front !== 'tuong') { const g = o.gapF ?? gap - 0.3; if (g < 5) k.cua('ban', col === LIM ? C.wood : 0x7a2a18, g, h - 0.72, 0, fz); }
    if (o.back !== 'mo') face(zb + 0.05, o.gapB ?? 0, 'tuong');
    if (o.name) k.sign(o.name, Math.min(gap * 0.95, 3), 0.66, 0, h - 0.2, cd / 2 + 0.24, { bg: '#6e1a12' });
    k.fine(() => { for (const s of [-1, 1]) { D.cauDoi(k, s * gap / 2, 0.55, cd / 2 + 0.17, h * 0.58, 0.28); if (big) { D.cauDoi(k, s * gap / 2, 0.8, cd * 0.15 + 0.23, h * 0.62, 0.3); } } if (big) D.cuaVong(k, gap - 0.4, h + 0.1, cd * 0.15 + 0.05); });
    if (o.den !== false) for (const s of [-1, 1]) A.lantern(k, s * gap, h - 0.6, cd / 2 - 0.45, 0.65);
    k.at(0, e, 0, 0, () => {
      A.roof(k, w + ov, d + ov, rh, { color: rc, orn: tiers > 1 ? 'plain' : o.orn ?? (w > 16 ? 'dragon' : 'plain'), gable: !hip, ridge, lift: o.lift ?? Math.min(1.5, 0.55 + w * 0.05) });
      let W = w, Q = d, y = 0, R = rh;
      for (let t = 1; t < tiers; t++) { // cổ diêm: ván đố, chấn song và hàng đấu củng
        W *= 0.72; Q *= 0.68; const up = 1.05; y += R * 0.52; const yy = y; R = Q * (t === tiers - 1 ? 0.52 : 0.36);
        k.box(wm === 'brick' ? 'brick' : 'wood', wm === 'brick' ? wc : dim(col, 0.8), W - 0.6, up + 1.1, Q - 0.6, 0, yy - 0.5, 0);
        k.fine(() => { for (const r of [0, 90, 180, 270]) k.at(0, yy, 0, r, () => { const a = (r % 180 ? Q : W) - 0.6, b = ((r % 180 ? W : Q) - 0.6) / 2, n = Math.max(3, Math.round(a / 0.9)); for (let i = 0; i <= n; i++) k.box('wood', col, 0.13, up + 0.4, 0.1, (i / n - 0.5) * a, 0.1, b); for (const q of [0.35, up + 0.25]) k.box('wood', col, a, 0.13, 0.12, 0, q, b); if (wm !== 'brick') for (let i = 0, c = Math.round(a / 0.16); i < c; i++) k.box('wood', dim(col, 1.3), 0.045, up - 0.2, 0.05, ((i + 0.5) / c - 0.5) * a, 0.45, b + 0.02); dauCung(k, a, up - 0.22, b, dim(col, 1.2), 2); }); });
        k.at(0, yy + up + 0.1, 0, 0, () => A.roof(k, W + ov, Q + ov, R, { color: rc, orn: t === tiers - 1 ? o.orn ?? 'dragon' : 'plain', ridge, lift: o.lift ?? Math.min(1.4, 0.5 + W * 0.05) })); y += up + 0.1;
      }
    });
  });
  return { top: base + e + rh, gap };
}
/** Hàng đấu củng: mỗi cụm là chồng đấu vuông và tay củng vươn dần ra. */
export function dauCung(k: Kit, w: number, y: number, z: number, c: number, n = 3, step = 0.95) {
  const m = Math.max(2, Math.round(w / step)); for (let i = 0; i <= m; i++) { const x = (i / m - 0.5) * w; for (let j = 0; j < n; j++) { const q = 0.17 * (j + 1); k.box('wood', c, 0.2, 0.1, 0.2, x, y + j * 0.2, z + q - 0.05); k.box('wood', dim(c, 0.82), 0.1, 0.1, 0.34 + q, x, y + 0.1 + j * 0.2, z + q / 2); k.box('wood', c, 0.36 + j * 0.13, 0.1, 0.1, x, y + 0.1 + j * 0.2, z + q); } }
}
/** Ống muống (thiêu hương) nối hai toà: mái dọc trục, hai bên lan can con tiện. */
export function ongMuong(k: Kit, w: number, l: number, o: DienOpt = {}) {
  const h = o.h ?? 2.9, base = o.base ?? 0.5, col = o.col ?? LIM;
  k.box('stone', C.stone, w + 0.4, base + 1.2, l + 0.6, 0, -1.2, 0); k.floor(w + 0.4, l + 1.4, base); if (base > 0.5) k.solid(w + 0.4, l, base - 0.02);
  k.at(0, base, 0, 0, () => {
    k.box('brick', 0x9c5b42, w, 0.03, l + 1.4); const n = Math.max(1, Math.round(l / 3));
    for (const s of [-1, 1]) { for (let i = 0; i <= n; i++) A.column(k, s * w / 2, (i / n - 0.5) * (l - 0.4), h - 0.35, { r: 0.16, color: col }); k.solid(0.3, l + 1, 2, s * w / 2, 0); k.box('wood', col, 0.12, 0.12, l, s * w / 2, 0.95, 0); k.box('wood', col, 0.14, 0.24, l + 1, s * w / 2, h - 0.6, 0); k.box('wood', col, 0.1, 0.5, l, s * w / 2, 0.02, 0); k.fine(() => { for (let i = 0, m = Math.round(l / 0.2); i < m; i++) k.lathe('wood', dim(col, 1.25), [[0.03, 0], [0.045, 0.1], [0.025, 0.2], [0.045, 0.32], [0.03, 0.44]], 6, s * w / 2, 0.52, ((i + 0.5) / m - 0.5) * l); D.frieze(k, 'wood', dim(col, 1.2), 0.1, 0.1, 0, 0); }); }
    k.fine(() => { for (let i = 0; i <= n; i++) for (let j = 0; j < 3; j++) k.box('wood', dim(col, 1.1), w * (1 - j * 0.28), 0.18, 0.13, 0, h - 0.4 + j * w * 0.11, (i / n - 0.5) * (l - 0.4)); });
    k.at(0, h - 0.45, 0, 90, () => A.roof(k, l + 3.4, w + 1.5, w * 0.42, { gable: true, color: o.roofC ?? NAU, orn: 'none' }));
  });
}
export interface Toa { w: number; d: number; t?: 'dien' | 'ong' | 'san'; o?: DienOpt; in?: (k: Kit) => void }
/** Nối các toà theo trục, bắt đầu từ mép trước z = 0 lùi dần về -z. Toà liền nhau mở thông, có ống muống ở giữa thành chữ Công. Trả về z của tâm từng toà. */
export function lienHoan(k: Kit, z0: number, ts: Toa[], o: DienOpt = {}): number[] {
  let z = z0; const cs: number[] = [];
  ts.forEach((t, i) => {
    const c = z - t.d / 2, p = ts[i - 1], n = ts[i + 1]; cs.push(c); z -= t.d; if (t.t === 'san') return;
    const joinP = p && p.t !== 'san', joinN = n && n.t !== 'san', q = { ...o, ...(t.t === 'ong' && p?.o?.base !== undefined ? { base: p.o.base } : {}), ...t.o };
    k.at(0, 0, c, 0, () => {
      if (t.t === 'ong') ongMuong(k, t.w, t.d, q);
      else dien(k, t.w, t.d, { steps: joinP ? 0 : undefined, ...(joinP ? { front: 'tuong' as const, gapF: p.t === 'ong' ? p.w - 0.3 : 3 } : {}), ...(joinN ? { gapB: n.t === 'ong' ? n.w - 0.3 : 3 } : {}), ...q });
      if (t.in) k.at(0, q.base ?? 0.5, 0, 0, () => t.in!(k));
    });
  });
  return cs;
}

// ------------------------------------------------------------------ hành lang, cổng, gác
/** Hành lang dài `len` theo trục x, mở về +z, tường hậu và dãy bệ tượng. */
export function hanhLang(k: Kit, len: number, o: { n?: number; d?: number; tuong?: 'la-han' | 'diem-vuong' | 'da'; h?: number; col?: number; roofC?: number; wall?: number; mat?: Mat } = {}) {
  const d = o.d ?? 3.6, h = o.h ?? 2.5, col = o.col ?? LIM, n = Math.max(3, Math.round(len / 3)), wc = o.wall ?? 0xd9c79c, wm = o.mat ?? 'plaster';
  k.box('stone', C.stone, len + 0.6, 1.45, d + 0.5, 0, -1.1, 0); k.floor(len + 0.6, d + 0.5, 0.35);
  k.at(0, 0.35, 0, 0, () => {
    k.box('brick', 0x9c5b42, len, 0.03, d); k.box(wm, wc, len, h - 0.1, 0.3, 0, 0, -d / 2 + 0.15); k.solid(len, 0.4, h, 0, -d / 2 + 0.15); for (const s of [-1, 1]) { k.slab(wm, wc, [[-d / 2 - 0.2, 0], [d / 2 + 0.1, 0], [d / 2 + 0.1, h - 0.1], [0, h + d * 0.4 + 0.25], [-d / 2 - 0.2, h - 0.1]], 0.3, s * len / 2, 0, 0, [], { ry: 90 }); k.solid(0.4, d, h, s * len / 2, 0); }
    for (let i = 1; i < n; i++) { const x = (i / n - 0.5) * len; A.column(k, x, d / 2 - 0.2, h - 0.2, { r: 0.13, color: col }); }
    k.box('wood', col, len, 0.2, 0.14, 0, h - 0.42, d / 2 - 0.2);
    k.fine(() => { for (let i = 1; i < n; i++) { const x = (i / n - 0.5) * len; k.box('wood', col, 0.12, 0.18, d - 0.3, x, h - 0.4, 0); k.box('wood', dim(col, 1.2), 0.12, 0.16, d * 0.5, x, h - 0.05, 0); k.beam('wood', dim(col, 1.2), [x, h - 0.75, d / 2 - 0.2], [x, h - 0.25, d / 2 + 0.55], 0.1, 0.16); } k.box(wm, dim(wc, 0.72), len, 0.35, 0.36, 0, 0, -d / 2 + 0.15); });
    k.at(0, h - 0.3, 0, 0, () => A.roof(k, len + 0.6, d + 1.5, d * 0.46, { gable: true, color: o.roofC ?? NAU, orn: 'plain', sag: 0.2 }));
    if (o.tuong) { k.box('stone', 0x8f8a7c, len - 0.8, 0.6, 0.95, 0, 0, -d / 2 + 0.8); k.solid(len - 0.8, 1.05, 1.6, 0, -d / 2 + 0.8); const m = o.n ?? Math.min(24, n); for (let i = 0; i < m; i++) k.at(((i + 0.5) / m - 0.5) * (len - 1), 0.6, -d / 2 + 0.8, 0, () => k.fine(() => o.tuong === 'diem-vuong' ? diemVuong(k, i) : laHan(k, 1.25, i, o.tuong === 'da'))); }
  });
}
/** Gác vuông nhiều tầng mái, khung gỗ, đấu củng đỡ mái; treo chuông hoặc trống. */
export function gac(k: Kit, w: number, tiers: number, o: { h?: number; bell?: boolean; drum?: boolean; roofC?: number; col?: number; d?: number; base?: number; dau?: number; up?: number; open?: boolean; top?: number; /** Bốn cột cái xuyên tầng, khánh đá tầng một, chuông lớn tầng hai, hai chuông nhỏ tầng ba. */ khanh?: boolean } = {}) {
  const d0 = o.d ?? w, h = o.h ?? 3, b = o.base ?? 0.5, col = o.col ?? LIM, up = o.up ?? 1.7, G = dim(col, 1.25), dc = o.dau ?? 2;
  A.plinth(k, w + 1.6, d0 + 1.6, b, { steps: Math.min(3.4, w * 0.45), back: true });
  k.at(0, b, 0, 0, () => {
    let y = 0, W = w, Q = d0; const ys: number[] = [];
    for (let t = 0; t < tiers; t++) {
      const H = t ? up : h, last = t === tiers - 1; ys.push(y); const rh = last ? Q * (o.top ?? 0.46) : Q * 0.2, nx = W > 9 ? 5 : 3;
      for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) A.column(k, a * W / 2, c * Q / 2, H + (last ? 0.5 : up), { r: 0.21 - t * 0.02, y, color: col });
      for (let i = 1; i < nx; i++) for (const s of [-1, 1]) { const x = (i / nx - 0.5) * W; k.cyl('wood', col, 0.15, 0.16, H + 0.2, x, y, s * Q / 2, 10); if (!t) k.post(x, s * Q / 2, 0.18, 3); if (nx === 3) { const z = (i / nx - 0.5) * Q; k.cyl('wood', col, 0.15, 0.16, H + 0.2, s * W / 2, y, z, 10); if (!t) k.post(s * W / 2, z, 0.18, 3); } }
      const yy = y, WW = W, QQ = Q;
      for (const r of [0, 90, 180, 270]) k.at(0, yy, 0, r, () => { const a = r % 180 ? QQ : WW, z = (r % 180 ? WW : QQ) / 2; k.box('wood', col, a + 0.5, 0.24, 0.18, 0, H - 0.24, z); k.box('wood', col, a + 0.3, 0.16, 0.14, 0, H - 0.72, z); if (t) { k.box('wood', dim(col, 0.8), a + 0.6, 0.16, 0.5, 0, -0.1, z); k.box('wood', col, a + 0.7, 0.1, 0.1, 0, 0.75, z + 0.2); }
        k.fine(() => { dauCung(k, a, H, z, G, dc, 0.85); D.frieze(k, 'wood', G, a * 0.92, 0.32, H - 0.52, z); if (t) for (let i = 0, m = Math.round(a / 0.17); i <= m; i++) k.lathe('wood', G, [[0.028, 0], [0.045, 0.16], [0.022, 0.32], [0.045, 0.5], [0.028, 0.68]], 6, (i / m - 0.5) * (a + 0.4), 0.06, z + 0.2); for (const s of [-1, 1]) k.beam('wood', G, [s * a / 2, H - 0.3, z], [s * (a / 2 + 0.75), H + dc * 0.2 + 0.05, z + 0.75], 0.15, 0.22); }); });
      if (t) k.box('wood', dim(col, 0.75), WW, 0.1, QQ, 0, yy - 0.06, 0); y += H + dc * 0.2 - 0.05;
      k.at(0, y, 0, 0, () => A.roof(k, WW + 2.5, QQ + 2.5, rh, { color: o.roofC ?? NAU, orn: last ? 'dragon' : 'plain', ridge: last ? Math.max(0.42, 1 - Q / W * 0.55) : 0.8, lift: Math.min(1.25, 0.5 + WW * 0.07) }));
      if (last) break; y += rh * 0.6; W *= 0.8; Q *= 0.78;
    }
    if (o.khanh) {
      for (const a of [-1, 1]) for (const c of [-1, 1]) { A.column(k, a * w * 0.19, c * d0 * 0.19, ys[2] + 0.4, { r: 0.24, color: col }); k.post(a * w * 0.19, c * d0 * 0.19, 0.28, 3); }
      k.beam('wood', col, [-w * 0.19, 2.62, 0], [w * 0.19, 2.62, 0], 0.18, 0.24); k.slab('stone', 0x6f7068, [[-0.8, 0.3], [-0.72, 0.02], [-0.45, 0], [-0.3, 0.2], [0, 0.3], [0.3, 0.2], [0.45, 0], [0.72, 0.02], [0.8, 0.3], [0.62, 0.62], [0.36, 0.78], [0.2, 1.1], [0, 1.2], [-0.2, 1.1], [-0.36, 0.78], [-0.62, 0.62]], 0.11, 0, 1.2, 0); for (const e of [-1, 1]) k.beam('metal', 0x4a4a46, [e * 0.12, 2.3, 0], [e * 0.12, 2.6, 0], 0.03); k.solid(1.6, 0.3, 1.2, 0, 0, 1.2);
      k.at(0, ys[1] + 0.35, 0, 0, () => chuong(k, 1.3)); k.beam('wood', col, [-w * 0.19, ys[1] + 1.7, 0], [w * 0.19, ys[1] + 1.7, 0], 0.16, 0.2); for (const e of [-1, 1]) k.at(e * 0.95, ys[2] + 0.25, 0, 0, () => chuong(k, 0.8));
    } else if (o.bell !== false) k.at(0, h - 1.7, 0, 0, () => { chuong(k, 1.5); k.fine(() => k.beam('wood', col, [-w / 2, 1.75, 0], [w / 2, 1.75, 0], 0.2, 0.26)); });
    if (o.drum) k.at(0, 0, 0, 0, () => { k.cyl('wood', 0x8a1f14, 0.75, 0.75, 1.3, 0, 0.75, 0, 24, { rz: 90 }); for (const s of [-1, 1]) { k.cyl('smooth', 0xd8c49a, 0.76, 0.76, 0.05, s * 0.67, 1.38, 0, 24, { rz: 90 }); for (const q of [-0.5, 0.5]) k.beam('wood', col, [s * 0.45, 0, q], [s * 0.45, 1, q * 0.7], 0.12); } k.post(0, 0, 0.8, 2); });
  });
}
/** Chuông đồng quai bồ lao, có đường gờ và núm gõ. */
export function chuong(k: Kit, h: number) {
  k.at(0, 0, 0, 0, () => { k.lathe('metal', C.bronze, [[0.46, 0], [0.47, 0.05], [0.4, 0.12], [0.36, 0.5], [0.32, 0.82], [0.2, 0.97], [0, 1]], 26); k.fine(() => { for (const y of [0.16, 0.46, 0.52, 0.86]) k.add('metal', 0x8f7638, new THREE.TorusGeometry(y < 0.3 ? 0.4 : y < 0.6 ? 0.365 : 0.3, 0.008, 5, 30).rotateX(Math.PI / 2).translate(0, y, 0)); k.ring(4, 0.375, () => { k.box('metal', 0x8f7638, 0.012, 0.32, 0.012, 0, 0.16, 0); k.cyl('metal', 0x9a8040, 0.05, 0.06, 0.03, 0, 0.38, 0.0, 12, { rx: 90 }); }); D.dragon(k, [[-0.2, 0.97, 0], [-0.17, 1.12, 0], [0, 1.2, 0], [0.17, 1.12, 0], [0.2, 0.97, 0]], 0.035, { mat: 'metal', color: C.bronze, mane: 0x8f7638, legs: false }); }); }, h);
}
/** Tam quan gạch hai tầng tám mái, ba cửa vòm, gác trên treo chuông. */
export function tamQuanGac(k: Kit, w: number, d: number, name: string, o: { wall?: number; mat?: Mat; roofC?: number; tiers?: number } = {}) {
  const wc = o.wall ?? 0xcdb68a, m = o.mat ?? 'plaster', h = 3.95, aw = Math.min(2.6, w * 0.2), sw = aw * 0.75, x1 = w * 0.33, hole = (x: number, a: number, H: number): [number, number][] => A.archWin(a, H).map(([p, q]): [number, number] => [p + x, q + 0.001]);
  k.box('stone', C.stone, w + 1.4, 1.3, d + 1.6, 0, -1.1, 0); k.floor(w + 1.4, d + 1.6, 0.2);
  k.at(0, 0.2, 0, 0, () => {
    k.slab(m, wc, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], d, 0, 0, 0, [hole(0, aw, 2.9), hole(-x1, sw, 2.4), hole(x1, sw, 2.4)]);
    const edge = [-w / 2, -x1 - sw / 2, -x1 + sw / 2, -aw / 2, aw / 2, x1 - sw / 2, x1 + sw / 2, w / 2]; for (let i = 0; i < 8; i += 2) k.solid(edge[i + 1] - edge[i], d, h, (edge[i] + edge[i + 1]) / 2, 0);
    k.fine(() => { for (const q of [0, 180]) k.at(0, 0, 0, q, () => { for (const [x, a, H] of [[0, aw, 2.9], [-x1, sw, 2.4], [x1, sw, 2.4]]) k.at(x, 0, 0, 0, () => D.archRing(k, 'plaster', dim(wc, 0.8), A.archWin(a, H), d / 2, 0.2)); for (const x of [-w / 2 + 0.2, -x1 + sw * 0.85, x1 - sw * 0.85, w / 2 - 0.2]) { k.box('plaster', dim(wc, 1.08), 0.36, h, 0.14, x, 0, d / 2); k.box('plaster', dim(wc, 0.78), 0.46, 0.3, 0.24, x, 0, d / 2); D.frame(k, 'plaster', dim(wc, 0.8), 0.22, h * 0.6, x, h * 0.2, d / 2 + 0.08, 0.03, 0.03); } k.box('plaster', dim(wc, 0.8), w + 0.2, 0.16, 0.2, 0, h - 0.4, d / 2); k.box('plaster', dim(wc, 0.8), w, 0.3, 0.12, 0, 0, d / 2); }); });
    k.sign(name, aw * 0.95, 0.56, 0, 3.16, d / 2 + 0.2, { bg: '#7a1f16' });
    k.at(0, h - 0.15, 0, 0, () => A.roof(k, w + 1.8, d + 2, d * 0.3, { color: o.roofC ?? NAU, orn: 'plain', ridge: 0.85 }));
    k.at(0, h + d * 0.12, 0, 0, () => gac(k, w * 0.52, (o.tiers ?? 2) - 1, { d: d * 0.62, h: 2, base: 0.02, roofC: o.roofC, dau: 1 }));
  });
}
/** Nghi môn trụ biểu: n trụ cao thấp, tường lửng và cửa. */
export function truBieu(k: Kit, name: string, o: { n?: 4 | 6; gap?: number; h?: number; wall?: number } = {}) {
  const g = o.gap ?? 3.6, h = o.h ?? 6, wc = o.wall ?? 0xdccaa0;
  for (const s of [-1, 1]) { k.at(s * g / 2, 0, 0, 0, () => A.pillar(k, h, 'plaster', wc)); const m = (o.n ?? 4) / 2 - 1; let x = g / 2; for (let i = 0; i < m; i++) { const u = 2.6; k.box('plaster', wc, 0.8, 2.9, 0.42, s * (x + 0.75), 0, 0, { solid: true }); k.box('plaster', wc, 0.8, 2.9, 0.42, s * (x + u + 0.05), 0, 0, { solid: true }); k.box('plaster', wc, u - 0.3, 0.8, 0.42, s * (x + u / 2 + 0.25), 2.5, 0); k.at(s * (x + u / 2 + 0.25), 3.25, 0, 0, () => { A.roof(k, u + 0.7, 1.4, 0.6, { color: NAU, orn: 'plain' }); k.box('plaster', wc, u * 0.7, 0.7, 0.3, 0, 0.4, 0); k.at(0, 1.05, 0, 0, () => A.roof(k, u, 1.2, 0.6, { color: NAU, orn: 'plain' })); }); x += u + 0.55; k.at(s * x, 0, 0, 0, () => A.pillar(k, h * (0.8 - i * 0.12), 'plaster', wc)); } }
  if (name) { for (const y of [h * 0.6, h * 0.78]) k.box('wood', LIM, g, 0.18, 0.2, 0, y, 0); k.sign(name, g * 0.8, 0.75, 0, h * 0.7, 0.03, { bg: '#7a1f16' }); }
}

// ------------------------------------------------------------------ tháp
export interface ThapOpt { mat?: Mat; color?: number; eave?: number; win?: number; carve?: boolean; trim?: number; top?: 'sen' | 'cut' | 'bau'; rong?: boolean }
/** Tháp vuông xây giật cấp: mỗi tầng có thân, cửa vòm và diềm gạch đua ra rồi thu vào. `ws`: cạnh từng tầng, `hs`: cao từng tầng. */
export function thapVuong(k: Kit, ws: number[], hs: number[], o: ThapOpt = {}) {
  const m = o.mat ?? 'brick', c = o.color ?? 0xb06a48, t = o.trim ?? dim(c, 1.16); let y = 0; k.solid(ws[0], ws[0], hs.reduce((a, b) => a + b, 0));
  ws.forEach((w, i) => {
    const h = hs[i], n = 4, eh = Math.min(h * 0.34, 0.6), ev = (o.eave ?? 0.09) * Math.min(w, 3), yy = y, body = h - eh;
    k.box(m, c, w, body, w, 0, yy, 0);
    for (let j = 0; j < n; j++) k.box(m, j % 2 ? c : t, w + (ev * 2 * (j + 1)) / n, eh * 0.6 / n + 0.005, w + (ev * 2 * (j + 1)) / n, 0, yy + body + (eh * 0.6 * j) / n, 0); for (let j = 0; j < 3; j++) k.box(m, j % 2 ? c : t, w + ev * 2 * (1 - (j + 1) / 3.4), eh * 0.4 / 3 + 0.005, w + ev * 2 * (1 - (j + 1) / 3.4), 0, yy + body + eh * (0.6 + 0.4 * j / 3), 0);
    const a = w * (o.win ?? 0.24); if (o.win !== 0) for (const r of [0, 90, 180, 270]) k.at(0, yy, 0, r, () => k.slab('wood', 0x1d1511, A.archWin(a, Math.min(a * 1.7, body * 0.78)), 0.06, 0, body * 0.08, w / 2));
    k.fine(() => { for (const r of [0, 90, 180, 270]) k.at(0, yy, 0, r, () => {
      const z = w / 2; if (o.win !== 0) D.archRing(k, m, t, A.archWin(a, Math.min(a * 1.7, body * 0.78)).map(([p, q]): [number, number] => [p, q + body * 0.08]), z, Math.max(0.05, a * 0.13));
      for (const s of [-1, 1]) k.box(m, t, w * 0.07, body, 0.07, s * w * 0.465, 0, z); k.box(m, t, w, body * 0.07, 0.07, 0, 0, z);
      if (o.carve) { const q = Math.max(0.2, w * 0.1); for (const s of [-1, 1]) for (let e = 0; e < Math.floor((body * 0.8) / q); e++) for (let f = 0; f < 3; f++) { const x = s * (a / 2 + w * 0.05 + q * (f + 0.5)); if (Math.abs(x) + q / 2 > w * 0.43) continue; const Y = body * 0.12 + q * (e + 0.5); if ((e + f + i) % 2) k.box(m, t, q * 0.6, q * 0.6, 0.05, x, Y - q * 0.3, z, { rz: 45 }); else k.cyl(m, t, q * 0.36, q * 0.36, 0.05, x, Y - 0.025, z + 0.01, 8, { rx: 90 }); } for (let e = 0, u = Math.round(w / 0.22); e < u; e++) k.slab(m, t, [[-0.09, 0], [0.09, 0], [0.07, 0.1], [0, 0.17], [-0.07, 0.1]], 0.07, ((e + 0.5) / u - 0.5) * w, body - 0.18, z + 0.02); }
    }); });
    y += h;
  });
  const w = ws[ws.length - 1]; if (o.top === 'cut') return y;
  k.box(m, c, w * 0.8, w * 0.25, w * 0.8, 0, y, 0); k.lathe(m, t, o.top === 'bau' ? [[w * 0.3, 0], [w * 0.42, w * 0.25], [w * 0.36, w * 0.6], [w * 0.14, w * 0.85], [w * 0.17, w * 1], [0, w * 1.35]] : [[w * 0.42, 0], [w * 0.5, w * 0.18], [w * 0.22, w * 0.42], [w * 0.3, w * 0.6], [w * 0.1, w * 0.95], [0, w * 1.5]], 12, 0, y + w * 0.25, 0); return y;
}
/** Tháp mộ nhỏ trong vườn tháp, chỉ gồm vài khối để dựng được cả trăm ngọn. */
export function thapMo(k: Kit, w: number, n: number, o: { mat?: Mat; color?: number; v?: number } = {}) {
  const m = o.mat ?? 'brick', c = o.color ?? 0xa06a4c, t = dim(c, 1.15); let y = 0, q = w; k.box('stone', 0x8f8a7c, w * 1.35, 0.3, w * 1.35, 0, -0.05, 0); y = 0.25; k.solid(w * 1.2, w * 1.2, n * w);
  for (let i = 0; i < n; i++) { const h = w * (i ? 0.62 : 0.95) * (1 - i * 0.08); k.box(m, c, q, h, q, 0, y, 0); k.box(m, t, q * 1.18, h * 0.1, q * 1.18, 0, y + h, 0); k.box(m, c, q * 1.32, h * 0.1, q * 1.32, 0, y + h * 1.1, 0); k.box(m, t, q * 1.04, h * 0.12, q * 1.04, 0, y + h * 1.2, 0); k.slab('wood', 0x241a14, A.archWin(q * 0.3, h * 0.6), 0.04, 0, y + h * 0.12, q / 2); k.fine(() => { for (const r of [0, 90, 180, 270]) k.at(0, y, 0, r, () => { for (const s of [-1, 1]) k.box(m, t, q * 0.1, h, 0.04, s * q * 0.45, 0, q / 2); D.archRing(k, m, t, A.archWin(q * 0.3, h * 0.6).map(([a, b]): [number, number] => [a, b + h * 0.12]), q / 2, 0.05); }); }); y += h * 1.3; q *= 0.8; }
  k.lathe(m, t, o.v ? [[q * 0.4, 0], [q * 0.52, q * 0.3], [q * 0.3, q * 0.7], [0, q * 1.1]] : [[q * 0.5, 0], [q * 0.34, q * 0.2], [q * 0.44, q * 0.5], [q * 0.12, q * 0.9], [0, q * 1.4]], 8, 0, y, 0);
}

// ------------------------------------------------------------------ cầu, nền bậc, hồ
/** Cầu cong bắc theo trục z, đi được; `ngoi` là cầu có mái (thượng gia hạ kiều). */
export function cau(k: Kit, len: number, w: number, rise: number, o: { ngoi?: boolean; mat?: Mat; color?: number; piers?: number; carve?: boolean } = {}) {
  const m = o.mat ?? 'stone', c = o.color ?? 0xa8a498, n = 10, y = (t: number) => 0.12 + rise * Math.sin(t * Math.PI), P = (i: number): V3 => [0, y(i / n), (i / n - 0.5) * len];
  for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), L = b[2] - a[2]; k.beam(m, c, [0, a[1] - 0.2, a[2]], [0, b[1] - 0.2, b[2]], w, 0.4); k.floor(w, L + 0.12, a[1], b[1], 0, (a[2] + b[2]) / 2);
    for (const s of [-1, 1]) { const x = s * (w / 2 - 0.1); k.solid(0.24, L, 2.4 + rise, x, (a[2] + b[2]) / 2); if (o.ngoi) continue; k.beam(m, dim(c, 1.08), [x, a[1] + 0.35, a[2]], [x, b[1] + 0.35, b[2]], 0.13, 0.6); k.beam(m, dim(c, 1.15), [x, a[1] + 0.72, a[2]], [x, b[1] + 0.72, b[2]], 0.2, 0.12); k.box(m, dim(c, 1.1), 0.22, 1, 0.22, x, a[1], a[2]); k.fine(() => { k.lathe(m, dim(c, 1.2), [[0.09, 0], [0.13, 0.08], [0.1, 0.2], [0, 0.32]], 10, x, a[1] + 1, a[2]); if (o.carve !== false) for (const q of [-1, 1]) { k.ball(m, dim(c, 1.2), 0.17, x + q * 0.055, (a[1] + b[1]) / 2 + 0.36, (a[2] + b[2]) / 2, 1, 10); k.box(m, dim(c, 0.85), 0.02, 0.42, L * 0.7, x + q * 0.06, (a[1] + b[1]) / 2 + 0.14, (a[2] + b[2]) / 2); } }); } }
  const pn = o.piers ?? 2; for (let i = 0; i < pn; i++) { const t = (i + 1) / (pn + 1), z = (t - 0.5) * len; for (const s of [-1, 1]) k.box(m, dim(c, 0.85), 0.4, y(t) + 2.6, 0.5, s * (w / 2 - 0.35), -2.6, z); k.box(m, dim(c, 0.9), w + 0.3, 0.3, 0.6, 0, y(t) - 0.62, z); }
  if (o.ngoi) { const g = 5; for (let i = 0; i <= g; i++) for (const s of [-1, 1]) { const t = i / g; k.cyl('wood', LIM, 0.12, 0.13, 2.5, s * (w / 2 - 0.12), y(t), (t - 0.5) * (len - 0.5), 10); } for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), x = s * (w / 2 - 0.1); k.beam('wood', LIM, [x, a[1] + 0.8, a[2]], [x, b[1] + 0.8, b[2]], 0.1, 0.1); k.fine(() => { for (let j = 0; j < 4; j++) { const f = (j + 0.5) / 4, yy = a[1] + (b[1] - a[1]) * f; k.box('wood', 0x7a4c30, 0.05, 0.72, 0.05, x, yy, a[2] + (b[2] - a[2]) * f); } }); }
    for (let i = 0; i < g; i++) { const t = (i + 0.5) / g, t0 = i / g, t1 = (i + 1) / g; k.at(0, y(t) + 2.35, (t - 0.5) * len, 90, () => A.roof(k, len / g + 0.35, w + 1.5, 1.05, { gable: true, color: NAU, orn: i === 2 ? 'plain' : 'none' })); void t0; void t1; } }
}
/** Nâng nền phía bắc của `z` lên `h` m thành một cấp, có tường kè đá, lan can và bậc lên ở giữa. */
export function bacNen(k: Kit, z: number, h: number, o: { w?: number; sw?: number; rong?: boolean; mat?: Mat; color?: number; lan?: boolean; x?: number } = {}) {
  const x0 = o.x ?? 0, w = o.w ?? 70, sw = o.sw ?? 7, y0 = k.ground(x0, z + 4), m = o.mat ?? 'stone', c = o.color ?? 0x9c988a;
  k.heights.push((X, Z, H) => H + h * (1 - smooth(z - 0.4, z + 0.4, Z)) * (1 - smooth(w / 2, w / 2 + 6 + h * 5, Math.abs(X - x0))));
  k.at(x0, y0, z, 0, () => {
    k.box(m, c, w, h + 1.05, 0.9, 0, -1, 0.75); k.box(m, dim(c, 1.15), w + 0.2, 0.16, 1.15, 0, h - 0.06, 0.72); k.floor(sw, 3, h, h, 0, 0);
    const L = (w - sw) / 2; for (const s of [-1, 1]) k.solid(L, 1, h + 0.9, s * (sw / 2 + L / 2), 0.75);
    const d = k.stairs(sw, h, 1.2, 0, dim(c, 1.1), m);
    for (const s of [-1, 1]) { const x = s * (sw / 2 + 0.22); k.solid(0.45, d, h + 0.8, x, 1.2 + d / 2); k.slab(m, dim(c, 1.12), [[0, 0], [0, h + 0.75], [0.6, h + 0.75], [d - 0.5, 0.95], [d + 0.2, 0.95], [d + 0.2, 0]].map(([a, b]): [number, number] => [-a, b]), 0.4, x, 0, 1.2, [], { ry: 90 }); if (o.rong !== false) k.fine(() => D.dragon(k, Array.from({ length: 9 }, (_, i): V3 => { const t = i / 8; return [x, h + 0.95 - (h - 0.1) * t + Math.sin(i * 1.7) * 0.16 + (i === 8 ? 0.4 : 0), 1.3 + d * t]; }), 0.15, { mat: m, color: dim(c, 1.25), mane: c, legs: false })); }
    k.fine(() => { for (let j = 1, n = Math.round(h / 0.42); j < n; j++) k.box(m, dim(c, 0.6), w, 0.02, 0.92, 0, (j / n) * h, 0.76); if (o.lan === false) return; const n = Math.round(L / 1.9); for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const x = s * (sw / 2 + 0.3 + (i / n) * (L - 0.5)); k.box(m, dim(c, 1.2), 0.2, 0.95, 0.2, x, h, 0.75); k.lathe(m, dim(c, 1.28), [[0.08, 0], [0.13, 0.08], [0.1, 0.2], [0, 0.3]], 8, x, h + 0.95, 0.75); if (i < n) { const g = (L - 0.5) / n; k.box(m, dim(c, 1.12), g, 0.1, 0.14, x + s * g / 2, h + 0.72, 0.75); k.box(m, dim(c, 1.05), g - 0.2, 0.42, 0.08, x + s * g / 2, h + 0.16, 0.75); } } });
  });
  return y0 + h;
}
/** Hồ kè đá có lan can thấp quanh bờ, thả sen. */
export function hoSen(k: Kit, x: number, z: number, rx: number, rz: number, o: { square?: boolean; sen?: number; ke?: boolean; /** Bờ không có cầu: chặn hẳn, đi vòng chứ không bước qua gờ. */ kin?: boolean } = {}) {
  k.pond(x, z, rx, rz, !!o.square, 2.2); const e = 1 + (o.square ? 0.9 / Math.min(rx, rz) : Math.min(0.25, 4 / Math.min(rx, rz))) * 0.9, a = rx * e, b = rz * e;
  if (o.ke !== false) { const p: [number, number][] = []; if (o.square) p.push([-a, -b], [a, -b], [a, b], [-a, b], [-a, -b]); else for (let i = 0; i <= 28; i++) { const t = (i / 28) * 6.2832; p.push([Math.sin(t) * a, Math.cos(t) * b]); } for (let i = 0; i < p.length - 1; i++) { const [q, r] = p[i], [s, t] = p[i + 1], L = Math.hypot(s - q, t - r); k.at(x + (q + s) / 2, 0, z + (r + t) / 2, (Math.atan2(-(t - r), s - q) * 180) / Math.PI, () => { k.box('stone', 0x9a968a, L + 0.3, 1.5, 0.55, 0, -1.1, 0); k.box('stone', 0xb0ac9f, L + 0.35, 0.12, 0.7, 0, 0.4, 0); k.solid(L + (o.square ? 0.55 : 0), 0.55, o.kin ? 1 : 0.3, 0, 0); }); } }
  k.scatter('lotus', o.sen ?? Math.round(rx * rz * 0.16), 0, Math.max(rx, rz), 1, { x, z, inWater: true });
}

// ------------------------------------------------------------------ tượng thờ
/** Phật toạ thiền rất nhẹ (khoảng 200 tam giác), dùng cho ô tháp, vách nghìn Phật. */
export function phatNho(k: Kit, h: number, mat: Mat = 'gold', c: number = C.gold) { k.at(0, 0, 0, 0, () => { k.lathe(mat, c, [[0.36, 0], [0.42, 0.06], [0.36, 0.16], [0.21, 0.26], [0.2, 0.42], [0.24, 0.56], [0.1, 0.67], [0.07, 0.72]], 9); k.ball(mat, c, 0.13, 0, 0.84, 0.01, 1.15, 8); k.ball(mat, c, 0.055, 0, 1, 0, 1, 6); }, h); }
const LH = [0x8a3a22, 0xa8762c, 0x6d4a2c, 0x7a2a1c, 0xb08a3c, 0x5a5236];
/** La Hán ngồi, đứng trên mỏm đá, mỗi vị một dáng, một màu sơn. */
export function laHan(k: Kit, h: number, i: number, da = false) { const mat: Mat = da ? 'stone' : 'smooth', c = da ? 0xc9c5b8 : LH[i % 6]; k.at(0, 0, 0, ((i * 47) % 30) - 15, () => { D.rock(k, h * 0.3, i); k.at(0, h * 0.16, 0, 0, () => k.figure('person', i % 4 === 3 ? 'cu' : 'phat', h, { pose: ['thien', 'sit', 'thien', 'hold', 'sit'][i % 5], mat, color: c })); if (i % 5 === 1 || i % 5 === 4) k.ball(da ? 'stone' : 'rock', da ? 0xb0ab9c : 0x6a6458, h * 0.28, 0, h * 0.3, -h * 0.12, 0.9, 9); }); }
/** Diêm Vương ngồi ngai trong động. */
export function diemVuong(k: Kit, i: number) { k.at(0, 0, 0, 0, () => A.statue(k, 1.35, { pose: 'sit', hat: 'mu', mat: 'smooth', color: [0x7a3020, 0x3f5148, 0x7a5a2c, 0x4a4650][i % 4] })); k.box('gold', 0x9a7430, 0.95, 1.6, 0.06, 0, 0, -0.42); }
/** Hộ pháp mặc giáp cao lớn đứng trên lưng sư tử, thường đắp đất sơn thếp. */
export function hoPhap(k: Kit, h: number, thien: boolean) { const c = thien ? 0xa07a34 : 0x7a3422; k.box('stone', C.stone, h * 0.5, h * 0.12, h * 0.42); k.solid(h * 0.5, h * 0.45, h); k.at(0, h * 0.12, 0, 0, () => { suTu(k, h * 0.3, 0x5a6a4a, 'smooth'); k.at(0, h * 0.2, -h * 0.04, 0, () => { k.figure('person', 'quan-lon', h * 0.8, { pose: thien ? 'hold' : 'point', mat: 'smooth', color: c }); if (!thien) k.cyl('metal', 0xb0a070, h * 0.012, h * 0.012, h * 0.75, -h * 0.2, h * 0.1, h * 0.24, 8, { rx: 12 }); else k.ball('gold', C.gold, h * 0.045, 0, h * 0.49, h * 0.16); k.fine(() => { for (const s of [-1, 1]) k.tube('smooth', 0xc8463a, [[s * h * 0.1, h * 0.62, -h * 0.06], [s * h * 0.26, h * 0.72, -h * 0.1], [s * h * 0.28, h * 0.45, -h * 0.04], [s * h * 0.2, h * 0.2, h * 0.02], [s * h * 0.26, h * 0.06, h * 0.06]], h * 0.018, 5); }); }); }); }
/** Sư tử (nghê) ngồi chầu, bờm xoắn. */
export function suTu(k: Kit, h: number, c = 0x9a968a, mat: Mat = 'stone') {
  k.at(0, 0, 0, 0, () => { const b = (r: number, x: number, y: number, z: number, sy = 1, sz = 1) => k.at(0, 0, 0, 0, () => { k.add(mat, c, new THREE.SphereGeometry(r, 14, 10).scale(1, sy, sz).translate(x, y, z)); });
    b(0.27, 0, 0.27, -0.2, 0.95, 1.2); b(0.24, 0, 0.45, 0.04, 1.35); b(0.22, 0, 0.8, 0.15, 0.95); b(0.13, 0, 0.74, 0.34, 0.75); b(0.05, 0, 0.8, 0.45, 0.7); for (const s of [-1, 1]) { k.cyl(mat, c, 0.07, 0.085, 0.45, s * 0.14, 0, 0.18, 10); b(0.1, s * 0.14, 0.05, 0.25, 0.55, 1.4); b(0.15, s * 0.23, 0.17, -0.12, 1.1, 1.4); b(0.1, s * 0.25, 0.05, 0.08, 0.5, 1.6); b(0.045, s * 0.09, 0.87, 0.33); b(0.06, s * 0.17, 0.98, 0.1, 1.2, 0.6); }
    for (let i = 0; i < 15; i++) { const a = 0.9 + (i % 5) * 1.12, y = 0.66 + Math.floor(i / 5) * 0.14; b(0.075, Math.sin(a) * 0.2, y, 0.08 + Math.cos(a) * 0.17); } k.tube(mat, c, [[0, 0.2, -0.48], [0.04, 0.45, -0.58], [-0.03, 0.66, -0.5], [0.02, 0.8, -0.58]], 0.055, 6); }, h);
}
/** Quan Âm nghìn mắt nghìn tay: toạ trên sen, 42 tay lớn, vầng tay nhỏ có mắt, mười một mặt xếp tháp. */
export function quanAmNghinTay(k: Kit, h: number) {
  k.at(0, 0, 0, 0, () => { const G = 0xb8862e; k.box('wood', 0x5a2a18, 1.7, 0.5, 1.2); k.box('gold', G, 1.5, 0.08, 1.1, 0, 0.5, 0); k.fine(() => D.dragon(k, [[-0.5, 0.6, 0.35], [-0.2, 0.75, 0.42], [0.2, 0.7, 0.42], [0.5, 0.8, 0.3]], 0.07, { mat: 'wood', color: 0x7a5a34, legs: false }));
    k.at(0, 0.62, 0, 0, () => { A.lotusBase(k, 0.72, 0.3, 0x9a2f1e, 'smooth'); k.at(0, 0.28, 0, 0, () => k.figure('person', 'quan-am', 1.5, { pose: 'thien', mat: 'gold', color: G }));
      k.add('gold', dim(G, 0.7), new THREE.CylinderGeometry(1.42, 1.42, 0.05, 44).rotateX(Math.PI / 2).translate(0, 1.35, -0.42)); k.fine(() => { for (let r = 0; r < 6; r++) for (let i = 0, n = 34 + r * 9; i < n; i++) { const a = (i / n) * 6.2832 + r * 0.05, q = 0.62 + r * 0.15; k.at(0, 1.35, -0.38 + (5 - r) * 0.015, 0, () => k.box('gold', r % 2 ? G : dim(G, 1.15), 0.045, 0.15, 0.03, Math.sin(a) * q, Math.cos(a) * q - 0.075, 0, { rz: (-a * 180) / Math.PI })); } k.add('gold', dim(G, 1.2), new THREE.TorusGeometry(1.45, 0.05, 6, 48).translate(0, 1.35, -0.4)); });
      for (let i = 0; i < 20; i++) for (const s of [-1, 1]) { const a = 0.35 + (i / 19) * 2.2, R = 0.72 + (i % 3) * 0.15, x = Math.sin(a) * s, y = Math.cos(a), f = 0.12 + (i % 2) * 0.18; k.tube('gold', G, [[s * 0.16, 1.14, 0], [x * R * 0.55 + s * 0.05, 1.1 + y * R * 0.45, f * 0.6], [x * R, 1.2 + y * R, f]], 0.03, 5); k.ball('gold', G, 0.045, x * R * 1.03, 1.2 + y * R * 1.03, f, 1.3, 6); }
      for (const [n, y, r] of [[5, 1.9, 0.13], [4, 2.06, 0.1], [1, 2.22, 0]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * 6.28; k.ball('gold', G, 0.085, Math.sin(a) * r, y, Math.cos(a) * r, 1.2, 9); } }); }, h / 3.2);
}
/** Tượng Di Lặc cười, bụng phệ, ngồi co một chân. */
export function diLac(k: Kit, h: number, c = 0xf0eee6, mat: Mat = 'smooth') {
  k.at(0, 0, 0, 0, () => { const b = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, col = c, m = mat) => k.add(m, col, new THREE.SphereGeometry(r, 26, 18).scale(sx, sy, sz).translate(x, y, z));
    A.lotusBase(k, 0.78, 0.16, c, mat); k.at(0, 0.14, 0, 0, () => {
      b(0.42, 0, 0.4, 0.05, 1.1, 0.92, 0.95); b(0.36, 0, 0.7, -0.02, 1.12, 0.78, 0.78); for (const s of [-1, 1]) { b(0.13, s * 0.16, 0.77, 0.21, 1.15, 0.8, 0.6); b(0.16, s * 0.38, 0.84, -0.02, 1, 1, 0.95); }
      b(0.12, 0, 1, 0.02, 1.3, 0.8, 1.1); b(0.215, 0, 1.2, 0.05, 1, 1.02, 0.98); for (const s of [-1, 1]) { b(0.09, s * 0.11, 1.13, 0.2, 1, 0.85, 0.8); b(0.05, s * 0.215, 1.12, 0.03, 0.5, 2.1, 0.9); b(0.03, s * 0.08, 1.24, 0.245, 1.5, 0.35, 0.5, 0x4a4238); } b(0.04, 0, 1.18, 0.265, 1.1, 0.9, 0.9); k.tube('smooth', 0x8a3a2c, [[-0.09, 1.09, 0.245], [-0.045, 1.05, 0.275], [0, 1.04, 0.283], [0.045, 1.05, 0.275], [0.09, 1.09, 0.245]], 0.013, 5); b(0.02, 0, 0.39, 0.45, 1, 1, 0.6, dim(c, 0.6));
      k.tube(mat, c, [[0.44, 0.84, 0], [0.62, 0.6, 0.12], [0.52, 0.42, 0.34]], 0.105, 10); b(0.1, 0.5, 0.38, 0.4, 1, 0.8, 1.2); k.tube(mat, c, [[-0.44, 0.84, 0], [-0.62, 0.58, 0.16], [-0.42, 0.42, 0.44]], 0.105, 10); b(0.1, -0.36, 0.4, 0.5, 1.1, 0.8, 1);
      k.tube(mat, c, [[0.24, 0.2, 0.1], [0.58, 0.28, 0.34], [0.5, 0.5, 0.42], [0.42, 0.14, 0.62]], 0.14, 10); b(0.12, 0.4, 0.07, 0.72, 0.9, 0.6, 1.5); k.tube(mat, c, [[-0.24, 0.16, 0.1], [-0.62, 0.14, 0.34], [-0.36, 0.1, 0.66], [0.05, 0.08, 0.7]], 0.14, 10); b(0.12, 0.12, 0.07, 0.72, 1.5, 0.6, 0.9);
      k.fine(() => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.tube(mat, dim(c, 0.9), [[s * (0.5 - i * 0.035), 0.86 - i * 0.02, -0.06 + i * 0.05], [s * (0.5 - i * 0.02), 0.6, 0.18 + i * 0.045], [s * (0.44 - i * 0.03), 0.28, 0.36 + i * 0.035]], 0.014, 4); for (let i = 0; i < 17; i++) { const a = -1.5 + (i / 16) * 3; b(0.026, Math.sin(a) * 0.27, 0.93 - Math.cos(a) * 0.24, 0.14 + Math.cos(a) * 0.2, 1, 1, 1, 0x7a4a24); } }); }); }, h / 1.6);
}
/** Cối kinh Cửu phẩm liên hoa: chín tầng sen lục giác quay quanh trục, mỗi mặt mỗi tầng có tượng Phật. */
export function cuuPham(k: Kit, h: number, r = 1.24) {
  const t = h / 9.8; k.cyl('stone', 0x8f8a7c, r * 1.25, r * 1.35, 0.25, 0, 0, 0, 6); k.post(0, 0, r * 1.3, h); k.cyl('wood', 0x4a2a1a, 0.14, 0.14, h + 0.6, 0, 0.2, 0, 12);
  for (let i = 0; i < 9; i++) { const q = r * (1 - i * 0.045), y = 0.25 + i * t; k.cyl('smooth', i % 2 ? 0x8a2a1a : 0x9a3a22, q * 0.98, q * 0.9, t * 0.3, 0, y, 0, 6); k.cyl('wood', 0x6a2418, q * 0.62, q * 0.62, t * 0.72, 0, y + t * 0.3, 0, 6); k.fine(() => { for (const [e, sc] of [[0, 1], [15, 0.94]]) k.ring(24, q * 0.93 * sc, () => k.add('smooth', e ? 0xc8783a : 0xb0452a, new THREE.SphereGeometry(0.1, 7, 5).scale(1, 1.6, 0.45).translate(0, y + t * 0.24, 0)), e); k.ring(6, q * 0.72, () => { for (const x of [-0.3, 0, 0.3]) k.at(x * q, y + t * 0.32, x ? -0.02 : 0.04, 0, () => phatNho(k, t * (x ? 0.55 : 0.64))); }, 30); k.ring(6, q * 0.93, () => k.cyl('gold', C.gold, 0.02, 0.02, t * 0.7, 0, y + t * 0.3, 0, 5)); }); }
  k.lathe('gold', C.gold, [[0.3, 0], [0.36, 0.12], [0.12, 0.3], [0.2, 0.42], [0, 0.75]], 14, 0, 0.25 + 9 * t, 0);
}
/** Phật điện nhiều cấp: Tam Thế trên cao, Di Đà tam tôn, Cửu Long và hương án. Gốc toạ độ là mặt trước bệ, bệ lùi về -z. */
export function phatDien(k: Kit, w: number, o: { chinh?: (k: Kit) => void; cao?: number; it?: boolean; mat?: Mat; color?: number } = {}) {
  const s = o.cao ?? 1.5, G = o.color ?? 0xc08e34, m = o.mat ?? 'gold', st = 0.62, step = [0.8, 0.8 + st, 0.8 + st * 2], dz = 1.15;
  step.forEach((y, i) => { k.box('wood', i % 2 ? 0x6d1a12 : 0x7a2014, w, y, dz + 0.02, 0, 0, -dz * (i + 0.5)); k.box('gold', 0xb08434, w + 0.06, 0.08, dz + 0.08, 0, y - 0.08, -dz * (i + 0.5)); k.fine(() => D.frieze(k, 'wood', 0xa8762c, w * 0.96, 0.22, y - 0.28, -dz * i + 0.02)); }); k.solid(w, dz * 3, 4, 0, -dz * 1.5);
  k.fine(() => {
    for (const x of o.it ? [0] : [-1, 0, 1]) k.at(x * w * 0.31, step[2], -dz * 2.5, 0, () => A.buddha(k, s, G, m));
    if (o.chinh) k.at(0, step[1], -dz * 1.4, 0, () => o.chinh!(k)); else { k.at(0, step[1], -dz * 1.5, 0, () => A.buddha(k, s * 1.05, dim(G, 1.12), m)); for (const q of [-1, 1]) k.at(q * w * 0.24, step[1], -dz * 1.5, 0, () => k.figure('person', 'quan-am', s, { pose: q > 0 ? 'sinh' : 'hold', mat: m, color: G })); }
    k.at(0, step[0], -dz * 0.55, 0, () => { k.figure('person', 'be', 0.42, { pose: 'wave', mat: m, color: G }); for (let i = 0; i < 9; i++) { const a = -1.4 + (i / 8) * 2.8; D.dragon(k, [[Math.sin(a) * 0.5, 0, -0.1], [Math.sin(a) * 0.56, 0.35, -0.16], [Math.sin(a) * 0.46, 0.4 + Math.cos(a) * 0.35, -0.05], [Math.sin(a) * 0.32, 0.38 + Math.cos(a) * 0.32, 0.1]], 0.028, { mat: 'gold', color: G, legs: false }); } });
    for (const q of [-1, 1]) for (const x of [0.2, 0.33, 0.44]) k.at(q * w * x, step[0], -dz * 0.5, 0, () => { k.lathe('smooth', 0xe8e4d8, [[0.07, 0], [0.12, 0.14], [0.06, 0.3], [0.09, 0.36]], 10); k.ball('smooth', x > 0.4 ? 0xd85a7a : 0xe8c040, 0.13, 0, 0.48, 0, 0.9, 7); });
    for (const q of [-1, 1]) { k.cyl('glow', 0xffb45a, 0.035, 0.04, 0.3, q * w * 0.12, step[0], -0.2, 8); k.box('gold', 0xb08434, 0.06, 2.6, 0.1, q * w * 0.5, step[2], -dz * 3 + 0.1); }
  });
  k.box('gold', 0xa87a2c, w * 1.02, 2.4, 0.08, 0, step[2], -dz * 3 + 0.04); k.at(0, 0, 0.9, 0, () => { k.box('wood', 0x8a1f14, Math.min(2.4, w * 0.45), 1.1, 0.7); k.box('gold', 0xb98a3a, Math.min(2.5, w * 0.47), 0.09, 0.76, 0, 1.06, 0); k.solid(Math.min(2.4, w * 0.45), 0.8, 1.4); k.lathe('metal', C.bronze, [[0, 0], [0.16, 0], [0.24, 0.16], [0.17, 0.28], [0.22, 0.32]], 14, 0, 1.15, 0); k.fine(() => D.offerings(k, Math.min(2.2, w * 0.42), 1.15, 0)); }); k.lamp(0, 2.6, 0.6, 0xffa84a, 1.5);
}
/** Mảng khảm sành: mảnh gốm nhiều màu xếp thành hoa dây trên mặt phẳng z. */
export function khamSanh(k: Kit, w: number, h: number, x: number, y: number, z: number, v = 0) {
  const P = [0x2f6a9a, 0xe8e2d0, 0x3f8a5c, 0xd8a83a, 0xb8432e, 0x6aa0b8]; k.fine(() => { const n = Math.max(1, Math.round(w / 0.5)), m = Math.max(1, Math.round(h / 0.5)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const X = x + ((i + 0.5) / n - 0.5) * w, Y = y + ((j + 0.5) / m) * h, c = P[(i * 3 + j * 5 + v) % 6]; for (let q = 0; q < 6; q++) { const a = q * 1.047 + (i + j) * 0.3; k.box('smooth', c, 0.09, 0.09, 0.03, X + Math.sin(a) * 0.13, Y + Math.cos(a) * 0.13 - 0.045, z, { rz: q * 60 + 20 }); } k.box('smooth', P[(i + j + 3 + v) % 6], 0.09, 0.09, 0.05, X, Y - 0.045, z, { rz: 45 }); k.box('smooth', 0x3f8a5c, 0.05, 0.2, 0.025, X + 0.22, Y - 0.1, z, { rz: (i + j) % 2 ? 40 : -40 }); } });
}

/** Sân trước chính điện: lư hương trên trục, đèn đá, bonsai, ghế đá và cây hai bên (rộng w, sâu d). */
export function sanTruoc(k: Kit, w: number, d: number, c: Plant = 'frangipani') {
  A.incense(k, 0, 0, 1.15); for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) { const z = (i / 2 - 0.5) * d; k.at(q * w * 0.3, 0, z, 0, () => { if (i === 1) { A.stoneLamp(k, 0, 0); } else { k.box('stone', C.stone, 1.1, 0.5, 0.8); k.post(0, 0, 0.6, 1.4); k.at(0, 0.5, 0, 0, () => k.fine(() => D.bonsai(k, 1.05, i + (q > 0 ? 2 : 0)))); } }); } k.at(q * w * 0.4, 0, 0, q * 90, () => { k.box('stone', 0xb8b4a8, 1.8, 0.1, 0.5, 0, 0.42, 0); for (const e of [-1, 1]) k.box('stone', C.stone, 0.2, 0.42, 0.42, e * 0.6, 0, 0); k.solid(1.8, 0.5, 0.5); }); for (const e of [-1, 1]) { const p = k.world(q * w * 0.46, 0, e * d * 0.46); k.at(q * w * 0.46, 0, e * d * 0.46, 0, () => { k.cyl('stone', 0xb0aca0, 1.1, 1.15, 0.34, 0, -0.04, 0, 20); k.cyl('rock', 0x6a4a30, 0.98, 0.98, 0.06, 0, 0.28, 0, 18); k.post(0, 0, 1.1, 1.5); }); k.later.push(() => k.tree(c, p[0], p[2], 0.95)); } }
}
