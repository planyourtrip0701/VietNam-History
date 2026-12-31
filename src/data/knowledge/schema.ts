/** Lược đồ dữ liệu lịch sử dùng chung. Mọi nội dung đều trỏ về `Source` và mang một `DataStatus`. */

/**
 * Mức tin cậy của nội dung.
 * - `verified`: mốc chính đã tìm thấy nguyên văn trong ít nhất hai nguồn, trong đó có nguồn của cơ quan quản lý di sản, bảo tàng, lưu trữ.
 * - `partial`: đã tìm thấy mốc chính trong ít nhất một nguồn.
 * - `review`: chưa có nguồn, hoặc nguồn chưa mở kiểm tra được.
 * Trạng thái của sự kiện, nhân vật, hiện vật do `scripts/check_sources.ts` tính ra, không điền tay.
 */
export type DataStatus = 'verified' | 'partial' | 'review';
export const STATUS_LABEL: Record<DataStatus, string> = {
  verified: 'Đã kiểm chứng',
  partial: 'Đã đối chiếu một phần',
  review: 'Cần xem xét thêm',
};
export const STATUS_NOTE: Record<DataStatus, string> = {
  verified: 'Mốc chính có trong ít nhất hai nguồn, gồm nguồn của bảo tàng, lưu trữ hoặc cơ quan quản lý di sản.',
  partial: 'Mốc chính có trong ít nhất một nguồn. Phần diễn giải chưa được nhà chuyên môn thẩm định.',
  review: 'Chưa có nguồn đủ chắc. Xem như thông tin tham khảo.',
};

export type SourceType = 'heritage-authority' | 'museum' | 'archive' | 'government' | 'press' | 'encyclopedia';
export const SOURCE_TYPE_LABEL: Record<SourceType, string> = {
  'heritage-authority': 'Cơ quan quản lý di sản', museum: 'Bảo tàng, khu di tích', archive: 'Lưu trữ',
  government: 'Cơ quan nhà nước', press: 'Báo chí', encyclopedia: 'Bách khoa mở',
};
/** Loại nguồn được tính là nguồn chính thức khi xét `verified`. */
export const OFFICIAL: ReadonlySet<SourceType> = new Set(['heritage-authority', 'museum', 'archive', 'government']);

export interface Source {
  id: string; title: string; publisher: string; url: string; type: SourceType;
  /** Ngày phát hành nếu trang có ghi. */
  published?: string;
  licence?: string;
}
/** Trích dẫn: nguồn nào, và những chuỗi phải có mặt trong nguồn để coi là khớp. */
export interface Citation { source: string; find: string[] }

export interface HistoricalPeriod { id: string; name: string; from: number; to: number; label: string; summary: string }
export interface Dynasty { id: string; name: string; from: number; to: number; capital: string; site?: string; note?: string }

export interface HistoricalEvent {
  id: string; name: string;
  /** Thời điểm hiển thị, ví dụ "7/5/1954". */
  date: string;
  /** Năm để sắp xếp, âm là trước Công nguyên. */
  year: number;
  themes: Theme[]; summary: string; context: string; course: string; result: string; meaning: string;
  figures: string[]; sites: string[]; citations: Citation[];
  /** Chỗ các nguồn còn khác nhau. */
  disputed?: string;
}
export type Theme = 'khao-co' | 'dong-son' | 'dung-nuoc' | 'chong-ngoai-xam' | 'trieu-dai' | 'van-hoa' | 'champa-phu-nam' | 'yeu-nuoc' | 'cach-mang' | 'khang-chien' | 'thong-nhat' | 'hien-dai';
export const THEME_LABEL: Record<Theme, string> = {
  'khao-co': 'Khảo cổ', 'dong-son': 'Văn hoá Đông Sơn', 'dung-nuoc': 'Dựng nước', 'chong-ngoai-xam': 'Chống ngoại xâm', 'trieu-dai': 'Triều đại',
  'van-hoa': 'Văn hoá, giáo dục', 'champa-phu-nam': 'Champa, Phù Nam', 'yeu-nuoc': 'Phong trào yêu nước', 'cach-mang': 'Cách mạng tháng Tám', 'khang-chien': 'Kháng chiến 1945–1975',
  'thong-nhat': 'Thống nhất đất nước', 'hien-dai': 'Việt Nam hiện đại',
};

export interface HistoricalFigure {
  id: string; name: string; alias?: string; life: string; born?: number; died?: number;
  role: string; bio: string; events: string[]; sites: string[]; citations: Citation[];
  /** Nhân vật truyền thuyết hoặc tiểu sử còn nhiều chỗ chưa rõ. */
  legendary?: string;
}

export type ArtifactModel = { kind: 'scan'; id: string } | null;
export interface Artifact {
  id: string; name: string; date: string; origin: string; keeper: string; description: string; value: string;
  /** Quyết định công nhận bảo vật quốc gia. */
  treasure?: { decision: string; date: string };
  site?: string; model: ArtifactModel; citations: Citation[];
}

export interface HeritageAsset { id: string; path: string; author: string; title: string; url: string; licence: string; changes: string }

/** Cách dựng mô hình 3D của một địa điểm. */
export type ReconstructionClass = 1 | 2 | 3 | 4;
export const RECON_LABEL: Record<ReconstructionClass, string> = {
  1: 'Có phần quét từ hiện vật thật', 2: 'Dựng theo bản vẽ, tư liệu đo đạc', 3: 'Dựng theo ảnh chụp và mô tả', 4: 'Mô hình minh hoạ, nhiều phần ước lượng',
};
export const RECON_NOTE: Record<ReconstructionClass, string> = {
  1: 'Một phần cảnh là bản quét photogrammetry. Các công trình khác trong cảnh vẫn là bản dựng.',
  2: 'Kích thước chính lấy từ bản vẽ hoặc số đo đã công bố.',
  3: 'Hình dáng chung đã so với ảnh chụp hoặc mô tả kiến trúc. Kích thước, hoa văn và khoảng cách là ước lượng.',
  4: 'Chưa có ảnh hoặc bản vẽ đủ rõ để so. Dựng theo kiểu công trình cùng loại, không dùng làm tư liệu.',
};
export interface ReconstructionMetadata {
  class: ReconstructionClass;
  /** Mặt bằng nhà, đường quanh di tích lấy từ OpenStreetMap. */
  footprint: boolean; terrain: boolean; scans: string[];
}

/** Hồ sơ của một địa điểm, sinh tự động bởi `scripts/build_inventory.ts`. */
export interface HistoricalSite {
  id: string; status: DataStatus; periods: string[]; firstYear: number | null; milestones: number; sources: number;
  /** Danh hiệu có trong danh mục của Cục Di sản văn hoá hoặc UNESCO. */
  national?: { name: string; decision: string; date: string }; world?: { name: string; url: string };
  recon: ReconstructionMetadata; approxLocation: boolean;
}

export type TourTask = { kind: 'spots'; count: number } | { kind: 'timeline' } | { kind: 'quiz'; quiz: string };
export interface TourStop { site: string; story: string; task: TourTask }
export interface Tour { id: string; name: string; goal: string; minutes: number; intro: string; recap: string; stops: TourStop[] }

export type Quiz =
  | { id: string; kind: 'choice'; q: string; options: string[]; answer: number; explain: string; ref: string }
  | { id: string; kind: 'truefalse'; q: string; answer: boolean; explain: string; ref: string }
  | { id: string; kind: 'order'; q: string; items: string[]; explain: string; ref: string }
  | { id: string; kind: 'match'; q: string; pairs: [string, string][]; explain: string; ref: string }
  | { id: string; kind: 'landmark'; q: string; site: string; options: string[]; explain: string; ref: string }
  | { id: string; kind: 'architecture'; q: string; options: string[]; answer: number; explain: string; ref: string };
export const QUIZ_LABEL: Record<Quiz['kind'], string> = {
  choice: 'Trắc nghiệm', truefalse: 'Đúng hay sai', order: 'Sắp xếp sự kiện', match: 'Ghép nhân vật và sự kiện', landmark: 'Nhận diện địa danh', architecture: 'Kiến trúc',
};
