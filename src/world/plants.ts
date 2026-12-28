import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, type Rng } from '../core/random.ts';
import type { Plant } from '../kit/kit.ts';

export interface PlantGeo { trunk?: THREE.BufferGeometry; leaf?: THREE.BufferGeometry; tex: 'leaf' | 'frond' | 'none'; tint: [number, number] }
type V = [number, number, number];
const col = (g: THREE.BufferGeometry, hex: number, vary = 0, r?: Rng) => {
  const c = new THREE.Color(hex), n = g.getAttribute('position').count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const k = 1 + (r ? (r() - 0.5) * vary : 0); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
};
const flat = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
const merge = (l: THREE.BufferGeometry[]) => mergeGeometries(l.map(flat))!;
const limb = (p: V[], r0: number, r1: number, hex = 0x6e5a44, seg = 6) => {
  const c = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))), n = Math.max(3, p.length * 3), g = new THREE.TubeGeometry(c, n, 1, seg, false), a = g.getAttribute('position');
  for (let i = 0; i <= n; i++) { const o = c.getPointAt(i / n), r = r0 + (r1 - r0) * (i / n); for (let j = 0; j <= seg; j++) { const k = i * (seg + 1) + j; a.setXYZ(k, o.x + (a.getX(k) - o.x) * r, o.y + (a.getY(k) - o.y) * r, o.z + (a.getZ(k) - o.z) * r); } }
  return col(g, hex);
};
/** Tán lá: nhiều thẻ lá xoay ngẫu nhiên, pháp tuyến toả tròn cho bóng mềm. */
const puff = (r: Rng, n: number, c: V, rad: V, size: number, hex: number, hex2 = hex, p2 = 0) => {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - u * u), d = 0.55 + r() * 0.45, dir = new THREE.Vector3(q * Math.cos(a), u, q * Math.sin(a));
    const g = new THREE.PlaneGeometry(size, size); g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)));
    g.translate(c[0] + dir.x * rad[0] * d, c[1] + dir.y * rad[1] * d, c[2] + dir.z * rad[2] * d);
    const nm = g.getAttribute('normal'); for (let j = 0; j < 4; j++) nm.setXYZ(j, dir.x * 0.8, dir.y * 0.8 + 0.45, dir.z * 0.8);
    const shade = 0.62 + 0.38 * (u * 0.5 + 0.5) * d; const h = new THREE.Color(r() < p2 ? hex2 : hex).multiplyScalar(shade);
    const ca = new Float32Array(12); for (let j = 0; j < 4; j++) { ca[j * 3] = h.r; ca[j * 3 + 1] = h.g; ca[j * 3 + 2] = h.b; } g.setAttribute('color', new THREE.BufferAttribute(ca, 3)); out.push(g);
  }
  return out;
};
const fronds = (r: Rng, n: number, y: number, len: number, w: number, droop: number, hex: number, x = 0, z = 0, up = 0.5) => {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.PlaneGeometry(w, len, 2, 6), p = g.getAttribute('position'), lift = up * (0.4 + r() * 1.1);
    for (let j = 0; j < p.count; j++) { const t = p.getY(j) / len + 0.5, s = p.getX(j); p.setXYZ(j, s, y + Math.sin(t * 1.6) * len * lift * 0.55 - t * t * len * droop - Math.abs(s) * 0.35, t * len * 0.92); }
    g.computeVertexNormals(); const nm = g.getAttribute('normal'); for (let j = 0; j < nm.count; j++) if (nm.getY(j) < 0) nm.setXYZ(j, -nm.getX(j), -nm.getY(j), -nm.getZ(j));
    g.rotateY((i / n) * 6.283 + r() * 0.5); g.translate(x, 0, z); out.push(col(g, hex, 0.12, r));
  }
  return out;
};
const bent = (h: number, b: number): V[] => [[0, -0.4, 0], [b * 0.25, h * 0.35, 0], [b * 0.7, h * 0.7, 0], [b, h, 0]];

export function plantGeo(kind: Plant): PlantGeo {
  const r = rng(kind.length * 971 + kind.charCodeAt(0) * 13 + kind.charCodeAt(1));
  const T: Partial<Record<Plant, () => PlantGeo>> = {
    round: () => ({ trunk: merge([limb([[0, -0.5, 0], [0.1, 1.6, 0], [0, 3.4, 0.1]], 0.3, 0.16), limb([[0, 2.2, 0], [0.9, 3.6, 0.3]], 0.14, 0.05), limb([[0, 2.4, 0], [-0.8, 3.8, -0.4]], 0.13, 0.05)]), leaf: merge([...puff(r, 26, [0, 5, 0], [1.9, 1.6, 1.9], 2.1, 0x4f8f35, 0x79ab45, 0.3), ...puff(r, 14, [1.3, 4.1, 0.4], [1.2, 0.9, 1.2], 1.7, 0x477f31), ...puff(r, 14, [-1.2, 4.3, -0.5], [1.2, 0.9, 1.2], 1.7, 0x5b9a3c)]), tex: 'leaf', tint: [0.22, 0.34] }),
    banyan: () => { const roots: THREE.BufferGeometry[] = []; for (let i = 0; i < 11; i++) { const a = i * 0.571, q = 0.5 + r() * 0.5; roots.push(limb([[Math.cos(a) * 1.9, -0.4, Math.sin(a) * 1.9], [Math.cos(a) * 0.9, 1, Math.sin(a) * 0.9], [Math.cos(a) * q * 0.5, 3.6, Math.sin(a) * q * 0.5]], 0.16, 0.42, 0x75675a)); if (i % 2) { const d = 2.6 + r() * 1.6; roots.push(limb([[Math.cos(a) * d, -0.3, Math.sin(a) * d], [Math.cos(a) * d * 0.98, 5, Math.sin(a) * d * 0.98]], 0.09, 0.05, 0x857767)); } if (i % 2 === 0) roots.push(limb([[0, 3, 0], [Math.cos(a) * 2, 5, Math.sin(a) * 2], [Math.cos(a) * 4.4, 6.2, Math.sin(a) * 4.4]], 0.45, 0.12, 0x75675a)); }
      const l = [...puff(r, 50, [0, 8.2, 0], [4, 2.4, 4], 2.9, 0x3e7a2e, 0x6b9a3a, 0.25)]; for (let i = 0; i < 6; i++) { const a = i * 1.047; l.push(...puff(r, 20, [Math.cos(a) * 4.2, 6.6 + r(), Math.sin(a) * 4.2], [2.2, 1.4, 2.2], 2.4, 0x467f31, 0x6b9a3a, 0.2)); } return { trunk: merge(roots), leaf: merge(l), tex: 'leaf', tint: [0.24, 0.3] }; },
    pine: () => { const l: THREE.BufferGeometry[] = [], t = [limb([[0, -0.5, 0], [0.12, 4, 0], [0, 9.6, 0.1]], 0.27, 0.07, 0x7a4c34)]; for (let i = 0; i < 9; i++) { const y = 4.2 + i * 0.68, a = i * 2.4, d = 1.75 * (1 - i / 11); t.push(limb([[0, y - 0.3, 0], [Math.cos(a) * d, y + 0.2, Math.sin(a) * d]], 0.07, 0.03, 0x7a4c34)); l.push(...puff(r, 7, [Math.cos(a) * d * 0.8, y + 0.35, Math.sin(a) * d * 0.8], [0.95, 0.42, 0.95], 1.35, 0x2f6b3c, 0x477f45, 0.3)); } l.push(...puff(r, 6, [0, 10, 0], [0.5, 0.6, 0.5], 1.1, 0x3a7541)); return { trunk: merge(t), leaf: merge(l), tex: 'leaf', tint: [0.3, 0.38] }; },
    palm: () => { const nuts: THREE.BufferGeometry[] = []; for (let i = 0; i < 5; i++) { const s = new THREE.SphereGeometry(0.17, 7, 5); s.translate(1.4 + Math.cos(i * 1.25) * 0.28, 7.55, Math.sin(i * 1.25) * 0.28); nuts.push(col(s, 0x8a9a3a)); } return { trunk: merge([limb(bent(7.9, 1.4), 0.24, 0.13, 0x8f8069, 7), ...nuts]), leaf: merge(fronds(r, 15, 7.9, 3.7, 1.5, 0.62, 0x5d9438, 1.4, 0, 0.75)), tex: 'frond', tint: [0.2, 0.28] }; },
    areca: () => ({ trunk: merge([limb([[0, -0.4, 0], [0.04, 4, 0], [0, 8.4, 0]], 0.12, 0.09, 0x9a9484), limb([[0, 8.3, 0], [0, 9.2, 0]], 0.11, 0.08, 0x6f9a45)]), leaf: merge(fronds(r, 9, 9.1, 2.1, 1, 0.55, 0x4f8c38, 0, 0, 0.9)), tex: 'frond', tint: [0.24, 0.3] }),
    bamboo: () => { const t: THREE.BufferGeometry[] = [], l: THREE.BufferGeometry[] = []; for (let i = 0; i < 13; i++) { const a = r() * 6.28, d = r() * 0.9, h = 6 + r() * 3, b = 1 + r() * 1.5, x = Math.cos(a), z = Math.sin(a); t.push(limb([[x * d, -0.3, z * d], [x * (d + b * 0.2), h * 0.5, z * (d + b * 0.2)], [x * (d + b), h, z * (d + b)]], 0.065, 0.025, r() < 0.4 ? 0xb8a850 : 0x7f9a46, 5)); for (let j = 0; j < 3; j++) l.push(...puff(r, 4, [x * (d + b * (0.35 + j * 0.3)), h * (0.6 + j * 0.18), z * (d + b * (0.35 + j * 0.3))], [0.7, 0.6, 0.7], 1.35, 0x7fa53f, 0x9ab850, 0.3)); } return { trunk: merge(t), leaf: merge(l), tex: 'leaf', tint: [0.18, 0.25] }; },
    banana: () => ({ trunk: merge([limb([[0, -0.3, 0], [0, 1.9, 0]], 0.17, 0.12, 0x9aa860)]), leaf: merge(fronds(r, 8, 1.8, 2.3, 0.85, 0.42, 0x7db545, 0, 0, 1.3)), tex: 'none', tint: [0.22, 0.28] }),
    mangrove: () => { const t: THREE.BufferGeometry[] = [limb([[0, 1.3, 0], [0.1, 3, 0], [0, 5.4, 0]], 0.16, 0.07, 0x7b6a57)]; for (let i = 0; i < 9; i++) { const a = i * 0.698, d = 1 + r() * 0.8; t.push(limb([[Math.cos(a) * d, -1.6, Math.sin(a) * d], [Math.cos(a) * d * 0.8, 0.5, Math.sin(a) * d * 0.8], [0, 1.4 + r() * 0.7, 0]], 0.05, 0.075, 0x8a7762, 5)); } return { trunk: merge(t), leaf: merge([...puff(r, 28, [0, 5.4, 0], [1.6, 1.3, 1.6], 1.65, 0x4a8636, 0x80a840, 0.3), ...puff(r, 10, [0.7, 4, 0.4], [1, 0.6, 1], 1.4, 0x457d33)]), tex: 'leaf', tint: [0.22, 0.3] }; },
    melaleuca: () => { const t = [limb([[0, -1.4, 0], [0.12, 3.5, 0], [0, 8, 0.1]], 0.17, 0.06, 0xd8cfb8)], l: THREE.BufferGeometry[] = []; for (let i = 0; i < 6; i++) l.push(...puff(r, 6, [(r() - 0.5) * 1.1, 4.2 + i * 0.8, (r() - 0.5) * 1.1], [0.8, 0.55, 0.8], 1.3, 0x5f8c48, 0x86a860, 0.35)); return { trunk: merge(t), leaf: merge(l), tex: 'leaf', tint: [0.22, 0.3] }; },
    frangipani: () => { const t = [limb([[0, -0.3, 0], [0, 1.2, 0]], 0.22, 0.17, 0x9a8f80)], l: THREE.BufferGeometry[] = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, x = Math.cos(a) * 1.4, z = Math.sin(a) * 1.4; t.push(limb([[0, 1, 0], [x * 0.5, 1.9, z * 0.5], [x, 2.8, z]], 0.13, 0.07, 0x9a8f80)); l.push(...puff(r, 7, [x, 3.1, z], [0.55, 0.35, 0.55], 0.95, 0x5a9440), ...puff(r, 5, [x, 3.4, z], [0.45, 0.22, 0.45], 0.6, 0xfff4d8, 0xf6b8c0, 0.3)); } return { trunk: merge(t), leaf: merge(l), tex: 'leaf', tint: [0.28, 0.28] }; },
    flame: () => ({ trunk: merge([limb([[0, -0.5, 0], [0.15, 2, 0], [0, 3.4, 0]], 0.28, 0.16), limb([[0, 2.6, 0], [1.9, 4.2, 0.4]], 0.14, 0.05), limb([[0, 2.6, 0], [-1.8, 4.3, -0.6]], 0.14, 0.05), limb([[0, 2.6, 0], [0.2, 4.2, 1.8]], 0.14, 0.05)]), leaf: merge([...puff(r, 34, [0, 4.6, 0], [3, 0.8, 3], 1.9, 0x5a9a40), ...puff(r, 34, [0, 5, 0], [3, 0.75, 3], 1.4, 0xe0331f, 0xff6a30, 0.4)]), tex: 'leaf', tint: [0.27, 0.27] }),
    peach: () => ({ trunk: merge([limb([[0, -0.3, 0], [0.12, 1, 0], [-0.1, 2, 0]], 0.15, 0.09, 0x5a4236), limb([[0, 1.3, 0], [0.9, 2.5, 0.3]], 0.08, 0.03, 0x5a4236), limb([[0, 1.5, 0], [-0.8, 2.6, -0.4]], 0.08, 0.03, 0x5a4236)]), leaf: merge([...puff(r, 32, [0, 2.9, 0], [1.35, 0.95, 1.35], 1, 0xf08aa6, 0xffc6d4, 0.45), ...puff(r, 6, [0, 2.7, 0], [1.2, 0.8, 1.2], 0.8, 0x86a850)]), tex: 'leaf', tint: [0.96, 0.96] }),
    bush: () => ({ leaf: merge(puff(r, 20, [0, 0.45, 0], [0.75, 0.55, 0.75], 1.05, 0x4c8634, 0x7ba545, 0.3)), tex: 'leaf', tint: [0.22, 0.34] }),
    hedge: () => ({ leaf: merge([...puff(r, 16, [0, 0.4, 0], [0.55, 0.42, 0.55], 0.75, 0x4a8a34), ...puff(r, 7, [0, 0.62, 0], [0.5, 0.3, 0.5], 0.42, 0xe8507a, 0xf6c63c, 0.45)]), tex: 'leaf', tint: [0.27, 0.27] }),
    tea: () => ({ leaf: merge(puff(r, 15, [0, 0.35, 0], [0.85, 0.36, 0.6], 0.72, 0x5b9a34, 0x92c050, 0.35)), tex: 'leaf', tint: [0.23, 0.28] }),
    rice: () => { const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 12; i++) { const g = new THREE.PlaneGeometry(0.05, 0.75 + r() * 0.25, 1, 3), p = g.getAttribute('position'), b = 0.2 + r() * 0.3; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / 0.85 + 0.5; p.setXYZ(j, p.getX(j) * (1.2 - t), t * 0.85, t * t * b); } g.rotateY(r() * 6.3); g.translate((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); const n = g.getAttribute('normal'); for (let j = 0; j < n.count; j++) n.setXYZ(j, 0, 1, 0.2); l.push(col(g, 0x9cc244, 0.3, r)); } return { leaf: merge(l), tex: 'none', tint: [0.17, 0.24] }; },
    lotus: () => { const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 5; i++) { const g = new THREE.CircleGeometry(0.42 + r() * 0.25, 12, 0.3, 5.8); g.rotateX(-1.57); g.translate((r() - 0.5) * 2, 0.02 + (i % 2) * r() * 0.35, (r() - 0.5) * 2); l.push(col(g, 0x4f8f4a, 0.12, r)); } for (let i = 0; i < 2; i++) { const x = (r() - 0.5) * 1.4, z = (r() - 0.5) * 1.4, y = 0.5 + r() * 0.3; l.push(limb([[x, -0.6, z], [x, y, z]], 0.018, 0.018, 0x5f8a45, 4)); for (let j = 0; j < 10; j++) { const s = new THREE.SphereGeometry(0.1, 5, 4); s.scale(0.55, 1.5, 0.3); s.translate(0, 0.12, 0.05); s.rotateX(j < 5 ? 0.35 : 0.85); s.rotateY(j * 1.257 + (j < 5 ? 0 : 0.6)); s.translate(x, y, z); l.push(col(s, j < 5 ? 0xf9b9cc : 0xef7fa5)); } } return { leaf: merge(l), tex: 'none', tint: [0.3, 0.3] }; },
    reed: () => { const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 16; i++) { const h = 1.3 + r() * 1.1, g = new THREE.PlaneGeometry(0.06, h, 1, 3), p = g.getAttribute('position'), b = 0.25 + r() * 0.4; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / h + 0.5; p.setXYZ(j, p.getX(j) * (1.2 - t), t * h, t * t * b); } g.rotateY(r() * 6.3); g.translate((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7); const n = g.getAttribute('normal'); for (let j = 0; j < n.count; j++) n.setXYZ(j, 0, 1, 0.2); l.push(col(g, r() < 0.25 ? 0xc9b878 : 0x86a848, 0.2, r)); } return { leaf: merge(l), tex: 'none', tint: [0.17, 0.24] }; },
    cactus: () => { const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 7; i++) { const s = new THREE.SphereGeometry(0.4, 9, 7); s.scale(0.75, 1.1, 0.24); s.rotateY(r() * 3); s.rotateZ((r() - 0.5) * 0.9); s.translate((r() - 0.5) * 1, 0.35 + (i % 3) * 0.55, (r() - 0.5) * 0.5); l.push(col(s, 0x6f9a55, 0.05, r)); } return { leaf: merge(l), tex: 'none', tint: [0.27, 0.3] }; },
    buckwheat: () => ({ leaf: merge([...puff(r, 6, [0, 0.2, 0], [0.4, 0.2, 0.4], 0.45, 0x7fa650), ...puff(r, 12, [0, 0.48, 0], [0.5, 0.18, 0.5], 0.36, 0xe79ab8, 0xfbe3ee, 0.4)]), tex: 'leaf', tint: [0.93, 0.93] }),
  };
  return T[kind]!();
}
