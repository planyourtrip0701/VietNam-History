// Chuyển dữ liệu OpenStreetMap thô quanh mỗi địa điểm thành mặt bằng gọn, xoay khớp trục của cảnh.
//   node --no-warnings scripts/build_osm.ts <thư mục osm thô> [id…]
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { SITES, byId } from '../src/data/sites/index.ts';
import { Kit } from '../src/kit/kit.ts';
import { obb, inside, type OsmPlan } from '../src/kit/osm.ts';
import { rng, hash } from '../src/core/random.ts';
interface El { type: string; tags?: Record<string, string>; geometry?: { lat: number; lon: number }[]; lat?: number; lon?: number; members?: { role: string; geometry?: { lat: number; lon: number }[] }[] }
/** Hướng đã biết chắc (độ, hướng thật mà mặt trước cảnh +z quay về: 180 nam, 90 đông, 270 tây). */
const FACE: Record<string, number> = { 'ho-guom': 90, 'van-mieu': 188, 'ngo-mon': 143, 'dien-thai-hoa': 143, 'dinh-doc-lap': 56, 'nha-tho-duc-ba': 146, 'nha-hat-lon': 292, 'lang-bac': 90, 'nha-tho-lon': 270, 'cho-ben-thanh': 146, 'ubnd-thanh-pho': 146 };
/** Lăng và Hoàng thành đã dựng riêng từng công trình: chỉ lấy đường, không lấy mặt bằng nhà kẻo trùng. */
const NO_HOUSE = new Set(['ngo-mon', 'dien-thai-hoa', 'lang-tu-duc', 'lang-minh-mang', 'lang-khai-dinh', 'lang-thieu-tri', 'lang-dong-khanh', 'dan-nam-giao']);
const src = process.argv[2], only = process.argv.slice(3), W: Record<string, number> = { motorway: 16, trunk: 16, primary: 14, secondary: 12, tertiary: 9, residential: 6, unclassified: 6, living_street: 5, service: 4.5, pedestrian: 6, track: 3, footway: 2.4, path: 1.8, steps: 2.4, cycleway: 2.4 };
mkdirSync('public/data/osm', { recursive: true }); let done = 0, nb = 0; const index: string[] = [];
for (const f of readdirSync(src)) {
  const id = f.replace('.json', ''), s = byId(id); if (!s || (only.length && !only.includes(id))) continue; const els: El[] = JSON.parse(readFileSync(`${src}/${f}`, 'utf8')); const kit = new Kit(id); s.build(kit); if (kit.cave || kit.hang || !kit.backdrop) continue;
  const mx = 111320 * Math.cos((s.lat * Math.PI) / 180), xy = (g: { lat: number; lon: number }) => [(g.lon - s.lon) * mx, -(g.lat - s.lat) * 110574];
  const bl: { p: number[][]; t: Record<string, string> }[] = [], rd: { p: number[][]; t: Record<string, string> }[] = [], tr: number[][] = [], wd: number[][][] = [];
  for (const e of els) { const t = e.tags ?? {}; if (e.type === 'node') { if (t.natural === 'tree') tr.push(xy({ lat: e.lat!, lon: e.lon! })); continue; } const rings = e.type === 'way' ? [e.geometry ?? []] : (e.members ?? []).filter((m) => m.role === 'outer').map((m) => m.geometry ?? []);
    for (const g of rings) { const p = g.filter(Boolean).map(xy); if (p.length < 2) continue; const closed = Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.5; if (t.building && t.building !== 'roof' && t.building !== 'houseboat' && closed && p.length > 3) bl.push({ p: p.slice(0, -1), t }); else if (t.highway && W[t.highway.replace('_link', '')] && t.tunnel !== 'yes') rd.push({ p, t }); else if (closed && (t.natural === 'wood' || t.landuse === 'forest')) wd.push(p.slice(0, -1)); } }
  if (bl.length + rd.length < 3) continue;
  // ----- vùng công trình dựng tay chiếm chỗ (ô 2 m)
  const G = 140, occ = new Uint8Array(G * G), mark = (x: number, z: number) => { const i = Math.floor(x / 3 + G / 2), j = Math.floor(z / 3 + G / 2); if (i >= 0 && j >= 0 && i < G && j < G) occ[j * G + i] = 1; }, L = Math.hypot(kit.start.x, kit.start.z) || 1;
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = (i - G / 2 + 0.5) * 3, z = (j - G / 2 + 0.5) * 3, d = Math.hypot(x, z), a = (x * kit.start.x + z * kit.start.z) / L, b = Math.abs(x * kit.start.z - z * kit.start.x) / L; const h = kit.ground(x, z); if (d < 16 || (a > -5 && a < L + 9 && b < 11) || kit.paved(x, z, 2) || (d < 160 && kit.blocked(x, z, 3.5)) || h < -0.25 || h > 9 || kit.spots.some((q) => Math.hypot(q.x - x, q.z - z) < 7)) mark(x, z); }
  const taken = (x: number, z: number) => { const i = Math.floor(x / 3 + G / 2), j = Math.floor(z / 3 + G / 2); return i >= 0 && j >= 0 && i < G && j < G && occ[j * G + i] === 1; };
  // ----- hướng: nhà chính gần tâm cho bốn hướng khả dĩ, chọn hướng có lối vào thoáng nhất, hơi ưu tiên nam
  const rot = (p: number[], a: number) => { const c = Math.cos(a), q = Math.sin(a); return [p[0] * c - p[1] * q, p[0] * q + p[1] * c]; };
  let th = 0; if (FACE[id] !== undefined) th = ((FACE[id] - 180) * Math.PI) / 180; else {
    const near = bl.map((b) => ({ o: obb(b.p) })).filter((b) => Math.hypot(b.o.x, b.o.z) < 45).sort((a, b) => b.o.hw * b.o.hd / (20 + Math.hypot(b.o.x, b.o.z)) - a.o.hw * a.o.hd / (20 + Math.hypot(a.o.x, a.o.z)))[0];
    if (near) { let best = 1e9; const sx = kit.start.x / L, sz = kit.start.z / L; for (let k = 0; k < 4; k++) { let a = near.o.ang + (k * Math.PI) / 2; a = Math.atan2(Math.sin(a), Math.cos(a)); let hit = 0; for (let d = 14; d < Math.min(L, 110); d += 5) for (const w of [-7, 0, 7]) { const [x, z] = rot([sx * d - sz * w, sz * d + sx * w], a); if (bl.some((b) => inside(b.p, x, z))) hit++; } const sc = hit + Math.abs(a) * 1.6; if (sc < best) { best = sc; th = a; } } if (Math.abs(th) > 2.8 && best > 6) th = 0; }
  }
  const inv = (p: number[]) => rot(p, -th), r = rng(hash(id)), d10 = (v: number) => Math.round(v * 10), plan: OsmPlan = { a: Math.round((th * 1800) / Math.PI) / 10, b: [], r: [], t: [], w: [] };
  for (const b of bl) {
    const p = b.p.map(inv), o = obb(p), d = Math.hypot(o.x, o.z), area = o.hw * o.hd * 4; if (d < kit.thoang || d > 235 || area < 14 || area > 9000 || p.length > 40) continue; let bad = false;
    for (let u = -o.hw - 1; u <= o.hw + 1.01 && !bad; u += Math.max(1.5, o.hw / 6)) for (let v = -o.hd - 1; v <= o.hd + 1.01; v += Math.max(1.5, o.hd / 6)) if (taken(o.x + u * Math.cos(o.ang) - v * Math.sin(o.ang), o.z + u * Math.sin(o.ang) + v * Math.cos(o.ang))) { bad = true; break; } if (bad) continue;
    const city = kit.biome === 'city' || bl.length > 90, lv = +(b.t['building:levels'] ?? 0) || Math.round(+(b.t.height ?? 0) / 3.4) || (area < 25 ? 1 : city ? (area < 140 ? 2 + Math.floor(r() * 3.4) : area < 600 ? 2 + Math.floor(r() * 3) : 2 + Math.floor(r() * 2)) : r() < 0.72 ? 1 : 2);
    plan.b.push([Math.min(40, Math.round(lv)), /temple|church|pagoda|shrine/.test(b.t.building) || /gabled|hipped/.test(b.t['roof:shape'] ?? '') || r() < (city ? 0.3 : 0.82) * (lv > 4 ? 0.1 : 1) ? 1 : 0, ...p.flatMap((q) => [d10(q[0]), d10(q[1])])]);
  }
  for (const q of rd) { const k = q.t.highway.replace('_link', ''), w = +(q.t.width ?? 0) || W[k], sf = q.t.surface ?? '', kind = /dirt|ground|unpaved|earth|sand|gravel/.test(sf) || (k === 'track' || (k === 'path' && !sf)) ? 2 : /footway|steps|pedestrian|path/.test(k) || /concrete|paving/.test(sf) ? 1 : 0; let cur: number[] = []; const flush = () => { if (cur.length > 3) plan.r.push([d10(Math.min(24, w)), kind, ...cur]); cur = []; };
    const p = q.p.map(inv); for (let i = 0; i < p.length - 1; i++) { const n = Math.max(1, Math.ceil(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 6)); for (let j = 0; j < n; j++) { const x = p[i][0] + ((p[i + 1][0] - p[i][0]) * j) / n, z = p[i][1] + ((p[i + 1][1] - p[i][1]) * j) / n; if (Math.hypot(x, z) > 198 || Math.hypot(x, z) < kit.thoang || kit.ground(x, z) < -0.2 || (kit.ground(x, z) > 9) || (taken(x, z) && !kit.paved(x, z, 0.5))) flush(); else cur.push(d10(x), d10(z)); } } flush(); }
  for (const q of tr) { const [x, z] = inv(q); if (Math.hypot(x, z) < 195 && !taken(x, z) && plan.t.length < 500) plan.t.push(d10(x), d10(z)); }
  for (const p of wd) plan.w.push(p.map(inv).flatMap((q) => [d10(Math.max(-260, Math.min(260, q[0]))), d10(Math.max(-260, Math.min(260, q[1])))]));
  if (NO_HOUSE.has(id)) plan.b.length = 0;
  plan.b.sort((a, b) => Math.hypot(a[2], a[3]) - Math.hypot(b[2], b[3])); if (plan.b.length > 260) plan.b.length = 260; if (plan.b.length < 3 && plan.r.length < 2) continue;
  { const f = `public/data/osm/${s.prov}.json`, o = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}; o[id] = plan; writeFileSync(f, JSON.stringify(o)); } index.push(id); done++; nb += plan.b.length; if (only.length || process.env.V) console.log(id, 'xoay', plan.a, 'nhà', plan.b.length, 'đường', plan.r.length, 'cây', plan.t.length / 2);
}
if (!only.length) writeFileSync('public/data/osm/index.json', JSON.stringify(index.sort())); else if (existsSync('public/data/osm/index.json')) { const o = new Set<string>(JSON.parse(readFileSync('public/data/osm/index.json', 'utf8'))); index.forEach((i) => o.add(i)); writeFileSync('public/data/osm/index.json', JSON.stringify([...o].sort())); }
console.log(done, 'địa điểm có mặt bằng thật,', nb, 'nhà /', SITES.length);
