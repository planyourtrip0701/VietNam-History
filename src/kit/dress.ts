import { hash, rng } from '../core/random.ts';
import * as D from './detail.ts';
import type { Kit, Theme } from './kit.ts';

type Item = [w: number, r: number, side: 'in' | 'out', fn: (k: Kit, v: number) => void];
/** Mỗi món: tần suất, bán kính chiếm chỗ, quay vào lối đi hay đặt dọc theo lối, cách dựng. */
const bench: Item = [3, 1, 'in', (k, v) => D.bench(k, v)], pot: Item = [4, 0.4, 'in', (k, v) => D.potted(k, v, 1.1)], bonsai: Item = [3, 0.6, 'in', (k, v) => D.bonsai(k, 1, v)], bin: Item = [1.4, 0.35, 'in', (k, v) => D.bin(k, v % 2 ? 0x2f6a4a : 0x5a6a70)], stone: Item = [2.4, 0.7, 'in', (k, v) => D.rock(k, 0.55 + (v % 5) * 0.14, v)], stoneB: Item = [1.6, 1.3, 'in', (k) => D.stoneSet(k)], jar: Item = [2, 0.5, 'in', (k, v) => { D.jar(k, 1, v % 2 ? 0x6a4630 : 0x54402e); k.at(0.8, 0, 0.25, 0, () => D.jar(k, 0.72, 0x7a5236)); }];
const bikes = (n: number): Item => [2.6, 1.3 + n * 0.3, 'out', (k, v) => { for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * 0.72, 0, (i % 2) * 0.12, 6 + (i * 7 + v) % 9, () => ((i + v) % 5 === 4 ? D.bicycle(k, v + i) : D.motorbike(k, v + i * 3))); }], cart: Item = [1.3, 1.5, 'in', (k, v) => D.foodCart(k, ['NƯỚC MÍA', 'BÁNH MÌ', 'TRÀ ĐÁ', 'CHÈ – NƯỚC DỪA'][v % 4], v)], cafe: Item = [1.8, 1.4, 'in', (k, v) => { D.cafe(k, v); k.at(0, 0, -0.75, 0, () => D.umbrella(k, [0xc8463a, 0x2f7a8a, 0xd8a030][v % 3], 1.4)); }], pole: Item = [1.6, 0.95, 'out', (k) => D.shoulderPole(k)];
const SET: Record<Theme, { gap: number; max: number; items: Item[] }> = {
  /** Sân đền chùa: cây cảnh, chậu, ghế, bàn đá. Không rải đá tảng hay chum vại giữa sân thờ tự. */
  den: { gap: 9, max: 20, items: [bonsai, pot, bench, stoneB, bin] },
  lang: { gap: 6, max: 34, items: [jar, stone, [1.6, 1.5, 'in', (k) => D.hay(k, 0.85)], [1.8, 0.8, 'in', (k) => D.woodpile(k)], [1.4, 2.2, 'out', (k) => D.clothesline(k)], [2, 0.8, 'in', (k, v) => { D.dryTray(k, [0xc23a20, 0xd8b050, 0x8a5a30][v % 3]); k.at(1.5, 0, 0.2, 0, () => D.dryTray(k, 0xd8b050)); }], [2, 0.9, 'out', (k, v) => D.bicycle(k, v)], [3, 1.6, 'out', (k) => D.bambooFence(k, 3.4, 0.95)], pot, bench, [1, 1, 'out', (k, v) => D.motorbike(k, v)], [0.5, 1.2, 'in', (k) => D.well(k)]] },
  pho: { gap: 5, max: 46, items: [bikes(4), bikes(3), bench, pot, bin, cart, cafe, pole, bench] },
  bien: { gap: 9, max: 22, items: [bench, cafe, bin, bikes(3), cart, pot, stone] },
  nui: { gap: 7, max: 34, items: [stone, stone, bench, bin, stone, [1, 0.8, 'in', (k) => D.woodpile(k)]] },
  'lich-su': { gap: 6.5, max: 30, items: [bench, pot, bin, bonsai, stoneB, pot] },
  /** Phế tích, khu khảo cổ: chỉ có ghế nghỉ, thùng rác và đá, không bày chậu cảnh. */
  'phe-tich': { gap: 13, max: 12, items: [bench, stone, stone, bin] },
  khong: { gap: 99, max: 0, items: [] },
};
/** Bày đồ vật dọc mép lối đi và sân lát, gần điểm tham quan trước; chừa lối, cửa và tầm nhìn vào công trình. */
export function dress(k: Kit, title = '') {
  if (k.cave) return; const th = k.theme ?? ({ city: 'pho', sand: 'bien', forest: 'nui', rock: 'nui', grass: 'den', red: 'lang', dry: 'lich-su', mud: 'lang' } as const)[k.biome], S = SET[th], r = rng(hash(k.id + 'bay')), st = k.start, put: [number, number, number][] = [], cand: { x: number; z: number; nx: number; nz: number; w: number }[] = [];
  const add = (x: number, z: number, nx: number, nz: number) => { if (Math.hypot(x, z) < k.radius - 4) cand.push({ x, z, nx, nz, w: Math.min(Math.hypot(x - st.x, z - st.z), ...k.spots.map((s) => Math.hypot(s.x - x, s.z - z) * 0.9 + 3)) + r() * 14 }); };
  const along = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number, off: number) => { const L = Math.hypot(bx - ax, bz - az); for (let d = S.gap * (0.3 + r() * 0.4); d < L; d += S.gap * (0.75 + r() * 0.5)) { const t = d / L; add(ax + (bx - ax) * t + nx * off, az + (bz - az) * t + nz * off, -nx, -nz); } };
  for (const p of k.paves) {
    if (!['brick', 'stone', 'dirt', 'concrete', 'wood', 'sand'].includes(p.s)) continue;
    if (p.t === 'path') for (let i = 0; i < p.p.length - 1; i++) { const [a, b] = [p.p[i], p.p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; for (const s of [-1, 1]) along(a[0], a[1], b[0], b[1], nx * s, nz * s, p.w / 2 + 0.85); }
    else if (p.t === 'circle') { const n = Math.floor((p.rad * 6.283) / S.gap); for (let i = 0; i < n; i++) { const a = ((i + r() * 0.5) / n) * 6.283; add(p.x + Math.sin(a) * (p.rad - 0.9), p.z + Math.cos(a) * (p.rad - 0.9), -Math.sin(a), -Math.cos(a)); } }
    else { const c = Math.cos((p.r * Math.PI) / 180), s = Math.sin((p.r * Math.PI) / 180), W = p.w / 2 - 1, H = p.d / 2 - 1, q = (x: number, z: number): [number, number] => [p.x + x * c + z * s, p.z - x * s + z * c]; if (W < 2 || H < 2) continue; for (const [a, b, n] of [[q(-W, -H), q(-W, H), [c, -s]], [q(W, -H), q(W, H), [-c, s]], [q(-W, H), q(W, H), [-s, -c]]] as [[number, number], [number, number], [number, number]][]) along(a[0], a[1], b[0], b[1], -n[0], -n[1], 0); }
  }
  const L = Math.hypot(st.x, st.z) || 1, ux = st.x / L, uz = st.z / L, free = (x: number, z: number, q: number) => {
    const g = k.stand(x, z); if ((k.hang && k.hang.at(x, z).o < 1) || k.rooms.some((r) => { const dx = x - r.x, dz = z - r.z; return Math.abs(dx * r.c - dz * r.s) < r.hw + q + 0.4 && Math.abs(dx * r.s + dz * r.c) < r.hd + q + 0.4; }) || g < 0.02 - (k.water === 'none' ? 9 : 0) || k.blocked(x, z, q + 0.35)) return false;
    if ([5, -5].some((e) => Math.abs(k.ground(x + e, z) - g) > 1 || Math.abs(k.ground(x, z + e) - g) > 1)) return false;
    if (Math.abs(k.ground(x + q, z) - g) > 0.22 + q * 0.06 || Math.abs(k.ground(x, z + q) - g) > 0.22 + q * 0.06 || Math.abs(k.ground(x - q, z - q) - g) > 0.26 + q * 0.06) return false;
    if (Math.hypot(x - st.x, z - st.z) < q + 4 || k.spots.some((s) => Math.hypot(s.x - x, s.z - z) < q + 2.6) || k.npcs.some((n) => Math.hypot(n.x - x, n.z - z) < q + 0.9) || put.some((p) => Math.hypot(p[0] - x, p[1] - z) < q + p[2] + 1.1) || k.plants.some((p) => !['rice', 'lotus', 'reed'].includes(p.kind) && Math.hypot(p.x - x, p.z - z) < q + 0.5)) return false;
    // Không đặt giữa trục chính và không bịt lối nhỏ.
    const a = x * ux + z * uz; if (Math.abs(x * uz - z * ux) < 1.7 + q && a > -6 && a < L + 20) return false;
    return !k.paves.some((p) => p.t === 'path' && p.w < 9 && p.p.some((e, i) => i && dist(p.p[i - 1], e, x, z) < p.w / 2 + q * 0.75));
  };
  const place = (c: (typeof cand)[number], q: number, side: 'in' | 'out', fn: () => void) => { const x = c.x - c.nx * Math.max(0, q - 0.8), z = c.z - c.nz * Math.max(0, q - 0.8); if (!free(x, z, q)) return false; put.push([x, z, q]); const a = (Math.atan2(c.nx, c.nz) * 180) / Math.PI; k.at(x, k.stand(x, z), z, a + (side === 'in' ? 0 : 0), () => { k.fine(fn); k.post(0, 0, Math.max(0.25, q * 0.72), 1.2); }); return true; };
  cand.sort((a, b) => a.w - b.w); if (!cand.length) return;
  // Bảng giới thiệu ngay gần lối vào.
  if (title) { const b = [...cand].sort((a, c) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(c.x - st.x, c.z - st.z)); for (const c of b.slice(0, 40)) { const x = c.x, z = c.z; if (!free(x, z, 1)) continue; put.push([x, z, 1]); k.at(x, k.stand(x, z), z, (Math.atan2(st.x - x, st.z - z) * 180) / Math.PI, () => { D.infoBoard(k, title); k.solid(2, 0.4, 2); }); break; } }
  const tot = S.items.reduce((a, i) => a + i[0], 0); let last: Item | null = null;
  for (const c of cand) { if (put.length >= S.max) break; let w = r() * tot, it = S.items[0]; for (const i of S.items) { w -= i[0]; if (w <= 0) { it = i; break; } } const v = Math.floor(r() * 1000); if (it === last && r() < 0.7) it = S.items[(S.items.indexOf(it) + 1) % S.items.length]; if (place(c, it[1], it[2], () => it[3](k, v))) last = it; }
}
function dist(a: [number, number], b: [number, number], x: number, z: number) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }
