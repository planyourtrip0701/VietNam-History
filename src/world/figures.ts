import * as THREE from 'three';
import { Kit, type Figure } from '../kit/kit.ts';
import { Character, type Outfit } from './character.ts';
import { loadAnimal } from './animals.ts';

type D3 = [number, number, number];
/** Hướng từng đoạn chi trái (+x là bên trái tượng, +z là phía trước): bắp tay, cẳng tay, đùi, cẳng chân. Bên phải soi gương nếu không ghi riêng. */
interface Pose { ua: D3; la: D3; th?: D3; sh?: D3; ruA?: D3; rlA?: D3; rth?: D3; rsh?: D3; y?: number; bend?: number }
const REST: Pose = { ua: [0.24, -1, 0.02], la: [0.1, -1, 0.24], th: [0.07, -1, 0.02], sh: [0.05, -1, -0.02] };
const POSE: Record<string, Pose> = {
  stand: REST, hold: { ...REST, ua: [0.42, -0.95, 0.22], la: [-0.66, 0.12, 0.74] }, robe: { ...REST, ua: [0.42, -0.95, 0.22], la: [-0.66, 0.1, 0.74], th: [0, -1, 0], sh: [0, -1, 0] },
  point: { ...REST, ruA: [-0.4, -0.05, 0.9], rlA: [-0.12, 0.2, 1], rth: [-0.1, -1, 0.22], rsh: [-0.02, -1, -0.06] }, wave: { ...REST, ruA: [-0.75, 0.35, 0.25], rlA: [-0.12, 1, 0.16] },
  sit: { ua: [0.22, -0.95, 0.2], la: [-0.05, -0.32, 0.95], th: [0.2, -0.06, 1], sh: [0.02, -1, 0.02], y: 0.5 }, horse: { ua: [0.2, -0.9, 0.35], la: [-0.3, -0.05, 0.95], th: [0.72, -0.5, 0.5], sh: [0.02, -1, -0.12], y: 0 },
  /** Ngồi lái xe máy: đùi ngang, chân đặt lên gác, hai tay với tới ghi đông. */
  xe: { ua: [0.2, -0.55, 0.85], la: [0.12, -0.12, 1], th: [0.16, -0.12, 1], sh: [0.02, -1, -0.12], y: 0.5 },
  thien: { ua: [0.36, -0.95, 0.1], la: [-0.72, -0.2, 0.66], th: [0.78, -0.1, 0.62], sh: [-0.95, -0.06, 0.12], rth: [-0.78, -0.02, 0.62], rsh: [0.95, 0.04, 0.2], y: 0.1 },
  nam: { ...REST, ua: [0.1, -1, 0.04], la: [-0.02, -1, 0.1], ruA: [-0.62, 0.4, 0.5], rlA: [0.62, 0.7, -0.3], th: [-0.02, -1, 0], sh: [-0.02, -1, 0], rth: [0.02, -1, 0], rsh: [0.02, -1, 0] },
  sinh: { ...REST, ua: [0.4, -0.95, 0.2], la: [-0.5, 0.2, 0.8], ruA: [-0.35, -0.9, 0.25], rlA: [0.25, 0.75, 0.6], th: [0, -1, 0], sh: [0, -1, 0] },
};
const O = (f: boolean, style: Outfit['style'], hat: Outfit['hat'], body?: Outfit['body']): Outfit => ({ id: 'tuong', name: '', note: '', region: '', f, style, hat, body, top: 0, bottom: 0, trim: 0, npc: true });
const WHO: Record<string, Outfit> = {
  quan: O(false, 'nguthan', 'khandong'), 'quan-lon': O(false, 'court', 'royal'), linh: O(false, 'soldier', 'taibeo'), nam: O(false, 'soldier', 'none'), dan: O(false, 'baba', 'non'), nu: O(true, 'tuthan', 'none'), phat: O(false, 'monk', 'shaved'), 'quan-am': O(true, 'tuthan', 'none'), be: O(true, 'baba', 'none', 'be'), cu: O(false, 'baba', 'none', 'ong'), 'dau-me': O(true, 'baba', 'none'),
};
const V = new THREE.Vector3(), P = new THREE.Quaternion(), M = new THREE.Matrix4(), S = new THREE.Matrix4();
const LIMBS = [[7, 8, 'ua', 1], [8, 9, 'la', 1], [11, 12, 'ua', -1], [12, 13, 'la', -1], [14, 15, 'th', 1], [15, 16, 'sh', 1], [18, 19, 'th', -1], [19, 20, 'sh', -1]] as const;
const RIGHT = { ua: 'ruA', la: 'rlA', th: 'rth', sh: 'rsh' } as const;

export const figureGeo = (id: string, pose: string, low: boolean) => person(id, pose, low);
const cache = new Map<string, THREE.BufferGeometry>();
/** Nướng nhân vật ở tư thế cho trước thành lưới tĩnh, chân chạm y = 0, cao đúng 1. */
function person(id: string, pose: string, low: boolean): THREE.BufferGeometry {
  const key = id + pose + low; let out = cache.get(key); if (out) return out;
  const o = WHO[id] ?? WHO.nam, p = POSE[pose] ?? REST, c = new Character(o), b = c.bones; c.lod(low ? 99 : 0);
  for (const q of b) q.quaternion.identity(); const w: THREE.Quaternion[] = []; b.forEach((q) => w.push(q.quaternion.clone()));
  const parent = (i: number): THREE.Quaternion => { P.identity(); const l: THREE.Bone[] = []; let q = b[i].parent as THREE.Bone; while (q?.isBone) { l.unshift(q); q = q.parent as THREE.Bone; } for (const e of l) P.multiply(e.quaternion); return P.clone(); };
  for (const [i, j, k, s] of LIMBS) { const own = s < 0 ? p[RIGHT[k]] : undefined, d = own ?? p[k]; if (!d) continue; const v = new THREE.Vector3(own ? d[0] : d[0] * s, d[1], d[2]).normalize().applyQuaternion(parent(i).invert()); b[i].quaternion.setFromUnitVectors(V.copy(b[j].position).normalize(), v); }
  for (const [i, s] of [[16, 1], [20, -1]] as const) if (p.y === undefined || pose !== 'thien') b[i].quaternion.copy(parent(i).invert()); else b[i].quaternion.setFromAxisAngle(V.set(0, 0, 1), s * 0.5);
  if (id === 'phat') for (const i of [5]) b[i].quaternion.setFromAxisAngle(V.set(1, 0, 0), 0.12);
  c.root.updateMatrixWorld(true);
  const pos: number[] = [], nor: number[] = [], n3 = new THREE.Matrix3(), n = new THREE.Vector3();
  c.root.traverseVisible((q) => {
    const m = q as THREE.SkinnedMesh; if (!m.isMesh || (m.material as THREE.Material).alphaTest > 0) return; const g = m.geometry, A = g.getAttribute('position'), N = g.getAttribute('normal'), I = g.index, cnt = I ? I.count : A.count;
    const sk = m.isSkinnedMesh ? m.skeleton : null; sk?.update(); if (!sk) n3.getNormalMatrix(m.matrixWorld);
    for (let e = 0; e < cnt; e++) {
      const i = I ? I.getX(e) : e; V.fromBufferAttribute(A, i); n.fromBufferAttribute(N, i);
      if (sk) { const j = g.getAttribute('skinIndex'), wt = g.getAttribute('skinWeight'); const e0 = S.elements; e0.fill(0); for (let a = 0; a < 4; a++) { const u = wt.getComponent(i, a); if (!u) continue; M.fromArray(sk.boneMatrices!, j.getComponent(i, a) * 16); for (let r = 0; r < 16; r++) e0[r] += M.elements[r] * u; } V.applyMatrix4(S); n.transformDirection(S); }
      else { V.applyMatrix4(m.matrixWorld); n.applyMatrix3(n3).normalize(); }
      pos.push(V.x, V.y, V.z); nor.push(n.x, n.y, n.z);
    }
  });
  const hd = new THREE.Vector3().setFromMatrixPosition(b[5].matrixWorld), top = c.h - 0.115, rest = b.slice(0, 6).reduce((a, q) => a + q.position.y, 0); const add = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { const f = g.index ? g.toNonIndexed() : g; f.translate(x + hd.x, y - rest + hd.y, z + hd.z - 0.05); pos.push(...f.getAttribute('position').array); nor.push(...f.getAttribute('normal').array); };
  const curl = () => { add(new THREE.SphereGeometry(1, 20, 14).scale(0.098, 0.11, 0.116), 0, top + 0.027, 0.012); };
  if (id === 'nu' || id === 'be') { curl(); add(new THREE.SphereGeometry(0.052, 12, 10), 0, top + 0.03, -0.1); } if (id === 'nam' || id === 'cu') { curl(); }
  if (id === 'dau-me') { // chỉ giữ phần đầu và cổ, cho tượng bán thân khổng lồ
    const y = top - rest + hd.y - 0.2, p2 = pos.splice(0), n2 = nor.splice(0); for (let i = 0; i < p2.length; i += 9) if (p2[i + 1] > y && p2[i + 4] > y && p2[i + 7] > y) for (let j = i; j < i + 9; j++) { pos.push(p2[j]); nor.push(n2[j]); }
    curl(); add(new THREE.SphereGeometry(0.056, 12, 10), 0, top + 0.02, -0.11);
  }
  if (id === 'phat' && low) curl(); if (id === 'phat') { for (let r = 0; r < (low ? 0 : 7); r++) { const a = 0.12 + r * 0.24, nn = Math.max(1, Math.round(Math.sin(a) * 22)); for (let i = 0; i < nn; i++) { const t = (i / nn) * 6.283 + r * 0.4, x = Math.sin(a) * Math.sin(t), z = Math.sin(a) * Math.cos(t), y = Math.cos(a); if (z > 0.55 && y < 0.62) continue; add(new THREE.SphereGeometry(0.0165, 6, 5), x * 0.094, top + 0.018 + y * 0.108, 0.026 + z * 0.114); } } add(new THREE.SphereGeometry(0.045, 12, 9), 0, top + 0.13, 0.005); for (const s of [-1, 1]) add(new THREE.SphereGeometry(1, 8, 8).scale(0.012, 0.042, 0.02), s * 0.09, top - 0.055, 0.03); }
  if (id === 'quan-am') { add(new THREE.LatheGeometry([[0.235, -0.42], [0.2, -0.2], [0.135, -0.06], [0.122, 0.06], [0.09, 0.145], [0.03, 0.21], [0, 0.215]].map(([x, y]) => new THREE.Vector2(x, y)), 26, 0.95, 4.38).scale(1, 1, 0.92), 0, top, 0.012); }
  out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.computeBoundingBox(); const B = out.boundingBox!, lo = pose === 'horse' ? hd.y - 1.1 : B.min.y, k = 1 / (B.max.y - B.min.y); out.translate(0, -lo, 0); out.scale(k, k, k); cache.set(key, out); c.dispose(); return out;
}
/** Chuyển các tượng người thành hình khối của Kit để dùng chung vật liệu đá, đồng với công trình. Cảnh nhiều tượng dùng lưới nhẹ cho tượng nhỏ; `thap` (mức Thấp) nới ngưỡng lên 5 m vì mỗi tượng đầy đủ tốn khoảng 27.000 tam giác. */
export function bakeFigures(kit: Kit, thap = false) {
  const people = kit.figures.filter((f) => f.kind === 'person'), k = kit as unknown as { stack: THREE.Matrix4[]; isFine: boolean };
  for (const f of people) { const g = person(f.id, f.pose, f.near || f.h < 1.4 || (people.length > 6 && f.h < (thap ? 5 : 2.4))).clone().scale(f.h, f.h, f.h); k.stack.push(f.m.clone()); k.isFine = !!f.near; kit.add(f.mat, f.color, g); k.isFine = false; k.stack.pop(); }
}
/** Linh thú đá (voi, ngựa, trâu, chó) tạc theo mô hình thật; mô hình tải xong mới dựng. */
export async function animalFigures(kit: Kit, url: string): Promise<Kit | null> {
  const l = kit.figures.filter((f: Figure) => f.kind === 'animal'); if (!l.length) return null; const out = new Kit('linh-thu'), k = out as unknown as { stack: THREE.Matrix4[] };
  for (const f of l) { const m = await loadAnimal(url, f.id), g = m.geo.clone(); g.deleteAttribute('vid'); g.deleteAttribute('normal'); const pos = g.getAttribute('position'), I = g.index!, key = new Map<string, number>(), weld = Array.from({ length: pos.count }, (_, i) => { const s = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`; if (!key.has(s)) key.set(s, i); return key.get(s)!; });
    for (let i = 0; i < I.count; i++) I.setX(i, weld[I.getX(i)]); g.computeVertexNormals(); g.computeBoundingBox(); const B = g.boundingBox!, s = f.h / (B.max.y - B.min.y); g.translate(-(B.min.x + B.max.x) / 2, -B.min.y, -(B.min.z + B.max.z) / 2).scale(s, s, s); k.stack.push(f.m.clone()); out.add(f.mat, f.color, g); k.stack.pop(); }
  return out;
}
