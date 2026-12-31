/** Ảnh tư liệu xưa có giấy phép mở để so sánh với cảnh dựng. Tệp nằm ở `public/data/xua`; `file` trống nghĩa là chỉ dẫn liên kết tới trang gốc. */
export interface PastPhoto { site: string; file: string; caption: string; date: string; author: string; licence: string; url: string }
export const PAST: readonly PastPhoto[] = [
  { site: 'van-mieu', file: 'van-mieu-busy.jpg', caption: 'Khuê Văn Các lúc hoàng hôn, hai bên lối đi trồng ngô. Ảnh màu autochrome', date: 'tháng 7 – 8/1915', author: 'Léon Busy, Musée Albert-Kahn', licence: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Soleil_couchant_sur_le_Khue-van-cac_%28%22_Kiosque_de_la_Litt%C3%A9rature_%22%29%2C_vu_de_la_deuxi%C3%A8me_cour_du_Van-mieu_-_A6604.jpg' },
  { site: 'van-mieu', file: '', caption: 'Mặt trước Văn Miếu trên bưu ảnh', date: 'cuối thế kỷ XIX – đầu thế kỷ XX', author: 'Pierre Dieulefils', licence: 'phạm vi công cộng', url: 'https://commons.wikimedia.org/wiki/File:Hano%C3%AF_-_Pagode_de_la_litt%C3%A9rature_-_Route_de_Sinh-Thu.jpg' },
  { site: 'buu-dien-thanh-pho', file: '', caption: 'Bưu điện Sài Gòn vài năm sau khi khánh thành', date: '1895', author: 'André Salles, Gallica', licence: 'phạm vi công cộng', url: 'https://commons.wikimedia.org/wiki/File:Cochinchine_Sa%C3%AFgon_La_poste_-_%28...%29Salles_Andr%C3%A9_btv1b530132026.jpg' },
  { site: 'buu-dien-thanh-pho', file: '', caption: 'Bưu điện Sài Gòn trên phim kính', date: '1920 – 1929', author: 'Musée du quai Branly', licence: 'phạm vi công cộng', url: 'https://commons.wikimedia.org/wiki/File:Postes_et_T%C3%A9l%C3%A9graphe%2C_Sa%C3%AFgon_%28PV0028685%29.jpg' },
  { site: 'ngo-mon', file: '', caption: 'Kỳ đài Huế, đối diện Ngọ Môn, còn dấu đạn sau Tết Mậu Thân', date: '1969', author: 'Lưu trữ Thuỷ quân lục chiến Hoa Kỳ', licence: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Flag_Tower_of_Vietnam%2C_1969_%2816402194756%29.jpg' },
];
export const pastOf = (site: string) => PAST.filter((p) => p.site === site);
