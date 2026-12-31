import { existsSync, readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { LoXo, Xuong } from '../src/world/cu-dong.ts';

describe('người và việc', () => {
  it('IK hai đoạn đưa bàn tay tới đích, giữ nguyên chiều dài xương', () => {
    const b = [0, 1, 2].map(() => new THREE.Bone()); b[1].position.set(0, -0.3, 0); b[2].position.set(0, -0.28, 0.02); const X = new Xuong(b, [-1, 0, 1]), o = new THREE.Vector3(), m = new THREE.Vector3();
    for (const d of [[0.3, -0.2, 0.1], [-0.2, 0.1, 0.35], [0, -0.45, 0.1]] as const) { const t = new THREE.Vector3(...d); X.ik(0, 1, 2, t, 1, new THREE.Vector3(0, -1, -0.3)); expect(X.p(2, o).distanceTo(t)).toBeLessThan(0.003); expect(X.p(1, m).length()).toBeCloseTo(0.3, 4); }
    X.ik(0, 1, 2, new THREE.Vector3(2, 0, 0), 1); expect(X.p(2, o).length()).toBeLessThanOrEqual(0.5811); expect(Number.isFinite(o.x)).toBe(true);
  });
  it('lò xo về đích, không nổ khi khung hình dài', () => { const s = new LoXo(1.6, 0.35); for (let i = 0; i < 40; i++) s.toi(1, 0.25); expect(s.x).toBeCloseTo(1, 2); });
  it('mọi clip mở rộng có đủ khung và quaternion chuẩn', () => {
    const f = 'public/data/people/motion2.json'; expect(existsSync(f)).toBe(true); const s = readFileSync(f, 'utf8'); expect(s.length).toBeLessThan(3e6);
    for (const [ten, c] of Object.entries(JSON.parse(s).clips as Record<string, { n: number; fps: number; q: string; p: string }>)) { const b = Buffer.from(c.q, 'base64'); expect(b.length, ten).toBe(c.n * 22 * 8); expect(c.n / c.fps, ten).toBeGreaterThan(0.5); for (let i = 0; i < b.length; i += 8) { const l = Math.hypot(b.readInt16LE(i), b.readInt16LE(i + 2), b.readInt16LE(i + 4), b.readInt16LE(i + 6)) / 32767; if (Math.abs(l - 1) > 0.002) expect(l, ten).toBeCloseTo(1, 2); } }
  });
});
