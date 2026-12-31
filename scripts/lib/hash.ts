import { createHash } from 'node:crypto';
/** Dấu của lời kể. Lưu cạnh tệp tiếng để biết lời nào đã đổi mà chưa dựng lại giọng. */
export const storyHash = (parts: readonly string[]) => createHash('sha1').update(parts.join('\n')).digest('hex').slice(0, 10);
