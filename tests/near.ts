import { expect } from 'vitest';
import type { Kit } from '../src/kit/kit.ts';

const bad = (a: number[]) => { for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) return true; return false; };
/** Chi tiết gần và tượng phải hữu hạn; nơi nhìn xấu nhất (mọi ô chạm vòng 62 m quanh một điểm tham quan) phải trong ngân sách tam giác. */
export function nearCheck(k: Kit, name: string) {
  const worst = Math.max(...k.spots.map((s) => { let n = 0; for (const c of k.near.values()) if (Math.max(Math.abs(c.x - s.x), Math.abs(c.z - s.z)) - c.half < 62 * c.k) n += c.b.pos.length / 9; return n; }));
  expect(worst, `${name}: tam giác chi tiết gần`).toBeLessThan(640000);
  for (const c of k.near.values()) expect(bad(c.b.pos) || bad(c.b.nor) || c.b.pos.length !== c.b.nor.length, `${name} ${c.mat}`).toBe(false);
  for (const f of k.figures) expect(f.h > 0 && f.m.elements.every(Number.isFinite), name).toBe(true);
}
