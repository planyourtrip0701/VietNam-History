import { type Kit, type Mat } from './kit.ts';
import * as D from './detail.ts';

/**
 * Khuê Văn Các (1805), dựng theo số đo.
 *
 * Hai số đã công bố: nền vuông mỗi cạnh 6,8 m và trụ gạch vuông mỗi cạnh 1 m (Wikipedia tiếng Việt; một nguồn khác ghi trụ 0,85 m).
 * Các số còn lại đo trên ảnh chính diện của Léon Busy, 1915 (CC0, `public/data/xua/van-mieu-busy.jpg`): lấy trụ 1 m làm thước thì nền ra 6,73 m,
 * còn lấy 0,85 m thì chỉ ra 5,7 m, nên chọn 1 m. So bề rộng khoảng hở giữa hai trụ trước và hai trụ sau suy ra máy ảnh cách tâm khoảng 32,7 m,
 * từ đó đổi điểm ảnh ra mét theo từng mặt phẳng. Sai số ước chừng ±5 %, phần diềm mái và hoa văn là phỏng theo ảnh.
 */
export const DO = {
  /** Nền. */ nen: 6.8, caoNen: 0.5,
  /** Trụ gạch: cạnh, mép ngoài tới mép ngoài, cao tới diềm sàn. */ tru: 1, truNgoai: 5.9, caoTru: 3.7,
  /** Diềm sàn gác: nửa cạnh và bề dày; cao độ mặt sàn tính từ mặt nền. */ san: 3.08, dayDiem: 0.42, matSan: 4.12,
  /** Thân gác gỗ: nửa cạnh. */ than: 2.27,
  /** Cửa tròn: cao độ tâm so với mặt sàn, bán kính trong và ngoài của vành, nửa cạnh khung vuông. */ tam: 1.53, rTrong: 0.8, rNgoai: 0.9, khung: 1.03,
  /** Mái dưới: nửa cạnh ở diềm, ở đỉnh dốc; cao độ diềm, đỉnh. */ d0: 3.87, d1: 2.15, yd0: 6.76, yd1: 7.71,
  /** Mái trên: nửa cạnh ở diềm, cao độ diềm, bờ nóc và nửa chiều dài bờ nóc. */ t0: 2.85, yt0: 7.94, noc: 9.5, nuaNoc: 2.12,
  /** Đỉnh ngọn lửa mặt nguyệt trên bờ nóc. */ dinh: 10.96,
} as const;

type P3 = [number, number, number];
const bon = [0, 90, 180, 270] as const, hai = [-1, 1] as const;
/** Màu hiện nay: gỗ sơn son đã trầm, ngói ống nâu đỏ ố rêu, trụ quét vôi, viền gạch cua. */
const M = { go: 0x63352a, goToi: 0x47271f, goSang: 0x744034, vang: 0xa8843f, ngoi: 0x7a5142, voi: 0xd9d4c6, noi: 0xc4c0b2, vien: 0x985a45 };

/** Một mặt dốc lợp ngói ống: hàng ngói chạy thẳng từ đỉnh xuống diềm, bị cắt chéo ở bờ dải như thợ lợp thật. Quay mặt ra +z. */
function docNgoi(k: Kit, a0: number, a1: number, z0: number, z1: number, y0: number, y1: number, hang: number, vong: number, cong: number, mat: Mat = 'tile') {
  const buoc = (a0 * 2) / hang, at = (x: number, t: number): P3 => { const e = Math.min(1, Math.abs(x) / a0); return [x, y0 + (y1 - y0) * ((1 - vong) * t + vong * t * t) + cong * e ** 7 * (1 - t) ** 2, z0 + (z1 - z0) * t]; };
  const dai = (x: number) => (Math.abs(x) <= a1 ? 1 : Math.max(0.02, (a0 - Math.abs(x)) / (a0 - a1)));
  const dang = (x: number) => { const f = ((x / buoc + hang / 2) % 1) - 0.5, q = Math.abs(f) / 0.29; return q < 1 ? 0.075 * Math.sqrt(1 - q * q) : -0.018 * Math.cos(((Math.abs(f) - 0.395) / 0.105) * 1.57); };
  const L = Math.hypot(z1 - z0, y1 - y0);
  k.sheet(mat, M.ngoi, hang * 10, 5, (u, v) => { const x = (u - 0.5) * 2 * a0 * 0.999, p = at(x, v * dai(x)); return [p[0], p[1] + dang(x), p[2]]; }, [a0 * 2, L]);
  // đốt ngói: gờ ngang nhỏ mỗi viên trên lưng ống, và mặt đầu ngói tròn ở diềm
  k.fine(() => { for (let i = 0; i < hang; i++) { const x = (i + 0.5 - hang / 2) * buoc, d = dai(x), n = Math.max(1, Math.round((L * d) / 0.27)), q = at(x, 0); k.cyl('tile', 0x94664f, buoc * 0.31, buoc * 0.31, 0.035, x, q[1] + 0.012, z0 + 0.012, 12, { rx: 90 }); for (let j = 1; j < n; j++) { const p = at(x, (j / n) * d), r = at(x, (j / n) * d + 0.012); k.beam(mat, 0x866051, [x, p[1] + 0.079, p[2]], [x, r[1] + 0.084, r[2]], buoc * 0.42, 0.018); } } });
  // mặt dưới mái: ván, rui và hoành
  k.sheet('wood', M.goToi, 12, 2, (u, v) => { const x = (0.5 - u) * 2 * a0 * 0.995, p = at(x, v * dai(x)); return [p[0], p[1] - 0.12, p[2] - 0.01]; }, [a0 * 2, L]);
  k.sheet('wood', M.go, 24, 1, (u, v) => { const p = at((u - 0.5) * 2 * a0, 0); return [p[0], p[1] - 0.17 * (1 - v) + 0.01, p[2] - 0.015]; }, [a0 * 2, 0.2]);
  k.fine(() => { const n = Math.round(a0 / 0.17); for (let i = 1; i < n; i++) { const x = (i / n - 0.5) * 2 * a0, d = dai(x), a = at(x, 0.01), b = at(x, d * 0.98); k.beam('wood', M.goSang, [a[0], a[1] - 0.17, a[2]], [b[0], b[1] - 0.17, b[2]], 0.06, 0.08); } });
}
/** Bờ dải: gờ vữa chạy theo mép chéo hai mặt dốc. */
const boDai = (k: Kit, a: P3, b: P3) => k.tube('plaster', M.noi, [0, 0.25, 0.55, 1].map((t): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.09, a[2] + (b[2] - a[2]) * t]), 0.075, 8);
/** Đao mái cuộn: thân uốn ngược rồi xoáy trôn ốc, kèm vài tua mây. Đặt ở góc mái, vươn theo +z. */
function daoCuon(k: Kit, s: number, c = M.noi) {
  k.tube('plaster', c, [[0, 0, -0.35 * s], [0, 0.06 * s, 0.02 * s], [0, 0.3 * s, 0.2 * s], [0, 0.62 * s, 0.24 * s], [0, 0.86 * s, 0.13 * s], [0, 0.88 * s, -0.05 * s], [0, 0.74 * s, -0.09 * s], [0, 0.7 * s, 0.03 * s], [0, 0.77 * s, 0.07 * s]], 0.055 * s, 8);
  k.fine(() => { for (const [y, z, r] of [[0.16, -0.12, 0.13], [0.34, 0.02, 0.12], [0.5, 0.1, 0.1]] as const) { k.tube('plaster', c, [[0, y * s, (z + 0.12) * s], [0, (y + r * 0.9) * s, z * s], [0, (y + r * 0.7) * s, (z - r) * s], [0, (y - r * 0.1) * s, (z - r * 0.8) * s], [0, (y + r * 0.1) * s, (z - r * 0.3) * s]], 0.026 * s, 6); } });
}
/** Con kìm đầu nóc: đầu rồng ngậm bờ nóc, đuôi dựng cuộn lên. Đầu quay về −x khi `q` = 1. */
function rongNoc(k: Kit, q: 1 | -1) {
  const x = (v: number) => q * v, c = M.noi, z = 0; k.tube('plaster', c, [[x(-0.62), 0.16, z], [x(-0.36), 0.2, z], [x(-0.14), 0.22, z], [x(0.04), 0.42, z], [x(0.02), 0.72, z], [x(0.16), 0.98, z], [x(0.06), 1.12, z], [x(-0.12), 1.08, z], [x(-0.14), 0.92, z], [x(-0.02), 0.88, z]], 0.075, 9);
  k.ball('plaster', c, 0.13, x(-0.62), 0.2, z, 0.9, 12); k.box('plaster', c, 0.24, 0.09, 0.15, x(-0.76), 0.12, z); k.box('plaster', c, 0.2, 0.05, 0.13, x(-0.75), 0.02, z);
  k.fine(() => { for (const e of hai) { k.ball('stone', 0x2a2622, 0.024, x(-0.66), 0.26, e * 0.1, 1, 8); k.tube('plaster', c, [[x(-0.56), 0.27, e * 0.06], [x(-0.44), 0.38, e * 0.1], [x(-0.34), 0.36, e * 0.12]], 0.02, 5); } for (let i = 0; i < 9; i++) k.slab('plaster', 0xaaa698, [[-0.05, 0], [0.05, 0], [x(0.05), 0.15]], 0.03, x(-0.52 + i * 0.065), 0.24 + (i > 5 ? (i - 5) * 0.075 : 0), z); });
}
/** Mặt nguyệt bốc lửa giữa bờ nóc. */
function matNguyet(k: Kit) {
  k.lathe('plaster', M.noi, [[0.2, 0], [0.16, 0.12], [0.1, 0.24], [0, 0.26]], 14); k.cyl('plaster', M.noi, 0.21, 0.21, 0.1, 0, 0.42, -0.05, 24, { rx: 90 }); k.cyl('smooth', 0x9a4030, 0.145, 0.145, 0.13, 0, 0.42, -0.065, 24, { rx: 90 });
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 3.9, h = i === 4 ? 0.72 : 0.2 + (i % 2) * 0.1; k.slab('plaster', M.noi, [[-0.055, 0], [0.055, 0], [0.035, h * 0.45], [i === 4 ? 0 : Math.sign(a) * 0.05, h], [-0.035, h * 0.45]], 0.06, Math.sin(a) * 0.2, 0.42 + Math.cos(a) * 0.2, 0, [], { rz: (-a * 180) / Math.PI }); }
}
/** Ô phù điêu trên mặt trụ: khung khuyết góc, bên trong rồng mây đắp nổi thấp. */
function oPhuDieu(k: Kit, hat: number) {
  const w = 0.66, h = 3.02, y = 0.22, z = DO.tru / 2, a = w / 2, p = (r: number): [number, number][] => { const A = a - r, B = h - r, q = 0.09; return [[-A + q, r], [A - q, r], [A, r + q], [A, B - q], [A - q, B], [-A + q, B], [-A, B - q], [-A, r + q]]; };
  k.box('plaster', M.vien, 0.86, 3.24, 0.02, 0, 0.1, z + 0.004); k.slab('plaster', M.voi, p(0), 0.05, 0, y, z + 0.03, [p(0.045).reverse()]); k.slab('plaster', 0xb9b6ab, p(0.04), 0.012, 0, y, z + 0.022);
  k.fine(() => { let s = hat * 7.13; const r = () => ((s = Math.sin(s * 91.7 + 3.1) * 43758.5), s - Math.floor(s)), than = (i: number): P3 => [Math.sin(i * 1.5 + hat) * (0.13 + (i % 3) * 0.03), y + 0.34 + i * 0.29, z + 0.026];
    // rồng ẩn trong mây: chỉ lộ từng khúc thân có vảy lưng, không thành một đường liền
    for (let i = 0; i < 8; i += 2) { const p = than(i), q = than(i + 0.5), w = than(i + 1); k.tube('plaster', M.noi, [p, q, w], 0.03, 6); for (let j = 0; j < 4; j++) { const c = than(i + 0.2 + j * 0.2); k.ball('plaster', 0xbfae86, 0.022, c[0] + 0.03, c[1], c[2] + 0.02, 0.8, 6); } } k.ball('plaster', 0xbfae86, 0.055, than(8)[0], than(8)[1], z + 0.03, 1, 9);
    for (let i = 0; i < 52; i++) { const e = i % 2 ? 1 : -1, x = e * (0.02 + r() * 0.23), Y = y + 0.18 + ((i + r()) / 52) * (h - 0.36), R = 0.045 + r() * 0.045; k.tube('plaster', i % 9 ? M.noi : 0xc2b48c, [[x - e * R * 1.6, Y - R * 0.5, z + 0.03], [x, Y - R, z + 0.036], [x + e * R, Y, z + 0.038], [x, Y + R, z + 0.038], [x - e * R * 0.7, Y + R * 0.2, z + 0.036], [x, Y, z + 0.036]], 0.0125, 5); } });
}

export function khueVanCac(k: Kit) {
  const { nen, caoNen: N, tru, truNgoai, caoTru, san, dayDiem, matSan, than: T, tam, rTrong, rNgoai, khung } = DO, x0 = truNgoai / 2 - tru / 2;
  // nền lát gạch Bát Tràng, bó đá, ba bậc ở lối trước và sau
  k.box('stone', 0xa39e90, nen, N + 1, nen, 0, -1, 0); k.box('brick', 0x9a5e48, nen - 0.7, 0.012, nen - 0.7, 0, N, 0); k.floor(nen, nen, N); for (const r of [0, 180]) k.at(0, 0, 0, r, () => { k.stairs(2.1, N, nen / 2); for (const e of hai) k.box('stone', 0xb5b0a2, 0.24, 0.42, 1, e * 1.18, 0, nen / 2 + 0.45); });
  k.fine(() => { for (let i = 0; i < 14; i++) for (const e of [0, 1]) k.box('stone', 0x6d5648, e ? 0.012 : nen - 0.7, 0.004, e ? nen - 0.7 : 0.012, e ? (i / 13 - 0.5) * (nen - 0.7) : 0, N + 0.011, e ? 0 : (i / 13 - 0.5) * (nen - 0.7)); });
  k.at(0, N, 0, 0, () => {
    // bốn trụ gạch trát vôi
    for (const [i, x] of hai.entries()) for (const [j, z] of hai.entries()) k.at(x * x0, 0, z * x0, 0, () => { k.box('plaster', M.voi, tru, caoTru - 0.02, tru, 0, 0, 0, { solid: true }); k.box('stone', 0xa8a294, tru + 0.08, 0.09, tru + 0.08); for (const r of bon) k.at(0, 0, 0, r, () => { oPhuDieu(k, i * 8 + j * 4 + r / 90 + 1); k.box('plaster', M.voi, tru + 0.05, 0.18, 0.05, 0, caoTru - 0.24, tru / 2 + 0.005); }); });
    // dầm gỗ gác lên đầu trụ, mặt dưới sàn hở dầm
    for (const r of bon) k.at(0, 0, 0, r, () => { k.box('wood', M.goToi, truNgoai - 2 * tru + 0.5, 0.2, 0.3, 0, caoTru - 0.26, x0 + 0.1); k.box('wood', M.goToi, 0.16, 0.2, truNgoai - 0.4, r % 180 ? 0 : 0.9, caoTru - 0.12, 0); });
    k.box('wood', M.goToi, san * 2 - 0.1, 0.09, san * 2 - 0.1, 0, matSan - 0.09, 0); k.fine(() => { for (let i = 0; i < 17; i++) k.box('wood', M.go, 0.09, 0.14, san * 2 - 0.3, (i / 16 - 0.5) * (san * 2 - 0.4), matSan - 0.23, 0); });
    for (const r of bon) k.at(0, matSan, 0, r, () => {
      // diềm sàn chạm nổi, lan can con tiện
      k.box('wood', M.go, san * 2, dayDiem, 0.1, 0, -dayDiem, san - 0.05); k.box('wood', M.goSang, san * 2 + 0.06, 0.06, 0.16, 0, -0.05, san - 0.05); k.box('wood', M.goSang, san * 2 + 0.04, 0.05, 0.14, 0, -dayDiem, san - 0.05);
      k.fine(() => { for (let i = 0; i < 26; i++) { const x = (i / 25 - 0.5) * (san * 2 - 0.4), e = i % 2 ? 1 : -1; k.tube('wood', M.goSang, [[x - 0.1, -0.22 - e * 0.07, san + 0.005], [x - 0.03, -0.22 + e * 0.06, san + 0.012], [x + 0.05, -0.22 + e * 0.05, san + 0.012], [x + 0.03, -0.22 - e * 0.02, san + 0.01], [x + 0.1, -0.22 - e * 0.07, san + 0.005]], 0.013, 5); } });
      for (const x of [-san + 0.09, -khung - 0.05, khung + 0.05]) { k.box('wood', M.goSang, 0.13, 0.84, 0.13, x, 0, san - 0.09); k.lathe('wood', M.goSang, [[0.075, 0], [0.05, 0.05], [0.07, 0.12], [0, 0.2]], 10, x, 0.84, san - 0.09); }
      for (const y of [0.1, 0.37, 0.6]) k.box('wood', y > 0.5 ? M.goSang : M.go, san * 2 - 0.2, 0.06, y > 0.5 ? 0.1 : 0.07, 0, y, san - 0.09);
      k.fine(() => { const n = 44; for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * (san * 2 - 0.3); k.lathe('wood', M.go, [[0.02, 0], [0.036, 0.05], [0.016, 0.09], [0.034, 0.14], [0.018, 0.21]], 7, x, 0.16, san - 0.09); } });
      // thân gác: cột góc, cột áp cửa, ván bưng và khung cửa tròn để trống nhìn thông suốt
      const cao = DO.yd0 - matSan + 0.5; k.box('wood', M.go, 0.26, cao, 0.26, -T + 0.13, 0, T - 0.13); for (const e of hai) { k.box('wood', M.go, 0.17, cao, 0.2, e * (khung + 0.085), 0, T - 0.12); const v = T - 0.26 - khung - 0.17, X = e * (khung + 0.17 + v / 2); k.box('wood', M.goToi, v, cao, 0.05, X, 0, T - 0.15); k.fine(() => { for (const [y, h] of [[0.06, 0.5], [0.62, 1.5], [2.18, 0.4]] as const) { D.frame(k, 'wood', M.goSang, v - 0.03, h, X, y, T - 0.115, 0.055, 0.045); } k.box('gold', M.vang, 0.03, 1.34, 0.012, X, 0.7, T - 0.118); }); }
      const vong = (R: number, n = 48): [number, number][] => Array.from({ length: n }, (_, i): [number, number] => [Math.cos((i / n) * 6.2832) * R, tam + Math.sin((i / n) * 6.2832) * R]), y0 = tam - khung, y1 = tam + khung;
      k.box('wood', M.go, khung * 2, 0.12, 0.18, 0, y1, T - 0.13); k.box('wood', M.go, khung * 2, y0, 0.08, 0, 0, T - 0.14); k.box('wood', M.goSang, khung * 2, 0.1, 0.18, 0, y0 - 0.1, T - 0.13); k.box('wood', M.goToi, khung * 2, cao - y1 - 0.12, 0.05, 0, y1 + 0.12, T - 0.15);
      k.slab('wood', M.goSang, vong(rNgoai), 0.13, 0, 0, T - 0.13, [vong(rTrong).reverse()]); k.slab('gold', M.vang, vong(rTrong + 0.022), 0.012, 0, 0, T - 0.06, [vong(rTrong + 0.004).reverse()]);
      // các tia gỗ nối vành tròn với khung vuông: ánh sáng sao Khuê
      for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832 + 0.1963, c = Math.cos(a), s = Math.sin(a), R = khung / Math.max(Math.abs(c), Math.abs(s)); if (R - rNgoai < 0.05) continue; k.beam('wood', M.goSang, [c * (rNgoai - 0.02), tam + s * (rNgoai - 0.02), T - 0.13], [c * R, tam + s * R, T - 0.13], 0.065, 0.07); }
      // bẩy chạm đỡ hiên ở góc và ở cột áp cửa
      const bay = (x: number, x1: number, z1: number) => { k.beam('wood', M.goSang, [x, 1.35, T - 0.05], [x1, 2.32, z1], 0.12, 0.2); k.fine(() => { for (let i = 0; i < 4; i++) { const t = 0.15 + i * 0.22; k.ball('wood', M.goSang, 0.1 - i * 0.012, x + (x1 - x) * t, 1.35 + 0.97 * t - 0.1, T - 0.05 + (z1 - T) * t, 0.8, 8); } k.beam('gold', M.vang, [x, 1.33, T + 0.06], [x1, 2.27, z1 + 0.06], 0.02, 0.03); }); };
      bay(-T + 0.13, -T - 0.95, T + 0.95); for (const e of hai) bay(e * (khung + 0.085), e * (khung + 0.085), T + 0.95);
      k.box('wood', M.go, T * 2 + 0.3, 0.16, 0.16, 0, 2.42, T); k.box('wood', M.go, (T + 0.95) * 2, 0.11, 0.11, 0, 2.36, T + 0.95);
    });
    // hai lớp mái ngói ống
    for (const r of bon) k.at(0, 0, 0, r, () => { docNgoi(k, DO.d0, DO.d1, DO.d0, DO.d1, DO.yd0, DO.yd1, 26, 0.12, 0.16); k.box('plaster', M.voi, DO.d1 * 2 + 0.1, 0.16, 0.14, 0, DO.yd1 - 0.02, DO.d1); k.box('wood', M.goToi, DO.d1 * 2 - 0.2, 0.5, 0.08, 0, DO.yd1 + 0.1, DO.d1 - 0.12); boDai(k, [-DO.d0, DO.yd0 + 0.16, DO.d0], [-DO.d1, DO.yd1, DO.d1]); k.at(-DO.d0, DO.yd0 + 0.2, DO.d0, -45, () => daoCuon(k, 0.92)); });
    // mái trên: hai mặt chính chạy từ bờ nóc xuống diềm, hai đầu hồi là chái ngắn dưới vỉ ruồi
    const { t0, yt0, noc, nuaNoc: L } = DO, zh = 1.9, yh = noc - ((noc - yt0) / t0) * zh; for (const r of [0, 180]) k.at(0, 0, 0, r, () => {
      docNgoi(k, t0, L, t0, zh, yt0, yh, 19, 0, 0.14); docNgoi(k, L, L, zh, 0, yh, noc, 14, 0, 0);
      boDai(k, [-t0, yt0 + 0.14, t0], [-L, yh, zh]); boDai(k, [t0, yt0 + 0.14, t0], [L, yh, zh]); for (const e of hai) k.at(e * t0, yt0 + 0.16, t0, e * 45, () => daoCuon(k, 0.78));
      k.at(L, 0, 0, 90, () => { docNgoi(k, t0, zh, t0 - L, 0, yt0, yh, 19, 0, 0.14); k.slab('plaster', 0xb4ae9e, [[-zh, yh - 0.02], [zh, yh - 0.02], [0, noc]], 0.1, 0, 0, -0.06); k.slab('plaster', M.voi, [[-zh - 0.12, yh], [-zh + 0.12, yh], [0, noc - 0.14], [zh - 0.12, yh], [zh + 0.12, yh], [0, noc + 0.12]], 0.2, 0, 0, 0); k.fine(() => { k.ball('plaster', M.noi, 0.22, 0, yh + 0.42, 0, 1, 12); for (const e of hai) k.tube('plaster', M.noi, [[0, yh + 0.3, 0.02], [e * 0.4, yh + 0.12, 0.02], [e * 0.8, yh + 0.2, 0.02], [e * 1.1, yh + 0.1, 0.02]], 0.05, 6); }); });
    });
    k.box('plaster', M.voi, L * 2 + 0.14, 0.26, 0.24, 0, noc - 0.02, 0); k.fine(() => { for (let i = 0; i < 16; i++) for (const e of hai) k.cyl('plaster', [0x7f8c96, M.noi][i % 2], 0.07, 0.07, 0.02, (i / 15 - 0.5) * (L * 2 - 0.9), noc + 0.1, e * 0.13, 10, { rx: 90 }); });
    for (const e of hai) k.at(e * (L - 0.12), noc + 0.12, 0, 0, () => rongNoc(k, e)); k.at(0, noc + 0.22, 0, 0, () => matNguyet(k));
  });
}
