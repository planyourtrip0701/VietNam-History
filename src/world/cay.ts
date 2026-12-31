import * as THREE from 'three';
import { rng, type Rng } from '../core/random.ts';
import type { Dang, DangBui } from '../kit/moi-truong.ts';

/**
 * Cây lá rộng sinh từ cấu trúc cành: thân -> cành cái -> nhánh -> cành lá. Lá là các cành lá có cuống bám đúng đầu nhánh, hướng ra ngoài và hơi rủ,
 * nên tán có khoảng hở, có cụm to nhỏ thay vì khối lá đặc. Mỗi dáng tả một hình tán, không ứng với loài nào.
 */
type V = [number, number, number];
/** Ô ảnh trong `leaf_spray.webp`. */
export const O = { rong: 0, rong2: 1, nho: 2, kep: 3, hep: 4, thong: 5, thong2: 6, quyet: 7 } as const;
const UP = new THREE.Vector3(0, 1, 0), D1 = new THREE.Vector3(), S1 = new THREE.Vector3(), N1 = new THREE.Vector3(), Q1 = new THREE.Quaternion();

/** Gom các thẻ cành lá vào một lưới có chỉ số; mỗi thẻ đúng 4 đỉnh, 6 chỉ số để `thinCards` tỉa được. */
export class La {
  private p: number[] = []; private n: number[] = []; private u: number[] = []; private c: number[] = []; private x: number[] = [];
  /** Cành lá dài `s` mọc từ `b` theo hướng `d`; `cau` là pháp tuyến tròn của tán tại đó, `mau` là màu linear. */
  the(b: THREE.Vector3 | V, d: THREE.Vector3, s: number, o: number, cau: THREE.Vector3, mau: THREE.Color, r: Rng, rong = 1, /** Cành lá oằn xuống ở nửa ngoài, hai mép hơi khum: chỉ dùng cho cây ở gần. */ oan = 0) {
    const B = Array.isArray(b) ? b : [b.x, b.y, b.z], i = this.p.length / 3; D1.copy(d).normalize(); S1.crossVectors(D1, UP); if (S1.lengthSq() < 0.02) S1.set(1, 0, 0); S1.normalize().applyQuaternion(Q1.setFromAxisAngle(D1, (r() - 0.5) * 2.3)); N1.crossVectors(S1, D1); if (N1.y < 0) N1.negate();
    N1.multiplyScalar(0.42).addScaledVector(cau, 0.8).normalize(); const w = s * 0.5 * rong, u0 = (o % 4) / 4, v0 = o < 4 ? 0.5 : 0, f = r() < 0.5;
    if (oan) {
      const u = (e: number) => u0 + (((f ? -e : e) + 1) / 2) * 0.246 + 0.002, gx = N1.x, gy = N1.y, gz = N1.z;
      for (const t of [0, 0.5, 1]) for (const e of [-1, 0, 1]) { // ba hàng ba cột: gân giữa nhô lên, đầu cành rủ
        const khum = (e ? -0.11 : 0.05) * s * Math.sin(0.5 + t * 2.1), ru = -oan * s * t * t, k = 0.8 + t * 0.26 + (e ? 0 : 0.05);
        this.p.push(B[0] + S1.x * e * w + D1.x * s * t + gx * khum, B[1] + S1.y * e * w + D1.y * s * t + gy * khum + ru, B[2] + S1.z * e * w + D1.z * s * t + gz * khum); this.n.push(gx + S1.x * e * 0.42 + D1.x * t * 0.3, gy + S1.y * e * 0.42 + D1.y * t * 0.3, gz + S1.z * e * 0.42 + D1.z * t * 0.3); this.u.push(u(e), v0 + t * 0.494 + 0.003); this.c.push(mau.r * k, mau.g * k, mau.b * k);
      }
      for (const a of [0, 1, 3, 4]) this.x.push(i + a, i + a + 1, i + a + 4, i + a, i + a + 4, i + a + 3); return;
    }
    for (const [e, t] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { this.p.push(B[0] + S1.x * e * w + D1.x * s * t, B[1] + S1.y * e * w + D1.y * s * t, B[2] + S1.z * e * w + D1.z * s * t); this.n.push(N1.x + S1.x * e * 0.22, N1.y + S1.y * e * 0.22, N1.z + S1.z * e * 0.22); this.u.push(u0 + (((f ? -e : e) + 1) / 2) * 0.246 + 0.002, v0 + t * 0.494 + 0.003); const k = 0.82 + t * 0.26; this.c.push(mau.r * k, mau.g * k, mau.b * k); }
    this.x.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  get so() { return this.p.length / 12; }
  xong() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(this.x); return g; }
}
/** Ống cành dọc theo đường cong; `seg` cạnh, bán kính r0 -> r1; gốc xoè rễ khi `goc` > 0, rêu bám mặt bắc và phần thấp khi `reu` > 0. */
class Go {
  p: number[] = []; n: number[] = []; u: number[] = []; c: number[] = []; x: number[] = [];
  ong(d: THREE.Vector3[], r0: number, r1: number, seg: number, mau: THREE.Color, goc = 0, reu = 0, seed = 0) {
    const b = this.p.length / 3, m = d.length, t = new THREE.Vector3(), s = new THREE.Vector3(1, 0, 0), q = new THREE.Vector3(); let L = 0; const vong = Math.max(1, Math.round(r0 * 7));
    for (let i = 0; i < m; i++) {
      t.subVectors(d[Math.min(m - 1, i + 1)], d[Math.max(0, i - 1)]).normalize(); s.addScaledVector(t, -s.dot(t)); if (s.lengthSq() < 1e-4) s.set(0, 0, 1).addScaledVector(t, -t.z); s.normalize(); q.crossVectors(t, s); if (i) L += d[i].distanceTo(d[i - 1]);
      const R = r0 + (r1 - r0) * (i / (m - 1)) ** 0.8, y = d[i].y, xoe = goc * Math.exp(-Math.max(0, y) * 1.5);
      for (let j = 0; j <= seg; j++) { const a = (j / seg) * 6.283, ca = Math.cos(a), sa = Math.sin(a), k = R * (1 + xoe * (0.55 + 0.75 * Math.max(0, Math.sin(a * 4 + seed)) ** 1.5) + (goc ? 0.07 * Math.sin(a * 3 + y * 1.3 + seed) : 0)), nx = s.x * ca + q.x * sa, ny = s.y * ca + q.y * sa, nz = s.z * ca + q.z * sa; this.p.push(d[i].x + nx * k, d[i].y + ny * k, d[i].z + nz * k); this.n.push(nx, ny, nz); this.u.push((j / seg) * vong, L * 0.55); const g = reu * Math.max(0, Math.min(1, (nz * -0.5 + 0.55) * Math.exp(-Math.max(0, y) * 0.28))) * (0.6 + 0.4 * Math.sin(a * 5 + y * 3 + seed)); this.c.push(mau.r * (1 - g * 0.62), mau.g * (1 - g * 0.18), mau.b * (1 - g * 0.72)); }
    }
    for (let i = 0; i + 1 < m; i++) for (let j = 0; j < seg; j++) { const a = b + i * (seg + 1) + j, e = a + seg + 1; this.x.push(a, a + 1, e, a + 1, e + 1, e); }
  }
  xong() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(this.x); return g; }
}
interface Hinh {
  /** Cao cả cây, cao thân trần, bán kính tán ngang, bán kính gốc. */
  H: number; tran: number; R: number; goc: number; xoe: number;
  /** Số cành cái, góc ngóc lên (0 ngang, 1 đứng), số nhánh mỗi cành, số cụm mỗi nhánh, số cành lá mỗi cụm, cỡ cành lá. */
  canh: number; ngoc: number; nhanh: number; cum: number; la: number; co: number;
  o: number[]; mau: [number, number]; vo: number; cong: number; lech: number; ru: number;
  /** Bề ngang tán theo độ cao tương đối trong tán (0 đáy, 1 ngọn). */
  tan: (t: number) => number;
  /** Thân bắt đầu từ độ cao này; bỏ trống là mọc từ đất. */ tu?: number;
}
const tron = (t: number) => Math.sqrt(Math.max(0.05, 1 - (t * 1.75 - 0.72) ** 2 * 0.88));
const HINH: Record<Exclude<Dang, 'cothu'>, Hinh> = {
  cao: { H: 13.5, tran: 0.56, R: 3.6, goc: 0.36, xoe: 1.5, canh: 8, ngoc: 0.42, nhanh: 6, cum: 3, la: 6, co: 1.25, o: [O.rong, O.rong2], mau: [0x4d7a34, 0x6f9246], vo: 0xb9aa98, cong: 0.25, lech: 0.25, ru: 0.2, tan: tron },
  tang: { H: 7.6, tran: 0.34, R: 2.5, goc: 0.17, xoe: 0.5, canh: 9, ngoc: 0.35, nhanh: 5, cum: 3, la: 6, co: 1.08, o: [O.rong, O.nho], mau: [0x50803a, 0x7c9c4c], vo: 0xa99c8c, cong: 0.4, lech: 0.4, ru: 0.25, tan: (t) => Math.sqrt(Math.max(0.08, 1 - (t * 1.4 - 0.42) ** 2)) },
  nui: { H: 8, tran: 0.3, R: 2.9, goc: 0.27, xoe: 0.9, canh: 9, ngoc: 0.2, nhanh: 6, cum: 3, la: 6, co: 0.92, o: [O.nho, O.rong2], mau: [0x456f36, 0x67894a], vo: 0x9c9486, cong: 0.75, lech: 0.5, ru: 0.1, tan: (t) => 1 - 0.55 * t ** 1.6 + 0.16 * Math.sin(t * 17) },
  tan: { H: 8.2, tran: 0.27, R: 4, goc: 0.27, xoe: 0.8, canh: 9, ngoc: 0.4, nhanh: 7, cum: 3, la: 6, co: 1.15, o: [O.rong2, O.nho, O.rong], mau: [0x55833a, 0x7d9f49], vo: 0xaa9d8c, cong: 0.45, lech: 0.2, ru: 0.3, tan: tron },
  pho: { H: 10.4, tran: 0.36, R: 3.1, goc: 0.27, xoe: 0.6, canh: 10, ngoc: 0.62, nhanh: 6, cum: 3, la: 6, co: 1.08, o: [O.rong2, O.rong], mau: [0x4f7c38, 0x749745], vo: 0xb4a898, cong: 0.2, lech: 0.1, ru: 0.15, tan: (t) => Math.sqrt(Math.max(0.06, 1 - (t * 1.5 - 0.55) ** 2)) },
  xoe: { H: 6.6, tran: 0.42, R: 4.4, goc: 0.25, xoe: 0.5, canh: 8, ngoc: 0.3, nhanh: 7, cum: 3, la: 6, co: 1, o: [O.kep, O.nho], mau: [0x5b863c, 0x86a354], vo: 0xa4978a, cong: 0.5, lech: 0.35, ru: 0.12, tan: (t) => 0.55 + 0.45 * t },
  gio: { H: 5.6, tran: 0.3, R: 3, goc: 0.21, xoe: 0.4, canh: 8, ngoc: 0.3, nhanh: 6, cum: 3, la: 6, co: 0.92, o: [O.hep, O.nho], mau: [0x5a8440, 0x84a058], vo: 0xa09688, cong: 0.8, lech: 1.7, ru: 0.15, tan: tron },
  dam: { H: 6.6, tran: 0.42, R: 3.4, goc: 0.2, xoe: 0, canh: 8, ngoc: 0.3, nhanh: 6, cum: 3, la: 6, co: 1.15, o: [O.rong, O.rong2], mau: [0x4d7a34, 0x6f9246], vo: 0xb9aa98, cong: 0.4, lech: 0.2, ru: 0.15, tan: tron, tu: 2.3 },
  thua: { H: 5, tran: 0.28, R: 2.6, goc: 0.18, xoe: 0.4, canh: 7, ngoc: 0.45, nhanh: 5, cum: 2, la: 5, co: 0.8, o: [O.nho, O.kep], mau: [0x6f8646, 0x93995a], vo: 0x988c7e, cong: 1.1, lech: 0.6, ru: 0.05, tan: (t) => 0.65 + 0.35 * Math.sin(t * 3.1) },
};
export interface CayGeo { trunk: THREE.BufferGeometry; leaf: THREE.BufferGeometry; farTrunk: THREE.BufferGeometry; farLeaf: THREE.BufferGeometry }
const cong = (a: THREE.Vector3, b: THREE.Vector3, vong: number, n: number, r: Rng, len: number) => { const L = a.distanceTo(b), m = a.clone().lerp(b, 0.45).add(new THREE.Vector3((r() - 0.5) * vong * L * 0.5, len * L, (r() - 0.5) * vong * L * 0.5)); return Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(m, 2 * t * (1 - t)).addScaledVector(b, t * t); }); };
/** Trầm màu xanh như lá ngoài nắng. */
export const xanhLa = (hex: number) => { const c = new THREE.Color(hex), h = { h: 0, s: 0, l: 0 }; c.getHSL(h, THREE.SRGBColorSpace); if (h.h > 0.14 && h.h < 0.45) c.setHSL(h.h - 0.012, h.s * 0.68, h.l * 0.86, THREE.SRGBColorSpace); return c; };

export function cay(dang: Exclude<Dang, 'cothu'>, hat: number, reu = 0, /** Cành lá cong ở gần; máy yếu và máy vừa dùng thẻ phẳng. */ cong3d = true): CayGeo {
  const o = HINH[dang], r = rng(hat * 7919 + dang.length * 131 + dang.charCodeAt(0)), go = new Go(), xa = new Go(), la = new La(), laXa = new La(), vo = new THREE.Color(o.vo), la1 = xanhLa(o.mau[0]), la2 = xanhLa(o.mau[1]);
  const nx = (r() - 0.5) * 2 * o.lech, nz = (r() - 0.5) * o.lech, y0 = o.H * o.tran, d0 = o.tu ?? -0.35, th = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return new THREE.Vector3(nx * t ** 1.4 + Math.sin(t * 5 + hat) * o.cong * 0.35 * t, d0 + t * (o.H * 0.9 - d0), nz * t ** 1.4 + Math.cos(t * 4 + hat * 2) * o.cong * 0.35 * t); });
  const than = (y: number) => { const q = Math.max(0, Math.min(9.999, ((y - d0) / (o.H * 0.9 - d0)) * 10)), i = Math.floor(q); return th[i].clone().lerp(th[i + 1], q - i); }; go.ong(th, o.goc, o.goc * 0.16, 10, vo, o.xoe, reu, hat); xa.ong(th.filter((_, i) => i % 2 === 0), o.goc * 1.05, o.goc * 0.16, 5, vo, o.xoe * 0.6, reu, hat);
  const tam = than(y0 + (o.H - y0) * 0.42), caoTan = o.H - y0;
  /** Một cụm lá ở đầu nhánh. */
  const cum = (e: THREE.Vector3, huong: THREE.Vector3, ti: number) => {
    const cau = new THREE.Vector3((e.x - tam.x) / o.R, ((e.y - tam.y) / caoTan) * 1.7 + 0.28, (e.z - tam.z) / o.R), xaTam = Math.min(1, cau.length()); cau.normalize(); const sang = 0.5 + 0.34 * xaTam + 0.2 * Math.max(0, cau.y), nen = la1.clone().lerp(la2, Math.min(1, r() * 0.75 + (cau.y > 0.4 ? 0.2 : 0)));
    for (let i = 0; i < o.la + (cong3d ? 1 : 0); i++) { const d = huong.clone().normalize().multiplyScalar(0.7).addScaledVector(cau, 0.45).add(new THREE.Vector3(r() - 0.5, (r() - 0.5) * 0.8 - o.ru, r() - 0.5).multiplyScalar(1.75)), s = o.co * 0.74 * ti * (0.6 + r() * 0.62), c = nen.clone().multiplyScalar(sang * (0.86 + r() * 0.28)), k = o.o[r() < 0.68 ? 0 : 1 + Math.floor(r() * (o.o.length - 1))]; la.the(e, d, cong3d ? s : s * 1.09, k, cau, c, r, 1, cong3d ? 0.16 + r() * 0.24 : 0); if (i < 2) laXa.the(e, d, s * 1.72, k, cau, c, r, 1.1); }
  };
  for (let i = 0; i < o.canh; i++) {
    const t = (i + 0.35) / o.canh, a = i * 2.399 + (r() - 0.5) * 0.8 + hat, yg = y0 + caoTan * t * 0.62, g = than(yg), q = o.R * o.tan(t) * (0.74 + r() * 0.36), cao = caoTan * (0.12 + o.ngoc * 0.42) * (0.7 + r() * 0.5) * (1 - t * 0.3), b = new THREE.Vector3(g.x + Math.cos(a) * q * 0.86, Math.min(o.H * 0.985, yg + cao), g.z + Math.sin(a) * q * 0.86), r0 = o.goc * (0.42 - t * 0.2), p = cong(g, b, o.cong, 6, r, 0.05 + o.ngoc * 0.16); go.ong(p, r0, r0 * 0.24, 6, vo, 0, reu * 0.6, i); xa.ong([p[0], p[2], p[5]], r0, r0 * 0.25, 3, vo);
    for (let j = 0; j < o.nhanh; j++) {
      const v = 0.36 + (0.64 * (j + 0.5)) / o.nhanh, k = Math.min(4, Math.floor(v * 5)), s = p[k].clone().lerp(p[k + 1], v * 5 - k), h = p[k + 1].clone().sub(p[k]).normalize(), ben = new THREE.Vector3(-h.z, 0, h.x).multiplyScalar(j % 2 ? 1 : -1), L = q * (0.42 - 0.16 * Math.abs(v - 0.55)) * (0.7 + r() * 0.6), e = s.clone().addScaledVector(h, L * 0.55).addScaledVector(ben, L * (0.55 + r() * 0.35)).add(new THREE.Vector3(0, L * (r() * 0.75 - 0.12), 0)), n = cong(s, e, o.cong * 0.7, 4, r, 0.08);
      go.ong(n, r0 * 0.3 + 0.012, 0.012, 4, vo); const hn = e.clone().sub(s); for (let m = 0; m < o.cum; m++) { const w = 0.42 + (0.58 * (m + 1)) / o.cum, z = n[Math.min(3, Math.floor(w * 3))].clone().lerp(n[Math.min(3, Math.floor(w * 3) + 1)], w * 3 - Math.floor(w * 3)); cum(z, hn, 0.85 + r() * 0.35); }
    }
    cum(b, b.clone().sub(p[4]), 1.1);
  }
  // Ngọn thân: vài cụm mọc quanh đoạn trên cùng.
  for (let i = 0; i < 7; i++) { const y = o.H * (0.72 + i * 0.03), g = than(y), a = i * 2.4 + hat, e = g.clone().add(new THREE.Vector3(Math.cos(a) * 0.12 * o.R, 0.1 * caoTan, Math.sin(a) * 0.12 * o.R)); go.ong([g, g.clone().lerp(e, 0.5), e], 0.04, 0.012, 3, vo); cum(e, e.clone().sub(g), 1); }
  return { trunk: go.xong(), leaf: la.xong(), farTrunk: xa.xong(), farLeaf: laXa.xong() };
}
/** Bụi: `vom` bụi tròn thưa, `canh` nhiều cành cong toả, `quyet` cây thấp dưới tán toả hoa thị, `gai` bụi khô lá nhỏ. */
export function bui(d: DangBui, hat: number): { leaf: THREE.BufferGeometry; farLeaf: THREE.BufferGeometry } {
  const r = rng(hat * 613 + d.charCodeAt(0)), la = new La(), xa = new La(), M = { vom: [0x4c8036, 0x789d48], canh: [0x537f3a, 0x82a04e], quyet: [0x4a7f34, 0x6d9a42], gai: [0x7c8a50, 0x9a9660] }[d], a1 = xanhLa(M[0]), a2 = xanhLa(M[1]);
  const them = (b: V, dir: THREE.Vector3, s: number, o: number, i: number, rong = 1) => { const u = Math.max(0, Math.min(1, b[1] / 0.9)), cau = new THREE.Vector3(b[0] * 0.8 + dir.x * 0.4, 0.55 + u * 0.4, b[2] * 0.8 + dir.z * 0.4).normalize(), c = a1.clone().lerp(a2, r() * 0.8).multiplyScalar((0.58 + 0.42 * u) * (0.85 + r() * 0.3)); la.the(b, dir, s, o, cau, c, r, rong); if (i % 3 === 0) xa.the(b, dir, s * 1.5, o, cau, c, r, rong); };
  if (d === 'quyet') for (let i = 0; i < 15; i++) { const a = i * 2.4 + r() * 0.4, l = 0.35 + (i / 15) * 0.9; them([Math.cos(a) * 0.06, 0.02, Math.sin(a) * 0.06], new THREE.Vector3(Math.cos(a), l, Math.sin(a)), 0.8 + r() * 0.45, O.quyet, i, 0.5); }
  else { const n = { vom: 17, canh: 12, gai: 13 }[d], cao = { vom: 0.62, canh: 0.95, gai: 0.6 }[d], R = { vom: 0.72, canh: 0.55, gai: 0.75 }[d], o = { vom: [O.rong2, O.nho], canh: [O.rong, O.hep], gai: [O.nho, O.kep] }[d], s = { vom: 0.62, canh: 0.8, gai: 0.5 }[d], per = d === 'gai' ? 2 : 3; let k = 0;
    for (let i = 0; i < n; i++) { const a = i * 2.399, q = R * Math.sqrt((i + 0.4) / n) * (0.75 + r() * 0.5), h = cao * (1.05 - 0.6 * (q / R) ** 2) * (0.7 + r() * 0.6); for (let j = 0; j < per; j++) { const t = (j + 0.4) / per, e = a + (r() - 0.5) * 1.6; them([Math.cos(a) * q * t, h * t, Math.sin(a) * q * t], new THREE.Vector3(Math.cos(e) * (0.5 + q), 0.95 - t * 0.3 + r() * 0.3, Math.sin(e) * (0.5 + q)), s * (0.8 + r() * 0.45), o[r() < 0.7 ? 0 : 1], k++); } } }
  return { leaf: la.xong(), farLeaf: xa.xong() };
}
