import { expect, it } from 'vitest';
import { SITES } from '../src/data/sites/index.ts';
import { Kit } from '../src/kit/kit.ts';
import { nearCheck } from './near.ts';
import { findPath } from '../src/world/path.ts';
import { Body } from '../src/world/player.ts';

/** Dựng từng địa điểm rồi cho nhân vật đi bộ thật (cùng mô hình va chạm) tới mọi điểm tham quan. Chia phần để chạy song song. */
export const walkPart = (part: number, of: number) => {
  for (const [i, s] of SITES.entries()) if (i % of === part) it(`${s.name}`, () => {
    const k = new Kit(s.id); s.build(k); k.settle(s); nearCheck(k, s.name); expect(k.spots.length).toBeGreaterThanOrEqual(3);
    const cache = new Map<number, number>(), height = (x: number, z: number) => { const a = Math.round(x * 4), c = Math.round(z * 4), key = a * 4096 + c; let v = cache.get(key); if (v === undefined) { v = k.ground(a / 4, c / 4); cache.set(key, v); } return v; };
    const b = new Body(k, height); b.spawn(k.start.x, k.start.z, k.start.y); expect(b.free(b.x, b.z, b.y), 'điểm xuất phát').toBe(true); expect(Math.hypot(b.x - k.start.x, b.z - k.start.z)).toBeLessThan(1.5);
    let from: [number, number, number] = [b.x, b.y, b.z]; for (const p of k.spots) { const r = findPath(b, p.x, p.z, { from, y: p.y, budget: 160000 }); expect(r.ok, `không đi tới được "${p.name}" (còn cách ${r.near.toFixed(1)} m)`).toBe(true); from = r.pts.at(-1) ?? from; }
  }, 20000);
};
