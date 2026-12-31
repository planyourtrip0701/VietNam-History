import type { App } from '../../app/app.ts';
import { to } from '../../app/routes.ts';
import { currentStop, isFinished, taskDone } from '../../core/tour.ts';
import { save } from '../../core/store.ts';
import type { Tour } from '../../data/knowledge/schema.ts';
import { TOURS, tourById } from '../../data/knowledge/tours.ts';
import { provName } from '../../data/lookup.ts';
import { byId } from '../../data/sites/index.ts';
import { button, el, ico, iconButton, link, notice } from '../dom.ts';
import { taskText } from '../hud.ts';
import { shot } from '../site-card.ts';
import { crumb, head } from './parts.ts';
import { routeMap } from './route-map.ts';
import { tourCard } from './landing.ts';

export function toursPage(app: App): HTMLElement {
  const free = el('a', 'mode', ico('compass'), el('b', '', 'Khám phá tự do'), el('span', '', 'Chọn bất kỳ nơi nào trên bản đồ và đi theo ý mình.')), tour = el('div', 'mode', ico('route'), el('b', '', 'Hành trình có dẫn'), el('span', '', 'Đi từng chặng, làm nhiệm vụ nhỏ, có tổng kết. Chọn một hành trình bên dưới.')), story = el('a', 'mode', ico('history'), el('b', '', 'Dòng chảy lịch sử'), el('span', '', 'Đi theo thời gian: đọc sự kiện rồi bước tới nơi nó xảy ra.')); free.href = to.map; story.href = to.page('lich-su');
  const now = app.tour, on = now && el('div', 'resume', el('span', '', `Bạn đang đi: ${now.name}, đã xong ${(save.tours[now.id] ?? []).length}/${now.stops.length} chặng.`), button('btn red', 'Đi tiếp', () => app.goTour(), 'walk'));
  return el('div', 'wrap', head('Hành trình', 'Ba cách tham quan. Bạn có thể đổi cách đi bất cứ lúc nào, tiến độ luôn được giữ.'), el('div', 'modes', free, tour, story), on, el('div', 'grid wide', ...TOURS.map((t) => tourCard(t.id))));
}

export function tourPage(app: App, id: string): HTMLElement {
  const t = tourById(id); if (!t) return el('div', 'wrap', notice('Không tìm thấy hành trình này', 'Đường dẫn có thể đã đổi.', link(to.page('hanh-trinh'), 'Xem các hành trình', 'btn')));
  const done = save.tours[t.id] ?? [], at = currentStop(t, done), end = isFinished(t, done), say = (i: number, title: string, text: string) => void app.narrator.play(`tour-${t.id}`, i, title, text);
  const stops = el('ol', 'stops', ...t.stops.map((q, i) => {
    const s = byId(q.site)!, ok = done.includes(q.site), a = link(to.site(q.site), 'Vào tham quan', 'btn'); return el('li', ok ? 'ok' : i === at ? 'now' : '', el('i', '', ok ? ico('check') : String(i + 1)), shot(s.id, s.name), el('div', '', el('h3', '', s.name), el('p', 'meta', provName(s.prov)), el('p', '', q.story), el('p', 'task', el('b', '', 'Nhiệm vụ: '), `${taskText(q.task.kind, q.task.kind === 'spots' ? q.task.count : 1)}.`, ok ? ' Đã xong.' : taskDone(q.site, q.task, save) ? ' Bạn đã làm việc này, ghé lại để ghi nhận.' : ''), el('div', 'acts', a, button('all', 'Nghe kể', () => say(i + 1, s.name, q.story), 'speak'))));
  }));
  return el('article', 'wrap', crumb(to.page('hanh-trinh'), 'Hành trình'), head(t.name, t.goal), el('p', 'meta', `${t.stops.length} chặng, khoảng ${t.minutes} phút nếu đi thong thả (ước lượng).`), el('div', 'story', iconButton('speak', 'Nghe lời mở đầu', () => say(0, t.name, t.intro)), el('p', 'lead', t.intro)),
    end ? recap(t, app, say) : el('div', 'acts', button('btn red', done.length ? `Đi tiếp chặng ${at + 1}: ${byId(t.stops[at].site)!.name}` : 'Bắt đầu hành trình này', () => app.startTour(t), 'walk')), routeMap(t.stops.map((q) => byId(q.site)!), done), stops);
}
function recap(t: Tour, app: App, say: (i: number, title: string, text: string) => void) {
  const spots = t.stops.reduce((n, q) => n + (save.seen[q.site]?.length ?? 0), 0);
  return el('section', 'recap', el('h2', '', 'Bạn đã đi hết hành trình'), el('div', 'story', iconButton('speak', 'Nghe tổng kết', () => say(t.stops.length + 1, 'Tổng kết', t.recap)), el('p', 'lead', t.recap)), el('p', '', `${t.stops.length} nơi, ${spots} điểm dừng đã ghé.`), el('div', 'acts', link(to.page('hanh-trinh'), 'Chọn hành trình khác', 'btn red'), button('btn', 'Đi lại từ đầu', () => app.startTour(t))));
}
