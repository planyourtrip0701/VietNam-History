import { describe, expect, it } from 'vitest';
import { chiaMoc, namCua, nguonCua } from '../src/core/moc.ts';
import { MOC, type Moc } from '../src/data/moc.ts';
import { NGUON } from '../src/data/nguon.ts';
import { byId } from '../src/data/sites/index.ts';

describe('mốc lịch sử', () => {
  it('thuộc địa điểm có thật, có nội dung và có nguồn', () => {
    for (const [id, d] of Object.entries(MOC)) {
      expect(byId(id), id).toBeTruthy(); expect(d.moc.length, id).toBeGreaterThan(0); const s = nguonCua(d, NGUON[id]); expect(s.length, id).toBeGreaterThan(0);
      for (const [, u] of s) expect(u, id).toMatch(/^https:\/\//);
      for (const [a, b] of d.moc) { expect(namCua(a), `${id}: ${a}`).not.toBeNull(); expect(b.trim().length, `${id}: ${a}`).toBeGreaterThan(8); expect(b, id).toMatch(/[.”]$/); }
    }
  });
  it('xếp đúng thứ tự thời gian, không ở tương lai', () => {
    for (const [id, d] of Object.entries(MOC)) { const y = d.moc.map(([a]) => namCua(a)!); for (let i = 1; i < y.length; i++) expect(y[i], `${id}: ${d.moc[i][0]}`).toBeGreaterThanOrEqual(y[i - 1]); expect(y[y.length - 1], id).toBeLessThanOrEqual(2026); }
  });
  it('ngày tháng có thật trên lịch', () => {
    for (const [id, d] of Object.entries(MOC)) for (const [a] of d.moc) { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(a); if (!m) continue; const t = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])); expect([t.getUTCDate(), t.getUTCMonth() + 1], `${id}: ${a}`).toEqual([+m[1], +m[2]]); }
  });
  it.each([['Thế kỷ 3 TCN', -300], ['4/11/1847', 1847], ['1886–1891', 1886], ['Đầu thế kỷ XX', 1900], ['Cuối thế kỷ 12', 1170], ['40', 40]])('đọc năm %s', (s, y) => expect(namCua(s)).toBe(y));
  it('chia đủ, đúng thứ tự, điểm đầu luôn có mốc', () => {
    for (let n = 1; n < 9; n++) for (let k = 1; k < 9; k++) { const m = Array.from({ length: n }, (_, i): Moc => [String(i), 'x']), c = chiaMoc(m, k); expect(c).toHaveLength(k); expect(c.flat()).toEqual(m); expect(c[0].length).toBeGreaterThan(0); if (n <= k) expect(Math.max(...c.map((q) => q.length))).toBe(1); }
  });
});
