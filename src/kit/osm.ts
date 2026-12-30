import * as THREE from 'three';
import { rng, hash } from '../core/random.ts';
import type { Kit, Mat, Pave } from './kit.ts';

/** Mặt bằng thật quanh địa điểm (© OpenStreetMap contributors, ODbL), đã xoay về hệ trục của cảnh bởi scripts/build_osm.ts. */
export interface OsmPlan {
  /** Góc (độ) giữa hướng bắc thật và trục -z của cảnh, dùng để xoay địa hình và ảnh vệ tinh cho khớp. */
  a: number;
  /** Nhà: [số tầng, loại mái 0 bằng 1 dốc, x0, z0, x1, z1…] (dm). */
  b: number[][];
  /** Đường: [rộng dm, loại 0 nhựa 1 bê tông 2 đất, x0, z0…]. */
  r: number[][];
  /** Cây: x0, z0, x1, z1… (dm). */
  t: number[];
  /** Mảng cây, rừng: đa giác. */
  w: number[][];
}
const PV: Pave[] = ['asphalt', 'concrete', 'dirt'];
const WALL = [0xe9e2d0, 0xe4d3a8, 0xd9dcd6, 0xe6c9a4, 0xcfd9dc, 0xf0ece2, 0xdcc9b4, 0xc8d4c0, 0xe8d8c8, 0xd4c4a0], ROOF = [0x9a4a30, 0x8b5a40, 0x6f7f8c, 0x7a3f30, 0x8d9396, 0xa35a3a];

/** Hình chữ nhật bao nhỏ nhất theo cạnh dài nhất. */
export function obb(p: number[][]) {
  let best = 0, ang = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length], dx = q[0] - p[i][0], dz = q[1] - p[i][1], l = dx * dx + dz * dz; if (l > best) { best = l; ang = Math.atan2(dz, dx); } }
  const c = Math.cos(ang), s = Math.sin(ang); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, z] of p) { const u = x * c + z * s, v = -x * s + z * c; a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
  const u = (a0 + a1) / 2, v = (b0 + b1) / 2; return { x: u * c - v * s, z: u * s + v * c, hw: (a1 - a0) / 2, hd: (b1 - b0) / 2, ang };
}
export const inside = (p: number[][], x: number, z: number) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };
export const pts = (a: number[], o: number) => { const p: number[][] = []; for (let i = o; i < a.length; i += 2) p.push([a[i] / 10, a[i + 1] / 10]); return p; };

export function applyOsm(kit: Kit, d: OsmPlan) {
  const r = rng(hash(kit.id + 'osm')); kit.north = d.a; kit.real = true; const nen = (o: (typeof kit.paves)[number]) => o.t === 'rect' && !!o.nen, own = kit.paves.filter((o) => !nen(o)); kit.paves = kit.paves.filter(nen); const co = kit.paves.length > 0;
  for (const q of d.r) kit.path(pts(q, 2) as [number, number][], q[0] / 10, PV[q[1]]); kit.paves.push(...own); if (co) kit.plants = kit.plants.filter((p) => p.kind !== 'rice' || (kit.paved(p.x, p.z, 0.3) ?? 'rice').startsWith('rice'));
  for (const q of d.b) house(kit, pts(q, 2), q[0], q[1], r);
  for (let i = 0; i < d.t.length; i += 2) kit.tree('round', d.t[i] / 10, d.t[i + 1] / 10, 0.9 + r() * 0.5);
  for (const w of d.w) { const p = pts(w, 0), x0 = Math.min(...p.map((q) => q[0])), x1 = Math.max(...p.map((q) => q[0])), z0 = Math.min(...p.map((q) => q[1])), z1 = Math.max(...p.map((q) => q[1])), n = Math.min(60, ((x1 - x0) * (z1 - z0)) / 90); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (Math.hypot(x, z) < 190 && inside(p, x, z) && !kit.paved(x, z, 1.5) && !kit.blocked(x, z, 1.5) && kit.ground(x, z) > -0.2) kit.tree(r() < 0.75 ? 'round' : 'bush', x, z, 0.85 + r() * 0.6); } }
}
const OLD = [0xe8bc58, 0xdcaa48, 0xe4c070, 0xd8b46a], AWN = [0xb8402e, 0x2f6a4a, 0x2f5a8a, 0xc8902c, 0x7a7a78], BOARD = [0xc83028, 0x1f5a9a, 0x1f7a4a, 0xe0a820, 0xf0eee8, 0x2a2a2c];
/** Mặt phố: gờ sàn từng tầng, cục nóng điều hòa, mái hiên, biển hiệu và ống nước ở phía quay ra đường. */
export function street(kit: Kit, ps: number[][], top: number, lv: number, col: number, r: () => number) {
  const lt = new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.35).getHex();
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i], b = ps[(i + 1) % ps.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 2.6) continue; const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, road = [4, 8, 12].some((e) => kit.paved(mx + nx * e, mz + nz * e, 0));
    kit.at(mx, top, mz, (Math.atan2(nx, nz) * 180) / Math.PI, () => {
      for (let f = 1; f <= Math.min(lv, 7); f++) kit.box('plaster', lt, l + 0.1, 0.14, 0.24, 0, f * 3.4 - 0.12, 0); if (!road) return; const n = Math.max(1, Math.round(l / 4.5)), w = l / n;
      for (let j = 0; j < n; j++) { const x = (j + 0.5) * w - l / 2; if (r() < 0.62 && !kit.oldTown) { const c = BOARD[Math.floor(r() * BOARD.length)]; kit.box('smooth', c, w * 0.82, 0.62, 0.14, x, 3.12, 0.12); for (let e = 0; e < 5; e++) kit.box('smooth', c === 0xf0eee8 ? 0xb82a24 : 0xf4f0e4, w * (0.05 + r() * 0.05), 0.2, 0.02, x + (e - 2) * w * 0.125, 3.34, 0.2); }
        if (r() < 0.6) kit.sheet('smooth', AWN[Math.floor(r() * AWN.length)], 8, 2, (u, v) => [x + (u - 0.5) * w * 0.86, 3.02 - v * 0.5 - (v === 1 ? 0 : 0.02), 0.08 + v * 1.35]);
        for (let f = 1; f < Math.min(lv, 6); f++) if (r() < 0.4) { const y = f * 3.4 + 0.45, q = x + w * 0.36; kit.box('smooth', 0xdcdcd6, 0.8, 0.56, 0.3, q, y, 0.24); kit.cyl('smooth', 0x3a3c3e, 0.2, 0.2, 0.02, q - 0.12, y + 0.28, 0.4, 12, { rx: 90 }); kit.box('metal', 0x6a6a68, 0.7, 0.04, 0.34, q, y - 0.04, 0.2); } }
      kit.cyl('smooth', 0xb8b6ae, 0.05, 0.05, lv * 3.4, l / 2 - 0.25, 0, 0.09, 6);
    });
  }
}
/** Nhà theo đúng mặt bằng: tường có cửa sổ, ban công; mái bằng có lan can hoặc mái ngói, mái tôn. */
export function house(kit: Kit, p: number[][], lv: number, roof: number, r: () => number, chi = true, /** Cạnh giáp vách nhà bên: tường trơn không cửa. */ kin: number[] = []) {
  if (kit.oldTown) { lv = Math.min(2, lv); roof = 1; }
  const o = obb(p), base = Math.min(...p.map((q) => kit.ground(q[0], q[1]))) - 0.4, top = Math.max(...p.map((q) => kit.ground(q[0], q[1]))), H = top + lv * 3.4 + 0.15, WL = kit.oldTown ? OLD : WALL, col = WL[Math.floor(r() * WL.length)], area = p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) / 2, ps = area > 0 ? p : [...p].reverse();
  const mat = (lv <= 1 ? 'nha1' : lv >= 7 ? 'nha3' : 'nha2') as Mat, off = Math.floor(r() * 8) / 8, P: number[] = [], U: number[] = [], N: number[] = [];
  for (let i = 0; i < ps.length; i++) { const a = ps[i], b = ps[(i + 1) % ps.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) continue; const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, bays = Math.max(1, Math.round(l / 4.2)) / 4, v0 = (base - top) / 3.4 / 4, v1 = (H - top) / 3.4 / 4, tr = l < 2.4 || kin.includes(i), u0 = tr ? 0.985 : off, u1 = tr ? 0.999 : off + bays;
    P.push(b[0], base, b[1], a[0], base, a[1], a[0], H, a[1], b[0], base, b[1], a[0], H, a[1], b[0], H, b[1]); U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let k = 0; k < 6; k++) N.push(nx, 0, nz); }
  const add = (m: Mat, c: number, q: number[], n: number[], u?: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); if (u) { g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.userData.uv = true; } kit.add(m, c, g); };
  add(mat, col, P, N, U); if (chi && Math.hypot(o.x, o.z) < 125) kit.fine(() => street(kit, ps, top, lv, col, r));
  const c = Math.cos(o.ang), s = Math.sin(o.ang), at = (u: number, v: number) => [o.x + u * c - v * s, o.z + u * s + v * c], quad = ps.length === 4 || (o.hw * o.hd * 4) / Math.abs(area) < 1.15;
  if (roof && quad) {
    const e = 0.55, hw = o.hw + e, hd = o.hd + e, h = Math.min(4, o.hd * (r() < 0.5 ? 0.62 : 0.42)), y = H - 0.15, q: number[] = [], n: number[] = [], rc = ROOF[Math.floor(r() * ROOF.length)], hip = r() < 0.35 ? Math.min(o.hd, o.hw * 0.7) : 0, L = Math.hypot(hd, h);
    const face = (a: number[][], nu: number, nv: number, ny: number) => { for (const i of [0, 1, 2, 0, 2, 3]) { const w = at(a[i][0], a[i][1]); q.push(w[0], a[i][2], w[1]); n.push(nu * c - nv * s, ny, nu * s + nv * c); } };
    face([[-hw, hd, y], [hw, hd, y], [hw - hip, 0, y + h], [-hw + hip, 0, y + h]], 0, h / L, hd / L); face([[hw, -hd, y], [-hw, -hd, y], [-hw + hip, 0, y + h], [hw - hip, 0, y + h]], 0, -h / L, hd / L);
    if (hip) { const k = Math.hypot(hip, h); face([[hw, hd, y], [hw, -hd, y], [hw - hip, 0, y + h], [hw - hip, 0, y + h]], h / k, 0, hip / k); face([[-hw, -hd, y], [-hw, hd, y], [-hw + hip, 0, y + h], [-hw + hip, 0, y + h]], -h / k, 0, hip / k); add('tile', rc, q, n); }
    else { add('tile', rc, q, n); q.length = n.length = 0; face([[o.hw, o.hd, y], [o.hw, -o.hd, y], [o.hw, 0, y + h * 0.93], [o.hw, 0, y + h * 0.93]], 1, 0, 0); face([[-o.hw, -o.hd, y], [-o.hw, o.hd, y], [-o.hw, 0, y + h * 0.93], [-o.hw, 0, y + h * 0.93]], -1, 0, 0); add('plaster', col, q, n); }
  } else {
    const tri = THREE.ShapeUtils.triangulateShape(ps.map((v) => new THREE.Vector2(v[0], v[1])), []), q: number[] = [], n: number[] = []; for (const t of tri) { const [a, b, d] = t, up = (ps[b][0] - ps[a][0]) * (ps[d][1] - ps[a][1]) - (ps[b][1] - ps[a][1]) * (ps[d][0] - ps[a][0]) < 0 ? [a, b, d] : [a, d, b]; for (const i of up) { q.push(ps[i][0], H - 0.02, ps[i][1]); n.push(0, 1, 0); } } add('plaster', 0xb0aca2, q, n);
    for (let i = 0; i < ps.length; i++) { const a = ps[i], b = ps[(i + 1) % ps.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 0.5) kit.box('plaster', col, l + 0.1, 0.75, 0.16, (a[0] + b[0]) / 2, H - 0.1, (a[1] + b[1]) / 2, { ry: (-Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI }); }
    // Bồn nước inox và tum thang, chi tiết quen thuộc trên mái nhà ống.
    if (lv < 7 && o.hw > 3 && o.hd > 2 && r() < 0.7) { const w = at((r() - 0.5) * o.hw, 0); if (inside(ps, w[0], w[1])) { kit.box('plaster', col, 2.4, 2.3, 2.6, w[0], H, w[1], { ry: (-o.ang * 180) / Math.PI }); const k = at(o.hw * 0.62, 0); if (inside(ps, k[0], k[1])) kit.cyl('metal', 0xd2d7da, 0.55, 0.55, 1.3, k[0], H + 0.5, k[1], 12); } }
  }
  kit.boxes.push({ x: o.x, z: o.z, hw: o.hw, hd: o.hd, c, s: -s, y0: base, y1: H }); return { ps, top, lv, col };
}
