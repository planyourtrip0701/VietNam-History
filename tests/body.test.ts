import { describe, expect, it } from 'vitest';
import { Kit } from '../src/kit/kit.ts';
import { Body } from '../src/world/player.ts';

const make = (f: (k: Kit) => void) => { const k = new Kit('t'); f(k); return new Body(k, (x, z) => k.ground(x, z)); };
const walk = (b: Body, dx: number, dz: number, s: number) => { for (let i = 0; i < s * 60; i++) b.move((dx * 5) / 60, (dz * 5) / 60, 1 / 60); };
describe('va chạm', () => {
  it('tường chặn lại', () => { const b = make((k) => k.solid(10, 1, 3, 0, -5)); b.spawn(0, 0); walk(b, 0, -1, 3); expect(b.z).toBeGreaterThan(-4.5); });
  it('leo được bậc thang lên nền', () => { const b = make((k) => { k.stairs(4, 2, 0); k.floor(10, 10, 2, 2, 0, -5); k.solid(9.6, 9.6, 1.5, 0, -5); }); b.spawn(0, 8); walk(b, 0, -1, 2.2); expect(b.y).toBeCloseTo(2, 1); });
  it('không lội xuống nước sâu', () => { const b = make((k) => k.pond(0, -14, 10)); b.spawn(0, 4); walk(b, 0, -1, 4); expect(b.y).toBeGreaterThan(-1); });
  it('nhảy rồi đáp xuống', () => { const b = make(() => {}); b.spawn(0, 0); b.jump(); b.move(0, 0, 1 / 60); expect(b.y).toBeGreaterThan(0); for (let i = 0; i < 90; i++) b.move(0, 0, 1 / 60); expect(b.y).toBeCloseTo(0, 2); });
});
