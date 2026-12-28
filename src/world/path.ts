import type { Body } from './player.ts';

const G = 1.1;
export interface Way { ok: boolean; pts: [number, number, number][]; near: number; }
/** A* trên chính mô hình va chạm của nhân vật: chỉ đi được chỗ người chơi đi được. */
export function findPath(b: Body, tx: number, tz: number, o: { y?: number; reach?: number; budget?: number; from?: [number, number, number] } = {}): Way {
  const keep = [b.x, b.y, b.z, b.vy, b.grounded] as const, reach = o.reach ?? 1.8, budget = o.budget ?? 60000;
  const st = o.from ?? [b.x, b.y, b.z], nodes: { p: [number, number, number]; g: number; up: number }[] = [{ p: st, g: 0, up: -1 }], seen = new Map<string, number>(), key = (x: number, y: number, z: number) => `${Math.round(x / G)},${Math.round(z / G)},${Math.round(y / 0.8)}`;
  // heap nhị phân tối giản: [f, chỉ số nút]
  const q: [number, number][] = [], less = (i: number, j: number) => q[i][0] < q[j][0], swap = (i: number, j: number) => { [q[i], q[j]] = [q[j], q[i]]; };
  const put = (f: number, n: number) => { q.push([f, n]); let i = q.length - 1; while (i) { const u = (i - 1) >> 1; if (!less(i, u)) break; swap(i, u); i = u; } };
  const pop = () => { const r = q[0], l = q.pop()!; if (q.length) { q[0] = l; let i = 0; for (;;) { let m = i; const a = 2 * i + 1; if (a < q.length && less(a, m)) m = a; if (a + 1 < q.length && less(a + 1, m)) m = a + 1; if (m === i) break; swap(i, m); i = m; } } return r[1]; };
  const H = (x: number, z: number) => Math.hypot(x - tx, z - tz); let best = 0, bd = H(st[0], st[2]), used = 0, ok = false; put(bd, 0); seen.set(key(...st), 0);
  while (q.length && used < budget) {
    const i = pop(), n = nodes[i], [x, y, z] = n.p, d = H(x, z); if (d < bd) { bd = d; best = i; } if (d < reach && (o.y === undefined || Math.abs(y - o.y) < 1.9)) { ok = true; best = i; break; } if (n.g > seen.get(key(x, y, z))! + 1e-6) continue;
    for (let a = 0; a < 8; a++) {
      const dg = a & 1, dx = Math.round(Math.sin(a * 0.7854)) * G, dz = Math.round(Math.cos(a * 0.7854)) * G, c = dg ? G * 1.414 : G, kn = seen.get(key(x + dx, y, z + dz)); if (kn !== undefined && kn <= n.g + c) continue; used++;
      b.x = x; b.y = y; b.z = z; b.vy = 0; b.grounded = true; b.move(dx, dz, 0.2); if (Math.hypot(b.x - x - dx, b.z - z - dz) > 0.7) continue;
      const h = b.support(b.x, b.z, b.y), k = key(b.x, h, b.z), g = n.g + c + Math.abs(h - y) * 0.6, old = seen.get(k); if (old !== undefined && old <= g) continue; seen.set(k, g); nodes.push({ p: [b.x, h, b.z], g, up: i }); put(g + 1.6 * H(b.x, b.z), nodes.length - 1);
    }
  }
  [b.x, b.y, b.z, b.vy, b.grounded] = keep;
  const pts: Way['pts'] = []; for (let i = best; i > 0; i = nodes[i].up) pts.push(nodes[i].p); pts.reverse(); return { ok, pts, near: bd };
}
