import { to } from '../../app/routes.ts';
import { mark } from '../../core/store.ts';
import { search } from '../../core/text.ts';
import { ARTIFACTS, artifactById } from '../../data/knowledge/artifacts.ts';
import { EVENTS, eventById } from '../../data/knowledge/events.ts';
import { FIGURES, figureById } from '../../data/knowledge/figures.ts';
import { DYNASTIES, PERIODS, periodById, periodOf } from '../../data/knowledge/periods.ts';
import { THEME_LABEL, type HistoricalEvent, type Theme } from '../../data/knowledge/schema.ts';
import { byId } from '../../data/sites/index.ts';
import { el, ico, link, notice } from '../dom.ts';
import { shot } from '../site-card.ts';
import { scanViewer } from '../scan-viewer.ts';
import { badge, chips, crumb, head, siteTiles, sourceBox } from './parts.ts';

const SORTED = [...EVENTS].sort((a, b) => a.year - b.year);
const tabs = (now: string) => { const n = el('nav', 'tabs', ...([['lich-su', 'Dòng thời gian'], ['nhan-vat', 'Nhân vật'], ['hien-vat', 'Hiện vật']] as const).map(([p, t]) => { const a = link(to.page(p), t); if (p === now) a.setAttribute('aria-current', 'page'); return a; })); n.setAttribute('aria-label', 'Mục lịch sử'); return n; };
const eventRow = (e: HistoricalEvent) => { const a = el('a', 'ev', el('time', '', e.date), el('div', '', el('h3', '', e.name), el('p', '', e.summary), el('p', 'meta', e.themes.map((t) => THEME_LABEL[t]).join(' · '), badge('event', e.id)))); a.href = to.page('su-kien', e.id); return a; };
const people = (ids: readonly string[]) => el('div', 'also', ...ids.map(figureById).filter((f) => f !== undefined).map((f) => { const a = link(to.page('nhan-vat', f.id), '', 'pill'); a.append(ico('person'), `${f.name} (${f.life})`); return a; }));
const missing = (what: string, back: string, label: string) => el('div', 'wrap', notice(`Không tìm thấy ${what}`, 'Đường dẫn có thể đã đổi.', link(back, label, 'btn')));

/** Dòng thời gian cả nước; `period` là thời kỳ cần cuộn tới. */
export function historyPage(period: string): HTMLElement {
  const list = el('div', 'tl'), q = el('input', ''); let theme = '', text = ''; q.type = 'search'; q.placeholder = 'Tìm sự kiện'; q.setAttribute('aria-label', 'Tìm sự kiện');
  const draw = () => {
    const hit = text.trim() ? new Set(search(EVENTS.map((e) => ({ key: e.id, name: e.name, extra: `${e.date} ${e.summary}` })), text, EVENTS.length).map((d) => d.key)) : null, l = SORTED.filter((e) => (!theme || e.themes.includes(theme as Theme)) && (!hit || hit.has(e.id)));
    list.replaceChildren(...PERIODS.flatMap((p) => { const inP = l.filter((e) => periodOf(e.year).id === p.id); if (!inP.length) return []; const dyn = DYNASTIES.filter((d) => d.from < p.to && d.to > p.from && p.from >= 900), s = el('section', 'per', el('header', '', el('time', '', p.label), el('h2', '', p.name), el('p', '', p.summary), dyn.length > 0 && el('p', 'meta', dyn.map((d) => `${d.name} (${d.from}–${d.to}), kinh đô ${d.capital}`).join('. '), '.')), el('div', 'evs', ...inP.map(eventRow))); s.id = `p-${p.id}`; return [s]; }));
    if (!l.length) list.append(notice('Chưa có sự kiện khớp', 'Thử từ khoá khác hoặc chọn lại chủ đề.'));
  };
  q.oninput = () => { text = q.value; draw(); }; draw();
  const jump = el('nav', 'jump-p', ...PERIODS.map((p) => { const b = el('button', '', p.name); b.type = 'button'; b.onclick = () => list.querySelector(`#p-${p.id}`)?.scrollIntoView({ behavior: 'smooth' }); return b; })); jump.setAttribute('aria-label', 'Nhảy tới thời kỳ');
  if (periodById(period)) setTimeout(() => list.querySelector(`#p-${period}`)?.scrollIntoView(), 40);
  return el('div', 'wrap', head('Dòng chảy lịch sử', `${EVENTS.length} sự kiện từ thời tiền sử tới nay, mỗi sự kiện có nguồn và mức kiểm chứng riêng.`, tabs('lich-su')), el('div', 'search', ico('search'), q), chips([['', 'Mọi chủ đề'], ...Object.entries(THEME_LABEL)], '', (t) => { theme = t; draw(); }, 'Chủ đề'), jump, list);
}

export function eventPage(id: string): HTMLElement {
  const e = eventById(id); if (!e) return missing('sự kiện này', to.page('lich-su'), 'Về dòng thời gian'); mark('events', id);
  const i = SORTED.indexOf(e), part = (t: string, x: string) => el('section', '', el('h2', '', t), el('p', '', x)), side = (x: HistoricalEvent | undefined, before: boolean) => { if (!x) return null; const a = link(to.page('su-kien', x.id), '', 'near'); a.append(el('small', '', before ? 'Trước đó' : 'Sau đó'), el('b', '', x.name), el('time', '', x.date)); return a; }, sites = e.sites.filter((s) => byId(s));
  return el('article', 'wrap read', crumb(to.page('lich-su', periodOf(e.year).id), periodOf(e.year).name), el('header', 'art-h', el('time', '', e.date), el('h1', '', e.name), el('p', 'lead', e.summary), badge('event', id)),
    part('Bối cảnh', e.context), part('Diễn biến', e.course), part('Kết quả', e.result), part('Ý nghĩa', e.meaning), e.disputed ? el('aside', 'disputed', el('b', '', 'Còn nhiều cách hiểu'), el('p', '', e.disputed)) : null,
    e.figures.length ? el('section', '', el('h2', '', 'Nhân vật'), people(e.figures)) : null, sites.length ? el('section', '', el('h2', '', 'Nơi liên quan'), siteTiles(sites)) : null, sourceBox('event', id, e.citations), el('nav', 'nears', side(SORTED[i - 1], true), side(SORTED[i + 1], false)));
}

/** Không dùng ảnh chân dung vì phần lớn không rõ bản quyền hoặc không có chân dung thật; thay bằng chữ đầu tên. */
const initials = (name: string) => el('div', 'ava', name.replace(/\(.*\)/, '').trim().split(/\s+/).slice(-2).map((w) => w[0]).join(''));
export function figuresPage(): HTMLElement {
  const grid = el('div', 'grid'), q = el('input', ''); q.type = 'search'; q.placeholder = 'Tìm nhân vật'; q.setAttribute('aria-label', 'Tìm nhân vật');
  const docs = FIGURES.map((f) => ({ key: f.id, name: f.name, extra: `${f.alias ?? ''} ${f.role} ${f.bio}` })), draw = () => {
    const l = q.value.trim() ? search(docs, q.value, 60).map((d) => figureById(d.key)!) : [...FIGURES].sort((a, b) => (a.born ?? a.died ?? 0) - (b.born ?? b.died ?? 0));
    grid.replaceChildren(...l.map((f) => { const a = el('a', 'fig', initials(f.name), el('div', '', el('h3', '', f.name), el('p', 'meta', f.life), el('p', '', f.role))); a.href = to.page('nhan-vat', f.id); return a; })); if (!l.length) grid.append(notice('Chưa có nhân vật khớp', 'Thử tên khác hoặc gõ ngắn hơn.'));
  }; q.oninput = draw; draw();
  return el('div', 'wrap', head('Nhân vật lịch sử', `${FIGURES.length} nhân vật gắn với các sự kiện và địa điểm trong ứng dụng.`, tabs('nhan-vat')), el('div', 'search', ico('search'), q), grid);
}
export function figurePage(id: string): HTMLElement {
  const f = figureById(id); if (!f) return missing('nhân vật này', to.page('nhan-vat'), 'Về danh sách nhân vật'); mark('figures', id); const ev = f.events.map(eventById).filter((e) => e !== undefined).sort((a, b) => a.year - b.year), sites = f.sites.filter((s) => byId(s));
  return el('article', 'wrap read', crumb(to.page('nhan-vat'), 'Nhân vật'), el('header', 'art-h fig-h', initials(f.name), el('div', '', el('h1', '', f.name), f.alias ? el('p', 'meta', `Tên khác: ${f.alias}`) : null, el('p', 'lead', `${f.life}. ${f.role}.`), badge('figure', id))), f.legendary ? el('aside', 'disputed', el('b', '', 'Truyền thuyết và lịch sử'), el('p', '', f.legendary)) : null, el('section', '', el('h2', '', 'Tiểu sử'), el('p', '', f.bio)),
    ev.length ? el('section', '', el('h2', '', 'Sự kiện'), el('div', 'evs', ...ev.map(eventRow))) : null, sites.length ? el('section', '', el('h2', '', 'Nơi liên quan'), siteTiles(sites)) : null, sourceBox('figure', id, f.citations), el('p', 'src', 'Chưa có chân dung: nhiều nhân vật không để lại chân dung cùng thời, hoặc ảnh chưa rõ bản quyền.'));
}

export function artifactsPage(): HTMLElement {
  const grid = el('div', 'grid wide'), kinds: [string, string][] = [['', 'Tất cả'], ['scan', 'Xem được 3D'], ['bv', 'Bảo vật quốc gia']]; const draw = (k: string) => grid.replaceChildren(...ARTIFACTS.filter((a) => (k === 'scan' ? a.model : k === 'bv' ? a.treasure : true)).map((a) => { const c = el('a', 'arti', el('div', 'arti-i', ico(a.model ? 'vase' : 'star')), el('div', '', el('h3', '', a.name), el('p', 'meta', a.date), el('p', '', a.keeper), el('div', 'tags', a.model && el('span', 'v', 'Xoay xem 3D'), a.treasure && el('span', 'u', 'Bảo vật quốc gia')))); c.href = to.page('hien-vat', a.id); return c; })); draw('');
  return el('div', 'wrap', head('Hiện vật', `${ARTIFACTS.length} hiện vật tiêu biểu. ${ARTIFACTS.filter((a) => a.model).length} hiện vật có bản quét 3D giấy phép mở để xoay, phóng to.`, tabs('hien-vat')), chips(kinds, '', draw, 'Loại hiện vật'), grid);
}
export function artifactPage(id: string): HTMLElement {
  const a = artifactById(id); if (!a) return missing('hiện vật này', to.page('hien-vat'), 'Về danh sách hiện vật'); mark('artifacts', id); const s = a.site ? byId(a.site) : undefined, dl = el('dl', 'facts'); for (const [k, v] of [['Niên đại', a.date], ['Nguồn gốc', a.origin], ['Nơi lưu giữ', a.keeper], ['Danh hiệu', a.treasure ? `Bảo vật quốc gia, ${a.treasure.decision} ngày ${a.treasure.date}` : '']]) if (v) dl.append(el('dt', '', k), el('dd', '', v));
  return el('article', 'wrap read', crumb(to.page('hien-vat'), 'Hiện vật'), el('header', 'art-h', el('h1', '', a.name), el('p', 'lead', a.description), badge('artifact', id)), a.model ? scanViewer(a.model.id, a.name) : el('p', 'src', 'Chưa có bản quét 3D hoặc ảnh giấy phép mở của hiện vật này, nên không hiển thị hình thay thế.'), dl, el('section', '', el('h2', '', 'Giá trị'), el('p', '', a.value)), s ? el('section', '', el('h2', '', 'Đi xem tận nơi'), el('div', 'grid', (() => { const t = el('a', 'tile small', shot(s.id, s.name), el('div', 'tile-b', el('h3', '', s.name))); t.href = to.site(s.id); return t; })())) : null, sourceBox('artifact', id, a.citations));
}
