import * as THREE from 'three';
import type { Kit, Plant, PlantI } from '../kit/kit.ts';
import { fbm, rng } from '../core/random.ts';
import { CANH, chonDang } from '../kit/moi-truong.ts';
import { plantGeo, type PlantGeo } from './plants.ts';
import { tex } from './pbr.ts';
import { wind, type Backdrop, type HeightFn } from './realize.ts';

const windy = (m: THREE.MeshStandardMaterial, amt: number, leaf: boolean) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.uW = wind; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec4 wp=instanceMatrix*vec4(position,1.);float ph=wp.x*.35+wp.z*.27;float q=max(position.y,0.)*${amt.toFixed(3)};transformed.x+=(sin(uW*1.5+ph)+.45*sin(uW*3.7+ph*2.3+position.y))*q;transformed.z+=cos(uW*1.25+ph)*q*.7;${leaf && amt < 0.05 ? 'transformed+=normal*sin(uW*(4.2+fract(ph)*1.6)+dot(position,vec3(6.1,3.7,5.3)))*(.012+.02*max(0.,sin(uW*.8+ph)));/* từng cành lá rung nhẹ, mạnh lên theo đợt gió */' : ''}
 #endif`);
    // Ảnh thu nhỏ làm lá thưa dần, bù lại độ đục theo mức mip. Pháp tuyến tán lá không lật theo mặt thẻ; ánh sáng xuyên qua lá khi nhìn ngược nắng.
    if (leaf && m.map) s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '{vec2 tl=vMapUv*vec2(2048.,1024.);float ml=max(0.,.5*log2(max(dot(dFdx(tl),dFdx(tl)),dot(dFdy(tl),dFdy(tl)))));diffuseColor.a*=1.+min(ml,4.)*.16;}\n#include <alphatest_fragment>');
    if (leaf) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;{float tY=(vec4(normal,0.)*viewMatrix).y,lum=dot(diffuseColor.rgb,vec3(.33));/* đáy và lòng tán tối, ngọn sáng ngả vàng; mỗi lá nghiêng một chút theo vân ảnh */diffuseColor.rgb*=mix(vec3(.52,.6,.62),vec3(1.12,1.1,.92),smoothstep(-.7,.8,tY));vec2 gd=vec2(dFdx(lum),dFdy(lum));normal=normalize(normal+vec3(clamp(gd*14.,-.45,.45),0.));}').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 #if NUM_DIR_LIGHTS > 0
 {float bk=max(0.,dot(-directionalLights[0].direction,geometryViewDir));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.1,1.15,.5)*directionalLights[0].color*(pow(bk,2.5)*.4+.05);}
 #endif`);
  }; m.customProgramCacheKey = () => `gio${amt}${leaf}`; return m;
};
const mats: Record<string, THREE.MeshStandardMaterial> = {};
const leafMat = (t: PlantGeo['tex'], small: boolean) => (mats[t + small] ??= windy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: t === 'none' ? 0.6 : 0.84, side: THREE.DoubleSide, map: t === 'none' ? null : tex('leaf_spray.webp', true, false), color: t === 'none' ? 0xffffff : new THREE.Color(2.7, 2.7, 2.7), alphaTest: t === 'none' ? 0 : 0.4 }), small ? 0.06 : 0.011, t !== 'none' || !small));
const barkMat = (b = 'bark') => (mats['b' + b] ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, map: tex(b + '_c.jpg'), normalMap: b.startsWith('tree') ? tex(b + '_n.jpg', false) : null, color: b.startsWith('tree') ? 0xffffff : new THREE.Color(1.5, 1.5, 1.5) }));
const SMALL = new Set<Plant>(['rice', 'reed', 'hedge', 'tea', 'buckwheat', 'lotus']), THIN = new Set<Plant>([...SMALL, 'bush']);
const geos = new Map<string, PlantGeo>(); const geo = (key: string) => { let g = geos.get(key); if (!g) { const [k, d, h, r, p] = key.split(':'); g = plantGeo(k as Plant, d, +(h ?? 0), +(r ?? 0), !p); geos.set(key, g); } return g; };
/** Dáng của từng cây trong môi trường của cảnh: cố định theo số ngẫu nhiên của cây, cây trong khuôn viên theo dáng cây được chăm. */
const khoa = (kit: Kit, p: PlantI): string => {
  if (p.kind !== 'round' && p.kind !== 'bush') return p.kind; const u = (p.tint * 97.31) % 1, h = Math.floor(((p.tint * 41.7) % 1) * 2), c = CANH[kit.moiTruong], trong = kit.xen > 0 && c !== CANH['do-thi'] && Math.hypot(p.x, p.z) < kit.xen;
  if (p.kind === 'bush') { let b = chonDang(trong ? CANH['khuon-vien'].bui : c.bui, u); if (b === 'quyet' && p.s > 1.25) b = 'vom'; /* dương xỉ không cao quá đầu người */ return `bush:${b}:0`; }
  const d = p.dang ?? chonDang(trong ? CANH['khuon-vien'].dang : c.dang, u); return d === 'cothu' ? 'round:cothu' : `round:${d}:${h}:${c.reu}`;
};

interface Group { xa: THREE.InstancedMesh[]; near: THREE.InstancedMesh[]; far: THREE.InstancedMesh[]; back: THREE.InstancedMesh[]; m: Float32Array; c: Float32Array; p: Float32Array; n: number; lod: number; cut: number; small: boolean }
/** Bản cho cây ngoài 58 m: giữ một nửa số thẻ lá, phóng to thẻ còn lại để tán đầy như cũ. */
export function thinCards(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const I = g.index, P = g.getAttribute('position'); if (!I || I.count % 6 || P.count !== (I.count / 6) * 4) return g; const n = P.count / 4, keep = Math.ceil(n / 2), o = new THREE.BufferGeometry(), ix: number[] = [];
  for (const [name, a] of Object.entries(g.attributes)) { const s = a.itemSize, out = new Float32Array(keep * 4 * s); for (let i = 0; i < keep; i++) for (let v = 0; v < 4; v++) for (let j = 0; j < s; j++) { let x = a.getComponent(i * 8 + v, j); if (name === 'position') { let c = 0; for (let e = 0; e < 4; e++) c += a.getComponent(i * 8 + e, j) / 4; x = c + (x - c) * 1.4; } out[(i * 4 + v) * s + j] = x; } o.setAttribute(name, new THREE.BufferAttribute(out, s)); }
  for (let i = 0; i < keep; i++) for (let e = 0; e < 6; e++) ix.push(I.getX(i * 12 + e) - i * 8 + i * 4); o.setIndex(ix); return o;
}
/** Thân cây nhìn từ ngoài 130 m: một ống sáu cạnh theo đúng bề rộng gốc và chiều cao thân. */
function thanGon(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const P = g.getAttribute('position'), C = g.getAttribute('color'); let top = 0; for (let i = 0; i < P.count; i++) top = Math.max(top, P.getY(i)); const H = top * 0.62, mid: number[] = [], goc: number[] = [], c = [0, 0, 0]; let cx = 0, cz = 0;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), r = Math.hypot(P.getX(i), P.getZ(i)); if (y > top * 0.1 && y < top * 0.22) goc.push(r); if (y > H * 0.8 && y < H * 1.1) { mid.push(r); cx += P.getX(i); cz += P.getZ(i); } if (C) for (let j = 0; j < 3; j++) c[j] += C.getComponent(i, j) / P.count; } const tv = (l: number[]) => l.sort((a, b) => a - b)[l.length >> 1] ?? 0.12; const n = mid.length || 1, o = new THREE.CylinderGeometry(Math.min(0.5, tv(mid) * 0.45 + 0.02), Math.min(0.9, tv(goc)), H, 6, 1, true); o.translate(0, H / 2, 0); const p = o.getAttribute('position'); for (let i = 0; i < p.count; i++) if (p.getY(i) > H / 2) p.setXYZ(i, p.getX(i) + (cx / n) * 0.6, p.getY(i), p.getZ(i) + (cz / n) * 0.6);
  const col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) col.set(C ? c : [1, 1, 1], i * 3); o.setAttribute('color', new THREE.BufferAttribute(col, 3)); return o;
}
/**
 * Toàn bộ cây của cảnh. Mỗi khung hình chỉ vẽ cây trong tầm nhìn, cây xa dùng bản nhẹ,
 * nên số tam giác gần như không đổi dù cảnh có bao nhiêu cây và quay theo hướng nào.
 */
export class PlantField {
  group = new THREE.Group(); private gs: Group[] = []; private f = new THREE.Frustum(); private pm = new THREE.Matrix4(); private s = new THREE.Sphere(); private last = new THREE.Matrix4(); private fresh = true;
  constructor(kit: Kit, density: number, height: HeightFn, bd: Backdrop | null, cong3d = true) {
    const by = new Map<string, PlantI[]>(), mt = CANH[kit.moiTruong], all = density < 1 ? kit.plants.filter((p, i) => !THIN.has(p.kind) || i % 10 < density * 10) : [...kit.plants]; if (kit.vung) all.push(...kit.vung.cay(height, density)); if (kit.backdrop && !kit.cave) all.push(...this.forest(kit, density, height, bd));
    // Cây rải tự động không mọc chắn trước chân thác.
    if (kit.falls.length) {
      const chan = kit.falls.map((f) => { const v = new THREE.Vector3(...(f.tam ? f.tam(0.5, 1) : [0, 0, 0] as const)).applyMatrix4(f.m); return { x: v.x, y: v.y, z: v.z, r: f.w / 2 + 7 }; });
      for (let i = all.length - 1; i >= 0; i--) { const p = all[i]; if (p.kind !== 'bush' && !SMALL.has(p.kind) && chan.some((c) => Math.abs(p.y - c.y) < 3 && Math.hypot(p.x - c.x, p.z - c.z) < c.r)) all.splice(i, 1); }
    }
    // Bụi lớn bám vách núi ở gần thật ra là cây gỗ nhỏ: dựng bằng cây có thân cành thu nhỏ, không phóng to lá của bụi thấp.
    for (const [i, p] of all.entries()) if (p.kind === 'bush' && p.s > 1.5 && p.s < 3 && Math.hypot(p.x, p.z) < 260 && (p.tint * 61.7) % 1 < 0.62) all[i] = { ...p, kind: 'round', dang: 'nui', s: p.s * 0.3, y: p.y - p.s * 0.35 };
    for (const p of all) { const q = khoa(kit, p), k = cong3d || p.kind !== 'round' || q.endsWith('cothu') ? q : q + ':p', l = by.get(k); if (l) l.push(p); else by.set(k, [p]); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    for (const [key, list] of by) {
      const kind = key.split(':')[0] as Plant, g = geo(key), xanh = kind === 'round' || kind === 'bush' || kind === 'pine', small = SMALL.has(kind), n = list.length, m = new Float32Array(n * 16), cl = new Float32Array(n * 3), p = new Float32Array(n * 5), ref = g.leaf ?? g.trunk!; ref.computeBoundingSphere(); const R = Math.max(ref.boundingSphere!.radius, g.trunk ? (g.trunk.computeBoundingSphere(), g.trunk.boundingSphere!.radius) : 0);
      list.forEach((v, i) => { const s = v.s; m4.compose(new THREE.Vector3(v.x, v.y, v.z), q.setFromAxisAngle(up, v.r), new THREE.Vector3(s, s * (0.93 + ((v.tint * 13) % 1) * 0.16), s)); m.set(m4.elements, i * 16); const k = 0.8 + ((v.tint * 7) % 1) * 0.36; if (xanh) { /* màu đổi theo mảng rộng của đất cộng khác biệt riêng từng cây */ const w = (fbm(v.x * 0.018, 5, v.z * 0.018, 2) + (v.tint - 0.5) * 0.9) * mt.lech; c.setRGB(k * mt.mau[0] * (1 + w), k * mt.mau[1] * (1 + w * 0.25), k * mt.mau[2] * (1 - w * 0.6)); } else c.setRGB(k * (1 + (v.tint - 0.5) * 0.22), k, k * (1 - (v.tint - 0.5) * 0.2)); cl.set([c.r, c.g, c.b], i * 3); p.set([v.x, v.y + ref.boundingSphere!.center.y * s, v.z, R * s, s], i * 5); });
      const mk = (e: THREE.BufferGeometry, mat: THREE.Material, tint: boolean, shadow: boolean) => { const o = new THREE.InstancedMesh(e, mat, n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (tint) { o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); o.instanceColor.setUsage(THREE.DynamicDrawUsage); } o.castShadow = shadow; o.receiveShadow = true; o.frustumCulled = false; o.count = 0; this.group.add(o); return o; };
      const near: THREE.InstancedMesh[] = [], far: THREE.InstancedMesh[] = [], back: THREE.InstancedMesh[] = [], xa: THREE.InstancedMesh[] = [], lm = leafMat(g.tex, small), sh = !small || kind === 'tea'; if (g.trunk) near.push(mk(g.trunk, barkMat(g.bark), false, true)); if (g.leaf) near.push(mk(g.leaf, lm, true, sh)); const nhe = !small && g.leaf && !g.farLeaf ? thinCards(g.leaf) : null; if (nhe && nhe !== g.leaf) g.farLeaf = nhe; const lod = kind === 'bush' ? 22 : kind === 'round' ? 24 /* cành lá cong nhiều tam giác, chỉ dùng thật gần */ : g.farLeaf || g.farTrunk ? 34 : 1e9;
      if (lod < 1e9) { if (g.trunk) far.push(mk(g.farTrunk ?? g.trunk, barkMat(g.bark), false, false)); if (g.leaf) far.push(mk(g.farLeaf ?? g.leaf, lm, true, true)); }
      if (!small && kind !== 'bush') { if (g.trunk) back.push(mk(g.farTrunk ?? g.trunk, barkMat(g.bark), false, false)); if (g.leaf) back.push(mk(thinCards(g.farLeaf ?? g.leaf), lm, true, false)); if (kit.vung) { if (g.trunk) xa.push(mk(thanGon(g.farTrunk ?? g.trunk), barkMat(g.bark), false, false)); if (g.leaf) xa.push(mk(thinCards(thinCards(g.farLeaf ?? g.leaf)), lm, true, false)); } }
      this.gs.push({ xa, near, far, back, m, c: cl, p, n, lod, cut: small ? (kind === 'rice' || kind === 'reed' ? 75 : 95) : kind === 'bush' ? 420 : 1e9, small });
    }
  }
  /** Rừng và cây xanh trên phần địa hình thật ở xa. */
  private forest(kit: Kit, density: number, height: HeightFn, bd: Backdrop | null): PlantI[] {
    const r = rng(kit.id.length * 911 + 5), o: PlantI[] = [], hilly = !!bd && bd.elev > 200, n = Math.round((kit.biome === 'city' ? 260 : kit.biome === 'sand' || kit.biome === 'dry' ? 220 : hilly ? 900 : 520) * (0.4 + 0.6 * density)), sea = kit.water !== 'none', kind: Plant = 'bush';
    for (let i = 0; i < n * 3 && o.length < n; i++) { const a = r() * 6.283, d = kit.vung ? 470 + 950 * r() ** 0.9 : 172 + 520 * r() ** 0.9, x = Math.sin(a) * d, z = Math.cos(a) * d, h = height(x, z); if (sea && h < 0.4) continue; if (fbm(x * 0.012, 8, z * 0.012, 3) < -0.12 && !hilly) continue; const s = 3 + r() * 4 + d * 0.006; o.push({ kind, x, y: h - s * 0.12, z, s, r: r() * 6.28, tint: r() }); }
    return o;
  }
  /** Bày mọi cây trong bán kính `R` bằng bản nhẹ để vẽ bóng tầm xa; gọi lại với null để trở về cách vẽ thường. */
  bong(x: number | null, z = 0, R = 0) {
    this.fresh = true; for (const g of this.gs) { if (g.small) continue; const l = g.xa.length ? g.xa : g.back.length ? g.back : g.far.length ? g.far : g.near; if (l !== g.near) for (const o of l) o.castShadow = x !== null; if (x === null) continue; let k = 0; for (let i = 0; i < g.n; i++) { if (Math.hypot(g.p[i * 5] - x, g.p[i * 5 + 2] - z) > R) continue; for (const o of l) { const A = o.instanceMatrix.array; for (let j = 0; j < 16; j++) A[k * 16 + j] = g.m[i * 16 + j]; } k++; } for (const o of [...g.near, ...g.far, ...g.back, ...g.xa]) o.visible = false; for (const o of l) { o.count = k; o.visible = k > 0; o.instanceMatrix.clearUpdateRanges(); o.instanceMatrix.needsUpdate = true; } }
  }
  update(cam: THREE.Camera, bx: number, bz: number) {
    this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const a = this.pm.elements, b = this.last.elements; let d = 0; for (let i = 0; i < 16; i++) d += Math.abs(a[i] - b[i]); if (d < 0.02 && !this.fresh) return; this.fresh = false; this.last.copy(this.pm); this.f.setFromProjectionMatrix(this.pm);
    const cx = cam.position.x, cz = cam.position.z;
    for (const g of this.gs) {
      let nn = 0, nf = 0, nb = 0, nx = 0; const put = (l: THREE.InstancedMesh[], i: number, k: number) => { for (const o of l) { const A = o.instanceMatrix.array, s = i * 16, t = k * 16; for (let j = 0; j < 16; j++) A[t + j] = g.m[s + j]; const C = o.instanceColor; if (C) { C.array[k * 3] = g.c[i * 3]; C.array[k * 3 + 1] = g.c[i * 3 + 1]; C.array[k * 3 + 2] = g.c[i * 3 + 2]; } } };
      for (let i = 0; i < g.n; i++) {
        const o = i * 5, x = g.p[o], z = g.p[o + 2], R = g.p[o + 3], dist = Math.hypot(x - cx, z - cz); if (dist > g.cut) continue;
        // Giữ cây quanh nhân vật dù ngoài khung hình để bóng không biến mất đột ngột.
        this.s.center.set(x, g.p[o + 1], z); this.s.radius = R * 1.15; if (!this.f.intersectsSphere(this.s) && (g.small || Math.hypot(x - bx, z - bz) > 26)) continue;
        const e = g.small ? dist : dist / Math.max(0.4, Math.min(1, R / 3.5)); /* cây nhỏ chiếm ít điểm ảnh nên chuyển sang bản nhẹ sớm hơn */ if (g.xa.length && e - R > 120) put(g.xa, i, nx++); else if (g.back.length && e - R > 58) put(g.back, i, nb++); else if (e - R * 0.5 > g.lod) put(g.far, i, nf++); else put(g.near, i, nn++);
      }
      const end = (l: THREE.InstancedMesh[], n: number) => { for (const o of l) { o.count = n; o.visible = n > 0; if (!n) continue; o.instanceMatrix.clearUpdateRanges(); o.instanceMatrix.addUpdateRange(0, n * 16); o.instanceMatrix.needsUpdate = true; if (o.instanceColor) { o.instanceColor.clearUpdateRanges(); o.instanceColor.addUpdateRange(0, n * 3); o.instanceColor.needsUpdate = true; } } }; end(g.near, nn); end(g.far, nf); end(g.back, nb); end(g.xa, nx);
    }
  }
  dispose() { for (const g of this.gs) for (const o of [...g.near, ...g.far, ...g.back, ...g.xa]) o.dispose(); }
}
