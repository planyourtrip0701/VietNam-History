import * as THREE from 'three';
import type { Fauna, Species } from '../kit/fauna.ts';
import type { HeightFn } from './realize.ts';
import type { Kit } from '../kit/kit.ts';

interface Clip { o: number; n: number; d: number }
interface Raw { n: number; H: number; L: number; lo: number[]; hi: number[]; clips: Record<string, Clip>; I: string; U: string; V: string }
interface Model { geo: THREE.BufferGeometry; pos: THREE.DataTexture; nor: THREE.DataTexture; map: THREE.Texture; clips: Record<string, Clip>; H: number; L: number }
const u16 = (s: string) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Uint16Array(u.buffer); };
const cache = new Map<string, Promise<Model>>();
export const loadAnimal = (url: string, k: string) => { let p = cache.get(k); if (!p) { p = build(url, k); p.catch(() => cache.delete(k)); cache.set(k, p); } return p; };
async function build(url: string, k: string): Promise<Model> {
  const [d, map] = await Promise.all([fetch(`${url}${k}.json`).then((r) => { if (!r.ok) throw new Error(k); return r.json() as Promise<Raw>; }), new THREE.TextureLoader().loadAsync(`${url}${k}.webp`)]); map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 4;
  const n = d.n, I = u16(d.I), V = u16(d.V), F = V.length / 3 / n, s = [0, 1, 2].map((i) => (d.hi[i] - d.lo[i]) / 65535), P = new Uint16Array(n * F * 4), N = new Uint8Array(n * F * 4), p = new Float32Array(n * 3), nn = new Float32Array(n * 3), first = new Float32Array(n * 3), weld = new Int32Array(n), key = new Map<string, number>();
  for (let f = 0; f < F; f++) {
    for (let i = 0; i < n * 3; i++) p[i] = d.lo[i % 3] + V[f * n * 3 + i] * s[i % 3];
    if (!f) { first.set(p); for (let i = 0; i < n; i++) { const q = `${Math.round(p[i * 3] * 500)},${Math.round(p[i * 3 + 1] * 500)},${Math.round(p[i * 3 + 2] * 500)}`; if (!key.has(q)) key.set(q, i); weld[i] = key.get(q)!; } }
    nn.fill(0); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const j of [I[i], I[i + 1], I[i + 2]]) { const w = weld[j] * 3; nn[w] += x; nn[w + 1] += y; nn[w + 2] += z; } }
    for (let i = 0; i < n; i++) { const w = weld[i] * 3, l = Math.hypot(nn[w], nn[w + 1], nn[w + 2]) || 1, o = (f * n + i) * 4; for (let j = 0; j < 3; j++) { P[o + j] = THREE.DataUtils.toHalfFloat(p[i * 3 + j]); N[o + j] = 127.5 + (nn[w + j] / l) * 127; } }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(first, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.577), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(u16(d.U), 2, true)); geo.setAttribute('vid', new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1)); geo.setIndex(new THREE.BufferAttribute(I, 1));
  const pos = new THREE.DataTexture(P, n, F, THREE.RGBAFormat, THREE.HalfFloatType), nor = new THREE.DataTexture(N, n, F, THREE.RGBAFormat); pos.needsUpdate = nor.needsUpdate = true; return { geo, pos, nor, map, clips: d.clips, H: d.H, L: d.L };
}
const patch = (m: THREE.Material, a: Model) => { m.onBeforeCompile = (s) => { s.uniforms.uP = { value: a.pos }; s.uniforms.uN = { value: a.nor }; s.vertexShader = 'uniform sampler2D uP,uN;attribute float vid;attribute vec3 aF;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(mix(texelFetch(uN,ivec2(int(vid),int(aF.x)),0).xyz,texelFetch(uN,ivec2(int(vid),int(aF.y)),0).xyz,aF.z)*2.-1.);').replace('#include <begin_vertex>', 'vec3 transformed=mix(texelFetch(uP,ivec2(int(vid),int(aF.x)),0).xyz,texelFetch(uP,ivec2(int(vid),int(aF.y)),0).xyz,aF.z);'); }; m.customProgramCacheKey = () => 'thu'; return m; };

interface One { x: number; y: number; z: number; r: number; s: number; t: number; walk: number; tx: number; tz: number; wait: number; hx: number; hz: number; ph: number; f: Fauna }
interface Sp { move: 'graze' | 'sit' | 'fly' | 'flutter' | 'swim' | 'float'; v: number; range: number; shy: number }
export const SPECIES: Record<Species, Sp> = {
  bo: { move: 'graze', v: 0.55, range: 9, shy: 0 }, trau: { move: 'graze', v: 0.5, range: 8, shy: 0 }, voi: { move: 'graze', v: 0.8, range: 10, shy: 0 }, ngua: { move: 'graze', v: 1.2, range: 14, shy: 0 }, de: { move: 'graze', v: 0.7, range: 10, shy: 2 },
  cho: { move: 'graze', v: 0.9, range: 14, shy: 0 }, ga: { move: 'graze', v: 0.45, range: 6, shy: 2.2 }, gamai: { move: 'graze', v: 0.4, range: 6, shy: 2.2 }, vit: { move: 'graze', v: 0.35, range: 7, shy: 2.2 }, lon: { move: 'graze', v: 0.45, range: 5, shy: 1.5 }, khi: { move: 'sit', v: 0, range: 0, shy: 0 },
  huou: { move: 'graze', v: 1, range: 16, shy: 7 }, haiau: { move: 'fly', v: 7, range: 45, shy: 0 }, buom: { move: 'flutter', v: 0.9, range: 4, shy: 0 }, ca: { move: 'swim', v: 0.35, range: 6, shy: 0 }, bocau: { move: 'graze', v: 0.35, range: 6, shy: 1.6 }, meo: { move: 'sit', v: 0, range: 0, shy: 0 }, co: { move: 'fly', v: 5, range: 60, shy: 0 }, vitnuoc: { move: 'float', v: 0.35, range: 9, shy: 0 },
};
/** Loài dùng chung một mô hình với loài khác. */
const MODEL: Partial<Record<Species, string>> = { co: 'haiau', vitnuoc: 'vit' };
const H4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();

/** Mỗi loài là một InstancedMesh: cả đàn chỉ tốn một lệnh vẽ (thêm một cho bóng). */
export class Animals {
  group = new THREE.Group(); count = 0; private h: { m: Model; mesh: THREE.InstancedMesh; a: THREE.InstancedBufferAttribute; sp: Sp; l: One[]; k: Species }[] = []; private dead = false; private sph = new THREE.Sphere(); private fr = new THREE.Frustum(); private pm = new THREE.Matrix4();
  private kit: Kit; private height: HeightFn;
  constructor(kit: Kit, height: HeightFn) { this.kit = kit; this.height = height; }
  async load(url: string, list: Fauna[]) {
    const by = new Map<Species, Fauna[]>(); for (const f of list) { const l = by.get(f.k); if (l) l.push(f); else by.set(f.k, [f]); }
    await Promise.all([...by].map(async ([k, l]) => {
      const m = await loadAnimal(url, MODEL[k] ?? k).catch(() => null); if (!m || this.dead) return; const geo = m.geo.clone(), a = new THREE.InstancedBufferAttribute(new Float32Array(l.length * 3), 3); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aF', a);
      const thin = k === 'haiau' || k === 'co' || k === 'buom' || k === 'ca', mesh = new THREE.InstancedMesh(geo, patch(new THREE.MeshStandardMaterial({ map: m.map, roughness: 0.82, side: thin ? THREE.DoubleSide : THREE.FrontSide, alphaTest: k === 'ca' ? 0.12 : 0.4 }), m), l.length);
      mesh.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), m); mesh.castShadow = !thin; mesh.receiveShadow = true; mesh.frustumCulled = false; const c = new THREE.Color();
      const o: One[] = l.map((f, i) => { const u = (i * 0.618 + f.x * 0.13) % 1, v = Math.abs(u); if (k === 'co') c.setScalar(1.6); else if (k === 'bo') c.setRGB(1 - v * 0.15, 0.94 - v * 0.2, 0.85 - v * 0.2); else c.setScalar(0.85 + v * 0.3); mesh.setColorAt(i, c); return { x: f.x, y: f.y ?? this.height(f.x, f.z), z: f.z, r: f.r ?? v * 6.28, s: (f.s ?? 1) * (0.92 + v * 0.16), t: v * 9, walk: 0, tx: f.x, tz: f.z, wait: v * 8, hx: f.x, hz: f.z, ph: v * 6.28, f }; });
      this.h.push({ m, mesh, a, sp: SPECIES[k], l: o, k }); this.group.add(mesh); this.count += l.length;
    }));
  }
  update(dt: number, t: number, cam: THREE.Camera, px: number, pz: number) {
    this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.pm);
    for (const h of this.h) {
      const { sp, m } = h; let n = 0;
      for (const o of h.l) {
        let y = o.y, pitch = 0, roll = 0, clip = m.clips.idle ?? m.clips.walk, rate = 1; const dp = Math.hypot(o.x - px, o.z - pz);
        if (sp.move === 'graze' || sp.move === 'float') {
          if (sp.shy && dp < sp.shy && o.walk < 1.5) { const a = Math.atan2(o.x - px, o.z - pz); o.tx = o.x + Math.sin(a) * sp.shy * 1.6; o.tz = o.z + Math.cos(a) * sp.shy * 1.6; o.walk = 2.4; }
          if (o.walk) {
            const dx = o.tx - o.x, dz = o.tz - o.z, d = Math.hypot(dx, dz), v = sp.v * o.walk, a = Math.atan2(dx, dz); let e = a - o.r; e = Math.atan2(Math.sin(e), Math.cos(e)); o.r += Math.max(-1, Math.min(1, e)) * Math.min(1, dt * 2.6); const st = v * dt * Math.max(0.15, Math.cos(e)), nx = o.x + Math.sin(o.r) * st, nz = o.z + Math.cos(o.r) * st;
            if (d < 0.35 || !this.free(nx, nz, sp.move === 'float', m.L * o.s * 0.5)) { o.walk = 0; o.wait = 3 + ((o.t * 7.3) % 9); } else { o.x = nx; o.z = nz; }
            if (sp.move === 'graze') { clip = m.clips.walk ?? clip; rate = Math.max(0.6, o.walk); }
          } else if ((o.wait -= dt) < 0) { const a = (o.t * 5.7 + o.ph) % 6.28, d = sp.range * (0.3 + ((o.t * 3.1) % 0.7)), x = o.hx + Math.sin(a) * d, z = o.hz + Math.cos(a) * d; if (this.free(x, z, sp.move === 'float', 0.5)) { o.tx = x; o.tz = z; o.walk = 1; } else o.wait = 1; }
          if (sp.move === 'float') y = -0.13 * o.s * (m.H / 0.42) + (o.f.y ?? 0) + Math.sin(t * 1.4 + o.ph) * 0.012; else if (dp < 80) { y = o.y = this.height(o.x, o.z); const L = m.L * o.s * 0.35; if (L > 0.3) { const a = this.height(o.x + Math.sin(o.r) * L, o.z + Math.cos(o.r) * L), b = this.height(o.x - Math.sin(o.r) * L, o.z - Math.cos(o.r) * L); pitch = Math.atan2(b - a, L * 2); y = (a + b) / 2; } }
        } else if (sp.move === 'fly') { const w = sp.v / sp.range, a = o.ph + t * w * (0.8 + (o.s - 0.92)), R = sp.range * (0.55 + 0.45 * Math.sin(o.ph * 3 + t * 0.05)); o.x = o.hx + Math.sin(a) * R; o.z = o.hz + Math.cos(a) * R * 0.8; o.r = a + Math.PI / 2; y = o.y + Math.sin(t * 0.3 + o.ph) * 3; roll = -0.28; rate = 1; }
        else if (sp.move === 'flutter') { const a = t * 0.7 + o.ph; o.x = o.hx + Math.sin(a) * 1.6 + Math.sin(a * 2.7) * 0.6; o.z = o.hz + Math.cos(a * 0.83) * 1.6 + Math.cos(a * 3.1) * 0.4; y = o.y + 0.8 + Math.sin(a * 1.9) * 0.35 + Math.sin(t * 7 + o.ph) * 0.04; o.r = Math.atan2(Math.cos(a) * 1.6, -Math.sin(a * 0.83) * 1.6); rate = 2.2; }
        else if (sp.move === 'swim') { const a = o.ph + t * 0.16, R = sp.range * (0.4 + 0.3 * Math.sin(o.ph * 5)); o.x = o.hx + Math.sin(a) * R; o.z = o.hz + Math.cos(a) * R; o.r = a + Math.PI / 2; y = o.y - 0.12 + Math.sin(t * 0.5 + o.ph) * 0.04; rate = 1.4; }
        o.t += dt * rate; const far = m.H < 0.7 && sp.move !== 'fly' ? 60 : m.H < 0.3 ? 200 : 260; this.sph.center.set(o.x, y, o.z); this.sph.radius = Math.max(m.L, m.H) * o.s; const dc = Math.hypot(o.x - cam.position.x, o.z - cam.position.z); if (dc > far || (dp > 14 && !this.fr.intersectsSphere(this.sph))) continue;
        H4.compose(V1.set(o.x, y, o.z), Q.setFromEuler(E.set(pitch, o.r, roll, 'YXZ')), V2.setScalar(o.s)).toArray(h.mesh.instanceMatrix.array, n * 16); const u = ((o.t / clip.d) % 1) * clip.n, f0 = Math.floor(u); h.a.setXYZ(n, clip.o + f0, clip.o + ((f0 + 1) % clip.n), u - f0); n++;
      }
      h.mesh.count = n; h.mesh.visible = n > 0; if (n) { h.mesh.instanceMatrix.needsUpdate = true; h.a.needsUpdate = true; }
    }
  }
  private free(x: number, z: number, water: boolean, r: number) { const g = this.kit.ground(x, z); if (water) return g < -0.35 && !this.kit.blocked(x, z, 0.6); return g > -0.1 && Math.hypot(x, z) < this.kit.radius + 8 && !this.kit.blocked(x, z, r) && Math.abs(this.kit.ground(x + 1, z) - g) < 0.7 && Math.abs(this.kit.ground(x, z + 1) - g) < 0.7; }
  dispose() { this.dead = true; for (const h of this.h) { h.mesh.geometry.dispose(); (h.mesh.material as THREE.Material).dispose(); h.mesh.customDepthMaterial?.dispose(); h.mesh.dispose(); } }
}
