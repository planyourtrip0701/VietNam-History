/**
 * Ghi `docs/FIDELITY_REGISTRY.md`: hạng, mức chi tiết, nguồn ảnh, nguồn gốc mô hình, độ tin cậy và ngày soát của từng địa điểm.
 * Chỉ dựng những nơi ghi là có bản quét; `tests/walk.ts` kiểm rằng ghi chép đó khớp cảnh thật.
 *   node --no-warnings --experimental-strip-types scripts/build_fidelity.ts
 */
import { writeFileSync } from 'node:fs';
import { Kit } from '../src/kit/kit.ts';
import { PROVINCES } from '../src/data/provinces.ts';
import { SITES } from '../src/data/sites/index.ts';
import { CONFIDENCE_LABEL, fidelityOf, LEVEL_LABEL, ORIGIN_LABEL, TIER_LABEL, type Level, type Tier } from '../src/data/knowledge/fidelity.ts';

const rows = SITES.map((s) => { const f = fidelityOf(s.id); if (!f.origins.includes('scan')) return { s, f, scans: [] as string[] }; const k = new Kit(s.id); s.build(k); return { s, f, scans: k.scans.map((q) => q.id) }; }), n = (f: (r: (typeof rows)[number]) => boolean) => rows.filter(f).length, prov = (id: string) => PROVINCES.find((p) => p.id === id)!.name;
writeFileSync('docs/FIDELITY_REGISTRY.md', `# Sổ độ chân thực của ${SITES.length} địa điểm

Sinh tự động bởi \`scripts/build_fidelity.ts\`. Đừng sửa tay; sửa \`src/data/knowledge/fidelity.ts\`.

**Hạng** nói nơi đó đáng đầu tư tới đâu. **Mức** nói mô hình hiện giờ đã được soát tới đâu. Không nơi nào được coi là bản sao chính xác.

| Hạng | Số nơi | Mức 3 | Mức 2 | Mức 1 |
| --- | ---: | ---: | ---: | ---: |
${(['S', 'A', 'B', 'C'] as Tier[]).map((t) => `| ${t}: ${TIER_LABEL[t]} | ${n((r) => r.f.tier === t)} | ${[3, 2, 1].map((l) => n((r) => r.f.tier === t && r.f.level === l)).join(' | ')} |`).join('\n')}

${([3, 2, 1] as Level[]).map((l) => `- Mức ${l}: ${LEVEL_LABEL[l]}.`).join('\n')}

Ghi chú về các cột:

- **Ảnh**: số ảnh có giấy phép mở dẫn lại được. “đã so” nghĩa là đã đối chiếu với ảnh chụp tìm trên mạng, ảnh đó không lưu trong kho vì không có quyền phát lại.
- **Tài nguyên**: mọi cảnh đều dùng hình khối do dự án tự dựng, chất liệu Poly Haven (CC0) và địa hình số; cột này chỉ ghi bản quét riêng. Giấy phép đầy đủ ở \`docs/ASSET_PROVENANCE.md\`.
- **Tin cậy**: độ tin cậy của phần lịch sử. Chưa nơi nào được người có chuyên môn thẩm định nên không có mức “cao”.
- **Soát**: ngày gần nhất có người hoặc máy so cảnh với ảnh; trống là chưa so được.

## Nơi có hồ sơ căn cứ riêng

${rows.filter((r) => r.f.basis).map(({ s, f }) => `### ${s.name} (mức ${f.level})\n\n- Căn cứ: ${f.basis}\n- Phần phỏng dựng: ${f.guess}\n- Loại: ${f.origins.map((o) => ORIGIN_LABEL[o]).join('; ')}.`).join('\n\n')}

## Bảng

| Địa điểm | Tỉnh | Hạng | Mức | Loại | Ảnh | Nguồn sử liệu | Tài nguyên quét | Tin cậy | Soát |
| --- | --- | --- | ---: | --- | --- | ---: | --- | --- | --- |
${[...rows].sort((a, b) => 'SABC'.indexOf(a.f.tier) - 'SABC'.indexOf(b.f.tier)).map(({ s, f, scans }) => `| ${s.name} | ${prov(s.prov)} | ${f.tier} | ${f.level} | ${f.origins.map((o) => ORIGIN_LABEL[o]).join('; ')} | ${[f.images.length || '', f.compared ? 'đã so' : ''].filter(Boolean).join(', ') || 'chưa có'} | ${f.sources} | ${scans.join(', ') || '–'} | ${CONFIDENCE_LABEL[f.confidence]} | ${f.reviewed ?? ''} |`).join('\n')}
`);
console.log(Object.fromEntries((['S', 'A', 'B', 'C'] as Tier[]).map((t) => [t, n((r) => r.f.tier === t)])), [3, 2, 1].map((l) => n((r) => r.f.level === l)));
