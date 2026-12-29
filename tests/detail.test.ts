import * as THREE from 'three';
import { expect, it } from 'vitest';
import { Kit } from '../src/kit/kit.ts';
import { thinCards } from '../src/world/field.ts';

it('phần chi tiết không đụng tới va chạm', () => {
  const k = new Kit('t'); const n = [k.boxes.length, k.posts.length]; k.fine(() => { k.box('wood', 0xffffff, 1, 1, 1); k.at(40, 0, 0, 30, () => k.beam('wood', 0xffffff, [0, 0, 0], [2, 1, 0], 0.1)); });
  expect([k.boxes.length, k.posts.length]).toEqual(n); expect(k.near.size).toBe(2); expect(k.buckets.size).toBe(0);
});
it('dầm nối đúng hai đầu', () => {
  const k = new Kit('t'), a = new THREE.Vector3(1, 2, 3), b = new THREE.Vector3(4, 0, -2); k.beam('wood', 0xffffff, a.toArray(), b.toArray(), 0.02); const p = k.buckets.get('wood')!.pos, d = (q: THREE.Vector3) => { let m = 9; for (let i = 0; i < p.length; i += 3) m = Math.min(m, q.distanceTo(new THREE.Vector3(p[i], p[i + 1], p[i + 2]))); return m; };
  expect(d(a)).toBeLessThan(0.05); expect(d(b)).toBeLessThan(0.05);
});
it('đường tắt dựng hộp cho kết quả trùng với dựng thường', () => {
  const a = new Kit('a'), b = new Kit('b'), run = (k: Kit, f: () => void) => k.at(3, 1, -2, 37, () => k.at(1, 0, 2, 12, f), 1.4);
  run(a, () => a.box('brick', 0xa8765a, 2, 3, 0.7, 0.4, 0.2, -1, { rx: 20, rz: 33 })); run(b, () => b.add('brick', 0xa8765a, new THREE.BoxGeometry(2, 3, 0.7), (b as unknown as { local: (...q: unknown[]) => THREE.Matrix4 }).local(0.4, 0.2 + 1.5, -1, { rx: 20, rz: 33 })));
  const p = a.buckets.get('brick')!, q = b.buckets.get('brick')!; for (const n of ['pos', 'nor', 'uv', 'col'] as const) { expect(p[n].length).toBe(q[n].length); p[n].forEach((v, i) => expect(v, `${n} ${i}`).toBeCloseTo(q[n][i], 5)); }
});
it('bản cây xa giữ một nửa thẻ lá, chỉ số hợp lệ', () => {
  const g = new THREE.BufferGeometry(), P: number[] = [], I: number[] = []; for (let i = 0; i < 7; i++) { P.push(i, 0, 0, i + 1, 0, 0, i, 1, 0, i + 1, 1, 0); I.push(...[0, 2, 1, 2, 3, 1].map((e) => e + i * 4)); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const o = thinCards(g); expect(o.index!.count).toBe(24); expect(Math.max(...o.index!.array)).toBe(15); o.computeBoundingBox(); expect(o.boundingBox!.min.y).toBeCloseTo(-0.2); expect(o.boundingBox!.max.x).toBeCloseTo(7.2);
});
