import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nenAm, vaoHang } from '../src/core/ambience.ts';
import { fidelityOf, REVIEWED_IDS } from '../src/data/knowledge/fidelity.ts';
import { byId, SITES } from '../src/data/sites/index.ts';
import { Kit } from '../src/kit/kit.ts';

const MAU = ['thac-ban-gioc', 'van-mieu', 'hang-sung-sot', 'mui-ca-mau', 'my-son', 'chua-thien-mu', 'ngo-mon', 'trang-an', 'mu-cang-chai', 'ho-guom', 'pho-co-hoi-an', 'nha-tho-duc-ba'].filter((id) => byId(id));
const CANH = new Map(MAU.map((id) => { const s = byId(id)!, k = new Kit(id); s.build(k); return [id, { ngay: nenAm(k, s.kind), dem: nenAm(k, s.kind, true) }]; }));

describe('sổ độ chân thực', () => {
  it('đủ 371 nơi, mỗi nơi có hạng, mức, loại và độ tin cậy', () => {
    expect(SITES.length).toBe(371);
    for (const s of SITES) { const f = fidelityOf(s.id); expect('SABC').toContain(f.tier); expect([1, 2, 3]).toContain(f.level); expect(f.origins.length).toBeGreaterThan(0); expect(['medium', 'low']).toContain(f.confidence); }
  });
  it('mức 3 phải nêu căn cứ và phần phỏng dựng; nơi chưa so ảnh không có ngày soát', () => {
    for (const id of REVIEWED_IDS) { expect(byId(id), id).toBeTruthy(); const f = fidelityOf(id); expect(f.basis!.length).toBeGreaterThan(20); expect(f.guess!.length).toBeGreaterThan(20); }
    for (const s of SITES) { const f = fidelityOf(s.id); if (f.level === 1) expect(f.reviewed, s.id).toBeNull(); if (f.level === 3) expect(REVIEWED_IDS).toContain(s.id); }
  });
  it('tài liệu có đủ mọi nơi và khớp dữ liệu', () => {
    const t = readFileSync('docs/FIDELITY_REGISTRY.md', 'utf8'); for (const s of SITES) expect(t, s.id).toContain(`| ${s.name} |`);
    expect(t.split('\n').filter((l) => /^\| .* \| [SABC] \| [123] \|/.test(l)).length).toBe(371);
  });
});
describe('nền âm theo cảnh', () => {
  const am = (id: string, dem = false) => CANH.get(id)![dem ? 'dem' : 'ngay'];
  it('tiếng nào cũng phải có nguồn trong cảnh', () => {
    expect(am('thac-ban-gioc').thac).toBeGreaterThan(0.5); expect(am('van-mieu').thac).toBe(0); expect(am('mui-ca-mau').song).toBeGreaterThan(0); expect(am('my-son').xe).toBe(0); expect(am('chua-thien-mu').chuong).toBe('chua');
  });
  it('càng vào sâu trong hang càng tắt tiếng ngoài trời, tiếng giọt nước hiện lên', () => {
    const ngoai = am('hang-sung-sot'), giua = vaoHang(ngoai, 0.5), trong = vaoHang(ngoai, 1); expect(vaoHang(ngoai, 0)).toEqual(ngoai); expect(ngoai.chim).toBeGreaterThan(0);
    expect(giua.chim).toBeLessThan(ngoai.chim); expect(trong).toMatchObject({ hang: 1, chim: 0, gio: 0, la: 0, song: 0, chuong: null });
  });
  it('đêm không có chim và ve', () => { const a = am('my-son', true); expect(a.chim).toBe(0); expect(a.ve).toBe(0); });
  it('các cảnh mẫu nghe khác nhau, không chung một nền', () => { expect(MAU.length).toBeGreaterThan(8); expect(new Set(MAU.map((id) => JSON.stringify(am(id)))).size).toBe(MAU.length); });
});
