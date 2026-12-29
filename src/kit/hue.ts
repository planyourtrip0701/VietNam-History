import * as THREE from 'three';
import { C, type Kit, type Mat } from './kit.ts';
import * as A from './arch.ts';
import * as D from './detail.ts';
import * as X from './chua.ts';

/** Cấu kiện kiến trúc cung đình Huế: cung điện trùng thiềm điệp ốc, cổ diêm pháp lam, nghi môn đồng, bi đình, trụ biểu, bửu thành, ngai vàng. */
type V3 = [number, number, number];
type XY = [number, number];
/** Hoàng lưu ly, thanh lưu ly, sơn son, gạch vồ, vôi vàng, đá thanh. */
export const HV = C.tileYellow, TL = 0x3f8a5c, SON = 0x8f2416, GACH = 0xa06a52, VOI = 0xd9b878, THANH = 0x8b8d8a, VANG = 0xd2a03a;
/** Bảng màu pháp lam và sành sứ. */
const PL = [0x2f6a9a, 0xe2c04a, 0x3f8f77, 0xc4523a, 0xe8e2d0, 0x5a8fb8];
/** Màu pháp lam đã phai theo thời gian, dùng cho ô hộc ngoài trời. */
const PHAI = [0x3a586a, 0xb0924c, 0x4b7263, 0x934a38, 0xc4bba0, 0x5c7a88];
const dim = (c: number, f: number) => new THREE.Color(c).multiplyScalar(f).getHex();
const hai = [-1, 1] as const;

// ------------------------------------------------------------------ hoa văn
/** Dải ô hộc pháp lam, đắp nổi: khung viền, nền màu, hoa lá ở giữa. Mặt quay về +z. */
export function oHoc(k: Kit, w: number, h: number, y: number, z: number, n = Math.max(2, Math.round(w / (h * 2.1))), v = 0, vien = VOI) {
  k.fine(() => {
    const g = w / n; for (let i = 0; i < n; i++) k.at((i + 0.5) * g - w / 2, y, z, 0, () => {
      const c = PHAI[(i + v) % 6], m = PHAI[(i + v + 4) % 6], a = g - 0.12, q = Math.min(h * 0.2, a * 0.15), Y = h / 2; k.box('smooth', c, a - 0.1, h - 0.14, 0.03, 0, 0.07, 0.01); D.frame(k, 'plaster', vien, a, h, 0, 0, 0.03, Math.min(0.08, h * 0.1), 0.05);
      for (let j = 0; j < 6; j++) k.box('smooth', m, q * 0.62, q * 0.9, 0.03, Math.sin(j * 1.047) * q * 0.62, Y - q * 0.45 + Math.cos(j * 1.047) * q * 0.62, 0.03, { rz: -j * 60 }); k.box('smooth', 0xc8a850, q * 0.6, q * 0.6, 0.05, 0, Y - q * 0.3, 0.035, { rz: 45 }); // hoa sáu cánh
      if (a > h * 1.3) for (const s of hai) for (let j = 0; j < 4; j++) { const x = s * (q * 1.7 + ((a / 2 - q * 2.2) * (j + 0.5)) / 4), e = Math.sin(j * 1.9 + i) * h * 0.12; k.box('smooth', j % 2 ? m : dim(PHAI[2], 1.15), q * 0.5, q * 0.28, 0.025, x, Y + e, 0.032, { rz: s * (j % 2 ? 35 : -30) }); } // dây lá uốn
    });
  });
}
/** Mảng khảm sành sứ: lọ hoa, cành lá, viền hồi văn trên nền màu. Mặt quay về +z, gốc ở giữa cạnh dưới. */
export function kham(k: Kit, w: number, h: number, v = 0) {
  k.fine(() => {
    const nen = [0x2f5f7a, 0xd9d2bc, 0x3f7a62, 0xb8963e, 0x8a3a2c][v % 5], hoa = PL[(v * 2 + 3) % 6], sang = v % 5 === 1;
    k.box('smooth', nen, w, h, 0.03, 0, 0, 0); D.frame(k, 'smooth', sang ? 0x2f6a9a : 0xe2c04a, w, h, 0, 0, 0.02, 0.07, 0.05);
    const n = Math.round(w / 0.17), m = Math.round(h / 0.17); for (let i = 0; i < n; i++) for (const y of [0.12, h - 0.18]) k.box('smooth', PL[i % 6], 0.08, 0.07, 0.03, ((i + 0.5) / n - 0.5) * (w - 0.2), y, 0.025, { rz: (i % 3) * 30 }); for (let j = 1; j < m - 1; j++) for (const s of hai) k.box('smooth', PL[(j + 2) % 6], 0.07, 0.08, 0.03, s * (w / 2 - 0.13), (j / m) * h, 0.025, { rz: (j % 3) * 30 });
    const q = Math.min(w * 0.2, h * 0.16), y0 = h * 0.16; k.lathe('smooth', sang ? 0x2f6a9a : 0xe8e2d0, [[q * 0.5, 0], [q * 0.62, q * 0.3], [q * 0.95, q * 0.95], [q * 0.8, q * 1.4], [q * 0.4, q * 1.75], [q * 0.55, q * 2]], 12, 0, y0, 0.02); // lọ nửa chìm trong tường
    const Y = y0 + q * 2, H = h * 0.84 - Y, nhanh = 5; for (let i = 0; i < nhanh; i++) { const a = (i / (nhanh - 1) - 0.5) * 1.5, L = H * (1 - Math.abs(a) * 0.35), ex = Math.min(w * 0.36, L * 0.8) * Math.sin(a) * 1.2, ey = Y + L * Math.cos(a * 0.8); k.beam('smooth', 0x4a5a3a, [0, Y - 0.05, 0.04], [ex, ey, 0.04], 0.03); for (let j = 1; j < 4; j++) { const t = j / 4; for (const s of hai) k.box('smooth', 0x5a9a5a, 0.05, 0.13, 0.02, ex * t + s * 0.07, Y + (ey - Y) * t - 0.05, 0.05, { rz: -s * 50 }); } for (let j = 0; j < 6; j++) { const b = j * 1.047; k.box('smooth', hoa, 0.09, 0.09, 0.03, ex + Math.sin(b) * 0.09, ey + Math.cos(b) * 0.09 - 0.045, 0.055, { rz: j * 60 + 20 }); } k.box('smooth', 0xf0d060, 0.08, 0.08, 0.05, ex, ey - 0.04, 0.06, { rz: 45 }); }
  });
}
/** Rồng thếp vàng vẽ quấn thân cột sơn son: một dải thân lượn, vảy lưng và cụm mây. */
function rongCot(k: Kit, x: number, z: number, h: number, r: number) {
  const p = Array.from({ length: 8 }, (_, i): V3 => { const a = i * 1.35, q = r * 1.02; return [x + Math.sin(a) * q, h * (0.16 + i * 0.085), z + Math.cos(a) * q]; });
  k.tube('gold', VANG, p, r * 0.17, 4); k.box('gold', VANG, r * 0.7, r * 0.8, r * 0.7, p[7][0], p[7][1], p[7][2]);
  for (let i = 0; i < 5; i++) { const a = i * 2.4 + 0.6; k.box('gold', dim(VANG, 0.9), r * 0.6, r * 0.28, r * 0.16, x + Math.sin(a) * r, h * (0.13 + i * 0.15), z + Math.cos(a) * r, { ry: a * 57.3 }); }
  for (const y of [0.08, 0.9]) k.cyl('gold', dim(VANG, 0.95), r * 1.03, r * 1.03, 0.08, x, h * y, z, 12);
}

// ------------------------------------------------------------------ mái và cung điện
/** Mái chồng hai tầng kiểu Huế, giữa có cổ diêm chia ô hộc. Trả về cao độ đỉnh. */
export function maiChong(k: Kit, w: number, d: number, c: number, o: { orn?: 'dragon' | 'plain'; than?: number; up?: number; doc?: number } = {}) {
  const rh = d * (o.doc ?? 0.36), up = o.up ?? 0.95, W = w - d * 0.5, Q = d * 0.5, y = rh * 0.43, w2 = W + 1.5, d2 = Q + 1.5, r2 = d2 * 0.46, than = o.than ?? 0xb8482c;
  A.roof(k, w, d, rh, { color: c, orn: 'plain', ridge: Math.max(0.2, 1 - d / w), lift: 0.5, sag: 0.2 });
  k.box('plaster', than, W, up + 0.6, Q, 0, y - 0.35, 0);
  for (const r of [0, 90, 180, 270]) k.at(0, y, 0, r, () => { const a = r % 180 ? Q : W, b = (r % 180 ? W : Q) / 2; k.box('plaster', VOI, a + 0.16, 0.12, 0.2, 0, up * 0.98, b); k.box('plaster', VOI, a + 0.16, 0.14, 0.2, 0, 0.08, b); oHoc(k, a - 0.1, up - 0.3, 0.26, b + 0.02, undefined, r / 90); });
  k.at(0, y + up, 0, 0, () => A.roof(k, w2, d2, r2, { color: c, orn: o.orn ?? 'dragon', ridge: Math.max(0.25, 1 - d2 / w2), lift: 0.45, sag: 0.2 }));
  return y + up + r2;
}
export interface CungOpt {
  bays?: number; d1?: number; d2?: number; h?: number; base?: number; roofC?: number; name?: string; wall?: number; col?: number;
  /** Cột vẽ rồng thếp vàng. */ rong?: boolean; /** Số gian giữa mở cửa. */ mo?: number; /** Gian có cửa sau. */ sau?: number[]; /** Ba lối bậc phía trước. */ steps3?: boolean; than?: number;
  in?: (k: Kit, g: number, z: number) => void;
}
/** Cung điện trùng thiềm điệp ốc: tiền điện và chính điện chung một nền, hai mái nối bằng trần thừa lưu. Gốc ở tâm nền, `in` nhận bề rộng gian và z tâm chính điện. */
export function cungDien(k: Kit, w: number, o: CungOpt = {}) {
  const bays = o.bays ?? 7, d1 = o.d1 ?? 9, d2 = o.d2 ?? 10, d = d1 + d2, h = o.h ?? 3.3, base = o.base ?? 0.9, c = o.roofC ?? HV, col = o.col ?? SON, gap = (w - 1.4) / bays, zj = d / 2 - d1, z1 = d / 2 - d1 / 2, z2 = -d / 2 + d2 / 2, wall = o.wall ?? 0xb8543a, mo = o.mo ?? 1, e = h - 0.3;
  A.plinth(k, w, d, base, { steps: gap - 0.3, color: THANH });
  for (const s of o.steps3 ? hai : []) k.stairs(gap - 0.5, base, d / 2, s * gap * Math.floor(bays / 2 - 0.5), THANH);
  for (const i of o.sau ?? []) k.at((i - (bays - 1) / 2) * gap, 0, -d / 2, 180, () => k.stairs(gap - 0.8, base, 0, 0, THANH));
  k.fine(() => { const L = base * 1.9; for (const x of o.steps3 ? [-0.5, 0.5, Math.floor(bays / 2 - 0.5) - 0.5, Math.floor(bays / 2 - 0.5) + 0.5, 0.5 - Math.floor(bays / 2 - 0.5), -0.5 - Math.floor(bays / 2 - 0.5)] : [-0.5, 0.5]) D.dragon(k, Array.from({ length: 7 }, (_, i): V3 => [x * gap + Math.sin(i * 1.8) * 0.06, base * (0.95 - i * 0.12) + 0.12 + Math.cos(i * 2) * 0.05 + (i === 6 ? 0.25 : 0), d / 2 + 0.1 + (i / 6) * L * 0.95]), 0.15, { mat: 'stone', color: 0xaeb0ac }); });
  const rows = [d / 2 - 0.6, d / 2 - 2.4, (d / 2 - 2.4 + zj + 0.2) / 2, zj + 0.2, zj - d2 * 0.27, zj - d2 * 0.56, -d / 2 + 2.1, -d / 2 + 0.6];
  const top = (z: number) => { const f = z > zj, D0 = (f ? d1 : d2) + 1.6, v = Math.max(0.06, 1 - Math.abs(z - (f ? z1 : z2)) / (D0 / 2)); return e + D0 * 0.36 * Math.min(0.9, v) * 0.84 - 0.3; };
  k.at(0, base, 0, 0, () => {
    k.box('brick', 0x9a6246, w - 0.5, 0.03, d - 0.5);
    for (let i = 0; i <= bays; i++) for (const [j, z] of rows.entries()) { const x = -w / 2 + 0.7 + i * gap, H = top(z), r = j === 0 || j === 7 ? 0.16 : 0.2; k.cyl('stone', 0xb0aea4, r * 1.5, r * 1.75, 0.16, x, 0, z, 10); k.cyl('wood', col, r * 0.92, r, H, x, 0.05, z, 12); k.post(x, z, r, H); if (o.rong && j < 7 && i > 0 && i < bays) k.fine(() => rongCot(k, x, z, j ? Math.min(H, 4.6) : H, r)); }
    // tường hồi, tường hậu và cửa bảng khoa
    const zb = rows[7], zf = rows[1]; for (const s of hai) { const x = s * (w / 2 - 0.7); k.box('plaster', wall, 0.36, h - 0.1, zf - zb, x, 0, (zf + zb) / 2); k.solid(0.44, zf - zb, h, x, (zf + zb) / 2); k.at(x + s * 0.2, 0, 0, s * 90, () => { k.box('plaster', dim(wall, 0.7), zf - zb, 0.4, 0.06, -s * (zf + zb) / 2); }); k.at(x, 0, (zf + zb) / 2, s * 90, () => { D.frame(k, 'plaster', VOI, zf - zb - 0.8, h - 1.2, 0, 0.6, 0.2, 0.09, 0.05); oHoc(k, zf - zb - 1.4, 0.7, h - 1.7, 0.19, 6, 2); }); }
    for (let i = 0; i < bays; i++) k.at((i - (bays - 1) / 2) * gap, 0, 0, 0, () => {
      const open = Math.abs(i - (bays - 1) / 2) < mo / 2, sau = o.sau?.includes(i);
      if (!open) { A.doors(k, gap - 0.4, h - 0.55, zf, 4, 0x8a3220); k.solid(gap, 0.3, h, 0, zf); } else k.fine(() => { for (const s of hai) for (const q of [0, 1]) k.box('wood', 0x8a3220, 0.06, h - 0.55, 0.85, s * (gap / 2 - 0.28 - q * 0.1), 0, zf - 0.5, { ry: s * 6 }); });
      if (sau) { for (const s of hai) { k.box('plaster', wall, 0.6, h - 0.1, 0.34, s * (gap / 2 - 0.3), 0, zb); k.solid(0.6, 0.4, h, s * (gap / 2 - 0.3), zb); } } else { k.box('plaster', wall, gap, h - 0.1, 0.34, 0, 0, zb); k.solid(gap, 0.4, h, 0, zb); }
      k.box('wood', dim(col, 0.85), gap, 0.24, 0.16, 0, h - 0.55, rows[0]); k.box('wood', dim(col, 0.85), gap, 0.3, 0.16, 0, h - 0.32, zf);
      k.fine(() => {
        D.frieze(k, 'gold', VANG, gap - 0.6, 0.2, h - 0.53, rows[0] + 0.09); for (const s of hai) k.slab('wood', dim(col, 1.15), [[0, 0], [0, -0.5], [0.09, -0.44], [0.2, -0.22], [0.46, -0.1], [0.66, 0]].map(([a, b]): XY => [-s * a, b]), 0.06, s * (gap / 2 - 0.16), h - 0.55, rows[0]);
        for (const [j, z] of rows.entries()) if (j > 1 && j < 7) { const H = Math.min(top(z) - 0.5, h + 0.9); k.box('wood', dim(col, 0.9), gap, 0.26, 0.14, 0, H, z); k.box('wood', dim(col, 0.9), gap, 0.14, 0.12, 0, H - 0.72, z); for (let q = 0; q < 5; q++) { const u = ((q + 0.5) / 5 - 0.5) * (gap - 0.5); k.box('wood', q % 2 ? 0x6d1a12 : 0x2f5f6a, gap / 5 - 0.16, 0.52, 0.05, u, H - 0.55, z); D.frame(k, 'gold', VANG, gap / 5 - 0.14, 0.54, u, H - 0.56, z + 0.03, 0.03, 0.03); for (let e = 0; e < 4; e++) { const X0 = u + (e - 1.5) * gap * 0.036, b = (e + q + i) % 3; k.box('gold', VANG, gap * 0.022, 0.018, 0.02, X0, H - 0.22, z + 0.035); k.box('gold', VANG, 0.018, 0.2, 0.02, X0 + (b - 1) * 0.02, H - 0.4, z + 0.035); k.box('gold', VANG, gap * 0.02, 0.018, 0.02, X0, H - 0.3 - b * 0.03, z + 0.035); } } }
      });
    });
    k.fine(() => { // vì kèo theo chiều sâu và trần thừa lưu giữa hai mái
      for (let i = 0; i <= bays; i++) { const x = -w / 2 + 0.7 + i * gap; for (let j = 0; j < 7; j++) { const a = rows[j], b = rows[j + 1]; k.beam('wood', dim(col, 0.95), [x, top(a) - 0.12, a], [x, top(b) - 0.12, b], 0.14, 0.26); k.box('wood', dim(col, 0.85), 0.13, 0.2, a - b, x, h - 0.5 + (j > 0 && j < 6 ? 0.5 : 0), (a + b) / 2); } }
      const n = bays * 2; for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * (w - 1.4); k.box('wood', i % 2 ? 0x2f5a62 : 0x7a2418, gap / 2 - 0.06, 0.05, 1.7, x, h - 0.05, zj); k.box('gold', VANG, 0.5, 0.02, 0.5, x, h - 0.08, zj, { ry: 45 }); }
    });
    if (o.name) { k.sign(o.name, Math.min(gap * 0.92, 3.6), 0.84, 0, h - 0.24, rows[0] + 0.32, { bg: '#7a1c12' }); k.fine(() => D.frame(k, 'gold', VANG, Math.min(gap * 0.92, 3.6) + 0.2, 1.04, 0, h - 0.34 - 0.42, rows[0] + 0.3, 0.1, 0.08)); }
    for (const s of hai) A.lantern(k, s * gap, h - 0.6, rows[0] - 0.8, 0.8);
    k.at(0, e, z1, 0, () => maiChong(k, w + 1.8, d1 + 1.6, c, { than: o.than })); k.at(0, e, z2, 0, () => maiChong(k, w + 1.8, d2 + 1.6, c, { than: o.than }));
    o.in?.(k, gap, z2);
  });
}
/** Ngai vàng trên bệ ba cấp, bửu tán chín rồng treo trên, hương án phía trước. Quay về +z. */
export function ngai(k: Kit, tan = 4.1) {
  for (let i = 0; i < 3; i++) { k.box('wood', [0x7a1c12, 0x8f2416, 0x7a1c12][i], 4.6 - i * 0.8, 0.24, 3.6 - i * 0.7, 0, i * 0.24, -0.3); k.box('gold', VANG, 4.62 - i * 0.8, 0.05, 3.62 - i * 0.7, 0, i * 0.24 + 0.19, -0.3); } k.solid(4.6, 3.6, 2.6, 0, -0.3);
  k.at(0, 0.72, -0.5, 0, () => { // ngai: chân quỳ, tay vịn đầu rồng, tựa lưng ba bậc
    k.box('gold', VANG, 1.1, 0.1, 0.86, 0, 0.5, 0); k.box('wood', 0x8f2416, 0.96, 0.06, 0.74, 0, 0.6, 0); for (const a of hai) for (const b of hai) k.box('gold', dim(VANG, 0.9), 0.14, 0.5, 0.14, a * 0.46, 0, b * 0.34); k.box('gold', dim(VANG, 0.85), 1.02, 0.18, 0.06, 0, 0.32, 0.38);
    k.box('gold', VANG, 0.82, 0.62, 0.07, 0, 0.62, -0.38); k.box('gold', dim(VANG, 1.1), 0.5, 0.3, 0.08, 0, 1.2, -0.38); for (const s of hai) k.tube('gold', VANG, [[s * 0.42, 1.3, -0.38], [s * 0.54, 1.12, -0.25], [s * 0.56, 0.96, 0.1], [s * 0.58, 1.02, 0.42], [s * 0.6, 1.16, 0.5]], 0.05, 6);
    k.fine(() => { D.dragon(k, [[-0.3, 0.75, -0.31], [0.1, 0.95, -0.3], [-0.12, 1.15, -0.3], [0.1, 1.4, -0.28]], 0.05, { mat: 'gold', color: 0xf0c850, legs: false }); for (const s of hai) D.dragon(k, [[s * 0.54, 0.7, -0.3], [s * 0.6, 0.85, 0], [s * 0.6, 0.95, 0.3], [s * 0.62, 1.15, 0.55]], 0.045, { mat: 'gold', color: 0xf0c850, legs: false }); });
  });
  k.at(0, tan, -0.4, 0, () => { // bửu tán pháp lam
    k.box('wood', 0x7a1c12, 3.8, 0.12, 3, 0, 0, 0); k.box('gold', VANG, 4, 0.14, 3.2, 0, 0.1, 0); for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { const a = r % 180 ? 3 : 3.8, b = r % 180 ? 1.9 : 1.5; k.box('gold', VANG, a, 0.1, 0.08, 0, -0.52, b); for (let i = 0, n = r % 180 ? 6 : 8; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * a; k.slab('smooth', PL[(i * 2 + r / 90) % 6], [[-a / n / 2 + 0.02, 0], [-a / n / 2 + 0.02, -0.34], [0, -0.52], [a / n / 2 - 0.02, -0.34], [a / n / 2 - 0.02, 0]], 0.05, x, 0, b); } k.fine(() => { oHoc(k, a, 0.4, -0.46, b + 0.04, r % 180 ? 3 : 5, r / 90, VANG); if (r !== 180) for (const s of hai) D.dragon(k, [[s * a * 0.48, 0.3, b], [s * a * 0.36, 0.5, b + 0.05], [s * a * 0.24, 0.3, b + 0.05], [s * a * 0.1, 0.52, b + 0.08]], 0.07, { mat: 'gold', color: 0xf0c850, legs: false }); }); });
    for (const a of hai) for (const b of hai) k.cyl('gold', VANG, 0.035, 0.035, 1.3, a * 1.8, 0.2, b * 1.4, 6);
  });
  k.at(0, 0, 2.3, 0, () => { k.box('wood', 0x8f2416, 2.4, 0.95, 0.8); k.box('gold', VANG, 2.6, 0.1, 0.95, 0, 0.95, 0); k.solid(2.6, 1, 1.2); k.fine(() => { D.frame(k, 'gold', VANG, 2.2, 0.8, 0, 0.08, 0.41, 0.06, 0.04); oHoc(k, 2, 0.5, 0.22, 0.4, 3, 1, VANG); }); k.lathe('metal', C.bronze, [[0.12, 0], [0.24, 0.12], [0.2, 0.3], [0.26, 0.36], [0.1, 0.5], [0, 0.7]], 14, 0, 1.05, 0); for (const s of hai) { k.lathe('smooth', 0x2f6a9a, [[0.1, 0], [0.18, 0.2], [0.08, 0.42], [0.14, 0.5]], 12, s * 0.8, 1.05, 0); } });
  k.lamp(0, 3, 2.6, 0xffb860, 1.6);
}
/** Khám thờ vua sơn son thếp vàng, án thờ và sập phía trước. */
export function khamTho(k: Kit, w: number, v = 0) {
  k.box('wood', 0x7a1c12, w, 0.8, 1.5, 0, 0, -0.6); k.solid(w, 2.9, 2.4, 0, 0.1); for (const s of hai) { k.box('gold', VANG, 0.14, 2, 0.14, s * (w / 2 - 0.12), 0.8, 0.05); k.box('wood', 0x7a1c12, 0.1, 2, 1.2, s * (w / 2 - 0.1), 0.8, -0.7); } k.box('wood', 0x7a1c12, w, 2, 0.1, 0, 0.8, -1.3); k.box('gold', VANG, w + 0.16, 0.36, 0.2, 0, 2.7, 0.05); k.box('wood', 0x7a1c12, w + 0.1, 0.12, 1.5, 0, 3.02, -0.6);
  k.box('gold', dim(VANG, 1.05), 0.42, 0.95, 0.1, 0, 1.1, -0.7); k.box('wood', 0x9a2a1a, 0.26, 0.66, 0.12, 0, 1.28, -0.69); k.box('gold', VANG, 0.7, 0.3, 0.4, 0, 0.8, -0.7); k.box('wood', 0x8f2416, w * 0.86, 0.92, 0.7, 0, 0, 1.15); k.box('gold', VANG, w * 0.92, 0.08, 0.8, 0, 0.92, 1.15);
  k.fine(() => { D.cuaVong(k, w - 0.3, 2.65, 0.1); oHoc(k, w * 0.8, 0.5, 0.2, 1.51, 3, v, VANG); oHoc(k, w - 0.1, 0.3, 2.73, 0.16, 4, v + 1, VANG); D.offerings(k, w * 0.66, 1, 1.15); for (const s of hai) D.dragon(k, [[s * (w / 2 - 0.1), 1, 0.16], [s * (w / 2 - 0.2), 1.4, 0.18], [s * (w / 2 - 0.04), 1.8, 0.18], [s * (w / 2 - 0.2), 2.3, 0.22]], 0.05, { mat: 'gold', color: 0xf0c850, legs: false }); });
}

// ------------------------------------------------------------------ cổng, nhà bia, trụ
export type Vom = [x: number, w: number, h: number];
/** Mảng tường dày `d` trổ nhiều cửa vòm (hoặc cửa vuông), có vật cản và vành vòm hai mặt. */
export function tuongVom(k: Kit, w: number, h: number, d: number, c: number, vs: Vom[], o: { mat?: Mat; vuong?: boolean; vanh?: number } = {}) {
  const m = o.mat ?? 'plaster', p: XY[] = [[-w / 2, 0]]; let x = -w / 2;
  for (const [a, b, e] of vs) { k.solid(a - b / 2 - x, d, h, (a - b / 2 + x) / 2); x = a + b / 2; const q: XY[] = o.vuong ? [[a - b / 2, 0], [a - b / 2, e], [a + b / 2, e], [a + b / 2, 0]] : [[a - b / 2, 0], ...Array.from({ length: 13 }, (_, i): XY => [a - Math.cos((i / 12) * Math.PI) * b / 2, e - b / 2 + Math.sin((i / 12) * Math.PI) * b / 2]), [a + b / 2, 0]]; p.push(...q); }
  k.solid(w / 2 - x, d, h, (w / 2 + x) / 2); p.push([w / 2, 0], [w / 2, h], [-w / 2, h]); k.slab(m, c, p, d);
  k.fine(() => { for (const r of [0, 180]) k.at(0, 0, 0, r, () => { for (const [a, b, e] of vs) k.at(r ? -a : a, 0, 0, 0, () => { if (o.vuong) D.frame(k, 'stone', o.vanh ?? THANH, b + 0.6, e + 0.3, 0, 0, d / 2 + 0.03, 0.3, 0.12); else D.archRing(k, m, o.vanh ?? dim(c, 0.78), A.archWin(b, e).slice(1), d / 2 + 0.01, 0.24); }); k.box(m, dim(c, 0.72), w + 0.02, 0.3, 0.02, 0, 0, d / 2 + 0.005); }); });
}
/** Cánh cửa gỗ sơn son khép kín, đinh đồng. */
const cuaDong = (k: Kit, x: number, w: number, h: number) => { k.solid(w, 0.4, h, x); for (const s of hai) k.box('wood', 0x8a2a1a, w / 2 - 0.04, h - 0.1, 0.14, x + s * w / 4, 0, 0); k.fine(() => { for (const r of [0, 180]) k.at(x, 0, 0, r, () => { for (const s of hai) { for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) k.ball('gold', VANG, 0.05, s * (w * 0.12 + i * w * 0.12), h * (0.15 + j * 0.17), 0.08, 1, 6); k.cyl('gold', VANG, 0.1, 0.1, 0.05, s * 0.18, h * 0.42, 0.09, 12, { rx: 90 }); } }); }); };
/** Cổng tam quan xây kiểu cung đình: thân vôi gạch, ba vòm, cổ lâu lợp ngói ống, ô hộc đắp nổi. */
export function cong(k: Kit, w: number, o: { h?: number; d?: number; name?: string; color?: number; roofC?: number; tang?: number; dong?: boolean; vom?: number } = {}) {
  const h = o.h ?? 4.6, d = o.d ?? 2.6, c = o.color ?? VOI, rc = o.roofC ?? HV, a = o.vom ?? w * 0.2, b = a * 0.76, x1 = w * 0.33, t = o.tang ?? 2, mw = w * 0.4;
  tuongVom(k, w, h, d, c, [[-x1, b, h * 0.6], [0, a, h * 0.74], [x1, b, h * 0.6]]); if (o.dong) cuaDong(k, 0, a, h * 0.6);
  for (const s of hai) { k.box('plaster', dim(c, 0.92), 0.4, h + 0.3, d + 0.3, s * (w / 2 - 0.1)); for (const q of hai) k.box('plaster', dim(c, 0.92), 0.36, h, 0.24, s * mw / 2, 0, q * d / 2); }
  k.box('plaster', dim(c, 0.86), w + 0.5, 0.26, d + 0.6, 0, h - 0.1, 0); for (const r of [0, 180]) k.at(0, 0, 0, r, () => { oHoc(k, a * 1.5, 0.66, h * 0.8, d / 2 + 0.02, 3, 1); for (const s of hai) k.at(s * x1, 0, 0, 0, () => oHoc(k, w * 0.24, h * 0.16, h * 0.72, d / 2 + 0.02, 2, s + 3)); });
  for (const s of hai) k.at(s * x1, h + 0.1, 0, 0, () => { k.box('plaster', c, w * 0.24, 0.7, d * 0.8); for (const r of [0, 180]) k.at(0, 0, 0, r, () => oHoc(k, w * 0.23, 0.5, 0.1, d * 0.4 + 0.02, 3, 2)); k.at(0, 0.6, 0, 0, () => A.roof(k, w * 0.27 + 0.8, d + 1, 1.1, { color: rc, orn: 'plain', lift: 0.35, sag: 0.2 })); });
  for (let i = 0, y = h + 0.1; i < t; i++) { const f = 1 - i * 0.24, W = mw * f; k.box('plaster', c, W, 1.5, d * 0.86 * f, 0, y, 0); const yy = y; for (const r of [0, 180]) k.at(0, yy, 0, r, () => oHoc(k, W - 0.1, 0.8, 0.46, d * 0.43 * f + 0.02, 5 - i * 2, i)); y += 1.36; k.at(0, y, 0, 0, () => A.roof(k, W + 1.3, d * f + 1.3, i === t - 1 ? 1.5 : 0.95, { color: rc, orn: i === t - 1 ? 'dragon' : 'plain', lift: 0.4, sag: 0.2, ridge: 0.6 })); y += 0.45; }
  if (o.name) for (const r of [0, 180]) k.at(0, 0, 0, r, () => k.sign(o.name!, a * 1.3, 0.62, 0, h * 0.8 + 0.33, d / 2 + 0.14, { bg: '#5a1a12' }));
}
/** Nghi môn đồng: bốn trụ rồng mây, hai tầng ván pháp lam, chóp hoa sen. */
export function nghiMon(k: Kit, w: number, chu = '', sau = '') {
  const x1 = w / 2, x0 = w * 0.24, Z = 0x9a7a3a; for (const [x, h] of [[-x1, 3.7], [-x0, 4.7], [x0, 4.7], [x1, 3.7]]) {
    k.box('stone', THANH, 0.62, 0.5, 0.62, x); k.cyl('metal', Z, 0.15, 0.17, h - 0.5, x, 0.5, 0, 12); k.post(x, 0, 0.34, h); k.lathe('smooth', 0xc4523a, [[0.1, 0], [0.24, 0.14], [0.2, 0.3], [0, 0.55]], 10, x, h, 0);
    k.fine(() => D.dragon(k, Array.from({ length: 9 }, (_, i): V3 => { const a = i * 1.25 + (x > 0 ? 3 : 0); return [x + Math.sin(a) * 0.19, 0.75 + (i / 8) * (h - 1.7), Math.cos(a) * 0.19]; }), 0.055, { mat: 'metal', color: 0xc09a4c, legs: false }));
  }
  const van = (a: number, b: number, y: number, h: number, n: number, v: number) => { k.box('metal', Z, b - a, 0.12, 0.16, (a + b) / 2, y, 0); k.box('metal', Z, b - a, 0.12, 0.16, (a + b) / 2, y + h, 0); k.box('smooth', 0x2f5a7a, b - a - 0.2, h, 0.08, (a + b) / 2, y + 0.06, 0); for (const r of [0, 180]) k.at((a + b) / 2, y + 0.1, 0, r, () => oHoc(k, b - a - 0.3, h - 0.08, 0, 0.05, n, v, VANG)); };
  van(-x0, x0, 3.2, 0.5, 3, 1); van(-x0, x0, 4.05, 0.46, 5, 2); for (const s of hai) { const a = Math.min(s * x0, s * x1), b = Math.max(s * x0, s * x1); van(a, b, 2.6, 0.42, 2, 3); van(a, b, 3.2, 0.36, 2, 4); }
  k.lathe('smooth', 0xc4523a, [[0.1, 0], [0.28, 0.16], [0.24, 0.34], [0, 0.62]], 10, 0, 4.7, 0); for (const [t, r] of [[chu, 0], [sau, 180]] as const) if (t) k.at(0, 0, 0, r, () => k.sign(t, x0 * 1.7, 0.42, 0, 3.51, 0.13, { bg: '#24506e', fg: '#f4d878' }));
}
/** Bi đình vuông: bốn mặt vòm cuốn, hai tầng mái, bia đá trên bệ chạm. */
export function biDinh(k: Kit, s: number, o: { h?: number; color?: number; roofC?: number; mat?: Mat; bia?: number; base?: number; /** Phần nền rộng thêm quanh nhà bia. */ nen?: number } = {}) {
  const N = o.nen ?? 2.4;
  const h = o.h ?? 4.2, c = o.color ?? 0xb5674a, m = o.mat ?? 'brick', b = o.base ?? 0.4, rc = o.roofC ?? HV, aw = s * 0.36; k.box('stone', THANH, s + N, b + 0.6, s + N, 0, -0.6, 0); k.floor(s + N, s + N, b); if (b > 0.5) k.solid(s + N, s + N, b - 0.02); if (b > 0.5) for (const r of [0, 180]) k.at(0, 0, 0, r, () => k.stairs(aw + 1, b, s / 2 + N / 2, 0, THANH));
  k.at(0, b, 0, 0, () => {
    for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { k.at(0, 0, s / 2 - 0.35, 0, () => { tuongVom(k, s, h, 0.7, c, [[0, aw, h * 0.72]], { mat: m, vanh: VOI }); for (const q of hai) { k.box('plaster', VOI, 0.34, h, 0.12, q * (s / 2 - 0.17), 0, 0.36); k.box('plaster', VOI, 0.26, h * 0.84, 0.1, q * (aw / 2 + 0.38), 0, 0.36); k.at(q * (s / 2 + aw / 2 + 0.35) / 2, h * 0.18, 0.37, 0, () => { D.frame(k, 'plaster', VOI, s * 0.17, h * 0.5, 0, 0, 0.02, 0.07, 0.06); k.fine(() => k.box('plaster', dim(VOI, 0.8), s * 0.12, h * 0.42, 0.03, 0, h * 0.04, 0.01)); }); } k.box('plaster', VOI, s, 0.2, 0.2, 0, h - 0.22, 0.36); k.at(0, 0, 0.36, 0, () => oHoc(k, s * 0.56, h * 0.14, h * 0.78, 0.01, 3, r / 90)); }); });
    k.box('wood', 0x5a2a1c, s, 0.12, s, 0, h - 0.06, 0); const S = o.bia ?? h * 0.6; k.box('stone', 0x8f918c, S * 1.1, 0.42, S * 0.5); k.box('stone', 0x7d7f7a, S * 0.95, 0.2, S * 0.4, 0, 0.42, 0); k.solid(S * 1.1, S * 0.5, S + 0.6);
    k.slab('stone', 0x7f8480, [[-S * 0.3, 0], [S * 0.3, 0], [S * 0.3, S * 0.86], [S * 0.18, S * 0.97], [0, S], [-S * 0.18, S * 0.97], [-S * 0.3, S * 0.86]], 0.24, 0, 0.62, 0); k.fine(() => { for (const r of [0, 180]) k.at(0, 0.62, 0, r, () => { D.frame(k, 'stone', 0xa4a8a2, S * 0.56, S * 0.8, 0, S * 0.03, 0.13, 0.09, 0.03); for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) k.box('stone', 0xb4b6ae, 0.02 + ((i * 5 + j * 3) % 4) * 0.008, S * 0.028, 0.012, (i / 8 - 0.5) * S * 0.4, S * (0.09 + j * 0.048), 0.125); D.rongChau(k, S * 0.26, S * 0.13, { mat: 'stone', color: 0xa4a8a2 }); D.frieze(k, 'stone', 0xa4a8a2, S * 0.9, 0.24, -0.56, S * 0.25); }); });
    k.at(0, h - 0.1, 0, 0, () => { A.roof(k, s + 1.8, s + 1.8, s * 0.2, { color: rc, orn: 'plain', lift: 0.45, sag: 0.2, ridge: 0.6 }); const q = s * 0.62; k.box('plaster', c, q, 1.5, q, 0, s * 0.06, 0); for (const r of [0, 90, 180, 270]) k.at(0, s * 0.1, 0, r, () => { oHoc(k, q - 0.3, 0.7, 0.34, q / 2 + 0.02, 3, r / 90 + 1); }); k.at(0, s * 0.06 + 1.4, 0, 0, () => A.roof(k, q + 1.5, q + 1.5, s * 0.24, { color: rc, orn: 'dragon', lift: 0.45, sag: 0.2, ridge: 0.42 })); });
  });
}
/** Trụ biểu bát giác cao vút, đế vuông hai cấp, mây cuộn và búp sen trên đỉnh. */
export function truBieu(k: Kit, h: number, o: { color?: number; mat?: Mat; n?: number } = {}) {
  const m = o.mat ?? 'plaster', c = o.color ?? 0xc9b48c, r = h * 0.055; k.box(m, dim(c, 0.8), r * 4.6, h * 0.05, r * 4.6); k.box(m, dim(c, 0.9), r * 3.6, h * 0.09, r * 3.6, 0, h * 0.05, 0); k.cyl(m, c, r * 0.8, r * 1.1, h * 0.7, 0, h * 0.14, 0, o.n ?? 8); k.box(m, dim(c, 0.9), r * 2.6, h * 0.02, r * 2.6, 0, h * 0.84, 0); k.lathe(m, dim(c, 1.06), [[r * 0.7, 0], [r * 1.2, h * 0.03], [r * 1.1, h * 0.06], [r * 0.5, h * 0.12], [0, h * 0.15]], 12, 0, h * 0.86, 0); k.solid(r * 3.8, r * 3.8, h);
  k.fine(() => { for (const y of [0.17, 0.4, 0.62, 0.8]) k.cyl(m, dim(c, 1.1), r * 1.12, r * 1.16, h * 0.012, 0, h * y, 0, 8); D.dragon(k, Array.from({ length: 11 }, (_, i): V3 => { const a = i * 1.1; return [Math.sin(a) * r * 1.08, h * (0.2 + i * 0.056), Math.cos(a) * r * 1.08]; }), r * 0.2, { mat: m, color: dim(c, 1.12), legs: false }); for (const q of [0, 90, 180, 270]) k.at(0, 0, 0, q, () => { D.frame(k, m, dim(c, 1.1), r * 3, h * 0.07, 0, h * 0.06, r * 1.82, 0.06, 0.05); D.frieze(k, m, dim(c, 1.1), r * 2.6, h * 0.035, h * 0.077, r * 1.82); }); });
}
/** Bình phong xây, đắp rồng ẩn hoặc chữ thọ khảm sành sứ. */
export function binhPhong(k: Kit, w: number, h: number, c = VOI) {
  k.box('stone', THANH, w + 0.8, 0.4, 1.1); k.solid(w + 0.4, 0.7, h + 0.4); k.box('plaster', c, w * 0.62, h, 0.5, 0, 0.4, 0); for (const s of hai) { k.box('plaster', c, w * 0.19, h * 0.8, 0.46, s * w * 0.4, 0.4, 0); k.box('plaster', dim(c, 0.86), w * 0.21, 0.16, 0.66, s * w * 0.4, 0.4 + h * 0.8, 0); k.box('plaster', dim(c, 0.9), 0.34, h * 0.95, 0.62, s * w * 0.31, 0.4, 0); k.lathe('plaster', c, [[0.2, 0], [0.28, 0.12], [0.14, 0.3], [0, 0.6]], 8, s * w * 0.31, 0.4 + h, 0); } k.box('plaster', dim(c, 0.86), w * 0.66, 0.2, 0.72, 0, 0.4 + h, 0);
  k.fine(() => { for (const r of [0, 180]) k.at(0, 0.4, 0, r, () => { k.at(0, h * 0.1, 0.27, 0, () => { k.box('smooth', 0x3f6a72, w * 0.52, h * 0.78, 0.03); D.frame(k, 'plaster', dim(c, 1.1), w * 0.54, h * 0.8, 0, 0, 0.02, 0.1, 0.07); D.dragon(k, [[-w * 0.2, h * 0.2, 0.08], [-w * 0.08, h * 0.45, 0.1], [w * 0.04, h * 0.2, 0.1], [w * 0.14, h * 0.4, 0.1], [w * 0.05, h * 0.56, 0.12], [0, h * 0.44, 0.24]], h * 0.05, { mat: 'smooth', color: 0xd8b04a, mane: 0x3f9a77 }); }); for (const s of hai) k.at(s * w * 0.4, h * 0.1, 0.24, 0, () => kham(k, w * 0.15, h * 0.62, s + 2)); oHoc(k, w * 0.6, h * 0.1, h * 0.89, 0.26, 7, 2); }); k.at(0, h + 0.55, 0, 0, () => D.rongChau(k, w * 0.26, h * 0.28, { mat: 'smooth', color: 0x4a8f6a, mane: 0xe2c04a })); });
}
/** Lan can gạch hoa đúc tráng men chạy theo đường gấp khúc. */
export function lanCan(k: Kit, p: XY[], h = 0.85, y = 0, c = 0x5f9a72) {
  for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [e, f] = p[i + 1], L = Math.hypot(e - a, f - b); k.at((a + e) / 2, y, (b + f) / 2, (Math.atan2(-(f - b), e - a) * 180) / Math.PI, () => { k.box('plaster', 0xb8a27c, L, h * 0.24, 0.32); k.box('plaster', 0xb8a27c, L, h * 0.16, 0.36, 0, h * 0.84, 0); k.box('smooth', dim(c, 0.75), L, h * 0.6, 0.1, 0, h * 0.24, 0); k.solid(L, 0.36, h + 0.2); const n = Math.max(1, Math.round(L / 2.4)); for (let j = 0; j <= n; j++) k.box('plaster', 0xc8b48c, 0.36, h * 1.12, 0.42, (j / n - 0.5) * L, 0, 0); k.fine(() => { const m = Math.round(L / 0.34); for (let j = 0; j < m; j++) for (const s of hai) { const x = ((j + 0.5) / m - 0.5) * L; k.box('smooth', c, 0.2, 0.2, 0.03, x, h * 0.54 - 0.1, s * 0.06, { rz: 45 }); k.box('smooth', dim(c, 1.25), 0.09, 0.09, 0.05, x, h * 0.54 - 0.045, s * 0.06); } }); }); }
}
/** Hàng tượng chầu hai bên bái đình: voi, ngựa rồi quan võ, quan văn. */
export function chau(k: Kit, z0: number, gap: number, fn: { quan: (x: number, z: number, r: number) => void; ngua: (x: number, z: number, r: number) => void; voi: (x: number, z: number, r: number) => void }, n = 5, buoc = 2.8) {
  for (const s of hai) { const x = (s * gap) / 2, r = -s * 90; fn.voi(x, z0, r); fn.ngua(x, z0 - 4.2, r); for (let i = 0; i < n; i++) fn.quan(x, z0 - 7.4 - i * buoc, r); }
}
/** Vòng bửu thành cao `h` với cổng ở phía nam; `trong` dựng phần bên trong. */
export function buuThanh(k: Kit, r: number, h: number, o: { cua?: number; dong?: boolean; name?: string; vuong?: number; color?: number } = {}) {
  const g = o.cua ?? 3, c = o.color ?? 0x8f8a7c; const cg = () => k.at(0, 0, o.vuong ? o.vuong / 2 : r, 0, () => { tuongVom(k, g * 2.4, h + 1.4, 1.5, 0xb5a27c, [[0, g, h * 0.86]]); if (o.dong) { k.solid(g, 0.4, h); for (const s of hai) k.box('metal', 0x6f6238, g / 2 - 0.03, h * 0.72, 0.16, s * g / 4, 0, 0); k.fine(() => { for (const s of hai) for (let j = 0; j < 4; j++) D.frame(k, 'metal', 0x9a8448, g / 2 - 0.3, h * 0.15, s * g / 4, h * (0.03 + j * 0.17), 0.1, 0.05, 0.04); }); } k.at(0, h + 1.3, 0, 0, () => A.roof(k, g * 2.4 + 1, 2.7, 0.9, { color: TL, orn: 'dragon', lift: 0.35, sag: 0.2 })); for (const q of [0, 180]) k.at(0, 0, 0, q, () => oHoc(k, g * 1.9, 0.6, h * 0.96, 0.77, 5, 1)); });
  if (o.vuong) { const a = r, b = o.vuong / 2; for (const s of hai) { A.wall(k, s * g * 1.2, b, s * a, b, h, { color: c, mat: 'brick', t: 0.8, cap: 0x8a8478 }); A.wall(k, s * a, b, s * a, -b, h, { color: c, mat: 'brick', t: 0.8, cap: 0x8a8478 }); } A.wall(k, -a, -b, a, -b, h, { color: c, mat: 'brick', t: 0.8, cap: 0x8a8478 }); }
  else { const n = Math.max(20, Math.round(r * 2)), a0 = Math.asin((g * 1.2) / r); for (let i = 0; i < n; i++) { const p = a0 + (i / n) * (Math.PI * 2 - 2 * a0), q = a0 + ((i + 1) / n) * (Math.PI * 2 - 2 * a0); A.wall(k, Math.sin(p) * r, Math.cos(p) * r, Math.sin(q) * r, Math.cos(q) * r, h, { color: c, mat: 'brick', t: 0.8, cap: 0x8a8478 }); } }
  cg();
}
/** Mộ đá hình ngôi nhà: bệ cấp, thân khối và mái dốc bốn mặt. */
export function moDa(k: Kit, x: number, z: number, w = 2.4, l = 3.6, h = 1.9) {
  k.at(x, 0, z, 0, () => { k.box('stone', 0x8a8c86, w + 1.4, 0.25, l + 1.4); k.box('stone', 0x969890, w + 0.7, 0.25, l + 0.7, 0, 0.25, 0); k.box('stone', 0x7f827c, w, h * 0.46, l, 0, 0.5, 0); k.solid(w + 1.4, l + 1.4, h); k.at(0, 0.5 + h * 0.46, 0, 0, () => k.sheet('stone', 0x8f918a, 16, 4, (u, v) => { const a = u * 4, s = Math.floor(a) % 4, t = (a - Math.floor(a)) * 2 - 1, q = 1.16 - v * 0.72, X0 = (w / 2) * q, Z0 = (l / 2) * (1.1 - v * 0.42), y = v * v * h * 0.36; return s === 0 ? [t * X0, y, Z0] : s === 1 ? [X0, y, -t * Z0] : s === 2 ? [-t * X0, y, -Z0] : [-X0, y, t * Z0]; }, [4, 1])); k.box('stone', 0x8f918a, w * 0.44, 0.1, l * 0.68, 0, 0.5 + h * 0.8, 0); });
}
/** Vọng lâu gỗ hai tầng trên cổng: Hiển Đức Môn, Khiêm Cung Môn, Hoằng Trạch Môn. */
export function vongLau(k: Kit, w: number, d: number, name: string, o: { base?: number; roofC?: number; wall?: number } = {}) {
  const b = o.base ?? 0.6, h = 3.2, c = o.roofC ?? HV, wl = o.wall ?? 0xc07a4e, g = w / 5; A.plinth(k, w + 1, d + 1.2, b, { steps: w * 0.5, back: true, color: THANH });
  k.at(0, b, 0, 0, () => {
    k.box('brick', 0x9a6246, w, 0.03, d); for (let i = 0; i <= 5; i++) for (const z of [-d / 2 + 0.2, d / 2 - 0.2]) { const x = (i - 2.5) * g * 0.98; k.cyl('stone', 0xb0aea4, 0.24, 0.28, 0.14, x, 0, z, 10); k.cyl('wood', SON, 0.16, 0.17, h, x, 0.04, z, 12); k.post(x, z, 0.17, h); }
    for (const s of hai) for (let i = 1; i <= 2; i++) if (i === 2) { k.box('plaster', wl, g - 0.3, h - 0.3, 0.3, s * i * g, 0, 0); k.solid(g, 0.4, h, s * i * g, 0); k.at(s * i * g, 0.5, 0, 0, () => { for (const r of [0, 180]) k.at(0, 0, 0, r, () => { D.frame(k, 'plaster', VOI, g - 0.7, h - 1.3, 0, 0, 0.17, 0.08, 0.05); oHoc(k, g - 1, 0.6, h - 2.2, 0.16, 2, 1); }); }); }
    for (const s of hai) { k.box('plaster', wl, 0.3, h - 0.3, d - 0.2, s * (w / 2 - 0.05)); k.solid(0.36, d, h, s * (w / 2 - 0.05)); }
    k.box('wood', dim(SON, 0.85), w, 0.14, d + 0.4, 0, h - 0.14, 0); for (const r of [0, 180]) k.at(0, 0, 0, r, () => { k.box('wood', SON, w, 0.26, 0.16, 0, h - 0.4, d / 2 - 0.2); k.fine(() => { D.frieze(k, 'gold', VANG, w * 0.94, 0.2, h - 0.37, d / 2 - 0.11); }); });
    k.at(0, h - 0.1, 0, 0, () => { A.roof(k, w + 1.8, d + 1.8, d * 0.34, { color: c, orn: 'plain', ridge: Math.max(0.3, 1 - d / w), lift: 0.45, sag: 0.2 }); const W = w * 0.66, Q = d * 0.62, y = d * 0.12; k.box('wood', 0x8a2a1a, W - 0.5, 2.3, Q - 0.5, 0, y, 0); for (let i = 0; i <= 4; i++) for (const s of hai) k.cyl('wood', SON, 0.12, 0.13, 2.4, (i / 4 - 0.5) * W, y, s * Q / 2, 10);
      for (const r of [0, 90, 180, 270]) k.at(0, y, 0, r, () => { const a = r % 180 ? Q : W, z = (r % 180 ? W : Q) / 2; k.box('wood', SON, a + 0.2, 0.1, 0.12, 0, 0.98, z); k.fine(() => { const n = Math.round(a / 0.2); for (let i = 0; i < n; i++) k.box('wood', VANG, 0.05, 0.62, 0.05, ((i + 0.5) / n - 0.5) * a, 0.35, z); for (let i = 0; i < 4; i++) D.frame(k, 'wood', VANG, a / 4 - 0.2, 1.1, ((i + 0.5) / 4 - 0.5) * a, 1.1, z - 0.2, 0.06, 0.05); }); oHoc(k, a, 0.34, 2.02, z + 0.02, undefined, r / 90); });
      k.at(0, y + 2.25, 0, 0, () => A.roof(k, W + 1.7, Q + 1.7, (Q + 1.7) * 0.46, { color: c, orn: 'dragon', ridge: Math.max(0.3, 1 - Q / W), lift: 0.45, sag: 0.2 })); });
    for (const r of [0, 180]) k.at(0, 0, 0, r, () => { if (!r) k.sign(name, 3, 0.7, 0, h + d * 0.12 + 1.9, d * 0.31 + 0.3, { bg: '#7a1c12' }); });
  });
}
/** Nhà tả vu, hữu vu và nhà phụ: hai đầu hồi bít đốc, lợp thanh lưu ly hoặc hoàng lưu ly. */
/** Lát sân theo toạ độ đang dùng trong `at`. */
export const lat = (k: Kit, x: number, z: number, w: number, d: number, s: 'brick' | 'stone' = 'brick') => { const p = k.world(x, 0, z); k.pave(p[0], p[2], w, d, s); };
export const nhaVu = (k: Kit, w: number, d: number, name?: string, c = TL, base = 0.5) => X.dien(k, w, d, { bays: Math.max(3, Math.round(w / 3.6) | 1), h: 3, base, roofC: c, col: SON, wall: VOI, kieu: 'dao', name, lift: 0.45, orn: 'plain' });
/** Đỉnh đồng triều Nguyễn: thân tròn khắc ba tầng cảnh vật, hai quai, ba chân. */
export function dinh(k: Kit, h: number, v: number, name: string) {
  const c = [0x6b6240, 0x6f5f3a, 0x5f6248][v % 3], q = [[0.78, 1.02], [0.84, 0.98], [0.8, 1.06]][v % 3]; k.box('stone', 0x9a9c94, 2.5, 0.35, 2.5); k.box('stone', 0xaaaca4, 2.1, 0.2, 2.1, 0, 0.35, 0); k.post(0, 0, 1.1, h);
  k.at(0, 0.55, 0, 0, () => { // chuẩn cao 2 m
    k.lathe('metal', c, [[0, 0.5], [0.45, 0.52], [q[1] * 0.82, 0.68], [q[1], 0.95], [q[1] * 0.98, 1.2], [q[0], 1.42], [q[0] * 0.98, 1.52], [q[1], 1.6], [q[1], 1.7], [q[0] * 0.94, 1.7], [q[0] * 0.8, 1.3], [0, 1]], 30); k.ring(3, 0.58, () => k.lathe('metal', c, [[0.17, 0], [0.15, 0.08], [0.1, 0.2], [0.12, 0.42], [0.18, 0.62]], 10), 60);
    for (const s of hai) if (v % 2) k.tube('metal', c, [[s * 0.8, 1.66, -0.24], [s * 0.88, 2, -0.2], [s * 0.9, 2.08, 0], [s * 0.88, 2, 0.2], [s * 0.8, 1.66, 0.24]], 0.07, 7); else { for (const b of hai) k.box('metal', c, 0.12, 0.42, 0.12, s * 0.84, 1.66, b * 0.2); k.box('metal', c, 0.13, 0.12, 0.54, s * 0.84, 2.04, 0); }
    k.fine(() => { for (const y of [0.88, 1.14, 1.38]) k.add('metal', dim(c, 1.25), new THREE.TorusGeometry(y > 1.3 ? q[0] + 0.04 : q[1] + 0.005, 0.02, 5, 40).rotateX(Math.PI / 2).translate(0, y, 0)); const n = 14; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) k.at(0, 0, 0, (i / n) * 360 + j * 12, () => { const z = q[1] + 0.01, y = 0.92 + j * 0.25, u = (i * 7 + j * 3 + v) % 5; if (u === 0) { k.beam('metal', dim(c, 1.3), [-0.09, y, z], [0, y + 0.15, z], 0.03); k.beam('metal', dim(c, 1.3), [0, y + 0.15, z], [0.1, y, z], 0.03); } else if (u === 1) for (let e = 0; e < 3; e++) k.box('metal', dim(c, 1.3), 0.2 - e * 0.04, 0.02, 0.03, 0, y + e * 0.05, z); else if (u === 2) { k.box('metal', dim(c, 1.3), 0.03, 0.17, 0.03, 0, y, z); k.box('metal', dim(c, 1.3), 0.14, 0.08, 0.03, 0, y + 0.09, z); } else if (u === 3) { k.ball('metal', dim(c, 1.3), 0.05, 0, y + 0.08, z, 1, 7); k.box('metal', dim(c, 1.3), 0.2, 0.03, 0.03, 0, y + 0.07, z, { rz: 20 }); } else { k.box('metal', dim(c, 1.3), 0.17, 0.04, 0.03, 0, y + 0.02, z); k.box('metal', dim(c, 1.3), 0.04, 0.11, 0.03, 0.03, y + 0.05, z); } }); });
  }, (h - 0.55) / 2.1);
  k.sign(name, 1.3, 0.3, 0, 0.18, 1.27, { bg: '#6a6c64', fg: '#f0e6c8' });
}
/** Vạc đồng lớn đặt trên bệ đá. */
export const vac = (k: Kit, r = 1.05) => { k.box('stone', 0x9a9c94, r * 2.3, 0.4, r * 2.3); k.post(0, 0, r * 1.1, 1.8); k.lathe('metal', 0x6b5e3a, [[0, 0.5], [r * 0.6, 0.52], [r * 0.96, 0.8], [r, 1.2], [r * 0.96, 1.35], [r * 1.08, 1.45], [r * 1.08, 1.52], [r * 0.9, 1.5], [r * 0.85, 0.9], [0, 0.7]], 26); k.fine(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * 90 + 45, () => k.tube('metal', 0x7a6a40, [[-0.2, 1.5, r], [-0.14, 1.75, r + 0.05], [0.14, 1.75, r + 0.05], [0.2, 1.5, r]], 0.04, 5)); for (const y of [0.92, 1.24]) k.add('metal', 0x8a7848, new THREE.TorusGeometry(r, 0.02, 5, 40).rotateX(Math.PI / 2).translate(0, y, 0)); }); };
/** Kỳ lân thếp vàng trong khung kính ở góc sân Đại Triều. */
export const kyLan = (k: Kit) => { k.box('stone', THANH, 2.2, 0.7, 3); k.solid(2.2, 3, 3); k.at(0, 0.7, 0, 0, () => { X.suTu(k, 1.7, 0xc8983a, 'metal'); for (const a of hai) for (const b of hai) k.box('wood', SON, 0.12, 2.2, 0.12, a * 0.95, 0, b * 1.35); k.at(0, 2.1, 0, 90, () => A.roof(k, 3.8, 3, 0.8, { color: HV, orn: 'plain', lift: 0.3 })); }); };
