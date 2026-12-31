import type { App } from '../app/app.ts';
import { to } from '../app/routes.ts';
import { persist, save } from '../core/store.ts';
import { byId } from '../data/sites/index.ts';
import { button, dialog, el, ico } from './dom.ts';
import { shot } from './site-card.ts';

const FIRST = ['van-mieu', 'ngo-mon', 'my-son'];
/** Giới thiệu bốn bước, bỏ qua được bất cứ lúc nào và mở lại từ mục Hướng dẫn. */
export function startOnboarding(app: App) {
  const touch = matchMedia('(pointer:coarse)').matches; let at = 0, done = false;
  const finish = (go?: string) => { done = true; if (!save.onboarded) { save.onboarded = true; persist(); } close(); if (go) location.hash = go; };
  const { body, close } = dialog('Bắt đầu hành trình', () => { if (!done && !save.onboarded) { save.onboarded = true; persist(); } }, false), view = el('div', 'ob');
  const steps: [icon: string, title: string, text: string][] = [
    ['map', 'Chọn nơi muốn đến', 'Bấm một tỉnh trên bản đồ để thấy các ghim đỏ, hoặc gõ tên vào ô tìm kiếm, không cần dấu. Mỗi ghim là một nơi bạn có thể bước vào.'],
    ['walk', 'Đi lại trong cảnh', touch ? 'Kéo cần tròn bên trái để đi, đẩy hết cỡ để chạy. Vuốt màn hình để nhìn quanh, chụm hai ngón để lại gần.' : 'Dùng phím mũi tên hoặc W A S D để đi, giữ Shift để chạy, phím cách để nhảy. Kéo chuột để nhìn quanh, bấm V để nhìn bằng mắt nhân vật.'],
    ['pin', 'Tìm hoa sen phát sáng', 'Mỗi hoa sen là một điểm dừng có lời kể và mốc lịch sử. Bấm nút loa để nghe thuyết minh, có phụ đề. Người dẫn đường gần chỗ xuất phát sẽ trả lời câu hỏi của bạn.'],
  ];
  const draw = () => {
    const dots = el('div', 'dots', ...[...steps, 0].map((_, i) => el('i', i === at ? 'on' : ''))); dots.setAttribute('aria-label', `Bước ${at + 1} trên ${steps.length + 1}`);
    if (at < steps.length) {
      const [ic, t, x] = steps[at]; view.replaceChildren(el('div', 'ob-i', ico(ic)), el('h3', '', t), el('p', '', x), dots, el('div', 'acts', button('all', 'Bỏ qua', () => finish(app.world ? undefined : to.map)), at > 0 && button('all', 'Trước', () => { at--; draw(); }), button('start red', 'Tiếp', () => { at++; draw(); })));
    } else view.replaceChildren(el('h3', '', app.world ? 'Bạn đã sẵn sàng' : 'Chọn nơi đầu tiên'), app.world ? el('p', '', 'Đóng hộp thoại này để đi tiếp.') : el('div', 'picks', ...FIRST.map((id) => { const s = byId(id)!, b = el('button', 'pickc', shot(id, s.name), el('b', '', s.name)); b.type = 'button'; b.onclick = () => finish(to.site(id)); return b; })), dots, el('div', 'acts', app.world ? button('start red', 'Đi tiếp', () => finish()) : button('all', 'Tự chọn trên bản đồ', () => finish(to.map), 'map')));
    view.querySelector<HTMLElement>('.start, .pickc')?.focus({ preventScroll: true });
  };
  body.append(view); draw();
}
