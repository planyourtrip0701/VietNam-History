import * as THREE from 'three';
import type { Kit, ScanRef } from '../kit/kit.ts';

/** Bản quét 3D thật của di tích (photogrammetry), hai mức chi tiết. */
interface Part { n: number; lo: number[]; hi: number[]; V: string; U: string; I: string }
interface Raw { f: { cs: number; gx: number; gz: number; x0: number; z0: number; h: string; w: string }; size: number[]; tr: [x: number, y: number, z: number, h: number][]; m: Part[] }
const bytes = (s: string) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
export interface ScanData { raw: Raw; h: Int16Array; w: Uint8Array; maps: THREE.Texture[] }
const cache = new Map<string, Promise<ScanData>>();
/** Ảnh quét thu còn một nửa mỗi chiều, cho mức Thấp: ảnh 4096 điểm chiếm 85 MB trên GPU, bản thu chiếm 21 MB. */
function thuNho(t: THREE.Texture) { const i = t.image as HTMLImageElement, c = document.createElement('canvas'); c.width = i.width >> 1; c.height = i.height >> 1; const g = c.getContext('2d'); if (!g) return t; g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); return new THREE.CanvasTexture(c); }
export function loadScan(url: string, id: string, thap = false) {
  const khoa = id + (thap ? ':thap' : ''); let p = cache.get(khoa); if (!p) { p = (async () => { const r = await fetch(`${url}${id}.json`); if (!r.ok) throw new Error(id); const raw = (await r.json()) as Raw, l = new THREE.TextureLoader(), maps = (await Promise.all(raw.m.map((_, i) => l.loadAsync(`${url}${id}_${i}.jpg`)))).map((t) => (thap ? thuNho(t) : t)); for (const t of maps) { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; } return { raw, h: new Int16Array(bytes(raw.f.h)), w: new Uint8Array(bytes(raw.f.w)), maps }; })(); p.catch(() => cache.delete(khoa)); cache.set(khoa, p); } return p;
}
/** Độ cao và vật chắn của bản quét, trong toạ độ cảnh. */
export function scanField(list: { s: ScanRef; d: ScanData }[]) {
  const at = (x: number, z: number, f: (d: ScanData, i: number, y: number) => number | null) => { for (const { s, d } of list) { const a = (s.r * Math.PI) / 180, c = Math.cos(a), q = Math.sin(a), dx = x - s.x, dz = z - s.z, lx = dx * c - dz * q, lz = dx * q + dz * c, g = d.raw.f, i = Math.floor((lx / s.s - g.x0) / g.cs), j = Math.floor((lz / s.s - g.z0) / g.cs); if (i < 0 || j < 0 || i >= g.gx || j >= g.gz) continue; const v = f(d, j * g.gx + i, s.y); if (v !== null) return v; } return null; };
  return { h: (x: number, z: number) => at(x, z, (d, i, y) => (d.h[i] < -9000 ? null : y + d.h[i] / 100)), wall: (x: number, z: number) => at(x, z, (d, i) => d.w[i]) === 1 };
}
export function scanMesh({ s, d }: { s: ScanRef; d: ScanData }) {
  const g = new THREE.Group(); g.position.set(s.x, s.y, s.z); g.rotation.y = (s.r * Math.PI) / 180; g.scale.setScalar(s.s); const own: THREE.BufferGeometry[] = [], lod = new THREE.LOD(), lv = [new THREE.Group(), new THREE.Group()];
  // Ảnh chụp đã có sẵn bóng nắng; bản nhẹ (mức 1) lo phần đổ bóng cho cả hai mức.
  const geo = d.raw.m.map((m) => { const V = new Uint16Array(bytes(m.V)), P = new Float32Array(V.length), I = new Uint32Array(bytes(m.I)), a = new THREE.BufferGeometry(); for (let k = 0; k < V.length; k++) P[k] = m.lo[k % 3] + (V[k] / 65535) * (m.hi[k % 3] - m.lo[k % 3]); a.setAttribute('position', new THREE.BufferAttribute(P, 3)); a.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bytes(m.U)), 2, true)); a.setIndex(new THREE.BufferAttribute(I, 1)); normals(a, P, I); own.push(a); return a; });
  geo.forEach((a, i) => { const o = new THREE.Mesh(a, new THREE.MeshStandardMaterial({ map: d.maps[i], roughness: 0.92, side: THREE.DoubleSide, color: new THREE.Color(1.25, 1.25, 1.25) })); o.receiveShadow = true; o.castShadow = i === 1; lv[i].add(o); });
  { const sh = new THREE.Mesh(geo[1], new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; lv[0].add(sh); }
  lod.addLevel(lv[0], 0); lod.addLevel(lv[1], Math.max(45, d.raw.size[0] * 0.9)); g.add(lod); return { g, dispose: () => { own.forEach((q) => q.dispose()); g.traverse((o) => { if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose(); }); } };
}
/** Pháp tuyến hàn theo vị trí để mối nối ảnh không lộ đường gãy. */
function normals(g: THREE.BufferGeometry, P: Float32Array, I: Uint32Array) {
  const n = P.length / 3, key = new Map<string, number>(), w = new Uint32Array(n), N = new Float32Array(P.length); for (let i = 0; i < n; i++) { const k = `${P[i * 3].toFixed(3)},${P[i * 3 + 1].toFixed(3)},${P[i * 3 + 2].toFixed(3)}`, v = key.get(k); if (v === undefined) { key.set(k, i); w[i] = i; } else w[i] = v; }
  for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [w[I[t]], w[I[t + 1]], w[I[t + 2]]]) { N[q * 3] += x; N[q * 3 + 1] += y; N[q * 3 + 2] += z; } }
  const o = new Float32Array(P.length); for (let i = 0; i < n; i++) { const q = w[i] * 3, l = Math.hypot(N[q], N[q + 1], N[q + 2]) || 1; o[i * 3] = N[q] / l; o[i * 3 + 1] = N[q + 1] / l; o[i * 3 + 2] = N[q + 2] / l; } g.setAttribute('normal', new THREE.BufferAttribute(o, 3));
}
/** Trồng cây đúng vị trí và chiều cao đo được trong bản quét. */
export function scanTrees(kit: Kit, list: { s: ScanRef; d: ScanData }[]) {
  for (const { s, d } of list) for (const [x, y, z, h] of d.raw.tr) { const a = (s.r * Math.PI) / 180, X = s.x + x * Math.cos(a) + z * Math.sin(a), Z = s.z - x * Math.sin(a) + z * Math.cos(a); kit.plantAt(h < 2.6 ? 'bush' : 'round', X, s.y + y - 0.1, Z, h < 2.6 ? h / 1.7 : h / 8.5); }
}
