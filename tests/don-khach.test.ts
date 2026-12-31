import { describe, expect, it } from 'vitest';
import { DAI, DonKhach, chonCho } from '../src/world/don-khach.ts';

describe('máy quay đón khách', () => {
  it('chọn góc xa nhất khi quanh nhân vật thoáng', () => { const c = chonCho((q) => q.xa, () => false)!; expect(c.xa).toBe(26); expect(c.cao).toBe(0.42); });
  it('không lượn khi chỗ đứng chật', () => { expect(chonCho(() => 5, () => false)).toBeNull(); expect(chonCho((q) => q.xa, () => true)).toBeNull(); });
  it('rút ngắn theo vật chắn và tránh hướng vướng cây', () => {
    const c = chonCho((q) => Math.min(q.xa, q.lech > 0 ? 14 : 20), (q) => q.lech === 0)!; expect(c.lech).toBeLessThan(0); expect(c.xa).toBeLessThanOrEqual(20);
  });
  it('về đúng góc đi bộ sau quãng định sẵn, giảm dần không giật lùi', () => {
    const d = new DonKhach({ lech: 0.3, cao: 0.4, xa: 20 }); let t = 10, k = d.buoc(t); expect(k).toBe(1);
    while (!d.xong) { t += 0.05; const q = d.buoc(t); expect(q).toBeLessThanOrEqual(k + 1e-9); k = q; } expect(k).toBeCloseTo(0, 6); expect(t - 10).toBeCloseTo(DAI, 0);
  });
  it('chạm điều khiển thì trả góc nhìn trong nửa giây', () => { const d = new DonKhach({ lech: 0, cao: 0.4, xa: 20 }); let t = 5; d.buoc(t); d.buoc((t += 0.1)); d.bo(); let n = 0; while (!d.xong && n < 100) { d.buoc((t += 0.05)); n++; } expect(n * 0.05).toBeLessThanOrEqual(0.5); });
  it('máy chậm vẫn tính theo giờ thật nhưng không nhảy cóc quá một phần tư giây', () => { const d = new DonKhach({ lech: 0, cao: 0.4, xa: 20 }); d.buoc(1); d.buoc(9); expect(d.xong).toBe(false); });
});
