import type { Kit } from './kit.ts';
import * as A from './arch.ts';
import * as N from './noi.ts';

type XZ = [number, number];
type P3 = [number, number, number];
const hai = [-1, 1] as const, L = 18, GO = 0x8a7a68, GO2 = 0x6e6052, TUONG = 0xb0655a, SU = 0x3c62ae, SU2 = 0xdfe6ec, DA = 0xb49c72;
const C0 = 1.5, CONG = 0.95, san = (z: number) => C0 + CONG * Math.cos((Math.max(-9, Math.min(9, z)) / L) * Math.PI);
/** Mái chia ba đoạn: đoạn giữa nhô cao hơn hai đoạn đầu cầu; diềm mái võng theo dáng mặt cầu. */
const diem = (z: number) => san(z) + 2.62 + (Math.abs(z) < 3.5 ? 0.16 : 0), R = 1.15, HW = 2.95;

/**
 * Chùa Cầu (Lai Viễn Kiều), dài khoảng 18 m. Dựng theo ảnh chụp từ mặt nước sau đợt trùng tu 2022–2024:
 * nhịp giữa phẳng, hai bên mỗi bên hai vòm trên trụ đá gạch; lan can song gỗ bạc màu; tường hai đầu quét vôi đỏ hồng; nóc mái khảm sứ xanh trắng.
 * Bề cao mố trụ và vị trí từng cột ước theo ảnh, chưa có bản vẽ đo.
 */
export function chuaCau(k: Kit) {
  A.deck(k, 4.4, L, C0, CONG, { rail: null, piers: 0 });
  // mố trụ: [tim trụ, bề rộng]; nhịp giữa rộng 4,2 m
  const tru: XZ[] = [[-7.1, 1.5], [-4.75, 1.15], [-2.55, 0.95], [2.55, 0.95], [4.75, 1.15], [7.1, 1.5]];
  for (const [z, d] of tru) { const h = san(z) - 0.42 + 4; k.box('dakhoi', DA, 4.5, h, d, 0, -4, z); k.fine(() => { for (const s of hai) { k.box('stone', 0xc2b08a, 0.16, 0.22, d + 0.14, s * 2.28, san(z) - 0.72, z); for (let j = 0; j < 9; j++) k.box('stone', j % 2 ? 0xa88f64 : 0xbba67c, 0.05, 0.19, d + 0.03, s * 2.27, -0.5 + j * 0.24, z); } }); }
  for (const s of hai) {
    for (const [a, b] of [[-6.35, -5.325], [-4.175, -3.025], [3.025, 4.175], [5.325, 6.35]] as XZ[]) { // vòm cuốn giữa hai trụ
      const r = (b - a) / 2, zc = (a + b) / 2, top = san(zc) - 0.42, cy = top - r - 0.32; k.at(s * 2.06, 0, zc, 90, () => k.slab('stone', DA, [[-r - 0.02, cy], ...Array.from({ length: 13 }, (_, i): XZ => { const g = Math.PI * (1 - i / 12); return [Math.cos(g) * r, cy + Math.sin(g) * r]; }), [r + 0.02, cy], [r + 0.02, top + 0.06], [-r - 0.02, top + 0.06]], 0.44)); }
    // dầm mép cầu quét vôi xám trắng, cong theo mặt cầu, gờ nổi trên dưới
    const Lw = 13.4, dai = (y0: number, h: number, x: number, c: number) => { k.sheet('plaster', c, 24, 1, (u, v) => { const z = (s > 0 ? 0.5 - u : u - 0.5) * Lw; return [s * x, san(z) + y0 + v * h, z]; }, [Lw, h]); k.sheet('plaster', c, 24, 1, (u, v) => { const z = (s > 0 ? 0.5 - u : u - 0.5) * Lw; return [s * (x - v * 0.3), san(z) + y0 + h, z]; }, [Lw, 0.3]); };
    dai(-0.52, 0.5, 2.34, 0xc9c3b5); dai(-0.06, 0.12, 2.42, 0xd6d1c4); dai(-0.56, 0.1, 2.4, 0xbdb6a6);
    k.fine(() => { k.box('brick', 0xa8553c, 0.04, 0.14, 1.7, s * 2.36, san(0) - 0.34, 0); for (let i = 0; i < 74; i++) { const z = (i / 73 - 0.5) * 13; if (s > 0 && Math.abs(z) < 1.3) continue; k.box('wood', i % 3 ? GO : 0x9a8a76, 0.05, 0.74, 0.055, s * 2.12, san(z) + 0.1, z); } });
    for (let i = 0; i < 12; i++) { const a = -6.5 + (i * 13) / 12, b = a + 13 / 12, zc = (a + b) / 2; if (s > 0 && Math.abs(zc) < 1.3) continue; for (const y of [0.24, 0.72]) k.beam('wood', GO2, [s * 2.12, san(a) + y, a], [s * 2.12, san(b) + y, b], 0.07, 0.09); k.solid(0.25, b - a, 1.3, s * 2.12, zc, san(zc) - 0.2); }
    // cột gỗ bạc màu, đế cột đá, xà dọc
    for (const z of [-6.5, -4.5, -2.1, 2.1, 4.5, 6.5]) { const h = diem(z) - san(z) + 0.1; k.box('stone', 0xbdb5a4, 0.34, 0.2, 0.34, s * 2.1, san(z), z); k.box('wood', GO2, 0.2, h, 0.2, s * 2.1, san(z) + 0.1, z); k.post(s * 2.1, z, 0.16, 3, san(z)); k.box('wood', GO2, 0.16, h, 0.16, s * 1.2, san(z) + 0.1, z); k.post(s * 1.2, z, 0.12, 3, san(z)); }
    k.tube('wood', GO2, Array.from({ length: 15 }, (_, i): P3 => { const z = (i / 14 - 0.5) * 13; return [s * 2.1, san(z) + 2.42, z]; }), 0.1, 6);
    // tường hai đầu cầu quét vôi đỏ hồng, chân loang nước, gờ vôi trên đỉnh
    for (const e of hai) { const a = 6.55, b = 11.2, y = (z: number) => diem(z) + 0.02; k.at(s * 2.36, 0, 0, 90, () => k.slab('plaster', TUONG, ([[-e * a, -1.4], [-e * b, -1.4], [-e * b, y(e * b)], [-e * 9, y(e * 9)], [-e * a, y(e * a)]] as XZ[]), 0.5)); k.solid(0.5, b - a, 6, s * 2.36, e * (a + b) / 2, -1); k.fine(() => { k.box('plaster', 0x8c4a40, 0.54, 1.2, b - a + 0.03, s * 2.36, -1, e * (a + b) / 2); k.box('plaster', 0xcfc8ba, 0.62, 0.14, b - a + 0.1, s * 2.36, y(e * 9) - 0.06, e * (a + b) / 2); }); }
    // đèn lồng trắng viền đỏ treo đầu cột
    for (const z of [-6.5, -4.5, -2.1, 2.1, 4.5, 6.5]) k.at(s * 2.5, diem(z) - 0.42, z, 0, () => { k.ball('smooth', 0xf1e6d8, 0.2, 0, 0, 0, 0.94, 16); k.fine(() => { for (const q of hai) k.cyl('wood', 0xa8321f, 0.1, 0.1, 0.05, 0, q * 0.18 - 0.025, 0, 12); k.cyl('metal', 0x3a3a3a, 0.008, 0.008, 0.4, 0, 0.2, 0, 4); }); });
  }
  // vì kèo và trần gỗ
  k.fine(() => { for (const z of [-6.5, -4.5, -2.1, 0, 2.1, 4.5, 6.5]) { const y = diem(z); k.box('wood', GO2, 4.5, 0.18, 0.14, 0, y - 0.32, z); k.box('wood', GO, 2.5, 0.16, 0.13, 0, y + 0.18, z); k.box('wood', GO2, 0.16, 0.9, 0.16, 0, y + 0.1, z); for (const s of hai) k.box('wood', GO, 0.3, 0.2, 0.12, s * 1.2, y - 0.1, z); } });
  mai(k);
  // miếu Bắc Đế nối vào giữa sườn cầu
  const m = san(0) - 0.35; k.at(4.3, m, 0, -90, () => {
    k.box('dakhoi', DA, 5.2, 5.6, 4.4, 0, -5.7, 0); k.floor(5, 4.6, 0, 0, 0, 0.3); k.room(4.2, 3, 2.6, 0, 0, 0, 'Miếu Bắc Đế', 0, 0.6);
    N.vach(k, 5, 2.7, 0.12, 'wood', 0x7a3a2a, [{ x: 0, w: 2.6, h: 2.2 }], { z: 1.84 }); N.vach(k, 5, 2.7, 0.24, 'plaster', TUONG, [], { z: -1.84 }); for (const s of hai) k.at(s * 2.44, 0, 0, 90, () => N.vach(k, 3.5, 2.7, 0.24, 'plaster', TUONG, [])); k.solid(5, 3.8, 0.2, 0, 0, 2.9);
    k.at(0, 0, -1.2, 0, () => { N.banThoNha(k, 2.2, 'BẮC ĐẾ'); k.at(0, 1.2, -0.1, 0, () => k.figure('person', 'quan-lon', 0.9, { pose: 'sit', mat: 'gold', color: 0xd8a84a })); }); k.lamp(0, 2.1, 0.4, 0xffb45a, 1.2); k.at(0, 2.6, 0, 0, () => A.roof(k, 5.8, 4.5, 1.5, { color: 0x86705c, gable: true, ridgeColor: 0xcabfae }));
    k.sign('LAI VIỄN KIỀU', 1.9, 0.5, 0, 2.5, 1.95, { bg: '#3a1c14' });
  });
}
/** Kè đá hộc hai bờ lạch và đường lát đá ven nước, như trong ảnh chụp phía đường Nguyễn Thị Minh Khai. */
export function keChuaCau(k: Kit) {
  for (const s of hai) for (const [x0, x1] of [[2.9, 30], [-2.9, -34]] as XZ[]) {
    const d = x0 > 0 ? 30 / 70 : 10 / 90, l = Math.hypot(1, d), q = (x: number): XZ => [x, x * d + s * 6.9 * l], [a, b] = [q(x0), q(x1)], W = Math.hypot(b[0] - a[0], b[1] - a[1]), g = (-Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    k.path([[a[0], a[1] + s * 2.6], [b[0], b[1] + s * 2.6]], 3.4, 'stone'); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, g, () => { k.box('dahoc', 0xa39072, W, 3.5, 0.7, 0, -3.2, 0); k.box('stone', 0xaaa290, W, 0.14, 0.86, 0, 0.3, 0); k.solid(W, 0.8, 0.5); });
  }
}
function mai(k: Kit) {
  const Z = 11.4, N0 = 44, pt = (s: number, z: number, v: number): P3 => [s * HW * (1 - v), diem(z) + R * (v * 0.78 + v * v * 0.22), z];
  const doan: XZ[] = [[-Z, -3.5], [-3.49, 3.49], [3.5, Z]];
  for (const s of hai) for (const [a, b] of doan) {
    const n = Math.round(((b - a) / (2 * Z)) * N0), l = b - a, f = (u: number) => (s > 0 ? b - u * l : a + u * l);
    k.sheet('tile', 0x8a7866, n, 4, (u, v) => pt(s, f(u), v), [l, 3.2]); k.sheet('wood', 0x54453a, n, 1, (u, v) => { const p = pt(s, f(1 - u), v * 0.99); return [p[0], p[1] - 0.14, p[2]]; }, [l, 3.2]);
    k.sheet('plaster', 0xcdc6b6, n, 1, (u, v) => { const p = pt(s, f(u), 0); return [p[0] + s * 0.02, p[1] - 0.15 + v * 0.17, p[2]]; }, [l, 0.17]);
    // ngói âm dương: hàng ngói úp chạy xuôi mái, đầu hàng gắn đĩa vôi trắng
    k.fine(() => { for (let i = 0, m = Math.round(l / 0.27); i <= m; i++) { const z = a + 0.06 + ((l - 0.12) * i) / m; k.tube('tile', i % 4 ? 0x92806c : 0x7c6a5a, [0, 0.35, 0.7, 1].map((v): P3 => { const p = pt(s, z, v); return [p[0], p[1] + 0.035, p[2]]; }), 0.062, 5); const e = pt(s, z, 0); k.cyl('plaster', 0xe6e1d6, 0.066, 0.066, 0.03, e[0] + s * 0.02, e[1] + 0.03, z, 10, { rz: 90 }); k.cyl('plaster', i % 2 ? SU : 0x6a8ac0, 0.03, 0.03, 0.036, e[0] + s * 0.02, e[1] + 0.03, z, 8, { rz: 90 }); } });
  }
  // bờ nóc ba đoạn, có dải màu cam và đồ sứ khảm
  for (const [a, b] of doan) { const n = 6, l = b - a; for (let i = 0; i < n; i++) { const z0 = a + (l * i) / n, z1 = a + (l * (i + 1)) / n, y = (z: number) => diem(z) + R; k.beam('plaster', 0xd9d2c4, [0, y(z0) + 0.1, z0], [0, y(z1) + 0.1, z1], 0.3, 0.3); k.beam('plaster', 0xc07a4e, [0, y(z0) + 0.15, z0], [0, y(z1) + 0.15, z1], 0.325, 0.11); } }
  for (const e of hai) { // đầu đoạn giữa và đầu hồi cuộn mây
    for (const [z, h] of [[3.5, 0.75], [11.3, 0.6]] as XZ[]) { const y = diem(e * (z - 0.1)) + R; k.box('plaster', 0xd9d2c4, 0.36, h * 0.7, 0.34, 0, y, e * z); k.tube('plaster', 0xc98a5e, Array.from({ length: 14 }, (_, i): P3 => { const g = i * 0.48; return [0, y + h * 0.75 + Math.sin(g) * (0.3 - i * 0.017), e * (z + 0.08) + e * Math.cos(g) * (0.3 - i * 0.017)]; }), 0.07, 6); }
    k.slab('plaster', TUONG, [[-HW + 0.45, 0], [HW - 0.45, 0], [0, R]], 0.3, 0, diem(e * 11) - 0.02, e * 11); // tường đầu hồi
    k.box('plaster', TUONG, 1.1, 1.1, 0.4, 0, diem(11) - 0.9, e * 11); for (const s of hai) k.box('plaster', TUONG, 1.05, 5.05, 0.4, s * 1.95, -1, e * 11, { solid: true }); k.box('plaster', TUONG, 3, 0.9, 0.4, 0, diem(11) - 0.9, e * 11);
  }
  k.fine(() => { // rồng, mây, lá khảm mảnh sứ xanh trắng đứng trên nóc
    for (const z of [-9.6, -7.6, -5.6, -2.2, 0, 2.2, 5.6, 7.6, 9.6]) { const y = diem(z) + R + 0.24, t = Math.abs(z) < 3.5 ? 1.7 : 1.35; k.at(0, y, z, 90, () => { for (let i = 0; i < 9; i++) { const g = (i / 8 - 0.5) * 2.3, q = t * (0.34 + (i % 3) * 0.1); k.tube('smooth', i % 3 === 1 ? SU2 : SU, [[Math.sin(g) * 0.1, 0, 0], [Math.sin(g) * q * 0.7, q * 0.55, 0.03 * (i % 2)], [Math.sin(g) * q * 1.25 + 0.06, q * (0.62 + Math.cos(g) * 0.45), 0]], 0.028, 5); k.ball('smooth', i % 2 ? 0xe9eef2 : 0x5a7fc4, 0.045, Math.sin(g) * q * 1.25 + 0.06, q * (0.62 + Math.cos(g) * 0.45), 0, 1, 7); } }); }
  });
}
