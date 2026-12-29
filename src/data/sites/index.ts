import type { Site } from '../types.ts';
import { PROVINCES } from '../provinces.ts';
import * as namBo from './nam-bo.ts';
import * as namTrungBo from './nam-trung-bo.ts';
import * as bacTrungBo from './bac-trung-bo.ts';
import * as bacBo from './bac-bo.ts';
import * as mienBac from './mien-bac.ts';
import * as boSung from './bo-sung.ts';

const all: Site[] = [namBo, namTrungBo, bacTrungBo, bacBo, mienBac, boSung].flatMap((m) => Object.values(m).filter(Array.isArray).flat() as Site[]);
const rank = new Map(PROVINCES.map((p, i) => [p.id, i]));
/** Xếp theo hành trình Nam → Bắc. */
export const SITES: Site[] = all.map((s, i) => ({ s, i })).sort((a, b) => rank.get(a.s.prov)! - rank.get(b.s.prov)! || a.i - b.i).map((x) => x.s);
export const byProv = (id: string) => SITES.filter((s) => s.prov === id);
export const byId = (id: string) => SITES.find((s) => s.id === id);
