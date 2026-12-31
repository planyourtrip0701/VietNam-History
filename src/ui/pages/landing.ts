import type { App } from '../../app/app.ts';
import { to } from '../../app/routes.ts';
import { save } from '../../core/store.ts';
import { EVENTS } from '../../data/knowledge/events.ts';
import { FIGURES } from '../../data/knowledge/figures.ts';
import { metaOf } from '../../data/knowledge/meta.ts';
import { PERIODS } from '../../data/knowledge/periods.ts';
import { RECON_LABEL, type ReconstructionClass } from '../../data/knowledge/schema.ts';
import { TOURS } from '../../data/knowledge/tours.ts';
import { byId, SITES } from '../../data/sites/index.ts';
import { button, el, ico, link } from '../dom.ts';
import { shot } from '../site-card.ts';
import { siteTile } from './parts.ts';

export const FEATURED = ['ngo-mon', 'van-mieu', 'my-son', 'co-loa', 'hoang-thanh', 'dia-dao-cu-chi', 'hoa-lo', 'dinh-doc-lap'];
export function tourCard(id: string): HTMLElement {
  const t = TOURS.find((q) => q.id === id)!, n = (save.tours[t.id] ?? []).length, a = el('a', 'tour', shot(t.stops[0].site, t.name), el('div', 'tile-b', el('h3', '', t.name), el('p', '', t.goal), el('p', 'meta', `${t.stops.length} chặng · khoảng ${t.minutes} phút${n ? ` · đã xong ${n}/${t.stops.length}` : ''}`))); a.href = to.page('hanh-trinh', t.id); return a;
}
const section = (title: string, intro: string, ...kids: (Node | null)[]) => el('section', 'sec', el('div', 'sec-h', el('h2', '', title), el('p', '', intro)), ...kids);

export function landing(app: App): HTMLElement {
  const last = save.last ? byId(save.last.site) : undefined, explore = link(to.page('kham-pha'), '', 'btn ghost'); explore.append(ico('compass'), el('span', '', 'KHÁM PHÁ DI SẢN'));
  const hero = el('section', 'hero', el('div', 'hero-t', el('h1', '', 'Đi vào lịch sử Việt Nam'), el('p', 'lead', `${SITES.length} di tích, thắng cảnh ở 34 tỉnh thành, dựng thành cảnh 3D để bạn bước vào, nghe kể và đọc những mốc thời gian có dẫn nguồn.`), el('div', 'cta', button('btn red', 'BẮT ĐẦU HÀNH TRÌNH', () => app.begin(), 'walk'), explore), el('p', 'hint', last ? `Lần trước bạn đang ở ${last.name}. Bấm Bắt đầu hành trình để đi tiếp.` : 'Miễn phí, không cần đăng nhập. Tiến độ lưu ngay trên máy của bạn.')));
  if (!app.stage) hero.append(noWebgl());
  const eras = el('div', 'eras', ...PERIODS.map((p) => { const a = el('a', 'era', el('time', '', p.label), el('b', '', p.name), el('small', '', `${EVENTS.filter((e) => e.year >= p.from && e.year < p.to).length} sự kiện`)); a.href = to.page('lich-su', p.id); return a; }));
  const cls = [1, 2, 3, 4].map((c) => [c as ReconstructionClass, SITES.filter((s) => metaOf(s.id).recon.class === c).length] as const);
  const can = el('ul', 'can', ...([
    ['walk', 'Đi bộ trong cảnh', 'Chạy, nhảy, mở cửa, lên thang, vào từng gian nhà.', to.map], ['speak', 'Nghe kể chuyện', 'Thuyết minh tiếng Việt có phụ đề ở từng điểm dừng.', to.page('hanh-trinh')], ['history', 'Du hành thời gian', `${EVENTS.length} sự kiện, ${FIGURES.length} nhân vật, từ tiền sử tới nay.`, to.page('lich-su')], ['quiz', 'Đố vui', 'Trắc nghiệm, sắp xếp, ghép cặp, nhận diện địa danh.', to.page('do-vui')], ['book', 'Sổ tay riêng', 'Nơi đã ghé, mục yêu thích, huy hiệu.', to.page('so-tay')],
  ] as const).map(([i, t, x, u]) => { const a = link(u, ''); a.append(ico(i), el('b', '', t), el('span', '', x)); return el('li', '', a); }));
  return el('div', 'land', hero, el('div', 'land-b',
    section('Nơi nên ghé trước', 'Tám di tích gắn với những bước ngoặt của đất nước.', el('div', 'grid wide', ...FEATURED.map((id) => siteTile(byId(id)!)))),
    section('Đi theo thời đại', 'Chọn một thời kỳ để xem chuyện gì đã xảy ra và nơi nào còn dấu tích.', eras),
    section('Hành trình có dẫn', 'Mỗi hành trình nối vài nơi thành một câu chuyện, có nhiệm vụ nhỏ ở từng chặng.', el('div', 'grid wide', ...TOURS.map((t) => tourCard(t.id)))),
    section('Bạn làm được gì ở đây', 'Mọi thứ chạy trong trình duyệt, không cài đặt.', can),
    section('Mô hình chính xác tới đâu', 'Đây là bản dựng để tham quan và học, không phải bản sao kỹ thuật. Mỗi nơi đều ghi rõ được dựng từ gì.', el('ul', 'recon', ...cls.filter(([, n]) => n).map(([c, n]) => el('li', '', el('b', '', String(n)), el('span', '', RECON_LABEL[c])))), link(to.page('nguon'), 'Xem nguồn dữ liệu, giấy phép và giới hạn', 'more')),
    el('footer', '', el('b', '', 'Việt Nam 3D'), el('nav', '', link(to.map, 'Bản đồ'), link(to.page('kham-pha'), 'Khám phá'), link(to.page('lich-su'), 'Lịch sử'), link(to.page('hien-vat'), 'Hiện vật'), link(to.page('hanh-trinh'), 'Hành trình'), link(to.page('nguon'), 'Nguồn dữ liệu')), el('p', '', 'Dữ liệu bản đồ © OpenStreetMap contributors. Ranh giới tỉnh đã đơn giản hoá, không dùng cho mục đích pháp lý.'))));
}
export const noWebgl = () => el('div', 'notice', el('h3', '', 'Máy này chưa hiển thị được cảnh 3D'), el('p', '', 'Trình duyệt chưa bật WebGL. Hãy bật tăng tốc phần cứng, hoặc mở bằng Chrome, Edge, Safari bản mới. Phần lịch sử, nhân vật, hiện vật và đố vui vẫn dùng được bình thường.'));
