import type { App } from '../../app/app.ts';
import { CANH_CHUAN, DO, doMay } from '../../app/bench.ts';
import { button, el, notice, toast } from '../dom.ts';
import { noWebgl } from './landing.ts';
import { head } from './parts.ts';

const so = (n: number) => n.toLocaleString('vi-VN'), MUC: Record<string, string> = { low: 'Thấp', medium: 'Vừa', high: 'Cao', ultra: 'Rất cao' };
export function benchPage(app: App): HTMLElement {
  const p = DO.phieu, e = el('article', 'wrap read', head('Đo máy', `Chạy ${CANH_CHUAN.length} cảnh, mỗi cảnh xoay một vòng trong 8 giây, rồi cho biết số khung hình mỗi giây thật trên thiết bị này. Kết quả chỉ nằm trên máy bạn, không gửi đi đâu.`));
  if (!app.stage) { e.append(noWebgl()); return e; }
  e.append(el('p', '', button('start red', p ? 'Đo lại' : 'Bắt đầu đo', () => void doMay(app), 'walk')));
  if (!p) return e;
  if (p.phanMem) e.append(notice('Máy đang vẽ bằng phần mềm', 'Trình duyệt không dùng card đồ hoạ, nên các số dưới đây không nói lên tốc độ thật.'));
  if (p.dung) e.append(notice('Chưa đo xong', p.dung));
  e.append(el('dl', 'facts', ...([['Card đồ hoạ', p.gpu], ['Khung vẽ', p.khung], ['Chất lượng', MUC[p.muc] ?? p.muc], ['CPU, bộ nhớ', `${p.nhan} nhân, ${p.ram ? `từ ${p.ram} GB` : 'trình duyệt không báo bộ nhớ'}`]] as const).flatMap(([a, b]) => [el('dt', '', a), el('dd', '', b)])));
  const o = (s: string, t: 'td' | 'th' = 'td') => el(t, '', s);
  e.append(el('div', 'bang', el('table', '', el('thead', '', el('tr', '', ...['Cảnh', 'FPS', '1 % chậm nhất', 'Vào cảnh', 'Lệnh vẽ', 'Tam giác'].map((t) => o(t, 'th')))), el('tbody', '', ...p.dong.map((d) => el('tr', '', o(d.ten, 'th'), o(d.kq ? so(d.kq.fps) : 'quá chậm'), o(d.kq ? so(d.kq.cham) : '–'), o(`${so(Math.round(d.vao / 100) / 10)} giây`), o(so(d.lenh)), o(`${so(Math.round(d.tamGiac / 1e4) / 100)} triệu`)))))));
  e.append(el('p', '', 'FPS bị chặn ở tần số quét của màn hình, thường là 60 hoặc 120.'), el('p', '', button('all', 'Chép kết quả', () => { navigator.clipboard.writeText(JSON.stringify(p, null, 1)).then(() => toast('Đã chép kết quả'), () => toast('Trình duyệt không cho chép')); })));
  return e;
}
