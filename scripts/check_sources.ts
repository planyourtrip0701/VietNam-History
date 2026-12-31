/**
 * Mở từng nguồn trong `src/data/knowledge`, kiểm tra các chuỗi trong `citations[].find` có mặt thật, rồi ghi trạng thái ra `verified.json`.
 * Trạng thái không điền tay được: bỏ một nguồn hoặc sửa một mốc thì phải chạy lại.
 *
 *   node --experimental-strip-types scripts/check_sources.ts            dùng bản trang đã tải trong .cache/sources
 *   node --experimental-strip-types scripts/check_sources.ts --refresh  tải lại toàn bộ
 */
import { writeFileSync } from 'node:fs';
import { ARTIFACTS } from '../src/data/knowledge/artifacts.ts';
import { EVENTS } from '../src/data/knowledge/events.ts';
import { FIGURES } from '../src/data/knowledge/figures.ts';
import { sourceById } from '../src/data/knowledge/sources.ts';
import { OFFICIAL, type Citation, type DataStatus } from '../src/data/knowledge/schema.ts';
import { accessed, ensure, norm, page } from './lib/pages.ts';

const OUT = 'src/data/knowledge/verified.json';
const items = [
  ...EVENTS.map((e) => ({ kind: 'event', id: e.id, citations: e.citations })),
  ...FIGURES.map((f) => ({ kind: 'figure', id: f.id, citations: f.citations })),
  ...ARTIFACTS.map((a) => ({ kind: 'artifact', id: a.id, citations: a.citations })),
];
const ids = [...new Set(items.flatMap((i) => i.citations.map((c) => c.source)))];
const fail = await ensure(ids, (id) => sourceById(id)!.url, process.argv.includes('--refresh'));
const missing = (c: Citation) => { const p = page(c.source); return p ? c.find.filter((f) => !p.includes(norm(f))) : c.find; };

const out: Record<string, { status: DataStatus; ok: string[] }> = {};
const count: Record<DataStatus, number> = { verified: 0, partial: 0, review: 0 };
for (const it of items) {
  const ok: string[] = [];
  for (const c of it.citations) {
    const m = missing(c);
    if (!m.length) ok.push(c.source); else console.log(`THIẾU ${it.kind}/${it.id} ← ${c.source}: ${fail[c.source] ?? m.join(', ')}`);
  }
  const official = ok.some((s) => OFFICIAL.has(sourceById(s)!.type));
  const status: DataStatus = ok.length >= 2 && official ? 'verified' : ok.length ? 'partial' : 'review';
  count[status]++; out[`${it.kind}/${it.id}`] = { status, ok };
}
const seen = Object.fromEntries(ids.filter((i) => page(i)).map((i) => [i, accessed(i)]));
writeFileSync(OUT, JSON.stringify({ accessed: seen, items: out }, null, 1) + '\n');
console.log(`${items.length} mục, ${ids.length} nguồn (${Object.keys(fail).length} không mở được):`, count);
