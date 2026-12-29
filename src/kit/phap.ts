import { C, type Kit, type Mat } from './kit.ts';
import * as A from './arch.ts';
import * as D from './detail.ts';
import * as N from './noi.ts';

/** Bộ phận kiến trúc thời Pháp thuộc: mặt tiền nhiều tầng trổ cửa thật, gờ chỉ, trán tường, mái dốc hai lớp. */
type XY = [number, number];
const hai = [-1, 1] as const;
const DEN = 0x3f474d;

export interface MatO {
  /** Số ô cửa, bề rộng và chiều cao ô (chiều cao tính theo phần của tầng). */
  n: number; lw?: number; lh?: number; vom?: boolean | boolean[];
  /** Ô là cửa đi ở tầng trệt; ô của tầng trên là cửa ra ban công. */
  cua?: number[]; cuaW?: number;
  /** Tầng có ban công chạy dài, tầng có trán cửa sổ. */
  lan?: number[]; tran?: ('tam' | 'cung' | null)[];
  chop?: number; tru?: 0 | 1 | 2; go?: boolean; bang?: number;
}
export interface KhoiO extends MatO { c?: number; tr?: number; t?: number; ben?: Partial<MatO> | null; sau?: Partial<MatO> | null; mai?: 'hai' | 'chop' | 'san' | 'khong'; maiC?: number; maiH?: number; cuaMai?: number; trong?: N.LongOpt; be?: number; lot?: number; bac?: number }

/** Trang trí quanh ô trổ, gờ tầng và trụ ốp của một mặt tường (tường do `N.vach` dựng). */
function trang(k: Kit, len: number, h: number, f: number, z: number, o: MatO, tr: number, los: (N.Lo & { cua: boolean; tang: number })[]) {
  const fh = h / f;
  for (const l of los) {
    const v = l.vom ? N.vong(l.w, l.h) : ([[-l.w / 2, 0], [l.w / 2, 0], [l.w / 2, l.h], [-l.w / 2, l.h]] as XY[]), y = l.y ?? 0, loai = o.tran?.[l.tang] ?? null;
    k.slab('plaster', tr, v.map(([a, b]): XY => [a * (1 + 0.36 / l.w), b <= 0 ? 0 : b + 0.17]), 0.1, l.x, y, z + 0.03, [v.map(([a, b]): XY => [a * 0.99, Math.max(0.004, b * 0.995)])]);
    if (loai === 'tam') k.slab('plaster', tr, [[-l.w * 0.78, 0], [l.w * 0.78, 0], [0, l.w * 0.42]], 0.34, l.x, y + l.h + 0.28, z + 0.08);
    if (loai === 'cung') k.slab('plaster', tr, [[-l.w * 0.78, 0], [l.w * 0.78, 0], ...Array.from({ length: 7 }, (_, i): XY => { const a = 0.35 + (i / 6) * 2.44; return [Math.cos(a) * l.w * 0.8, (Math.sin(a) - 0.34) * l.w * 0.55]; })], 0.34, l.x, y + l.h + 0.28, z + 0.08);
    k.fine(() => {
      if (loai) k.box('plaster', tr, l.w * 1.6, 0.12, 0.4, l.x, y + l.h + 0.18, z + 0.08); k.slab('plaster', tr, [[-0.1, 0], [0.1, 0], [0.16, 0.42], [-0.16, 0.42]], 0.26, l.x, y + l.h - 0.12, z + 0.06);
      if (!l.cua) { k.box('plaster', tr, l.w + 0.5, 0.12, 0.36, l.x, y - 0.12, z + 0.06); for (const s of hai) k.box('plaster', tr, 0.14, 0.24, 0.24, l.x + s * l.w * 0.42, y - 0.36, z + 0.04); }
      const g = 0xe6e0d0, hh = l.vom ? l.h - l.w / 2 : l.h; if (!l.cua) { for (const q of [0, 0.5, 1]) k.box('wood', g, l.w, 0.055, 0.05, l.x, y + hh * q - (q ? 0.03 : 0), z - 0.14); for (const s of [-1, 0, 1]) k.box('wood', g, 0.06, hh, 0.05, l.x + s * (l.w / 2 - 0.03), y, z - 0.14); if (l.vom) for (const a of [-40, 0, 40]) k.box('wood', g, 0.045, l.w * 0.46, 0.05, l.x, y + hh, z - 0.14, { rz: a }); }
    });
    if (o.chop && !l.cua) for (const s of hai) { const hh = l.vom ? l.h - l.w * 0.28 : l.h; D.louvre(k, o.chop, l.w * 0.46, hh, l.x + s * l.w * 0.8, y, z + 0.08, 14); k.fine(() => D.frame(k, 'wood', o.chop!, l.w * 0.48, hh, l.x + s * l.w * 0.8, y, z + 0.12, 0.05, 0.05)); }
    if (o.chop && l.cua) for (const s of hai) k.at(l.x + s * (l.w / 2), y, z + 0.04, s * 74, () => k.box('wood', o.chop!, l.w * 0.46, l.vom ? l.h - l.w * 0.4 : l.h - 0.05, 0.05, s * l.w * 0.23, 0.02, 0));
  }
  if (o.go !== false) for (let i = 1; i < f; i++) { k.box('plaster', tr, len + 0.2, 0.3, 0.26, 0, fh * i - 0.12, z + 0.04); k.fine(() => k.box('plaster', tr, len + 0.3, 0.08, 0.4, 0, fh * i + 0.14, z + 0.06)); }
  if (o.tru !== 0) for (let j = 0; j <= o.n; j++) { const e = (j / o.n - 0.5) * (len - 0.5); for (const s of o.tru === 2 && j && j < o.n ? [-0.3, 0.3] : [0]) { k.box('plaster', tr, 0.4, h - 0.5, 0.16, e + s, 0, z + 0.05); k.fine(() => { for (let i = 0; i < f; i++) { k.box('plaster', tr, 0.52, 0.14, 0.26, e + s, fh * (i + 1) - 0.42, z + 0.06); k.box('plaster', tr, 0.5, 0.36, 0.24, e + s, fh * i + (i ? 0.2 : 0), z + 0.06); } }); } }
  // diềm mái: gờ nhô, hàng con đỉa
  k.box('plaster', tr, len + 0.3, 0.5, 0.28, 0, h - 0.5, z + 0.03); k.box('plaster', tr, len + 1, 0.2, 0.8, 0, h - 0.02, z + 0.15); k.fine(() => { const q = Math.round(len / 0.46); for (let j = 0; j < q; j++) k.box('plaster', tr, 0.2, 0.2, 0.36, ((j + 0.5) / q - 0.5) * len, h - 0.22, z + 0.2); });
  if (o.bang) k.fine(() => { for (let y = 0.35; y < fh * 0.94; y += 0.5) { let a = -len / 2; for (const l of [...los.filter((q) => !q.tang)].sort((p, q) => p.x - q.x)) { const b = l.x - l.w / 2 - 0.2; if (b - a > 0.1 && y > (l.y ?? 0) - 0.1 && y < (l.y ?? 0) + l.h) { k.box('plaster', o.bang!, b - a, 0.07, 0.05, (a + b) / 2, y, z + 0.02); a = l.x + l.w / 2 + 0.2; } } if (len / 2 - a > 0.1) k.box('plaster', o.bang!, len / 2 - a, 0.07, 0.05, (a + len / 2) / 2, y, z + 0.02); } });
}
/** Các ô trổ của một mặt. */
export function lo(len: number, h: number, f: number, o: MatO) {
  const fh = h / f, s = len / o.n, w = o.lw ?? Math.min(1.5, s * 0.46), out: (N.Lo & { cua: boolean; tang: number })[] = [];
  for (let i = 0; i < f; i++) for (let j = 0; j < o.n; j++) { const cua = i === 0 && !!o.cua?.includes(j), bc = i > 0 && !!o.lan?.includes(i); const v = Array.isArray(o.vom) ? o.vom[i] : o.vom !== false; out.push({ x: (j - (o.n - 1) / 2) * s, w: cua ? o.cuaW ?? Math.max(1.5, w) : w, h: fh * (cua ? 0.72 : bc ? 0.7 : o.lh ?? 0.56), y: cua ? 0 : fh * i + (bc ? 0.08 : fh * 0.19), vom: v ? 'tron' : undefined, cua, tang: i }); }
  return out;
}
/** Khối nhà rỗng kiểu Pháp: bốn mặt trổ cửa, sàn và cầu thang bên trong, mái. Gốc là tâm khối, mặt trước +z. */
export function khoi(k: Kit, w: number, h: number, d: number, f: number, o: KhoiO) {
  const c = o.c ?? 0xf0d890, tr = o.tr ?? 0xfaf2dc, T = o.t ?? 0.4, be = o.be ?? 0.3;
  k.box('stone', C.stone, w + 0.5, 1 + be, d + 0.5, 0, -1, 0); k.at(0, be, 0, 0, () => {
    N.longNha(k, w, h, d, o.trong?.tang ?? f, { b: 0.04, bays: o.n, kieu: 'dinh', ten: 'Bên trong', ...o.trong });
    const m = Math.max(1, Math.round((o.n * d) / w)), ph = (len: number, z: number, q: MatO, front: boolean) => { const L = lo(len, h, f, q); N.vach(k, front ? len : len - T * 2, h, T, 'plaster', c, L, { z: z - T / 2, lot: [o.lot ?? 0xf6ecdc, -1] }); trang(k, len, h, f, z, q, tr, L); };
    const goc: MatO = { n: o.n, lw: o.lw, lh: o.lh, vom: o.vom, chop: o.chop, tru: o.tru, go: o.go, tran: o.tran, bang: o.bang };
    ph(w, d / 2, { ...goc, cua: o.cua ?? [Math.floor(o.n / 2)], cuaW: o.cuaW, lan: o.lan }, true); k.at(0, 0, 0, 180, () => ph(w, d / 2, { ...goc, tran: [], ...o.sau }, true)); if (o.ben !== null) for (const r of [90, -90]) k.at(0, 0, 0, r, () => ph(d, w / 2, { ...goc, tran: [], n: m, ...o.ben }, false)); else for (const r of [90, -90]) k.at(0, 0, 0, r, () => N.vach(k, d - T * 2, h, T, 'plaster', c, [], { z: w / 2 - T / 2, lot: [o.lot ?? 0xf6ecdc, -1] }));
    for (const i of o.lan ?? []) banCong(k, w * 0.96, 1.2, (h / f) * i, d / 2, tr);
    k.solid(w, d, 0.2, 0, 0, h); k.at(0, h + 0.18, 0, 0, () => { if (o.mai === 'san') { k.box('stone', 0xb8b0a0, w, 0.1, d); lanMai(k, w + 0.4, d + 0.4, tr); } else if (o.mai === 'hai') maiHai(k, w + 0.5, d + 0.5, o.maiH ?? 3, o.maiC ?? DEN, o.cuaMai ?? 0, tr); else if (o.mai !== 'khong') A.roof(k, w + 1.2, d + 1.2, o.maiH ?? d * 0.3, { color: o.maiC ?? C.tile, lift: 0, orn: 'none', sag: 0, ridge: Math.max(0.02, 1 - d / w) }); });
  }); const nb = o.bac ?? 1; if (be > 0.1) for (const j of o.cua ?? [Math.floor(o.n / 2)]) k.at((j - (o.n - 1) / 2) * (w / o.n), 0, d / 2, 0, () => { if (nb) k.stairs(Math.max(2.2, o.cuaW ?? 0), be, 0.2, 0, C.stone); });
}
/** Ban công chạy dài: bản sàn, con sơn, lan can con tiện. */
export function banCong(k: Kit, w: number, d: number, y: number, z: number, c: number, sat?: number) {
  k.box('plaster', c, w, 0.22, d, 0, y - 0.2, z + d / 2); k.floor(w, d + 0.4, y + 0.03, y + 0.03, 0, z + d / 2 - 0.2); k.solid(w, d, 0.2, 0, z + d / 2, y - 0.22); k.solid(w, 0.15, 1, 0, z + d - 0.08, y); for (const s of hai) k.solid(0.15, d, 1, s * (w / 2 - 0.08), z + d / 2, y);
  if (sat !== undefined) { k.box('metal', sat, w, 0.06, 0.07, 0, y + 0.94, z + d - 0.08); k.fine(() => { for (let i = 0; i <= w / 0.16; i++) k.box('metal', sat, 0.025, 0.94, 0.025, -w / 2 + i * 0.16, y, z + d - 0.08); }); } else { k.fine(() => D.balusters(k, 'plaster', c, w - 0.3, 0, y, z + d - 0.12, 0.86)); k.box('plaster', c, w, 0.14, 0.22, 0, y + 0.78, z + d - 0.12); }
  k.fine(() => { for (let i = 0; i <= Math.round(w / 2.4); i++) { const x = (i / Math.round(w / 2.4) - 0.5) * (w - 0.4); k.slab('plaster', c, [[0, 0], [0, -0.7], [d * 0.8, 0]], 0.18, x, y - 0.2, z, [], { ry: -90 }); } });
}
/** Lan can quanh sân thượng, có trụ và bình đá. */
export function lanMai(k: Kit, w: number, d: number, c: number, binh = true) {
  for (const [L, z, r] of [[w, d / 2, 0], [w, d / 2, 180], [d, w / 2, 90], [d, w / 2, -90]] as const) k.at(0, 0, 0, r, () => { const n = Math.max(2, Math.round(L / 4)); k.box('plaster', c, L, 0.16, 0.3, 0, 0.84, z - 0.15); k.box('plaster', c, L, 0.2, 0.3, 0, 0, z - 0.15); for (let i = 0; i < n; i++) { const x = (i / n - 0.5) * L; k.box('plaster', c, 0.42, 1.1, 0.42, x + 0.2, 0, z - 0.2); if (binh && i % 2 === 0) k.fine(() => k.lathe('plaster', c, [[0.16, 1.1], [0.1, 1.2], [0.26, 1.45], [0.28, 1.6], [0.12, 1.72], [0.16, 1.8], [0, 1.95]], 12, x + 0.2, 0, z - 0.2)); } k.fine(() => D.balusters(k, 'plaster', c, L - 0.4, 0, 0.1, z - 0.15, 0.8)); });
}
/** Mái Mansard: lớp dưới dốc đứng có cửa sổ mái, lớp trên thoải. `cua` là số cửa mái mặt trước. */
export function maiHai(k: Kit, w: number, d: number, h: number, c: number, cua = 0, tr = 0xfaf2dc) {
  const u0 = h * 0.36, e = 0.42; for (const [L, D2, r] of [[w, d, 0], [w, d, 180], [d, w, 90], [d, w, -90]] as const) k.at(0, 0, 0, r, () => { k.sheet('tile', c, 1, 1, (u, v) => [(u - 0.5) * (L - u0 * 2 * v), h * 0.74 * v, D2 / 2 - u0 * v], [L, h]); });
  k.at(0, h * 0.74, 0, 0, () => A.roof(k, w - u0 * 2 + 0.3, d - u0 * 2 + 0.3, h * 0.3, { color: c, lift: 0, orn: 'none', sag: 0, ridge: Math.max(0.02, 1 - d / w) })); for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { const [L, q] = r % 180 ? [d, w] : [w, d]; k.box('metal', 0x5a6268, L - u0 * 2 + 0.3, 0.16, 0.2, 0, h * 0.74 - 0.05, q / 2 - u0); });
  if (cua) for (const r of [0, 180]) k.at(0, 0, 0, r, () => { for (let i = 0; i < cua; i++) k.at((i - (cua - 1) / 2) * (w / cua) * 0.94, 0.2, d / 2 - e, 0, () => { k.slab('plaster', tr, N.vong(1.5, h * 0.62), 0.2, 0, 0, 0.1, [N.vong(0.9, h * 0.5).map(([a, b]): XY => [a, b + 0.12])]); k.box('smooth', 0x3a444c, 1, h * 0.52, 0.06, 0, 0.1, -0.04); k.box('tile', c, 1.5, 0.12, 1.4, 0, h * 0.5, -0.6); for (const s of hai) k.box('plaster', tr, 0.1, h * 0.5, 1.2, s * 0.7, 0, -0.6); }); });
}
/** Trán tường tam giác có gờ và phù điêu. */
export function tranTam(k: Kit, w: number, h: number, c: number, tr: number, z = 0) { k.slab('plaster', c, [[-w / 2, 0], [w / 2, 0], [0, h]], 0.5, 0, 0, z); const a = (Math.atan2(h, w / 2) * 180) / Math.PI, L = Math.hypot(h, w / 2) + 0.3; for (const s of hai) k.box('plaster', tr, L, 0.26, 0.9, s * w * 0.25, h / 2 - 0.05, z + 0.1, { rz: -s * a }); k.box('plaster', tr, w + 0.5, 0.26, 0.9, 0, -0.2, z + 0.1); k.fine(() => { k.ball('plaster', tr, h * 0.2, 0, h * 0.38, z + 0.25, 1.1, 12); for (const s of hai) k.tube('plaster', tr, [[s * h * 0.2, h * 0.3, z + 0.3], [s * w * 0.15, h * 0.42, z + 0.3], [s * w * 0.24, h * 0.16, z + 0.3], [s * w * 0.32, h * 0.2, z + 0.3]], 0.1, 6); }); }
/** Trán cong uốn chữ S hai bên (baroque), gốc ở giữa chân. */
export function tranCong(k: Kit, w: number, h: number, c: number, tr: number, z = 0) { const p: XY[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14, x = -w / 2 + (w / 2) * t, y = h * (t < 0.55 ? 0.42 * (t / 0.55) ** 2.4 : 0.42 + 0.58 * Math.sin(((t - 0.55) / 0.45) * 1.57)); p.push([x, y + 0.2]); } const q: XY[] = [...p, ...p.slice(0, -1).reverse().map(([a, b]): XY => [-a, b])]; k.slab('plaster', c, [[w / 2, 0], ...[...q].reverse(), [-w / 2, 0]], 0.45, 0, 0, z); k.tube('plaster', tr, q.map(([a, b]) => [a, b, z + 0.12]), 0.16, 6); }
/** Vành tròn mặt đồng hồ hai kim. */
export function dongHo(k: Kit, r: number, x: number, y: number, z: number, tr = 0xfaf2dc) { k.cyl('plaster', tr, r * 1.25, r * 1.25, 0.2, x, y - 0.1, z, 28, { rx: 90 }); k.cyl('smooth', 0xfdfcf6, r, r, 0.08, x, y - 0.04, z + 0.12, 28, { rx: 90 }); k.box('metal', 0x1c1c1c, r * 0.1, r * 0.78, 0.04, x, y, z + 0.19, { rz: 0 }); k.box('metal', 0x1c1c1c, r * 0.6, r * 0.12, 0.04, x + r * 0.28, y - r * 0.04, z + 0.19); k.fine(() => { for (let i = 0; i < 12; i++) { const a = i * 0.5236; k.box('metal', 0x1c1c1c, r * 0.06, r * 0.18, 0.03, x + Math.sin(a) * r * 0.84, y + Math.cos(a) * r * 0.84 - r * 0.09, z + 0.18, {}); } }); }
/** Cột trụ thức Toscan hoặc Corinth. */
export function cot(k: Kit, h: number, r: number, c: number, o: { la?: boolean; mat?: Mat; ranh?: boolean } = {}) {
  const m = o.mat ?? 'plaster'; k.box(m, c, r * 2.8, r * 0.5, r * 2.8); k.lathe(m, c, [[r * 1.32, r * 0.5], [r * 1.38, r * 0.76], [r * 1.05, r], [r, r * 1.25], [r * 0.97, h * 0.4], [r * 0.83, h - r * (o.la ? 2.8 : 1.4)], [r * 1, h - r * (o.la ? 2.7 : 1.3)], [r * 0.85, h - r * (o.la ? 2.5 : 1.1)], [r * (o.la ? 1.25 : 1.2), h - r * 0.45]], 20); k.box(m, c, r * 2.7, r * 0.45, r * 2.7, 0, h - r * 0.45, 0); k.post(0, 0, r * 1.2, h);
  k.fine(() => { if (o.la) for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const a = i * 0.7854 + j * 0.39, R = r * (0.95 + j * 0.12); k.sheet(m, c, 2, 4, (u, v) => { const e = R + v * v * r * 0.45, t = a + (u - 0.5) * 0.6 * (1 - v * 0.5); return [Math.sin(t) * e, h - r * (2.4 - j * 0.8) + v * r * 0.95 - v ** 4 * r * 0.2, Math.cos(t) * e]; }); } if (o.ranh) for (let i = 0; i < 14; i++) { const a = i * 0.4488; k.box(m, c, 0.035, h * 0.72, 0.035, Math.sin(a) * r * 0.96, h * 0.14, Math.cos(a) * r * 0.96); } });
}
/** Bồn hoa viền đá: hình chữ nhật, cỏ và hoa. */
export function bonHoa(k: Kit, x: number, z: number, w: number, d: number, hoa = true) { k.pave(x, z, w, d, hoa ? 'flower' : 'grass'); for (const s of hai) { k.box('stone', 0xb8b2a4, w + 0.4, 0.28, 0.25, x, 0, z + s * (d / 2 + 0.1)); k.box('stone', 0xb8b2a4, 0.25, 0.28, d, x + s * (w / 2 + 0.1), 0, z); } const n = Math.max(2, Math.round(w / 1.3)); for (let i = 0; i < n; i++) for (const s of hai) k.tree('hedge', x + ((i + 0.5) / n - 0.5) * w, z + s * (d / 2 - 0.5), 0.5); }
/** Cột đèn gang nhiều nhánh. */
export function denGang(k: Kit, x: number, z: number, nhanh = 3, h = 4.6) { k.at(x, 0, z, 0, () => { k.lathe('metal', 0x26302c, [[0.3, 0], [0.32, 0.3], [0.16, 0.7], [0.09, 1.1], [0.07, h]], 12); k.post(0, 0, 0.25, 4); for (let i = 0; i < nhanh; i++) k.at(0, h - 0.2, 0, (i * 360) / nhanh, () => { k.fine(() => k.tube('metal', 0x26302c, [[0, 0, 0], [0.4, -0.1, 0], [0.66, 0.2, 0], [0.66, 0.4, 0]], 0.03, 5)); k.ball('glow', 0xfff2d0, 0.2, 0.66, 0.58, 0, 1.1, 10); }); }); k.lamp(x, h, z, 0xffd9a0, 1.4, true); }
