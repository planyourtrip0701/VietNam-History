import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { phi, toi } from '../src/world/animals.ts';

const u16 = (s: string) => { const b = Buffer.from(s, 'base64'); return new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const doc = (k: string) => { const d = JSON.parse(readFileSync(`public/data/animals/${k}.json`, 'utf8')), V = u16(d.V), S = Float32Array.from(V, (v, i) => d.lo[i % 3] + (v * (d.hi[i % 3] - d.lo[i % 3])) / 65535); return { d, S, I: u16(d.I) }; };
it.each(['ngua', 'cho', 'huou', 'de', 'bo', 'trau', 'lon'])('%s phi: chân không xuyên đất, lưới không bị kéo rách, chạy nhanh hơn đi', (k) => {
  const { d, S, I } = doc(k), c = d.clips.walk, r = phi(S, d.n, I, c, d.H, d.L, 0.6)!; expect(r, 'tách được bốn chân').not.toBeNull(); expect(r.v * 0.6).toBeGreaterThan(toi(S, d.n, c, d.H) * c.d);
  const dai = (P: ArrayLike<number>, o: number, a: number, b: number) => Math.hypot(P[o + a * 3] - P[o + b * 3], P[o + a * 3 + 1] - P[o + b * 3 + 1], P[o + a * 3 + 2] - P[o + b * 3 + 2]); let gian = 0;
  for (let f = 0; f < r.n; f++) { let y = 1e9; for (let i = 0; i < d.n; i++) y = Math.min(y, r.P[(f * d.n + i) * 3 + 1]); expect(y).toBeGreaterThan(-1e-4); for (let t = 0; t < I.length; t += 3) { if (Math.max(S[(c.o * d.n + I[t]) * 3 + 1], S[(c.o * d.n + I[t + 1]) * 3 + 1]) > d.H * 0.22) continue; let di = 0; for (let g = 0; g < c.n; g += 4) di = Math.max(di, dai(S, (c.o + g) * d.n * 3, I[t], I[t + 1])); gian = Math.max(gian, dai(r.P, f * d.n * 3, I[t], I[t + 1]) - di); } }
  expect(gian / d.H, 'cẳng chân giãn thêm').toBeLessThan(0.15) /* gối gập bình thường tới 0,12; lưới dính hai chân thì từ 0,2 */;
});
