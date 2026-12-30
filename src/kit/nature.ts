import { fbm, noise3, smooth } from '../core/random.ts';
import { C, type Kit, type Mat } from './kit.ts';

type P3 = [number, number, number];
const GREY: P3 = [0.82, 0.82, 0.78], GREEN: P3 = [0.32, 0.5, 0.2], DARK: P3 = [0.5, 0.5, 0.47];
const lerp3 = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Khối núi đá vôi dựng đứng, đỉnh phủ cây. */
export function karst(k: Kit, x: number, z: number, r: number, h: number, o: { veg?: number; y?: number; color?: number; lean?: number; notch?: boolean; solid?: boolean; sharp?: number } = {}) {
  if (k.hang && k.hang.at(x, z).o < r * 1.2) return; // không đè lên hang
  const sd = k.rand() * 100, y0 = o.y ?? -3, nu = r > 14 ? 40 : 26, nv = r > 14 ? 22 : 15, veg = o.veg ?? 0.75, lean = (o.lean ?? 0.12) * h, la = k.rand() * 6.28, sharp = o.sharp ?? 0.42, /* núi có rừng phủ thì dốc thoải dần lên đỉnh, núi trọc giữ vách dựng */ ph = o.sharp === undefined ? smooth(0.35, 0.65, veg) : 0;
  const f = (u: number, v: number): P3 => {
    const a = u * Math.PI * 2, t = v, sa = Math.sin(a), ca = Math.cos(a);
    let q = Math.pow(1 - Math.pow(t, 2.6 - 0.4 * ph), sharp + 0.08 * ph) * (1.06 - 0.22 * t);
    if (o.notch !== false && y0 < 0) q *= 1 - 0.13 * Math.exp(-(((t * h + y0 - 0.6) / 1.3) ** 2));
    const n = fbm(sa * 1.6 + sd, t * h * 0.045, ca * 1.6 + sd, 4), rib = Math.abs(noise3(sa * 5 + sd, t * 1.3, ca * 5));
    const rr = r * q * (1 + 0.5 * n + 0.14 * rib);
    return [x + sa * rr + Math.sin(la) * lean * t * t, y0 + h * t * (1 + 0.12 * n * t * (1 - t ** 8)), z + ca * rr + Math.cos(la) * lean * t * t];
  };
  k.sheet('rock', o.color ?? 0xffffff, nu, nv, f, [r * 6, h], (p, ny) => {
    const n = fbm(p[0] * 0.09, p[1] * 0.09, p[2] * 0.09, 3), m = fbm(p[0] * 0.045 + sd, p[1] * 0.02, p[2] * 0.045, 2), g = smooth(0.18 - 0.1 * ph, 0.5, ny + n * 0.55 + (veg - 0.7) * 0.7 + ph * (0.3 + m * 0.75)) * smooth(0, 3 - 1.6 * ph, p[1] - 0.5);
    return lerp3(lerp3(GREY, DARK, smooth(-0.3, 0.4, n)), lerp3(lerp3(GREEN, [0.42, 0.56, 0.22], n + 0.4), [0.2, 0.3, 0.12], ph * 0.75), g * Math.min(1, veg * 1.3));
  });
  const nb = Math.round(veg * Math.min(46 + 130 * ph, 6 + (r * h) / (26 - 18 * ph))), n0 = Math.round(veg * Math.min(46, 6 + (r * h) / 26)); let q0 = sd; const them = () => { q0 = (q0 * 9301 + 49.297) % 233.28; return q0 / 233.28; }; // bụi thêm dùng dãy ngẫu nhiên riêng để không xê dịch phần còn lại của cảnh
  for (let i = 0; i < nb; i++) { const rd = i < n0 ? k.rand : them, u = rd(), v = 0.3 - 0.16 * ph + rd() * (0.68 + 0.16 * ph), p = f(u, v), w = k.world(...p); if (w[1] > 1) k.plants.push({ kind: 'bush', x: w[0], y: w[1] - 0.6, z: w[2], s: (1.5 + rd() * (r > 14 ? 2.6 : 1.3)) * (i < n0 ? 1 : 1.35) * (1 + ph * Math.max(0, Math.min(1, r / 26 - 0.8))), r: rd() * 6, tint: rd() }); }
  if (o.solid !== false) k.post(x, z, r * 0.98, h, y0);
}
/** Dãy núi đá nằm rải quanh cảnh (góc theo độ, 0 = nam). */
export function karstRing(k: Kit, n: number, r0: number, r1: number, h0: number, h1: number, a0 = 0, a1 = 360, rr = 0.42) {
  for (let i = 0; i < n; i++) { const a = ((a0 + ((a1 - a0) * (i + k.rand() * 0.7)) / n) * Math.PI) / 180, d = r0 + k.rand() * (r1 - r0), h = h0 + k.rand() * (h1 - h0); karst(k, Math.sin(a) * d, Math.cos(a) * d, h * (rr + k.rand() * 0.18), h); }
}
export function boulder(k: Kit, x: number, z: number, r: number, o: { y?: number; color?: number; sy?: number; solid?: boolean } = {}) {
  const sd = k.rand() * 99, sy = o.sy ?? 0.75, y = o.y ?? 0, gy = k.m.elements[13] === 0 ? k.ground(x, z) : 0;
  k.sheet('rock', o.color ?? 0xd8d2c4, 16, 9, (u, v) => { const a = u * 6.2832, b = (v - 0.5) * Math.PI, c = Math.cos(b), n = 1 + 0.42 * fbm(Math.sin(a) * c * 1.4 + sd, Math.sin(b) * 1.4, Math.cos(a) * c * 1.4, 3); return [x + Math.sin(a) * c * r * n, gy + y + Math.sin(b) * r * sy * n + r * sy * 0.45, z + Math.cos(a) * c * r * n]; }, [r * 5, r * 2.5], (_p, ny) => lerp3([0.78, 0.78, 0.76], [1, 1, 0.98], smooth(-0.4, 0.8, ny)));
  if (o.solid !== false && r > 0.6) k.post(x, z, r * 0.88, r * sy * 1.5 + y, gy);
}
export function boulders(k: Kit, n: number, r0: number, r1: number, s0: number, s1: number, o: { color?: number; a0?: number; a1?: number; minH?: number } = {}) {
  for (let i = 0; i < n; i++) { const a = (((o.a0 ?? 0) + k.rand() * ((o.a1 ?? 360) - (o.a0 ?? 0))) * Math.PI) / 180, r = r0 + k.rand() * (r1 - r0), x = Math.sin(a) * r, z = Math.cos(a) * r; if (k.paved(x, z, 2) || k.ground(x, z) < (o.minH ?? -3.5) || k.blocked(x, z, 2)) continue; boulder(k, x, z, s0 + k.rand() * (s1 - s0), { color: o.color }); }
}
/** Thác: vách đá + nhiều tầng nước đổ + vực. Nước đổ về +z tại gốc toạ độ cục bộ. */
export function waterfall(k: Kit, w: number, h: number, o: { tiers?: number; cliff?: number; veg?: number; split?: number; color?: number; wide?: number } = {}) {
  const t = o.tiers ?? 1, cw = o.wide ?? w * 2.4, th = h / t;
  for (let i = 0; i < t; i++) {
    const y = h - th * (i + 1), z = i * Math.max(3, th * 0.6), W = cw * (1 + i * 0.12);
    k.sheet('rock', o.cliff ?? 0xb9b2a0, 44, 10, (u, v) => {
      const x = (u - 0.5) * W, n = fbm(x * 0.13, v * th * 0.16, i * 9 + 3, 4), gap = Math.abs(x) < w * 0.5 ? 0 : smooth(w * 0.5, w * 0.8, Math.abs(x));
      return [x, y - 2.5 + v * (th + 2.5) + gap * th * 0.22 * v * (1 + n), z - Math.max(0, v - 0.15) * 1.6 + n * 2.4 * (0.35 + gap) + gap * 2.2 * (1 - v)];
    }, [W, th], (p, ny) => { const n = fbm(p[0] * 0.2, p[1] * 0.2, 5, 3); return lerp3([0.6, 0.58, 0.53], GREEN, smooth(0.15, 0.55, ny + n * 0.7) * (o.veg ?? 0.9)); });
    k.sheet('rock', 0x9a937f, 30, 6, (u, v) => { const x = (u - 0.5) * W; return [x, y + th + (Math.abs(x) > w * 0.5 ? smooth(w * 0.5, w * 0.8, Math.abs(x)) * th * 0.22 : -0.25) + fbm(x * 0.1, 0, v * 4, 3) * 1.5 * (i ? 0.2 : 1), z - 1.5 - v * (i ? 3 : 34)]; }, [W, 30], (_p, ny) => lerp3([0.6, 0.58, 0.5], GREEN, smooth(0.5, 0.9, ny)));
    const sp = o.split ?? 1; for (let j = 0; j < sp; j++) k.fall((w / sp) * (sp > 1 ? 0.76 : 1), th + 0.6, (j - (sp - 1) / 2) * (w / sp), y - 0.5, z + 1.1);
    k.solid(W, 7, h + 6, 0, z - 3.2);
  }
  const zz = (t - 1) * Math.max(3, th * 0.6);
  for (let i = 0; i < 12; i++) boulder(k, (k.rand() - 0.5) * w * 1.7, zz + 3 + k.rand() * 6, 0.7 + k.rand() * 1.5, { y: -1, color: 0x8f8a7c, solid: false });
  for (let i = 0; i < 20; i++) { const s = k.rand() < 0.5 ? -1 : 1, x = s * (w * 0.62 + k.rand() * (cw - w) * 0.42), p = k.world(x, h * (1.1 + k.rand() * 0.1), -3 - k.rand() * 14); k.plants.push({ kind: k.rand() < 0.4 ? 'round' : 'bush', x: p[0], y: p[1] - 1, z: p[2], s: 1.4 + k.rand() * 1.4, r: k.rand() * 6, tint: k.rand() }); }
}
/** Nhũ đá, măng đá, cột đá trong hang. */
export function dripstone(k: Kit, n: number, r0: number, r1: number, roofH: (x: number, z: number) => number, o: { color?: number; big?: number; long?: number } = {}) {
  const c = o.color ?? 0xe6d2ae, b = o.big ?? 1, L = o.long ?? 1;
  for (let i = 0; i < n; i++) {
    const a = k.rand() * 6.28, r = r0 + k.rand() * (r1 - r0), x = Math.sin(a) * r, z = Math.cos(a) * r * L; if (k.paved(x, z, 1.5)) continue;
    const H = roofH(x, z), g = k.ground(x, z), t = k.rand(), s = (0.35 + k.rand() * 0.9) * b, sd = k.rand() * 50;
    const cone = (y0: number, len: number, rr: number) => k.sheet('rock', c, 10, 9, (u, v) => { const q = u * 6.2832, w = rr * (Math.pow(1 - v, 0.75) + 0.05) * (1 + 0.22 * noise3(Math.sin(q) * 2 + sd, v * 5, Math.cos(q) * 2)); return [x + Math.sin(q) * w * Math.sign(len), y0 + len * v, z + Math.cos(q) * w]; }, [rr * 6, Math.abs(len)]);
    if (t < 0.42) cone(H + 0.5, -(1.5 + k.rand() * H * 0.45), s); else if (t < 0.75) { cone(g - 0.3, 1 + k.rand() * H * 0.3, s * 1.1); k.post(x, z, s, 3, g); }
    else { k.sheet('rock', c, 12, 12, (u, v) => { const q = u * 6.2832, w = s * 1.1 * (0.6 + 1.6 * (v - 0.5) ** 2 * 1.8) * (1 + 0.25 * noise3(Math.sin(q) * 2 + sd, v * 6, Math.cos(q) * 2)); return [x + Math.sin(q) * w, g - 0.3 + (H + 0.8 - g) * v, z + Math.cos(q) * w]; }, [s * 6, H]); k.post(x, z, s, 6, g); }
  }
}
/** Hang động khép kín: vòm đá, măng nhũ, đèn màu, lối đi. */
export function caveRoom(k: Kit, r: number, h: number, o: { long?: number; color?: number; drips?: number; lights?: number[]; river?: boolean; big?: number; hole?: boolean } = {}) {
  const L = o.long ?? 1; k.backdrop = false; k.cave = { r, h, color: o.color ?? 0xc9b08a, long: L }; k.radius = r * L; k.grassy = 0; k.biome = 'mud'; k.rough(1.6, 0.06, 4);
  if (o.river) k.river([[-r * 0.35, r * L * 1.2], [-r * 0.2, r * L * 0.3], [-r * 0.45, -r * L * 0.4], [-r * 0.2, -r * L * 1.2]], r * 0.4, 2.4);
  k.path([[r * 0.15, r * L * 0.85], [r * 0.3, r * L * 0.35], [r * 0.12, 0], [r * 0.3, -r * L * 0.4], [r * 0.1, -r * L * 0.8]], 3.4, 'wood');
  const roofH = (x: number, z: number) => h * Math.sqrt(Math.max(0.04, 1 - (x / r) ** 2 - (z / (r * L)) ** 2));
  dripstone(k, o.drips ?? 90, r * 0.12, r * 0.92, roofH, { long: L, big: o.big, color: o.color });
  const ls = o.lights ?? [0xffb35c, 0x5cc8ff, 0xff6fa8, 0x7dff9a, 0xffd27a];
  ls.forEach((c, i) => { const a = (i / ls.length) * 6.28 + 0.6; k.lamp(Math.sin(a) * r * 0.55, 3.2, Math.cos(a) * r * L * 0.6, c, 6); });
  for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) { const x = r * 0.2 + s * 2.6, z = (i / 4) * r * L * 0.78, y = k.ground(x, z); if (y > -0.5) k.box('glow', 0xffcf86, 0.12, 0.5, 0.12, x, y, z); }
  k.start = { x: r * 0.15, z: r * L * 0.78, r: 180 };
}
/** Cụm nhà ở làng xếp tự do quanh điểm. */
export function hamlet(k: Kit, n: number, r0: number, r1: number, fn: (k: Kit, i: number) => void, o: { x?: number; z?: number; a0?: number; a1?: number } = {}) {
  const put: [number, number][] = [];
  for (let i = 0, t = 0; i < n && t < 300; t++) {
    const a = (((o.a0 ?? 0) + k.rand() * ((o.a1 ?? 360) - (o.a0 ?? 0))) * Math.PI) / 180, r = r0 + k.rand() * (r1 - r0), x = (o.x ?? 0) + Math.sin(a) * r, z = (o.z ?? 0) + Math.cos(a) * r;
    if (k.paved(x, z, 5) || k.ground(x, z) < 0 || put.some((p) => Math.hypot(p[0] - x, p[1] - z) < 14)) continue;
    put.push([x, z]); const turn = (Math.atan2((o.x ?? 0) - x, (o.z ?? 0) - z) * 180) / Math.PI; k.on(x, z, turn, () => fn(k, i), 1, 6); i++;
  }
}
/** Bậc thang đá leo sườn đồi: chỉ là lối lát, địa hình lo phần dốc. */
export function trail(k: Kit, p: [number, number][], w = 3.2, mat: Mat = 'stone') {
  k.path(p, w, 'stone');
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 0.9), a = (Math.atan2(bx - ax, bz - az) * 180) / Math.PI;
    if (Math.abs(k.ground(ax, az) - k.ground(bx, bz)) / L < 0.09) continue;
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; k.box(mat, mat === 'brick' ? C.brick : C.stone, w, 0.6, 0.5, x, k.ground(x, z) - 0.48, z, { ry: a }); }
  }
}
