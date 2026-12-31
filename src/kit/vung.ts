import { hash, rng, smooth } from '../core/random.ts';
import type { Box, Floor, Kit, PaveOp, Plant, PlantI } from './kit.ts';

/** Dữ liệu vành ngoài do scripts/build_vung.py tạo (Overture Maps: OpenStreetMap, Google Open Buildings, Microsoft ML Buildings). */
export interface VungPlan { a: number; /** Bán kính bắt đầu có nhà. */ r: number; /** Nhà: x, z, nửa rộng, nửa sâu (dm), góc (độ), tầng, mái. */ h: number[]; /** Đường: rộng dm, loại 0 nhựa 1 gạch 2 đất 3 sắt, x, z… (dm). */ d: number[][]; /** Mảng đất (m): 1 ruộng 2 rừng 3 nước 4 công viên 5 vườn cây 6 bãi cỏ bụi 7 cát, 0 là lỗ. */ m: number[][] }
export interface NhaThat { x: number; z: number; hw: number; hd: number; /** Radian. */ a: number; lv: number; mai: number }
export interface Duong { w: number; k: number; p: [number, number][] }
type Cao = (x: number, z: number) => number;

/** Bán kính đi lại được ở nơi có vành ngoài, và nửa cạnh các ảnh mặt đất phủ nó. */
export const RONG = 436, BIEN = 460;
/** Cảnh xa đẩy ra ngoài vành theo phép vị tự nên nhìn từ tâm núi non không đổi. */
export const VI_TU = 2.2;
const O2 = 2, N = (BIEN * 2) / O2, SAU = 2.4, MAT = -0.6;

export class Vung {
  nha: NhaThat[] = []; duong: Duong[] = []; r0: number; pho: boolean;
  /** Loại đất theo ô 2 m. */
  loai = new Uint8Array(N * N); /** Lòng đường theo ô 1 m: 1 đường xe, 2 lối đi. */ private lo = new Uint8Array(BIEN * 2 * BIEN * 2);
  /** Độ ngập 0…1 đã làm mềm bờ. */
  private ngap: Float32Array | null = null; coNuoc = false;
  /** Mật độ xây dựng theo ô 20 m: khu nhà san sát thì nền là bê tông, sân gạch chứ không phải cỏ. */ private mat = new Float32Array(48 * 48);
  cau: (Floor & { w: number })[] = []; private kit: Kit;
  constructor(kit: Kit, d: VungPlan, cao: Cao) {
    this.kit = kit; this.r0 = d.r; for (let i = 0; i < d.h.length; i += 7) this.nha.push({ x: d.h[i] / 10, z: d.h[i + 1] / 10, hw: d.h[i + 2] / 10, hd: d.h[i + 3] / 10, a: (d.h[i + 4] * Math.PI) / 180, lv: d.h[i + 5], mai: d.h[i + 6] });
    this.pho = kit.biome === 'city' || this.nha.length > 420;
    for (const q of d.d) { const p: [number, number][] = []; for (let i = 2; i < q.length; i += 2) p.push([q[i] / 10, q[i + 1] / 10]); this.duong.push({ w: q[0] / 10, k: q[1], p }); }
    // Hồ, sông chỉ hạ được ở nơi mặt đất thật gần ngang chân di tích; nước trên sườn cao thì bỏ. Cảnh biển đã có mặt nước riêng.
    for (const q of d.m) { const p: [number, number][] = []; for (let i = 1; i < q.length; i += 2) p.push([q[i], q[i + 1]]); if (q[0] === 3) { if (kit.water === 'sea') continue; const c = p.reduce((s, v) => [s[0] + v[0] / p.length, s[1] + v[1] / p.length], [0, 0]); if (Math.abs(cao(c[0], c[1])) > 7) continue; } this.to(p, q[0]); }
    this.lamBo(); if (kit.water === 'sea') this.nha = this.nha.filter((h) => cao(h.x, h.z) > 0.35);
    { const y0 = kit.ground(kit.start.x, kit.start.z); this.nha = this.nha.filter((h) => kit.ground(h.x, h.z) - y0 < 6); } // đồi dựng tay không có nhà dân thật ở trên
    if (this.ngap) this.nha = this.nha.filter((h) => [-1, 0, 1].every((a) => this.uot(h.x + a * h.hw * Math.cos(h.a), h.z + a * h.hw * Math.sin(h.a)) < 0.08));
    for (const o of this.duong) if (o.k < 3) this.keLo(o); this.bacCau(cao);
    const g = new Float32Array(48 * 48); for (const h of this.nha) g[Math.floor(h.z / 20 + 24) * 48 + Math.floor(h.x / 20 + 24)] += h.hw * h.hd * 4; for (let j = 1; j < 47; j++) for (let i = 1; i < 47; i++) { let s = 0; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) s += g[(j + a) * 48 + i + b]; this.mat[j * 48 + i] = s / 3600; }
  }
  /** Chỗ này nằm trong khu nhà san sát không: nền lát, hầu như không cây cỏ dại. */
  tham(x: number, z: number): boolean {
    if (x * x + z * z < (this.r0 + 6) ** 2 || this.dat(x, z)) return false; const u = x / 20 + 23.5, v = z / 20 + 23.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i > 46 || j > 46) return this.kit.biome === 'city'; const s = u - i, t = v - j, o = j * 48 + i, m = this.mat;
    return (m[o] * (1 - s) + m[o + 1] * s) * (1 - t) + (m[o + 48] * (1 - s) + m[o + 49] * s) * t > (this.kit.biome === 'city' ? 0.06 : 0.15);
  }
  private nenO: Uint8Array | null = null;
  /** Loại nền từng ô 1 m để vẽ mặt đất: 0 tự nhiên, 1 ruộng, 2 cát, 3 nền lát của khu nhà san sát. */
  get nen(): Uint8Array {
    if (this.nenO) return this.nenO; const S = BIEN * 2, a = (this.nenO = new Uint8Array(S * S)); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = i + 0.5 - BIEN, z = j + 0.5 - BIEN, l = this.dat(x, z); a[j * S + i] = l === 1 ? 1 : l === 7 ? 2 : !l && this.tham(x, z) ? 3 : 0; } return a;
  }
  /** Tô đa giác vào lưới loại đất theo từng hàng ô. */
  private to(p: [number, number][], v: number) {
    let z0 = 1e9, z1 = -1e9; for (const q of p) { z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    for (let j = Math.max(0, Math.floor((z0 + BIEN) / O2)); j <= Math.min(N - 1, Math.floor((z1 + BIEN) / O2)); j++) {
      const z = (j + 0.5) * O2 - BIEN, xs: number[] = []; for (let i = 0, k = p.length - 1; i < p.length; k = i++) if (p[i][1] > z !== p[k][1] > z) xs.push(((p[k][0] - p[i][0]) * (z - p[i][1])) / (p[k][1] - p[i][1]) + p[i][0]); xs.sort((a, b) => a - b);
      for (let e = 0; e + 1 < xs.length; e += 2) for (let i = Math.max(0, Math.ceil((xs[e] + BIEN) / O2 - 0.5)); i <= Math.min(N - 1, (xs[e + 1] + BIEN) / O2 - 0.5); i++) this.loai[j * N + i] = v;
    }
  }
  private lamBo() {
    const a = new Float32Array(N * N), r = Math.max(this.r0 + 16, 172); let co = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (this.loai[j * N + i] === 3) { const d = Math.hypot((i + 0.5) * O2 - BIEN, (j + 0.5) * O2 - BIEN); if (d < r) { this.loai[j * N + i] = 0; continue; } a[j * N + i] = 1; co++; }
    if (co < 12) return; this.coNuoc = true; const b = new Float32Array(N * N), mo = (s: Float32Array, t: Float32Array, k: number, l: number) => { for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) { let q = 0; for (let e = -2; e <= 2; e++) q += s[u * l + Math.max(0, Math.min(N - 1, v + e)) * k]; t[u * l + v * k] = q / 5; } };
    mo(a, b, 1, N); mo(b, a, N, 1); this.ngap = a;
  }
  /** Mức ngập 0…1 tại một điểm. */
  uot(x: number, z: number): number {
    const a = this.ngap; if (!a) return 0; const u = (x + BIEN) / O2 - 0.5, v = (z + BIEN) / O2 - 0.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return 0; const s = u - i, t = v - j, o = j * N + i;
    return (a[o] * (1 - s) + a[o + 1] * s) * (1 - t) + (a[o + N] * (1 - s) + a[o + N + 1] * s) * t;
  }
  /** Hạ lòng sông hồ dưới mực nước chung của cảnh. */
  khoet(x: number, z: number, h: number): number { const n = this.uot(x, z); if (n < 0.02) return h; const t = smooth(0.12, 0.62, n); return h + (MAT - SAU * smooth(0.4, 1, n) - 0.2 - h) * t; }
  dat(x: number, z: number): number { const i = Math.floor((x + BIEN) / O2), j = Math.floor((z + BIEN) / O2); return i < 0 || j < 0 || i >= N || j >= N ? 0 : this.loai[j * N + i]; }
  private keLo(o: Duong) {
    const S = BIEN * 2, w = o.w / 2 + 0.5, v = o.k === 0 || o.w > 4.2 ? 1 : 2;
    for (let e = 0; e + 1 < o.p.length; e++) { const [ax, az] = o.p[e], [bx, bz] = o.p[e + 1], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; for (let j = Math.max(0, Math.floor(Math.min(az, bz) - w + BIEN)); j <= Math.min(S - 1, Math.max(az, bz) + w + BIEN); j++) for (let i = Math.max(0, Math.floor(Math.min(ax, bx) - w + BIEN)); i <= Math.min(S - 1, Math.max(ax, bx) + w + BIEN); i++) { const x = i + 0.5 - BIEN, z = j + 0.5 - BIEN, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < w && this.lo[j * S + i] !== 1) this.lo[j * S + i] = v; } }
  }
  /** 0 không phải đường, 1 đường xe chạy, 2 lối đi bộ. */
  tren(x: number, z: number): number { const i = Math.floor(x + BIEN), j = Math.floor(z + BIEN), S = BIEN * 2; return i < 0 || j < 0 || i >= S || j >= S ? 0 : this.lo[j * S + i]; }
  /** Đường cắt qua sông, kênh thì bắc cầu: mặt cầu là các nhịp sàn, hai đầu dốc xuống mặt đường. */
  private bacCau(cao: Cao) {
    if (!this.ngap) return;
    for (const o of this.duong) {
      if (o.k === 3 || o.w < 2.3) continue; const q: [number, number][] = [], L = 4; for (let e = 0; e + 1 < o.p.length; e++) { const [ax, az] = o.p[e], [bx, bz] = o.p[e + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / L)); for (let i = 0; i < n; i++) q.push([ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]); } q.push(o.p.at(-1)!);
      const n = q.length, xa = new Float32Array(n).fill(1e9); for (let i = 0; i < n; i++) if (this.uot(...q[i]) > 0.06) xa[i] = 0; for (let i = 1; i < n; i++) xa[i] = Math.min(xa[i], xa[i - 1] + 1); for (let i = n - 2; i >= 0; i--) xa[i] = Math.min(xa[i], xa[i + 1] + 1);
      const H = o.w > 5 ? 1.5 : 0.7, D = 5, y = (i: number) => Math.max(0.1, cao(...q[i])) * (xa[i] ? 1 : 0) + (0.1 + H * smooth(D, 0, xa[i])) * (xa[i] ? smooth(0, 1, 1 - xa[i] / D) : 1);
      for (let i = 0; i + 1 < n; i++) { if (Math.min(xa[i], xa[i + 1]) >= D) continue; const [ax, az] = q[i], [bx, bz] = q[i + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.2) continue; const s = (bx - ax) / l, c = (bz - az) / l; this.cau.push({ x: (ax + bx) / 2, z: (az + bz) / 2, hw: o.w / 2, hd: l / 2 + 0.12, c, s, y0: y(i), y1: y(i + 1), w: o.w }); }
    }
  }
  /** Khối va chạm của nhà; gọi sau khi cảnh trong đã rải xong người, cây. */
  vatCan(cao: Cao): Box[] { return this.nha.map((h) => { const y = cao(h.x, h.z); return { x: h.x, z: h.z, hw: h.hw, hd: h.hd, c: Math.cos(h.a), s: -Math.sin(h.a), y0: y - 3, y1: y + h.lv * 3.4 }; }); }
  /** Đường, sân nhà để vẽ lên ảnh mặt đất, nằm dưới các mảng lát của cảnh dựng tay. */
  lat(): PaveOp[] {
    const o: PaveOp[] = []; if (this.pho) for (const h of this.nha) o.push({ t: 'rect', x: h.x, z: h.z, w: h.hw * 2 + 4.4, d: h.hd * 2 + 4.4, r: (-h.a * 180) / Math.PI, s: 'stone' }); else for (const h of this.nha) o.push({ t: 'rect', x: h.x, z: h.z, w: h.hw * 2 + 5, d: h.hd * 2 + 6, r: (-h.a * 180) / Math.PI, s: 'dirt' });
    if (this.pho) for (const d of this.duong) if (d.k === 0 && d.w >= 8) o.push({ t: 'path', p: d.p, w: d.w + 5, s: 'brick' });
    for (const d of [...this.duong].sort((a, b) => Number(b.k) - Number(a.k) || a.w - b.w)) o.push({ t: 'path', p: d.p, w: d.w, s: (['asphalt', this.pho ? 'brick' : 'concrete', 'dirt', 'dirt'] as const)[d.k] }); return o;
  }
  /** Cây thật theo loại đất: rừng rậm, ruộng trống có lúa, phố có cây ven đường, làng có tre và cau quanh nhà. */
  cay(cao: Cao, mat: number): PlantI[] {
    const r = rng(hash(this.kit.id + 'vung')), out: PlantI[] = [], o = new Set<number>(), nha = new Map<number, NhaThat[]>(), kh = (x: number, z: number) => Math.floor(x / 24 + 40) * 128 + Math.floor(z / 24 + 40);
    for (const h of this.nha) { const R = Math.hypot(h.hw, h.hd) + 2; for (let i = Math.floor((h.x - R) / 24); i <= Math.floor((h.x + R) / 24); i++) for (let j = Math.floor((h.z - R) / 24); j <= Math.floor((h.z + R) / 24); j++) { const k = (i + 40) * 128 + j + 40, l = nha.get(k); if (l) l.push(h); else nha.set(k, [h]); } }
    const ban = (x: number, z: number, p: number) => { if (nha.get(kh(x, z))?.some((h) => { const c = Math.cos(h.a), s = Math.sin(h.a), dx = x - h.x, dz = z - h.z; return Math.abs(dx * c + dz * s) < h.hw + p && Math.abs(-dx * s + dz * c) < h.hd + p; })) return true; for (const [a, b] of [[0, 0], [p, 0], [-p, 0], [0, p], [0, -p]]) if (this.tren(x + a, z + b)) return true; return this.uot(x, z) > 0.1; };
    const trong = Math.max(this.r0 + 6, 142), dat = (k: Plant, x: number, z: number, s: number, p = 1.6) => { const d = Math.hypot(x, z); if (d < trong || d > BIEN + 30 || ban(x, z, p)) return false; const h = cao(x, z); if (this.kit.water === 'sea' && h < 0.3) return false; if (p > 1) { const q = Math.floor(x / 3 + 200) * 512 + Math.floor(z / 3 + 200); if (o.has(q)) return false; o.add(q); } out.push({ kind: k, x, y: h, z, s: s * (0.88 + r() * 0.24), r: r() * 6.28, tint: r() }); return true; };
    const own = [...new Set(this.kit.plants.filter((p) => ['round', 'pine', 'bamboo', 'palm', 'areca', 'banana', 'melaleuca', 'flame'].includes(p.kind)).map((p) => p.kind))]; if (own.length < 2) own.push('round', 'bamboo'); const chon = (l: Plant[]) => l[Math.floor(r() * l.length)], hoang = ['forest', 'rock'].includes(this.kit.biome);
    if (this.pho) for (const d of this.duong) if (d.k === 0 && d.w >= 6) for (const s of [-1, 1]) { let e = 5 + r() * 8; for (let i = 0; i + 1 < d.p.length; i++) { const [ax, az] = d.p[i], [bx, bz] = d.p[i + 1], l = Math.hypot(bx - ax, bz - az); while (e < l) { const t = e / l, g = s * (d.w / 2 + 1.7); dat(r() < 0.8 ? 'round' : 'flame', ax + (bx - ax) * t + ((bz - az) / l) * g, az + (bz - az) * t - ((bx - ax) / l) * g, 0.75 + r() * 0.3, 0.8); e += 15 + r() * 12; } e -= l; } }
    for (const h of this.nha) if (!this.tham(h.x, h.z)) for (let i = 0; i < 3; i++) { const a = r() * 6.283, d = Math.hypot(h.hw, h.hd) + 2 + r() * 7; dat(chon(['areca', 'banana', 'bamboo', 'round', 'round', 'bush']), h.x + Math.sin(a) * d, h.z + Math.cos(a) * d, 0.8 + r() * 0.4); }
    const R = BIEN + 20, dien = Math.PI * (R * R - trong * trong), n = Math.round((dien / 95) * mat); let lua = 0;
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(trong * trong + r() * (R * R - trong * trong)), x = Math.sin(a) * d, z = Math.cos(a) * d, l = this.dat(x, z), q = r(), dam = this.tham(x, z) ? 0.03 : l === 2 ? 1 : l === 5 ? 0.6 : l === 4 ? 0.3 : l === 6 ? 0.42 : l === 1 ? 0.012 : l === 7 ? 0.02 : hoang ? 0.62 : this.pho ? 0.1 : this.kit.biome === 'sand' || this.kit.biome === 'dry' ? 0.07 : 0.16; if (q < dam) dat(r() < (l === 6 ? 0.85 : 0.36) ? 'bush' : l === 5 ? chon(['round', 'banana', 'areca']) : chon(own), x, z, 0.85 + r() * 0.6); }
    for (let i = 0; i < 26000 * mat && lua < 5200 * mat; i++) { const a = r() * 6.283, d = Math.sqrt(trong * trong + r() * (RONG * RONG - trong * trong)), x = Math.sin(a) * d, z = Math.cos(a) * d; if (this.dat(x, z) === 1 && dat('rice', x, z, 1, 0.4)) lua++; }
    return out;
  }
}
/** Địa hình thật tỉ lệ 1:1 quanh di tích, lấy mốc là độ cao trung bình ở vành 200 m. */
export function matDatThat(at: (x: number, z: number) => number, thap: boolean, giu: boolean): Cao { let m = 0; for (let i = 0; i < 12; i++) m += at(Math.sin(i * 0.5236) * 200, Math.cos(i * 0.5236) * 200) / 12; return (x, z) => { const y = at(x, z) - m; return thap ? 0.12 : giu ? Math.max(0.12, y) : y; }; }
