/**
 * Sổ tài sản: mỗi vật liệu, bầu trời, cây, bản quét, thú vật và mô hình đã có hồ sơ là một mục đủ tám trường.
 *   node --no-warnings --experimental-strip-types scripts/build_registry.ts
 * Ghi `docs/asset-registry.json`. `tests/so-tai-san.test.ts` báo lỗi nếu có tệp chưa vào sổ hoặc mục thiếu trường.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ANIMALS, SCAN_IDS, SCANS } from '../src/data/credits.ts';
import { fidelityOf, ORIGIN_LABEL, REVIEWED_IDS } from '../src/data/knowledge/fidelity.ts';
import { byId } from '../src/data/sites/index.ts';

export interface Asset { id: string; source: string; creator: string; licence: string; references: string[]; method: string; confidence: string; history: string[]; files: string[] }
type PH = Record<string, { ten: string; tacGia: string[] }>;
export function lapSo(): Asset[] {
  const ph = JSON.parse(readFileSync('scripts/polyhaven.json', 'utf8')) as PH, tex = readdirSync('public/data/tex').filter((f) => f.includes('.')), hd = readdirSync('public/data/tex/hd').map((f) => `hd/${f}`), out: Asset[] = [];
  const poly = (id: string, n: string | string[], files: string[], method: string, history: string[]) => { const l = [n].flat(); out.push({ id, source: l.map((x) => `https://polyhaven.com/a/${x}`).join(' '), creator: [...new Set(l.flatMap((x) => ph[x].tacGia))].join(', '), licence: 'CC0 1.0', references: l.map((x) => `https://polyhaven.com/a/${x}`), method, confidence: 'Không áp dụng: vật liệu chụp chung, không phải mẫu lấy tại di tích', history, files }); };
  const py = readFileSync('scripts/build_textures.py', 'utf8'), MAT = JSON.parse(/^MAT = (\{.*\})$/m.exec(py)![1]) as Record<string, string>, GROUND = JSON.parse(/^GROUND = (\[.*\])$/m.exec(py)![1]) as string[];
  const MOI = new Set(['stone', 'daong', 'betong']);
  for (const [k, n] of Object.entries(MAT)) poly(`VL-${k}`, n, [...tex, ...hd].filter((f) => f.replace('hd/', '').replace(/_[cn]\.jpg$/, '') === k).map((f) => `tex/${f}`), 'Ảnh chụp có sẵn, chuẩn hoá màu quanh mức trung bình, gộp pháp tuyến và độ nhám vào một ảnh', [MOI.has(k) ? '2027-01-01: thêm mới' : '2026-12-28: thêm mới', ...(k === 'dahoc' ? ['2027-01-01: đổi tên từ “stone”, chỉ còn dùng cho tường đá hộc'] : [])]);
  poly('VL-ground', GROUND, ['tex/ground_c.jpg', 'tex/ground_n.jpg', 'tex/hd/ground_c.jpg', 'tex/hd/ground_n.jpg'], 'Mười bốn nền đất ghép thành một dải ảnh, giữ màu chụp', ['2026-12-28: thêm mới']);
  for (const [k, n, leaf] of [['co', 'island_tree_01', []], ['cong', 'island_tree_02', ['leaf_broad.webp']], ['phuong', 'tree_small_02', ['leaf_fine.webp']]] as [string, string, string[]][]) poly(`CAY-${k}`, n, [`tree_${k}.json`, `tree_${k}_c.jpg`, `tree_${k}_n.jpg`, ...leaf].map((f) => `tex/${f}`), 'Mô hình cây có sẵn, giảm lưới và tách ảnh lá, vỏ. Không đại diện cho một loài cụ thể', ['2026-12-28: thêm mới']);
  poly('CAY-thong', 'pine_tree_01', ['tex/leaf_pine.webp'], 'Cắt cành từ ảnh gốc, ghép lại thành chùm lá', ['2026-12-28: thêm mới']); poly('CAY-co-dai', 'grass_medium_01', ['tex/grass.webp'], 'Cắt bụi cỏ từ ảnh gốc', ['2026-12-28: thêm mới']);
  out.push({ id: 'CAY-canh-la', source: 'Dự án', creator: 'Dự án', licence: 'Của dự án', references: [], method: 'Vẽ bằng mã trong scripts/build_la.py', confidence: 'Không áp dụng: hình lá chung, không phải loài cụ thể', history: ['2026-12-31: thêm mới'], files: ['tex/leaf_spray.webp'] });
  const sky = [...readFileSync('scripts/build_sky.py', 'utf8').matchAll(/"(\w+)": \("(\w+)"/g)]; for (const [, k, n] of sky) poly(`TROI-${k}`, n, [`sky/${k}.jpg`], 'Ảnh HDR nửa bầu trời, xoay mặt trời về giữa và cân màu', ['2026-12-28: thêm mới']);
  const nguoiKhac = (id: string, [use, title, author, , url]: (typeof SCANS)[number], files: string[], method: string, confidence: string) => out.push({ id, source: url, creator: author, licence: 'CC BY 4.0', references: [url], method: `${method}. Tên gốc: ${title}. Dùng cho: ${use}`, confidence, history: ['2026-12-28: thêm mới'], files });
  const scan = readdirSync('public/data/scan'), thu = readdirSync('public/data/animals');
  SCAN_IDS.forEach((id, i) => nguoiKhac(`QUET-${id}`, SCANS[i], scan.filter((f) => f.replace(/(_\d)?\.\w+$/, '') === id).map((f) => `scan/${f}`), 'Bản quét hiện vật thật do tác giả gốc công bố, giảm lưới và trải lại ảnh', 'Hình dáng lấy từ bản quét; chưa có người thẩm định'));
  const TEN: Record<string, string> = JSON.parse(readFileSync('scripts/thu_tep.json', 'utf8')); for (const c of ANIMALS) nguoiKhac(`THU-${TEN[c[0]]}`, c, thu.filter((f) => f.split('.')[0] === TEN[c[0]]).map((f) => `animals/${f}`), 'Mô hình có chuyển động, giảm lưới và nướng khung hình', 'Không áp dụng: con vật minh hoạ');
  for (const id of REVIEWED_IDS) { const f = fidelityOf(id), s = byId(id)!; out.push({ id: `MH-${id}`, source: 'Dự án tự dựng bằng mã', creator: 'Dự án', licence: 'Của dự án', references: f.images.length ? f.images.map((p) => p.url) : [f.compared ? 'Ảnh chụp tìm trên mạng, chỉ dùng để so, không lưu lại' : 'Chưa có ảnh rõ để so'], method: `${s.name}: ${f.origins.map((o) => ORIGIN_LABEL[o]).join('; ')}. Căn cứ: ${f.basis} Phần phỏng dựng: ${f.guess}`, confidence: `Mức ${f.level}/3; phần lịch sử: ${f.confidence === 'medium' ? 'trung bình' : 'thấp'}; chưa có chuyên gia thẩm định`, history: [f.dossierDate!], files: [] }); }
  return out;
}
if (process.argv[1]?.endsWith('build_registry.ts')) { const so = lapSo(); writeFileSync('docs/asset-registry.json', `[\n${so.map((a) => JSON.stringify(a)).join(',\n')}\n]\n`); console.log(so.length, 'mục'); }
