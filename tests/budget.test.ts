import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { thongKe } from '../src/core/do-may.ts';

/** Ngân sách tài nguyên. Nới một con số ở đây phải kèm lý do trong docs/RENDERING.md. */
const T = 'public/data/tex/', dau = (f: string) => { const b = readFileSync(f); return { w: b.readUInt32LE(20), h: b.readUInt32LE(24), lop: Math.max(1, b.readUInt32LE(32)), muc: b.readUInt32LE(40), nen: b.readUInt32LE(44), b }; };
const nen = [...readdirSync(T).map((f) => T + f), ...readdirSync(`${T}hd`).map((f) => `${T}hd/${f}`)].filter((f) => f.endsWith('.ktx2'));
describe('ngân sách ảnh vật liệu', () => {
  it('ảnh JPG nào cũng có bản nén mới, đúng cỡ, đủ mipmap', () => {
    const jpg = [...readdirSync(T).map((f) => T + f), ...readdirSync(`${T}hd`).map((f) => `${T}hd/${f}`)].filter((f) => /_[cn]\.jpg$/.test(f)); expect(nen.length).toBe(jpg.length); expect(nen.length).toBeGreaterThan(50);
    for (const f of nen) { const d = dau(f); expect(d.b.toString('latin1', 1, 7), f).toBe('KTX 20'); expect(d.w % 4 + d.h % 4, f).toBe(0); expect(d.muc, f).toBe(Math.log2(Math.max(d.w, d.h)) + 1); expect(d.nen, `${f} là ETC1S/BasisLZ`).toBe(1); expect(d.lop, f).toBe(f.includes('ground') ? 14 : 1); }
  });
  it('tổng bộ nhớ GPU của cả bộ ảnh nét dưới 140 MB ở dạng 1 byte mỗi điểm', () => {
    const mb = nen.filter((f) => f.includes('/hd/')).reduce((a, f) => { const d = dau(f); return a + (d.w * d.h * d.lop * 4) / 3; }, 0) / 1e6; expect(mb).toBeLessThan(140);
  });
  it('tệp tải về không nặng hơn ảnh gốc quá 10 %', () => { const s = (e: string) => nen.reduce((a, f) => a + statSync(f.replace('.ktx2', e)).size, 0); expect(s('.ktx2')).toBeLessThan(s('.jpg') * 1.1); });
});
describe('đo máy', () => {
  it('tính FPS, phân vị và nhóm khung chậm', () => { const k = thongKe([...Array<number>(99).fill(10), 100])!; expect(k).toMatchObject({ khung: 100, p50: 10, p95: 10, cham: 10 }); expect(k.fps).toBeCloseTo(91.7, 0); });
  it('quá ít khung thì không kết luận', () => { expect(thongKe([16, 16])).toBeNull(); });
});
