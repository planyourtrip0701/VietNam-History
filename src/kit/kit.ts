import { laTuong, TUONG_DA } from './da.ts';
import type { NhaPho } from './mat-tien.ts';
import * as THREE from 'three';
import { fbm, hash, rng, smooth, type Rng } from '../core/random.ts';
import { dress } from './dress.ts';
import { CANH, chonDang, moiTruong, TAN, type Dang, type MoiTruong } from './moi-truong.ts';

/**
 * Kit ghi lại toàn bộ hình khối của một địa điểm: hình học gộp theo vật liệu, địa hình,
 * nền, cây cối, vật cản, sàn đi được và điểm thuyết minh. Kit không đụng tới DOM/WebGL
 * nên chạy được trong Node để kiểm thử; `realize.ts` mới biến nó thành mesh.
 * Đơn vị: mét. Trục +x = đông, +z = nam. Mặt trước công trình quay về +z.
 */
export type Mat = 'plaster' | 'brick' | /** đá đục phẳng */ 'stone' | /** đá đục phẳng xây thành khối, có mạch */ 'dakhoi' | /** tường đá hộc xếp mạch */ 'dahoc' | /** đá ong */ 'daong' | 'betong' | 'wood' | 'tile' | 'metal' | 'gold' | 'rock' | 'thatch' | /** mặt ruộng lúa dày bông */ 'ruong' | 'glow' | 'glass' | 'smooth' | /** gạch bông */ 'bong' | /** vách kính nhà cao tầng */ 'kinh' | /** gạch Chăm mạch rất mảnh */ 'cham' | /** tường vôi lâu năm, địa y đen chảy thành vệt */ 'voico' | 'nha1' | 'nha2' | 'nha3' | /** căn phòng vẽ bằng shader sau ô cửa */ 'phong' | /** bảng hiệu dùng chung một ảnh chữ */ 'bien';
export type Pave = 'brick' | 'stone' | 'dirt' | 'sand' | 'asphalt' | 'grass' | 'rice' | 'riceripe' | 'concrete' | 'tea' | 'flower' | 'salt' | 'wood';
export type Plant = 'round' | 'banyan' | 'pine' | 'palm' | 'areca' | 'bamboo' | 'banana' | 'mangrove' | 'melaleuca' | 'frangipani' | 'flame' | 'peach' | 'bush' | 'hedge' | 'tea' | 'rice' | 'lotus' | 'reed' | 'cactus' | 'buckwheat';
export type Biome = 'grass' | 'forest' | 'sand' | 'dry' | 'rock' | 'red' | 'mud' | 'city';
/** Kiểu đồ vật bày quanh lối đi: xem `dress.ts`. */
export type Theme = 'phe-tich' | 'den' | 'lang' | 'pho' | 'bien' | 'nui' | 'lich-su' | 'khong';
/** Cửa hai cánh tự mở khi có người tới gần; chỉ là hình vẽ, không cản đường. */
export interface Cua { kieu: 'ban' | 'van' | 'kinh'; w: number; h: number; mau: number; m: THREE.Matrix4; x: number; y: number; z: number }
export type DynKind = 'bob' | 'spin' | 'sail';

export interface Bucket { pos: number[]; nor: number[]; uv: number[]; col: number[]; /** Mỗi tam giác 4 số: chiều cao tới từng cạnh gãy (`XA` nếu cạnh nằm trong mặt phẳng) và độ dày cho phép vát. */ gay: number[] }
export const XA = 6e4;
export interface Box { x: number; z: number; hw: number; hd: number; c: number; s: number; y0: number; y1: number }
export interface Floor { x: number; z: number; hw: number; hd: number; c: number; s: number; y0: number; y1: number }
/** Gian trong nhà đi vào được: khung hộp để biết nhân vật đang ở trong, và điểm đứng thử của kiểm thử. */
export interface Room { x: number; z: number; hw: number; hd: number; c: number; s: number; y0: number; y1: number; name: string; tx: number; tz: number }
export interface Spot { x: number; y: number; z: number; name: string; text: string; auto?: 0 | 1 | 2 }
export interface Sign { text: string; w: number; h: number; m: THREE.Matrix4; bg: string; fg: string; vertical: boolean; tron: boolean }
export interface Flag { m: THREE.Matrix4; w: number; kind: 'vn' | 'fest' | 'buddha' }
export interface PlantI { kind: Plant; x: number; y: number; z: number; s: number; r: number; tint: number; /** Dáng tán đã chọn cho cây lá rộng. */ dang?: Dang }
/** Bản quét thật đặt trong cảnh; w, d là kích thước chiếm chỗ (m) để cây và nhà không mọc đè lên. */
export interface ScanRef { id: string; x: number; y: number; z: number; r: number; s: number; w: number; d: number; solid: boolean }
export interface Npc { x: number; y: number; z: number; r: number; outfit: string; act: 'idle' | 'wave' | 'sit'; auto?: 0 | 1 | 2 }
export interface Fall { m: THREE.Matrix4; w: number; h: number; tam?: (u: number, t: number) => V3 }
/** Tượng người hoặc linh thú, tạc từ mẫu cơ thể thật; `realize.ts` nướng dáng rồi phủ đá, đồng, gỗ sơn. */
export interface Figure { m: THREE.Matrix4; kind: 'person' | 'animal'; id: string; pose: string; mat: Mat; color: number; h: number; /** Đặt trong `fine`: chỉ vẽ khi lại gần. */ near?: boolean }
export interface Lamp { x: number; y: number; z: number; color: number; power: number; /** Chỉ thắp ban đêm. */ night?: boolean }
export type PaveOp =
  | { t: 'rect'; x: number; z: number; w: number; d: number; r: number; s: Pave; /** Đất canh tác: nằm dưới đường thật của OSM. */ nen?: boolean }
  | { t: 'circle'; x: number; z: number; rad: number; s: Pave }
  | { t: 'path'; p: [number, number][]; w: number; s: Pave };
type HeightOp = (x: number, z: number, h: number) => number;
export type V3 = [number, number, number];
export interface PartOpt { rx?: number; ry?: number; rz?: number; solid?: boolean }

const D = Math.PI / 180;
const _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();

export const C = {
  white: 0xf4efe2, cream: 0xe9d8ae, ochre: 0xe2b04a, wall: 0xd9b36a, red: 0xa8281c, lacquer: 0x8c1f14, vermilion: 0xc8341f,
  wood: 0x6b4226, dark: 0x3d2a1c, stone: 0xa9a69c, darkstone: 0x6f6d68, sandstone: 0xc9b48a, brick: 0x9c6450, cham: 0xa57662,
  tile: 0x8f4a35, tileOld: 0x7d4a36, tileYellow: 0xe0a024, tileGreen: 0x2f7d5b, tileGrey: 0x5b5d60, gold: 0xf0bf3c, jade: 0x3f8f77,
  moss: 0x6f8452, thatch: 0xb0925a, bamboo: 0xc7a45c, concrete: 0xc3c0b8, black: 0x24221f, bronze: 0x7a6234, green: 0x3f7d3a, blue: 0x3b78a8, pink: 0xdf8a86,
} as const;

const lin = (v: number) => { const c = v / 255; return c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
/** Sáu mặt hộp đơn vị [trục, dấu, 6 đỉnh], lấy đúng thứ tự đỉnh của BoxGeometry. */
const BOX: [number, number, number[]][] = (() => { const g = new THREE.BoxGeometry(2, 2, 2).toNonIndexed(), p = [...g.getAttribute('position').array], n = g.getAttribute('normal'); return Array.from({ length: 6 }, (_, i) => { const a = [n.getX(i * 6), n.getY(i * 6), n.getZ(i * 6)], x = a.findIndex((v) => Math.abs(v) > 0.5); return [x, a[x], p.slice(i * 18, i * 18 + 18)]; }); })();
const TRONG: { boxes: Box[]; posts: { x: number; z: number; r: number; y0: number; y1: number }[]; floors: Floor[] } = { boxes: [], posts: [], floors: [] };
const vP = Array.from({ length: 3 }, () => new THREE.Vector3()), vN = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3();
/** Tìm cạnh gãy lồi (góc giữa hai mặt trên ~37°) của lưới bất kỳ, ghi chiều cao thật tới từng cạnh cho mỗi tam giác. */
function canhGay(p: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, m: THREE.Matrix4, flip: boolean, out: number[]) {
  const n = p.count / 3, id = new Map<number, number>(), V: number[] = [], P: number[] = [], N: number[] = [], C: number[] = [], H: number[] = [], E = new Map<number, number[]>(); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const sc = [0, 1, 2].map((i) => vA.setFromMatrixColumn(m, i).length());
  for (let i = 0; i < p.count; i++) { const k = flip ? i - (i % 3) + (2 - (i % 3)) : i, x = p.getX(k), y = p.getY(k), z = p.getZ(k); lo = [Math.min(lo[0], x), Math.min(lo[1], y), Math.min(lo[2], z)]; hi = [Math.max(hi[0], x), Math.max(hi[1], y), Math.max(hi[2], z)]; const q = Math.round(x * 2000) * 73856093 + Math.round(y * 2000) * 19349663 + Math.round(z * 2000) * 83492791; let v = id.get(q); if (v === undefined) id.set(q, (v = id.size)); V.push(v); vA.set(x, y, z).applyMatrix4(m); P.push(vA.x, vA.y, vA.z); }
  for (let t = 0; t < n; t++) { for (let j = 0; j < 3; j++) vP[j].fromArray(P, (t * 3 + j) * 3); vN.crossVectors(vA.subVectors(vP[1], vP[0]), vB.subVectors(vP[2], vP[0])); const S = vN.length(); vN.multiplyScalar(1 / (S || 1)); N.push(vN.x, vN.y, vN.z); for (let a = 0; a < 3; a++) C.push((vP[0].getComponent(a) + vP[1].getComponent(a) + vP[2].getComponent(a)) / 3);
    for (let j = 0; j < 3; j++) { const a = (j + 1) % 3, c = (j + 2) % 3, L = vP[a].distanceTo(vP[c]); H.push(L > 1e-6 ? S / L : XA); const u = V[t * 3 + a], w = V[t * 3 + c], key = u < w ? u * 65536 + w : w * 65536 + u, l = E.get(key); if (l) l.push(t); else E.set(key, [t]); } }
  const day = Math.min(...[0, 1, 2].map((i) => (hi[i] - lo[i]) * sc[i])) * 0.2;
  for (let t = 0; t < n; t++) { for (let j = 0; j < 3; j++) { const u = V[t * 3 + ((j + 1) % 3)], w = V[t * 3 + ((j + 2) % 3)], l = E.get(u < w ? u * 65536 + w : w * 65536 + u)!; let g = false; for (const o of l) if (o !== t && N[t * 3] * N[o * 3] + N[t * 3 + 1] * N[o * 3 + 1] + N[t * 3 + 2] * N[o * 3 + 2] < 0.8 && (C[o * 3] - C[t * 3]) * N[t * 3] + (C[o * 3 + 1] - C[t * 3 + 1]) * N[t * 3 + 1] + (C[o * 3 + 2] - C[t * 3 + 2]) * N[t * 3 + 2] < 0) g = true; out.push(g ? Math.min(H[t * 3 + j], XA) : XA); } out.push(day); }
}
const RUNG = new Set<Plant>(['round', 'pine', 'bamboo', 'flame', 'melaleuca', 'banana', 'areca', 'palm', 'banyan']);
export class Kit {
  readonly id: string;
  readonly rand: Rng;
  buckets = new Map<Mat, Bucket>();
  /** Chi tiết chỉ thấy khi lại gần, gộp theo ô 32 m để cảnh xa không phải vẽ. */
  near = new Map<string, { mat: Mat; x: number; z: number; /** Nửa cạnh ô và phần tầm nhìn được dùng. */ half: number; k: number; b: Bucket }>(); private isFine = false; private isIn = 0;
  /** Tắt khi chỉ cần kiểm tra va chạm, đường đi. */
  static detail = true;
  /** Ghi thông tin cạnh gãy để shader bo và làm mòn mép khối (chỉ mức Cao). */
  static vat = false;
  figures: Figure[] = []; theme: Theme | null = null;
  boxes: Box[] = []; posts: { x: number; z: number; r: number; y0: number; y1: number }[] = [];
  floors: Floor[] = []; rooms: Room[] = []; spots: Spot[] = []; signs: Sign[] = []; flags: Flag[] = [];
  plants: PlantI[] = []; npcs: Npc[] = []; falls: Fall[] = []; lamps: Lamp[] = []; paves: PaveOp[] = [];
  dyn: { kind: DynKind; kit: Kit; x: number; y: number; z: number; r: number; speed: number }[] = [];
  cuas: Cua[] = []; /** Đèn lồng treo, đung đưa theo gió. */ dens: { m: THREE.Matrix4; mau: number }[] = []; /** Gốc khói nhang. */ khois: [number, number, number][] = []; /** Kit con của vật chuyển động: đèn lồng dựng liền khối. */ phu = false;
  heights: HeightOp[] = []; scans: ScanRef[] = [];
  /** Độ cao và vật chắn lấy từ bản quét, có sau khi tải xong dữ liệu. */
  field: { h(x: number, z: number): number | null; wall(x: number, z: number): boolean } | null = null;
  /** Độ hạ lưới nền chỉ để vẽ, ở nơi mặt đất đã có hình khối riêng phủ lên (ruộng bậc thang). */
  chim: ((x: number, z: number) => number) | null = null; /** Thửa ruộng tại một điểm đang xanh hay chín, khi bậc ruộng tự quyết định thay cho nền lát. */ thua: ((x: number, z: number) => 'rice' | 'riceripe' | null) | null = null;
  /** Hang động khoét trong khối núi của cảnh. */
  hang: import('./hang.ts').Hang | null = null;
  /** Nhân vào màu cát của nền, cho bãi cát trắng. */ cat: V3 = [1, 1, 1]; biome: Biome = 'grass';
  start: { x: number; z: number; r: number; y?: number } = { x: 0, z: 70, r: 180 };
  /** Bán kính khu dựng tay. */
  radius = 130;
  /** Vành ngoài theo bản đồ thật, có sau khi tải dữ liệu; khi đó đi được tới `RONG`. */
  vung: import('./vung.ts').Vung | null = null;
  water: 'none' | 'local' | 'sea' = 'none';
  waterColor = 0x2f7f86;
  /** Độ đục của nước: 0 trong, 1 đặc màu (phù sa, nước tràm, mặt bèo phủ kín thì ít phản chiếu trời). Để trống: biển 0, hồ ao sông trong đất liền 0,35. */
  duc: number | null = null;
  /** Màu ngói mũi cổ đã xuống nước của cả di tích, thay cho nâu đỏ mặc định; để trống nếu mái mới lợp. */
  ngoi: number | null = null;
  cave: { r: number; h: number; color: number; long: number } | null = null;
  /** Tỉ lệ nhà cao tầng ở phông nền đô thị. */
  skyline = 0;
  /** Phố cổ thấp tầng: nhà quanh khu dựng theo tường vàng, mái ngói. */
  oldTown = false;
  /** Phố cổ thấp tầng tường vàng mái ngói như Hội An: vành ngoài cũng giữ dáng đó. */
  phoVang = false;
  /** Khu dân cư, không mở cửa hàng ở tầng trệt. */
  dan = false;
  /** Nhà dân quanh di tích, mặt tiền dựng khi nhân vật tới gần. */
  nhaPho: NhaPho[] = [];
  /** Góc bắc thật so với trục cảnh (độ) và đã có mặt bằng thật quanh cảnh hay chưa. */
  north = 0; real = false;
  /** Cao độ mặt dưới của biển mây, `null` là không có. */
  clouds: number | null = null;
  /** Môi trường thực vật, xếp khi dựng xong. */ moiTruong: MoiTruong = 'dong-bang';
  mist = 0; /** Độ phong hoá của gạch lộ thiên (địa y, rêu, mảng thâm): 0 mới, 1 rất cũ; −1 là suy theo loại di tích. */ reu = -1; /** Trong bán kính này cỏ được xén ngắn, ngoài ra là cỏ dại; −1 là suy theo loại di tích. */ xen = -1; /** Sân, lối đi lát gạch Bát Tràng vuông 30 cm, viên cũ viên mới lẫn nhau. */ batTrang = false; /** Đang dựng phần tường vôi cổ: 'plaster' đổi thành 'voico'. */ private voiXua = false;
  /** Dựng phần tường vôi cổ chưa quét lại: mọi khối 'plaster' bên trong đổi sang vữa ố địa y. */
  vuaCo(fn: () => void) { const o = this.voiXua; this.voiXua = true; fn(); this.voiXua = o; }
  /** Từ bán kính này trở ra, sườn đồi phủ kín rừng thay vì cỏ. */ rung = 170;
  grassy = 1; steepRock = false; /** Nền cát từ độ cao này trở lên phủ cỏ rừng (đồi ven biển); 0 = không. */ xanh = 0; /** Bán kính đã dựng tay toàn bộ: không vẽ thêm đường, nhà của bản đồ thật vào đây. */ thoang = 0; /** Nhuộm màu nền (cát đỏ, đất đỏ). */ nhuom = 0xffffff;
  /** Bỏ phần địa hình thật ở xa (đảo giữa biển, trong hang). */
  backdrop = true;
  private stack = [new THREE.Matrix4()];

  /** Việc hoãn tới lúc dựng xong, ví dụ rải cây khi đã biết hết lối đi và nền nhà. */
  later: (() => void)[] = [];
  /** Vật liệu thay cho `stone` ở mảng tường lớn. */
  tuongDa: Mat;
  constructor(id: string) { this.id = id; this.rand = rng(hash(id)); this.tuongDa = TUONG_DA[id] ?? 'dakhoi'; }

  // ---------- hệ toạ độ ----------
  get m() { return this.stack[this.stack.length - 1]; }
  at(x: number, y: number, z: number, r: number, fn: () => void, s: number | V3 = 1) {
    const sc = typeof s === 'number' ? _v.set(s, s, s) : _v.set(...s);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(0, r * D, 0)), sc);
    this.stack.push(m.premultiply(this.m)); fn(); this.stack.pop();
  }
  /** Nghiêng hình khối quanh trục z cục bộ (độ), chỉ dùng cho hình vẽ, không đặt `solid` hay `floor` bên trong. */
  nghieng(deg: number, fn: () => void) { this.stack.push(new THREE.Matrix4().makeRotationZ(deg * D).premultiply(this.m)); fn(); this.stack.pop(); }
  /** Đặt lên mặt đất tại (x, z) rồi san phẳng nền xung quanh nếu có `flat`. */
  on(x: number, z: number, r: number, fn: () => void, s: number | V3 = 1, flat = 0) {
    if (flat) this.flat(x, z, flat);
    this.at(x, this.ground(x, z), z, r, fn, s);
  }
  ring(n: number, r: number, fn: (i: number, a: number) => void, start = 0, sweep = 360) {
    for (let i = 0; i < n; i++) {
      const a = start + (sweep * i) / (sweep === 360 ? n : Math.max(1, n - 1));
      this.at(Math.sin(a * D) * r, 0, Math.cos(a * D) * r, a, () => fn(i, a));
    }
  }
  row(n: number, gap: number, fn: (i: number) => void) {
    for (let i = 0; i < n; i++) this.at((i - (n - 1) / 2) * gap, 0, 0, 0, () => fn(i));
  }
  world(x: number, y: number, z: number): V3 { _v.set(x, y, z).applyMatrix4(this.m); return [_v.x, _v.y, _v.z]; }

  // ---------- hình khối ----------
  private bucket(mat: Mat): Bucket {
    if (this.voiXua && mat === 'plaster') mat = 'voico';
    let b: Bucket | undefined;
    if (this.isFine) {
      const e = this.m.elements, S = this.isIn ? 12 : 32, cx = Math.floor(e[12] / S), cz = Math.floor(e[14] / S), key = `${mat}|${cx}|${cz}${this.isIn ? '|' + this.isIn : ''}`; let q = this.near.get(key);
      if (!q) this.near.set(key, (q = { mat, x: (cx + 0.5) * S, z: (cz + 0.5) * S, half: S / 2, k: this.isIn || 1, b: { pos: [], nor: [], uv: [], col: [], gay: [] } })); b = q.b;
    } else { b = this.buckets.get(mat); if (!b) this.buckets.set(mat, (b = { pos: [], nor: [], uv: [], col: [], gay: [] })); }
    return b;
  }
  /** Hộp là hình dùng nhiều nhất: ghi thẳng 36 đỉnh, khỏi dựng BufferGeometry; kết quả trùng với `add(BoxGeometry)`. */
  private addBox(mat: Mat, color: number, w: number, h: number, d: number, local: THREE.Matrix4) {
    const b = this.bucket(mat), m = _m.multiplyMatrices(this.m, local); if (m.determinant() < 0) { this.add(mat, color, new THREE.BoxGeometry(w, h, d), local); return; }
    const e = m.elements, r = lin((color >> 16) & 255), g = lin((color >> 8) & 255), l = lin(color & 255), s = [w / 2, h / 2, d / 2], L = [0, 4, 8].map((c) => Math.hypot(e[c], e[c + 1], e[c + 2]));
    const T = [L[0] * w, L[1] * h, L[2] * d], day = Math.min(...T) * 0.2;
    for (const [ax, sg, v] of BOX) {
      if (Kit.vat) for (const o of [0, 9]) { // cạnh chéo của mặt chữ nhật là cạnh dài nhất: không phải cạnh gãy
        const P = [0, 3, 6].map((i) => [v[o + i] * T[0], v[o + i + 1] * T[1], v[o + i + 2] * T[2]]), l = [0, 1, 2].map((i) => { const a = P[(i + 1) % 3], c = P[(i + 2) % 3]; return Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) / 2; }), x = l[0] > l[1] && l[0] > l[2] ? 0 : l[1] > l[2] ? 1 : 2, y = (x + 1) % 3, z = (x + 2) % 3, k = [XA, XA, XA];
        k[y] = l[z]; k[z] = l[y]; b.gay.push(k[0], k[1], k[2], day);
      }
      const c = ax * 4, q = sg / (L[ax] || 1), nx = e[c] * q, ny = e[c + 1] * q, nz = e[c + 2] * q;
      for (let i = 0; i < 18; i += 3) { const x = v[i] * s[0], y = v[i + 1] * s[1], z = v[i + 2] * s[2]; b.pos.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); b.nor.push(nx, ny, nz); const iu = ax === 0 ? 2 : 0, iv = ax === 1 ? 2 : 1, P = [x * L[0], y * L[1], z * L[2]], doc = mat === 'wood' && s[iv] * L[iv] > s[iu] * L[iu]; b.uv.push(P[doc ? iv : iu], P[doc ? iu : iv]); b.col.push(r, g, l); }
    }
  }
  add(mat: Mat, color: number, g: THREE.BufferGeometry, local?: THREE.Matrix4, gay = false) {
    const src = g.index ? g.toNonIndexed() : g;
    const b = this.bucket(mat);
    const m = local ? _m.multiplyMatrices(this.m, local) : _m.copy(this.m);
    const flip = m.determinant() < 0;
    _n.getNormalMatrix(m);
    const p = src.getAttribute('position'), n = src.getAttribute('normal'), keepUv = g.userData.uv === true, u = src.getAttribute('uv');
    const vc = src.getAttribute('color');
    const sx = _v.setFromMatrixColumn(m, 0).length(), sy = _v.setFromMatrixColumn(m, 1).length(), sz = _v.setFromMatrixColumn(m, 2).length();
    const cr = ((color >> 16) & 255) / 255, cg = ((color >> 8) & 255) / 255, cb = (color & 255) / 255;
    // đổi sRGB → linear cho vertex color
    const lin = (c: number) => (c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const lr = lin(cr), lg = lin(cg), lb = lin(cb);
    // ảnh vân gỗ chạy theo U: thớ phải theo chiều dài nhất của cấu kiện (cột dựng đứng, xà nằm ngang)
    const go = mat === 'wood' && !keepUv; let dx = 0, dy = 0, dz = 0; if (go) { g.computeBoundingBox(); const q = g.boundingBox!; dx = (q.max.x - q.min.x) * sx; dy = (q.max.y - q.min.y) * sy; dz = (q.max.z - q.min.z) * sz; }
    const uv = (a: number, c: number, la: number, lc: number) => { if (go && lc > la) b.uv.push(c, a); else b.uv.push(a, c); };
    if (Kit.vat) { if (gay) canhGay(p, m, flip, b.gay); else for (let i = 0; i < p.count; i += 3) b.gay.push(XA, XA, XA, 0); }
    for (let i = 0; i < p.count; i++) {
      const k = flip ? i - (i % 3) + (2 - (i % 3)) : i;
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), nx = n.getX(k), ny = n.getY(k), nz = n.getZ(k);
      _v.set(x, y, z).applyMatrix4(m); b.pos.push(_v.x, _v.y, _v.z);
      _v.set(nx, ny, nz).applyMatrix3(_n).normalize(); b.nor.push(_v.x, _v.y, _v.z);
      if (keepUv) b.uv.push(u.getX(k), u.getY(k));
      else {
        // chiếu theo trục trội của tam giác để texture giữ đúng tỉ lệ mét
        const t = k - (k % 3);
        const ax = Math.abs(n.getX(t) + n.getX(t + 1) + n.getX(t + 2)), ay = Math.abs(n.getY(t) + n.getY(t + 1) + n.getY(t + 2)), az = Math.abs(n.getZ(t) + n.getZ(t + 1) + n.getZ(t + 2));
        if (ay > ax && ay > az) uv(x * sx, z * sz, dx, dz);
        else if (ax > az) uv(z * sz, y * sy, dz, dy);
        else uv(x * sx, y * sy, dx, dy);
      }
      if (vc) b.col.push(lr * vc.getX(k), lg * vc.getY(k), lb * vc.getZ(k)); else b.col.push(lr, lg, lb);
    }
  }
  /** Phần chi tiết nhỏ. Bên trong không được đặt vật cản, đèn hay gọi `rand`, để tắt đi vẫn ra đúng cảnh cũ. */
  fine(fn: () => void) { if (!Kit.detail) return; const o = this.isFine; this.isFine = true; fn(); this.isFine = o; }
  /** Đồ đạc sau tường nhà dân: chỉ hiện khi tới gần cửa, vì từ xa không nhìn thấy. */
  indoor(fn: () => void) { const o = this.isIn; this.isIn = 0.3; fn(); this.isIn = o; }
  /** Đồ nhỏ ngoài hiên (chậu cây, hàng bày): hiện từ nửa tầm nhìn chi tiết. */
  hien(fn: () => void) { const o = this.isIn; this.isIn = o || 0.55; fn(); this.isIn = o; }
  /** Thanh hộp nối hai điểm. */
  beam(mat: Mat, color: number, a: V3, b: V3, w: number, h = w) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), m = new THREE.Matrix4().lookAt(B, A, Math.abs(B.y - A.y) > L * 0.98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)); m.setPosition(A.add(B).multiplyScalar(0.5));
    this.addBox(mat, color, w, h, L, m);
  }
  /** Tượng cao `h` m, đứng tại gốc toạ độ hiện tại, mặt quay về +z. */
  figure(kind: Figure['kind'], id: string, h: number, o: { pose?: string; mat?: Mat; color?: number } = {}) { this.figures.push({ m: this.m.clone(), kind, id, h, pose: o.pose ?? 'stand', mat: o.mat ?? 'stone', color: o.color ?? 0xb9b4a6, near: this.isFine }); }
  private local(x: number, y: number, z: number, o?: PartOpt) {
    return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((o?.rx ?? 0) * D, (o?.ry ?? 0) * D, (o?.rz ?? 0) * D)), new THREE.Vector3(1, 1, 1));
  }
  /** Hộp, y là đáy. */
  box(mat: Mat, color: number, w: number, h: number, d: number, x = 0, y = 0, z = 0, o?: PartOpt) {
    if (mat === 'stone' && laTuong(Math.max(w, d), h)) mat = this.tuongDa;
    this.addBox(mat, color, w, h, d, this.local(x, y + h / 2, z, o));
    if (o?.solid) this.at(x, y, z, o.ry ?? 0, () => this.solid(w, d, h));
  }
  cyl(mat: Mat, color: number, rt: number, rb: number, h: number, x = 0, y = 0, z = 0, seg = 14, o?: PartOpt) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1);
    if (seg <= 8) { const f = g.toNonIndexed(); f.computeVertexNormals(); this.add(mat, color, f, this.local(x, y + h / 2, z, o), rb > 0.03); }
    else this.add(mat, color, g, this.local(x, y + h / 2, z, o), rb > 0.03);
    if (o?.solid) this.post(x, z, Math.max(rt, rb), h, y);
  }
  ball(mat: Mat, color: number, r: number, x = 0, y = 0, z = 0, sy = 1, seg = 14) {
    this.add(mat, color, new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)), this.local(x, y, z).scale(_v.set(1, sy, 1)));
  }
  /** Khối tròn xoay từ biên dạng [bán kính, cao]. */
  lathe(mat: Mat, color: number, pts: [number, number][], seg = 20, x = 0, y = 0, z = 0) {
    this.add(mat, color, new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg), this.local(x, y, z));
  }
  tube(mat: Mat, color: number, pts: V3[], r: number, seg = 6, closed = false) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed);
    this.add(mat, color, new THREE.TubeGeometry(c, Math.max(4, pts.length * 5), r, seg, closed));
  }
  /** Đùn biên dạng 2D (xy) theo z, căn giữa. */
  slab(mat: Mat, color: number, pts: [number, number][], depth: number, x = 0, y = 0, z = 0, holes: [number, number][][] = [], o?: PartOpt) {
    if (mat === 'stone') { const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]); if (laTuong(Math.max(depth, Math.max(...X) - Math.min(...X)), Math.max(...Y) - Math.min(...Y))) mat = this.tuongDa; }
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
    for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(...p))));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2);
    this.add(mat, color, g, this.local(x, y, z, o), true);
  }
  /** Lưới tham số (u, v ∈ [0,1]) → điểm. */
  sheet(mat: Mat, color: number, nu: number, nv: number, f: (u: number, v: number) => V3, uvScale: [number, number] = [1, 1], tint?: (p: V3, ny: number) => V3, /** Thớ vật liệu chạy theo chiều v thay vì chiều u. */ doc = false) {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...f(i / nu, j / nv)); if (doc) uv.push((j / nv) * uvScale[1], (i / nu) * uvScale[0]); else uv.push((i / nu) * uvScale[0], (j / nv) * uvScale[1]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); g.userData.uv = true;
    if (tint) {
      const n = g.getAttribute('normal'), c: number[] = [];
      for (let i = 0; i < pos.length / 3; i++) c.push(...tint([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], n.getY(i)));
      g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    }
    this.add(mat, color, g);
  }

  // ---------- va chạm & sàn ----------
  private frame() {
    const e = this.m.elements, sx = Math.hypot(e[0], e[2]) || 1, sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[10]) || 1;
    return { x: e[12], y: e[13], z: e[14], c: e[0] / sx, s: -e[2] / sx, sx, sy, sz };
  }
  solid(w: number, d: number, h = 6, x = 0, z = 0, y = 0) {
    const f = this.frame(), p = this.world(x, y, z);
    this.boxes.push({ x: p[0], z: p[2], hw: (w / 2) * f.sx, hd: (d / 2) * f.sz, c: f.c, s: f.s, y0: p[1], y1: p[1] + h * f.sy });
  }
  post(x: number, z: number, r: number, h = 4, y = 0) {
    const f = this.frame(), p = this.world(x, y, z);
    this.posts.push({ x: p[0], z: p[2], r: r * f.sx, y0: p[1], y1: p[1] + h * f.sy });
  }
  /** Mặt sàn đi được: cao y0 ở mép -z (sau) và y1 ở mép +z (trước). */
  floor(w: number, d: number, y0: number, y1 = y0, x = 0, z = 0) {
    const f = this.frame(), a = this.world(x, y0, z), b = this.world(x, y1, z);
    this.floors.push({ x: a[0], z: a[2], hw: (w / 2) * f.sx, hd: (d / 2) * f.sz, c: f.c, s: f.s, y0: a[1], y1: b[1] });
  }
  /** Khai báo một gian trong nhà w×d cao h; (tx, tz) là chỗ trống để đứng. */
  room(w: number, d: number, h: number, x = 0, z = 0, y = 0, name = '', tx = x, tz = z) {
    const f = this.frame(), p = this.world(x, y, z), t = this.world(tx, y, tz);
    this.rooms.push({ x: p[0], z: p[2], hw: (w / 2) * f.sx, hd: (d / 2) * f.sz, c: f.c, s: f.s, y0: p[1], y1: p[1] + h * f.sy, name, tx: t[0], tz: t[2] });
  }
  /** Thang máy: đứng trong buồng ở độ cao này thì sang độ cao kia. */
  lifts: { x: number; z: number; r: number; y0: number; y1: number }[] = [];
  thangMay(x: number, z: number, y0: number, y1: number, r = 0.95) { const a = this.world(x, y0, z), b = this.world(x, y1, z); this.lifts.push({ x: a[0], z: a[2], r, y0: a[1], y1: b[1] }); }
  /** Độ cao đầu kia nếu đang đứng trong buồng thang máy. */
  liftAt(x: number, y: number, z: number): number | null { for (const l of this.lifts) if (Math.hypot(x - l.x, z - l.z) < l.r) { if (Math.abs(y - l.y0) < 0.7) return l.y1; if (Math.abs(y - l.y1) < 0.7) return l.y0; } return null; }
  roomAt(x: number, y: number, z: number): Room | null { for (const r of this.rooms) { if (y < r.y0 - 0.6 || y > r.y1) continue; const dx = x - r.x, dz = z - r.z; if (Math.abs(dx * r.c - dz * r.s) < r.hw && Math.abs(dx * r.s + dz * r.c) < r.hd) return r; } return null; }
  private o4: { n: number; m: Map<number, { boxes: Box[]; posts: Kit['posts']; floors: Floor[] }> } | null = null;
  /** Vật cản và sàn quanh một điểm (ô 4 m), giữ nguyên thứ tự khai báo nên kết quả va chạm không đổi. */
  gan(x: number, z: number) {
    const n = this.boxes.length + this.posts.length * 1e5 + this.floors.length * 1e10;
    if (this.o4?.n !== n) {
      const m = new Map<number, { boxes: Box[]; posts: Kit['posts']; floors: Floor[] }>(), put = (x0: number, z0: number, rx: number, rz: number, f: (c: { boxes: Box[]; posts: Kit['posts']; floors: Floor[] }) => void) => { for (let i = Math.floor((x0 - rx) / 4); i <= Math.floor((x0 + rx) / 4); i++) for (let j = Math.floor((z0 - rz) / 4); j <= Math.floor((z0 + rz) / 4); j++) { const key = i * 4096 + j; let c = m.get(key); if (!c) m.set(key, (c = { boxes: [], posts: [], floors: [] })); f(c); } }, P = 1.6;
      for (const b of this.boxes) put(b.x, b.z, Math.abs(b.hw * b.c) + Math.abs(b.hd * b.s) + P, Math.abs(b.hw * b.s) + Math.abs(b.hd * b.c) + P, (c) => c.boxes.push(b));
      for (const b of this.floors) put(b.x, b.z, Math.abs(b.hw * b.c) + Math.abs(b.hd * b.s) + 0.1, Math.abs(b.hw * b.s) + Math.abs(b.hd * b.c) + 0.1, (c) => c.floors.push(b));
      for (const p of this.posts) put(p.x, p.z, p.r + P, p.r + P, (c) => c.posts.push(p)); this.o4 = { n, m };
    }
    return this.o4.m.get(Math.floor(x / 4) * 4096 + Math.floor(z / 4)) ?? TRONG;
  }
  /** Bậc thang đi xuống theo +z, bắt đầu từ mép z. */
  stairs(w: number, h: number, z: number, x = 0, color: number = C.stone, mat: Mat = 'stone', y = 0, slope = 1.9) {
    const n = Math.max(1, Math.round(h / 0.17)), d = h * slope;
    for (let i = 0; i < n; i++) this.box(mat, color, w, (h * (n - i)) / n, d / n + 0.01, x, y, z + (d * (i + 0.5)) / n);
    this.floor(w, d + 0.3, y + h, y, x, z + d / 2);
    return d;
  }

  // ---------- địa hình ----------
  ground(x: number, z: number): number { let h = 0; for (const f of this.heights) h = f(x, z, h); return h; }
  rough(amp: number, freq = 0.02, keep = 0) { const s = this.rand() * 100; this.heights.push((x, z, h) => h + Math.max(-0.45, fbm(x * freq + s, 0, z * freq) * amp) * (keep ? smooth(keep, keep * 2, Math.hypot(x, z)) : 1)); }
  hill(x: number, z: number, r: number, h: number, p = 1) {
    // Đồi nền không chứa tâm cảnh: chân đồi lồi lõm, sườn gợn khe chứ không tròn đều như cái bát úp.
    const xa = Math.hypot(x, z) > r * 1.02 && h > 5;
    this.heights.push((a, b, y) => { let t = Math.hypot(a - x, b - z) / r; if (t < 1 && xa) { const m = Math.min(1, t * 2.5); t *= 1 + m * (0.2 + 0.34 * fbm((a - x) / r * 2.2 + x, 7, (b - z) / r * 2.2 + z, 3)); } return t < 1 ? y + h * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * t), p) : y; });
  }
  flat(x: number, z: number, r: number, y?: number) {
    const h = y ?? this.ground(x, z);
    this.heights.push((a, b, g) => g + (h - g) * (1 - smooth(r, r * 1.6, Math.hypot(a - x, b - z))));
  }
  private needWater(kind: 'local' | 'sea') { if (this.water !== 'sea') this.water = kind; }
  pond(x: number, z: number, rx: number, rz = rx, square = false, depth = 3) {
    this.needWater('local');
    this.heights.push((a, b, h) => {
      const u = Math.abs(a - x) / rx, v = Math.abs(b - z) / rz, t = square ? Math.max(u, v) : Math.hypot(u, v);
      const e = square ? 0.9 / Math.min(rx, rz) : Math.min(0.25, 4 / Math.min(rx, rz));
      return t < 1 + e ? Math.min(h, h + (-depth - h) * (1 - smooth(1 - e, 1 + e, t))) : h;
    });
  }
  river(p: [number, number][], w: number, depth = 3) {
    this.needWater('local');
    this.heights.push((x, z, h) => { const d = polyDist(p, x, z); return d < w * 0.5 + 5 ? h + (-depth - h) * (1 - smooth(w * 0.5 - 3, w * 0.5 + 5, d)) : h; });
  }
  /** Biển về hướng `dir` (độ, 0 = nam, 90 = đông), bờ cách tâm `dist`. */
  coast(dir: number, dist: number, slope = 26) {
    this.needWater('sea'); const s = Math.sin(dir * D), c = Math.cos(dir * D);
    this.heights.push((x, z, h) => { const t = x * s + z * c + fbm(x * 0.02, 3, z * 0.02) * 14 - dist; return h + (-5 - h) * smooth(-slope * 0.35, slope, t); });
  }
  island(r: number, slope = 22, rough = 12) {
    this.needWater('sea'); this.backdrop = false;
    this.heights.push((x, z, h) => { const t = Math.hypot(x, z) + fbm(x * 0.025, 7, z * 0.025) * rough * 2 - r; return h + (-5 - h) * smooth(-slope * 0.3, slope, t); });
  }
  terraces(step: number) { this.heights.push((_x, _z, h) => { const k = Math.floor(h / step), f = h / step - k; return (k + smooth(0.86, 1, f)) * step; }); }

  // ---------- nền ----------
  pave(x: number, z: number, w: number, d: number, s: Pave = 'brick', r = 0) { this.paves.push({ t: 'rect', x, z, w, d, r, s }); }
  /** Thửa ruộng chia bờ, nằm dưới mọi lối đi; cây lúa rải sau cùng. */
  ruong(x: number, z: number, w: number, d: number, n = 2, cay = true) { const u = d / n; for (let i = 0; i < n; i++) this.paves.unshift({ t: 'rect', x, z: z + (i - (n - 1) / 2) * u, w, d: u - 0.7, r: 0, s: (i + (x > 0 ? 1 : 0)) % 3 ? 'rice' : 'riceripe', nen: true }); if (cay) this.later.push(() => { for (const s of ['rice', 'riceripe'] as const) this.scatter('rice', Math.round((w * d) / 14), 0, Math.hypot(w, d) / 2, 1, { x, z, on: s }); }); }
  disc(x: number, z: number, rad: number, s: Pave = 'brick') { this.paves.push({ t: 'circle', x, z, rad, s }); }
  path(p: [number, number][], w = 4, s: Pave = 'brick') { this.paves.push({ t: 'path', p, w, s }); }
  paved(x: number, z: number, pad = 0.6): Pave | null {
    for (let i = this.paves.length - 1; i >= 0; i--) {
      const o = this.paves[i];
      if (o.t === 'circle') { if (Math.hypot(x - o.x, z - o.z) < o.rad + pad) return o.s; }
      else if (o.t === 'path') { if (nearPoly(o.p, x, z, o.w / 2 + pad)) return o.s; }
      else { const c = Math.cos(o.r * D), s = Math.sin(o.r * D), dx = x - o.x, dz = z - o.z; if (Math.abs(dx * c - dz * s) < o.w / 2 + pad && Math.abs(dx * s + dz * c) < o.d / 2 + pad) return o.s; }
    }
    return null;
  }
  /** Đặt bản quét 3D thật. solid = false: vật nhỏ, chặn bằng khối hộp đặt riêng. */
  scan(id: string, x: number, z: number, w: number, d: number, o: { r?: number; s?: number; y?: number; solid?: boolean } = {}) { const p = this.world(x, 0, z); this.scans.push({ id, x: p[0], y: o.y ?? this.ground(p[0], p[2]), z: p[2], r: o.r ?? 0, s: o.s ?? 1, w, d, solid: o.solid ?? true }); }
  private onScan(x: number, z: number, pad: number) { return this.scans.some((s) => { const a = s.r * D, dx = x - s.x, dz = z - s.z; return Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < s.w / 2 + pad && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < s.d / 2 + pad; }); }
  /** Có tường, cột hay thân cây chắn hay không (không tính mặt sàn đi lên được). */
  /** Có nằm trong một căn phòng dựng sẵn không. */
  trongNha(x: number, z: number) { return this.rooms.some((r) => { const dx = x - r.x, dz = z - r.z; return Math.abs(dx * r.c - dz * r.s) < r.hw && Math.abs(dx * r.s + dz * r.c) < r.hd; }); }
  wall(x: number, z: number, pad = 0.5) { if (this.hang?.dac(x, z, pad * 0.4) || this.field?.wall(x, z) || (!this.field && this.onScan(x, z, pad))) return true; for (const b of this.boxes) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hw + pad && Math.abs(dx * b.s + dz * b.c) < b.hd + pad) return true; } for (const p of this.posts) if (Math.hypot(x - p.x, z - p.z) < p.r + pad) return true; return false; }
  /** Độ cao mặt đứng được: mặt đất hoặc sàn, thềm trên đó. */
  stand(x: number, z: number) { let h = this.ground(x, z); const q = this.field?.h(x, z); if (q != null) h = q; for (const f of this.floors) { const dx = x - f.x, dz = z - f.z, lz = dx * f.s + dz * f.c; if (Math.abs(dx * f.c - dz * f.s) > f.hw || Math.abs(lz) > f.hd) continue; h = Math.max(h, f.y0 + ((f.y1 - f.y0) * (lz / f.hd + 1)) / 2); } return h; }
  blocked(x: number, z: number, pad = 1) { if (this.onScan(x, z, pad) || this.hang?.dac(x, z, pad)) return true;
    for (const b of [...this.boxes, ...this.floors]) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hw + pad && Math.abs(dx * b.s + dz * b.c) < b.hd + pad) return true; }
    for (const p of this.posts) if (Math.hypot(x - p.x, z - p.z) < p.r + pad) return true;
    return false;
  }

  // ---------- cây, người, vật ----------
  tree(kind: Plant, x: number, z: number, s = 1) {
    const p = this.world(x, 0, z), y = this.stack.length > 1 ? p[1] : this.ground(x, z);
    this.plants.push({ kind, x: p[0], y, z: p[2], s: s * (0.88 + this.rand() * 0.24), r: this.rand() * 6.28, tint: this.rand() });
    if (kind === 'banyan') this.posts.push({ x: p[0], z: p[2], r: 1.3 * s, y0: y - 1, y1: y + 6 });
    else if (['round', 'pine', 'palm', 'areca', 'melaleuca', 'flame', 'mangrove'].includes(kind)) this.posts.push({ x: p[0], z: p[2], r: 0.3 * s, y0: y - 1, y1: y + 5 });
  }
  /** Cây ở vị trí tuyệt đối đo từ bản quét; cây cao có thân chắn đường. */
  plantAt(kind: Plant, x: number, y: number, z: number, s: number) { this.plants.push({ kind, x, y, z, s, r: this.rand() * 6.28, tint: this.rand() }); if (kind !== 'bush') this.posts.push({ x, z, r: 0.3 * s, y0: y - 1, y1: y + 5 }); }
  /** Rải cây ngẫu nhiên trong vành [r0, r1], tránh lối đi, công trình và mặt nước. */
  scatter(kind: Plant, n: number, r0: number, r1: number, s = 1, o: { x?: number; z?: number; inWater?: boolean; on?: Pave; pad?: number } = {}) {
    for (let i = 0, tries = 0; i < n && tries < n * 6; tries++) {
      const a = this.rand() * 6.283, r = Math.sqrt(r0 * r0 + this.rand() * (r1 * r1 - r0 * r0));
      const x = (o.x ?? 0) + Math.sin(a) * r, z = (o.z ?? 0) + Math.cos(a) * r, h = this.ground(x, z);
      if (o.inWater ? h > -0.7 : h < -0.35) continue;
      const pv = this.paved(x, z, o.on ? -0.3 : o.pad ?? 1.4);
      if (o.on ? pv !== o.on : pv) continue;
      if (!o.on && this.blocked(x, z, 1.8)) continue;
      if (o.inWater && kind === 'lotus') this.plants.push({ kind, x, y: -0.58, z, s: s * (0.7 + this.rand() * 0.6), r: a * 7, tint: this.rand() });
      else this.tree(kind, x, z, s * (0.8 + this.rand() * 0.45));
      i++;
    }
  }
  spot(x: number, z: number, name: string, text: string, y?: number) {
    const p = this.world(x, y ?? 0, z); this.spots.push({ x: p[0], y: y !== undefined || this.stack.length > 1 ? p[1] : this.ground(x, z), z: p[2], name, text, auto: y !== undefined ? 0 : this.stack.length > 1 ? 1 : 2 });
  }
  npc(x: number, z: number, outfit: string, r = 0, act: Npc['act'] = 'idle', y?: number) {
    const p = this.world(x, y ?? 0, z), f = this.frame();
    this.npcs.push({ x: p[0], y: y !== undefined || this.stack.length > 1 ? p[1] : this.ground(x, z), z: p[2], r: r * D + Math.atan2(f.s, f.c), outfit, act, auto: y !== undefined ? 0 : this.stack.length > 1 ? 1 : 2 });
  }
  /** Khoảng cách tới gốc cây cao gần nhất, tra theo ô 6 m; dùng để cây không mọc chồng gốc. */
  private o6 = new Map<number, [number, number, number][]>();
  private ghiGoc(x: number, z: number, r: number) { const k = Math.floor(x / 6) * 4096 + Math.floor(z / 6), l = this.o6.get(k); if (l) l.push([x, z, r]); else this.o6.set(k, [[x, z, r]]); }
  private thoangGoc(x: number, z: number, r: number) { const i = Math.floor(x / 6), j = Math.floor(z / 6); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of this.o6.get((i + a) * 4096 + j + b) ?? []) if (Math.hypot(q[0] - x, q[1] - z) < (q[2] + r) * 0.5) return false; return true; }
  /** Thêm lùm cây, bụi thấp ở vành ngoài theo đúng loài cây của cảnh để không gian không trống, chừa tầm nhìn vào công trình. */
  private groves() {
    if (this.cave) return; const mt = CANH[this.moiTruong], cham = this.xen > 0, n = Math.round({ forest: 560, grass: 420, red: 360, mud: 220, city: 300, dry: 190, rock: 200, sand: 230 }[this.biome] * mt.day), big = new Set<Plant>(['round', 'pine', 'palm', 'areca', 'bamboo', 'flame', 'banana', 'melaleuca', 'mangrove', 'peach', 'frangipani']);
    const own = this.plants.filter((p) => big.has(p.kind)).map((p) => p.kind); if (own.length < 8) own.push('round', 'round', ...(this.moiTruong === 'kho-han' || this.moiTruong === 'da' ? ['round' as const] : ['bamboo' as const])); const S = this.start, L = Math.hypot(S.x, S.z) || 1, ux = S.x / L, uz = S.z / L, sd = this.rand() * 90;
    const open = (x: number, z: number) => { const a = x * ux + z * uz, b = Math.abs(x * uz - z * ux); return b < 26 && a > -34 && a < L + 26; };
    this.o6.clear(); for (const p of this.plants) if (RUNG.has(p.kind)) this.ghiGoc(p.x, p.z, 3 * p.s);
    for (let i = 0, t = 0; i < n && t < 900; t++) {
      // Lùm dày mỏng theo mảng đất; cây trong lùm tụ quanh tâm rồi thưa dần ra mép chứ không đầy đều một ô vuông.
      const a = this.rand() * 6.283, r = 40 + Math.sqrt(this.rand()) * 92, cx = Math.sin(a) * r, cz = Math.cos(a) * r, kind = own[Math.floor(this.rand() * own.length)], dat = fbm(cx * 0.022 + sd, 2, cz * 0.022, 2), m = 2 + Math.floor(this.rand() * 6 * (1 + dat)), R = 5 + this.rand() * 9; if (dat < -0.2 && this.rand() < 0.75) continue;
      for (let j = 0; j < m; j++) {
        const g = this.rand() * 6.283, d = R * this.rand() ** 0.7, x = cx + Math.sin(g) * d, z = cz + Math.cos(g) * d, low = j > m * (1 - mt.thap); if (low && cham && Math.hypot(x, z) < 72) continue;
        if (open(x, z) || Math.hypot(x, z) < 34 || Math.hypot(x, z) > 134 || this.ground(x, z) < -0.3 || this.paved(x, z, low ? 1.4 : 2.4) || this.blocked(x, z, 2.2) || this.spots.some((s) => Math.hypot(s.x - x, s.z - z) < 6)) continue; const s = (low ? 0.75 : 1.05) * mt.cao + this.rand() * 0.65, k: Plant = low ? 'bush' : j && this.rand() < 0.22 ? own[Math.floor(this.rand() * own.length)] : kind; if (!low && !this.thoangGoc(x, z, 3.4 * s)) continue; this.tree(k, x, z, s); if (!low) this.ghiGoc(x, z, 3.4 * s); i++;
      }
    }
  }
  /** Sườn đồi, sườn núi phủ rừng thay vì cỏ trơn; chừa đồi chè, ruộng bậc thang, đồi cát và lối leo. */
  private slopes() {
    if (this.cave || this.clouds !== null || (this.biome === 'sand' && !this.xanh) || this.water === 'sea' && this.radius < 100 || this.plants.filter((p) => ['tea', 'rice', 'buckwheat'].includes(p.kind)).length > 120) return;
    const mt = CANH[this.moiTruong], own = this.plants.filter((p) => ['round', 'pine', 'bamboo', 'melaleuca', 'flame'].includes(p.kind)).map((p) => p.kind), S = this.start, y0 = this.ground(S.x, S.z), L = Math.hypot(S.x, S.z) || 1, sd = this.rand() * 90; if (own.length < 4) own.push('round'); const n = this.biome === 'dry' ? 900 : this.biome === 'rock' ? 520 : this.xanh ? 460 : this.plants.length > 220 && this.thoang ? 360 : 960;
    for (let i = 0, t = 0; i < n && t < 9000; t++) {
      const a = this.rand() * 6.283, r = 16 + Math.sqrt(this.rand()) * (this.moiTruong === 'kho-han' ? 156 : 138), x = Math.sin(a) * r, z = Math.cos(a) * r, h = this.ground(x, z); if (h < y0 + 2) continue; const sl = Math.hypot(this.ground(x + 1.5, z) - h, this.ground(x, z + 1.5) - h) / 1.5; if (sl < 0.1 || sl > 2) continue; const vach = sl > 1.1; /* vách dốc chỉ có bụi bám khe */ if (vach && this.rand() < 0.45) continue;
      if (fbm(x * 0.03 + sd, 4, z * 0.03, 2) < -0.16 && this.rand() < 0.8) continue;
      const side = Math.abs(x * S.z - z * S.x) / L; if ((this.biome === 'dry' && r < 45) || (side < 7 && r < 60 && this.rand() < 0.55) || this.paved(x, z, 2.6) || this.blocked(x, z, 2.4) || this.spots.some((s) => Math.hypot(s.x - x, s.z - z) < 7)) continue;
      const low = vach || (side < 12 && r < 60 ? this.rand() < 0.8 : this.rand() < mt.thap), s = (low ? (vach ? 0.7 : 0.9) : 0.95 * mt.cao) + this.rand() * 0.6; if (!low && !this.thoangGoc(x, z, 3 * s)) continue; this.tree(low ? 'bush' : own[Math.floor(this.rand() * own.length)], x, z, s); if (!low) this.ghiGoc(x, z, 3 * s); i++;
    }
  }
  /** Cây và nhà cùng chỗ: tán không được xuyên tường, mái. Thu tán cho vừa khoảng trống; quá sát tường thì nhích ra, không nhích được thì bỏ. Gốc trùng nhau chỉ giữ một. */
  private tanhNha() {
    const nha = this.boxes.filter((b) => b.y1 - b.y0 > 2.5 && b.hw * b.hd > 1.2 && Math.max(b.hw, b.hd) > 1.5 && Math.min(b.hw, b.hd) > 0.12), cach = (x: number, z: number, y: number, R: number) => { let m = 99; for (const b of nha) { if (Math.abs(x - b.x) > b.hw + b.hd + R || Math.abs(z - b.z) > b.hw + b.hd + R || b.y1 < y + 2.2 || b.y0 > y + 7) continue; const dx = x - b.x, dz = z - b.z, u = Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.hw), v = Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.hd); m = Math.min(m, Math.hypot(u, v)); } return m; };
    const RT: Partial<Record<Plant, number>> = { banyan: 5, pine: 2.2, palm: 1.6, areca: 0.9, bamboo: 1.8, flame: 4, melaleuca: 1.3, mangrove: 1.8, banana: 1.6 }, bo = new Set<PlantI>(), o = new Set<string>(), cot = new Map(this.posts.map((p) => [p.x + ',' + p.z, p]));
    for (const p of this.plants) {
      if (!RUNG.has(p.kind) || this.hang?.giu.has(p)) continue; const g = `${Math.round(p.x / 1.1)},${Math.round(p.z / 1.1)}`; if (p.kind !== 'banyan') { if (o.has(g)) { bo.add(p); continue; } o.add(g); }
      const R = (p.kind === 'round' ? TAN[p.dang ?? 'tan'] : RT[p.kind] ?? 2) * p.s; let d = cach(p.x, p.z, p.y, R); if (d >= R * 0.85) continue;
      if (d < Math.min(1.6, R * 0.5) && p.kind !== 'banyan') { const c = cot.get(p.x + ',' + p.z); let tot: [number, number] | null = null, td = d; for (const q of [1.5, 3]) for (let a = 0; a < 8; a++) { const x = p.x + Math.sin(a * 0.785) * q, z = p.z + Math.cos(a * 0.785) * q, e = cach(x, z, p.y, R); if (e > td + 0.4 && !this.paved(x, z, 0.6) && Math.abs(this.ground(x, z) - p.y) < 0.5 && !this.wall(x, z, 0.5)) { td = e; tot = [x, z]; } } if (tot) { p.x = tot[0]; p.z = tot[1]; p.y += this.ground(p.x, p.z) - p.y; d = td; if (c) { c.x = p.x; c.z = p.z; } } }
      if (d < 0.35 && p.kind !== 'banyan') { bo.add(p); continue; } const k = Math.max(p.kind === 'banyan' ? 0.75 : 0.5, (d + 0.35) / (R * 0.85)); if (k < 1) p.s *= k;
    }
    if (bo.size) { this.plants = this.plants.filter((p) => !bo.has(p)); this.posts = this.posts.filter((c) => { for (const p of bo) if (p.x === c.x && p.z === c.z) return this.plants.some((q) => q.x === c.x && q.z === c.z); return true; }); }
  }
  /** Gọi sau khi dựng xong: đặt người và điểm tham quan không ghi độ cao lên mặt sàn cao nhất tại chỗ. */
  /** Khoảng quang trên lối tới cửa hang để nhìn thấy cửa từ xa. */
  private quangLoi(x: number, z: number) { const S = this.start; return this.hang!.cua.some((c, i) => !i && polyDist([[S.x, S.z], [c.x, c.z]], x, z) < 11); }
  settle(site?: { name: string; kind: string }): this {
    // Lối đất gặp lối lát thì nền lát nằm trên: xếp các lối đất xuống dưới cùng, giữ nguyên thứ tự còn lại.
    { const mon = (o: PaveOp) => o.t === 'path' && o.s === 'dirt'; this.paves = [...this.paves.filter(mon), ...this.paves.filter((o) => !mon(o))]; }
    for (const f of this.later.splice(0)) f();
    if (site && !this.theme) this.theme = ({ chua: 'den', den: 'den', 'lang-tam': 'lich-su', 'thap-cham': 'phe-tich', thanh: 'lich-su', 'chien-tranh': 'lich-su', 'nha-tho': 'pho', 'bien-dao': 'bien', 'thien-nhien': 'nui', cau: 'pho' } as Record<string, Theme>)[site.kind] ?? (this.biome === 'city' ? 'pho' : site.kind === 'pho-lang' ? 'lang' : 'lich-su');
    if (this.reu < 0) this.reu = ({ 'thap-cham': 0.75, thanh: 0.5, 'lang-tam': 0.3 } as Record<string, number>)[site?.kind ?? ''] ?? 0.12;
    if (this.xen < 0) this.xen = site && ['chua', 'den', 'lang-tam', 'nha-tho', 'thap-cham', 'chien-tranh', 'thanh'].includes(site.kind) ? 48 : 0;
    this.moiTruong = moiTruong(this, site?.kind); if (CANH[this.moiTruong].co.cao < 0.5 && !this.xen) this.xen = 70;
    dress(this, site?.name); this.groves(); this.slopes();
    for (const s of [...this.spots, ...this.npcs]) { if (!s.auto) continue; if (s.auto === 2) s.y = this.ground(s.x, s.z); for (const f of this.floors) { const dx = s.x - f.x, dz = s.z - f.z, lz = dx * f.s + dz * f.c; if (Math.abs(dx * f.c - dz * f.s) > f.hw || Math.abs(lz) > f.hd) continue; s.y = Math.max(s.y, f.y0 + ((f.y1 - f.y0) * (lz / f.hd + 1)) / 2); } s.auto = 0; }
    // Đồi núi trong cảnh thấp hơn núi thật nhiều lần: cây ở lưng chừng, càng xa càng nhỏ để tán rừng đúng tỉ lệ với núi.
    if (!this.cave) { const y0 = this.ground(this.start.x, this.start.z); for (const p of this.plants) { if (!RUNG.has(p.kind)) continue; const r = Math.hypot(p.x, p.z), len = this.ground(p.x, p.z) - y0; if (len > 5 && Math.abs(p.y - this.ground(p.x, p.z)) < 0.5) p.s *= 1 - 0.55 * smooth(5, 16, len) * smooth(52, 100, r); } }
    const mt = CANH[this.moiTruong], nha = CANH['khuon-vien']; for (const p of this.plants) if (p.kind === 'round' && !p.dang) p.dang = p.y - this.ground(p.x, p.z) > 9 && !this.hang ? 'dam' : chonDang(this.xen > 0 && this.moiTruong !== 'do-thi' && Math.hypot(p.x, p.z) < this.xen ? nha.dang : mt.dang, (p.tint * 97.31) % 1);
    this.tanhNha();
    // Cây rải ngẫu nhiên không được mọc đè lên điểm tham quan.
    const S = this.start, hit = (p: { x: number; z: number }) => Math.hypot(S.x - p.x, S.z - p.z) < 6.5 || this.spots.some((s) => Math.hypot(s.x - p.x, s.z - p.z) < 1.6) || (!!this.hang && !this.hang.giu.has(p) && (this.hang.at(p.x, p.z).o < 1 || this.quangLoi(p.x, p.z))) || this.rooms.some((r) => { const dx = p.x - r.x, dz = p.z - r.z; return Math.abs(dx * r.c - dz * r.s) < r.hw + 1.6 && Math.abs(dx * r.s + dz * r.c) < r.hd + 1.6; }), gone = this.plants.filter(hit); if (gone.length) { this.plants = this.plants.filter((p) => !gone.includes(p)); this.posts = this.posts.filter((p) => !gone.some((g) => g.x === p.x && g.z === p.z)); }
    return this;
  }
  sign(text: string, w: number, h: number, x: number, y: number, z: number, o: { r?: number; bg?: string; fg?: string; vertical?: boolean; /** Chữ gắn thẳng lên tường, không viền bảng. */ tron?: boolean } = {}) {
    this.signs.push({ text, w, h, m: this.m.clone().multiply(this.local(x, y, z, { ry: o.r ?? 0 })), bg: o.bg ?? '#8c1f14', fg: o.fg ?? '#ffd86b', vertical: !!o.vertical, tron: !!o.tron });
  }
  flag(x: number, y: number, z: number, w = 2.4, kind: Flag['kind'] = 'vn') { this.flags.push({ m: this.m.clone().multiply(this.local(x, y, z)), w, kind }); }
  lamp(x: number, y: number, z: number, color = 0xffb054, power = 1, night = false) { const p = this.world(x, y, z); this.lamps.push({ x: p[0], y: p[1], z: p[2], color, power, night }); }
  /** Tấm nước đổ theo đúng hình mép đá: `f(u, t)` cho toạ độ, u từ trái sang phải, t từ mép trên (0) xuống chân (1). */
  fallTam(w: number, h: number, f: (u: number, t: number) => V3) { this.falls.push({ m: this.m.clone(), w, h, tam: f }); }
  fall(w: number, h: number, x = 0, y = 0, z = 0, ry = 0) { this.falls.push({ m: this.m.clone().multiply(this.local(x, y, z, { ry })), w, h }); }
  /** Cửa hai cánh lấp ô trống rộng `w`, cao `h`, tâm chân cửa ở (x, y, z), mở vào phía -z. */
  cua(kieu: Cua['kieu'], mau: number, w: number, h: number, x = 0, z = 0, y = 0) { const p = this.world(x, y, z); if (this.cuas.some((c) => Math.abs(c.x - p[0]) + Math.abs(c.y - p[1]) + Math.abs(c.z - p[2]) < 0.5)) return; this.cuas.push({ kieu, w, h, mau, m: this.m.clone().multiply(this.local(x, y, z)), x: p[0], y: p[1], z: p[2] }); }
  /** Nhóm chuyển động (thuyền bập bềnh, cánh quạt, thuyền chạy). */
  move(kind: DynKind, x: number, y: number, z: number, r: number, fn: (k: Kit) => void, speed = 1) {
    const p = this.world(x, y, z), f = this.frame(), sub = new Kit(this.id + this.dyn.length); sub.phu = true;
    fn(sub); this.dyn.push({ kind, kit: sub, x: p[0], y: p[1], z: p[2], r: r * D + Math.atan2(f.s, f.c), speed });
  }
}

const HOP = 8, hop = new WeakMap<[number, number][], Float64Array>();
/** Có cách đường gấp khúc dưới `r` không: khung bao từng cụm tám đoạn loại sớm phần ở xa. Đường không được sửa sau khi đã đặt. */
function nearPoly(p: [number, number][], x: number, z: number, r: number): boolean {
  let b = hop.get(p);
  if (!b) {
    const n = Math.max(0, Math.ceil((p.length - 1) / HOP)); b = new Float64Array(n * 4);
    for (let c = 0; c < n; c++) { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let i = c * HOP; i <= Math.min(p.length - 1, (c + 1) * HOP); i++) { x0 = Math.min(x0, p[i][0]); x1 = Math.max(x1, p[i][0]); z0 = Math.min(z0, p[i][1]); z1 = Math.max(z1, p[i][1]); } b.set([x0, x1, z0, z1], c * 4); }
    hop.set(p, b);
  }
  for (let c = 0; c * 4 < b.length; c++) {
    if (x < b[c * 4] - r || x > b[c * 4 + 1] + r || z < b[c * 4 + 2] - r || z > b[c * 4 + 3] + r) continue;
    for (let i = c * HOP; i < Math.min(p.length - 1, (c + 1) * HOP); i++) { const ax = p[i][0], az = p[i][1], dx = p[i + 1][0] - ax, dz = p[i + 1][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), ex = x - ax - dx * t, ez = z - az - dz * t; if (ex * ex + ez * ez < r * r) return true; }
  }
  return false;
}
export function polyDist(p: [number, number][], x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
