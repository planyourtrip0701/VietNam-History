import * as THREE from 'three';
import { fbm, rng, smooth } from '../core/random.ts';
import type { Kit } from '../kit/kit.ts';
import { CANH } from '../kit/moi-truong.ts';
import { bui as buiCay } from './cay.ts';
import { tex } from './pbr.ts';
import { wind, type Built } from './realize.ts';

/** Chỗ mọc của một bụi: độ lớn, bề cao riêng và màu; null là không mọc. */
type Moc = (x: number, z: number, i: number, c: THREE.Color) => { s: number; y: number; cao?: number } | null;
const M4 = new THREE.Matrix4(), COL = new THREE.Color(), VS = new THREE.Vector3(), CO = new THREE.Color(0.1, 0.135, 0.032);

/**
 * Tấm thảm cây nhỏ quanh nhân vật: các bụi nằm trên lưới ngẫu nhiên lặp lại với chu kỳ `W`, đi tới đâu bụi ở mép sau được dời ra mép trước,
 * nên số bụi không đổi và mỗi bụi luôn đứng yên một chỗ. Hiện, ẩn theo khoảng cách làm ngay trong shader.
 */
class Tham {
  mesh: THREE.InstancedMesh; private p: Float32Array; private x = 1e9; private z = 1e9; private W: number; private moc: Moc; private buoc: number;
  constructor(g: THREE.BufferGeometry, m: THREE.Material, n: number, W: number, hat: number, moc: Moc) {
    this.W = W; this.moc = moc; this.buoc = W > 100 ? 7 : 3; const r = rng(hat); this.p = Float32Array.from({ length: n * 2 }, () => r()); this.mesh = new THREE.InstancedMesh(g, m, n); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.setColorAt(0, COL.set(1, 1, 1));
  }
  update(bx: number, bz: number) {
    if (Math.hypot(bx - this.x, bz - this.z) < this.buoc) return; const W = this.W, dau = this.x > 1e8, ox = this.x, oz = this.z, g = this.mesh, at = (u: number, o: number) => { const v = u * W; return v + Math.round((o - v) / W) * W; }; this.x = bx; this.z = bz;
    for (let i = 0; i < g.count; i++) {
      const u = this.p[i * 2], v = this.p[i * 2 + 1], x = at(u, bx), z = at(v, bz); if (!dau && x === at(u, ox) && z === at(v, oz)) continue;
      const k = this.moc(x, z, i, COL), s = k?.s ?? 0; g.setMatrixAt(i, M4.makeRotationY(i * 1.7).scale(VS.set(s, s * (k?.cao ?? 1), s)).setPosition(x, k ? k.y - 0.02 : -50, z)); if (k) g.setColorAt(i, COL);
    }
    g.instanceMatrix.needsUpdate = true; if (g.instanceColor) g.instanceColor.needsUpdate = true;
  }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}
/** Vật liệu lá mảnh: đung đưa theo từng đợt gió lướt qua, thu nhỏ dần ở mép thảm để không thấy cây hiện ra đột ngột. */
const laMat = (o: THREE.MeshStandardMaterialParameters, gan: [number, number] | null, xa: [number, number], lac = 0.32) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, ...o });
  m.onBeforeCompile = (s) => {
    s.uniforms.uW = wind; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 {vec4 wp=instanceMatrix*vec4(position,1.);float dC=distance(instanceMatrix[3].xz,cameraPosition.xz);transformed*=(1.-smoothstep(${xa[0].toFixed(1)},${xa[1].toFixed(1)},dC))${gan ? `*smoothstep(${gan[0].toFixed(1)},${gan[1].toFixed(1)},dC)` : ''};
 float dot1=sin(uW*.9+wp.x*.09+wp.z*.06+sin(wp.z*.05+uW*.3)*1.5),gio=.45+.75*smoothstep(-.2,1.,dot1),h2=position.y*position.y*${lac.toFixed(2)};transformed.x+=(gio*.55+sin(uW*2.3+wp.x*.5+wp.z*.35)*.5*gio+.22*sin(uW*5.1+wp.x*2.))*h2;transformed.z+=cos(uW*1.9+wp.z*.6)*h2*.4*gio;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 #if NUM_DIR_LIGHTS > 0
 {float bk=max(0.,dot(-directionalLights[0].direction,geometryViewDir));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.1,.45)*directionalLights[0].color*pow(bk,3.)*.14;}
 #endif`);
  }; m.customProgramCacheKey = () => `tham${gan}${xa}${lac}`; return m;
};
/** Bụi nhiều thẻ ảnh cỏ thật chéo nhau. */
function bui(the: number, R: number, w: number, h: number, hat: number) {
  const r = rng(hat), p: number[] = [], u: number[] = [], no: number[] = [], c: number[] = [], ix: number[] = [];
  for (let i = 0; i < the; i++) { const a = i * 1.05 + r() * 0.3, q = w * (0.85 + r() * 0.3), H = h * (0.8 + r() * 0.4), x = Math.cos(a) * q, z = Math.sin(a) * q, e = r() * 6.283, d = Math.sqrt(r()) * R, ox = Math.sin(e) * d, oz = Math.cos(e) * d, k = (i + 1) % 4, b = p.length / 3; p.push(ox - x, 0, oz - z, ox + x, 0, oz + z, ox + x, H, oz + z, ox - x, H, oz - z); u.push(k / 4 + 0.012, 0.03, (k + 1) / 4 - 0.012, 0.03, (k + 1) / 4 - 0.012, 0.98, k / 4 + 0.012, 0.98); for (let j = 0; j < 4; j++) no.push(0, 1, 0); c.push(0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 1.18, 1.18, 1.12, 1.18, 1.18, 1.12); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); for (const [n, l, s] of [['position', p, 3], ['uv', u, 2], ['normal', no, 3], ['color', c, 3]] as const) g.setAttribute(n, new THREE.Float32BufferAttribute(l, s)); g.setIndex(ix); return g;
}
/** Khóm hoa dại: vài cuống mảnh, mỗi cuống một bông năm sáu cánh có nhuỵ; cánh nhuộm theo màu của khóm, cuống và nhuỵ giữ màu riêng nhờ kênh uv. */
function khomHoa() {
  const r = rng(91), p: number[] = [], no: number[] = [], c: number[] = [], u: number[] = [], v3 = (x: number, y: number, z: number, q: number[], t: number, n = [0, 1, 0]) => { p.push(x, y, z); no.push(...n); c.push(...q); u.push(t, 0); };
  for (let i = 0; i < 6; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 0.3, x = Math.sin(a) * d, z = Math.cos(a) * d, h = 0.2 + r() * 0.24, lx = x + (r() - 0.5) * 0.1, lz = z + (r() - 0.5) * 0.1, X = [0.12, 0.22, 0.05], n = 5 + (i % 3), R = 0.022 + r() * 0.012, tx = (r() - 0.5) * 0.7, tz = (r() - 0.5) * 0.7;
    for (const e of [0, 1.57]) { const w = 0.0035, cx = Math.cos(e) * w, cz = Math.sin(e) * w; v3(x - cx, 0, z - cz, X, 1); v3(x + cx, 0, z + cz, X, 1); v3(lx, h, lz, X, 1); }
    for (let j = 0; j < 2; j++) { const e = r() * 6.283, y = h * (0.25 + j * 0.25), L = 0.07; v3(x, y, z, X, 1); v3(x + Math.sin(e) * L + 0.012, y + 0.03, z + Math.cos(e) * L, X, 1); v3(x + Math.sin(e) * L - 0.012, y + 0.012, z + Math.cos(e) * L, X, 1); }
    const y = (dx: number, dz: number, l: number) => h + dx * tx + dz * tz + l; for (let j = 0; j < n; j++) { const e = (j / n) * 6.283, w = 2.6 / n, A = [Math.sin(e - w) * R * 0.75, Math.cos(e - w) * R * 0.75], B = [Math.sin(e) * R * 1.25, Math.cos(e) * R * 1.25], D = [Math.sin(e + w) * R * 0.75, Math.cos(e + w) * R * 0.75], W = [1, 1, 1], G = [0.72, 0.72, 0.72]; v3(lx, h, lz, G, 0); v3(lx + A[0], y(A[0], A[1], 0.004), lz + A[1], W, 0); v3(lx + B[0], y(B[0], B[1], 0.009), lz + B[1], W, 0); v3(lx, h, lz, G, 0); v3(lx + B[0], y(B[0], B[1], 0.009), lz + B[1], W, 0); v3(lx + D[0], y(D[0], D[1], 0.004), lz + D[1], W, 0); }
    for (let j = 0; j < 5; j++) { const e = (j / 5) * 6.283, f = ((j + 1) / 5) * 6.283, q = R * 0.36, Y = [0.85, 0.55, 0.05]; v3(lx, h + 0.012, lz, Y, 1); v3(lx + Math.sin(e) * q, h + 0.006, lz + Math.cos(e) * q, Y, 1); v3(lx + Math.sin(f) * q, h + 0.006, lz + Math.cos(f) * q, Y, 1); }
  }
  const g = new THREE.BufferGeometry(); for (const [n, l, s] of [['position', p, 3], ['uv', u, 2], ['normal', no, 3], ['color', c, 3]] as const) g.setAttribute(n, new THREE.Float32BufferAttribute(l, s)); return g;
}
/** Đám lá rụng: lá khô cong nằm rải trên đất, kèm một hai cành nhỏ gãy. Màu nâu, vàng, có lá còn xanh. */
function lamLa() {
  const r = rng(137), p: number[] = [], c: number[] = [], no: number[] = [], M = [[0.3, 0.16, 0.06], [0.36, 0.22, 0.07], [0.22, 0.11, 0.05], [0.42, 0.3, 0.09], [0.17, 0.2, 0.06]];
  const v3 = (x: number, y: number, z: number, q: number[], k: number, n: number[]) => { p.push(x, y, z); c.push(q[0] * k, q[1] * k, q[2] * k); no.push(...n); };
  for (let i = 0; i < 15; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 0.62, x = Math.sin(a) * d, z = Math.cos(a) * d, h = r() * 6.283, L = 0.035 + r() * 0.035, W = L * (0.32 + r() * 0.2), cl = 0.3 + r() * 0.9, y0 = 0.022 + r() * 0.012, sx = Math.sin(h), cx = Math.cos(h), m = M[Math.floor(r() * r() * 5)], k = 0.75 + r() * 0.5;
    const at = (l: number, w: number, y: number): [number, number, number] => [x + sx * l + cx * w, y0 + y, z + cx * l - sx * w], g0 = at(-L, 0, cl * 0.008), g1 = at(L, 0, cl * 0.02), m0 = at(0, 0, 0), e0 = at(-0.1 * L, W, cl * W * 0.6), e1 = at(-0.1 * L, -W, cl * W * 0.6);
    for (const [q, w] of [[e0, 1], [e1, -1]] as const) { const n = [cx * -0.4 * w, 0.9, sx * 0.4 * w], T = w > 0 ? [g0, q, m0, q, g1, m0] : [g0, m0, q, q, m0, g1]; for (const t of T) v3(...t, m, t === m0 ? k * 0.75 : k, n); }
  }
  for (let i = 0; i < 2; i++) { const h = r() * 6.283, x = (r() - 0.5) * 0.7, z = (r() - 0.5) * 0.7, L = 0.12 + r() * 0.22, w = 0.006, sx = Math.sin(h), cx = Math.cos(h), q = [0.16, 0.11, 0.07]; v3(x - sx * L - cx * w, 0.02, z - cx * L + sx * w, q, 1, [0, 1, 0]); v3(x - sx * L + cx * w, 0.02, z - cx * L - sx * w, q, 1, [0, 1, 0]); v3(x + sx * L, 0.034, z + cx * L, q, 1.3, [0, 1, 0]); }
  const g = new THREE.BufferGeometry(); for (const [n, l] of [['position', p], ['normal', no], ['color', c]] as const) g.setAttribute(n, new THREE.Float32BufferAttribute(l, 3)); return g;
}
/** Nhúm sỏi, đá con: vài hòn méo khác cỡ, nửa vùi trong đất. */
function numSoi() {
  const r = rng(211), p: number[] = [], c: number[] = [], no: number[] = []; for (let i = 0; i < 6; i++) { const g = new THREE.IcosahedronGeometry(1, 0), a = g.getAttribute('position'), e = r() * 6.283, d = Math.sqrt(r()) * 0.45, s = 0.012 + r() ** 3 * 0.05, sx = s * (0.8 + r() * 0.7), sz = s * (0.7 + r() * 0.5), k = 0.6 + r() * 0.5, q = new Map<string, number>(); for (let j = 0; j < a.count; j++) { const K = [a.getX(j), a.getY(j), a.getZ(j)].map((v) => v.toFixed(2)).join(), f = q.get(K) ?? 0.75 + r() * 0.5; q.set(K, f); p.push(Math.sin(e) * d + a.getX(j) * sx * f, s * 0.18 + a.getY(j) * s * 0.6 * f, Math.cos(e) * d + a.getZ(j) * sz * f); c.push(k, k * 0.96, k * 0.9); no.push(a.getX(j), a.getY(j) + 0.35, a.getZ(j)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)); g.normalizeNormals(); return g;
}
/** Lưới tra nhanh khoảng cách từ một điểm tới tán cây gần nhất: 1 sát gốc, 0 ở ngoài mép tán. */
function duoiTan(kit: Kit) {
  const o = new Map<string, number[]>(), C = 8; for (const q of kit.plants) if ((q.kind === 'round' || q.kind === 'banyan' || q.kind === 'bamboo') && q.y < 30) { const R = (q.kind === 'banyan' ? 7 : q.kind === 'bamboo' ? 2.6 : 3.6) * q.s; for (let i = Math.floor((q.x - R) / C); i <= Math.floor((q.x + R) / C); i++) for (let j = Math.floor((q.z - R) / C); j <= Math.floor((q.z + R) / C); j++) { const k = i + ',' + j, l = o.get(k); if (l) l.push(q.x, q.z, R); else o.set(k, [q.x, q.z, R]); } }
  return (x: number, z: number) => { const l = o.get(Math.floor(x / C) + ',' + Math.floor(z / C)); let m = 0; if (l) for (let i = 0; i < l.length; i += 3) m = Math.max(m, 1 - Math.hypot(x - l[i], z - l[i + 1]) / l[i + 2]); return m; };
}
/** Màu hoa dại hay gặp: xuyến chi trắng, cúc dại vàng, trinh nữ hồng, hoa tím ven đường. */
const HOA = [0xf6f4ea, 0xf6f4ea, 0xf0c020, 0xe88ab0, 0x9a78d0];

/** Cỏ, lúa và hoa dại quanh nhân vật: lớp gần dày từng ngọn, lớp xa thưa hơn trải tới 80 m để sườn đồi không trơ nền đất. */
export class CoHoa {
  group = new THREE.Group(); private l: Tham[] = [];
  constructor(kit: Kit, built: Built, n: number, cao: boolean) {
    const mt = CANH[kit.moiTruong].co;
    const kho = kit.biome === 'sand' || kit.biome === 'red' ? 0.72 : 0.35, coLua = kit.paves.some((p) => p.s === 'rice' || p.s === 'riceripe'), map = () => tex('grass.webp', true, false), be = kit.grassy > 0;
    const lua = (x: number, z: number, i: number, c: THREE.Color) => { if (!coLua) return null; const nen = kit.paved(x, z, -0.25); if (nen !== 'rice' && nen !== 'riceripe') return null; const s = kit.thua?.(x, z) ?? nen; if (kit.wall(x, z, 0.15)) return null; const y = built.height(x, z); if (y < -0.45 || [0.35, -0.35].some((e) => Math.abs(built.height(x + e, z) - y) > 0.2 || Math.abs(built.height(x, z + e) - y) > 0.2)) return null; const k = 0.85 + ((i * 53) % 100) / 330; if (s === 'rice') c.setRGB(0.115 * k, 0.2 * k, 0.03); else c.setRGB(0.42 * k, 0.285 * k, 0.062); return { s: 0.85 + ((i * 37) % 100) / 300, y, cao: s === 'rice' ? 1.35 : 1.75 }; };
    const co = (to: number): Moc => (x, z, i, c) => { if (!be || !built.grassMask(x, z)) return lua(x, z, i, c); const y = built.height(x, z), d = fbm(x * 0.07, 3, z * 0.07, 2); if (d < 1.1 - mt.phu * 1.6 + (((i * 71) % 100) / 100 - 0.5) * 0.3) return null; if (Math.abs(built.height(x + 0.7, z) - y) > 0.75 || Math.abs(built.height(x, z + 0.7) - y) > 0.75) return null; const xanh = kit.biome === 'red' || (kho > 0.5 && kit.paved(x, z, -0.2) === 'grass'); if (xanh) c.copy(NON); else built.color(x, z, y, c); c.multiplyScalar(0.9 + ((i * 53) % 100) / 260).lerp(CO, xanh ? 0.25 : kho); if (d > 0.2 - mt.vang) c.lerp(VANG, Math.min(0.3 + mt.vang, (d - 0.2 + mt.vang) * 1.4)); const xen = kit.xen > 0 ? smooth(kit.xen - 2, kit.xen + 7, Math.hypot(x, z)) : 1; return { s: to * (0.55 + ((i * 37) % 100) / 95) * (0.62 + 0.38 * xen), y, cao: (0.85 + d * 0.9) * (0.42 + 0.58 * xen) * (xen > 0.5 ? mt.cao : 1) }; };
    const W = cao ? 58 : 44, them = (t: Tham) => { this.l.push(t); this.group.add(t.mesh); }, mau = { map: map(), color: new THREE.Color(3, 3, 3), alphaTest: 0.38 };
    them(new Tham(bui(3, 0.1, 0.34, 0.44, 5), laMat(mau, null, [W * 0.4, W * 0.5]), n, W, 5, co(1)));
    if (coLua && n > 4000) them(new Tham(bui(3, 0.12, 0.3, 0.44, 17), laMat(mau, null, [15, 20]), Math.round(n * 0.9), 40, 57, lua));
    if (n > 4000) { them(new Tham(bui(8, 1.25, 0.5, 0.44, 11), laMat(mau, [W * 0.26, W * 0.42], [70, 88]), Math.round(n * (cao ? 0.42 : 0.3)), 176, 23, co(1.05))); }
    if (n > 4000 && be) them(new Tham(khomHoa(), hoaMat(), Math.round(n * 0.09), W, 41, (x, z, i, c) => { const d = fbm(x * 0.055, 14, z * 0.055, 2); if (d < 0.08 || Math.hypot(x, z) < kit.xen + 3 || !built.grassMask(x, z)) return null; const k = Math.floor((fbm(x * 0.021, 31, z * 0.021, 2) + 0.5) * 9 + (i % 7 === 0 ? 2 : 0)); c.set(HOA[((k % HOA.length) + HOA.length) % HOA.length]); return { s: 0.85 + ((i * 29) % 100) / 160, y: built.height(x, z) }; }));
    // Dương xỉ, cây thấp dưới tán: chỉ ở môi trường rừng, mọc thành đám nơi đất ẩm, tránh lối đi.
    if (n > 4000 && be && mt.quyet > 0) { const g = buiCay('quyet', 3).leaf; g.scale(0.62, 0.62, 0.62); them(new Tham(g, laMat({ map: tex('leaf_spray.webp', true, false), color: new THREE.Color(2.7, 2.7, 2.7), alphaTest: 0.4 }, null, [26, 34], 0.12), Math.round(n * 0.075 * mt.quyet), 70, 67, (x, z, i, c) => { const d = fbm(x * 0.05, 21, z * 0.05, 2); if (d < 0.02 || Math.hypot(x, z) < kit.xen + 4 || !built.grassMask(x, z)) return null; const k = 0.75 + ((i * 53) % 100) / 220; c.setRGB(k * 0.9, k, k * 0.85); return { s: 0.55 + ((i * 29) % 100) / 130, y: built.height(x, z) }; })); }
    if (n > 4000) this.racDat(kit, built, n, cao, them);
  }
  /** Thứ nằm trên mặt đất, rải theo nơi sinh ra nó: lá rụng dưới tán, sỏi ở lối đất, mép nước và chân dốc. */
  private racDat(kit: Kit, built: Built, n: number, cao: boolean, them: (t: Tham) => void) {
    const tan = duoiTan(kit), pho = kit.biome === 'city', phang = (x: number, z: number, y: number) => Math.abs(built.height(x + 0.5, z) - y) < 0.3 && Math.abs(built.height(x, z + 0.5) - y) < 0.3, W = cao ? 46 : 34, xa: [number, number] = [W * 0.38, W * 0.49], trong = (x: number, z: number) => kit.hang ? kit.hang.at(x, z).d < 0 : false;
    them(new Tham(lamLa(), laMat({ roughness: 0.85 }, null, xa, 0), Math.round(n * (cao ? 0.3 : 0.22)), W, 83, (x, z, i, c) => {
      const t = tan(x, z), u = ((i * 61) % 100) / 100; if (t <= 0) return null; const lat = kit.paved(x, z, 0); if (lat === 'rice' || lat === 'riceripe' || lat === 'salt') return null; const quet = lat && lat !== 'dirt' && lat !== 'grass' ? 0.3 : kit.xen > 0 && Math.hypot(x, z) < kit.xen ? 0.55 : 1; // sân lát và khuôn viên có người quét
      if (u > (0.25 + t * 1.3) * quet || kit.wall(x, z, 0.1)) return null; const y = built.height(x, z); if ((kit.water !== 'none' && y < -0.4) || !phang(x, z, y)) return null; const k = 0.8 + ((i * 29) % 100) / 220; c.setRGB(k, k * (0.92 + ((i * 17) % 10) / 60), k); return { s: 0.8 + ((i * 37) % 100) / 140, y: y + 0.01 };
    }));
    if (!pho) them(new Tham(numSoi(), laMat({ roughness: 0.92, side: THREE.FrontSide }, null, xa, 0), Math.round(n * 0.09), W, 97, (x, z, i, c) => {
      const u = ((i * 61) % 100) / 100, y = built.height(x, z), lat = kit.paved(x, z, 0.25), dat = lat === 'dirt', me = kit.water !== 'none' ? Math.max(0, 1 - Math.abs(y + 0.35) / 0.4) : 0, doc = Math.min(1, Math.hypot(built.height(x + 1, z) - y, built.height(x, z + 1) - y) * 1.6), da = kit.biome === 'rock' || kit.biome === 'dry' ? 0.35 : 0.04, h = trong(x, z) ? 0.7 : 0;
      if (u > Math.max(dat ? 0.75 : 0, me * 0.95, doc * 0.5, da, h) || (lat && !dat && !h) || kit.wall(x, z, 0.1) || y < -0.75 && kit.water !== 'none') return null; const k = 0.13 + ((i * 53) % 100) / 700; c.setRGB(k, k * 0.96, k * 0.88); return { s: 0.7 + ((i * 37) % 100) / 70, y };
    }));
  }
  update(x: number, z: number) { for (const t of this.l) t.update(x, z); }
  dispose() { for (const t of this.l) t.dispose(); }
}
/** Cỏ non ở bãi cỏ trồng trên đất đỏ, đất cát. */
const NON = new THREE.Color(0.13, 0.19, 0.04);
const VANG = new THREE.Color(0.3, 0.235, 0.07);
const hoaMat = () => {
  const m = laMat({ roughness: 0.7 }, null, [20, 28], 0.5), cu = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { cu.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <color_vertex>', 'vColor=vec4(color.rgb*mix(instanceColor.rgb,vec3(1.),uv.x),1.);'); }; m.customProgramCacheKey = () => 'thamhoa'; return m;
};
