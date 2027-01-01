import { save, toggleFav } from '../core/store.ts';
import { EVENTS } from '../data/knowledge/events.ts';
import { CLAIMS } from '../data/knowledge/claims.ts';
import { fidelityOf, LEVEL_LABEL, ORIGIN_LABEL } from '../data/knowledge/fidelity.ts';
import { metaOf } from '../data/knowledge/meta.ts';
import { sourceById } from '../data/knowledge/sources.ts';
import { periodById } from '../data/knowledge/periods.ts';
import { CLAIM_LABEL, CLAIM_NOTE, RECON_LABEL, RECON_NOTE, SCENE_LABEL, STATUS_LABEL, STATUS_NOTE } from '../data/knowledge/schema.ts';
import { isVisited, outside, provName, thumb } from '../data/lookup.ts';
import { KINDS, type Site } from '../data/types.ts';
import { to } from '../app/routes.ts';
import { button, el, ico, link } from './dom.ts';

/** Ảnh chụp cảnh 3D; chưa có ảnh thì để ô màu chứ không thay bằng ảnh nơi khác. */
export function shot(id: string, name: string): HTMLElement {
  const im = el('img', ''), box = el('div', 'shot', im); im.src = thumb(id); im.alt = `Cảnh 3D của ${name}`; im.loading = 'lazy'; im.decoding = 'async'; im.width = 480; im.height = 270; im.onerror = () => { im.remove(); box.classList.add('none'); };
  return box;
}
export function favButton(id: string): HTMLButtonElement {
  const b = el('button', 'fav', ico('heart')); b.type = 'button';
  const set = () => { const on = save.fav.includes(id); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích'); b.title = b.getAttribute('aria-label')!; };
  b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); toggleFav(id); set(); }; set(); return b;
}
export function tags(s: Site): HTMLElement {
  const m = metaOf(s.id), t = el('div', 'tags', el('span', '', KINDS[s.kind]));
  if (m.world) t.append(el('span', 'u', 'Di sản thế giới UNESCO')); if (m.national) t.append(el('span', 'u', 'Di tích quốc gia đặc biệt')); if (isVisited(s.id)) t.append(el('span', 'v', 'Đã ghé'));
  return t;
}
/** Phần tin cậy: nội dung kiểm chứng tới đâu, mô hình dựng từ gì. */
export function trust(s: Site): HTMLElement {
  const m = metaOf(s.id), d = el('details', 'trust', el('summary', '', `${STATUS_LABEL[m.status]} · mô hình loại ${m.recon.class}`)), l = el('dl', '');
  const row = (k: string, ...v: (Node | string)[]) => l.append(el('dt', '', k), el('dd', '', ...v));
  row('Nội dung', m.milestones ? `${STATUS_NOTE[m.status]} Có ${m.milestones} mốc, ${m.sources} nguồn.` : 'Chưa có dòng thời gian vì chưa tìm được nguồn đủ chắc.');
  row('Mô hình 3D', `${RECON_LABEL[m.recon.class]}. ${RECON_NOTE[m.recon.class]}`, m.recon.footprint ? ' Nhà cửa, đường sá xung quanh theo OpenStreetMap.' : '');
  const f = fidelityOf(s.id); row('Độ chân thực', `Mức ${f.level}/3: ${LEVEL_LABEL[f.level].toLowerCase()}. ${f.origins.map((o) => ORIGIN_LABEL[o]).join('; ')}.`, f.basis ? ` ${f.basis} Còn lại: ${f.guess}` : '', f.reviewed ? ` Soát lần gần nhất ${f.reviewed.split('-').reverse().join('/')}.` : '');
  const cl = CLAIMS[s.id]; if (cl) row('Căn cứ từng phần', el('ul', 'claims', ...cl.map((c) => {
    const lv = el('b', c.level, CLAIM_LABEL[c.level]); lv.title = CLAIM_NOTE[c.level];
    const src = c.citations.flatMap((q) => { const o = sourceById(q.source)!; return [' ', link(o.url, o.publisher)]; });
    return el('li', '', lv, ` ${c.part}: ${c.claim} (${SCENE_LABEL[c.scene]})${c.note ? ` ${c.note}` : ''}`, ...src);
  })));
  if (m.national) row('Danh hiệu', `${m.national.name}, Quyết định ${m.national.decision} ngày ${m.national.date}.`);
  if (m.world) row('UNESCO', link(m.world.url, m.world.name));
  if (m.approxLocation) row('Vị trí', 'Toạ độ gần đúng, lấy theo xã hoặc phường.');
  row('Giờ mở cửa, giá vé', 'Chưa có nguồn chính thức được kiểm chứng, nên không hiển thị. Hãy hỏi ban quản lý di tích trước khi đi.');
  d.append(l); return d;
}
/** Nội dung thẻ địa điểm, dùng ở bản đồ và trang khám phá. */
export function siteCard(s: Site, onClose: () => void, onEnter: () => void): HTMLElement[] {
  const m = metaOf(s.id), x = el('button', 'x', ico('close')); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.onclick = onClose;
  const out: HTMLElement[] = [shot(s.id, s.name), x, el('div', 'card-h', el('h2', '', s.name), favButton(s.id)), el('p', 'meta', [provName(s.prov), s.era].filter(Boolean).join(' · ')), tags(s), el('p', '', s.intro), button('start red', 'Vào tham quan 3D', onEnter, 'walk')];
  const events = EVENTS.filter((e) => e.sites.includes(s.id)).slice(0, 4);
  if (events.length) out.push(el('div', 'rel', el('h3', '', 'Gắn với'), ...events.map((e) => link(to.page('su-kien', e.id), `${e.date}: ${e.name}`))));
  const eras = m.periods.map((p) => periodById(p)!.name); if (eras.length) out.push(el('p', 'meta', `Dấu mốc thuộc: ${eras.join(', ')}.`));
  out.push(trust(s), el('div', 'links', ...outside(s).map(([t, u]) => link(u, t)))); return out;
}
