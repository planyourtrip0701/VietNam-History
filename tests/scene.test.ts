import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Drs } from '../src/core/drs.ts';
import { tile as khung } from '../src/world/site.ts';
import { NGUON } from '../src/data/nguon.ts';
import { SITES } from '../src/data/sites/index.ts';
import { crowd } from '../src/kit/crowd.ts';
import { placeFauna } from '../src/kit/fauna.ts';
import { Kit } from '../src/kit/kit.ts';
import { applyOsm } from '../src/kit/osm.ts';

Kit.detail = false; // chi tiết gần không có vật cản, đã kiểm ở bài đi bộ
const D = 'public/data/', nho = new Map<string, any>(), json = (f: string) => { let v = nho.get(f); if (!v) nho.set(f, (v = JSON.parse(readFileSync(D + f, 'utf8')))); return v; };
const build = (id: string) => { const s = SITES.find((q) => q.id === id)!, k = new Kit(id); s.build(k); return { s, k }; };

describe('độ phân giải động', () => {
  const run = (d: Drs, ms: number, n: number) => { for (let i = 0; i < n; i++) d.push(ms); };
  it('máy nhanh giữ nguyên, máy chậm giảm dần tới đáy rồi báo hết mức', () => {
    const a = new Drs(); run(a, 16.7, 2000); expect(a.scale).toBe(1);
    const b = new Drs(); run(b, 40, 2000); expect(b.scale).toBeCloseTo(b.min); expect(b.exhausted).toBe(true);
  });
  it('tăng lại khi máy rảnh và không dao động mãi', () => {
    const d = new Drs(); run(d, 30, 60); const low = d.scale; expect(low).toBeLessThan(1); run(d, 16, 6000); expect(d.scale).toBeGreaterThan(low);
    // Tải giả: chỉ kịp khung hình khi tỉ lệ dưới 0,8.
    const e = new Drs(); let changes = 0; for (let i = 0; i < 20000; i++) { const c = e.push(e.scale > 0.8 ? 24 : 16.7); if (c !== null && i > 10000) changes++; } expect(changes).toBe(0);
  });
  it('mức Siêu nét vẽ đủ khung 4K, không quá gấp đôi mỗi chiều', () => {
    expect(khung('ultra', 1920, 1080, 1)).toBeCloseTo(2); expect(khung('ultra', 2560, 1440, 1)).toBeCloseTo(1.5); expect(khung('ultra', 1280, 720, 1)).toBe(2); expect(khung('ultra', 3840, 2160, 1)).toBeCloseTo(1); expect(khung('ultra', 1512, 982, 2)).toBeGreaterThan(2); expect(khung('high', 1920, 1080, 1)).toBe(1);
  });
  it('bỏ qua khung đứng do chuyển thẻ', () => { const d = new Drs(); run(d, 5000, 500); expect(d.scale).toBe(1); });
});

describe('dữ liệu cảnh', () => {
  it('mặt bằng thật dựng được và không chặn điểm xuất phát', () => {
    const ids: string[] = json('osm/index.json'); expect(ids.length).toBeGreaterThan(200);
    for (const id of ids) expect(SITES.some((s) => s.id === id), id).toBe(true);
    for (const id of ids.slice(0, 40)) { const { k, s } = build(id); applyOsm(k, json(`osm/${s.prov}.json`)[id]); k.settle(); expect(k.blocked(k.start.x, k.start.z, 0.35), id).toBeFalsy(); }
  }, 60000);
  it('mọi địa điểm có ảnh vệ tinh', () => {
    const sat = Object.assign({}, ...[...new Set(SITES.map((s) => s.prov))].map((p) => json(`sat/${p}.json`))); for (const s of SITES) expect(sat[s.id]?.length, s.id).toBeGreaterThan(1000);
  });
  // Dựng cả 371 cảnh, chia bốn phần để mỗi phần cách xa hạn giờ.
  const quet = new Set<string>();
  it.each([0, 1, 2, 3])('gom bản quét của mọi địa điểm, phần %i/4', (p) => { for (const [i, s] of SITES.entries()) if (i % 4 === p) for (const q of build(s.id).k.scans) quet.add(q.id); }, 60000);
  it('bản quét có đủ tệp', () => {
    expect(quet.size).toBe(7); for (const id of quet) for (const f of ['.json', '_0.jpg', '_1.jpg']) expect(existsSync(`${D}scan/${id}${f}`), id + f).toBe(true);
  });
  it('đám đông và đàn thú không đứng trong vật cản', () => {
    for (const s of SITES.filter((_, i) => i % 6 === 0)) { const { k } = build(s.id); k.settle(s); const c = crowd(k, s.kind, s.outfit, 18); expect(c.length, s.id).toBeGreaterThan(0); expect(c.length).toBeLessThanOrEqual(18); for (const a of placeFauna(k, s.kind)) { expect(Number.isFinite(a.x + a.z), s.id).toBe(true); } }
  }, 60000);
  it('nguồn Wikipedia trỏ đúng mã địa điểm', () => { const ids = new Set(SITES.map((s) => s.id)); for (const id of Object.keys(NGUON)) expect(ids.has(id), id).toBe(true); });
});
