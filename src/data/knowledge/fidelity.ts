import { isNational, isWorld, metaOf } from './meta.ts';
import { pastOf, type PastPhoto } from './past.ts';

/** Hạng ưu tiên đầu tư hình ảnh. Hạng nói nơi đó đáng làm kỹ tới đâu, không nói mô hình hiện giờ đã đạt. */
export type Tier = 'S' | 'A' | 'B' | 'C';
export const TIER_LABEL: Record<Tier, string> = { S: 'Biểu tượng', A: 'Quan trọng, nguồn tốt', B: 'Dữ liệu vừa đủ', C: 'Cần thêm dữ liệu' };
/** Cách có được hình khối, theo bốn nhóm. Một nơi có thể có nhiều phần thuộc nhóm khác nhau. */
export type Origin = 'historical' | 'photogrammetry' | 'scan' | 'artistic';
export const ORIGIN_LABEL: Record<Origin, string> = { historical: 'Phục dựng theo tư liệu có số đo', photogrammetry: 'Dựng từ ảnh chụp nhiều góc (photogrammetry)', scan: 'Bản quét 3D hiện vật thật', artistic: 'Phỏng dựng theo ảnh và mô tả' };
/** Mức chi tiết đang có: 1 dựng theo mô tả, 2 đã đối chiếu với ảnh chụp, 3 đã đo tỉ lệ và soát từng chi tiết theo ảnh. */
export type Level = 1 | 2 | 3;
export const LEVEL_LABEL: Record<Level, string> = { 1: 'Dựng theo mô tả, chưa đối chiếu ảnh', 2: 'Đã đối chiếu tổng thể với ảnh', 3: 'Đã đo tỉ lệ và soát chi tiết theo ảnh' };
export type Confidence = 'medium' | 'low';
export const CONFIDENCE_LABEL: Record<Confidence, string> = { medium: 'Trung bình', low: 'Thấp' };

const ICON = new Set('van-mieu hoang-thanh ngo-mon dien-thai-hoa chua-thien-mu lang-tu-duc lang-minh-mang lang-khai-dinh my-son pho-co-hoi-an chua-cau vinh-ha-long thanh-nha-ho phong-nha trang-an thac-ban-gioc dinh-doc-lap doi-a1 dia-dao-cu-chi co-loa den-hung chua-keo-thai-binh thap-po-klong-garai pac-bo'.split(' '));
/** Những nơi đã soát kỹ: phần nào dựa vào đâu, phần nào vẫn là phỏng dựng. Chỉ thêm vào khi đã thật sự đo và so ảnh. */
const REVIEWED: Record<string, { level: Level; date: string; origins: Origin[]; basis: string; guess: string }> = {
  'van-mieu': { level: 3, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Khuê Văn Các dựng theo cạnh nền 6,8 m, trụ 1 m (Wikipedia tiếng Việt) và tỉ lệ đo trên ảnh Léon Busy 1915. Một nguồn khác ghi trụ 0,85 m.', guess: 'Khoảng cách giữa các lớp sân được rút ngắn; hoa văn phù điêu, bên trong các nhà và Văn Miếu Môn phỏng theo ảnh.' },
  'my-son': { level: 3, date: '2026-12-31', origins: ['scan', 'photogrammetry', 'artistic'], basis: 'Tháp G4 là bản quét năm 2019, một pho tượng dựng từ 8 ảnh chụp năm 2018. Dáng thân và tầng trên của tháp C1 đo trên ảnh.', guess: 'Kích thước các tháp nhóm B, C, D và vị trí gạch sứt là phỏng dựng; đồi quanh thung lũng thấp hơn núi thật.' },
  'thac-ban-gioc': { level: 2, date: '2026-12-31', origins: ['artistic'], basis: 'Ba tầng, hai nhánh thác Chính và thác Phụ, vách phủ cây theo ảnh chụp.', guess: 'Các nguồn ghi chiều cao từ 30 m tới 60 m, chưa thống nhất; cảnh dùng chừng 30 m. Vị trí từng dòng nước là phỏng dựng.' },
};
/** Đợt đối chiếu ảnh cho mọi nơi tìm được ảnh. */
const COMPARED = '2026-12-30';

export interface Fidelity {
  tier: Tier; level: Level; origins: Origin[]; confidence: Confidence;
  /** Ảnh tham khảo có giấy phép mở, dẫn lại được. */ images: PastPhoto[];
  /** Đã so với ảnh chụp trên mạng; ảnh đó không được lưu hay phát lại. */ compared: boolean;
  sources: number; reviewed: string | null; basis?: string; guess?: string;
}
export function fidelityOf(id: string): Fidelity {
  const m = metaOf(id), r = REVIEWED[id], cls = m.recon.class, co = cls !== 4, ok = m.status !== 'review';
  const tier: Tier = ICON.has(id) ? 'S' : !co || !ok ? 'C' : (isWorld(id) || isNational(id)) && m.milestones >= 3 ? 'A' : 'B';
  return { tier, level: r?.level ?? (co ? 2 : 1), origins: r?.origins ?? (cls === 1 ? ['scan', 'artistic'] : ['artistic']), confidence: ok ? 'medium' : 'low', images: pastOf(id), compared: co, sources: m.sources, reviewed: r?.date ?? (co ? COMPARED : null), ...(r ? { basis: r.basis, guess: r.guess } : {}) };
}
export const REVIEWED_IDS = Object.keys(REVIEWED);
