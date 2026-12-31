import raw from './verified.json';
import type { DataStatus } from './schema.ts';

export type ItemKind = 'event' | 'figure' | 'artifact';
const V = raw as { accessed: Record<string, string>; items: Record<string, { status: DataStatus; ok: string[] }> };
/** Kết quả lần chạy `scripts/check_sources.ts` gần nhất; mục mới chưa chạy thì tính là cần rà soát. */
export const verifiedOf = (kind: ItemKind, id: string): { status: DataStatus; ok: string[]; accessed: Record<string, string> } => ({ ...(V.items[`${kind}/${id}`] ?? { status: 'review', ok: [] }), accessed: V.accessed });
