import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/random.ts';
import { Kit } from '../src/kit/kit.ts';
import { BIEN, matTien, oBien, oVuong, VUONG } from '../src/kit/mat-tien.ts';

/** Nhà ống rộng `w` mặt quay ra đường ở phía z < 0. */
const dung = (seed: number, lv: number, w = 4.7, o: Partial<Kit> = {}) => { const k = new Kit('t'); Object.assign(k, o); const viec = matTien(k, { ps: [[0, 0], [w, 0], [w, 12], [0, 12]], top: 0, lv, col: 0xe8d8c8, seed, bang: seed % 2 > 0 }, rng(seed), (_x, z) => z < 0); viec.forEach((f) => f()); return k; };

describe('mặt tiền phố', () => {
  it('mọi kiểu nhà dựng ra số hữu hạn, không lấn lòng đường, trong hạn mức tam giác', () => {
    for (let i = 0; i < 240; i++) {
      const lv = 1 + (i % 9), k = dung(i, lv, 4.7, { oldTown: i % 3 === 0 }); let n = 0;
      for (const [m, b] of k.buckets) {
        expect(b.pos.every(Number.isFinite) && b.nor.every(Number.isFinite) && b.uv.every(Number.isFinite), `${i} ${m}`).toBe(true); n += b.pos.length / 9;
        for (let j = 0; j < b.pos.length; j += 3) if (b.pos[j + 1] < 2) expect(b.pos[j + 2], `${i} ${m}`).toBeGreaterThan(-2.1);
      }
      expect(n, `${i}`).toBeGreaterThan(40); expect(n / Math.max(3, Math.min(lv, 6)), `${i}`).toBeLessThan(2600);
    }
  });
  it('không thêm vật cản và dựng lại ra đúng như cũ', () => {
    const a = dung(7, 4), b = dung(7, 4); expect(a.boxes.length + a.posts.length + a.floors.length).toBe(0); for (const [m, q] of a.buckets) expect(b.buckets.get(m)!.pos).toEqual(q.pos);
  });
  it('khu dân cư không treo biển hiệu', () => { for (let i = 0; i < 40; i++) expect(dung(i, 3, 4.7, { dan: true }).buckets.has('bien')).toBe(false); });
  it('ô ảnh của các biển nằm gọn và không chồng nhau', () => {
    expect(BIEN.length).toBeLessThanOrEqual(56); expect(VUONG.length).toBe(8); const o = [...BIEN.map((_, i) => oBien(i)), ...VUONG.map((_, i) => oVuong(i))];
    for (const [u0, v0, u1, v1] of o) expect(u0 >= 0 && v0 >= 0 && u1 <= 1 && v1 <= 1 && u1 > u0 && v1 > v0).toBe(true);
    for (let i = 0; i < o.length; i++) for (let j = 0; j < i; j++) expect(o[i][0] < o[j][2] - 1e-6 && o[j][0] < o[i][2] - 1e-6 && o[i][1] < o[j][3] - 1e-6 && o[j][1] < o[i][3] - 1e-6).toBe(false);
  });
});
