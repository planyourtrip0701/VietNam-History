// Dựng docs/AUDIT_371.md từ docs/audit/audit-371.json.   node scripts/build_audit.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const R = JSON.parse(readFileSync('docs/audit/audit-371.json', 'utf8'));
const CHUAN = ['ngo-mon', 'thanh-nha-ho', 'chua-cau', 'dinh-dinh-bang', 'thac-ban-gioc'];
const HAI_MUOI = [...CHUAN, 'chua-keo-thai-binh', 'lang-khai-dinh', 'phong-nha', 'vinh-ha-long', 'doi-a1', 'den-hung', 'chua-thien-mu', 'co-loa', 'hoang-thanh', 'lang-minh-mang', 'lang-tu-duc', 'pac-bo', 'dia-dao-cu-chi', 'pho-co-hoi-an', 'trang-an'];
const tin = { medium: 'vừa', low: 'thấp', high: 'cao' };
const nang = (r) => (r.tri > 3e6 || r.call > 900 ? 'nặng' : r.tri < 1.8e6 && r.call < 450 ? 'nhẹ' : 'vừa');
const nguon = (r) => (r.quet ? 'bản quét' : r.soAnh ? (r.nguon > 1 ? 'khá' : 'vừa') : 'thấp');
/** Thứ còn thiếu, suy từ cách dựng và điểm nhìn bằng mắt. */
const thieu = (r) => {
  const t = []; if (r.khuon === 'đền' || r.khuon === 'đình') t.push(`khung ${r.khuon} và đồ thờ riêng`); if (r.khuon === 'nhà trưng bày') t.push('nhà trưng bày riêng'); if (r.khuon === 'chùa Khmer') t.push('chi tiết chùa Khmer riêng');
  if (!r.khuon && +r.mat[0] <= 2) t.push('công trình chính riêng'); if (r.dien >= 0.06 && r.loai !== 'thien-nhien') t.push('đá theo loại'); if (r.thac) t.push('hơi nước thác'); if (+r.mat[1] <= 2) t.push('bối cảnh'); if (+r.mat[3] <= 2 && !r.thac) t.push('chi tiết gần'); if (!r.soAnh) t.push('ảnh đối chiếu'); return [...new Set(t)].join(', ') || (r.ghi ? '' : '–');
};
const TB = (i) => (R.reduce((a, r) => a + +r.mat[i], 0) / R.length).toFixed(2), dem = (f) => R.filter(f).length;
const hang = (r) => `| ${CHUAN.includes(r.id) ? '**' + r.ten + '**' : r.ten} | ${r.hang} | ${[...r.mat].join(' | ')} | ${tin[r.tin] ?? r.tin} | ${nguon(r)} | ${nang(r)} ${(r.tri / 1e6).toFixed(1)}tr/${r.call} | ${[thieu(r), r.ghi].filter(Boolean).join('; ')} |`;
const LOAI = { 'thien-nhien': 'Thiên nhiên', den: 'Đền, đình, văn miếu', chua: 'Chùa', 'chien-tranh': 'Di tích chiến tranh', 'pho-lang': 'Phố, làng', 'lang-tam': 'Lăng tẩm, tưởng niệm', 'bien-dao': 'Biển đảo', 'cong-trinh': 'Công trình', thanh: 'Thành, cung điện', 'thap-cham': 'Tháp cổ', 'nha-tho': 'Nhà thờ', cau: 'Cầu' };
const TEN = Object.fromEntries(R.map((r) => [r.id, r]));
let o = readFileSync('docs/audit/phase-0.md', 'utf8').replace('{{TB}}', ['Kiến trúc', 'Môi trường', 'Vật liệu', 'Chi tiết'].map((t, i) => `| ${t} | ${TB(i)} | ${[1, 2, 3, 4, 5].map((d) => dem((r) => +r.mat[i] === d)).join(' | ')} |`).join('\n'))
  .replace('{{KHUON}}', [['đền', 'Đền, văn miếu (`den-dinh.cum`)'], ['đình', 'Đình làng (`den-dinh.cumDinh`)'], ['nhà trưng bày', 'Nhà trưng bày (`chien-tranh.baoTang`)'], ['chùa Khmer', 'Chùa Khmer (`landmarks.chuaKhmer`)']].map(([k, t]) => `| ${t} | ${dem((r) => r.khuon === k)} |`).join('\n'))
  .replace('{{20}}', HAI_MUOI.map((i, n) => `| ${n + 1} | ${TEN[i].ten} | ${TEN[i].hang} | ${[...TEN[i].mat].join(' ')} | ${[thieu(TEN[i]), TEN[i].ghi].filter(Boolean).join('; ')} |`).join('\n'));
for (const [k, t] of Object.entries(LOAI)) { const a = R.filter((r) => r.loai === k); o += `\n### ${t} (${a.length})\n\n| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n${a.map(hang).join('\n')}\n`; }
writeFileSync('docs/AUDIT_371.md', o); console.log(R.length, 'nơi; loại lạ:', R.filter((r) => !LOAI[r.loai]).map((r) => r.loai));
