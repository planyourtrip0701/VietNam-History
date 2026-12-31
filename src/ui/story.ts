import type { Site } from '../data/types.ts';
import type { Spot } from '../kit/kit.ts';

/**
 * Các đoạn lời kể của một địa điểm, theo thứ tự trong tệp lời đọc: đoạn 0 là lời mở, đoạn i + 1 là điểm dừng thứ i.
 * Script dựng lời đọc và trình phát dùng chung hàm này nên phụ đề luôn khớp với giọng.
 */
export const siteStory = (s: Pick<Site, 'name' | 'intro'>, spots: readonly Pick<Spot, 'name' | 'text'>[]): string[] => [`${s.name}. ${s.intro}`, ...spots.map((q) => `${q.name}. ${q.text}`)];
