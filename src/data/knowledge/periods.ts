import type { Dynasty, HistoricalPeriod } from './schema.ts';

/**
 * Các thời kỳ nối tiếp nhau, không chồng lấn, để lọc địa điểm và chia dòng thời gian.
 * Ranh giới theo mốc chính trị thường dùng; văn hoá khảo cổ thực tế chuyển tiếp dần.
 */
export const PERIODS: HistoricalPeriod[] = [
  { id: 'tien-su', name: 'Thời tiền sử', from: -1e6, to: -700, label: 'Trước thế kỷ VII TCN', summary: 'Người xưa sống trong hang động, dùng công cụ đá, rồi biết trồng lúa, làm gốm và luyện đồng. Các văn hoá Hoà Bình, Bắc Sơn được đặt tên theo nơi tìm thấy ở Việt Nam.' },
  { id: 'van-lang-au-lac', name: 'Văn Lang, Âu Lạc', from: -700, to: -179, label: 'Thế kỷ VII TCN – 179 TCN', summary: 'Văn hoá Đông Sơn với trống đồng nở rộ ở đồng bằng sông Hồng, sông Mã, sông Cả. Đây là nền tảng vật chất của các nhà nước Văn Lang, Âu Lạc trong sử sách.' },
  { id: 'bac-thuoc', name: 'Thời Bắc thuộc', from: -179, to: 938, label: '179 TCN – 938', summary: 'Hơn một nghìn năm dưới ách đô hộ phương Bắc, xen giữa là các cuộc khởi nghĩa giành quyền tự chủ. Cùng thời, Phù Nam và Champa hình thành ở phía nam.' },
  { id: 'ngo-dinh-tien-le', name: 'Ngô, Đinh, Tiền Lê', from: 938, to: 1009, label: '938 – 1009', summary: 'Buổi đầu độc lập: Ngô Quyền xưng vương, Đinh Bộ Lĩnh thống nhất các sứ quân, Lê Hoàn chống Tống. Kinh đô chuyển từ Cổ Loa về Hoa Lư.' },
  { id: 'ly', name: 'Nhà Lý', from: 1009, to: 1226, label: '1009 – 1225', summary: 'Dời đô ra Thăng Long, lập Văn Miếu, Quốc Tử Giám. Phật giáo hưng thịnh với nhiều chùa tháp lớn.' },
  { id: 'tran-ho', name: 'Nhà Trần, nhà Hồ', from: 1226, to: 1407, label: '1225 – 1407', summary: 'Ba lần kháng chiến chống quân Mông – Nguyên, Thiền phái Trúc Lâm ra đời ở Yên Tử. Cuối thời kỳ, Hồ Quý Ly dời đô vào Tây Đô.' },
  { id: 'le-so-mac', name: 'Lê sơ, nhà Mạc', from: 1407, to: 1592, label: '1407 – 1592', summary: 'Khởi nghĩa Lam Sơn chấm dứt ách đô hộ của nhà Minh. Triều Lê sơ phát triển thi cử, luật pháp; sau đó là cục diện Nam – Bắc triều.' },
  { id: 'trinh-nguyen-tay-son', name: 'Trịnh – Nguyễn, Tây Sơn', from: 1592, to: 1802, label: '1592 – 1802', summary: 'Đất nước chia thành Đàng Ngoài và Đàng Trong, các thương cảng như Phố Hiến, Hội An sầm uất. Phong trào Tây Sơn lật đổ cả hai bên và đánh bại quân Xiêm, quân Thanh.' },
  { id: 'nguyen', name: 'Nhà Nguyễn độc lập', from: 1802, to: 1858, label: '1802 – 1858', summary: 'Gia Long lên ngôi, kinh đô đặt ở Huế. Nhiều thành luỹ, cung điện, lăng tẩm được xây trong nửa đầu thế kỷ XIX.' },
  { id: 'phap-thuoc', name: 'Thời Pháp thuộc', from: 1858, to: 1945, label: '1858 – 1945', summary: 'Pháp đánh chiếm rồi đặt ách cai trị. Các phong trào Cần Vương, Đông Du, Duy Tân và phong trào cách mạng nối tiếp nhau cho tới Cách mạng tháng Tám.' },
  { id: 'chong-phap', name: 'Kháng chiến chống Pháp', from: 1945, to: 1954.6, label: '1945 – 1954', summary: 'Từ Tuyên ngôn Độc lập, toàn quốc kháng chiến tới chiến thắng Điện Biên Phủ và Hiệp định Genève.' },
  { id: 'chong-my', name: 'Kháng chiến chống Mỹ', from: 1954.6, to: 1975.4, label: '1954 – 1975', summary: 'Đất nước bị chia cắt ở vĩ tuyến 17. Chiến tranh kết thúc ngày 30/4/1975, mở đường cho thống nhất.' },
  { id: 'hien-dai', name: 'Từ thống nhất đến nay', from: 1975.4, to: 9999, label: 'Từ 1975', summary: 'Thống nhất về mặt nhà nước, Đổi mới, hội nhập và gìn giữ di sản.' },
];
export const periodById = (id: string) => PERIODS.find((p) => p.id === id);
export const periodOf = (year: number) => PERIODS.find((p) => year >= p.from && year < p.to) ?? PERIODS[PERIODS.length - 1];

/** Niên đại các triều đại theo cách tính phổ biến trong sử học Việt Nam. */
export const DYNASTIES: Dynasty[] = [
  { id: 'ngo', name: 'Nhà Ngô', from: 939, to: 965, capital: 'Cổ Loa', site: 'co-loa' },
  { id: 'dinh', name: 'Nhà Đinh', from: 968, to: 980, capital: 'Hoa Lư', site: 'hoa-lu' },
  { id: 'tien-le', name: 'Nhà Tiền Lê', from: 980, to: 1009, capital: 'Hoa Lư', site: 'hoa-lu' },
  { id: 'ly', name: 'Nhà Lý', from: 1009, to: 1225, capital: 'Thăng Long', site: 'hoang-thanh' },
  { id: 'tran', name: 'Nhà Trần', from: 1225, to: 1400, capital: 'Thăng Long', site: 'hoang-thanh' },
  { id: 'ho', name: 'Nhà Hồ', from: 1400, to: 1407, capital: 'Tây Đô', site: 'thanh-nha-ho' },
  { id: 'le-so', name: 'Nhà Lê sơ', from: 1428, to: 1527, capital: 'Đông Kinh (Thăng Long)', site: 'hoang-thanh' },
  { id: 'mac', name: 'Nhà Mạc', from: 1527, to: 1592, capital: 'Thăng Long', site: 'nha-mac-duong-kinh', note: 'Sau 1592 còn giữ Cao Bằng tới 1677.' },
  { id: 'le-trung-hung', name: 'Nhà Lê trung hưng', from: 1533, to: 1789, capital: 'Thăng Long', site: 'hoang-thanh', note: 'Quyền lực thực tế thuộc chúa Trịnh ở Đàng Ngoài, chúa Nguyễn ở Đàng Trong.' },
  { id: 'tay-son', name: 'Nhà Tây Sơn', from: 1778, to: 1802, capital: 'Quy Nhơn, Phú Xuân', site: 'bao-tang-quang-trung' },
  { id: 'nguyen', name: 'Nhà Nguyễn', from: 1802, to: 1945, capital: 'Huế', site: 'ngo-mon' },
];
