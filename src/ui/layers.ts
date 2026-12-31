import { NATIONAL, WORLD } from '../data/knowledge/designations.ts';
import { TOURS } from '../data/knowledge/tours.ts';
import { SITES } from '../data/sites/index.ts';

export interface Layer { id: string; name: string; note: string; sites: string[]; /** Nối các điểm theo thứ tự, dùng cho tuyến hành trình. */ line?: boolean }
const world = new Set(Object.values(WORLD).flat());

/** Lớp chủ đề của bản đồ. Chỉ gồm các điểm có thật trong bộ địa điểm, không vẽ vùng hay ranh giới phỏng đoán. */
export const LAYERS: Layer[] = [
  { id: 'kinh-do', name: 'Kinh đô qua các thời', note: 'Kinh đô và trung tâm chính trị, từ Phong Châu theo truyền thuyết tới Huế.', sites: ['den-hung', 'co-loa', 'den-hai-ba-trung-me-linh', 'hoa-lu', 'hoang-thanh', 'thanh-nha-ho', 'lam-kinh', 'nha-mac-duong-kinh', 'bao-tang-quang-trung', 'ngo-mon'] },
  { id: 'khao-co', name: 'Di chỉ khảo cổ', note: 'Những nơi đã khai quật, từ hang động tiền sử tới đô thị cổ.', sites: ['hang-xom-trai', 'hang-con-moong', 'sa-huynh', 'oc-eo', 'go-thap', 'mo-cu-thach-hang-gon', 'thanh-dia-cat-tien', 'co-loa', 'hoang-thanh', 'dong-duong', 'thuong-cang-van-don', 'bai-coc-bach-dang'] },
  { id: 'champa', name: 'Đền tháp Champa', note: 'Các nhóm tháp và trung tâm Champa từ Huế trở vào.', sites: SITES.filter((s) => s.kind === 'thap-cham' && !['thap-vinh-hung', 'thap-chot-mat', 'go-thap', 'oc-eo'].includes(s.id)).map((s) => s.id).concat('dong-duong').filter((x, i, l) => l.indexOf(x) === i) },
  { id: 'tran-danh', name: 'Trận đánh lớn', note: 'Nơi diễn ra hoặc tưởng niệm các trận đánh từ năm 938 tới năm 1975.', sites: ['bach-dang-giang', 'bai-coc-bach-dang', 'ai-chi-lang', 'thanh-xuong-giang', 'rach-gam-xoai-mut', 'go-dong-da', 'thanh-dien-hai', 'dong-khe', 'doi-a1', 'him-lam', 'ap-bac', 'dak-to', 'khe-sanh', 'thanh-co-quang-tri', 'dinh-doc-lap'] },
  { id: 'unesco', name: 'Di sản thế giới UNESCO', note: 'Địa điểm nằm trong các khu di sản thế giới, đối chiếu với danh mục của UNESCO.', sites: SITES.filter((s) => world.has(s.id)).map((s) => s.id) },
  { id: 'quoc-gia', name: 'Di tích quốc gia đặc biệt', note: 'Theo danh mục của Cục Di sản văn hoá. Danh mục trên trang của Cục cập nhật tới tháng 12/2018.', sites: SITES.filter((s) => s.id in NATIONAL).map((s) => s.id) },
  ...TOURS.map((t) => ({ id: `tuyen-${t.id}`, name: `Tuyến: ${t.name}`, note: `${t.goal} Đường nối chỉ thứ tự các chặng, không phải đường đi thật.`, sites: t.stops.map((q) => q.site), line: true })),
];
