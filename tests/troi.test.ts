import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { SITES } from '../src/data/sites/index.ts';
import { Kit } from '../src/kit/kit.ts';
import { preset } from '../src/world/env.ts';
import { MUA } from '../src/world/thoi-tiet.ts';

const GIO = ['dawn', 'day', 'dusk', 'night'] as const;
describe('quang cảnh và thời tiết', () => {
  it('trời mưa đổi ánh sáng ở mọi giờ và tạnh thì trả lại như cũ', () => {
    for (const g of GIO) {
      MUA.on = false; const nang = { ...preset(g) }; MUA.on = true; const mua = preset(g); MUA.on = false;
      expect(mua, g).not.toEqual(nang); expect(mua.sun[0], g).toBeGreaterThan(70); for (const v of Object.values(mua)) if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true);
      expect(preset(g)).toEqual(nang);
    }
  });
  it('mảnh shader thời tiết chỉ được vá một lần', () => {
    const S = THREE.ShaderChunk; expect(S.lights_pars_begin.split('float ttH(').length).toBe(2); expect(S.lights_physical_fragment.split('float mua =').length).toBe(2);
    for (const m of [S.fog_pars_vertex, S.fog_vertex, S.fog_pars_fragment, S.fog_fragment]) expect(m).toContain('vFogV');
  });
  it('ruộng bậc thang: mặt ruộng ngửa lên, vách quay ra ngoài sườn, khớp mặt đất đi được', () => {
    for (const id of ['mu-cang-chai', 'hoang-su-phi', 'ta-van']) {
      const s = SITES.find((q) => q.id === id)!, k = new Kit(id); s.build(k); k.settle(s); const b = k.buckets.get('ruong')!, p = b.pos; let ngua = 0, up = 0, vach = 0, ngoai = 0, lech = 0, dem = 0;
      const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3();
      for (let i = 0; i < p.length; i += 9) {
        A.fromArray(p, i); B.fromArray(p, i + 3); C.fromArray(p, i + 6); n.copy(B).sub(A).cross(C.clone().sub(A)); if (n.length() < 0.02) continue; n.normalize(); const x = (A.x + B.x + C.x) / 3, z = (A.z + B.z + C.z) / 3;
        if (Math.abs(n.y) > 0.9) { ngua++; if (n.y > 0) up++; if (i % 90 === 0) { dem++; if (Math.abs(k.ground(x, z) - A.y) > 0.5) lech++; } }
        else if (Math.abs(n.y) < 0.1) { vach++; if (k.ground(x + n.x * 1.2, z + n.z * 1.2) <= k.ground(x - n.x * 1.2, z - n.z * 1.2)) ngoai++; }
      }
      expect(ngua, id).toBeGreaterThan(5000); expect(up / ngua, id).toBeGreaterThan(0.999); expect(ngoai / vach, id).toBeGreaterThan(0.95); expect(lech / dem, id).toBeLessThan(0.1);
      let lua = 0; for (let x = -90; x <= 90; x += 6) for (let z = -90; z <= 0; z += 6) if (k.thua!(x, z)) lua++; expect(lua, id).toBeGreaterThan(80);
    }
  });
});
