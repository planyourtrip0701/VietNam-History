import { describe, expect, it } from 'vitest';
import { SITES } from '../src/data/sites/index.ts';
import { crowd } from '../src/kit/crowd.ts';
import { Kit } from '../src/kit/kit.ts';

const NGOI = new Set(['ngoi', 'ngoinoi', 'ngoiuong', 'ngoian']);
/** Một phần ba số địa điểm; ba tệp test chạy song song. */
export function canhNguoi(phan: number) { Kit.detail = false; describe('người và việc', () => { it(`cảnh sinh hoạt đặt đúng chỗ, phần ${phan + 1}/3`, () => {
    const dem: Record<string, number> = {}; let lu = 0, thap = 0, ms = 0, lau: [number, string] = [0, '']; const thieu: string[] = []; const co: string[] = [];
    for (const s of SITES.filter((_, i) => i % 3 === phan)) {
      const k = new Kit(s.id); s.build(k); k.settle(s); const t0 = performance.now(), c = crowd(k, s.kind, s.outfit, 26), t = performance.now() - t0; ms += t; if (t > lau[0]) lau = [t, s.id]; expect(c.length, s.id).toBeGreaterThan(0); expect(c.length, s.id).toBeLessThanOrEqual(26);
      for (const n of c) { if (['cuoc','cau','thaphuong'].includes(n.act)) co.push(s.id+':'+n.act); dem[n.act] = (dem[n.act] ?? 0) + 1; if (n.act === 'thaicuc' || NGOI.has(n.act)) expect(k.paved(n.x, n.z, 0), `${s.id} ${n.act}`).not.toBe('asphalt'); }
      if (k.khois.length) { lu++; if (c.some((n) => n.act === 'thaphuong')) thap++; else thieu.push(s.id); }
      for (const n of c) if (n.act === 'thaphuong') expect(Math.min(...k.khois.map(([x, , z]) => Math.hypot(x - n.x, z - n.z))), s.id).toBeLessThan(2.2);
    }
    if (process.env.XEM) console.log(co.slice(0,25).join(' '),JSON.stringify(dem), lu, thap, Math.round(ms), lau.join(), thieu.join(' ')); expect(thap / lu).toBeGreaterThan(0.8);
    for (const a of ['cau', 'cuoc', 'ganh', 'thaicuc', 'chup', 'taodang', 'ngoinoi', 'ngoian']) expect(dem[a] ?? 0, a).toBeGreaterThan(1);
  }, 120000); });
}
