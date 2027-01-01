import type { ClaimLevel, SceneMatch, SiteClaim } from './schema.ts';

/** [mã, hạng mục, khẳng định, mức, cảnh, [[nguồn, chuỗi phải có trên trang]…], ghi chú] */
type Row = [id: string, part: string, claim: string, level: ClaimLevel, scene: SceneMatch, cites: [string, ...string[]][], note?: string];
const DATA: Record<string, { asset: string; rows: Row[] }> = {
  'van-mieu': { asset: 'src/kit/hanoi.ts', rows: [
    ['khue-van-1805', 'Khuê Văn Các', 'Dựng năm 1805, tầng dưới là bốn trụ gạch để trống bốn bề, tầng trên bằng gỗ hai lớp mái.', 'supported', 'khop', [['vm-khue-van', 'Năm 1805', '4 trụ gạch', 'kiến trúc gỗ có 2 tầng mái']]],
    ['khue-van-cua', 'Khuê Văn Các', 'Bốn cửa sổ tròn có thanh gỗ con tiện toả ra; mái lợp ngói ống; lan can con tiện.', 'supported', 'khop', [['vm-khue-van', '4 cửa sổ tròn', 'mái lợp ngói ống', 'lan can con tiện']]],
    ['khue-van-so-do', 'Khuê Văn Các', 'Cạnh nền 6,8 m, trụ 1 m.', 'conflicted', 'khop', [['wiki:Văn Miếu – Quốc Tử Giám', '6,8']], 'Một nguồn khác ghi trụ 0,85 m. Trang của Trung tâm Văn Miếu không ghi số đo.'],
    ['dai-trung', 'Đại Trung Môn', 'Cổng gỗ ba gian, không có cửa; mái ngói mũi hài, trên nóc có đôi cá chép chầu bình móc khảm sành sứ.', 'supported', 'rut-gon', [['vm-dai-trung', 'gỗ 3 gian', 'ngói mũi hài', 'hai con cá chép chầu bình móc']], 'Nóc đã có cá chép và bình; cỡ cá ước theo ảnh. Ngói trong cảnh chưa tách riêng hình mũi hài.'],
    ['dai-thanh-mon', 'Đại Thành Môn', 'Ba gian, hàng cột giữa đỡ xà nóc, cả ba gian lắp cửa gỗ hai cánh sơn son vẽ rồng mây.', 'supported', 'khop', [['vm-dai-thanh-mon', 'ba gian', 'một hàng cột giữa', 'hai cánh sơn son']], 'Hình rồng mây trên cánh là phỏng dựng, chưa có bản vẽ hoa văn gốc.'],
    ['bai-duong', 'Bái Đường', 'Chín gian không có cửa, 40 cột gỗ lim, vì chồng rường, hai đầu bít, mái ngói mũi hài, nóc đắp lưỡng long chầu nhật nguyệt.', 'supported', 'rut-gon', [['vm-bai-duong', '9 gian không có cửa', '40 cột', 'lưỡng long chầu']], 'Đủ 40 cột. Ngói trong cảnh chưa tách riêng hình mũi hài.'],
    ['bai-duong-do-tho', 'Bái Đường', 'Gian giữa có hương án, đôi hạc đồng trên lưng rùa, hoành phi “Vạn thế sư biểu”; phía đông treo chuông Bích Ung.', 'supported', 'khop', [['vm-bai-duong', 'đôi chim hạc', 'Vạn thế sư biểu', 'chuông Bích Ung']], 'Cỡ chuông Bích Ung trong cảnh là ước lượng.'],
    ['cong-van-mieu', 'Văn Miếu Môn', 'Hai tầng, ba cửa, tám mái; xây đầu thế kỷ XX; cánh cửa gỗ lim chạm rồng chầu mặt nguyệt.', 'supported', 'khop', [['vm-cong', 'cao 2 tầng, 3 cửa và có 8 mái', 'đầu thế kỷ XX']], 'Hoa văn rồng trên cánh cửa là phỏng dựng.'],
    ['cong-chuong', 'Văn Miếu Môn', 'Tầng trên treo chuông cao 2,1 m, đường kính 0,99 m, đúc năm 2000.', 'supported', 'khop', [['vm-cong', '2100 mm', '990 mm']]],
    ['gieng', 'Giếng Thiên Quang', 'Móng xây gạch vồ, tường lan can quanh giếng xây gạch.', 'supported', 'khop', [['tt-gieng', 'gạch vồ', 'tường lan can bao quanh giếng']], 'Nguồn báo chí dẫn hồ sơ tu sửa.'],
    ['thai-hoc', 'Khu Thái Học', 'Dựng mới 1999–2000. Hậu đường hai tầng: dưới thờ Chu Văn An, trên thờ Lý Thánh Tông, Lý Nhân Tông, Lê Thánh Tông.', 'supported', 'rut-gon', [['vm-thai-hoc', 'năm 1999', 'năm 2000', 'Nhà Hậu Đường gồm hai tầng', 'Chu Văn An', 'Lý Nhân Tông']], 'Tầng hai trong cảnh chưa vào được.'],
    ['khoang-san', 'Các lớp sân', 'Khoảng cách giữa các lớp sân ngắn hơn thật.', 'approximated', 'rut-gon', [], 'Rút ngắn để vừa vùng đi bộ.'],
  ] },
  'my-son': { asset: 'src/kit/thap-cham.ts', rows: [
    ['vat-lieu', 'Các tháp', 'Xây bằng gạch nung, có trụ đá và phù điêu sa thạch.', 'supported', 'khop', [['unesco-my-son', 'fired brick with stone pillars', 'sandstone bas-reliefs']]],
    ['so-thap', 'Toàn khu', 'Tám nhóm với 71 công trình còn đứng.', 'supported', 'rut-gon', [['unesco-my-son', 'Eight groups of 71 standing monuments']], 'Cảnh chỉ dựng nhóm B, C, D, nền A và tháp G4.'],
    ['b1-da', 'Đền B1', 'Ngôi đền Chăm duy nhất làm toàn bằng đá, nay chỉ còn nền và chân.', 'supported', 'khop', [['sac-my-son-b1', 'entirely built in stone'], ['bm-my-son', 'hiện chỉ còn móng']], 'Chiều cao ban đầu trên 30 m chỉ có ở nguồn bậc 3.'],
    ['a1', 'Tháp A1', 'Trước khi bị bom phá, tháp cao 24 m, cạnh 10 m, hai cửa đông và tây.', 'supported', 'khop', [['bm-my-son', 'tháp A1 cao 24m', 'mỗi cạnh 10m']], 'Trang dẫn lại Henri Parmentier; chưa mở được bản gốc. Cảnh dựng nền đổ nát hiện nay.'],
    ['b5-c1-do', 'Tháp B5, C1', 'Chưa tìm được chiều cao và bề ngang công bố.', 'unknown', 'rut-gon', [], 'Đã tìm trên UNESCO, trung tâm SAC, trang Đại học Xây dựng và báo chí. Cần bản vẽ của Parmentier hoặc hồ sơ của ban quản lý.'],
    ['c1-phong-cach', 'Tháp C1', 'Thuộc phong cách Mỹ Sơn A1.', 'supported', 'khop', [['bm-my-son', 'B5, B6, B7, B9, C1']]],
    ['thung-lung', 'Địa hình', 'Đồi quanh thung lũng thấp và gần hơn núi thật.', 'approximated', 'rut-gon', [], 'Rút gọn để vừa tầm nhìn.'],
  ] },
  'trang-an': { asset: 'src/kit/song-ho.ts', rows: [
    ['thap-da', 'Núi đá vôi', 'Khối tháp đá vôi phủ rừng, cao tới khoảng 200 m.', 'conflicted', 'rut-gon', [['unesco-trang-an', 'up to 200m high'], ['iucn-trang-an', 'up to 200m'], ['nasa-trang-an', '245 meters']], 'UNESCO và IUCN ghi 200 m, NASA ghi 245 m.'],
    ['dang-nui', 'Núi đá vôi', 'Phía đông là các tháp đứng rời, phía tây các tháp nối nhau bằng sống núi sắc.', 'supported', 'rut-gon', [['nasa-trang-an', 'fenglin karst', 'eastern side']]],
    ['rung', 'Thực vật', 'Rừng mưa nhiệt đới tự nhiên phủ núi.', 'verified', 'khop', [['unesco-trang-an', 'forest-mantled limestone'], ['iucn-trang-an', 'natural rainforest cover']], 'Nguồn không liệt kê loài, nên cây trong cảnh không gắn tên loài.'],
    ['nuoc', 'Mặt nước', 'Nước xanh lam lục, các thung nối nhau qua hang ngầm, đi bằng thuyền chèo tay.', 'supported', 'khop', [['unesco-trang-an', 'blue-green waters', 'traditional sampans rowed by local guides']]],
    ['cu-tru', 'Khảo cổ', 'Dấu vết con người liên tục hơn 30.000 năm.', 'supported', 'khop', [['unesco-trang-an', 'more than 30,000 years']]],
    ['kien-truc', 'Nhà bến, đền', 'Hình dáng nhà bến và đền trong cảnh.', 'inferred', 'rut-gon', [], 'Phỏng theo ảnh du lịch; chưa có bản vẽ.'],
  ] },
  'thac-ban-gioc': { asset: 'src/kit/song-ho.ts', rows: [
    ['cao', 'Thác chính', 'Cao hơn 30 m.', 'conflicted', 'khop', [['vt-ban-gioc', 'over 30 metres'], ['vnn-cao-bang', '35m high']], 'Cục Du lịch ghi hơn 30 m, ban quản lý công viên địa chất ghi 35 m, báo chí có chỗ ghi tới 60 m.'],
    ['tang', 'Thác chính', 'Ba tầng, nước đổ trên vách đá vôi.', 'verified', 'khop', [['vt-ban-gioc', 'three-tiered cascade', 'limestone cliffs'], ['vnn-cao-bang', 'three cascades']]],
    ['thac-phu', 'Thác phụ', 'Nhiều dòng mảnh len qua cây lá.', 'supported', 'khop', [['vt-ban-gioc', 'multi-threaded flow', 'lush foliage']]],
    ['mua', 'Dòng nước', 'Tháng 6 tới tháng 9 các dòng nhập thành một màn trắng; mùa khô nước xanh ngọc, trong.', 'supported', 'rut-gon', [['vt-ban-gioc', 'from June to September', 'crystal-clear turquoise']], 'Cảnh chỉ dựng một mức nước.'],
    ['rong', 'Toàn thác', 'Rộng khoảng 300 m.', 'approximated', 'rut-gon', [['vnn-cao-bang', 'approximately 300 wide']], 'Bài gốc thiếu đơn vị đo. Cảnh hẹp hơn thật.'],
    ['vi-tri-dong', 'Toàn thác', 'Vị trí từng dòng nước và mỏm đá.', 'inferred', 'rut-gon', [], 'Ước theo ảnh chụp, chưa có bản đo.'],
  ] },
  'son-doong': { asset: 'src/kit/hang-dong.ts', rows: [
    ['lon-nhat', 'Lòng hang', 'Đoạn hang lớn nhất thế giới được ghi nhận về đường kính và độ liên tục.', 'supported', 'khop', [['unesco-phong-nha', 'largest documented cave passage']]],
    ['do-rong', 'Lòng hang', 'Rộng tới khoảng 90 m, có chỗ cao trên 180 m.', 'supported', 'rut-gon', [['ng-son-doong', 'as wide as 300 feet', 'over 600 feet high']], 'Đổi từ 300 và 600 feet. Cảnh cao khoảng nửa thật.'],
    ['the-tich', 'Lòng hang', 'Thể tích khoảng 38,5 triệu m³.', 'supported', 'rut-gon', [['ox-son-doong', '38.5 million cubic'], ['ls-son-doong', '38.5 million cubic meters']]],
    ['ban-tay-cho', 'Bàn tay chó', 'Măng đá cao 70 tới 80 m.', 'conflicted', 'khop', [['ox-son-doong', 'about 80m tall'], ['ls-son-doong', '260 feet (80 m) high']], 'Live Science và Oxalis ghi khoảng 80 m, Wikipedia tiếng Anh ghi 70 m. Cảnh dựng 62 m.'],
    ['ho-sut', 'Hố sụt', 'Trần sập, lỗ sáng rộng ít nhất 90 m, bên dưới có rừng; nhũ rủ quanh mép.', 'supported', 'rut-gon', [['ng-son-doong', 'at least 300 feet across', 'ferns, palms, and other jungle plants']]],
    ['buc-tuong', 'Bức tường Việt Nam', 'Vách canxit phủ bùn cao khoảng 60 m.', 'conflicted', 'khop', [['ng-son-doong', '200-foot cliff']], 'National Geographic ghi 200 feet (khoảng 61 m); phần giới thiệu cũ của ứng dụng ghi 90 m, số này cũng có trên một số trang tiếng Việt.'],
    ['cua', 'Cửa hang', 'Đoàn thật phải đu dây xuống; cảnh thay bằng dốc đi bộ.', 'approximated', 'rut-gon', [], 'Đổi để đi bộ được.'],
  ] },
  // Lô mở rộng 1: sáu nơi ở Huế. Nguồn số đo là cổng Khám phá Huế (bậc 3) và bách khoa mở (bậc 4), chưa có bản vẽ của Trung tâm Bảo tồn Di tích Cố đô Huế.
  'ngo-mon': { asset: 'src/kit/hue-canh.ts', rows: [
    ['mat-bang', 'Nền đài', 'Hình chữ U, đáy dài 57,96 m, mỗi cánh dài 27,5 m, cao hơn 5 m.', 'supported', 'khop', [['wiki:Ngọ Môn (Hoàng thành Huế)', '57,96 m', '27,50 m', 'cao hơn 5 m']], 'Nguồn bậc 4, dẫn Phan Thanh Hải. Cảnh dựng 57,8 m, 27 m và 5,2 m.'],
    ['nam-cua', 'Nền đài', 'Năm lối đi: ba cửa giữa thẳng, hai cửa ngoài gấp khúc trong cánh chữ U; ba cửa giữa có xà đồng thau.', 'supported', 'khop', [['wiki:Ngọ Môn (Hoàng thành Huế)', 'năm lối đi', 'thanh đồng thau']], 'Nguồn bậc 4.'],
    ['lau', 'Lầu Ngũ Phụng', 'Chín bộ mái; chỉ toà giữa lợp ngói hoàng lưu ly, tám toà còn lại lợp thanh lưu ly.', 'supported', 'khop', [['wiki:Ngọ Môn (Hoàng thành Huế)', 'chín bộ mái', 'hoàng lưu ly', 'thanh lưu ly']], 'Nguồn bậc 4.'],
    ['cot', 'Lầu Ngũ Phụng', 'Khung gồm 100 cột gỗ lim, 48 cột xuyên hai tầng.', 'supported', 'rut-gon', [['wiki:Ngọ Môn (Hoàng thành Huế)', '100 cột gỗ lim', '48 cột']], 'Nguồn bậc 4. Cảnh đặt cột theo gian nên số cột khác.'],
    ['chuong-trong', 'Lầu Ngũ Phụng', 'Góc trái đặt chuông cao khoảng 1,8 m đúc năm 1822, góc phải đặt trống.', 'supported', 'khop', [['wiki:Ngọ Môn (Hoàng thành Huế)', 'tả chung, hữu cổ', 'cao khoảng 1,8 m']], 'Nguồn bậc 4. Giá treo, cỡ trống và hoa văn là phỏng dựng; nguồn ghi chuông là hiện vật của bảo tàng.'],
  ] },
  'dien-thai-hoa': { asset: 'src/kit/hue-canh.ts', rows: [
    ['cot', 'Khung gỗ', '80 cột gỗ lim sơn son thếp vàng vẽ rồng mây.', 'supported', 'khop', [['kph-thai-hoa', '80 columns', 'lim wood'], ['tt-thai-hoa', '80 chiếc cột bằng gỗ lim']], 'Cảnh dựng đủ 80 cột.'],
    ['dien-tich', 'Toà điện', 'Diện tích toà điện.', 'conflicted', 'rut-gon', [['kph-thai-hoa', '1,360m', '1,440 m2'], ['tt-thai-hoa', '1.440m']], 'Cùng một trang ghi cả 1.360 m² và 1.440 m²; báo Tuổi Trẻ ghi 1.440 m².'],
    ['mai', 'Mái', 'Ngói hoàng lưu ly xếp ba tầng chồng mí, cổ diêm trang trí thơ và pháp lam.', 'supported', 'khop', [['kph-thai-hoa', 'yellow-glazed tiles', 'three overlapping layers', 'adorned with poetic verses']]],
    ['di-doi', 'Vị trí', 'Dựng năm 1805, dời về chỗ hiện nay năm 1833.', 'supported', 'khop', [['kph-thai-hoa', 'February 21, 1805', 'In 1833'], ['tt-thai-hoa', 'năm 1833']]],
  ] },
  'lang-khai-dinh': { asset: 'src/kit/hue-canh.ts', rows: [
    ['khu-dat', 'Toàn khu', 'Dài khoảng 117 m, rộng 48,5 m, lên bằng 127 bậc cấp.', 'supported', 'rut-gon', [['kph-khai-dinh', '117 m', '48,5 m', '127 bậc cấp']], 'Cảnh ít bậc hơn và thoải hơn để đi bộ.'],
    ['trinh-tu', 'Trục chính', 'Từ dưới lên: cổng, sân chầu với tượng đá, Bi Đình, cung Thiên Định.', 'supported', 'khop', [['kph-khai-dinh', 'sân chầu', 'Bi Đình và cuối cùng là cung Thiên Định']]],
    ['noi-that', 'Cung Thiên Định', 'Tường, cột, trần khảm sành sứ và thuỷ tinh màu; tượng đồng đúc ở Pháp năm 1922 dưới bửu tán.', 'supported', 'rut-gon', [['kph-khai-dinh', 'sành sứ, thủy tinh màu', 'đúc tại Pháp năm 1922', 'bửu tán']], 'Hoa văn khảm trong cảnh là phỏng dựng.'],
    ['nam-xay', 'Toàn khu', 'Khởi công ngày 4/9/1920, xong năm 1931.', 'supported', 'khop', [['kph-khai-dinh', '04/09/1920', 'năm 1931']]],
  ] },
  'lang-minh-mang': { asset: 'src/kit/hue-canh.ts', rows: [
    ['truc', 'Trục thần đạo', 'Khoảng 40 công trình đăng đối trên trục dài khoảng 700 m.', 'supported', 'rut-gon', [['kph-minh-mang', '700 m', '40 công trình']], 'Cảnh rút trục còn khoảng 290 m.'],
    ['trinh-tu', 'Trục thần đạo', 'Đại Hồng Môn, sân Bái Đính có tượng đá, Bi Đình, Hiển Đức Môn, điện Sùng Ân, Minh Lâu.', 'supported', 'khop', [['kph-minh-mang', 'Đại Hồng Môn', 'Bi Đình, Hiển Đức Môn, điện Sùng Ân và Minh Lâu']]],
    ['bai-dinh', 'Sân Bái Đính', 'Sân vuông 45 × 45 m lát gạch Bát Tràng.', 'supported', 'khop', [['wiki:Lăng Minh Mạng', '45 x 45 m', 'gạch Bát Tràng']], 'Nguồn bậc 4. Cảnh dựng 44 × 44 m.'],
    ['sung-an', 'Điện Sùng Ân', 'Mặt nền 23,45 × 22,05 m, kiểu nhà kép.', 'supported', 'rut-gon', [['wiki:Lăng Minh Mạng', '23,45m x 22,05m']], 'Nguồn bậc 4. Điện trong cảnh rộng hơn và nông hơn số này.'],
    ['nam-xay', 'Toàn khu', 'Khảo sát tháng 4/1840, cơ bản xong năm 1843.', 'supported', 'khop', [['kph-minh-mang', 'Tháng 4/1840', 'năm 1843']]],
  ] },
  'lang-tu-duc': { asset: 'src/kit/hue-canh.ts', rows: [
    ['bo-cuc', 'Toàn khu', 'Hai phần trên hai trục dọc song song, hồ Lưu Khiêm làm minh đường.', 'supported', 'khop', [['kph-tu-duc', '2 trục dọc song song', 'hồ Lưu Khiêm làm yếu tố minh đường']]],
    ['bia', 'Bia Khiêm Cung Ký', 'Khắc 4.935 chữ Hán trên cả hai mặt.', 'supported', 'khop', [['kph-tu-duc', '4.935 chữ Hán']], 'Hình khối lấy từ bản quét 3D; chữ trên bia không đọc được trong cảnh.'],
    ['so-cong-trinh', 'Toàn khu', 'Gần 50 công trình đều có chữ Khiêm trong tên.', 'supported', 'rut-gon', [['kph-tu-duc', 'Gần 50 công trình']], 'Cảnh chỉ dựng các công trình chính.'],
  ] },
  'chua-thien-mu': { asset: 'src/kit/chua-nui.ts', rows: [
    ['thap', 'Tháp Phước Duyên', 'Cao 21 m, bảy tầng, xây năm 1844.', 'supported', 'khop', [['kph-thien-mu', 'cao 21m gồm 7 tầng', 'năm 1844']]],
    ['loi-len', 'Lối lên', 'Bốn trụ biểu phía trước và 19 bậc từ đường lên sân chùa.', 'supported', 'rut-gon', [['kph-thien-mu', '4 trụ biểu', '19 bậc']], 'Đủ bốn trụ biểu; lối lên trong cảnh là bậc đá theo sườn đồi, chưa đúng 19 bậc.'],
    ['tam-quan', 'Tam quan', 'Hai tầng, nằm sau tháp.', 'supported', 'khop', [['kph-thien-mu', 'Tam quan chùa được xây 2 tầng']]],
  ] },
};
export const CLAIMS: Record<string, SiteClaim[]> = Object.fromEntries(Object.entries(DATA).map(([site, { asset, rows }]) => [site, rows.map(([id, part, claim, level, scene, cites, note]): SiteClaim => ({ id, part, claim, level, scene, asset, citations: cites.map(([source, ...find]) => ({ source, find })), ...(note ? { note } : {}) }))]));
