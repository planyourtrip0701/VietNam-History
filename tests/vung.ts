import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITES } from '../src/data/sites/index.ts';
import { Kit } from '../src/kit/kit.ts';
import { applyOsm } from '../src/kit/osm.ts';
import { RONG, Vung, type VungPlan } from '../src/kit/vung.ts';
import { heightField, type Backdrop } from '../src/world/realize.ts';
import { Body } from '../src/world/player.ts';

Kit.detail = false;
const D = 'public/data/', nho = new Map<string, any>(), json = (f: string) => { let v = nho.get(f); if (!v) nho.set(f, (v = existsSync(D + f) ? JSON.parse(readFileSync(D + f, 'utf8')) : {})); return v; };
const ids: string[] = json('vung/index.json'), T = json('terrain/index.json');
const nen = (s: (typeof SITES)[number]): Backdrop | null => { const t = T[s.prov], i = t?.ids.indexOf(s.id) ?? -1; if (i < 0) return null; const b = Buffer.from(json(`terrain/${s.prov}.json`)[0], 'base64'), a = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); return { n: t.n, size: t.size, elev: t.elev[i], data: a.subarray(i * t.n * t.n, (i + 1) * t.n * t.n) }; };
const dung = (id: string) => { const s = SITES.find((q) => q.id === id)!, k = new Kit(id); s.build(k); const p = json(`osm/${s.prov}.json`)[id]; if (p) applyOsm(k, p); k.settle(s); const d: VungPlan = json(`vung/${s.prov}.json`)[id]; if (!p) k.north = d.a; const bd = nen(s), h = heightField(k, bd, true); const v = new Vung(k, d, h); k.vung = v; const cuoi = heightField(k, bd, true); k.boxes.push(...v.vatCan(h)); k.floors.push(...v.cau); return { s, k, v, h: cuoi }; };

/** Chia bốn tệp để chạy song song. */
export function kiemVung(phan: number, cua = 4) { const nhom = SITES.filter((s) => ids.includes(s.id)).filter((_, i) => i % cua === phan); describe('vành ngoài', () => {
  it('phủ gần hết các nơi trên đất liền', () => { expect(ids.length).toBeGreaterThan(330); });
  it.each(nhom.map((s) => [s.name, s.id]))('%s: không đè lên khu dựng tay, ra được tới rìa', (_n, id) => {
    const { k, v, h } = dung(id), b = new Body(k, h);
    // Nhà ngoài không trùm lên điểm tham quan, chỗ xuất phát.
    for (const p of [k.start, ...k.spots]) for (const q of v.nha) { const c = Math.cos(q.a), s = Math.sin(q.a), dx = p.x - q.x, dz = p.z - q.z; expect(Math.abs(dx * c + dz * s) < q.hw + 0.4 && Math.abs(-dx * s + dz * c) < q.hd + 0.4, `${id} nhà đè (${p.x.toFixed(0)}, ${p.z.toFixed(0)})`).toBe(false); }
    // Mặt đất liền lạc: không vực, không số hỏng.
    for (let a = 0; a < 6.283; a += 0.13) for (let r = 100; r < 900; r += 7) { const y = h(Math.sin(a) * r, Math.cos(a) * r); expect(Number.isFinite(y)).toBe(true); }
    // Tô loang từ chỗ xuất phát theo ô 4 m bằng đúng luật đi của nhân vật.
    const loang = (S: number) => {
      const N = Math.ceil(920 / S), da = new Uint8Array(N * N), st: [number, number, number][] = [], o = (x: number, z: number) => Math.round(z / S + N / 2) * N + Math.round(x / S + N / 2); b.spawn(k.start.x, k.start.z, k.start.y); st.push([b.x, b.z, b.y]); da[o(b.x, b.z)] = 1; let xa = 0, n = 0;
      while (st.length) { const [x, z, y] = st.pop()!; n++; xa = Math.max(xa, Math.hypot(x, z)); if (xa > RONG - 12 && n > 2500) break; for (const [dx, dz] of [[S, 0], [-S, 0], [0, S], [0, -S]]) { const i = o(x + dx, z + dz); if (i < 0 || i >= N * N || da[i]) continue; b.x = x; b.z = z; b.y = y; b.vy = 0; b.grounded = true; for (let e = 0; e < 5; e++) b.move(x + dx * (e + 1) / 5 - b.x, z + dz * (e + 1) / 5 - b.z, 0.12); if (Math.hypot(b.x - x - dx, b.z - z - dz) < 0.9) { da[i] = 1; st.push([b.x, b.z, b.y]); } } }
      return [xa, n];
    };
    let [xa, n] = loang(4); if (xa < k.radius) [xa, n] = loang(1.6); // lối hẹp giữa lan can: dò lưới mịn hơn
    if (process.env.GHI) appendFileSync(process.env.GHI, `#${id} xa ${xa | 0} ô ${n} nuoc ${k.water}` + '\n');
    if (k.water !== 'sea') expect(xa, `${id} chỉ đi được ${xa.toFixed(0)} m, ${n} ô`).toBeGreaterThan(k.radius);
  }, 30000);
}); }
