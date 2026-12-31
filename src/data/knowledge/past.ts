/** Ảnh tư liệu xưa có giấy phép mở, đặt cạnh cảnh dựng để so sánh. Tệp nằm ở `public/data/xua`. */
export interface PastPhoto { site: string; file: string; caption: string; date: string; author: string; licence: string; url: string }
export const PAST: PastPhoto[] = [];
export const pastOf = (site: string) => PAST.filter((p) => p.site === site);
