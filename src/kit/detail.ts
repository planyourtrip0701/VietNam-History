import * as THREE from 'three';
import { C, type Kit, type Mat } from './kit.ts';

type P3 = [number, number, number];

// ------------------------------------------------------------------ rồng, hoa văn
/** Rồng thời Lê – Nguyễn: thân vảy uốn khúc thuôn dần, vây lưng, bốn chân, đầu có sừng, bờm, râu. Điểm đầu của `path` là đuôi. */
export function dragon(k: Kit, path: P3[], r: number, o: { mat?: Mat; color?: number; belly?: number; mane?: number; legs?: boolean } = {}) {
  const m = o.mat ?? 'plaster', c = o.color ?? 0xb9a98c, mane = o.mane ?? c, /* tượng đá, bê tông: mắt và răng cùng màu thân */ da = m === 'stone' || m === 'rock', cv = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))), n = Math.max(18, path.length * 6), pt = cv.getSpacedPoints(n), up = new THREE.Vector3(0, 1, 0);
  const rad = (t: number) => r * (t < 0.75 ? 0.22 + 1.04 * t : 1) * (t > 0.9 ? 1 - (t - 0.9) * 2.2 : 1), fr = pt.map((_, i) => { const a = pt[Math.max(0, i - 1)], b = pt[Math.min(n, i + 1)], d = b.clone().sub(a).normalize(), s = d.clone().cross(up); if (s.lengthSq() < 1e-4) s.set(0, 0, 1); s.normalize(); return { d, s, u: s.clone().cross(d).normalize() }; });
  k.sheet(m, c, 8, n, (u, v) => { const i = Math.round(v * n), f = fr[i], a = -u * 6.2832, q = rad(v) * (1 + 0.06 * Math.sin(i * 2.6 + a * 3)); return [pt[i].x + (f.s.x * Math.cos(a) + f.u.x * Math.sin(a)) * q, pt[i].y + (f.s.y * Math.cos(a) + f.u.y * Math.sin(a)) * q, pt[i].z + (f.s.z * Math.cos(a) + f.u.z * Math.sin(a)) * q]; }, [1, n * 0.2]);
  const spike = (p: THREE.Vector3, d: THREE.Vector3, h: number, w: number, col: number, b = 4) => { const g = new THREE.ConeGeometry(w, h, b), q = new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()); g.translate(0, h / 2, 0); k.add(m, col, g, new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1))); };
  for (let i = 1; i < n - 1; i++) { const R = rad(i / n); spike(pt[i].clone().addScaledVector(fr[i].u, R * 0.8), fr[i].u.clone().addScaledVector(fr[i].d, -0.7), R * 1.15, R * 0.38, mane, 3); }
  for (const a of [-0.6, -0.2, 0.2, 0.6]) spike(pt[0], fr[0].d.clone().multiplyScalar(-1).addScaledVector(fr[0].u, a + 0.3), r * 1.9, r * 0.22, mane, 4);
  if (o.legs !== false) for (const t of [0.42, 0.74]) for (const s of [-1, 1]) { const i = Math.round(t * n), p = pt[i], f = fr[i], R = rad(t), a = p.clone().addScaledVector(f.s, s * R * 0.7), b = a.clone().addScaledVector(f.s, s * R * 0.9).addScaledVector(f.u, -R * 0.9).addScaledVector(f.d, -R * 0.7), e = b.clone().addScaledVector(f.u, -R * 0.9).addScaledVector(f.d, R * 1.3); k.tube(m, c, [a.toArray(), b.toArray(), e.toArray()], R * 0.26, 5); for (const q of [-0.5, 0, 0.5]) spike(e, f.d.clone().addScaledVector(f.s, q).addScaledVector(f.u, -0.5), R * 0.6, R * 0.1, mane, 3); }
  // đầu
  const H = pt[n], f = fr[n], w = (a: number, b: number, s: number) => H.clone().addScaledVector(f.d, a * r).addScaledVector(f.u, b * r).addScaledVector(f.s, s * r), ball = (p: THREE.Vector3, q: number, col: number, sy = 1) => k.ball(m, col, q * r, p.x, p.y, p.z, sy, 8);
  ball(w(0.2, 0.1, 0), 1.12, c, 0.95); k.tube(m, c, [w(0.4, 0.25, 0).toArray(), w(1.4, 0.3, 0).toArray(), w(2.2, 0.45, 0).toArray()], r * 0.62, 7); k.tube(m, c, [w(0.3, -0.45, 0).toArray(), w(1.2, -0.75, 0).toArray(), w(1.9, -0.75, 0).toArray()], r * 0.4, 6); ball(w(2.25, 0.75, 0), 0.5, c);
  for (const s of [-1, 1]) {
    ball(w(0.95, 0.85, s * 0.55), 0.32, da ? c : 0xf3ead2); ball(w(1.12, 0.92, s * 0.66), 0.15, da ? 0x3a3833 : 0x241a14);
    k.tube(m, mane, [w(0.3, 0.9, s * 0.45).toArray(), w(-0.5, 1.8, s * 0.7).toArray(), w(-1.5, 2.1, s * 0.75).toArray()], r * 0.15, 5); k.tube(m, mane, [w(2.2, 0.4, s * 0.4).toArray(), w(2.7, 0.9, s * 1.1).toArray(), w(2.2, 1.7, s * 1.5).toArray()], r * 0.07, 4);
    for (let i = 0; i < 6; i++) spike(w(-0.1, 0.9 - i * 0.36, s * 0.75), f.d.clone().multiplyScalar(-1).addScaledVector(f.s, s * 0.55).addScaledVector(f.u, 0.5 - i * 0.2), r * 1.7, r * 0.26, mane, 4);
    for (const a of [1, 1.4, 1.8]) spike(w(a, -0.05, s * 0.42), f.u.clone().multiplyScalar(-1), r * 0.3, r * 0.1, da ? c : 0xf3ead2, 4);
  }
}
/** Hai rồng chầu mặt trời lửa trên nóc, dài mỗi bên `l`. */
export function rongChau(k: Kit, l: number, s: number, o: { mat?: Mat; color?: number; mane?: number; sun?: number } = {}) {
  for (const q of [-1, 1]) dragon(k, [[q * l * 0.98, s * 0.75, 0], [q * l * 0.86, s * 0.2, 0], [q * l * 0.7, s * 0.62, 0], [q * l * 0.53, s * 0.2, 0], [q * l * 0.37, s * 0.72, 0], [q * l * 0.25, s * 0.95, 0], [q * l * 0.17, s * 0.85, 0]], s * 0.15, o);
  const c = o.sun ?? (o.mat === 'stone' ? o.color ?? 0xb9a98c : 0xc8563a); k.cyl(o.mat ?? 'plaster', c, s * 0.27, s * 0.27, s * 0.14, 0, s * 0.72, 0, 16, { rx: 90 }); for (let i = 0; i < 9; i++) { const a = ((i - 4) / 4) * 1.9; k.beam(o.mat ?? 'plaster', o.mane ?? c, [Math.sin(a) * s * 0.26, s * 0.79 + Math.cos(a) * s * 0.26, 0], [Math.sin(a) * s * 0.44, s * 0.79 + Math.cos(a) * s * (0.44 + (i === 4 ? 0.25 : 0)), 0], s * 0.07, s * 0.05); }
  for (const q of [-1, 1]) k.tube(o.mat ?? 'plaster', o.color ?? 0xb9a98c, [[0, 0, 0], [q * s * 0.3, s * 0.12, 0], [q * s * 0.42, s * 0.32, 0], [q * s * 0.26, s * 0.38, 0]], s * 0.07, 5);
}
/** Khung chữ nhật nổi trên mặt phẳng xy. */
export function frame(k: Kit, mat: Mat, c: number, w: number, h: number, x: number, y: number, z: number, t = 0.07, d = 0.06) { for (const s of [-1, 1]) k.box(mat, c, t, h, d, x + s * (w - t) / 2, y, z); k.box(mat, c, w, t, d, x, y, z); k.box(mat, c, w, t, d, x, y + h - t, z); }
/** Hoa văn hình thoi, hoa bốn cánh trên một dải ngang. */
export function frieze(k: Kit, mat: Mat, c: number, w: number, h: number, y: number, z: number, step = h * 1.5) { const n = Math.max(1, Math.round(w / step)); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n); k.box(mat, c, h * 0.58, h * 0.58, 0.05, x, y + h * 0.21, z, { rz: 45 }); if (i < n - 1) k.box(mat, c, h * 0.16, h * 0.7, 0.04, x + w / n / 2, y + h * 0.15, z); } }
/** Câu đối sơn son thếp vàng treo cột, trang trí hoa văn chứ không ghi chữ. */
export function cauDoi(k: Kit, x: number, y: number, z: number, h = 2.1, w = 0.34) { k.box('wood', 0x7a1812, w, h, 0.05, x, y, z); frame(k, 'gold', C.gold, w, h, x, y, z + 0.03, 0.03, 0.03); for (let i = 0; i < 7; i++) { const yy = y + h * (0.11 + i * 0.122); k.box('gold', C.gold, w * 0.44, 0.02, 0.02, x, yy + 0.05, z + 0.035); k.box('gold', C.gold, 0.02, 0.13, 0.02, x, yy, z + 0.035); k.box('gold', C.gold, w * 0.34, 0.02, 0.02, x, yy, z + 0.035, { rz: 12 }); } }

/** Câu đối đắp vữa trên trụ biểu. */
export function cauDoiVua(k: Kit, mat: Mat, y: number, h: number, z: number) {
  const n = Math.max(3, Math.round(h / 0.36)), c = 0x8d7a5c, s = h / n;
  for (let i = 0; i < n; i++) { // mỗi chữ là cụm nét ngang, sổ, phẩy khác nhau, cùng tông vữa cũ
    const q = y + s * (i + 0.5), v = (i * 7 + Math.round(h * 10)) % 5, b = (w: number, g: number, x: number, dy: number, rz = 0) => k.box(mat, c, w, g, 0.022, x, q + dy, z, { rz });
    for (let e = 0; e < 3 + (v % 2); e++) b(0.2 - ((e + v) % 3) * 0.04, 0.018, 0, 0.1 - e * 0.055); b(0.02, 0.2, v % 2 ? -0.05 : 0.04, -0.09); if (v > 1) b(0.02, 0.17, v % 2 ? 0.06 : -0.06, -0.08); b(0.12, 0.018, -0.05, -0.1, 38); b(0.12, 0.018, 0.05, -0.1, -38);
  }
}

// ------------------------------------------------------------------ đồ vật bày trong sân, ngoài phố
const pot = (k: Kit, r: number, h: number, c: number, mat: Mat = 'smooth') => k.lathe(mat, c, [[0, 0], [r * 0.62, 0], [r * 0.7, h * 0.12], [r * 0.95, h * 0.62], [r * 0.9, h * 0.86], [r * 1.08, h * 0.94], [r * 1.05, h], [r * 0.86, h], [r * 0.84, h * 0.88], [0, h * 0.88]], 16);
/** Cây cảnh uốn thế trên chậu men, đặt trên đôn. */
export function bonsai(k: Kit, s = 1, v = 0) {
  const g = [0x4f6e32, 0x5a7a3a, 0x41602c][v % 3];
  k.at(0, 0, 0, v * 47, () => {
    k.box('stone', C.stone, 0.85, 0.42, 0.62); k.at(0, 0.42, 0, 0, () => { k.box('smooth', [0x3f5f86, 0x7a4630, 0xd9d4c4][v % 3], 0.92, 0.26, 0.56); k.box('smooth', [0x355274, 0x6a3c28, 0xc9c4b4][v % 3], 1, 0.05, 0.64, 0, 0.23, 0); k.box('stone', 0x4a3a28, 0.84, 0.04, 0.48, 0, 0.25, 0); });
    k.tube('wood', 0x6a5642, [[-0.1, 0.65, 0], [0.12, 0.92, 0.03], [-0.12, 1.2, 0], [0.1, 1.5, -0.02], [0.02, 1.78, 0]], 0.065, 7); for (const [x, y] of [[0.42, 1.06], [-0.45, 1.32], [0.36, 1.56]]) k.tube('wood', 0x6a5642, [[0, y - 0.05, 0], [x * 0.6, y, 0.05], [x, y + 0.02, 0]], 0.03, 5);
    for (const [x, y, r] of [[0.45, 1.12, 0.3], [-0.47, 1.38, 0.29], [0.38, 1.62, 0.25], [0.02, 1.88, 0.31]]) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * Math.sqrt((i + 0.5) / 9); leaf(k, g, r * 0.5, x + Math.sin(a) * q, y + 0.05 * Math.cos(i * 3), Math.cos(a) * q, i + v); }
  }, s);
}
const leafG = [0, 1, 2].map((v) => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 0.78 + 0.34 * Math.abs(Math.sin(x * 7.3 + v * 2) * Math.cos(z * 6.1 + y * 5.7 + v)); p.setXYZ(i, x * q, y * q * 0.62, z * q); } g.computeVertexNormals(); return g; });
/** Cụm lá nhỏ gồ ghề. */
export function leaf(k: Kit, c: number, r: number, x: number, y: number, z: number, v = 0) { const sh = 0.82 + ((v * 37) % 10) / 28, q = new THREE.Color(c).multiplyScalar(sh); k.add('thatch', q.getHex(), leafG[v % 3], new THREE.Matrix4().makeRotationY(v * 1.3).scale(new THREE.Vector3(r, r, r)).setPosition(x, y, z)); }
/** Chậu hoa, cây bụi nhỏ. */
export function potted(k: Kit, v = 0, s = 1) {
  k.at(0, 0, 0, v * 61, () => {
    pot(k, 0.27, 0.42, [0x9a5638, 0x4a6a8a, 0xcfc8b6, 0x7d8a5a][v % 4], v % 4 === 0 ? 'brick' : 'smooth'); const g = [0x557a34, 0x3f6a30, 0x6a8a3c][v % 3], f = [0xd83a5a, 0xf0c030, 0xf3efe6, 0xe06a2c, 0xc05ab0][v % 5];
    if (v % 3 === 2) for (let i = 0; i < 13; i++) { const a = i * 2.4, l = 0.55 + (i % 4) * 0.12; k.sheet('smooth', g, 2, 4, (u, t) => { const w = 0.055 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)), q = t * l * 0.55; return [Math.sin(a) * q + Math.cos(a) * w * (u * 2 - 1), 0.38 + l * t * (1.25 - 0.55 * t), Math.cos(a) * q - Math.sin(a) * w * (u * 2 - 1)]; }); }
    else { for (let i = 0; i < 12; i++) { const a = i * 2.4, q = 0.26 * Math.sqrt((i + 0.5) / 12); leaf(k, g, 0.15, Math.sin(a) * q, 0.62 + (0.26 - q) * 1.1 + (i % 3) * 0.05, Math.cos(a) * q, i); } for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1, q = 0.3 * Math.sqrt((i + 0.5) / 9); k.ball('smooth', f, 0.042, Math.sin(a) * q, 0.78 + (0.3 - q) * 1.05, Math.cos(a) * q, 0.7, 6); } }
  }, s);
}
/** Chum, vại sành đựng nước. */
export function jar(k: Kit, s = 1, c = 0x6a4630) { k.at(0, 0, 0, 0, () => { k.lathe('smooth', c, [[0, 0], [0.26, 0], [0.42, 0.28], [0.45, 0.5], [0.34, 0.78], [0.26, 0.84], [0.3, 0.9], [0.25, 0.9], [0.24, 0.8], [0, 0.78]], 18); for (const y of [0.3, 0.52, 0.68]) k.add('smooth', 0x55382a, new THREE.TorusGeometry(y === 0.52 ? 0.45 : y === 0.3 ? 0.43 : 0.395, 0.012, 4, 20).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(0, y, 0)); }, s); }
export function bench(k: Kit, v = 0) {
  if (v % 2) { k.box('stone', 0xb9b5a8, 1.9, 0.11, 0.46, 0, 0.36, 0); for (const s of [-1, 1]) { k.box('stone', 0xa9a598, 0.18, 0.36, 0.4, s * 0.66, 0, 0); k.box('stone', 0xa9a598, 0.3, 0.07, 0.44, s * 0.66, 0, 0); } return; }
  for (const z of [-0.18, -0.02, 0.14]) k.box('wood', 0x7a5232, 1.7, 0.045, 0.13, 0, 0.42, z); for (const y of [0.6, 0.76]) k.box('wood', 0x7a5232, 1.7, 0.12, 0.035, 0, y, -0.28, { rx: -10 });
  for (const s of [-1, 1]) { k.tube('metal', 0x2a302e, [[s * 0.7, 0, 0.2], [s * 0.7, 0.38, 0.16], [s * 0.7, 0.4, -0.2], [s * 0.7, 0.9, -0.33]], 0.022, 5); k.tube('metal', 0x2a302e, [[s * 0.7, 0, -0.32], [s * 0.7, 0.4, -0.2]], 0.022, 5); k.tube('metal', 0x2a302e, [[s * 0.7, 0.4, 0.17], [s * 0.7, 0.64, 0.12], [s * 0.7, 0.64, -0.25]], 0.02, 5); }
}
/** Bộ bàn đá tròn và đôn. */
export function stoneSet(k: Kit) { k.cyl('stone', 0xb5b1a4, 0.5, 0.48, 0.09, 0, 0.66, 0, 22); k.lathe('stone', 0xa5a195, [[0.3, 0], [0.32, 0.08], [0.16, 0.2], [0.14, 0.5], [0.26, 0.66]], 14); k.ring(4, 0.88, () => k.lathe('stone', 0xaca89b, [[0.16, 0], [0.2, 0.06], [0.215, 0.22], [0.2, 0.38], [0.16, 0.44], [0, 0.445]], 14)); k.lathe('smooth', 0xe8e4d8, [[0, 0], [0.05, 0], [0.075, 0.06], [0.04, 0.12], [0, 0.125]], 10, 0.08, 0.75, 0.05); for (const a of [0, 2.1, 4.2]) k.cyl('smooth', 0xe8e4d8, 0.03, 0.02, 0.045, Math.sin(a) * 0.25, 0.75, Math.cos(a) * 0.25, 8); }
/** Bảng giới thiệu di tích có mái che; `text` là tên địa điểm. */
export function infoBoard(k: Kit, text: string) {
  for (const s of [-1, 1]) k.box('wood', 0x5a3a24, 0.11, 2.15, 0.11, s * 0.92, 0, 0); k.box('wood', 0x6b4a30, 1.74, 1.1, 0.06, 0, 0.82, 0); k.box('smooth', 0xefe8d6, 1.6, 0.96, 0.075, 0, 0.89, 0); frame(k, 'wood', 0x5a3a24, 1.76, 1.12, 0, 0.81, 0.02, 0.06, 0.08);
  for (let i = 0; i < 7; i++) k.box('smooth', 0x6a6258, i === 6 ? 0.42 : 0.78 - (i % 3) * 0.04, 0.022, 0.08, -0.32 - (i === 6 ? 0.18 : 0), 1.42 - i * 0.075, 0.002); k.box('smooth', 0x8aa07a, 0.62, 0.52, 0.08, 0.44, 0.95, 0.002); k.box('smooth', 0xc9b48a, 0.3, 0.2, 0.084, 0.4, 1.06, 0.002);
  k.sign(text.toLocaleUpperCase('vi'), 1.5, 0.22, 0, 1.63, 0.03, { bg: '#7a2a1a', fg: '#ffe9b0' }); for (const s of [-1, 1]) k.box('tile', C.tileOld, 2.3, 0.05, 0.42, 0, 2.14, s * 0.17, { rx: s * 24 }); k.box('plaster', 0xb9a58c, 2.32, 0.07, 0.1, 0, 2.24, 0);
}
export function bin(k: Kit, c = 0x2f6a4a) { k.cyl('smooth', c, 0.23, 0.2, 0.72, 0, 0.06, 0, 14); k.cyl('smooth', 0x24382e, 0.25, 0.25, 0.05, 0, 0.78, 0, 14); k.lathe('smooth', c, [[0.24, 0], [0.2, 0.1], [0, 0.15]], 14, 0, 0.83, 0); }
const wheel = (k: Kit, r: number, z: number, t: number, spokes: number, rim = 0xb8bcc0) => { k.add('smooth', 0x17181a, new THREE.TorusGeometry(r, t, 6, 20).rotateY(Math.PI / 2), new THREE.Matrix4().makeTranslation(0, r + t, z)); k.add('metal', rim, new THREE.TorusGeometry(r - t * 0.9, t * 0.22, 4, 20).rotateY(Math.PI / 2), new THREE.Matrix4().makeTranslation(0, r + t, z)); for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 3.1416; k.beam('metal', rim, [0, r + t + Math.sin(a) * r, z + Math.cos(a) * r], [0, r + t - Math.sin(a) * r, z - Math.cos(a) * r], 0.007); } };
/** Xe máy số phổ thông, dựng chân chống nghiêng. */
export function motorbike(k: Kit, v = 0) {
  const c = [0x9a1c1c, 0x1f2a44, 0x1c1c1e, 0xd8d8d4, 0x24506a][v % 5];
  k.at(0, 0, 0, 0, () => {
    wheel(k, 0.25, 0.62, 0.045, 5); wheel(k, 0.25, -0.6, 0.05, 5); k.cyl('metal', 0x9a9da0, 0.09, 0.09, 0.14, -0.07, 0.25, -0.6, 10, { rz: 90 });
    for (const s of [-1, 1]) { k.beam('metal', 0xa8acb0, [s * 0.085, 0.3, 0.62], [s * 0.075, 0.78, 0.42], 0.035); k.beam('metal', 0xa8acb0, [s * 0.12, 0.3, -0.6], [s * 0.12, 0.62, -0.5], 0.04); k.beam('metal', 0x202224, [s * 0.1, 0.3, -0.6], [s * 0.08, 0.36, -0.05], 0.03, 0.05); }
    k.sheet('smooth', c, 8, 5, (u, t) => { const a = (u * 2 - 1) * 1.15; return [Math.sin(a) * (0.19 - 0.05 * t), 0.34 + t * 0.5, 0.33 + Math.cos(a) * 0.09 - t * 0.09]; }); k.lathe('smooth', c, [[0, 0], [0.13, 0.02], [0.14, 0.14], [0.07, 0.24], [0, 0.26]], 12, 0, 0.78, 0.42); k.ball('glass', 0xe8f0f4, 0.075, 0, 0.92, 0.53, 0.85, 10);
    k.tube('metal', 0x24262a, [[-0.33, 1.02, 0.24], [-0.16, 0.98, 0.36], [0.16, 0.98, 0.36], [0.33, 1.02, 0.24]], 0.016, 6); for (const s of [-1, 1]) { k.beam('smooth', 0x18191b, [s * 0.3, 1.015, 0.255], [s * 0.4, 1.03, 0.2], 0.036); k.tube('metal', 0x24262a, [[s * 0.25, 1.01, 0.3], [s * 0.3, 1.18, 0.28]], 0.007, 4); k.cyl('smooth', 0x1a1b1d, 0.055, 0.055, 0.02, s * 0.31, 1.18, 0.28, 10, { rx: 80 }); }
    k.cyl('metal', 0x5a5c60, 0.1, 0.12, 0.26, 0, 0.27, 0.02, 10, { rx: 70 }); k.box('metal', 0x44464a, 0.2, 0.17, 0.3, 0, 0.22, -0.12); k.beam('smooth', c, [0, 0.42, 0.28], [0, 0.55, -0.18], 0.13, 0.12);
    k.sheet('smooth', c, 10, 6, (u, t) => { const a = u * 6.2832; return [Math.sin(a) * 0.12 * (1 - t * 0.45), 0.6 + Math.cos(a) * 0.12 * (1 - t * 0.3) + t * 0.13, -0.1 - t * 0.72]; }); k.sheet('smooth', 0x1b1b1d, 6, 8, (u, t) => { const a = (u * 2 - 1) * 1.5; return [Math.sin(a) * 0.13 * (0.75 + 0.25 * Math.sin(t * 3.1)), 0.7 + Math.cos(a) * 0.07 + 0.05 * t, 0.06 - t * 0.72]; });
    k.box('glow', 0x8a1a14, 0.14, 0.06, 0.03, 0, 0.66, -0.83); k.box('metal', 0xd8d8d2, 0.17, 0.13, 0.012, 0, 0.45, -0.83); k.tube('metal', 0xb0b4b8, [[0.13, 0.26, 0], [0.15, 0.24, -0.35], [0.16, 0.34, -0.85]], 0.035, 7); k.beam('smooth', 0x1b1b1d, [0, 0.46, -0.62], [0, 0.58, -0.88], 0.13, 0.02); k.sheet('smooth', c, 6, 6, (u, t) => { const a = -0.5 + t * 1.7, w = (u - 0.5) * 0.13; return [w, 0.295 + Math.cos(a) * 0.33, 0.62 + Math.sin(a) * 0.33 * -1]; });
    k.beam('metal', 0x3a3c40, [-0.08, 0.26, -0.1], [-0.24, 0.0, -0.06], 0.02);
  });
}
export function bicycle(k: Kit, v = 0) {
  const c = [0x2f5a4a, 0x24344c, 0x7a2a24][v % 3]; wheel(k, 0.31, 0.52, 0.018, 9); wheel(k, 0.31, -0.52, 0.018, 9);
  for (const [a, b] of [[[0, 0.33, -0.52], [0, 0.34, -0.05]], [[0, 0.34, -0.05], [0, 0.82, -0.2]], [[0, 0.34, -0.05], [0, 0.78, 0.36]], [[0, 0.7, -0.17], [0, 0.82, 0.34]], [[0, 0.33, -0.52], [0, 0.74, -0.18]], [[0, 0.33, 0.52], [0, 0.95, 0.31]]] as [P3, P3][]) k.beam('metal', c, a, b, 0.026); k.tube('metal', 0x9a9da0, [[-0.28, 0.98, 0.12], [-0.2, 1, 0.28], [0, 0.97, 0.31], [0.2, 1, 0.28], [0.28, 0.98, 0.12]], 0.011, 5); k.ball('smooth', 0x3a2a20, 0.11, 0, 0.86, -0.22, 0.4, 8); k.cyl('metal', 0x8a8d90, 0.085, 0.085, 0.012, 0.03, 0.26, -0.05, 14, { rz: 90 }); k.box('metal', c, 0.13, 0.015, 0.4, 0, 0.72, -0.55); k.lathe('thatch', 0xb89058, [[0, 0], [0.14, 0], [0.19, 0.22], [0.17, 0.22], [0.12, 0.03], [0, 0.03]], 12, 0, 0.66, 0.55);
}
const heap = (k: Kit, r: number, y: number, c: number[], s: number, n = 14) => { for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt((i + 0.4) / n) * 0.9; k.ball('smooth', c[i % c.length], s, Math.sin(a) * q, y + (r - q) * 0.45, Math.cos(a) * q, 0.95, 8); } };
/** Quang gánh hàng rong: hai mẹt trái cây và đòn gánh tre. */
export function shoulderPole(k: Kit) { for (const s of [-1, 1]) k.at(s * 0.62, 0, 0, 0, () => { k.lathe('thatch', 0xb89058, [[0, 0.02], [0.24, 0.04], [0.34, 0.16], [0.36, 0.16], [0.26, 0], [0, 0]], 16, 0, 0.12, 0); k.lathe('thatch', 0xa07c48, [[0.2, 0], [0.22, 0.13], [0.24, 0.13]], 14); heap(k, 0.27, 0.27, s > 0 ? [0xe0862a, 0xd87420] : [0x6a9a3a, 0x86a848], 0.062, 18); for (const a of [0, 2.1, 4.2]) k.beam('wood', 0x8a6a40, [Math.sin(a) * 0.3, 0.27, Math.cos(a) * 0.3], [0, 0.95, 0], 0.009); }); k.tube('wood', C.bamboo, [[-0.8, 0.95, 0], [0, 1.03, 0], [0.8, 0.95, 0]], 0.022, 6); }
/** Xe đẩy bán đồ ăn, có mái bạt và ghế nhựa thấp. */
export function foodCart(k: Kit, text = 'NƯỚC MÍA', v = 0) {
  const c = [0x2f7a8a, 0xb8402c, 0x3a7a4a][v % 3]; k.box('metal', 0xb8bcc0, 1.5, 0.04, 0.72, 0, 0.9, 0); k.box('smooth', c, 1.46, 0.52, 0.68, 0, 0.38, 0); frame(k, 'metal', 0xd0d4d6, 1.42, 0.46, 0, 0.41, 0.345, 0.03, 0.02); for (const x of [-0.5, 0.5]) k.at(x, 0, 0, 90, () => { wheel(k, 0.17, 0.36, 0.025, 4); wheel(k, 0.17, -0.36, 0.025, 4); });
  k.box('glass', 0xbcd8dc, 0.72, 0.42, 0.5, -0.32, 0.94, 0); frame(k, 'metal', 0xc8ccd0, 0.74, 0.44, -0.32, 0.93, 0.25, 0.025, 0.02); for (let i = 0; i < 5; i++) k.ball('smooth', [0xd8a050, 0xc88a3a][i % 2], 0.075, -0.56 + i * 0.12, 1.02, 0.06, 0.7, 8); k.cyl('metal', 0xa8acb0, 0.13, 0.12, 0.2, 0.42, 0.94, 0, 14); k.cyl('smooth', 0xf3efe6, 0.05, 0.04, 0.1, 0.62, 0.94, 0.18, 8);
  for (const x of [-0.7, 0.7]) for (const z of [-0.31, 0.31]) k.cyl('metal', 0xb0b4b8, 0.014, 0.014, 1.2, x, 0.94, z, 6); for (let i = 0; i < 6; i++) k.sheet('smooth', i % 2 ? 0xf3efe4 : c, 1, 4, (u, t) => [-0.95 + (i + u) * 0.317, 2.32 - 0.24 * (t * 2 - 1) ** 2, (t * 2 - 1) * 0.72]); k.sign(text, 1.4, 0.26, 0, 0.64, 0.36, { bg: '#f4e9c8', fg: '#b02a1c' });
  for (const [x, z, q] of [[-0.75, 1.15, 0], [0.1, 1.3, 1], [0.85, 1.1, 2]]) k.at(x, 0, z, q * 25, () => stool(k, [0xc8322a, 0x2a5aa0, 0xc8322a][q]));
}
export function stool(k: Kit, c = 0xc8322a) { k.box('smooth', c, 0.27, 0.025, 0.27, 0, 0.26, 0); for (const a of [-1, 1]) { for (const b of [-1, 1]) k.beam('smooth', c, [a * 0.115, 0.27, b * 0.115], [a * 0.145, 0, b * 0.145], 0.035); k.box('smooth', c, 0.02, 0.06, 0.24, a * 0.125, 0.18, 0); k.box('smooth', c, 0.24, 0.06, 0.02, 0, 0.18, a * 0.125); } }
/** Bàn cà phê vỉa hè. */
export function cafe(k: Kit, v = 0) { k.box('smooth', [0x2a5aa0, 0xc8322a][v % 2], 0.6, 0.03, 0.6, 0, 0.48, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.beam('smooth', [0x2a5aa0, 0xc8322a][v % 2], [a * 0.26, 0.48, b * 0.26], [a * 0.3, 0, b * 0.3], 0.04); k.ring(4, 0.62, (i) => i !== v % 4 && stool(k, [0xc8322a, 0x2a5aa0][v % 2])); k.cyl('glass', 0x5a3a24, 0.035, 0.028, 0.11, 0.12, 0.51, 0.08, 8); k.cyl('glass', 0xd8e4e0, 0.035, 0.028, 0.11, -0.14, 0.51, -0.05, 8); k.cyl('metal', 0xb8bcc0, 0.05, 0.05, 0.13, 0.02, 0.51, -0.16, 10); }
export function umbrella(k: Kit, c = 0xc8463a, r = 1.5) { k.cyl('stone', 0x9a978e, 0.26, 0.3, 0.12, 0, 0, 0, 12); k.cyl('metal', 0xd0d4d6, 0.022, 0.022, 2.5, 0, 0.1, 0, 8); for (let j = 0; j < 8; j++) { k.sheet('smooth', j % 2 ? 0xf3efe4 : c, 3, 4, (u, t) => { const a = ((j + u) / 8) * 6.2832, q = 1 - 0.05 * Math.sin(u * 3.1416) * t; return [Math.sin(a) * t * r * q, 2.62 - t * t * 0.42, Math.cos(a) * t * r * q]; }); k.sheet('smooth', j % 2 ? 0xf3efe4 : c, 3, 1, (u, t) => { const a = ((j + u) / 8) * 6.2832; return [Math.sin(a) * r, 2.2 - t * (0.12 + 0.05 * Math.sin(u * 3.1416)), Math.cos(a) * r]; }); } }
/** Giếng làng. */
export function well(k: Kit) { k.lathe('brick', 0x9a6a50, [[0.82, 0], [0.8, 0.7], [0.84, 0.74], [0.84, 0.82], [0.62, 0.82], [0.62, 0.1]], 22); k.cyl('glass', 0x2a4a48, 0.62, 0.62, 0.02, 0, 0.32, 0, 20); k.lathe('wood', 0x7a5232, [[0, 0], [0.13, 0], [0.16, 0.24], [0.145, 0.24], [0.12, 0.03]], 12, 0.72, 0.82, 0.05); k.tube('wood', 0xa08a60, [[0.72, 1.06, 0.05], [0.5, 0.9, 0.3], [0.1, 0.84, 0.72], [-0.3, 0.4, 0.95], [-0.5, 0.03, 1.15]], 0.012, 4); }
/** Cây rơm. */
export function hay(k: Kit, s = 1) { k.at(0, 0, 0, 0, () => { k.lathe('thatch', 0xcaa75a, [[1.15, 0], [1.3, 0.5], [1.22, 1.4], [0.85, 2.2], [0.35, 2.75], [0, 2.95]], 18); k.cyl('wood', 0x7a5a3a, 0.05, 0.06, 0.9, 0, 2.6, 0, 6); for (let i = 0; i < 40; i++) { const a = i * 2.4, y = 0.1 + (i / 40) * 2.2, r = y < 1.4 ? 1.27 : 1.27 - (y - 1.4) * 0.75; k.beam('thatch', 0xd8b868, [Math.sin(a) * r, y + 0.25, Math.cos(a) * r], [Math.sin(a + 0.1) * (r + 0.13), y - 0.15, Math.cos(a + 0.1) * (r + 0.13)], 0.03); } }, s); }
export function woodpile(k: Kit) { for (let j = 0; j < 4; j++) for (let i = 0; i < 8 - (j % 2); i++) k.cyl('wood', i % 3 ? 0x8a6a4a : 0x6e5238, 0.075, 0.08, 0.8, -0.62 + i * 0.165 + (j % 2) * 0.08, 0.08 + j * 0.14 - 0.4, 0, 7, { rx: 90 }); }
/** Dây phơi quần áo. */
export function clothesline(k: Kit, w = 4) { for (const s of [-1, 1]) k.cyl('wood', C.bamboo, 0.03, 0.035, 2, s * w / 2, 0, 0, 6); k.beam('wood', 0x8a8478, [-w / 2, 1.85, 0], [w / 2, 1.85, 0], 0.008); [0x5a3a30, 0xe9e4da, 0x3a5a7a, 0x8a4a5a, 0x2a2a30].forEach((c, i) => { const x = (i - 2) * w * 0.17, h = i % 2 ? 0.62 : 0.8; k.sheet('smooth', c, 5, 5, (u, t) => [x + (u - 0.5) * 0.5, 1.85 - t * h, Math.sin(u * 7 + i) * 0.03 * (0.3 + t) + 0.03 * t]); }); }
/** Nia phơi (ớt, thóc) đặt trên đất. */
export function dryTray(k: Kit, c = 0xc23a20) { k.lathe('thatch', 0xb89058, [[0, 0.03], [0.62, 0.03], [0.68, 0.09], [0.7, 0.09], [0.66, 0], [0, 0]], 22); k.cyl('thatch', c, 0.6, 0.6, 0.02, 0, 0.03, 0, 22); }
/** Rào tre đan mắt cáo. */
export function bambooFence(k: Kit, len: number, h = 1) { const n = Math.round(len / 0.24); for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * len; k.beam('wood', i % 3 ? C.bamboo : 0xa88a50, [x - 0.12, 0, 0], [x + 0.12, h, 0], 0.028); k.beam('wood', i % 2 ? C.bamboo : 0xb89a5c, [x + 0.12, 0, 0.03], [x - 0.12, h, 0.03], 0.028); } for (const y of [h * 0.3, h * 0.82]) k.beam('wood', 0x9a7c48, [-len / 2, y, 0.05], [len / 2, y, 0.05], 0.04); for (let x = -len / 2; x <= len / 2 + 0.01; x += len / Math.max(1, Math.round(len / 1.8))) k.cyl('wood', 0x8a6c40, 0.045, 0.05, h + 0.2, x, 0, 0.02, 6); }
/** Cọc phướn, cờ hội dọc lối vào. */
export function rock(k: Kit, r: number, v = 0) { const g = new THREE.IcosahedronGeometry(r, 1), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, q = 0.8 + 0.25 * Math.sin(x * 3.1 + v) * Math.cos(z * 2.7 + y * 3.3 + v * 1.7); p.setXYZ(i, x * r * q, y * r * q * 0.62, z * r * q); } g.computeVertexNormals(); k.add('rock', 0xb8b4a8, g, new THREE.Matrix4().makeTranslation(0, r * 0.25, 0)); }
/** Đồ thờ trên ban: bát hương, đỉnh, chân nến, bình hoa, mâm quả. */
export function offerings(k: Kit, w: number, y: number, z: number) {
  for (const s of [-1, 1]) { k.at(s * w * 0.4, y, z, 0, () => { k.lathe('smooth', 0xd8dce4, [[0, 0], [0.06, 0], [0.1, 0.12], [0.05, 0.27], [0.075, 0.34], [0.06, 0.34], [0.035, 0.26]], 12); for (const q of [0.1, 0.2]) k.add('smooth', 0x2f4f9a, new THREE.TorusGeometry(q === 0.1 ? 0.092 : 0.075, 0.006, 4, 14).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(0, q, 0)); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i / 9); k.beam('smooth', 0x4a7a3a, [0, 0.3, 0], [Math.sin(a) * r, 0.52 + (i % 3) * 0.04, Math.cos(a) * r], 0.008); k.ball('smooth', [0xe8b030, 0xd84a5a, 0xf3efe6][i % 3], 0.042, Math.sin(a) * r, 0.55 + (i % 3) * 0.04, Math.cos(a) * r, 0.75, 6); } });
    k.at(s * w * 0.21, y, z + 0.08, 0, () => { k.lathe('wood', 0x8a1f14, [[0, 0], [0.09, 0], [0.05, 0.05], [0.05, 0.1], [0.17, 0.13], [0, 0.13]], 14); heap(k, 0.14, 0.17, s > 0 ? [0xe0862a, 0xf0c040] : [0xb8301f, 0x7a9a3a], 0.045, 9); }); }
  k.box('wood', 0x7a1812, w * 1.04, 0.05, 0.05, 0, y - 0.02, z + 0.4); frieze(k, 'gold', C.gold, w * 0.92, 0.2, y - 0.6, z + 0.31); 
}
/** Cửa võng chạm thủng thếp vàng phía trên gian thờ. */
export function cuaVong(k: Kit, w: number, y: number, z: number) { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = i / 6, x = s * (w / 2 - t * w * 0.42), h = 0.34 + 0.75 * (1 - t) ** 1.8; k.box('gold', 0xd0982e, w * 0.075, h, 0.045, x, y - h, z); k.box('wood', 0x8a1f14, w * 0.04, h * 0.7, 0.055, x, y - h * 0.85, z); k.ball('gold', C.gold, 0.055, x, y - h, z + 0.01, 1, 6); } k.box('gold', C.gold, w, 0.09, 0.08, 0, y - 0.05, z); frieze(k, 'gold', C.gold, w * 0.9, 0.18, y - 0.27, z + 0.03); }

/** Khung nhôm chia ô kính, rèm sau kính; tâm x, đáy y, mặt ngoài z. */
export function glazing(k: Kit, w: number, h: number, x: number, y: number, z: number, nx: number, ny: number, c = 0xd8dad6, curtain = 0) {
  if (curtain) for (let i = 0; i < nx; i++) if ((i * 7 + Math.round(y)) % 3) k.sheet('plaster', curtain, 6, 1, (u, v) => [x + ((i + 0.06 + u * 0.42) / nx - 0.5) * w, y + h * v, z + 0.02 + Math.sin(u * 20) * 0.025]);
  for (let i = 0; i <= nx; i++) k.box('metal', c, 0.09, h, 0.1, x + (i / nx - 0.5) * w, y, z + 0.05); for (let j = 0; j <= ny; j++) k.box('metal', c, w, 0.08, 0.1, x, y + (j / ny) * h - (j === ny ? 0.08 : 0), z + 0.05);
}
/** Hàng con tiện lan can dọc trục x. */
export function balusters(k: Kit, mat: Mat, color: number, w: number, x: number, y: number, z: number, h = 0.9) {
  const n = Math.max(2, Math.round(w / 0.3)); for (let i = 0; i < n; i++) k.lathe(mat, color, [[0.06, 0], [0.09, h * 0.1], [0.05, h * 0.2], [0.085, h * 0.42], [0.04, h * 0.7], [0.07, h * 0.82]], 8, x + ((i + 0.5) / n - 0.5) * w, y, z); k.box(mat, color, w, h * 0.16, 0.2, x, y + h * 0.82, z); k.box(mat, color, w, h * 0.09, 0.22, x, y, z);
}
/** Vành vòm gạch, đá quanh cửa vòm: từng viên xếp nan quạt. */
export function archRing(k: Kit, mat: Mat, color: number, p: [number, number][], z: number, t = 0.32) {
  const c2 = new THREE.Color(color).multiplyScalar(0.82).getHex(); for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, d] = p[i + 1], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / 0.26)); for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, nx = (d - b) / L, ny = -(c - a) / L, s = (a + (c - a) * u) * nx + 1e-3 > 0 || ny > 0 ? 1 : -1; k.box(mat, (i + j) % 2 ? color : c2, L / n - 0.025, t, 0.14, a + (c - a) * u + nx * s * t * 0.5, b + (d - b) * u + ny * s * t * 0.5 - t / 2, z, { rz: (Math.atan2(d - b, c - a) * 180) / Math.PI }); } }
}
/** Cánh lá sách: một tấm gấp nếp thay cho từng nan rời, nhìn như nhau mà nhẹ hơn nhiều. */
export function louvre(k: Kit, color: number, w: number, h: number, x: number, y: number, z: number, n: number) {
  const P: number[] = [], s = h / n, g = new THREE.BufferGeometry(), quad = (y0: number, z0: number, y1: number, z1: number) => { const a = x - w / 2, b = x + w / 2; P.push(a, y0, z0, b, y0, z0, b, y1, z1, a, y0, z0, b, y1, z1, a, y1, z1); };
  for (let i = 0; i < n; i++) { const e = y + i * s; quad(e, z + 0.05, e + s * 0.8, z); quad(e + s * 0.8, z, e + s, z + 0.05); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); k.add('wood', color, g);
}
