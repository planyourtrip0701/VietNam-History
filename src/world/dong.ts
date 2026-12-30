import * as THREE from 'three';
import { Kit, type Cua } from '../kit/kit.ts';
import * as D from '../kit/detail.ts';
import type { Quality } from './site.ts';
import { buckets, puffTex, wind, type HeightFn } from './realize.ts';

/** Hướng gió chung của lá rơi, khói và đèn lồng. */
const GIO: [number, number] = [0.86, 0.5];
const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------------------------ cửa
/** Khổ cánh cửa mẫu; cánh thật được co giãn từ khổ này. Bản lề ở x = 0, cánh vươn về +x. */
const CW = 1, CH = 2.4;
const CANH: Record<Cua['kieu'], (k: Kit) => void> = {
  // Cửa bức bàn: khung, ô dưới bưng ván chạm hình thoi, ô trên con tiện
  ban: (k) => {
    k.box('wood', 0xffffff, CW - 0.01, CH, 0.05, CW / 2, 0, 0);
    for (const z of [0.035, -0.035]) { D.frame(k, 'wood', 0xc8c0b8, CW * 0.94, CH, CW / 2, 0, z, 0.09, 0.04); for (const y of [0.16, 0.98, 1.16]) k.box('wood', 0xc8c0b8, CW * 0.86, 0.09, 0.04, CW / 2, y, z); k.box('wood', 0x706860, CW * 0.72, 0.98, 0.02, CW / 2, 1.28, z * 0.9); for (let i = 0; i < 7; i++) k.box('wood', 0xe8dfd4, 0.035, 0.98, 0.05, CW * (0.2 + i * 0.1), 1.28, z); k.box('wood', 0xe8dfd4, CW * 0.7, 0.04, 0.05, CW / 2, 1.76, z); k.box('wood', 0xe0d6ca, 0.4, 0.4, 0.03, CW / 2, 0.41, z, { rz: 45 }); k.box('wood', 0xb8aea2, 0.2, 0.2, 0.04, CW / 2, 0.51, z, { rz: 45 }); k.cyl('metal', 0xc8a860, 0.045, 0.045, 0.05, CW * 0.9, 1.07, z, 10, { rx: 90 }); }
  },
  // Cửa ván ghép then ngang của nhà ở nông thôn
  van: (k) => { for (let i = 0; i < 5; i++) k.box('wood', i % 2 ? 0xffffff : 0xe2dad2, 0.192, CH, 0.04, 0.1 + i * 0.2, 0, 0); for (const z of [0.035, -0.035]) { for (const y of [0.35, 1.9]) k.box('wood', 0xb8aca0, CW * 0.96, 0.12, 0.04, CW / 2, y, z); k.beam('wood', 0xb8aca0, [0.08, 0.45, z], [CW - 0.08, 1.92, z], 0.09, 0.035); k.cyl('metal', 0x4a4440, 0.04, 0.04, 0.04, CW * 0.88, 1.05, z, 8, { rx: 90 }); } },
  // Cửa pa-nô kính chia ô kiểu Đông Dương
  kinh: (k) => { D.frame(k, 'wood', 0xffffff, CW * 0.99, CH, CW / 2, 0, 0, 0.12, 0.06); k.box('wood', 0xf0e8e0, CW * 0.8, 0.8, 0.045, CW / 2, 0.08, 0); k.box('glass', 0x9fb4bc, CW * 0.8, 1.42, 0.012, CW / 2, 0.9, 0); for (const y of [0.86, 1.36, 1.83]) k.box('wood', 0xffffff, CW * 0.82, 0.05, 0.055, CW / 2, y, 0); k.box('wood', 0xffffff, 0.045, 1.44, 0.055, CW / 2, 0.9, 0); for (const z of [0.035, -0.035]) { D.frame(k, 'wood', 0xd8d0c8, CW * 0.6, 0.55, CW / 2, 0.2, z, 0.05, 0.025); k.cyl('gold', 0xc8a050, 0.028, 0.028, 0.12, CW * 0.92, 1.02, z * 1.6, 8, { rx: 0 }); } },
};
interface CuaSong { c: Cua; mo: number; muon: number; r: number }

// ------------------------------------------------------------------ lá
/** Loài cây rụng gì: [cao tán, bán kính tán, cỡ lá, độ dài/rộng, các màu]. */
const LA: Partial<Record<string, [number, number, number, number, number[]]>> = {
  round: [6.6, 2.8, 0.085, 1.7, [0xb8932e, 0x8f9a35, 0xa8662a, 0x6f8a34]], banyan: [8.6, 5, 0.1, 1.6, [0xc09a35, 0x8a8f3a, 0xa87032]], flame: [5.2, 3.4, 0.06, 1.2, [0xd8321c, 0xe8481f, 0xc82418]], peach: [2.8, 1.1, 0.045, 1.1, [0xf4a4bc, 0xfbc4d2, 0xee8aa8]],
  frangipani: [3.1, 1.6, 0.075, 1.3, [0xfdf8e8, 0xfbeec0, 0xf8f2e0]], bamboo: [6.8, 1.4, 0.075, 4.2, [0xc8b45a, 0x9fa84a, 0xb09a48]], melaleuca: [7, 1.4, 0.06, 3, [0xb8a458, 0x8c9a48]], mangrove: [5, 1.4, 0.07, 1.8, [0xc4a23c, 0x94a040]],
};
const SO_LA = { low: 60, medium: 150, high: 240, ultra: 300 }, TAM = 42, ROI = 0.95, DAT = 0.38;
/** Quãng lá bị gió đưa sau `s` giây rơi; shader dùng đúng công thức này. */
const dua = (s: number, h: number): [number, number] => [GIO[0] * s * DAT + Math.sin(s * 2.1 + h * 40) * 0.42, GIO[1] * s * DAT + Math.cos(s * 1.7 + h * 23) * 0.34];

export interface NguoiQua { x: number; y: number; z: number }
/** Mọi thứ cử động nhẹ trong cảnh: cửa mở khi có người tới, lá rụng, khói nhang, đèn lồng và đom đóm. */
export class Dong {
  group = new THREE.Group(); /** Cửa vừa được nhân vật đẩy mở. */ onCua: (c: Cua) => void = () => {};
  private kit: Kit; private height: HeightFn; private own: { dispose(): void }[] = []; private cua: CuaSong[] = []; private cm = new Map<Cua['kieu'], { ms: THREE.InstancedMesh[]; l: CuaSong[] }>();
  private la: THREE.InstancedMesh | null = null; private aA!: THREE.InstancedBufferAttribute; private aB!: THREE.InstancedBufferAttribute; private o = new THREE.Vector2(1e9, 1e9);
  private den: THREE.InstancedMesh[] = []; private dom: THREE.Points | null = null; private khoi: THREE.ShaderMaterial | null = null;
  constructor(kit: Kit, height: HeightFn, q: Quality) {
    this.kit = kit; this.height = height; this.dungCua(); this.dungDen(); this.dungKhoi(); if (!kit.cave && kit.plants.some((p) => LA[p.kind])) { this.dungLa(SO_LA[q]); if (kit.biome !== 'city') this.dungDom(q === 'low' ? 24 : 60); }
  }
  /** Gom khối của kit phụ thành các InstancedMesh, mỗi vật liệu một lệnh vẽ. */
  private nhan(k: Kit, n: number, bong: boolean) {
    const g = buckets(k.buckets), out: THREE.InstancedMesh[] = []; g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const i = new THREE.InstancedMesh(m.geometry, m.material, n); i.castShadow = bong; i.receiveShadow = true; this.own.push(m.geometry, i); out.push(i); this.group.add(i); }); return out;
  }
  private dungCua() {
    for (const c of this.kit.cuas) { const e = c.m.elements, s = Math.hypot(e[0], e[1], e[2]), q: CuaSong = { c, mo: 0, muon: 0, r: Math.max(2.7, c.w * s * 0.5 + 1.5) }; this.cua.push(q); const b = this.cm.get(c.kieu); if (b) b.l.push(q); else this.cm.set(c.kieu, { ms: [], l: [q] }); }
    const mau = new THREE.Color();
    for (const [kieu, b] of this.cm) { const k = new Kit('canh-' + kieu); CANH[kieu](k); b.ms = this.nhan(k, b.l.length * 2, true); for (const m of b.ms) { const son = (m.material as THREE.MeshStandardMaterial).metalness === 0; b.l.forEach((q, i) => { for (const j of [0, 1]) m.setColorAt(i * 2 + j, son ? mau.set(q.c.mau) : mau.set(0xffffff)); }); } b.l.forEach((_, i) => this.datCanh(b, i)); for (const m of b.ms) { m.computeBoundingSphere(); if (m.boundingSphere) m.boundingSphere.radius += 3; } }
  }
  private datCanh(b: { ms: THREE.InstancedMesh[]; l: CuaSong[] }, i: number) {
    const q = b.l[i], c = q.c, t = q.mo * q.mo * (3 - 2 * q.mo), a = t * 1.48;
    for (const j of [0, 1]) { M4.makeRotationY(j ? Math.PI - a : a).scale(V.set((c.w / 2 - 0.012) / CW, c.h / CH, 1)).setPosition(j ? c.w / 2 : -c.w / 2, 0, 0).premultiply(c.m); for (const m of b.ms) { m.setMatrixAt(i * 2 + j, M4); m.instanceMatrix.needsUpdate = true; } }
  }
  private dungDen() {
    const l = this.kit.dens; if (!l.length) return; const k = new Kit('den'); k.phu = true;
    k.cyl('wood', 0x3a2a20, 0.01, 0.01, 0.3, 0, -0.3, 0, 4); k.lathe('glow', 0xffffff, [[0.09, -0.86], [0.24, -0.72], [0.28, -0.58], [0.24, -0.44], [0.09, -0.3]], 14); for (const y of [-0.32, -0.9]) k.cyl('gold', 0xd9a02a, 0.1, 0.1, 0.05, 0, y, 0, 10); k.cyl('gold', 0xd9a02a, 0.02, 0.05, 0.25, 0, -1.14, 0, 6);
    for (const m of this.nhan(k, l.length, false)) { const glow = !!(m.material as THREE.MeshStandardMaterial).emissive?.r; l.forEach((d, i) => { m.setMatrixAt(i, d.m); m.setColorAt(i, C.set(glow ? d.mau : 0xffffff)); }); m.computeBoundingSphere(); this.den.push(m); }
  }
  private dungKhoi() {
    const l = this.kit.khois; if (!l.length || this.kit.cave) return; const N = 12, p: number[] = [], s: number[] = []; l.forEach(([x, y, z], i) => { for (let j = 0; j < N; j++) { p.push(x, y, z); s.push(j / N + hash(i, 3) * 0.08, hash(i, j)); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 2)); g.computeBoundingSphere(); g.boundingSphere!.radius += 4;
    const m = (this.khoi = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: wind, map: { value: puffTex() }, sang: { value: 1 }, cao: { value: 900 } },
      vertexShader: `attribute vec2 s;uniform float t,cao;varying float a;void main(){float u=fract(t*.16+s.x);vec3 p=position;p.y+=u*2.3;float k=u*u;p.x+=${GIO[0]}*k*.9+sin(t*.9+u*7.+s.y*6.)*.16*u;p.z+=${GIO[1]}*k*.9+cos(t*.7+u*6.+s.y*9.)*.16*u;a=smoothstep(0.,.12,u)*(1.-u)*(1.-u);vec4 q=viewMatrix*modelMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(170.,cao*(.1+.75*u)/max(.4,-q.z));a*=smoothstep(.5,2.,-q.z)*(1.-smoothstep(26.,44.,-q.z));}`,
      fragmentShader: `uniform sampler2D map;uniform float sang;varying float a;void main(){float k=texture2D(map,gl_PointCoord).a*a*.3;if(k<.004)discard;gl_FragColor=vec4(vec3(.82,.83,.86)*sang,k);\n#include <colorspace_fragment>\n}` }));
    const o = new THREE.Points(g, m); o.renderOrder = 3; this.group.add(o); this.own.push(g, m);
  }
  /** Lá, cánh hoa rụng từ những cây gần nhất: rơi chao, chạm đất, bị gió đẩy lết một đoạn rồi tan. Toàn bộ chuyển động nằm trong vertex shader. */
  private dungLa(n: number) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -1, 0.42, 0.16, -0.25, 0, 0, 0, -0.42, 0.16, -0.25, 0.34, 0.14, 0.42, -0.34, 0.14, 0.42, 0, 0, 1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: 7 }, () => [0, 1, 0]).flat(), 3)); g.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 3, 5, 2, 2, 6, 4, 2, 5, 6]);
    this.aA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.aB = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aA', this.aA); g.setAttribute('aB', this.aB);
    const m = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'la-roi';
    m.onBeforeCompile = (s) => { s.uniforms.uW = wind; s.vertexShader = `uniform float uW;attribute vec4 aA,aB;
mat3 laR;vec3 laP;float laS;
void laTinh(){float h=aA.w,H=max(.2,aA.y-aB.x),T=H/${ROI.toFixed(2)}+7.+h*6.,q=fract(uW/T+h*7.31)*T,L=H/${ROI.toFixed(2)},s=min(q,L),d=max(0.,q-L),bay=step(q,L);
 laP=vec3(aA.x+${GIO[0]}*s*${DAT}+sin(s*2.1+h*40.)*.42,aB.x+(L-s)*${ROI.toFixed(2)}+.025,aA.z+${GIO[1]}*s*${DAT}+cos(s*1.7+h*23.)*.34);
 float cuon=step(.45,fract(h*17.))*smoothstep(1.2,1.6,d)*(1.-smoothstep(3.2,3.8,d)),lx=1.7*step(.45,fract(h*17.))*smoothstep(1.2,3.8,d);laP.xz+=vec2(${GIO[0]},${GIO[1]})*lx;laP.y+=abs(sin(d*5.+h*9.))*.13*cuon;
 float gan=smoothstep(0.,.9,L-q),a=mix(0.,sin(q*2.6+h*20.)*1.1,gan)+cuon*d*4.,b=mix(0.,cos(q*2.1+h*31.)*.9,gan),y=h*90.+min(q,L)*1.6*(h-.5)*3.;
 float ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cy=cos(y),sy=sin(y);laR=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(1.,0.,0.,0.,ca,sa,0.,-sa,ca)*mat3(cb,sb,0.,-sb,cb,0.,0.,0.,1.);laS=aB.y*smoothstep(0.,.5,q)*(1.-smoothstep(T-1.2,T,q));}
` + s.vertexShader.replace('#include <beginnormal_vertex>', 'laTinh();vec3 objectNormal=laR*normal;').replace('#include <begin_vertex>', 'vec3 transformed=laP+laR*(position*vec3(1.,1.,aB.z)*laS);'); };
    const o = (this.la = new THREE.InstancedMesh(g, m, n)), I = new THREE.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, I); o.setColorAt(0, new THREE.Color(1, 1, 1)); o.frustumCulled = false; o.receiveShadow = true; this.group.add(o); this.own.push(g, m, o);
  }
  /** Chia lá cho các cây quanh nhân vật. Quỹ đạo chỉ phụ thuộc cây và số thứ tự nên lá đang bay không nhảy chỗ khi danh sách đổi. */
  private chiaLa(x: number, z: number) {
    const o = this.la!; if (Math.hypot(x - this.o.x, z - this.o.y) < 5) return; this.o.set(x, z);
    const near: { i: number; d: number }[] = []; this.kit.plants.forEach((p, i) => { if (!LA[p.kind]) return; const d = Math.hypot(p.x - x, p.z - z); if (d < TAM) near.push({ i, d }); }); near.sort((a, b) => a.d - b.d); const cay = near.slice(0, 40); let n = 0; const nuoc = this.kit.water !== 'none';
    for (let k = 0; n < o.count && cay.length && k < 12; k++) for (const { i } of cay) {
      if (n >= o.count) break; const p = this.kit.plants[i], [cao, r, co, dai, ms] = LA[p.kind]!, h = hash(i * 1.37, k + 0.5), a = hash(i, k + 7) * 6.283, d = Math.sqrt(hash(i, k + 19)) * r * p.s, y = p.y + cao * p.s * (0.75 + hash(i, k + 31) * 0.3), bx = p.x + Math.sin(a) * d, bz = p.z + Math.cos(a) * d; let g = p.y, L = [0, 0];
      for (let e = 0; e < 2; e++) { L = dua(Math.max(0.2, y - g) / ROI, h); g = this.height(bx + L[0], bz + L[1]); } if (nuoc) g = Math.max(g, -0.58); if (y - g < 0.8 || this.kit.roomAt(bx + L[0], g + 0.6, bz + L[1])) continue;
      this.aA.setXYZW(n, bx, y, bz, h); this.aB.setXYZW(n, g, co * (0.8 + h * 0.5), dai, 0); o.setColorAt(n, C.set(ms[Math.floor(hash(i, k + 43) * ms.length)])); n++;
    }
    for (let i = n; i < o.count; i++) this.aB.setXYZW(i, 0, 0, 1, 0); this.aA.needsUpdate = this.aB.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true;
  }
  /** Đom đóm chỉ thấy ban đêm ở nơi có cây cỏ. */
  private dungDom(n: number) {
    const p: number[] = []; for (let i = 0; i < n; i++) p.push(hash(i, 1), hash(i, 2), hash(i, 3)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('nen', new THREE.Float32BufferAttribute(new Float32Array(n), 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: wind, o: { value: new THREE.Vector2() }, map: { value: puffTex() } },
      vertexShader: `attribute float nen;uniform float t;uniform vec2 o;varying float a;void main(){vec3 s=position;vec2 q=s.xz*44.;q=q+floor((o-q)/44.+.5)*44.;vec3 p=vec3(q.x+sin(t*.31+s.y*40.)*1.3,nen+.5+s.y*1.7+sin(t*.8+s.x*30.)*.25,q.y+cos(t*.27+s.x*50.)*1.3);a=pow(max(0.,sin(t*(1.1+s.y)+s.z*60.)),3.);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(90./max(.5,-v.z),2.5,26.);}`,
      fragmentShader: `uniform sampler2D map;varying float a;void main(){float k=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(vec3(.78,1.,.3)*k*k*a*1.5,1.);}` });
    const o = (this.dom = new THREE.Points(g, m)); o.frustumCulled = false; o.visible = false; this.group.add(o); this.own.push(g, m);
  }
  update(dt: number, t: number, b: NguoiQua, npcs: NguoiQua[], dem: boolean) {
    // Cửa: nhân vật hay khách lại gần thì mở, đi xa thì khép
    for (const f of this.cm.values()) f.l.forEach((q, i) => {
      const c = q.c, dy = b.y < c.y ? (c.y - b.y) * 2 : b.y - c.y, d = Math.hypot(b.x - c.x, b.z - c.z); if (d > 70 && q.mo === 0) return; const gan = d < q.r && dy < 2.6, giu = d < q.r + 2.6 && dy < 3.2; let muon = gan || (giu && q.muon) ? 1 : 0;
      if (!muon && d < 45) for (const n of npcs) if (Math.abs(n.y - c.y) < 2 && Math.abs(n.x - c.x) + Math.abs(n.z - c.z) < 3) { muon = 1; break; }
      if (muon && !q.muon && gan && q.mo < 0.25) this.onCua(c); q.muon = muon; if (q.mo === muon) return; q.mo = muon ? Math.min(1, q.mo + dt / 0.75) : Math.max(0, q.mo - dt / 1.5); this.datCanh(f, i);
    });
    // Đèn lồng đung đưa quanh móc treo
    if (this.den.length) { let doi = false; this.kit.dens.forEach((d, i) => { const e = d.m.elements; if (Math.abs(e[12] - b.x) + Math.abs(e[14] - b.z) > 48) return; doi = true; const g = 0.6 + 0.4 * Math.sin(t * 0.37 + e[12] * 0.1); M4.makeRotationFromEuler(E.set(Math.sin(t * 1.7 + e[12]) * 0.055 * g, Math.sin(t * 0.6 + e[14]) * 0.3, Math.sin(t * 1.43 + e[14] * 1.3) * 0.075 * g)).premultiply(d.m); for (const m of this.den) m.setMatrixAt(i, M4); }); if (doi) for (const m of this.den) m.instanceMatrix.needsUpdate = true; }
    if (this.la) this.chiaLa(b.x, b.z); if (this.khoi) this.khoi.uniforms.sang.value = dem ? 0.22 : 0.92;
    if (this.dom) { this.dom.visible = dem; if (dem) { const m = this.dom.material as THREE.ShaderMaterial, o = m.uniforms.o.value as THREE.Vector2; if (o.distanceTo(DO.set(b.x, b.z)) > 2 || o.lengthSq() === 0) { o.copy(DO); const p = this.dom.geometry.getAttribute('position'), n = this.dom.geometry.getAttribute('nen') as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const w = (u: number, v: number) => u * 44 + Math.floor((v - u * 44) / 44 + 0.5) * 44; n.setX(i, Math.max(this.height(w(p.getX(i), o.x), w(p.getZ(i), o.y)), -0.5)); } n.needsUpdate = true; } } }
  }
  /** Mức mở của cửa gần điểm (x, z) nhất, dùng khi kiểm tra. */
  mucMo(x: number, z: number) { let r = -1, d = 1e9; for (const q of this.cua) { const e = Math.hypot(q.c.x - x, q.c.z - z); if (e < d) { d = e; r = q.mo; } } return r; }
  dispose() { this.own.forEach((o) => o.dispose()); }
}
const M4 = new THREE.Matrix4(), V = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler(), DO = new THREE.Vector2();
