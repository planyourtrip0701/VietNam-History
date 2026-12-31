import { namCua, nguonCua } from '../core/moc.ts';
import type { DiaSu } from '../data/moc.ts';
import { EVENTS } from '../data/knowledge/events.ts';
import { pastOf } from '../data/knowledge/past.ts';
import { periodOf } from '../data/knowledge/periods.ts';
import { metaOf } from '../data/knowledge/meta.ts';
import { RECON_LABEL } from '../data/knowledge/schema.ts';
import { NGUON } from '../data/nguon.ts';
import type { Site } from '../data/types.ts';
import { to } from '../app/routes.ts';
import { dialog, el, iconButton, link } from './dom.ts';
import { mocList } from './hud.ts';
import { shot } from './site-card.ts';

/** Du hành thời gian: kéo thanh trượt qua các mốc của một nơi, so ảnh tư liệu với cảnh dựng, rồi đọc toàn bộ dòng thời gian. */
export function openTimeline(s: Site, d: DiaSu) {
  const { body } = dialog(`Dòng thời gian: ${s.name}`), l = d.moc, view = el('div', 'tt-now'), slider = el('input', 'tt-range'), ends = el('div', 'tt-ends', el('span', '', l[0][0]), el('span', '', l[l.length - 1][0]));
  slider.type = 'range'; slider.min = '0'; slider.max = String(l.length - 1); slider.step = '1'; slider.value = '0'; slider.setAttribute('aria-label', 'Chọn mốc thời gian');
  const show = (i: number) => {
    slider.value = String(i); const [when, what] = l[i], y = namCua(when), p = y === null ? null : periodOf(y), near = y === null ? [] : EVENTS.filter((e) => Math.abs(e.year - y) <= 6 || e.sites.includes(s.id) && Math.abs(e.year - y) <= 15).sort((a, b) => Math.abs(a.year - y) - Math.abs(b.year - y)).slice(0, 2);
    slider.setAttribute('aria-valuetext', when);
    view.replaceChildren(el('div', 'tt-h', iconButton('left', 'Mốc trước', () => show(Math.max(0, +slider.value - 1))), el('time', '', when), iconButton('right', 'Mốc sau', () => show(Math.min(l.length - 1, +slider.value + 1)))), el('p', 'tt-what', what),
      p ? el('p', 'meta', 'Cả nước khi đó: ', el('b', '', p.name), `. ${p.summary}`) : '', near.length === 0 ? '' : el('p', 'meta', 'Cùng thời: ', ...near.flatMap((e, k) => [k ? '; ' : '', link(to.page('su-kien', e.id), `${e.name} (${e.date})`)]), '.'));
  };
  slider.oninput = () => show(+slider.value); if (l.length > 1) body.append(slider, ends); body.append(view); show(0);
  const past = pastOf(s.id), now = el('figure', '', shot(s.id, s.name), el('figcaption', '', `Cảnh 3D trong ứng dụng. ${RECON_LABEL[metaOf(s.id).recon.class]}.`));
  if (past.length) {
    const cmp = el('div', 'compare'); for (const q of past) { const im = el('img', ''); im.src = `./data/xua/${q.file}`; im.alt = q.caption; im.loading = 'lazy'; cmp.append(el('figure', '', im, el('figcaption', '', `${q.caption} (${q.date}). `, link(q.url, `${q.author}, ${q.licence}`)))); }
    cmp.append(now); body.append(el('h3', '', 'Xưa và nay'), cmp);
  } else body.append(el('p', 'src', 'Chưa có ảnh tư liệu nào của nơi này đủ rõ bản quyền để so sánh, nên cảnh 3D chỉ dựng dáng vẻ hiện nay và không đổi theo mốc.'));
  const src = el('p', 'src', 'Nguồn đối chiếu: '); nguonCua(d, NGUON[s.id]).forEach(([n, u], i) => src.append(i ? ', ' : '', link(u, n)));
  body.append(el('h3', '', `Toàn bộ ${l.length} mốc`), mocList(l), src);
}
