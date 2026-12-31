import { search, type Doc } from './text.ts';

export interface SiteDoc extends Doc { region: string; prov: string; kind: string; periods: readonly string[]; world: boolean; national: boolean; visited: boolean; fav: boolean }
export interface Criteria { q: string; region: string; prov: string; kind: string; period: string; mark: '' | 'world' | 'national' | 'visited' | 'unvisited' | 'fav' }
export const NO_FILTER: Criteria = { q: '', region: '', prov: '', kind: '', period: '', mark: '' };

/** Lọc rồi xếp hạng theo từ khoá. Không có từ khoá thì giữ thứ tự gốc, từ Đất Mũi ra Bắc. */
export function filterSites(docs: readonly SiteDoc[], c: Criteria): SiteDoc[] {
  const l = docs.filter((d) => (!c.region || d.region === c.region) && (!c.prov || d.prov === c.prov) && (!c.kind || d.kind === c.kind) && (!c.period || d.periods.includes(c.period))
    && (c.mark === '' || (c.mark === 'unvisited' ? !d.visited : d[c.mark])));
  if (!c.q.trim()) return l;
  const by = new Map(l.map((d) => [d.key, d]));
  return search(l, c.q, l.length).map((d) => by.get(d.key)!);
}
/** Chuyển bộ lọc thành chuỗi truy vấn trên địa chỉ và ngược lại, để gửi được đường dẫn. */
export const toQuery = (c: Criteria) => new URLSearchParams(Object.entries(c).filter(([, v]) => v) as [string, string][]).toString();
export function fromQuery(s: string): Criteria {
  const p = new URLSearchParams(s), out = { ...NO_FILTER }, g = (k: keyof Criteria) => p.get(k) ?? '';
  out.q = g('q'); out.region = g('region'); out.prov = g('prov'); out.kind = g('kind'); out.period = g('period');
  const m = g('mark'); if (['world', 'national', 'visited', 'unvisited', 'fav'].includes(m)) out.mark = m as Criteria['mark'];
  return out;
}
