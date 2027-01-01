import { describe, expect, it } from 'vitest';
import { Kit } from '../src/kit/kit.ts';
import { byId } from '../src/data/sites/index.ts';

/** Độ cao đỉnh khối dựng trong vòng tròn bán kính r quanh (x, z), tính từ mặt đất, hoặc từ mặt biển (y = 0). */
function cao(id: string, x: number, z: number, r: number, chi = /./, bien = false) {
  const s = byId(id)!, k = new Kit(id); s.build(k); k.settle(s); let t = -1e9; const nen = k.ground(x, z);
  for (const [ten, b] of k.buckets) { if (!chi.test(ten)) continue; for (let i = 0; i < b.pos.length; i += 3) if (Math.hypot(b.pos[i] - x, b.pos[i + 2] - z) < r) t = Math.max(t, b.pos[i + 1]); }
  return t - (bien ? 0 : nen);
}
describe('số đo có nguồn trong sổ sử liệu', () => {
  // Hai nguồn ghi 11,04 m và 11,5 m, tính từ nền (cao 0,5 m) tới bờ nóc, nên đo ngói, không đo đầu rồng.
  it('gác chuông chùa Keo cao trong khoảng hai nguồn', () => { const h = cao('chua-keo-thai-binh', 0, -50, 5, /tile/) - 0.5; expect(h).toBeGreaterThan(10.8); expect(h).toBeLessThan(11.6); });
  it('cổng Đền Hùng cao khoảng 8,5 m', () => { const h = cao('den-hung', 0, 69, 2.6); expect(h).toBeGreaterThan(8.2); expect(h).toBeLessThan(8.9); });
  it('mặt cổng Đoan Môn cao gần 6 m', () => { const h = cao('hoang-thanh', 23.7, 14, 2); expect(h).toBeGreaterThan(5.7); expect(h).toBeLessThan(7.2); });
  it('hòn Trống Mái nhô khỏi mặt biển 10 đến 12 m', () => { const h = cao('vinh-ha-long', -60, 6, 9, /rock/, true); expect(h).toBeGreaterThan(10); expect(h).toBeLessThan(12); });
  it('hòn Chó Đá nhô khỏi mặt biển khoảng 8 m', () => { const h = cao('vinh-ha-long', -84, 46, 4, /rock/, true); expect(h).toBeGreaterThan(7.2); expect(h).toBeLessThan(8.8); });
  it('tầng trên địa đạo Củ Chi nằm sâu khoảng 3 m', () => { const s = byId('dia-dao-cu-chi')!, k = new Kit(s.id); s.build(k); k.settle(s); const d = k.ground(4, -14) - k.ground(28, -20); expect(d).toBeGreaterThan(2.6); expect(d).toBeLessThan(3.6); });
});
