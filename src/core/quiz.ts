import type { Quiz } from '../data/knowledge/schema.ts';

/** Câu trả lời: số thứ tự lựa chọn, đúng/sai, thứ tự các mục, hoặc cặp ghép (vế trái → vế phải). */
export type Answer = number | boolean | string[] | Record<string, string>;

export function grade(q: Quiz, a: Answer): boolean {
  switch (q.kind) {
    case 'choice': case 'architecture': return a === q.answer;
    case 'truefalse': return a === q.answer;
    case 'landmark': return typeof a === 'number' && q.options[a] === q.site;
    case 'order': return Array.isArray(a) && a.length === q.items.length && a.every((x, i) => x === q.items[i]);
    case 'match': return typeof a === 'object' && !Array.isArray(a) && q.pairs.every(([l, r]) => a[l] === r);
  }
}
/** Xáo trộn ổn định theo hạt giống, để thứ tự không đổi khi vẽ lại màn hình. */
export function shuffle<T>(list: readonly T[], seed: string): T[] {
  let h = 2166136261; for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
/** Như `shuffle` nhưng không bao giờ trả về đúng thứ tự ban đầu, dùng cho câu sắp xếp. */
export function scramble<T>(list: readonly T[], seed: string): T[] {
  const out = shuffle(list, seed);
  return list.length > 1 && out.every((x, i) => x === list[i]) ? [...out.slice(1), out[0]] : out;
}
