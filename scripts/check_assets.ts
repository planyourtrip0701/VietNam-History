/**
 * Kiểm tra tài sản trong `public/data`: thiếu, thừa, hỏng định dạng, quá nặng, chưa rõ nguồn gốc. Ghi `docs/ASSET_PROVENANCE.md` và `docs/asset-manifest.json`.
 *   node --experimental-strip-types scripts/check_assets.ts [--chi-kiem]     # --chi-kiem: không ghi tệp, dùng cho CI
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ANIMALS, SCAN_IDS, SCANS } from '../src/data/credits.ts';
import { ARTIFACTS } from '../src/data/knowledge/artifacts.ts';
import { PAST } from '../src/data/knowledge/past.ts';
import { TOURS } from '../src/data/knowledge/tours.ts';
import { PROVINCES } from '../src/data/provinces.ts';
import { SITES } from '../src/data/sites/index.ts';

const ROOT = 'public/data', KB = 1024;
interface Group { match: RegExp; name: string; origin: string; licence: string; changes: string; build: string; max: number }
const GROUPS: Group[] = [
  { match: /^scan\//, name: 'Bản quét hiện vật thật', origin: 'Sketchfab, qua Objaverse (danh sách bên dưới)', licence: 'CC BY 4.0', changes: 'giảm lưới, trải lại ảnh, cắt bớt cây', build: '`scripts/build_scans.py`', max: 6000 * KB },
  { match: /^animals\//, name: 'Thú vật', origin: 'Sketchfab, qua Objaverse (danh sách bên dưới)', licence: 'CC BY 4.0', changes: 'giảm lưới, nướng chuyển động', build: '`scripts/bake_animals.mjs`', max: 3000 * KB },
  { match: /^people\//, name: 'Người', origin: 'MakeHuman; chuyển động từ mocap.cs.cmu.edu (NSF EIA-0196217)', licence: 'CC0; CMU cho dùng tự do', changes: 'giảm lưới, ghép trang phục, chuyển xương', build: '`scripts/build_people.py`', max: 4000 * KB },
  { match: /^tex\/leaf_spray/, name: 'Ảnh cành lá vẽ bằng mã', origin: 'Dự án', licence: 'của dự án', changes: 'không', build: '`scripts/build_la.py`', max: 1500 * KB },
  { match: /^tex\/(.*\.ktx2|ground\.json)$/, name: 'Ảnh vật liệu nén cho GPU', origin: 'Poly Haven', licence: 'CC0', changes: 'nén ETC1S từ ảnh JPG cùng tên', build: '`scripts/build_ktx2.py`', max: 3500 * KB },
  { match: /^tex\//, name: 'Ảnh vật liệu, cây', origin: 'Poly Haven', licence: 'CC0', changes: 'đổi cỡ, nén', build: '`scripts/build_textures.py`', max: 5500 * KB },
  { match: /^sky\//, name: 'Bầu trời', origin: 'Poly Haven', licence: 'CC0', changes: 'chuyển HDR sang JPEG', build: '`scripts/build_sky.py`', max: 600 * KB },
  { match: /^sat\//, name: 'Ảnh vệ tinh', origin: 'Sentinel-2 cloudless, EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017)', licence: 'CC BY 4.0', changes: 'cắt, thu nhỏ', build: '`scripts/build_sat.py`', max: 2200 * KB },
  { match: /^osm\//, name: 'Mặt bằng quanh di tích', origin: '© OpenStreetMap contributors', licence: 'ODbL (dữ liệu phái sinh cùng giấy phép)', changes: 'lọc, đơn giản hoá', build: '`scripts/build_osm.ts`', max: 600 * KB },
  { match: /^vung\//, name: 'Vành ngoài', origin: 'Overture Maps 2026-12-16.0 (OpenStreetMap, Microsoft, Google Open Buildings, TomTom)', licence: 'ODbL (dữ liệu phái sinh cùng giấy phép)', changes: 'lọc, đơn giản hoá', build: '`scripts/build_vung.py`', max: 1500 * KB },
  { match: /^terrain\//, name: 'Địa hình xa', origin: 'Terrain Tiles trên AWS Open Data (Mapzen/Tilezen: SRTM, GMTED2010, ETOPO1…)', licence: 'theo từng nguồn, có ghi công', changes: 'lấy mẫu lại', build: '`scripts/build_terrain.py`', max: 1500 * KB },
  { match: /^(vietnam-dem|vietnam-dem-h|vietnam-owner|provinces)\.json$/, name: 'Bản đồ cả nước', origin: 'Terrain Tiles; ranh giới Natural Earth 1:10m', licence: 'theo nguồn địa hình; phạm vi công cộng', changes: 'gộp thành 34 đơn vị theo Nghị quyết 202/2025/QH15, đơn giản hoá', build: '`scripts/build_map.py`', max: 800 * KB },
  { match: /^loi\//, name: 'Lời thuyết minh', origin: 'Dự án tự viết lời; giọng máy Piper vi_VN-vais1000-medium (bộ dữ liệu VAIS-1000)', licence: 'giọng: CC BY 4.0', changes: 'tổng hợp, nén MP3 32 kbps', build: '`scripts/voice_text.ts`, `scripts/build_voice.py`', max: 600 * KB },
  { match: /^anh\//, name: 'Ảnh thu nhỏ', origin: 'Chụp từ cảnh 3D của chính ứng dụng', licence: 'của dự án (cảnh có bản quét CC BY 4.0)', changes: 'không', build: '`scripts/build_thumbs.mjs`', max: 80 * KB },
  { match: /^xua\//, name: 'Ảnh tư liệu', origin: 'Wikimedia Commons (danh sách bên dưới)', licence: 'theo từng ảnh', changes: 'bản 960 px', build: 'tải tay', max: 400 * KB },
];
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).filter((e) => !e.name.startsWith('.')).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
const files = walk(ROOT).map((p) => p.slice(ROOT.length + 1)).sort(), have = new Set(files), bad: string[] = [], manifest: { path: string; bytes: number; sha1: string; group: string }[] = [], sum = new Map<Group, [number, number]>();
const MAGIC: Record<string, (b: Buffer) => boolean> = { ktx2: (b) => b.toString('latin1', 1, 7) === 'KTX 20', jpg: (b) => b[0] === 0xff && b[1] === 0xd8, png: (b) => b.readUInt32BE(0) === 0x89504e47, webp: (b) => b.toString('latin1', 8, 12) === 'WEBP', mp3: (b) => (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) || b.toString('latin1', 0, 3) === 'ID3', bin: (b) => b.length > 0, json: (b) => { try { JSON.parse(b.toString()); return true; } catch { return false; } } };
for (const path of files) {
  const b = readFileSync(`${ROOT}/${path}`), g = GROUPS.find((x) => x.match.test(path)), ext = path.split('.').pop()!;
  if (!g) { bad.push(`${path}: chưa khai nguồn gốc`); continue; } if (!MAGIC[ext]?.(b)) bad.push(`${path}: sai định dạng`); if (b.length > g.max) bad.push(`${path}: ${(b.length / KB).toFixed(0)} KB, quá mức ${g.max / KB} KB`);
  const s = sum.get(g) ?? [0, 0]; sum.set(g, [s[0] + 1, s[1] + b.length]); manifest.push({ path, bytes: b.length, sha1: createHash('sha1').update(b).digest('hex').slice(0, 12), group: g.name });
}
const need = (path: string, why: string) => { if (!have.has(path)) bad.push(`thiếu ${path} (${why})`); };
for (const s of SITES) { need(`anh/${s.id}.jpg`, 'ảnh thu nhỏ'); need(`loi/${s.id}.mp3`, 'lời thuyết minh'); }
for (const t of TOURS) need(`loi/tour-${t.id}.mp3`, 'lời kể hành trình'); for (const p of PROVINCES) for (const d of ['terrain', 'sat', 'osm', 'vung']) need(`${d}/${p.id}.json`, 'dữ liệu tỉnh'); for (const p of PAST) if (p.file) need(`xua/${p.file}`, 'ảnh tư liệu'); for (const a of ARTIFACTS) if (a.model) need(`scan/${a.model.id}.json`, 'bản quét'); for (const s of SCAN_IDS) need(`scan/${s}.json`, 'bản quét');
const ids = new Set([...SITES.map((s) => s.id), ...TOURS.map((t) => `tour-${t.id}`), 'index']); for (const f of files) { const m = /^(?:anh|loi)\/(.+)\.\w+$/.exec(f); if (m && !ids.has(m[1])) bad.push(`${f}: không còn dùng`); }
const cues = have.has('loi/index.json') ? (JSON.parse(readFileSync(`${ROOT}/loi/index.json`, 'utf8')) as { cues: Record<string, unknown> }).cues : {}; for (const id of ids) if (id !== 'index' && !cues[id]) bad.push(`loi/index.json: thiếu mốc câu của ${id}`);

const mb = (n: number) => (n / KB / KB).toFixed(1).replace('.', ','), total = manifest.reduce((a, f) => a + f.bytes, 0);
if (!process.argv.includes('--chi-kiem')) {
  const list = (l: typeof SCANS) => l.map(([use, title, author, , url]) => `| ${use} | [${title}](${url}) | ${author} | CC BY 4.0 |`).join('\n');
  writeFileSync('docs/asset-manifest.json', `${JSON.stringify(manifest).replace(/\},/g, '},\n')}\n`);
  writeFileSync('docs/ASSET_PROVENANCE.md', `# Nguồn gốc và giấy phép tài sản

Sinh bởi \`scripts/check_assets.ts\`. Đừng sửa tay. Dấu vết từng tệp ở \`docs/asset-manifest.json\`.

${manifest.length} tệp, ${mb(total)} MB. Không dùng ảnh hay dữ liệu Google Maps vì điều khoản không cho phép. Ảnh chụp thật dùng để đối chiếu khi dựng cảnh không nằm trong kho mã.

| Nhóm | Số tệp | MB | Nguồn | Giấy phép | Thay đổi | Dựng bằng |
| --- | ---: | ---: | --- | --- | --- | --- |
${GROUPS.map((g) => { const [n, b] = sum.get(g) ?? [0, 0]; return `| ${g.name} | ${n} | ${mb(b)} | ${g.origin} | ${g.licence} | ${g.changes} | ${g.build} |`; }).join('\n')}

Phông chữ Phudu và Be Vietnam Pro theo SIL OFL 1.1, đóng gói qua Fontsource. Biểu tượng tự vẽ trong \`src/ui/icons.ts\`. Nhạc và âm thanh môi trường tổng hợp bằng Web Audio trong \`src/core/audio.ts\`, không dùng bản ghi.

## Bản quét hiện vật

| Dùng cho | Tên gốc | Tác giả | Giấy phép |
| --- | --- | --- | --- |
${list(SCANS)}

## Thú vật

| Dùng cho | Tên gốc | Tác giả | Giấy phép |
| --- | --- | --- | --- |
${list(ANIMALS)}

## Ảnh tư liệu

| Địa điểm | Ảnh | Thời gian | Tác giả | Giấy phép | Trong kho |
| --- | --- | --- | --- | --- | --- |
${PAST.map((p) => `| ${p.site} | [${p.caption}](${p.url}) | ${p.date} | ${p.author} | ${p.licence} | ${p.file ? 'có' : 'chỉ dẫn liên kết'} |`).join('\n')}
`);
}
console.log(`${manifest.length} tệp, ${mb(total)} MB`); for (const g of GROUPS) { const [n, b] = sum.get(g) ?? [0, 0], big = Math.max(0, ...manifest.filter((f) => f.group === g.name).map((f) => f.bytes)); console.log(`  ${g.name}: ${n} tệp, ${mb(b)} MB, lớn nhất ${(big / KB).toFixed(0)} KB`); }
if (bad.length) { console.log(`${bad.length} vấn đề`); for (const x of bad.slice(0, 40)) console.log('  ', x); process.exitCode = 1; }
