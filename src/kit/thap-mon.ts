import * as THREE from 'three';
import { fbm, smooth } from '../core/random.ts';
import type { Kit } from './kit.ts';
import * as N from './noi.ts';

/**
 * Tháp Chăm đã mòn: mặt tường dựng theo từng hàng gạch, độ nhô của mỗi hàng lấy từ biên dạng kiến trúc
 * (chân đế giật cấp, trụ ốp, cửa giả mũi giáo, diềm nhiều gờ) trừ đi phần phong hoá, nên các gờ sứt và khuyết như gạch rơi thật.
 * Tỉ lệ đo trên ảnh mặt bên tháp C1: thân cao xấp xỉ bề ngang, tầng trên rộng chừng nửa thân và cao một phần ba thân. Là phỏng dựng, không phải bản đo vẽ.
 */
type XY = [number, number];
const hai = [-1, 1] as const, bon = [0, 90, 180, 270] as const;

/** Biên dạng nhô ra (đơn vị: bề ngang tháp) tại vị trí ngang `u` ∈ [−1, 1] và cao `v` ∈ [0, 1]. */
function nho(u: number, v: number, goc: boolean): number {
  const a = Math.abs(u), chan = v < 0.13 ? 0.075 - Math.floor(v / 0.033) * 0.018 : 0, diem = v > 0.8 ? Math.min(3, Math.floor((v - 0.8) / 0.036)) * 0.022 - (v > 0.945 ? (v - 0.945) * 1.1 : 0) : 0;
  if (goc) return Math.max(chan, diem, 0.03);
  let d = 0; if (v < 0.86) for (const [p, q] of [[0.82, 1], [0.58, 0.72], [0.36, 0.46]] as const) if (a > p && a < q) d = 0.034 - (a > p + (q - p) * 0.4 && a < p + (q - p) * 0.6 ? 0.016 : 0);
  if (v > 0.13 && v < 0.8 && Math.abs(a - 0.52) < 0.04) d = -0.018;
  // cửa giả: hai trụ nhỏ, hốc sâu và vòm mũi giáo hai lớp
  const g = v < 0.56 ? 0.27 : 0.27 * Math.max(0, 1 - (v - 0.56) / 0.26); if (a < g) { d = 0.105; const g2 = v < 0.5 ? 0.13 : 0.13 * Math.max(0, 1 - (v - 0.5) / 0.14); if (v > 0.1 && a < g2) d = 0.03; else if (v > 0.56 && a < g * 0.72) d = 0.075; }
  return Math.max(d, chan * (a < 0.3 ? 1.5 : 1), diem);
}
interface Vo { w: number; d: number; h: number; mon: number; seed: number; /** Cửa thật ở mặt trước: bề rộng, cao. */ cua?: XY; mau: number; o?: number }
/** Vỏ tường bốn mặt, đáy ở y = 0. */
function vo(k: Kit, c: Vo) {
  const W = c.w, nuT = c.o ?? 0.17, hang = Math.max(6, Math.round(c.h / 0.165)), base = new THREE.Color(1, 1, 1);
  const mon = (x: number, y: number, z: number, e: number) => { const n = fbm(x * 0.55 + c.seed, y * 0.6, z * 0.55, 3), m = fbm(x * 2.3 + c.seed, y * 3.1, z * 2.3, 2), rung = Math.max(0, n - 0.12 + e) * 0.16; return (rung + Math.abs(m) * 0.028 + (m > 0.42 ? 0.03 : 0)) * c.mon * W; };
  for (const r of bon) k.at(0, 0, 0, r, () => {
    const a = (r % 180 ? c.d : c.w) / 2, b = (r % 180 ? c.w : c.d) / 2, nu = Math.max(8, Math.round((a * 2) / nuT)), rad = (r * Math.PI) / 180, cs = Math.cos(rad), sn = Math.sin(rad), pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
    const wr = (x: number, z: number): XY => [x * cs + z * sn, -x * sn + z * cs];
    for (let j = 0; j < hang; j++) { const v = (j + 0.5) / hang, y = v * c.h, dc = (gx: number) => { const [X, Z] = wr(gx * a, b); return Math.max(-0.13 * W * c.mon, nho(1, v, true) * W - mon(X, y, Z, 0.1 + v * 0.12)); }, dT = dc(-1), dP = dc(1);
      for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 - 1, [X, Z] = wr(u * a, b), dg = u < 0 ? dT : dP, t = smooth(0.9, 1, Math.abs(u)), dm = Math.max(0.004 * W, nho(u, v, false) * W - mon(X, y, Z, 0)), d = dm * (1 - t) + dg * t, x = u * (a + dg), lo = nho(u, v, false) < 0.02 ? 0.78 : 1, q = (0.74 + 0.5 * (fbm(X * 5 + 3, j * 1.7, Z * 5, 2) * 0.5 + 0.5)) * lo * (0.86 + 0.14 * Math.min(1, v * 5)), am = smooth(0.1, 0.45, fbm(X * 0.4 + 9, y * 0.5, Z * 0.4, 2));
        for (const e of [j / hang, (j + 1) / hang]) { pos.push(x, e * c.h, b + d); uv.push(x, e * c.h); base.setRGB(q * (1 - am * 0.2), q * (1 - am * 0.06), q * (1 - am * 0.1)); col.push(base.r, base.g, base.b); } } }
    const at = (j: number, i: number, e: number) => (j * (nu + 1) + i) * 2 + e, ho = (i: number, j: number) => { if (r || !c.cua) return false; const x = (((i + 0.5) / nu) * 2 - 1) * a, y = ((j + 0.5) / hang) * c.h, [cw, ch] = c.cua; return Math.abs(x) < (y < ch * 0.8 ? cw / 2 : (cw / 2) * Math.max(0, (ch * 1.12 - y) / (ch * 0.32))) + 0.02; };
    for (let j = 0; j < hang; j++) for (let i = 0; i < nu; i++) { if (!ho(i, j)) idx.push(at(j, i, 0), at(j, i + 1, 0), at(j, i, 1), at(j, i + 1, 0), at(j, i + 1, 1), at(j, i, 1)); if (j < hang - 1 && !(ho(i, j) && ho(i, j + 1))) idx.push(at(j, i, 1), at(j, i + 1, 1), at(j + 1, i, 0), at(j, i + 1, 1), at(j + 1, i + 1, 0), at(j + 1, i, 0)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); // bỏ tam giác bẹp (hai hàng gạch bằng mặt nhau): pháp tuyến của chúng bằng 0, vẽ ra đốm trắng
    const P = (i: number, o: number) => pos[i * 3 + o], ok: number[] = []; for (let i = 0; i < idx.length; i += 3) { const [p, q, s] = [idx[i], idx[i + 1], idx[i + 2]], A = [0, 1, 2].map((o) => P(q, o) - P(p, o)), B = [0, 1, 2].map((o) => P(s, o) - P(p, o)); if (Math.hypot(A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]) > 1e-4) ok.push(p, q, s); }
    g.setIndex(ok); const f = g.toNonIndexed(); f.computeVertexNormals(); f.userData.uv = true; k.add('cham', c.mau, f);
  });
}
/** Mặt trên gồ ghề đầy đất và gạch vụn, cỏ bụi bám ở mép. */
function nocDat(k: Kit, w: number, d: number, y: number, seed: number, cay: number) {
  k.sheet('cham', 0x6f5a44, 14, 14, (u, v) => { const x = (u - 0.5) * w, z = (0.5 - v) * d, e = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2; return [x, y + (1 - e) * w * 0.07 + fbm(x * 0.9 + seed, 2, z * 0.9, 2) * 0.16, z]; }, [w, d]);
  for (let i = 0; i < cay; i++) { const q = Math.floor(k.rand() * 4), a = (k.rand() - 0.5) * 0.92, e = 0.47 - k.rand() * 0.1, x = (q % 2 ? (q - 2) * e : a) * w, z = (q % 2 ? a : (q - 1) * e) * d, s = 0.34 + k.rand() * 0.5, p = k.world(x, y, z); k.plants.push({ kind: 'bush', x: p[0], y: p[1] - 0.12, z: p[2], s, r: i * 2.1, tint: k.rand() }); }
}
/** Tháp thờ (kalan) đã mòn, cửa thật quay về +z, vào được bên trong. `h` là chiều cao cả tháp tính từ mặt đất. */
export function kalanMon(k: Kit, w: number, h: number, o: { l?: number; mon?: number; tang?: boolean; mau?: number; seed?: number } = {}) {
  const l = o.l ?? 1, c = o.mau ?? 0x977768, mon = o.mon ?? 1, seed = o.seed ?? Math.floor(k.rand() * 90), B = 0.9, body = (h - B) * (o.tang === false ? 0.94 : 0.72), d = w * l, t = w * 0.21, cw = Math.max(1.25, w * 0.2), ch = Math.max(2.1, body * 0.4), z0 = d / 2 - t / 2;
  // nền đế và vụn gạch quanh chân
  k.at(0, -0.35, 0, 0, () => vo(k, { w: w * 1.2, d: d * 1.2, h: B + 0.35, mon: mon * 0.9, seed: seed + 3, mau: 0x8a6a58, o: 0.24 })); k.box('cham', 0x80604e, w * 1.21, 0.05, d * 1.21, 0, B - 0.05, 0); k.floor(w * 1.21, d * 1.21, B); k.solid(w * 1.24, d * 1.24, 0.5, 0, 0, 0.1);
  k.at(0, B, 0, 0, () => {
    const mui: XY[] = [[-cw / 2, 0.003], [cw / 2, 0.003], [cw / 2, ch * 0.8], [0, ch * 1.12], [-cw / 2, ch * 0.8]];
    const tuong = (W: number, H: number, dd: number, z: number) => { k.slab('cham', c, [[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]], dd, 0, 0, z, [mui]); for (const s of hai) k.solid((W - cw) / 2, dd, H, s * (cw / 2 + (W - cw) / 4), z); k.solid(cw, dd, H - ch, 0, z, ch); };
    tuong(w, body, t, z0); k.box('cham', c, w, body, t, 0, 0, -z0); k.solid(w, t, body, 0, -z0); for (const s of hai) { k.box('cham', c, t, body, d - 2 * t, s * (w / 2 - t / 2), 0, 0); k.solid(t, d - 2 * t, body, s * (w / 2 - t / 2), 0); } k.solid(w, d, h - B - body, 0, 0, body);
    N.longThapCham(k, w - 2 * t, d - 2 * t, body * 0.94); vo(k, { w, d, h: body, mon, seed, cua: [cw, ch], mau: c });
    // tiền sảnh đã sập một phần: chỉ còn hai vách và trụ cửa đá
    const sl = w * 0.36, sw = cw + 1.5, sh = body * 0.5; for (const s of hai) { k.at((s * (sw + cw)) / 4, 0, d / 2 + sl / 2, 0, () => vo(k, { w: (sw - cw) / 2, d: sl, h: sh * (s > 0 ? 0.72 : 1), mon: 0.5, seed: seed + 7 + s, mau: c, o: 0.2 })); k.at((s * (sw + cw)) / 4, 0, d / 2 + sl / 2, 0, () => { k.solid((sw - cw) / 2, sl, sh); nocDat(k, (sw - cw) / 2, sl, sh * (s > 0 ? 0.72 : 1) - 0.08, seed, 2); }); k.box('stone', 0x9d9280, 0.28, ch * 0.86, 0.34, s * (cw / 2 + 0.1), 0, d / 2 + 0.12); }
    k.box('stone', 0x9d9280, cw + 0.9, 0.3, 0.4, 0, ch * 0.86, d / 2 + 0.12); k.floor(sw, sl, 0, 0, 0, d / 2 + sl / 2);
    // hình người chắp tay bằng gạch trong cửa giả ba mặt kín
    for (const r of [90, 180, 270]) k.at(0, 0, 0, r, () => k.at(0, body * 0.12, (r % 180 ? w : d) / 2 + w * 0.05, 0, () => k.figure('person', 'phat', body * 0.31, { pose: 'hold', mat: 'stone', color: 0x9a7560 })));
    k.at(0, body, 0, 0, () => { nocDat(k, w * 1.1, d * 1.1, -0.12, seed, 30); if (o.tang === false) return; const s = 0.5, H = h - B - body; k.at(0, w * 0.03, 0, 0, () => { vo(k, { w: w * s, d: d * s, h: H, mon: mon * 1.1, seed: seed + 11, mau: c, o: 0.14 }); nocDat(k, w * s, d * s, H - 0.06, seed + 5, 6); }); });
  });
  k.at(0, 0, 0, 0, () => k.stairs(Math.max(1.5, cw + 0.5), B, d / 2 + w * 0.36, 0, 0x8d6c5a, 'cham'));
  k.fine(() => { for (let i = 0; i < 46; i++) { const a = k.rand() * 6.28, R = w * (0.72 + k.rand() * 0.3); if (Math.cos(a) > 0.75) continue; k.box('cham', i % 3 ? 0x8f6b58 : 0x75594a, 0.3, 0.09, 0.17, Math.sin(a) * R, -0.02, Math.cos(a) * R * l, { ry: k.rand() * 180, rz: k.rand() * 24 }); } });
}
/** Tường gạch cổ đã sụt: mép trên lượn theo chỗ sập, mặt tường so le từng viên. Đặt dọc trục x, dày `t`. */
export function tuongSut(k: Kit, len: number, h: number, t = 0.9, o: { seed?: number; mau?: number; cao?: number } = {}) {
  const n = Math.max(2, Math.round(len / 0.42)), q = len / n, s = o.seed ?? k.rand() * 90, m = [o.mau ?? 0x917465, 0x8b6f60, 0x967969, 0x86695b]; k.solid(len, t, h);
  for (let i = 0; i < n; i++) { const x = (i + 0.5 - n / 2) * q, f = fbm(i * 0.17 + s, 4, s, 3), H = Math.max(0.3, Math.round((h * (0.78 + f * 0.75)) / 0.11) * 0.11), lech = fbm(i * 0.9 + s, 9, 1, 2) * 0.05; k.box('cham', m[(i * 7 + 3) % 4], q + 0.004, H, t * (0.93 + lech), x, 0, lech * 0.4); k.box('cham', m[(i * 5) % 4], q * 0.9, 0.11, t * (0.5 + ((i * 13) % 5) * 0.09), x, H, (((i * 11) % 5) - 2) * 0.05);
    k.fine(() => { for (let j = 0; j < 5; j++) { const Y = 0.11 * Math.floor(((i * 17 + j * 29) % 100) / 100 * (H / 0.11)); for (const e of hai) if ((i + j + (e > 0 ? 1 : 0)) % 2) k.box('cham', m[(i + j) % 4], 0.3, 0.1, 0.07, x + (((i * 3 + j * 5) % 7) / 7 - 0.5) * q * 0.4, Y, (e * t) / 2 + 0.02 * e); } });
    if ((i * 7) % 11 === 0) { const p = k.world(x, H, 0); k.plants.push({ kind: 'bush', x: p[0], y: p[1] - 0.1, z: p[2], s: 0.25 + ((i * 3) % 5) * 0.06, r: i, tint: k.rand() }); } }
}
