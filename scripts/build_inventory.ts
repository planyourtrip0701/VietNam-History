/**
 * Lập hồ sơ cho từng địa điểm: thời kỳ, nguồn, mức kiểm chứng, cách dựng mô hình.
 * Đọc lại nguồn của từng dòng thời gian và đếm bao nhiêu mốc có năm xuất hiện trong nguồn.
 * Ghi ra `src/data/knowledge/site-meta.json` (dùng trong trang) và `docs/CONTENT_INVENTORY.md` (báo cáo).
 *
 *   node --experimental-strip-types scripts/build_inventory.ts
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Kit } from '../src/kit/kit.ts';
import { lienKet, namCua } from '../src/core/moc.ts';
import { MOC, type NguonMoc } from '../src/data/moc.ts';
import { NGUON } from '../src/data/nguon.ts';
import { PROVINCES } from '../src/data/provinces.ts';
import { SITES } from '../src/data/sites/index.ts';
import { NATIONAL, WORLD } from '../src/data/knowledge/designations.ts';
import { PERIODS, periodOf } from '../src/data/knowledge/periods.ts';
import { RECON_LABEL, STATUS_LABEL, type DataStatus, type ReconstructionClass } from '../src/data/knowledge/schema.ts';
import { ensure, page } from './lib/pages.ts';

const noPhoto = new Set<string>(JSON.parse(readFileSync('scripts/no_photo.json', 'utf8')).none);
const osm = new Set<string>(JSON.parse(readFileSync('public/data/osm/index.json', 'utf8')));
const idOf = (n: NguonMoc) => (typeof n === 'string' ? 'wiki:' + n : 'url:' + n[1]);
const listOf = (id: string): NguonMoc[] => MOC[id]?.nguon ?? (NGUON[id] ? [NGUON[id]] : []);

const fail = await ensure(SITES.flatMap((s) => listOf(s.id).map(idOf)), (id) => id.slice(4));

/** Các con số chứng tỏ một mốc: năm bốn chữ số, hoặc thế kỷ. */
const evidence = (khi: string) => { const y = khi.replace(/(\d)\.(\d{3})\b/g, '$1$2').match(/\d{3,4}/g); if (y) return y; const c = /thế kỷ ([\dIVX]+)/i.exec(khi); return c ? ['thế kỷ ' + c[1]] : []; };
const rows = SITES.map((s) => {
  const moc = MOC[s.id]?.moc ?? [], src = listOf(s.id), pages = src.map((n) => page(idOf(n))).filter(Boolean);
  const dated = moc.filter(([k]) => evidence(k).length), hit = dated.filter(([k]) => evidence(k).some((y) => pages.some((p) => p.includes(y.toLowerCase()))));
  const years = moc.map(([k]) => namCua(k)).filter((y) => y !== null), periods = PERIODS.filter((p) => years.some((y) => periodOf(y) === p)).map((p) => PERIODS.indexOf(p));
  const kit = new Kit(s.id); s.build(kit);
  const cls: ReconstructionClass = kit.scans.length ? 1 : noPhoto.has(s.id) ? 4 : 3;
  const status: DataStatus = dated.length && hit.length / dated.length >= 0.6 ? 'partial' : 'review';
  return { s, moc, src, dated, hit, periods, first: years.length ? Math.min(...years) : null, cls, status, foot: osm.has(s.id), dead: src.filter((n) => fail[idOf(n)]) };
});
const code: Record<DataStatus, number> = { verified: 2, partial: 1, review: 0 };
/** Cột: trạng thái, thời kỳ, năm sớm nhất, số mốc, số nguồn, số mốc khớp nguồn, cách dựng, có mặt bằng OSM, vị trí gần đúng. */
const meta = Object.fromEntries(rows.map((r) => [r.s.id, [code[r.status], r.periods, r.first, r.moc.length, r.src.length, r.hit.length, r.cls, r.foot ? 1 : 0, r.s.gan ? 1 : 0]]));
writeFileSync('src/data/knowledge/site-meta.json', '{\n' + Object.entries(meta).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n');

const world = new Set(Object.values(WORLD).flat()), prov = (id: string) => PROVINCES.find((p) => p.id === id)!.name, n = <T>(f: (r: (typeof rows)[number]) => T) => rows.filter(f).length;
const images = n((r) => existsSync(`public/data/anh/${r.s.id}.jpg`)), audio = n((r) => existsSync(`public/data/loi/${r.s.id}.mp3`));
const list = (f: (r: (typeof rows)[number]) => boolean) => rows.filter(f).map((r) => r.s.name).join(', ') || 'không có';
writeFileSync('docs/CONTENT_INVENTORY.md', `# Kiểm kê nội dung ${SITES.length} địa điểm

Sinh tự động bởi \`scripts/build_inventory.ts\`. Đừng sửa tay.

## Tóm tắt

| Hạng mục | Số nơi |
| --- | ---: |
| Có dòng thời gian | ${n((r) => r.moc.length > 0)} |
| Có ít nhất một nguồn | ${n((r) => r.src.length > 0)} |
| Có danh hiệu trong danh mục Cục Di sản văn hoá (tới 12/2018) | ${n((r) => !!NATIONAL[r.s.id])} |
| Thuộc di sản thế giới UNESCO | ${n((r) => world.has(r.s.id))} |
| ${STATUS_LABEL.partial} (từ 60% mốc có năm khớp với nguồn) | ${n((r) => r.status === 'partial')} |
| ${STATUS_LABEL.review} | ${n((r) => r.status === 'review')} |
| Có ảnh đại diện (ảnh chụp cảnh 3D) | ${images} |
| Có lời thuyết minh | ${audio} |
${([1, 2, 3, 4] as ReconstructionClass[]).map((c) => `| Mô hình loại ${c}: ${RECON_LABEL[c].toLowerCase()} | ${n((r) => r.cls === c)} |`).join('\n')}
| Mặt bằng quanh di tích theo OpenStreetMap | ${n((r) => r.foot)} |
| Toạ độ gần đúng | ${n((r) => !!r.s.gan)} |

Không địa điểm nào được đánh dấu “${STATUS_LABEL.verified}” ở cấp địa điểm: việc khớp năm bằng máy không thay được thẩm định của người có chuyên môn. Danh hiệu di tích và di sản thế giới thì đã đối chiếu trực tiếp với danh mục chính thức.

## Cần bổ sung

- **Chưa có nguồn nào**: ${list((r) => !r.src.length)}.
- **Chưa có dòng thời gian**: ${list((r) => !r.moc.length)}.
- **Nguồn không mở được khi kiểm tra**: ${rows.filter((r) => r.dead.length).map((r) => `${r.s.name} (${r.dead.map((d) => lienKet(d)[0]).join('; ')})`).join(', ') || 'không có'}.
- **Mốc có năm chưa thấy trong nguồn**: ${rows.filter((r) => r.dated.length > r.hit.length && r.src.length).map((r) => `${r.s.name} ${r.dated.length - r.hit.length}/${r.dated.length}`).join(', ') || 'không có'}.

## Bảng chi tiết

| Địa điểm | Tỉnh | Mốc | Khớp nguồn | Nguồn | Trạng thái | Danh hiệu | Mô hình |
| --- | --- | ---: | ---: | ---: | --- | --- | ---: |
${rows.map((r) => `| ${r.s.name} | ${prov(r.s.prov)} | ${r.moc.length} | ${r.hit.length}/${r.dated.length} | ${r.src.length} | ${STATUS_LABEL[r.status]} | ${[world.has(r.s.id) ? 'UNESCO' : '', NATIONAL[r.s.id] ? 'Quốc gia đặc biệt' : ''].filter(Boolean).join(', ')} | ${r.cls} |`).join('\n')}
`);
console.log({ partial: n((r) => r.status === 'partial'), review: n((r) => r.status === 'review'), cls: [1, 2, 3, 4].map((c) => n((r) => r.cls === c)), dead: Object.keys(fail).length, images, audio });
