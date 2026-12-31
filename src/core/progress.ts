import type { Save } from './store.ts';

export interface Totals { sites: number; spots: number; timelines: number; events: number; figures: number; artifacts: number; quizzes: number; tours: number }
export interface Counts extends Totals { correct: number }
export interface World { provOf(site: string): string | undefined; kindOf(site: string): string | undefined; isWorld(site: string): boolean; finished(tour: string, done: readonly string[]): boolean }

const visited = (s: Save) => Object.keys(s.seen).filter((k) => s.seen[k].length > 0);
export function count(s: Save, w: World): Counts {
  return {
    sites: visited(s).length, spots: Object.values(s.seen).reduce((a, l) => a + l.length, 0), timelines: s.read.length, events: s.events.length, figures: s.figures.length,
    artifacts: s.artifacts.length, quizzes: Object.keys(s.quiz).length, correct: Object.values(s.quiz).filter(Boolean).length, tours: Object.entries(s.tours).filter(([t, d]) => w.finished(t, d)).length,
  };
}

/** Huy hiệu: [đã có, cần có] tính từ tiến độ thật. */
export interface Badge { id: string; name: string; how: string; at(s: Save, w: World): [have: number, need: number] }
const kinds = (s: Save, w: World, ...k: string[]) => visited(s).filter((x) => k.includes(w.kindOf(x) ?? '')).length;
export const BADGES: Badge[] = [
  { id: 'buoc-dau', name: 'Bước chân đầu tiên', how: 'Ghé một điểm dừng ở bất kỳ nơi nào', at: (s, w) => [count(s, w).spots, 1] },
  { id: 'lu-khach', name: 'Lữ khách', how: 'Thăm 10 địa điểm', at: (s) => [visited(s).length, 10] },
  { id: 'xuyen-viet', name: 'Xuyên Việt', how: 'Đặt chân tới 10 tỉnh, thành', at: (s, w) => [new Set(visited(s).map((x) => w.provOf(x))).size, 10] },
  { id: 'cua-chua', name: 'Vãn cảnh chùa', how: 'Thăm 5 ngôi chùa', at: (s, w) => [kinds(s, w, 'chua'), 5] },
  { id: 'thap-cham', name: 'Dấu tích Champa', how: 'Thăm 3 nhóm tháp Chăm', at: (s, w) => [kinds(s, w, 'thap-cham'), 3] },
  { id: 'chien-truong', name: 'Ký ức chiến trường', how: 'Thăm 5 di tích chiến tranh', at: (s, w) => [kinds(s, w, 'chien-tranh'), 5] },
  { id: 'the-gioi', name: 'Di sản thế giới', how: 'Thăm 5 nơi thuộc di sản UNESCO', at: (s, w) => [visited(s).filter((x) => w.isWorld(x)).length, 5] },
  { id: 'doc-su', name: 'Người đọc sử', how: 'Đọc 10 dòng thời gian của địa điểm', at: (s) => [s.read.length, 10] },
  { id: 'nhan-vat', name: 'Bạn của danh nhân', how: 'Mở hồ sơ 10 nhân vật', at: (s) => [s.figures.length, 10] },
  { id: 'su-kien', name: 'Dòng chảy nghìn năm', how: 'Đọc 15 sự kiện lịch sử', at: (s) => [s.events.length, 15] },
  { id: 'hien-vat', name: 'Người giữ hiện vật', how: 'Xem 10 hiện vật', at: (s) => [s.artifacts.length, 10] },
  { id: 'do-vui', name: 'Trạng nguyên', how: 'Trả lời đúng 15 câu đố', at: (s) => [Object.values(s.quiz).filter(Boolean).length, 15] },
  { id: 'hanh-trinh', name: 'Trọn một hành trình', how: 'Đi hết một hành trình có dẫn', at: (s, w) => [count(s, w).tours, 1] },
];
/** Các huy hiệu vừa đạt mà chưa ghi nhận. */
export const newBadges = (s: Save, w: World) => BADGES.filter((b) => { const [a, n] = b.at(s, w); return a >= n && !s.badges.includes(b.id); });
