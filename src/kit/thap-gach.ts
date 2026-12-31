import * as THREE from 'three';
import { fbm, smooth } from '../core/random.ts';
import { coDai } from './arch.ts';
import type { Kit } from './kit.ts';
import * as N from './noi.ts';

/**
 * Bộ dựng tháp gạch theo hồ sơ riêng của từng tháp. Mỗi tầng là một vỏ tường xây từng hàng gạch: độ nhô của hàng lấy từ biên dạng
 * (trụ ốp, rãnh, chân đế, diềm, cửa giả) trừ đi phần phong hoá. Các hồ sơ ở `ho-so-thap.ts`; tệp này chỉ chứa mô-đun dùng chung.
 */
type XY = [number, number];
const hai = [-1, 1] as const, bon = [0, 90, 180, 270] as const;

/** Cửa giả: khoang nhô giữa mặt tường, trên có các lớp vòm chồng nhau. Bề ngang tính theo nửa mặt tường, bề sâu theo bề ngang tháp. */
export interface CuaGia { g: number; sau: number; v0: number; v1: number; lop: number; /** giao: mũi giáo; mui: vòm nhiều mũi tròn; tron: vòm cung */ kieu: 'giao' | 'mui' | 'tron'; /** Có hình người chắp tay trong hốc. */ nguoi?: boolean }
export interface Tang {
  /** Trụ ốp: từ, tới (theo nửa mặt tường), độ nhô. */ tru: [number, number, number][];
  /** Rãnh dọc giữa mỗi trụ. */ ranh?: number;
  /** Chân tường và diềm: chiếm bao nhiêu chiều cao, mấy bậc, nhô bao nhiêu. */ chan: [number, number, number]; diem: [number, number, number];
  /** Góc bẻ giật cấp: trong phạm vi |u| thì nhô thêm. */ bac?: XY[]; cua?: CuaGia; /** Băng gờ ngang chạy quanh (mái cong Bình Định). */ bang?: [number, number];
}
export interface Mau { /** Gạch chính. */ g: number; /** Gạch vá của lần tu bổ. */ va?: number; /** Mức vá 0–1. */ mucVa?: number; /** Vệt nước đen dưới diềm. */ den?: number; /** Địa y xám. */ diaY?: number; /** Rêu ở chân và mặt gờ. */ reu?: number; /** Đá sa thạch ở chân và diềm: phần chiều cao. */ da?: [number, number]; }

const vom = (c: CuaGia, i: number, v: number) => { // nửa bề ngang của lớp vòm thứ i tại cao v
  const f = 1 - i * (0.42 / Math.max(1, c.lop - 1 || 1)), g = c.g * f, v1 = c.v0 + (c.v1 - c.v0) * (1 - i * 0.13), t = (v - c.v0) / (v1 - c.v0);
  if (t < 0) return g; if (t > 1) return 0;
  return c.kieu === 'giao' ? g * 1.14 * (1 - t) ** 0.82 * (1 + 0.62 * t) : c.kieu === 'mui' ? g * 1.16 * Math.sqrt(1 - t * t) * (0.93 + 0.1 * Math.abs(Math.sin(t * 11))) : g * 1.08 * Math.sqrt(1 - t * t);
};
/** Độ nhô (theo bề ngang tháp) tại u ∈ [−1, 1], v ∈ [0, 1]. */
function nho(t: Tang, u: number, v: number, that = false): number {
  const a = Math.abs(u), [ch, cn, cd] = t.chan, [dh, dn, dd] = t.diem; let nen = 0; for (const [b, d] of t.bac ?? []) if (a < b) nen += d;
  const chan = v < ch ? cd * (1 - Math.floor((v / ch) * cn) / cn) : 0, w = (v - 1 + dh) / dh, diem = w > 0 ? dd * Math.min(1, (Math.floor(w * (dn + 0.6)) + 1) / dn) * (w > 0.93 ? 0.82 : 1) : 0;
  let d = 0; if (v < 1 - dh * 0.9) for (const [p, q, s] of t.tru) if (a >= p && a <= q) d = t.ranh && a > p + (q - p) * 0.36 && a < p + (q - p) * 0.64 && v > ch ? s - t.ranh : s;
  if (t.bang && v > ch && w <= 0) { const f = (v * t.bang[0]) % 1; d += f > 0.55 ? t.bang[1] : 0; }
  const c = t.cua; if (c) for (let i = 0; i < c.lop; i++) { if (a >= vom(c, i, v)) break; d = c.sau * (0.5 + 0.5 * ((i + 1) / c.lop)); if (i === c.lop - 1 && !that) { const g = c.g * 0.36, top = c.v0 * 0.96; if (a < g && v > ch * 0.7 && v < top) d = a < g * 0.1 ? c.sau * 0.5 : c.sau * 0.36; else if (v < c.v0 && a > g * 1.25 && a < c.g * 0.58) d += 0.008; } }
  return nen + Math.max(d, chan, diem);
}
interface Vo { w: number; d: number; h: number; ta: Tang; mon: number; seed: number; mau: Mau; /** Cửa thật: rộng, cao; ở mặt trước, hoặc cả trước và sau. */ cua?: XY; thong?: boolean; /** Bề ngang theo chiều cao (mái cong). */ thu?: (v: number) => number; o?: number; hang?: number; /** Chỉ dựng các mặt này. */ mat?: readonly number[]; /** Mép trên sụt: phần chiều cao còn lại theo vị trí ngang. */ sut?: (x: number, z: number) => number }
/** Màu gạch dưới nắng gắt ngả đỏ hơn trong ảnh nên hạ bớt độ rực. */
const nhat = (h: number) => { const c = new THREE.Color(h), y = c.r * 0.3 + c.g * 0.55 + c.b * 0.15; return c.setRGB((c.r + (y - c.r) * 0.3) * 1.22, (c.g + (y - c.g) * 0.3) * 1.29, (c.b + (y - c.b) * 0.3) * 1.18); };
const lin = (h: number) => { const c = nhat(h); return [c.r, c.g, c.b]; };
const DIA = lin(0x9b978a), REU = lin(0x5c6638), DA = lin(0xa89a82);
/** Vỏ tường bốn mặt, đáy ở y = 0. Cột đỉnh đặt đúng ở mép trụ ốp và mép cửa nên cạnh đứng sắc dù lưới thưa. */
function vo(k: Kit, c: Vo) {
  const W = c.w, nuT = c.o ?? 0.24, hang = Math.max(5, Math.round(c.h / (c.hang ?? 0.17))), ta = c.ta, G = lin(c.mau.g), Va = lin(c.mau.va ?? c.mau.g), m = c.mau, th = c.thu ?? (() => 1);
  const mep = new Set<number>(); for (const [p, q] of ta.tru) { mep.add(p); if (q < 1) mep.add(q); if (ta.ranh) { mep.add(p + (q - p) * 0.36); mep.add(p + (q - p) * 0.64); } } for (const [b] of ta.bac ?? []) mep.add(b); if (ta.cua) { for (let i = 0; i < ta.cua.lop; i++) mep.add(vom(ta.cua, i, 0)); mep.add(ta.cua.g * 0.36); }
  const va = (x: number, y: number, z: number) => smooth(0.02, 0.1, fbm(x * 0.33 + c.seed * 2, y * 0.45, z * 0.33 + 5, 3) - 0.3 + (m.mucVa ?? 0) * 0.6 - y / c.h * 0.12) * (m.mucVa ? 1 : 0);
  const mon = (x: number, y: number, z: number, e: number) => { const n = fbm(x * 0.5 + c.seed, y * 0.55, z * 0.5, 3), q = fbm(x * 2.6 + c.seed, y * 3.4, z * 2.6, 2), d = (Math.max(0, n - 0.14 + e) * 0.17 + (q > 0.2 ? (q - 0.2) * 0.07 : 0)) * c.mon * (1 - va(x, y, z)); return d < 0.004 ? 0 : d * W; };
  for (const r of c.mat ?? bon) k.at(0, 0, 0, r, () => {
    const a0 = (r % 180 ? c.d : c.w) / 2, b0 = (r % 180 ? c.w : c.d) / 2, n0 = Math.max(6, Math.round((a0 * 2) / nuT)), rad = (r * Math.PI) / 180, cs = Math.cos(rad), sn = Math.sin(rad), us: number[] = [];
    for (let i = 0; i <= n0; i++) us.push((i / n0) * 2 - 1); for (const e of mep) if (e > 0.01 && e < 0.995) for (const s of hai) us.push(s * (e - 0.004), s * (e + 0.004)); us.sort((x, y) => x - y); const U = us.filter((x, i) => !i || x - us[i - 1] > 0.002), nu = U.length - 1;
    const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [], wr = (x: number, z: number): XY => [x * cs + z * sn, -x * sn + z * cs];
    for (let j = 0; j < hang; j++) {
      const v = (j + 0.5) / hang, y = v * c.h, s = th(v), a = a0 * s, b = b0 * s, goc = (e: number) => { const [X, Z] = wr(e * a, b); return Math.max(-0.1 * W * Math.min(1, c.mon), nho(ta, 1, v) * W - mon(X, y, Z, 0.09 + v * 0.1)); }, dT = goc(-1), dP = goc(1);
      for (let i = 0; i <= nu; i++) {
        const u = U[i], [X, Z] = wr(u * a, b), n = nho(ta, u, v, !!c.cua && (!r || (c.thong === true && r === 180))) * W, dm = Math.max(0.004 * W, n - mon(X, y, Z, v > 0.86 ? 0.05 : 0)), t = smooth(0.93, 1, Math.abs(u)), d = dm * (1 - t) + (u < 0 ? dT : dP) * t, x = u * (a + d);
        // màu từng viên, vệt nước, địa y, rêu, mảng gạch vá
        const hat = fbm(X * 4.7 + 3, j * 1.7, Z * 4.7, 2), w = va(X, y, Z), lom = n - dm > 0.012 * W ? 0.86 : 1, dv = v > 0.9 ? 0.3 : v, chay = (m.den ?? 0.5) * smooth(0.02, 0.42, fbm(X * 1.5 + c.seed, y * 0.1, Z * 1.5, 3) + dv * 0.22) * (1 - w * 0.7), dy = (m.diaY ?? 0.3) * smooth(0.05, 0.34, fbm(X * 0.8 + 11, y * 0.7, Z * 0.8 + c.seed, 3) + v * 0.1), re = (m.reu ?? 0.3) * smooth(0.1, 0.4, fbm(X * 0.6 + 31, y * 0.9, Z * 0.6, 2) + (v < 0.2 ? 0.25 - v : 0) + (v > 0.93 ? 0.2 : 0)), q = (0.86 + 0.44 * hat) * lom * (1 - chay * 0.55) * (0.6 + 0.4 * smooth(-0.004, 0.05, n / W)) * (v > 1 - ta.diem[0] || v < ta.chan[0] ? 1.05 : 1.08), da = m.da && (v < m.da[0] || v > 1 - m.da[1]) ? 1 : 0;
        const C = [0, 1, 2].map((o) => { let z = G[o] * (1 - w) + Va[o] * w; if (da) z = DA[o]; z *= q * (o === 0 ? 1 + hat * 0.12 : o === 2 ? 1 - hat * 0.16 : 1); z += (DIA[o] * (0.8 + hat * 0.3) - z) * dy * 0.75; return z + (REU[o] * 0.8 - z) * re * 0.6; });
        for (const e of [j / hang, (j + 1) / hang]) { pos.push(x, e * c.h, b + d); uv.push(x, e * c.h); col.push(...C); }
      }
    }
    const at = (j: number, i: number, e: number) => (j * (nu + 1) + i) * 2 + e, ho = (i: number, j: number) => { const x = ((U[i] + U[i + 1]) / 2) * a0, y = ((j + 0.5) / hang) * c.h; if (c.sut) { const [X, Z] = wr(x, b0); if (y > c.sut(X, Z) * c.h) return true; } if (!c.cua || (r && !(c.thong && r === 180))) return false; const [cw, chh] = c.cua; return Math.abs(x) < (y < chh * 0.8 ? cw / 2 : (cw / 2) * Math.max(0, (chh * 1.12 - y) / (chh * 0.32))) + 0.02; };
    for (let j = 0; j < hang; j++) for (let i = 0; i < nu; i++) { if (!ho(i, j)) idx.push(at(j, i, 0), at(j, i + 1, 0), at(j, i, 1), at(j, i + 1, 0), at(j, i + 1, 1), at(j, i, 1)); if (j < hang - 1 && !(ho(i, j) && ho(i, j + 1))) idx.push(at(j, i, 1), at(j, i + 1, 1), at(j + 1, i, 0), at(j, i + 1, 1), at(j + 1, i + 1, 0), at(j + 1, i, 0)); }
    luoi(k, pos, uv, col, idx);
  });
}
/** Ghi lưới vào vật liệu gạch; bỏ tam giác bẹp vì pháp tuyến bằng 0 vẽ ra đốm trắng. */
function luoi(k: Kit, pos: number[], uv: number[], col: number[], idx: number[]) {
  const ok: number[] = []; for (let i = 0; i < idx.length; i += 3) { const p = idx[i] * 3, q = idx[i + 1] * 3, s = idx[i + 2] * 3, ax = pos[q] - pos[p], ay = pos[q + 1] - pos[p + 1], az = pos[q + 2] - pos[p + 2], bx = pos[s] - pos[p], by = pos[s + 1] - pos[p + 1], bz = pos[s + 2] - pos[p + 2]; if (Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) > 1.5e-4) ok.push(idx[i], idx[i + 1], idx[i + 2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ok); const f = g.toNonIndexed(); f.computeVertexNormals(); f.userData.uv = true; k.add('cham', 0xffffff, f);
}
/** Khối tròn xoay có tiết diện từ tròn (mu = 2) tới gần vuông (mu lớn): chóp đá, tháp góc, mái búp. `r(v)` là bán kính. */
function bup(k: Kit, c: { h: number; r: (v: number) => number; mu: number; nq: number; hang: number; mau: Mau; seed: number; mon?: number; /** Hàng đá sa thạch theo cao. */ da?: (v: number) => boolean; canh?: number }) {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [], G = lin(c.mau.g), n = c.hang, q = c.nq;
  for (let j = 0; j < n; j++) { const v = (j + 0.5) / n, R = c.r(v), da = c.da?.(v); for (let i = 0; i <= q; i++) { const a = (i / q) * 6.2832, s = Math.sin(a), o = Math.cos(a), f = R / (Math.abs(s) ** c.mu + Math.abs(o) ** c.mu) ** (1 / c.mu), y = v * c.h, X = s * f, Z = o * f, m = Math.max(0, fbm(X * 0.7 + c.seed, y * 0.8, Z * 0.7, 3) - 0.1) * 0.24 * (c.mon ?? 0) * R, ca = c.canh ? (Math.abs(Math.sin(a * c.canh)) > 0.86 ? -0.045 : 0) * R : 0, x = s * (f - m + ca), z = o * (f - m + ca), hat = fbm(X * 4.7, j * 1.7, Z * 4.7, 2), ch = (c.mau.den ?? 0.5) * smooth(0, 0.4, fbm(X * 1.5 + c.seed, y * 0.12, Z * 1.5, 3) + 0.1), dy = (c.mau.diaY ?? 0.3) * smooth(0.02, 0.3, fbm(X * 0.9 + 7, y * 0.8, Z * 0.9, 2) + 0.06), B = da ? DA : G, K = [0, 1, 2].map((e) => { const z0 = B[e] * (0.86 + 0.44 * hat) * (1 - ch * 0.5); return z0 + (DIA[e] * 0.85 - z0) * dy * 0.8; }); for (const e of [j / n, (j + 1) / n]) { pos.push(x, e * c.h, z); uv.push(a * R * 0.9, e * c.h); col.push(...K); } } }
  const at = (j: number, i: number, e: number) => (j * (q + 1) + i) * 2 + e; for (let j = 0; j < n; j++) for (let i = 0; i < q; i++) { idx.push(at(j, i, 0), at(j, i + 1, 0), at(j, i, 1), at(j, i + 1, 0), at(j, i + 1, 1), at(j, i, 1)); if (j < n - 1) idx.push(at(j, i, 1), at(j, i + 1, 1), at(j + 1, i, 0), at(j, i + 1, 1), at(j + 1, i + 1, 0), at(j + 1, i, 0)); }
  luoi(k, pos, uv, col, idx);
}
/** Tháp góc trên mặt diềm: bản thu nhỏ hai tầng của chính tháp, chóp nhọn. */
const thapGoc = (k: Kit, s: number, h: number, mau: Mau, seed: number, mon: number) => bup(k, { h, mu: 5, nq: 16, hang: Math.max(9, Math.round(h / 0.17)), seed, mon, mau, r: (v) => s * (v < 0.1 ? 1.12 : v < 0.38 ? 0.92 : v < 0.46 ? 1.16 : v < 0.62 ? 0.74 : v < 0.69 ? 0.92 : 0.72 * (1 - (v - 0.69) / 0.31) ** 0.8 + 0.03) });
/** Mặt trên phủ đất, gạch vụn. */
const nap = (k: Kit, w: number, d: number, y: number, seed: number, mau = 0x7a5f4c, go = 0.05) => k.sheet('cham', mau, 10, 10, (u, v) => { const x = (u - 0.5) * w, z = (0.5 - v) * d, e = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2; return [x, y + (1 - e) * w * go + fbm(x * 0.9 + seed, 2, z * 0.9, 2) * 0.1 * (1 - e ** 4), z]; }, [w, d]);

export interface HoSo {
  w: number; h: number; l?: number; mau: Mau; mon: number; seed: number; nen: { h: number; r: number; ta?: Tang; mau?: Mau };
  than: { h: number; ta: Tang; /** Thân hơi thu về phía trên. */ thu?: number };
  tang: { s: number; h: number; ta: Tang; goc?: [number, number] }[];
  /** linga: chóp đá bốn mặt cong; sut: đỉnh sụt; thap: mái chóp cao bốn mặt; vuong: mái khum vuông nhiều băng (Tháp Đôi); bup: mái búp nhiều tầng (Dương Long). */
  dinh: { kieu: 'linga' | 'sut' | 'thap' | 'vuong' | 'bup'; h: number; s?: number; /** Màu riêng của phần trên khi khác thân. */ mau?: Mau };
  /** Tiền sảnh: rộng, sâu, cao tường, cao cả trán; `do`: đã sập, chỉ còn hai vách. */ sanh?: { w: number; l: number; h: number; H: number; kieu: CuaGia['kieu']; do?: boolean };
  cua?: XY; thong?: boolean; linga?: boolean; co?: number; ten?: string;
}
/** Tháp thờ rỗng, cửa thật quay về +z. */
export function thapGach(k: Kit, c: HoSo) {
  const { w, mau, mon, seed } = c, l = c.l ?? 1, d = w * l, B = c.nen.h, H = c.than.h, t = w * 0.2, [cw, ch] = c.cua ?? [Math.max(1.25, w * 0.18), Math.max(2.15, Math.min(3.4, H * 0.3))], iw = w * 0.97, id = d - w * 0.03, z0 = id / 2 - t / 2, TR = 0x6f4a3a;
  const R = c.nen.r, chan: Tang = c.nen.ta ?? { tru: [], chan: [0.3, 2, 0.02], diem: [0.3, 2, 0.02] };
  k.at(0, -0.4, 0, 0, () => vo(k, { w: w * R, d: d + w * (R - 1), h: B + 0.4, ta: chan, mon: mon * 0.8, seed: seed + 3, mau: c.nen.mau ?? { ...mau, reu: (mau.reu ?? 0.3) + 0.25 }, o: 0.4 })); k.box('cham', TR, w * R * 1.01, 0.05, d + w * (R * 1.01 - 1), 0, B - 0.05, 0); k.floor(w * R * 1.03, d + w * (R * 1.03 - 1), B); k.solid(w * R * 1.04, d + w * (R * 1.04 - 1), Math.min(0.5, B - 0.35), 0, 0, 0);
  k.at(0, B, 0, 0, () => {
    const mui: XY[] = [[-cw / 2, 0.003], [cw / 2, 0.003], [cw / 2, ch * 0.8], [0, ch * 1.12], [-cw / 2, ch * 0.8]], tc = 1 - (c.than.thu ?? 0), iH = H - 0.02;
    const tuong = (z: number) => { k.slab('cham', TR, [[-iw / 2 * tc, 0], [iw / 2 * tc, 0], [iw / 2 * tc, iH], [-iw / 2 * tc, iH]], t, 0, 0, z, [mui]); for (const s of hai) k.solid((w - cw) / 2, t, H, s * (cw / 2 + (w - cw) / 4), z); k.solid(cw, t, H - ch, 0, z, ch); };
    tuong(z0); if (c.thong) tuong(-z0); else { k.box('cham', TR, iw * tc, iH, t, 0, 0, -z0); k.solid(w, t, H, 0, -z0); } for (const s of hai) { k.box('cham', TR, t, iH, id - 2 * t, s * (iw * tc / 2 - t / 2), 0, 0); k.solid(t, id - 2 * t, H, s * (iw / 2 - t / 2), 0); } k.solid(w, d, c.h - B - H, 0, 0, H);
    N.longThapCham(k, iw * tc - 2 * t, id - 2 * t, H * 0.94, { linga: c.linga ?? !c.thong });
    vo(k, { w, d, h: H, ta: c.than.ta, mon, seed, cua: [cw, ch], thong: c.thong, mau, thu: c.than.thu ? (v) => 1 - v * c.than.thu! : undefined });
    if (c.than.ta.cua?.nguoi) for (const r of [90, 180, 270]) if (!(c.thong && r === 180)) k.at(0, 0, 0, r, () => k.at(0, H * 0.14, (r % 180 ? w : d) / 2 + w * c.than.ta.cua!.sau * 0.4, 0, () => k.fine(() => k.figure('person', 'phat', H * c.than.ta.cua!.v0 * 0.62, { pose: 'hold', mat: 'stone', color: 0x9f8468 }))));
    if (c.sanh) for (const r of c.thong ? [0, 180] : [0]) k.at(0, 0, 0, r, () => tienSanh(k, c, [cw, ch], d / 2)); else khungDa(k, cw, ch, d / 2);
    // các tầng mái
    let y = H, s0 = tc, vd = c.than.ta.diem[2]; const cd = c.dinh, mt = { ...mau, den: (mau.den ?? 0.5) + 0.12, diaY: (mau.diaY ?? 0.3) + 0.12 };
    for (const [i, q] of c.tang.entries()) {
      const W = w * q.s, D = W * l, m0 = w * (s0 + vd * 1.8), md = w * (s0 * l + vd * 1.8); k.at(0, y, 0, 0, () => { k.box('cham', TR, m0 * 0.965, 0.5, md * 0.965, 0, -0.56, 0); nap(k, m0, md, -0.04, seed + i, 0x7a5f4c, 0.015); vo(k, { w: W, d: D, h: q.h, ta: q.ta, mon: mon * (1.1 + i * 0.12), seed: seed + 11 * (i + 1), mau: mt, o: 0.26 });
        if (q.goc) for (const a of hai) for (const b of hai) { if (mon > 1.2 && (seed + i * 3 + a + b * 2) % 4 === 0) continue; const e = w * s0 / 2 + w * vd * 0.55 - q.goc[0] * w; k.at(a * e, -0.05, b * (e + (w * s0 * (l - 1)) / 2), 0, () => thapGoc(k, q.goc![0] * w, q.goc![1], mt, seed + i * 5 + a + b * 2, mon)); } });
      if (c.co) { coDai(k, m0 * 0.96, md * 0.96, y, Math.round(c.co * 0.6)); } y += q.h; s0 = q.s; vd = q.ta.diem[2];
    }
    const S = (cd.s ?? s0) * w, HH = cd.h, m0 = w * (s0 + vd * 1.8); k.at(0, y, 0, 0, () => {
      k.box('cham', TR, m0 * 0.965, 0.5, (m0 + w * s0 * (l - 1)) * 0.965, 0, -0.56, 0); nap(k, m0, m0 + w * s0 * (l - 1), -0.04, seed + 40, 0x7a5f4c, cd.kieu === 'sut' ? 0.09 : 0.015);
      if (cd.kieu === 'linga') { bup(k, { h: HH, mu: 4, nq: 20, hang: 16, seed, mau: { g: 0xa59a86, den: 0.7, diaY: 0.6 }, canh: 2, r: (v) => S * 0.5 * (v < 0.16 ? 1 : v < 0.24 ? 0.72 : Math.max(0.02, 0.92 * (1 - ((v - 0.24) / 0.76) ** 1.7))) }); }
      else if (cd.kieu === 'thap') { vo(k, { w: S, d: S * l, h: HH, ta: { tru: [], chan: [0.05, 2, 0.03], diem: [0.001, 1, 0] }, mon: mon * 0.5, seed: seed + 21, mau: { ...mau, g: mau.va ?? mau.g, mucVa: 0, den: 0.35 }, thu: (v) => Math.max(0.03, (1 - v) ** 0.86), o: 0.5 }); k.at(0, HH * 0.965, 0, 0, () => bup(k, { h: HH * 0.12, mu: 2, nq: 10, hang: 7, seed, mau: { g: 0x9a9080 }, r: (v) => S * 0.04 * (v < 0.3 ? 1.2 : 1.2 * (1 - v) + 0.02) })); }
      else if (cd.kieu === 'vuong') { vo(k, { w: S, d: S, h: HH, ta: { tru: [[0.9, 1, 0.012], [0, 0.16, 0.03]], chan: [0.09, 2, 0.045], diem: [0.02, 1, 0.01], bang: [11, 0.016] }, mon: mon * 1.3, seed: seed + 21, mau: { ...mt, g: 0x8a6552, den: 0.8, diaY: 0.65 }, thu: (v) => 1 - 0.05 * v - 0.3 * v ** 2.7, o: 0.3, sut: (x, z) => 0.95 + fbm(x * 0.6 + seed, 3, z * 0.6, 2) * 0.14 }); nap(k, S * 0.66, S * 0.66, HH * 0.9, seed, 0x5f5644, 0.06); if (c.co) coDai(k, S * 0.66, S * 0.66, HH * 0.93, c.co * 2); }
      else if (cd.kieu === 'bup') { const nT = 6; bup(k, { h: HH, mu: 2.7, nq: 72, hang: Math.round(HH / 0.21), seed, mon: mon * 1.5, canh: 6, mau: { ...mt, g: 0x9c6048, den: 0.75, diaY: 0.62 }, da: (v) => (v * nT) % 1 > 0.62, r: (v) => { const f = (v * nT) % 1, i = Math.floor(v * nT) / nT; return (S / 2) * (1.06 - 0.16 * i - 0.52 * i ** 2.6) * (f < 0.5 ? 0.9 : f < 0.62 ? 0.95 : f < 0.8 ? 1.05 : 0.99); } }); // cánh sen, tượng đá quanh mỗi tầng
        for (let i = 0; i < nT; i++) { const v = i / nT, R0 = (S / 2) * (1.06 - 0.16 * v - 0.52 * v ** 2.6), hh = HH / nT; k.fine(() => { for (let q = 0; q < 12; q++) { if ((q * 7 + i * 5 + seed) % 9 === 0) continue; const a = q * 30, g = Math.PI / 180 * a, f = R0 / (Math.abs(Math.sin(g)) ** 2.7 + Math.abs(Math.cos(g)) ** 2.7) ** (1 / 2.7); k.at(0, v * HH, 0, a, () => k.slab('stone', [0x7f7465, 0x8b7f6e, 0x75695a][(q * 5 + i) % 3], [[-R0 * 0.13, 0], [R0 * 0.13, 0], [R0 * 0.15, hh * 0.42], [0, hh * 0.86], [-R0 * 0.15, hh * 0.42]], 0.34, 0, hh * 0.06, f * 0.95)); } }); }
        nap(k, S * 0.42, S * 0.42, HH * 0.97, seed, 0x5f5644, 0.2); if (c.co) { coDai(k, S * 0.5, S * 0.5, HH * 0.96, c.co); coDai(k, S * 0.86, S * 0.86, HH * 0.5, c.co); } }
      else { vo(k, { w: S, d: S * l, h: HH, ta: { tru: [[0.7, 1, 0.02]], chan: [0.1, 1, 0.03], diem: [0.1, 1, 0.02] }, mon: mon * 1.8, seed: seed + 21, mau: cd.mau ?? mt, thu: (v) => 1 - 0.55 * v ** 1.3, o: 0.26, sut: (x, z) => (cd.mau ? 0.84 : 0.72) + fbm(x * 0.7 + seed, 5, z * 0.7, 2) * 0.75 }); nap(k, S * 0.92, S * 0.92 * l, HH * 0.12, seed, 0x75604c, 0.42); if (c.co) coDai(k, S * 0.6, S * 0.6 * l, HH * 0.4, c.co); }
    });
    if (c.co) coDai(k, w * 1.03, d * 1.03, H * 0.99, Math.round(c.co * 0.4));
  });
  const zs = d / 2 + (c.sanh ? c.sanh.l : 0) + w * 0.02; for (const r of c.thong ? [0, 180] : [0]) k.at(0, 0, 0, r, () => k.stairs(cw + 0.7, B, Math.max(zs, d / 2 + (w * (R * 1.03 - 1)) / 2), 0, 0x9a6b54, 'cham')); if (c.sanh) k.floor(c.sanh.w, c.sanh.l + 0.2, B, B, 0, d / 2 + c.sanh.l / 2);
  k.fine(() => { const n = Math.round(14 + mon * 26); for (let i = 0; i < n; i++) { const a = k.rand() * 6.28, Q = w * (R * 0.52 + k.rand() * 0.22); if (Math.abs(Math.cos(a)) > 0.75) continue; k.box('cham', i % 3 ? 0x9a6a52 : 0x7d5a4a, 0.3, 0.08, 0.17, Math.sin(a) * Q, -0.02, Math.cos(a) * Q * l, { ry: k.rand() * 180, rz: k.rand() * 20 }); } });
}
/** Khung cửa đá: hai trụ và mi cửa. */
function khungDa(k: Kit, cw: number, ch: number, z: number) { for (const s of hai) k.box('stone', 0x857a6a, 0.26, ch * 0.86, 0.36, s * (cw / 2 + 0.08), 0, z + 0.02); k.box('stone', 0x857a6a, cw + 0.7, 0.3, 0.4, 0, ch * 0.86, z + 0.04); }
/** Tiền sảnh: hai vách, mái vòm nhọn chạy dọc và trán nhiều lớp vòm ở mặt trước. */
function tienSanh(k: Kit, c: HoSo, [cw, ch]: XY, z: number) {
  const s = c.sanh!, m = c.mau, tw = (s.w - cw) / 2, lt: Tang = { tru: [[0.7, 1, 0.03]], chan: [0.16, 3, 0.09], diem: [0.16, 3, 0.08] };
  for (const e of hai) k.at((e * (s.w + cw)) / 4, 0, z + s.l / 2 - 0.1, 0, () => { const h = s.h * (s.do && e > 0 ? 0.6 : 1); vo(k, { w: tw, d: s.l + 0.2, h, ta: lt, mon: s.do ? 0.6 : c.mon * 0.35, seed: c.seed + 7 + e, mau: m, o: 0.24 }); k.solid(tw, s.l, s.h); k.box('cham', 0x6f4a3a, tw * 0.94, h - 0.02, s.l + 0.1); if (s.do) nap(k, tw, s.l, h - 0.04, c.seed); });
  khungDa(k, cw, ch, z + 0.1); if (s.do) return; k.solid(s.w, s.l, s.H - ch * 1.1, 0, z + s.l / 2, ch * 1.1);
  const W = s.w * 1.06, top = s.H - s.h * 0.86, y0 = s.h * 0.86, g: CuaGia = { g: 1, sau: 0, v0: 0, v1: 1, lop: 1, kieu: s.kieu }, R = (v: number, f = 1) => (W / 2) * f * Math.min(1.14, vom(g, 0, v)), vien = (f: number, h: number): XY[] => { const l: XY[] = []; for (let i = 0; i <= 14; i++) l.push([R(i / 14, f), y0 + (i / 14) * h]); return [...l, ...l.slice(0, -1).reverse().map(([x, y]): XY => [-x, y])]; };
  const cua = (q: number): XY[] => [[-cw / 2 * q, 0.003], [cw / 2 * q, 0.003], [cw / 2 * q, ch * 0.8], [0, ch * 1.12 + (q - 1) * 0.6], [-cw / 2 * q, ch * 0.8]], sac = [0.96, 1.06, 0.9, 1.02];
  // trán: ba lớp vòm chồng, lớp trong thấp và nhô ra hơn
  for (let i = 0; i < 3; i++) { const f = 1 - i * 0.17, C = nhat(m.g).multiplyScalar(sac[i] * 0.94).getHex(); k.slab('cham', C, vien(f, top * (1 - i * 0.16)), 0.3, 0, 0, z + s.l - 0.12 + i * 0.1, [], {}); if (i < 2) k.fine(() => { const V = vien(f * 0.985, top * (1 - i * 0.16) * 0.985); for (let j = 1; j < V.length; j++) if (j !== 0) k.beam('cham', nhat(m.g).multiplyScalar(1.12).getHex(), [V[j - 1][0], V[j - 1][1], z + s.l + 0.04 + i * 0.1], [V[j][0], V[j][1], z + s.l + 0.04 + i * 0.1], 0.13); }); }
  k.slab('cham', nhat(m.g).multiplyScalar(0.98).getHex(), [[-s.w * 0.46, 0], [s.w * 0.46, 0], [s.w * 0.46, y0 + 0.1], [-s.w * 0.46, y0 + 0.1]], 0.34, 0, 0, z + s.l - 0.06, [cua(1.02)]);
  k.fine(() => k.at(0, y0 + top * 0.12, z + s.l + 0.24, 0, () => k.figure('person', 'phat', top * 0.42, { pose: 'hold', mat: 'stone', color: 0xa08a70 })));
  for (const e of hai) k.sheet('cham', nhat(m.g).multiplyScalar(0.86).getHex(), 10, 12, (u, v) => { const q = e > 0 ? u : 1 - u; return [e * R(v, 0.97), y0 + v * top * 0.96, z - 0.2 + (1 - q) * s.l]; }, [s.l, top * 1.3]);
}
/** Tháp mái yên ngựa: thân chữ nhật theo hồ sơ, có thể thêm một tầng cổ, mái hai mặt võng sống cong vút hai đầu. */
export function thapYen(k: Kit, c: { w: number; d: number; h: number; ten: string; ta: Tang; mau: Mau; mon: number; seed: number; nen?: number; /** Tầng cổ thu nhỏ dưới mái: thu, cao. */ co?: XY; goc?: XY; vuon?: number; cay?: number; bep?: boolean; /** Mái đã sụp thành đống gạch chóp. */ sut?: boolean }) {
  const { w, d, h, mau, mon, seed } = c, B = c.nen ?? 0.8, b = c.h * (c.sut ? 0.56 : 0.46), t = Math.min(0.8, d * 0.2), cw = Math.min(1.35, w * 0.26), ch = Math.min(2.3, b * 0.72), TR = 0x6f4a3a, cua: XY = [cw, ch];
  k.at(0, -0.4, 0, 0, () => vo(k, { w: w + 1, d: d + 1, h: B + 0.4, ta: { tru: [], chan: [0.35, 2, 0.02], diem: [0.3, 2, 0.02] }, mon: mon * 0.8, seed: seed + 3, mau: { ...mau, reu: 0.6 }, o: 0.4 })); k.box('cham', TR, w + 1.02, 0.05, d + 1.02, 0, B - 0.05, 0); k.floor(w + 1.1, d + 1.1, B); k.solid(w + 1.1, d + 1.1, B - 0.4, 0, 0, 0);
  k.at(0, B, 0, 0, () => {
    const mui: XY[] = [[-cw / 2, 0.003], [cw / 2, 0.003], [cw / 2, ch * 0.8], [0, ch * 1.12], [-cw / 2, ch * 0.8]], q = 0.985; k.slab('cham', TR, [[-w / 2 * q, 0], [w / 2 * q, 0], [w / 2 * q, b], [-w / 2 * q, b]], t, 0, 0, d / 2 - t / 2 - 0.03, [mui]); for (const s of hai) { k.solid((w - cw) / 2, t, b, s * (cw / 2 + (w - cw) / 4), d / 2 - t / 2); k.box('cham', TR, t, b, d - 2 * t, s * (w / 2 * q - t / 2), 0, 0); k.solid(t, d - 2 * t, b, s * (w / 2 - t / 2), 0); } k.solid(cw, t, b - ch, 0, d / 2 - t / 2, ch); k.box('cham', TR, w * q, b, t, 0, 0, -d / 2 + t / 2 + 0.03); k.solid(w, t, b, 0, -d / 2 + t / 2); k.solid(w, d, h - b - B, 0, 0, b);
    k.room(w - 2 * t, d - 2 * t, b, 0, 0, 0, c.ten, 0, 0.6); k.box('cham', 0x7a5040, w - 1, 0.03, d - 1); k.box('cham', 0x6a4636, w * 0.97, 0.3, d * 0.97, 0, b - 0.3, 0); k.lamp(0, 1.6, 0, 0xffb060, 1); if (c.bep) k.at(-w * 0.18, 0, -d * 0.16, 0, () => N.bepLua(k));
    vo(k, { w, d, h: b, ta: c.ta, mon, seed, cua, mau, o: 0.22 }); khungDa(k, cw, ch, d / 2); nap(k, w * (1 + c.ta.diem[2] * 1.8), d + w * c.ta.diem[2] * 1.8, b - 0.04, seed, 0x7a5f4c, 0.01); if (c.cay) coDai(k, w, d, b, c.cay);
    if (c.goc) for (const a of hai) for (const e of hai) k.at(a * (w / 2 - c.goc[0] * 0.8), b - 0.04, e * (d / 2 - c.goc[0] * 0.8), 0, () => thapGoc(k, c.goc![0], c.goc![1], mau, seed + a + e * 2, mon));
    if (c.sut) { k.at(0, b, 0, 0, () => vo(k, { w: w * 0.86, d: d * 0.86, h: h - b - B, ta: { tru: [], chan: [0.06, 1, 0.03], diem: [0.01, 1, 0] }, mon: mon * 1.6, seed: seed + 9, mau, thu: (v) => Math.max(0.12, 1 - 0.86 * v ** 0.95), o: 0.24 })); k.at(0, b, 0, 0, () => nap(k, w * 0.2, d * 0.2, (h - b - B) * 0.96, seed)); return; }
    const [cs, chh] = c.co ?? [1, 0]; if (chh) k.at(0, b, 0, 0, () => vo(k, { w: w * cs, d: d * cs, h: chh, ta: { ...c.ta, cua: undefined, chan: [0.12, 2, 0.02], diem: [0.34, 4, 0.05] }, mon, seed: seed + 5, mau, o: 0.24 }));
    // mái: mặt võng xây từng hàng, sống mái cong lên hai đầu, đầu hồi nhiều lớp vòm
    const y1 = b + chh, L = w * cs + (c.vuon ?? 0.5), D = d * cs / 2 + 0.22, HH = h - y1 - B, G = lin(mau.g), n = Math.max(12, Math.round((HH * 1.5) / 0.17)), nu = Math.round(L / 0.3), pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
    for (const s of hai) { const goc0 = pos.length / 3; for (let j = 0; j < n; j++) for (let i = 0; i <= nu; i++) { const v = j / n, u = i / nu, x = (u - 0.5) * L * s, up = (2 * u - 1) ** 2 * HH * 0.22, a = v * 1.5, y = y1 + 0.02 + Math.sin(a) * HH * 0.82 + up * v, z = s * D * Math.cos(a) ** 0.72, e = fbm(x * 0.7 + seed, y * 0.8, s * 3, 3), m = Math.max(0, e - 0.12) * 0.5 * mon, hat = fbm(x * 4.7, j * 1.7, s, 2), dy = (mau.diaY ?? 0.3) * smooth(0, 0.3, e + v * 0.25), ch0 = (1 - (mau.den ?? 0.5) * 0.5 * smooth(0, 0.4, fbm(x * 1.6, y * 0.1, s * 5, 3) + 0.14)) * (0.84 + 0.4 * hat); const K = [0, 1, 2].map((o) => { const z0 = G[o] * ch0; return z0 + (DIA[o] * 0.8 - z0) * dy * 0.8; }); const a2 = ((j + 1) / n) * 1.5, y2 = y1 + 0.02 + Math.sin(a2) * HH * 0.82 + up * ((j + 1) / n); for (const Y of [y, y2]) { pos.push(x, Y, z - s * m); uv.push(x, Y * 1.2); col.push(...K); } }
      const at = (j: number, i: number, e: number) => goc0 + (j * (nu + 1) + i) * 2 + e; for (let j = 0; j < n; j++) for (let i = 0; i < nu; i++) { idx.push(at(j, i, 0), at(j, i + 1, 0), at(j, i, 1), at(j, i + 1, 0), at(j, i + 1, 1), at(j, i, 1)); if (j < n - 1) idx.push(at(j, i, 1), at(j, i + 1, 1), at(j + 1, i, 0), at(j, i + 1, 1), at(j + 1, i + 1, 0), at(j + 1, i, 0)); } }
    luoi(k, pos, uv, col, idx);
    for (const s of hai) for (let e = 0; e < 3; e++) { const f = 1 - e * 0.2; k.slab('cham', nhat(mau.g).multiplyScalar(0.92 + (e % 2) * 0.12).getHex(), Array.from({ length: 17 }, (_, i): XY => { const v = i / 8 - 1, q = 1 - Math.abs(v); return [Math.sign(v) * D * f * Math.cos(q * 1.5) ** 0.72 || 0, Math.sin(q * 1.5) * HH * 0.84 * f + HH * 0.22 * q * f]; }), 0.26, s * (L / 2 - 0.12 + e * 0.12), y1, 0, [], { ry: 90 }); }
    k.fine(() => { for (const s of hai) k.at(s * (L / 2 + 0.2), y1 + 0.2, 0, s * 90, () => k.figure('person', 'phat', HH * 0.42, { pose: 'hold', mat: 'stone', color: 0xa07a5c })); for (let i = 0; i < 11; i++) if ((i * 5 + seed) % 7) k.lathe('cham', mau.g, [[0.12, 0], [0.14, 0.12], [0.05, 0.26], [0, 0.42]], 7, (i / 10 - 0.5) * L * 0.92, y1 + HH * 0.81 + ((i / 5 - 1) ** 2) * HH * 0.21, 0); });
    if (c.cay) coDai(k, L * 0.9, 0.5, y1 + HH * 0.84, Math.round(c.cay * 0.7));
  }); k.stairs(cw + 0.6, B, d / 2 + 0.55, 0, 0x9a6b54, 'cham');
}
/** Tường, trụ gạch đứng lẻ còn sót của một tháp đã đổ: mép trên và hai mép bên sụt lở. */
export const manhTuong = (k: Kit, w: number, d: number, h: number, ta: Tang, mau: Mau, seed: number, mon = 1.4) => { k.box('cham', 0x6f4a3a, w * 0.9, h * 0.78, d * 0.9); vo(k, { w, d, h, ta, mau, mon, seed, o: 0.2, sut: (x, z) => 0.86 + fbm(x * 0.8 + seed, 4, z * 0.8, 3) * 0.5 }); nap(k, w * 0.94, d * 0.94, h * 0.8, seed, 0x75604c, 0.12); k.solid(w, d, h * 0.85); };
