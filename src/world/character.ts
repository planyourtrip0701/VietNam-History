import * as THREE from 'three';
import { canvasTex } from './textures.ts';

export interface Outfit {
  id: string; name: string; note: string; region: string; f: boolean;
  style: 'aodai' | 'baba' | 'tuthan' | 'skirt' | 'nguthan' | 'loin' | 'cham' | 'monk' | 'soldier' | 'court';
  top: number; bottom: number; trim: number; hat: 'non' | 'khandong' | 'khanran' | 'quaithao' | 'hmong' | 'dao' | 'band' | 'cham' | 'taibeo' | 'royal' | 'shaved' | 'none'; pattern?: 'gam' | 'hoa' | 'ke' | 'thocam'; skin?: number; prop?: 'quat' | 'gui' | 'sen';
}
/** Trang phục dựng phỏng theo nét đặc trưng, đã giản lược để dễ nhận ra ở kích thước nhỏ. */
export const OUTFITS: Outfit[] = [
  { id: 'aodai', name: 'Áo dài trắng, nón lá', note: 'Áo dài nữ sinh với hai tà buông và chiếc nón lá quen thuộc.', region: 'Cả nước', f: true, style: 'aodai', top: 0xfbf8f2, bottom: 0xf4f0e8, trim: 0xf0e6d8, hat: 'non' },
  { id: 'aodaido', name: 'Áo dài gấm đỏ, khăn đóng', note: 'Áo gấm và khăn vành thường gặp trong lễ cưới, ngày Tết.', region: 'Cả nước', f: true, style: 'aodai', top: 0xc2261d, bottom: 0xf3ead8, trim: 0xf0bf3c, hat: 'khandong', pattern: 'gam', prop: 'sen' },
  { id: 'nguthan', name: 'Áo ngũ thân nam', note: 'Áo ngũ thân cổ đứng cài khuy bên phải, quần trắng, khăn đóng.', region: 'Bắc Bộ, Trung Bộ', f: false, style: 'nguthan', top: 0x1f3f78, bottom: 0xf4efe4, trim: 0xe8c878, hat: 'khandong', pattern: 'gam', prop: 'quat' },
  { id: 'baba', name: 'Áo bà ba, khăn rằn', note: 'Trang phục gọn nhẹ của cư dân miền sông nước.', region: 'Nam Bộ', f: true, style: 'baba', top: 0x7a3f8f, bottom: 0x1f1c20, trim: 0x5f2f72, hat: 'khanran', pattern: 'hoa' },
  { id: 'babanam', name: 'Áo bà ba nam', note: 'Áo bà ba nâu cài khuy giữa, khăn rằn quấn cổ, nón lá.', region: 'Nam Bộ', f: false, style: 'baba', top: 0x6d4a33, bottom: 0x2a2420, trim: 0x54382a, hat: 'non' },
  { id: 'tuthan', name: 'Áo tứ thân, nón quai thao', note: 'Áo tứ thân, yếm đào và nón ba tầm của liền chị Quan họ.', region: 'Kinh Bắc', f: true, style: 'tuthan', top: 0x6b3a26, bottom: 0x241c22, trim: 0xe2574c, hat: 'quaithao' },
  { id: 'hmong', name: "Váy xoè H'Mông", note: 'Váy lanh xếp ly, thắt lưng thêu và vòng bạc.', region: 'Tây Bắc, Hà Giang', f: true, style: 'skirt', top: 0x23305c, bottom: 0xc7325a, trim: 0xf2c33d, hat: 'hmong', pattern: 'thocam', prop: 'gui' },
  { id: 'dao', name: 'Áo Dao đỏ', note: 'Áo chàm thêu hoa văn, khăn đỏ lớn và bông len đỏ.', region: 'Đông Bắc, Tây Bắc', f: true, style: 'skirt', top: 0x1c2240, bottom: 0x20264a, trim: 0xd8262c, hat: 'dao', pattern: 'thocam' },
  { id: 'thai', name: 'Áo cóm Thái', note: 'Áo cóm hàng cúc bướm bạc, váy đen dài.', region: 'Tây Bắc', f: true, style: 'skirt', top: 0xf1e9ee, bottom: 0x1c1a24, trim: 0xdfe4ea, hat: 'taibeo' },
  { id: 'taynguyen', name: 'Trang phục Tây Nguyên', note: 'Áo dệt thổ cẩm đen đỏ và dải băng đầu.', region: 'Tây Nguyên', f: false, style: 'loin', top: 0x1d1a1c, bottom: 0x23191a, trim: 0xd0342c, hat: 'band', pattern: 'thocam', skin: 0xb77a50 },
  { id: 'ede', name: 'Váy áo Ê Đê', note: 'Áo chui đầu và váy quấn hoa văn thổ cẩm.', region: 'Tây Nguyên', f: true, style: 'skirt', top: 0x1d1a22, bottom: 0x2a1a22, trim: 0xe03c2e, hat: 'band', pattern: 'thocam', skin: 0xbd8258, prop: 'gui' },
  { id: 'cham', name: 'Áo dài Chăm', note: 'Áo dài chui đầu may liền thân, thắt lưng chéo và khăn trùm.', region: 'Nam Trung Bộ', f: true, style: 'cham', top: 0x2f8f6a, bottom: 0xf4efe4, trim: 0xe8b040, hat: 'cham', skin: 0xc68a5e },
  { id: 'khmer', name: 'Trang phục Khmer', note: 'Áo ôm và váy sampot ánh kim trong lễ hội.', region: 'Nam Bộ', f: true, style: 'skirt', top: 0xd88a28, bottom: 0x8a2a5e, trim: 0xf5d060, hat: 'band', pattern: 'gam', skin: 0xc28a60 },
  { id: 'court', name: 'Lễ phục cung đình', note: 'Phỏng theo áo mệnh phụ và khăn vành dây triều Nguyễn.', region: 'Huế', f: true, style: 'court', top: 0xe8b82c, bottom: 0xf6efe0, trim: 0xc8321f, hat: 'royal', pattern: 'gam', prop: 'quat' },
  { id: 'soldier', name: 'Bộ đội mũ tai bèo', note: 'Quân phục xanh và mũ tai bèo thời kháng chiến chống Mỹ.', region: 'Cả nước', f: false, style: 'soldier', top: 0x5c6b3c, bottom: 0x566438, trim: 0x474f2e, hat: 'taibeo' },
  { id: 'monk', name: 'Áo lam', note: 'Áo lam giản dị của người tu tại gia và phật tử.', region: 'Chùa', f: false, style: 'monk', top: 0x8c8f92, bottom: 0x85888b, trim: 0x707376, hat: 'shaved' },
];
export const outfitById = (id: string) => OUTFITS.find((o) => o.id === id) ?? OUTFITS[0];

const pat = (kind: string) => canvasTex('pat-' + kind, 256, (c, s, r) => {
  c.fillStyle = '#e6e6e6'; c.fillRect(0, 0, s, s);
  if (kind === 'gam') for (const [x, y] of [[64, 64], [192, 192], [192, 64], [64, 192]]) { c.strokeStyle = '#fff'; c.lineWidth = 5; const big = (x + y) % 256 === 128; c.beginPath(); c.arc(x, y, big ? 34 : 14, 0, 7); c.stroke(); if (big) { c.beginPath(); c.arc(x, y, 18, 0.6, 5); c.stroke(); for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(x + Math.cos(i * 0.785) * 44, y + Math.sin(i * 0.785) * 44, 5, 0, 7); c.stroke(); } } }
  else if (kind === 'hoa') for (let i = 0; i < 26; i++) { const x = r() * s, y = r() * s; c.fillStyle = i % 3 ? '#fff' : '#ffd9ec'; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + Math.cos(j * 1.257) * 7, y + Math.sin(j * 1.257) * 7, 5, 0, 7); c.fill(); } }
  else if (kind === 'thocam') { const cs = ['#ffffff', '#ffe14d', '#ff5a4a', '#6fd0ff', '#ffffff']; for (let j = 0; j < 8; j += 2) for (let i = 0; i < 16; i++) { c.fillStyle = cs[(i + j) % 5]; c.beginPath(); c.moveTo(i * 16, j * 32 + 16); c.lineTo(i * 16 + 8, j * 32 + 3); c.lineTo(i * 16 + 16, j * 32 + 16); c.lineTo(i * 16 + 8, j * 32 + 29); c.fill(); } for (let j = 1; j < 8; j += 2) { c.fillStyle = cs[j % 5]; c.fillRect(0, j * 32 + 12, s, 5); } }
  else { c.fillStyle = '#555'; for (let i = 0; i < 8; i++) { c.globalAlpha = 0.55; c.fillRect(i * 32, 0, 15, s); c.fillRect(0, i * 32, s, 15); } c.globalAlpha = 1; }
});
const skinMat = new Map<number, THREE.Material>();
const M = (color: number, o: { rough?: number; metal?: number; map?: THREE.Texture | null; side?: THREE.Side } = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.72, metalness: o.metal ?? 0, map: o.map ?? null, side: o.side ?? THREE.FrontSide });
const lathe = (p: [number, number][], seg = 22, sz = 1) => { const g = new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(...q)), seg); g.scale(1, 1, sz); return g; };

export class Character {
  root = new THREE.Group(); outfit: Outfit;
  private body = new THREE.Group(); private head = new THREE.Group();
  private legs: THREE.Group[] = []; private knees: THREE.Group[] = []; private arms: THREE.Group[] = []; private elbows: THREE.Group[] = [];
  private flaps: { g: THREE.BufferGeometry; w: number; len: number; dir: number; w1: number }[] = []; private skirt: THREE.Mesh | null = null;
  private phase = 0; private amp = 0; private seed = Math.random() * 10;

  constructor(outfit: Outfit) {
    this.outfit = outfit; const o = outfit, skinC = o.skin ?? 0xe3ab82;
    if (!skinMat.has(skinC)) skinMat.set(skinC, M(skinC, { rough: 0.62 }));
    const skin = skinMat.get(skinC)!, tex = o.pattern ? pat(o.pattern) : null;
    const topTex = o.pattern === 'thocam' ? null : tex; if (topTex) topTex.repeat.set(3, 3);
    const top = M(o.top, { map: topTex, rough: o.pattern === 'gam' ? 0.45 : 0.78 }), bot = M(o.bottom, { rough: 0.8 }), trim = M(o.trim, { rough: 0.6 }), hair = M(0x17120f, { rough: 0.45 });
    const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; };
    this.root.add(this.body); const B = this.body, f = o.f ? 1 : 1.12, bare = o.style === 'loin';
    // thân
    add(B, lathe(o.f ? [[0.145, 0.8], [0.15, 0.9], [0.112, 1.04], [0.14, 1.2], [0.135, 1.3], [0.05, 1.37]] : [[0.145, 0.8], [0.145, 0.92], [0.14, 1.04], [0.165, 1.2], [0.155, 1.3], [0.055, 1.37]], 24, 0.76), top);
    add(B, new THREE.CylinderGeometry(0.047, 0.053, 0.1, 14), skin, 0, 1.4, 0);
    if (['aodai', 'nguthan', 'court', 'monk', 'cham'].includes(o.style)) add(B, new THREE.CylinderGeometry(0.053, 0.062, 0.06, 16), top, 0, 1.375, 0);
    // chân
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * 0.075, 0.84, 0); B.add(hip); const knee = new THREE.Group(); knee.position.y = -0.4; hip.add(knee);
      const wide = ['aodai', 'nguthan', 'court', 'baba', 'cham', 'monk'].includes(o.style), lm = bare || o.style === 'skirt' && o.id !== 'dao' ? skin : bot;
      add(hip, new THREE.CylinderGeometry(wide ? 0.085 : 0.075, wide ? 0.08 : 0.058, 0.42, 12), lm, 0, -0.2, 0); add(knee, new THREE.CylinderGeometry(wide ? 0.08 : 0.055, wide ? 0.098 : 0.042, 0.38, 12), lm, 0, -0.18, 0);
      const shoe = add(knee, new THREE.SphereGeometry(0.06, 12, 8), M(o.style === 'soldier' ? 0x2a2a22 : bare ? 0x8a5a38 : 0x7a4630), 0, -0.4, 0.035); shoe.scale.set(0.85, 0.55, 1.75);
      this.legs.push(hip); this.knees.push(knee);
      const sh = new THREE.Group(); sh.position.set(s * 0.15 * f, 1.285, 0); sh.rotation.z = s * 0.13; B.add(sh); const el = new THREE.Group(); el.position.y = -0.24; sh.add(el);
      const sm = bare ? skin : top, wS = ['court', 'nguthan', 'monk'].includes(o.style) ? 1.7 : o.style === 'aodai' ? 1.15 : 1;
      add(sh, new THREE.SphereGeometry(0.054, 12, 10), sm); add(sh, new THREE.CylinderGeometry(0.05, 0.043, 0.25, 12), sm, 0, -0.12, 0);
      add(el, new THREE.CylinderGeometry(0.043, 0.034 * wS, 0.22, 12, 1), sm, 0, -0.1, 0); add(el, new THREE.SphereGeometry(0.036, 10, 8), skin, 0, -0.245, 0);
      if (o.pattern === 'thocam') { const b = pat('thocam').clone(); b.repeat.set(2, 0.12); add(el, new THREE.CylinderGeometry(0.044, 0.04, 0.07, 12), M(0xffffff, { map: b }), 0, -0.17, 0); }
      this.arms.push(sh); this.elbows.push(el);
    }
    // tà áo
    const flap = (w: number, w1: number, len: number, dir: number, m: THREE.Material) => { const g = new THREE.PlaneGeometry(1, 1, 8, 12); const q = add(B, g, m); q.frustumCulled = false; this.flaps.push({ g, w, w1, len, dir }); };
    const dbl = top.clone(); dbl.side = THREE.DoubleSide;
    if (['aodai', 'nguthan', 'court'].includes(o.style)) { const L = o.style === 'nguthan' ? 0.42 : 0.66; flap(0.27, 0.36, L, 1, dbl); flap(0.27, 0.36, L, -1, dbl); }
    if (o.style === 'tuthan') { flap(0.3, 0.42, 0.62, -1, dbl); add(B, lathe([[0.12, 1.0], [0.143, 1.18], [0.12, 1.29]], 18, 0.78), trim, 0, 0, 0.012); }
    if (o.style === 'monk') { flap(0.3, 0.4, 0.52, 1, dbl); flap(0.3, 0.4, 0.52, -1, dbl); }
    if (o.style === 'baba') add(B, lathe([[0.15, 0.94], [0.17, 0.82], [0.178, 0.72]], 22, 0.8), dbl);
    if (o.style === 'soldier') { add(B, lathe([[0.152, 0.93], [0.165, 0.76]], 22, 0.8), dbl); add(B, new THREE.CylinderGeometry(0.15, 0.15, 0.04, 20), M(0x4a3826), 0, 0.95, 0).scale.z = 0.8; for (const s of [-1, 1]) add(B, new THREE.BoxGeometry(0.075, 0.07, 0.02), trim, s * 0.07, 1.2, 0.125); }
    if (['skirt', 'cham', 'tuthan', 'loin'].includes(o.style)) {
      const pleat = o.id === 'hmong', y1 = o.style === 'loin' ? 0.55 : pleat ? 0.42 : 0.12, r1 = pleat ? 0.34 : o.style === 'loin' ? 0.17 : 0.2, st = o.style === 'cham' ? top.clone() : M(o.bottom, { side: THREE.DoubleSide, map: tex });
      if (o.style !== 'cham' && tex) { const t2 = tex.clone(); t2.repeat.set(4, 1); (st as THREE.MeshStandardMaterial).map = t2; } st.side = THREE.DoubleSide;
      const g = lathe([[0.125, 0.97], [0.155, 0.85], [(0.155 + r1) / 2 + 0.015, (0.85 + y1) / 2], [r1, y1]], 48, 0.85);
      if (pleat) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + 0.06 * Math.sign(Math.sin(a * 24)) * (0.97 - p.getY(i)); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } g.computeVertexNormals(); }
      this.skirt = add(B, g, st);
    }
    if (o.style !== 'aodai' && o.style !== 'baba' && o.style !== 'monk' && o.style !== 'soldier' && o.style !== 'nguthan') { const s = add(B, new THREE.CylinderGeometry(0.128, 0.135, 0.075, 24), trim, 0, 0.99, 0); s.scale.z = 0.84; if (o.style !== 'loin') { const e = add(B, new THREE.BoxGeometry(0.06, 0.32, 0.012), trim, 0.05, 0.81, 0.145); e.rotation.x = 0.1; } }
    if (o.id === 'cham') { const s = add(B, new THREE.TorusGeometry(0.17, 0.016, 6, 24), trim, 0, 1.14, 0); s.rotation.set(0.1, 0.5, 0.85); s.scale.z = 1.4; }
    if (o.pattern === 'thocam') { const b = pat('thocam').clone(); b.repeat.set(4, 0.25); const s = add(B, lathe([[0.146, 1.12], [0.158, 1.21]], 24, 0.78), M(0xffffff, { map: b })); s.scale.setScalar(1.015); }
    if (['hmong', 'thai', 'dao', 'court'].includes(o.id)) { const n = add(B, new THREE.TorusGeometry(0.085, 0.009, 6, 24), M(o.id === 'court' ? 0xf0bf3c : 0xdfe4ea, { metal: 0.85, rough: 0.25 }), 0, 1.31, 0.03); n.rotation.x = 1.15; }
    if (o.id === 'thai') for (let i = 0; i < 6; i++) add(B, new THREE.SphereGeometry(0.011, 8, 6), M(0xe8ecf0, { metal: 0.8, rough: 0.25 }), 0, 1.02 + i * 0.05, 0.112 - Math.abs(i - 3) * 0.001);
    if (o.id === 'dao') for (let i = 0; i < 5; i++) for (const s of [-1, 1]) add(B, new THREE.SphereGeometry(0.026, 8, 7), trim, s * 0.045, 1.05 + i * 0.05, 0.115);
    if (o.style === 'baba' || o.style === 'nguthan') for (let i = 0; i < 5; i++) add(B, new THREE.SphereGeometry(0.009, 8, 6), trim, o.style === 'nguthan' ? 0.02 + i * 0.022 : 0, 1.3 - i * 0.065, 0.118 - (i === 0 ? 0.03 : 0));
    if (o.hat === 'khanran' || o.id === 'babanam') { const k = pat('ke').clone(); k.repeat.set(5, 1); const n = add(B, new THREE.TorusGeometry(0.078, 0.028, 8, 22), M(0xffffff, { map: k }), 0, 1.35, 0.008); n.rotation.x = 1.45; for (const s of [-1, 1]) add(B, new THREE.BoxGeometry(0.05, 0.26, 0.012), M(0xffffff, { map: k }), s * 0.05, 1.2, 0.128).rotation.x = -0.08; }
    // đầu
    const H = this.head; H.position.y = 1.56; B.add(H);
    H.scale.setScalar(1.14); const sk = add(H, new THREE.SphereGeometry(0.135, 26, 20), skin); sk.scale.set(0.94, 1.08, 0.96);
    const dark = M(0x1d1512, { rough: 0.25 }), white = M(0xffffff, { rough: 0.2 });
    for (const s of [-1, 1]) {
      const e = add(H, new THREE.SphereGeometry(0.0185, 12, 10), dark, s * 0.047, 0.002, 0.12); e.scale.set(0.85, 1.35, 0.45); add(H, new THREE.SphereGeometry(0.0055, 8, 6), white, s * 0.047 + 0.005, 0.011, 0.1295);
      const b = add(H, new THREE.CapsuleGeometry(0.0035, 0.026, 3, 6), hair, s * 0.048, 0.045, 0.122); b.rotation.z = Math.PI / 2 - s * 0.16; add(H, new THREE.SphereGeometry(0.024, 10, 8), skin, s * 0.128, -0.005, 0);
      const bl = add(H, new THREE.CircleGeometry(0.018, 14), new THREE.MeshBasicMaterial({ color: 0xf07a68, transparent: true, opacity: 0.32, depthWrite: false }), s * 0.074, -0.036, 0.1125); bl.rotation.y = s * 0.55; bl.castShadow = false;
    }
    add(H, new THREE.SphereGeometry(0.011, 8, 6), skin, 0, -0.022, 0.13); const mouth = add(H, new THREE.TorusGeometry(0.019, 0.0042, 6, 12, Math.PI), M(o.f ? 0xc23b3b : 0x9b4a3c), 0, -0.047, 0.119); mouth.rotation.z = Math.PI;
    if (o.hat !== 'shaved') {
      const cap = add(H, new THREE.SphereGeometry(0.146, 24, 16, 0, 6.283, 0, 1.55), hair, 0, 0.014, -0.012); cap.rotation.x = -0.42; cap.scale.set(0.97, 1.06, 1);
      if (o.f) { if (o.id === 'aodai' || o.id === 'cham' || o.id === 'khmer') { const long = add(H, new THREE.CapsuleGeometry(0.088, 0.3, 6, 14), hair, 0, -0.17, -0.085); long.scale.set(1.12, 1, 0.5); } else { add(H, new THREE.SphereGeometry(0.062, 14, 10), hair, 0, 0.02, -0.15); } for (const s of [-1, 1]) { const q = add(H, new THREE.CapsuleGeometry(0.014, 0.075, 4, 8), hair, s * 0.121, -0.005, 0.03); q.rotation.z = s * 0.06; } }
    }
    this.hat(o, H, add, trim, tex);
    // đồ cầm tay
    if (o.prop === 'quat') { const fan = add(this.elbows[1], new THREE.CircleGeometry(0.15, 18, 0.35, 2.45), M(o.id === 'court' ? 0xf7e9c0 : 0xf3e4c4, { side: THREE.DoubleSide }), 0, -0.27, 0.03); fan.rotation.set(0.3, 0, 3.14); }
    if (o.prop === 'sen') { const g = new THREE.Group(); g.position.set(0, -0.28, 0.04); this.elbows[1].add(g); for (let i = 0; i < 7; i++) { const p = add(g, new THREE.SphereGeometry(0.03, 8, 6), M(0xf28db0), Math.cos(i * 0.9) * 0.025, 0, Math.sin(i * 0.9) * 0.025); p.scale.set(0.7, 1.7, 0.5); } }
    if (o.prop === 'gui') { const b = add(B, new THREE.CylinderGeometry(0.115, 0.075, 0.33, 16, 1, true), M(0xb48a4c, { side: THREE.DoubleSide, map: canvasTex('gui', 128, (c, s) => { c.fillStyle = '#ddd'; c.fillRect(0, 0, s, s); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#999'; c.fillRect(i * 8, j * 8, 7, 7); } }) }), 0, 1.13, -0.2); b.rotation.x = -0.08; for (const s of [-1, 1]) { const t = add(B, new THREE.TorusGeometry(0.1, 0.01, 6, 16, 3.6), M(0x7a4a2a), s * 0.085, 1.2, -0.04); t.rotation.set(0, 1.57, 0.4); } }
    this.update(0, 0);
  }
  private hat(o: Outfit, H: THREE.Group, add: (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x?: number, y?: number, z?: number) => THREE.Mesh, trim: THREE.Material, tex: THREE.Texture | null) {
    const straw = M(0xeadcae, { side: THREE.DoubleSide, map: canvasTex('non', 256, (c, s) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, s, s); c.strokeStyle = 'rgba(120,100,60,.45)'; for (let i = 0; i < 16; i++) { c.lineWidth = 2; c.beginPath(); c.moveTo(0, i * 16); c.lineTo(s, i * 16); c.stroke(); } c.strokeStyle = 'rgba(150,130,90,.25)'; for (let i = 0; i < 64; i++) { c.lineWidth = 1; c.beginPath(); c.moveTo(i * 4, 0); c.lineTo(i * 4, s); c.stroke(); } }) });
    if (o.hat === 'non') { const n = add(H, lathe([[0.285, 0.055], [0.2, 0.135], [0.1, 0.228], [0.004, 0.3]], 36), straw); n.rotation.x = -0.09; for (const s of [-1, 1]) { const b = add(H, new THREE.CylinderGeometry(0.005, 0.005, 0.24, 5), M(0xe58aa0), s * 0.115, -0.03, 0.035); b.rotation.z = s * 0.28; } }
    if (o.hat === 'quaithao') { add(H, lathe([[0.3, 0.12], [0.31, 0.17], [0.27, 0.19], [0.002, 0.2]], 40), straw); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(H, new THREE.CylinderGeometry(0.004, 0.006, 0.42, 5), M(0x2a1c18), s * (0.2 + i * 0.012), -0.06, 0.01 * i); }
    if (o.hat === 'khandong' || o.hat === 'royal') { const n = o.hat === 'royal' ? 5 : 3; for (let i = 0; i < n; i++) { const t = add(H, new THREE.TorusGeometry(0.133 + i * (o.hat === 'royal' ? 0.024 : 0.006), 0.021, 10, 32), o.hat === 'royal' ? M(i % 2 ? 0xd8a024 : 0xf0c440, { rough: 0.5 }) : M(o.f ? 0xc2261d : 0x16161c), 0, 0.056 + i * 0.026, -0.01); t.rotation.x = Math.PI / 2 - 0.16; } }
    if (o.hat === 'khanran') { const k = pat('ke').clone(); k.repeat.set(4, 2); const s = add(H, new THREE.SphereGeometry(0.153, 22, 12, 0, 6.283, 0, 1.25), M(0xffffff, { map: k }), 0, 0.03, -0.014); s.rotation.x = -0.32; add(H, new THREE.SphereGeometry(0.035, 10, 8), M(0xffffff, { map: k }), 0, 0.02, -0.16); }
    if (o.hat === 'hmong') { const t2 = tex!.clone(); t2.repeat.set(3, 0.3); add(H, new THREE.CylinderGeometry(0.17, 0.148, 0.11, 28), M(0xffffff, { map: t2 }), 0, 0.12, -0.01); add(H, new THREE.CylinderGeometry(0.1, 0.17, 0.03, 28), M(0x23305c), 0, 0.185, -0.01); for (let i = 0; i < 12; i++) add(H, new THREE.SphereGeometry(0.011, 6, 5), M(0xe8ecf0, { metal: 0.8, rough: 0.3 }), Math.cos(i * 0.524) * 0.152, 0.055, Math.sin(i * 0.524) * 0.152 - 0.01); }
    if (o.hat === 'dao') { add(H, lathe([[0.146, 0.035], [0.185, 0.09], [0.18, 0.16], [0.09, 0.215], [0, 0.22]], 26), trim); for (const s of [-1, 1]) add(H, new THREE.SphereGeometry(0.032, 10, 8), M(0xf2c33d), s * 0.165, 0.06, 0.04); }
    if (o.hat === 'band') { const t = add(H, new THREE.TorusGeometry(0.139, 0.0135, 8, 30), trim, 0, 0.066, -0.004); t.rotation.x = Math.PI / 2 - 0.12; if (o.id === 'taynguyen') for (const s of [-0.5, 0, 0.5]) { const p = add(H, new THREE.ConeGeometry(0.014, 0.17, 5), M(s ? 0xf2ead8 : 0xd0342c), s * 0.06, 0.19, -0.13); p.rotation.set(-0.35, 0, -s * 0.5); } if (o.id === 'khmer') add(H, new THREE.ConeGeometry(0.035, 0.11, 8), M(0xf5d060, { metal: 0.7, rough: 0.3 }), 0, 0.16, 0.05); }
    if (o.hat === 'cham') { const v = add(H, new THREE.SphereGeometry(0.158, 22, 16, 0, 6.283, 0, 1.5), M(0xf4ead8, { side: THREE.DoubleSide }), 0, 0.022, -0.018); v.rotation.x = -0.5; const d = add(H, new THREE.CapsuleGeometry(0.1, 0.22, 6, 14), M(0xf4ead8), 0, -0.13, -0.1); d.scale.set(1.15, 1, 0.45); }
    if (o.hat === 'taibeo') { const m = o.id === 'thai' ? M(0x1b1a26) : M(0x5c6b3c, { side: THREE.DoubleSide }); if (o.id === 'thai') { const p = add(H, new THREE.BoxGeometry(0.25, 0.035, 0.27), m, 0, 0.15, -0.01); p.rotation.x = -0.12; const e = add(H, new THREE.BoxGeometry(0.255, 0.02, 0.06), M(0xe2574c), 0, 0.152, 0.11); e.rotation.x = -0.12; } else { add(H, lathe([[0.148, 0.06], [0.146, 0.13], [0.11, 0.175], [0, 0.182]], 24), m); const b = lathe([[0.145, 0.07], [0.24, 0.045]], 36), p = b.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getZ(i)) > 0.2) p.setY(i, p.getY(i) + Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5) * 0.014); add(H, b, m); } }
  }
  /** speed: m/s. */
  update(dt: number, speed: number, act: 'idle' | 'wave' | 'sit' = 'idle', air = false) {
    this.seed += dt; const t = this.seed, k = Math.min(1, speed / 7.5); this.amp += (Math.min(1, speed / 2.5) - this.amp) * Math.min(1, dt * 10 || 1); this.phase += dt * (4.2 + speed * 1.15) * (speed > 0.1 ? 1 : 0);
    const p = this.phase, a = this.amp, s = Math.sin(p), sw = (0.42 + 0.42 * k) * a;
    [1, -1].forEach((d, i) => {
      this.legs[i].rotation.x = air ? (i ? -0.7 : 0.25) : -s * d * sw; this.knees[i].rotation.x = air ? 0.7 : Math.max(0, Math.sin(p * 1 + (i ? 0 : Math.PI) + 0.9)) * (0.5 + 0.75 * k) * a + 0.03;
      this.arms[i].rotation.x = s * d * sw * 0.85 + (1 - a) * Math.sin(t * 1.6) * 0.02; this.elbows[i].rotation.x = -(0.16 + 0.85 * k * a);
      this.arms[i].rotation.z = (i ? 1 : -1) * (0.13 + (air ? 0.7 : 0));
    });
    if (act === 'wave') { this.arms[1].rotation.z = 2.5 + Math.sin(t * 5) * 0.18; this.elbows[1].rotation.x = 0; this.elbows[1].rotation.z = 0.25 + Math.sin(t * 5) * 0.2; }
    if (act === 'sit') { this.body.position.y = -0.4; for (let i = 0; i < 2; i++) { this.legs[i].rotation.x = -1.5; this.knees[i].rotation.x = 1.5; this.arms[i].rotation.x = -0.6; } } else this.body.position.y = Math.abs(Math.cos(p)) * 0.035 * a + Math.sin(t * 1.8) * 0.003;
    this.body.rotation.x = 0.03 * a + 0.11 * k * a; this.body.rotation.y = s * 0.05 * a; this.head.rotation.y = -s * 0.04 * a + Math.sin(t * 0.55) * 0.13 * (1 - a); this.head.rotation.x = -this.body.rotation.x * 0.7;
    if (this.skirt) { this.skirt.rotation.z = s * 0.03 * a; this.skirt.rotation.x = -0.05 * k * a; const q = 1 + 0.08 * a; this.skirt.scale.set(q, 1, q + 0.22 * k * a); }
    for (const f of this.flaps) {
      const pos = f.g.getAttribute('position') as THREE.BufferAttribute, leg = Math.max(0, f.dir * Math.sin(p) * sw, f.dir * -Math.sin(p) * sw);
      for (let j = 0; j <= 12; j++) for (let i = 0; i <= 8; i++) {
        const u = i / 8 - 0.5, v = j / 12, w = f.w + (f.w1 - f.w) * v, trail = f.dir < 0 ? (0.34 * a + 0.4 * k) : leg * 0.75;
        const sway = Math.sin(t * 2.1 + v * 3 + u * 2.4) * 0.014 * v + Math.sin(p * 2 - v * 4 + u * 2) * 0.03 * v * a;
        const curve = Math.sqrt(Math.max(0, 1 - (u * 1.75) ** 2)), z0 = 0.045 + 0.082 * curve;
        pos.setXYZ(j * 9 + i, u * w * (f.dir > 0 ? 1 : -1), 0.965 - v * f.len * (1 - trail * 0.22 * v), f.dir * (z0 + v * 0.028 + trail * f.len * v * v * 0.85 + sway));
      }
      pos.needsUpdate = true; f.g.computeVertexNormals();
    }
  }
  dispose() { this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
}
