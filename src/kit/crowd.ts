import { rng, hash } from '../core/random.ts';
import type { Kit } from './kit.ts';
import type { Act } from '../world/character.ts';

/** Người trong cảnh: khách tham quan, người dân, người quét sân, nông dân… Người có `to` thì đi dạo qua lại. */
export interface Person { x: number; z: number; y?: number; r: number; outfit: string; act: Act; walk?: boolean; /** Tập chung một nhịp với cả nhóm. */ nhip?: boolean; /** Bàn nhựa đặt lệch so với người này (x, z theo cảnh). */ ban?: [number, number] }
const VISIT = ['kh1', 'kh2', 'kh3', 'kh4', 'kh1', 'kh2', 'ong', 'ba', 'be', 'aodai'], DUNG: Act[] = ['idle', 'idle', 'cho', 'cho', 'nhin', 'nhin', 'nghe', 'vuonvai', 'uong', 'chiduong'], RURAL = ['nongdan', 'nongdannu', 'babanam', 'ba', 'ong', 'be'];
const LOCAL: Record<string, string> = { hmong: 'hmong', thai: 'thai', dao: 'dao', ede: 'ede', cham: 'cham', khmer: 'khmer', taynguyen: 'taynguyen' };

export function crowd(kit: Kit, kind: string, outfit: string, max: number): Person[] {
  const r = rng(hash(kit.id + 'nguoi')), out: Person[] = kit.npcs.map((n) => ({ x: n.x, z: n.z, y: n.y, r: n.r, outfit: n.outfit, act: n.act })), st = kit.start, rural = kind === 'pho-lang' && kit.biome !== 'city', wild = kind === 'thien-nhien' || kind === 'bien-dao', city = kit.biome === 'city', cave = !!kit.cave;
  const want = Math.min(max, Math.round((cave ? 7 : city ? 26 : rural ? 18 : wild ? 14 : 20) * (0.85 + r() * 0.3))), pick = <T>(l: T[]) => l[Math.floor(r() * l.length)], vai = (o: string) => (/^(kh\d|be|aodai)$/.test(o) ? `${o}#${Math.floor(r() * 12)}` : o), who = () => (LOCAL[outfit] && r() < 0.5 ? LOCAL[outfit] : rural && r() < 0.6 ? vai(pick(RURAL)) : vai(pick(VISIT)));
  const fx = Math.sin((st.r * Math.PI) / 180), fz = Math.cos((st.r * Math.PI) / 180), L = Math.hypot(st.x, st.z) || 1, y0 = kit.stand(st.x, st.z), ok = (x: number, z: number, m = 0.7) => { const g = kit.stand(x, z); return g > -0.12 && g < Math.max(7, y0 + 6) && Math.hypot(x, z) < kit.radius - 3 && !kit.wall(x, z, m) && Math.abs(kit.stand(x + 0.8, z) - g) < 0.35 && Math.abs(kit.stand(x, z + 0.8) - g) < 0.35 && Math.hypot(x - st.x, z - st.z) > 3.2 && !kit.spots.some((s) => Math.hypot(s.x - x, s.z - z) < 1.5) && !out.some((p) => Math.hypot(p.x - x, p.z - z) < 1.1); };
  if (!cave && !wild) for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = 12 + r() * 22, x = Math.sin(a) * d, z = Math.cos(a) * d; if (kit.paved(x, z, 0) && ok(x, z)) { out.push({ x, z, y: kit.stand(x, z), r: r() * 6.28, outfit: 'quet', act: 'sweep' }); break; } }
  if (kit.plants.some((p) => p.kind === 'rice')) { const f = kit.plants.filter((p) => p.kind === 'rice'); for (let i = 0, t = 0; i < 3 && t < 30; t++) { const p = f[Math.floor(r() * f.length)]; if (!ok(p.x, p.z, 0.3)) continue; out.push({ x: p.x, z: p.z, r: r() * 6.28, outfit: r() < 0.5 ? 'nongdan' : 'nongdannu', act: 'idle' }); i++; } }
  nhomViec(kit, { r, out, ok, who, vai, pick, city, rural, wild, cave, want, st, fx, fz, trang: ['chua', 'den', 'lang-tam', 'chien-tranh', 'nha-tho'].includes(kind) });
  for (let t = 0; t < 1600 && out.length < want; t++) {
    // Phần lớn đứng trên lối đi và quanh công trình, càng gần lối vào càng đông.
    const front = out.length < want * 0.6 && t < 700, k = front ? 1 : r(), near = front || r() < 0.4, a = r() * 6.283, d = near ? 5 + r() * 18 : 8 + r() * Math.min(85, kit.radius * 0.7), cx = near ? st.x * k : 0, cz = near ? st.z * k : 0, u = 3.5 + r() * 26, v = (r() < 0.5 ? -1 : 1) * (1.7 + r() * 9), x = front ? st.x + fx * u - fz * v : cx + Math.sin(a) * d, z = front ? st.z + fz * u + fx * v : cz + Math.cos(a) * d; if (!kit.paved(x, z, 0) && t % 700 < 450 && kit.paves.length && kit.stand(x, z) - kit.ground(x, z) < 0.05) continue; if (!ok(x, z)) continue;
    const m = r(); if (m < 0.3) { const b = r() * 6.283, x2 = x + Math.sin(b) * 1.15, z2 = z + Math.cos(b) * 1.15; if (!ok(x2, z2, 0.4)) continue; out.push({ x, z, y: kit.stand(x, z), r: b, outfit: who(), act: 'talk' }, { x: x2, z: z2, y: kit.stand(x2, z2), r: b + Math.PI, outfit: who(), act: r() < 0.5 ? 'talk' : 'idle' }); if (r() < 0.35 && out.length < want) { const c = b + 1.57, x3 = (x + x2) / 2 + Math.sin(c), z3 = (z + z2) / 2 + Math.cos(c); if (ok(x3, z3, 0.4)) out.push({ x: x3, z: z3, y: kit.stand(x3, z3), r: c + Math.PI, outfit: who(), act: 'idle' }); } }
    else if (m < 0.78) out.push({ x, z, y: kit.stand(x, z), r: r() * 6.283, outfit: who(), act: 'idle', walk: true });
    else out.push({ x, z, y: kit.stand(x, z), r: Math.atan2(-x, -z) + (r() - 0.5) * 0.7, outfit: who(), act: pick(DUNG) });
  }
  // Ai gần lối vào được tạo trước, để máy yếu cắt bớt số người vẫn thấy đông ở chỗ xuất phát.
  return out.sort((a, b) => Math.min(Math.hypot(a.x - st.x, a.z - st.z), Math.hypot(a.x, a.z) + L * 0.3) - Math.min(Math.hypot(b.x - st.x, b.z - st.z), Math.hypot(b.x, b.z) + L * 0.3)).slice(0, max);
}

interface Cho { r: () => number; out: Person[]; ok: (x: number, z: number, m?: number) => boolean; who: () => string; vai: (o: string) => string; pick: <T>(l: T[]) => T; city: boolean; rural: boolean; wild: boolean; cave: boolean; want: number; st: { x: number; z: number }; fx: number; fz: number; /** nơi trang nghiêm */ trang: boolean }
/**
 * Cảnh sinh hoạt có đủ người và việc: thắp hương trước lư, trà đá vỉa hè, chụp ảnh cho nhau, tập dưỡng sinh, câu cá, cuốc đất, gánh hàng rong.
 * Mỗi cảnh chỉ đặt ở nơi hợp lý và phải lọt đủ mọi chỗ đứng, không thì bỏ.
 */
function nhomViec(kit: Kit, c: Cho) {
  const { r, out, ok, pick, vai } = c, con = () => c.want - out.length, y = (x: number, z: number) => kit.stand(x, z);
  const quanh = (n: number, d0: number, d1: number, f: (x: number, z: number, a: number) => boolean) => { for (let t = 0; t < n; t++) { const k = r(), a = r() * 6.283, d = d0 + r() * (d1 - d0), x = c.st.x * k + Math.sin(a) * d, z = c.st.z * k + Math.cos(a) * d; if (f(x, z, r() * 6.283)) return true; } return false; };
  // Người thắp hương quay mặt vào lư, đứng phía ngoài.
  let hu = 0; for (const [x, , z] of kit.khois) { if (hu >= 3 || con() < 2) break; const l = Math.hypot(x, z) > 0.8 ? Math.atan2(x, z) : 0; for (const [e, d] of [0, 0.5, -0.5, 1.05, -1.05, 1.57, -1.57, 2.4, 3.14].flatMap((q) => [[q, 1.25], [q, 1.6]])) { const a = l + e, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, g = y(px, pz); if (kit.wall(px, pz, 0.28) || Math.abs(g - y(px + 0.3, pz)) > 0.25 || Math.abs(g - y(px, pz + 0.3)) > 0.25 || (kit.water !== 'none' && g < 0) || Math.hypot(px - c.st.x, pz - c.st.z) < 2 || out.some((p) => Math.hypot(p.x - px, p.z - pz) < 0.9)) continue; out.push({ x: px, z: pz, y: y(px, pz), r: a + Math.PI, outfit: pick([vai('aodai'), 'ba', 'ong', vai('kh1'), vai('kh2'), 'monk']), act: 'thaphuong' }); hu++; break; } }
  if (c.cave) return;
  /** Chỗ ngồi, chỗ tập: hè hoặc sân, không phải lòng đường. */
  const he = (x: number, z: number) => kit.paved(x, z, 0.3) !== 'asphalt' && kit.paved(x, z, 0) !== 'asphalt' && kit.vung?.tren(x, z) !== 1;
  const lat = (x: number, z: number, d: number) => { const g = y(x, z); for (let i = 0; i < 6; i++) if (Math.abs(y(x + Math.sin(i * 1.047) * d, z + Math.cos(i * 1.047) * d) - g) > 0.12) return false; return true; };
  const tra = () => quanh(60, 6, 26, (x, z, a) => { // bàn trà đá: ba người quanh một bàn nhựa
    if (!lat(x, z, 1.3) || (kit.paves.length && !kit.paved(x, z, 0))) return false; const cho = [0, 2.1, 4.2].map((e) => [x + Math.sin(a + e) * 0.78, z + Math.cos(a + e) * 0.78, a + e + Math.PI]); if (!cho.every(([p, q]) => ok(p, q, 0.45) && he(p, q))) return false; const viec: Act[] = pick([['ngoinoi', 'ngoiuong', 'ngoi'], ['ngoian', 'ngoinoi', 'ngoian'], ['ngoiuong', 'ngoi', 'ngoinoi']]);
    cho.forEach(([p, q, g], i) => out.push({ x: p, z: q, y: y(p, q), r: g, outfit: i ? c.who() : pick(['ong', vai('kh2'), vai('kh4'), 'ba']), act: viec[i], ban: i ? undefined : [x - p, z - q] })); return true; });
  if ((c.city || c.rural) && con() > 5) { tra(); if (c.city && con() > 9) tra(); } else if (!c.wild && con() > 7 && r() < 0.5) tra();
  if (con() > 4) quanh(50, 5, 24, (x, z) => { const a = Math.atan2(-x, -z), p = x + Math.sin(a) * 2.7, q = z + Math.cos(a) * 2.7; if (Math.hypot(x, z) < 5 || !ok(x, z) || !ok(p, q)) return false; out.push({ x, z, y: y(x, z), r: a, outfit: vai(pick(['kh2', 'kh4', 'kh3'])), act: 'chup' }, { x: p, z: q, y: y(p, q), r: a + Math.PI, outfit: vai(pick(['kh1', 'aodai', 'kh3', 'be'])), act: pick<Act>(['taodang', 'taodang', 'wave', 'cuoi']) }); return true; });
  if (c.city && con() > 9 && r() < 0.6) quanh(40, 14, 40, (x, z, a) => { if (!lat(x, z, 2.2)) return false; const cho = [[-1, 0], [1, 0], [-1, 1.9], [1, 1.9]].map(([u, v]) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]); if (!cho.every(([p, q]) => ok(p, q, 0.8) && he(p, q) && (!kit.paves.length || kit.paved(p, q, 0)))) return false; cho.forEach(([p, q], i) => out.push({ x: p, z: q, y: y(p, q), r: a, outfit: i % 2 ? 'ba' : 'ong', act: 'thaicuc', nhip: true })); return true; });
  if (kit.water !== 'none' && !c.trang && con() > 4) for (let i = 0, t = 0; i < 2 && t < 160; t++) { // người câu: đứng sát mép, nước ngay trước mặt
    const a = r() * 6.283, d = 6 + r() * Math.min(80, kit.radius * 0.8), x = Math.sin(a) * d, z = Math.cos(a) * d; if (kit.ground(x, z) < 0 || kit.ground(x, z) > 1.6) continue; let g = -1; for (let j = 0; j < 8; j++) { const b = j * 0.785; if (kit.ground(x + Math.sin(b) * 1.8, z + Math.cos(b) * 1.8) < -0.15 && kit.ground(x + Math.sin(b) * 4, z + Math.cos(b) * 4) < -0.4) { g = b; break; } } if (g < 0 || !ok(x, z, 0.4)) continue; out.push({ x, z, y: y(x, z), r: g, outfit: pick(['babanam', 'nongdan', 'ong']), act: 'cau' }); i++; }
  if (c.rural && con() > 4) for (let i = 0; i < 2; i++) quanh(40, 10, 45, (x, z, a) => { const p = kit.paved(x, z, 0.4); if ((p && !(kit.thua && p.startsWith('rice'))) || !ok(x, z, 0.8)) return false; out.push({ x, z, y: y(x, z), r: a, outfit: pick(['nongdan', 'nongdannu']), act: i ? 'cao' : 'cuoc' }); return true; });
  if ((c.city || c.rural) && con() > 3) quanh(40, 5, 26, (x, z, a) => { if (!ok(x, z)) return false; out.push({ x, z, y: y(x, z), r: a, outfit: 'nongdannu', act: 'ganh', walk: true }); return true; });
}
