import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lapSo } from '../scripts/build_registry.ts';
import { parseSave } from '../src/core/store.ts';
import { REVIEWED_IDS } from '../src/data/knowledge/fidelity.ts';
import { byId } from '../src/data/sites/index.ts';
import { laTuong, TUONG_DA } from '../src/kit/da.ts';
import { Kit } from '../src/kit/kit.ts';
import { NHIN } from '../src/world/che-do.ts';

describe('sổ tài sản', () => {
  const so = lapSo();
  it('mỗi mục đủ mười hai trường, mã không trùng', () => {
    expect(new Set(so.map((a) => a.id)).size).toBe(so.length);
    for (const a of so) { for (const k of ['source', 'creator', 'licence', 'method', 'confidence', 'type', 'modification', 'imported', 'restrictions'] as const) expect(a[k], `${a.id}.${k}`).toBeTruthy(); expect(Array.isArray(a.references)).toBe(true); expect(a.history.length, a.id).toBeGreaterThan(0); for (const h of a.history) expect(h, a.id).toMatch(/^\d{4}-\d\d-\d\d: /); }
  });
  it('mọi ảnh vật liệu, bầu trời, bản quét, thú vật đều có trong sổ', () => {
    const co = new Set(so.flatMap((a) => a.files)), thieu: string[] = [];
    for (const d of ['tex', 'tex/hd', 'sky', 'scan', 'animals']) for (const f of readdirSync(`public/data/${d}`)) if (f.includes('.') && !co.has(`${d}/${f}`)) thieu.push(`${d}/${f}`);
    expect(thieu).toEqual([]);
  });
  it('mô hình nào có hồ sơ căn cứ cũng vào sổ; tệp đã ghi khớp với dữ liệu', () => {
    for (const id of REVIEWED_IDS) expect(so.some((a) => a.id === `MH-${id}`), id).toBe(true);
    expect(JSON.parse(readFileSync('docs/asset-registry.json', 'utf8'))).toEqual(JSON.parse(JSON.stringify(so)));
  });
});
describe('đá theo nơi', () => {
  it('chỉ mảng lớn mới là tường; nơi nào ghi loại đá riêng phải có thật', () => {
    expect(laTuong(3.1, 1.6)).toBe(true); expect(laTuong(0.6, 2)).toBe(false); expect(laTuong(4, 0.3)).toBe(false);
    for (const id of Object.keys(TUONG_DA)) expect(byId(id), id).toBeTruthy();
  });
});
describe('hai chế độ nhìn', () => {
  it('cảnh không biết tới chế độ nhìn, nên hình khối và lịch sử không thể khác nhau', () => {
    for (const d of ['src/kit', 'src/data']) for (const f of readdirSync(d, { recursive: true }) as string[]) if (f.endsWith('.ts')) expect(readFileSync(`${d}/${f}`, 'utf8').includes('che-do.ts'), f).toBe(false);
  });
  it('dựng cùng một nơi ở hai chế độ ra cùng số hình, vật cản, điểm dừng', () => {
    const dem = (c: 'di-san' | 'dien-anh') => { NHIN.cheDo = c; const k = new Kit('chua-cau'); byId('chua-cau')!.build(k); return [k.boxes.length, k.posts.length, k.floors.length, k.spots.map((s) => [s.x, s.z, s.name]), k.npcs.length]; };
    expect(dem('dien-anh')).toEqual(dem('di-san')); NHIN.cheDo = 'di-san';
  });
  it('di sản không chỉnh màu; bản lưu cũ mặc định là di sản', () => {
    NHIN.cheDo = 'dien-anh'; for (let i = 0; i < 200; i++) NHIN.troi(1 / 60); expect(NHIN.phim).toBe(1); NHIN.cheDo = 'di-san'; for (let i = 0; i < 300; i++) NHIN.troi(1 / 60); expect(NHIN.phim).toBe(0);
    expect(parseSave('{}').nhin).toBe('di-san'); expect(parseSave('{"nhin":"dien-anh"}').nhin).toBe('dien-anh'); expect(parseSave('{"nhin":"la"}').nhin).toBe('di-san');
  });
});
