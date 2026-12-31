import type { Tour, TourTask } from '../data/knowledge/schema.ts';
import type { Save } from './store.ts';

type Progress = Pick<Save, 'seen' | 'read' | 'quiz'>;

/** Nhiệm vụ của một chặng đã xong chưa, xét từ những gì người chơi thật sự làm. */
export function taskDone(site: string, task: TourTask, s: Progress): boolean {
  if (task.kind === 'spots') return (s.seen[site]?.length ?? 0) >= task.count;
  if (task.kind === 'timeline') return s.read.includes(site);
  return s.quiz[task.quiz] === true;
}
/** Tiến độ của nhiệm vụ để hiện "2/3". */
export function taskProgress(site: string, task: TourTask, s: Progress): [done: number, total: number] {
  if (task.kind === 'spots') return [Math.min(task.count, s.seen[site]?.length ?? 0), task.count];
  return [taskDone(site, task, s) ? 1 : 0, 1];
}
/** Chặng đầu tiên chưa xong; bằng số chặng khi đã đi hết. */
export const currentStop = (t: Tour, done: readonly string[]) => { const i = t.stops.findIndex((q) => !done.includes(q.site)); return i < 0 ? t.stops.length : i; };
export const isFinished = (t: Tour, done: readonly string[]) => currentStop(t, done) === t.stops.length;

/** Ghi nhận chặng nếu nhiệm vụ đã xong. Trả về danh sách mới, hoặc null nếu không có gì đổi. */
export function advance(t: Tour, done: readonly string[], site: string, s: Progress): string[] | null {
  const q = t.stops.find((x) => x.site === site);
  if (!q || done.includes(site) || !taskDone(site, q.task, s)) return null;
  return [...done, site];
}
