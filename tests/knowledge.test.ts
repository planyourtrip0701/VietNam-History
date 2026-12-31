import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARTIFACTS } from '../src/data/knowledge/artifacts.ts';
import { NATIONAL, WORLD } from '../src/data/knowledge/designations.ts';
import { EVENTS, eventById } from '../src/data/knowledge/events.ts';
import { FIGURES, figureById } from '../src/data/knowledge/figures.ts';
import { metaOf } from '../src/data/knowledge/meta.ts';
import { PAST } from '../src/data/knowledge/past.ts';
import { DYNASTIES, PERIODS, periodOf } from '../src/data/knowledge/periods.ts';
import { QUIZZES } from '../src/data/knowledge/quizzes.ts';
import { sourceById } from '../src/data/knowledge/sources.ts';
import { TOURS } from '../src/data/knowledge/tours.ts';
import { MOC } from '../src/data/moc.ts';
import { byId, SITES } from '../src/data/sites/index.ts';
import { tourStory } from '../src/ui/story.ts';
import { storyHash } from '../scripts/lib/hash.ts';
import { LAYERS } from '../src/ui/layers.ts';

const unique = (l: readonly string[]) => new Set(l).size === l.length, badSites = (l: readonly string[]) => l.filter((id) => !byId(id));
describe('dữ liệu lịch sử', () => {
  it('mã không trùng', () => { for (const l of [EVENTS, FIGURES, ARTIFACTS, QUIZZES, TOURS, PERIODS]) expect(unique(l.map((x) => x.id))).toBe(true); });
  it('thời kỳ nối liền nhau, không hở không chồng', () => { for (let i = 1; i < PERIODS.length; i++) expect(PERIODS[i].from).toBe(PERIODS[i - 1].to); });
  it('triều đại có năm hợp lý', () => { for (const d of DYNASTIES) { expect(d.to).toBeGreaterThan(d.from); if (d.site) expect(byId(d.site)).toBeDefined(); } });
  it('mỗi mục có nguồn, và mọi nguồn đều tồn tại', () => { for (const x of [...EVENTS, ...FIGURES, ...ARTIFACTS]) { expect(x.citations.length, x.id).toBeGreaterThan(0); for (const c of x.citations) expect(sourceById(c.source), `${x.id}: ${c.source}`).toBeDefined(); } });
  it('mọi liên kết chéo đều tới nơi', () => {
    for (const e of EVENTS) { expect(badSites(e.sites), e.id).toEqual([]); expect(e.figures.filter((f) => !figureById(f)), e.id).toEqual([]); expect(periodOf(e.year).id).toBeTruthy(); }
    for (const f of FIGURES) { expect(badSites(f.sites), f.id).toEqual([]); expect(f.events.filter((e) => !eventById(e)), f.id).toEqual([]); }
    for (const a of ARTIFACTS) if (a.site) expect(byId(a.site), a.id).toBeDefined();
    expect(badSites([...Object.keys(NATIONAL), ...Object.values(WORLD).flat(), ...LAYERS.flatMap((l) => l.sites), ...PAST.map((p) => p.site)])).toEqual([]);
  });
  it('năm sinh, năm mất của nhân vật bao lấy sự kiện của họ', () => { for (const f of FIGURES) if (f.born && f.died) { expect(f.died, f.id).toBeGreaterThan(f.born); for (const e of f.events) { const y = eventById(e)!.year; expect(y >= f.born && y <= f.died + 1, `${f.id} ↔ ${e} (${y})`).toBe(true); } } });
  it('kết quả đối chiếu nguồn phủ hết các mục và chỉ gắn "verified" khi có nguồn chính thức', () => {
    const v = JSON.parse(readFileSync('src/data/knowledge/verified.json', 'utf8')) as { items: Record<string, { status: string; ok: string[] }> };
    for (const [kind, l] of [['event', EVENTS], ['figure', FIGURES], ['artifact', ARTIFACTS]] as const) for (const x of l) { const r = v.items[`${kind}/${x.id}`]; expect(r, `${kind}/${x.id}`).toBeDefined(); if (r.status === 'verified') expect(r.ok.some((s) => sourceById(s)!.type !== 'encyclopedia' && sourceById(s)!.type !== 'press'), x.id).toBe(true); }
  });
  it('mọi địa điểm có hồ sơ, không nơi nào tự nhận đã kiểm chứng', () => { for (const s of SITES) { const m = metaOf(s.id); expect([1, 2, 3, 4]).toContain(m.recon.class); expect(m.status).not.toBe('verified'); expect(m.milestones, s.id).toBe(MOC[s.id]?.moc.length ?? 0); } });
});
describe('hành trình và câu đố', () => {
  it('bảy hành trình, chặng có thật và không lặp', () => { expect(TOURS).toHaveLength(7); for (const t of TOURS) { expect(badSites(t.stops.map((s) => s.site)), t.id).toEqual([]); expect(unique(t.stops.map((s) => s.site)), t.id).toBe(true); } });
  it('giọng đọc khớp với lời kể', () => { const h = (JSON.parse(readFileSync('public/data/loi/index.json', 'utf8')) as { hash: Record<string, string> }).hash; for (const t of TOURS) expect(h[`tour-${t.id}`], t.id).toBe(storyHash(tourStory(t))); });
  it('nhiệm vụ nào cũng làm được', () => { for (const t of TOURS) for (const s of t.stops) { if (s.task.kind === 'timeline') expect(MOC[s.site], `${t.id}/${s.site}`).toBeDefined(); if (s.task.kind === 'quiz') { const id = s.task.quiz; expect(QUIZZES.some((q) => q.id === id), id).toBe(true); } } });
  it('có đủ sáu kiểu câu đố, đáp án hợp lệ và có chỗ đọc thêm', () => {
    expect(new Set(QUIZZES.map((q) => q.kind)).size).toBe(6);
    for (const q of QUIZZES) {
      if ('answer' in q && typeof q.answer === 'number' && 'options' in q) expect(q.options[q.answer], q.id).toBeDefined(); if (q.kind === 'landmark') { expect(q.options).toContain(q.site); expect(badSites(q.options), q.id).toEqual([]); } if (q.kind === 'match') { expect(unique(q.pairs.map((p) => p[0]))).toBe(true); expect(unique(q.pairs.map((p) => p[1]))).toBe(true); }
      const [kind, id] = q.ref.split('/'); expect(kind === 'site' ? byId(id) : kind === 'event' ? eventById(id) : kind === 'figure' ? figureById(id) : ARTIFACTS.find((a) => a.id === id), q.ref).toBeDefined();
    }
  });
  it('câu sắp xếp đúng thứ tự năm của các sự kiện', () => { for (const [a, b] of [['bach-dang-938', 'bach-dang-1288'], ['doi-do', 'thanh-nha-ho']]) expect(eventById(a)!.year).toBeLessThan(eventById(b)!.year); });
});
