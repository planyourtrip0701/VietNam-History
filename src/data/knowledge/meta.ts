import type { HistoricalSite, ReconstructionClass } from './schema.ts';
import { NATIONAL, WORLD } from './designations.ts';
import { PERIODS } from './periods.ts';
import { sourceById } from './sources.ts';
import raw from './site-meta.json' with { type: 'json' };

type Row = [status: number, periods: number[], first: number | null, milestones: number, sources: number, matched: number, recon: number, footprint: number, approx: number];
const META = raw as unknown as Record<string, Row>;
const worldOf = new Map(Object.entries(WORLD).flatMap(([src, ids]) => ids.map((id) => [id, src] as const)));

/** Hồ sơ địa điểm: mức kiểm chứng, thời kỳ, danh hiệu, cách dựng mô hình. */
export function metaOf(id: string): HistoricalSite {
  const m = META[id] ?? [0, [], null, 0, 0, 0, 4, 0, 0], n = NATIONAL[id], w = worldOf.get(id), src = w ? sourceById(w) : undefined;
  return {
    id, status: m[0] === 2 ? 'verified' : m[0] === 1 ? 'partial' : 'review', periods: m[1].map((i) => PERIODS[i].id), firstYear: m[2], milestones: m[3], sources: m[4],
    ...(n ? { national: { name: n[0], decision: n[1], date: n[2] } } : {}), ...(src ? { world: { name: src.title, url: src.url } } : {}),
    recon: { class: m[6] as ReconstructionClass, footprint: !!m[7], terrain: true, scans: [] }, approxLocation: !!m[8],
  };
}
export const isWorld = (id: string) => worldOf.has(id);
export const isNational = (id: string) => id in NATIONAL;
