import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Đồ cầm tay và ghế ngồi của người trong cảnh. Mỗi món một lưới, chung một vật liệu màu theo đỉnh. */
type G = THREE.BufferGeometry;
const col = new THREE.Color();
const to = (g: G, c: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): G => { const o = g.index ? g.toNonIndexed() : g; if (rx || ry || rz) o.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); o.translate(x, y, z); col.set(c); const n = o.getAttribute('position').count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.toArray(a, i * 3); o.setAttribute('color', new THREE.BufferAttribute(a, 3)); return o; };
const cyl = (r0: number, r1: number, h: number, s = 10, mo = false) => new THREE.CylinderGeometry(r1, r0, h, s, 1, mo), hop = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z), tien = (p: number[][], s = 18) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), s);
const thanh = (a: number[], b: number[], r: number, c: number, s = 7): G => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), g = cyl(r, r, A.distanceTo(B), s).toNonIndexed(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); const m = A.add(B).multiplyScalar(0.5); return to(g, c, m.x, m.y, m.z); };

/**
 * Món cầm một tay dựng quanh điểm nắm (0,0,0): trục Y chạy qua nắm tay về phía ngón cái, trục Z là hướng ngón tay.
 * Món hai tay (cuốc, cào, chèo…): trục Y chạy từ tay dưới lên tay trên, gốc ở tay phải.
 */
/** Ô che mưa: tám múi vải võng giữa các gọng, cán thẳng, gốc ở nắm tay. */
const o = (a: number, b: number): G[] => {
  const n = 8, R = 0.54, Y = 0.66, l: G[] = [thanh([0, -0.12, 0], [0, Y + 0.23, 0], 0.007, 0x3a3c40, 6), thanh([0, -0.16, 0], [0, -0.04, 0], 0.013, 0x6a4428, 8)], p = (e: number, t: number, v: number) => { const r = R * t * (1 - v * 0.07 * t); return [Math.sin(e) * r, Y + 0.2 * (1 - t * t) + v * 0.012, Math.cos(e) * r]; };
  for (let i = 0; i < n; i++) { const q: number[] = []; for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) { const f = (x: number, y: number) => p(((i + x / 4) / n) * 6.2832, y / 5, Math.sin((x / 4) * Math.PI)), A = f(j, k), B = f(j + 1, k), C = f(j + 1, k + 1), D = f(j, k + 1); q.push(...A, ...D, ...C, ...A, ...C, ...B); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); l.push(to(g, i % 2 ? a : b)); const e = (i / n) * 6.2832; l.push(thanh([0, Y + 0.02, 0], p(e, 0.55, 0), 0.0022, 0x8a8e94, 4)); }
  return l;
};
const MON: Record<string, () => G[]> = {
  coc: () => [to(tien([[0, -0.055], [0.028, -0.055], [0.036, 0.055], [0.033, 0.055], [0.026, -0.045], [0, -0.045]]), 0xdfe8e4), to(cyl(0.027, 0.031, 0.07, 16), 0x9a6a24, 0, -0.012, 0)],
  bat: () => [to(tien([[0, 0], [0.032, 0], [0.034, 0.012], [0.068, 0.045], [0.082, 0.075], [0.078, 0.075], [0.06, 0.042], [0, 0.03]], 24), 0xf2efe6), to(tien([[0.0825, 0.06], [0.0835, 0.066]], 24), 0x2a4f9a), to(cyl(0.07, 0.072, 0.004, 20), 0xc98a3c, 0, 0.06, 0), ...[0, 1, 2, 3, 4].map((i) => to(new THREE.TorusGeometry(0.018 + i * 0.008, 0.0035, 4, 14), 0xf4ead0, Math.sin(i * 2) * 0.02, 0.064, Math.cos(i * 2) * 0.02, 1.57)), ...[0, 1, 2].map((i) => to(hop(0.02, 0.004, 0.012), 0x4f8a34, Math.sin(i * 2.3) * 0.045, 0.067, Math.cos(i * 2.3) * 0.045, 0, i))],
  dua: () => [thanh([-0.004, -0.02, 0.17], [-0.004, 0.012, -0.07], 0.0032, 0x9a6a3c, 5), thanh([0.006, -0.02, 0.17], [0.012, 0.02, -0.07], 0.0032, 0x9a6a3c, 5)],
  dt: () => [to(hop(0.074, 0.152, 0.0085), 0x15171b), to(hop(0.068, 0.145, 0.001), 0x26303c, 0, 0, 0.0048), to(hop(0.022, 0.03, 0.003), 0x2b2e33, -0.022, 0.052, -0.0055), to(cyl(0.005, 0.005, 0.002, 10), 0x5a626c, -0.022, 0.058, -0.0075, 1.57), to(cyl(0.005, 0.005, 0.002, 10), 0x5a626c, -0.022, 0.045, -0.0075, 1.57)],
  /** Điện thoại áp vào lòng bàn tay, chiều dài dọc theo ngón. */
  dtai: () => MON.dt().map((g) => g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))).translate(-0.004, 0, 0.05)),
  nhang: () => [-0.012, 0, 0.012].flatMap((x, i) => [thanh([x * 0.4, -0.1, 0], [x, 0.3, i * 0.006], 0.0016, 0xa03028, 4), thanh([x * 0.7, 0.06, 0], [x, 0.3, i * 0.006], 0.0024, 0xb08a54, 5), to(new THREE.SphereGeometry(0.0032, 5, 4), 0xff6a20, x, 0.302, i * 0.006)]),
  cuoc: () => [thanh([0, -0.62, 0], [0, 0.72, 0], 0.016, 0xa9855a), to(hop(0.15, 0.012, 0.2), 0x6a6e70, 0, -0.6, 0.1, 0.5), to(hop(0.05, 0.06, 0.05), 0x54585a, 0, -0.6, 0)],
  cao: () => [thanh([0, -0.75, 0], [0, 0.75, 0], 0.013, 0xb89a62), ...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => thanh([0, -0.7, 0], [i * 0.045, -0.98, 0.05], 0.005, 0xa08048, 4)), thanh([-0.17, -0.93, 0.04], [0.17, -0.93, 0.04], 0.006, 0x8a6c3a, 4)],
  cheo: () => [thanh([0, -1.05, 0], [0, 0.55, 0], 0.018, 0x9a7446), to(hop(0.13, 0.55, 0.018), 0x8a6438, 0, -1.25, 0)],
  can: () => [thanh([0, -0.25, 0], [0, 1.3, 0], 0.012, 0xc2a05a, 7), thanh([0, 1.25, 0], [0, 2.9, 0], 0.006, 0xb08c48, 6), thanh([0, 2.9, 0], [0, 2.5, 1.6], 0.0014, 0xe8ecec, 3)],
  khan: () => [to(hop(0.16, 0.02, 0.12), 0xe8d8a8), to(hop(0.12, 0.03, 0.09), 0xd8c48c, 0.01, 0.015, 0)],
  gio: () => [to(tien([[0, 0], [0.11, 0], [0.17, 0.16], [0.165, 0.16], [0.1, 0.015], [0, 0.015]], 16), 0xb48a4c, 0, -0.34, 0), ...[0, 1, 2, 3, 4, 5, 6].map((i) => to(new THREE.IcosahedronGeometry(0.045, 1), [0xe08a28, 0x6f9a38, 0xc84030][i % 3], Math.sin(i * 2.4) * 0.08, -0.2 + (i % 2) * 0.02, Math.cos(i * 2.4) * 0.08)), to(new THREE.TorusGeometry(0.165, 0.009, 5, 18, 3.1416), 0x9a7238, 0, -0.18, 0)],
  /** Đòn gánh hai đầu quang, gốc ở vai. */
  ganh: () => [to(hop(0.045, 0.02, 1.62), 0xa8854c), ...[-1, 1].flatMap((s) => [...[0, 2.1, 4.2].map((a) => thanh([0, 0, s * 0.78], [Math.sin(a) * 0.23, -0.72, s * 0.78 + Math.cos(a) * 0.23], 0.005, 0x8a6a40, 4)), to(tien([[0, -0.86], [0.2, -0.86], [0.27, -0.74], [0.265, -0.74], [0.19, -0.845], [0, -0.845]], 20), 0xb89058, 0, 0, s * 0.78), ...Array.from({ length: 16 }, (_, i) => to(new THREE.IcosahedronGeometry(0.055, 1), (s > 0 ? [0xe0862a, 0xd87420, 0xe89a3a] : [0x6a9a3a, 0x86a848, 0xc8b040])[i % 3], Math.sin(i * 2.4) * 0.05 * Math.sqrt(i), -0.79 + (i < 6 ? 0.06 : 0), s * 0.78 + Math.cos(i * 2.4) * 0.05 * Math.sqrt(i)))])],
  o0: () => o(0xb03028, 0x8a2420), o1: () => o(0x24406a, 0x1c3254), o2: () => o(0x2c2e32, 0x222428), o3: () => o(0xd8b84a, 0xb8983a),
  chong: () => [to(new THREE.TorusGeometry(0.1, 0.006, 5, 24), 0x2a2c30)],
};
/** Ghế nhựa thấp, mặt ghế cao 1 (co theo người ngồi); bàn nhựa cho quán vỉa hè. */
const GHE = (c: number) => [to(hop(0.33, 0.035, 0.33), c, 0, -0.018, 0), to(hop(0.35, 0.05, 0.012), c, 0, -0.04, 0.166), to(hop(0.35, 0.05, 0.012), c, 0, -0.04, -0.166), to(hop(0.012, 0.05, 0.33), c, 0.17, -0.04, 0), to(hop(0.012, 0.05, 0.33), c, -0.17, -0.04, 0), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => thanh([a * 0.14, -0.03, b * 0.14], [a * 0.175, -0.46, b * 0.175], 0.017, c, 4)))];
const BAN = (c: number) => [to(hop(0.62, 0.03, 0.62), c, 0, 0.5, 0), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => thanh([a * 0.27, 0.49, b * 0.27], [a * 0.29, 0, b * 0.29], 0.02, c, 5))), to(cyl(0.05, 0.05, 0.1, 14), 0xe8ecec, 0.16, 0.565, -0.12), to(tien([[0, 0], [0.028, 0], [0.036, 0.11], [0.032, 0.11], [0.026, 0.01], [0, 0.01]], 14), 0xdfe8e4, -0.18, 0.515, 0.1), to(cyl(0.028, 0.032, 0.08, 14), 0x9a6a24, -0.18, 0.56, 0.1), to(tien([[0, 0], [0.028, 0], [0.036, 0.11], [0.032, 0.11], [0.026, 0.01], [0, 0.01]], 14), 0xdfe8e4, 0.05, 0.515, 0.2), to(cyl(0.028, 0.03, 0.05, 14), 0x9a6a24, 0.05, 0.545, 0.2), to(tien([[0, 0], [0.05, 0], [0.07, 0.05], [0.065, 0.05], [0, 0.01]], 16), 0x3a6a9a, -0.05, 0.515, -0.18), ...Array.from({ length: 9 }, (_, i) => to(new THREE.IcosahedronGeometry(0.012, 0), 0x4a3424, -0.05 + Math.sin(i * 2.4) * 0.03, 0.55, -0.18 + Math.cos(i * 2.4) * 0.03))];
const cache = new Map<string, G>(); let vat: THREE.MeshStandardMaterial | null = null;
const geo = (k: string, f: () => G[]) => { let g = cache.get(k); if (!g) { g = mergeGeometries(f().map((q) => { q.deleteAttribute('uv'); return q; }))!; cache.set(k, g); } return g; };
const luoi = (g: G) => { const m = new THREE.Mesh(g, (vat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide }))); m.castShadow = m.receiveShadow = true; return m; };
export const MAU_GHE = [0xc8342a, 0x2a62b0, 0x2f8f5a, 0xd8a028];
export const doCam = (ten: string) => luoi(geo(ten, MON[ten]));
export const gheNhua = (c: number) => luoi(geo('ghe' + c, () => GHE(c)));
export const banNhua = (c: number) => luoi(geo('ban' + c, () => BAN(c)));
export const TEN_DO = Object.keys(MON);
