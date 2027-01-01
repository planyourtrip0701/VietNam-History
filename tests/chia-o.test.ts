import { describe, expect, it } from 'vitest';
import { Kit } from '../src/kit/kit.ts';
import { chiaO } from '../src/world/realize.ts';
import { byId } from '../src/data/sites/index.ts';

const dem = (l: Iterable<[string, { pos: number[]; gay: number[]; uv: number[] }]>) => { const r: Record<string, number> = {}; let gay = 0, uv = 0, tong = 0; for (const [m, q] of l) { r[m] = (r[m] ?? 0) + q.pos.length / 9; gay += q.gay.length; uv += q.uv.length; for (const v of q.pos) tong += Math.round(v * 1000); } return { r, gay, uv, tong }; };
describe('chia ô khối tĩnh', () => {
  it('giữ đủ mọi tam giác của từng vật liệu và thật sự chia nhỏ cảnh lớn', () => {
    const k = new Kit('van-mieu'); byId('van-mieu')!.build(k); const truoc = dem(k.buckets), so = k.buckets.size, o = chiaO(k.buckets); expect(dem(o)).toEqual(truoc); expect(o.length).toBeGreaterThan(so);
  });
});
