import { rng, hash } from '../core/random.ts';
import type { Kit } from './kit.ts';

export type Species = 'bo' | 'trau' | 'voi' | 'ngua' | 'de' | 'cho' | 'ga' | 'gamai' | 'vit' | 'vitnuoc' | 'lon' | 'khi' | 'huou' | 'haiau' | 'co' | 'buom' | 'ca' | 'bocau' | 'meo';
export interface Fauna { k: Species; x: number; z: number; y?: number; r?: number; s?: number }
/** Thú đặc trưng đã biết của từng nơi. */
const SPECIAL: Record<string, [Species, number][]> = {
  'buon-don': [['voi', 5], ['cho', 1], ['gamai', 4]], 'ho-lak': [['voi', 3], ['vitnuoc', 8], ['bo', 3]], 'cat-tien': [['huou', 7], ['khi', 6], ['buom', 14]], 'rung-sac': [['khi', 14], ['co', 8]], 'cuc-phuong': [['khi', 6], ['buom', 24], ['huou', 3]], 'cat-ba': [['khi', 6], ['haiau', 8]],
  'rung-tra-su': [['co', 26], ['vitnuoc', 12]], 'tram-chim': [['co', 26], ['vitnuoc', 10], ['trau', 4]], 'van-long': [['co', 16], ['khi', 6], ['de', 5]], 'trang-an': [['de', 5], ['co', 8], ['ca', 8]], 'tam-coc': [['de', 6], ['trau', 3], ['co', 10], ['vitnuoc', 8]], 'hoa-lu': [['trau', 3], ['de', 3], ['co', 4]], 'hang-mua': [['de', 7], ['co', 6]],
  'u-minh-ha': [['khi', 5], ['co', 14]], 'mui-ca-mau': [['co', 14], ['haiau', 8], ['khi', 3]], 'son-doong': [['buom', 6]], 'langbiang': [['ngua', 5], ['bo', 2]], 'bac-ha': [['ngua', 6], ['gamai', 4], ['lon', 3], ['cho', 1]], 'chua-linh-ung': [['khi', 5], ['bocau', 10]], 'bach-ma': [['khi', 4], ['buom', 14]], 'chua-huong-tich': [['khi', 3], ['buom', 6]], 'suoi-ca-cam-luong': [['ca', 60], ['buom', 6]],
  'nha-tho-duc-ba': [['bocau', 34]], 'dinh-doc-lap': [['bocau', 10]], 'nha-tho-lon': [['bocau', 20]], 'lang-bac': [['bocau', 14]], 'ho-guom': [['bocau', 12], ['ca', 10], ['meo', 1]], 'pho-co-hoi-an': [['meo', 3], ['cho', 1], ['haiau', 3]], 'dan-nam-giao': [['bo', 2]], 'chua-doi': [['bocau', 6]], 'mai-chau': [['trau', 4], ['gamai', 5], ['ga', 2], ['vit', 6], ['cho', 1]],
  'truong-sa': [['haiau', 20], ['cho', 3], ['gamai', 4]], 'hoang-sa': [['haiau', 22]], 'nui-ta-cu': [['khi', 6]], 'nui-cam': [['khi', 3], ['bo', 3]], 'mui-ne': [['bo', 3], ['haiau', 8]], 'thap-chot-mat': [['bo', 4], ['co', 4]], 'my-son': [['bo', 3], ['buom', 8]], 'duong-lam': [['ga', 2], ['gamai', 6], ['bo', 2], ['cho', 2], ['trau', 1]],
};
/** Thú hợp với kiểu nơi chốn: làng quê, ruộng nước, biển, rừng, phố, chùa. */
export function faunaOf(kit: Kit, kind: string): [Species, number][] {
  const sp = SPECIAL[kit.id]; if (kit.cave) return []; const c = new Map<Species, number>(); for (const p of kit.plants) if (p.kind === 'rice') { c.set('trau', 3); c.set('co', 8); break; }
  const add = (k: Species, n: number) => { if (!c.has(k)) c.set(k, n); }; sp?.forEach(([k, n]) => c.set(k, n)); const b = kit.biome, r = rng(hash(kit.id + 'thu')), one = (l: [Species, number][]) => { const q = l[Math.floor(r() * l.length)]; add(q[0], q[1]); };
  if (sp) return [...c]; const lake = kit.water === 'local';
  if (kind === 'pho-lang' && b !== 'city') { add('gamai', 5); add('ga', 1); add('cho', 1); one([['bo', 2], ['trau', 2], ['lon', 3], ['vit', 6]]); }
  else if (kind === 'bien-dao') { add('haiau', 9); one([['cho', 1], ['bo', 2], ['co', 4]]); }
  else if (kind === 'thien-nhien') { add('buom', 12); one([['bo', 3], ['de', 5], ['trau', 3], ['co', 8]]); }
  else if (kind === 'chua' || kind === 'den' || kind === 'nha-tho') { one([['bocau', 9], ['bocau', 6], ['gamai', 4]]); one([['meo', 1], ['cho', 1], ['buom', 6]]); }
  else if (kind === 'thap-cham') { add('bo', 3); add('buom', 5); }
  else if (b === 'city') { add('bocau', 10); one([['cho', 1], ['meo', 1]]); }
  else { add('buom', 6); one([['bo', 3], ['gamai', 4], ['cho', 1], ['co', 5]]); }
  if (kit.water === 'sea') add('haiau', 7); if (lake) { add('ca', 8); if (b !== 'city') add('vitnuoc', 6); }
  return [...c];
}
export function placeFauna(kit: Kit, kind: string): Fauna[] {
  const r = rng(hash(kit.id + 'dan')), out: Fauna[] = [], st = kit.start;
  for (const [k, n] of faunaOf(kit, kind)) {
    const water = k === 'ca' || k === 'vitnuoc', air = k === 'haiau' || k === 'co', big = k === 'voi' || k === 'trau' || k === 'bo' || k === 'ngua' || k === 'huou', plaza = k === 'bocau', spread = air ? 0 : k === 'buom' ? 60 : big ? 13 : k === 'ca' ? 9 : 7;
    let cx = 0, cz = 0, ok = false; const good = (x: number, z: number, m: number) => { const g = kit.ground(x, z), d = Math.hypot(x, z); if (water) return g < -0.45 && d < kit.radius + 30; return g > -0.12 && d < kit.radius - 4 && !kit.blocked(x, z, m) && (plaza || k === 'cho' || k === 'meo' || !kit.paved(x, z, big ? 1.2 : 0.2)) && Math.abs(kit.ground(x + 1.2, z) - g) < 0.6 && Math.abs(kit.ground(x, z + 1.2) - g) < 0.6 && !kit.spots.some((q) => Math.hypot(q.x - x, q.z - z) < (big ? 5 : 2)); };
    if (air) { for (let i = 0; i < n; i++) out.push({ k, x: (r() - 0.5) * 120, z: (r() - 0.5) * 120 - (kit.water === 'sea' ? 30 : 0), y: Math.max(0, kit.ground(0, 0)) + (k === 'co' ? 11 : 9) + r() * 16, s: k === 'co' ? 0.95 : 1 }); continue; }
    // Đàn ở gần lối vào để người chơi gặp ngay, nhưng không chắn đường.
    for (let i = 0; i < 500 && !ok; i++) { const a = r() * 6.283, d = (water ? 10 : 7) + (i / 500) * 95 * (0.4 + r() * 0.6), q = i % 2 ? 0.75 : 0.3; if (water || i > 160) { cx = st.x * q + Math.sin(a) * d; cz = st.z * q + Math.cos(a) * d; } else { const u = 8 + r() * 26, v = (r() < 0.5 ? -1 : 1) * ((big ? 6 : 3) + r() * 14), s = Math.sin((st.r * Math.PI) / 180), c = Math.cos((st.r * Math.PI) / 180); cx = st.x + s * u - c * v; cz = st.z + c * u + s * v; } ok = good(cx, cz, big ? 2 : 0.6); } if (!ok) continue;
    for (let i = 0, t = 0; i < n && t < n * 14; t++) { const a = r() * 6.283, d = spread * Math.sqrt(r()), x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (!good(x, z, big ? 1.6 : 0.35)) continue; out.push({ k, x, z, r: r() * 6.283, s: big && r() < 0.22 ? 0.62 : 1, ...(water ? { y: 0 } : {}) }); i++; }
  }
  return out;
}
