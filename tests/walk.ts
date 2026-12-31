import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { storyHash } from '../scripts/lib/hash.ts';
import { fidelityOf } from '../src/data/knowledge/fidelity.ts';
import { SITES } from '../src/data/sites/index.ts';
import { Kit } from '../src/kit/kit.ts';
import { nearCheck } from './near.ts';
import { cuaCheck } from './cua.ts';
import { findPath } from '../src/world/path.ts';
import { Body } from '../src/world/player.ts';
import { siteStory } from '../src/ui/story.ts';

const VOICE = (JSON.parse(readFileSync('public/data/loi/index.json', 'utf8')) as { hash: Record<string, string> }).hash;

/** Dựng từng địa điểm rồi cho nhân vật đi bộ thật (cùng mô hình va chạm) tới mọi điểm tham quan. Chia phần để chạy song song. */
export const walkPart = (part: number, of: number) => {
  for (const [i, s] of SITES.entries()) if (i % of === part) it(`${s.name}`, () => {
    const k = new Kit(s.id); s.build(k); k.settle(s); expect(fidelityOf(s.id).origins.includes('scan'), 'ghi là bản quét phải khớp cảnh').toBe(k.scans.length > 0); nearCheck(k, s.name); cuaCheck(k); expect(k.spots.length).toBeGreaterThanOrEqual(3); expect(VOICE[s.id], 'lời đã đổi, cần dựng lại giọng (docs/INSTALLATION.md)').toBe(storyHash(siteStory(s, k.spots)));
    const cache = new Map<number, number>(), height = (x: number, z: number) => { const a = Math.round(x * 4), c = Math.round(z * 4), key = a * 4096 + c; let v = cache.get(key); if (v === undefined) { v = k.ground(a / 4, c / 4); cache.set(key, v); } return v; };
    const b = new Body(k, height); b.spawn(k.start.x, k.start.z, k.start.y); expect(b.free(b.x, b.z, b.y), 'điểm xuất phát').toBe(true); expect(Math.hypot(b.x - k.start.x, b.z - k.start.z)).toBeLessThan(1.5);
    let from: [number, number, number] = [b.x, b.y, b.z]; for (const p of k.spots) { let r = findPath(b, p.x, p.z, { from, y: p.y, budget: 160000 }); if (!r.ok) r = findPath(b, p.x, p.z, { from, y: p.y, g: 0.55, budget: 400000 }); /* cầu thang trong nhà lọt lưới 1,1 m, ứng dụng cũng đổi lưới */ expect(r.ok, `không đi tới được "${p.name}" (còn cách ${r.near.toFixed(1)} m)`).toBe(true); from = r.pts.at(-1) ?? from; }
    // nhìn thấy cửa là phải vào được: mọi phòng đều có lối đi thật từ điểm xuất phát
    const st: [number, number, number] = [b.x, b.y, b.z]; for (const q of k.rooms) { if (Math.hypot(q.tx, q.tz) > k.radius - 4) continue; let near = 0; const ok = [1.1, 0.7, 0.5, 0.4].some((g) => { const r = findPath(b, q.tx, q.tz, { from: st, y: q.y0, reach: 2.2, g, budget: 600000 }); near = r.near; return r.ok; }); expect(ok, `không vào được phòng "${q.name}" (còn cách ${near.toFixed(1)} m)`).toBe(true); }
  }, 40000);
};
