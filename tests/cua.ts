import { expect } from 'vitest';
import type { Kit } from '../src/kit/kit.ts';

/** Cửa phải có khổ hợp lý, không bị khối cản nào chắn ngang giữa ô; đèn lồng, khói nhang có toạ độ hợp lệ. */
export function cuaCheck(k: Kit) {
  for (const c of k.cuas) {
    const e = c.m.elements, q = Math.hypot(e[0], e[1], e[2]), w = c.w * q, h = c.h * q, ten = `cửa ${w.toFixed(2)}×${h.toFixed(2)} tại ${c.x.toFixed(1)}, ${c.z.toFixed(1)}`; expect(w > 0.7 && w < 9.5 && h > 1.5 && h < 9.5 && Number.isFinite(c.x + c.y + c.z), ten).toBe(true);
    expect(k.boxes.some((b) => { if (b.y1 < c.y + 0.6 || b.y0 > c.y + 1.4) return false; const dx = c.x - b.x, dz = c.z - b.z; return Math.abs(dx * b.c - dz * b.s) < b.hw && Math.abs(dx * b.s + dz * b.c) < b.hd; }), ten + ' bị bịt').toBe(false);
  }
  expect(k.dens.every((d) => d.m.elements.every(Number.isFinite)) && k.khois.every((p) => p.every(Number.isFinite))).toBe(true);
}
