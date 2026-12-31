import { to } from '../../app/routes.ts';
import { filterSites, fromQuery, toQuery, NO_FILTER, type Criteria } from '../../core/filter.ts';
import { search } from '../../core/text.ts';
import { EVENTS } from '../../data/knowledge/events.ts';
import { FIGURES } from '../../data/knowledge/figures.ts';
import { PERIODS } from '../../data/knowledge/periods.ts';
import { siteDocs } from '../../data/lookup.ts';
import { PROVINCES } from '../../data/provinces.ts';
import { REGIONS, regionOf } from '../../data/regions.ts';
import { byId } from '../../data/sites/index.ts';
import { KINDS } from '../../data/types.ts';
import { button, el, ico, link, notice } from '../dom.ts';
import { chips, head, siteTile } from './parts.ts';

const STEP = 24;
const FIG_DOCS = FIGURES.map((f) => ({ key: f.id, name: f.name, extra: `${f.alias ?? ''} ${f.role}` })), EV_DOCS = EVENTS.map((e) => ({ key: e.id, name: e.name, extra: `${e.date} ${e.summary}` }));

/** Khám phá: tìm không dấu và lọc theo vùng, tỉnh, thời kỳ, loại hình, danh hiệu, đã ghé hay chưa. */
export function explore(query: string): HTMLElement {
  const c: Criteria = fromQuery(query), docs = siteDocs(), out = el('div', 'grid wide'), info = el('p', 'count'), people = el('div', 'also'), more = el('div', 'center'); let shown = STEP; info.setAttribute('role', 'status');
  const input = el('input', ''); input.type = 'search'; input.placeholder = 'Tên di tích, tỉnh, nhân vật hoặc sự kiện'; input.setAttribute('aria-label', 'Tìm di tích, nhân vật, sự kiện'); input.value = c.q; input.autocomplete = 'off';
  const pick = (label: string, key: 'region' | 'prov' | 'period' | 'kind', all: string, opts: [string, string][]) => { const s = el('select', ''); s.append(new Option(all, ''), ...opts.map(([v, t]) => new Option(t, v))); s.value = c[key]; s.onchange = () => { c[key] = s.value; if (key === 'region' && c.prov && c.region && regionOf(c.prov).id !== c.region) { c.prov = ''; prov.value = ''; } update(); }; return [el('label', '', el('span', '', label), s), s] as const; };
  const [regionL, region] = pick('Vùng miền', 'region', 'Cả nước', REGIONS.map((r) => [r.id, r.name])), [provL, prov] = pick('Tỉnh, thành', 'prov', 'Mọi tỉnh', PROVINCES.map((p) => [p.id, p.name])), [perL, period] = pick('Thời kỳ', 'period', 'Mọi thời kỳ', PERIODS.map((p) => [p.id, p.name])), [kindL, kind] = pick('Loại hình', 'kind', 'Mọi loại hình', Object.entries(KINDS));
  const marks = [['', 'Tất cả'], ['world', 'UNESCO'], ['national', 'Quốc gia đặc biệt'], ['unvisited', 'Chưa ghé'], ['visited', 'Đã ghé'], ['fav', 'Yêu thích']] as const, markBox = el('div', '');
  const drawMarks = () => markBox.replaceChildren(chips(marks, c.mark, (m) => { c.mark = m as Criteria['mark']; update(); }, 'Danh hiệu và tiến độ'));
  const clear = () => { Object.assign(c, NO_FILTER); input.value = ''; for (const s of [region, prov, period, kind]) s.value = ''; drawMarks(); update(); };
  const update = (reset = true) => {
    if (reset) shown = STEP; const l = filterSites(docs, c), q = toQuery(c); history.replaceState(null, '', to.page('kham-pha', '', q));
    info.textContent = l.length ? `${l.length} địa điểm` : ''; out.replaceChildren(...(l.length ? l.slice(0, shown).map((d) => siteTile(byId(d.key)!)) : [notice('Không có nơi nào khớp', 'Thử bỏ bớt điều kiện lọc hoặc gõ tên ngắn hơn.', button('btn', 'Xoá bộ lọc', clear))]));
    more.replaceChildren(...(l.length > shown ? [button('btn', `Xem thêm ${Math.min(STEP, l.length - shown)} nơi`, () => { shown += STEP; update(false); })] : []));
    const f = c.q.trim() ? search(FIG_DOCS, c.q, 4) : [], e = c.q.trim() ? search(EV_DOCS, c.q, 4) : [];
    people.replaceChildren(...f.map((d) => { const a = link(to.page('nhan-vat', d.key), '', 'pill'); a.append(ico('person'), d.name); return a; }), ...e.map((d) => { const a = link(to.page('su-kien', d.key), '', 'pill'); a.append(ico('history'), d.name); return a; })); people.hidden = !f.length && !e.length;
  };
  let wait = 0; input.oninput = () => { c.q = input.value; clearTimeout(wait); wait = window.setTimeout(() => { if (input.isConnected) update(); }, 140); }; drawMarks(); queueMicrotask(() => update());
  return el('div', 'wrap', head('Khám phá di sản', 'Tìm theo tên, nhân vật, sự kiện hoặc lọc theo thời kỳ. Gõ không dấu cũng được.'), el('div', 'filters', el('div', 'search', ico('search'), input), el('div', 'selects', regionL, provL, perL, kindL), markBox), people, info, out, more);
}
