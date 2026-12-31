import * as THREE from 'three';
import type { Kit, Mat } from './kit.ts';

/** Nhà cần dựng mặt tiền: chân tường theo thứ tự, cao độ nền, số tầng, màu sơn. */
export interface NhaPho { ps: number[][]; top: number; lv: number; col: number; seed: number; /** Mái bằng, có tường chắn quanh sân thượng. */ bang: boolean }
type R = () => number;
/** Loại cửa hàng: 0 quán ăn, 1 tạp hóa, 2 cà phê, 3 quần áo vải vóc, 4 dịch vụ, 5 sửa xe, kim khí. */
export type LoaiHang = 0 | 1 | 2 | 3 | 4 | 5;
/** Tên biển đặt theo mặt hàng chung, không lấy tên cửa hàng có thật. Mỗi dòng: loại, chữ lớn, chữ nhỏ, nền, chữ. */
export const BIEN: [LoaiHang, string, string, string, string][] = [
  [0, 'PHỞ BÒ', 'Tái · Chín · Nạm · Gầu', '#b3221c', '#ffe9a8'], [0, 'BÚN CHẢ', 'Nướng than hoa', '#f3ead2', '#a3201a'], [0, 'CƠM BÌNH DÂN', 'Cơm · Canh · Món mặn', '#1f6b3a', '#fff6d8'], [0, 'BÁNH MÌ', 'Pa-tê · Trứng · Thịt nướng', '#f2b21c', '#8a1a12'],
  [0, 'BÚN BÒ', 'Giò heo · Chả cua', '#8c1a16', '#ffffff'], [0, 'XÔI – CHÈ', 'Xôi xéo · Xôi gấc · Chè đậu', '#f7f1e2', '#c23a1c'], [0, 'BÁNH CUỐN', 'Nóng · Chả quế', '#22558c', '#ffffff'], [0, 'LẨU – NƯỚNG', 'Phục vụ tại bàn', '#1d1d1f', '#ff9a2c'],
  [0, 'MIẾN LƯƠN', 'Khô · Nước · Xào', '#e8dcb8', '#5a2a14'], [0, 'HỦ TIẾU', 'Nam Vang · Bò kho', '#c8321e', '#fff3c4'], [0, 'CHÁO SƯỜN', 'Quẩy giòn · Ruốc', '#2c7a6a', '#ffffff'], [0, 'BIA HƠI', 'Mát lạnh mỗi ngày', '#e5a312', '#3a1c0a'],
  [1, 'TẠP HÓA', 'Bánh kẹo · Nước ngọt · Gia vị', '#1c4f9c', '#ffffff'], [1, 'HOA QUẢ TƯƠI', 'Trái cây theo mùa', '#2c8a3c', '#fff3b0'], [1, 'GẠO CÁC LOẠI', 'Gạo tẻ · Gạo nếp · Đỗ lạc', '#f4ead0', '#7a3a12'], [1, 'CHÈ – CÀ PHÊ', 'Hạt rang · Trà móc câu', '#4a2c18', '#f2d59a'],
  [1, 'BÁNH KẸO', 'Bán buôn · Bán lẻ', '#d8408a', '#ffffff'], [1, 'RAU SẠCH', 'Rau củ trong ngày', '#eef4e0', '#2c7a2c'], [1, 'HÀNG KHÔ', 'Mộc nhĩ · Nấm hương · Miến', '#7a1e16', '#ffd98a'], [1, 'NƯỚC GIẢI KHÁT', 'Bia · Nước suối · Sữa', '#1a7ab8', '#ffffff'],
  [2, 'CÀ PHÊ', 'Đen · Nâu · Bạc xỉu', '#2a1a12', '#f0d8a8'], [2, 'TRÀ SỮA', 'Trân châu · Kem cheese', '#f6e4d6', '#8a4a2a'], [2, 'CÀ PHÊ TRỨNG', 'Tầng hai có chỗ ngồi', '#e8d8b0', '#4a2614'], [2, 'NƯỚC MÍA', 'Mía sạch · Tắc · Sầu riêng', '#3c8a2e', '#fffbe0'], [2, 'SINH TỐ', 'Bơ · Xoài · Mãng cầu', '#f4f0e2', '#d8541e'], [2, 'TRÀ CHANH', 'Hướng dương · Ô mai', '#1f5c48', '#e8f4c0'], [2, 'KEM', 'Cốm · Dừa · Khoai môn', '#e8f2f6', '#2466a0'], [2, 'CÀ PHÊ VỢT', 'Rang xay tại quán', '#5a2c18', '#ffe6b0'],
  [3, 'THỜI TRANG', 'Nam · Nữ · Trẻ em', '#1c1c1e', '#ffffff'], [3, 'MAY ÁO DÀI', 'Đo may lấy ngay', '#a01c3c', '#ffe6c8'], [3, 'VẢI LỤA', 'Tơ tằm · Gấm · Đũi', '#f3e4c4', '#8a1c2c'], [3, 'GIÀY DÉP', 'Da · Vải · Dép quai', '#2c4a7a', '#ffffff'], [3, 'QUÀ LƯU NIỆM', 'Nón lá · Tranh · Sơn mài', '#c8871c', '#ffffff'], [3, 'CHĂN GA GỐI', 'Bông · Lụa · Cotton', '#e4eaf2', '#274a86'], [3, 'MŨ NÓN', 'Nón lá · Mũ cối · Mũ vải', '#3a5a2c', '#fff2c8'], [3, 'ĐỒ TRẺ EM', 'Quần áo · Đồ chơi', '#f6c8d4', '#b01c5a'],
  [4, 'NHÀ THUỐC', 'Tư vấn tận tình', '#1c8a4a', '#ffffff'], [4, 'CẮT TÓC NAM', 'Cạo mặt · Gội đầu', '#e8e8e4', '#b01c1c'], [4, 'GỘI ĐẦU DƯỠNG SINH', 'Bồ kết · Thảo dược', '#5a3a6a', '#f8e4c0'], [4, 'PHOTOCOPY', 'In ấn · Đóng sách · Ảnh thẻ', '#f4d81c', '#1c2c6a'], [4, 'KÍNH MẮT', 'Đo mắt · Lắp kính', '#f0f4f6', '#1c5a8a'], [4, 'SỬA ĐIỆN THOẠI', 'Thay màn hình · Pin', '#1c3a8a', '#ffffff'], [4, 'NHÀ SÁCH', 'Sách · Vở · Dụng cụ học sinh', '#20603c', '#fff2c0'], [4, 'NHÀ NGHỈ', 'Phòng sạch · Máy lạnh', '#23306a', '#ffd84a'],
  [4, 'VÀNG BẠC', 'Trang sức · Đá quý', '#a8141c', '#ffd84a'], [4, 'GIẶT LÀ', 'Giặt khô · Là hơi', '#d8ecf4', '#1c6aa0'], [4, 'NHA KHOA', 'Khám và chữa răng', '#eef6f6', '#1c8a9a'], [4, 'ĐỒNG HỒ', 'Bán · Sửa · Thay pin', '#3a2a1c', '#f0dca8'],
  [5, 'SỬA XE MÁY', 'Thay nhớt · Vá xăm · Rửa xe', '#c8281c', '#ffffff'], [5, 'KIM KHÍ', 'Ốc vít · Khóa · Dụng cụ', '#e8e2d0', '#1c4a8a'], [5, 'ĐIỆN NƯỚC', 'Dây điện · Ống nước · Đèn', '#f2c81c', '#a01c14'], [5, 'SƠN NƯỚC', 'Pha màu theo mẫu', '#2470a8', '#ffffff'], [5, 'PHỤ TÙNG XE', 'Lốp · Xích · Má phanh', '#1c1c20', '#ffcc2c'], [5, 'GÒ HÀN INOX', 'Cửa · Lan can · Mái tôn', '#c4ccd2', '#8a1c14'], [5, 'ĐỒ GỖ', 'Bàn ghế · Tủ thờ', '#5a3018', '#f8dca0'], [5, 'NHÔM KÍNH', 'Cửa cuốn · Vách ngăn', '#dfe9ee', '#214a78'],
];
/** Biển vuông gắn chìa ra phố. */
export const VUONG: [string, string, string][] = [['PHỞ', '#b3221c', '#ffe9a8'], ['CÀ\nPHÊ', '#2a1a12', '#f0d8a8'], ['+', '#1c8a4a', '#ffffff'], ['CẮT\nTÓC', '#e8e8e4', '#b01c1c'], ['ÁO\nDÀI', '#a01c3c', '#ffe6c8'], ['BÚN', '#f3ead2', '#a3201a'], ['NHÀ\nNGHỈ', '#23306a', '#ffd84a'], ['TRÀ', '#1f5c48', '#e8f4c0']];
/** Ảnh biển chung: 4 cột × 14 hàng biển dài, hai hàng cuối là 8 biển vuông. */
export const oBien = (i: number): [number, number, number, number] => [(i % 4) / 4, 1 - (Math.floor(i / 4) + 1) / 16, (i % 4) / 4 + 0.25, 1 - Math.floor(i / 4) / 16];
export const oVuong = (i: number): [number, number, number, number] => [i / 8, 0, (i + 1) / 8, 0.125];

/** Tấm phẳng quay ra +z, tọa độ ảnh tự chọn. */
function tam(k: Kit, m: Mat, c: number, w: number, h: number, x: number, y: number, z: number, [u0, v0, u1, v1]: [number, number, number, number] = [0, 0, 1, 1], ry = 0) {
  const g = new THREE.BufferGeometry(), a = w / 2; g.setAttribute('position', new THREE.Float32BufferAttribute([-a, 0, 0, a, 0, 0, a, h, 0, -a, 0, 0, a, h, 0, -a, h, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2)); g.userData.uv = true;
  k.at(x, y, z, ry, () => k.add(m, c, g));
}
/** Căn phòng nhìn thấy sau ô cửa: kích thước ô và hạt giống nằm trong màu đỉnh, phần còn lại shader `phong` tự vẽ. */
const phong = (k: Kit, w: number, h: number, x: number, y: number, z: number, hat: number) => tam(k, 'phong', (Math.min(255, Math.round((w / 8) * 255)) << 16) | (Math.min(255, Math.round((h / 5) * 255)) << 8) | hat, w, h, x, y, z);

/** Gom nhiều thanh mảnh thành một lưới: mỗi thanh hai tấm chéo nhau (4 tam giác) thay cho hộp 12 tam giác. */
class Que {
  p: number[] = []; n: number[] = [];
  private t(a: number[], b: number[], c: number[], d: number[], m: number[]) { for (const v of [a, b, c, a, c, d]) this.p.push(v[0], v[1], v[2]); for (let i = 0; i < 6; i++) this.n.push(m[0], m[1], m[2]); }
  dung(x: number, y: number, z: number, h: number, w: number) { const e = w / 2; this.t([x - e, y, z], [x + e, y, z], [x + e, y + h, z], [x - e, y + h, z], [0, 0, 1]); this.t([x, y, z + e], [x, y, z - e], [x, y + h, z - e], [x, y + h, z + e], [1, 0, 0]); return this; }
  xien(x0: number, y0: number, x1: number, y1: number, z: number, w: number) { const l = Math.hypot(x1 - x0, y1 - y0) || 1, a = (-(y1 - y0) / l) * w / 2, b = ((x1 - x0) / l) * w / 2; this.t([x0 - a, y0 - b, z], [x1 - a, y1 - b, z], [x1 + a, y1 + b, z], [x0 + a, y0 + b, z], [0, 0, 1]); return this; }
  /** Lá sách nghiêng của cửa chớp. */
  la(x: number, y: number, z: number, w: number, h: number) { const e = w / 2; this.t([x - e, y, z + 0.022], [x + e, y, z + 0.022], [x + e, y + h, z - 0.012], [x - e, y + h, z - 0.012], [0, 0.55, 0.83]); return this; }
  xong(k: Kit, m: Mat, c: number) { if (!this.p.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); k.add(m, c, g); }
}
const TRON = new THREE.IcosahedronGeometry(1, 0); { const p = TRON.getAttribute('position'); TRON.setAttribute('normal', p.clone()); }
/** Khối tròn nhỏ 20 tam giác cho lá, hoa, quả. */
const hat20 = (k: Kit, c: number, b: number, x: number, y: number, z: number, sy = 1) => k.at(x, y, z, x * 300 + y * 170, () => k.add('smooth', c, TRON), [b, b * sy, b]);

const TANG = 3.4, DAY = 0.2;
interface Lo { x: number; w: number; y: number; h: number }
/** Mảng tường dày trước mặt nhà, chừa các lỗ cửa nên có hốc sâu thật. */
function tuong(k: Kit, m: Mat, c: number, xa: number, xb: number, y0: number, y1: number, lo: Lo[]) {
  let x = xa; for (const o of [...lo].sort((a, b) => a.x - b.x)) { const a = o.x - o.w / 2, b = o.x + o.w / 2; if (a - x > 0.02) k.box(m, c, a - x, y1 - y0, DAY, (a + x) / 2, y0, DAY / 2); if (o.y - y0 > 0.02) k.box(m, c, o.w, o.y - y0, DAY, o.x, y0, DAY / 2); if (y1 - o.y - o.h > 0.02) k.box(m, c, o.w, y1 - o.y - o.h, DAY, o.x, o.y + o.h, DAY / 2); x = b; }
  if (xb - x > 0.02) k.box(m, c, xb - x, y1 - y0, DAY, (x + xb) / 2, y0, DAY / 2);
}
/** Cửa kính khung nhôm hoặc gỗ đặt trong hốc tường. */
function cuaKinh(k: Kit, o: Lo, canh: number, c: number, hat: number, ngang = 0) {
  phong(k, o.w, o.h, o.x, o.y, 0.025, hat); const t = 0.055, z = 0.075; for (const e of [-1, 1]) k.box('smooth', c, t, o.h, 0.07, o.x + e * (o.w / 2 - t / 2), o.y, z); for (const y of [o.y, o.y + o.h - t]) k.box('smooth', c, o.w, t, 0.07, o.x, y, z);
  for (let i = 1; i < canh; i++) k.box('smooth', c, 0.07, o.h, 0.05, o.x - o.w / 2 + (i * o.w) / canh, o.y, z + (i % 2 ? 0.02 : 0)); if (ngang) k.box('smooth', c, o.w, 0.045, 0.05, o.x, o.y + o.h * ngang, z);
}
/** Lan can: 0 sắt thanh đứng, 1 kính, 2 con tiện xi măng, 3 sắt uốn. */
function lanCan(k: Kit, w: number, d: number, x: number, y: number, kieu: number, c: number) {
  const z = d - 0.06, h = 0.95, canh = (f: (n: number, at: (i: number) => [number, number]) => void) => { f(Math.round(w / 0.13), (i) => [x - w / 2 + 0.05 + (i * (w - 0.1)) / Math.round(w / 0.13), z]); for (const e of [-1, 1]) { const n = Math.round((d - 0.2) / 0.14); f(n, (i) => [x + e * (w / 2 - 0.05), 0.2 + (i * (d - 0.26)) / n]); } };
  if (kieu === 1) { k.box('glass', 0x9fb8bc, w - 0.1, h - 0.12, 0.02, x, y + 0.06, z); for (const e of [-1, 1]) k.box('glass', 0x9fb8bc, 0.02, h - 0.12, d - 0.25, x + e * (w / 2 - 0.05), y + 0.06, d / 2 + 0.05); }
  else if (kieu === 2) { const n = Math.max(3, Math.round(w / 0.24)); for (let i = 0; i <= n; i++) { const u = x - w / 2 + 0.09 + (i * (w - 0.18)) / n; k.cyl('plaster', c, 0.04, 0.08, 0.38, u, y + 0.1, z, 6); k.cyl('plaster', c, 0.075, 0.04, 0.3, u, y + 0.46, z, 6); } k.box('plaster', c, w, 0.1, 0.18, x, y, z); }
  else { const q = new Que(); canh((n, at) => { for (let i = 0; i <= n; i++) { const [a, b] = at(i); q.dung(a, y, b, h - 0.05, 0.02); } }); q.xong(k, 'smooth', c); }
  if (kieu === 3) for (let i = 0, n = Math.max(2, Math.round(w / 0.55)); i < n; i++) { const u = x - w / 2 + ((i + 0.5) * w) / n, g = new THREE.RingGeometry(0.115, 0.14, 12); for (const v of [0.32, 0.62]) k.at(u, y + v, z + 0.015, 0, () => k.add('smooth', c, g)); }
  const m: Mat = kieu === 2 ? 'plaster' : kieu === 1 ? 'metal' : 'smooth', r = kieu === 2 ? 0.2 : 0.05, cc = kieu === 1 ? 0xc4c8ca : c; k.box(m, cc, w, r * 0.6, r, x, y + h - 0.08, z); for (const e of [-1, 1]) k.box(m, cc, r, r * 0.6, d - 0.2, x + e * (w / 2 - r / 2), y + h - 0.08, d / 2 + 0.04);
}
function dieuHoa(k: Kit, x: number, y: number, z: number) {
  k.box('smooth', 0xdedfda, 0.82, 0.56, 0.3, x, y, z + 0.2); k.cyl('smooth', 0x2c2f31, 0.21, 0.21, 0.02, x - 0.13, y + 0.07, z + 0.355, 16, { rx: 90 }); for (let i = 0; i < 4; i++) k.box('smooth', 0xc6c8c4, 0.42, 0.012, 0.012, x - 0.13, y + 0.14 + i * 0.09, z + 0.37); k.box('smooth', 0xb8bab6, 0.2, 0.42, 0.01, x + 0.28, y + 0.07, z + 0.355);
  for (const e of [-0.28, 0.28]) k.box('metal', 0x7a7c7c, 0.04, 0.04, 0.42, x + e, y - 0.05, z + 0.2); k.cyl('smooth', 0xe4e2da, 0.025, 0.025, 0.9, x + 0.36, y + 0.4, z + 0.03, 6);
}
const XANH = [0x3f6a34, 0x557f3a, 0x2f5a30, 0x6a8a44];
function chau(k: Kit, x: number, y: number, z: number, r: R, s = 1) {
  k.cyl('plaster', [0x9a5a3a, 0xd8d2c4, 0x4a5054, 0x7a4a34][Math.floor(r() * 4)], 0.13 * s, 0.09 * s, 0.2 * s, x, y, z, 9); const c = XANH[Math.floor(r() * 4)], u = r();
  if (u < 0.5) for (let e = 0; e < 2; e++) k.sheet('smooth', e ? c : XANH[(Math.floor(u * 60) + 1) % 4], 10, 1, (a, v) => { const i = Math.round(a * 10), g = i * 1.26 + e, l = (0.26 + ((i * 7) % 5) * 0.035) * s; return v ? [x + Math.sin(g) * l * 0.75 * (i % 2), y + 0.17 * s + l * (i % 2), z + Math.cos(g) * l * 0.75 * (i % 2)] : [x + Math.sin(g) * 0.05 * s, y + 0.17 * s, z + Math.cos(g) * 0.05 * s]; });
  else { for (let i = 0; i < 7; i++) hat20(k, XANH[(i + Math.floor(u * 40)) % 4], (0.07 + r() * 0.06) * s, x + (r() - 0.5) * 0.24 * s, y + (0.24 + r() * 0.24) * s, z + (r() - 0.5) * 0.22 * s, 0.8); if (u > 0.8) for (let i = 0; i < 4; i++) hat20(k, [0xd8306a, 0xe8a020, 0xe8e0e8][Math.floor(u * 90) % 3], 0.035 * s, x + (r() - 0.5) * 0.24 * s, y + (0.36 + r() * 0.16) * s, z + 0.13 * s); }
}
/** Giàn hoa giấy buông từ mép ban công. */
const hoaGiay = (k: Kit, x: number, y: number, z: number, w: number, r: R) => { for (let i = 0; i < w * 9; i++) { const u = x + (r() - 0.5) * w, v = r() * r() * 1.1; hat20(k, r() < 0.45 ? 0xc8286e : XANH[i % 4], 0.07 + r() * 0.07, u, y - v + 0.3, z + r() * 0.12, 0.8); } };
function quanAo(k: Kit, x: number, y: number, z: number, w: number, r: R) { k.box('metal', 0xb8bcbe, w, 0.02, 0.02, x, y, z); for (let u = -w / 2 + 0.2; u < w / 2 - 0.15; u += 0.34 + r() * 0.12) { const h = 0.45 + r() * 0.4, c = [0xe8e6e0, 0x3a5a8a, 0xb84a4a, 0x2c2f36, 0xd8b46a, 0x7a9a8a, 0xe4b0b8][Math.floor(r() * 7)]; k.box('smooth', c, 0.3, h, 0.03, x + u, y - h, z); if (h < 0.7) for (const e of [-1, 1]) k.box('smooth', c, 0.1, 0.2, 0.03, x + u + e * 0.19, y - 0.22, z, { rz: e * 24 }); } }

/** Bày hàng trước cửa theo loại cửa hàng; mọi thứ nằm trong 0,9 m sát nhà. */
function bayHang(k: Kit, loai: LoaiHang, w: number, x: number, y: number, r: R) {
  const z = 0.55; if (loai === 0 || loai === 2) { const e = r() < 0.5 ? -1 : 1, u = x + e * (w / 2 - 0.75);
    k.box('metal', 0xc8cccd, 1.2, 0.85, 0.55, u, y, z); for (const e2 of [-0.57, 0.57]) for (const q of [-0.22, 0.22]) k.box('metal', 0xc8cccd, 0.025, 0.55, 0.025, u + e2, y + 0.85, z + q); k.box('metal', 0xd4d8d8, 1.1, 0.015, 0.4, u, y + 1.13, z); if (!loai) for (let i = 0; i < 5; i++) hat20(k, [0xc87a3a, 0xa8522a][i % 2], 0.075, u - 0.42 + i * 0.21, y + 1.24, z, 1.3); k.box('metal', 0xc8cccd, 1.2, 0.04, 0.55, u, y + 1.4, z); for (let i = 0; i < 6; i++) hat20(k, loai ? [0xd87a1c, 0xe8c83a, 0x7aa83a, 0xc83a2c][i % 4] : [0xd8a858, 0xa86a34, 0xe8dcc0, 0x8a3a24][i % 4], 0.08, u - 0.45 + i * 0.18, y + 0.95, z + 0.05, 0.9); if (!loai) { k.cyl('metal', 0xb4b8ba, 0.24, 0.22, 0.5, u - e * 0.95, y + 0.2, z, 14); k.cyl('smooth', 0x3a3430, 0.2, 0.2, 0.2, u - e * 0.95, y, z, 10); } }
  else if (loai === 1) { const n = Math.floor((w - 0.9) / 0.52); for (let i = 0; i < n; i++) { if (r() < 0.2) continue; const u = x - w / 2 + 0.35 + i * 0.52, c = [0xe07a1c, 0xd83a2c, 0x7ab03a, 0xe8c83a, 0x8a5a9a, 0xd8d0b8][Math.floor(r() * 6)]; for (const [q, v] of [[0, 0.32], [0.38, 0.05]] as const) { k.box('smooth', [0x2f6a9a, 0xa83a2c, 0x3f7a4a, 0xc89a4a][Math.floor(r() * 4)], 0.48, 0.22, 0.36, u, y + v, 0.4 + q, { rx: 8 }); for (let j = 0; j < 7; j++) hat20(k, c, 0.07, u - 0.17 + (j % 4) * 0.115, y + v + 0.24, 0.32 + q + Math.floor(j / 4) * 0.14); } } }
  else if (loai === 3) for (const e of [-1, 1]) { const u = x + e * (w / 2 - 0.5); if (r() < 0.55) { const c = [0xc8283c, 0xe8d8c0, 0x2c5a9a, 0xd87a9a, 0x3a7a5a][Math.floor(r() * 5)]; k.cyl('metal', 0x9a9c9e, 0.16, 0.18, 0.03, u, y, z, 12); k.cyl('metal', 0x9a9c9e, 0.015, 0.015, 0.75, u, y, z, 6); k.lathe('smooth', c, [[0.2, 0], [0.17, 0.3], [0.13, 0.5], [0.17, 0.72], [0.19, 0.86], [0.07, 0.98], [0.05, 1.04]], 14, u, y + 0.55, z); } else { k.box('metal', 0x9a9c9e, 0.9, 0.03, 0.03, u, y + 1.5, z); for (const q of [-0.44, 0.44]) k.box('metal', 0x9a9c9e, 0.03, 1.5, 0.03, u + q, y, z); quanAo(k, u, y + 1.48, z, 0.86, r); } }
  else if (loai === 5) { const u = x + (r() < 0.5 ? -1 : 1) * (w / 2 - 0.5); for (let i = 0; i < 4; i++) k.at(u, y + 0.07 + i * 0.13, z, 0, () => k.add('smooth', 0x1c1d1f, new THREE.TorusGeometry(0.24, 0.07, 6, 16).rotateX(Math.PI / 2))); k.box('smooth', 0xb8322a, 0.5, 0.7, 0.35, u + (u > x ? -0.75 : 0.75), y, 0.4); for (let i = 0; i < 4; i++) k.box('metal', 0xb8bcbe, 0.4, 0.015, 0.02, u + (u > x ? -0.75 : 0.75), y + 0.12 + i * 0.16, 0.585); }
  else if (r() < 0.7) for (const e of [-1, 1]) chau(k, x + e * (w / 2 - 0.3), y, 0.45, r, 1.7);
}
/** Tầng trệt một gian: cửa hàng mở, cửa kính, cửa cuốn đóng hoặc cổng xếp nhà ở. */
function trietTang(k: Kit, x: number, w: number, c: number, r: R, hang: boolean) {
  const q = r(), o: Lo = { x, w: w - 0.56, y: 0.12, h: 2.42 }, op = r() < 0.4 ? [0x6a5a50, 0x3f4448, 0x8a7a68, 0x9a4a34][Math.floor(r() * 4)] : 0, xa = x - w / 2, xb = x + w / 2;
  tuong(k, op ? 'stone' : 'plaster', op || c, xa, xb, -0.45, 2.54, [o]); tuong(k, 'plaster', c, xa, xb, 2.54, TANG - 0.1, []); k.box('stone', 0x8c867c, w - 0.4, 0.12, 0.62, x, 0, 0.31); k.box('stone', 0x9c968c, w - 0.4, 0.05, 0.3, x, 0, 0.75);
  if (!hang) { // nhà ở: cổng sắt xếp hoặc cửa gỗ bốn cánh
    phong(k, o.w, o.h, o.x, o.y, 0.03, 20 + Math.floor(r() * 90)); if (q < 0.55) { const s = [0x2f5a48, 0x8a8f92, 0x4a5a78, 0x6a3a2c][Math.floor(r() * 4)], n = Math.round(o.w / 0.15), t = new Que(); for (let i = 0; i <= n; i++) t.dung(o.x - o.w / 2 + (i * o.w) / n, o.y, 0.13, o.h, 0.026); for (let i = 0; i + 1 < n; i += 2) for (let j = 0; j < 3; j++) for (const e of [-1, 1]) t.xien(o.x - o.w / 2 + ((i + 1 - e) * o.w) / n, o.y + 0.15 + j * 0.76, o.x - o.w / 2 + ((i + 1 + e) * o.w) / n, o.y + 0.8 + j * 0.76, 0.15, 0.018); t.xong(k, 'smooth', s); }
    else { const s = [0x6a4028, 0x4a2c1c, 0x3f5f4a][Math.floor(r() * 3)], n = 4; for (let i = 0; i < n; i++) { const u = o.x - o.w / 2 + ((i + 0.5) * o.w) / n, W = o.w / n - 0.02; k.box('wood', s, W, 0.95, 0.06, u, o.y, 0.1); k.box('wood', s, W, 0.1, 0.06, u, o.y + o.h - 0.1, 0.1); for (const e of [-1, 1]) k.box('wood', s, 0.09, o.h, 0.06, u + e * (W / 2 - 0.045), o.y, 0.1); k.box('wood', s, W - 0.3, 0.6, 0.03, u, o.y + 0.18, 0.135); k.box('wood', s, 0.03, 1.35, 0.03, u, o.y + 0.98, 0.1); } } if (r() < 0.7) for (const e of [-1, 1]) chau(k, x + e * (w / 2 - 0.22), 0.05, 0.42, r, 1.5); return; }
  const bi = Math.floor(r() * BIEN.length), loai = BIEN[bi][0], mo = q < 0.66 && loai !== 4, kinh = !mo && q < 0.86, bw = Math.min(w - 0.24, 4.2), bh = Math.min(0.86, bw / 4.3); k.box('smooth', 0x3c4044, bw + 0.08, bh + 0.08, 0.16, x, 2.5, 0.27); tam(k, 'bien', 0xffffff, bw, bh, x, 2.54, 0.356, oBien(bi));
  if (r() < 0.3) { const vi = [0, 1, 4, 5, 2, 6][Math.min(5, loai)] % VUONG.length, u = x + (r() < 0.5 ? -1 : 1) * (w / 2 - 0.15); k.box('smooth', 0x3c4044, 0.1, 0.82, 0.82, u, 3.62, 0.75); for (const e of [-1, 1]) tam(k, 'bien', 0xffffff, 0.76, 0.76, u + e * 0.056, 3.65, 0.75, oVuong(vi), e * 90); k.box('metal', 0x6a6e70, 0.04, 0.04, 0.4, u, 4.3, 0.36); }
  if (mo) { phong(k, o.w, o.h, o.x, o.y, 0.03, 128 + loai * 20 + Math.floor(r() * 20)); k.box('smooth', 0xa8aeb0, o.w, 0.26, 0.22, o.x, o.y + o.h - 0.26, 0.12); for (const e of [-1, 1]) k.box('metal', 0x8a8e90, 0.06, o.h, 0.08, o.x + e * (o.w / 2 - 0.03), o.y, 0.14); bayHang(k, loai, o.w, x, 0.05, r); }
  else if (kinh) { cuaKinh(k, o, Math.max(2, Math.round(o.w / 0.95)), r() < 0.5 ? 0x2c3034 : 0xc8ccce, 128 + loai * 20 + Math.floor(r() * 20), 0.82); for (const e of [-0.07, 0.07]) k.box('metal', 0xd0d4d6, 0.025, 0.7, 0.03, o.x + e, 0.95, 0.15); bayHang(k, 4, o.w, x, 0.05, r); }
  else { const s = [0x9aa2a6, 0x6f8a98, 0xb8bcbc, 0x7a6a58, 0x4f6a5c][Math.floor(r() * 5)]; k.box('smooth', s, o.w, o.h, 0.04, o.x, o.y, 0.06); { const t = new Que(); for (let i = 0; i < 20; i++) t.la(o.x, o.y + 0.02 + i * 0.12, 0.092, o.w, 0.1); t.xong(k, 'smooth', s); } k.box('metal', 0x5c6062, 0.2, 0.05, 0.05, o.x, o.y + 0.1, 0.13); }
  const a = r(); if (a < 0.62 && mo) { // mái hiên bạt sọc hoặc tôn
    const c1 = [0xb8402e, 0x2f6a4a, 0x2f5a8a, 0xc8902c, 0x8a2c4a][Math.floor(r() * 5)], ra = 1.25 + r() * 0.4, W = w - 0.2, n = a < 0.4 ? Math.round(W / 0.36) : 1, u0 = x - W / 2; for (let i = 0; i < n; i++) { const xa2 = u0 + (i * W) / n, xb2 = u0 + ((i + 1) * W) / n, m = n > 1 && i % 2 ? 0xe8e2d4 : c1; k.sheet('smooth', m, 1, 1, (u, v) => [xa2 + (xb2 - xa2) * u, 2.5 - v * 0.42, 0.34 + v * ra]); k.sheet('smooth', m, 1, 1, (u, v) => [xa2 + (xb2 - xa2) * u, 2.08 - v * (n > 1 ? 0.18 : 0.1), 0.34 + ra]); }
    for (const e of [-1, 1]) k.beam('metal', 0x8a8e90, [x + e * (W / 2 - 0.05), 1.9, 0.22], [x + e * (W / 2 - 0.05), 2.1, 0.3 + ra], 0.03); }
}
/** Mép mái: gờ nhiều lớp, lan can sân thượng hoặc trán tường. */
function mai(k: Kit, l: number, H: number, c: number, lt: number, kieu: number, r: R, bang: boolean) {
  k.box('plaster', lt, l + 0.06, 0.1, 0.42, 0, H - 0.2, 0.2); k.box('plaster', lt, l + 0.12, 0.09, 0.56, 0, H - 0.1, 0.26);
  if (!bang) return; if (kieu === 1) { for (let i = 0, n = Math.round(l / 0.4); i < n; i++) k.box('plaster', lt, 0.12, 0.13, 0.2, -l / 2 + ((i + 0.5) * l) / n, H - 0.33, 0.28); const w = Math.min(2.6, l * 0.55); k.box('plaster', c, w, 0.9, 0.2, 0, H + 0.6, 0.12); k.slab('plaster', lt, [[-w / 2 - 0.12, 0], [w / 2 + 0.12, 0], [0, 0.6]], 0.3, 0, H + 1.5, 0.1); k.cyl('plaster', lt, 0.2, 0.2, 0.06, 0, H + 1.05 - 0.03, 0.24, 18, { rx: 90 }); }
  else if (kieu === 0) lanCanMai(k, l, H + 0.66); else if (l < 9 && r() < 0.5) for (let i = 0, n = Math.floor(l / 0.8); i < n; i++) if (r() < 0.55) chau(k, -l / 2 + 0.4 + i * 0.8, H + 0.62, 0.05, r, 1.4);
}
const lanCanMai = (k: Kit, l: number, y: number) => { for (const h of [0.2, 0.42]) k.box('metal', 0xb8bcbe, l - 0.2, 0.04, 0.04, 0, y + h, 0.02); for (let i = 0, n = Math.max(2, Math.round(l / 1.3)); i <= n; i++) k.box('metal', 0xb8bcbe, 0.045, 0.44, 0.045, -l / 2 + 0.12 + (i * (l - 0.24)) / n, y, 0.02); };

/** Một gian tầng trên theo kiểu nhà. */
function gianTren(k: Kit, kieu: number, x: number, w: number, y: number, c: number, lt: number, mau: number, r: R) {
  const xa = x - w / 2, xb = x + w / 2, y1 = y + TANG - 0.02, hat = () => Math.floor(r() * 128);
  if (kieu === 0) { // hiện đại: cửa lùa rộng, ban công kính hoặc sắt
    const o: Lo = { x, w: Math.min(w - 0.7, 3.6), y: y + 0.12, h: 2.35 }; tuong(k, 'plaster', c, xa, xb, y, y1, [o]); cuaKinh(k, o, Math.max(2, Math.round(o.w / 0.9)), mau & 1 ? 0x2a2d30 : 0xd8dada, hat());
    k.box('plaster', lt, w - 0.1, 0.16, 1.05, x, y - 0.06, 0.52); lanCan(k, w - 0.16, 1.02, x, y + 0.1, mau % 3 === 0 ? 0 : 1, 0x3a3e42); if (r() < 0.6) for (let i = 0; i < 3; i++) chau(k, x - w / 2 + 0.35 + i * 0.3 + r() * 0.1, y + 0.1, 0.8, r, 1.3); if (r() < 0.25) hoaGiay(k, x + (r() - 0.5) * w * 0.4, y + 0.6, 1.0, w * 0.45, r); if (r() < 0.3) quanAo(k, x, y + 2.2, 0.75, w * 0.6, r); if (r() < 0.45) dieuHoa(k, xb - 0.5, y + 2.62, 0.18); }
  else if (kieu === 1) { // tân cổ điển: trụ ốp, đầu cửa đắp nổi, ban công con tiện
    const o: Lo = { x, w: Math.min(1.9, w - 1.2), y: y + 0.12, h: 2.3 }; tuong(k, 'plaster', c, xa, xb, y, y1, [o]); cuaKinh(k, o, 2, 0x6a4a30, hat(), 0.76); for (const e of [-1, 1]) { const u = x + e * (w / 2 - 0.2); k.box('plaster', lt, 0.3, TANG - 0.3, 0.1, u, y + 0.14, DAY + 0.05); k.box('plaster', lt, 0.4, 0.12, 0.18, u, y + TANG - 0.34, DAY + 0.06); k.box('plaster', lt, 0.4, 0.18, 0.16, u, y + 0.1, DAY + 0.06); k.box('plaster', lt, 0.14, o.h + 0.12, 0.08, x + e * (o.w / 2 + 0.07), o.y, DAY + 0.03); }
    k.box('plaster', lt, o.w + 0.5, 0.12, 0.2, x, o.y + o.h + 0.12, DAY + 0.08); k.slab('plaster', lt, [[-o.w / 2 - 0.3, 0], [o.w / 2 + 0.3, 0], [0, 0.4]], 0.16, x, o.y + o.h + 0.24, DAY + 0.06); const bw = o.w + 0.9; k.box('plaster', lt, bw, 0.14, 0.85, x, y - 0.04, 0.42); k.box('plaster', lt, bw - 0.2, 0.1, 0.7, x, y - 0.14, 0.36); lanCan(k, bw, 0.84, x, y + 0.1, mau % 2 ? 2 : 3, mau % 2 ? lt : 0x23262a); if (r() < 0.4) chau(k, x - bw / 2 + 0.3, y + 0.1, 0.6, r, 1.4); }
  else if (kieu === 2) { // nhà cũ: hai cửa sổ, "chuồng cọp" sắt, mái tôn, dây phơi
    const cw = Math.min(1.35, w / 2 - 0.45), lo: Lo[] = [-1, 1].map((e) => ({ x: x + e * w * 0.235, w: cw, y: y + 0.85, h: 1.5 })); tuong(k, 'plaster', c, xa, xb, y, y1, lo); for (const o of lo) { cuaKinh(k, o, 2, [0x5a4030, 0xc8ccc8, 0x3f6a5a][mau % 3], hat()); k.box('plaster', lt, cw + 0.2, 0.07, 0.3, o.x, o.y - 0.07, 0.15); }
    if (r() < 0.62) { const W = w - 0.5, d = 0.75, y0 = y + 0.55, h = 2, s = [0x6a6e70, 0x3f5f50, 0x8a5a44][mau % 3]; k.box('metal', 0x8a8c8a, W, 0.04, d, x, y0, DAY + d / 2); const n = Math.round(W / 0.14), t = new Que(); for (let i = 0; i <= n; i++) t.dung(x - W / 2 + (i * W) / n, y0, DAY + d, h, 0.018); for (const v of [0, 0.7, 1.35, 2]) k.box('smooth', s, W, 0.03, 0.03, x, y0 + v, DAY + d); for (const e of [-1, 1]) for (let i = 1; i < 5; i++) t.dung(x + (e * W) / 2, y0, DAY + (i * d) / 5, h, 0.018); t.xong(k, 'smooth', s); k.box('metal', [0x5f7f92, 0x9a5a48, 0xa4a8a6][mau % 3], W + 0.24, 0.03, d + 0.4, x, y0 + h + 0.06, DAY + d / 2 + 0.08, { rx: 9 }); if (r() < 0.6) quanAo(k, x, y0 + 1.75, DAY + 0.4, W * 0.7, r); for (let i = 0; i < 3; i++) if (r() < 0.7) chau(k, x - W * 0.3 + i * W * 0.3, y0 + 0.04, DAY + 0.5, r, 1.2); }
    else for (const o of lo) k.box('metal', 0x9aa09e, cw + 0.4, 0.03, 0.6, o.x, o.y + o.h + 0.22, DAY + 0.28, { rx: 16 }); if (r() < 0.6) dieuHoa(k, x, y + 2.68, 0.18); }
  else if (kieu === 3) { // phố cũ: cửa chớp gỗ mở áp tường, gờ khuôn quanh cửa
    const n = w > 3.4 ? 2 : 1, cs = [0x2f6a58, 0x3a6a8a, 0x6a4a30, 0x4a7a4a][mau % 4], cw = 0.98, lo: Lo[] = Array.from({ length: n }, (_, i) => ({ x: x + (i - (n - 1) / 2) * w * 0.49, w: cw, y: y + 0.62, h: 1.8 })); tuong(k, 'plaster', c, xa, xb, y, y1, lo);
    for (const o of lo) { cuaKinh(k, o, 2, 0xe4dcc8, hat(), 0.72); for (const e of [-1, 1]) k.at(o.x + e * (cw / 2 + 0.02), o.y, DAY + 0.02, r() < 0.3 ? e * 38 : e * 6, () => { const u = e * 0.24; for (const s of [-1, 1]) k.box('smooth', cs, 0.06, o.h, 0.045, u + s * 0.2, 0, 0.02); for (const v of [0, o.h / 2 - 0.03, o.h - 0.07]) k.box('smooth', cs, 0.4, 0.07, 0.045, u, v, 0.02); const t = new Que(); for (let i = 0; i < 16; i++) t.la(u, 0.06 + (i * (o.h - 0.12)) / 16, 0.012, 0.36, 0.115); t.xong(k, 'smooth', cs); }); k.box('plaster', lt, cw + 0.3, 0.1, 0.12, o.x, o.y + o.h + 0.06, DAY + 0.05); k.box('plaster', lt, cw + 0.42, 0.05, 0.2, o.x, o.y + o.h + 0.16, DAY + 0.08); k.box('plaster', lt, cw + 0.3, 0.08, 0.2, o.x, o.y - 0.1, DAY + 0.06); if (r() < 0.5) for (let i = 0; i < 3; i++) chau(k, o.x - 0.3 + i * 0.3, o.y - 0.02, DAY + 0.1, r, 0.8); }
    k.box('plaster', lt, w, 0.12, 0.14, x, y - 0.02, DAY + 0.05); k.box('plaster', lt, w, 0.05, 0.22, x, y + 0.1, DAY + 0.08); }
  else { // hộp đơn giản: cửa sổ băng, ô văng, mảng ốp gạch màu
    const o: Lo = { x: x - w * 0.1, w: w * 0.55, y: y + 0.8, h: 1.55 }, p = [0x9a5a44, 0x4a5a62, 0x8a9a8a, 0xb89a6a][mau % 4]; tuong(k, 'plaster', c, xa, xb, y, y1, [o]); cuaKinh(k, o, 3, mau & 1 ? 0x2a2d30 : 0xe0e2e0, hat()); k.box('brick', p, w * 0.2, TANG - 0.1, 0.05, xb - w * 0.13, y + 0.04, DAY + 0.02); k.box('plaster', lt, o.w + 0.4, 0.1, 0.62, o.x, o.y + o.h + 0.1, 0.4); k.box('plaster', lt, o.w + 0.16, 0.07, 0.32, o.x, o.y - 0.07, 0.2); { const t = new Que(); for (let i = 0; i <= 12; i++) t.dung(o.x - o.w / 2 + (i * o.w) / 12, o.y, DAY - 0.03, o.h, 0.016); t.xong(k, 'smooth', 0xc4c8c6); } if (r() < 0.6) dieuHoa(k, o.x, y + 0.08, 0.18); }
}
/** Các việc dựng mặt quay ra phố của một nhà, mỗi việc một gian để chia ra nhiều khung hình. `ra(x, z)`: chỗ đó có phải lòng đường, vỉa hè không. */
export function matTien(k: Kit, h: NhaPho, r: R, ra: (x: number, z: number) => boolean): (() => void)[] {
  const { ps, top, lv, col } = h, viec: (() => void)[] = [], sang = new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.45).getHex(), q = r(), kieu = lv > 6 ? -1 : k.oldTown ? (q < 0.62 ? 3 : q < 0.82 ? 2 : 1) : q < 0.3 ? 0 : q < 0.48 ? 1 : q < 0.7 ? 2 : q < 0.84 ? 3 : 4, mau = Math.floor(r() * 12);
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i], b = ps[(i + 1) % ps.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 2.6) continue; const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, gan = [4, 8, 12].some((e) => ra(mx + nx * e, mz + nz * e)), lam = (f: () => void) => viec.push(() => k.at(mx, top, mz, (Math.atan2(nx, nz) * 180) / Math.PI, f));
    if (!gan) { lam(() => { for (let f = 1; f <= Math.min(lv, 7); f++) k.box('plaster', sang, l + 0.1, 0.14, 0.24, 0, f * TANG - 0.12, 0); }); continue; }
    const n = Math.max(1, Math.round(l / 4.6)), w = l / n, cho = r() < (lv > 1 ? 0.86 : 0.6);
    for (let j = 0; j < n; j++) { const x = (j + 0.5) * w - l / 2; if (w > 2.2) lam(() => trietTang(k, x, w, col, r, cho && !k.dan)); if (kieu >= 0 && lv > 1) lam(() => { for (let f = 1; f < lv; f++) gianTren(k, kieu, x, w, f * TANG, col, sang, mau, r); }); }
    lam(() => {
      if (kieu >= 0) { if (w <= 2.2) k.box('plaster', col, l, TANG, DAY, 0, 0, DAY / 2); mai(k, l, lv * TANG + 0.15, col, sang, kieu, r, h.bang); } else for (let f = 1; f <= 7; f++) k.box('plaster', sang, l + 0.1, 0.14, 0.24, 0, f * TANG - 0.12, 0);
      k.cyl('smooth', 0xc4c2ba, 0.05, 0.05, lv * TANG, l / 2 - 0.1, 0, DAY + 0.06, 7); k.box('smooth', 0x8d9194, 0.3, 0.42, 0.16, -l / 2 + 0.2, 2.02, DAY + 0.08); // ống thoát nước, hộp công tơ
    });
  }
  return viec;
}
