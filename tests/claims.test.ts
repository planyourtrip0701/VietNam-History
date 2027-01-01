import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import checked from '../src/data/knowledge/claims-checked.json';
import { CLAIMS } from '../src/data/knowledge/claims.ts';
import { CLAIM_LABEL, SOURCE_TIER } from '../src/data/knowledge/schema.ts';
import { sourceById } from '../src/data/knowledge/sources.ts';
import { byId } from '../src/data/sites/index.ts';

const all = Object.entries(CLAIMS).flatMap(([site, l]) => l.map((c) => ({ key: `${site}/${c.id}`, site, c }))), items = checked.items as Record<string, { ok: string[] }>;
describe('sổ khẳng định', () => {
  it('năm nơi chuẩn đều có sổ và có nguồn bậc 1', () => {
    for (const id of ['van-mieu', 'my-son', 'trang-an', 'thac-ban-gioc', 'son-doong']) expect(CLAIMS[id].some((c) => c.citations.some((q) => SOURCE_TIER[sourceById(q.source)!.type] === 1)), id).toBe(true);
  });
  it('mã không trùng, địa điểm và tệp dựng có thật', () => { expect(new Set(all.map((a) => a.key)).size).toBe(all.length); for (const { site, c, key } of all) { expect(byId(site), key).toBeTruthy(); expect(existsSync(c.asset), key).toBe(true); } });
  it('bản soát khớp với sổ: mọi trích dẫn đã được tìm thấy trên nguồn', () => {
    expect(Object.keys(items).sort()).toEqual(all.map((a) => a.key).sort());
    for (const { key, c } of all) { expect(items[key].ok, key).toEqual(c.citations.map((q) => q.source)); for (const q of c.citations) { expect(q.find.length, key).toBeGreaterThan(0); expect((checked.accessed as Record<string, string>)[q.source], q.source).toMatch(/^\d{4}-\d\d-\d\d$/); } }
  });
  it('mức tin cậy đúng điều kiện', () => {
    for (const { key, c } of all) { const s = c.citations.map((q) => sourceById(q.source)!), best = Math.min(9, ...s.map((x) => SOURCE_TIER[x.type]));
      if (c.level === 'verified') { expect(new Set(s.map((x) => x.publisher)).size, key).toBeGreaterThan(1); expect(best, key).toBe(1); }
      if (c.level === 'supported') { expect(s.length, key).toBeGreaterThan(0); if (best > 3) expect(c.note, key).toBeTruthy(); }
      if (!['verified', 'supported'].includes(c.level)) expect(c.note?.length ?? 0, key).toBeGreaterThan(10); }
  });
  it('sổ bất định khớp dữ liệu', () => { const t = readFileSync('docs/HISTORICAL_UNCERTAINTY_REGISTER.md', 'utf8'); for (const { c, key } of all) expect(t, key).toContain(`${c.claim} | ${CLAIM_LABEL[c.level]} |`); });
});
