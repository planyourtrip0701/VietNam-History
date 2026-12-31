import { verifiedOf, type ItemKind } from '../../data/knowledge/verified.ts';
import { SOURCE_TYPE_LABEL, STATUS_LABEL, STATUS_NOTE, type Citation } from '../../data/knowledge/schema.ts';
import { sourceById } from '../../data/knowledge/sources.ts';
import { byId } from '../../data/sites/index.ts';
import { provName } from '../../data/lookup.ts';
import type { Site } from '../../data/types.ts';
import { to } from '../../app/routes.ts';
import { el, ico, link } from '../dom.ts';
import { favButton, shot, tags } from '../site-card.ts';

export const day = (iso: string) => iso.split('-').reverse().map(Number).join('/');
/** Trạng thái kiểm chứng và danh sách nguồn của một mục kiến thức. */
export function sourceBox(kind: ItemKind, id: string, cites: readonly Citation[]): HTMLElement {
  const v = verifiedOf(kind, id), l = el('ol', '');
  for (const c of cites) {
    const s = sourceById(c.source); if (!s) continue; const seen = v.accessed[c.source];
    l.append(el('li', '', link(s.url, s.title), el('small', '', [s.publisher, SOURCE_TYPE_LABEL[s.type], s.published && `phát hành ${s.published}`, seen && `truy cập ${day(seen)}`, v.ok.includes(c.source) ? 'đã khớp dữ kiện' : 'chưa tự khớp được', s.licence].filter(Boolean).join(' · '))));
  }
  return el('section', 'sources', el('h2', '', 'Nguồn'), el('p', `status ${v.status}`, el('b', '', STATUS_LABEL[v.status]), ` ${STATUS_NOTE[v.status]}`), l);
}
export const badge = (kind: ItemKind, id: string) => { const s = verifiedOf(kind, id).status; return el('span', `st ${s}`, STATUS_LABEL[s]); };

/** Thẻ địa điểm dạng lưới. */
export function siteTile(s: Site, small = false): HTMLElement {
  const a = el('a', `tile${small ? ' small' : ''}`, shot(s.id, s.name), el('div', 'tile-b', el('h3', '', s.name), el('p', 'meta', provName(s.prov)), !small && tags(s))); a.href = to.site(s.id);
  return el('div', 'tile-w', a, favButton(s.id));
}
export const siteTiles = (ids: readonly string[], small = true) => el('div', 'grid', ...ids.map(byId).filter((s) => s !== undefined).map((s) => siteTile(s, small)));
export const head = (title: string, intro: string, ...more: (HTMLElement | null)[]) => el('header', 'page-h', el('h1', '', title), el('p', '', intro), ...more);
/** Đường quay lại trang danh mục. */
export const crumb = (href: string, text: string) => { const a = link(href, '', 'crumb'); a.append(ico('back'), text); return a; };
/** Dãy lựa chọn một trong nhiều. */
export function chips(items: readonly (readonly [string, string])[], now: string, pick: (id: string) => void, label: string): HTMLElement {
  const box = el('div', 'chips'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', label);
  for (const [id, name] of items) { const b = el('button', '', name); b.type = 'button'; b.setAttribute('aria-pressed', String(id === now)); b.onclick = () => { for (const x of box.children) x.setAttribute('aria-pressed', String(x === b)); pick(id); }; box.append(b); }
  return box;
}
