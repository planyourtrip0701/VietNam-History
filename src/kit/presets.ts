import { C, type Biome, type Kit, type Pave, type Plant } from './kit.ts';
import * as A from './arch.ts';
import * as L from './landmarks.ts';
import * as N from './nature.ts';

/** [tên, thuyết minh] gán lần lượt vào các điểm neo của bố cục. */
export type Spots = [string, string][];
type XZ = [number, number];
type Fn = (k: Kit) => void;
const put = (k: Kit, s: Spots, at: XZ[]) => s.forEach(([n, t], i) => { const p = at[i] ?? [6 + i * 4, 40]; k.spot(p[0], p[1], n, t); });
const folk: Record<string, string[]> = { bac: ['nguthan', 'tuthan', 'aodaido'], trung: ['aodai', 'nguthan', 'court'], nam: ['baba', 'babanam', 'aodai'], tay: ['taynguyen', 'ede', 'taynguyen'], nui: ['hmong', 'dao', 'thai'], cham: ['cham', 'cham', 'aodai'], khmer: ['khmer', 'baba', 'khmer'], linh: ['soldier', 'soldier', 'aodai'], chua: ['monk', 'aodai', 'nguthan'] };
export type Folk = keyof typeof folk;
export function people(k: Kit, f: Folk, at: XZ[]) { at.forEach((p, i) => k.npc(p[0], p[1], folk[f][i % 3], Math.atan2(k.start.x - p[0], k.start.z - p[1]) * 57.3 + (i % 2 ? 50 : -30))); }
export function trees(k: Kit, list: [Plant, number][], r0 = 34, r1 = 125) { for (const [p, n] of list) k.scatter(p, n, r0, r1); }

export interface PagodaOpt { name: string; short?: string; hall?: [number, number]; tiers?: number; gate?: 'tam' | 'simple' | 'none'; stupa?: [r: number, n: number, h: number] | null; stupaC?: number; bell?: boolean; folk?: Folk; veg?: [Plant, number][]; roof?: number; wall?: number; side?: boolean; pond?: boolean; altar?: 'buddha' | 'hero' | 'ancestor'; biome?: Biome; back?: boolean; hill?: number; quanAm?: number; karst?: boolean; col?: number; pave?: Pave; dragon?: boolean }
/** Chùa/đền theo trục nam–bắc: tam quan, sân, chính điện, hậu đường, tháp và gác chuông. */
/** Kiểu cổng suy từ tên để các chùa, đền không giống hệt nhau: cổng gỗ ba gian, nghi môn tứ trụ, tam quan vôi hoặc gạch. */
function gateOf(k: Kit, o: PagodaOpt) {
  if (o.gate === 'simple') return [-1, 1].forEach((q) => k.at(q * 3.4, 0, 0, 0, () => A.pillar(k, 5.4)));
  const v = [...o.name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % 5, roof = o.roof ?? C.tile;
  if (o.folk === 'nam' || o.folk === 'trung' || v === 0) return A.tamQuan(k, 14, { name: o.name, roof: o.roof, bell: true });
  if (v === 1) { // cổng gỗ ba gian mở
    k.box('stone', C.stone, 13.4, 0.16, 6.4); k.floor(13.4, 6.4, 0.16);
    for (const x of [-5.6, -2.2, 2.2, 5.6]) for (const z of [-2.2, 2.2]) { k.cyl('stone', C.stone, 0.32, 0.36, 0.3, x, 0.16, z, 14); k.cyl('wood', C.wood, 0.2, 0.23, 3.5, x, 0.4, z, 14); k.post(x, z, 0.3, 4); }
    for (const z of [-2.2, 2.2]) { k.box('wood', C.wood, 11.8, 0.3, 0.2, 0, 3.4, z); k.box('wood', C.wood, 11.8, 0.18, 0.14, 0, 2.9, z); }
    k.at(0, 3.75, 0, 0, () => A.roof(k, 14.4, 7.4, 3, { color: roof })); k.sign(o.name, 3.8, 0.8, 0, 3.15, 2.42, { bg: '#7a1f16' }); return;
  }
  if (v === 2) { // nghi môn tứ trụ
    for (const q of [-1, 1]) {
      k.at(q * 2.9, 0, 0, 0, () => A.pillar(k, 7.4)); k.at(q * 7.6, 0, 0, 0, () => A.pillar(k, 5.6));
      for (const [x, w] of [[3.85, 0.9], [6.7, 0.9]]) k.box('plaster', C.cream, w, 3.1, 0.5, q * x, 0, 0, { solid: true });
      k.box('plaster', C.cream, 3.7, 0.9, 0.5, q * 5.25, 3.1, 0); k.at(q * 5.25, 4, 0, 0, () => A.roof(k, 4.4, 1.9, 0.9, { color: roof, orn: 'plain' })); k.box('plaster', 0xb8452e, 1.5, 0.5, 0.56, q * 5.25, 3.3, 0);
    }
    for (const y of [4.35, 5.7]) k.box('wood', C.wood, 5.2, 0.22, 0.24, 0, y, 0);
    return k.sign(o.name, 4.2, 0.9, 0, 5.12, 0, { bg: '#8a1f16' });
  }
  A.tamQuan(k, 14, v === 3 ? { name: o.name, roof: o.roof, bell: true, color: 0xb86a48, mat: 'brick' } : { name: o.name, roof: o.roof, bell: true, color: 0xf3efe2, tiers: 1 });
}
export function pagoda(k: Kit, s: Spots, o: PagodaOpt) {
  k.biome = o.biome ?? 'grass'; const [w, d] = o.hall ?? [18, 12]; k.rough(1.2, 0.015, 60); if (o.hill) { k.hill(0, -78, 95, o.hill); k.hill(-90, -20, 60, o.hill * 0.6); k.flat(0, 0, 52, 0); }
  if (o.pond) k.pond(Math.max(26, w / 2 + 17), 30, 11, 9); k.start = { x: 0, z: 62, r: 180 };
  k.pave(0, 10, w + 22, 62, o.pave ?? 'brick'); k.path([[0, 100], [0, 40]], 6, 'stone'); k.pave(0, 24, 5, 34, 'stone');
  const roof = o.roof ? { color: o.roof } : undefined;
  if (o.gate !== 'none') k.at(0, 0, 42, 0, () => gateOf(k, o));
  k.at(0, 0, 11, 0, () => A.court(k, w + 24, 62, o.gate === 'none' ? 14 : 24, 1.7));
  k.at(0, 0, 4, 0, () => A.hall(k, w, d, { name: o.short ?? o.name, altar: o.altar ?? 'buddha', tiers: o.tiers ?? 1, base: 0.9, roof, wall: o.wall, col: o.col, dragon: o.dragon }));
  if (o.back !== false) k.at(0, 0, -13, 0, () => A.hall(k, w * 0.85, 8, { name: 'HẬU ĐƯỜNG', altar: 'ancestor', base: 0.9, roof, wall: o.wall, col: o.col }));
  if (o.side !== false) for (const q of [-1, 1]) k.at(q * (w / 2 + 7), 0, 8, -q * 90, () => A.hall(k, 14, 5, { base: 0.35, h: 2.6, roofH: 1.9, altar: 'none', roof: { orn: 'plain', ...roof } }));
  if (o.stupa) k.at(-(w / 2 + 17), 0, -4, 0, () => A.stupa(k, o.stupa![0], o.stupa![1], o.stupa![2], { color: o.stupaC })); if (o.bell !== false) k.at(w / 2 + 5, 0, 30, 0, () => A.pavilion(k, 2, 4, { bell: true, roof: o.roof }));
  if (o.quanAm) k.on(w / 2 + 19, -6, 0, () => { k.box('stone', C.stone, 4, 1, 4); k.at(0, 1, 0, 0, () => A.quanAm(k, o.quanAm!)); k.solid(4, 4, 6); });
  A.incense(k, 0, 17.5); for (const q of [-1, 1]) { A.stoneLamp(k, q * 5, 22); A.stoneLamp(k, q * 5, 30); k.tree('frangipani', q * 7.5, 34); k.tree('round', q * (w / 2 + 14), 36); }
  if (o.karst) N.karstRing(k, 9, 105, 160, 40, 80, 110, 250); trees(k, o.veg ?? [['round', 26], ['bamboo', 10], ['areca', 10], ['bush', 24]], 48);
  if (o.pond) k.scatter('lotus', 26, 0, 12, 1, { x: Math.max(26, w / 2 + 17), z: 30, inWater: true });
  people(k, o.folk ?? 'chua', [[3.5, 26], [-4.5, 20], [-6, 33]]); put(k, s, [[0, 36], [0, 14], [-(w / 2 + 11), 2], [w / 2 + 2, 26], [5, -4]]);
}
export interface TempleOpt extends Omit<PagodaOpt, 'stupa'> { yard?: number; statue?: boolean }
/** Đền thờ: nghi môn, phương đình, đại bái, hậu cung. */
export function temple(k: Kit, s: Spots, o: TempleOpt) { pagoda(k, s, { bell: false, altar: 'hero', folk: 'bac', ...o }); for (const q of [-1, 1]) { k.on(q * 3.8, 37, 180, () => { A.pedestal(k, 0.7, 0.6); }); L.voi(k, q * 5.2, 39, 0, 0.7); A.stele(k, q * (6.5), 27, 1.9, { r: 0 }); } }

export interface TombOpt { name: string; h?: number; graves?: [number, number]; statue?: Parameters<typeof A.statue>[2]; folk?: Folk; veg?: [Plant, number][]; house?: string; biome?: Biome; lake?: boolean }
/** Khu tưởng niệm: quảng trường, tượng đài, nhà lưu niệm, hàng bia. */
export function memorial(k: Kit, s: Spots, o: TombOpt) {
  k.biome = o.biome ?? 'grass'; k.rough(1, 0.015, 60); if (o.lake) k.pond(0, -62, 34, 16); k.start = { x: 0, z: 58, r: 180 }; k.pave(0, 18, 44, 60, 'stone'); k.path([[0, 100], [0, 46]], 10, 'stone');
  if (o.statue) k.on(0, 0, 0, () => { k.box('stone', C.stone, 13, 0.5, 13); k.box('stone', C.stone, 10, 0.5, 10, 0, 0.5, 0); k.at(0, 1, 0, 0, () => { A.pedestal(k, 3.4, 3.6, { text: o.name }); k.at(0, 3.6, 0, 0, () => A.statue(k, o.h ?? 6, { color: 0x8d7a4c, mat: 'metal', ...o.statue })); }); k.solid(13, 13, 1); }); else k.on(0, 0, 0, () => A.obelisk(k, o.h ?? 17, { text: o.name }));
  if (o.house) k.at(0, 0, -34, 0, () => A.hall(k, 22, 12, { name: o.house, altar: 'hero', base: 1 })); if (o.graves) for (const q of [-1, 1]) k.on(q * 34, 0, 0, () => A.graves(k, o.graves![0], o.graves![1]));
  for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) { A.lampPost(k, q * 12, 8 + i * 12); k.tree('hedge', q * 9.5, 12 + i * 9); } k.tree('areca', q * 17, 0); k.tree('areca', q * 17, 16); k.tree('areca', q * 17, 32); k.at(q * 27, 0, 34, -q * 90, () => A.stele(k, 0, 0, 2.4, { turtle: false })); } A.incense(k, 0, 10.5); A.flagpole(k, -20, 46, 11);
  trees(k, o.veg ?? [['round', 30], ['pine', 14], ['bush', 20]], 52); people(k, o.folk ?? 'linh', [[4, 14], [-6, 26], [9, 38]]); put(k, s, [[0, 13.5], [0, -24], [28, 14], [-23, 30], [20, 40]]);
}
export interface BeachOpt { dir?: number; palms?: number; rocks?: number; rockC?: number; boats?: A.BoatKind[]; light?: number; hill?: number; village?: number; water?: number; far?: number; folk?: Folk; basket?: boolean; extra?: Fn }
/** Bãi biển hướng `dir` (0 = nam, 90 = đông, 270 = tây). */
export function beach(k: Kit, s: Spots, o: BeachOpt = {}) {
  const a = ((o.dir ?? 90) * Math.PI) / 180, sx = Math.sin(a), sz = Math.cos(a), P = (d: number, t: number): XZ => [sx * d + sz * t, sz * d - sx * t]; k.biome = 'sand'; k.waterColor = o.water ?? 0x1f9fae; k.rough(1.5, 0.03, 10); if (o.hill) { const [x, z] = P(-70, 20); k.hill(x, z, 80, o.hill); const [u, v] = P(10, -120); k.hill(u, v, 60, o.hill * 0.8); } k.heights.push((_x, _z, h) => h + 1.4); k.coast(o.dir ?? 90, 40);
  const st = P(-4, 0); k.start = { x: st[0], z: st[1], r: o.dir ?? 90 }; k.path([P(-22, -110), P(-24, 0), P(-22, 110)], 5, 'stone'); o.extra?.(k);
  for (let i = 0; i < Math.round((o.palms ?? 26) * 3.4); i++) { const [x, z] = P(-6 - k.rand() * 34, -115 + k.rand() * 230); if (Math.hypot(x - st[0], z - st[1]) > 7 && !k.paved(x, z, 1.5) && !k.blocked(x, z, 2)) k.tree('palm', x, z, 0.9); }
  if (o.rocks) for (let i = 0; i < o.rocks; i++) { const [x, z] = P(34 + k.rand() * 20, (i % 2 ? 1 : -1) * (26 + k.rand() * 60)); N.boulder(k, x, z, 1.2 + k.rand() * 3, { color: o.rockC }); }
  (o.boats ?? ['fishing', 'fishing', 'basket', 'basket']).forEach((b, i) => { const [x, z] = P(68 + i * 9, -44 + i * 26); A.boat(k, b, x, z, i * 50 + 20); }); if (o.basket !== false) for (let i = 0; i < 3; i++) { const [x, z] = P(22, 12 + i * 3.4); k.on(x, z, i * 40, () => { k.lathe('thatch', 0xb08a50, [[0, 0], [0.6, 0.05], [0.95, 0.35], [1.05, 0.65], [0.95, 0.65], [0.5, 0.15], [0, 0.12]], 16); k.post(0, 0, 1, 0.8); }); }
  for (let i = 0; i < 4; i++) { const [x, z] = P(20, -14 - i * 7); k.on(x, z, 0, () => { k.cyl('wood', C.wood, 0.06, 0.06, 2.4); k.cyl('thatch', C.thatch, 0.05, 1.7, 0.8, 0, 2.1, 0, 14); k.box('wood', 0xe8dcc0, 0.7, 0.35, 1.8, 1.3, 0.1, 0, { rx: 6 }); }); }
  // Ô màu, khăn tắm, chòi lá và cờ dây cho bãi biển có sức sống ngay từ điểm xuất phát.
  for (let i = 0; i < 9; i++) { const [x, z] = P(9 + (i % 3) * 5, (i % 2 ? 1 : -1) * (7 + i * 3.1)); if (k.blocked(x, z, 2)) continue; const c = [0xe2503c, 0xf6c445, 0x2f9fb4, 0xf4f0e4][i % 4]; k.on(x, z, i * 40, () => { k.cyl('wood', 0xe8dcc0, 0.04, 0.04, 2.3); for (let j = 0; j < 8; j++) k.sheet('smooth', j % 2 ? 0xf8f4ea : c, 3, 3, (u, v) => { const a = ((j + u) / 8) * 6.2832; return [Math.sin(a) * v * 1.55, 2.45 - v * v * 0.55, Math.cos(a) * v * 1.55]; }); k.post(0, 0, 0.08, 2); k.box('smooth', c, 0.8, 0.03, 1.8, 1.5, 0.04, 0); k.box('smooth', 0xf8f4ea, 0.8, 0.035, 0.3, 1.5, 0.045, 0.5); }); }
  { const [x, z] = P(-9, 15); if (!k.blocked(x, z, 4)) k.on(x, z, (o.dir ?? 90), () => { for (const a of [-2, 2]) for (const b of [-1.5, 1.5]) { k.cyl('wood', C.wood, 0.1, 0.12, 2.7, a, 0, b, 8); k.post(a, b, 0.15, 3); } k.box('wood', 0x9a7048, 4, 1, 0.5, 0, 0, 1.4, { solid: true }); k.at(0, 2.5, 0, 0, () => A.roof(k, 5.4, 4.4, 1.6, { mat: 'thatch', color: C.thatch, ridge: 0.3, orn: 'none' })); k.sign('NƯỚC DỪA', 2, 0.5, 0, 1.5, 1.7, { bg: '#1f7a6a' }); for (let i = 0; i < 6; i++) k.ball('smooth', 0x5f9a3a, 0.18, -1.5 + i * 0.5, 1.15, 1.4, 1.1, 10); }); }
  for (let i = 0; i < 3; i++) { const [x, z] = P(27, -26 + i * 24); A.boat(k, 'basket', x + sx * 24, z + sz * 24, i * 60); }
  if (o.light) { const [x, z] = P(6, 70); k.flat(x, z, 9); k.on(x, z, 0, () => A.lighthouse(k, o.light!)); } if (o.village) { const [x, z] = P(-56, -10); N.hamlet(k, o.village, 6, 48, (q, i) => A.house(q, 8, 6, { mat: 'plaster', wall: [0x8fc0d0, 0xf0d890, 0xe8a890, 0xd8e0c8][i % 4], roofMat: 'tile', roofC: C.tile }), { x, z }); }
  trees(k, [['bush', 60], ['round', 24]], 55, 128); people(k, o.folk ?? 'trung', [P(8, 6), P(14, -10)]); put(k, s, [P(16, 0), P(18, 32), P(-22, -40), P(20, -44), P(-20, 45)]);
}
export interface MountOpt { h?: number; top?: Fn; topR?: number; veg?: [Plant, number][]; biome?: Biome; folk?: Folk; mist?: number; rocks?: number; rock?: boolean; mid?: Fn; steep?: number }
/** Leo núi: đường bậc đá lượn lên đỉnh, công trình ở đỉnh. */
export function mountain(k: Kit, s: Spots, o: MountOpt = {}) {
  const h = o.h ?? 34; k.biome = o.biome ?? 'forest'; k.mist = o.mist ?? 0.6; k.steepRock = o.rock ?? true; k.hill(0, -34, 100, h, o.steep ?? 1.15); k.hill(-88, 30, 55, h * 0.4); k.hill(92, 0, 60, h * 0.5); k.rough(3.4, 0.03); k.flat(0, -34, o.topR ?? 15); k.flat(0, 78, 12, Math.max(0.3, k.ground(0, 78))); k.start = { x: 0, z: 78, r: 180 };
  const p: XZ[] = [[0, 78], [-5, 62], [12, 47], [16, 32], [2, 18], [-12, 4], [-9, -9], [0, -17], [0, -25]]; k.disc(0, -34, (o.topR ?? 15) * 0.86, 'stone'); k.disc(0, 78, 8, 'stone'); k.disc(15, 38, 5, 'stone'); N.trail(k, p, 3.4);
  if (o.mid) k.on(23, 37, -60, () => o.mid!(k), 1, 6); if (o.top) k.on(0, -36, 0, () => o.top!(k)); k.later.push(() => { N.boulders(k, o.rocks ?? 26, 24, 120, 1, 4.2); trees(k, o.veg ?? [['pine', 60], ['round', 34], ['bush', 60]], 12, 128); }); people(k, o.folk ?? 'nui', [[3, 71], [5, -24]]); put(k, s, [[-3, 72], [14, 36], [0, -21.5], [9, -30], [-9, -28]]);
}
export interface FallOpt { w?: number; h?: number; tiers?: number; split?: number; veg?: [Plant, number][]; folk?: Folk; karst?: boolean; color?: number; wide?: number; raft?: boolean; biome?: Biome }
export function falls(k: Kit, s: Spots, o: FallOpt = {}) {
  const w = o.w ?? 14, h = o.h ?? 20; k.biome = o.biome ?? 'forest'; k.mist = 0.5; k.waterColor = o.color ?? 0x3f9a8a; k.rough(1.2, 0.03); k.hill(-95, -30, 75, 26); k.hill(95, -30, 75, 26); k.heights.push((x, z, y) => y + (h * 1.02 - y) * Math.min(1, Math.max(0, (-z - 41) / 5)) * (Math.abs(x) < 120 ? 1 : 0)); const pr = Math.max(15, w * 0.75); k.pond(0, -26, pr, 15); k.river([[0, -14], [6, 8], [30, 24], [70, 30], [140, 34]], 13); k.start = { x: -10, z: 52, r: 170 };
  k.at(0, 0, -38, 0, () => N.waterfall(k, w, h, { tiers: o.tiers, split: o.split, wide: o.wide })); k.path([[-14, 90], [-10, 50], [-18, 24], [-pr - 5, 0], [-pr - 4, -14]], 3.4, 'stone'); k.disc(-pr - 5, -4, 5, 'stone'); k.at(30, 0, 24, 62, () => A.deck(k, 2.6, 26, 1.4, 1, { rail: 0x8a5a36 })); k.path([[-12, 44], [14, 38], [24, 36]], 3, 'dirt');
  if (o.raft) for (let i = 0; i < 2; i++) A.boat(k, 'sampan', -5 + i * 11, -18 + i * 3, 40 + i * 70); if (o.karst) N.karstRing(k, 12, 90, 150, 34, 70, 95, 265); N.boulders(k, 26, 16, 60, 0.6, 2.4); trees(k, o.veg ?? [['round', 40], ['bamboo', 14], ['bush', 50], ['banana', 14]], 26, 128); people(k, o.folk ?? 'nui', [[-7, 40], [-pr - 7, 2]]); put(k, s, [[-pr - 5, -5], [-9, 46], [22, 35], [-17, 20]]);
}
export interface LakeOpt { r?: number; isle?: Fn; veg?: [Plant, number][]; folk?: Folk; karst?: boolean; boats?: A.BoatKind[]; color?: number; biome?: Biome; hills?: number; lotus?: number; shore?: Fn; pier?: boolean }
export function lake(k: Kit, s: Spots, o: LakeOpt = {}) {
  const r = o.r ?? 44; k.biome = o.biome ?? 'grass'; k.waterColor = o.color ?? 0x3f8f86; k.rough(1.4, 0.02, 50); if (o.hills) for (const [x, z] of [[-105, -70], [0, -125], [110, -60], [-125, 30], [125, 40]]) k.hill(x, z, 70, o.hills); k.pond(0, -14, r * 1.25, r, false, 4); if (o.isle) k.heights.push((x, z, h) => { const d = Math.hypot(x, z + 16); return d < 14 ? Math.max(h, 0.5 - Math.max(0, d - 9) * 0.7) : h; });
  k.start = { x: 0, z: r + 8, r: 180 }; const ring: XZ[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * 6.2832; ring.push([Math.sin(a) * (r * 1.25 + 8), -14 + Math.cos(a) * (r + 8)]); } k.path(ring, 4, 'stone'); k.path([[0, r - 6], [0, 120]], 5, 'stone'); if (o.isle) k.at(0, 0.1, -17, 0, () => o.isle!(k)); if (o.pier !== false) k.at(0, 0, r - 21, 0, () => A.deck(k, 2.8, 20, 0.35, 0, { piers: 4 }));
  (o.boats ?? ['sampan', 'sampan']).forEach((b, i) => A.boat(k, b, -26 + i * 24, -8 - (i % 2) * 14, i * 70 + 15)); if (o.shore) k.on(r * 1.25 + 24, 0, -90, () => o.shore!(k), 1, 10); if (o.karst) N.karstRing(k, 14, Math.max(96, r * 1.25 + 40), 175, 34, 85, 80, 280); k.scatter('lotus', o.lotus ?? 24, r * 0.7, r * 1.1, 1, { z: -14, inWater: true }); for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.3; A.lampPost(k, Math.sin(a) * (r * 1.25 + 11), -14 + Math.cos(a) * (r + 11), 3.4); } trees(k, o.veg ?? [['round', 40], ['flame', 10], ['bush', 30]], r + 14, 128); people(k, o.folk ?? 'bac', [[4, r + 4], [-14, r + 3]]); put(k, s, [[0, r - 13], [r * 1.25 + 9, -10], [-(r * 1.25 + 8), -14], [16, r + 3.5], [0, -14 - r - 8]]);
}
export interface VillOpt { n?: number; house: (k: Kit, i: number) => void; center?: Fn; veg?: [Plant, number][]; folk?: Folk; biome?: Biome; terrace?: boolean; fields?: Pave; karst?: boolean; hills?: number; stream?: boolean; mist?: number }
/** Làng bản quanh sân chung, ruộng nước hoặc ruộng bậc thang ở rìa. */
export function village(k: Kit, s: Spots, o: VillOpt) {
  k.biome = o.biome ?? 'grass'; k.mist = o.mist ?? 0; if (o.hills) { k.hill(-70, -80, 90, o.hills); k.hill(70, -90, 90, o.hills * 0.85); if (o.terrace) k.terraces(1.5); } k.rough(0.8, 0.03, 40); k.flat(0, 0, 40, 0); if (o.stream) k.river([[-140, 46], [-50, 40], [0, 47], [60, 40], [140, 50]], 9);
  k.start = { x: 0, z: o.stream ? 66 : 48, r: 180 }; k.disc(0, 0, 13, 'dirt'); k.path([[0, 110], [0, 12]], 3.6, 'dirt'); k.path([[-60, -8], [-12, 0], [12, 0], [60, -6]], 3, 'dirt'); if (o.stream) k.at(0, 0, 46, 0, () => A.deck(k, 2.8, 20, 0.9, 0.9, { rail: 0x8a5a36 })); o.center && k.at(0, 0, 0, 0, () => o.center!(k)); N.hamlet(k, o.n ?? 11, 20, 56, o.house, { a0: 25, a1: 335 });
  const f = o.fields ?? 'rice'; for (let i = 0; i < 6; i++) k.pave((i % 2 ? 1 : -1) * (30 + (i >> 1) * 26), 76 + (i % 3) * 5, 22, 20, f); k.scatter(f === 'tea' ? 'tea' : f === 'riceripe' || f === 'rice' ? 'rice' : 'hedge', 420, 40, 112, 1, { on: f, z: 6 }); if (o.karst) N.karstRing(k, 14, 98, 165, 36, 85, 85, 275); trees(k, o.veg ?? [['banana', 14], ['round', 18], ['areca', 12], ['bamboo', 8]], 30, 125); people(k, o.folk ?? 'nui', [[5, 9], [-7, 6], [2, 26], [-16, 3]]); put(k, s, [[0, 9.5], [16, 0.5], [-17, -1], [0, 28], [30, -5]]);
}
/** Đồi tháp Chăm. */
export function cham(k: Kit, s: Spots, o: { towers: [x: number, z: number, w: number, h: number, ruined?: number][]; hill?: number; folk?: Folk; veg?: [Plant, number][]; sea?: number; biome?: Biome; mount?: boolean; extra?: Fn }) {
  k.biome = o.biome ?? 'dry'; k.hill(0, -8, 82, o.hill ?? 9, 0.8); if (o.mount) for (let i = 0; i < 7; i++) { const a = i * 0.9 + 1.8; k.hill(Math.sin(a) * 120, Math.cos(a) * 120, 66, 26 + (i % 3) * 9); } k.rough(1, 0.03, 30); k.flat(0, -8, 28); if (o.sea !== undefined) k.coast(o.sea, 105); k.start = { x: 0, z: 62, r: 180 }; k.disc(0, -8, 26, 'brick'); N.trail(k, [[0, 76], [0, 50], [0, 34], [0, 18]], 5, 'brick'); k.path([[0, 100], [0, 70]], 5, 'brick');
  const y = k.ground(0, -8); k.at(0, y, -8, 0, () => { for (const [x, z, w, h, r] of o.towers) k.at(x, 0, z, 0, () => A.chamTower(k, w, h, { ruined: r })); for (const q of [-1, 1]) k.at(q * 9, 0, 19, 0, () => { k.box('stone', C.sandstone, 1.2, 1, 1.2); k.ball('stone', C.sandstone, 0.7, 0, 1.4, 0, 1.2); k.post(0, 0, 0.9, 2); }); }); o.extra?.(k); N.boulders(k, 12, 30, 100, 0.6, 2); trees(k, o.veg ?? [['cactus', 24], ['round', 16], ['frangipani', 8], ['bush', 26]], 30, 122); people(k, o.folk ?? 'cham', [[5, 14], [-6, 8]]); const t = o.towers; put(k, s, [[t[0][0], -8 + t[0][1] + t[0][2] + 3.5], [9, 14], [t[1] ? t[1][0] : -12, (t[1] ? -8 + t[1][1] + t[1][2] + 2.5 : -2)], [0, 48]]);
}
/** Công trình đô thị đơn lẻ trên quảng trường. */
export function plaza(k: Kit, s: Spots, o: { build: Fn; w?: number; folk?: Folk; veg?: [Plant, number][]; fountain?: boolean; city?: boolean; z?: number; road?: boolean; front?: XZ[]; start?: number }) {
  k.biome = o.city === false ? 'grass' : 'city'; k.rough(0.5, 0.02, 60); const w = o.w ?? 60; k.start = { x: 0, z: o.start ?? 58, r: 180 }; if (o.road !== false) { k.path([[-160, 76], [160, 76]], 12, 'asphalt'); k.path([[-w / 2 - 14, 76], [-w / 2 - 14, -120]], 9, 'asphalt'); k.path([[w / 2 + 14, 76], [w / 2 + 14, -120]], 9, 'asphalt'); } k.pave(0, 24, w, 80, 'stone'); if ((o.start ?? 0) > 70) k.path([[0, o.start! + 40], [0, 60]], 11, 'stone'); k.at(0, 0, o.z ?? 0, 0, () => o.build(k));
  // Bồn hoa hai bên trục chính để quảng trường không trống trải.
  for (const q of [-1, 1]) for (const z of [23, 45, 56]) { const x = q * w * 0.2; if (k.blocked(x, z, 5)) continue; k.pave(x, z, 7, 6.4, 'flower'); for (let i = 0; i < 6; i++) for (const e of [-1, 1]) k.tree('hedge', x - 3 + i * 1.2, z + e * 3, 0.55); k.tree(z === 45 ? 'frangipani' : 'peach', x, z, 0.6); }
  if (o.fountain) { k.at(0, 0, 34, 0, () => { k.cyl('stone', C.stone, 6, 6.2, 0.8, 0, 0, 0, 28); k.cyl('glass', 0x7fd0dc, 5.4, 5.4, 0.1, 0, 0.75, 0, 28); k.lathe('stone', C.white, [[0.8, 0], [0.4, 1.4], [1.8, 1.9], [0.3, 2], [0.2, 3], [0.9, 3.3], [0, 3.4]], 16, 0, 0.7, 0); k.post(0, 0, 6.2, 2); }); } for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { A.lampPost(k, q * (w * 0.32), 16 + i * 11); k.tree(i % 2 ? 'flame' : 'round', q * (w * 0.43), 14 + i * 11); k.tree('hedge', q * w * 0.36, 18 + i * 11); }
  trees(k, o.veg ?? [['round', 22], ['bush', 16]], 60, 126); people(k, o.folk ?? 'bac', [[8, 36], [-9, 28], [13, 50], [-4, 48]]); put(k, s, o.front ?? [[0, 20], [-w * 0.24, 34], [w * 0.24, 34], [0, 48]]);
}
/** Vịnh biển đảo đá: đi trên sàn gỗ và đảo nhỏ giữa rừng núi đá. */
export function bay(k: Kit, s: Spots, o: { n?: number; h?: [number, number]; color?: number; boats?: A.BoatKind[]; folk?: Folk; isle?: Fn; veg?: number } = {}) {
  k.biome = 'sand'; k.island(30, 16, 5); k.waterColor = o.color ?? 0x2f8f80; k.radius = 95; k.start = { x: 0, z: 26, r: 180 }; k.heights.push((x, z, h) => (Math.hypot(x, z) < 24 ? h + 1.6 * (1 - Math.hypot(x, z) / 24) : h)); k.path([[0, 34], [0, 8], [-14, 0]], 3.4, 'stone');
  const wood = { rail: 0x8a5a36, piers: 5 } as const; k.at(0, 0, 48, 0, () => A.deck(k, 3.4, 40, 0.9, 0, wood)); k.at(44, 0, -6, 90, () => A.deck(k, 3, 40, 0.9, 0, wood)); k.at(66, 0, -6, 0, () => A.pavilion(k, 3.4, 6, { base: 1 })); k.floor(9, 9, 0.98, 0.98, 66, -6); k.floor(5, 5, 0.9, 0.9, 0, 68); k.box('wood', 0x9a7048, 5, 0.25, 5, 0, 0.65, 69);
  const [a, b] = o.h ?? [28, 70], n = o.n ?? 22; for (let i = 0; i < n; i++) { const t = (i / n) * 6.283 + k.rand() * 0.2, r = 84 + k.rand() * 110; if (Math.abs(t) < 0.35 && r < 110) continue; const h = a + k.rand() * (b - a); N.karst(k, Math.sin(t) * r, Math.cos(t) * r, h * (0.3 + k.rand() * 0.2), h, { y: -4 }); } N.karst(k, -22, -22, 9, 24, { y: -2 }); if (o.isle) k.on(8, -10, 0, () => o.isle!(k));
  (o.boats ?? ['junk', 'junk', 'sampan', 'fishing']).forEach((q, i) => A.boat(k, q, [-34, 36, 14, -52][i % 4], [52, 60, 78, 14][i % 4], i * 60 + 20)); trees(k, [['palm', 7], ['bush', 16], ['round', 5]], 8, 27); people(k, o.folk ?? 'bac', [[3, 17], [66, -3]]); put(k, s, [[0, 62], [0, 14], [62, -6], [-13, 1], [28, -6]]);
}
export function cave(k: Kit, s: Spots, o: Parameters<typeof N.caveRoom>[3] & { r?: number; h?: number; folk?: Folk; altar?: boolean } = {}) {
  const r = o.r ?? 36, long = o.long ?? 1.5; N.caveRoom(k, r, o.h ?? 22, { long, ...o }); const at: XZ[] = [[r * 0.24, r * long * 0.5], [r * 0.14, 0], [r * 0.29, -r * long * 0.38], [r * 0.1, -r * long * 0.72]]; if (o.altar) k.on(r * 0.1, -r * long * 0.8, 0, () => A.altar(k, 0, 0, 3.4, 'buddha')); if (o.river) { A.boat(k, 'sampan', -r * 0.22, r * long * 0.2, 170); A.boat(k, 'sampan', -r * 0.36, -r * long * 0.3, 190); } k.npc(r * 0.33, r * long * 0.46, o.folk === 'nui' ? 'hmong' : 'aodai', -90); put(k, s, at);
}
/** Di tích chiến trường: đồi, hào, lô cốt, pháo, xe tăng. */
export function battle(k: Kit, s: Spots, o: { hill?: number; tank?: string; plane?: boolean; guns?: number; bunkers?: number; name?: string; biome?: Biome; house?: string; veg?: [Plant, number][]; heli?: boolean; extra?: Fn }) {
  k.biome = o.biome ?? 'grass'; const h = o.hill ?? 9; k.hill(0, -24, 72, h, 0.9); k.rough(1.8, 0.05); L.chienHao(k, [[-46, 10], [-28, 2], [-20, -14], [-4, -8], [10, -16], [26, -6], [44, -14]]); L.chienHao(k, [[-20, -14], [-14, -36], [4, -44], [24, -38], [26, -6]]); k.flat(0, -25, 9); k.start = { x: 0, z: 58, r: 180 }; k.path([[0, 100], [0, 34], [-4, 12], [0, -14]], 4, 'stone'); k.disc(0, -25, 8, 'stone');
  for (let i = 0; i < (o.bunkers ?? 4); i++) L.bunker(k, [-34, 34, -26, 30][i % 4], [-4, -26, -38, 14][i % 4], i * 70); k.on(0, -26, 0, () => A.obelisk(k, 11, { text: o.name ?? 'TỔ QUỐC GHI CÔNG' })); if (o.tank) k.on(17, 32, -30, () => L.tank(k, 0, 0, 0, { text: o.tank }), 1, 6); if (o.plane) k.on(-24, 38, 40, () => L.plane(k, 0, 0), 1, 9); if (o.heli) k.on(34, 44, 20, () => L.heli(k), 1, 8); for (let i = 0; i < (o.guns ?? 2); i++) k.on(-14 + i * 9, 24, 150 + i * 30, () => L.phao(k, 0, 0), 1, 3); if (o.house) k.on(42, 58, -40, () => A.hall(k, 16, 10, { name: o.house, altar: 'hero' }), 1, 12); o.extra?.(k);
  N.boulders(k, 8, 30, 100, 0.4, 1.2, { color: 0x9a8a6c }); trees(k, o.veg ?? [['round', 34], ['bush', 40], ['bamboo', 8]], 46, 126); people(k, 'linh', [[5, 40], [-8, -20]]); put(k, s, [[0, -17.5], [-19, -8], [12, 30], [-9, 30], [28, -32]]);
}
export function church(k: Kit, s: Spots, o: { build: Fn; folk?: Folk; veg?: [Plant, number][]; city?: boolean; mary?: boolean; biome?: Biome }) { plaza(k, s, { build: o.build, city: o.city, folk: o.folk, veg: o.veg, w: 44, front: [[0, 15], [-12, 34], [12, 34], [0, 50]] }); if (o.biome) k.biome = o.biome; if (o.mary !== false) k.at(-12, 0, 27, 0, () => { A.pedestal(k, 1.8, 2.2); k.at(0, 2.2, 0, 0, () => A.statue(k, 3, { pose: 'robe', color: 0xf4f2ec, mat: 'smooth', hat: 'hair' })); }); }
export function forest(k: Kit, s: Spots, o: { water?: boolean; plant?: Plant; under?: Plant; tower?: number; boats?: number; folk?: Folk; biome?: Biome; color?: number; n?: number; center?: Fn } = {}) {
  k.biome = o.biome ?? 'mud'; k.waterColor = o.color ?? 0x5f7a3c; k.rough(0.7, 0.04); if (o.water !== false) { k.heights.push((x, z, h) => h - 1.3 * Math.min(1, Math.max(0, (Math.hypot(x, z - 54) - 14) / 10))); k.water = 'local'; k.river([[-140, -40], [-40, -20], [20, -34], [140, -10]], 14); } k.start = { x: 0, z: 56, r: 180 }; k.disc(0, 54, 9, 'wood'); const W = { rail: 0x8a5a36, piers: 4, railH: 0.9 } as const; k.at(0, 0, 18, 0, () => A.deck(k, 2.8, 56, 0.55, 0, { ...W, open: [[1, -14], [-1, -22]] })); k.at(28, 0, 4, 90, () => A.deck(k, 2.6, 54, 0.55, 0, W)); k.at(-28, 0, -4, 90, () => A.deck(k, 2.6, 54, 0.55, 0, W)); k.floor(3, 8, 0.55, 0, 0, 49);
  const T = o.tower ?? 13; if (T) k.at(58, 0, 4, 90, () => { k.floor(8, 8, 0.55); k.box('wood', 0x8a5a36, 8, 0.25, 8, 0, 0.3, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl('wood', C.wood, 0.16, 0.22, T + 3, x * 2.6, -2, z * 2.6, 8); for (let i = 1; i < 4; i++) k.box('wood', 0x7a4a2c, 5.4, 0.16, 5.4, 0, (i * T) / 3.2, 0); k.at(0, T + 0.6, 0, 0, () => A.polyRoof(k, 5, 4, 2.4, C.tileOld)); }); for (let i = 0; i < (o.boats ?? 3); i++) A.boat(k, 'sampan', -40 + i * 34, -23 - (i % 2) * 6, 70 + i * 25); if (o.center) k.on(-58, -4, 90, () => o.center!(k)); const pl = o.plant ?? 'mangrove'; for (let i = 0; i < (o.n ?? 230) * 2; i++) { const a = k.rand() * 6.28, r = 8 + Math.sqrt(k.rand()) * 116, x = Math.sin(a) * r, z = Math.cos(a) * r; if (k.blocked(x, z, 1.6) || k.paved(x, z, 3) || Math.hypot(x, z - 54) < 16 || (o.water !== false && k.ground(x, z) < -2)) continue; k.tree(pl, x, z, 0.85 + k.rand() * 0.5); } trees(k, [[o.under ?? 'reed', 90]], 16, 110); people(k, o.folk ?? 'nam', [[4, 52], [30, 4.6]]); put(k, s, [[0, 32], [0, 2], [50, 4], [-48, -4], [5, 57]]);
}
