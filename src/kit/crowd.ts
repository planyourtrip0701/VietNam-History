import { rng, hash } from '../core/random.ts';
import type { Kit } from './kit.ts';

/** Người trong cảnh: khách tham quan, người dân, người quét sân, nông dân… Người có `to` thì đi dạo qua lại. */
export interface Person { x: number; z: number; y?: number; r: number; outfit: string; act: 'idle' | 'wave' | 'talk' | 'sit' | 'sweep'; walk?: boolean }
const VISIT = ['kh1', 'kh2', 'kh3', 'kh4', 'ong', 'ba', 'be', 'aodai'], RURAL = ['nongdan', 'nongdannu', 'babanam', 'ba', 'ong', 'be'];
const LOCAL: Record<string, string> = { hmong: 'hmong', thai: 'thai', dao: 'dao', ede: 'ede', cham: 'cham', khmer: 'khmer', taynguyen: 'taynguyen' };

export function crowd(kit: Kit, kind: string, outfit: string, max: number): Person[] {
  const r = rng(hash(kit.id + 'nguoi')), out: Person[] = kit.npcs.map((n) => ({ x: n.x, z: n.z, y: n.y, r: n.r, outfit: n.outfit, act: n.act })), st = kit.start, rural = kind === 'pho-lang' && kit.biome !== 'city', wild = kind === 'thien-nhien' || kind === 'bien-dao', city = kit.biome === 'city', cave = !!kit.cave;
  const want = Math.min(max, Math.round((cave ? 7 : city ? 26 : rural ? 18 : wild ? 14 : 20) * (0.85 + r() * 0.3))), pick = (l: string[]) => l[Math.floor(r() * l.length)], who = () => (LOCAL[outfit] && r() < 0.5 ? LOCAL[outfit] : rural && r() < 0.6 ? pick(RURAL) : pick(VISIT));
  const fx = Math.sin((st.r * Math.PI) / 180), fz = Math.cos((st.r * Math.PI) / 180), L = Math.hypot(st.x, st.z) || 1, y0 = kit.stand(st.x, st.z), ok = (x: number, z: number, m = 0.7) => { const g = kit.stand(x, z); return g > -0.12 && g < Math.max(7, y0 + 6) && Math.hypot(x, z) < kit.radius - 3 && !kit.wall(x, z, m) && Math.abs(kit.stand(x + 0.8, z) - g) < 0.35 && Math.abs(kit.stand(x, z + 0.8) - g) < 0.35 && Math.hypot(x - st.x, z - st.z) > 3.2 && !kit.spots.some((s) => Math.hypot(s.x - x, s.z - z) < 1.5) && !out.some((p) => Math.hypot(p.x - x, p.z - z) < 1.1); };
  if (!cave && !wild) for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = 12 + r() * 22, x = Math.sin(a) * d, z = Math.cos(a) * d; if (kit.paved(x, z, 0) && ok(x, z)) { out.push({ x, z, y: kit.stand(x, z), r: r() * 6.28, outfit: 'quet', act: 'sweep' }); break; } }
  if (kit.plants.some((p) => p.kind === 'rice')) { const f = kit.plants.filter((p) => p.kind === 'rice'); for (let i = 0, t = 0; i < 3 && t < 30; t++) { const p = f[Math.floor(r() * f.length)]; if (!ok(p.x, p.z, 0.3)) continue; out.push({ x: p.x, z: p.z, r: r() * 6.28, outfit: r() < 0.5 ? 'nongdan' : 'nongdannu', act: 'idle' }); i++; } }
  for (let t = 0; t < 1600 && out.length < want; t++) {
    // Phần lớn đứng trên lối đi và quanh công trình, càng gần lối vào càng đông.
    const front = out.length < want * 0.6 && t < 700, k = front ? 1 : r(), near = front || r() < 0.4, a = r() * 6.283, d = near ? 5 + r() * 18 : 8 + r() * Math.min(85, kit.radius * 0.7), cx = near ? st.x * k : 0, cz = near ? st.z * k : 0, u = 3.5 + r() * 26, v = (r() < 0.5 ? -1 : 1) * (1.7 + r() * 9), x = front ? st.x + fx * u - fz * v : cx + Math.sin(a) * d, z = front ? st.z + fz * u + fx * v : cz + Math.cos(a) * d; if (!kit.paved(x, z, 0) && t % 700 < 450 && kit.paves.length && kit.stand(x, z) - kit.ground(x, z) < 0.05) continue; if (!ok(x, z)) continue;
    const m = r(); if (m < 0.3) { const b = r() * 6.283, x2 = x + Math.sin(b) * 1.15, z2 = z + Math.cos(b) * 1.15; if (!ok(x2, z2, 0.4)) continue; out.push({ x, z, y: kit.stand(x, z), r: b, outfit: who(), act: 'talk' }, { x: x2, z: z2, y: kit.stand(x2, z2), r: b + Math.PI, outfit: who(), act: r() < 0.5 ? 'talk' : 'idle' }); if (r() < 0.35 && out.length < want) { const c = b + 1.57, x3 = (x + x2) / 2 + Math.sin(c), z3 = (z + z2) / 2 + Math.cos(c); if (ok(x3, z3, 0.4)) out.push({ x: x3, z: z3, y: kit.stand(x3, z3), r: c + Math.PI, outfit: who(), act: 'idle' }); } }
    else if (m < 0.78) out.push({ x, z, y: kit.stand(x, z), r: r() * 6.283, outfit: who(), act: 'idle', walk: true });
    else out.push({ x, z, y: kit.stand(x, z), r: Math.atan2(-x, -z) + (r() - 0.5) * 0.7, outfit: who(), act: 'idle' });
  }
  // Ai gần lối vào được tạo trước, để máy yếu cắt bớt số người vẫn thấy đông ở chỗ xuất phát.
  return out.sort((a, b) => Math.min(Math.hypot(a.x - st.x, a.z - st.z), Math.hypot(a.x, a.z) + L * 0.3) - Math.min(Math.hypot(b.x - st.x, b.z - st.z), Math.hypot(b.x, b.z) + L * 0.3)).slice(0, max);
}
