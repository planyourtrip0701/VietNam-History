import type { Kit } from '../kit/kit.ts';
export type Kind = 'thien-nhien' | 'bien-dao' | 'chua' | 'den' | 'lang-tam' | 'thap-cham' | 'thanh' | 'chien-tranh' | 'nha-tho' | 'pho-lang' | 'cong-trinh' | 'cau';
export const KINDS: Record<Kind, string> = { 'thien-nhien': 'Thiên nhiên', 'bien-dao': 'Biển đảo', chua: 'Chùa, thiền viện', den: 'Đền, đình, miếu', 'lang-tam': 'Lăng mộ, tưởng niệm', 'thap-cham': 'Tháp Chăm', thanh: 'Thành, cung điện', 'chien-tranh': 'Di tích kháng chiến', 'nha-tho': 'Nhà thờ, thánh thất', 'pho-lang': 'Phố cổ, làng bản', 'cong-trinh': 'Công trình', cau: 'Cầu' };
export interface Site {
  id: string; name: string; prov: string; lat: number; lon: number; kind: Kind; era: string; intro: string; outfit: string;
  /** Thuộc di sản thế giới UNESCO. */
  unesco?: boolean; alias?: string;
  build: (k: Kit) => void;
}
type Args = [id: string, name: string, lat: number, lon: number, kind: Kind, era: string, outfit: string, intro: string, build: (k: Kit) => void, extra?: Partial<Site>];
export const region = (prov: string, list: Args[]): Site[] => list.map(([id, name, lat, lon, kind, era, outfit, intro, build, extra]) => ({ id, name, prov, lat, lon, kind, era, outfit, intro, build, ...extra }));
