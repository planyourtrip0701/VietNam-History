import * as THREE from 'three';
import { rng } from '../core/random.ts';
import type { Kit } from '../kit/kit.ts';
import type { TimeOfDay } from './env.ts';
import { wind, type HeightFn } from './realize.ts';

/** Vật bay làm hoàn toàn trong shader: đàn cò, én lượn xa và bươm bướm quanh bụi hoa. Mỗi loại một lượt vẽ. */
const canh = (l: number[][], c: number[][]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l.flat(), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.flat(), 3)); g.computeVertexNormals(); return g; };
/** Chim nhìn xa: thân thoi, đuôi, hai cánh gập ở khuỷu. Trục Z là hướng bay, |x| là khoảng ra đầu cánh. */
function chim(co: boolean) {
  const p: number[][] = [], c: number[][] = [], T = co ? [0.86, 0.86, 0.82] : [0.03, 0.035, 0.05], D = co ? [0.62, 0.63, 0.62] : [0.02, 0.02, 0.03], f = (a: number[], b: number[], d: number[], m = T) => { p.push(a, b, d); c.push(m, m, m); };
  const L = co ? 0.34 : 0.16; for (const s of [-1, 1]) { f([0, 0.03, L], [s * 0.045, 0, 0], [0, 0.045, -L]); f([0, -0.05, 0], [s * 0.045, 0, 0], [0, 0.03, L], D); f([0, -0.05, 0], [0, 0.0, -L], [s * 0.045, 0, 0], D); f([0, 0.01, -L * 0.7], [s * 0.05, 0.01, -L * (co ? 1.35 : 2)], [0, 0.01, -L * 1.15]);
    const k = co ? [0.42, 0.78, 0.17, 0.06] : [0.2, 0.42, 0.07, -0.12]; f([0, 0.02, 0.11], [s * k[0], 0.03, 0.14], [0, 0.02, -0.12]); f([s * k[0], 0.03, 0.14], [s * k[0], 0.03, 0.14 - k[2] * 1.3], [0, 0.02, -0.12], D); f([s * k[0], 0.03, 0.14], [s * k[1], 0.03, k[3]], [s * k[0], 0.03, 0.14 - k[2] * 1.3]); }
  if (co) f([-0.012, -0.03, -L], [0.012, -0.03, -L], [0, -0.03, -L - 0.32], [0.05, 0.05, 0.05]); return canh(p, c);
}
export class Bay {
  group = new THREE.Group(); private den: THREE.Mesh[] = []; private buom: THREE.InstancedMesh | null = null; private bo: { dispose(): void }[] = [];
  constructor(kit: Kit, height: HeightFn, hoa: boolean) {
    const r = rng(kit.id.length * 77 + 13), pho = kit.biome === 'city', n = pho ? 14 : 22, co = !pho && (kit.water !== 'none' || kit.biome !== 'dry');
    // ---- một đàn bay vòng rộng, đội hình chữ V lỏng; én thì mỗi con một vòng riêng
    { const g = chim(co), m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }), a = new Float32Array(n * 4), y0 = Math.max(0, height(0, 0)); for (let i = 0; i < n; i++) { const e = Math.ceil(i / 2) * (i % 2 ? -1 : 1); a.set(co ? [e * 1.7 + (r() - 0.5) * 0.8, (r() - 0.5) * 1.6, -Math.abs(e) * 1.5 + (r() - 0.5) * 0.9, r()] : [(r() - 0.5) * 60, (r() - 0.5) * 16, (r() - 0.5) * 60, r()], i * 4); } g.setAttribute('vi', new THREE.InstancedBufferAttribute(a, 4));
      const quy = new THREE.Vector4(co ? 150 + r() * 60 : 55 + r() * 25, y0 + (co ? 46 + r() * 20 : 24 + r() * 8), co ? 9.5 : 11, r() * 6.283); m.onBeforeCompile = (s) => { s.uniforms.uW = wind; s.uniforms.quy = { value: quy }; s.vertexShader = `uniform float uW;uniform vec4 quy;attribute vec4 vi;\n` + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>', `
 float R=quy.x${co ? '' : '*(.55+.6*vi.w)'},w=quy.z/R,g=quy.w+uW*w${co ? '' : '*(vi.w>.5?1.:-1.)+vi.w*40.'},nghi=smoothstep(.25,.7,sin(uW*.5+vi.w*${co ? '1.5' : '9.'}));
 float d=sin(uW*${co ? '11.' : '26.'}+vi.w*6.3)*(1.-nghi*.93);vec3 transformed=position;float x=abs(position.x);transformed.y+=x*d*${co ? '.72' : '.8'}+max(0.,x-${co ? '.42' : '.2'})*cos(uW*${co ? '11.' : '26.'}+vi.w*6.3)*-.5*(1.-nghi)+x*x*.12;transformed.x*=1.-abs(d)*.12;transformed.y-=d*.05;
 ${co ? 'transformed*=1.15;transformed+=vi.xyz;' : ''}
 float hs=${co ? '1.' : '(vi.w>.5?1.:-1.)'};float cg=cos(g),sg=sin(g);vec3 T=vec3(cg*hs,0.,-sg*hs),X=vec3(sg,0.,cg);float bk=${co ? '-.12' : '-.5'};vec3 rx=normalize(X*hs*cos(bk)+vec3(0.,sin(bk)*hs,0.)),up=normalize(cross(T,rx));
 transformed=rx*transformed.x+up*transformed.y+T*transformed.z+X*R+vec3(0.,quy.y+sin(uW*.21+vi.w*${co ? '.6' : '20.'})*${co ? '5.' : '7.'}${co ? '' : '+vi.y'},0.)${co ? '' : '+vec3(vi.x,0.,vi.z)*.4'};`); }; m.customProgramCacheKey = () => 'chim' + co;
      const ig = new THREE.InstancedBufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) ig.setAttribute(k, v); ig.instanceCount = n; const o = new THREE.Mesh(ig, m); o.frustumCulled = false; this.group.add(o); this.den.push(o); this.bo.push(g, ig, m); }
    // ---- bươm bướm: chập chờn quanh vài bụi hoa gần nhân vật
    if (hoa) {
      const p: number[][] = [], c: number[][] = []; for (const s of [-1, 1]) { const W = [1, 1, 1], V = [0.12, 0.08, 0.06]; p.push([0, 0, 0.008], [s * 0.03, 0, 0.026], [s * 0.026, 0, 0.0], [0, 0, 0.004], [s * 0.026, 0, 0.0], [s * 0.017, 0, -0.022], [0, 0, 0.006], [s * 0.017, 0, -0.022], [0, 0, -0.008]); c.push(V, W, W, V, W, W, V, W, V); } const g = canh(p, c), m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 }), N = 14;
      m.onBeforeCompile = (s) => { s.uniforms.uW = wind; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;{float k=float(gl_InstanceID)*2.399,dau=smoothstep(.55,.8,sin(uW*.23+k*3.)),f=sin(uW*(13.+sin(k)*3.)+k)*mix(1.,.25,dau)+mix(.25,1.,dau)*.7,a=uW*(.35+.2*sin(k*5.))*(1.-0.)+k+sin(uW*.7+k)*1.4,x=position.x;transformed.x=x*cos(f*1.15);transformed.y+=abs(x)*sin(f*1.15);transformed*=1.35;
 float c1=cos(-a),s1=sin(-a);transformed.xz=mat2(c1,s1,-s1,c1)*transformed.xz;transformed+=vec3(cos(a)*1.1+sin(uW*.31+k)*1.6,.42+.28*sin(uW*1.1+k*2.)+.1*sin(uW*3.7+k)-.2*dau,-sin(a)*1.1+cos(uW*.27+k*1.7)*1.6);}`); }; m.customProgramCacheKey = () => 'buom'; const b = (this.buom = new THREE.InstancedMesh(g, m, N)), q = new THREE.Matrix4(), cl = new THREE.Color(); for (let i = 0; i < N; i++) { b.setMatrixAt(i, q.makeTranslation(0, -99, 0)); b.setColorAt(i, cl.set([0xf4f2e4, 0xf2d23a, 0xe87a28, 0x5a9ad8][i % 4])); } b.frustumCulled = false; this.group.add(b); this.bo.push(g, m, b);
    }
  }
  private x = 1e9; private z = 1e9; private i = 0;
  /** `cho` cho biết chỗ có cỏ; bướm ở quá xa được đưa về bãi cỏ gần. */
  update(x: number, z: number, time: TimeOfDay, mua: boolean, height: HeightFn, cho: (x: number, z: number) => boolean) {
    const ngay = time !== 'night' && !mua; for (const o of this.den) o.visible = ngay; const b = this.buom; if (!b) return; b.visible = ngay; if (!ngay || Math.hypot(x - this.x, z - this.z) < 9) return; this.x = x; this.z = z; const q = new THREE.Matrix4();
    for (let i = 0; i < b.count; i++) { b.getMatrixAt(i, q); if (Math.hypot(q.elements[12] - x, q.elements[14] - z) < 17 && q.elements[13] > -50) continue; q.makeTranslation(0, -99, 0); for (let k = 0; k < 8; k++) { const a = this.i++ * 2.399, d = 3 + ((this.i * 7) % 11), px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (cho(px, pz)) { q.makeTranslation(px, height(px, pz), pz); break; } } b.setMatrixAt(i, q); } b.instanceMatrix.needsUpdate = true;
  }
  dispose() { for (const o of this.bo) o.dispose(); }
}
