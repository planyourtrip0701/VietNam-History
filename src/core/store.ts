import { LA_CHE_DO, type CheDo } from '../world/che-do.ts';
import type { Quality } from '../world/site.ts';

/** Dữ liệu người chơi, chỉ nằm trong `localStorage` của trình duyệt. Không tài khoản, không gửi đi đâu. */
export interface Save {
  outfit: string; localOutfit: boolean; quality: Quality | 'auto'; /** Cách nhìn: di sản (màu trung thực) hay điện ảnh. */ nhin: CheDo; sound: boolean;
  /** Hiện hoa sen, danh sách và thuyết minh điểm tham quan. */
  diem: boolean;
  /** Địa điểm → số thứ tự các điểm dừng đã ghé. */
  seen: Record<string, number[]>;
  onboarded: boolean;
  /** Tự đọc thuyết minh khi tới điểm dừng, phụ đề, âm lượng lời đọc 0–1. */
  narrate: boolean; subtitles: boolean; volume: number;
  /** Những mục đã mở đọc. */
  read: string[]; events: string[]; figures: string[]; artifacts: string[];
  fav: string[];
  /** Câu đố → lần trả lời gần nhất đúng hay sai. */
  quiz: Record<string, boolean>;
  /** Hành trình đang đi và các chặng đã xong của từng hành trình. */
  tour: string | null; tours: Record<string, string[]>;
  badges: string[];
  /** Chỗ đứng lần cuối để quay lại đi tiếp. */
  last: { site: string; x: number; y: number; z: number; yaw: number } | null;
}
export const KEY = 'vn3d-1';
export const INIT: Save = {
  outfit: 'aodai', localOutfit: true, quality: 'auto', nhin: 'di-san', sound: false, diem: true, seen: {}, onboarded: false, narrate: false, subtitles: true, volume: 0.9,
  read: [], events: [], figures: [], artifacts: [], fav: [], quiz: {}, tour: null, tours: {}, badges: [], last: null,
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const strs = (v: unknown): string[] | null => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : null);
const record = <T>(v: unknown, one: (x: unknown) => T | null): Record<string, T> | null => {
  if (!isObj(v)) return null;
  const out: Record<string, T> = {};
  for (const [k, x] of Object.entries(v)) { const y = one(x); if (y !== null) out[k] = y; }
  return out;
};

/** Đọc bản lưu, bỏ trường hỏng và điền trường mới. Bản lưu của phiên bản cũ vẫn dùng được. */
export function parseSave(raw: string | null): Save {
  let j: unknown; try { j = JSON.parse(raw ?? '{}'); } catch { j = {}; }
  const o = isObj(j) ? j : {}, s: Save = structuredClone(INIT);
  for (const k of ['localOutfit', 'sound', 'diem', 'onboarded', 'narrate', 'subtitles'] as const) if (typeof o[k] === 'boolean') s[k] = o[k];
  for (const k of ['read', 'events', 'figures', 'artifacts', 'fav', 'badges'] as const) s[k] = strs(o[k]) ?? s[k];
  if (typeof o.outfit === 'string') s.outfit = o.outfit;
  if (['auto', 'low', 'medium', 'high', 'ultra'].includes(o.quality as string)) s.quality = o.quality as Save['quality'];
  if (LA_CHE_DO(o.nhin)) s.nhin = o.nhin;
  if (typeof o.volume === 'number' && o.volume >= 0 && o.volume <= 1) s.volume = o.volume;
  if (typeof o.tour === 'string') s.tour = o.tour;
  s.seen = record(o.seen, (x) => (Array.isArray(x) ? [...new Set(x.filter((n): n is number => Number.isInteger(n) && n >= 0))] : null)) ?? s.seen;
  s.tours = record(o.tours, strs) ?? s.tours;
  s.quiz = record(o.quiz, (x) => (typeof x === 'boolean' ? x : null)) ?? s.quiz;
  const l = o.last;
  if (isObj(l) && typeof l.site === 'string' && (['x', 'y', 'z', 'yaw'] as const).every((k) => Number.isFinite(l[k]))) s.last = l as unknown as Save['last'];
  return s;
}

const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const save: Save = parseSave(read());

const listeners = new Set<() => void>();
export const onSave = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* chế độ riêng tư hoặc hết chỗ: vẫn chơi được, chỉ không lưu */ }
  for (const f of listeners) f();
}
/** Thêm một mục vào danh sách đã xem; trả về true nếu là lần đầu. */
export function mark(list: 'read' | 'events' | 'figures' | 'artifacts' | 'badges', id: string): boolean {
  if (save[list].includes(id)) return false;
  save[list].push(id); persist(); return true;
}
export function toggleFav(id: string): boolean {
  const i = save.fav.indexOf(id);
  if (i >= 0) save.fav.splice(i, 1); else save.fav.push(id);
  persist(); return i < 0;
}
/** Xoá tiến độ nhưng giữ cài đặt hình ảnh, âm thanh, trang phục. */
export function resetProgress() {
  const k = structuredClone(INIT);
  Object.assign(save, { seen: k.seen, read: k.read, events: k.events, figures: k.figures, artifacts: k.artifacts, fav: k.fav, quiz: k.quiz, tour: k.tour, tours: k.tours, badges: k.badges, last: k.last });
  persist();
}
