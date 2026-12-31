import * as THREE from 'three';

/** Vóc dáng và chuyển động dựng sẵn bởi scripts/build_people.py (MakeHuman CC0, CMU Mocap). */
export type BodyId = 'nu' | 'nam' | 'ba' | 'ong' | 'be';
export interface Clip { n: number; /** Hình mỗi giây. */ f: number; v: number; q: Int16Array; p: Int16Array; o: number }
interface Part { n: number; p: Int16Array; nr: Int8Array; uv: Int16Array; j: Uint8Array; w: Uint8Array; i: Uint16Array; l: Uint16Array; /** Độ dời khi nhắm mắt, mở miệng, cười. */ m: Int16Array | null }
interface Raw { meta: BodyData['meta']; joints: BodyData['joints']; parts: Record<string, Record<string, string | number>> }
export type TenClip = 'walk' | 'run' | 'idle' | 'idle2' | 'talk' | 'wave' | 'sweep' | 'sit' | 'bow';
/** Bộ thứ hai tải sau, chưa có thì nhân vật tạm đứng yên. */
export type TenThem = 'di_nu' | 'di_gia' | 'di_be' | 'di_cham' | 'di_mang' | 'ngoi' | 'ngoi2' | 'ngoi3' | 'an' | 'com' | 'uong' | 'uong2' | 'nghe' | 'cuoi' | 'thaicuc' | 'cao' | 'cuoc' | 'chat' | 'cheo' | 'cau' | 'lau' | 'nhat' | 'nhin' | 'nhin2' | 'cho' | 'cho_nu' | 'vuonvai' | 'noi2' | 'chiduong' | 'nhun';
export const MOTION = { clips: {} as Record<TenClip, Clip> & Partial<Record<TenThem, Clip>> };
const raw = (s: string) => { const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a.buffer; };
let base = ''; const texs = new Map<string, THREE.Texture>(), loader = new THREE.TextureLoader();

export class BodyData {
  meta: { h: number; headTop: number; headR: [number, number]; headC: [number]; waist: number; skin: string }; joints: { n: string; p: number; x: [number, number, number]; /** Trục gập của ngón tay. */ a?: [number, number, number] }[]; private parts = new Map<string, Part>(); private geos = new Map<string, THREE.BufferGeometry>();
  constructor(d: Raw) {
    this.meta = d.meta; this.joints = d.joints;
    for (const [k, q] of Object.entries(d.parts)) { const g = (x: string) => raw(q[x] as string); this.parts.set(k, { n: q.n as number, p: new Int16Array(g('p')), nr: new Int8Array(g('nr')), uv: new Int16Array(g('uv')), j: new Uint8Array(g('j')), w: new Uint8Array(g('w')), i: new Uint16Array(g('i')), l: new Uint16Array(g('l')), m: q.m ? new Int16Array(g('m')) : null }); }
  }
  /** Mức đung đưa của vải và tóc: 0 ở chỗ dính vào người, 1 ở mép buông. */
  private dua(ten: string, y: number, lo: number) {
    const w = this.meta.waist, c = this.joints[4].x[1], k = (v: number) => Math.min(1, Math.max(0, v));
    if (ten.startsWith('ta_')) return k((w - 0.04 - y) / (w - 0.04 - lo)); if (ten.startsWith('vay_')) return 0.5 * k((w - 0.12 - y) / (w - 0.12 - lo)); if (ten === 'hair_long01' || ten === 'hair_ponytail01') return 0.42 * k((c + 0.05 - y) / 0.24);
    if (ten === 'quan_rong') return 0.22 * k((lo + 0.3 - y) / 0.3); if (ten === 'ao_rong' || ten === 'ao_baba') return y > lo + 0.12 || y > w ? 0 : 0.2 * k((lo + 0.12 - y) / 0.12); return 0;
  }
  /** Gộp nhiều mảnh thành một lưới để mỗi người chỉ tốn vài lệnh vẽ. */
  geo(names: string[], lod: 0 | 1) {
    const key = names.join() + lod; let g = this.geos.get(key); if (g) return g; names = names.filter((n) => this.parts.has(n)); const P = names.map((n) => this.parts.get(n)!), n = P.reduce((a, p) => a + p.n, 0), pos = new Float32Array(n * 3), nr = new Int8Array(n * 4), uv = new Float32Array(n * 2), j = new Uint8Array(n * 4), w = new Uint8Array(n * 4), ix: number[] = [], A = new Int16Array(n * 4), B = new Int16Array(n * 4), yc = this.joints[5].x[1] + 0.055 * (this.meta.h / 1.6); let o = 0, ip = 0;
    for (const p of P) { const ten = names[ip++]; let lo = 9; for (let i = 0; i < p.n; i++) lo = Math.min(lo, p.p[i * 3 + 1] / 10000); for (let i = 0; i < p.n; i++) { const e = (o + i) * 4, y = p.p[i * 3 + 1] / 10000; if (p.m) { const mat = y > yc ? 0 : 3; for (let q = 0; q < 3; q++) { A[e + q] = p.m[i * 9 + mat + q] * 10; B[e + q] = p.m[i * 9 + 6 + q] * 10; } A[e + 3] = mat ? 32767 : 0; } B[e + 3] = Math.round(this.dua(ten, y, lo) * 32767); }
      for (let i = 0; i < p.n * 3; i++) pos[o * 3 + i] = p.p[i] / 10000; nr.set(p.nr, o * 4); for (let i = 0; i < p.n; i++) { uv[(o + i) * 2] = p.uv[i * 2] / 4096; uv[(o + i) * 2 + 1] = p.uv[i * 2 + 1] / 4096; } j.set(p.j, o * 4); w.set(p.w, o * 4); for (const i of lod ? p.l : p.i) ix.push(i + o); o += p.n; }
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(j, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); g.setAttribute('bdA', new THREE.BufferAttribute(A, 4, true)); g.setAttribute('bdB', new THREE.BufferAttribute(B, 4, true)); g.setIndex(ix); this.geos.set(key, g); return g;
  }
  tex(f: string) { let t = texs.get(f); if (!t) { t = loader.load(base + f); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; texs.set(f, t); } return t; }
}
const bodies = new Map<BodyId, BodyData>();
/** Vóc dáng không tải được thì dùng tạm vóc dáng cùng giới. */
export const body = (id: BodyId) => bodies.get(id) ?? bodies.get(id === 'ong' ? 'nam' : 'nu') ?? bodies.get('nu')!;
export async function loadPeople(url: string) {
  base = url; const get = async (f: string) => { const r = await fetch(url + f); if (!r.ok) throw new Error(f); return r.json(); };
  // Người già, trẻ em phải có trước khi dựng cảnh: cơ thể thay thế không có đủ mảnh tóc, trang phục của họ. Tải hỏng thì vẫn dùng tạm được.
  const more = Promise.all((['ong', 'ba', 'be'] as const).map((k) => get(`${k}.json`).then((d) => bodies.set(k, new BodyData(d))).catch(() => undefined)));
  const [m, a, b] = await Promise.all([get('motion.json'), get('nu.json'), get('nam.json'), more]); bodies.set('nu', new BodyData(a)); bodies.set('nam', new BodyData(b));
  nap(m.clips); void get('motion2.json').then((d) => nap(d.clips)).catch(() => undefined);
}
function nap(l: Record<string, { n: number; v: number; q: string; p: string; fps: number }>) {
  for (const [k, c] of Object.entries(l)) { const q = new Int16Array(raw(c.q)), p = new Int16Array(raw(c.p)), clip: Clip = { n: c.n, f: c.fps, v: c.v, q, p, o: 0 }; MOTION.clips[k as 'walk'] = clip;
    // Pha 0 là lúc chân trái vươn xa nhất về trước, để đi và chạy khớp nhịp khi trộn.
    if (c.v) { let best = 1e9; for (let i = 0; i < c.n; i++) { const o = (i * 22 + 14) * 4, x = q[o] * (q[o + 3] < 0 ? -1 : 1); if (x < best) { best = x; clip.o = i / c.n; } } } }
}
export function sample(c: Clip, u: number, q: Float32Array, p: Float32Array) {
  const x = u * c.n, i = Math.floor(x) % c.n, k = (i + 1) % c.n, t = x - Math.floor(x), N = 22 * 4;
  for (let b = 0; b < N; b += 4) { const a = i * N + b, e = k * N + b; let d = 0; for (let j = 0; j < 4; j++) d += c.q[a + j] * c.q[e + j]; const s = d < 0 ? -1 : 1; for (let j = 0; j < 4; j++) q[b + j] = (c.q[a + j] * (1 - t) + c.q[e + j] * s * t) / 32767; }
  for (let j = 0; j < 3; j++) p[j] = (c.p[i * 3 + j] * (1 - t) + c.p[k * 3 + j] * t) / 10000;
}
