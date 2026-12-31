import type { Kit, Plant } from './kit.ts';

/**
 * Chín môi trường thực vật. Mỗi địa điểm được xếp vào một môi trường từ dữ liệu của chính cảnh (nước, loại đất, độ cao, loại di tích)
 * và một số ít nơi được ghi tay vì dữ liệu cảnh không nói hết. Đây là phân loại sinh cảnh, KHÔNG phải định danh loài:
 * các "dáng cây" bên dưới chỉ tả hình tán, không gán tên cây cho nơi nào chưa có căn cứ.
 */
export type MoiTruong = 'rung-nhiet-doi' | 'rung-nui' | 'dong-bang' | 'ven-song' | 'ven-bien' | 'da' | 'do-thi' | 'khuon-vien' | 'kho-han';
/** Dáng tán của cây lá rộng không rõ loài. */
export type Dang = 'cao' | 'tang' | 'nui' | 'tan' | 'cothu' | 'pho' | 'xoe' | 'gio' | 'thua' | /** chỉ có tán, gắn trên cây đại thụ dựng riêng */ 'dam';
export type DangBui = 'vom' | 'canh' | 'quyet' | 'gai';
export interface Canh {
  ten: string;
  /** Tỉ lệ các dáng cây lá rộng. */
  dang: [Dang, number][]; bui: [DangBui, number][];
  /** Hệ số cỡ cây, mật độ cây rải thêm, phần cây thấp trong lùm. */
  cao: number; day: number; thap: number;
  /** Màu nhân lên lá (đỏ, lục, lam) và biên độ đổi màu giữa các cây. */
  mau: [number, number, number]; lech: number;
  /** Cỏ: độ cao, tỉ lệ chỗ có cỏ, độ ngả vàng, mật độ dương xỉ dưới tán. */
  co: { cao: number; phu: number; vang: number; quyet: number };
  /** Rêu bám gốc cây, 0 tới 1. */
  reu: number;
}
export const CANH: Record<MoiTruong, Canh> = {
  'rung-nhiet-doi': { ten: 'Rừng nhiệt đới', dang: [['cao', 0.42], ['tang', 0.4], ['cothu', 0.18]], bui: [['quyet', 0.4], ['canh', 0.35], ['vom', 0.25]], cao: 1.12, day: 1.25, thap: 0.5, mau: [0.86, 0.95, 0.84], lech: 0.3, co: { cao: 1, phu: 0.8, vang: 0, quyet: 1 }, reu: 0.7 },
  'rung-nui': { ten: 'Rừng núi', dang: [['nui', 0.5], ['tang', 0.28], ['cao', 0.22]], bui: [['quyet', 0.4], ['canh', 0.4], ['vom', 0.2]], cao: 0.95, day: 1.1, thap: 0.52, mau: [0.88, 0.94, 0.92], lech: 0.28, co: { cao: 1.05, phu: 0.9, vang: 0.1, quyet: 0.75 }, reu: 0.85 },
  'dong-bang': { ten: 'Đồng bằng', dang: [['tan', 0.5], ['tang', 0.3], ['cothu', 0.2]], bui: [['vom', 0.55], ['canh', 0.45]], cao: 1, day: 0.8, thap: 0.42, mau: [1, 1, 0.92], lech: 0.24, co: { cao: 1, phu: 1, vang: 0.1, quyet: 0 }, reu: 0.2 },
  'ven-song': { ten: 'Ven sông, đất ngập nước', dang: [['tan', 0.4], ['gio', 0.28], ['tang', 0.32]], bui: [['canh', 0.5], ['vom', 0.35], ['quyet', 0.15]], cao: 0.95, day: 0.9, thap: 0.5, mau: [0.96, 1.04, 0.9], lech: 0.22, co: { cao: 1.25, phu: 1, vang: 0, quyet: 0.25 }, reu: 0.4 },
  'ven-bien': { ten: 'Ven biển, đảo', dang: [['xoe', 0.4], ['gio', 0.4], ['tan', 0.2]], bui: [['gai', 0.35], ['vom', 0.45], ['canh', 0.2]], cao: 0.82, day: 0.72, thap: 0.55, mau: [1.02, 1, 0.94], lech: 0.2, co: { cao: 0.75, phu: 0.75, vang: 0.18, quyet: 0 }, reu: 0 },
  da: { ten: 'Địa hình đá', dang: [['nui', 0.42], ['gio', 0.28], ['thua', 0.3]], bui: [['canh', 0.45], ['gai', 0.3], ['quyet', 0.25]], cao: 0.68, day: 0.8, thap: 0.66, mau: [0.95, 0.97, 0.9], lech: 0.26, co: { cao: 0.85, phu: 0.7, vang: 0.15, quyet: 0.2 }, reu: 0.4 },
  'do-thi': { ten: 'Khu di tích đô thị', dang: [['pho', 0.5], ['tan', 0.35], ['cothu', 0.15]], bui: [['vom', 0.9], ['canh', 0.1]], cao: 1, day: 0.6, thap: 0.25, mau: [0.95, 0.97, 0.92], lech: 0.14, co: { cao: 0.4, phu: 1, vang: 0.05, quyet: 0 }, reu: 0.05 },
  'khuon-vien': { ten: 'Khuôn viên di tích được chăm sóc', dang: [['tan', 0.42], ['cothu', 0.4], ['tang', 0.18]], bui: [['vom', 0.75], ['canh', 0.25]], cao: 1, day: 0.72, thap: 0.28, mau: [0.97, 0.98, 0.92], lech: 0.18, co: { cao: 0.7, phu: 1, vang: 0.05, quyet: 0 }, reu: 0.2 },
  'kho-han': { ten: 'Vùng khô hạn, thảm thực vật thưa', dang: [['thua', 0.6], ['xoe', 0.4]], bui: [['gai', 0.75], ['vom', 0.25]], cao: 0.78, day: 0.7, thap: 0.8, mau: [1.16, 1.02, 0.86], lech: 0.26, co: { cao: 0.7, phu: 0.55, vang: 0.45, quyet: 0 }, reu: 0 },
};
/** Nơi dữ liệu cảnh không nói đủ, xếp tay theo vị trí địa lí thật. */
const TAY: Record<string, MoiTruong> = Object.fromEntries(([
  ['rung-nui', 'ta-xua y-ty langbiang hoang-su-phi deo-o-quy-ho mau-son chu-dang-ya sin-suoi-ho nga-ba-dong-duong binh-lieu pu-dao ta-van mu-cang-chai hai-van-quan hoanh-son-quan sin-ho'],
  ['da', 'trang-an tam-coc hang-mua van-long vinh-ha-long ngu-hanh-son ai-chi-lang thach-dong nguom-ngao quan-ba'],
  ['khuon-vien', 'chua-tam-chuc chua-thien-mu ngo-mon dien-thai-hoa cung-an-dinh nguc-kon-tum thanh-co-quang-tri ga-da-lat'],
  ['do-thi', 'chua-tran-quoc quang-truong-lam-vien thap-tram-huong thap-nhan thap-doi'],
  ['ven-bien', 'hon-chong nha-tu-phu-quoc mui-ne'],
  ['ven-song', 'thap-ponagar bach-dang-giang'],
  ['dong-bang', 'oc-eo dong-duong thap-duong-long thap-chot-mat thap-vinh-hung'],
  ['rung-nhiet-doi', 'my-son cat-tien ta-thiet thanh-dia-cat-tien'],
] as [MoiTruong, string][]).flatMap(([m, l]) => l.split(' ').map((id) => [id, m])));
const CHAM = ['chua', 'den', 'lang-tam', 'nha-tho'];
export function moiTruong(kit: Kit, kind = ''): MoiTruong {
  const tay = TAY[kit.id]; if (tay) return tay; const b = kit.biome, dem = (k: Plant[]) => kit.plants.filter((p) => k.includes(p.kind)).length;
  if (b === 'city') return 'do-thi'; if (b === 'dry') return 'kho-han'; if (b === 'rock') return 'da';
  if (dem(['mangrove', 'melaleuca']) > 20 || b === 'mud') return 'ven-song'; if (kit.water === 'sea' || b === 'sand') return 'ven-bien';
  let len = 0; const y0 = kit.ground(kit.start.x, kit.start.z); for (let i = 0; i < 64; i++) { const a = i * 2.4, r = 30 + (i / 64) * 105; if (kit.ground(Math.sin(a) * r, Math.cos(a) * r) - y0 > 9) len++; }
  if (CHAM.includes(kind) && len < 22) return 'khuon-vien'; if (dem(['pine']) > 40 && len > 6) return 'rung-nui'; if (len > 22) return b === 'forest' ? 'rung-nui' : 'da';
  if (b === 'forest') return 'rung-nhiet-doi'; if (kit.water !== 'none' && kind !== 'pho-lang') return 'ven-song'; if (['thanh', 'chien-tranh', 'bao-tang'].includes(kind)) return 'khuon-vien'; return 'dong-bang';
}
/** Chọn dáng theo tỉ lệ từ một số ngẫu nhiên cố định của cây. */
export const chonDang = <T extends string>(l: [T, number][], u: number): T => { let s = 0; for (const [d, w] of l) { s += w; if (u < s) return d; } return l[l.length - 1][0]; };
/** Bán kính tán ở cỡ 1, dùng khi đặt cây cạnh công trình. */
export const TAN: Record<Dang, number> = { cao: 3.6, tang: 2.5, nui: 2.8, tan: 4, cothu: 4.2, pho: 3, xoe: 4.4, gio: 3, thua: 2.6, dam: 3.4 };
