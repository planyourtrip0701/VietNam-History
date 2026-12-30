import * as THREE from 'three';
import { expect, it, vi } from 'vitest';
import { Kit } from '../src/kit/kit.ts';

// Ngoài trình duyệt không có canvas: thay phần dựng ảnh và vật liệu, giữ nguyên logic chuyển động.
vi.mock('../src/world/realize.ts', () => ({ wind: { value: 0 }, puffTex: () => new THREE.Texture(), buckets: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial())); return g; } }));
const { Dong } = await import('../src/world/dong.ts');
const chay = (d: InstanceType<typeof Dong>, giay: number, x: number, z: number, y = 0, khach: { x: number; y: number; z: number }[] = []) => { for (let i = 0; i < giay * 30; i++) d.update(1 / 30, i / 30, { x, y, z }, khach, false); };

it('cửa mở khi nhân vật tới gần, khép khi đi xa', () => {
  const k = new Kit('t'); k.at(10, 0, 5, 90, () => k.cua('ban', 0xffffff, 2, 2.4)); const d = new Dong(k, () => 0, 'low'); let n = 0; d.onCua = () => n++;
  chay(d, 2, 10, 20); expect(d.mucMo(10, 5)).toBe(0); expect(n).toBe(0); chay(d, 2, 11.5, 5); expect(d.mucMo(10, 5)).toBe(1); expect(n).toBe(1);
  chay(d, 2, 14, 5); expect(d.mucMo(10, 5), 'còn quanh cửa thì cửa vẫn mở').toBe(1); chay(d, 3, 20, 5); expect(d.mucMo(10, 5)).toBe(0); expect(n).toBe(1);
});
it('đứng khác tầng thì cửa không mở; khách đi qua thì mở mà nhân vật không đưa tay', () => {
  const k = new Kit('t'); k.cua('van', 0xffffff, 1.2, 2, 0, 0, 4); const d = new Dong(k, () => 0, 'low'); let n = 0; d.onCua = () => n++;
  chay(d, 2, 1, 1, 0); expect(d.mucMo(0, 0)).toBe(0); chay(d, 2, 12, 0, 4, [{ x: 0.5, y: 4, z: 0.5 }]); expect(d.mucMo(0, 0)).toBe(1); expect(n).toBe(0);
});
it('hai khối chồng nhau không đẻ ra hai cửa', () => { const k = new Kit('t'); k.cua('kinh', 0, 1.4, 2); k.cua('kinh', 0, 1.4, 2.2, 0.1); expect(k.cuas.length).toBe(1); });
it('lá chỉ rụng từ cây có thật, chạm đúng mặt đất, không rơi vào trong nhà', () => {
  const k = new Kit('t'); k.plants.push({ kind: 'flame', x: 0, y: 1, z: 0, s: 1, r: 0 } as never); const d = new Dong(k, () => 1, 'low'); chay(d, 0.1, 0, 0);
  const o = d.group.children.find((c) => (c as THREE.InstancedMesh).geometry?.getAttribute('aB')) as THREE.InstancedMesh, A = o.geometry.getAttribute('aA'), B = o.geometry.getAttribute('aB'); let n = 0;
  for (let i = 0; i < o.count; i++) if (B.getY(i) > 0) { n++; expect(Math.hypot(A.getX(i), A.getZ(i))).toBeLessThan(3.5); expect(B.getX(i)).toBe(1); expect(A.getY(i)).toBeGreaterThan(3); } expect(n).toBeGreaterThan(5);
  const t = new Dong(new Kit('t2'), () => 0, 'low'); expect(t.group.children.length, 'cảnh không cây, không cửa thì không thêm lệnh vẽ').toBe(0);
});
