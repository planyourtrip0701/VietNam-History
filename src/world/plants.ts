import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, type Rng } from '../core/random.ts';
import type { Plant } from '../kit/kit.ts';

import { trees } from './pbr.ts';
/** bark: vỏ cây nào; far: bản nhẹ dùng từ khoảng 35 m trở ra. */
export interface PlantGeo { trunk?: THREE.BufferGeometry; leaf?: THREE.BufferGeometry; farTrunk?: THREE.BufferGeometry; farLeaf?: THREE.BufferGeometry; tex: 'broad' | 'fine' | 'pine' | 'none'; bark?: string; tint: [number, number]; s?: number }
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
  const u = g.getAttribute('uv'), L = c.getLength(); for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * Math.max(1, Math.round(r0 * 8)), u.getX(i) * L * 0.8); return col(g, hex);
};
/** Chọn một trong bốn cụm lá của ảnh, lật ngẫu nhiên. */
const cell = (g: THREE.BufferGeometry, r: Rng) => { const u = g.getAttribute('uv'), a = Math.floor(r() * 2) * 0.5, b = Math.floor(r() * 2) * 0.5, f = r() < 0.5; for (let i = 0; i < u.count; i++) u.setXY(i, a + (f ? 1 - u.getX(i) : u.getX(i)) * 0.5, b + u.getY(i) * 0.5); return g; };
/** Màu lá ngoài đời trầm hơn màu vẽ: chỉ hạ các tông xanh, giữ màu hoa. */
const leafy = (hex: number) => { const c = new THREE.Color(hex), h = { h: 0, s: 0, l: 0 }; c.getHSL(h, THREE.SRGBColorSpace); if (h.h > 0.14 && h.h < 0.45) c.setHSL(h.h - 0.012, h.s * 0.82, h.l * 0.86, THREE.SRGBColorSpace); return c; };
/** Cây quét thật đã rút gọn: thân nguyên dáng, lá là các cụm chụp từ chính cây. */
function scanned(k: 'co' | 'cong' | 'phuong', s: number, r: Rng, hex: number, hex2: number, p2: number, extra: THREE.BufferGeometry[] = []): PlantGeo {
  const d = trees[k]; if (!d) return { trunk: limb([[0, 0, 0], [0, d1, 0]], 0.2, 0.1), leaf: merge(puff(r, 20, [0, 4, 0], [2, 1.5, 2], 2, hex, hex2, p2)), tex: 'broad', tint: [0.22, 0.34] };
  const mk = (ix: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(d.U.map((v, i) => (i % 2 ? 1 - v : v)), 2)); g.setIndex(ix); g.scale(s, s, s); return col(g, 0xffffff); };
  const mid = d.C.reduce((a, c) => [a[0] + c[0] / d.C.length, a[1] + c[1] / d.C.length, a[2] + c[2] / d.C.length], [0, 0, 0]), top = Math.max(...d.C.map((c) => c[1])), low = Math.min(...d.C.map((c) => c[1]));
  const leaves = (per: number, big: number) => { const out: THREE.BufferGeometry[] = []; for (const c of d.C) for (let i = 0; i < per; i++) {
    const q = d.cell * s * 2.35 * big * c[3], g = cell(new THREE.PlaneGeometry(q, q), r), j = d.cell * s * 0.75, x = c[0] * s + (r() - 0.5) * j, y = c[1] * s + (r() - 0.5) * j, z = c[2] * s + (r() - 0.5) * j, n = new THREE.Vector3(c[0] - mid[0], (c[1] - mid[1]) * 1.2 + 0.25 * (top - low), c[2] - mid[2]).normalize();
    g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 1.5, r() * 6.28, (r() - 0.5) * 1.2))); g.translate(x, y, z); const nm = g.getAttribute('normal'); for (let v = 0; v < 4; v++) nm.setXYZ(v, n.x, n.y, n.z);
    const u = (c[1] - low) / (top - low), e = Math.min(1, Math.hypot(c[0] - mid[0], c[2] - mid[2]) / 1.4), h = leafy(r() < p2 ? hex2 : hex).multiplyScalar((0.55 + 0.3 * u + 0.22 * e) * (0.9 + r() * 0.2)), ca = new Float32Array(12); for (let v = 0; v < 4; v++) ca.set([h.r, h.g, h.b], v * 3); g.setAttribute('color', new THREE.BufferAttribute(ca, 3)); out.push(g); } return merge(out); };
  return { trunk: extra.length ? merge([mk(d.I), ...extra]) : mk(d.I), farTrunk: mk(d.I1), leaf: leaves(2, 1), farLeaf: leaves(1, 1.45), tex: k === 'phuong' ? 'fine' : 'broad', bark: `tree_${k}`, tint: [0.22, 0.32] };
}
const d1 = 4;
/** Lá dừa, lá cau: sống lá cong và từng lá chét thật thay cho ảnh phẳng. */
const plume = (r: Rng, n: number, y: number, len: number, w: number, droop: number, hex: number, x = 0, z = 0, up = 0.5, per = 24) => {
  const P: number[] = [], N: number[] = [], K: number[] = [], base = leafy(hex);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 * 2.618 + r() * 0.4, ca = Math.cos(a), sa = Math.sin(a), age = i / n, lift = up * (1.35 - age * 1.25), dr = droop * (0.7 + age * 0.7), at = (t: number) => { const q = t * len * 0.92, h = y + Math.sin(t * 1.5) * len * lift * 0.62 - t * t * len * dr; return [q, h] as const; };
    const put = (q: number, h: number, s: number) => P.push(x + q * ca - s * sa, h, z + q * sa + s * ca), tint = 0.82 + r() * 0.3, dry = age > 0.88 ? 1 : 0;
    const face = (k: number) => { for (let v = 0; v < 3; v++) { N.push(ca * 0.25, 0.9, sa * 0.25); K.push(base.r * (dry ? 2.2 : 1) * tint * k, base.g * tint * k, base.b * (dry ? 1.2 : 1) * tint * k); } };
    for (let j = 0; j < 7; j++) { const [q0, h0] = at(j / 7), [q1, h1] = at((j + 1) / 7), e = 0.028 * (1 - j / 8) + 0.006; put(q0, h0, -e); put(q0, h0, e); put(q1, h1, 0); face(1.35); }
    for (let j = 2; j < per; j++) for (const sd of [-1, 1]) { const t = j / per, [q, h] = at(t), [q2, h2] = at(Math.min(1, t + 0.03)), l = w * 0.62 * Math.sin(Math.min(1, t * 2.6 + 0.12) * 1.57) * (1 - t ** 3 * 0.62) * (0.9 + r() * 0.2), sw = l * 0.55; put(q, h, sd * 0.012); put(q2 + 0.015, h2, sd * 0.012); put(q + sw, h - l * (0.42 + r() * 0.35), sd * l); face(0.8 + r() * 0.35); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); return g;
};
/** Lá chuối: phiến rộng gấp chữ V quanh gân, rủ dần, mép rách theo gân phụ. */
const blades = (r: Rng, n: number, y: number, len: number, w: number, hex: number) => {
  const P: number[] = [], N: number[] = [], K: number[] = [], base = leafy(hex);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r() * 0.5, ca = Math.cos(a), sa = Math.sin(a), age = i / n, L = len * (0.8 + r() * 0.35), up = 1.15 - age * 0.75, tn = 0.85 + r() * 0.3, S = 13, put = (q: number, h: number, s: number, k: number, v: number) => { P.push(q * ca - s * sa, h, q * sa + s * ca); const nl = Math.hypot(1, 0.5, v); N.push((-ca * 0.35 - (v / nl) * sa * 0.5), 0.85, (-sa * 0.35 + (v / nl) * ca * 0.5)); const dry = age > 0.85 ? 1.9 : 1; K.push(base.r * k * tn * dry, base.g * k * tn, base.b * k * tn); };
    const at = (t: number) => [t * L * (0.62 + age * 0.25), y + L * (up * t * 0.95 - t * t * (0.62 + age * 0.75))] as const, wd = (t: number) => (t < 0.16 ? 0.035 : w * 0.5 * Math.sin(Math.min(1, (t - 0.14) / 0.86) ** 0.62 * Math.PI) ** 0.6);
    for (let j = 0; j < S; j++) { const t0 = j / S, t1 = (j + 1) / S, [q0, h0] = at(t0), [q1, h1] = at(t1); for (const sd of [-1, 1]) { const cut = t0 > 0.16 && r() < 0.42 ? 0.1 + r() * 0.12 : 0, w0 = wd(t0), dr = 0.28 + age * 0.5 + r() * 0.16, tq = t1 - cut / S * 4, [qc, hc] = at(tq), wc = wd(tq), k = 0.82 + r() * 0.34; for (const [q, h, s, e] of [[q0, h0, 0, 1.45], [q0, h0, w0, k], [q1, h1, 0, 1.45], [q1, h1, 0, 1.45], [q0, h0, w0, k], [qc, hc, wc, k]]) put(q, h - s * dr, sd * s, e, sd); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); return g;
};
/** Tán lá: nhiều thẻ lá xoay ngẫu nhiên, pháp tuyến toả tròn cho bóng mềm. */
const puff = (r: Rng, n: number, c: V, rad: V, size: number, hex: number, hex2 = hex, p2 = 0) => {
  const out: THREE.BufferGeometry[] = [];
  n = Math.round(n * 1.7); for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - u * u), d = 0.55 + r() * 0.45, dir = new THREE.Vector3(q * Math.cos(a), u, q * Math.sin(a));
    const g = cell(new THREE.PlaneGeometry(size * 1.35, size * 1.35), r); g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)));
    g.translate(c[0] + dir.x * rad[0] * d, c[1] + dir.y * rad[1] * d, c[2] + dir.z * rad[2] * d);
    const nm = g.getAttribute('normal'); for (let j = 0; j < 4; j++) nm.setXYZ(j, dir.x * 0.8, dir.y * 0.8 + 0.45, dir.z * 0.8);
    const shade = 0.5 + 0.5 * (u * 0.5 + 0.5) * d; const h = leafy(r() < p2 ? hex2 : hex).multiplyScalar(shade);
    const ca = new Float32Array(12); for (let j = 0; j < 4; j++) { ca[j * 3] = h.r; ca[j * 3 + 1] = h.g; ca[j * 3 + 2] = h.b; } g.setAttribute('color', new THREE.BufferAttribute(ca, 3)); out.push(g);
  }
  return out;
};
const bent = (h: number, b: number): V[] => [[0, -0.4, 0], [b * 0.25, h * 0.35, 0], [b * 0.7, h * 0.7, 0], [b, h, 0]];

export function plantGeo(kind: Plant): PlantGeo {
  const r = rng(kind.length * 971 + kind.charCodeAt(0) * 13 + kind.charCodeAt(1));
  const T: Partial<Record<Plant, () => PlantGeo>> = {
    round: () => scanned('cong', 1.95, r, 0x5a8236, 0x7c9a44, 0.3),
    banyan: () => { const roots: THREE.BufferGeometry[] = []; for (let i = 0; i < 9; i++) { const a = i * 0.7 + r() * 0.3, d = 2.1 + r() * 1.9; roots.push(limb([[Math.cos(a) * d, -0.3, Math.sin(a) * d], [Math.cos(a) * d * 1.02, 3, Math.sin(a) * d * 1.02], [Math.cos(a) * d * 0.94, 5.6 + r(), Math.sin(a) * d * 0.94]], 0.1 + r() * 0.07, 0.04, 0xd8d0c4)); } return scanned('co', 2.35, r, 0x47702c, 0x6b8c3c, 0.25, roots); },
    pine: () => { const l: THREE.BufferGeometry[] = [], t = [limb([[0, -0.5, 0], [0.12, 4, 0], [0, 9.6, 0.1]], 0.27, 0.07, 0xc8a890)]; for (let i = 0; i < 9; i++) { const y = 4.2 + i * 0.68, a = i * 2.4, d = 1.75 * (1 - i / 11); t.push(limb([[0, y - 0.3, 0], [Math.cos(a) * d, y + 0.2, Math.sin(a) * d]], 0.07, 0.03, 0xc8a890)); l.push(...puff(r, 7, [Math.cos(a) * d * 0.8, y + 0.35, Math.sin(a) * d * 0.8], [0.95, 0.42, 0.95], 1.35, 0x2f6b3c, 0x477f45, 0.3)); } l.push(...puff(r, 6, [0, 10, 0], [0.5, 0.6, 0.5], 1.1, 0x3a7541)); return { farTrunk: limb([[0, -0.5, 0], [0.12, 4, 0], [0, 9.6, 0.1]], 0.27, 0.07, 0xc8a890, 4), trunk: merge(t), leaf: merge(l), tex: 'pine', tint: [0.3, 0.38] }; },
    palm: () => { const nuts: THREE.BufferGeometry[] = []; for (let i = 0; i < 6; i++) { const s = new THREE.SphereGeometry(0.15, 8, 6); s.translate(1.4 + Math.cos(i * 1.05) * 0.26, 7.55 + (i % 2) * 0.12, Math.sin(i * 1.05) * 0.26); nuts.push(col(s, 0x8f9a48)); } const T = limb(bent(7.9, 1.4), 0.23, 0.12, 0xd0c8ba, 9), F = (per: number, n: number) => merge([plume(r, n, 7.9, 3.7, 1.5, 0.62, 0x6d9440, 1.4, 0, 0.75, per)]); return { trunk: merge([T, ...nuts]), leaf: F(26, 17), farLeaf: F(11, 13), tex: 'none', bark: 'palmbark', tint: [0.2, 0.28] }; },
    areca: () => ({ trunk: merge([limb([[0, -0.4, 0], [0.04, 4, 0], [0, 8.4, 0]], 0.12, 0.09, 0xd4d0c6), limb([[0, 8.3, 0], [0, 9.2, 0]], 0.11, 0.08, 0x9fc07a)]), leaf: merge([plume(r, 10, 9.1, 2.1, 1, 0.55, 0x5f8c40, 0, 0, 0.9, 20)]), farLeaf: merge([plume(r, 8, 9.1, 2.1, 1.1, 0.55, 0x5f8c40, 0, 0, 0.9, 9)]), tex: 'none', bark: 'palmbark', tint: [0.24, 0.3] }),
    bamboo: () => { const t: THREE.BufferGeometry[] = [], l: THREE.BufferGeometry[] = []; for (let i = 0; i < 13; i++) { const a = r() * 6.28, d = r() * 0.9, h = 6 + r() * 3, b = 1 + r() * 1.5, x = Math.cos(a), z = Math.sin(a); t.push(limb([[x * d, -0.3, z * d], [x * (d + b * 0.2), h * 0.5, z * (d + b * 0.2)], [x * (d + b), h, z * (d + b)]], 0.065, 0.025, r() < 0.4 ? 0xb8a850 : 0x7f9a46, 5)); for (let j = 0; j < 3; j++) l.push(...puff(r, 4, [x * (d + b * (0.35 + j * 0.3)), h * (0.6 + j * 0.18), z * (d + b * (0.35 + j * 0.3))], [0.7, 0.6, 0.7], 1.35, 0x7fa53f, 0x9ab850, 0.3)); } return { farTrunk: merge(t.filter((_, i) => i % 3 === 0).map((g) => g.clone())), trunk: merge(t), leaf: merge(l), tex: 'broad', tint: [0.18, 0.25] }; },
    banana: () => ({ trunk: merge([limb([[0, -0.3, 0], [0, 1.9, 0]], 0.17, 0.12, 0x9aa860)]), leaf: blades(r, 9, 1.75, 2.7, 0.78, 0x5c9a3a), tex: 'none', tint: [0.22, 0.28] }),
    mangrove: () => { const t: THREE.BufferGeometry[] = [limb([[0, 1.3, 0], [0.1, 3, 0], [0, 5.4, 0]], 0.16, 0.07, 0x7b6a57)]; for (let i = 0; i < 9; i++) { const a = i * 0.698, d = 1 + r() * 0.8; t.push(limb([[Math.cos(a) * d, -1.6, Math.sin(a) * d], [Math.cos(a) * d * 0.8, 0.5, Math.sin(a) * d * 0.8], [0, 1.4 + r() * 0.7, 0]], 0.05, 0.075, 0x8a7762, 5)); } return { trunk: merge(t), leaf: merge([...puff(r, 28, [0, 5.4, 0], [1.6, 1.3, 1.6], 1.65, 0x4a8636, 0x80a840, 0.3), ...puff(r, 10, [0.7, 4, 0.4], [1, 0.6, 1], 1.4, 0x457d33)]), tex: 'broad', tint: [0.22, 0.3] }; },
    melaleuca: () => { const t = [limb([[0, -1.4, 0], [0.12, 3.5, 0], [0, 8, 0.1]], 0.17, 0.06, 0xd8cfb8)], l: THREE.BufferGeometry[] = []; for (let i = 0; i < 6; i++) l.push(...puff(r, 6, [(r() - 0.5) * 1.1, 4.2 + i * 0.8, (r() - 0.5) * 1.1], [0.8, 0.55, 0.8], 1.3, 0x5f8c48, 0x86a860, 0.35)); return { trunk: merge(t), leaf: merge(l), tex: 'broad', tint: [0.22, 0.3] }; },
    frangipani: () => { const t = [limb([[0, -0.3, 0], [0, 1.2, 0]], 0.22, 0.17, 0x9a8f80)], l: THREE.BufferGeometry[] = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, x = Math.cos(a) * 1.4, z = Math.sin(a) * 1.4; t.push(limb([[0, 1, 0], [x * 0.5, 1.9, z * 0.5], [x, 2.8, z]], 0.13, 0.07, 0x9a8f80)); l.push(...puff(r, 7, [x, 3.1, z], [0.55, 0.35, 0.55], 0.95, 0x5a9440), ...puff(r, 5, [x, 3.4, z], [0.45, 0.22, 0.45], 0.6, 0xfff4d8, 0xf6b8c0, 0.3)); } return { trunk: merge(t), leaf: merge(l), tex: 'broad', tint: [0.28, 0.28] }; },
    flame: () => { const g = scanned('phuong', 1.6, r, 0x5d8a3a, 0xe2381f, 0.55); g.tint = [0.27, 0.27]; return g; },
    peach: () => ({ trunk: merge([limb([[0, -0.3, 0], [0.12, 1, 0], [-0.1, 2, 0]], 0.15, 0.09, 0x5a4236), limb([[0, 1.3, 0], [0.9, 2.5, 0.3]], 0.08, 0.03, 0x5a4236), limb([[0, 1.5, 0], [-0.8, 2.6, -0.4]], 0.08, 0.03, 0x5a4236)]), leaf: merge([...puff(r, 32, [0, 2.9, 0], [1.35, 0.95, 1.35], 1, 0xf08aa6, 0xffc6d4, 0.45), ...puff(r, 6, [0, 2.7, 0], [1.2, 0.8, 1.2], 0.8, 0x86a850)]), tex: 'broad', tint: [0.96, 0.96] }),
    bush: () => ({ leaf: merge(puff(r, 20, [0, 0.45, 0], [0.75, 0.55, 0.75], 1.05, 0x4c8634, 0x7ba545, 0.3)), tex: 'broad', tint: [0.22, 0.34] }),
    hedge: () => ({ leaf: merge([...puff(r, 16, [0, 0.4, 0], [0.55, 0.42, 0.55], 0.75, 0x4a8a34), ...puff(r, 7, [0, 0.62, 0], [0.5, 0.3, 0.5], 0.42, 0xe8507a, 0xf6c63c, 0.45)]), tex: 'broad', tint: [0.27, 0.27] }),
    tea: () => ({ leaf: merge(puff(r, 15, [0, 0.35, 0], [0.85, 0.36, 0.6], 0.72, 0x5b9a34, 0x92c050, 0.35)), tex: 'broad', tint: [0.23, 0.28] }),
    rice: () => { const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 12; i++) { const g = new THREE.PlaneGeometry(0.05, 0.75 + r() * 0.25, 1, 3), p = g.getAttribute('position'), b = 0.2 + r() * 0.3; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / 0.85 + 0.5; p.setXYZ(j, p.getX(j) * (1.2 - t), t * 0.85, t * t * b); } g.rotateY(r() * 6.3); g.translate((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); const n = g.getAttribute('normal'); for (let j = 0; j < n.count; j++) n.setXYZ(j, 0, 1, 0.2); l.push(col(g, 0x9cc244, 0.3, r)); } return { leaf: merge(l), tex: 'none', tint: [0.17, 0.24] }; },
    lotus: () => { const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 5; i++) { const g = new THREE.CircleGeometry(0.42 + r() * 0.25, 12, 0.3, 5.8); g.rotateX(-1.57); g.translate((r() - 0.5) * 2, 0.02 + (i % 2) * r() * 0.35, (r() - 0.5) * 2); l.push(col(g, 0x4f8f4a, 0.12, r)); } for (let i = 0; i < 2; i++) { const x = (r() - 0.5) * 1.4, z = (r() - 0.5) * 1.4, y = 0.5 + r() * 0.3; l.push(limb([[x, -0.6, z], [x, y, z]], 0.018, 0.018, 0x5f8a45, 4)); for (let j = 0; j < 10; j++) { const s = new THREE.SphereGeometry(0.1, 5, 4); s.scale(0.55, 1.5, 0.3); s.translate(0, 0.12, 0.05); s.rotateX(j < 5 ? 0.35 : 0.85); s.rotateY(j * 1.257 + (j < 5 ? 0 : 0.6)); s.translate(x, y, z); l.push(col(s, j < 5 ? 0xf9b9cc : 0xef7fa5)); } } return { leaf: merge(l), tex: 'none', tint: [0.3, 0.3] }; },
    reed: () => { const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 16; i++) { const h = 1.3 + r() * 1.1, g = new THREE.PlaneGeometry(0.06, h, 1, 3), p = g.getAttribute('position'), b = 0.25 + r() * 0.4; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / h + 0.5; p.setXYZ(j, p.getX(j) * (1.2 - t), t * h, t * t * b); } g.rotateY(r() * 6.3); g.translate((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7); const n = g.getAttribute('normal'); for (let j = 0; j < n.count; j++) n.setXYZ(j, 0, 1, 0.2); l.push(col(g, r() < 0.25 ? 0xc9b878 : 0x86a848, 0.2, r)); } return { leaf: merge(l), tex: 'none', tint: [0.17, 0.24] }; },
    cactus: () => { const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 7; i++) { const s = new THREE.SphereGeometry(0.4, 9, 7); s.scale(0.75, 1.1, 0.24); s.rotateY(r() * 3); s.rotateZ((r() - 0.5) * 0.9); s.translate((r() - 0.5) * 1, 0.35 + (i % 3) * 0.55, (r() - 0.5) * 0.5); l.push(col(s, 0x6f9a55, 0.05, r)); } return { leaf: merge(l), tex: 'none', tint: [0.27, 0.3] }; },
    buckwheat: () => ({ leaf: merge([...puff(r, 6, [0, 0.2, 0], [0.4, 0.2, 0.4], 0.45, 0x7fa650), ...puff(r, 12, [0, 0.48, 0], [0.5, 0.18, 0.5], 0.36, 0xe79ab8, 0xfbe3ee, 0.4)]), tex: 'broad', tint: [0.93, 0.93] }),
  };
  return T[kind]!();
}
