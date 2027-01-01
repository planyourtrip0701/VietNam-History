/**
 * Mở nguồn của từng khẳng định trong `claims.ts`, tìm nguyên văn, tính lại mức `verified`/`supported`, rồi ghi `claims-checked.json` và sổ bất định.
 *   node --no-warnings --experimental-strip-types scripts/check_claims.ts [--refresh]
 */
import { writeFileSync } from 'node:fs';
import { CLAIMS } from '../src/data/knowledge/claims.ts';
import { fidelityOf, REVIEWED_IDS } from '../src/data/knowledge/fidelity.ts';
import { CLAIM_LABEL, CLAIM_NOTE, SCENE_LABEL, SOURCE_TIER, type ClaimLevel } from '../src/data/knowledge/schema.ts';
import { sourceById } from '../src/data/knowledge/sources.ts';
import { byId } from '../src/data/sites/index.ts';
import { accessed, ensure, norm, page } from './lib/pages.ts';

const all = Object.entries(CLAIMS).flatMap(([site, l]) => l.map((c) => ({ site, c }))), ids = [...new Set(all.flatMap(({ c }) => c.citations.map((q) => q.source)))];
const fail = await ensure(ids, (id) => sourceById(id)!.url, process.argv.includes('--refresh')), out: Record<string, { ok: string[] }> = {}; let bad = 0;
for (const { site, c } of all) {
  const ok: string[] = []; for (const q of c.citations) { const p = page(q.source), m = p ? q.find.filter((f) => !p.includes(norm(f))) : q.find; if (m.length) { bad++; console.log(`THIẾU ${site}/${c.id} ← ${q.source}: ${fail[q.source] ?? m.join(' | ')}`); } else ok.push(q.source); }
  out[`${site}/${c.id}`] = { ok };
}
if (bad) { console.log(`${bad} trích dẫn không khớp, không ghi tệp.`); process.exit(1); }
writeFileSync('src/data/knowledge/claims-checked.json', JSON.stringify({ accessed: Object.fromEntries(ids.map((i) => [i, accessed(i)])), items: out }, null, 1) + '\n');
const dem = Object.fromEntries((Object.keys(CLAIM_LABEL) as ClaimLevel[]).map((l) => [l, all.filter((a) => a.c.level === l).length])) as Record<ClaimLevel, number>, cell = (s: string) => s.replace(/\|/g, '/');
const md = `# Sổ bất định lịch sử

Sinh bởi \`scripts/check_claims.ts\`, không sửa tay. Mỗi khẳng định có mức tin cậy, nguồn đã mở và tình trạng của cảnh 3D.

| Mức | Nghĩa | Số khẳng định |
| --- | --- | ---: |
${(Object.keys(CLAIM_LABEL) as ClaimLevel[]).map((l) => `| ${CLAIM_LABEL[l]} | ${CLAIM_NOTE[l]} | ${dem[l]} |`).join('\n')}

"Đã kiểm chứng" ở đây là máy tìm thấy nội dung trên nguồn, chưa phải chuyên gia di sản duyệt.

${Object.entries(CLAIMS).map(([site, l]) => `## ${byId(site)!.name}

| Hạng mục | Khẳng định | Mức | Cảnh 3D | Nguồn (bậc, ngày mở) | Ghi chú |
| --- | --- | --- | --- | --- | --- |
${l.map((c) => `| ${c.part} | ${cell(c.claim)} | ${CLAIM_LABEL[c.level]} | ${SCENE_LABEL[c.scene]} | ${c.citations.map((q) => { const s = sourceById(q.source)!; return `[${cell(s.publisher)}](${s.url}) (${SOURCE_TIER[s.type]}, ${accessed(q.source)})`; }).join('; ') || '–'} | ${cell(c.note ?? '')} |`).join('\n')}
`).join('\n')}
## Phần phỏng dựng ở các nơi khác đã có hồ sơ căn cứ

${REVIEWED_IDS.filter((i) => !CLAIMS[i]).map((i) => `- **${byId(i)!.name}:** ${fidelityOf(i).guess}`).join('\n')}

Các nơi không có tên trong sổ này chưa lập hồ sơ: coi mọi kích thước là ước lượng.
`;
writeFileSync('docs/HISTORICAL_UNCERTAINTY_REGISTER.md', md); console.log(`${all.length} khẳng định, ${ids.length} nguồn khớp hết.`, dem);
