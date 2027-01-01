import * as THREE from 'three';
import { C, type Kit, type Mat } from './kit.ts';
import * as A from './arch.ts';
import * as D from './detail.ts';
import * as L from './landmarks.ts';
import * as N from './nature.ts';
import * as P from './presets.ts';
import * as X from './chua.ts';
import * as H from './hue.ts';
import { dat } from './chua-bac.ts';
import { smooth } from '../core/random.ts';

/** Di tích truyền thống ở Hà Nội, dựng riêng theo mặt bằng thật; khoảng cách trên trục chính được rút ngắn. */
type S = P.Spots;
type V3 = [number, number, number];
type XY = [number, number];
const { NAU, LIM, SON } = X, hai = [-1, 1] as const, bon = [0, 90, 180, 270] as const;
/** Gạch vồ tường Văn Miếu: đỏ nâu, thâm rêu. */ const VOVM = 0x93705f;
const GACH = 0xa86f54, VO = 0xc9a98a, ONG = 0xa06e4a;

// ------------------------------------------------------------------ cấu kiện chung
/** Cầu thang xây áp tường: chiếu nghỉ ở sau gốc toạ độ, bậc đi xuống theo +z, tay vịn ở phía `lan`. */
export function thang(k: Kit, w: number, h: number, o: { mat?: Mat; color?: number; lan?: -1 | 1; slope?: number } = {}) {
  const m = o.mat ?? 'brick', c = o.color ?? GACH, sl = o.slope ?? 1.7, L0 = h * sl, n = 8;
  k.box(m, c, w, h + 0.5, 2, 0, -0.5, -1); k.solid(w, 2, h - 0.03, 0, -1); k.floor(w, 2.2, h, h, 0, -1); k.stairs(w, h, 0, 0, c, m, 0, sl);
  for (let i = 0; i < n; i++) { const z = (L0 * (i + 0.5)) / n; k.solid(w, L0 / n, Math.max(0.05, h * (1 - (i + 1) / n) - 0.05), 0, z); if (o.lan) k.solid(0.3, L0 / n, h * (1 - i / n) + 0.9, o.lan * (w / 2 + 0.15), z); }
  if (o.lan) { k.solid(0.3, 2, h + 0.9, o.lan * (w / 2 + 0.15), -1); k.slab(m, c, [[2, 0], [2, h + 0.9], [0, h + 0.9], [-L0, 0.9], [-L0 - 0.3, 0.9], [-L0 - 0.3, 0]], 0.3, o.lan * (w / 2 + 0.15), 0, 0, [], { ry: 90 }); }
}
/** Lan can xây lửng quanh mặt thành, chừa các khoảng `ho` tính theo toạ độ dọc cạnh. */
function lanXay(k: Kit, x0: number, x1: number, z: number, y: number, c: number, ho: XY[] = [], h = 0.95) {
  let a = x0; const doan = (b: number) => { if (b - a < 0.3) return; k.box('brick', c, b - a, h, 0.4, (a + b) / 2, y, z); k.box('stone', 0xc4b69c, b - a, 0.12, 0.54, (a + b) / 2, y + h, z); k.solid(b - a, 0.4, h + 0.3, (a + b) / 2, z, y); };
  for (const [p, q] of ho) { doan(p); a = q; } doan(x1);
}
/** Cửa phụ trổ trên tường ngăn sân: một vòm, mái hai dốc. */
export function cuaPhu(k: Kit, name = '', w = 3.4, h = 3.2, c = VO) {
  H.tuongVom(k, w, h, 1.3, c, [[0, w * 0.48, h * 0.76]], { mat: 'brick' }); k.at(0, h - 0.05, 0, 0, () => A.roof(k, w + 1, 2.5, 0.9, { gable: true, color: NAU, orn: 'plain', sag: 0.2 })); for (const s of hai) k.box('plaster', 0xd8c6a4, 0.34, h, 1.5, s * (w / 2 - 0.12));
  if (name) k.sign(name, w * 0.5, 0.42, 0, h * 0.84, 0.72, { bg: '#7a2a1c' });
}
const tuong = (k: Kit, p: XY[], h = 2.4, color = VO) => { for (let i = 0; i < p.length - 1; i++) A.wall(k, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], h, { color, mat: 'brick', t: 0.45 }); };
/** Rùa đá đội bia, thân dẹt kê gần mặt nền, đầu ngóc. */
const biaRua = (k: Kit, x: number, z: number, h: number, v: number) => A.stele(k, x, z, h, { color: [0x8f938c, 0x858a84, 0x9a9b92, 0x7d827c][v % 4] });
const cayCanh = (k: Kit, at: XY[]) => at.forEach(([x, z], i) => k.on(x, z, 0, () => { k.box('stone', 0xb0aca0, 1, 0.5, 1); k.post(0, 0, 0.6, 1.5); k.at(0, 0.5, 0, 0, () => k.fine(() => D.bonsai(k, 1.1, i))); }));
/** Hoành phi, hương án và tượng ngồi trên bệ sơn son. */
function banTho(k: Kit, w: number, cao: number, o: { mat?: Mat; color?: number; hat?: 'mu' | 'hair'; ten?: string } = {}) {
  k.box('wood', 0x7a2014, w, 1, 1.7, 0, 0, -0.3); k.box('gold', 0xb08434, w + 0.1, 0.1, 1.8, 0, 1, -0.3); k.solid(w, 1.8, 3, 0, -0.3); k.at(0, 1.1, -0.4, 0, () => A.statue(k, cao, { pose: 'sit', hat: o.hat ?? 'mu', mat: o.mat ?? 'gold', color: o.color ?? C.gold }));
  k.box('gold', 0xa87a2c, w * 1.15, cao * 1.5, 0.1, 0, 1.1, -1.15); k.fine(() => { D.frame(k, 'gold', C.gold, w * 1.15, cao * 1.5, 0, 1.1, -1.08, 0.1, 0.08); D.frieze(k, 'gold', 0xc89a3c, w * 0.9, 0.24, 0.5, 0.56); });
  if (o.ten) k.sign(o.ten, Math.min(w, 2.6), 0.5, 0, cao * 1.5 + 1.2, -0.9);
}

// ------------------------------------------------------------------ Văn Miếu – Quốc Tử Giám
/** Văn Miếu Môn: khối gạch hai tầng, tầng dưới vuông trổ vòm, gác nhỏ hai lớp mái đứng giữa sân thượng. */
function vanMieuMon(k: Kit) {
  const h = 4.6, w = 9.6, d = 7, v = 0xd6d2c6, g = 0xe4e1d8; /* hai cánh cửa gỗ lim chạm rồng, mở áp vào thành cổng */ for (const e of hai) k.at(e * 1.2, 0.04, 0.4, e * -90, () => { k.box('wood', 0x5a3522, 1.25, 2.75, 0.09); k.fine(() => { D.frame(k, 'wood', 0x7a4c30, 1.2, 2.7, 0, 0.02, 0.05, 0.09, 0.05); dapNoi(k, 0, 0.35, 1, 2.1, 0.05, e, 0x7d5032, 'wood'); }); }); H.tuongVom(k, w, h, d, v, [[0, 2.6, 3.7]], { mat: 'plaster', vanh: g }); k.box('plaster', g, w + 0.5, 0.26, d + 0.5, 0, h - 0.14, 0);
  for (const r of [0, 180]) k.at(0, 0, 0, r, () => { k.fine(() => { for (const s of hai) { D.frame(k, 'plaster', g, 1.7, 2.7, s * 2.9, 0.9, d / 2 + 0.03, 0.1, 0.08); /* rồng, hổ đắp nổi trong ô */ dapNoi(k, s * 2.9, 0.95, 1.6, 2.6, d / 2 + 0.01, s, 0xcfcabb); k.box('plaster', g, 0.3, h, 0.14, s * 1.85, 0, d / 2 + 0.04); } k.box('plaster', g, w, 0.16, 0.14, 0, 3.95, d / 2 + 0.04); }); for (const s of hai) k.at(s * (w / 2 + 0.45), 0, d / 2 - 0.5, 0, () => { // hai trụ lồng đèn áp sát góc cổng, nghê trên đỉnh
    k.box('plaster', 0xa8a498, 1.3, 0.9, 1.3); k.box('plaster', v, 0.95, 5.6, 0.95, 0, 0.9, 0); k.solid(1.3, 1.3, 7); k.box('plaster', g, 1.3, 0.2, 1.3, 0, 6.5, 0); k.box('plaster', v, 0.9, 0.95, 0.9, 0, 6.7, 0); k.box('plaster', g, 1.35, 0.2, 1.35, 0, 7.65, 0); k.at(0, 7.85, 0, 0, () => X.suTu(k, 0.95, 0xa79a80)); k.fine(() => { for (const q of [0, 90, 180, 270]) k.at(0, 0, 0, q, () => { D.cauDoiVua(k, 'plaster', 0.6, 4.6, 0.48); D.frame(k, 'plaster', g, 0.7, 0.8, 0, 6.78, 0.46, 0.08, 0.05); }); }); }); });
  for (const r of [0, 180]) k.at(0, h, 0, r, () => { k.box('plaster', v, w, 0.85, 0.32, 0, 0.1, d / 2 - 0.2); k.solid(w, 0.32, 1, 0, d / 2 - 0.2); k.box('plaster', g, w + 0.12, 0.1, 0.44, 0, 0.92, d / 2 - 0.2); k.fine(() => { for (let i = 0; i < 6; i++) D.frame(k, 'plaster', g, 1.3, 0.5, (i - 2.5) * 1.55, 0.28, d / 2 - 0.03, 0.06, 0.04); }); }); for (const s of hai) k.box('plaster', v, 0.4, 0.85, d - 0.8, s * (w / 2 - 0.2), h + 0.1, 0);
  k.at(0, h + 0.1, 0, 0, () => {
    const a = 6.4, b = 4.2, t = 3.1, L = [-1, 0, 1].map((i) => A.archWin(i ? 0.95 : 1.5, i ? 1.9 : 2.3).map(([p, q]): XY => [p + i * 2, q + 0.25]));
    for (const [r, l, o] of [[0, a, b], [180, a, b], [90, b, a], [270, b, a]] as const) k.at(0, 0, 0, r, () => { const S0 = r % 180 ? [L[1]] : L; k.slab('plaster', v, [[-l / 2, 0], [l / 2, 0], [l / 2, t], [-l / 2, t]], 0.35, 0, 0, o / 2 - 0.175, S0); k.fine(() => { for (const p of S0) D.archRing(k, 'plaster', g, p.slice(1), o / 2 + 0.03, 0.14); for (const s of hai) { k.box('plaster', g, 0.34, t, 0.12, s * (l / 2 - 0.18), 0, o / 2 + 0.03); D.balusters(k, 'plaster', g, 1.3, 0, 0.25, o / 2 - 0.1, 0.6); } }); }); /* chuông đúc năm 2000: cao 2,1 m, đường kính 0,99 m */ k.at(0, 0.35, 0, 0, () => { k.lathe('metal', C.bronze, [[0.48, 0], [0.495, 0.1], [0.43, 0.24], [0.39, 1], [0.35, 1.55], [0.2, 1.8], [0, 1.84]], 28); k.fine(() => { for (const y of [0.3, 0.95, 1.1, 1.6]) k.add('metal', 0x8f7638, new THREE.TorusGeometry(y < 0.5 ? 0.43 : y < 1.2 ? 0.395 : 0.35, 0.012, 5, 30).rotateX(Math.PI / 2).translate(0, y, 0)); D.dragon(k, [[-0.2, 1.8, 0], [-0.17, 2, 0], [0, 2.08, 0], [0.17, 2, 0], [0.2, 1.8, 0]], 0.04, { mat: 'metal', color: C.bronze, mane: 0x8f7638, legs: false }); }); k.box('wood', LIM, 2.6, 0.2, 0.2, 0, 2.1, 0); });
    k.at(0, t - 0.05, 0, 0, () => { A.roof(k, a + 0.8, b + 0.8, 0.5, { mat: 'plaster', color: 0x8f8b7e, orn: 'plain', ridge: 0.8, lift: 0.36, ridgeColor: 0xc4c0b4 }); k.box('plaster', v, a * 0.74, 1.35, b * 0.66, 0, 0.3, 0); for (const r of [0, 180]) k.at(0, 0, 0, r, () => { k.sign('文廟門', 2.4, 0.62, 0, 1, b * 0.33 + 0.05, { bg: '#4a4034', fg: '#f0e4c4' }); }); k.at(0, 1.6, 0, 0, () => A.roof(k, a * 0.74 + 0.7, b * 0.66 + 0.7, 0.66, { mat: 'plaster', color: 0x8f8b7e, orn: 'dragon', ridge: 0.75, lift: 0.4, ridgeColor: 0xc4c0b4 })); });
  });
}
/** Phù điêu vôi vữa nổi thấp: thân rồng uốn chữ S lẫn trong mây xoắn, cùng màu vôi với nền nên chỉ thấy nhờ bóng đổ. */
function dapNoi(k: Kit, x: number, y: number, w: number, h: number, z: number, q: number, c: number, mat: Mat = 'plaster') {
  const f = (t: number): V3 => [x + q * Math.sin(t * 5.4 + 0.5) * w * 0.26 * (1 - t * 0.25), y + h * (0.16 + t * 0.62), z]; k.tube(mat, c, Array.from({ length: 12 }, (_, i) => f(i / 11)), 0.075, 7); for (let i = 0; i < 22; i++) { const p = f(i / 21), t = f(i / 21 + 0.01), a = Math.atan2(t[1] - p[1], t[0] - p[0]); k.slab(mat, c, [[-0.035, 0], [0.035, 0], [0, 0.1]], 0.05, p[0] - Math.sin(a) * 0.06, p[1] + Math.cos(a) * 0.06, z + 0.02, [], { rz: (a * 180) / Math.PI }); }
  const d = f(1.04); k.ball(mat, c, 0.14, d[0], d[1] + 0.03, z, 0.85, 10); for (const e of hai) k.tube(mat, c, [[d[0], d[1] + 0.1, z + 0.03], [d[0] + e * 0.12, d[1] + 0.24, z + 0.05], [d[0] + e * 0.24, d[1] + 0.2, z + 0.03]], 0.022, 5);
  for (let i = 0; i < 26; i++) { const a = i * 2.39, r = Math.sqrt((i + 0.5) / 26), X0 = x + Math.cos(a) * r * w * 0.42, Y0 = y + h * (0.5 + Math.sin(a) * r * 0.42), R = 0.07 + ((i * 7) % 5) * 0.012, e = i % 2 ? 1 : -1; k.tube(mat, c, [[X0 - e * R * 2, Y0 - R * 0.6, z], [X0, Y0 - R, z + 0.01], [X0 + e * R, Y0, z + 0.015], [X0, Y0 + R, z + 0.015], [X0 - e * R * 0.6, Y0 + R * 0.2, z + 0.01], [X0, Y0, z + 0.01]], 0.02, 5); }
}
/** Trụ biểu nghi môn: thân vuông, ô lồng đèn; hai trụ giữa đội nghê, hai trụ ngoài đội bốn chim phượng chắp đuôi. */
function truBieu(k: Kit, h: number, giua: boolean) {
  const v = 0xd9d5c8, g = 0xe6e3da; k.solid(1.25, 1.25, h + 2); k.box('stone', 0xa8a294, 1.3, 0.3, 1.3); k.box('plaster', v, 1.12, h * 0.16, 1.12, 0, 0.3, 0); k.box('plaster', v, 0.8, h, 0.8, 0, 0.3, 0); for (const [y, a, t] of [[0.17, 1.2, 0.1], [0.755, 1, 0.1], [0.785, 1.14, 0.09], [0.955, 1.02, 0.1], [0.985, 1.2, 0.12]] as const) k.box('plaster', g, a, t, a, 0, 0.3 + h * y, 0);
  k.fine(() => { for (const r of bon) k.at(0, 0.3, 0, r, () => { D.frame(k, 'plaster', g, 0.6, h * 0.53, 0, h * 0.2, 0.41, 0.045, 0.04); D.cauDoiVua(k, 'plaster', h * 0.23, h * 0.46, 0.41); D.frame(k, 'plaster', g, 0.62, h * 0.13, 0, h * 0.815, 0.41, 0.06, 0.05); k.ball('plaster', g, h * 0.03, 0, h * 0.88, 0.4, 1, 8); }); });
  k.at(0, 0.3 + h + 0.1, 0, 0, () => { if (giua) X.suTu(k, 0.95, 0xb4ae9e); else { k.lathe('plaster', g, [[0.4, 0], [0.34, 0.1], [0.16, 0.2], [0.12, 0.7], [0, 0.95]], 12); for (const r of bon) k.at(0, 0.1, 0, r + 45, () => { k.tube('plaster', g, [[0, 0.95, 0], [0, 0.6, 0.12], [0, 0.22, 0.24], [0, 0.12, 0.44], [0, 0.34, 0.6], [0, 0.52, 0.55]], 0.075, 7); k.ball('plaster', g, 0.075, 0, 0.55, 0.57, 0.9, 8); k.fine(() => { for (const e of hai) k.sheet('plaster', g, 4, 3, (a, b) => [e * (0.04 + a * 0.24), 0.2 + b * 0.34 * (1 - a * 0.3) + a * 0.1, 0.34 - a * 0.1 - b * 0.12]); }); }); } });
}
/** Cửa phụ hai bên: vòm nhỏ, hai lớp mái ngắn chồng nhau. */
function cuaBen(k: Kit) {
  const v = 0xd6d2c6, g = 0xe4e1d8; H.tuongVom(k, 3.4, 3.3, 1.5, v, [[0, 1.2, 2.3]], { mat: 'plaster', vanh: g }); k.fine(() => { for (const r of [0, 180]) k.at(0, 0, 0, r, () => { for (const s of hai) k.box('plaster', g, 0.26, 3.3, 0.12, s * 1.55, 0, 0.78); }); }); k.at(0, 3.25, 0, 0, () => { A.roof(k, 4.3, 2.4, 0.5, { mat: 'plaster', color: 0x8f8b7e, ridgeColor: 0xc4c0b4, orn: 'plain', lift: 0.4, ridge: 0.75 }); k.box('plaster', v, 2.5, 0.75, 0.95, 0, 0.25, 0); k.at(0, 0.95, 0, 0, () => A.roof(k, 3.4, 1.9, 0.6, { mat: 'plaster', color: 0x8f8b7e, ridgeColor: 0xc4c0b4, orn: 'plain', lift: 0.4, ridge: 0.7 })); });
}
/** Nhà bia dài 11 gian, 20 bia trên lưng rùa xếp hai hàng, mặt bia quay về giếng. */
const nhaBia = (k: Kit, n: number) => {
  const l = 13.4; k.box('stone', C.stone, l + 0.8, 1.4, 6.6, 0, -1, 0); k.box('stone', 0xc4c0b4, l + 1, 0.12, 6.8, 0, 0.3, 0); k.floor(l + 0.8, 6.6, 0.42);
  k.at(0, 0.42, 0, 0, () => { for (let i = 0; i < 10; i++) for (const q of [0, 1]) biaRua(k, (i - 4.5) * 1.3, q ? 1.2 : -1.5, 1.75 + ((i * 7 + q * 3 + n) % 4) * 0.09, i + q + n); for (let i = 0; i < 6; i++) for (const q of hai) { const x = (i / 5 - 0.5) * (l - 0.3); k.cyl('wood', LIM, 0.13, 0.14, 3, x, 0, q * 3, 10); k.post(x, q * 3, 0.16, 3); } for (const q of hai) k.box('wood', LIM, l, 0.2, 0.14, 0, 2.7, q * 3); k.fine(() => { for (let i = 0; i < 6; i++) { const x = (i / 5 - 0.5) * (l - 0.3); k.box('wood', 0x7a4c30, 0.12, 0.2, 6, x, 2.85, 0); k.box('wood', 0x7a4c30, 0.12, 0.2, 3, x, 3.6, 0); } }); k.at(0, 2.85, 0, 0, () => A.roof(k, l + 1.4, 7.8, 2.1, { gable: true, color: NAU, orn: 'plain', sag: 0.2 })); });
};
/** Đôi cá chép chầu bình móc trên nóc Đại Trung Môn, mình cá ghép mảnh sành xanh trắng. Cỡ cá ước theo ảnh. */
function caChauBinh(k: Kit, l: number) {
  k.lathe('smooth', 0x3f6f8a, [[0.1, 0], [0.16, 0.06], [0.07, 0.14], [0.24, 0.36], [0.26, 0.5], [0.09, 0.68], [0.14, 0.8], [0, 0.86]], 18); k.fine(() => { for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; k.box('smooth', i % 2 ? 0xe8ece8 : 0x6fa0b4, 0.09, 0.1, 0.02, Math.sin(a) * 0.255, 0.4, Math.cos(a) * 0.255, { ry: (a * 180) / Math.PI }); } });
  for (const e of hai) k.at(e * l, 0, 0, e > 0 ? 180 : 0, () => { // đầu quay về bình, đuôi vểnh
    const d = (t: number): V3 => [0.62 - t * 1.35, 0.3 + 0.1 * Math.cos(t * 3.1) + 0.62 * t ** 3, 0], r = (t: number) => 0.2 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.78)) ** 0.8 + 0.03;
    k.sheet('smooth', 0x5f93a6, 12, 18, (u, v) => { const a = u * Math.PI * 2, [x, y] = d(v), q = r(v); return [x, y + Math.cos(a) * q * 1.15, -Math.sin(a) * q * 0.72]; }, [3, 4]);
    k.slab('smooth', 0x3f6f8a, [[0, 0], [-0.34, 0.34], [-0.2, 0.06], [-0.4, -0.1]], 0.05, -0.68, 0.84, 0); k.slab('smooth', 0x3f6f8a, [[0.3, 0], [0.16, 0.2], [-0.1, 0.16], [-0.3, 0]], 0.04, 0.02, 0.56, 0);
    k.fine(() => { for (const g of hai) { k.ball('smooth', 0xf2efe4, 0.045, 0.5, 0.45, g * 0.1, 1, 8); k.ball('smooth', 0x1a1a1a, 0.024, 0.52, 0.46, g * 0.135, 1, 6); k.slab('smooth', 0x3f6f8a, [[0, 0], [-0.2, -0.16], [-0.06, 0.05]], 0.03, 0.26, 0.28, g * 0.16); for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) { const t = 0.28 + j * 0.075, a = (0.55 + i * 0.5 + (j % 2) * 0.25) * g, [x, y] = d(t), q = r(t); k.ball('smooth', (i + j) % 3 ? 0xdfe8e4 : 0x86b4c0, 0.034, x, y + Math.cos(a) * q * 1.15, Math.sin(a) * q * 0.74, 0.9, 5); } } });
  });
}
/** Rồng vẽ trên cánh cửa: thân uốn khúc thuôn về đuôi, có vây lưng, bốn chân và đầu há miệng; chỉ là nét vẽ phẳng. */
function rongVe(w: number, h: number, g: number): THREE.BufferGeometry {
  const p = (t: number): XY => [g * Math.sin(t * 8.4 + 0.4) * w * 0.27 * (1 - 0.2 * t), h * (0.13 + t * 0.62)], r = (t: number) => 0.022 + 0.05 * Math.sin(Math.PI * Math.min(1, t * 0.72 + 0.1)), v: number[] = [], tg = (a: XY, b: XY, c: XY) => { for (const q of [a, b, c, c, b, a]) v.push(q[0], q[1], 0); };
  const n = 46, ng = (t: number): XY => { const a = p(t - 0.01), b = p(t + 0.01), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, o = (t: number, d: number): XY => { const a = p(t), m = ng(t); return [a[0] + m[0] * d, a[1] + m[1] * d]; };
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; tg(o(a, r(a)), o(a, -r(a)), o(b, r(b))); tg(o(b, r(b)), o(a, -r(a)), o(b, -r(b))); if (i % 2) tg(o(a, r(a)), o(b, r(b)), o(a - 0.012, r(a) + 0.045)); }
  for (const t of [0.3, 0.42, 0.66, 0.78]) { const c = t > 0.5 ? -1 : 1, a = o(t, c * 0.04), b = o(t - 0.03, c * 0.17), e = o(t + 0.02, c * 0.2); tg(o(t - 0.025, c * 0.03), o(t + 0.025, c * 0.03), b); for (const q of [-0.03, 0, 0.03]) tg(b, [e[0] + q, e[1] + 0.02], [e[0] + q * 1.6, e[1] + 0.07]); void a; }
  const d = p(1), f = -g, H = (x: number, y: number): XY => [d[0] + f * x, d[1] + y]; for (const [a, b, c] of [[[-0.08, -0.04], [0.06, -0.03], [-0.06, 0.13]], [[0.06, -0.03], [0.2, 0.06], [-0.06, 0.13]], [[0.03, -0.02], [0.17, -0.03], [0.02, -0.08]], [[-0.06, 0.11], [-0.02, 0.12], [-0.17, 0.24]], [[0, 0.11], [0.04, 0.1], [-0.07, 0.25]], [[-0.07, 0.02], [-0.07, 0.1], [-0.22, 0.08]], [[-0.07, -0.03], [-0.08, 0.04], [-0.2, -0.03]]] as [XY, XY, XY][]) tg(H(...a), H(...b), H(...c));
  const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2)); e.computeVertexNormals(); return e;
}
/** Ba cặp cửa son hai cánh ở hàng cột giữa Đại Thành Môn, mặt cánh vẽ rồng mây; gian giữa mở vào được. */
function cuaRongMay(k: Kit, gap: number, h: number) {
  const ve = (w: number, g: number) => { k.box('wood', SON, w, h, 0.07); k.solid(w, 0.16, h); k.fine(() => { for (const z of [0.045, -0.045]) { D.frame(k, 'gold', 0xb98a3a, w - 0.1, h - 0.12, 0, 0.06, z, 0.04, 0.02); k.at(0, 0, z, 0, () => k.add('gold', 0xc89a3c, rongVe(w, h, g))); for (let i = 0; i < 9; i++) k.add('gold', 0xb88c38, new THREE.TorusGeometry(0.06 + (i % 3) * 0.02, 0.012, 4, 10, 4.6).translate(g * (((i * 0.37) % 0.8) - 0.4) * w, h * (0.12 + i * 0.093), z)); k.ring(1, 0, () => k.add('metal', 0x8f7638, new THREE.TorusGeometry(0.07, 0.013, 5, 14).translate(-g * (w / 2 - 0.16), h * 0.45, z * 1.4))); } }); };
  for (const i of [-1, 0, 1]) k.at(i * gap, 0, 0, 0, () => { const w = (gap - 0.4) / 2; for (const e of hai) if (i) k.at((e * w) / 2, 0.16, 0, 0, () => ve(w - 0.02, e)); else k.at(e * w, 0.16, w / 2, 90, () => ve(w, e)); k.box('wood', LIM, gap, 0.2, 0.24, 0, h + 0.16, 0); if (i) k.box('wood', LIM, gap, 0.16, 0.2); });
  for (const i of [-1.5, -0.5, 0.5, 1.5]) A.column(k, i * gap, 0, h + 1.5, { r: 0.17, color: LIM });
}
/** Hạc đồng đứng trên lưng rùa. */
const hacRua = (k: Kit, x: number, z: number, h: number) => k.at(x, 0, z, 0, () => { const c = C.bronze; k.ball('metal', c, 0.46, 0, 0.16, 0, 0.5, 14); k.ball('metal', c, 0.13, 0, 0.3, 0.55, 0.9, 10); for (const a of hai) for (const b of hai) k.ball('metal', c, 0.12, a * 0.36, 0.06, b * 0.3, 0.6, 8); k.solid(0.9, 1, 1.5); k.at(0, 0.3, 0, 0, () => A.crane(k, 0, 0, h)); });
/** Chuông treo trên giá gỗ; cao và đường kính tính bằng mét. */
const chuongGia = (k: Kit, h: number, gia = true) => { if (gia) { for (const e of hai) { k.cyl('wood', LIM, 0.09, 0.1, h + 1.25, e * (h * 0.48 + 0.25), 0, 0, 10); k.box('wood', LIM, 0.2, 0.14, 0.9, e * (h * 0.48 + 0.25), 0, 0); } k.box('wood', LIM, h * 0.96 + 1, 0.18, 0.18, 0, h + 1.15, 0); k.solid(h + 0.6, 0.6, 2); } k.at(0, 0.35, 0, 0, () => X.chuong(k, h)); };
export function vanMieu(k: Kit, s: S) {
  k.biome = 'grass'; k.oldTown = true; k.radius = 150; k.reu = 0.9; k.xen = 160; k.batTrang = true; k.rough(0.3, 0.02, 140); k.start = { x: 0, z: 110, r: 180 }; k.path([[-150, 122], [150, 122]], 9, 'asphalt'); k.pave(0, 106, 44, 24, 'brick'); k.path([[0, 122], [0, -30]], 5, 'brick');
  for (const [x, c] of [[-7.6, 5], [-3.3, 6.4], [3.3, 6.4], [7.6, 5]]) k.at(x, 0, 104, 0, () => k.vuaCo(() => truBieu(k, c, Math.abs(x) < 5))); /* tứ trụ nghi môn đứng rời, thấp hơn cổng */ for (const q of hai) k.at(q * 15, 0, 101, 0, () => { k.box('stone', C.stone, 2.4, 0.5, 2.4); for (const a of hai) for (const b of hai) k.cyl('brick', VO, 0.16, 0.18, 2.4, a * 0.85, 0.5, b * 0.85, 8); k.at(0, 2.8, 0, 0, () => A.roof(k, 3.2, 3.2, 1.2, { color: NAU, orn: 'plain', ridge: 0.4 })); A.stele(k, 0, 0, 1.7, { r: 0, turtle: false, text: 'HẠ MÃ' }); });
  k.at(0, 0, 88, 0, () => k.vuaCo(() => vanMieuMon(k))); for (const q of hai) { k.at(q * 9.2, 0, 88, 0, () => k.vuaCo(() => cuaBen(k))); tuong(k, [[q * 10.9, 88], [q * 36, 88], [q * 36, -146]], 2.6, VOVM); tuong(k, [[q * 5.8, 88], [q * 7.5, 88]], 2.6, VOVM); }
  // Sân thứ nhất và thứ hai: vườn cây, hai hồ nước, Đại Trung Môn ba gian.
  for (const q of hai) { X.hoSen(k, q * 22, 70, 7, 9, { square: true, sen: 26 }); X.hoSen(k, q * 23, 34, 6, 7, { square: true, sen: 20 }); }
  const ngan = (z: number, g: number, x: number, t: string[], b = 36) => { for (const [i, q] of hai.entries()) { k.at(q * x, 0, z, 0, () => k.vuaCo(() => cuaPhu(k, t[i], 3.4, 3.2, VOVM))); tuong(k, [[q * g, z], [q * (x - 1.7), z]], 2.4, VOVM); tuong(k, [[q * (x + 1.7), z], [q * b, z]], 2.4, VOVM); k.path([[q * x, z + 8], [q * x, z - 8]], 2.6, 'brick'); } };
  k.at(0, 0, 52, 0, () => X.dien(k, 11.4, 6, { bays: 3, base: 0.35, h: 3, front: 'mo', back: 'mo', name: 'ĐẠI TRUNG MÔN', kieu: 'bit', steps: 9 })); k.at(0, 6.3, 52, 0, () => caChauBinh(k, 1.7)); ngan(52, 6.2, 14, ['THÀNH ĐỨC', 'ĐẠT TÀI']);
  k.at(0, 0, 18, 0, () => L.khueVanCac(k)); ngan(18, 3.4, 14, ['BÍ VĂN', 'SÚC VĂN']);
  // Giếng Thiên Quang và hai dãy bia tiến sĩ.
  k.pond(0, -8, 13, 11.5, true, 2.4); for (const [a, b, c, e] of [[0, 4.4, 28.2, 0.5], [0, -20.4, 28.2, 0.5], [-13.9, -8, 0.5, 25], [13.9, -8, 0.5, 25]]) k.at(a, 0, b, 0, () => { k.box('brick', 0xb8866a, c, 1.75, e, 0, -1, 0); k.box('stone', 0xc4b69c, c + 0.1, 0.12, e + 0.16, 0, 0.75, 0); k.solid(c, e, 1); k.fine(() => { const L0 = Math.max(c, e), n = Math.round(L0 / 0.9); for (let i = 0; i < n; i++) { const p = ((i + 0.5) / n - 0.5) * L0; k.box('stone', 0x6a4a3a, c > e ? 0.42 : c + 0.02, 0.3, c > e ? e + 0.02 : 0.42, c > e ? p : 0, 0.22, c > e ? 0 : p); } }); });
  k.path([[0, 14], [0, 8], [18, 7], [18, -23], [0, -24], [0, -34]], 4, 'brick'); k.path([[0, 8], [-18, 7], [-18, -23], [0, -24]], 4, 'brick');
  for (const q of hai) k.at(q * 28, 0, -8, -q * 90, () => { for (const e of hai) k.at(e * 9.8, 0, 0, 0, () => nhaBia(k, e + (q > 0 ? 4 : 0) + 1)); k.box('stone', C.stone, 4.8, 1.4, 5.4, 0, -1, 0); k.floor(4.8, 5.4, 0.4); k.at(0, 0.4, 0, 0, () => { A.altar(k, 0, -1.2, 1.8); for (const a of hai) for (const b of hai) { k.cyl('wood', LIM, 0.15, 0.16, 3.4, a * 2, 0, b * 2.2, 10); k.post(a * 2, b * 2.2, 0.17, 3); } k.at(0, 3.2, 0, 0, () => { A.roof(k, 5.8, 6.4, 1, { color: NAU, orn: 'plain', ridge: 0.7 }); k.box('wood', LIM, 2.8, 0.9, 3, 0, 0.5, 0); k.at(0, 1.3, 0, 0, () => A.roof(k, 4, 4.4, 1.4, { color: NAU, orn: 'plain', ridge: 0.45 })); }); }); });
  // Đại Thành Môn, sân đại bái, hai dãy tả vu hữu vu, Đại Bái Đường và điện Đại Thành.
  k.at(0, 0, -36, 0, () => X.dien(k, 12.6, 7, { bays: 3, base: 0.5, h: 3.2, front: 'mo', back: 'mo', name: 'ĐẠI THÀNH MÔN', kieu: 'bit', den: false })); k.at(0, 0.5, -36, 0, () => cuaRongMay(k, 11.4 / 3, 2.6)); ngan(-36, 6.8, 16, ['KIM THANH', 'NGỌC CHẤN']); k.pave(0, -54, 44, 28, 'brick'); k.path([[0, -30], [0, -62]], 5, 'stone');
  for (const q of hai) k.at(q * 28, 0, -56, -q * 90, () => X.hanhLang(k, 30, { d: 5, h: 2.8 }));
  k.at(0, 0, -53, 0, () => { A.incense(k, 0, 0, 1.3); for (const q of hai) { k.at(q * 5, 0, 2, 0, () => { k.box('stone', 0xa5a195, 0.9, 0.5, 1.2); k.at(0, 0.5, 0, 0, () => X.suTu(k, 1, 0x9a968a)); k.solid(0.9, 1.2, 1.6); }); } }); cayCanh(k, [[-12, -48], [12, -48], [-12, -58], [12, -58]]);
  k.at(0, 0, -68, 0, () => X.lienHoan(k, 0, [
    { w: 34, d: 9, o: { bays: 9, front: 'mo', kieu: 'bit', h: 3.1, name: 'ĐẠI BÁI ĐƯỜNG', gapB: 7, bonCot: true }, in: (q) => { for (const e of hai) hacRua(q, e * 1.9, -1.1, 2); q.at(13.4, 0, 0, 0, () => chuongGia(q, 1.3)); q.at(0, 0, -1.4, 0, () => { q.box('wood', 0x8a1f14, 2.6, 1.1, 0.8); q.box('gold', 0xb98a3a, 2.7, 0.1, 0.9, 0, 1.08, 0); q.solid(2.6, 0.9, 1.4); q.sign('VẠN THẾ SƯ BIỂU', 3.2, 0.8, 0, 3, 0.2); }); } }, { w: 0, d: 5, t: 'san' },
    { w: 34, d: 12, o: { bays: 9, kieu: 'bit', h: 3.4, base: 0.6, name: 'ĐẠI THÀNH ĐIỆN', col: SON }, in: (q) => { q.at(0, 0, -3.2, 0, () => banTho(q, 3.4, 1.9, { mat: 'smooth', color: 0xa8432c, ten: 'KHỔNG TỬ' })); for (const e of hai) for (const [i, x] of [7, 11.4].entries()) q.at(e * x, 0, -3.4, 0, () => banTho(q, 2.2, 1.5, { mat: 'smooth', color: [0x3f5f7a, 0x5a7a4a][i] })); q.lamp(-7, 2.8, 0, 0xffb860, 1.2); q.lamp(7, 2.8, 0, 0xffb860, 1.2); } },
  ], {}));
  for (const q of hai) k.path([[q * 22, -56], [q * 22, -102], [0, -102]], 3, 'brick');
  // bó vỉa gạch hai bên trục chính, chừa chỗ lối ngang
  for (const q of hai) for (const [a, b] of [[84, 56.5], [47, 27.5], [14.5, 10.5]]) { const n = Math.round((a - b) / 3); for (let i = 0; i < n; i++) k.on(q * 2.62, a + ((i + 0.5) / n) * (b - a), 0, () => k.box('brick', 0x8f6f60, 0.16, 0.42, (a - b) / n - 0.02, 0, -0.3, 0)); }
  // Khu Thái Học dựng lại năm 1999–2000.
  k.at(0, 0, -99, 0, () => cuaPhu(k, 'THÁI HỌC', 5, 4)); tuong(k, [[-36, -99], [-2.4, -99]], 2.4, VOVM); tuong(k, [[2.4, -99], [36, -99]], 2.4, VOVM); k.pave(0, -108, 40, 16, 'brick'); k.path([[0, -92], [0, -114]], 4, 'brick');
  for (const q of hai) k.at(q * 24, 0, -108, 0, () => X.gac(k, 4.4, 2, { bell: q < 0, drum: q > 0, h: 2.6 }));
  k.at(0, 0, -121, 0, () => X.dien(k, 32, 9, { bays: 9, kieu: 'bit', h: 3.2, base: 0.6, front: 'mo', name: 'THÁI HỌC ĐƯỜNG', gapB: 3, back: 'tuong' }));
  k.at(0, 0, -138, 0, () => { X.dien(k, 28, 11, { bays: 7, h: 3.8, base: 0.6, tiers: 2, name: 'HẬU ĐƯỜNG', col: LIM }); k.at(0, 0.6, -2.6, 0, () => banTho(k, 3, 2, { mat: 'metal', color: 0x8a6a34, ten: 'CHU VĂN AN' })); for (const e of hai) k.lamp(e * 6, 3.2, -138 + 138, 0xffb860, 1.1); }); tuong(k, [[-36, -146], [36, -146]], 2.6, VOVM);
  for (const [x, z] of [[-9, 70], [9, 70], [-31, 58], [31, 58], [-9, 34], [9, 34], [-32, 26], [32, 26]]) k.tree('round', x, z, 1.5); for (const [x, z] of [[-10, 60], [10, 60], [-32, 80], [32, 80]]) k.tree('frangipani', x, z, 1.1); k.tree('banyan', -30, -122, 0.9); k.tree('banyan', 30, -122, 0.9);
  X.cay(k, [['round', 60], ['frangipani', 16], ['bush', 24]], 30, 148); P.people(k, 'bac', [[3, 78], [-4, 40], [18, 4], [-18, -16], [6, -50], [-8, -112]]);
  dat(k, s, [[0, 94], [0, 25], [-17, -8], [19, -14], [0, -46], [0, -84], [0, -110]]);
}

// ------------------------------------------------------------------ Hoàng thành Thăng Long
/** Đoan Môn: khối gạch vồ, đá dài 46,5 m cao 6 m, năm vòm cuốn đối xứng, vọng lâu tám mái; cầu thang phía sau lên mặt thành. */
function doanMon(k: Kit) {
  const h = 6, d = 13, c = 0x968a78, w = 46.5; H.tuongVom(k, w, h, d, c, [[-15.2, 2.5, 3], [-4.6, 2.6, 3.6], [0, 3.6, 4.2], [4.6, 2.6, 3.6], [15.2, 2.5, 3]], { mat: 'brick', vanh: 0xb8b2a4 }); k.floor(w, d, h); k.box('stone', 0xc6bda8, w + 0.5, 0.26, d + 0.5, 0, h - 0.26, 0);
  k.fine(() => { for (const r of [0, 180]) k.at(0, 0, 0, r, () => { for (const e of hai) for (const [x, y] of [[2.4, 3], [6.3, 2.4]]) k.box('stone', 0xa8a498, 0.55, y, 0.12, e * x, 0, d / 2 + 0.03); k.box('stone', 0x86806f, 14, 0.24, 0.14, 0, 4.75, d / 2 + 0.03); for (let i = 0; i < 150; i++) { const x = ((i * 7.31) % w) - w / 2, y = 0.3 + ((i * 2.77) % 5.1); if (y < 4.5 && (Math.abs(x) < 7 || Math.abs(Math.abs(x) - 15.2) < 1.8)) continue; k.box('stone', [0xb0a690, 0x7c7060, 0xa08468][i % 3], 0.7 + (i % 4) * 0.2, 0.3, 0.03, x, y, d / 2 + 0.004); } for (let j = 1; j < 12; j++) k.box('brick', 0x8a6248, w, 0.02, 0.02, 0, j * 0.48, d / 2 + 0.005); }); });
  lanXay(k, -w / 2, w / 2, d / 2 - 0.2, h, c); lanXay(k, -w / 2, w / 2, -d / 2 + 0.2, h, c, [[-21.4, -18.6], [18.6, 21.4]]); for (const s of hai) k.at(s * (w / 2 - 0.2), 0, 0, 90, () => lanXay(k, -d / 2, d / 2, 0, h, c));
  for (const s of hai) k.at(s * 20, 0, -d / 2 - 2, 180, () => thang(k, 2.8, h, { color: c, lan: s > 0 ? -1 : 1 }));
  k.sign('ĐOAN MÔN', 3, 0.85, 0, 4.9, d / 2 + 0.07, { bg: '#8a8474', fg: '#3a2a20' });
  k.at(0, h, 0, 0, () => { // lầu xây quét vôi vàng: tầng dưới ba vòm thông, sân thượng lan can, gác nhỏ hai lớp mái
    const v = 0xe0b04a, tr = 0xe8cf8c; k.floor(1, 1, 0); H.tuongVom(k, 11, 3.5, 7, v, [[-3.5, 1.7, 2.4], [0, 1.8, 2.5], [3.5, 1.7, 2.4]], { vanh: tr }); for (const [y, e] of [[3.2, 0.3], [3.45, 0.55]]) k.box('plaster', tr, 11 + e, 0.2, 7 + e, 0, y, 0);
    k.at(0, 3.65, 0, 0, () => { for (const [r, l, o] of [[0, 11, 3.5], [180, 11, 3.5], [90, 7, 5.5], [270, 7, 5.5]]) k.at(0, 0, 0, r, () => { k.box('plaster', tr, l + 0.2, 0.12, 0.26, 0, 0.72, o); k.fine(() => D.balusters(k, 'plaster', tr, l, 0, 0, o, 0.72)); for (let i = 0; i < 4; i++) k.box('plaster', v, 0.34, 0.95, 0.34, (i / 3 - 0.5) * l, 0, o); });
      k.box('plaster', v, 5, 2.4, 3.8); for (const r of [0, 180]) k.at(0, 0, 0, r, () => { k.slab('stone', 0x3a2c1e, A.archWin(1.3, 1.8), 0.08, 0, 0.1, 1.9); k.fine(() => { D.archRing(k, 'plaster', tr, A.archWin(1.3, 1.8).slice(1).map(([p, q]): XY => [p, q + 0.1]), 1.95, 0.16); for (const s of hai) { D.frame(k, 'plaster', tr, 1, 1.1, s * 1.65, 0.7, 1.93, 0.08, 0.06); k.cyl('plaster', 0x6a5a3a, 0.3, 0.3, 0.05, s * 1.65, 1.25, 1.9, 16, { rx: 90 }); k.box('plaster', tr, 0.26, 2.4, 0.1, s * 2.38, 0, 1.92); } }); });
      k.at(0, 2.35, 0, 0, () => { A.roof(k, 6.6, 5.4, 0.9, { color: 0x8a5238, orn: 'plain', ridge: 0.75, lift: 0.6 }); k.box('plaster', v, 3.8, 1.1, 2.6, 0, 0.6, 0); k.at(0, 1.65, 0, 0, () => A.roof(k, 5.4, 4.2, 1.2, { color: 0x8a5238, orn: 'dragon', ridge: 0.7, lift: 0.7 })); }); });
    for (const s of hai) k.at(s * 7.4, 0, 3, 0, () => { k.cyl('metal', 0xd8d0c0, 0.04, 0.06, 7, 0, 0, 0, 8); if (s > 0) k.flag(0, 6, 0, 1.6); else k.fine(() => k.sheet('smooth', 0xc8281c, 6, 3, (u, w2) => [u * 1.7, 5.2 + w2 * 1.7 * (1 - u) + 0.85 * u, Math.sin(u * 5) * 0.08])); }); for (let i = 0; i < 11; i++) k.fine(() => k.ball('smooth', 0xd02a20, 0.26, (i - 5) * 4.4, 0.95, 6.3, 0.85, 10)); });
}
/** Thềm và nền điện Kính Thiên: chín bậc đá chia ba lối bởi bốn rồng đá, trên nền là Nhà Con Rồng thời Pháp. */
function kinhThien(k: Kit) {
  const w = 57, d = 36, h = 2.3, c = 0x9c988c, sw = 13.6; k.box('stone', c, w, h + 1, d, 0, -1, -d / 2); k.floor(w, d, h, h, 0, -d / 2); k.solid(w, d, h - 0.03, 0, -d / 2); k.box('stone', 0xb8b4a6, w + 0.3, 0.2, d + 0.3, 0, h - 0.18, -d / 2);
  const L0 = 9 * 0.44; for (let i = 0; i < 9; i++) k.box('stone', 0x8f8c82, sw, h * (1 - i / 9), 0.46, 0, 0, 0.22 + i * 0.44); k.floor(sw, L0 + 0.3, h, 0, 0, L0 / 2);
  const x = [-6.8, -2.3, 2.3, 6.8]; for (const [i, q] of x.entries()) { const giua = i === 1 || i === 2; k.solid(0.7, L0 + 1, h + 0.4, q, L0 / 2 + 0.3); k.slab('stone', 0x86837a, [[0, 0], [0, h + 0.1], [L0 * 0.4, h * 0.75], [L0, 0.35], [L0 + 0.8, 0.3], [L0 + 0.8, 0]].map(([a, b]): XY => [-a, b]), 0.55, q, 0, 0, [], { ry: 90 });
    // Rồng đá nằm ép theo thềm: thân uốn khúc, đầu ngẩng ở chân bậc.
    D.dragon(k, [[q, h + 0.35, -0.3], [q + 0.12, h + 0.12, L0 * 0.12], [q - 0.1, h * 0.86 + 0.2, L0 * 0.3], [q + 0.1, h * 0.62 + 0.22, L0 * 0.48], [q - 0.1, h * 0.42 + 0.22, L0 * 0.66], [q, h * 0.3 + 0.18, L0 * 0.84], [q, 0.72, L0 + 0.1], [q, 1.25, L0 + 0.5], [q, 1.2, L0 + 0.95]] as V3[], giua ? 0.3 : 0.24, { mat: 'stone', color: giua ? 0x8d8a80 : 0x7f7c73, mane: 0x9a978c }); }
  for (const s of hai) H.lanCan(k, [[s * 7.3, -0.2], [s * w / 2 - s * 0.2, -0.2], [s * w / 2 - s * 0.2, -d + 0.2]], 0.8, h, 0x8a877c);
  k.at(0, h, -17, 0, () => { A.block(k, 32, 7.6, 14, { floors: 2, bays: 9, color: 0xe4cf98, arch: true, roof: C.tileOld, roofH: 3.4, shutter: 0x4a6a52 }); k.box('stone', C.stone, 5, 0.3, 2, 0, 0, 7.6); }); cayCanh(k, []);
  for (const s of hai) k.at(s * 24, h, -16, 0, () => { k.floor(1, 1, 0); D.potted(k, 3, 1.4); });
}
/** Hậu Lâu: khối gạch đặc ba vòm, bên trên là lầu mái chồng ba tầng. */
function hauLau(k: Kit) {
  const c = 0xb99a76; k.box('brick', c, 18, 5, 12); k.solid(18, 12, 8); for (const r of [0, 180]) k.at(0, 0, 0, r, () => { for (const x of [-5.6, 0, 5.6]) { k.slab('stone', 0x2f2a22, A.archWin(2, 3), 0.1, x, 0, 6.01); k.fine(() => k.at(x, 0, 0, 0, () => D.archRing(k, 'plaster', 0xdcc8a0, A.archWin(2, 3).slice(1), 6.05, 0.2))); } }); k.box('stone', 0xcdbfa2, 18.6, 0.3, 12.6, 0, 5, 0);
  k.at(0, 5.3, 0, 0, () => { let w = 13, d = 8, y = 0; for (let t = 0; t < 3; t++) { k.box('plaster', 0xdcc8a0, w, 2.4, d, 0, y, 0); for (const r of bon) k.at(0, y, 0, r, () => { const a = r % 180 ? d : w, b = (r % 180 ? w : d) / 2, n = Math.max(1, Math.round(a / 2.6)); for (let i = 0; i < n; i++) k.slab('stone', 0x33291f, A.archWin(1, 1.7), 0.08, ((i + 0.5) / n - 0.5) * a, 0.3, b + 0.01); }); k.at(0, y + 2.3, 0, 0, () => A.roof(k, w + 2, d + 2, t === 2 ? 2 : 1, { color: NAU, orn: t === 2 ? 'dragon' : 'plain', ridge: 0.6 })); y += 2.7; w *= 0.72; d *= 0.72; } });
}
/** Bắc Môn: thành gạch cao, một vòm, còn hố đạn pháo năm 1882; lầu trên thờ Nguyễn Tri Phương và Hoàng Diệu. */
function bacMon(k: Kit) {
  const h = 8.7, w = 17, d = 13, c = 0xa8765a; H.tuongVom(k, w, h, d, c, [[0, 4, 5.4]], { mat: 'brick', vanh: 0x9a978c }); k.box('stone', 0x9a968a, 4.6, 1.2, 0.2, 5, 0, d / 2); for (const s of hai) A.wall(k, s * w / 2, 0, s * 40, 0, 4.4, { color: c, mat: 'brick', t: 3, cap: null });
  for (const r of [0, 180]) k.at(0, h, 0, r, () => { for (let i = 0; i < 9; i++) k.box('brick', c, 1.2, 1, 0.5, (i - 4) * 1.9, 0, d / 2 - 0.25); }); k.sign('CHÍNH BẮC MÔN', 3.4, 0.9, 0, 6.6, d / 2 + 0.05, { bg: '#8f8b7e', fg: '#33261c' });
  for (const [x, y, r] of [[4.6, 5.2, 0.75], [-5, 3.6, 0.6]]) { k.cyl('brick', 0x5a3a2a, r, r * 0.6, 0.12, x, y, d / 2 - 0.02, 14, { rx: 90 }); k.fine(() => k.ring(9, 0, (i) => { const a = i * 0.7; k.box('brick', 0x8a5a42, 0.34, 0.26, 0.2, x + Math.sin(a) * r, y + Math.cos(a) * r - 0.1, d / 2, { rz: a * 40 }); })); }
  k.at(0, h, 0, 0, () => X.gac(k, 7, 2, { d: 6, h: 2.8, base: 0.4, bell: false }));
}
/** Nhà và hầm D67: nhà mái bằng tường dày, cửa thép hai lớp, cửa hầm lộ thiên. */
function d67(k: Kit) {
  const c = 0xd9d2b4; k.box('plaster', c, 28, 4.4, 11, 0, 0, 0); k.solid(28, 11, 5); k.box('plaster', 0xeae4cc, 29.4, 0.6, 12.4, 0, 4.4, 0); k.box('stone', C.stone, 29, 0.3, 13); for (const x of [-9, 0, 9]) { k.box('metal', 0x5f6a4a, 1.8, 2.6, 0.16, x, 0.3, 5.5); k.box('plaster', 0xf0ead4, 2.4, 0.24, 1, x, 3, 5.8); k.fine(() => { D.frame(k, 'metal', 0x46503a, 1.8, 2.6, x, 0.3, 5.6, 0.1, 0.06); k.cyl('metal', 0x9a9a8a, 0.12, 0.12, 0.06, x + 0.5, 1.5, 5.62, 10, { rx: 90 }); }); }
  for (const x of [-12.2, -5, 4.6, 12.4]) { k.box('glass', 0x7d969a, 1.4, 1.2, 0.12, x, 1.6, 5.5); k.box('wood', 0x4a6a52, 1.7, 0.1, 0.18, x, 2.8, 5.52); } k.sign('NHÀ D67', 2.2, 0.5, 0, 3.6, 5.56, { bg: '#5a6a4a', fg: '#fff2c8' });
  k.at(19, 0, 2, 0, () => { k.box('plaster', 0xc8c2a8, 4, 1.7, 6); k.solid(4, 6, 3); k.slab('stone', 0x15120f, [[-0.8, 0], [0.8, 0], [0.8, 1.5], [-0.8, 1.5]], 0.1, 0, 0, 3.01); k.sheet('stone', 0xb0aa94, 12, 4, (u, v) => { const a = (0.5 - u) * Math.PI; return [Math.sin(a) * 2, 1.7 + Math.cos(a) * 0.7, 3 - v * 6]; }); k.sign('HẦM D67', 1.6, 0.4, 0, 1.75, 3.1, { bg: '#5a6a4a' }); });
}
/** Hố khai quật có mái che: chân tảng sỏi, tường gạch, giếng cổ của nhiều thời chồng lên nhau. */
function hoKhaoCo(k: Kit, x: number, z: number, w: number, d: number) {
  k.heights.push((a, b, h) => h - 1.5 * (1 - smooth(w / 2 - 0.9, w / 2, Math.abs(a - x))) * (1 - smooth(d / 2 - 0.9, d / 2, Math.abs(b - z)))); k.pave(x, z, w + 5, d + 5, 'stone'); k.pave(x, z, w - 0.2, d - 0.2, 'dirt');
  k.at(x, 0, z, 0, () => {
    for (const [a, b, L0, r] of [[0, d / 2 + 0.3, w + 1, 0], [0, -d / 2 - 0.3, w + 1, 0], [w / 2 + 0.3, 0, d, 90], [-w / 2 - 0.3, 0, d, 90]]) k.at(a, 0, b, r, () => { k.box('metal', 0x5a5f62, L0, 0.07, 0.07, 0, 1.05, 0); k.box('glass', 0xbcd4d8, L0, 0.8, 0.03, 0, 0.15, 0); k.solid(L0, 0.3, 1.2); const n = Math.round(L0 / 2.4); for (let i = 0; i <= n; i++) k.box('metal', 0x5a5f62, 0.06, 1.1, 0.06, (i / n - 0.5) * L0, 0, 0); });
    k.at(0, -1.45, 0, 0, () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const X0 = (i - 2) * w * 0.18, Z = (j - 1) * d * 0.27; k.cyl('stone', 0xa59c86, 0.65, 0.7, 0.16, X0, 0, Z, 16); if ((i + j) % 2) k.cyl('stone', 0xbdb6a4, 0.36, 0.4, 0.2, X0, 0.16, Z, 12); } for (const q of hai) k.box('brick', 0xa05c40, w * 0.7, 0.35, 0.5, w * 0.05, 0, q * d * 0.14); k.box('brick', 0x8f4f38, 0.5, 0.45, d * 0.6, -w * 0.4, 0, 0); k.lathe('brick', 0x9c5a40, [[0.9, 0], [0.9, 0.6], [0.7, 0.6], [0.7, 0]], 18, w * 0.4, 0, d * 0.28); k.cyl('stone', 0x17130f, 0.7, 0.7, 0.02, w * 0.4, 0.12, d * 0.28, 16); k.fine(() => { for (let i = 0; i < 40; i++) k.box('brick', i % 2 ? 0xa8684a : 0x8a4c36, 0.36, 0.1, 0.2, Math.sin(i * 2.4) * w * 0.38, 0.02, Math.cos(i * 1.7) * d * 0.38, { ry: i * 37 }); }); });
    for (const a of hai) for (const b of hai) { k.cyl('metal', 0x7a8286, 0.12, 0.12, 4.4, a * (w / 2 + 1.4), 0, b * (d / 2 + 1.4), 10); k.post(a * (w / 2 + 1.4), b * (d / 2 + 1.4), 0.16, 4); } k.at(0, 4.3, 0, 0, () => A.roof(k, w + 4.4, d + 4.4, 1.7, { gable: true, mat: 'metal', color: 0x9aa4a8, orn: 'none', sag: 0 }));
  });
}
export function hoangThanh(k: Kit, s: S) {
  k.biome = 'grass'; k.radius = 150; k.rough(0.3, 0.02, 140); k.start = { x: 0, z: 84, r: 180 }; k.pave(0, 70, 70, 50, 'stone'); k.path([[0, 130], [0, -34]], 9, 'stone'); k.path([[-150, 108], [150, 108]], 9, 'asphalt');
  k.at(0, 0, 34, 0, () => doanMon(k)); for (const q of hai) tuong(k, [[q * 23.2, 34], [q * 60, 34], [q * 60, -140]], 3, 0xb99a76); k.pave(0, 6, 60, 40, 'brick'); k.at(0, 0, -26, 0, () => kinhThien(k));
  for (const q of hai) { k.path([[q * 18, 22], [q * 36, 14], [q * 36, -70], [q * 14, -78]], 4, 'brick'); } hoKhaoCo(k, -47, -18, 15, 26); hoKhaoCo(k, 48, -24, 13, 20);
  k.at(4, 0, -84, 0, () => d67(k)); k.path([[-36, -70], [-24, -96], [0, -100], [0, -124]], 4, 'brick'); k.at(0, 0, -112, 0, () => hauLau(k)); k.path([[0, -100], [16, -104], [16, -122], [0, -126], [0, -150]], 4, 'brick'); k.at(0, 0, -138, 180, () => bacMon(k));
  for (const [x, z, r] of [[-14, 54, 160], [14, 54, 200]]) k.on(x, z, r, () => L.phao(k, 0, 0, 0, 0.9)); cayCanh(k, [[-9, 48], [9, 48], [-20, 48], [20, 48], [-12, 10], [12, 10], [-12, -8], [12, -8]]); for (const [x, z] of [[-26, 12], [26, 12], [-26, -14], [26, -14], [-40, 60], [40, 60]]) k.tree('frangipani', x, z, 1.2);
  X.cay(k, [['round', 60], ['frangipani', 14], ['areca', 14], ['bush', 24]], 44, 148); P.people(k, 'bac', [[5, 60], [-6, 50], [4, 6], [-5, -14], [-34, -10], [8, -96]]); k.npc(3, 43, 'court', 0); k.npc(-3, 43, 'court', 0);
  dat(k, s, [[0, 46], [14, 32], [0, -19], [-36, -14], [0, -74], [0, -122], [0, 66]]); k.spots[1].y = 6; k.spots[1].auto = 0;
}

// ------------------------------------------------------------------ Cột cờ Hà Nội
/** Ba tầng đế vuông 42,5 – 27 – 12,8 m, thân tháp tám cạnh, lầu vọng tám cửa; leo được tới tầng thứ ba. */
export function cotCo(k: Kit, s: S) {
  k.biome = 'city'; k.rough(0.4, 0.02, 90); k.start = { x: 0, z: 58, r: 180 }; k.path([[-160, 74], [160, 74]], 12, 'asphalt'); k.pave(0, 34, 76, 60, 'stone'); k.pave(0, -10, 70, 60, 'brick'); k.path([[0, 74], [0, 20]], 8, 'stone');
  const c = 0x7c6152, V = 0x8f7c6c, T: [number, number, number][] = [[42.5, 0, 3.1], [27, 3.1, 3.7], [12.8, 6.8, 5.1]];
  k.at(0, 0, -16, 0, () => {
    for (const [i, [w, y, h]] of T.entries()) { k.box('brick', c, w, h + (i ? 0 : 1), w, 0, i ? y : -1, 0); k.solid(w, w, h - 0.03, 0, 0, y); k.floor(w, w, y + h);
      for (const r of bon) k.at(0, y, 0, r, () => { lanXay(k, -w / 2, w / 2, w / 2 - 0.2, h, V, i === 0 && r === 0 ? [[-14.6, -11.4], [11.4, 14.6]] : i === 1 && r === 0 ? [[-9.6, -7]] : i === 2 && r === 180 ? [] : [], 0.8); if (i === 1) { k.slab('stone', 0x1f1812, A.archWin(2.4, 3), 0.16, 0, 0, w / 2); if (r !== 180) k.sign(['HƯỚNG MINH', 'NGHÊNH HÚC', '', 'HỒI QUANG'][r / 90], 1.8, 0.42, 0, 3.05, w / 2 + 0.06, { bg: '#c0b498', fg: '#3a2a1c' }); }
        k.fine(() => { if (i === 1) D.archRing(k, 'brick', V, A.archWin(2.4, 3).slice(1), w / 2 + 0.08, 0.24); for (const [e, t] of [[0, 0.36], [h - 0.3, 0.2], [h - 0.55, 0.1]]) k.box('brick', 0x9a8a7a, w + t, 0.18, t, 0, e, w / 2); const n = Math.round(w / 1.1); for (let j = 0; j < n; j++) k.box('brick', 0x4c3a30, 0.16, 0.3, 0.05, ((j + 0.5) / n - 0.5) * w, h + 0.25, w / 2 + 0.01); for (let j = 1; j < h / 0.4; j++) k.box('brick', 0x66503f, w, 0.018, 0.02, 0, j * 0.4, w / 2 + 0.003); }); }); }
    for (const q of hai) k.at(q * 13, 0, 21.25 + 2, 0, () => thang(k, 3, 3.1, { color: V, lan: q as -1 | 1 })); k.at(-8.3, 3.1, 13.5 + 1.2, -90, () => { k.at(0, 0, 0, 0, () => thang(k, 2, 3.7, { color: V, lan: 1 })); }); k.floor(2.4, 2.4, 6.8, 6.8, -8.3, 13.6);
    k.at(0, 11.9, 0, 0, () => { // thân tháp bát giác thu dần, cầu thang xoắn bên trong có ô cửa hình rẻ quạt
      k.cyl('brick', 0x866757, 2, 2.6, 18.2, 0, 0, 0, 8); k.post(0, 0, 2.7, 20); for (let i = 0; i < 6; i++) for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r + 22.5, () => k.slab('stone', 0x2f2620, [[-0.16, 0], [0.16, 0], [0.42, 0.42], [0.22, 0.6], [0, 0.66], [-0.22, 0.6], [-0.42, 0.42]], 0.14, 0, 1.8 + i * 2.7, 2.38 - i * 0.082));
      k.slab('stone', 0x1a130e, A.archWin(1.1, 2.2), 0.2, 0, 0, -2.42); k.cyl('brick', V, 2.6, 2.2, 0.5, 0, 18.2, 0, 8); k.cyl('brick', 0x7e6050, 1.8, 1.8, 3.3, 0, 18.7, 0, 8); k.ring(8, 1.72, () => k.slab('stone', 0x2b221b, A.archWin(0.8, 2), 0.1, 0, 19.1, 0), 22.5); k.cyl('brick', V, 0.5, 2.5, 0.9, 0, 22, 0, 8); k.cyl('metal', 0xd8d8d2, 0.1, 0.16, 8.6, 0, 22.6, 0, 8); k.flag(0, 27, 0, 6);
      k.fine(() => { k.ring(8, 2.36, () => k.box('brick', 0x927464, 0.18, 18.2, 0.12, 0.95, 0, -0.2)); for (const y of [0, 5, 10, 15]) k.cyl('brick', 0x7a5c4c, 2.62 - y * 0.032, 2.68 - y * 0.032, 0.22, 0, y, 0, 8); });
    });
    // Tầng ba trồng cỏ thấp hai bên, có bậc phía sau từ tầng hai lên.
    k.at(5.2, 6.8, 6.4 + 1.2, 90, () => thang(k, 2, 5.1, { color: V, lan: -1, slope: 1.25 }));
  });
  L.tank(k, -27, 40, 150); L.plane(k, 28, 42, -150, 0.9); L.phao(k, -13, 46, 20, 0.9); L.phao(k, 14, 46, -20, 0.9); for (const q of hai) { for (let i = 0; i < 4; i++) k.tree('round', q * (34 + (i % 2) * 5), 24 - i * 15, 1.2); A.lampPost(k, q * 9, 52, 4); }
  X.cay(k, [['round', 40], ['frangipani', 12], ['bush', 24]], 44, 128); P.people(k, 'linh', [[5, 40], [-8, 34], [2, 24]]); dat(k, s, [[0, 24], [-17, 1], [8, -4], [-20, 34], [21, 34]]); k.spots[1].y = 3.1; k.spots[1].auto = 0; k.spots[2].y = 6.8; k.spots[2].auto = 0;
}

// ------------------------------------------------------------------ Hồ Gươm
/** Tháp Bút năm tầng trên núi Độc Tôn: thân vuông thu dần, đỉnh là ngòi bút lông dựng ngược. */
function thapBut(k: Kit) {
  for (const [x, z, r, y] of [[0, 0, 3.6, -0.6], [2.2, 1.2, 2.2, -0.5], [-2, 1.6, 2, -0.5], [1, -2.2, 2.4, -0.6], [-1.6, -1.6, 2.4, -0.4], [0, 0.4, 2.7, 1]]) N.boulder(k, x, z, r, { y, sy: 0.8, color: 0xa8a496, solid: false }); k.post(0, 0, 3.6, 6);
  k.at(0, 3.6, 0, 0, () => { let y = 0; for (const [w, h] of [[2.4, 1.9], [2.1, 1.75], [1.85, 1.6], [1.6, 1.5], [1.35, 1.4]]) { k.box('stone', 0xb0aa98, w, h, w, 0, y, 0); k.box('stone', 0xc4beac, w + 0.24, 0.14, w + 0.24, 0, y + h - 0.14, 0); y += h; } k.lathe('stone', 0xb8b2a0, [[0.5, 0], [0.42, 0.5], [0.62, 0.9], [0.58, 1.3], [0.3, 2], [0, 2.7]], 18, 0, y, 0); for (const [i, t] of ['TẢ', 'THANH', 'THIÊN'].entries()) k.sign(t, 1.25, 0.95, 0, 6.05 - i * 1.65 + 0.2, 1.07 + i * 0.13, { bg: '#b0aa98', fg: '#a02018' }); });
}
/** Cổng Đài Nghiên: nghiên mực đá hình nửa quả đào trên lưng ba con cóc. */
function daiNghien(k: Kit) {
  const c = 0xd8ccac; H.tuongVom(k, 6.6, 3.6, 1.6, c, [[0, 2.5, 2.9]]); k.box('plaster', 0xc4b690, 7, 0.24, 2, 0, 3.5, 0); k.sign('ĐÀI NGHIÊN', 2, 0.46, 0, 3, 0.86, { bg: '#c8bc98', fg: '#7a2418' });
  k.at(0, 3.74, 0, 0, () => { k.ring(3, 0.55, () => { k.ball('stone', 0x8d8a7c, 0.3, 0, 0.16, 0, 0.7, 10); for (const s of hai) k.ball('stone', 0x8d8a7c, 0.08, s * 0.12, 0.34, 0.2, 1, 6); }); k.lathe('stone', 0x6f6d64, [[0, 0.36], [0.8, 0.38], [1.05, 0.55], [1.05, 0.72], [0.86, 0.72], [0.7, 0.6], [0, 0.58]], 22); });
}
/** Dáng hổ bước nghiêng, đầu ngoái lên, dùng cho bức phù điêu trên tường cổng. */
const HO: XY[] = [[-0.5, 0.04], [-0.38, 0.04], [-0.36, 0.26], [-0.26, 0.34], [0.1, 0.32], [0.18, 0.2], [0.1, 0.04], [0.24, 0.04], [0.34, 0.22], [0.42, 0.04], [0.54, 0.04], [0.5, 0.36], [0.56, 0.56], [0.66, 0.72], [0.62, 0.9], [0.56, 0.88], [0.58, 0.74], [0.46, 0.6], [0.2, 0.62], [-0.1, 0.58], [-0.34, 0.66], [-0.42, 0.8], [-0.48, 0.74], [-0.58, 0.8], [-0.62, 0.7], [-0.72, 0.6], [-0.66, 0.5], [-0.54, 0.46], [-0.5, 0.3]];
/** Trụ biểu vôi trắng: bệ, thân có câu đối, lồng đèn và cụm phượng chầu trên đỉnh. */
export function truTrang(k: Kit, h: number, v = 0xe9e8e2, tr = 0xf4f3ee) {
  k.box('plaster', v, 1.3, 1.1, 1.3); k.box('plaster', tr, 1.4, 0.14, 1.4, 0, 1.05, 0); k.box('plaster', v, 0.92, h - 2.6, 0.92, 0, 1.15, 0); k.solid(1.3, 1.3, h); k.box('plaster', tr, 1.25, 0.18, 1.25, 0, h - 1.5, 0); k.box('plaster', v, 0.85, 0.8, 0.85, 0, h - 1.32, 0); k.box('plaster', tr, 1.3, 0.2, 1.3, 0, h - 0.52, 0);
  k.fine(() => { for (const q of [0, 90, 180, 270]) k.at(0, 0, 0, q, () => { D.cauDoiVua(k, 'plaster', 0.5, h - 3, 0.47); D.frame(k, 'plaster', tr, 0.62, 0.62, 0, h - 1.24, 0.44, 0.08, 0.05); D.dragon(k, [[0, h - 0.3, 0.1], [0.05, h, 0.5], [0, h + 0.35, 0.42], [0, h + 0.8, 0.5], [0, h + 1.15, 0.75]], 0.13, { mat: 'plaster', color: tr, legs: false }); }); }); k.lathe('plaster', tr, [[0.4, 0], [0.5, 0.3], [0.2, 0.7], [0.28, 1], [0, 1.5]], 12, 0, h - 0.34, 0);
}
/** Tam quan Quán Thánh: vôi trắng xám, ba cửa vòm gỗ nâu, gác trên có hai cửa vòm kẹp ô tròn, tượng Trấn Vũ trên đỉnh. */
function congTranVu(k: Kit) {
  const v = 0xd5d3ca, tr = 0xe9e8e2, w = 11, d = 3.4, h = 4.6, go = 0x4f3527; H.tuongVom(k, w, h, d, v, [[-3.9, 1.7, 2.7], [0, 2.4, 3.4], [3.9, 1.7, 2.7]], { vanh: tr }); k.box('plaster', tr, w + 0.5, 0.24, d + 0.5, 0, h - 0.1, 0); k.box('stone', C.stone, w + 2, 0.12, d + 2, 0, 0, 0);
  for (const r of [0, 180]) k.at(0, 0, 0, r, () => { for (const x of [-5.3, -2.05, 2.05, 5.3]) k.box('plaster', tr, 0.5, h + (Math.abs(x) < 3 ? 1 : 0.5), 0.3, x, 0, d / 2); k.fine(() => { for (const q of hai) { D.frame(k, 'plaster', tr, 1.9, 0.85, q * 3.7, 3.35, d / 2 + 0.03, 0.09, 0.07); for (const e of hai) { k.box('smooth', 0x3a3a38, 0.07, 0.5, 0.03, q * 3.7 + e * 0.42, 3.5, d / 2 + 0.03); for (const y of [3.55, 3.75, 3.95]) k.box('smooth', 0x3a3a38, 0.42, 0.05, 0.03, q * 3.7 + e * 0.42, y, d / 2 + 0.03); } k.at(q * 1.55, 0.3, 0, 0, () => D.cauDoiVua(k, 'plaster', 0.38, 3, d / 2 + 0.05)); } D.dragon(k, [[-1.4, 3.95, d / 2 + 0.1], [-0.7, 4.2, d / 2 + 0.14], [0, 3.9, d / 2 + 0.2], [0.7, 4.2, d / 2 + 0.14], [1.4, 3.95, d / 2 + 0.1]], 0.13, { mat: 'plaster', color: tr, legs: false }); }); });
  // cánh cửa gỗ mở vào trong
  for (const [x, a, b] of [[-3.9, 1.7, 2.6], [0, 2.4, 3.2], [3.9, 1.7, 2.6]] as const) for (const q of hai) k.at(x + q * (a / 2 - 0.08), 0, -d / 2 + 0.7, q * 78, () => { k.box('wood', go, a / 2, b * 0.8, 0.07, -q * a / 4, 0.1, 0); k.fine(() => { for (let i = 0; i < 5; i++) k.box('wood', 0x7a5a42, 0.04, b * 0.36, 0.1, -q * a / 4 + (i - 2) * a * 0.09, b * 0.44, 0); D.frame(k, 'wood', 0x3a261c, a / 2 - 0.1, b * 0.3, -q * a / 4, 0.24, 0.05, 0.06, 0.04); }); });
  k.at(0, h + 0.1, 0, 0, () => {
    k.slab('plaster', v, [[-3.5, 0], [3.5, 0], [3.5, 2.7], [-3.5, 2.7]], 2.4, 0, 0, 0, [-2.4, 2.4].map((x) => A.archWin(1.1, 1.9).map(([p, q]): XY => [p + x, q + 0.2]))); for (const r of [0, 180]) k.at(0, 0, 0, r, () => { k.cyl('smooth', 0x2c2824, 0.72, 0.72, 0.1, 0, 1.4, 1.2, 28, { rx: 90 }); k.fine(() => { k.tube('plaster', tr, Array.from({ length: 25 }, (_, i): V3 => [Math.sin(i * 0.2618) * 0.8, 1.45 + Math.cos(i * 0.2618) * 0.8, 1.24]), 0.11, 6); for (const x of [-2.4, 2.4]) D.archRing(k, 'plaster', tr, A.archWin(1.1, 1.9).slice(1).map(([p, q]): XY => [p + x, q + 0.2]), 1.22, 0.14); for (const x of [-3.4, -1.35, 1.35, 3.4]) k.box('plaster', tr, 0.24, 2.7, 0.12, x, 0, 1.22); for (const q of hai) D.balusters(k, 'plaster', tr, 1.9, q * 4.5, 0, 1.4, 0.65); }); });
    k.at(0, 2.65, 0, 0, () => { A.roof(k, 8, 3.7, 0.75, { mat: 'plaster', color: 0xa9a79e, orn: 'plain', ridge: 0.85, lift: 0.5, ridgeColor: tr }); k.box('plaster', v, 3.4, 1.1, 1.6, 0, 0.45, 0); k.sign('鎮武觀', 2.2, 0.6, 0, 0.85, 0.84, { bg: '#e2e0d8', fg: '#2a2622' }); k.at(0, 1.5, 0, 0, () => { A.roof(k, 4.6, 2.7, 0.7, { mat: 'plaster', color: 0xa9a79e, orn: 'none', ridge: 0.7, lift: 0.45 }); k.at(0, 0.6, 0, 0, () => A.statue(k, 1.3, { pose: 'sit', hat: 'hair', mat: 'plaster', color: tr })); }); });
  });
}
/** Đắc Nguyệt Lâu: cổng vào đền hai tầng mái, gác trên hai cửa sổ tròn. */
function dacNguyetLau(k: Kit) {
  const c = 0xdcc99a; H.tuongVom(k, 6, 3.6, 3.4, c, [[0, 2, 2.8]]); k.at(0, 3.4, 0, 0, () => { A.roof(k, 7.2, 5, 0.9, { color: NAU, orn: 'plain', ridge: 0.7, lift: 0.5 }); k.box('plaster', c, 4.2, 2.6, 2.6, 0, 0.4, 0); for (const r of [0, 180]) k.at(0, 0.4, 0, r, () => { for (const s of hai) { k.cyl('wood', 0x5a2a1c, 0.55, 0.55, 0.08, s * 1.05, 1.25, 1.3, 24, { rx: 90 }); k.fine(() => { for (const a of [0, 45, 90, 135]) k.box('plaster', 0xf0e2bc, 0.05, 1, 0.05, s * 1.05, 0.75, 1.36, { rz: a }); }); } k.sign('ĐẮC NGUYỆT LÂU', 1.6, 0.36, 0, 2.2, 1.34); }); k.at(0, 2.9, 0, 0, () => A.roof(k, 5.8, 4.2, 1.5, { color: NAU, orn: 'dragon', ridge: 0.55, lift: 0.6 })); });
  for (const s of hai) { k.box('plaster', c, 0.4, 3.4, 0.3, s * 2.8, 0, 1.75); k.sign(s < 0 ? 'NGỌC Ư TƯ' : 'NHÂN TỊCH', 0.36, 2, s * 1.55, 1.7, 1.78, { vertical: true, bg: '#7a1f16' }); }
}
export function hoGuom(k: Kit, s: S) {
  k.biome = 'city'; k.oldTown = true; k.waterColor = 0x4f8a5c; k.pond(0, -30, 64, 56, false, 3.4);
  k.heights.push((x, z, h) => { const a = Math.hypot(x + 28, z + 46), b = Math.hypot((x - 24) / 1.72, z + 20); return a < 14 ? Math.max(h, 0.3 - Math.max(0, a - 7) * 0.8) : b < 19 ? Math.max(h, 0.8 - Math.max(0, b - 13.4) * 0.9) : h; });
  k.start = { x: 24, z: 56, r: 180 }; k.path(Array.from({ length: 41 }, (_, i): XY => [Math.sin(i * 0.15708) * 72, -30 + Math.cos(i * 0.15708) * 64]), 5, 'stone'); k.path([[-160, 66], [160, 66]], 12, 'asphalt'); k.pave(24, 48, 34, 26, 'stone'); k.at(-28, 0.2, -46, 0, () => L.thapRua(k));
  k.at(24, 0, 52, 0, () => X.truBieu(k, '', { n: 4, gap: 5.4, h: 6.4 })); k.on(38, 44, 0, () => thapBut(k)); k.at(24, 0, 41, 0, () => daiNghien(k)); for (const q of hai) tuong(k, [[24 + q * 3.4, 41], [24 + q * 9, 41]], 2, 0xd0bf98); for (const q of hai) for (let i = 0; i < 3; i++) k.on(24 + q * (6 + i * 3), 35, 0, () => D.potted(k, i, 1.2));
  k.at(24, 0, 16, 0, () => { L.theHuc(k, 34); k.fine(() => { for (let i = 0; i <= 15; i++) { const z = (i / 15 - 0.5) * 34, y = 1.1 + 1.1 * Math.sin((i / 15) * Math.PI); for (const q of hai) { k.box('wood', 0xc83a22, 0.18, 1.25, 0.18, q * 1.34, y - 0.1, z); k.lathe('wood', 0xe05030, [[0.08, 0], [0.13, 0.08], [0.06, 0.2], [0, 0.26]], 8, q * 1.34, y + 1.15, z); } if (i < 15) for (let j = 0; j < 5; j++) for (const q of hai) k.box('wood', 0xd8462c, 0.05, 0.8, 0.05, q * 1.34, y + 0.1, z + (j + 1) * 0.38); } }); });
  k.pave(24, -19, 50, 24, 'brick'); k.at(24, 0.75, -7.6, 0, () => { k.floor(6, 4.4, 0.1); dacNguyetLau(k); });
  // Đền quay về hướng nam (-x): đình Trấn Ba, rồi bái đường, trung đường và hậu cung nối nhau.
  k.at(24, 0.75, -21, -90, () => X.lienHoan(k, 0, [
    { w: 13, d: 6, o: { bays: 5, front: 'mo', kieu: 'bit', h: 2.8, base: 0.35, name: 'NGỌC SƠN TỪ', gapB: 5 }, in: (q) => { q.at(0, 0, -0.6, 0, () => { q.box('wood', 0x8a1f14, 2.2, 1.1, 0.7); q.box('gold', 0xb98a3a, 2.3, 0.09, 0.8, 0, 1.08, 0); q.solid(2.2, 0.8, 1.4); }); } },
    { w: 11, d: 5, o: { bays: 3, kieu: 'bit', h: 2.8, base: 0.35 }, in: (q) => q.at(0, 0, -0.2, 0, () => banTho(q, 1.9, 1.2, { ten: 'VĂN XƯƠNG' })) },
    { w: 9, d: 6, o: { bays: 3, kieu: 'bit', h: 3, base: 0.35 }, in: (q) => q.at(0, 0, -1.2, 0, () => banTho(q, 2.6, 1.6, { ten: 'TRẦN HƯNG ĐẠO' })) }], {}));
  k.at(6, 0.75, -21, 0, () => { k.box('stone', C.stone, 7.4, 1.2, 7.4, 0, -0.9, 0); k.floor(7.4, 7.4, 0.3); k.at(0, 0.3, 0, 0, () => { for (const a of hai) for (const b of hai) { k.cyl('stone', 0xb8b2a2, 0.2, 0.22, 3, a * 1.6, 0, b * 1.6, 10); k.post(a * 1.6, b * 1.6, 0.22, 3); k.cyl('stone', 0xb8b2a2, 0.17, 0.19, 2.6, a * 2.9, 0, b * 2.9, 10); k.post(a * 2.9, b * 2.9, 0.2, 3); } k.sign('TRẤN BA ĐÌNH', 2, 0.44, 0, 2.5, 2.95); k.at(0, 2.5, 0, 0, () => { A.roof(k, 7.8, 7.8, 1, { color: NAU, orn: 'plain', ridge: 0.6, lift: 0.7 }); k.box('wood', LIM, 3.4, 1, 3.4, 0, 0.6, 0); k.at(0, 1.5, 0, 0, () => A.roof(k, 5, 5, 1.7, { color: NAU, orn: 'dragon', ridge: 0.42, lift: 0.7 })); }); }); });
  k.at(38, 0.75, -33.4, 0, () => { X.dien(k, 9, 5.4, { bays: 3, kieu: 'bit', base: 0.3, h: 2.7, front: 'mo' }); k.at(0, 0.3, -0.6, 0, () => { k.box('wood', LIM, 3, 0.8, 1.6); k.solid(3, 1.6, 1.8); k.box('glass', 0xcfe4e4, 2.8, 1.1, 1.4, 0, 0.8, 0); k.ball('smooth', 0x5a5640, 0.75, 0, 0.98, 0, 0.36, 18); k.at(0, 0.92, 0, 0, () => { k.ball('smooth', 0x6a6448, 0.17, 1, 0.06, 0, 0.8, 10); for (const a of hai) for (const b of hai) k.ball('smooth', 0x5f5a42, 0.2, a * 0.55, 0, b * 0.5, 0.35, 8); }); }); });
  k.at(0, 0, 84, 180, () => A.street(k, 18, 0, { style: 'hanoi' }));
  for (let i = 0; i < 26; i++) { const a = i * 0.2417; if (Math.abs(Math.sin(a) * 78 - 24) < 12 && Math.cos(a) > 0) continue; k.tree(i % 4 === 3 ? 'flame' : 'round', Math.sin(a) * 78, -30 + Math.cos(a) * 70, 1.1); if (i % 2) A.lampPost(k, Math.sin(a) * 68.4, -30 + Math.cos(a) * 60.4); } k.tree('banyan', 44, -13, 0.8); k.tree('banyan', 14, -29, 0.7); k.tree('bush', 45, -28); for (const [x, z] of [[-1, -14], [-1, -27], [12, -12]]) k.tree('frangipani', x, z, 0.9);
  k.scatter('lotus', 14, 40, 52, 1, { z: -30, inWater: true }); P.people(k, 'bac', [[21, 47], [31, 50], [18, -16], [-20, 34], [28, 36]]); dat(k, s, [[24, 36.5], [24, -12.5], [32, 47], [-34, 26], [15, -21], [38, -28]]);
}

// ------------------------------------------------------------------ Đền Quán Thánh
export function quanThanh(k: Kit, s: S) {
  k.biome = 'city'; k.oldTown = true; k.rough(0.3, 0.02, 90); k.start = { x: 0, z: 62, r: 180 }; k.path([[-150, 72], [150, 72]], 10, 'asphalt'); k.pave(0, 50, 34, 34, 'brick'); k.path([[0, 72], [0, 0]], 5, 'stone'); k.pave(0, 10, 32, 32, 'brick');
  k.at(0, 0, 50, 0, () => { for (const [x, h] of [[-6.7, 5.4], [-2.8, 7.4], [2.8, 7.4], [6.7, 5.4]]) k.at(x, 0, 0, 0, () => truTrang(k, h)); for (const q of hai) k.at(q * 4.7, 0, 0.3, 0, () => { k.box('plaster', 0xe9e8e2, 2.9, 2, 0.3); k.box('plaster', 0xf4f3ee, 3, 0.16, 0.5, 0, 1.95, 0); k.box('smooth', 0x6f93a6, 1.7, 1.1, 0.06, 0, 0.55, 0.16); k.solid(2.9, 0.4, 2); k.fine(() => { D.frame(k, 'plaster', 0xf4f3ee, 1.8, 1.2, 0, 0.5, 0.2, 0.1, 0.06); /* hổ đắp nổi */ k.slab('smooth', 0xd89a3a, HO.map(([a, b]): XY => [a * -q, b]), 0.05, 0, 0.58, 0.21); for (let i = 0; i < 6; i++) k.box('smooth', 0x5a3416, 0.035, 0.2, 0.02, -q * (-0.38 + i * 0.13), 1.02, 0.245, { rz: 12 }); k.ball('smooth', 0x1c140e, 0.025, q * -0.56, 1.24, 0.25, 1, 6); }); }); k.fine(() => { for (const q of hai) D.dragon(k, [[q * 2.8, 1.6, 0.5], [q * 2.6, 2.6, 0.52], [q * 3, 3.6, 0.5], [q * 2.7, 4.6, 0.52], [q * 2.8, 5.4, 0.7]], 0.12, { mat: 'plaster', color: 0xf2f1ec }); }); });
  k.at(0, 0, 32, 0, () => congTranVu(k)); for (const q of hai) tuong(k, [[q * 7.4, 32], [q * 26, 32], [q * 26, -46]], 2.6, 0xdcdad0); tuong(k, [[-26, -46], [26, -46]], 2.6, 0xdcdad0);
  k.at(0, 0, 14, 0, () => X.sanTruoc(k, 26, 14)); for (const q of hai) k.at(q * 20, 0, 6, -q * 90, () => X.hanhLang(k, 18, { d: 4 }));
  // Bái đường, trung tế và hậu cung cao đặt pho Trấn Vũ đồng hun đen.
  k.at(0, 0, -4, 0, () => X.lienHoan(k, 0, [
    { w: 24, d: 8, o: { bays: 5, front: 'mo', kieu: 'bit', h: 3.2, name: 'TRẤN VŨ QUÁN', gapB: 8 }, in: (q) => { for (const e of hai) { A.crane(q, e * 3, -1.4, 2.4); q.at(e * 6.6, 0, -1.2, 0, () => { for (let i = 0; i < 4; i++) { q.cyl('wood', SON, 0.03, 0.03, 2.4, (i - 1.5) * 0.3, 0.3, 0, 6); q.ball('gold', C.gold, 0.12, (i - 1.5) * 0.3, 2.8, 0, 1.5, 8); } q.box('wood', SON, 1.5, 0.4, 0.5); q.solid(1.5, 0.6, 2); }); } } },
    { w: 20, d: 7, o: { bays: 5, kieu: 'bit', h: 3.4 }, in: (q) => q.at(0, 0, 0, 0, () => { q.box('wood', 0x8a1f14, 3, 1.15, 0.9); q.box('gold', 0xb98a3a, 3.1, 0.1, 1, 0, 1.12, 0); q.solid(3, 1, 1.4); A.crane(q, 2.3, 0, 2); A.crane(q, -2.3, 0, 2); q.fine(() => D.offerings(q, 2.8, 1.22, 0)); }) },
    { w: 15, d: 13, o: { bays: 3, h: 6.4, tiers: 1, rh: 3.4, front: 'tuong', gapF: 5 }, in: (q) => {
      q.at(0, 0, -2.2, 0, () => { q.box('stone', 0xb8b4a6, 4.6, 1.2, 4); q.box('stone', 0xc8c4b6, 4.8, 0.14, 4.2, 0, 1.2, 0); q.solid(4.6, 4, 5); const c = 0x2a2824;
        q.at(0, 1.3, -0.2, 0, () => A.statue(q, 3.7, { pose: 'sit', hat: 'hair', mat: 'metal', color: c })); q.at(1.5, 1.3, 0.9, 0, () => { q.lathe('metal', c, [[0, 0], [0.5, 0.05], [0.42, 0.22], [0, 0.34]], 16); q.ball('metal', c, 0.14, 0, 0.2, 0.55, 0.9, 8); q.beam('metal', 0x3a3630, [0, 0.3, 0], [0, 2.6, -0.3], 0.13, 0.06); q.box('metal', 0x3a3630, 0.42, 0.08, 0.12, 0, 2.1, -0.24); D.dragon(q, [[0.1, 0.4, 0.1], [0.16, 0.8, 0], [-0.14, 1.2, 0], [0.14, 1.6, -0.1], [0, 1.95, 0.1]], 0.05, { mat: 'metal', color: c, legs: false }); }); });
      q.lamp(-3.4, 3.4, 1.4, 0xffb860, 1.6); q.lamp(3.4, 3.4, 1.4, 0xffb860, 1.6); q.at(5.2, 0, 1, -70, () => banTho(q, 1.8, 1.1, { mat: 'metal', color: 0x3a342a, ten: 'TRÙM TRỌNG' })); } }], {}));
  k.tree('banyan', 19, 24, 0.8); k.tree('banyan', -19, 24, 0.75); k.tree('frangipani', 12, 25, 1); k.tree('frangipani', -12, 25, 1); X.cay(k, [['round', 50], ['frangipani', 10], ['bush', 24]], 34, 128); P.people(k, 'bac', [[3, 40], [-5, 20], [6, 16]]); dat(k, s, [[0, 56], [0, -24], [0, 6], [0, 25], [11, 12]]);
}

// ------------------------------------------------------------------ Cổ Loa
/** Nghi môn đền Thượng: nhà ngói một tầng ba gian trên bậc đá, hai cổng nhỏ vôi xám hai bên. */
function nghiMonCoLoa(k: Kit) {
  const v = 0xa9a69b, tr = 0xc4c1b5; for (const e of hai) { k.box('plaster', v, 2.7, 3, 0.4, e * 2.85, 0, 0); k.solid(2.7, 0.5, 3, e * 2.85); for (const z of hai) { k.box('plaster', tr, 0.55, 3.2, 0.5, e * 1.55, 0, z * 1.6); k.box('plaster', tr, 0.6, 3.3, 0.55, e * 4.2, 0, z * 1.6); k.post(e * 1.55, z * 1.6, 0.32, 3); k.post(e * 4.2, z * 1.6, 0.34, 3); k.fine(() => k.at(e * 1.55, 0.3, 0, z > 0 ? 0 : 180, () => D.cauDoiVua(k, 'plaster', 0.34, 2.5, 1.88))); } k.slab('plaster', v, [[-1.8, 0], [1.8, 0], [1.8, 3], [0, 4.7], [-1.8, 3]], 0.35, e * 4.25, 0, 0, [], { ry: 90 }); k.solid(0.4, 3.4, 4, e * 4.25); }
  k.box('wood', LIM, 8.6, 0.24, 0.24, 0, 3, 1.6); k.box('wood', LIM, 8.6, 0.24, 0.24, 0, 3, -1.6); for (const e of hai) k.at(e * 1.25, 0, -0.1, e * 82, () => { k.box('wood', 0x5a3524, 1.2, 2.7, 0.08, -e * 0.6, 0.1, 0); }); k.at(0, 3.15, 0, 0, () => A.roof(k, 9.8, 5, 1.9, { gable: true, orn: 'plain', sag: 0.2 }));
  for (const e of hai) { k.fine(() => { k.box('smooth', 0xd8d4c6, 1.5, 1.9, 0.04, e * 2.85, 0.8, 0.21); D.frame(k, 'plaster', tr, 1.6, 2, e * 2.85, 0.75, 0.24, 0.1, 0.06); D.dragon(k, [[e * 2.85, 0.95, 0.28], [e * 2.5, 1.25, 0.28], [e * 3.2, 1.6, 0.28], [e * 2.5, 1.95, 0.28], [e * 2.95, 2.35, 0.32]], 0.09, { mat: 'smooth', color: 0x7fa08c, legs: false }); }); }
}
export function coLoa(k: Kit, s: S) {
  k.biome = 'grass'; k.ngoi = 0x73503e; k.radius = 140; k.rough(0.4, 0.02, 120); const R = 27, zc = 50;
  k.waterColor = 0x5a7d58; k.pond(0, zc, R, 21, false, 2.6); k.heights.push((x, z, h) => { const d = Math.hypot(x, z - zc); return d < 7 ? Math.max(h, 0.35 - Math.max(0, d - 4) * 1.1) : h; });
  k.heights.push((x, z, h) => { const d = Math.hypot(x * 0.92, z - 8) + Math.sin(Math.atan2(x, z) * 5) * 3, g = Math.abs(x) < 10 && z > 40 ? 0 : 1; return h + 5.5 * Math.exp(-(((d - 112) / 8) ** 2)) * g; }); // luỹ đất thành Nội
  k.start = { x: 0, z: 92, r: 180 }; k.path([[0, 140], [0, 84]], 6, 'brick'); k.path(Array.from({ length: 33 }, (_, i): XY => [Math.sin(i * 0.19635) * (R + 6), zc + Math.cos(i * 0.19635) * 27.5]), 4, 'brick'); k.path([[0, 82], [0, 58]], 0.1, 'stone');
  k.on(0, zc, 0, () => { k.lathe('brick', 0xa8765a, [[2.1, -0.5], [2.1, 0.8], [1.75, 0.8], [1.75, -0.2]], 26); k.cyl('glass', 0x4a7a72, 1.75, 1.75, 0.04, 0, 0.3, 0, 24); k.post(0, 0, 2.2, 1.2); }); k.at(0, 0, zc + 15.4, 0, () => A.deck(k, 2.4, 22, 0.45, 0, { rail: 0xb8b2a2, railMat: 'stone', color: 0xa8a498, mat: 'stone', piers: 3, railH: 0.8 }));
  // Đền Thượng: nghi môn, sân, hạ điện và thượng điện.
  k.pave(0, 10, 34, 24, 'brick'); k.at(0, 0, 20, 0, () => nghiMonCoLoa(k)); for (const q of hai) { tuong(k, [[q * 6.6, 20], [q * 22, 20], [q * 22, -40]], 2.4, 0xa9a69b); k.at(q * 9.6, 0, 24, 0, () => { k.box('stone', 0x9a968a, 1.2, 0.4, 2); k.at(0, 0.4, 0, 0, () => X.suTu(k, 1.1, 0x8f8c80)); k.solid(1.2, 2, 1.8); }); k.at(q * 17, 0, 2, -q * 90, () => X.hanhLang(k, 16, { d: 4 })); } tuong(k, [[-22, -40], [22, -40]], 2.4, 0xa9a69b);
  k.at(0, 0, 10, 0, () => { A.incense(k, 0, 0, 1.2); cayCanh(k, []); }); cayCanh(k, [[-8, 13], [8, 13], [-8, 5], [8, 5]]);
  k.at(0, 0, 0, 0, () => X.lienHoan(k, 0, [
    { w: 20, d: 8, o: { bays: 5, front: 'mo', h: 2.9, name: 'NGỰ TRIỀU DI QUY', gapB: 4, orn: 'dragon' }, in: (q) => { for (const e of hai) { A.crane(q, e * 2.6, -1, 2.3); q.at(e * 6, 0, 0, e * -90, () => q.figure('animal', 'ngua', 1.8, { mat: 'smooth', color: e > 0 ? 0xf0ece0 : 0x9a2a1c })); q.solid(1.4, 2.4, 2, e * 6, 0); } } }, { w: 0, d: 5, t: 'san' }, { w: 14, d: 4.4, o: { bays: 3, h: 2.9, kieu: 'bit' } }, { w: 6, d: 4, t: 'ong' },
    { w: 13, d: 9, o: { bays: 3, h: 3.4 }, in: (q) => { q.at(0, 0, -2, 0, () => banTho(q, 3, 1.9, { mat: 'metal', color: 0x8a6a34, ten: 'AN DƯƠNG VƯƠNG' })); q.lamp(0, 3, 1.4, 0xffb860, 1.6); } }], {}));
  // Đình Ngự Triều Di Quy và am Bà Chúa ở phía đông, cây đa cổ ôm cổng am.
  k.path([[29, 34], [44, 22], [58, 14], [58, -40]], 3.4, 'brick'); k.pave(58, 10, 24, 14, 'brick'); k.at(58, 0, -4, 0, () => { X.dien(k, 20, 11, { bays: 5, h: 3.1, base: 0.8, lift: 1.4, front: 'mo', name: 'ĐÌNH CỔ LOA', gapB: 3 }); k.at(0, 0.8, -1.6, 0, () => { k.box('wood', 0x8a1f14, 2, 1.1, 0.7); k.solid(2, 0.8, 1.3); }); });
  k.at(58, 0, -26, 0, () => { cuaPhu(k, 'AM BÀ CHÚA', 4, 3.4); }); tuong(k, [[44, -26], [55.8, -26]], 2, ONG); tuong(k, [[60.2, -26], [72, -26], [72, -52], [44, -52], [44, -26]], 2, ONG); k.tree('banyan', 50, -30, 1.1);
  k.at(58, 0, -42, 0, () => { X.dien(k, 11, 7, { bays: 3, kieu: 'bit', h: 2.7, base: 0.4, name: 'MỴ CHÂU' }); k.at(0, 0.4, -1.2, 0, () => { k.box('wood', 0x7a2014, 2.4, 0.8, 1.6); k.solid(2.4, 1.8, 2.4); k.at(0, 0.8, 0, 0, () => { k.lathe('stone', 0xa8a294, [[0.62, 0], [0.68, 0.12], [0.46, 0.4], [0.4, 0.72], [0.46, 0.92], [0.18, 1.04], [0, 1.06]], 16); k.box('gold', C.gold, 0.7, 0.34, 0.08, 0, 0.42, 0.42); k.fine(() => { for (let i = 0; i < 26; i++) k.ball('gold', [0xf0e8d8, 0xe0a83a][i % 2], 0.03, Math.sin(i * 0.24) * 0.36, 0.95 - 0.35 * Math.sin((i / 26) * Math.PI), Math.cos(i * 0.24) * 0.36, 1, 6); }); }); }); });
  // Tướng quân Cao Lỗ giương nỏ bên hồ.
  k.on(-38, 60, 60, () => { A.pedestal(k, 2.4, 1.8, { text: 'CAO LỖ' }); k.at(0, 1.8, 0, 0, () => { A.statue(k, 3.2, { pose: 'hold', hat: 'linh', mat: 'metal', color: 0x6b5a34 }); k.beam('metal', 0x5a4a2a, [-0.1, 1.9, 0.3], [0.2, 2.2, 2.2], 0.12); k.tube('metal', 0x5a4a2a, [[-1.2, 2, 1.4], [-0.6, 2.2, 2], [0.15, 2.2, 2.1], [0.9, 2.2, 1.9], [1.4, 2, 1.2]], 0.05, 6); }); });
  X.cay(k, [['round', 50], ['bamboo', 20], ['areca', 16], ['banana', 16], ['bush', 30]], 40, 138); P.people(k, 'bac', [[4, 86], [-6, 12], [7, 28], [54, 10]]); dat(k, s, [[0, 28], [0, -25], [58, -37], [6, 77], [-34, 62], [58, 6]]);
}

// ------------------------------------------------------------------ Đường Lâm, Bát Tràng
/** Nhà đá ong năm gian: tường bao, cổng ngõ, sân gạch, chum tương, cau và giếng. Gốc ở giữa sân, cổng ở +z. */
function nhaDaOng(k: Kit, v: number) {
  const w = 17, d = 17; for (const q of hai) A.wall(k, q * w / 2, d / 2, q * w / 2, -d / 2, 1.9, { mat: 'daong', color: ONG, t: 0.4, cap: null }); A.wall(k, -w / 2, -d / 2, w / 2, -d / 2, 1.9, { mat: 'daong', color: ONG, t: 0.4, cap: null }); for (const q of hai) A.wall(k, q * 1.5, d / 2, q * w / 2, d / 2, 1.9, { mat: 'daong', color: ONG, t: 0.4, cap: null });
  k.at(0, 0, d / 2, 0, () => { H.tuongVom(k, 3.2, 2.9, 0.9, ONG, [[0, 1.5, 2.2]], { mat: 'daong', vanh: 0xd08a54 }); k.at(0, 2.8, 0, 0, () => A.roof(k, 3.9, 1.9, 0.7, { gable: true, color: NAU, orn: 'none' })); }); H.lat(k, 0, 2.2, 13, 9);
  k.at(0, 0, -4.6, 0, () => X.dien(k, 14, 6, { bays: 5, kieu: 'bit', base: 0.4, h: 2.5, wall: ONG, mat: 'daong', den: false, name: v % 3 ? undefined : 'TỪ ĐƯỜNG' }));
  for (let i = 0; i < 9; i++) k.at(-6.8 + (i % 3) * 0.95, 0, 1 + Math.floor(i / 3) * 1, 0, () => { k.post(0, 0, 0.42, 1); k.fine(() => { D.jar(k, 1.05, [0x5a3422, 0x6a3a24, 0x4f3020][i % 3]); k.lathe('thatch', 0xb09058, [[0.42, 0.9], [0, 1.2]], 14); }); });
  k.at(6.4, 0, 3, 0, () => { if (v % 2) { D.well(k); k.post(0, 0, 0.9, 1); } else { D.hay(k, 0.9); k.post(0, 0, 1.2, 2); } }); k.tree('areca', 3.4, 7, 0.9); k.tree('areca', -3.4, 7, 0.9);
}
export function duongLam(k: Kit, s: S) {
  k.biome = 'grass'; k.theme = 'lang'; k.radius = 135; k.rough(0.4, 0.02, 110); k.start = { x: 0, z: 104, r: 180 }; k.path([[0, 140], [0, 20]], 4.4, 'brick'); k.pond(-26, 86, 14, 12, false, 1.8); k.scatter('lotus', 24, 0, 12, 1, { x: -26, z: 86, inWater: true });
  // Cổng Mông Phụ kiểu “thượng gia hạ môn”: nhà hai mái đặt trên cổng đá ong.
  k.at(0, 0, 82, 0, () => { H.tuongVom(k, 6.8, 3.7, 4, ONG, [[0, 3, 3.1]], { mat: 'daong', vuong: true, vanh: 0x8a5230 }); k.box('wood', LIM, 7, 0.24, 4.2, 0, 3.6, 0); for (const a of [-1, -0.33, 0.33, 1]) for (const b of hai) k.cyl('wood', LIM, 0.11, 0.12, 1.4, a * 3, 3.8, b * 1.7, 8); k.at(0, 4.9, 0, 0, () => A.roof(k, 8.6, 6, 2, { gable: true, color: NAU, orn: 'plain', sag: 0.2 })); for (const q of hai) k.slab('brick', ONG, [[-2, 0], [2, 0], [2, 1.3], [0, 3], [-2, 1.3]], 0.3, q * 3.3, 3.7, 0, [], { ry: 90 }); k.sign('THẾ HỮU HƯNG NGƠI ĐẠI', 2.8, 0.44, 0, 3.4, 2.06, { bg: '#8a5230' }); });
  for (const q of hai) A.wall(k, q * 3.4, 82, q * 12, 82, 1.8, { mat: 'daong', color: ONG, cap: null }); k.tree('banyan', 13, 88, 1.25);
  // Đình Mông Phụ: sân thấp hơn đường, nghi môn, tả mạc, hữu mạc, đại đình sàn gỗ ba gian hai chái.
  k.heights.push((x, z, h) => h - 0.4 * (1 - smooth(15, 16.5, Math.abs(x))) * (1 - smooth(13, 14.5, Math.abs(z + 2)))); k.pave(0, 0, 58, 44, 'brick'); k.pave(0, 0, 7, 40, 'stone');
  k.at(0, 0, 14, 0, () => X.truBieu(k, '', { n: 4, gap: 5, h: 6, wall: 0xc9a47a })); k.at(0, -0.4, -2, 0, () => { for (const q of hai) k.at(q * 14.5, 0, 2, -q * 90, () => X.dien(k, 12, 4.6, { bays: 5, kieu: 'bit', base: 0.35, h: 2.4, front: 'mo', wall: ONG, mat: 'daong', den: false })); A.incense(k, 0, 6, 1.1); });
  k.at(0, -0.1, -22, 0, () => { X.dien(k, 22, 13, { bays: 5, base: 0.95, h: 2.9, rh: 7.2, lift: 1.7, front: 'mo', side: 'mo', orn: 'dragon', name: 'ĐÌNH MÔNG PHỤ', steps: 3.6, back: 'tuong' }); k.at(0, 0.95, -3.4, 0, () => banTho(k, 2.4, 1.4, { ten: 'TẢN VIÊN SƠN THÁNH' })); for (const q of hai) k.at(q * 7.4, 0.95, 0, 0, () => { k.box('wood', 0x7a4c30, 5.4, 0.5, 9.4); k.solid(5.4, 9.4, 0.6); k.fine(() => { for (let i = 0; i < 12; i++) k.box('wood', LIM, 0.05, 0.6, 0.05, -2.6 + i * 0.47, 0.5, 4.6); k.box('wood', LIM, 5.4, 0.08, 0.1, 0, 1.1, 4.6); }); }); });
  // Các ngõ đá ong toả ra từ sân đình.
  const ngo: [number, number, number, number][] = [[-22, 54, 90, 0], [22, 54, -90, 1], [22, 32, -90, 3], [-22, 32, 90, 2], [-50, 8, 90, 5], [50, 8, -90, 6], [-50, -16, 90, 3], [50, -16, -90, 4], [-34, -52, 0, 1], [34, -52, 0, 7], [-12, -56, 0, 6], [12, -56, 0, 2]];
  for (const [x, z, r, v] of ngo) k.at(x, 0, z, r, () => nhaDaOng(k, v)); for (const q of hai) { k.path([[q * 28, 0], [q * 38, 0], [q * 38, -40], [0, -42]], 3.4, 'brick'); k.path([[q * 2, 43], [q * 60, 43]], 3, 'brick'); k.path([[q * 24, 14], [q * 38, 14], [q * 38, 0]], 3.2, 'brick'); }
  k.pave(-34, 98, 28, 16, 'rice'); k.pave(36, 98, 34, 26, 'riceripe'); k.scatter('rice', 260, 0, 60, 1, { on: 'riceripe', x: 36, z: 98 }); X.cay(k, [['areca', 30], ['banana', 22], ['round', 30], ['bamboo', 12], ['bush', 20]], 30, 130); P.people(k, 'bac', [[3, 72], [-4, 26], [6, 2], [-8, -6], [36, 12]]); dat(k, s, [[0, 6], [38, -6], [-12.6, 32], [0, 90], [0, -21]]);
}
/** Khối nhà bàn xoay của Trung tâm Tinh hoa làng nghề: hình phễu ngược nhiều lớp vân gốm. */
const banXoay = (k: Kit, r: number, h: number, v: number) => { const c = [0xa5603c, 0x9c5636, 0xb06c46][v % 3]; k.sheet('brick', c, 40, 22, (u, t) => { const a = (1 - u) * 6.2832, w = 1 + 0.04 * Math.sin(t * 60), q = r * (0.42 + 0.58 * t ** 1.5) * w; return [Math.sin(a) * q + t * r * 0.12, t * h, Math.cos(a) * q]; }, [r * 6, h]); k.cyl('brick', c, r * 1.02, r * 0.98, 0.7, r * 0.12, h - 0.3, 0, 40); k.post(0, 0, r * 0.62, h); k.fine(() => { for (let j = 1; j < 16; j++) { const t = j / 16, q = r * (0.42 + 0.58 * t ** 1.5) * 1.045; k.cyl('brick', 0xc48058, q, q * 0.99, 0.1, t * r * 0.12, t * h, 0, 40); } }); };
/** Lò bầu: dãy khoang vòm nối tiếp, cao dần về phía ống khói. */
function loBau(k: Kit) { for (let i = 0; i < 5; i++) { const r = 2 + i * 0.13, y = i * 0.45, z = 8 - i * 3.5; k.sheet('brick', [0xa85a38, 0x9a5232][i % 2], 18, 8, (u, v) => { const a = (0.5 - u) * Math.PI, q = r * (0.86 + 0.14 * Math.sin(v * Math.PI)); return [Math.sin(a) * q * 1.1, y + Math.cos(a) * q * 1.15, z + 1.8 - v * 3.6]; }, [r * 3, 3.6]); for (const s of hai) { k.box('brick', 0x8a4a30, 0.5, y + 0.6, 3.6, s * r * 1.05, 0, z); k.slab('stone', 0x1a110c, A.archWin(0.8, 1.4), 0.3, s * (r * 1.06), y + 0.1, z, [], { ry: 90 }); } k.solid(r * 2.3, 3.6, 4.5, 0, z); } k.slab('stone', 0x140d09, A.archWin(1.3, 1.6), 0.16, 0, 0, 9.82); k.lamp(0, 1, 10.4, 0xff7a2c, 1.4); k.ball('glow', 0xff8a3a, 0.4, 0, 0.4, 9.7, 0.6, 10); k.box('brick', 0x8a4a30, 1.8, 7.5, 1.8, 0, 0, -9.4); k.solid(1.8, 1.8, 7, 0, -9.4); k.box('brick', 0x9c5a3c, 2.1, 0.3, 2.1, 0, 7.4, -9.4); }
const MEN = [0xf0f2f4, 0x8fb8a0, 0xe8e0cc, 0x3f5f9a, 0xb8c8c0, 0x9a5a34];
const gom = (k: Kit, v: number, s = 1) => k.at(0, 0, 0, 0, () => { const c = MEN[v % 6], p: XY[][] = [[[0.2, 0], [0.42, 0.35], [0.46, 0.8], [0.2, 1.2], [0.28, 1.4], [0.2, 1.38]], [[0.26, 0], [0.3, 0.1], [0.5, 0.5], [0.52, 0.7], [0.48, 0.7], [0.26, 0.15]], [[0.16, 0], [0.34, 0.2], [0.34, 0.5], [0.1, 0.8], [0.09, 1.2], [0.16, 1.28], [0.08, 1.24]], [[0.3, 0], [0.34, 0.6], [0.36, 1], [0.32, 1.02], [0.28, 0.1]]]; k.lathe('smooth', c, p[v % 4], 18); if (v % 6 === 0 || v % 6 === 2) for (const y of [0.3, 0.55]) k.cyl('smooth', 0x2f4f9a, p[v % 4][1][0] + 0.06, p[v % 4][1][0] + 0.06, 0.04, 0, y, 0, 18); }, s);
export function batTrang(k: Kit, s: S) {
  k.biome = 'red'; k.theme = 'lang'; k.radius = 130; k.rough(0.4, 0.02, 110); k.waterColor = 0xa8704c; k.duc = 0.7; k.river([[-220, -112], [0, -104], [220, -112]], 46); k.start = { x: 0, z: 78, r: 180 }; k.path([[0, 130], [0, -66]], 6, 'brick'); k.pave(0, 26, 52, 26, 'brick');
  k.at(0, 0, 60, 0, () => { X.truBieu(k, 'LÀNG GỐM BÁT TRÀNG', { n: 4, gap: 7.6, h: 7 }); });
  for (const [i, [x, z, r, h]] of ([[-34, 20, 8, 15], [-50, 8, 6.4, 11], [-46, 30, 6, 10], [-30, 2, 5.6, 9], [-62, 24, 5.4, 9], [-58, 40, 5, 8], [-40, 44, 4.8, 8]] as [number, number, number, number][]).entries()) k.at(x, 0, z, i * 50, () => banXoay(k, r, h, i)); k.pave(-44, 24, 44, 50, 'stone'); k.path([[0, 26], [-40, 14]], 4, 'brick');
  k.at(34, 0, 14, 0, () => { loBau(k); for (const a of hai) for (let i = 0; i < 5; i++) { k.cyl('wood', LIM, 0.14, 0.15, 6 + 0, a * 5.2, 0, -10 + i * 5.2, 8); k.post(a * 5.2, -10 + i * 5.2, 0.16, 5); } k.at(0, 5.9, 0, 90, () => A.roof(k, 25, 13, 2.6, { gable: true, color: NAU, orn: 'none' })); for (let i = 0; i < 24; i++) k.at((i % 2 ? 1 : -1) * (3.7 + (i % 3) * 0.4), 0, -8 + i * 0.7, 0, () => k.fine(() => k.cyl('brick', 0xb08a68, 0.24, 0.24, 0.8, 0, 0, 0, 12))); }); k.path([[0, 27], [34, 27]], 4, 'brick');
  // Sạp gốm quanh sân: hàng xếp từng kệ, vật cản gộp theo sạp.
  for (const [i, [x, z]] of ([[-14, 34], [-14, 20], [14, 35], [14, 20], [-7.5, 36], [8, 37]] as XY[]).entries()) k.at(x, 0, z, i % 2 ? 180 : 0, () => { k.box('wood', 0x8a5a36, 5, 0.7, 2); k.box('wood', 0x7a4c30, 5, 0.5, 0.9, 0, 0.7, -0.5); k.solid(5, 2, 2); for (let j = 0; j < 7; j++) { k.at((j - 3) * 0.68, 0.7, 0.45, 0, () => gom(k, i * 3 + j, 0.62)); k.at((j - 3) * 0.68, 1.2, -0.5, 0, () => gom(k, i * 5 + j * 2 + 1, 0.8)); } k.at(0, 0, 0, 0, () => { for (const q of hai) k.cyl('wood', C.bamboo, 0.05, 0.05, 2.7, q * 2.4, 0, -0.9, 6); k.at(0, 0, -0.1, 0, () => D.umbrella(k, [0xc8463a, 0x2f7a8a, 0xd8a030][i % 3], 2.2)); }); });
  for (const [x, z] of [[-3.6, 30], [3.8, 24]]) k.at(x, 0, z, 0, () => { k.cyl('wood', 0x8a6a4a, 0.5, 0.42, 0.5, 0, 0, 0, 16); k.post(0, 0, 0.5, 1); k.lathe('smooth', 0xa89078, [[0, 0.5], [0.2, 0.5], [0.28, 0.7], [0.2, 0.95], [0.16, 0.95], [0.2, 0.7]], 18); });
  // Ngõ cổ: tường gạch cao phơi bánh than, dẫn ra đình ở mép sông.
  for (const q of hai) for (let i = 0; i < 4; i++) k.at(q * 13.6, 0, -10 - i * 13, -q * 90, () => { X.dien(k, 12, 7, { bays: 3, kieu: 'bit', base: 0.3, h: 2.8, wall: 0xc08a68, mat: 'brick', den: false }); }); for (const q of hai) for (let i = 0; i < 3; i++) k.at(q * 5.2, 0, -16.5 - i * 13, 0, () => { A.wall(k, 0, -4.6, 0, 4.6, 3.6, { mat: 'brick', color: 0xb07a5a, cap: null }); k.fine(() => { for (let a = 0; a < 15; a++) for (let b = 0; b < 5; b++) if ((a * 7 + b * 3 + i) % 6) k.cyl('smooth', 0x2a2724, 0.2, 0.2, 0.06, -q * 0.23, 0.7 + b * 0.52, (a - 7) * 0.55, 12, { rz: 90 }); }); });
  k.pave(0, -66, 40, 14, 'brick'); k.at(0, 0, -70, 180, () => { }); k.at(0, 0, -78, 0, () => { X.dien(k, 22, 11, { bays: 5, h: 3.1, base: 0.8, front: 'mo', name: 'ĐÌNH BÁT TRÀNG', lift: 1.3, orn: 'dragon' }); k.at(0, 0.8, -2.8, 0, () => banTho(k, 2.6, 1.4)); });
  for (let i = 0; i < 4; i++) A.boat(k, i % 2 ? 'fishing' : 'market', -50 + i * 34, -108 - (i % 2) * 8, 80); X.cay(k, [['areca', 24], ['banana', 30], ['round', 30], ['bamboo', 10], ['bush', 20]], 36, 128); P.people(k, 'bac', [[5, 50], [-4.6, 28], [4.8, 26], [2, -20], [-3, -60]]); dat(k, s, [[0, 31], [0, -30], [28, 27], [0, -70], [-22, 20]]);
}

// ------------------------------------------------------------------ Đền Gióng, Ô Quan Chưởng
export function denGiong(k: Kit, s: S) {
  k.biome = 'forest'; k.mist = 0.2; k.radius = 140; k.hill(0, -78, 96, 40, 1.05); k.hill(-90, -90, 80, 34); k.hill(96, -80, 80, 30); k.rough(1, 0.03, 70); k.flat(0, 34, 26, 0); k.flat(0, -16, 17); k.flat(0, -78, 13); k.start = { x: 0, z: 78, r: 180 };
  k.path([[0, 130], [0, 46]], 6, 'stone'); k.pave(0, 36, 40, 30, 'brick'); k.at(0, 0, 58, 0, () => X.truBieu(k, 'KHU DI TÍCH ĐỀN SÓC', { n: 4, gap: 7, h: 7 }));
  k.at(0, 0, 36, 0, () => X.lienHoan(k, 0, [{ w: 15, d: 7, o: { bays: 5, front: 'mo', name: 'ĐỀN TRÌNH', kieu: 'bit' } }, { w: 10, d: 6, o: { bays: 3 }, in: (q) => q.at(0, 0, -1, 0, () => banTho(q, 2.2, 1.3, { ten: 'SƠN THẦN' })) }], {})); for (const q of hai) k.on(q * 14, 38, 0, () => X.gac(k, 3.6, 2, { bell: q < 0, drum: q > 0, h: 2.4 }));
  N.trail(k, [[10, 40], [17, 24], [14, 8], [0, 1], [0, -8]], 3.2); const y = k.ground(0, -16); k.disc(0, -16, 15, 'brick');
  k.at(0, y, -16, 0, () => X.lienHoan(k, 0, [{ w: 17, d: 6.4, o: { bays: 5, front: 'mo', name: 'ĐỀN THƯỢNG', orn: 'dragon' }, in: (q) => { for (const e of hai) { q.at(e * 5.2, 0, 0, -e * 90, () => q.figure('animal', 'ngua', 1.7, { mat: 'smooth', color: 0x9a2a1c })); q.solid(1.2, 2.2, 2, e * 5.2, 0); A.crane(q, e * 2.2, -0.8, 2.1); } } }, { w: 9, d: 6, o: { bays: 3, h: 3.2 }, in: (q) => { q.at(0, 0, -1, 0, () => banTho(q, 2.4, 1.6, { ten: 'THÁNH GIÓNG' })); q.lamp(0, 2.8, 1, 0xffb860, 1.4); } }], {}));
  k.on(12, -6, 0, () => { A.stele(k, 0, 0, 2.6, { r: 0 }); }); N.trail(k, [[9, -10], [22, -26], [26, -46], [12, -60], [0, -67], [0, -72]], 3); k.disc(0, -78, 12, 'stone');
  // Thánh Gióng cưỡi ngựa sắt phi lên trời, đuôi ngựa hoá mây và khóm tre ngà làm trụ đỡ.
  k.on(0, -81, 25, () => {
    k.cyl('stone', 0x9a968a, 5.6, 6.2, 1.4, 0, -0.2, 0, 24); k.cyl('stone', 0x8a867a, 4.2, 4.8, 1.2, 0, 1.2, 0, 24); k.post(0, 0, 6, 10); const m = 0x7a5e34; for (const [x, z, r] of [[-1.6, 0.4, 1.7], [0.6, -0.8, 2], [1.8, 0.8, 1.4], [-0.4, 1.4, 1.5]]) k.ball('metal', m, r, x, 2.8, z, 0.7, 16); for (let i = 0; i < 9; i++) { const a = i * 0.7; k.tube('metal', 0x8a6c3c, [[Math.sin(a) * 0.9, 2.4, Math.cos(a) * 0.7 - 0.6], [Math.sin(a) * 1.2, 5, Math.cos(a) * 0.9 - 0.7], [Math.sin(a) * 0.7, 7.4, Math.cos(a) * 0.5 - 0.2]], 0.16, 7); }
    k.at(0, 6.4, 0, 0, () => A.statue(k, 7.6, { pose: 'horse', mat: 'metal', color: m, hat: 'mu', spear: true }));
  });
  X.cay(k, [['pine', 130], ['round', 24], ['bush', 40]], 24, 134); P.people(k, 'bac', [[4, 60], [-7, 48], [5, -6], [7, -74]]); k.npc(-7, 44, 'court', 20); dat(k, s, [[0, 40], [0, -11.5], [0, -71], [24, -36]]);
}
export function oQuanChuong(k: Kit, s: S) {
  k.biome = 'city'; k.oldTown = true; k.start = { x: 0, z: 46, r: 180 }; k.rough(0.2, 0.02, 90); k.path([[0, 140], [0, -140]], 8, 'asphalt'); k.path([[-140, 58], [140, 58]], 10, 'asphalt'); for (const q of hai) k.pave(q * 8.6, 26, 9.2, 54, 'stone');
  k.at(0, 0, 14, 0, () => { // Thân cổng gạch vồ hai tầng: một cửa lớn, hai cửa nhỏ; vọng lâu bốn mái ở giữa.
    const c = 0x86604e, h = 5.6, vo = 0xa39a88, hs = 4.5; for (const q of hai) k.at(q * 6.45, 0, 0, 0, () => H.tuongVom(k, 6.1, hs, 6.4, c, [[q * 0.3, 2.6, 2.9]], { mat: 'brick', vanh: 0x9a7a66 })); H.tuongVom(k, 6.8, h + 0.9, 7, c, [[0, 3, 3.9]], { mat: 'brick', vanh: vo });
    // lan can vôi trổ thủng hình hoa thị chạy trên hai cánh và quanh sân gác
    const lc = (a: number, b: number, y: number, z: number) => { const L0 = b - a, n = Math.round(L0 / 0.62); k.box('plaster', vo, L0, 0.16, 0.36, (a + b) / 2, y, z); k.box('plaster', vo, L0, 0.14, 0.32, (a + b) / 2, y + 0.72, z); k.solid(L0, 0.3, 0.9, (a + b) / 2, z, y); k.fine(() => { for (let i = 0; i < n; i++) for (const e of hai) k.box('plaster', vo, 0.1, 0.78, 0.14, a + (i + 0.5) * (L0 / n), y + 0.06, z, { rz: e * 45 }); }); for (const x of [a, b]) k.box('plaster', vo, 0.34, 1.05, 0.4, x, y, z); };
    for (const r of [0, 180]) k.at(0, 0, 0, r, () => { for (const q of hai) { k.box('plaster', vo, 6.2, 0.2, 0.3, q * 6.45, hs - 0.2, 3.15); lc(q > 0 ? 3.5 : -9.4, q > 0 ? 9.4 : -3.5, hs, 3); } k.box('plaster', vo, 6.9, 1.5, 0.12, 0, h - 0.75, 3.5); k.box('plaster', vo, 7.2, 0.22, 0.4, 0, h + 0.75, 3.45); k.box('plaster', vo, 7.1, 0.16, 0.3, 0, h - 0.8, 3.5); lc(-3.3, 3.3, h + 0.9, 3.2); k.fine(() => { for (let j = 1; j < 9; j++) k.box('brick', 0x6a4c3c, 19, 0.02, 0.02, 0, j * 0.5, 3.21); for (let i = 0; i < 26; i++) { const x = ((i * 3.7) % 18) - 9, y = 0.4 + ((i * 1.3) % 3.6); if (Math.abs(x) > 3.4 && Math.abs(Math.abs(x) - 6.75) > 1.6) k.box('plaster', 0x9c917e, 0.6 + (i % 3) * 0.4, 0.3, 0.03, x, y, 3.21); } }); });
    k.at(0, h + 0.9, 0, 0, () => { k.box('plaster', 0xb5ad9c, 2.9, 2.5, 2.6); for (const r of [0, 180]) k.at(0, 0, 0, r, () => { k.slab('stone', 0x2a201a, A.archWin(1, 1.7), 0.1, 0, 0.1, 1.31); k.fine(() => { D.archRing(k, 'plaster', 0xc8c0ae, A.archWin(1, 1.7).slice(1).map(([p, q]): XY => [p, q + 0.1]), 1.34, 0.14); for (const q of hai) k.box('plaster', 0xc8c0ae, 0.26, 2.5, 0.12, q * 1.3, 0, 1.32); }); }); k.at(0, 2.45, 0, 0, () => A.roof(k, 4, 3.7, 0.95, { mat: 'plaster', color: 0x8a8172, orn: 'plain', ridge: 0.6, lift: 0.5, ridgeColor: 0xb5ad9c })); });
    k.at(4.6, h - 1, 0, 0, () => { k.cyl('metal', 0xc8c0b0, 0.03, 0.04, 6, 0, 0, 0, 6); k.flag(0, 4.9, 0, 1.4); });
    k.sign('東河門', 2.2, 0.75, 0, h - 0.5, 3.58, { bg: '#8f8674', fg: '#2a1c14' }); k.at(-3.6, 0, 3.54, 0, () => { k.slab('stone', 0x8f938c, [[-0.55, 0], [0.55, 0], [0.55, 1.6], [0, 1.95], [-0.55, 1.6]], 0.08, 0, 1.1, 0); k.fine(() => { for (let i = 0; i < 6; i++) k.box('stone', 0x5a5e58, 0.03, 1.1, 0.02, (i - 2.5) * 0.15, 1.3, 0.05); }); });
  });
  for (const q of hai) { k.at(q * 7.6, 0, -34, -q * 90, () => { }); k.at(q * 13, 0, 46, -q * 90, () => A.street(k, 9, 0, { style: 'hanoi' })); } k.at(0, 0, 4, 0, () => A.street(k, 20, 11, { style: 'hanoi', signs: ['HÀNG CHIẾU', 'HÀNG BẠC', 'HÀNG ĐƯỜNG', 'PHỞ', 'BÚN CHẢ', 'CÀ PHÊ TRỨNG', 'HÀNG MÃ', 'CHẢ CÁ'] }));
  for (const q of hai) for (let i = 0; i < 7; i++) { k.tree('round', q * 4.9, -12 - i * 13, 0.62); if (i % 2) A.lampPost(k, q * 4.8, -18 - i * 13, 4.2); }
  for (let i = 0; i < 8; i++) { const q = i % 2 ? 1 : -1, z = -9 - i * 9; k.at(q * 5, 0, z, q * -90, () => { if (i % 4 === 0) D.foodCart(k, ['PHỞ GÁNH', 'NƯỚC MÍA'][(i >> 2) % 2], i); else if (i % 4 === 1) { D.cafe(k, i); } else if (i % 4 === 2) for (let j = 0; j < 4; j++) k.at((j - 1.5) * 0.7, 0, 0, 90, () => D.motorbike(k, i + j)); else { for (let j = 0; j < 6; j++) k.cyl('thatch', [0xd8b868, 0xc8a050][j % 2], 0.13, 0.13, 1.7, (j - 2.5) * 0.3, 0, 0, 10); } }); }
  P.people(k, 'bac', [[2, 32], [-3, -8], [3, -26], [-2, -44], [2.4, -64]]); dat(k, s, [[0, 22], [-2.8, 19], [0, -22], [0, -56]]);
}
