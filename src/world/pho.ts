import * as THREE from 'three';
import { hash, rng } from '../core/random.ts';
import * as D from '../kit/detail.ts';
import { xe } from '../kit/do-thi.ts';
import { Kit, type Mat } from '../kit/kit.ts';
import { matTien, type NhaPho } from '../kit/mat-tien.ts';
import { house } from '../kit/osm.ts';
import type { NhaThat, Vung } from '../kit/vung.ts';
import { figureGeo } from './figures.ts';
import { buckets, puffTex, type HeightFn } from './realize.ts';

const O = 130, OC = 44, M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), DOC = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);
/** Khối nhà phố đo từ ảnh vệ tinh thường là cả dãy liền vách: tách thành từng nhà ống rộng 4–5,5 m, mỗi nhà một màu, một chiều cao. */
function tach(h: NhaThat, r: () => number): { h: NhaThat; kin: number[] }[] {
  const n = Math.min(14, Math.round((h.hw * 2) / 4.7)); if (n < 2 || h.lv < 2 || h.lv > 6 || h.hd < 2.4 || h.hw * h.hd * 4 > 900) return [{ h, kin: [] }]; const w = h.hw / n, c = Math.cos(h.a), s = Math.sin(h.a), o: { h: NhaThat; kin: number[] }[] = [];
  for (let i = 0; i < n; i++) { const u = (i * 2 + 1 - n) * w, q = r(), lui = r() < 0.3 ? 0.5 : 0; o.push({ h: { x: h.x + u * c, z: h.z + u * s, hw: w, hd: h.hd - lui, a: h.a, lv: Math.max(1, h.lv + (q < 0.22 ? -1 : q > 0.74 ? 1 : 0)), mai: r() < 0.3 ? 1 : 0 }, kin: [...(i < n - 1 ? [1] : []), ...(i ? [3] : [])] }); } return o;
}
const goc = (h: NhaThat) => { const c = Math.cos(h.a), s = Math.sin(h.a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [h.x + u * h.hw * c - v * h.hd * s, h.z + u * h.hw * s + v * h.hd * c]); };
interface OChi { x: number; z: number; l: NhaPho[]; g: THREE.Group | null; /** Xe máy dựng trước cửa: x, y, z, góc, màu. */ xe: number[][] }

/** Nhà cửa ở vành ngoài: khối nhà gộp theo ô lớn, còn biển hiệu, mái hiên, cục nóng, xe dựng của từng nhà chỉ dựng khi tới gần rồi bỏ khi đi xa. */
export class PhoNgoai {
  group = new THREE.Group(); private o: OChi[] = []; private vung: Vung; private ban: number; private kit: Kit; private own: { dispose(): void }[] = []; private height: HeightFn;
  constructor(kit: Kit, height: HeightFn, ban: number) {
    this.kit = kit; this.vung = kit.vung!; this.ban = ban; this.height = height; const to = new Map<string, Kit>(), chi = new Map<string, OChi>();
    this.vung.nha.forEach((h, i) => {
      const id = `${Math.floor(h.x / O)}|${Math.floor(h.z / O)}`; let k = to.get(id); if (!k) { to.set(id, (k = this.con('vung' + id))); }
      const seed = hash(kit.id + i), ds = tach(h, rng(seed + 3)).map((e, j) => ({ ...house(k!, goc(e.h), e.h.lv, e.h.mai, rng(seed + j * 31), false, e.kin), seed: seed + j })), ic = Math.floor(h.x / OC), jc = Math.floor(h.z / OC), key = ic + '|' + jc; let c = chi.get(key); if (!c) chi.set(key, (c = { x: (ic + 0.5) * OC, z: (jc + 0.5) * OC, l: [], g: null, xe: [] })); c.l.push(...ds);
    });
    for (const h of kit.nhaPho) { const x = h.ps.reduce((a, p) => a + p[0], 0) / h.ps.length, z = h.ps.reduce((a, p) => a + p[1], 0) / h.ps.length, ic = Math.floor(x / OC), jc = Math.floor(z / OC), key = ic + '|' + jc; let c = chi.get(key); if (!c) chi.set(key, (c = { x: (ic + 0.5) * OC, z: (jc + 0.5) * OC, l: [], g: null, xe: [] })); c.l.push(h); }
    this.boVia(); for (const k of to.values()) this.them(buckets(k.buckets)); this.o = [...chi.values()]; this.cau(); if (this.vung.pho || this.vung.nha.length > 60) this.cotDien();
  }
  private quang: THREE.InstancedMesh | null = null;
  /** Vầng sáng đèn đường trên mặt phố, chỉ hiện lúc tối. */
  toi(k: number) { if (this.quang) { this.quang.visible = k > 0; (this.quang.material as THREE.MeshBasicMaterial).opacity = 0.17 * k; } }
  private con(id: string) { const k = new Kit(id); k.ground = this.height; k.oldTown = this.kit.oldTown; k.phoVang = this.kit.phoVang; k.paved = (x, z) => (this.vung.tren(x, z) ? 'asphalt' : null); return k; }
  private them(g: THREE.Group) { g.traverse((m) => { if (m instanceof THREE.Mesh) { m.geometry.computeBoundingSphere(); this.own.push(m.geometry); } }); this.group.add(g); }
  /** Cầu bê tông trên các đường cắt qua sông, kênh. */
  private cau() {
    if (!this.vung.cau.length) return; const k = this.con('cau'); for (const f of this.vung.cau) { const L = f.hd * 2, doc = (Math.atan2(f.y1 - f.y0, L) * 180) / Math.PI, y = (f.y0 + f.y1) / 2;
      k.at(f.x, y, f.z, (Math.atan2(f.s, f.c) * 180) / Math.PI, () => { k.box('plaster', 0xa9a8a2, f.w + 0.5, 0.42, L + 0.05, 0, -0.42, 0, { rx: -doc }); if (f.w > 3) for (const e of [-1, 1]) { k.box('plaster', 0xc9c6bc, 0.18, 0.12, L, e * (f.w / 2 + 0.12), 0.86, 0, { rx: -doc }); k.box('plaster', 0xc9c6bc, 0.2, 0.92, 0.2, e * (f.w / 2 + 0.12), 0, 0); } });
    } this.them(buckets(k.buckets));
  }
  /** Cột bê tông ly tâm, xà sắt và chùm dây võng chạy dọc phố. */
  private cotDien() {
    const den: [number, number, number][] = []; const k = this.con('cot'), d: number[] = [], r = rng(hash(this.kit.id + 'cot')); let n = 0;
    for (const o of this.vung.duong) { if (o.k || o.w < 5 || o.w > 13 || n > 260) continue; let e = 6, tr: number[] | null = null; for (let i = 0; i + 1 < o.p.length; i++) { const [ax, az] = o.p[i], [bx, bz] = o.p[i + 1], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l; while (e < l) {
      const x = ax + ux * e + uz * (o.w / 2 + 0.7), z = az + uz * e - ux * (o.w / 2 + 0.7); e += 30; if (this.vung.tren(x, z) === 1 || this.kit.wall(x, z, 0.3) || this.vung.uot(x, z) > 0.1) { tr = null; continue; } const y = this.height(x, z), g = (Math.atan2(ux, uz) * 180) / Math.PI; n++;
      k.at(x, y, z, g, () => { k.cyl('plaster', 0xb4b0a6, 0.1, 0.17, 8.6, 0, -0.2, 0, 8); for (const h of [7.9, 7.1]) k.box('metal', 0x5c6064, 1.5, 0.08, 0.08, 0, h, 0); for (const h of [7.98, 7.18]) for (const u of [-0.65, 0, 0.65]) k.cyl('smooth', 0x7a3a22, 0.05, 0.06, 0.16, u, h, 0, 8); k.box('metal', 0x8d9194, 0.42, 0.62, 0.24, 0.26, 2.7, 0); if (r() < 0.5) k.cyl('smooth', 0x1a1b1c, 0.32, 0.32, 0.09, -0.2, 5.6, 0.12, 14, { rx: 90 }); /* cần đèn vươn ra lòng đường */ k.beam('metal', 0x7c8286, [-0.1, 6.3, 0], [-1.9, 7, 0], 0.06); k.box('metal', 0x5a5f64, 0.62, 0.1, 0.24, -2.05, 7, 0); k.box('glow', 0xffc878, 0.46, 0.03, 0.17, -2.05, 6.97, 0); }); { const lx = x - uz * 2.05, lz = z + ux * 2.05; this.kit.lamps.push({ x: lx, y: y + 6.6, z: lz, color: 0xffc88a, power: 1.3, night: true }); den.push([lx, this.height(lx, lz), lz]); }
      this.kit.posts.push({ x, z, r: 0.17, y0: y, y1: y + 8 }); const p = [x, y, z, uz, -ux]; if (tr && Math.hypot(tr[0] - x, tr[2] - z) < 48) for (const [u, h, vo] of [[-0.65, 8.1, 0.7], [0, 8.1, 0.75], [0.65, 8.1, 0.7], [-0.65, 7.3, 0.9], [0.65, 7.3, 0.85], [0.1, 5.75, 1.0], [0.14, 5.65, 1.2], [0.06, 5.6, 1.35], [0.1, 5.5, 1.1]]) { let ox = 0, oy = 0, oz = 0; for (let s = 0; s <= 8; s++) { const t = s / 8, qx = tr[0] + tr[3] * u + (x + uz * u - tr[0] - tr[3] * u) * t, qz = tr[2] + tr[4] * u + (z - ux * u - tr[2] - tr[4] * u) * t, qy = tr[1] + (y - tr[1]) * t + h - vo * 4 * t * (1 - t); if (s) d.push(ox, oy, oz, qx, qy, qz); ox = qx; oy = qy; oz = qz; } } tr = p; }
      e -= l; } }
    this.them(buckets(k.buckets)); if (den.length) {
      const g = new THREE.PlaneGeometry(17, 17).rotateX(-Math.PI / 2), m = new THREE.MeshBasicMaterial({ map: puffTex(), color: 0xffb468, transparent: true, opacity: 0.17, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), o = new THREE.InstancedMesh(g, m, den.length); den.forEach(([x, y, z], i) => o.setMatrixAt(i, M4.makeTranslation(x, y + 0.09, z))); o.computeBoundingSphere(); o.renderOrder = 1; o.visible = false; this.own.push(g, m, o); this.quang = o; this.group.add(o);
    } if (d.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d, 3)); const m = new THREE.LineBasicMaterial({ color: 0x15171a, transparent: true, opacity: 0.7 }); this.own.push(g, m); this.group.add(new THREE.LineSegments(g, m)); }
  }
  private raPho = (x: number, z: number) => this.vung.tren(x, z) === 1 || !!this.kit.paved(x, z, 0);
  private dang: { c: OChi; k: Kit; i: number; viec: (() => void)[]; xong: [Mat, THREE.Group][] | null } | null = null; private xeDung: { m: THREE.InstancedMesh; mau: number }[] | null = null;
  /** Dựng dở một ô rồi làm tiếp ở khung hình sau, để phố đông nhà cũng không khựng. */
  private dung(c: OChi, han: number) {
    if (this.dang?.c !== c) { this.dang = { c, k: this.con('chi'), i: 0, viec: [], xong: null }; c.xe = []; } const q = this.dang, t0 = performance.now();
    for (;;) {
      if (q.viec.length) q.viec.shift()!(); else if (q.i < c.l.length) { const h = c.l[q.i++], r = rng(h.seed + 7); q.viec = matTien(q.k, h, r, this.raPho); q.viec.push(() => this.truoc(q.k, h, r, c.xe)); }
      else { q.xong ??= []; const [m] = q.k.buckets.keys(); if (!m) break; q.xong.push([m, buckets(new Map([[m, q.k.buckets.get(m)!]]))]); q.k.buckets.delete(m); }
      if (performance.now() - t0 > han) return;
    }
    this.dang = null; c.g = new THREE.Group(); for (const [m, g] of q.xong!) for (const o of [...g.children] as THREE.Mesh[]) { o.castShadow = this.ban > 60 && m === 'plaster'; o.geometry.computeBoundingSphere(); c.g.add(o); } this.group.add(c.g); this.datXe();
  }
  /** Mọi xe dựng quanh nhân vật vẽ chung bằng instancing. */
  private datXe() {
    const MAX = 160; if (!this.xeDung) { this.xeDung = []; for (let mau = 0; mau < 5; mau++) { const k = new Kit('dung' + mau); D.motorbike(k, mau); for (const o of [...buckets(k.buckets).children] as THREE.Mesh[]) { const m = new THREE.InstancedMesh(o.geometry, o.material, MAX); m.castShadow = this.ban > 60; m.receiveShadow = true; m.frustumCulled = false; this.own.push(o.geometry, m); this.xeDung.push({ m, mau }); this.group.add(m); } } }
    for (const { m, mau } of this.xeDung) { let n = 0; for (const c of this.o) if (c.g) for (const [x, y, z, g, v] of c.xe) if (v === mau && n < MAX) m.setMatrixAt(n++, M4.compose(V.set(x, y, z), Q4.setFromAxisAngle(UP, g), S1)); m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }
  }
  /** Trước cửa: xe máy dựng, ghế nhựa. */
  private truoc(k: Kit, h: NhaPho, r: () => number, xe: number[][]) {
    for (let i = 0; i < h.ps.length; i++) { const a = h.ps[i], b = h.ps[(i + 1) % h.ps.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) continue; const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (![4, 7].some((e) => this.vung.tren(mx + nx * e, mz + nz * e))) continue;
      const trong = (e: number, d: number) => { const x = mx + ((b[0] - a[0]) / l) * e + nx * d, z = mz + ((b[1] - a[1]) / l) * e + nz * d; return this.vung.tren(x, z) === 1 || this.kit.wall(x, z, 0.25) ? null : [x, z] as const; }, g = (Math.atan2(nx, nz) * 180) / Math.PI;
      for (let j = 0; j < Math.min(4, l / 3.5); j++) { const e = (r() - 0.5) * (l - 1.2), d = 1.75 + r() * 0.4, q = trong(e, d), u = r(); if (!q) continue; if (u < 0.55) { xe.push([q[0], this.height(q[0], q[1]), q[1], ((g + 90 * (r() < 0.5 ? 1 : 0)) * Math.PI) / 180, Math.floor(r() * 5)]); continue; } k.at(q[0], this.height(q[0], q[1]), q[1], g, () => { if (u < 0.85) { const c = [0xc23a2c, 0x2a5fa4, 0x2f8a56][Math.floor(r() * 3)]; for (const v of [-0.45, 0.45]) { k.box('smooth', c, 0.28, 0.04, 0.28, v, 0.27, 0); for (const s of [-1, 1]) for (const t of [-1, 1]) k.box('smooth', c, 0.035, 0.27, 0.035, v + s * 0.11, 0, t * 0.11); } k.box('smooth', c, 0.5, 0.04, 0.5, 0, 0.45, 0); k.box('smooth', c, 0.08, 0.45, 0.08, 0, 0, 0); } }); } }
  }
  /** Bó vỉa đá dọc lòng đường, che mép răng cưa của ảnh nền; hở ở ngã ba. */
  private boVia() {
    if (!this.vung.pho) return; const P: number[] = [], N: number[] = [], K = new Map<string, Kit>();
    for (const d of this.vung.duong) { if (d.k || d.w < 5) continue; for (let i = 0; i + 1 < d.p.length; i++) { const [ax, az] = d.p[i], [bx, bz] = d.p[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, n = Math.max(1, Math.round(L / 2)); for (const s of [-1, 1]) { const nx = uz * s, nz = -ux * s; for (let e = 0; e < n; e++) {
      const t0 = (e * L) / n - 0.04, t1 = ((e + 1) * L) / n + 0.04, tm = (t0 + t1) / 2, q = d.w / 2 - 0.12, mx = ax + ux * tm, mz = az + uz * tm; if (this.vung.tren(mx + nx * (d.w / 2 + 1.2), mz + nz * (d.w / 2 + 1.2)) === 1 || this.vung.uot(mx, mz) > 0.02 || Math.hypot(mx, mz) < this.vung.r0) continue;
      const V = (t: number, o: number, y: number) => { const x = ax + ux * t + nx * o, z = az + uz * t + nz * o; return [x, this.height(x, z) + y, z]; }, a = V(t0, q, -0.06), b = V(t1, q, -0.06), c = V(t1, q + 0.03, 0.12), f = V(t0, q + 0.03, 0.12), g = V(t1, q + 0.34, 0.12), h = V(t0, q + 0.34, 0.12), g2 = V(t1, q + 0.34, -0.06), h2 = V(t0, q + 0.34, -0.06); P.length = N.length = 0;
      for (const [w, v] of [[[a, b, c, f], [-nx, 0, -nz]], [[f, c, g, h], [0, 1, 0]], [[h, g, g2, h2], [nx, 0, nz]]] as [number[][], number[]][]) { const [p, q2, r2] = w, e1 = [q2[0] - p[0], q2[1] - p[1], q2[2] - p[2]], e2 = [r2[0] - p[0], r2[1] - p[1], r2[2] - p[2]], thuan = (e1[1] * e2[2] - e1[2] * e2[1]) * v[0] + (e1[2] * e2[0] - e1[0] * e2[2]) * v[1] + (e1[0] * e2[1] - e1[1] * e2[0]) * v[2] > 0; for (const k of thuan ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { P.push(...w[k]); N.push(...v); } }
      const id = `${Math.floor(mx / O)}|${Math.floor(mz / O)}`; let k = K.get(id); if (!k) K.set(id, (k = this.con('via' + id))); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); k.add('smooth', e % 2 ? 0xb0ada5 : 0xa29f97, G); } } } }
    for (const k of K.values()) this.them(buckets(k.buckets));
  }
  /** Ưu tiên ô gần nhất; `het` dựng hết ngay lúc vào cảnh. */
  update(x: number, z: number, het = false) {
    let gan: OChi | null = null, bd = this.ban; for (const c of this.o) { const d = Math.max(Math.abs(c.x - x), Math.abs(c.z - z)) - OC / 2; if (c.g) { if (d > this.ban + 24) { this.group.remove(c.g); c.g.traverse((m) => m instanceof THREE.Mesh && m.geometry.dispose()); c.g = null; } } else if (d < bd && c.l.length) { if (het) this.dung(c, Infinity); else { bd = d; gan = c; } } }
    if (this.dang && gan && gan !== this.dang.c && Math.max(Math.abs(this.dang.c.x - x), Math.abs(this.dang.c.z - z)) - OC / 2 < this.ban) gan = this.dang.c; if (gan) this.dung(gan, 3);
  }
  dispose() { this.own.forEach((o) => o.dispose()); for (const c of this.o) c.g?.traverse((m) => m instanceof THREE.Mesh && m.geometry.dispose()); }
}

interface Tuyen { p: [number, number][]; l: Float32Array; L: number; w: number; dau: [number, number][]; cuoi: [number, number][] }
interface Xe { t: number; s: number; h: 1 | -1; v: number; vm: number; loai: number; mau: number; x: number; y: number; z: number; r: number; doc: number; ngh: number }
/** Xe máy, ô tô chạy bên phải trên tim đường thật, rẽ ở ngã ba, nhường người đi bộ và giữ khoảng cách xe trước. */
export class GiaoThong {
  group = new THREE.Group(); xe: Xe[] = []; private t: Tuyen[] = []; private ms: { m: THREE.InstancedMesh; loai: number; mau: number }[] = []; private dem: number[][] = []; private own: { dispose(): void }[] = []; private kit: Kit; private height: HeightFn; private r = rng(77);
  constructor(kit: Kit, height: HeightFn, n: number) {
    this.kit = kit; this.height = height; const v = kit.vung!, trong = v.r0 + 4, tim = [...v.duong.filter((d) => d.k === 0 && d.w >= 5).map((d) => ({ w: d.w, p: d.p })), ...kit.paves.flatMap((o) => (o.t === 'path' && o.s === 'asphalt' && o.w >= 5 && o.w <= 18 ? [{ w: o.w, p: o.p }] : []))];
    for (const d of tim) { // bỏ đoạn vào khu dựng tay hay vướng nhà
      let cur: [number, number][] = []; const xa = () => { if (cur.length > 1) { const l = new Float32Array(cur.length); for (let i = 1; i < cur.length; i++) l[i] = l[i - 1] + Math.hypot(cur[i][0] - cur[i - 1][0], cur[i][1] - cur[i - 1][1]); if (l[cur.length - 1] > 14) this.t.push({ p: cur, l, L: l[cur.length - 1], w: d.w, dau: [], cuoi: [] }); } cur = []; };
      for (let i = 0; i + 1 < d.p.length; i++) { const [ax, az] = d.p[i], [bx, bz] = d.p[i + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 6)); for (let e = 0; e < m + (i + 2 === d.p.length ? 1 : 0); e++) { const x = ax + ((bx - ax) * e) / m, z = az + ((bz - az) * e) / m; if (Math.hypot(x, z) < trong || Math.hypot(x, z) > 450 || kit.wall(x, z, 1.6)) xa(); else cur.push([x, z]); } } xa();
    }
    this.t.forEach((a, i) => { for (const [e, ra] of [[a.p[0], a.dau], [a.p[a.p.length - 1], a.cuoi]] as const) this.t.forEach((b, j) => { if (i === j) return; for (let k = 0; k < b.p.length; k += k + 1 === b.p.length ? 1 : 1) if (Math.hypot(b.p[k][0] - e[0], b.p[k][1] - e[1]) < 7) { ra.push([j, b.l[k]]); break; } }); });
    const dai = this.t.reduce((s, q) => s + q.L, 0); n = Math.min(n, Math.round(dai / (v.pho ? 26 : 90))); if (n < 1) return;
    for (let i = 0; i < n; i++) { const w = this.boc(); this.xe.push({ t: w[0], s: w[1], h: this.r() < 0.5 ? 1 : -1, v: 5, vm: 5.5 + this.r() * 4.5, loai: this.r() < 0.84 ? 0 : 1, mau: Math.floor(this.r() * 4), x: 0, y: -99, z: 0, r: 0, doc: 0, ngh: 0 }); } this.dungXe(n);
  }
  private boc(): [number, number] { let u = this.r() * this.t.reduce((s, q) => s + q.L, 0); for (let i = 0; i < this.t.length; i++) { if (u < this.t[i].L) return [i, u]; u -= this.t[i].L; } return [0, 0]; }
  private dungXe(n: number) {
    const nguoi = ['nam', 'nu', 'dan', 'cu'], ao = [0x3d5a80, 0xd8d4c8, 0x8a3b3b, 0x4a6b4a], ot = [0xf2f2ee, 0x2a2c30, 0x9a2a24, 0xb8bcc0];
    for (const loai of [0, 1]) for (let mau = 0; mau < 4; mau++) { const k = new Kit('xe' + loai + mau); this.dem.push([]);
      if (loai) xe(k, 0, 0, 0, ot[mau]); else { D.motorbike(k, mau); const g = figureGeo(nguoi[mau], 'xe', true).clone().scale(1.32, 1.32, 1.32); g.translate(0, 0.27, -0.28); k.add('smooth', ao[mau], g); k.ball('smooth', [0xe8e4da, 0x1d1f24, 0x2f6a4a, 0xb8322a][mau], 0.145, 0, 1.6, -0.2, 0.86, 14); }
      for (const q of k.near.values()) { const b = k.buckets.get(q.mat); if (b) { b.pos.push(...q.b.pos); b.nor.push(...q.b.nor); b.uv.push(...q.b.uv); b.col.push(...q.b.col); b.gay.push(...q.b.gay); } else k.buckets.set(q.mat, q.b); }
      const g = buckets(k.buckets); g.children.forEach((o) => { const q = o as THREE.Mesh, m = new THREE.InstancedMesh(q.geometry, q.material, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; this.own.push(q.geometry, m); this.ms.push({ m, loai, mau }); this.group.add(m); }); }
  }
  private diem(t: Tuyen, s: number, h: number, o: Xe) { let i = 1; while (i < t.p.length - 1 && t.l[i] < s) i++; const a = t.p[i - 1], b = t.p[i], l = t.l[i] - t.l[i - 1] || 1, u = (s - t.l[i - 1]) / l, dx = ((b[0] - a[0]) / l) * h, dz = ((b[1] - a[1]) / l) * h, e = t.w * (o.loai ? 0.2 : 0.3); o.x += (a[0] + (b[0] - a[0]) * u - dz * e - o.x) * 1; o.z += (a[1] + (b[1] - a[1]) * u + dx * e - o.z) * 1; return Math.atan2(dx, dz); }
  update(dt: number, px: number, pz: number, thay: (x: number, z: number) => boolean) {
    for (const l of this.dem) l.length = 0;
    for (const o of this.xe) {
      let t = this.t[o.t]; const fx = Math.sin(o.r), fz = Math.cos(o.r); let mo = o.vm * (t.w < 6.5 ? 0.62 : 1) * (o.loai ? 0.85 : 1);
      const chan = (x: number, z: number, g: number, tam: number) => { const dx = x - o.x, dz = z - o.z, d = dx * fx + dz * fz; if (d > 0 && d < tam && Math.abs(dx * fz - dz * fx) < g) mo = Math.min(mo, Math.max(0, (d - (o.loai ? 4.5 : 3)) * 0.9)); };
      const d0 = Math.hypot(px - o.x, pz - o.z); if (d0 < 16) chan(px, pz, 1.5, 12); if (d0 < 160) for (const q of this.xe) if (q !== o && Math.abs(q.x - o.x) < 11 && Math.abs(q.z - o.z) < 11 && Math.cos(q.r - o.r) > 0.3) chan(q.x, q.z, 0.8, 9);
      o.v += Math.max(-9 * dt, Math.min(2.6 * dt, mo - o.v)); o.s += o.v * dt * o.h;
      if (o.s < 0 || o.s > t.L) { const ra = o.s < 0 ? t.dau : t.cuoi; if (ra.length) { const [j, s] = ra[Math.floor(this.r() * ra.length)]; o.t = j; t = this.t[j]; o.s = Math.max(0.1, Math.min(t.L - 0.1, s)); o.h = o.s < 1 ? 1 : o.s > t.L - 1 ? -1 : this.r() < 0.5 ? 1 : -1; } else { o.h = -o.h as 1 | -1; o.s = Math.max(0.1, Math.min(t.L - 0.1, o.s)); } o.v *= 0.55; }
      // Xe ở quá xa được chuyển về phố gần người xem, ngoài khung nhìn.
      if (d0 > 235) for (let i = 0; i < 6; i++) { const [j, s] = this.boc(), q = this.t[j]; let e = 1; while (e < q.p.length - 1 && q.l[e] < s) e++; const g = Math.hypot(q.p[e][0] - px, q.p[e][1] - pz); if (g > 45 && g < 190 && (g > 150 || !thay(q.p[e][0], q.p[e][1]))) { o.t = j; o.s = s; t = q; o.y = -99; break; } }
      const x0 = o.x, z0 = o.z, moi = o.y < -90, r = this.diem(t, o.s, o.h, o); if (!moi) { const k = Math.min(1, dt * 3.4); if (Math.hypot(o.x - x0, o.z - z0) > 0.02) { o.x = x0 + (o.x - x0) * Math.min(1, dt * 5 + 0.06); o.z = z0 + (o.z - z0) * Math.min(1, dt * 5 + 0.06); } let e = r - o.r; e = Math.atan2(Math.sin(e), Math.cos(e)); o.r += e * k; o.ngh += (-e * Math.min(1, o.v / 6) * 0.5 - o.ngh) * k; } else { o.r = r; o.ngh = 0; }
      const cao = (x: number, z: number) => { let h = this.height(x, z); for (const f of this.kit.gan(x, z).floors) { const dx = x - f.x, dz = z - f.z, lx = dx * f.c - dz * f.s, lz = dx * f.s + dz * f.c; if (Math.abs(lx) < f.hw && Math.abs(lz) < f.hd) h = Math.max(h, f.y0 + ((f.y1 - f.y0) * (lz / f.hd + 1)) / 2); } return h; }, a = cao(o.x + Math.sin(o.r) * 0.7, o.z + Math.cos(o.r) * 0.7), b = cao(o.x - Math.sin(o.r) * 0.7, o.z - Math.cos(o.r) * 0.7), y = (a + b) / 2 + 0.03; o.y = moi ? y : o.y + (y - o.y) * Math.min(1, dt * 12); o.doc += (Math.atan2(b - a, 1.4) - o.doc) * (moi ? 1 : Math.min(1, dt * 8));
      if (d0 < 300) this.dem[o.loai * 4 + o.mau].push(this.xe.indexOf(o));
    }
    for (const { m, loai, mau } of this.ms) { const l = this.dem[loai * 4 + mau]; l.forEach((i, k) => { const o = this.xe[i]; Q4.setFromAxisAngle(UP, o.r).multiply(DOC.setFromAxisAngle(X, o.doc)); if (!loai) Q4.multiply(DOC.setFromAxisAngle(V.set(0, 0, 1), o.ngh)); m.setMatrixAt(k, M4.compose(V.set(o.x, o.y, o.z), Q4, S1)); }); m.count = l.length; m.visible = l.length > 0; if (l.length) m.instanceMatrix.needsUpdate = true; }
  }
  dispose() { this.own.forEach((o) => o.dispose()); }
}
