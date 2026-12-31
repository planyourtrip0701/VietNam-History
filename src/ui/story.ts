import type { Tour } from '../data/knowledge/schema.ts';
import type { Site } from '../data/types.ts';
import type { Spot } from '../kit/kit.ts';

/*
 * Các đoạn lời kể, theo đúng thứ tự trong tệp lời đọc. Script dựng lời đọc và trình phát dùng chung nên phụ đề luôn khớp với giọng.
 */
/** Địa điểm: đoạn 0 là lời mở, đoạn i + 1 là điểm dừng thứ i. */
export const siteStory = (s: Pick<Site, 'name' | 'intro'>, spots: readonly Pick<Spot, 'name' | 'text'>[]): string[] => [`${s.name}. ${s.intro}`, ...spots.map((q) => `${q.name}. ${q.text}`)];
/** Hành trình: lời mở, từng chặng, tổng kết. */
export const tourStory = (t: Tour): string[] => [t.intro, ...t.stops.map((q) => q.story), t.recap];
