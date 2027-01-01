// Núi, đèo, cột mốc và di tích trên cao: mỗi nơi một thế núi và lối leo riêng.
import { C, type Biome, type Kit, type Mat, type Pave, type Plant } from './kit.ts';
import * as A from './arch.ts';
import * as D from './detail.ts';
import * as L from './landmarks.ts';
import * as N from './nature.ts';
import * as NR from './noi-rieng.ts';
import * as P from './presets.ts';
import * as X from './chua.ts';
import { tienTe, hauCung } from './den-dinh.ts';
import { dat, xe, xeMay, xeHang } from './do-thi.ts';
import { fbm, smooth } from '../core/random.ts';

type S = P.Spots; type P3 = [number, number, number]; type XZ = [number, number];
/** Điểm trên lối leo: x, z, độ cao mặt đường. */
type M = [x: number, z: number, y: number];
const hai = [-1, 1] as const, NAU = C.tileOld;

// ───────────── địa hình ─────────────
/** Khoảng cách tới đường gấp khúc và độ cao nội suy tại điểm gần nhất. */
function gan(p: M[], x: number, z: number): [number, number] {
  let d = 1e9, y = p[0][2]; for (let i = 0; i < p.length - 1; i++) { const [ax, az, ay] = p[i], [bx, bz, by] = p[i + 1], vx = bx - ax, vz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1))), e = Math.hypot(x - ax - vx * t, z - az - vz * t); if (e < d) { d = e; y = ay + (by - ay) * t; } } return [d, y];
}
const bao = (p: M[], m: number) => [Math.min(...p.map((q) => q[0])) - m, Math.max(...p.map((q) => q[0])) + m, Math.min(...p.map((q) => q[1])) - m, Math.max(...p.map((q) => q[1])) + m];
/** Sống núi: đỉnh bằng rộng 2r chạy theo đường gấp khúc, sườn thoải dần tới bán kính R. */
function song(k: Kit, p: M[], r: number, R: number, e = 1.35) {
  const q = p.length > 1 ? p : [p[0], [p[0][0], p[0][1] + 0.01, p[0][2]] as M], sd = k.rand() * 90, [x0, x1, z0, z1] = bao(q, R * 1.4);
  k.heights.push((x, z, h) => { if (x < x0 || x > x1 || z < z0 || z > z1) return h; const [d, y] = gan(q, x, z); if (d > R * 1.4) return h; const g = smooth(r, r + 9, d), t = (d * (1 + 0.36 * g * fbm(x * 0.038 + sd, 2, z * 0.038, 3)) - r) / (R - r); return t >= 1 ? h : Math.max(h, y * (t <= 0 ? 1 : (1 - t * t * (1.6 - 0.6 * t)) ** e) + (t > 0 ? g * 1.3 * fbm(x * 0.11 + sd, 5, z * 0.11, 2) * (1 - t) : 0)); });
}
/** Các mặt bằng trên núi, giữ phẳng dù sườn núi lớn bên cạnh lấn qua. */
const BANG = new WeakMap<Kit, [number, number, number, number][]>();
const nui = (k: Kit, x: number, z: number, y: number, r: number, R: number, e = 1.35) => { song(k, [[x, z, y]], r, R, e); if (r >= 9) { const l = BANG.get(k) ?? []; l.push([x, z, y, r]); BANG.set(k, l); } };
const giuBang = (k: Kit) => { const l = BANG.get(k); if (!l?.length) return; BANG.delete(k); k.heights.push((x, z, h) => { for (const [a, b, y, r] of l) { const d = Math.hypot(x - a, z - b); if (d < r + 7) h += (y - h) * (1 - smooth(r, r + 7, d)); } return h; }); };
interface LeoO { w?: number; lan?: 'da' | 'sat' | 'go' | 'trang' | null; bac?: boolean; nen?: Pave; le?: number; c?: number; mat?: Mat }
/** Lối leo xẻ vào sườn núi: nền đường theo đúng cao độ, có bậc đá chỗ dốc và lan can hai bên. */
function leo(k: Kit, p: M[], o: LeoO = {}) {
  giuBang(k);
  const w = o.w ?? 3, le = o.le ?? 5, [x0, x1, z0, z1] = bao(p, w / 2 + le + 1), c = o.c ?? 0xb2aca0, mat = o.mat ?? 'stone';
  k.heights.push((x, z, h) => { if (x < x0 || x > x1 || z < z0 || z > z1) return h; const [d, y] = gan(p, x, z); return h + (y - h) * (1 - smooth(w / 2 + 0.5, w / 2 + le, d)); });
  k.path(p.map((q): XZ => [q[0], q[1]]), w, o.nen ?? 'stone');
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az, ay] = p[i], [bx, bz, by] = p[i + 1], l = Math.hypot(bx - ax, bz - az), a = (Math.atan2(bx - ax, bz - az) * 180) / Math.PI, nx = (bz - az) / l, nz = -(bx - ax) / l, dc = (by - ay) / l;
    if (o.bac !== false && Math.abs(dc) > 0.12) { const n = Math.max(1, Math.round(Math.abs(by - ay) / 0.3)); for (let j = 0; j < n; j++) { const t = (j + (dc > 0 ? 0.75 : 0.25)) / n; k.box(mat, c, w, 0.42, l / n + 0.06, ax + (bx - ax) * t, ay + (by - ay) * t - 0.34, az + (bz - az) * t, { ry: a }); } }
    if (!o.lan) continue;
    for (const e of hai) {
      const ex = nx * e * (w / 2 + 0.2), ez = nz * e * (w / 2 + 0.2), pt = (t: number, y: number): P3 => [ax + (bx - ax) * t + ex, ay + (by - ay) * t + y, az + (bz - az) * t + ez], s = Math.min(0.12, 0.8 / l);
      if (o.lan === 'da' || o.lan === 'trang') { const m = o.lan === 'da' ? 'stone' : 'plaster', cc = o.lan === 'da' ? 0xa8a498 : 0xe6e0d0; k.beam(m, cc, pt(s, 0.3), pt(1 - s, 0.3), 0.26, 0.8); const n = Math.max(1, Math.round(l / 2.4)); for (let j = 0; j <= n; j++) { const q = pt(s + ((1 - 2 * s) * j) / n, 0); k.box(m, cc, 0.36, 1.05, 0.36, q[0], q[1] - 0.1, q[2], { ry: a }); } }
      else { const m = o.lan === 'sat' ? 'metal' : 'wood', cc = o.lan === 'sat' ? 0xb4b8ba : 0x7a5a3c, n = Math.max(1, Math.round(l / 1.8)); for (const y of [0.55, 1]) k.beam(m, cc, pt(s, y), pt(1 - s, y), 0.055, 0.055); k.fine(() => { for (let j = 0; j <= n; j++) { const q = pt(s + ((1 - 2 * s) * j) / n, 0); k.cyl(m, cc, 0.04, 0.05, 1.05, q[0], q[1] - 0.05, q[2], 6); } }); }
    }
  }
}
/** Đường ô tô xẻ sườn: nhựa, vạch giữa, cọc tiêu và rào hộ lan phía vực. */
function duong(k: Kit, p: M[], w = 7, vuc = 1) {
  leo(k, p, { w, nen: 'asphalt', bac: false, le: 7 });
  for (let i = 0; i < p.length - 1; i++) { const [ax, az, ay] = p[i], [bx, bz, by] = p[i + 1], l = Math.hypot(bx - ax, bz - az), a = (Math.atan2(bx - ax, bz - az) * 180) / Math.PI, nx = (bz - az) / l, nz = -(bx - ax) / l, n = Math.floor(l / 5), q = (t: number, e: number, y: number): P3 => [ax + (bx - ax) * t + nx * e, ay + (by - ay) * t + y, az + (bz - az) * t + nz * e], rx = (-Math.atan2(by - ay, l) * 180) / Math.PI;
    k.fine(() => { for (let j = 0; j < n; j++) { const c = q((j + 0.5) / n, 0, 0.05); k.at(c[0], c[1], c[2], a, () => k.box('smooth', 0xeeeae0, 0.14, 0.03, 2.4, 0, 0, 0, { rx })); } });
    const m = Math.max(1, Math.round(l / 4)); k.beam('metal', 0xb8bcbc, q(0.04, vuc * (w / 2 + 0.5), 0.62), q(0.96, vuc * (w / 2 + 0.5), 0.62), 0.09, 0.3); for (let j = 0; j <= m; j++) { const c = q(j / m, vuc * (w / 2 + 0.6), 0); k.box('metal', 0x9aa0a0, 0.12, 0.85, 0.12, c[0], c[1] - 0.1, c[2]); } for (let j = 0; j < m; j += 2) { const c = q((j + 0.5) / m, -vuc * (w / 2 + 0.5), 0); k.box('stone', 0xf0ece0, 0.2, 0.8, 0.2, c[0], c[1] - 0.1, c[2]); k.box('smooth', 0xd03a2a, 0.21, 0.18, 0.21, c[0], c[1] + 0.52, c[2]); } }
}
interface NenO { bio?: Biome; suong?: number; da?: boolean; z?: number; x?: number; r?: number; quay?: number; cay?: [Plant, number][]; r0?: number }
function nen(k: Kit, o: NenO = {}) {
  k.biome = o.bio ?? 'forest'; k.mist = o.suong ?? 0.3; k.steepRock = o.da ?? true; k.radius = o.r ?? 132; k.thoang = 128; k.rough(1.6, 0.03, 0); k.start = { x: o.x ?? 0, z: o.z ?? 84, r: 180 + (o.quay ?? 0) };
  if (o.cay) X.cay(k, o.cay, o.r0 ?? 20, 128);
}
const len = (k: Kit, x: number, z: number, r: number, fn: () => void, dy = 0) => k.at(x, k.ground(x, z) + dy, z, r, fn);
// ───────────── vật dụng ─────────────
/** Đền gạch gỗ: tiền tế có hương án, hậu cung có khám thờ. */
const den = (k: Kit, w: number, d: number, ten: string, o: X.DienOpt = {}) => { X.dien(k, w, d, { bays: w > 13 ? 5 : 3, base: 0.6, front: 'mo', name: ten, roofC: NAU, orn: 'dragon', ...o }); k.at(0, 0.6, 0, 0, () => (w > 11 ? tienTe(w, d)(k) : hauCung(w, d)(k))); };
const chua = (k: Kit, w: number, d: number, ten: string, o: X.DienOpt = {}) => { X.dien(k, w, d, { bays: w > 13 ? 5 : 3, base: 0.6, front: 'mo', name: ten, roofC: NAU, orn: 'dragon', ...o }); k.at(0, 0.62, -d * 0.18, 0, () => X.phatDien(k, w * 0.62)); };
const nhaMong = (k: Kit) => A.house(k, 10, 6.4, { roofMat: 'tile', roofC: 0x6b655c, mat: 'wood', wall: 0x6f5038 });
/** Đá khắc tên nơi chốn. */
const daKhac = (k: Kit, t: string, h = 1.8, c = 0xe0d8c8, bg = '#7a2a1c') => { N.boulder(k, 0, -0.4, h * 0.95, { color: c, sy: 0.95 }); k.sign(t, h * 1.5, h * 0.42, 0, h * 0.62, h * 0.62, { bg, fg: '#ffe9a8' }); };
const quan = (k: Kit, x: number, z: number, r: number, t: string, c = 0x3a6a8a) => k.on(x, z, r, () => {
  A.house(k, 7, 5, { mat: 'wood', wall: 0x8a6a48, roofMat: 'metal', roofC: c, porch: true }); k.sign(t, 4, 0.6, 0, 2.7, 3.9, { bg: '#1f5a7a', fg: '#ffffff' }); k.at(-2, 0, 5.4, 0, () => D.cafe(k, 1)); k.at(2.4, 0, 5.8, 40, () => D.cafe(k, 2));
}, 1, 7);
/** Cáp treo: hai trụ tháp, đôi dây cáp võng và các cabin. */
function cap(k: Kit, a: P3, b: P3, n = 7, c = 0xc8322a) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), r = (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI, nx = (b[2] - a[2]) / l, nz = -(b[0] - a[0]) / l, q = (t: number, e: number): P3 => [a[0] + (b[0] - a[0]) * t + nx * e, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * l * 0.035, a[2] + (b[2] - a[2]) * t + nz * e];
  for (const e of [-2.4, 2.4]) { k.tube('metal', 0x33383a, Array.from({ length: 13 }, (_, i) => q(i / 12, e)), 0.06, 5); for (let i = 0; i < n; i++) { const p = q((i + (e > 0 ? 0.25 : 0.72)) / n, e); k.at(p[0], p[1] - 3.4, p[2], r, () => { k.box('metal', c, 1.9, 0.75, 2.1, 0, 0, 0); k.box('glass', 0x2c3c44, 1.86, 1.05, 2.06, 0, 0.75, 0); k.box('metal', 0xe8e8e4, 1.96, 0.16, 2.16, 0, 1.8, 0); k.box('metal', 0x44494b, 0.1, 1.5, 0.1, 0, 1.95, 0); }); } }
  for (const t of [0.3, 0.68]) { const p = q(t, 0), g = k.ground(p[0], p[2]); if (p[1] - g < 5) continue; k.cyl('metal', 0xb8bec0, 0.45, 0.9, p[1] - g + 0.6, p[0], g, p[2], 12); k.post(p[0], p[2], 0.9, 6, g); k.at(p[0], p[1], p[2], r, () => k.box('metal', 0x8a9294, 5.6, 0.4, 0.5, 0, 0, 0)); }
}
const gaCap = (k: Kit, ten: string, c = 0xc8322a) => { A.block(k, 16, 5.4, 11, { floors: 1, bays: 5, color: 0xe8e0cc, roof: null, trong: { ten: 'Ga cáp treo' } }); k.at(0, 5.6, 0, 0, () => A.roof(k, 18, 13, 3.4, { color: c, orn: 'none' })); k.sign(ten, 8, 0.9, 0, 4.5, 5.72, { bg: '#1c4a6a', fg: '#ffffff' }); };
/** Biệt thự đá bỏ hoang: tường loang lổ mất mái, cửa sổ trống, dây leo. */
function nhaHoang(k: Kit, w: number, d: number, h: number, c = 0x8f8a7c) {
  k.box('stone', 0x9a958a, w + 0.8, 0.3, d + 0.8, 0, -0.12, 0); const tg = (l: number, z: number, r: number, cua: boolean) => k.at(0, 0, 0, r, () => { const n = Math.max(2, Math.round(l / 2.8)), top: [number, number][] = [[-l / 2, 0], [l / 2, 0]]; for (let i = 0; i <= 9; i++) top.push([l / 2 - (l * i) / 9, h * (0.62 + 0.38 * Math.abs(Math.sin(i * 2.3 + z * 3 + r)))]); const lo: [number, number][][] = []; for (let i = 0; i < n; i++) { const x = (i + 0.5) * (l / n) - l / 2, dr = cua && i === n >> 1; lo.push((dr ? A.archWin(1.6, 2.3) : A.archWin(1.05, 1.35)).map(([u, v]): [number, number] => [u + x, v + (dr ? 0.02 : 0.95)])); } k.slab('stone', c, top, 0.45, 0, 0, z, lo); if (cua) { const x = ((n >> 1) + 0.5) * (l / n) - l / 2; k.solid(x + l / 2 - 0.8, 0.5, h, (x - 0.8 - l / 2) / 2, z); k.solid(l / 2 - x - 0.8, 0.5, h, (x + 0.8 + l / 2) / 2, z); } else k.solid(l, 0.5, h, 0, z); });
  tg(w, d / 2, 0, true); tg(w, -d / 2, 0, false); tg(d, w / 2, 90, false); tg(d, -w / 2, 90, false); k.box('stone', c, 0.35, h * 0.55, d * 0.55, w * 0.12, 0, -d * 0.2, { solid: true }); k.box('brick', 0x8a5a48, 1.3, h * 1.25, 0.9, -w / 2 + 1, 0, -d / 2 + 0.8, { solid: true });
  k.fine(() => { for (let i = 0; i < 14; i++) k.at(Math.sin(i * 9.1) * w * 0.4, 0.15, Math.cos(i * 5.3) * d * 0.4, i * 40, () => D.rock(k, 0.22 + (i % 3) * 0.1, i)); });
}
/** Cột mốc ba mặt: trụ hoa cương tam giác trên bệ tròn. */
function mocBa(k: Kit, h: number, nuoc: [string, string, string]) {
  for (let i = 0; i < 3; i++) { k.cyl('stone', [0x9c978c, 0xb0aa9e, 0xc0baae][i], 5.4 - i * 1.4, 5.6 - i * 1.4, 0.22, 0, i * 0.22, 0, 42); } k.floor(10.6, 5.6, 0.22); k.floor(5.6, 10.6, 0.22); k.floor(8, 4.2, 0.44); k.floor(4.2, 8, 0.44); k.floor(4.4, 3.4, 0.66);
  k.cyl('stone', 0x8c4038, 0.62, 0.95, h, 0, 0.66, 0, 3); k.lathe('stone', 0x7a342c, [[0.66, h + 0.66], [0.02, h + 1.05]], 3); k.post(0, 0, 0.95, 4);
  for (let i = 0; i < 3; i++) k.at(0, 0, 0, i * 120, () => { const z = 0.5; k.cyl('metal', C.gold, 0.21, 0.21, 0.05, 0, 0.66 + h * 0.72, z - 0.12, 22, { rx: 90 }); k.sign(nuoc[i], 0.72, 0.2, 0, 0.66 + h * 0.42, z - 0.04, { bg: '#8c2018', fg: '#ffd86b' }); for (let j = 0; j < 3; j++) k.box('stone', 0xb8b2a4, 0.05, 0.03, 4.4, 0, 0.67, 2.9); });
}
const toBien = (k: Kit, t: string) => k.at(0, 0, 0, 0, () => D.infoBoard(k, t));
/** Ruộng bậc thang nhỏ dưới thung lũng. */
const lua = (k: Kit, l: [number, number, number, number, Pave][]) => l.forEach(([x, z, w, d, p]) => { k.pave(x, z, w, d, p); });
const kieng = (k: Kit, l: [number, number][], v = 0) => l.forEach(([x, z], i) => k.on(x, z, i * 40, () => D.potted(k, i + v)));
const ghe = (k: Kit, l: [number, number, number][]) => l.forEach(([x, z, r], i) => k.on(x, z, r, () => D.bench(k, i)));

// ───────────── danh thắng phía bắc ─────────────
/** Rồng đá uốn trên đỉnh Ngọa Long, đầu ngẩng ra sông Ngô Đồng. */
const rongNui = (k: Kit) => { const p: P3[] = []; for (let i = 0; i <= 26; i++) { const t = i / 26; p.push([Math.sin(t * 9) * (1.5 - t * 0.5), 0.55 + Math.abs(Math.sin(t * 8)) * 0.75 + Math.max(0, t - 0.78) * 9, -8 + t * 16]); } D.dragon(k, p, 0.42, { mat: 'stone', color: 0xb8b2a4, belly: 0xc8c2b4, mane: 0xa09a8c, legs: true }); for (let i = 0; i < 8; i++) k.post(0, -7 + i * 2, 1, 2); };
export function hangMua(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.15, z: 92, cay: [['round', 70], ['bush', 120], ['banana', 10], ['bamboo', 10]], r0: 34 }); k.theme = 'nui';
  song(k, [[-34, -30, 52], [-16, -44, 40], [20, -40, 38]], 3.6, 46, 0.8); nui(k, 20, -40, 38, 5, 34, 0.8); nui(k, -34, -30, 52, 6, 40, 0.75); nui(k, -78, -70, 46, 3, 44, 0.8); nui(k, 72, -74, 50, 3, 46, 0.8);
  // Lối chính tới ngã rẽ, nhánh phải ngắn lên tháp, nhánh trái dài lên đỉnh rồng
  const lan = { w: 2.8, lan: 'da', c: 0xaaa598 } as const, ng: M = [-4, 22, 13];
  leo(k, [[0, 46, 0.8], [-10, 38, 4], [0, 32, 8.5], ng], lan); leo(k, [ng, [12, 16, 17], [22, 4, 22], [14, -6, 27], [22, -18, 32], [20, -34, 38]], lan); leo(k, [ng, [-20, 18, 20], [-14, 8, 26], [-30, 4, 32], [-24, -6, 38], [-38, -12, 44], [-34, -26, 52]], lan);
  k.disc(-4, 23, 4, 'stone'); len(k, -7.4, 25, 60, () => A.pavilion(k, 1.7, 4, { base: 0.2 }));
  k.disc(20, -39, 5, 'stone'); len(k, 20, -41, 0, () => { A.stupa(k, 1.5, 3, 1.7, { n: 8, mat: 'stone', color: 0xc2bcae }); k.at(0, 0, 2.6, 0, () => { A.pedestal(k, 0.9, 0.7); k.at(0, 0.7, 0, 0, () => A.quanAm(k, 1.7)); }); });
  k.disc(-34, -31, 6, 'stone'); len(k, -34, -32, 0, () => k.at(-3, 0, 0, 0, () => rongNui(k)));
  // Cổng khu du lịch, hồ sen, chòi lá và cầu gỗ dưới chân núi
  k.on(0, 74, 0, () => A.tamQuan(k, 13, { name: 'HANG MÚA', tiers: 1, mat: 'stone', color: 0xb8b2a4 }), 1, 8); k.path([[0, 100], [0, 46]], 5, 'stone'); X.hoSen(k, 34, 62, 18, 12, { sen: 90, ke: true }); k.at(34, 0, 62, 90, () => A.deck(k, 2, 40, 0.7, 0.3, { rail: 0x8a6a48, piers: 8 })); k.path([[0, 62], [14, 62]], 2.6, 'stone');
  for (const [x, z, r] of [[-22, 62, 60], [-30, 74, 90], [-20, 86, 110]] as const) k.on(x, z, r, () => A.house(k, 8, 5.4, { roofMat: 'thatch', roofC: C.thatch, mat: 'wood', wall: 0x9a7448 }), 1, 6);
  // Miệng Hang Múa trong vách đá
  N.karst(k, -28, 36, 9, 22, { veg: 0.8 }); N.karst(k, 30, 30, 8, 18, { veg: 0.8 }); k.on(-17, 44, 60, () => { k.box('smooth', 0x14100c, 4.2, 3, 0.3, 0, 0, -2.4); D.archRing(k, 'rock', 0x8a8478, A.archWin(4.4, 3.1), -2.2, 0.9); k.sign('HANG MÚA', 2.2, 0.5, 0, 3.7, -1.6, { bg: '#5a5648' }); }); k.path([[0, 50], [-13, 46]], 2.4, 'stone');
  k.pave(66, 34, 60, 70, 'riceripe'); k.scatter('rice', 700, 34, 118, 1, { on: 'riceripe' }); k.river([[104, 120], [92, 60], [110, 10], [96, -60], [120, -130]], 13); for (let i = 0; i < 4; i++) A.boat(k, 'sampan', 97 + (i % 2) * 5, 52 - i * 22, i * 25);
  N.karstRing(k, 14, 122, 176, 34, 74, 80, 290); ghe(k, [[6, 56, -90], [-6, 66, 90]]); kieng(k, [[5, 72], [-5, 72], [4, 48]]); P.people(k, 'bac', [[3, 80], [-1, 25], [17, -36], [-30, -26]]); dat(k, s, [[0, 58], [-4, 22], [-31, -28], [20, -36.5]]);
}
export function binhLieu(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.5, da: false, z: 90, cay: [['bush', 60], ['pine', 24]] }); k.theme = 'nui';
  // Sống lưng khủng long: các bướu nối nhau trên một sống núi hẹp
  const sg: M[] = [[10, 52, 15], [-6, 34, 22], [10, 14, 20], [-4, -6, 30], [12, -24, 28], [0, -44, 40], [6, -66, 46]]; song(k, sg, 1.8, 48, 1.15); nui(k, 6, -66, 46, 7, 56); nui(k, -84, -10, 34, 4, 60); nui(k, 86, -30, 40, 4, 62); nui(k, 60, 60, 16, 5, 40);
  leo(k, [[0, 80, 1], [16, 68, 8], sg[0]], { w: 2.4, c: 0xc8c2b6 }); leo(k, [...sg.slice(0, 6), [5, -58, 45], [6, -64, 46]], { w: 2.4, c: 0xcac4b8, le: 3, lan: 'sat' }); k.path([[0, 106], [0, 80]], 5, 'concrete');
  k.disc(6, -67, 5, 'stone'); len(k, 6, -68, 0, () => { k.box('stone', 0xb8b2a4, 3.2, 0.3, 3.2, 0, -0.05, 0); k.floor(3.2, 3.2, 0.25); k.box('stone', 0xa8a296, 1.5, 0.3, 1.2, 0, 0.25, 0); k.box('stone', 0xd8d3c6, 0.62, 1.4, 0.42, 0, 0.55, 0); k.lathe('stone', 0xd8d3c6, [[0.44, 1.95], [0, 2.16]], 4); k.sign('VIỆT NAM\n1305\n2009', 0.54, 0.8, 0, 1.3, 0.23, { bg: '#c8c2b4', fg: '#b3261a' }); k.post(0, 0, 0.7, 2); });
  // Dãy cột mốc phụ và hàng rào biên giới theo sống núi
  for (let i = 1; i < 5; i++) len(k, sg[i][0] + 2.8, sg[i][1], 0, () => { k.box('stone', 0xdcd6c8, 0.34, 0.8, 0.26); k.box('smooth', 0xb3261a, 0.35, 0.1, 0.27, 0, 0.6, 0); });
  // Đồi cỏ lau và ruộng bậc thang, xóm người Dao Thanh Phán
  k.scatter('reed', 900, 14, 118, 0.8, { x: 0, z: -10 }); lua(k, [[-44, 62, 34, 26, 'riceripe'], [46, 84, 30, 18, 'riceripe']]); k.scatter('rice', 420, 24, 110, 1, { on: 'riceripe' });
  for (const [x, z, r] of [[-22, 84, 80], [-30, 98, 100], [24, 96, -80], [32, 108, -100]] as const) k.on(x, z, r, () => A.house(k, 9, 6, { roofMat: 'tile', roofC: 0x6b655c, mat: 'brick', wall: 0xc89a6a }), 1, 7);
  k.on(-8, 78, 40, () => D.hay(k, 1.2)); k.on(8, 86, 0, () => toBien(k, 'SỐNG LƯNG KHỦNG LONG')); xeMay(k, -6, 92, 90, 4); quan(k, 14, 84, -90, 'TRÀ GỪNG');
  P.people(k, 'nui', [[3, 82], [9, 48], [-2, -4], [8, -62]]); dat(k, s, [[0, 82], [-6, 33], [6, -64.5], [12, -23]]);
}
/** Cổng vòm cuốn hai tầng tám mái ở Đền Hùng; `t` = 1 là cổng chính cao 8,5 m. */
function congDen(k: Kit, ten: string, t: number) {
  const v = 0xe8d8ac, tr = 0xd8c490, R = 1.4 * t, cung = (r: number, y: number): [number, number][] => Array.from({ length: 13 }, (_, i): [number, number] => [Math.cos((i / 12) * Math.PI) * r, y + Math.sin((i / 12) * Math.PI) * r]);
  k.box('stone', 0xa8a294, 11.4 * t, 1.5, 3.2 * t, 0, -1.46, 0);
  for (const e of hai) { k.box('plaster', v, 1.9 * t, 4.5 * t, 2.4 * t, e * 2.35 * t, 0, 0); k.solid(1.9 * t, 2.4 * t, 6, e * 2.35 * t); }
  k.slab('plaster', v, [[-R - 0.02, 2.3 * t], [-R - 0.02, 4.5 * t], [R + 0.02, 4.5 * t], [R + 0.02, 2.3 * t], ...cung(R, 2.3 * t)], 2.4 * t, 0, 0, 0);
  k.box('plaster', tr, 7 * t, 0.26 * t, 2.8 * t, 0, 4.5 * t, 0); k.at(0, 4.74 * t, 0, 0, () => A.roof(k, 7.4 * t, 3.8 * t, 1 * t, { color: NAU, orn: 'dragon' }));
  k.box('plaster', v, 3.4 * t, 1.5 * t, 1.9 * t, 0, 5.3 * t, 0); k.slab('smooth', 0x3a2c20, [[-0.45 * t, 0], [0.45 * t, 0], ...cung(0.45 * t, 0.5 * t)], 0.06, 0, 5.62 * t, 0.96 * t); k.at(0, 6.75 * t, 0, 0, () => A.roof(k, 5 * t, 3.2 * t, 1.1 * t, { color: NAU, orn: 'dragon' }));
  k.sign(ten, 2.9 * t, 0.56 * t, 0, 4.1 * t, 1.23 * t, { bg: '#7a1c14' });
  k.fine(() => { for (const e of hai) { D.frame(k, 'plaster', tr, 1.5 * t, 2.9 * t, e * 2.35 * t, 0.5 * t, 1.21 * t, 0.08, 0.05); k.box('plaster', tr, 2 * t, 0.3 * t, 2.5 * t, e * 2.35 * t, 0, 0); } });
  for (const e of hai) { k.box('plaster', v, t, 6.4 * t, t, e * 5 * t, 0, 0, { solid: true }); k.box('plaster', tr, 1.25 * t, 0.2 * t, 1.25 * t, e * 5 * t, 6.2 * t, 0); k.at(e * 5 * t, 6.4 * t, 0, 0, () => X.suTu(k, 0.9 * t, 0xd8c8a0, 'plaster')); k.box('plaster', v, 1.6 * t, 2.2 * t, 0.4 * t, e * 3.9 * t, 0, 0, { solid: true }); }
}
/** Mặt hổ phù đắp nổi, rộng chừng 1,3·s. */
const hoPhu = (k: Kit, s: number, c: number) => { k.sheet('plaster', c, 20, 10, (u, v): P3 => { const a = -u * 6.2832, r = v * s * (1 + 0.12 * Math.cos(a * 9)); return [Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.4, 0.2 * s * (1 - v * v)]; }); k.fine(() => { for (const e of hai) { k.ball('plaster', 0xf0e8d0, 0.085 * s, e * 0.18 * s, 0.1 * s, 0.2 * s, 1, 10); k.ball('smooth', 0x1a1410, 0.04 * s, e * 0.18 * s, 0.1 * s, 0.275 * s, 1, 8); k.tube('plaster', c, [[e * 0.08 * s, 0.24 * s, 0.17 * s], [e * 0.22 * s, 0.29 * s, 0.19 * s], [e * 0.36 * s, 0.2 * s, 0.13 * s]], 0.035 * s, 6); k.tube('plaster', c, [[e * 0.3 * s, -0.1 * s, 0.14 * s], [e * 0.55 * s, -0.2 * s, 0.1 * s], [e * 0.74 * s, -0.02 * s, 0.06 * s], [e * 0.62 * s, 0.12 * s, 0.05 * s]], 0.045 * s, 6); k.cyl('plaster', c, 0.01, 0.04 * s, 0.22 * s, e * 0.24 * s, 0.32 * s, 0.1 * s, 6, { rz: e * -24 }); k.cyl('plaster', 0xf0e8d0, 0.03 * s, 0.004, 0.12 * s, e * 0.13 * s, -0.27 * s, 0.17 * s, 6); } k.ball('plaster', c, 0.085 * s, 0, 0, 0.22 * s, 0.8, 10); k.box('smooth', 0x5a2a20, 0.34 * s, 0.07 * s, 0.04, 0, -0.18 * s, 0.16 * s); }); };
/** Lăng Hùng Vương: vuông, hai tầng mái tám góc đao, ba mặt cửa vòm có kỳ lân, tường đá bao quanh. */
function langHung(k: Kit) {
  const V = 0xd6ccb0, M = 0x8a8474, R = 0xb8ae94, w = 2.35, a = 0.72, cung = Array.from({ length: 13 }, (_, i): [number, number] => [-Math.cos((i / 12) * Math.PI) * a, 1.55 + Math.sin((i / 12) * Math.PI) * a]);
  k.box('stone', 0xb0aa9c, 8, 1, 8, 0, -0.65, 0); k.floor(8, 8, 0.35); k.stairs(2, 0.35, 4);
  for (const [x, z, r, mo] of [[0, 2.1, 0, 1], [-2.1, 0, -90, 1], [2.1, 0, 90, 1], [0, -2.1, 180, 0]] as const) k.at(x, 0.35, z, r, () => {
    k.slab('plaster', V, mo ? [[-w, 0], [-a, 0], ...cung, [a, 0], [w, 0], [w, 3.1], [-w, 3.1]] : [[-w, 0], [w, 0], [w, 3.1], [-w, 3.1]], 0.42, 0, 0, 0); if (!mo) { k.solid(w * 2, 0.5, 3); return; }
    for (const e of hai) { k.solid(w - a, 0.5, 3, e * (a + (w - a) / 2)); k.at(e * 1.42, 0, 0.62, 0, () => { k.box('stone', 0xa8a294, 0.62, 0.34, 0.8); k.at(0, 0.34, 0, e * -14, () => X.suTu(k, 0.95, 0xb4ac98, 'plaster')); k.post(0, 0, 0.4, 1.2); }); k.fine(() => k.box('plaster', R, 0.1, 1.55, 0.06, e * (a + 0.07), 0, 0.23)); }
    k.fine(() => k.tube('plaster', R, cung.map(([p, q]): P3 => [p * 1.1, 1.55 + (q - 1.55) * 1.1, 0.23]), 0.055, 6)); k.sign('HÙNG VƯƠNG LĂNG', 1.7, 0.28, 0, 2.34, 0.25, { bg: '#7a1c14' }); k.at(0, 2.84, 0.22, 0, () => hoPhu(k, 0.72, R));
  });
  for (const x of hai) for (const z of hai) k.box('plaster', V, 0.62, 3.1, 0.62, x * 2.2, 0.35, z * 2.2, { solid: true });
  k.at(0, 3.45, 0, 0, () => A.roof(k, 6, 6, 1.4, { ridge: 0.4, color: M, orn: 'plain' })); k.box('plaster', V, 2.6, 1.2, 2.6, 0, 4.4, 0); k.at(0, 5.6, 0, 0, () => A.roof(k, 4, 4, 1.5, { ridge: 0.3, color: M, orn: 'plain' }));
  for (const x of hai) for (const z of hai) { const d = (l: [number, number][]) => l.map(([p, y]): P3 => [x * p, y, z * p]); D.dragon(k, d([[1.5, 4.82], [1.85, 4.38], [2.25, 4.16], [2.65, 4.1], [2.95, 4.36]]), 0.11, { color: R, legs: true }); D.dragon(k, d([[0.55, 6.96], [1, 6.48], [1.5, 6.24], [1.95, 6.42], [2, 6.86], [1.7, 7.02]]), 0.09, { color: R }); }
  k.lathe('plaster', R, [[0.34, 7], [0.2, 7.14], [0.3, 7.24], [0.12, 7.34], [0.3, 7.5], [0.38, 7.72], [0.28, 7.94], [0, 8.04]], 20); k.fine(() => { for (let i = 0; i < 6; i++) { const t = i * 1.047; k.tube('plaster', R, [[Math.sin(t) * 0.34, 7.5, Math.cos(t) * 0.34], [Math.sin(t) * 0.52, 7.78, Math.cos(t) * 0.52], [Math.sin(t) * 0.36, 8.12, Math.cos(t) * 0.36]], 0.035, 5); } });
  k.box('stone', 0x8f8a7e, 1.7, 0.88, 1.2, 0, 0.35, -0.3, { solid: true }); k.box('stone', 0xa8a296, 1.8, 0.12, 1.3, 0, 1.23, -0.3); k.box('stone', 0x6f6a60, 0.8, 1.1, 0.12, 0, 1.35, -1.78); k.sign('BIỂU CHÍNH', 0.62, 0.3, 0, 1.85, -1.71, { bg: '#5f5b52', fg: '#e8dcb8' }); k.at(0, 0.35, 1, 0, () => A.incense(k, 0, 0, 0.36)); k.lamp(0, 2.6, 0, 0xffd090, 0.6);
  for (const [x, z, r, l] of [[0, -3.85, 0, 8], [-3.85, 0, 90, 8], [3.85, 0, 90, 8], [-2.6, 3.85, 0, 2.8], [2.6, 3.85, 0, 2.8]] as const) k.at(x, 0.35, z, r, () => { k.box('stone', 0xa09a8c, l, 0.8, 0.28, 0, 0, 0); k.box('stone', 0xb4ae9e, l + 0.1, 0.12, 0.4, 0, 0.8, 0); k.solid(l, 0.35, 0.95); }); for (const x of hai) { k.box('stone', 0xaaa494, 0.4, 1.25, 0.4, x * 1.2, 0.35, 3.85, { solid: true }); k.lathe('stone', 0xb4ae9e, [[0.1, 1.6], [0.22, 1.78], [0.16, 1.98], [0, 2.1]], 12, x * 1.2, 0, 3.85); }
}
/** Nhà bia 1917 dưới chân đền Hạ: lục giác, sáu cột gạch tròn, mái láng xi măng, nóc nậm rượu. */
function nhaBia(k: Kit) {
  k.cyl('stone', 0xb0aa9c, 3, 3.1, 0.9, 0, -0.5, 0, 6); k.floor(4.6, 4.6, 0.4); const g = (i: number, r: number, y: number): P3 => { const t = (i / 6) * 6.2832; return [Math.sin(t) * r, y, Math.cos(t) * r]; };
  for (let i = 0; i < 6; i++) { const [x, , z] = g(i, 2.35, 0), [X2, , Z2] = g(i + 1, 2.35, 0); k.cyl('brick', 0xa85a40, 0.2, 0.22, 2.7, x, 0.4, z, 18); k.cyl('plaster', 0xd0c8b4, 0.27, 0.27, 0.14, x, 3.05, z, 18); k.post(x, z, 0.24, 2.6); k.beam('plaster', 0xd0c8b4, [x, 3.28, z], [X2, 3.28, Z2], 0.26); if (i === 5) continue; for (const y of [0.62, 1.02]) k.beam('plaster', 0xc4bca8, [x, y, z], [X2, y, Z2], 0.1); k.fine(() => { for (let q = 1; q < 7; q++) { const t = q / 7; k.cyl('plaster', 0xcfc7b2, 0.05, 0.05, 0.42, x + (X2 - x) * t, 0.62, z + (Z2 - z) * t, 7); } }); k.at((x + X2) / 2, 0, (z + Z2) / 2, (Math.atan2(X2 - x, Z2 - z) * 180) / Math.PI + 90, () => k.solid(2.3, 0.2, 1.1)); }
  for (let i = 0; i < 6; i++) { const A0 = g(i, 1, 0), B0 = g(i + 1, 1, 0), m = (v: number) => 3.1 * (1 - v) ** 0.9 + 0.16, y = (v: number, u: number) => 3.34 + 1.75 * v ** 1.25 + 0.3 * (1 - v) ** 3 * (2 * u - 1) ** 4; k.sheet('plaster', 0xa39c8c, 12, 10, (u, v): P3 => [(A0[0] + (B0[0] - A0[0]) * u) * m(v), y(v, u), (A0[2] + (B0[2] - A0[2]) * u) * m(v)]); k.sheet('brick', 0xa05a42, 12, 6, (u, v): P3 => [(B0[0] + (A0[0] - B0[0]) * u) * m(v), y(v, u) - 0.07, (B0[2] + (A0[2] - B0[2]) * u) * m(v)]); k.tube('plaster', 0xb0a998, Array.from({ length: 7 }, (_, j): P3 => [A0[0] * m(j / 6), y(j / 6, 0) + 0.04, A0[2] * m(j / 6)]), 0.07, 6); }
  k.lathe('plaster', 0xb8b09c, [[0.3, 5], [0.16, 5.12], [0.36, 5.36], [0.34, 5.56], [0.13, 5.74], [0.2, 5.9], [0.07, 6.06], [0.05, 6.3], [0, 6.34]], 20); k.box('stone', 0x8a8478, 1.2, 0.3, 0.6, 0, 0.4, 0); k.box('stone', 0x5f5b54, 0.95, 1.5, 0.16, 0, 0.7, 0, { solid: true }); k.sign('BÁC CHÁU TA PHẢI CÙNG NHAU GIỮ LẤY NƯỚC', 0.86, 0.6, 0, 1.3, 0.09, { bg: '#4a463e', fg: '#ffe08a' });
}
/** Cây vạn tuế trước chùa Thiên Quang: thân nghiêng chừng 30°, ba nhánh, có cột chống. */
function vanTue(k: Kit) {
  const V = 0x6a5a48, ng: P3[] = [[1.5, 3, 0.2], [2.5, 3.9, 0.9], [2.9, 3.3, -1]]; k.tube('wood', V, [[0, -0.1, 0], [0.5, 0.95, 0], [1.1, 2, 0]], 0.18, 8); k.post(0.2, 0, 0.35, 3);
  for (const p of ng) { k.tube('wood', V, [[1.05, 1.9, 0], [(1.05 + p[0]) / 2 + 0.1, (1.9 + p[1]) / 2, p[2] * 0.6], p], 0.13, 7); k.fine(() => { for (let i = 0; i < 22; i++) { const a = i * 2.4, up = 0.25 + (i % 4) * 0.22, c = Math.cos(a), s = Math.sin(a), L0 = 1.15 + (i % 3) * 0.15; k.sheet('thatch', [0x3f5f2c, 0x4d7034, 0x5a7c3a][i % 3], 6, 2, (u, w) => { const r = u * L0, x = (w - 0.5) * 0.3 * Math.sin(Math.PI * (0.12 + u * 0.85)); return [p[0] + c * r - s * x, p[1] + up * Math.sin(u * 2.2) * 1.1 - u * u * 0.5 - Math.abs(w - 0.5) * 0.08, p[2] + s * r + c * x]; }); } }); }
  for (const [x, y, z] of [[1.3, 2.3, 0.1], [2.1, 3.3, 0.6]]) { k.cyl('plaster', 0xb8b2a4, 0.07, 0.09, y, x, 0, z, 8); k.post(x, z, 0.15, 3); }
}
export function denHung(k: Kit, s: S) {
  nen(k, { suong: 0.3, z: 96, cay: [['round', 110], ['palm', 40], ['pine', 40], ['bush', 90]], r0: 26 }); k.theme = 'den';
  nui(k, 0, -48, 44, 17, 92, 1.1); nui(k, -6, 10, 21, 13, 52, 1.1); nui(k, 6, -16, 31, 12, 54, 1.1); nui(k, -90, 0, 24, 4, 56); nui(k, 92, -40, 28, 4, 60);
  k.path([[0, 124], [0, 78]], 9, 'stone'); k.disc(0, 86, 14, 'brick'); const lan = { w: 4.4, lan: 'trang', c: 0xa8a295 } as const;
  leo(k, [[0, 66, 1.2], [0, 48, 10], [0, 44, 10.4], [-4, 28, 19], [-5, 22, 21]], lan); leo(k, [[-2, 2, 21], [2, -6, 28], [4, -9, 30.6]], lan); leo(k, [[4, -24, 31], [2, -30, 36], [0, -36, 43.4]], lan);
  // Cổng đền 1917: vòm cuốn, hai tầng tám mái, cao 8,5 m; mặt trước đắp hai võ sĩ, người cầm giáo, người cầm rìu chiến
  k.on(0, 69, 0, () => { congDen(k, 'CAO SƠN CẢNH HÀNH', 1); for (const e of hai) k.at(e * 2.35, 0.6, 1.24, 0, () => { A.statue(k, 1.9, { pose: 'stand', hat: 'linh', mat: 'plaster', color: 0xd8b878 }); k.cyl('plaster', 0xb08a50, 0.03, 0.03, 2.3, e * 0.5, 0, 0.16, 6); if (e < 0) k.slab('plaster', 0xa08050, [[0, 0], [0.34, -0.08], [0.4, 0.2], [0.34, 0.46], [0, 0.36]], 0.05, e * 0.5, 1.8, 0.16); else k.lathe('plaster', 0xa08050, [[0.02, 0], [0.09, 0.1], [0, 0.42]], 6, e * 0.5, 2.3, 0.16); }); }, 1, 8);
  // Đền Giếng ở chân núi phía tây nam: cổng vòm hai tầng tám mái, tiền bái, phương đình, hậu cung có giếng rộng 2 m
  k.path([[-4, 110], [-27, 117]], 4, 'brick'); k.disc(-36, 108, 17, 'brick'); k.on(-39, 105, 45, () => {
    k.at(0, 0, 14, 0, () => congDen(k, 'TRUNG SƠN TIỂU THẤT', 0.72)); A.incense(k, 0, 8, 0.9);
    X.lienHoan(k, 5, [{ w: 9, d: 4.4, o: { base: 0.35, bays: 3, front: 'mo', roofC: NAU, name: 'NGỌC TỈNH', gapB: 2.4 } }, { w: 4, d: 3.4, t: 'ong', o: { roofC: NAU } }, { w: 9, d: 6, o: { base: 0.35, bays: 3, roofC: NAU }, in: (q) => { q.lathe('stone', 0x9a958a, [[1.2, 0], [1.2, 0.62], [1, 0.62], [1, 0.05]], 28); q.cyl('glass', 0x3f6a66, 1, 1, 0.03, 0, 0.3, 0, 28); q.post(0, 0, 1.25, 1); for (const e of hai) q.at(e * 2.9, 0, -1.3, 0, () => { q.box('wood', 0x8a2418, 1.8, 0.95, 0.8); q.solid(1.8, 0.8, 1); q.at(0, 0.95, 0, 0, () => A.statue(q, 1.1, { pose: 'sit', hat: 'hair', mat: 'gold', color: 0xc89a3a })); }); q.lamp(0, 2.6, 1, 0xffb860, 1.5); } }, { w: 4.2, d: 2.8, o: { base: 0.35, bays: 1, roofC: NAU } }], {}); for (const e of hai) k.at(e * 9.4, 0, -1.5, e * -90, () => den(k, 6, 3.4, 'NHÀ OẢN', { kieu: 'bit', h: 2.5 }));
  });
  // Đền Hạ kiểu chữ nhị, chùa Thiên Quang và cây vạn tuế, nhà bia
  k.disc(-6, 12, 12.4, 'brick'); len(k, -6, 6, 0, () => { X.lienHoan(k, 3.4, [{ w: 12, d: 5, t: 'dien', o: { base: 0.4, front: 'mo', name: 'ĐỀN HẠ', roofC: NAU, bays: 3 }, in: tienTe(11, 5) }, { w: 9.6, d: 4.6, t: 'dien', o: { base: 0.4, roofC: NAU, bays: 3 }, in: hauCung(9.6, 4.6) }]); }); len(k, 9, 13, -70, () => chua(k, 9, 6, 'THIÊN QUANG THIỀN TỰ')); len(k, -17, 15, 40, () => nhaBia(k)); k.on(3, 15, 0, () => vanTue(k)); A.incense(k, -6, 12.6, 0.9);
  // Đền Trung kiểu chữ nhất, bộ bàn đá
  k.disc(6, -17, 11, 'brick'); len(k, 7, -21, 0, () => den(k, 7.2, 3.7, 'HÙNG VƯƠNG TỔ MIẾU', { kieu: 'bit', h: 2.3 })); k.on(-1.5, -14, 0, () => { k.box('stone', 0xaaa494, 2.6, 0.14, 1, 0, 0.6, 0); for (const e of hai) k.box('stone', 0x9a9486, 0.3, 0.6, 0.7, e * 0.85, 0, 0); k.solid(2.6, 1, 0.8); for (let i = 0; i < 8; i++) { const e = i < 4 ? -1 : 1; k.cyl('stone', [0xa59f90, 0xb0a894, 0x989284][i % 3], 0.24, 0.27, 0.36, ((i % 4) - 1.5) * 0.72, 0, e * 0.95, 9); } }); len(k, 15, -13, 0, () => A.stoneLamp(k, 0, 0, 0.9));
  // Đền Thượng, cột đá thề và lăng
  k.disc(0, -50, 16, 'brick'); len(k, 0, -55, 0, () => den(k, 15, 8.4, 'NAM VIỆT TRIỆU TỔ')); A.incense(k, 0, -44, 1); len(k, -11, -47, 0, () => { k.box('stone', 0xb0aa9e, 1.6, 0.4, 1.6); k.box('stone', 0x6a6860, 0.42, 2.1, 0.34, 0, 0.4, 0); k.post(0, 0, 0.7, 2.4); });
  len(k, 12, -43, 0, () => langHung(k));
  for (const e of hai) { for (let i = 0; i < 4; i++) k.on(e * 7, 116 - i * 9, e * -90, () => A.lampPost(k, 0, 0, 4.6)); k.on(e * 11, 80, 0, () => A.flagpole(k, 0, 0, 9, 2.4)); } ghe(k, [[-10, 90, 90], [10, 90, -90]]); k.on(-24, 92, 60, () => D.foodCart(k, 'BÁNH CHƯNG', 1)); for (let i = 0; i < 26; i++) k.tree('palm', -60 + (i % 7) * 6 + k.rand() * 3, 62 + Math.floor(i / 7) * 9, 0.95);
  P.people(k, 'bac', [[4, 88], [-2, 16], [3, -14], [4, -42]]); dat(k, s, [[0, 74], [-6, 14.5], [0, -42.5], [12, -38], [-36, 80], [-33.5, 110.5]]);
}
/** Lâu đài Tam Đảo trên mỏm núi: khối khách sạn đá sáng xen khung gỗ sẫm, mái dốc xám, tháp tròn và tháp nhọn. */
function lauDai(k: Kit) {
  const v = 0xcfc8b8, tr = 0xe6e0d2, m = 0x4a5058, g = 0x4a3a30; const khoi = (x: number, z: number, w: number, d: number, h: number, mh: number) => k.at(x, 0, z, 0, () => {
    k.box('plaster', v, w, h + 6, d, 0, -6, 0); k.solid(w, d, h + 4); k.box('stone', 0xa8a294, w + 0.3, 3.4, d + 0.3, 0, 0, 0); k.box('plaster', tr, w + 0.6, 0.35, d + 0.6, 0, h - 0.3, 0); k.at(0, h, 0, 0, () => A.roof(k, w + 1, d + 1, mh, { color: m, orn: 'none', sag: 0, lift: 0, ridge: 0.72 }));
    for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { const a = r % 180 ? d : w, b = (r % 180 ? w : d) / 2, n = Math.max(2, Math.round(a / 3)); for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const x0 = ((i + 0.5) / n - 0.5) * a, y0 = 1 + j * (h - 1) / 3; if (j) k.box('glass', 0x55646e, 1.1, 1.7, 0.1, x0, y0, b); else k.slab('glass', 0x46525c, A.archWin(1.4, 2.2), 0.1, x0, 0.7, b + 0.16); k.box('plaster', tr, 1.5, 0.14, 0.24, x0, y0 - 0.14, b + 0.05); } k.fine(() => { for (let i = 0; i <= n; i++) k.box('wood', g, 0.18, h * 0.62, 0.1, (i / n - 0.5) * a, h * 0.36, b + 0.03); for (const y of [0.36, 0.66, 0.95]) k.box('wood', g, a, 0.18, 0.1, 0, h * y, b + 0.04); for (let i = 0; i < n; i++) for (const e of hai) k.box('wood', g, 0.12, h * 0.24, 0.08, ((i + 0.5) / n - 0.5) * a + e * a / n * 0.36, h * 0.68, b + 0.03, { rz: e * 24 }); });
      const nd = Math.max(1, Math.round(a / 5.5)); for (let i = 0; i < nd; i++) k.at(((i + 0.5) / nd - 0.5) * a * 0.8, h + 0.5, b - 1.2, 0, () => { k.box('plaster', tr, 1.7, 1.5, 1.8, 0, 0, 0); k.box('glass', 0x55646e, 0.9, 1.1, 0.06, 0, 0.3, 0.92); k.slab('tile', m, [[-1.1, 0], [1.1, 0], [0, 1.6]], 2.4, 0, 1.45, -0.1); }); }); });
  khoi(-3, 0, 25, 12, 11, 6.5); khoi(-14, 2, 9, 16, 11.5, 7.5); khoi(10, 1.5, 9, 15, 11, 6.5);
  k.at(4, 0, -1, 0, () => { k.box('stone', v, 5.4, 25, 5.4); k.box('plaster', tr, 6, 0.5, 6, 0, 19.5, 0); k.box('plaster', tr, 6.2, 0.5, 6.2, 0, 24.8, 0); for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { for (const x of hai) k.slab('glass', 0x46525c, A.archWin(1.1, 2.8), 0.1, x * 1.2, 16, 2.7); k.cyl('smooth', 0xf4f0e4, 1.2, 1.2, 0.12, 0, 22.2, 2.7, 24, { rx: 90 }); k.box('metal', 0x222222, 0.1, 0.9, 0.05, 0, 22.2, 2.8); k.lathe('tile', m, [[0.75, 0], [0.75, 0.2], [0.4, 1.4], [0, 3]], 8, 2.7, 25.2, 2.7); }); k.lathe('tile', m, [[4, 25.2], [2.6, 27.4], [1.9, 28.2], [1.7, 30], [2.1, 30.3], [0.9, 33], [0.25, 37], [0, 41]], 8); });
  k.at(-3, 0, -2, 0, () => { k.cyl('stone', v, 2.9, 2.9, 21, 0, 0, 0, 20); k.cyl('plaster', tr, 3.2, 3.2, 0.5, 0, 20.6, 0, 20); k.lathe('tile', m, [[3.2, 21.1], [3, 23], [2.1, 24.8], [0.7, 26], [0.3, 27], [0, 28.4]], 20); k.fine(() => k.ring(8, 2.92, () => k.slab('glass', 0x46525c, A.archWin(0.9, 2.2), 0.08, 0, 17.4, 0))); });
  k.at(-3, 0, 6.8, 0, () => { k.slab('plaster', tr, [[-3, 0], [-1.3, 0], [-1.3, 3], [1.3, 3], [1.3, 0], [3, 0], [3, 5], [0, 8.6], [-3, 5]], 1.8); k.box('stone', 0xa8a294, 8, 0.4, 4, 0, 0, 1.6); }); k.fine(() => { for (let i = 0; i < 9; i++) k.box('stone', 0x9a9488, 0.3, 1, 0.3, -16 + i * 4, 0, 13); k.box('stone', 0xb0aa9c, 33, 0.14, 0.4, 0, 1, 13); });
}
export function tamDao(k: Kit, s: S) {
  nen(k, { suong: 0.8, z: 100, cay: [['pine', 120], ['round', 60], ['bush', 80]], r0: 40 }); k.theme = 'nui'; k.heights.push((_x, _z, h) => h + 1);
  for (const [x, z, y] of [[-70, -96, 58], [0, -128, 66], [76, -92, 60]] as const) nui(k, x, z, x > 0 ? 44 : y, x > 0 ? 17 : 3, 62, 1); k.flat(76, -92, 17); k.on(76, -92, -38, () => lauDai(k), 1, 17); nui(k, 0, -22, 15, 23, 50, 1); nui(k, 70, 30, 14, 9, 40); // Thạch Bàn, Thiên Thị, Phù Nghĩa
  duong(k, [[0, 124, 1.2], [0, 84, 1.4], [-18, 62, 3.4], [-34, 40, 6], [-36, 10, 10]], 6.5, -1); leo(k, [[-14, 60, 3.2], [-6, 44, 5], [0, 26, 9.4], [0, 10, 14.4]], { w: 5, lan: 'da', c: 0x8f8a7e });
  // Nhà thờ đá 1937: tháp chuông vuông 18 m, hoa hồng gạch đỏ, cửa cuốn nhọn
  k.disc(0, -12, 13, 'stone'); k.pave(0, -28, 20, 34, 'stone'); len(k, 0, -28, 0, () => { A.church(k, 11, 24, 7.4, { towers: 1, th: 17, color: 0x857f72, mat: 'stone', gothic: true, trim: 0xa29c8e, spire: 0, rose: true, roof: 0x6a4236 }); }); for (const e of hai) len(k, e * 9, -12, e * -20, () => A.pedestal(k, 1, 0.8)); len(k, -13, -20, 40, () => { A.pedestal(k, 1.2, 1.1); k.at(0, 1.1, 0, 0, () => A.statue(k, 2, { pose: 'robe', color: 0xf0eee6, mat: 'smooth' })); });
  for (let i = 0; i < 9; i++) len(k, 0, -4, 0, () => k.at((i - 4) * 2.2, 0, 4, 0, () => k.box('stone', 0x8f8a7e, 0.5, 0.9, 0.4)));
  // Phố khách sạn xếp tầng theo sườn, Quán Gió nhô ra vực
  for (const [x, z, r, t, c] of [[-52, 60, 60, 4, 0xe8dcc0], [-56, 34, 80, 5, 0xd8e0dc], [16, 72, -70, 4, 0xf0d8a8], [26, 54, -60, 5, 0xe0c8b0], [-20, 88, 100, 3, 0xdcd8cc], [18, 96, -90, 3, 0xe8e0c8]] as const) k.on(x, z, r, () => A.block(k, 13, t * 3.4, 10, { floors: t, bays: 4, color: c, roof: 0x7a4434, roofH: 2.4, trong: { chi: 1 } }), 1, 9);
  leo(k, [[26, 38, 7], [44, 34, 11], [62, 30, 14]], { w: 3.4, lan: 'da' }); k.path([[-3, 36], [26, 38]], 3.4, 'stone'); k.disc(70, 30, 8, 'stone'); len(k, 72, 30, -90, () => { k.box('wood', 0x7a5a3c, 14, 0.3, 11, 0, 0, 0); k.floor(14, 11, 0.3); k.stairs(3, 0.3, 5.5, 0, 0x7a5a3c, 'wood'); k.at(0, 0.3, -1.5, 0, () => { for (const x of [-6, 0, 6]) for (const z of [-3.5, 3.5]) { k.cyl('wood', 0x5a4030, 0.14, 0.16, 3, x, 0, z, 8); k.post(x, z, 0.18, 3); } k.at(0, 3, 0, 0, () => A.roof(k, 14, 9, 2.4, { color: 0x6a4236, orn: 'none' })); for (const x of [-4, 0, 4]) k.at(x, 0, 0, x * 9, () => D.cafe(k, 1)); }); k.sign('QUÁN GIÓ', 4, 0.8, 0, 3.4, 4.2, { bg: '#5a3a24' }); });
  // Thác Bạc bên sườn và vườn su su
  k.at(-62, k.ground(-62, -6), -10, 60, () => N.waterfall(k, 6, 17, { tiers: 2 })); k.pave(48, 66, 22, 22, 'grass'); for (let i = 0; i < 5; i++) k.on(40 + i * 4, 66, 0, () => { for (const x of hai) for (const z of [-9, 0, 9]) k.cyl('wood', 0x8a6a48, 0.05, 0.06, 1.9, x * 1.7, 0, z, 5); k.sheet('thatch', 0x4f7a34, 8, 16, (u, v) => [(0.5 - u) * 3.7, 1.95 + Math.sin(u * 14 + v * 23) * 0.13, (v - 0.5) * 20], [3, 14]); });
  xeHang(k, 7, 104, 0, 3); P.people(k, 'bac', [[3, 96], [3, -8], [64, 27], [-30, 46]]); dat(k, s, [[0, 90], [64, 30], [0, -13.4], [6, -8]]);
}
export function mauSon(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.9, z: 92, cay: [['pine', 70], ['peach', 50], ['bush', 130]] }); k.theme = 'nui';
  nui(k, 0, -58, 50, 10, 84, 1.1); nui(k, -30, 8, 22, 16, 50); nui(k, 34, -8, 26, 12, 50); for (const [x, z, y] of [[-96, -60, 44], [94, -70, 48], [-90, 40, 26], [88, 50, 24]] as const) nui(k, x, z, y, 4, 60);
  duong(k, [[0, 118, 1], [0, 80, 1.4], [18, 60, 6], [10, 42, 11], [-12, 30, 17], [-26, 20, 21.5]], 6, 1); leo(k, [[-18, 4, 22], [-8, -8, 27], [4, -16, 33], [-6, -28, 40], [0, -40, 46], [0, -50, 50]], { w: 3, lan: 'da' }); leo(k, [[-12, 6, 22.4], [8, 2, 25], [24, -4, 26]], { w: 3, lan: 'go' });
  k.disc(-30, 9, 14, 'stone'); len(k, -37, 3, 60, () => nhaHoang(k, 12, 8.4, 6)); len(k, -26, -4, 10, () => nhaHoang(k, 9, 7, 4.6, 0x9a9484)); len(k, -40, 18, 100, () => A.block(k, 11, 6.6, 8, { floors: 2, bays: 3, color: 0xa29c8c, mat: 'stone', roof: 0x6a4a3c, roofH: 2.4 }));
  k.disc(0, -59, 9, 'stone'); len(k, 0, -60, 0, () => { N.boulder(k, 0, 0, 2.6, { y: -1, sy: 0.7 }); k.at(0, 1.2, 0, 0, () => L.chop(k, 'MẪU SƠN 1.541 M')); }); for (let i = 0; i < 7; i++) len(k, -8 + i * 2.7, -66, 0, () => k.box('metal', 0xaab0b2, 0.06, 1.1, 0.06)); len(k, 0, -66, 0, () => k.box('metal', 0xaab0b2, 16.4, 0.06, 0.06, 0, 1.05, 0));
  // Linh địa: nền đền cổ, bậc đá, bia và cột đá đổ
  k.disc(34, -9, 11, 'stone'); len(k, 34, -11, -30, () => { for (let i = 0; i < 3; i++) k.box('stone', 0x8a8578, 12 - i * 2.4, 0.3, 9 - i * 2, 0, i * 0.3 - 0.05, 0); k.floor(12, 9, 0.25); k.floor(9.6, 7, 0.55); k.floor(7.2, 5, 0.85); for (const x of [-2.8, 0, 2.8]) for (const z of [-1.8, 1.8]) k.cyl('stone', 0x9a9588, 0.34, 0.42, z > 0 ? 0.3 : 0.9 + Math.abs(x) * 0.5, x, 0.85, z, 14); k.cyl('stone', 0x9a9588, 0.3, 0.3, 3, 4.6, 0, 3.4, 14, { rz: 88 }); A.stele(k, -4.6, 3, 1.5, { text: 'LINH ĐỊA' }); });
  // Băng đọng: vài tảng đá phủ sương muối
  for (let i = 0; i < 16; i++) k.on(-12 + k.rand() * 24, -70 + k.rand() * 26, 0, () => k.ball('rock', 0xe6ecee, 0.35 + k.rand() * 0.4, 0, 0.05, 0, 0.5, 7)); lua(k, [[-48, 82, 30, 20, 'riceripe']]); k.scatter('rice', 300, 40, 110, 1, { on: 'riceripe' }); for (const [x, z, r] of [[-20, 100, 90], [22, 96, -90], [30, 82, -70]] as const) k.on(x, z, r, () => L.trinhTuong(k, 10, 7), 1, 8);
  P.people(k, 'nui', [[4, 88], [-24, 12], [3, -52], [28, -4]]); dat(k, s, [[0, 86], [-29, 10], [0, -54], [30, -3]]);
}
/** Tường thành đá hộc có lỗ châu mai, chạy theo hai điểm và ôm theo địa hình. */
function luyDa(k: Kit, a: XZ, b: XZ, h = 4, t = 1.1) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.6)), r = (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI - 90; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y = k.ground(x, z); k.at(x, y, z, r, () => { const w = l / n + 0.08, c = [0x8a8678, 0x969183, 0x7f7b6e][i % 3]; k.box('stone', c, w, h + 1.4, t, 0, -1.4, 0); k.box('stone', 0x9a9586, w * 0.52, 0.85, t * 0.6, 0, h, 0); k.solid(w, t, h + 0.8); k.box('smooth', 0x1c1a16, 0.28, 0.4, 0.03, 0, h * 0.66, t / 2 + 0.01); }); } }
export function thanhMac(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.1, z: 86, cay: [['round', 60], ['bush', 150]] }); k.theme = 'lich-su';
  // Hai núi đá vôi kẹp một khe, tường thành chặn ngang
  nui(k, 0, -36, 24, 24, 78, 1.1); nui(k, -52, -40, 58, 4, 44, 0.75); nui(k, 50, -44, 54, 4, 42, 0.75); nui(k, -96, 10, 40, 4, 44, 0.8); nui(k, 98, 6, 44, 4, 46, 0.8);
  leo(k, [[0, 62, 1], [8, 48, 7], [-4, 36, 13], [6, 22, 18], [0, 4, 23]], { w: 3.4, lan: 'da' }); k.path([[0, 112], [0, 62]], 6, 'concrete'); k.disc(0, -8, 9, 'stone');
  luyDa(k, [-26, -14], [-5, -20], 4.4); luyDa(k, [5, -20], [27, -14], 4.4); luyDa(k, [-24, -50], [22, -52], 3.4); len(k, 0, -20, 0, () => { for (const e of hai) k.box('stone', 0x9a9586, 1.6, 5, 2.2, e * 3.3, 0, 0, { solid: true }); k.box('stone', 0xe4dccb, 8.4, 0.8, 2.4, 0, 5, 0); D.archRing(k, 'stone', 0xb0aa9a, A.archWin(4.6, 4.6), 1.1, 0.5); k.sign('THÀNH NHÀ MẠC', 3.4, 0.62, 0, 5.1, 1.24, { bg: '#5a5648' }); });
  k.path([[0, 0], [0, -46]], 3, 'stone'); leo(k, [[12, -40, 24.4], [24, -42, 32], [32, -46, 41], [38, -48, 47]], { w: 2.4, lan: 'da' }); len(k, 39, -48, 0, () => A.pavilion(k, 2.4, 6, { base: 0.2 }));
  for (const [x, z] of [[-14, -34], [10, -32], [-6, -44]] as const) len(k, x, z, x * 4, () => { k.box('stone', 0x8a8578, 5, 0.35, 3.6, 0, -0.05, 0); k.fine(() => { for (let i = 0; i < 12; i++) k.at(Math.sin(i * 5) * 2.4, 0.2, Math.cos(i * 3) * 1.7, i * 30, () => D.rock(k, 0.3, i)); }); }); len(k, -9, -6, 40, () => { L.phao(k, 0, 0, 0, 0.8); });
  // Thành phố và sông Kỳ Cùng phía dưới
  k.river([[-150, 100], [-70, 88], [-30, 104], [40, 92], [90, 108], [160, 90]], 14); for (let i = 0; i < 8; i++) k.on(-56 + i * 7, 66 + (i % 2) * 5, 180, () => A.shop(k, 5.5, 8, { floors: 2 + (i % 3), style: 'hanoi' }), 1, 5); k.at(0, 0, 98, 0, () => A.deck(k, 7, 26, 1.3, 0.5, { mat: 'stone', rail: 0xb8b2a4, railMat: 'stone', piers: 3 }));
  k.on(9, 66, -30, () => toBien(k, 'THÀNH NHÀ MẠC')); P.people(k, 'bac', [[3, 74], [2, 2], [-4, -30], [35, -45]]); dat(k, s, [[0, 72], [0, -6], [0, -26], [35.5, -47]]); k.start.z = 80;
}
export function lungCu(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.15, z: 98, cay: [['pine', 70], ['peach', 30], ['bush', 90]], r0: 30 }); k.theme = 'nui';
  nui(k, 0, -44, 52, 12, 78, 0.95); nui(k, -100, -40, 40, 3, 52, 0.8); nui(k, 98, -60, 46, 3, 56, 0.8); nui(k, -70, -110, 44, 3, 56, 0.8); nui(k, 60, 6, 16, 6, 36);
  leo(k, [[0, 58, 1.2], [14, 46, 8], [2, 36, 14], [-14, 26, 20], [-2, 14, 26], [14, 4, 33], [4, -8, 40], [-8, -18, 46], [0, -30, 52]], { w: 3.2, lan: 'da', c: 0xa8a296 }); k.path([[0, 124], [0, 58]], 5, 'stone');
  for (const [x, z] of [[2, 36], [14, 4]] as const) { k.disc(x, z, 3.4, 'stone'); len(k, x + (x > 8 ? 4.4 : -4.8), z + 1, x > 8 ? -90 : 90, () => A.pavilion(k, 1.7, 4, { base: 0.1 })); }
  k.disc(0, -44, 12, 'stone'); len(k, 0, -45, 0, () => { for (let i = 0; i < 3; i++) k.cyl('stone', [0xe4dccb, 0xb8b2a4, 0xc8c0ac][i], 5.8 - i * 0.2, 6 - i * 0.2, 0.55, 0, i * 0.53, 0, 8); k.at(0, 1.6, 0, 0, () => NR.thapXoan(k, 2.6, 2, 19, { mat: 'stone', c: 0xd8d0bc, n: 8, top: 2.9, ten: 'Cột cờ Lũng Cú' })); for (const a of [0, 45]) k.at(0, 0, 0, a, () => k.floor(8.4, 8.4, 1.6)); k.stairs(3, 1.6, 5.2);
    for (let i = 0; i < 8; i++) { const a = i * 0.785; if (i) { k.cyl('metal', C.bronze, 0.82, 0.82, 0.1, Math.sin(a) * 2.58, 2.6, Math.cos(a) * 2.58, 28, { rx: 90, ry: a * 57.3 }); k.fine(() => k.at(0, 2.65, 0, i * 45, () => { for (const r of [0.2, 0.42, 0.62]) k.tube('metal', 0xb08a4a, Array.from({ length: 25 }, (_, j): P3 => [Math.sin(j * 0.2618) * r, Math.cos(j * 0.2618) * r, 2.68]), 0.02, 4); for (let j = 0; j < 12; j++) k.box('metal', 0xb08a4a, 0.05, 0.16, 0.03, Math.sin(j * 0.5236) * 0.11, Math.cos(j * 0.5236) * 0.11 - 0.08, 2.67, { rz: -j * 30 }); })); } } k.lathe('stone', 0xc8c0ac, [[2.05, 19.4], [2.9, 20.3], [2.9, 20.62]], 8); k.cyl('metal', 0xe0e0dc, 0.1, 0.16, 14.2, 0, 20.6, 0, 8); k.flag(0, 28.6, 0, 9); });
  // Bản Lô Lô Chải: nhà trình tường, rào đá, ruộng tam giác mạch, hai mắt rồng
  const nh: [number, number, number][] = [[-22, 84, 80], [-34, 72, 60], [-26, 100, 100], [-44, 90, 70], [24, 88, -80], [36, 74, -60], [30, 104, -100]]; for (const [x, z, r] of nh) k.on(x, z, r, () => L.trinhTuong(k, 10, 7), 1, 8); L.hangRaoDa(k, [[-15, 92], [-15, 76], [-27, 63], [-42, 62]]); L.hangRaoDa(k, [[16, 96], [16, 80], [26, 66]]); k.on(-14, 88, 40, () => D.jar(k, 1.2)); for (let i = 0; i < 5; i++) k.on(-19 + i * 1.6, 77, 0, () => k.fine(() => { for (let j = 0; j < 5; j++) k.ball('thatch', 0xd8a030, 0.09, 0, 1.9 - j * 0.2, 0, 1.8, 6); }));
  k.pave(62, 60, 40, 34, 'flower'); k.pave(-66, 60, 30, 30, 'flower'); k.scatter('buckwheat', 900, 30, 110, 1, { on: 'flower' }); k.pond(-52, 34, 12, 8, false, 1.6); k.pond(50, 38, 11, 8, false, 1.6); xeMay(k, 8, 108, 90, 5); k.on(7, 66, -30, () => toBien(k, 'CỘT CỜ LŨNG CÚ'));
  P.people(k, 'nui', [[-6, 88], [2, 38], [5, -37], [-40, 44]]); dat(k, s, [[-12, 86], [2, 36], [0, -36], [-40, 40]]);
}
export function fansipan(k: Kit, s: S) {
  nen(k, { suong: 0.7, z: 96, cay: [['pine', 80], ['bush', 170], ['peach', 40]], r0: 26 }); k.theme = 'nui';
  nui(k, 0, -66, 64, 9, 96, 0.95); nui(k, 34, -18, 40, 15, 62, 1); nui(k, -32, 14, 22, 15, 56); nui(k, -104, -50, 54, 3, 64, 0.85); nui(k, 104, -70, 58, 3, 66, 0.85); nui(k, 0, 88, 3, 20, 40);
  const lan = { w: 4, lan: 'da', c: 0x9a968a } as const; leo(k, [[0, 72, 3], [-10, 56, 8], [-22, 40, 15], [-28, 26, 21.6]], lan); leo(k, [[-18, 12, 22.4], [-4, 14, 26], [8, 4, 31], [14, -8, 36], [22, -14, 39.6]], lan); leo(k, [[32, -32, 40.4], [20, -36, 46], [24, -48, 52], [10, -50, 57], [2, -58, 63.6]], { ...lan, w: 3 });
  // Ga cáp treo và cáp vượt thung lũng
  k.disc(0, 88, 20, 'stone'); k.on(24, 84, -70, () => gaCap(k, 'GA FANSIPAN'), 1, 11); cap(k, [30, 11, 74], [128, 62, -10], 6, 0xd84a2a);
  // Vọng Lĩnh Cao Đài: tháp đá thuôn dần, trên cùng là lầu chuông hai lớp mái
  len(k, -14, 84, 60, () => { k.cyl('dahoc', 0x8f8a7c, 4.1, 5, 15, 0, -0.5, 0, 4, { ry: 45 }); k.solid(6.6, 6.6, 20); for (const r of [0, 90, 180, 270]) k.at(0, 0, 0, r, () => { for (let i = 0; i < 4; i++) { const y = 1.2 + i * 3.3, z = 3.52 - (y + 1) * 0.0424; k.slab('stone', 0x1f1b17, A.archWin(1.1, 1.7), 0.12, 0, y, z); k.box('stone', 0xb0aa9c, 1.7, 0.18, 0.5, 0, y - 0.2, z); k.fine(() => { D.archRing(k, 'stone', 0xb0aa9c, A.archWin(1.1, 1.7).slice(1).map(([a, b]): XZ => [a, b + y]), z + 0.05, 0.16); }); } k.box('stone', 0xa8a294, 6.7, 0.35, 0.5, 0, 14.3, 3.1); for (let i = 0; i <= 5; i++) k.box('stone', 0xa8a294, 0.24, 1, 0.24, (i / 5 - 0.5) * 6.2, 14.6, 3.1); k.box('stone', 0xa8a294, 6.3, 0.14, 0.2, 0, 15.4, 3.1); }); k.box('stone', 0x9a968a, 6.8, 0.2, 6.8, 0, 14.4, 0); k.at(0, 14.5, 0, 0, () => X.gac(k, 4.2, 2, { d: 4.2, h: 2.3, base: 0.2, up: 1.1 })); });
  // Đường La Hán: tượng hai bên bậc đá
  k.disc(-32, 15, 13, 'stone'); for (let i = 0; i < 14; i++) { const t = (i >> 1) / 6.4, e = i % 2 ? 1 : -1, p: XZ = t < 0.5 ? [-10 - 24 * t, 56 - 32 * t] : [-22 - 12 * (t - 0.5), 40 - 28 * (t - 0.5)]; len(k, p[0] + e * 3.5, p[1] + e * 2.2, e > 0 ? -110 : 60, () => { k.box('stone', 0x8f8a7e, 1.2, 0.8, 1.2, 0, -0.1, 0); k.at(0, 0.7, 0, 0, () => X.laHan(k, 1.9, i, true)); }); }
  len(k, -38, 8, 40, () => den(k, 13, 8, 'KIM SƠN BẢO THẮNG TỰ')); len(k, -22, 3, 0, () => X.thapVuong(k, [4, 3.7, 3.4, 3.1, 2.8, 2.5, 2.2, 2, 1.8, 1.6, 1.4], [2.6, 1.5, 1.45, 1.4, 1.35, 1.3, 1.25, 1.2, 1.15, 1.1, 1.05], { mat: 'stone', color: 0xa29c8c, eave: 0.42, win: 1, top: 'sen' }));
  // Đại tượng Phật A Di Đà 21,5 m
  k.disc(34, -19, 14.6, 'stone'); len(k, 36, -22, -30, () => { k.cyl('stone', 0x9c978a, 7.4, 8, 2, 0, -0.2, 0, 40); k.post(0, 0, 7.8, 20); for (let i = 0; i < 24; i++) k.at(0, 0, 0, i * 15, () => { k.box('stone', 0xb0aa9c, 0.3, 0.8, 0.3, 0, 1.8, 7.1); k.box('stone', 0xb0aa9c, 1.9, 0.14, 0.2, 0, 2.5, 7.1); }); k.at(0, 1.8, 0, 0, () => { A.lotusBase(k, 5.4, 2, 0x8a6a3c, 'metal'); k.at(0, 1.9, 0, 0, () => A.buddha(k, 17.8, 0x9a7444, 'metal')); }); });
  len(k, 46, -8, -70, () => den(k, 9, 6, 'BÍCH VÂN THIỀN TỰ')); A.incense(k, 26, -12, 1.2);
  // Chóp inox, sàn gỗ quanh đỉnh, cột cờ
  k.disc(0, -66, 9, 'stone'); N.boulders(k, 14, 58, 76, 1.2, 2.8, { a0: 160, a1: 200 }); len(k, 0, -67, 0, () => { N.boulder(k, 0, 0, 2.8, { y: -1.4, sy: 0.6 }); k.at(0, 0.3, 0, 0, () => L.chop(k, 'FANSIPAN 3.143 M')); for (const [x, z] of [[-3.4, 1.4], [3.2, 2.2]] as const) k.at(x, 0, z, x * 10, () => { k.at(0, 0, 0, 0, () => L.chop(k, x < 0 ? '3.147,3 M' : 'FANSIPAN')); }); }); len(k, 6, -72, 0, () => A.flagpole(k, 0, 0, 18, 6)); len(k, -7.4, -60, 40, () => { k.box('wood', 0x7a5a3c, 5, 0.2, 4, 0, 0.1, 0); k.floor(5, 4, 0.3); D.bench(k, 1); });
  P.people(k, 'nui', [[4, 86], [-28, 20], [28, -10], [-3, -60]]); dat(k, s, [[8, 86], [-17, 47], [0, -61.5], [27, -10]]);
}
export function oQuyHo(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.7, z: 92, cay: [['pine', 110], ['bush', 150]], r0: 26 }); k.theme = 'nui';
  nui(k, -74, -60, 66, 4, 86, 0.95); nui(k, 78, -84, 60, 4, 84, 0.95); nui(k, 0, -40, 30, 20, 78, 1.1); nui(k, 74, 40, 28, 5, 54); nui(k, -80, 50, 34, 5, 58);
  // Đường đèo chữ chi, quốc lộ 4D
  duong(k, [[-10, 128, 1], [0, 96, 2], [22, 74, 6], [30, 58, 9], [16, 46, 12], [-16, 40, 16], [-34, 26, 19.5], [-28, 10, 23], [-4, 4, 26], [10, -10, 29], [8, -30, 30], [0, -52, 30]], 7.5, 1); k.path([[0, -52], [-4, -110]], 7.5, 'asphalt');
  k.on(38, 66, -60, () => { for (let i = 0; i < 3; i++) k.at(-2 + i * 2, 0, 0, 0, () => { k.cyl('metal', 0x8a8a86, 0.05, 0.05, 2.2, 0, 0, 0, 6); k.sign('▶▶', 1.2, 0.7, 0, 1.5, 0.06, { bg: '#d8342a', fg: '#ffffff' }); }); });
  // Quán trứng nướng ven đèo: bếp than, vỉ trứng, ngô, ống cơm lam
  k.flat(-44, 34, 9, 19); for (let i = 0; i < 3; i++) len(k, -46 + i * 1, 40 - i * 9, 80, () => { k.at(0, 0, 0, 0, () => { for (const x of hai) for (const z of hai) k.cyl('wood', 0x8a6a48, 0.07, 0.08, z > 0 ? 2.4 : 2.9, x * 3, 0, z * 2, 7); k.sheet('metal', [0x3a6a9a, 0x8a3a2a, 0x4a7a5a][i], 14, 4, (u, v) => [(0.5 - u) * 7, 3 - v * 0.6 + Math.sin(u * 60) * 0.02, -2.6 + v * 5.2], [7, 5]); k.box('wood', 0x7a5a3c, 5.4, 1.9, 0.08, 0, 0, -2, { solid: true }); k.solid(2.4, 0.9, 0.8, 0, 0.8); k.lamp(0, 0.9, 0.8, 0xff7a34, 1.2); k.box('metal', 0x2f2d2b, 2.4, 0.5, 0.8, 0, 0.3, 0.8); k.fine(() => { for (let j = 0; j < 9; j++) k.ball('glow', 0xff6a2a, 0.09, -1 + j * 0.25, 0.8, 0.8 + (j % 2) * 0.2, 0.5, 6); for (let j = 0; j < 12; j++) k.ball('smooth', 0xf0dcc0, 0.065, -1 + (j % 6) * 0.3, 0.92, 0.66 + Math.floor(j / 6) * 0.22, 1.25, 8); for (let j = 0; j < 5; j++) k.cyl('wood', 0x8fa050, 0.05, 0.05, 0.9, 0.9 + j * 0.06, 0.5, 0.8, 6, { rx: 80 }); }); for (const x of [-2, -0.7, 0.7, 2]) k.at(x, 0, 2, 0, () => D.stool(k)); }); });
  // Cổng Trời
  len(k, 8, -26, 6, () => { for (const e of hai) { k.box('stone', 0x9a958a, 1.6, 6.4, 1.6, e * 6, 0, 0, { solid: true }); k.box('stone', 0xb0aa9e, 2, 0.3, 2, e * 6, 6.4, 0); } k.box('stone', 0xe4dccb, 14.4, 1.5, 1.4, 0, 6.6, 0); k.sign('CỔNG TRỜI Ô QUY HỒ', 9, 1, 0, 6.85, 0.74, { bg: '#5a5648' }); });
  // Sàn ngắm cảnh nhô ra vực phía Lai Châu
  k.flat(28, -48, 12, 30); k.disc(26, -48, 9, 'stone'); len(k, 38, -52, 110, () => A.deck(k, 6, 18, 0.5, 0, { rail: 0xb8bcbc, piers: 3 })); quan(k, 20, -60, 10, 'CÀ PHÊ CỔNG TRỜI', 0x8a3a2a); len(k, 22, -38, -60, () => daKhac(k, 'ĐÈO Ô QUY HỒ')); len(k, -40, 12, 80, () => nhaMong(k));
  xeMay(k, 16, -20, 90, 5); xe(k, -20, 34, 60, 0x9a2f2a); k.at(-60, k.ground(-56, -22), -28, 60, () => N.waterfall(k, 7, 24, { tiers: 3 }));
  P.people(k, 'nui', [[27, 70], [-36, 30], [4, -18], [26, -44]]); dat(k, s, [[24, 66], [-40, 28], [9, -20], [27, -47]]);
}
export function puDao(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.5, da: false, z: 92, cay: [['round', 60], ['bush', 90], ['bamboo', 20], ['peach', 24]] }); k.theme = 'lang';
  nui(k, 0, -52, 48, 12, 90, 1.05); nui(k, -14, 10, 24, 24, 62, 1.1); nui(k, -98, -40, 36, 4, 60); nui(k, 60, 40, 14, 4, 40);
  leo(k, [[0, 80, 1.6], [14, 64, 7], [2, 50, 13], [-8, 38, 19], [-12, 28, 23.6]], { w: 3, nen: 'dirt', bac: false }); leo(k, [[-6, -10, 24.4], [10, -18, 31], [2, -28, 38], [0, -40, 47]], { w: 2.6, nen: 'dirt', c: 0x8a7a60 }); k.path([[0, 118], [0, 80]], 3.4, 'dirt');
  k.disc(-14, 10, 9, 'dirt'); k.path([[-34, 14], [6, 8]], 2.6, 'dirt'); for (const [x, z, r] of [[-26, 20, 120], [-32, 4, 70], [-20, -6, 10], [2, -2, -40], [4, 18, -110]] as const) len(k, x, z, r, () => { nhaMong(k); k.at(0, 0, 7.4, 0, () => L.hangRaoDa(k, [[-7, 0], [-2, 0]])); k.at(0, 0, 7.4, 0, () => L.hangRaoDa(k, [[2, 0], [7, 0]])); k.at(5.6, 0, 4.6, 20, () => D.woodpile(k)); });
  for (const [x, z] of [[-14, 18], [-8, 2]] as const) len(k, x, z, 30, () => D.clothesline(k, 3.6)); len(k, -18, 13, 0, () => D.well(k)); len(k, -4, 13, 50, () => { D.hay(k, 1.1); k.post(0, 0, 1.4, 2); });
  // Ngô và lúa nương trên sườn, ngã ba sông Đà – Nậm Na phía dưới
  lua(k, [[-52, 56, 34, 34, 'riceripe'], [44, 72, 34, 22, 'riceripe']]); k.scatter('rice', 700, 28, 110, 1, { on: 'riceripe' }); k.river([[150, -120], [104, -60], [92, 10], [120, 80], [110, 160]], 26); k.river([[92, 10], [70, -20], [84, -110], [60, -170]], 15);
  k.disc(0, -52, 9, 'stone'); len(k, 0, -54, 0, () => daKhac(k, 'PÚ ĐAO')); len(k, 6, -48, -60, () => { for (let i = 0; i < 4; i++) k.box('wood', 0x7a5a3c, 2.4, 0.1, 0.4, 0, 0.45, i * 0.8 - 1); }); len(k, -7, -50, 40, () => A.house(k, 4, 3.4, { roofMat: 'thatch', roofC: C.thatch, mat: 'wood', wall: 0x8a6a48 }));
  P.people(k, 'nui', [[3, 84], [-10, 14], [-22, 12], [2, -46]]); dat(k, s, [[0, 84], [-14, 11], [0, -48]]);
}
export function aPaChai(k: Kit, s: S) {
  nen(k, { bio: 'forest', suong: 0.4, da: false, z: 92, cay: [['round', 150], ['bamboo', 26], ['bush', 110]] }); k.theme = 'nui';
  song(k, [[24, 10, 28], [6, -30, 42], [0, -58, 54]], 4, 74, 1.1); nui(k, 0, -58, 54, 9, 84, 1); nui(k, -92, -30, 40, 4, 66); nui(k, 96, -50, 46, 4, 66);
  leo(k, [[0, 74, 1.4], [-12, 58, 7], [2, 44, 13], [18, 34, 20], [24, 18, 26.6]], { w: 2.4, nen: 'dirt', bac: false }); leo(k, [[24, 14, 27.6], [20, 0, 33], [8, -14, 39], [6, -30, 43.4], [2, -44, 49], [0, -50, 53.6]], { w: 3, c: 0xc2bcb0, lan: 'sat' }); k.path([[0, 118], [0, 74]], 3.4, 'dirt');
  k.disc(0, -58, 9, 'stone'); k.scatter('reed', 900, 20, 90, 0.8, { x: 8, z: -20 }); len(k, 0, -59, 0, () => mocBa(k, 2, ['VIỆT NAM', 'LÀO', 'TRUNG QUỐC'])); len(k, 8, -54, -40, () => daKhac(k, 'CỰC TÂY TỔ QUỐC', 1.2));
  // Bản Hà Nhì: nhà trình tường mái tranh bốn mái, trạm biên phòng
  for (const [x, z, r] of [[-22, 88, 80], [-28, 102, 100], [-36, 76, 60]] as const) k.on(x, z, r, () => L.trinhTuong(k, 9, 7, 0xc89a5a), 1, 8); k.on(26, 92, -90, () => { A.block(k, 13, 3.8, 7, { floors: 1, bays: 5, color: 0xe8d8a0, roof: C.tile, roofH: 2 }); k.sign('BIÊN PHÒNG A PA CHẢI', 6, 0.7, 0, 3.1, 3.7, { bg: '#1f5a34', fg: '#ffffff' }); }, 1, 9); k.on(18, 84, 0, () => A.flagpole(k, 0, 0, 9, 2.4)); len(k, 26, 22, -60, () => A.pavilion(k, 1.9, 4, { base: 0.1 })); len(k, -6, 50, 90, () => D.bench(k, 1));
  P.people(k, 'nui', [[4, 86], [22, 14], [3, -52]]); dat(k, s, [[0, 60.6], [20, 2], [0, -52.6], [-6, -56]]);
}

// ───────────── danh thắng miền Trung ─────────────
export function nguHanh(k: Kit, s: S) {
  nen(k, { bio: 'sand', suong: 0, z: 96, cay: [['round', 40], ['bush', 90], ['palm', 24], ['frangipani', 16]], r0: 24 }); k.theme = 'den'; k.xanh = 3.4; k.coast(90, 118); k.heights.push((_x, _z, h) => h + 0.8);
  // Thủy Sơn ba đỉnh; Kim, Mộc, Thổ, Hỏa quanh
  nui(k, 0, -44, 42, 24, 50, 0.6); nui(k, 34, 2, 24, 19, 32, 0.6); nui(k, -28, -58, 54, 5, 34, 0.7); nui(k, 22, -72, 50, 5, 30, 0.7); for (const [x, z, r, h] of [[-92, 34, 17, 38], [-100, -26, 15, 34], [-84, 92, 19, 30], [-114, 0, 13, 28]] as const) N.karst(k, x, z, r, h);
  leo(k, [[-14, 46, 1.4], [-14, 30, 12], [-14, 27, 12.4], [-12, 10, 25], [-10, 7, 25.4], [-4, -12, 38], [-2, -20, 41.8]], { w: 4, lan: 'da', c: 0xc0baac }); leo(k, [[34, 48, 1.4], [34, 34, 12], [34, 21, 23.6]], { w: 4, lan: 'da', c: 0xc0baac }); leo(k, [[20, -8, 24], [12, -16, 33], [8, -24, 41.6]], { w: 3, lan: 'da' });
  // Đỉnh Thượng Thai: Tam Thai tự, Vọng Giang Đài, cổng động Huyền Không
  k.disc(0, -42, 21, 'brick'); len(k, 0, -30, 0, () => A.tamQuan(k, 9, { name: 'TAM THAI TỰ', tiers: 1 })); len(k, 0, -50, 0, () => chua(k, 15, 9, 'TAM THAI TỰ', { roofC: 0xb8863a })); len(k, -14, -38, 30, () => A.pavilion(k, 2.2, 4, { base: 0.4, stele: 'VỌNG GIANG ĐÀI' })); len(k, 17, -42, -40, () => A.pavilion(k, 2.4, 6, { base: 0.4 })); for (const e of hai) len(k, e * 8, -34, 0, () => { A.pedestal(k, 1, 0.9); k.at(0, 0.9, 0, 0, () => A.quanAm(k, 1.8)); });
  dongHuyenKhong(k, -15, -52);
  // Hạ Thai: chùa Linh Ứng, tháp Xá Lợi 7 tầng 28 m, Vọng Hải Đài, thang máy
  k.disc(34, 2, 17, 'brick'); len(k, 40, -7, 0, () => chua(k, 13, 8, 'LINH ỨNG TỰ', { roofC: 0xb8863a })); len(k, 24, 0, 60, () => A.stupa(k, 3, 7, 3.4, { n: 6, base: 1, roof: 0xb8863a, color: 0xe8d8b0 })); len(k, 47, 9, 0, () => { k.box('stone', 0xb8b2a4, 6, 0.3, 6, 0, -0.05, 0); k.floor(6, 6, 0.25); A.stele(k, 0, -1, 1.5, { text: 'VỌNG HẢI ĐÀI' }); for (const [x, z, w, d] of [[2.9, 0, 0.14, 6], [0, 2.9, 6, 0.14]] as const) { k.box('stone', 0xb0aa9e, w, 0.16, d, x, 1, z); for (let i = 0; i < 5; i++) k.box('stone', 0xb0aa9e, 0.18, 1, 0.18, x + (w > 1 ? (i - 2) * 1.4 : 0), 0.2, z + (d > 1 ? (i - 2) * 1.4 : 0)); k.solid(w + 0.2, d + 0.2, 1.3, x, z); } });
  k.at(61, k.ground(61, 0), 4, 90, () => { k.box('glass', 0x6a8a94, 4.4, 27, 4.4, 0, 0, 0); for (const x of hai) for (const z of hai) k.box('metal', 0xd8dcdc, 0.4, 27.4, 0.4, x * 2.2, 0, z * 2.2); k.solid(4.6, 4.6, 27); for (let i = 1; i < 7; i++) k.box('metal', 0xd8dcdc, 4.7, 0.25, 4.7, 0, i * 4, 0); }); 
  // Làng đá Non Nước: xưởng, tượng bày hai bên đường
  k.path([[0, 124], [0, 70]], 7, 'asphalt'); k.path([[0, 72], [-14, 60], [-14, 46]], 4, 'stone'); k.path([[0, 72], [30, 62], [34, 48]], 4, 'stone'); for (let i = 0; i < 16; i++) { const e = i % 2 ? 1 : -1; k.on(e * (6.4 + ((i >> 1) % 2) * 3), 76 + (i >> 1) * 5, e * -90, () => { k.box('stone', C.stone, 1.3, 0.55, 1.3); k.solid(1.3, 1.3, 2.4); k.at(0, 0.55, 0, 0, () => [() => A.quanAm(k, 2.2), () => A.buddha(k, 1.6), () => X.suTu(k, 1.4, 0xe8e4da), () => X.diLac(k, 1.4), () => A.statue(k, 2, { pose: 'robe', color: 0xd8d2c4 })][i % 5]()); }); } for (const [x, z, r] of [[-24, 84, 90], [-24, 100, 90], [24, 84, -90], [24, 100, -90]] as const) k.on(x, z, r, () => { A.house(k, 11, 7, { mat: 'plaster', wall: 0xe8dcc0, roofMat: 'metal', roofC: 0x8a5a4a, porch: true }); k.sign('ĐÁ MỸ NGHỆ NON NƯỚC', 6, 0.7, 0, 2.7, 4.8, { bg: '#1f4a7a', fg: '#ffffff' }); }, 1, 8); for (let i = 0; i < 10; i++) k.on(-15 + (i % 3), 78 + i * 3, i * 30, () => { k.box('stone', [0xe8e4da, 0xd8b8a8, 0xb8c4b8][i % 3], 1.1, 0.9, 0.9); k.solid(1.1, 0.9, 1); });
  P.people(k, 'trung', [[3, 90], [30, 8], [3, -38], [44, 12]]); dat(k, s, [[0, 80], [29, 6], [0, -40], [46, 10.6]]);
}
/** Động Huyền Không: lòng động tròn trong vách Thượng Thai, giếng trời rọi xuống tượng Phật. */
function dongHuyenKhong(k: Kit, x: number, z: number) { const y = k.ground(x + 4, z + 2); k.at(x, y, z, 60, () => { D.archRing(k, 'rock', 0x9a9486, A.archWin(3.2, 3.4), 0.6, 1.1); k.box('smooth', 0x120f0c, 3.2, 3.2, 0.1, 0, 0, 0); k.sign('HUYỀN KHÔNG ĐỘNG', 2.6, 0.5, 0, 3.8, 1, { bg: '#5a5648' }); for (const e of hai) k.at(e * 2.8, 0, 1.4, e * -20, () => { k.box('stone', 0x9a958a, 0.9, 0.5, 0.9); k.at(0, 0.5, 0, 0, () => A.statue(k, 1.9, { pose: 'robe', hat: 'mu', color: 0x9a8a6a })); k.post(0, 0, 0.5, 2); }); k.solid(4, 1, 4, 0, -0.4); }); }
export function haiVan(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.55, z: 92, cay: [['round', 60], ['bush', 220]] }); k.theme = 'lich-su'; k.coast(60, 150);
  nui(k, 0, -36, 40, 27, 88, 1.1); nui(k, -84, -70, 66, 4, 80, 0.95); nui(k, 90, -80, 50, 4, 70); nui(k, 64, 40, 18, 5, 40);
  duong(k, [[-20, 128, 1], [0, 98, 2.6], [26, 76, 8], [34, 54, 14], [14, 38, 19], [-18, 34, 24], [-38, 18, 29], [-36, -6, 34], [-34, -24, 38.6], [-30, -48, 40], [-10, -76, 38], [10, -110, 30]], 7.5, 1);
  // Nền cửa ải: hai cổng nối trục, tường gạch lượn theo sườn, Trú Sở và Vũ Khố
  k.disc(0, -36, 24, 'stone'); leo(k, [[-30, -20, 38.8], [-16, -14, 40]], { w: 5, bac: false }); const cong = (z: number, ten: string, r: number, w: number) => len(k, 0, z, r, () => L.citadelGate(k, w, 6, 6.4, { name: ten, tower: 0, color: 0xa88470, mat: 'brick', ah: 3.6 }));
  cong(-20, 'THIÊN HẠ ĐỆ NHẤT HÙNG QUAN', 0, 11); cong(-54, 'HẢI VÂN QUAN', 180, 12); const g = (x0: number, z0: number, x1: number, z1: number, h: number) => A.wall(k, x0, z0, x1, z1, h, { mat: 'brick', color: 0xa07e6a, crenel: true, t: 0.9, y: Math.min(k.ground(x0, z0), k.ground(x1, z1)) - 0.3 });
  g(-5.6, -20, -20, -24, 3); g(5.6, -20, 19, -25, 3); g(19, -25, 22, -40, 2.6); g(22, -40, 15, -53, 2.6); g(15, -53, 6, -54, 3); g(-6, -54, -17, -50, 3); g(-17, -50, -21, -40, 2.6);
  const nha = (x: number, z: number, r: number, w: number, t: string) => len(k, x, z, r, () => { A.house(k, w, 6, { mat: 'brick', wall: 0xa88470, roofMat: 'tile', roofC: NAU }); k.sign(t, 2, 0.5, 0, 2.6, 3.06, { bg: '#5a2a1c' }); }); nha(-12, -38, 90, 10, 'TRÚ SỞ'); nha(13, -34, -90, 9, 'VŨ KHỐ');
  for (const [x, z, r] of [[27, -16, 60], [-24, -58, 200], [28, -48, 100]] as const) { k.flat(x, z, 4, k.ground(x, z)); L.bunker(k, x, z, r, 1); } len(k, 5, -30, 0, () => L.phao(k, 0, 0, 0, 0.8)); len(k, -5, -30, 0, () => L.phao(k, 0, 0, 0, 0.8));
  k.flat(-52, 8, 9, 33); quan(k, -48, 6, 90, 'HẢI VÂN QUÁN'); k.on(-28, 0, -90, () => toBien(k, 'HẢI VÂN QUAN')); xeHang(k, -41, 0, 0, 2); k.path([[14, -44], [24, -44]], 2, 'stone'); len(k, 27, -34, 90, () => D.bench(k, 1)); k.path([[16, -30], [27, -31]], 2, 'stone');
  P.people(k, 'trung', [[29, 70], [-4, -26], [4, -46], [-34, -10]]); dat(k, s, [[30, 64], [24, -12], [0, -14], [16, -42]]);
}
export function bachMa(k: Kit, s: S) {
  nen(k, { suong: 0.8, z: 92, cay: [['round', 190], ['pine', 50], ['bush', 130], ['bamboo', 16]] }); k.theme = 'nui';
  nui(k, 0, -60, 56, 11, 92, 1); nui(k, 28, 6, 26, 17, 58); nui(k, -96, -60, 52, 4, 74, 0.95); nui(k, 100, -70, 50, 4, 72, 0.95); nui(k, -60, 40, 24, 4, 50);
  leo(k, [[0, 74, 1.4], [-10, 60, 6], [2, 46, 12], [14, 32, 19], [20, 20, 24.6]], { w: 3, c: 0x8f8a78 }); leo(k, [[18, -4, 26.4], [4, -8, 32], [-10, -16, 38], [-4, -30, 45], [6, -40, 51], [2, -50, 55.8]], { w: 3, c: 0x8f8a78, lan: 'go' }); k.path([[0, 118], [0, 74]], 5, 'concrete');
  // Biệt thự Pháp: một toà phục hồi, hai toà phế tích rêu phủ
  k.disc(28, 7, 14, 'stone'); len(k, 34, 0, -20, () => A.block(k, 12, 6.8, 9, { floors: 2, bays: 3, color: 0xa8a290, mat: 'stone', roof: 0x7a4a3a, roofH: 2.8, trong: { ten: 'Biệt thự cổ' } })); len(k, 40, 14, -100, () => nhaHoang(k, 9, 7, 4.4, 0x7f7d6c)); len(k, 15, 5, 60, () => nhaHoang(k, 8, 6.4, 3.8, 0x87846f));
  // Hải Vọng Đài
  k.disc(0, -60, 10, 'stone'); len(k, 0, -62, 0, () => { A.pavilion(k, 4, 6, { base: 0.8, tiers: 2 }); }); len(k, 6, -54, -30, () => A.bell(k, 1)); len(k, -7, -54, 40, () => daKhac(k, 'HẢI VỌNG ĐÀI 1.450 M', 1.4)); 
  // Ngũ Hồ dưới rừng và cầu gỗ
  for (const [x, z, r] of [[-34, 58, 8], [-44, 44, 7], [-52, 30, 6]] as const) k.pond(x, z, r, r * 0.8, false, 1.4); k.at(-39, k.ground(-39, 52), 51, 0, () => N.boulder(k, 0, 0, 1.6)); k.path([[-4, 66], [-24, 62]], 2, 'dirt'); N.boulders(k, 24, 40, 66, 0.8, 2, { a0: 290, a1: 340 }); len(k, 12, 80, -60, () => toBien(k, 'VQG BẠCH MÃ')); k.on(-16, 92, 80, () => A.house(k, 10, 6.4, { mat: 'stone', wall: 0xa8a290, roofMat: 'tile', roofC: 0x7a4a3a, porch: true }), 1, 8);
  P.people(k, 'trung', [[3, 84], [26, 12], [-4, -52], [8, 38]]); dat(k, s, [[0, 72], [26, 9], [0, -54], [-10, -18]]);
}
export function vungChua(k: Kit, s: S) {
  nen(k, { suong: 0, z: 88, cay: [['pine', 190], ['bush', 70], ['palm', 24], ['peach', 40]], r0: 24 }); k.theme = 'lich-su'; k.coast(180, 118, 20);
  nui(k, 0, -4, 26, 18, 66, 1); nui(k, -82, -20, 40, 5, 66); nui(k, 88, 10, 34, 5, 60); 
  // 103 bậc thẳng lên phần mộ hướng ra biển
  leo(k, [[0, 60, 1.4], [0, 48, 9], [0, 45, 9.2], [0, 32, 17.4], [0, 29, 17.6], [0, 14, 26]], { w: 5.4, c: 0xc2bcb0, lan: 'trang' }); k.path([[0, 118], [0, 60]], 7, 'stone'); k.disc(0, -4, 17, 'stone'); k.pave(0, 74, 34, 20, 'brick');
  len(k, 0, -4, 180, () => { for (let i = 0; i < 3; i++) k.box('stone', [0x6f6c64, 0x7c7970, 0x8a867a][i], 11 - i * 2, 0.24, 13 - i * 2, 0, i * 0.24 - 0.04, 0); k.floor(11, 13, 0.2); k.floor(9, 11, 0.44); k.floor(7, 9, 0.68); k.box('stone', 0x5f5c55, 3, 0.8, 5, 0, 0.68, -0.6); k.box('stone', 0x747067, 2.5, 0.25, 4.5, 0, 1.48, -0.6); k.box('thatch', 0x5a8a3a, 2.1, 0.14, 4.1, 0, 1.7, -0.6); k.solid(3, 5, 1.6, 0, -0.6); k.sign('ĐẠI TƯỚNG\nVÕ NGUYÊN GIÁP\n1911 – 2013', 1.9, 0.62, 0, 1.1, 1.93, { bg: '#2f2c28', fg: '#ffd86b' }); k.at(0, 0.68, 3.4, 0, () => A.incense(k, 0, 0, 0.8)); for (const e of hai) { k.at(e * 2.4, 0.68, 2.6, 0, () => { k.lathe('smooth', 0xe8e4da, [[0.12, 0], [0.24, 0.2], [0.2, 0.46], [0.28, 0.56]], 14); k.fine(() => { for (let i = 0; i < 14; i++) k.ball('smooth', [0xf0d040, 0xf4f0e8, 0xd84a5a][i % 3], 0.09, Math.sin(i * 2.4) * 0.22, 0.7 + (i % 4) * 0.09, Math.cos(i * 2.4) * 0.22, 1, 6); }); }); k.box('stone', 0x8a867a, 0.3, 0.6, 9, e * 4.3, 0.44, 0); } });
  for (const e of hai) for (let i = 0; i < 4; i++) len(k, e * 14, -14 + i * 6, 0, () => k.tree('pine', 0, 0, 1)); len(k, 14, 4, -60, () => { A.pavilion(k, 2.4, 6, { base: 0.3 }); }); 
  // Đảo Yến ngoài khơi, nhà đón tiếp
  const dy = k.rand() * 9; k.heights.push((x, z, h) => { const t = Math.hypot(x - 30, z + 168) / (34 * (1 + 0.3 * fbm(x * 0.05 + dy, 1, z * 0.05))); return t < 1 ? Math.max(h, -4 + 24 * (1 - t * t) ** 0.8) : h; }); k.on(-22, 78, 90, () => A.house(k, 11, 7, { mat: 'plaster', wall: 0xf0e2c0, roofMat: 'tile', roofC: C.tile, porch: true }), 1, 8); xeHang(k, 20, 84, 0, 3); k.path([[8, -14], [8, -26]], 3, 'stone'); len(k, 8, -20, 180, () => ghe(k, []));
  P.people(k, 'linh', [[4, 66], [3.6, 12], [-5, 6], [6, -14]]); dat(k, s, [[0, 72], [0, 30.5], [0, 4.4], [9, -17]]);
}
export function hoanhSon(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.35, z: 90, cay: [['round', 90], ['bush', 170], ['pine', 40]] }); k.theme = 'lich-su'; k.coast(90, 122);
  song(k, [[-110, -40, 54], [-46, -44, 42], [0, -46, 34], [50, -46, 30], [96, -44, 16]], 9, 74, 1.05); k.flat(0, -46, 15, 34);
  leo(k, [[0, 56, 1.4], [6, 44, 8], [0, 32, 13], [-6, 18, 19], [0, 4, 25], [2, -12, 30], [0, -30, 34]], { w: 3.6, c: 0x928d7e }); leo(k, [[0, -62, 34], [-4, -78, 26], [2, -96, 16], [0, -112, 8]], { w: 3.4, c: 0x928d7e }); duong(k, [[-128, 66, 3], [-60, 60, 2], [0, 64, 1.6], [60, 60, 2], [112, 70, 2]], 8, 1); k.path([[0, 96], [0, 56]], 4, 'stone');
  // Cửa ải 1833: vòm cuốn trên khối đá, hai vách luỹ
  len(k, 0, -46, 0, () => { L.citadelGate(k, 9.4, 4.6, 5.4, { name: 'HOÀNH SƠN QUAN', tower: 0, color: 0x5e5c56, mat: 'stone', ah: 3.6 }); }); luyDa(k, [-5, -46], [-34, -45], 2.8, 1.3); luyDa(k, [5, -46], [34, -46], 2.8, 1.3); k.disc(0, -34, 9, 'stone'); k.disc(0, -57, 7, 'stone'); for (const [x, z] of [[-9, -36], [10, -34]] as const) len(k, x, z, x * -5, () => { A.stele(k, 0, 0, 1.5, { text: x < 0 ? 'BƯỚC TỚI ĐÈO NGANG' : 'HOÀNH SƠN QUAN' }); });
  // Đền Liễu Hạnh nhỏ ven đường, cây si già, hầm đường bộ
  k.on(28, 80, 180, () => den(k, 9, 6, 'ĐỀN LIỄU HẠNH'), 1, 8); k.path([[4, 74], [24, 74]], 3, 'stone'); len(k, 13, -28, 0, () => k.tree('banyan', 0, 0, 0.7)); len(k, -14, -26, 60, () => D.bench(k, 2)); k.on(8, 84, -40, () => toBien(k, 'ĐÈO NGANG')); quan(k, -20, 76, 150, 'NƯỚC CHÈ XANH');
  k.radius = 134; P.people(k, 'trung', [[4, 82], [3, 0], [4, -32], [-10, -30]]); dat(k, s, [[0, 73], [-5, 15], [0, -38], [9, -31]]);
}
// ───────────── đồng bằng Bắc Bộ ─────────────
export function anPhu(k: Kit, s: S) {
  nen(k, { suong: 0.2, z: 94, cay: [['pine', 130], ['round', 60], ['bush', 90]], r0: 24 }); k.theme = 'den';
  song(k, [[-110, -70, 34], [-40, -62, 42], [0, -56, 46], [60, -70, 36], [120, -64, 28]], 14, 76, 1.05); nui(k, 24, 24, 15, 21, 50, 1.1);
  leo(k, [[0, 74, 1.3], [8, 60, 6], [14, 48, 12], [18, 43, 14.6]], { w: 4.4, lan: 'da' }); leo(k, [[8, 14, 15.4], [-4, 6, 21], [-8, -8, 28], [2, -20, 35], [0, -36, 45]], { w: 4, lan: 'da', c: 0x969182 }); k.path([[0, 120], [0, 74]], 7, 'stone');
  // Tượng Hưng Đạo Vương đá xanh 9,7 m và bức phù điêu đất nung dài 45 m
  k.disc(24, 24, 19, 'brick'); len(k, 26, 22, 0, () => { for (let i = 0; i < 3; i++) k.box('stone', 0xa8a496, 7 - i * 1.4, 0.6, 7 - i * 1.4, 0, i * 0.6 - 0.05, 0); k.solid(6.4, 6.4, 6); k.at(0, 1.75, 0, 0, () => A.statue(k, 9.7, { pose: 'robe', hat: 'mu', color: 0xc4ccca })); });
  for (let i = 0; i < 15; i++) { const a = -62 + i * 8.9, x = 24 + Math.sin((a * Math.PI) / 180 + Math.PI) * -18, z = 24 - Math.cos((a * Math.PI) / 180) * 18; len(k, x, z, -a, () => { k.box('brick', 0xa85a3a, 3, 2.6, 0.4, 0, -0.1, 0); k.solid(3, 0.6, 2.6); k.box('stone', 0xb8b2a4, 3.05, 0.2, 0.7, 0, 2.5, 0); k.fine(() => { for (let j = 0; j < 6; j++) k.at(-1.15 + j * 0.46, 0.45 + (j % 2) * 0.55, 0.22, (j * 31) % 40 - 20, () => k.figure('person', 'quan', 0.85, { pose: 'robe', mat: 'brick', color: 0xb86a48 } as never)); k.sheet('brick', 0xb4623e, 12, 2, (u, v) => [(u - 0.5) * 2.9, 0.12 + v * 0.3 + Math.sin(u * 19 + i) * 0.08, 0.22 + v * 0.05], [2, 1]); }); }); }
  // An Phụ Sơn Từ trên đỉnh: tam quan, sân, tiền tế và hậu cung, cây đại 700 năm
  k.disc(0, -54, 14.5, 'brick'); len(k, 0, -42, 0, () => A.tamQuan(k, 8, { name: 'AN PHỤ SƠN TỪ', tiers: 1 })); len(k, 0, -60, 0, () => den(k, 14, 8, 'AN SINH VƯƠNG')); for (const e of hai) len(k, e * 9.6, -49, 0, () => k.tree('frangipani', 0, 0, 1.5)); A.incense(k, 0, -50, 0.9); len(k, -11, -58, 60, () => D.well(k)); len(k, 12, -58, -40, () => A.pavilion(k, 2, 4, { base: 0.3, bell: true }));
  k.on(-20, 90, 90, () => D.foodCart(k, 'NƯỚC MÍA', 1)); k.path([[3, -66], [6, -72]], 3, 'stone'); xeHang(k, 16, 90, 0, 3); ghe(k, [[-4, 80, 90], [12, 34, 120]]); k.river([[-160, 128], [-60, 116], [40, 130], [150, 118]], 12);
  P.people(k, 'bac', [[3, 82], [20, 34], [3, -46], [-2, 0]]); dat(k, s, [[0, 80], [-6, -2], [0, -51], [7, -46]]);
}
export function nonNuoc(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0, z: 76, cay: [['round', 60], ['bush', 60]], r0: 40 }); k.theme = 'lich-su'; k.waterColor = 0x7a8a5a; k.xanh = -0.4;
  nui(k, 0, -34, 24, 11, 32, 0.5); k.river([[60, 170], [40, 60], [34, -10], [30, -80], [70, -170]], 24); k.river([[-170, -96], [-70, -80], [30, -80]], 26);
  leo(k, [[0, 18, 1], [-4, 9, 6.4], [-6, 6, 6.8], [4, -2, 12], [6, -5, 12.4], [-2, -14, 18.6], [-4, -17, 19], [0, -25, 24]], { w: 2.8, lan: 'da', c: 0xaaa494 }); k.pave(-14, 62, 84, 96, 'grass'); k.path([[0, 100], [0, 18]], 5, 'stone'); k.disc(0, -34, 10, 'stone');
  for (const [x, z, r, h] of [[-24, -34, 9, 20], [22, -40, 8, 21], [-14, -56, 10, 22], [10, -60, 9, 19], [-22, -10, 6, 11], [18, -10, 6, 12]] as const) N.karst(k, x, z, r, h, { veg: 0.6, notch: x > 10 });
  len(k, 0, -35, 0, () => A.pavilion(k, 3.2, 4, { base: 0.6, tiers: 2 })); len(k, -7, -29, 40, () => { A.stele(k, 0, 0, 1.6, { text: 'NGHINH PHONG CÁC' }); });
  // Vách thơ Hán Nôm khắc trên đá, bia Trương Hán Siêu
  k.on(-15, 8, 0, () => { k.sheet('rock', 0xe0d8c8, 40, 16, (u, v) => { const x = (u - 0.5) * 17, m = 6.4 * (1 - 0.35 * (2 * u - 1) ** 4); return [x, v * m - 0.4, 0.35 * fbm(x * 0.5, v * 4, 3, 3) - v * v * 2.2 - 4 * Math.abs(2 * u - 1) ** 6]; }, [17, 6]); k.solid(16, 3, 6, 0, -1.6); for (let i = 0; i < 9; i++) k.at(-6 + (i % 5) * 3, 1 + Math.floor(i / 5) * 2, 0.3 - Math.floor(i / 5) * 0.55, 0, () => { k.box('stone', 0xb8b2a2, 1.25, 1.75, 0.1, 0, 0, 0, { rx: -7 }); k.sign('詩\n山\n水', 0.6, 1.5, 0, 0.88, 0.09, { bg: '#8a8474', fg: '#2a2620', vertical: true }); }); }); k.path([[0, 22], [-16, 14]], 3, 'stone');
  k.on(16, 30, -90, () => den(k, 10, 6.4, 'ĐỀN TRƯƠNG HÁN SIÊU'), 1, 8); k.path([[0, 30], [10, 30]], 3, 'stone'); k.on(-14, 30, 90, () => { A.pedestal(k, 1.6, 1.4, { text: 'LƯƠNG VĂN TỤY' }); k.at(0, 1.4, 0, 0, () => A.statue(k, 2.6, { color: 0x8a8578 })); });
  for (let i = 0; i < 10; i++) k.on(i < 5 ? -16 : -34, 48 + (i % 5) * 6.4, 90, () => A.shop(k, 5.5, 9, { floors: 2 + (i % 3), style: 'cholon', color: [0xe8e2d2, 0xd8dcd8, 0xe6d6b4, 0xd4ccc0, 0xc8d4cc][i % 5] }), 1, 6); for (let i = 0; i < 5; i++) A.boat(k, i % 2 ? 'sampan' : 'market', 36 + (i % 2) * 5, 40 - i * 24, 5 + i * 9); k.on(34, 44, 90, () => A.truss(k, 6, 30, 5, 3.4, 0x6a7a80)); ghe(k, [[5, 40, -90], [5, 52, -90]]);
  P.people(k, 'bac', [[3, 60], [-10, 15], [3, -30]]); dat(k, s, [[0, 24], [-5, 7.4], [0, -29], [-12, 13]]);
}

// ───────────── phía nam ─────────────
export function nuiCam(k: Kit, s: S) {
  nen(k, { suong: 0.35, z: 100, cay: [['round', 110], ['bush', 130], ['palm', 30], ['banana', 14]], r0: 24 }); k.theme = 'den';
  nui(k, 0, -34, 40, 40, 92, 1.1); nui(k, -96, -80, 58, 4, 60); nui(k, 96, -80, 54, 4, 60); nui(k, 0, -128, 60, 4, 60);
  duong(k, [[0, 128, 1], [0, 94, 1.4], [22, 76, 6], [28, 60, 12], [6, 50, 18], [-24, 44, 24], [-34, 30, 30], [-20, 18, 35], [0, 12, 39.4]], 6, 1); k.path([[0, 12], [0, 0]], 6, 'stone');
  // Hồ Thủy Liêm giữa cao nguyên, chùa Vạn Linh và tượng Di Lặc soi bóng
  k.heights.push((x, z, h) => { const t = Math.hypot(x / 20, (z + 30) / 13); return h - (1 - smooth(0.82, 1.05, t)) * 1.1; }); k.sheet('glass', 0x3f7a70, 40, 12, (u, v) => { const a = -u * 6.2832; return [Math.sin(a) * 19.4 * v, 39.62, -30 + Math.cos(a) * 12.5 * v]; }, [40, 20]); k.solid(28, 17, 41, 0, -30); for (let i = 0; i < 40; i++) { const a = i * 0.157; k.box('stone', 0xb0aa9e, 3, 0.7, 0.3, Math.sin(a) * 20.4, 39.6, -30 + Math.cos(a) * 13.4, { ry: (a * 180) / Math.PI }); } k.path(Array.from({ length: 25 }, (_, i): XZ => [Math.sin(i * 0.2618) * 25, -30 + Math.cos(i * 0.2618) * 18]), 5, 'stone');
  len(k, 27, -52, -40, () => { k.cyl('stone', 0xb8b2a4, 11, 12, 3, 0, -0.6, 0, 40); k.post(0, 0, 11.6, 20); k.at(0, 2.4, 0, 0, () => X.diLac(k, 29, 0xf2efe6)); }); 
  len(k, -20, -58, 20, () => { chua(k, 18, 11, 'CHÙA VẠN LINH', { roofC: 0xa8482a, tiers: 2 }); for (const e of hai) k.at(e * 15, 0, -2, 0, () => (e > 0 ? A.stupa(k, 2.4, 7, 2.8, { n: 6, roof: 0xa8482a, color: 0xf0e4c8 }) : A.pavilion(k, 2.4, 6, { base: 0.4, bell: true, tiers: 2 }))); }); k.disc(-19, -47, 7, 'brick'); len(k, 0, 0, 0, () => A.tamQuan(k, 11, { name: 'CHÙA VẠN LINH', color: 0xf0dca0, roof: 0xa8482a }));
  k.on(20, 100, -90, () => { A.shop(k, 6, 8, { floors: 2, style: 'cholon' }); }, 1, 7); k.on(-20, 96, 90, () => D.foodCart(k, 'NƯỚC THỐT NỐT', 1)); k.on(-12, 100, 40, () => toBien(k, 'THIÊN CẤM SƠN')); for (let i = 0; i < 16; i++) { const a = -0.9 + i * 0.12; k.tree('palm', Math.sin(a) * 78, 70 + Math.cos(a) * 20, 1.1); } N.boulders(k, 40, 30, 120, 1, 4, { color: 0xe4dccb }); 
  P.people(k, 'nam', [[4, 104], [-6, -8], [10, -48], [20, -14]]); dat(k, s, [[0, 100], [-28, 38], [17, -45], [0, -11.6]]);
}
export function baDen(k: Kit, s: S) {
  nen(k, { suong: 0.45, z: 98, cay: [['round', 120], ['bush', 160], ['palm', 12], ['flame', 10]], r0: 24 }); k.theme = 'den';
  nui(k, 0, -62, 66, 24, 108, 1.05); nui(k, -20, 12, 25, 18, 56, 1.05); nui(k, 92, 20, 26, 4, 56);
  const lan = { w: 4, lan: 'da', c: 0xa8a295 } as const; leo(k, [[-8, 74, 1.4], [-16, 58, 8], [-10, 46, 14], [-20, 32, 23.6]], lan); leo(k, [[-6, 4, 25.6], [8, -2, 32], [22, -10, 40], [28, -24, 47], [14, -30, 54], [6, -38, 61], [2, -42, 65.4]], { ...lan, w: 3.4 }); k.path([[0, 124], [0, 84], [-8, 74]], 7, 'stone'); k.disc(0, 90, 15, 'brick');
  // Quần thể chùa Bà lưng núi
  k.disc(-20, 12, 17, 'brick'); len(k, -24, 2, 0, () => den(k, 13, 7.4, 'ĐIỆN BÀ', { roofC: 0xa8482a })); len(k, -35, 13, 80, () => chua(k, 12, 7.4, 'LINH SƠN TIÊN THẠCH TỰ', { roofC: 0xa8482a, tiers: 2 })); len(k, -11, 22, -110, () => A.stupa(k, 1.5, 5, 1.9, { roof: 0xa8482a })); A.incense(k, -21, 13, 1.2); len(k, -17, 26, 0, () => A.tamQuan(k, 9, { name: 'LINH SƠN', tiers: 1, color: 0xf0dca0, roof: 0xa8482a })); 
  // Tượng Phật Bà Tây Bổ Đà Sơn 72 m bằng đồng
  k.disc(0, -62, 23, 'stone'); len(k, 0, -68, 0, () => { for (let i = 0; i < 3; i++) k.cyl('stone', [0x9c978a, 0xaea89a, 0xc0baac][i], 14.6 - i * 1.4, 15 - i * 1.4, 1.3, 0, i * 1.25 - 0.3, 0, 52); k.post(0, 0, 15, 20); for (let i = 0; i < 36; i++) k.at(0, 0, 0, i * 10, () => { k.box('stone', 0xc8c2b4, 0.3, 0.9, 0.3, 0, 3.4, 11.2); k.box('stone', 0xc8c2b4, 2, 0.16, 0.24, 0, 4.2, 11.2); }); k.at(0, 3.4, 0, 0, () => A.quanAm(k, 68.6, 0x9a7a44)); });
  for (const e of hai) len(k, e * 17, -50, e * -20, () => { A.pedestal(k, 1.6, 1.2); k.at(0, 1.2, 0, 0, () => X.suTu(k, 1.7, 0xb0aa9e)); }); 
  k.on(32, 88, -70, () => gaCap(k, 'GA BÀ ĐEN'), 1, 11); cap(k, [36, 11, 78], [40, 74, -44], 6, 0x2a7ab0); len(k, 34, -54, -90, () => { k.box('stone', 0xd8d4c8, 9, 0.3, 9, 0, 0, 0); }); 
  N.boulders(k, 70, 30, 120, 1.2, 5, { color: 0xe0d6c6 }); xeMay(k, -16, 104, 90, 7); k.on(18, 108, -60, () => D.foodCart(k, 'BÁNH TRÁNG PHƠI SƯƠNG', 2)); ghe(k, [[-12, 92, 90], [14, 78, -120]]);
  P.people(k, 'nam', [[4, 96], [-16, 18], [6, -48], [-8, -48]]); dat(k, s, [[0, 94], [-22, 10], [0, -50], [14, -44]]);
}
export function chuaVungTau(k: Kit, s: S) {
  nen(k, { bio: 'sand', suong: 0, z: 92, cay: [['frangipani', 40], ['round', 50], ['bush', 110]], r0: 22 }); k.theme = 'nui'; k.xanh = 2.4; k.waterColor = 0x3a8a8a; k.coast(180, 108); k.heights.push((_x, _z, h) => h + 0.9);
  nui(k, 0, -30, 44, 18, 78, 1.05); nui(k, -74, 10, 22, 5, 50); nui(k, 74, 0, 24, 5, 50);
  const p: M[] = [[0, 66, 1.4], [-10, 54, 7], [4, 42, 14], [14, 32, 20], [4, 20, 26], [-10, 12, 32], [-2, 0, 38], [0, -10, 43.6]]; leo(k, p, { w: 3.6, lan: 'da', c: 0xb4aea0 }); k.path([[0, 122], [0, 66]], 5, 'stone'); k.disc(0, -30, 17.4, 'stone'); len(k, 0, -32, 0, () => L.chuaKito(k));
  for (let i = 1; i < p.length - 1; i++) { const e = i % 2 ? 1 : -1; len(k, p[i][0] + e * 4.2, p[i][1] + 1, -e * 70, () => { A.pedestal(k, 1.1, 1.3); k.at(0, 1.3, 0, 0, () => A.statue(k, 2, { pose: 'robe', color: 0xf0eee6, mat: 'smooth' })); }); len(k, p[i][0] - e * 4, p[i][1] - 1, 0, () => k.tree('frangipani', 0, 0, 1)); }
  k.flat(26, 16, 8, 26); leo(k, [[8, 21, 26], [20, 18, 26]], { w: 3, bac: false }); for (const x of [23, 30]) len(k, x, 12, 180, () => { k.cyl('stone', 0x8a8578, 3, 3.2, 0.5, 0, -0.1, 0, 24); L.phao(k, 0, 0, 0, 1.5, 12); }); // trận địa pháo cổ thời Pháp
  k.on(0, 74, 0, () => { for (const e of hai) k.at(e * 3.4, 0, 0, 0, () => A.pillar(k, 4.6)); k.sign('KITÔ VUA', 4, 0.8, 0, 4, 0, { bg: '#1f4a7a', fg: '#ffffff' }); }, 1, 5);
  // Bờ biển phía sau: Hòn Bà với miếu nhỏ, mũi Nghinh Phong
  const sd = k.rand() * 9; k.heights.push((x, z, h) => { const t = Math.hypot(x - 28, z + 150) / (16 * (1 + 0.3 * fbm(x * 0.08 + sd, 1, z * 0.08))); return t < 1 ? Math.max(h, -4 + 10 * (1 - t * t)) : h; }); len(k, 28, -150, 0, () => A.hall(k, 7, 5, { name: 'HÒN BÀ' })); for (let i = 0; i < 6; i++) A.boat(k, i % 2 ? 'fishing' : 'basket', -60 + i * 26, -140 - (i % 3) * 12, i * 50); N.boulders(k, 50, 60, 120, 1, 3.6, { a0: 110, a1: 250, color: 0xeadcc4 });
  quan(k, -20, 84, 90, 'NƯỚC DỪA'); xeMay(k, 8, 96, 90, 6); k.on(12, 80, -60, () => toBien(k, 'NÚI NHỎ – VŨNG TÀU')); P.people(k, 'nam', [[4, 86], [16, 30], [5, -16], [-5, -18]]); dat(k, s, [[0, 78], [17, 18.6], [0, -17], [15, -33]]);
}
export function baChong(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0, z: 78, cay: [['round', 90], ['bush', 130], ['palm', 14], ['banana', 12]], r0: 30 }); k.theme = 'nui'; nui(k, 0, -34, 9, 16, 48); nui(k, -70, -60, 24, 5, 50); nui(k, 74, -40, 20, 5, 46);
  // Ba khối granit chồng nhau, khe hở giữa các tầng
  const da = (x: number, y: number, z: number, r: number, h: number, sd: number, c: number) => k.sheet('rock', c, 40, 24, (u, v) => { const a = u * 6.2832, t = v * Math.PI, st = Math.sin(t) ** 0.72, n = 1 + 0.2 * fbm(Math.sin(a) * 1.4 + sd, Math.cos(t) * 1.5, Math.cos(a) * 1.4, 3); return [x + Math.sin(a) * st * r * n, y - Math.cos(t) * h * (1 + 0.1 * fbm(a * 0.7 + sd, 1, v * 2)), z + Math.cos(a) * st * r * 0.84 * n]; }, [18, 10]);
  len(k, 0, -36, 0, () => { da(0, 6.2, 0, 8.6, 7.4, 3, 0xe2d6c4); da(0.9, 18.6, 0.6, 7, 6, 11, 0xeee2d0); da(-0.7, 29, -0.2, 5.4, 5, 23, 0xdacdbb); k.post(0, 0, 7.6, 34); for (const [x, y, z] of [[2, 13, 2], [-2, 13, -1], [1, 24.2, 1], [-2, 24.2, -1]] as const) k.ball('rock', 0x7a7266, 1, x, y, z, 0.5, 8); });
  leo(k, [[0, 36, 1], [8, 22, 3.4], [2, 8, 6], [0, -10, 9]], { w: 3, c: 0x9a9486 }); k.path([[0, 100], [0, 36]], 4, 'dirt'); k.disc(0, -18, 7, 'stone'); duong(k, [[-130, 70, 1.4], [-50, 62, 0.8], [50, 62, 0.8], [130, 72, 1.4]], 8, 1);
  for (const [x, z, r] of [[-22, 14, 5], [22, -4, 6], [-26, -18, 4.6], [28, 20, 4]] as const) len(k, x, z, 0, () => { N.boulder(k, 0, 0, r, { sy: 0.8, color: 0xe2d6c4 }); N.boulder(k, r * 0.3, 0.4, r * 0.55, { y: r * 1.1, sy: 0.8, color: 0xeee2d0, solid: false }); }); N.boulders(k, 80, 18, 110, 0.8, 4, { color: 0xe2d6c4 });
  k.on(20, 80, 180, () => A.shop(k, 6, 8, { floors: 1, style: 'cholon' }), 1, 7); quan(k, -20, 80, 180, 'NƯỚC MÍA ĐỊNH QUÁN'); xe(k, 24, 60, 90, 0x3a6a9a); k.on(6, 46, -40, () => toBien(k, 'ĐÁ BA CHỒNG')); len(k, 8, -16, -40, () => chua(k, 8, 6, 'THIỆN CHƠN TỰ'));
  P.people(k, 'nam', [[3, 48], [4, 20], [-3, -14]]); dat(k, s, [[0, 44], [3, 11], [0, -20]]);
}
export function baRa(k: Kit, s: S) {
  nen(k, { suong: 0.3, z: 94, cay: [['round', 140], ['bamboo', 30], ['bush', 120], ['flame', 14]], r0: 24 }); k.theme = 'lich-su'; k.waterColor = 0x4a7a80; nui(k, 0, -56, 56, 12, 96, 1.05); nui(k, 22, 14, 20, 15, 50); k.river([[-170, 60], [-108, 30], [-96, -40], [-120, -110], [-90, -170]], 50);
  leo(k, [[0, 74, 1.3], [10, 60, 6], [2, 46, 11], [14, 32, 18], [18, 26, 19.6]], { w: 3.4, lan: 'da' }); leo(k, [[12, 2, 20.4], [-2, -4, 27], [-14, -14, 34], [-2, -24, 41], [8, -34, 48], [2, -46, 55.6]], { w: 3, lan: 'da' }); k.path([[0, 120], [0, 74]], 6, 'concrete');
  k.disc(22, 14, 13, 'brick'); len(k, 24, 8, 0, () => { A.pavilion(k, 3.4, 4, { stele: 'TỔ QUỐC GHI CÔNG', base: 0.6, tiers: 2 }); }); len(k, 24, 18, 0, () => A.incense(k, 0, 0, 1)); for (let i = 0; i < 8; i++) { const a = i * 0.785; len(k, 22 + Math.sin(a) * 15.5, 14 + Math.cos(a) * 15.5, 0, () => k.tree('flame', 0, 0, 0.8)); }
  // Tháp truyền hình giàn thép sơn đỏ trắng, nhà trạm
  k.disc(0, -57, 11, 'stone'); len(k, 0, -62, 0, () => { for (let i = 0; i < 16; i++) { const w = 2.5 - i * 0.14, w1 = 2.5 - (i + 1) * 0.14, y = i * 2.5, c = i % 2 ? 0xf0f0ec : 0xd84a34; for (const x of hai) for (const z of hai) k.beam('metal', c, [x * w, y, z * w], [x * w1, y + 2.5, z * w1], 0.16, 0.16); for (const e of hai) { k.beam('metal', c, [-w, y, e * w], [w1, y + 2.5, e * w1], 0.09, 0.09); k.beam('metal', c, [e * w, y, w], [e * w1, y + 2.5, -w1], 0.09, 0.09); k.box('metal', c, w1 * 2, 0.1, 0.1, 0, y + 2.45, e * w1); k.box('metal', c, 0.1, 0.1, w1 * 2, e * w1, y + 2.45, 0); } } k.cyl('metal', 0xd84a34, 0.1, 0.2, 9, 0, 40, 0, 8); k.ball('glow', 0xff3020, 0.24, 0, 49, 0, 1, 8); for (const y of [26, 33]) k.cyl('metal', 0xf4f4f0, 0.9, 0.9, 0.5, 1.4, y, 0.6, 18, { rx: 80 }); k.solid(5.4, 5.4, 20); }); len(k, -8, -56, 60, () => A.block(k, 8, 3.6, 5.4, { floors: 1, bays: 3, color: 0xe8e0c8, roof: null }));
  cap(k, [34, 9, 82], [8, 62, -50], 5, 0x2a8a5a); k.on(34, 90, -90, () => gaCap(k, 'CÁP TREO BÀ RÁ', 0x2a6a4a), 1, 11); k.on(-22, 90, 90, () => { A.block(k, 14, 3.8, 6, { floors: 1, bays: 5, color: 0xd8c48c, roof: C.tileOld, roofH: 1.8 }); k.sign('DI TÍCH NHÀ TÙ BÀ RÁ', 6, 0.7, 0, 3.1, 3.2, { bg: '#5a2a1c' }); }, 1, 9); len(k, 8, -52, -60, () => D.bench(k, 1));
  P.people(k, 'tay', [[3, 84], [18, 20], [4, -50]]); dat(k, s, [[0, 72], [20, 17], [2, -50]]);
}
export function langbiang(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.4, da: false, z: 96, cay: [['pine', 260], ['bush', 80]], r0: 24 }); k.theme = 'nui'; k.heights.push((_x, _z, h) => h + 0.6); nui(k, -8, -72, 60, 11, 88, 1); nui(k, 60, -86, 52, 4, 74, 1); nui(k, 34, 12, 26, 18, 60, 1.1); nui(k, -96, -20, 30, 4, 60);
  duong(k, [[0, 126, 1], [0, 92, 1.4], [18, 74, 6], [36, 58, 12], [52, 40, 19], [46, 24, 25]], 5.4, 1); leo(k, [[20, 6, 26], [6, 0, 31], [-8, -10, 37], [4, -24, 43], [-10, -38, 49], [-4, -52, 56], [-8, -62, 60]], { w: 2.6, c: 0x8a7458, mat: 'wood', nen: 'dirt', lan: 'go' });
  k.path([[0, 92], [0, 80]], 5, 'stone'); k.disc(0, 82, 11, 'brick'); k.on(-14, 82, 60, () => { for (let i = 0; i < 9; i++) k.box('smooth', 0xf4f2ea, 1.1, 1.9, 0.3, (i - 4) * 1.3, 0.4, 0); k.sign('LANG BIANG', 11, 1.6, 0, 1.3, 0.2, { bg: '#f4f2ea', fg: '#c8322a' }); k.solid(12, 0.5, 2.4); }, 1, 7);
  // Đồi Ra Đa: tượng chàng Lang nàng Biang, xe jeep, nhà ngắm cảnh
  k.disc(34, 12, 15, 'stone'); len(k, 30, 6, 0, () => { A.pedestal(k, 3.4, 1.4, { text: 'CHÀNG LANG – NÀNG BIANG' }); k.at(-0.8, 1.4, 0, 12, () => A.statue(k, 3.2, { color: 0x8a7a62 })); k.at(0.8, 1.4, 0.2, -14, () => k.figure('person', 'nu', 2.9, { mat: 'stone', color: 0x948468 } as never)); k.post(0, 0, 2, 4); }); len(k, 44, 2, -50, () => { A.pavilion(k, 3, 8, { base: 0.4 }); }); for (let i = 0; i < 3; i++) xe(k, 34 + i * 4, 24, 0, [0x4a5a34, 0x5a6a3a, 0x3f5030][i]); len(k, 22, 16, 80, () => D.foodCart(k, 'NGÔ NƯỚNG', 1)); for (let i = 0; i < 4; i++) len(k, 26 + i * 3, 0, 0, () => k.at(0, 0, 0, 0, () => D.potted(k, i)));
  k.disc(-8, -71, 9, 'dirt'); len(k, -8, -73, 0, () => daKhac(k, 'LANGBIANG 2.167 M', 1.5)); len(k, -13, -66, 60, () => D.bench(k, 1));
  // Buôn người Lạch: nhà sàn, sân cồng chiêng
  for (const [x, z, r] of [[-30, 100, 90], [-36, 84, 80], [24, 104, -90], [34, 90, -80]] as const) k.on(x, z, r, () => A.house(k, 13, 6.4, { roofMat: 'thatch', roofC: 0x9a8a5c, mat: 'wood', wall: 0x7a5a3c, stilts: 1.2 }), 1, 8); k.on(14, 96, 0, () => { A.cayNeu(k, 0, 0, 9); k.lamp(0, 0.6, 2, 0xff8a3c, 1.4); k.fine(() => { for (let i = 0; i < 7; i++) k.cyl('wood', 0x5a3a24, 0.07, 0.08, 1.4, Math.sin(i) * 0.4, -0.2, 2 + Math.cos(i) * 0.4, 6, { rx: 60, ry: i * 51 }); }); });
  P.people(k, 'tay', [[4, 88], [34, 16], [-6, -64], [10, 92]]); dat(k, s, [[-4, 85], [31, 12.4], [-8, -67]]);
}
export function ngaBaDongDuong(k: Kit, s: S) {
  nen(k, { bio: 'grass', suong: 0.25, da: false, z: 86, cay: [['round', 120], ['bush', 110], ['bamboo', 24], ['pine', 30]], r0: 24 }); k.theme = 'nui'; nui(k, 0, -34, 26, 17, 74, 1.1); for (const [x, z, y] of [[-90, -60, 34], [90, -70, 38], [0, -128, 36], [80, 40, 18]] as const) nui(k, x, z, y, 4, 64);
  leo(k, [[0, 56, 1.2], [0, 42, 7.4], [0, 38, 7.8], [0, 24, 14.6], [0, 20, 15], [0, 4, 23], [0, -14, 26]], { w: 5, c: 0xc2bcb0, lan: 'sat' }); k.path([[0, 118], [0, 56]], 6, 'concrete'); k.disc(0, 72, 12, 'stone');
  k.disc(0, -34, 16, 'stone'); len(k, 0, -34, 0, () => { mocBa(k, 2, ['VIỆT NAM', 'LÀO', 'CAMPUCHIA']); for (let i = 0; i < 18; i++) k.at(0, 0, 0, i * 20 + 10, () => { if (i === 0 || i === 17) return; k.box('metal', 0xb4b8ba, 0.08, 1, 0.08, 0, 0, 13); k.box('metal', 0xb4b8ba, 4.5, 0.07, 0.07, 0, 0.98, 13); k.box('metal', 0xb4b8ba, 4.5, 0.05, 0.05, 0, 0.5, 13); }); });
  k.on(24, 78, -80, () => { A.block(k, 14, 4, 8, { floors: 1, bays: 5, color: 0xe8d8a0, roof: C.tile, roofH: 2.2 }); k.sign('TRẠM BIÊN PHÒNG BỜ Y', 6, 0.7, 0, 3.2, 4.2, { bg: '#1f5a34', fg: '#ffffff' }); }, 1, 9); k.on(-12, 76, 0, () => A.flagpole(k, 0, 0, 12, 3)); k.on(-26, 84, 90, () => A.nhaRong(k, 10, 6, 11), 1, 9); k.on(9, 62, -40, () => toBien(k, 'CỘT MỐC BA BIÊN')); xeHang(k, 12, 92, 0, 2); len(k, 11, -26, -120, () => D.bench(k, 1)); len(k, -11, -26, 120, () => D.bench(k, 2));
  P.people(k, 'tay', [[4, 70], [3, -20], [-8, -26]]); dat(k, s, [[0, 66], [0, 22], [0, -26], [9, -38]]);
}
export { nhaMong, kieng, ghe, nen, song, nui, leo, duong, len, gan, den, chua, daKhac, quan, cap, gaCap, nhaHoang, luyDa, toBien, mocBa, type M, type P3 };
