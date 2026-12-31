import { describe, expect, it } from 'vitest';
import { parseRoute, to } from '../src/app/routes.ts';
import { bearing } from '../src/core/direction.ts';
import { filterSites, fromQuery, NO_FILTER, toQuery, type SiteDoc } from '../src/core/filter.ts';
import { BADGES, count, newBadges, type World } from '../src/core/progress.ts';
import { grade, scramble, shuffle } from '../src/core/quiz.ts';
import { readNumber, roman, sentences, speakable } from '../src/core/speech.ts';
import { INIT, parseSave, type Save } from '../src/core/store.ts';
import { advance, currentStop, isFinished, taskDone, taskProgress } from '../src/core/tour.ts';
import { search } from '../src/core/text.ts';
import { SITE_DOCS } from '../src/data/lookup.ts';
import type { Quiz, Tour } from '../src/data/knowledge/schema.ts';

const fresh = (p: Partial<Save> = {}): Save => ({ ...structuredClone(INIT), ...p });
describe('địa chỉ trang', () => {
  const isSite = (id: string) => id === 'van-mieu', p = (h: string) => parseRoute(h, isSite);
  it('đọc các dạng địa chỉ', () => {
    expect(p('')).toEqual({ view: 'home' }); expect(p('#')).toEqual({ view: 'home' }); expect(p('#van-mieu')).toEqual({ view: 'site', id: 'van-mieu' }); expect(p('#/ban-do')).toEqual({ view: 'map' });
    expect(p('#/su-kien/doi-do')).toEqual({ view: 'page', page: 'su-kien', id: 'doi-do', query: '' }); expect(p('#/kham-pha?q=hu%E1%BA%BF')).toEqual({ view: 'page', page: 'kham-pha', id: '', query: 'q=huế' });
  });
  it('địa chỉ sai thì báo không tìm thấy', () => { for (const h of ['#khong-co', '#/la', '#/su-kien/a/b', '#%E0%A4%A']) expect(p(h).view, h).toBe('lost'); });
  it('dựng rồi đọc lại ra như cũ', () => { expect(p(to.page('nhan-vat', 'ly-thai-to'))).toMatchObject({ page: 'nhan-vat', id: 'ly-thai-to' }); expect(p(to.map).view).toBe('map'); expect(p(to.site('van-mieu')).view).toBe('site'); });
});
describe('bản lưu', () => {
  it('trống hoặc hỏng thì về mặc định', () => { for (const r of [null, '', '{', '[]', '"x"', 'null']) expect(parseSave(r)).toEqual(INIT); });
  it('giữ dữ liệu của phiên bản cũ', () => { const s = parseSave('{"outfit":"baba","localOutfit":false,"quality":"high","sound":true,"seen":{"co-loa":[0,2]},"diem":false}'); expect(s).toMatchObject({ outfit: 'baba', quality: 'high', sound: true, seen: { 'co-loa': [0, 2] }, diem: false, onboarded: false, fav: [] }); });
  it('bỏ từng trường sai kiểu, không làm mất trường khác', () => { const s = parseSave('{"seen":{"a":[1,1,-1,"x"],"b":3},"fav":["a",1,"a"],"volume":7,"quality":"cuc","last":{"site":"a","x":1},"quiz":{"q":true,"r":"có"}}'); expect(s.seen).toEqual({ a: [1] }); expect(s.fav).toEqual(['a']); expect(s.volume).toBe(INIT.volume); expect(s.quality).toBe('auto'); expect(s.last).toBeNull(); expect(s.quiz).toEqual({ q: true }); });
  it('ghi rồi đọc lại không đổi', () => { const s = fresh({ tour: 'x', tours: { x: ['a'] }, last: { site: 'a', x: 1, y: 2, z: 3, yaw: 0 } }); expect(parseSave(JSON.stringify(s))).toEqual(s); });
});
describe('hành trình', () => {
  const t: Tour = { id: 't', name: '', goal: '', minutes: 1, intro: '', recap: '', stops: [{ site: 'a', story: '', task: { kind: 'spots', count: 2 } }, { site: 'b', story: '', task: { kind: 'timeline' } }, { site: 'c', story: '', task: { kind: 'quiz', quiz: 'q' } }] };
  it('chỉ xong chặng khi nhiệm vụ thật sự xong', () => {
    const s = fresh({ seen: { a: [0] } }); expect(taskProgress('a', t.stops[0].task, s)).toEqual([1, 2]); expect(advance(t, [], 'a', s)).toBeNull(); s.seen.a.push(3); expect(advance(t, [], 'a', s)).toEqual(['a']); expect(advance(t, ['a'], 'a', s)).toBeNull(); expect(advance(t, [], 'la', s)).toBeNull();
    expect(taskDone('b', t.stops[1].task, fresh({ read: ['b'] }))).toBe(true); expect(taskDone('c', t.stops[2].task, fresh({ quiz: { q: false } }))).toBe(false); expect(taskDone('c', t.stops[2].task, fresh({ quiz: { q: true } }))).toBe(true);
  });
  it('chặng hiện tại là chặng đầu tiên chưa xong', () => { expect(currentStop(t, [])).toBe(0); expect(currentStop(t, ['a', 'c'])).toBe(1); expect(isFinished(t, ['a', 'c'])).toBe(false); expect(isFinished(t, ['c', 'a', 'b'])).toBe(true); });
});
describe('câu đố', () => {
  const order: Quiz = { id: 'o', kind: 'order', q: '', items: ['1', '2', '3'], explain: '', ref: '' }, match: Quiz = { id: 'm', kind: 'match', q: '', pairs: [['a', 'x'], ['b', 'y']], explain: '', ref: '' };
  it('chấm từng kiểu', () => {
    expect(grade({ id: 'c', kind: 'choice', q: '', options: ['a', 'b'], answer: 1, explain: '', ref: '' }, 1)).toBe(true); expect(grade({ id: 'c', kind: 'choice', q: '', options: ['a', 'b'], answer: 1, explain: '', ref: '' }, 0)).toBe(false); expect(grade({ id: 'f', kind: 'truefalse', q: '', answer: false, explain: '', ref: '' }, false)).toBe(true);
    expect(grade(order, ['1', '2', '3'])).toBe(true); expect(grade(order, ['2', '1', '3'])).toBe(false); expect(grade(order, ['1', '2'])).toBe(false); expect(grade(match, { a: 'x', b: 'y' })).toBe(true); expect(grade(match, { a: 'y', b: 'x' })).toBe(false); expect(grade({ id: 'l', kind: 'landmark', q: '', site: 'b', options: ['a', 'b'], explain: '', ref: '' }, 1)).toBe(true);
  });
  it('xáo ổn định, đủ phần tử, câu sắp xếp không bao giờ ra sẵn đáp án', () => { const l = [...'abcdef']; expect(shuffle(l, 's')).toEqual(shuffle(l, 's')); expect(shuffle(l, 's').sort()).toEqual(l); for (let i = 0; i < 200; i++) expect(scramble(['1', '2', '3'], String(i))).not.toEqual(['1', '2', '3']); });
});
describe('tiến độ và huy hiệu', () => {
  const w: World = { provOf: (s) => s[0], kindOf: () => 'chua', isWorld: () => true, finished: () => true };
  it('đếm đúng và bỏ nơi chưa ghé điểm nào', () => { const c = count(fresh({ seen: { a1: [0, 1], b1: [], c1: [2] }, quiz: { x: true, y: false } }), w); expect(c).toMatchObject({ sites: 2, spots: 3, quizzes: 2, correct: 1 }); });
  it('huy hiệu chỉ trao khi đủ và không trao lại', () => { expect(newBadges(fresh(), w)).toEqual([]); const s = fresh({ seen: { a: [0] } }); expect(newBadges(s, w).map((b) => b.id)).toEqual(['buoc-dau']); s.badges.push('buoc-dau'); expect(newBadges(s, w)).toEqual([]); s.seen = Object.fromEntries([...'abcdefghij'].map((k) => [k, [0]])); expect(newBadges(s, w).map((b) => b.id)).toEqual(expect.arrayContaining(['lu-khach', 'xuyen-viet', 'cua-chua', 'the-gioi'])); expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length); });
});
describe('lọc địa điểm', () => {
  const d = (key: string, name: string, o: Partial<SiteDoc> = {}): SiteDoc => ({ key, name, extra: '', region: 'bac', prov: 'ha-noi', kind: 'chua', periods: ['ly'], world: false, national: false, visited: false, fav: false, ...o }), l = [d('a', 'Chùa Một Cột', { visited: true }), d('b', 'Ngọ Môn', { region: 'trung', prov: 'hue', kind: 'thanh', periods: ['nguyen'], world: true }), d('c', 'Chùa Thiên Mụ', { region: 'trung', prov: 'hue', periods: ['nguyen'] })], ids = (c: object) => filterSites(l, { ...NO_FILTER, ...c }).map((x) => x.key);
  it('tìm không dấu và ghép điều kiện', () => { expect(ids({})).toEqual(['a', 'b', 'c']); expect(ids({ q: 'mot cot' })).toEqual(['a']); expect(ids({ q: 'chua', prov: 'hue' })).toEqual(['c']); expect(ids({ mark: 'unvisited', period: 'nguyen' })).toEqual(['b', 'c']); expect(ids({ mark: 'world' })).toEqual(['b']); expect(ids({ q: 'khong co' })).toEqual([]); });
  it('đi về qua địa chỉ không mất điều kiện', () => { const c = { ...NO_FILTER, q: 'huế & đà', mark: 'fav' as const, period: 'ly' }; expect(fromQuery(toQuery(c))).toEqual(c); expect(fromQuery('mark=bay')).toEqual(NO_FILTER); });
});
describe('tìm kiếm', () => {
  it('tên khớp như nhau thì nơi nổi tiếng hơn đứng trước', () => { expect(search(SITE_DOCS, 'van mieu')[0].key).toBe('van-mieu'); expect(search(SITE_DOCS, 'mao dien')[0].key).toBe('van-mieu-mao-dien'); expect(search(SITE_DOCS, 'ngo mon')[0].key).toBe('ngo-mon'); expect(search(SITE_DOCS, 'chua mot cot')[0].key).toBe('chua-mot-cot'); });
});
describe('chuẩn bị lời đọc', () => {
  it('đọc số', () => { for (const [n, s] of [[0, 'không'], [15, 'mười lăm'], [21, 'hai mươi mốt'], [105, 'một trăm linh năm'], [1010, 'một nghìn không trăm mười'], [1945, 'một nghìn chín trăm bốn mươi lăm'], [2000000, 'hai triệu']] as const) expect(readNumber(n)).toBe(s); expect(roman('XIX')).toBe(19); });
  it('đọc ngày tháng, thế kỷ, đơn vị', () => { expect(speakable('Ngày 2/9/1945')).toBe('ngày hai tháng chín năm một nghìn chín trăm bốn mươi lăm'); expect(speakable('thế kỷ XIX')).toBe('thế kỷ mười chín'); expect(speakable('dài 1.500 m')).toBe('dài một nghìn năm trăm mét'); expect(speakable('111 TCN')).toContain('trước Công nguyên'); });
  it('tách chữ và số dính nhau', () => { expect(speakable('tháp G4, bản quét 3D')).toBe('tháp G bốn, bản quét ba đê'); expect(speakable('đường 9A')).toBe('đường chín A'); });
  it('tách câu không gãy ở chữ tắt', () => { expect(sentences('Ở TP. Hồ Chí Minh. Câu hai! Câu ba?')).toEqual(['Ở TP. Hồ Chí Minh.', 'Câu hai!', 'Câu ba?']); });
});
it('chỉ hướng theo góc nhìn', () => { // yaw 0: máy quay ở +z, nhìn về −z
  expect(bearing(0, -5, 0)).toBe('phía trước'); expect(bearing(0, 5, 0)).toBe('phía sau'); expect(bearing(5, 0, 0)).toBe('bên phải'); expect(bearing(-5, 0, 0)).toBe('bên trái');
});
