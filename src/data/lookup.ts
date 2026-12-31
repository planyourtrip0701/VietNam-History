import { PROVINCES } from './provinces.ts';
import { regionOf } from './regions.ts';
import { SITES } from './sites/index.ts';
import { KINDS, type Site } from './types.ts';
import { NGUON } from './nguon.ts';
import { isNational, isWorld, metaOf } from './knowledge/meta.ts';
import { TOURS } from './knowledge/tours.ts';
import type { SiteDoc } from '../core/filter.ts';
import type { Doc } from '../core/text.ts';
import { save } from '../core/store.ts';

const byProvId = new Map(PROVINCES.map((p) => [p.id, p]));
export const provName = (id: string) => byProvId.get(id)!.name;
export const isVisited = (id: string) => (save.seen[id]?.length ?? 0) > 0;
const extraOf = (s: Site) => `${s.alias ?? ''} ${provName(s.prov)} ${byProvId.get(s.prov)!.old.join(' ')} ${KINDS[s.kind]} ${s.intro}`;

const IN_TOUR = new Set(TOURS.flatMap((t) => t.stops.map((q) => q.site)));
export const SITE_DOCS: Doc[] = SITES.map((s) => ({ key: s.id, name: s.name, extra: extraOf(s), weight: (isWorld(s.id) ? 1.5 : 0) + (isNational(s.id) ? 1.5 : 0) + (IN_TOUR.has(s.id) ? 1.5 : 0) }));
export const PROV_DOCS: Doc[] = PROVINCES.map((p) => ({ key: p.id, name: p.name, extra: p.old.join(' ') }));
/** Hồ sơ để lọc, gồm cả trạng thái đã ghé và yêu thích hiện tại. */
export const siteDocs = (): SiteDoc[] => SITES.map((s, i) => ({ ...SITE_DOCS[i], region: regionOf(s.prov).id, prov: s.prov, kind: s.kind, periods: metaOf(s.id).periods, world: isWorld(s.id), national: isNational(s.id), visited: isVisited(s.id), fav: save.fav.includes(s.id) }));

/** Ảnh chụp cảnh 3D của địa điểm. */
export const thumb = (id: string) => `./data/anh/${id}.jpg`;
/** Đường dẫn ra ngoài: bản đồ, ảnh thật, bài viết. */
export function outside(s: Site): [label: string, url: string][] {
  const q = encodeURIComponent(`${s.name} ${provName(s.prov)}`), w = NGUON[s.id];
  return [
    ['Google Maps', `https://www.google.com/maps/search/?api=1&query=${s.lat}%2C${s.lon}`],
    ['Ảnh thật', `https://www.google.com/search?tbm=isch&q=${q}`],
    ['Wikipedia', w ? `https://vi.wikipedia.org/wiki/${encodeURIComponent(w.replace(/ /g, '_'))}` : `https://vi.wikipedia.org/w/index.php?search=${encodeURIComponent(s.name)}`],
  ];
}
