import { BADGES, count } from '../../core/progress.ts';
import { resetProgress, save } from '../../core/store.ts';
import { PROGRESS, type App } from '../../app/app.ts';
import { to } from '../../app/routes.ts';
import { ARTIFACTS } from '../../data/knowledge/artifacts.ts';
import { EVENTS, eventById } from '../../data/knowledge/events.ts';
import { FIGURES, figureById } from '../../data/knowledge/figures.ts';
import { QUIZZES } from '../../data/knowledge/quizzes.ts';
import { QUIZ_LABEL, type Quiz } from '../../data/knowledge/schema.ts';
import { TOURS } from '../../data/knowledge/tours.ts';
import { byId, SITES } from '../../data/sites/index.ts';
import { button, dialog, el, ico, link, notice, toast } from '../dom.ts';
import { quizCard } from '../quiz-card.ts';
import { chips, head, siteTiles } from './parts.ts';

export function quizPage(): HTMLElement {
  const box = el('div', 'q-box'), score = el('p', 'count'); let list: Quiz[] = [], at = 0;
  const tally = () => { const n = QUIZZES.filter((q) => save.quiz[q.id]).length; score.textContent = `Đã trả lời đúng ${n}/${QUIZZES.length} câu`; };
  const show = () => { tally(); const q = list[at]; box.replaceChildren(q ? quizCard(q, () => { at++; show(); }) : notice('Hết câu trong mục này', 'Chọn kiểu khác, hoặc chơi lại từ đầu.', button('btn red', 'Chơi lại', () => { at = 0; show(); }))); };
  const pick = (k: string) => { const l = k ? QUIZZES.filter((q) => q.kind === k) : QUIZZES; list = [...l.filter((q) => !save.quiz[q.id]), ...l.filter((q) => save.quiz[q.id])]; at = 0; show(); }; pick(''); box.addEventListener('click', () => setTimeout(tally));
  return el('div', 'wrap read', head('Đố vui lịch sử', 'Sáu kiểu câu đố. Trả lời xong sẽ có giải thích và chỗ đọc thêm.'), chips([['', 'Tất cả'], ...Object.entries(QUIZ_LABEL)], '', pick, 'Kiểu câu đố'), score, box);
}

export function journalPage(app: App): HTMLElement {
  const c = count(save, PROGRESS), seen = Object.keys(save.seen).filter((k) => save.seen[k].length && byId(k)), bar = (label: string, n: number, all: number, href: string) => { const a = el('a', 'prog', el('b', '', label), el('span', '', `${n}/${all}`), el('i', '', el('em', ''))); a.querySelector('em')!.style.width = `${Math.min(100, (100 * n) / all)}%`; a.href = href; return a; };
  const stats = el('div', 'stats', bar('Địa điểm đã ghé', c.sites, SITES.length, to.page('kham-pha', '', 'mark=unvisited')), bar('Dòng thời gian đã đọc', c.timelines, SITES.length, to.page('kham-pha')), bar('Sự kiện đã đọc', c.events, EVENTS.length, to.page('lich-su')), bar('Nhân vật đã đọc', c.figures, FIGURES.length, to.page('nhan-vat')), bar('Hiện vật đã xem', c.artifacts, ARTIFACTS.length, to.page('hien-vat')), bar('Câu đố đúng', c.correct, QUIZZES.length, to.page('do-vui')), bar('Hành trình đã xong', c.tours, TOURS.length, to.page('hanh-trinh')));
  const badges = el('ul', 'badges', ...BADGES.map((b) => { const has = save.badges.includes(b.id), [a, n] = b.at(save, PROGRESS); return el('li', has ? 'on' : '', ico(has ? 'star' : 'lock'), el('b', '', b.name), el('span', '', b.how), el('small', '', has ? 'Đã đạt' : `${Math.min(a, n)}/${n}`)); }));
  const recent = [...save.events.slice(-6).reverse().map((id) => eventById(id)).filter((e) => e !== undefined).map((e) => link(to.page('su-kien', e.id), e.name, 'pill')), ...save.figures.slice(-6).reverse().map((id) => figureById(id)).filter((f) => f !== undefined).map((f) => link(to.page('nhan-vat', f.id), f.name, 'pill'))];
  const wipe = () => { const { body, close } = dialog('Xoá toàn bộ tiến độ?', undefined, false); body.append(el('p', '', 'Nơi đã ghé, mục yêu thích, huy hiệu, câu đố và hành trình trên máy này sẽ mất và không lấy lại được. Cài đặt âm thanh, hình ảnh giữ nguyên.'), el('div', 'acts', button('all', 'Giữ lại', close), button('start red', 'Xoá tiến độ', () => { close(); resetProgress(); app.refresh(); toast('Đã xoá tiến độ'); }))); };
  return el('div', 'wrap', head('Sổ tay của tôi', `Đã ghé ${c.spots} điểm dừng ở ${c.sites} nơi. Sổ tay lưu trên máy này, không gửi đi đâu.`), stats,
    el('section', 'sec', el('h2', '', `Huy hiệu (${save.badges.length}/${BADGES.length})`), badges), el('section', 'sec', el('h2', '', 'Yêu thích'), save.fav.length ? siteTiles(save.fav) : notice('Chưa có nơi yêu thích', 'Bấm hình trái tim trên thẻ địa điểm để giữ lại ở đây.', link(to.page('kham-pha'), 'Khám phá di sản', 'btn'))),
    el('section', 'sec', el('h2', '', 'Đã ghé'), seen.length ? siteTiles(seen.reverse().slice(0, 24)) : notice('Chưa ghé nơi nào', 'Vào một địa điểm và bước tới hoa sen để ghi dấu.', link(to.map, 'Mở bản đồ', 'btn'))), recent.length ? el('section', 'sec', el('h2', '', 'Vừa đọc'), el('div', 'also', ...recent)) : null, el('div', 'acts end', link(to.page('do-vui'), 'Chơi đố vui', 'btn'), button('all', 'Xoá tiến độ', wipe)));
}
