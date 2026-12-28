import * as THREE from 'three';
import { fbm, rng, smooth } from '../core/random.ts';
import type { Biome, Bucket, Kit, Mat, Pave } from '../kit/kit.ts';
import { DRAW, SCALE, canvasTex, flagTex, frondTex, leafTex, signTex } from './textures.ts';
import { fallMaterial, waterMaterial } from './env.ts';
import { plantGeo } from './plants.ts';

export const INNER = 200, OUTER = 1300;
export const wind = { value: 0 };
export interface Backdrop { n: number; size: number; elev: number; data: Int16Array }
export type HeightFn = (x: number, z: number) => number;

/** Địa hình thật xung quanh, thu nhỏ đồng dạng 1/10 nên góc nhìn từ tâm vẫn đúng. */
export function heightField(kit: Kit, bd: Backdrop | null): HeightFn {
  const R0 = Math.min(kit.radius * 1.15, 165), low = !bd || bd.elev < 40;
  const far = (x: number, z: number) => {
    if (!bd || !kit.backdrop) return kit.water === 'sea' ? -5 : 0;
    const u = ((x * 10) / bd.size + 0.5) * (bd.n - 1), v = ((z * 10) / bd.size + 0.5) * (bd.n - 1), i = Math.max(0, Math.min(bd.n - 2, Math.floor(u))), j = Math.max(0, Math.min(bd.n - 2, Math.floor(v)));
    const a = Math.min(1, Math.max(0, u - i)), b = Math.min(1, Math.max(0, v - j)), at = (p: number, q: number) => bd.data[q * bd.n + p];
    const h = (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
    if (low && h <= 0.3) return -4;
    const y = ((h - bd.elev) / 10) * 1.6; return low ? Math.max(y, 0.12) : y;
  };
  return (x, z) => { const d = Math.hypot(x, z), t = smooth(R0, 235, d); return t <= 0 ? kit.ground(x, z) : t >= 1 ? far(x, z) : kit.ground(x, z) * (1 - t) + far(x, z) * t; };
}

const BIOME: Record<Biome, [number, number, number]> = { grass: [0x5b8f34, 0x7ea83e, 0x8f8a4c], forest: [0x3f7530, 0x5d8a36, 0x65603a], sand: [0xe6d3a4, 0xd9c08c, 0xc4a878], dry: [0xa8a04c, 0xc4b062, 0xa5834e], rock: [0x8f9478, 0xa7a48e, 0x8c867a], red: [0xa8583a, 0x7f9a40, 0x964a2c], mud: [0x7b7a4a, 0x6c8842, 0x6a5a46], city: [0x6b9a48, 0x86aa58, 0x9c9a78] };
const lin = (h: number) => new THREE.Color(h);

const PAVE: Record<Pave, [string, string]> = { brick: ['#b9674a', '#a35439'], stone: ['#b3aea0', '#9c978a'], dirt: ['#a98661', '#957452'], sand: ['#e6d2a0', '#d9c08a'], asphalt: ['#6f7072', '#626365'], grass: ['#7da048', '#8bad52'], rice: ['#8fbb45', '#7aa93c'], riceripe: ['#e0bd48', '#cfa63a'], concrete: ['#c2beb3', '#b2aea3'], tea: ['#7f9a4a', '#73703c'], flower: ['#86a24c', '#7a9546'], salt: ['#e9edf0', '#cbdbe3'], wood: ['#9a6e48', '#855a38'] };
function pavePattern(s: Pave, px: number): HTMLCanvasElement {
  const cv = document.createElement('canvas'), n = 128; cv.width = cv.height = n; const c = cv.getContext('2d')!, r = rng(s.length * 77), [a, b] = PAVE[s]; c.fillStyle = a; c.fillRect(0, 0, n, n);
  if (s === 'brick' || s === 'stone' || s === 'concrete' || s === 'asphalt') for (let i = 0; i < 60; i++) { c.globalAlpha = 0.14; c.fillStyle = r() < 0.5 ? '#fff' : b; const q = 14 + r() * 26, x = r() * n, y = r() * n; for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { c.beginPath(); c.arc(x + dx, y + dy, q, 0, 7); c.fill(); } }
  else if (s === 'rice' || s === 'riceripe' || s === 'tea' || s === 'flower') { const q = s === 'tea' ? 32 : 16; for (let j = 0; j < n / q; j++) { c.fillStyle = b; c.fillRect(0, j * q, n, q * 0.45); if (s === 'flower') { c.fillStyle = ['#e8507a', '#f2c53d', '#ffffff', '#c44ad0'][j % 4]; for (let i = 0; i < 40; i++) c.fillRect(r() * n, j * q + r() * 8, 3, 3); } } }
  else if (s === 'salt') { c.strokeStyle = '#8f9a94'; c.lineWidth = 5; c.strokeRect(0, 0, n, n); for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(r() * n, r() * n, 6, 3); } }
  else if (s === 'wood') for (let i = 0; i < 16; i++) { c.fillStyle = r() < 0.5 ? a : b; c.fillRect(0, i * 8, n, 7); }
  else for (let i = 0; i < 700; i++) { c.fillStyle = r() < 0.5 ? a : b; c.globalAlpha = 0.5; c.fillRect(r() * n, r() * n, 4, 3); }
  void px; return cv;
}
function groundCanvas(kit: Kit, size: number) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d')!, k = size / (INNER * 2); c.scale(k, k); c.translate(INNER, INNER); c.lineCap = c.lineJoin = 'round';
  const pats = new Map<Pave, CanvasPattern>(); const fill = (s: Pave) => { let p = pats.get(s); if (!p) { p = c.createPattern(pavePattern(s, k), 'repeat')!; const m = s === 'tea' ? 6.4 : s === 'salt' ? 14 : s === 'rice' || s === 'riceripe' || s === 'flower' ? 5 : ['concrete', 'stone', 'brick', 'asphalt'].includes(s) ? 23 : 4; p.setTransform(new DOMMatrix().scale(m / 128)); pats.set(s, p); } return p; };
  for (const o of kit.paves) {
    const soft = o.s === 'dirt' || o.s === 'sand' || o.s === 'grass'; c.save(); c.fillStyle = c.strokeStyle = fill(o.s); if (!['brick', 'stone', 'concrete'].includes(o.s)) c.globalAlpha = 0.9; if (soft) { c.shadowColor = PAVE[o.s][0]; c.shadowBlur = 8 * k / 5; }
    const edge = !soft && !['rice', 'riceripe', 'tea', 'flower', 'salt'].includes(o.s);
    if (o.t === 'circle') { c.beginPath(); c.arc(o.x, o.z, o.rad, 0, 7); c.fill(); if (edge) { c.strokeStyle = 'rgba(60,45,35,.5)'; c.lineWidth = 0.35; c.stroke(); } }
    else if (o.t === 'path') { const draw = () => { c.beginPath(); o.p.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); }; if (edge) { c.strokeStyle = 'rgba(80,65,52,.75)'; c.lineWidth = o.w + 0.5; draw(); } c.strokeStyle = fill(o.s); c.lineWidth = o.w; draw(); }
    else { c.translate(o.x, o.z); c.rotate((-o.r * Math.PI) / 180); c.fillRect(-o.w / 2, -o.d / 2, o.w, o.d); if (edge) { c.strokeStyle = 'rgba(60,45,35,.5)'; c.lineWidth = 0.35; c.strokeRect(-o.w / 2, -o.d / 2, o.w, o.d); } else if (['rice', 'riceripe'].includes(o.s)) { c.strokeStyle = '#8f8350'; c.lineWidth = 0.8; c.strokeRect(-o.w / 2, -o.d / 2, o.w, o.d); } }
    c.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const mats = new Map<string, THREE.MeshStandardMaterial>();
export function material(m: Mat): THREE.MeshStandardMaterial {
  let q = mats.get(m); if (q) return q;
  if (m === 'glow') q = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.6 });
  else if (m === 'glass') q = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.6 });
  else if (m === 'gold' || m === 'metal') q = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: m === 'gold' ? 0.34 : 0.45, metalness: m === 'gold' ? 0.72 : 0.6, envMapIntensity: 1.5 });
  else { const t = canvasTex(m, 512, DRAW[m]).clone(); t.repeat.setScalar(1 / SCALE[m]); q = new THREE.MeshStandardMaterial({ vertexColors: true, map: t, bumpMap: m === 'smooth' ? null : t, bumpScale: { tile: 2.6, rock: 2.2, brick: 1.4, thatch: 2, stone: 1.2 }[m as string] ?? 0.6, roughness: m === 'smooth' ? 0.42 : m === 'tile' ? 0.72 : m === 'wood' ? 0.62 : 0.9 }); }
  if (m === 'glow') q.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); };
  if (m === 'rock' || m === 'smooth' || m === 'glass') q.side = THREE.DoubleSide;
  mats.set(m, q); return q;
}
export function buckets(b: Map<Mat, Bucket>): THREE.Group {
  const g = new THREE.Group();
  for (const [m, q] of b) { if (!q.pos.length) continue; const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(q.nor, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); e.setAttribute('color', new THREE.Float32BufferAttribute(q.col, 3)); const o = new THREE.Mesh(e, material(m)); o.castShadow = m !== 'glow'; o.receiveShadow = m !== 'glow'; g.add(o); }
  return g;
}

const windy = (m: THREE.MeshStandardMaterial, amt: number) => { m.onBeforeCompile = (s) => { s.uniforms.uW = wind; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec4 wp=instanceMatrix*vec4(position,1.);float ph=wp.x*.35+wp.z*.27;float q=max(position.y,0.)*${amt.toFixed(3)};transformed.x+=(sin(uW*1.5+ph)+.45*sin(uW*3.7+ph*2.3+position.y))*q;transformed.z+=cos(uW*1.25+ph)*q*.7;
 #endif`); }; return m; };
const leafMats: Record<string, THREE.MeshStandardMaterial> = {};
export function realizePlants(kit: Kit, density = 1): THREE.Group {
  const g = new THREE.Group(), by = new Map<string, typeof kit.plants>(); for (const p of kit.plants) { const l = by.get(p.kind); if (l) l.push(p); else by.set(p.kind, [p]); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  for (const [kind, all] of by) {
    const thin = ['rice', 'reed', 'hedge', 'tea', 'buckwheat', 'lotus', 'bush'].includes(kind), list = density < 1 && thin ? all.filter((_, i) => i % 10 < density * 10) : all, pg = plantGeo(kind as never);
    const small = ['rice', 'reed', 'hedge', 'tea', 'buckwheat', 'lotus'].includes(kind);
    const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, tint: boolean) => { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((p, i) => { m4.compose(new THREE.Vector3(p.x, p.y, p.z), q.setFromAxisAngle(up, p.r), new THREE.Vector3(p.s, p.s, p.s)); im.setMatrixAt(i, m4); if (tint) im.setColorAt(i, c.setHSL(pg.tint[0] + (pg.tint[1] - pg.tint[0]) * p.tint, 0.18, 0.84 + ((p.tint * 7) % 1) * 0.14)); }); im.castShadow = !small || kind === 'tea'; im.receiveShadow = true; im.computeBoundingSphere(); g.add(im); };
    if (pg.trunk) mk(pg.trunk, (leafMats.trunk ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })), false);
    if (pg.leaf) { const key = pg.tex + small; leafMats[key] ??= windy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, map: pg.tex === 'leaf' ? leafTex() : pg.tex === 'frond' ? frondTex() : null, alphaTest: pg.tex === 'none' ? 0 : 0.38 }), small ? 0.06 : 0.011); mk(pg.leaf, leafMats[key], true); }
  }
  return g;
}

export interface Built { group: THREE.Group; height: HeightFn; anim: ((t: number, dt: number) => void)[]; grassMask: (x: number, z: number) => boolean; water: THREE.ShaderMaterial | null; falls: THREE.ShaderMaterial | null; color: (x: number, z: number, h: number, out: THREE.Color) => THREE.Color; dispose: () => void }

export function realize(kit: Kit, bd: Backdrop | null, q: { tex: number; plants: number }): Built {
  const group = new THREE.Group(), anim: Built['anim'] = [], height = heightField(kit, bd), own: { dispose(): void }[] = [];
  const st = buckets(kit.buckets); group.add(st);
  // -------- nền
  const [cA, cB, cD] = BIOME[kit.biome].map(lin), rock = lin(kit.biome === 'red' ? 0xa55f3a : 0x9b9686), sand = lin(kit.biome === 'mud' || kit.biome === 'red' ? 0x8c7455 : 0xd8c493), wood = lin(0x5d7f3e), tmp = new THREE.Color();
  const far1 = lin(0x5f9a44), far2 = lin(0x3d7436), bed = lin(0x5b7a6a);
  const colorAt = (x: number, z: number, h: number, out: THREE.Color) => {
    const n = fbm(x * 0.022, 1, z * 0.022, 4), n2 = fbm(x * 0.11, 5, z * 0.11, 3), d = Math.hypot(x, z);
    out.copy(cA).lerp(cB, smooth(-0.25, 0.35, n)).lerp(cD, smooth(0.16, 0.5, n2) * 0.55);
    if (d > 170 && kit.backdrop) { tmp.copy(far1).lerp(far2, smooth(-0.3, 0.3, n)); if (bd && bd.elev > 250) tmp.lerp(wood, 0.5); out.lerp(tmp, smooth(170, 260, d) * (kit.biome === 'sand' ? 0.8 : 1)); }
    const e = 2, sx = height(x + e, z) - height(x - e, z), sz = height(x, z + e) - height(x, z - e), sl = Math.hypot(sx, sz) / (2 * e);
    out.lerp(rock, smooth(kit.steepRock ? 0.5 : 0.85, kit.steepRock ? 1.1 : 1.7, sl) * 0.85);
    if (kit.water !== 'none') out.lerp(sand, smooth(1.1, 0.1, h) * (kit.water === 'sea' ? 0.95 : 0.55)).lerp(bed, smooth(-0.8, -3, h) * 0.8);
    return out.multiplyScalar(0.92 + n2 * 0.25);
  };
  {
    const N = 200, S = N + 1, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color();
    const push = (x: number, z: number) => { const h = height(x, z); pos.push(x, h, z); colorAt(x, z, h, c); col.push(c.r, c.g, c.b); uv.push(x / (2 * INNER) + 0.5, 0.5 - z / (2 * INNER)); };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) push((i / N - 0.5) * 2 * INNER, (j / N - 0.5) * 2 * INNER);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * S + i; idx.push(a, a + S, a + 1, a + 1, a + S, a + S + 1); }
    if (!kit.cave) {
      const rim: [number, number, number][] = []; for (let i = 0; i < N; i++) rim.push([i / N * 2 - 1, -1, i]); for (let i = 0; i < N; i++) rim.push([1, i / N * 2 - 1, i * S + N]); for (let i = 0; i < N; i++) rim.push([1 - (i / N) * 2, 1, N * S + N - i]); for (let i = 0; i < N; i++) rim.push([-1, 1 - (i / N) * 2, (N - i) * S]);
      let prev = rim.map((r) => r[2]); const K = 42;
      for (let k = 1; k <= K; k++) { const s = INNER * Math.pow(OUTER / INNER, k / K), cur: number[] = []; const f = k / K; for (const [a, b] of rim) { const l = Math.hypot(a, b), rr = 1 + (1 / l - 1) * f; cur.push(pos.length / 3); push(a * s * rr, b * s * rr); }
        for (let i = 0; i < rim.length; i++) { const j = (i + 1) % rim.length; idx.push(prev[i], prev[j], cur[i], prev[j], cur[j], cur[i]); } prev = cur; }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const map = groundCanvas(kit, q.tex), det = canvasTex('ground', 512, DRAW.ground), rk = canvasTex('rock', 512, DRAW.rock), pvT = canvasTex('paver', 512, DRAW.paver); own.push(g, map);
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, map, roughness: 0.95 }); own.push(m);
    m.onBeforeCompile = (s) => { s.uniforms.uD = { value: det }; s.uniforms.uR = { value: rk }; s.uniforms.uP = { value: pvT }; s.vertexShader = 'varying vec3 vWp;varying float vSl;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp=position;vSl=normal.y;'); s.fragmentShader = 'varying vec3 vWp;varying float vSl;uniform sampler2D uD,uR,uP;\n' + s.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', `vec4 pv=texture2D(map,vMapUv);vec3 d1=texture2D(uD,vWp.xz*.22).rgb,d2=texture2D(uD,vWp.xz*.031).rgb;vec3 ds=mix(vec3(1.),d1*1.28,.6)*mix(vec3(1.),d2*1.28,.6);
float st=smoothstep(.86,.68,vSl);vec3 rt=texture2D(uR,vec2(vWp.x+vWp.z,vWp.y)*.12).rgb*1.22;vec3 base=vColor.rgb*mix(ds,rt,st);vec3 pd=mix(d1*1.22,texture2D(uP,vWp.xz*.3125).rgb*1.16,smoothstep(.94,.99,pv.a));diffuseColor.rgb=mix(base,pv.rgb/max(pv.a,.001)*pd,smoothstep(0.,.88,pv.a));`); };
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; group.add(mesh);
  }
  // -------- hang
  if (kit.cave) {
    const { r, h, long } = kit.cave, nu = 96, nv = 40, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], base = lin(kit.cave.color), dk = lin(0x6b5a48), c = new THREE.Color();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = (i / nu) * 6.28319, b = -0.22 + (j / nv) * 1.79, n = fbm(Math.sin(a) * 2.6 + 9, b * 3.2, Math.cos(a) * 2.6, 5), k = 1 + 0.3 * n, cb = Math.cos(b); pos.push(Math.sin(a) * cb * r * k * 1.08, Math.sin(b) * h * k * 1.08, Math.cos(a) * cb * r * k * long * 1.08); c.copy(dk).lerp(base, smooth(-0.35, 0.3, n)); col.push(c.r, c.g, c.b); uv.push((i / nu) * r * 0.8, b * h * 0.12); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); own.push(g); group.add(new THREE.Mesh(g, material('rock')));
  }
  // -------- nước
  let water: THREE.ShaderMaterial | null = null;
  if (kit.water !== 'none') {
    const sea = kit.water === 'sea', n = 150, R = sea ? 3600 : INNER, pos: number[] = [], dep: number[] = [], idx: number[] = [], warp = (t: number) => { const s = Math.abs(t); return Math.sign(t) * (s < 0.72 ? (s / 0.72) * 210 : 210 + ((s - 0.72) / 0.28) ** 2 * (R - 210)); };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 - 1, b = j / n * 2 - 1, x = sea ? warp(a) : a * R, z = sea ? warp(b) : b * R; pos.push(x, 0, z); dep.push(-0.6 - height(x, z)); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, d = [a, a + 1, a + n + 1, a + n + 2].map((k) => dep[k]); if (Math.max(...d) < 0) continue; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('depth', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx); water = waterMaterial(); own.push(g, water);
    const base = new THREE.Color(kit.waterColor); water.uniforms.deep.value = base.clone().multiplyScalar(0.62); water.uniforms.shallow.value = base.clone().lerp(new THREE.Color(0xd9f2df), 0.42);
    const m = new THREE.Mesh(g, water); m.position.y = -0.6; m.renderOrder = 1; group.add(m); const w = water; anim.push((t) => { w.uniforms.t.value = t; });
  }
  // -------- thác
  let falls: THREE.ShaderMaterial | null = null;
  if (kit.falls.length) {
    falls = fallMaterial(); const fm = falls; own.push(fm); const mist: number[] = [], v = new THREE.Vector3();
    for (const f of kit.falls) { const g = new THREE.PlaneGeometry(f.w, f.h, 14, 12), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const t = 0.5 - p.getY(i) / f.h; p.setZ(i, -1.6 * (1 - t) ** 3 + t * 0.9 + 0.25 * Math.sin(p.getX(i) * 1.7)); p.setY(i, p.getY(i) + f.h / 2); } g.applyMatrix4(f.m); own.push(g); const m = new THREE.Mesh(g, fm); m.renderOrder = 2; group.add(m); for (let i = 0; i < 46; i++) { v.set((Math.random() - 0.5) * f.w * 1.1, Math.random() * f.h * 0.22, 1 + Math.random() * 3.5).applyMatrix4(f.m); mist.push(v.x, v.y, v.z); } }
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(mist, 3)); const mm = new THREE.PointsMaterial({ size: 5.5, map: puffTex(), transparent: true, opacity: 0.2, depthWrite: false, color: 0xffffff }); own.push(mg, mm); const pts = new THREE.Points(mg, mm); pts.renderOrder = 3; group.add(pts); anim.push((t) => { fm.uniforms.t.value = t; pts.position.y = Math.sin(t * 0.8) * 0.5 + 0.3; });
  }
  // -------- cây
  const plants = realizePlants(kit, q.plants); group.add(plants);
  // -------- biển chữ
  for (const s of kit.signs) { const t = signTex(s.text, s.w, s.h, s.bg, s.fg, s.vertical), m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 }), o = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, 0.07), m); o.applyMatrix4(s.m); own.push(t, m, o.geometry); group.add(o); }
  // -------- cờ
  if (kit.flags.length) flagMeshes(kit, group, own);
  // -------- vật chuyển động
  for (const d of kit.dyn) {
    const o = buckets(d.kit.buckets); o.position.set(d.x, d.y, d.z); o.rotation.y = d.r; group.add(o); if (d.kit.flags.length) flagMeshes(d.kit, o, own); own.push({ dispose: () => o.traverse((m) => m instanceof THREE.Mesh && m.geometry.dispose()) });
    const ph = d.x * 0.7 + d.z * 0.3; if (d.kind === 'spin') anim.push((t) => { o.rotation.set(0, d.r, 0); o.rotateZ(t * d.speed * 0.8 + ph); }); else anim.push((t) => { o.position.y = d.y + Math.sin(t * 0.9 + ph) * 0.09; o.rotation.x = Math.sin(t * 0.7 + ph) * 0.022; o.rotation.z = Math.cos(t * 0.8 + ph) * 0.03; if (d.kind === 'sail') { const s = Math.sin(t * 0.04 * d.speed + ph) * 26; o.position.x = d.x + Math.sin(d.r) * s; o.position.z = d.z + Math.cos(d.r) * s; } });
  }
  // -------- cảnh xa: rừng / làng / phố
  if (kit.backdrop && !kit.cave) distant(kit, height, group, own, bd);
  // -------- mặt nạ cỏ
  const G = 280, mask = new Uint8Array(G * G); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = i - G / 2 + 0.5, z = j - G / 2 + 0.5; if (kit.grassy > 0 && height(x, z) > 0.15 && !kit.paved(x, z, 0.35)) mask[j * G + i] = 1; }
  for (const b of [...kit.boxes, ...kit.floors]) { const R = Math.hypot(b.hw, b.hd) + 1; for (let z = Math.floor(b.z - R); z <= b.z + R; z++) for (let x = Math.floor(b.x - R); x <= b.x + R; x++) { const dx = x + 0.5 - b.x, dz = z + 0.5 - b.z, i = x + G / 2, j = z + G / 2; if (i >= 0 && j >= 0 && i < G && j < G && Math.abs(dx * b.c - dz * b.s) < b.hw + 0.4 && Math.abs(dx * b.s + dz * b.c) < b.hd + 0.4) mask[j * G + i] = 0; } }
  const grassMask = (x: number, z: number) => { const i = Math.floor(x + G / 2), j = Math.floor(z + G / 2); return i >= 0 && j >= 0 && i < G && j < G && mask[j * G + i] === 1; };
  return { group, height, anim, grassMask, water, falls, color: colorAt, dispose: () => { own.forEach((o) => o.dispose()); st.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose()); plants.traverse((o) => { if (o instanceof THREE.InstancedMesh) { o.geometry.dispose(); o.dispose(); } }); } };
}
export const puffTex = () => canvasTex('puff', 64, (c, s) => { const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, s, s); c.fillStyle = g; c.fillRect(0, 0, s, s); });

const flagMat = new Map<string, THREE.MeshStandardMaterial>();
function flagMeshes(kit: Kit, g: THREE.Group, own: { dispose(): void }[]) {
  for (const f of kit.flags) {
    let m = flagMat.get(f.kind); if (!m) { m = new THREE.MeshStandardMaterial({ map: flagTex(f.kind), side: THREE.DoubleSide, roughness: 0.75, emissive: 0xffffff, emissiveMap: flagTex(f.kind), emissiveIntensity: 0.14 }); m.onBeforeCompile = (s) => { s.uniforms.uW = wind; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float fw=uv.x;transformed.z+=sin(uv.x*7.-uW*4.6+uv.y)*.11*fw*max(1.,position.x*.5);transformed.y-=fw*fw*.12*max(1.,position.x*.4);'); }; flagMat.set(f.kind, m); }
    const sq = f.kind !== 'vn' ? 1 : 0.667, e = new THREE.PlaneGeometry(f.w, f.w * sq, 16, 6); e.translate(f.w / 2, (f.w * sq) / 2, 0); own.push(e); const o = new THREE.Mesh(e, m); o.applyMatrix4(f.m); o.castShadow = true; g.add(o);
  }
}
function distant(kit: Kit, height: HeightFn, g: THREE.Group, own: { dispose(): void }[], bd: Backdrop | null) {
  const r = rng(kit.id.length * 911), m4 = new THREE.Matrix4(), c = new THREE.Color(), qu = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), city = kit.biome === 'city', dry = kit.biome === 'sand' || kit.biome === 'dry';
  const place = (n: number, r0: number, r1: number) => { const o: [number, number, number][] = []; for (let i = 0; i < n * 2 && o.length < n; i++) { const a = r() * 6.283, d = r0 + (r1 - r0) * r() ** 0.8, x = Math.sin(a) * d, z = Math.cos(a) * d, h = height(x, z); if (h > (kit.water === 'none' ? -1e9 : 0)) o.push([x, h, z]); } return o; };
  { const pts = place(city ? 500 : dry ? 380 : bd && bd.elev > 200 ? 1300 : 800, 176, 720), e = plantGeo('bush').leaf!, m = new THREE.MeshStandardMaterial({ vertexColors: true, map: leafTex(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }), im = new THREE.InstancedMesh(e, m, pts.length); own.push(e, m, im); pts.forEach(([x, y, z], i) => { const s = 3.2 + r() * 5 + Math.hypot(x, z) * 0.006; m4.compose(new THREE.Vector3(x, y - s * 0.12, z), qu.setFromAxisAngle(up, r() * 6), new THREE.Vector3(s, s * (0.75 + r() * 0.4), s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.24 + r() * 0.08, 0.2, 0.68 + r() * 0.2)); }); im.computeBoundingSphere(); g.add(im); }
  if (city) {
    const pts = place(kit.skyline ? 620 : 300, 172, 640), e = new THREE.BoxGeometry(1, 1, 1); e.translate(0, 0.5, 0); const wt = canvasTex('win', 256, (k, s, q) => { k.fillStyle = '#eee'; k.fillRect(0, 0, s, s); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { k.fillStyle = q() < 0.5 ? '#7f96a4' : '#97a9b2'; k.fillRect(i * 42.6 + 8, j * 32 + 8, 26, 18); } }), m = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.8 }), im = new THREE.InstancedMesh(e, m, pts.length); own.push(e, m, im);
    const cs = [0xf0e2c4, 0xe6cfa0, 0xdcd8cc, 0xe8c0a0, 0xc9d6d6, 0xf2efe6, 0xd9b48c]; pts.forEach(([x, y, z], i) => { const t = r() < kit.skyline, s = 8 + r() * 12; m4.compose(new THREE.Vector3(x, y - 1, z), qu.setFromAxisAngle(up, Math.round(r() * 4) * 0.3), new THREE.Vector3(s, t ? 34 + r() * 50 : 7 + r() * 13, s * (0.8 + r() * 0.6))); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(t ? 0xb9ccd4 : cs[Math.floor(r() * cs.length)])); }); im.computeBoundingSphere(); g.add(im);
  }
}
