import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PROVINCES } from '../src/data/provinces.ts';
import { byProv, SITES } from '../src/data/sites/index.ts';
import { fold, search } from '../src/core/text.ts';
import { OUTFITS } from '../src/world/character.ts';

const docs = SITES.map((s) => ({ key: s.id, name: s.name, extra: `${PROVINCES.find((p) => p.id === s.prov)!.name} ${s.alias ?? ''}` }));
describe('dữ liệu địa điểm', () => {
  it('đủ 34 tỉnh thành và tỉnh nào cũng có địa điểm', () => { expect(PROVINCES).toHaveLength(34); for (const p of PROVINCES) expect(byProv(p.id).length, p.name).toBeGreaterThanOrEqual(4); });
  it('id không trùng, đi từ Cà Mau ra Bắc', () => { expect(new Set(SITES.map((s) => s.id)).size).toBe(SITES.length); expect(SITES[0].prov).toBe('ca-mau'); });
  it('tọa độ nằm trong lãnh thổ, trang phục có thật, có lời giới thiệu', () => { for (const s of SITES) { expect(s.lat, s.id).toBeGreaterThan(8); expect(s.lat, s.id).toBeLessThan(23.5); expect(s.lon, s.id).toBeGreaterThan(102); expect(s.lon, s.id).toBeLessThan(115); expect(OUTFITS.some((o) => o.id === s.outfit), s.id + ' ' + s.outfit).toBe(true); expect(s.intro.length, s.id).toBeGreaterThan(40); } });
  it('tệp địa hình khớp với danh sách địa điểm', () => { const t = JSON.parse(readFileSync('public/data/terrain/index.json', 'utf8')); for (const p of PROVINCES) { expect([...t[p.id].ids].sort()).toEqual(byProv(p.id).map((s) => s.id).sort()); expect(Buffer.from(JSON.parse(readFileSync(`public/data/terrain/${p.id}.json`, 'utf8'))[0], 'base64').length).toBe(t[p.id].ids.length * t[p.id].n ** 2 * 2); } });
});
describe('tìm kiếm', () => {
  it('bỏ dấu', () => expect(fold('Đền Hùng')).toBe('den hung'));
  it.each([['ho guom', 'ho-guom'], ['mũi cà mau', 'mui-ca-mau'], ['van mieu quoc', 'van-mieu'], ['fansipan', 'fansipan'], ['hoang sa', 'hoang-sa'], ['trường sa', 'truong-sa'], ['cau rong', 'cau-rong']])('%s', (q, id) => expect(search(docs, q)[0].key).toBe(id));
  it('không khớp thì rỗng', () => expect(search(docs, 'zzzz')).toEqual([]));
});
