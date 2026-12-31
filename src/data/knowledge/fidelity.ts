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
  'thap-ponagar': { level: 2, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Tháp chính cao khoảng 23 m (nguồn khác ghi 25 m). Dáng thân, trụ ốp, cửa giả mũi lao, tiền sảnh và mái ba tháp so với ảnh chụp.', guess: 'Bề ngang và phần chia tầng ước theo ảnh; phù điêu và hoa văn chỉ gợi hình.' },
  'thap-po-klong-garai': { level: 2, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Chiều cao ba tháp 20,5 m, 9,31 m và 8,56 m theo nguồn công bố. Tháp góc phình to và mái yên của tháp Lửa so với ảnh chụp.', guess: 'Bề ngang ước theo ảnh; tượng và phù điêu trên cửa chỉ gợi hình.' },
  'thap-po-sah-inu': { level: 2, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Tháp chính cao 15 m (nguồn khác ghi 16 m), tháp nhỏ khoảng 5 m. Thân thấp rộng và cửa giả nhô giữa so với ảnh chụp.', guess: 'Tháp thứ hai không có số đo; hoa văn vòm cửa giản lược.' },
  'thap-doi': { level: 2, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Hai tháp cao 20 m và 18 m theo VnExpress; nguồn khác ghi 25 m và 23 m. Chân ốp đá, mái khum nhiều băng và đỉnh đã mất so với ảnh chụp.', guess: 'Bề ngang ước theo ảnh; tượng góc mái không dựng.' },
  'thap-banh-it': { level: 2, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Tháp cổng 13 m, tháp chính 22 m; có nguồn ghi gần 30 m. Tiền sảnh lớn, mái hẹp cao và tháp yên ngựa so với ảnh chụp.', guess: 'Bề ngang bốn tháp và khoảng cách giữa chúng là phỏng dựng.' },
  'thap-duong-long': { level: 2, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Tháp giữa 39 m, tháp bên 32 m. Thân bẻ góc, mái búp nhiều tầng ốp đá xám so với ảnh chụp.', guess: 'Bề ngang ước theo ảnh; đá chạm ở góc chỉ gợi hình.' },
  'thap-nhan': { level: 1, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Cao 23,5 m, cạnh chân 10 m, bốn tầng theo nguồn công bố.', guess: 'Chưa có ảnh rõ của tháp này để so; cách chia tầng và trang trí suy từ tháp Chăm cùng vùng.' },
  'thap-po-rome': { level: 1, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Dựng cao 16,5 m, ba tầng, hai cột ốp ở góc và đỉnh đá bốn mặt cong theo mô tả.', guess: 'Các nguồn mâu thuẫn: 16,5 m và 8 m. Chưa có ảnh rõ để so.' },
  'thap-hoa-lai': { level: 1, date: '2026-12-31', origins: ['artistic'], basis: 'Ba tháp, tháp giữa bị phá lấy gạch cuối thế kỷ 19; tháp Nam lớn hơn, cửa giả rộng, không có người trong hốc, theo mô tả.', guess: 'Không tìm được chiều cao hay bề ngang công bố; toàn bộ kích thước là phỏng dựng. Chưa có ảnh rõ để so.' },
  'dong-duong': { level: 1, date: '2026-12-31', origins: ['artistic'], basis: 'Phần còn đứng là mảng tường tháp Sáng có khung thép chống, theo ảnh báo chí và mô tả.', guess: 'Chiều cao mảng tường và chỗ sứt là phỏng dựng.' },
  'thap-chot-mat': { level: 2, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Không phải tháp Chăm, thuộc thời hậu Óc Eo. Cạnh 5 m, cao trên 10 m, gạch và đá phiến, ba cửa giả, mất đỉnh.', guess: 'Hoa văn trên cửa giả giản lược; phần chia tầng ước theo ảnh.' },
  'thap-vinh-hung': { level: 2, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Không phải tháp Chăm, thuộc văn hoá Óc Eo. Bệ khoảng 9,4 m, thân 5,6 × 6,9 m, cao 8,2 m.', guess: 'Nguồn khác ghi cao khoảng 10 m; bệ trong cảnh chỉ gần đúng, vị trí gạch sứt là phỏng dựng.' },
  'thanh-dia-cat-tien': { level: 1, date: '2026-12-31', origins: ['historical', 'artistic'], basis: 'Chủ nhân di tích còn được tranh luận, chưa nên gọi là tháp Chăm. Linga cao 2,1 m, yoni 2,26 m, gò chính 12 × 12 m, tường còn cao 2 tới 2,5 m theo báo chí.', guess: 'Mặt bằng các gò phụ, khung cửa đá, đường kính linga và cách xếp phế tích là phỏng dựng.' },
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
  return { tier, level: r?.level ?? (co ? 2 : 1), origins: r?.origins ?? (cls === 1 ? ['scan', 'artistic'] : ['artistic']), confidence: ok ? 'medium' : 'low', images: pastOf(id), compared: r ? r.level > 1 : co, sources: m.sources, reviewed: r ? (r.level > 1 ? r.date : null) : co ? COMPARED : null, ...(r ? { basis: r.basis, guess: r.guess } : {}) };
}
export const REVIEWED_IDS = Object.keys(REVIEWED);
