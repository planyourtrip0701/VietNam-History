import * as THREE from 'three';
import type { Fauna, Species } from '../kit/fauna.ts';
import type { HeightFn } from './realize.ts';
import type { Kit } from '../kit/kit.ts';
import { NOISE2 } from './pbr.ts';

interface Clip { o: number; n: number; d: number }
interface Raw { n: number; H: number; L: number; lo: number[]; hi: number[]; clips: Record<string, Clip>; I: string; U: string; V: string }
/** `vw`, `vr`: vận tốc (m/s) mà nhịp đi, nhịp chạy gốc thật sự đẩy thân tới; dùng để bàn chân không trượt trên đất. */
interface Model { vw: number; vr: number; geo: THREE.BufferGeometry; pos: THREE.DataTexture; nor: THREE.DataTexture; map: THREE.Texture; clips: Record<string, Clip>; H: number; L: number }
const u16 = (s: string) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Uint16Array(u.buffer); };
const cache = new Map<string, Promise<Model>>();
export const loadAnimal = (url: string, k: string) => { let p = cache.get(k); if (!p) { p = build(url, k); p.catch(() => cache.delete(k)); cache.set(k, p); } return p; };
async function build(url: string, k: string): Promise<Model> {
  const [d, map] = await Promise.all([fetch(`${url}${k}.json`).then((r) => { if (!r.ok) throw new Error(k); return r.json() as Promise<Raw>; }), new THREE.TextureLoader().loadAsync(`${url}${k}.webp`)]); map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 16;
  const n = d.n, I = u16(d.I), V0 = u16(d.V), F0 = V0.length / 3 / n, s = [0, 1, 2].map((i) => (d.hi[i] - d.lo[i]) / 65535), S = new Float32Array(V0.length); for (let i = 0; i < V0.length; i++) S[i] = d.lo[i % 3] + V0[i] * s[i % 3];
  const g = CHAY[k] && d.clips.walk ? phi(S, n, I, d.clips.walk, d.H, d.L, CHAY[k]!) : null, F = F0 + (g ? g.n : 0), A = g ? new Float32Array(S.length + g.P.length) : S; if (g) { A.set(S); A.set(g.P, S.length); d.clips.run = { o: F0, n: g.n, d: CHAY[k]! }; }
  const P = new Uint16Array(n * F * 4), N = new Uint8Array(n * F * 4), p = new Float32Array(n * 3), nn = new Float32Array(n * 3), first = new Float32Array(n * 3), weld = new Int32Array(n), key = new Map<string, number>();
  for (let f = 0; f < F; f++) {
    for (let i = 0; i < n * 3; i++) p[i] = A[f * n * 3 + i];
    if (!f) { first.set(p); for (let i = 0; i < n; i++) { const q = `${Math.round(p[i * 3] * 500)},${Math.round(p[i * 3 + 1] * 500)},${Math.round(p[i * 3 + 2] * 500)}`; if (!key.has(q)) key.set(q, i); weld[i] = key.get(q)!; } }
    nn.fill(0); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const j of [I[i], I[i + 1], I[i + 2]]) { const w = weld[j] * 3; nn[w] += x; nn[w + 1] += y; nn[w + 2] += z; } }
    for (let i = 0; i < n; i++) { const w = weld[i] * 3, l = Math.hypot(nn[w], nn[w + 1], nn[w + 2]) || 1, o = (f * n + i) * 4; for (let j = 0; j < 3; j++) { P[o + j] = THREE.DataUtils.toHalfFloat(p[i * 3 + j]); N[o + j] = 127.5 + (nn[w + j] / l) * 127; } }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(first, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.577), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(u16(d.U), 2, true)); geo.setAttribute('vid', new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1)); geo.setIndex(new THREE.BufferAttribute(I, 1));
  const pos = new THREE.DataTexture(P, n, F, THREE.RGBAFormat, THREE.HalfFloatType), nor = new THREE.DataTexture(N, n, F, THREE.RGBAFormat); pos.needsUpdate = nor.needsUpdate = true; return { vw: d.clips.walk ? toi(S, n, d.clips.walk, d.H) : 1, vr: g?.v ?? 1, geo, pos, nor, map, clips: d.clips, H: d.H, L: d.L };
}
const patch = (m: THREE.Material, a: Model) => { m.onBeforeCompile = (s) => { s.uniforms.uP = { value: a.pos }; s.uniforms.uN = { value: a.nor }; s.vertexShader = 'uniform sampler2D uP,uN;attribute float vid;attribute vec3 aF;attribute vec4 aG;vec3 lay(sampler2D q,vec3 f){return mix(texelFetch(q,ivec2(int(vid),int(f.x)),0).xyz,texelFetch(q,ivec2(int(vid),int(f.y)),0).xyz,f.z);}\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 oN=lay(uN,aF);if(aG.w>.002)oN=mix(oN,lay(uN,aG.xyz),aG.w);vec3 objectNormal=normalize(oN*2.-1.);').replace('#include <begin_vertex>', 'vec3 transformed=lay(uP,aF);if(aG.w>.002)transformed=mix(transformed,lay(uP,aG.xyz),aG.w);'); }; m.customProgramCacheKey = () => 'thu'; return m; };

/** Loài biết phi nước đại và thời gian một chu kỳ chạy (giây). */
const CHAY: Record<string, number | undefined> = { ngua: 0.72, huou: 0.62, cho: 0.36, de: 0.48, bo: 0.8, trau: 0.86, lon: 0.42 };
/** Vận tốc thân suy từ bàn chân đang chạm đất: chân trụ lùi bao nhiêu thì thân tiến bấy nhiêu. */
export function toi(S: Float32Array, n: number, c: Clip, H: number) {
  let q = 0, w = 0; for (let f = 0; f < c.n; f++) { const a = (c.o + f) * n * 3, b = (c.o + ((f + 1) % c.n)) * n * 3; for (let i = 0; i < n; i++) if (S[a + i * 3 + 1] < H * 0.03 && S[b + i * 3 + 1] < H * 0.03 && S[a + i * 3 + 2] > S[b + i * 3 + 2]) { q += S[a + i * 3 + 2] - S[b + i * 3 + 2]; w++; } }
  return w ? Math.max(0.05, ((q / w) * c.n) / c.d) : 0.5;
}
/**
 * Dựng dáng phi từ chính nhịp đi: đo pha từng chân, xếp lại thành thứ tự phi (sau trái, sau phải, trước trái, trước phải),
 * tăng sải và độ nhấc chân, rồi cho thân nhấp nhô theo. Thân trên giữ nguyên hình nên không méo.
 */
export function phi(S: Float32Array, n: number, I: ArrayLike<number>, c: Clip, H: number, L: number, d: number) {
  const N = c.n, at = (f: number, i: number, j: number) => { const u = ((f % N) + N) % N, a = Math.floor(u), k = u - a; return S[((c.o + a) * n + i) * 3 + j] * (1 - k) + S[((c.o + ((a + 1) % N)) * n + i) * 3 + j] * k; }, sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const M = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { let q = 0; for (let f = 0; f < N; f++) q += at(f, Math.floor(i / 3), i % 3); M[i] = q / N; }
  // tách bốn chân bằng liên kết lưới: cắt ngang dưới bụng thì mỗi chân là một mảnh rời, dù con vật đứng vặn thế nào
  const key = new Map<string, number>(), han = Array.from({ length: n }, (_, i) => { const q = [0, 1, 2].map((j) => Math.round(at(0, i, j) * 1000)).join(); if (!key.has(q)) key.set(q, i); return key.get(q)!; }), chan = new Int8Array(n).fill(-1); let cat = 0, C: number[][] = [];
  for (let y = 0.42; y > 0.07 && !cat; y -= 0.02) {
    const cha = han.slice(), goc = (a: number): number => { while (cha[a] !== a) a = cha[a] = cha[cha[a]]; return a; }, duoi = (i: number) => M[i * 3 + 1] < H * y; for (let t = 0; t < I.length; t += 3) for (const [a, b] of [[0, 1], [1, 2]]) if (duoi(I[t + a]) && duoi(I[t + b])) cha[goc(han[I[t + a]])] = goc(han[I[t + b]]);
    const g = new Map<number, number[]>(); for (let i = 0; i < n; i++) if (duoi(i)) { const r = goc(han[i]); g.set(r, [...(g.get(r) ?? []), i]); } const l = [...g.values()].filter((v) => v.length > 8 && v.some((i) => M[i * 3 + 1] < H * 0.06)); if (l.length !== 4) continue;
    const tb = l.map((v) => [0, 1, 2].map((j) => v.reduce((a, i) => a + M[i * 3 + j], 0) / v.length)), th = [0, 1, 2, 3].sort((a, b) => tb[a][2] - tb[b][2]); for (const e of [0, 2]) if (tb[th[e]][0] > tb[th[e + 1]][0]) [th[e], th[e + 1]] = [th[e + 1], th[e]];
    cat = H * y; th.forEach((t, e) => l[t].forEach((i) => { chan[i] = e; })); /* móng, túm lông rời: theo chân gần nhất */ for (const v of g.values()) if (!l.includes(v) && v.some((i) => M[i * 3 + 1] < H * 0.16)) { const c = [0, 2].map((j) => v.reduce((a, i) => a + M[i * 3 + j], 0) / v.length), kc = (e: number) => Math.min(...l[th[e]].map((i) => Math.hypot(M[i * 3] - c[0], M[i * 3 + 2] - c[1]))), e = [0, 1, 2, 3].reduce((a, b) => (kc(b) < kc(a) ? b : a)); v.forEach((i) => { chan[i] = e; }); } C = th.map((t) => { const v = l[t].filter((i) => M[i * 3 + 1] > cat * 0.7), u = v.length ? v : l[t]; return [0, 2].map((j) => u.reduce((a, i) => a + M[i * 3 + j], 0) / u.length); });
  }
  if (!cat) return null;
  const pha: number[] = [], sai: number[] = []; for (let e = 0; e < 4; e++) { let a = 0, b = 0, w = 0; for (let i = 0; i < n; i++) if (chan[i] === e && M[i * 3 + 1] < H * 0.1) { w++; for (let f = 0; f < N; f++) { const q = at(f, i, 2) - M[i * 3 + 2], h = (f / N) * 6.2832; a += q * Math.cos(h); b += q * Math.sin(h); } } pha.push((Math.atan2(b, a) / 6.2832) * N); sai.push((Math.hypot(a, b) / Math.max(1, w) / N) * 4); }
  let bung = H; for (let i = 0; i < n; i++) if (Math.abs(M[i * 3 + 2]) < L * 0.1) bung = Math.min(bung, M[i * 3 + 1]); bung = Math.min(H * 0.6, Math.max(H * 0.25, bung));
  const dich = [0, 0.1, 0.46, 0.56], P = new Float32Array(N * n * 3); for (let f = 0; f < N; f++) {
    const o = f * n * 3, h = (f / N) * 6.2832; let thap = 1e9;
    for (let i = 0; i < n; i++) {
      const z = M[i * 3 + 2], w = 1 - sm(bung * 0.85, bung * 1.45, M[i * 3 + 1]), W = chan[i] >= 0 ? null : C.map((c) => 1 / (1e-5 + ((M[i * 3] - c[0]) ** 2 + (z - c[1]) ** 2) ** 2)), T = W ? W.reduce((a, b) => a + b, 0) : 1;
      for (let j = 0; j < 3; j++) { let q = 0; for (let e = 0; e < 4; e++) { const u = W ? W[e] / T : +(chan[i] === e); if (u > 1e-3) q += u * at(f - dich[e] * N + pha[e], i, j); } q = at(f, i, j) * (1 - w) + q * w; const k = j ? 1 + (j === 2 ? 0.5 : 0.45) * w : 1; P[o + i * 3 + j] = M[i * 3 + j] + (q - M[i * 3 + j]) * k; }
      P[o + i * 3 + 1] += z * 0.085 * Math.cos(h - 0.3); thap = Math.min(thap, P[o + i * 3 + 1]);
    }
    const nhay = H * 0.055 * Math.max(0, Math.cos(h + 0.9)) - thap; for (let i = 0; i < n; i++) P[o + i * 3 + 1] += nhay;
  }
  return { P, n: N, v: ((sai.reduce((a, b) => a + b, 0) / Math.max(1, sai.length)) * 1.5) / 0.34 / d };
}
/** Bộ lông theo loài: 1 lông thú, 2 lông vũ, 3 da nhăn, 4 vảy; số thứ hai là độ rõ. */
const LONG: Record<string, [number, number]> = { bo: [1, 0.7], trau: [3, 0.75], voi: [3, 1], ngua: [1, 0.6], de: [1, 1.1], cho: [1, 1.1], ga: [2, 1], gamai: [2, 1], vit: [2, 0.8], vitnuoc: [2, 0.8], lon: [1, 0.5], khi: [1, 1.2], huou: [1, 0.8], haiau: [2, 0.5], co: [2, 0.5], bocau: [2, 0.8], meo: [1, 1.2], ca: [4, 0.8] };
/** Hươu sao: lông vàng hung, đốm trắng thành hàng trên lưng và hông, bụng và mặt trong chân nhạt, sống lưng sẫm. */
const SAO = 'float than=step(.62,vO.y)*step(vO.y,1.12)*step(vO.z,.4);diffuseColor.rgb*=vec3(1.75,1.5,1.15);vec2 d=vec2(vO.z*11.,(vO.y+abs(vO.x)*.5)*12.);d.x+=mod(floor(d.y),2.)*.5+ns(floor(d.yy)+3.)*.4;vec2 e=floor(d);float ro=.2+.12*hs(e+2.),sp=1.-smoothstep(ro-.07,ro+.07,length(fract(d)-.5+(vec2(hs(e),hs(e+7.))-.5)*.35));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.74,.62)*(.75+.5*lg),sp*than*.92);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.52,.4),smoothstep(-.25,-.85,vM.y)*step(vO.y,1.)*.8);diffuseColor.rgb*=mix(1.,.5,smoothstep(.035,.01,abs(vO.x))*than*step(.3,vM.y));';
/** Trâu: da xám chì đều màu, chỉ giữ chỗ sẫm của mắt, mõm. */
const TRAU = 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.058,.056)*(.55+.9*lg),.82);';
/** Sợi lông, phiến lông vũ, nếp da vẽ theo toạ độ trên thân nên dính chặt vào con vật khi chạy; tự tan khi nhỏ hơn một điểm ảnh. */
const boLong = (m: THREE.Material, [kieu, k]: [number, number], rieng = '') => {
  const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.uniforms.uK = { value: k };
    s.vertexShader = 'varying vec3 vO,vM;\n' + s.vertexShader.replace('#include <project_vertex>', 'vO=position;vM=objectNormal;\n#include <project_vertex>');
    const h = kieu === 1 ? 'float n0=ns(p*31.);vec2 q=vec2(p.x*95.+n0*3.,(p.y+p.x*.3)*620.+n0*9.);float w0=fwidth(q.y),t=1.-smoothstep(.5,1.6,w0),t2=1.-smoothstep(.5,1.6,w0*.31);lg=.5+(ns(q)-.5)*.65*t+(ns(q*vec2(.45,.31)+7.)-.5)*.5*t2;'
      : kieu === 2 || kieu === 4 ? `vec2 q=p*${kieu === 2 ? '46.' : '120.'};float R=floor(q.x);q.y+=mod(R,2.)*.5;vec2 f=fract(q)-vec2(0.,.5);float t=1.-smoothstep(.18,.6,fwidth(q.x)),a=length(vec2(f.x*.9,f.y*1.15));lg=mix(.55,smoothstep(.98,.5,a)*.75+.25*abs(sin((f.y+f.x*.6)*34.))*(1.-smoothstep(.3,1.2,fwidth(q.y)*34.)),t);`
      : 'vec2 q=p*vec2(38.,60.)+ns(p*13.)*2.;float t=1.-smoothstep(.3,1.1,fwidth(q.y)),a=abs(ns(q)-.5)*2.,b=abs(ns(q*2.7+4.)-.5)*2.;lg=mix(.6,smoothstep(0.,.32,a)*.6+smoothstep(0.,.4,b)*.4,t);';
    s.fragmentShader = `varying vec3 vO,vM;uniform float uK;float lg=.5;${NOISE2}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n {vec3 an=abs(vM);vec2 p=an.y>max(an.x,an.z)?vO.zx:an.x>an.z?vO.zy:vO.yx;${h}diffuseColor.rgb*=1.+(lg-.55)*${kieu === 1 ? '.62' : kieu === 3 ? '.3' : '.45'}*uK;${rieng}}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n {vec3 gx=dFdx(vViewPosition),gy=dFdy(vViewPosition),g1=cross(gy,normal),g2=cross(normal,gx);float gD=dot(gx,g1);vec3 gg=sign(gD)*(dFdx(lg)*g1+dFdy(lg)*g2);normal=normalize(abs(gD)*normal-gg*${kieu === 1 ? '.0007' : kieu === 3 ? '.0012' : '.0012'}*uK);}`)
      .replace('#include <opaque_fragment>', kieu === 1 ? ' outgoingLight+=diffuseColor.rgb*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*.35*uK*dot(outgoingLight,vec3(.33));\n#include <opaque_fragment>' : '#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'thu-' + kieu + rieng.length; return m;
};

interface One { v: number; run: boolean; gp: number; /** Nhịp đang chạy, nhịp trước đó và phần đã chuyển xong. */ c: string; c0: string; k: number; x: number; y: number; z: number; r: number; s: number; t: number; walk: number; tx: number; tz: number; wait: number; hx: number; hz: number; ph: number; f: Fauna }
interface Sp { move: 'graze' | 'sit' | 'fly' | 'flutter' | 'swim' | 'float'; v: number; range: number; shy: number }
export const SPECIES: Record<Species, Sp> = {
  bo: { move: 'graze', v: 0.55, range: 9, shy: 0 }, trau: { move: 'graze', v: 0.5, range: 8, shy: 0 }, voi: { move: 'graze', v: 0.8, range: 10, shy: 0 }, ngua: { move: 'graze', v: 1.2, range: 14, shy: 0 }, de: { move: 'graze', v: 0.7, range: 10, shy: 2 },
  cho: { move: 'graze', v: 0.9, range: 14, shy: 0 }, ga: { move: 'graze', v: 0.45, range: 6, shy: 2.2 }, gamai: { move: 'graze', v: 0.4, range: 6, shy: 2.2 }, vit: { move: 'graze', v: 0.35, range: 7, shy: 2.2 }, lon: { move: 'graze', v: 0.45, range: 5, shy: 1.5 }, khi: { move: 'sit', v: 0, range: 0, shy: 0 },
  huou: { move: 'graze', v: 1, range: 16, shy: 7 }, haiau: { move: 'fly', v: 7, range: 45, shy: 0 }, buom: { move: 'flutter', v: 0.9, range: 4, shy: 0 }, ca: { move: 'swim', v: 0.35, range: 6, shy: 0 }, bocau: { move: 'graze', v: 0.35, range: 6, shy: 1.6 }, meo: { move: 'sit', v: 0, range: 0, shy: 0 }, co: { move: 'fly', v: 5, range: 60, shy: 0 }, vitnuoc: { move: 'float', v: 0.35, range: 9, shy: 0 },
};
/** Loài dùng chung một mô hình với loài khác. */
const MODEL: Partial<Record<Species, string>> = { co: 'haiau', vitnuoc: 'vit' };
/** Tỉ lệ lần dời chỗ mà con vật phi thay vì đi. */
const HAY: Partial<Record<Species, number>> = { ngua: 0.4, cho: 0.4, huou: 0.35, de: 0.3, lon: 0.12, bo: 0.08, trau: 0.05 };
const FA = [0, 0, 0], H4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();

/** Mỗi loài là một InstancedMesh: cả đàn chỉ tốn một lệnh vẽ (thêm một cho bóng). */
export class Animals {
  group = new THREE.Group(); count = 0; private h: { m: Model; mesh: THREE.InstancedMesh; a: THREE.InstancedBufferAttribute; b: THREE.InstancedBufferAttribute; sp: Sp; l: One[]; k: Species }[] = []; private dead = false; private sph = new THREE.Sphere(); private fr = new THREE.Frustum(); private pm = new THREE.Matrix4();
  private kit: Kit; private height: HeightFn;
  constructor(kit: Kit, height: HeightFn) { this.kit = kit; this.height = height; }
  async load(url: string, list: Fauna[]) {
    const by = new Map<Species, Fauna[]>(); for (const f of list) { const l = by.get(f.k); if (l) l.push(f); else by.set(f.k, [f]); }
    await Promise.all([...by].map(async ([k, l]) => {
      const m = await loadAnimal(url, MODEL[k] ?? k).catch(() => null); if (!m || this.dead) return; const geo = m.geo.clone(), a = new THREE.InstancedBufferAttribute(new Float32Array(l.length * 3), 3); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aF', a); const b = new THREE.InstancedBufferAttribute(new Float32Array(l.length * 4), 4); b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aG', b);
      const thin = k === 'haiau' || k === 'co' || k === 'buom' || k === 'ca', da = LONG[k], than = patch(new THREE.MeshStandardMaterial({ map: m.map, roughness: 0.82, side: thin ? THREE.DoubleSide : THREE.FrontSide, alphaTest: k === 'ca' ? 0.12 : 0.4, alphaToCoverage: true }), m), mesh = new THREE.InstancedMesh(geo, da ? boLong(than, da, k === 'huou' ? SAO : k === 'trau' ? TRAU : '') : than, l.length);
      mesh.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), m); mesh.castShadow = !thin; mesh.receiveShadow = true; mesh.frustumCulled = false; const c = new THREE.Color();
      const o: One[] = l.map((f, i) => { const u = (i * 0.618 + f.x * 0.13) % 1, v = Math.abs(u); if (k === 'co') c.setScalar(1.6); else if (k === 'bo') c.setRGB(1 - v * 0.15, 0.94 - v * 0.2, 0.85 - v * 0.2); else c.setScalar(0.85 + v * 0.3); mesh.setColorAt(i, c); return { v: 0, run: false, gp: v, c: 'idle', c0: 'idle', k: 1, x: f.x, y: f.y ?? this.height(f.x, f.z), z: f.z, r: f.r ?? v * 6.28, s: (f.s ?? 1) * (0.92 + v * 0.16), t: v * 9, walk: 0, tx: f.x, tz: f.z, wait: v * 8, hx: f.x, hz: f.z, ph: v * 6.28, f }; });
      this.h.push({ m, mesh, a, b, sp: SPECIES[k], l: o, k }); this.group.add(mesh); this.count += l.length;
    }));
  }
  update(dt: number, t: number, cam: THREE.Camera, px: number, pz: number) {
    this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.pm);
    for (const h of this.h) {
      const { sp, m } = h; let n = 0;
      for (const o of h.l) {
        let y = o.y, pitch = 0, roll = 0, muon = 'idle', rate = 1; const dp = Math.hypot(o.x - px, o.z - pz);
        if (sp.move === 'graze' || sp.move === 'float') {
          if (sp.shy && dp < sp.shy && o.walk < 1.5) { const a = Math.atan2(o.x - px, o.z - pz); o.tx = o.x + Math.sin(a) * sp.shy * 1.6; o.tz = o.z + Math.cos(a) * sp.shy * 1.6; o.walk = 2.4; o.run = !!m.clips.run; }
          if (o.walk) {
            const dx = o.tx - o.x, dz = o.tz - o.z, d = Math.hypot(dx, dz), di = o.run ? m.vr * o.s * Math.min(1, 0.45 + d * 0.12) : sp.v * o.walk, v = (o.v += Math.max(-dt * 5, Math.min(dt * (o.run ? 3.4 : 1.6), di - o.v))), a = Math.atan2(dx, dz); let e = a - o.r; e = Math.atan2(Math.sin(e), Math.cos(e)); o.r += Math.max(-1, Math.min(1, e)) * Math.min(1, dt * (o.run ? 3.4 : 2.6)); const st = v * dt * Math.max(0.15, Math.cos(e)), nx = o.x + Math.sin(o.r) * st, nz = o.z + Math.cos(o.r) * st;
            const R = m.L * o.s * 0.85, dam = (x: number, z: number, r: number) => { const q = Math.hypot(x - nx, z - nz); return q < r && q < Math.hypot(x - o.x, z - o.z); }; /* không đi xuyên vào nhau hay vào người */ if (d < 0.35 || dam(px, pz, m.L * o.s * 0.5 + 0.35) || h.l.some((e) => e !== o && dam(e.x, e.z, R)) || !this.free(nx, nz, sp.move === 'float', m.L * o.s * 0.5)) { o.walk = 0; o.run = false; o.wait = 3 + ((o.t * 7.3) % 9); } else { o.x = nx; o.z = nz; }
            if (sp.move === 'graze' && o.walk) { const r = !!m.clips.run && v > Math.max(m.vw * o.s * 1.45, m.vr * o.s * 0.34); muon = r ? 'run' : 'walk'; const c = m.clips[muon]; if (c) o.gp = (o.gp + (dt / c.d) * Math.min(2.6, Math.max(0.25, v / ((r ? m.vr : m.vw) * o.s)))) % 1; }
          } else if ((o.wait -= dt) < 0) { o.v = 0; const phi = !!m.clips.run && (o.t * 1.9 + o.ph) % 1 < (HAY[h.k] ?? 0), a = (o.t * 5.7 + o.ph) % 6.28, d = sp.range * (phi ? 1.3 + ((o.t * 3.1) % 0.9) : 0.3 + ((o.t * 3.1) % 0.7)), x = o.hx + Math.sin(a) * d, z = o.hz + Math.cos(a) * d; if (this.free(x, z, sp.move === 'float', 0.5)) { o.tx = x; o.tz = z; o.walk = 1; o.run = phi; } else o.wait = 1; }
          if (sp.move === 'float') y = -0.13 * o.s * (m.H / 0.42) + (o.f.y ?? 0) + Math.sin(t * 1.4 + o.ph) * 0.012; else if (dp < 80) { y = o.y = this.height(o.x, o.z); const L = m.L * o.s * 0.35; if (L > 0.3) { const a = this.height(o.x + Math.sin(o.r) * L, o.z + Math.cos(o.r) * L), b = this.height(o.x - Math.sin(o.r) * L, o.z - Math.cos(o.r) * L); pitch = Math.atan2(b - a, L * 2); y = (a + b) / 2; } }
        } else if (sp.move === 'fly') { const w = sp.v / sp.range, a = o.ph + t * w * (0.8 + (o.s - 0.92)), R = sp.range * (0.55 + 0.45 * Math.sin(o.ph * 3 + t * 0.05)); o.x = o.hx + Math.sin(a) * R; o.z = o.hz + Math.cos(a) * R * 0.8; o.r = a + Math.PI / 2; y = o.y + Math.sin(t * 0.3 + o.ph) * 3; roll = -0.28; rate = 1; }
        else if (sp.move === 'flutter') { const a = t * 0.7 + o.ph; o.x = o.hx + Math.sin(a) * 1.6 + Math.sin(a * 2.7) * 0.6; o.z = o.hz + Math.cos(a * 0.83) * 1.6 + Math.cos(a * 3.1) * 0.4; y = o.y + 0.8 + Math.sin(a * 1.9) * 0.35 + Math.sin(t * 7 + o.ph) * 0.04; o.r = Math.atan2(Math.cos(a) * 1.6, -Math.sin(a * 0.83) * 1.6); rate = 2.2; }
        else if (sp.move === 'swim') { const a = o.ph + t * 0.16, R = sp.range * (0.4 + 0.3 * Math.sin(o.ph * 5)); o.x = o.hx + Math.sin(a) * R; o.z = o.hz + Math.cos(a) * R; o.r = a + Math.PI / 2; y = o.y - 0.12 + Math.sin(t * 0.5 + o.ph) * 0.04; rate = 1.4; }
        o.t += dt * rate; const far = m.H < 0.7 && sp.move !== 'fly' ? 60 : m.H < 0.3 ? 200 : 260; this.sph.center.set(o.x, y, o.z); this.sph.radius = Math.max(m.L, m.H) * o.s; const dc = Math.hypot(o.x - cam.position.x, o.z - cam.position.z); if (dc > far || (dp > 14 && !this.fr.intersectsSphere(this.sph))) continue;
        H4.compose(V1.set(o.x, y, o.z), Q.setFromEuler(E.set(pitch, o.r, roll, 'YXZ')), V2.setScalar(o.s)).toArray(h.mesh.instanceMatrix.array, n * 16); if (muon !== o.c && m.clips[muon]) { o.c0 = o.c; o.c = muon; o.k = 1 - o.k; } o.k = Math.min(1, o.k + dt / 0.28);
        const lay = (c: string) => { const q = m.clips[c] ?? m.clips.idle ?? m.clips.walk, u = (c === 'idle' ? (o.t / q.d) % 1 : o.gp) * q.n, f0 = Math.min(q.n - 1, Math.floor(u)); FA[0] = q.o + f0; FA[1] = q.o + ((f0 + 1) % q.n); FA[2] = u - f0; }; lay(o.c); h.a.setXYZ(n, FA[0], FA[1], FA[2]); if (o.k < 1) { lay(o.c0); const e = 1 - o.k; h.b.setXYZW(n, FA[0], FA[1], FA[2], e * e * (3 - 2 * e)); } else h.b.setXYZW(n, 0, 0, 0, 0); n++;
      }
      h.mesh.count = n; h.mesh.visible = n > 0; if (n) { h.mesh.instanceMatrix.needsUpdate = true; h.a.needsUpdate = h.b.needsUpdate = true; }
    }
  }
  private free(x: number, z: number, water: boolean, r: number) { const g = this.kit.ground(x, z); if (water) return g < -0.35 && !this.kit.blocked(x, z, 0.6); return g > -0.1 && Math.hypot(x, z) < this.kit.radius + 8 && !this.kit.blocked(x, z, r) && Math.abs(this.kit.ground(x + 1, z) - g) < 0.7 && Math.abs(this.kit.ground(x, z + 1) - g) < 0.7; }
  dispose() { this.dead = true; for (const h of this.h) { h.mesh.geometry.dispose(); (h.mesh.material as THREE.Material).dispose(); h.mesh.customDepthMaterial?.dispose(); h.mesh.dispose(); } }
}
