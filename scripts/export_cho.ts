// Xuất chỗ đã dựng tay (ô 3 m) và góc xoay của từng cảnh, để scripts/build_vung.py đặt nhà, đường thật ra vành ngoài mà không đè lên.
//   node --no-warnings scripts/export_cho.ts > cho.json
import { existsSync, readFileSync } from 'node:fs';
import { SITES } from '../src/data/sites/index.ts';
import { Kit } from '../src/kit/kit.ts';
import { applyOsm, type OsmPlan } from '../src/kit/osm.ts';
Kit.detail = false; const N = 170, out: Record<string, unknown> = {}, phan = +(process.argv[2] ?? 0), cua = +(process.argv[3] ?? 1);
SITES.forEach((s, n) => {
  if (n % cua !== phan) return; const k = new Kit(s.id); s.build(k); if (k.cave || !k.backdrop) return; const f = `public/data/osm/${s.prov}.json`, p: OsmPlan | undefined = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8'))[s.id] : undefined; if (p) applyOsm(k, p); k.settle(s);
  let b = '', v = 0, c = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i - N / 2 + 0.5) * 3, z = (j - N / 2 + 0.5) * 3, h = k.ground(x, z), g = k.gan(x, z), hit = g.boxes.length > 0 && k.wall(x, z, 3) || g.floors.length > 0; const bit = h < 0.05 || (k.water === 'none' && h > 14) || !!k.hang?.dac(x, z, 4) || hit || !!k.paved(x, z, 1.5) || k.wall(x, z, 0.8); v = v * 2 + (bit ? 1 : 0); if (++c === 4) { b += v.toString(16); v = c = 0; } }
  out[s.id] = { prov: s.prov, lat: s.lat, lon: s.lon, a: p?.a ?? 0, r: k.radius, t: k.thoang, plan: !!p, nuoc: k.water, bio: k.biome, n: N, b };
});
console.log(JSON.stringify(out));
