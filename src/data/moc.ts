/**
 * Các mốc lịch sử của từng địa điểm, xếp theo thời gian.
 * Mỗi mốc: [thời điểm, sự kiện]. `nguon` là tên bài Wikipedia tiếng Việt, hoặc [tên báo, đường dẫn];
 * bỏ trống thì dùng bài trong `nguon.ts`. Nơi chưa tìm được nguồn đủ chắc thì không có mặt ở đây.
 */
export type Moc = [khi: string, viec: string];
export type NguonMoc = string | [ten: string, url: string];
export interface DiaSu { moc: Moc[]; nguon?: NguonMoc[] }
export const MOC: Record<string, DiaSu> = {
  'mui-ca-mau': {
    moc: [
      ['2003', 'Vườn quốc gia Mũi Cà Mau được thành lập trên nền Khu bảo tồn thiên nhiên Đất Mũi, rộng 41.862 ha.'],
      ['16/1/2016', 'Khởi dựng Cột cờ Hà Nội tại Đất Mũi, cao 45 m.'],
      ['15/3/2019', 'Hoàn thành đền thờ Lạc Long Quân và tượng Mẹ sau hai năm xây dựng.'],
    ],
  },
  'hon-khoai': {
    moc: [
      ['1822', 'Sứ thần Anh John Crawfurd ghé đảo trên đường đi sứ Xiêm và Cochin China.'],
      ['1920', 'Người Pháp xây tháp hải đăng trên đỉnh đảo.'],
      ['13/12/1940', 'Thầy giáo Phan Ngọc Hiển lãnh đạo cuộc khởi nghĩa Hòn Khoai và giành thắng lợi.'],
      ['27/4/1990', 'Đảo được công nhận Di tích lịch sử - văn hoá cấp quốc gia.'],
    ],
  },
  'u-minh-ha': {
    moc: [
      ['20/1/2006', 'Thành lập Vườn quốc gia U Minh Hạ, nâng cấp từ khu bảo tồn Vồ Dơi.'],
      ['26/5/2009', 'Rừng trở thành một vùng lõi của Khu dự trữ sinh quyển Mũi Cà Mau, được UNESCO ghi danh.'],
    ],
  },
  'chua-xiem-can': {
    moc: [
      ['4/1887', 'Khởi công chùa, trụ trì đầu tiên là Hoà thượng Thạch Nam.'],
      ['2001', 'Tỉnh Bạc Liêu xếp hạng chùa là di tích kiến trúc nghệ thuật.'],
      ['2009', 'Chùa thỉnh xá lợi Phật và xây Bảo tháp Ngọc Xá Lợi.'],
    ],
  },
  'can-cu-cai-chanh': {
    moc: [
      ['1949–1954', 'Nơi đóng của Xứ uỷ Nam Bộ, Trung ương Cục miền Nam và Uỷ ban Kháng chiến Hành chính Nam Bộ.'],
      ['1973–1975', 'Cái Chanh là căn cứ của Tỉnh uỷ Bạc Liêu.'],
      ['13/1/1975', 'Tỉnh uỷ họp tại đây, quyết tâm giải phóng tỉnh.'],
      ['31/12/2020', 'Được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'mieu-ba-chua-xu': {
    moc: [
      ['2001', 'Lễ hội Vía Bà Chúa Xứ Núi Sam (23–27 tháng 4 âm lịch) được công nhận là lễ hội cấp quốc gia.'],
    ],
  },
  'rung-tra-su': {
    moc: [
      ['27/5/2003', 'Tỉnh An Giang quyết định thành lập khu bảo vệ cảnh quan rừng tràm Trà Sư.'],
    ],
  },
  'nui-cam': {
    moc: [
      ['14/2/2015', 'Cáp treo núi Cấm bắt đầu phục vụ khách.'],
    ],
  },
  'oc-eo': {
    moc: [
      ['1879', 'Bác sĩ hải quân A. Corre thông báo những cổ vật đầu tiên thu được ở chân núi Ba Thê.'],
      ['1944', 'Louis Malleret (Viện Viễn Đông Bác Cổ) chủ trì cuộc khai quật đầu tiên.'],
      ['27/9/2012', 'Óc Eo – Ba Thê được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'hon-phu-tu': {
    moc: [
      ['1989', 'Được công nhận là danh lam thắng cảnh quốc gia.'],
      ['9/8/2006', 'Khoảng 3 giờ 45 phút sáng, khối đá "Phụ" bất ngờ đổ xuống biển, chỉ còn hòn "Tử".'],
    ],
  },
  'nha-tu-phu-quoc': {
    moc: [
      ['7/1954', 'Sau Hiệp định Genève, Pháp trao trả hầu hết tù binh ở trại này.'],
      ['Cuối 1955', 'Việt Nam Cộng hoà lập trại giam mới trên nền Căng Cây Dừa cũ, rộng 4 ha.'],
      ['2/1/1956', '598 người tù từ Biên Hoà bị đưa ra đảo.'],
      ['1972', 'Trại giam tù binh có 12 khu, đánh số từ 1 đến 12.'],
      ['1995', 'Được công nhận di tích cấp quốc gia.'],
    ],
  },
  'dinh-cau': {
    moc: [
      ['14/7/1937', 'Xây ngôi dinh hiện nay; thời điểm lập dinh đầu tiên chưa rõ.'],
      ['14/7/1997', 'Trùng tu Dinh Cậu.'],
    ],
  },
  'cho-noi-cai-rang': {
    moc: [
      ['2016', 'Chợ nổi Cái Răng được công nhận Di sản văn hoá phi vật thể quốc gia.'],
    ],
  },
  'ninh-kieu': {
    moc: [
      ['1876', 'Quân Pháp chiếm Trấn Giang và lập Toà Bố chính tại Cần Thơ.'],
      ['4/8/1958', 'Lễ khánh thành và đọc nghị định đặt tên công viên, bến Ninh Kiều.'],
      ['6/2/2016', 'Khánh thành cầu đi bộ bên bến (28 Tết Bính Thân).'],
    ],
  },
  'nha-co-binh-thuy': {
    moc: [
      ['1870', 'Họ Dương xây ngôi nhà đầu tiên trên đất Bình Thuỷ.'],
      ['1904', 'Ông Dương Chấn Kỷ sửa sang lại ngôi nhà cũ.'],
      ['1911', 'Ngôi nhà hoàn chỉnh diện mạo như ngày nay.'],
    ],
  },
  'chua-doi': {
    moc: [
      ['1569', 'Khởi công chùa, theo truyền khẩu do ông Thạch Út đứng ra xây.'],
      ['1960', 'Chánh điện được sửa lớn bằng vật liệu kiên cố.'],
      ['12/2/1999', 'Xếp hạng Di tích kiến trúc nghệ thuật cấp quốc gia.'],
      ['2007', 'Hoả hoạn thiêu chánh điện.'],
      ['4/2009', 'Phục dựng xong chánh điện như cũ.'],
    ],
  },
  'truc-lam-phuong-nam': {
    moc: [
      ['16/7/2013', 'Khởi công thiền viện trên khu đất 38.016 m².'],
      ['17/5/2014', 'Khánh thành thiền viện.'],
    ],
  },
  'van-thanh-mieu-vl': {
    moc: [
      ['1869', 'Người Minh Hương quyên tiền dựng "Tân Đình" bên trái miếu để thờ Phan Thanh Giản.'],
      ['1872', 'Công trình hoàn thành, dựng bia đặt tên là Tuỵ Văn Lâu.'],
      ['1903', 'Trùng tu miếu lần thứ hai do Tống Hữu Định và giới trí thức vận động.'],
      ['1911', 'Dựng tấm bia khắc văn của Phan Thanh Giản.'],
    ],
  },
  'chua-ang': {
    moc: [
      ['990', 'Năm lập chùa theo bảng di tích đặt tại chùa.'],
      ['1695', 'Chính điện được dựng lại, lợp lá.'],
      ['1842', 'Xây lại bằng gỗ quý với 60 cây cột, mái ngói và tường xây.'],
      ['20/7/1994', 'Được công nhận là di tích kiến trúc cấp quốc gia.'],
    ],
  },
  'lang-nguyen-dinh-chieu': {
    moc: [
      ['1859', 'Pháp chiếm Gia Định, gia đình Nguyễn Đình Chiểu lánh về Cần Giuộc.'],
      ['Cuối 1861', 'Nghĩa quân tập kích đồn Pháp ở Cần Giuộc, sự kiện gắn với bài Văn tế nghĩa sĩ Cần Giuộc.'],
      ['1862', 'Sau Hoà ước, ông rời về Ba Tri sống và dạy học.'],
      ['2025', 'Hình thức nói thơ Vân Tiên vào Danh mục di sản văn hoá phi vật thể quốc gia.'],
    ],
  },
  'con-phung': {
    moc: [
      ['Thập niên 1930', 'Cồn mới là một bãi nhỏ khoảng 28 ha giữa sông Mỹ Tho; phù sa bồi dần, nay hơn 50 ha.'],
    ],
  },
  'dong-khoi-ben-tre': {
    moc: [
      ['1/1959', 'Hội nghị Trung ương 15 cho phép cách mạng miền Nam dùng bạo lực chống chính quyền Mỹ – Diệm.'],
      ['17/1/1960', 'Bến Tre mở đầu phong trào Đồng khởi.'],
      ['20/12/1960', 'Mặt trận Dân tộc Giải phóng miền Nam Việt Nam ra đời từ đà của phong trào.'],
    ],
  },
  'go-thap': {
    moc: [
      ['1861', 'Đại đồn Kỳ Hoà thất thủ; Thiên hộ Võ Duy Dương không rút theo triều đình mà lập căn cứ kháng Pháp.'],
      ['1862', 'Triều đình Huế ký Hoà ước Nhâm Tuất giữa lúc nghĩa quân đang chiến đấu.'],
      ['1/2001', 'Các nhà khảo cổ phát hiện khu cư trú và mộ táng gần gò Minh Sư.'],
      ['4/2003', 'Khai quật gò Minh Sư lần thứ ba.'],
    ],
  },
  'lang-nguyen-sinh-sac': {
    moc: [
      ['1862', 'Năm sinh cụ Nguyễn Sinh Sắc, thân phụ Chủ tịch Hồ Chí Minh.'],
      ['1901', 'Cụ dự kỳ thi Hội tại Huế và đỗ Phó bảng.'],
      ['26/2/1911', 'Cụ xuống tàu từ Đà Nẵng vào Sài Gòn.'],
      ['27/11/1929', 'Cụ mất tại Cao Lãnh.'],
    ],
  },
  'tram-chim': {
    moc: [
      ['1985', 'Tỉnh Đồng Tháp lập Công ty Nông Lâm Ngư trường Tràm Chim.'],
      ['1986', 'Phát hiện lại sếu đầu đỏ ở Tràm Chim.'],
      ['2/2/1994', 'Trở thành khu bảo tồn thiên nhiên cấp quốc gia.'],
      ['22/5/2012', 'Được công nhận là khu Ramsar của thế giới.'],
    ],
  },
  'lang-hoa-sa-dec': {
    moc: [
      ['30/12/2023', 'Khai mạc Festival Hoa – Kiểng Sa Đéc lần thứ nhất.'],
    ],
  },
  'nha-co-huynh-thuy-le': {
    moc: [
      ['1895', 'Thương gia người Hoa Huỳnh Cẩm Thuận xây ngôi nhà bên sông Sa Đéc.'],
      ['1917', 'Nhà được trùng tu, xây gạch bao quanh khung gỗ cũ.'],
      ['1984', 'Tiểu thuyết "Người tình" của Marguerite Duras xuất bản và đoạt giải Goncourt; nguyên mẫu nhân vật nam là chủ nhà.'],
      ['2009', 'Được công nhận là di tích cấp quốc gia.'],
    ],
  },
  'chua-vinh-trang': {
    moc: [
      ['1849', 'Hoà thượng Thích Huệ Đăng về trụ trì và tổ chức xây chùa thành đại tự.'],
      ['5/1854', 'Đúc Đại Hồng Chung khắc chữ "Vĩnh Trường Tự".'],
      ['1907', 'Hoà thượng Trà Chánh Hậu bắt đầu trùng tu chùa.'],
      ['1984', 'Xếp hạng di tích cấp quốc gia.'],
    ],
  },
  'rach-gam-xoai-mut': {
    moc: [
      ['20/1/1785', 'Nguyễn Huệ chỉ huy quân Tây Sơn đánh tan 5 vạn quân thuỷ bộ Xiêm trên đoạn sông này.'],
    ],
  },
  'ap-bac': {
    moc: [
      ['2/1/1963', 'Quân Giải phóng giữ vững trận địa Ấp Bắc trước lực lượng Việt Nam Cộng hoà đông hơn, có thiết giáp và trực thăng Mỹ yểm trợ.'],
      ['2022', 'Địa điểm chiến thắng được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'lang-truong-dinh': {
    moc: [
      ['20/8/1864', 'Ngày mất của Trương Định, theo bia mộ.'],
      ['1874', 'Bà Trần Thị Sanh đứng đơn xin lập mộ cho chồng.'],
      ['1973', 'Khánh thành đền thờ Trương Định bên mộ.'],
      ['6/12/1989', 'Lăng mộ được công nhận di tích quốc gia.'],
    ],
  },
  'toa-thanh-tay-ninh': {
    moc: [
      ['1931', 'Khởi công đào móng làm nền và Hầm Bát Quái.'],
      ['1933', 'Quyền Giáo Tông Lê Văn Trung chính thức khởi công xây Toà Thánh.'],
      ['28/6/1941', 'Chính quyền Pháp bắt giữ Hộ Pháp Phạm Công Tắc.'],
      ['1946', 'Phạm Công Tắc được trả tự do, trở về Toà Thánh.'],
    ],
  },
  'nui-ba-den': {
    moc: [
      ['5/1964', 'Lực lượng đặc biệt của Mỹ đánh lên núi.'],
      ['6–7/12/1974', 'Quân Giải phóng tấn công căn cứ truyền tin trên đỉnh núi.'],
      ['21/1/1989', 'Quần thể núi được công nhận di tích lịch sử và danh thắng quốc gia.'],
      ['14/8/2019', 'Lễ vía Bà Linh Sơn Thánh Mẫu trở thành Di sản văn hoá phi vật thể quốc gia.'],
    ],
  },
  'trung-uong-cuc': {
    moc: [
      ['3/1951', 'Thành lập Trung ương Cục miền Nam, cơ quan lãnh đạo cao nhất của Đảng ở miền Nam.'],
      ['23/11/1961', 'Trung ương Cục được tái lập tại Chiến khu Đ.'],
      ['31/8/1990', 'Khu căn cứ được công nhận di tích quốc gia.'],
      ['1992', 'Khởi công phục chế, trùng tu khu căn cứ.'],
    ],
  },
  'thap-chot-mat': {
    moc: [
      ['23/7/1993', 'Ngôi tháp được công nhận di tích lịch sử văn hoá.'],
    ],
  },
  'nha-tram-cot': {
    moc: [
      ['1898', 'Khởi công ngôi nhà dưới thời vua Thành Thái.'],
      ['1904', 'Hoàn thành phần chạm khắc do nhóm 15 thợ làng Mỹ Xuyên (Thừa Thiên – Huế) thực hiện.'],
      ['1997', 'Xếp hạng di tích kiến trúc nghệ thuật cấp quốc gia.'],
    ],
  },
  'ho-dau-tieng': {
    moc: [
      ['1976', 'Bắt đầu khảo sát công trình hồ chứa.'],
      ['1981', 'Khởi công hồ Dầu Tiếng.'],
      ['1996–1999', 'Đào kênh Tân Hưng dẫn nước tưới cho Tân Châu và Tân Biên.'],
    ],
  },
  'dinh-doc-lap': {
    moc: [
      ['1/7/1962', 'Khởi công dinh mới sau khi dinh cũ bị hai phi công ném bom.'],
      ['2/11/1963', 'Tổng thống Ngô Đình Diệm bị phe đảo chính giết khi dinh còn xây dở.'],
      ['30/4/1975', 'Xe tăng Quân Giải phóng tiến vào dinh; Trung uý Bùi Quang Thận kéo cờ Mặt trận lên nóc dinh lúc 11 giờ 30 phút.'],
      ['12/8/2009', 'Dinh thuộc nhóm 10 Di tích quốc gia đặc biệt đầu tiên.'],
    ],
  },
  'nha-tho-duc-ba': {
    moc: [
      ['1863', 'Khởi công một nhà thờ bằng gỗ, tiền thân của nhà thờ này.'],
      ['1880', 'Khánh thành nhà thờ hiện nay, năm được khắc tại nhà thờ.'],
      ['1903', 'Dựng tượng Giám mục Bá Đa Lộc ở vườn hoa phía trước.'],
      ['1959', 'Đặt tượng Đức Bà Hoà Bình; từ đó có tên Nhà thờ Đức Bà.'],
    ],
  },
  'cho-ben-thanh': {
    moc: [
      ['2/1859', 'Pháp chiếm thành Gia Định; chợ Bến Thành cũ cháy trong trận hoả công.'],
      ['1860', 'Người Pháp cất lại chợ ở địa điểm cũ.'],
      ['1912', 'Khởi công ngôi chợ hiện nay.'],
      ['28–30/3/1914', 'Lễ khánh thành ba ngày, hơn 100.000 người dự.'],
      ['1952', 'Gắn những bức phù điêu gốm của xưởng mỹ nghệ Biên Hoà.'],
    ],
  },
  'nha-hat-thanh-pho': {
    moc: [
      ['1898', 'Khởi công Nhà hát lớn cạnh nhà hát cũ.'],
      ['1/1/1900', 'Khánh thành nhà hát.'],
      ['25/7/1970', 'Hai người Pháp André Menras và Jean-Pierre Debris trèo lên tượng đài trước toà nhà, phất cờ Mặt trận Giải phóng để phản chiến.'],
      ['1998', 'Nhân 300 năm thành phố, toà nhà được phục hồi chức năng nhà hát.'],
    ],
  },
  'ubnd-thanh-pho': {
    moc: [
      ['1898', 'Khởi công toà nhà.'],
      ['1909', 'Khánh thành.'],
      ['25/8/1945', 'Uỷ ban Hành chính Lâm thời Nam Bộ ra mắt trước toà nhà.'],
      ['2020', 'Xếp hạng di tích kiến trúc nghệ thuật cấp quốc gia.'],
    ],
  },
  'landmark-81': {
    moc: [
      ['13/12/2014', 'Lễ khởi công toà tháp.'],
      ['10/2017', 'Xây tới tầng 69, trở thành toà nhà cao nhất Thành phố Hồ Chí Minh.'],
      ['28/4/2019', 'Mở đài quan sát Skyview.'],
    ],
  },
  'ben-nha-rong': {
    moc: [
      ['4/3/1863', 'Khởi công trụ sở hãng vận tải Messageries Impériales, về sau quen gọi là Nhà Rồng.'],
      ['5/6/1911', 'Nguyễn Tất Thành rời Tổ quốc trên tàu Amiral Latouche-Tréville.'],
      ['23/9/1945', 'Một tiểu đội kháng chiến chống lại đại đội quân Anh và hy sinh đến người cuối cùng.'],
      ['1965', 'Quân đội Mỹ dùng toà nhà làm trụ sở tiếp nhận viện trợ quân sự.'],
    ],
  },
  'dia-dao-cu-chi': {
    moc: [
      ['1968', 'Trong Tết Mậu Thân, Quân Giải phóng xuất phát từ địa đạo đánh vào Sài Gòn.'],
      ['29/4/1979', 'Địa đạo được xếp hạng di tích lịch sử quốc gia.'],
      ['12/2/2016', 'Đón bằng Di tích quốc gia đặc biệt.'],
    ],
  },
  'nha-tu-phu-loi': {
    moc: [
      ['1957', 'Chính quyền Đệ Nhất Cộng hoà xây nhà tù.'],
      ['1964', 'Nhà tù bị giải tán sau làn sóng phản đối trong và ngoài nước.'],
      ['10/7/1980', 'Xếp hạng di tích lịch sử cấp quốc gia.'],
    ],
  },
  'tuong-chua-vung-tau': {
    moc: [
      ['18/3/1974', 'Chính quyền cho phép dựng tượng trên núi Nhỏ (Tao Phùng).'],
      ['30/4/1975', 'Công trình dừng lại sau khi xong giai đoạn một.'],
      ['18/1/1993', 'Được công nhận di tích lịch sử - văn hoá quốc gia.'],
      ['1/12/1994', 'Khánh thành khu tượng đài.'],
    ],
  },
  'bach-dinh': {
    moc: [
      ['1898', 'Khởi công toà dinh.'],
      ['1902', 'Hoàn thành.'],
      ['12/9/1907', 'Vua Thành Thái bị Pháp đưa về giam lỏng tại đây, đến năm 1916.'],
      ['1934', 'Nhượng lại làm nơi nghỉ mát cho vua Bảo Đại và Hoàng hậu Nam Phương.'],
      ['4/8/1992', 'Được công nhận di tích quốc gia.'],
    ],
  },
  'nha-tu-con-dao': {
    moc: [
      ['1862', 'Pháp lập nhà tù trên đảo.'],
      ['1930', 'Khu Chuồng Bò xây thêm 9 phòng giam.'],
      ['17/7/1970', 'Tạp chí Life đăng ảnh Chuồng Cọp, dư luận quốc tế phẫn nộ.'],
      ['1/5/1975', 'Rạng sáng, tù chính trị nổi dậy chiếm nhà tù, chấm dứt 113 năm tồn tại.'],
    ],
  },
  'nghia-trang-hang-duong': {
    moc: [
      ['1862–1975', 'Nơi chôn cất người tù Côn Đảo qua nhiều thế hệ, phần lớn là mộ khuyết danh.'],
      ['19/12/1992', 'Khởi công xây dựng, tôn tạo nghĩa trang.'],
    ],
  },
  'van-mieu-tran-bien': {
    moc: [
      ['1715', 'Xây Văn miếu đầu tiên ở Đàng Trong.'],
      ['1794', 'Trùng tu lần thứ nhất.'],
      ['1861', 'Thực dân Pháp phá bỏ văn miếu.'],
      ['2002', 'Hoàn thành khôi phục trên nền cũ, sau bốn năm xây dựng.'],
      ['18/8/2016', 'Xếp hạng di tích quốc gia.'],
    ],
  },
  'cat-tien': {
    moc: [
      ['13/1/1992', 'Quyết định thành lập Vườn quốc gia Cát Tiên.'],
      ['4/8/2005', 'Đất ngập nước Bàu Sấu trở thành khu Ramsar thứ 1.499 của thế giới.'],
    ],
  },
  'da-ba-chong': {
    moc: [
      ['16/11/1988', 'Được xếp hạng thắng cảnh cấp quốc gia.'],
    ],
  },
  'nui-ba-ra': {
    moc: [
      ['1925', 'Pháp xây nhà tù dưới chân núi.'],
      ['1941', 'Nhà tù giam hơn 1.300 người.'],
      ['1943', 'Dựng miếu tưởng nhớ bốn tù chính trị bị chôn sống, theo lời kể của người dân.'],
      ['20/4/1995', 'Núi được công nhận di tích quốc gia.'],
    ],
  },
  'soc-bom-bo': {
    moc: [
      ['1963', 'Hơn 100 người dân sóc Bom Bo băng rừng vào căn cứ Nửa Lon, không chịu vào ấp chiến lược.'],
    ],
  },
  'mo-cu-thach-hang-gon': {
    moc: [
      ['1927', 'Phát hiện và khai quật ngôi mộ cự thạch.'],
      ['24/12/1982', 'Xếp hạng di tích khảo cổ cấp quốc gia.'],
      ['23/12/2015', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'ga-da-lat': {
    moc: [
      ['1908–1922', 'Phê duyệt và xây những đoạn đầu của tuyến Tháp Chàm – Đà Lạt.'],
      ['1932–1938', 'Xây nhà ga hiện nay, ga đầu mối của tuyến răng cưa dài 84 km.'],
      ['1972', 'Tuyến đường bị cắt vì chiến tranh, ga ngừng hoạt động.'],
    ],
  },
  'dinh-bao-dai': {
    moc: [
      ['1933–1938', 'Xây Dinh III, nơi ở và làm việc của gia đình vua Bảo Đại tại Đà Lạt.'],
      ['1949', 'Hoàng hậu Nam Phương đưa các con sang Pháp.'],
    ],
  },
  'chua-linh-phuoc': {
    moc: [
      ['1949', 'Khởi công chùa.'],
      ['1950', 'Hoàn thành.'],
      ['1990', 'Trùng tu và xây thêm nhiều công trình mới.'],
    ],
  },
  'nha-tho-con-ga': {
    moc: [
      ['1893', 'Alexandre Yersin cùng linh mục Robert đặt chân tới vùng Đà Lạt.'],
      ['17/2/1923', 'Khánh thành ngôi nhà thờ trước đó.'],
      ['19/7/1931', 'Đặt viên đá đầu tiên của nhà thờ hiện nay.'],
    ],
  },
  'thap-po-sah-inu': {
    moc: [
      ['1990–2000', 'Tỉnh Bình Thuận tu bổ, tôn tạo tháp.'],
      ['1991', 'Xếp hạng di tích kiến trúc nghệ thuật cấp quốc gia.'],
      ['1992–1995', 'Khai quật, tìm thấy nền móng nhiều ngôi đền đã đổ.'],
    ],
  },
  'hai-dang-ke-ga': {
    moc: [
      ['2/1897', 'Khởi công hải đăng.'],
      ['Cuối 1898', 'Hoàn thành; tấm đá trước cửa khắc năm 1899.'],
    ],
  },
  'truong-duc-thanh': {
    moc: [
      ['1905', 'Lập Liên Thành Thư Xã, truyền bá sách báo yêu nước.'],
      ['1907', 'Mở trường Dục Thanh cho con em người yêu nước và lao động nghèo.'],
      ['8/1910', 'Nguyễn Tất Thành tới dạy học tại trường.'],
      ['2/1911', 'Thầy Thành rời Phan Thiết vào Sài Gòn với giấy thông hành tên Văn Ba.'],
    ],
  },
  'thanh-dia-cat-tien': {
    moc: [
      ['1985', 'Phát hiện quần thể phế tích bên sông Đồng Nai.'],
      ['1994–2000', 'Bốn đợt khai quật đầu tiên.'],
      ['1997', 'Được công nhận di tích lịch sử văn hoá quốc gia.'],
    ],
  },
  'thap-ponagar': {
    moc: [
      ['774', 'Đền bị giặc biển đốt phá, theo bia của vua Satyavarman.'],
      ['784', 'Dựng lại xong bằng gạch.'],
      ['918', 'Vua Indravarman II dựng tượng Bhagavati bằng vàng.'],
      ['1050', 'Bia vua Paramesvaravarman I ghi việc lập lại tượng Bà.'],
      ['1064', 'Vua Rudravarman III (Chế Củ) xây cổng tháp.'],
    ],
  },
  'thap-tram-huong': {
    moc: [
      ['22/12/2008', 'Tháp Trầm Hương bắt đầu đón khách.'],
    ],
  },
  'chua-long-son': {
    moc: [
      ['1940', 'Trùng tu ngôi chùa lập từ thế kỷ 19.'],
      ['1963', 'Dựng Kim Thân Phật Tổ trên đồi Trại Thuỷ.'],
      ['1968', 'Mái ngói chùa hư hỏng vì chiến tranh.'],
      ['1971', 'Thượng toạ Thích Thiện Bình chủ trì trùng tu.'],
    ],
  },
  'nha-tho-nui': {
    moc: [
      ['3/9/1928', 'Khởi công nhà thờ trên núi Bông, cao khoảng 12 m.'],
      ['3/1930', 'Xây xong nhà xứ.'],
      ['5/7/1957', 'Thành lập Giáo phận Nha Trang.'],
    ],
  },
  'thap-po-klong-garai': {
    moc: [
      ['1151–1205', 'Đời vua Po Klong Garai, người được thờ tại tháp.'],
      ['Đầu thế kỷ 14', 'Tháp được dựng dưới thời vua Chế Mân.'],
      ['1979', 'Xếp hạng di tích quốc gia.'],
    ],
  },
  'vinh-hy': {
    moc: [
      ['7/1/2020', 'Xếp hạng danh lam thắng cảnh quốc gia.'],
    ],
  },
  'lang-gom-bau-truc': {
    moc: [
      ['1832', 'Dưới thời Minh Mạng, làng mang tên hành chính Vĩnh Thuận.'],
      ['1964', 'Sau trận lụt lớn, làng dời lên chỗ cao có nhiều trúc cạnh ao.'],
    ],
  },
  'truong-sa': {
    moc: [
      ['1771', 'Nhà Tây Sơn khôi phục đội Hoàng Sa, quản lý Hoàng Sa và Trường Sa.'],
      ['14–28/4/1975', 'Hải quân Quân Giải phóng và Việt Nam Dân chủ Cộng hoà tiếp quản các đảo do Việt Nam Cộng hoà đóng giữ.'],
      ['3/1988', 'Hải chiến Trường Sa với Trung Quốc; 64 chiến sĩ hải quân Việt Nam hy sinh ở khu vực Gạc Ma.'],
    ],
  },
  'ho-lak': {
    moc: [
      ['1995', 'Hồ, Biệt điện và rừng xung quanh trở thành khu rừng lịch sử văn hoá môi trường.'],
    ],
  },
  'buon-don': {
    moc: [
      ['7/10/1995', 'Thành lập huyện Buôn Đôn, tách từ huyện Ea Súp.'],
    ],
  },
  'nha-day-buon-ma-thuot': {
    moc: [
      ['1900', 'Khoảng năm này Pháp dựng nhà lao giam tù chính trị.'],
      ['1930', 'Nhà đày bắt đầu giam Hồ Tùng Mậu, Phan Đăng Lưu, Nguyễn Chí Thanh, Tố Hữu và nhiều người khác.'],
      ['1933', 'Tù nhân lập "Hội tương trợ".'],
      ['10/7/1980', 'Được công nhận di tích quốc gia.'],
    ],
  },
  'buon-ako-dhong': {
    moc: [
      ['1962–1964', 'Dựng ngôi nhà dài đầu tiên, dài khoảng 30 m.'],
      ['1964', 'Buôn chính thức thành lập.'],
      ['1967', 'Dựng thêm nhà sàn lợp ngói để tránh hoả hoạn.'],
    ],
  },
  'ganh-da-dia': {
    moc: [
      ['23/1/1997', 'Được công nhận thắng cảnh cấp quốc gia.'],
      ['31/12/2020', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'nha-tho-mang-lang': {
    moc: [
      ['1636', 'Công chúa Ngọc Liên, vợ quan trấn thủ Phú Yên, nhận phép rửa tội.'],
      ['1651', '"Phép giảng tám ngày" của Alexandre de Rhodes in tại Roma; một bản được lưu giữ ở đây.'],
      ['1892', 'Xây nhà thờ Mằng Lăng.'],
    ],
  },
  'thap-nhan': {
    moc: [
      ['16/11/1988', 'Được công nhận di tích kiến trúc nghệ thuật quốc gia.'],
    ],
  },
  'mui-dien': {
    moc: [
      ['1836', 'Vua Minh Mạng cho khắc hình mũi Đại Lãnh lên Cửu Đỉnh.'],
      ['1890', 'Pháp xây ngọn hải đăng.'],
      ['1995', 'Phục dựng hải đăng như hiện nay.'],
      ['2008', 'Được công nhận danh thắng cấp quốc gia.'],
    ],
  },
  'vung-ro': {
    moc: [
      ['1964–1965', 'Vũng Rô đón 4 chuyến tàu chở vũ khí chi viện cho Nam Trung Bộ và Tây Nguyên.'],
      ['1997', 'Được công nhận di tích lịch sử quốc gia.'],
    ],
  },
  'thap-doi': {
    moc: [
      ['1991', 'Bắt đầu trùng tu tháp bị tàn phá trong chiến tranh.'],
    ],
  },
  'bao-tang-quang-trung': {
    moc: [
      ['1777', 'Tây Sơn lật đổ chúa Nguyễn.'],
      ['1785', 'Đánh bại quân Xiêm.'],
      ['1789', 'Đại phá quân Thanh.'],
      ['1823', 'Dân làng dựng đình Kiên Mỹ trên nền từ đường nhà Tây Sơn đã bị phá.'],
      ['24/9/1979', 'Đền thờ Tây Sơn tam kiệt được công nhận di tích quốc gia.'],
    ],
  },
  'chua-minh-thanh': {
    moc: [
      ['1964', 'Xây chùa dưới sự trụ trì của Hoà thượng Thích Giác Đạo.'],
    ],
  },
  'tay-son-thuong-dao': {
    moc: [
      ['1771–1786', 'Mỗi khi bị ép ở đồng bằng, nghĩa quân Tây Sơn rút về vùng Thượng đạo củng cố lực lượng.'],
      ['1773', 'Theo truyền thuyết, Nguyễn Huệ chém rắn chặn đường ở đèo An Khê, tế cờ xuất quân.'],
      ['1991', 'Xếp hạng di tích quốc gia.'],
      ['18/1/2022', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'chung-tich-son-my': {
    moc: [
      ['16/3/1968', 'Lính Mỹ thảm sát thường dân Sơn Mỹ; khu chứng tích ghi 504 người chết.'],
      ['Cuối 1969', 'Vụ việc bị phanh phui, làm dư luận thế giới chấn động.'],
    ],
  },
  'ly-son': {
    moc: [
      ['1815', 'Phạm Quang Ảnh được cử đi đo vẽ thuỷ trình Hoàng Sa.'],
      ['1835', 'Phạm Văn Nguyên được cử đi xây dựng ở Hoàng Sa.'],
      ['1837', 'Phạm Hữu Nhật được cử đi đo đạc Hoàng Sa.'],
      ['1/1/1993', 'Thành lập huyện đảo Lý Sơn.'],
      ['9/9/2025', 'Cổng Tò Vò được xếp hạng danh lam thắng cảnh quốc gia.'],
    ],
  },
  'sa-huynh': {
    moc: [
      ['Khoảng 1000 TCN', 'Mở đầu văn hoá Sa Huỳnh, kéo dài đến cuối thế kỷ 2.'],
      ['29/12/2022', 'Di tích Sa Huỳnh được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'chua-thien-an': {
    moc: [
      ['1694', 'Khởi công chùa trên núi Thiên Ấn.'],
      ['1695', 'Hoàn thành.'],
      ['1717', 'Chúa Nguyễn Phúc Chu ban biển ngạch "Sắc tứ Thiên Ấn tự".'],
      ['1990', 'Xếp hạng di tích quốc gia.'],
    ],
  },
  'nha-tho-go-kon-tum': {
    moc: [
      ['1870', 'Dựng ngôi nhà thờ đầu tiên.'],
      ['1913', 'Quyết định xây nhà thờ lớn, chủ yếu bằng gỗ cà chít.'],
    ],
  },
  'cau-kon-klor': {
    moc: [
      ['3/2/1993', 'Khởi công cầu treo.'],
      ['1/5/1994', 'Hoàn thành.'],
    ],
  },
  'khoi-nghia-ba-to': {
    nguon: ['Khởi nghĩa Ba Tơ'],
    moc: [
      ['9/3/1945', 'Nhật đảo chính Pháp trên toàn Đông Dương.'],
      ['11/3/1945', 'Quân dân Ba Tơ nổi dậy giành chính quyền.'],
    ],
  },
  'cau-rong': {
    moc: [
      ['19/7/2009', 'Khởi công cầu ở bờ đông sông Hàn.'],
      ['26/10/2012', 'Hoàn thành nhịp chính.'],
      ['2013', 'Cầu Rồng hoàn thành.'],
    ],
  },
  'ngu-hanh-son': {
    moc: [
      ['1630', 'Năm xây chùa Tam Thai.'],
      ['1825', 'Vua Minh Mạng lần đầu lên Thuỷ Sơn, cho xây hai đường bậc cấp.'],
      ['1837', 'Tên các ngọn núi được xác nhận bằng văn bản của triều đình.'],
      ['22/3/1990', 'Được công nhận di tích quốc gia.'],
    ],
  },
  'cau-vang': {
    moc: [
      ['7/2017', 'Bắt đầu xây cầu.'],
      ['6/2018', 'Khánh thành Cầu Vàng.'],
      ['2018', 'Tạp chí TIME đưa cầu vào danh sách 100 địa điểm tuyệt vời nhất thế giới.'],
    ],
  },
  'chua-linh-ung': {
    moc: [
      ['2004', 'Đặt viên đá đầu tiên (19 tháng 6 âm lịch).'],
      ['30/7/2010', 'Khánh thành chùa.'],
    ],
  },
  'chua-cau': {
    moc: [
      ['1719', 'Chúa Nguyễn Phúc Chu thăm Hội An, đặt tên cầu là Lai Viễn Kiều.'],
      ['1817', 'Cầu được dựng lại, theo niên đại ghi ở xà nóc và văn bia.'],
      ['17/2/1990', 'Cấp bằng di tích lịch sử – văn hoá quốc gia.'],
      ['3/8/2024', 'Khánh thành sau đợt đại trùng tu 19 tháng.'],
    ],
  },
  'pho-co-hoi-an': {
    moc: [
      ['1567', 'Nhà Minh bỏ chính sách cấm biển, thuyền buôn đổ xuống phía nam.'],
      ['1775', 'Quân chúa Trịnh đánh chiếm Quảng Nam dinh, cảng thị lâm cảnh chiến tranh.'],
      ['1840', 'Hình thành đường Nguyễn Thái Học, thời Pháp gọi là phố người Quảng Đông.'],
      ['4/12/1999', 'UNESCO ghi danh đô thị cổ Hội An là Di sản thế giới.'],
    ],
  },
  'my-son': {
    moc: [
      ['1074–1081', 'Vua Harivarman trùng tu thánh địa sau chiến tranh.'],
      ['1149', 'Vua Jaya Harivarman I dời đô về Vijaya nhưng vẫn xây thêm đền ở Mỹ Sơn.'],
      ['1234', 'Lần tôn tạo cuối cùng được ghi nhận, dưới vua Jaya Paramesvaravarman II.'],
      ['12/8/2009', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'cu-lao-cham': {
    moc: [
      ['10/2003', 'Thành lập khu bảo tồn biển Cù Lao Chàm.'],
      ['29/5/2009', 'UNESCO công nhận là khu dự trữ sinh quyển thế giới.'],
    ],
  },
  'rung-dua-bay-mau': {
    moc: [
      ['2007', 'Xếp hạng di tích cấp tỉnh.'],
    ],
  },
  'hai-van-quan': {
    moc: [
      ['1470', 'Tương truyền vua Lê Thánh Tông dừng quân ở đây và phong danh hiệu cho cửa ải.'],
      ['1826', 'Vua Minh Mạng cho xây Hải Vân Quan quy mô.'],
      ['1926', 'Pháp xây lô cốt trên đỉnh đèo.'],
      ['2017', 'Xếp hạng di tích cấp quốc gia.'],
      ['2024', 'Hoàn thành trùng tu.'],
    ],
  },
  'hoang-sa': {
    moc: [
      ['1956', 'Việt Nam Cộng hoà tiếp quản một số đảo; Trung Quốc đã chiếm nửa phía đông quần đảo trước đó vài tháng.'],
      ['19/1/1974', 'Trung Quốc tấn công quân Việt Nam Cộng hoà đồn trú và chiếm các đảo phía tây.'],
    ],
  },
  'dong-duong': {
    moc: [
      ['875', 'Mở đầu gần nửa thế kỷ nghệ thuật Phật giáo Champa ở Đồng Dương.'],
      ['1902', 'Henri Parmentier (Viện Viễn Đông Bác Cổ) tới khảo sát, khai quật.'],
    ],
  },
  'thanh-dien-hai': {
    moc: [
      ['1823', 'Vua Minh Mạng dời đài Điện Hải vào đất liền, xây kiên cố bằng gạch.'],
      ['1/8/1858', 'Liên quân Pháp – Tây Ban Nha nổ súng tấn công Đà Nẵng.'],
      ['1888', 'Quân Pháp dùng thành làm bệnh viện quân y.'],
    ],
  },
  'ngo-mon': {
    moc: [
      ['1806', 'Dựng điện Càn Nguyên trên Nam Khuyết đài, vị trí Ngọ Môn sau này.'],
      ['1822', 'Vua Minh Mạng cho đúc quả chuông trên lầu Ngũ Phụng, nặng 815 kg.'],
      ['1833', 'Khởi công Ngọ Môn.'],
      ['30/8/1945', 'Vua Bảo Đại thoái vị tại Ngọ Môn, chấm dứt chế độ quân chủ Việt Nam.'],
      ['2024', 'Chuông Ngọ Môn được công nhận bảo vật quốc gia.'],
    ],
  },
  'dien-thai-hoa': {
    moc: [
      ['2/1805', 'Khởi công điện dưới thời vua Gia Long, hoàn thành tháng 10 cùng năm.'],
      ['28/6/1806', 'Vua Gia Long làm lễ đăng quang chính thức tại đây.'],
      ['1993', 'UNESCO ghi danh Quần thể di tích Cố đô Huế là Di sản thế giới.'],
      ['25/12/2015', 'Ngai vàng triều Nguyễn được công nhận bảo vật quốc gia.'],
    ],
  },
  'chua-thien-mu': {
    moc: [
      ['1601', 'Chúa Nguyễn Hoàng dựng chùa trên đồi Hà Khê bên sông Hương.'],
      ['1714', 'Chúa Nguyễn Phúc Chu đại trùng tu với hàng chục công trình.'],
      ['1844', 'Vua Thiệu Trị xây tháp nhân lễ mừng thọ bà nội.'],
      ['1862', 'Vua Tự Đức cho đổi tên chùa thành Linh Mụ.'],
    ],
  },
  'lang-tu-duc': {
    moc: [
      ['1866', 'Dân phu oán giận vì xây lăng khổ sở, nổ ra cuộc nổi dậy vào tháng 8 âm lịch.'],
      ['1871', 'Vua Tự Đức soạn bài Khiêm Cung Ký khắc trên bia.'],
      ['1873', 'Hoàn thành Khiêm Cung.'],
    ],
  },
  'cung-an-dinh': {
    moc: [
      ['1902', 'Phụng Hoá Công Bửu Đảo (vua Khải Định sau này) lập phủ An Định.'],
      ['1917–1918', 'Xây lầu Khải Tường, công trình chính của cung.'],
      ['1920', 'Đúc tượng đồng vua Khải Định bằng cỡ người thật.'],
      ['30/8/1945', 'Sau lễ thoái vị, gia đình vua Bảo Đại rời hoàng cung về đây.'],
      ['2/1947', 'Nhà hát trong cung bị phá trong chiến dịch tiêu thổ kháng chiến.'],
    ],
  },
  'lang-minh-mang': {
    moc: [
      ['1820', 'Hoàng tử Nguyễn Phúc Đảm lên ngôi, lấy niên hiệu Minh Mạng.'],
      ['1840', 'Khởi công lăng, huy động tới mười nghìn thợ và lính.'],
      ['20/1/1841', 'Vua Minh Mạng băng hà khi lăng còn xây dở.'],
      ['1843', 'Hoàn thành lăng.'],
    ],
  },
  'lang-khai-dinh': {
    moc: [
      ['1916', 'Khải Định lên ngôi ở tuổi 31.'],
      ['4/9/1920', 'Khởi công lăng, kéo dài 11 năm mới xong.'],
      ['1925', 'Vua Khải Định băng hà.'],
      ['1993', 'Nằm trong Quần thể di tích Cố đô Huế được UNESCO ghi danh.'],
    ],
  },
  'lang-gia-long': {
    moc: [
      ['11/5/1814', 'Khởi công lăng.'],
      ['2/1820', 'Vua Gia Long băng hà; lăng hoàn tất cơ bản cùng năm.'],
      ['1846', 'Thuận Thiên Cao Hoàng hậu mất, an táng tại lăng Thiên Thọ Hữu.'],
    ],
  },
  'cau-truong-tien': {
    moc: [
      ['18/12/1900', 'Khánh thành cầu sắt sau hơn một năm thi công.'],
      ['11/9/1904', 'Trận lụt năm Thìn cuốn trôi bốn vày cầu.'],
      ['1907', 'Pháp đổi tên thành cầu Clémenceau.'],
      ['11/1939', 'Hoàn thành đợt sửa lớn kéo dài 29 tháng.'],
      ['1946', 'Việt Minh đặt mìn giật sập hai nhịp cầu.'],
    ],
  },
  'truong-quoc-hoc': {
    moc: [
      ['23/10/1896', 'Thành lập trường Quốc Học.'],
      ['1908', 'Nguyễn Sinh Côn (Hồ Chí Minh) là học sinh của trường.'],
      ['1924', 'Võ Nguyên Giáp đỗ vào trường.'],
    ],
  },
  'cau-ngoi-thanh-toan': {
    moc: [
      ['1776', 'Bà Trần Thị Đạo cúng tiền cho làng xây cầu.'],
      ['1925', 'Vua Khải Định ban sắc phong thần cho bà.'],
      ['14/7/1990', 'Được công nhận di tích quốc gia.'],
    ],
  },
  'lang-co': {
    moc: [
      ['2000', 'Khởi công hầm đường bộ Hải Vân gần Lăng Cô.'],
      ['20/12/2002', 'Thành lập thị trấn Lăng Cô.'],
    ],
  },
  'bach-ma': {
    moc: [
      ['15/7/1991', 'Thành lập Vườn quốc gia Bạch Mã.'],
      ['2/1/2008', 'Mở rộng vườn lên 37.487 ha.'],
    ],
  },
  'dan-nam-giao': {
    moc: [
      ['1803', 'Vua Gia Long lập đàn tế ở làng An Ninh.'],
      ['27/3/1807', 'Lễ tế Giao đầu tiên của triều Nguyễn tại đàn hiện nay.'],
      ['1997', 'Xếp hạng di tích quốc gia và bắt đầu trùng tu.'],
    ],
  },
  'dien-hon-chen': {
    moc: [
      ['3/1832', 'Vua Minh Mạng cho tu sửa và mở rộng điện.'],
      ['1886', 'Xây Minh Kính Đài dưới thời vua Đồng Khánh.'],
      ['1954', 'Rước Vân Hương Thánh Mẫu (Liễu Hạnh) vào thờ.'],
    ],
  },
  'son-doong': {
    moc: [
      ['1991', 'Ông Hồ Khanh tình cờ tìm ra cửa hang khi tránh mưa.'],
      ['14/4/2009', 'Đoàn hang động Hoàng gia Anh do Howard Limbert dẫn đầu công bố hang lớn nhất thế giới.'],
      ['8/2013', 'Bắt đầu tour thám hiểm cho du khách.'],
    ],
  },
  'dong-thien-duong': {
    moc: [
      ['2005', 'Phát hiện động.'],
      ['2010', 'Hiệp hội Hang động Hoàng gia Anh công bố động dài 31,4 km.'],
      ['3/9/2010', 'Mở cửa đón khách.'],
    ],
  },
  'cau-hien-luong': {
    moc: [
      ['1928', 'Phủ Vĩnh Linh huy động dân xây chiếc cầu đầu tiên.'],
      ['1954', 'Hiệp định Genève: sông Bến Hải thành giới tuyến quân sự tạm thời.'],
      ['1967', 'Cầu bị bom Mỹ đánh sập.'],
      ['18/5/2003', 'Khánh thành cầu phục chế theo thiết kế cũ.'],
    ],
  },
  'thanh-co-quang-tri': {
    moc: [
      ['1809', 'Nhà Nguyễn dùng nơi đây làm thành luỹ và trụ sở hành chính.'],
      ['1837', 'Vua Minh Mạng cho xây lại thành bằng gạch.'],
      ['1929', 'Pháp xây thêm nhà lao trong thành.'],
      ['1972', 'Chiến dịch Xuân – Hè, thành gần như bị san phẳng.'],
    ],
  },
  'dia-dao-vinh-moc': {
    moc: [
      ['1965', 'Mỹ mở rộng ném bom miền Bắc, Vĩnh Linh là trọng điểm đánh phá.'],
      ['26/2/1967', 'Địa đạo Đơn Duệ gần đây bị bom đánh sập.'],
    ],
  },
  'nghia-trang-truong-son': {
    moc: [
      ['1959', 'Thành lập Đoàn 559, đơn vị mở đường Trường Sơn.'],
      ['24/10/1975', 'Khởi công nghĩa trang trên đồi Bến Tắt.'],
      ['10/4/1977', 'Hoàn thành nghĩa trang liệt sĩ lớn nhất Việt Nam.'],
      ['19/5/1999', 'Nâng cấp nhân 40 năm Bộ đội Trường Sơn.'],
    ],
  },
  'khe-sanh': {
    moc: [
      ['1966–1968', 'Sân bay Tà Cơn là đầu cầu hàng không của tập đoàn cứ điểm Khe Sanh.'],
      ['12/12/1986', 'Xếp hạng di tích quốc gia.'],
    ],
  },
  'vung-chua': {
    moc: [
      ['2013', 'Đại tướng Võ Nguyên Giáp được an táng tại Mũi Rồng.'],
      ['2024', 'Bà Đặng Bích Hà, phu nhân Đại tướng, được an táng bên cạnh.'],
    ],
  },
  'quang-binh-quan': {
    moc: [
      ['1631', 'Đào Duy Từ cho xây cửa quan trên hệ thống Luỹ Thầy.'],
      ['1961', 'Phục chế phần cổng gần như nguyên bản.'],
      ['1965', 'Bom Mỹ đánh sập gần hết.'],
    ],
  },
  'con-co': {
    moc: [
      ['8/8/1959', 'Bộ đội Vĩnh Linh đổ bộ lên giữ đảo.'],
      ['7/1994', 'Phát hiện dấu tích khảo cổ ở Bến Tranh.'],
      ['1/10/2004', 'Thành lập huyện đảo Cồn Cỏ.'],
    ],
  },
  'dong-loc': {
    moc: [
      ['24/7/1968', 'Mười nữ thanh niên xung phong Tiểu đội 4 hy sinh khi đang làm đường.'],
      ['1995', 'Nhà thơ Vương Trọng viết "Lời thỉnh cầu ở nghĩa trang Đồng Lộc".'],
      ['2013', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'nguyen-du': {
    moc: [
      ['1787', 'Sau trận chiến với quân Tây Sơn, Nguyễn Du phiêu bạt giang hồ.'],
      ['1803', 'Ông đem lương đi đón vua Gia Long ra Bắc, bắt đầu làm quan nhà Nguyễn.'],
      ['1820', 'Nguyễn Du mất, cùng năm vua Gia Long băng hà.'],
    ],
  },
  'chua-huong-tich': {
    moc: [
      ['1885', 'Hoả hoạn lớn thiêu rụi chùa.'],
      ['1901', 'Tổng đốc Đào Tấn quyên tiền dựng lại.'],
      ['1990', 'Được công nhận di tích thắng cảnh quốc gia.'],
      ['2006', 'Đại trùng tu.'],
    ],
  },
  'thanh-vinh': {
    nguon: ['Thành Nghệ An'],
    moc: [
      ['1803', 'Vua Gia Long chọn làng Vĩnh Yên để xây trấn sở.'],
      ['1831', 'Vua Minh Mạng cho xây lại bằng đá ong theo kiểu Vauban.'],
    ],
  },
  'den-ong-hoang-muoi': {
    moc: [
      ['1634', 'Đền được xây dựng, thời Hậu Lê.'],
      ['1995', 'Đền được xây lại.'],
      ['2002', 'Tỉnh Nghệ An xếp hạng di tích lịch sử, văn hoá.'],
    ],
  },
  'nha-phan-boi-chau': {
    moc: [
      ['26/12/1867', 'Phan Bội Châu chào đời.'],
      ['1904', 'Cùng Nguyễn Hàm và khoảng 20 đồng chí lập Duy Tân hội để đánh đuổi Pháp.'],
      ['30/6/1925', 'Bị Pháp bắt cóc tại Thượng Hải, giải về nước xử tù chung thân.'],
      ['29/10/1940', 'Ông qua đời.'],
    ],
  },
  'den-nguyen-xi': {
    moc: [
      ['1397', 'Năm sinh của Nguyễn Xí.'],
      ['1428', 'Lê Lợi lên ngôi, phong Nguyễn Xí làm công thần khai quốc.'],
      ['1465', 'Nguyễn Xí qua đời sau khi phò bốn đời vua.'],
      ['1467', 'Vua Lê Thánh Tông cho dựng đền thờ ông.'],
    ],
  },
  'thanh-nha-ho': {
    moc: [
      ['1397', 'Thành được xây chỉ trong khoảng 3 tháng, từ tháng Giêng đến tháng 3.'],
      ['1400', 'Nhà Hồ thành lập, Tây Đô trở thành kinh thành.'],
      ['1407', 'Nhà Hồ sụp đổ trước quân Minh.'],
      ['27/6/2011', 'UNESCO công nhận Thành nhà Hồ là Di sản văn hoá thế giới.'],
    ],
  },
  'lam-kinh': {
    moc: [
      ['1418', 'Lê Lợi khởi nghĩa ở Lam Sơn chống quân Minh.'],
      ['1428', 'Khởi nghĩa thắng lợi, Lê Lợi lên ngôi, lấy niên hiệu Thuận Thiên.'],
      ['1961', 'Dựng lại nhà bia với 16 cột, mái ngói mũi hài.'],
      ['2012', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'cau-ham-rong': {
    moc: [
      ['1904', 'Pháp xây cầu cũ, kiểu vòm thép không trụ giữa.'],
      ['1947', 'Việt Minh phá cầu trong chiến dịch tiêu thổ kháng chiến.'],
      ['1962', 'Khởi công cầu Hàm Rồng mới.'],
      ['1964–1968', 'Mỹ đánh phá ác liệt nhưng không hạ được cầu.'],
      ['1972', 'Mỹ dùng bom thông minh đánh cầu.'],
    ],
  },
  'sam-son': {
    moc: [
      ['1907', 'Người Pháp bắt đầu khai thác Sầm Sơn thành nơi nghỉ mát.'],
      ['1962', 'Núi Trường Lệ, hòn Trống Mái và các đền được công nhận di tích quốc gia.'],
      ['19/4/1963', 'Thành lập thị trấn Sầm Sơn.'],
      ['2019', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'den-ba-trieu': {
    moc: [
      ['542–548', 'Tương truyền vua Lý Nam Đế vào đền cầu Bà Triệu phù hộ khi đi đánh Lâm Ấp.'],
    ],
  },
  'den-le-hoan': {
    moc: [
      ['2018', 'Đền thờ Lê Hoàn được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'hang-con-moong': {
    moc: [
      ['11/1974', 'Phát hiện hang.'],
      ['1976', 'Khai quật lần đầu.'],
      ['23/11/2016', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'trang-an': {
    moc: [
      ['251–200 triệu năm trước', 'Tràng An vốn là vùng biển cổ.'],
      ['968', 'Đinh Bộ Lĩnh dẹp xong loạn 12 sứ quân, lên ngôi Hoàng đế.'],
      ['1821', 'Vua Minh Mạng đổi tên phủ Tràng An thành phủ Yên Khánh.'],
    ],
  },
  'tam-coc': {
    moc: [
      ['1740–1786', 'Đời vua Lê Hiển Tông, chùa Bích Động được mở rộng thành Hạ, Trung, Thượng.'],
      ['1773', 'Tể tướng Nguyễn Nghiễm, cha của Nguyễn Du, đặt tên Bích Động ("động xanh").'],
    ],
  },
  'hoa-lu': {
    moc: [
      ['968', 'Đinh Bộ Lĩnh dẹp loạn 12 sứ quân, lên ngôi và đóng đô ở Hoa Lư.'],
      ['1010', 'Lý Công Uẩn ban Chiếu dời đô, chuyển kinh đô về Thăng Long.'],
      ['2014', 'Cố đô nằm trong Quần thể danh thắng Tràng An được UNESCO ghi danh.'],
    ],
  },
  'chua-bai-dinh': {
    moc: [
      ['1997', 'Chùa cổ được công nhận di tích quốc gia.'],
      ['2003', 'Bắt đầu xây khu chùa mới.'],
      ['2008', 'Khánh thành giai đoạn 1 nhân Đại lễ Phật đản thế giới.'],
      ['2010', 'Đón xá lợi Phật từ Ấn Độ.'],
    ],
  },
  'hang-mua': {
    moc: [
      ['2000', 'Hang Múa bắt đầu đón khách du lịch.'],
    ],
  },
  'nha-tho-phat-diem': {
    moc: [
      ['1875', 'Đắp núi Sinh Nhật để thử độ lún của đất mới bồi, công trình đầu tiên của quần thể.'],
      ['1883', 'Xây nhà thờ đá.'],
      ['1891', 'Hoàn thành nhà thờ lớn.'],
      ['1899', 'Hoàn thành Phương Đình, cao 25 m, rộng 17 m, dài 24 m.'],
    ],
  },
  'den-tran-nam-dinh': {
    moc: [
      ['1695', 'Dựng đền trên nền Thái miếu nhà Trần từng bị quân Minh phá.'],
      ['1868', 'Khi tu sửa đền Thiên Trường, đào được mảnh bia ghi nhà cũ của Hưng Đạo Vương.'],
      ['1895', 'Khánh thành đền Cố Trạch.'],
      ['2000', 'Bắt đầu xây đền Trùng Hoa.'],
    ],
  },
  'chua-pho-minh': {
    moc: [
      ['1262', 'Xây chùa ở phía tây cung Trùng Quang của các vua Trần.'],
      ['1305', 'Khoảng năm này dựng tháp Phổ Minh.'],
      ['1796', 'Đúc chuông lớn khắc bài văn về vạc Phổ Minh, một trong "An Nam tứ đại khí".'],
      ['1987', 'Trùng tu tháp, phát hiện quách đá và hộp đồng ở tầng ba.'],
      ['2012', 'Xếp hạng Di tích quốc gia đặc biệt cùng đền Trần.'],
    ],
  },
  'phu-day': {
    moc: [
      ['1557', 'Làng Kẻ Dầy lấy tên chữ là xã An Thái.'],
      ['1938', 'Xây lăng Thánh Mẫu Liễu Hạnh bằng đá xanh.'],
    ],
  },
  'chua-co-le': {
    moc: [
      ['1902', 'Sư Phạm Quang Tuyên về trụ trì, thiết kế lại chùa pha nét gô-tích.'],
      ['1914', 'Dựng Thần Quang Tự trên nền chùa cổ thế kỷ 12.'],
      ['1927', 'Dựng tháp Cửu Phẩm Liên Hoa tám mặt, cao 32 m.'],
      ['1997', 'Xây gác chuông.'],
    ],
  },
  'keo-hanh-thien': {
    moc: [
      ['2016', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'van-long': {
    moc: [
      ['1960', 'Đắp hơn 30 km đê sông Đáy, Vân Long thành vùng đất ngập nước.'],
      ['1998', 'Bắt đầu đón khách du lịch.'],
      ['1999', 'Trở thành khu bảo tồn thiên nhiên.'],
    ],
  },
  'cuc-phuong': {
    moc: [
      ['7/7/1962', 'Thành lập khu rừng bảo vệ đầu tiên của Việt Nam, rộng 20.000 ha.'],
      ['8/1/1966', 'Lâm trường Cúc Phương chuyển thành Vườn quốc gia.'],
      ['2019–2024', 'Sáu năm liền được bầu là Vườn quốc gia hàng đầu châu Á.'],
    ],
  },
  'den-tran-thuong': {
    moc: [
      ['23/12/2015', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'chua-doi-son': {
    moc: [
      ['1118', 'Vua Lý Nhân Tông cho xây chùa bề thế cùng tháp Sùng Thiện Diên Linh.'],
      ['1121', 'Dựng bia tháp Sùng Thiện Diên Linh.'],
      ['3/1122', 'Nhà vua mở hội khánh thành chùa tháp.'],
      ['1467', 'Vua Lê Thánh Tông thăm chùa, đề thơ.'],
    ],
  },
  'nui-non-nuoc': {
    moc: [
      ['1091', 'Nhà Lý xây tháp Linh Tế trên đỉnh núi.'],
      ['1337–1342', 'Nhà sư Trí Nhu xây lại tháp suốt sáu năm.'],
      ['1929', 'Lương Văn Tuỵ cắm cờ Đảng trên đỉnh Dục Thuý.'],
      ['1932', 'Lương Văn Tuỵ hy sinh khi vượt biển từ Côn Đảo, mới 18 tuổi.'],
    ],
  },
  'den-xam': {
    moc: [
      ['907–978', 'Đời Trần Lãm (Trần Minh Công), người được thờ tại đền.'],
      ['968', 'Đinh Bộ Lĩnh dẹp xong loạn 12 sứ quân, lên ngôi Hoàng đế.'],
      ['1964', 'Xếp hạng di tích quốc gia.'],
      ['2025', 'Trở thành Di tích quốc gia đặc biệt.'],
    ],
  },
  'chua-chuong': {
    moc: [
      ['1702', 'Xây cầu đá xanh ba nhịp trước chùa.'],
      ['1707', 'Đại trùng tu, chùa có hình dáng như ngày nay.'],
      ['1711', 'Dựng bia đá ghi tên người công đức.'],
      ['1992', 'Xếp hạng di tích kiến trúc nghệ thuật quốc gia.'],
    ],
  },
  'van-mieu-xich-dang': {
    moc: [
      ['1701', 'Khoảng năm này dựng văn miếu.'],
      ['1839', 'Trùng tu lớn dưới thời Minh Mạng.'],
      ['1888', 'Lập 8 tấm bia ghi danh các nhà khoa bảng Hưng Yên.'],
      ['1943', 'Lập tấm bia thứ chín.'],
      ['1992', 'Xếp hạng di tích lịch sử.'],
    ],
  },
  'den-tran-thai-binh': {
    moc: [
      ['27/1/2014', 'Lễ hội đền Trần được công nhận Di sản văn hoá phi vật thể quốc gia.'],
    ],
  },
  'den-da-hoa': {
    moc: [
      ['1884–1886', 'Xây lại đền trên nền cũ.'],
      ['1894', 'Tôn tạo lớn.'],
      ['1962', 'Xếp hạng di tích lịch sử – văn hoá.'],
      ['2024', 'Khu Đa Hoà – Dạ Trạch thành Di tích quốc gia đặc biệt.'],
    ],
  },
  'chua-thai-lac': {
    moc: [
      ['1673', 'Đại trùng tu chùa.'],
      ['1964', 'Công nhận di tích lịch sử cấp quốc gia.'],
    ],
  },
  'den-an-xa': {
    moc: [
      ['31/12/2020', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'nha-hat-hai-phong': {
    moc: [
      ['1898', 'Khởi công nhà hát.'],
      ['11/1900', 'Hoàn thành.'],
      ['20/11/1946', '13 chiến sĩ và cán bộ tuyên truyền chống trả quân Pháp tại đây.'],
    ],
  },
  'con-son': {
    moc: [
      ['1334', 'Thiền sư Huyền Quang viên tịch; vua Trần Minh Tông cúng 10 lạng vàng xây Đăng Minh Bảo Tháp.'],
      ['1608', 'Dựng bia "Côn Sơn Tư Phúc tự bi".'],
      ['2012', 'Côn Sơn – Kiếp Bạc được xếp hạng Di tích quốc gia đặc biệt.'],
      ['2014', 'Khai quật tìm thấy nền toà Cửu phẩm liên hoa.'],
    ],
  },
  'kiep-bac': {
    moc: [
      ['Thế kỷ 13', 'Trần Quốc Tuấn lập căn cứ, trữ lương và luyện quân chống Nguyên Mông lần hai và ba.'],
      ['1300', 'Hưng Đạo Đại Vương Trần Quốc Tuấn qua đời.'],
    ],
  },
  'van-mieu-mao-dien': {
    moc: [
      ['1807', 'Kỳ thi Hương cuối cùng ở trường Hải Dương.'],
      ['1948', 'Pháp chiếm văn miếu làm căn cứ, xây lô cốt.'],
      ['1973', 'Bão đánh sập 5 gian nhà Giải vũ.'],
      ['2002–2004', 'Tu bổ lớn văn miếu.'],
    ],
  },
  'bach-long-vi': {
    moc: [
      ['1887', 'Công ước Pháp – Thanh phân định biên giới Bắc Kỳ và Trung Hoa.'],
      ['1920', 'Dân Quảng Yên và Hải Nam ra đảo sau khi tìm được nước ngọt.'],
      ['1937', 'Vua Bảo Đại phái 12 người ra lập đồn canh.'],
      ['7/1955', 'Quân đội Trung Quốc đánh chiếm đảo từ quân Quốc dân đảng.'],
      ['1957', 'Trung Quốc trao đảo cho Việt Nam Dân chủ Cộng hoà.'],
      ['1992', 'Lập huyện đảo Bạch Long Vĩ.'],
    ],
  },
  'den-trang-trinh': {
    moc: [
      ['1491', 'Năm sinh của Nguyễn Bỉnh Khiêm.'],
      ['1535', 'Đi thi dưới triều Mạc và đỗ Trạng nguyên.'],
      ['1585', 'Nguyễn Bỉnh Khiêm qua đời.'],
      ['1743', 'Vũ Khâm Lân viết Phả ký, công trình đầu tiên chép kỹ đời ông.'],
    ],
  },
  'den-cao-an-phu': {
    moc: [
      ['1211', 'Năm sinh của Trần Liễu, anh vua Trần Thái Tông.'],
      ['1237', 'Trần Liễu được phong An Sinh Vương, cấp đất An Phụ.'],
      ['1/4/1251', 'Trần Liễu mất.'],
      ['22/12/2016', 'An Phụ – Kính Chủ – Nhẫm Dương thành Di tích quốc gia đặc biệt.'],
    ],
  },
  'den-bia': {
    moc: [
      ['1936', 'Xây lại ngôi đền có từ thời Lê.'],
    ],
  },
  'chua-giam': {
    moc: [
      ['1974', 'Xếp hạng di tích quốc gia.'],
      ['2016', 'Toà Cửu Phẩm Liên Hoa được công nhận bảo vật quốc gia.'],
    ],
  },
  'tu-luong-xam': {
    moc: [
      ['938', 'Ngô Quyền đánh thắng quân Nam Hán trên sông Bạch Đằng.'],
      ['1986', 'Từ Lương Xâm được xếp hạng di tích quốc gia.'],
    ],
  },
  'ben-k15': {
    moc: [
      ['23/10/1961', 'Thành lập tuyến vận tải biển chi viện miền Nam.'],
      ['27/7/1971', 'Quân khu 9 lập Đoàn 371, dùng tàu đánh cá hợp pháp.'],
    ],
  },
  'chua-dau': {
    moc: [
      ['187', 'Khởi công chùa, xong năm 226; ngôi chùa lâu đời nhất Việt Nam.'],
      ['1313', 'Xây lại chùa.'],
      ['1793', 'Đúc quả chuông treo trong tháp.'],
      ['28/4/1962', 'Xếp hạng di tích lịch sử.'],
    ],
  },
  'chua-but-thap': {
    moc: [
      ['1644', 'Hoà thượng Chuyết Chuyết viên tịch, được vua Lê ban hiệu.'],
      ['1876', 'Vua Tự Đức đi qua, gọi cây tháp là Bút Tháp.'],
      ['28/4/1962', 'Xếp hạng di tích cấp quốc gia.'],
    ],
  },
  'chua-phat-tich': {
    moc: [
      ['1066', 'Vua Lý Thánh Tông cho dựng cây tháp cao.'],
      ['1686', 'Xây lại quy mô lớn, đổi tên là Vạn Phúc tự.'],
      ['1947', 'Quân Pháp đốt cháy hoàn toàn chùa.'],
      ['28/4/1962', 'Xếp hạng di tích lịch sử - văn hoá.'],
    ],
  },
  'den-do': {
    moc: [
      ['1030', 'Vua Lý Thái Tông khởi công đền khi về quê giỗ cha.'],
      ['1602', 'Trùng tu lớn nhất, khắc bia ghi công các vua Lý.'],
      ['1952', 'Quân Pháp dội bom phá huỷ đền.'],
      ['1989', 'Khởi công dựng lại theo dấu tích và tư liệu cũ.'],
      ['2014', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'dinh-dinh-bang': {
    moc: [
      ['1700', 'Khởi công đình.'],
      ['1736', 'Hoàn thành sau ba mươi sáu năm.'],
    ],
  },
  'chua-bo-da': {
    moc: [
      ['1077', 'Quân Tống đóng ở vùng đồi Tiên Lát quanh chùa trong chiến tranh với Đại Việt.'],
      ['1834', 'Trùng tu dưới thời hoà thượng Chiếu Không.'],
      ['22/12/2016', 'Xếp hạng Di tích quốc gia đặc biệt.'],
      ['2025', 'Cùng quần thể Yên Tử được UNESCO ghi danh Di sản thế giới.'],
    ],
  },
  'lang-tho-ha': {
    moc: [
      ['1685', 'Dựng đình Thổ Hà.'],
      ['1691', 'Xây tam quan và mở hội khánh thành.'],
      ['1807', 'Xây tiền tế, tả vu và hữu vu.'],
    ],
  },
  'yen-the': {
    moc: [
      ['12/1890', 'Ba lần quân Pháp đánh Hố Chuối đều bị nghĩa quân Đề Thám đẩy lui.'],
      ['3/1892', 'Pháp huy động hơn 2.200 quân đánh vào căn cứ.'],
      ['10/1894', 'Đình chiến lần thứ nhất.'],
      ['12/1897', 'Đình chiến lần thứ hai.'],
      ['1909', 'Pháp mở cuộc vây hãm lớn, nghĩa quân thua dần.'],
    ],
  },
  'thanh-xuong-giang': {
    moc: [
      ['1407', 'Sau khi chiếm Đại Ngu, nhà Minh cho đắp thành luỹ ở các nơi xung yếu.'],
      ['1427', 'Nghĩa quân Lam Sơn hạ thành trong trận Xương Giang.'],
      ['2008', 'Khai quật khảo cổ lần đầu.'],
      ['31/12/2019', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'vinh-ha-long': {
    moc: [
      ['1288', 'Trận Bạch Đằng, dân gian gắn với tên hang Đầu Gỗ.'],
      ['1962', 'Xếp hạng di tích danh thắng quốc gia.'],
      ['1994', 'UNESCO công nhận Di sản thiên nhiên thế giới.'],
    ],
  },
  'hang-sung-sot': {
    moc: [
      ['1901', 'Người Pháp đặt tên hang là "Grotte de la surprise".'],
      ['1993', 'Hang đón những khách du lịch đầu tiên.'],
    ],
  },
  'yen-tu': {
    moc: [
      ['1299', 'Trần Nhân Tông lên Yên Tử tu hành, lấy hiệu Trúc Lâm đại đầu đà.'],
      ['1850', 'Triều Nguyễn xếp Yên Tử vào hạng danh sơn, ghi vào điển thờ.'],
    ],
  },
  'den-cua-ong': {
    moc: [
      ['1965–1966', 'Tự vệ Nhà sàng Cửa Ông đánh 11 trận với máy bay Mỹ.'],
      ['11/1/2006', 'Khánh thành tượng đồng Trần Quốc Tảng cao 10 m.'],
      ['2016', 'Lễ hội thành di sản phi vật thể quốc gia.'],
      ['2017', 'Đền được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'mui-sa-vi': {
    moc: [
      ['2009', 'Khởi công Cụm thông tin cổ động biên giới Sa Vĩ, hoàn thành tháng 10-2013.'],
    ],
  },
  'binh-lieu': {
    moc: [
      ['26/12/1919', 'Thành lập huyện Bình Liêu với 7 xã.'],
      ['25/12/1950', 'Huyện được giải phóng sau chiến dịch Biên giới.'],
    ],
  },
  'bao-tang-quang-ninh': {
    moc: [
      ['1960', 'Thành lập bảo tàng.'],
      ['13/10/2013', 'Khánh thành toà nhà hiện nay.'],
    ],
  },
  'nha-tran-dong-trieu': {
    moc: [
      ['1299', 'Trần Nhân Tông tu hành ở Yên Tử, khởi đầu Thiền phái Trúc Lâm và quần thể di tích.'],
      ['1377', 'Xây lăng cho vua Trần Duệ Tông.'],
      ['1962', 'Xếp hạng di tích quốc gia.'],
      ['2025', 'Thái miếu và chùa Ngoạ Vân nằm trong Di sản thế giới Yên Tử.'],
    ],
  },
  'thuong-cang-van-don': {
    moc: [
      ['1149', 'Thuyền buôn Trảo Oa, Lộ Lạc, Xiêm La xin ở lại buôn bán, thời vua Lý Anh Tông.'],
      ['29/10/2003', 'Bến Cống Đông, Cống Tây, Cái Làng được xếp hạng di tích quốc gia.'],
    ],
  },
  'dinh-tra-co': {
    moc: [
      ['24/10/2023', 'Đình Trà Cổ được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'ho-guom': {
    moc: [
      ['1735–1739', 'Chúa Trịnh Giang dựng cung Khánh Thuỵ và đắp hai núi đất bên hồ.'],
      ['1843', 'Khắc bài ký "Đền Ngọc Sơn đế quân" khi đền Quan đế thành chùa Ngọc Sơn.'],
      ['1865', 'Nguyễn Văn Siêu đứng ra tu sửa đền Ngọc Sơn.'],
    ],
  },
  'lang-bac': {
    nguon: ['Lăng Chủ tịch Hồ Chí Minh', 'Hồ Chí Minh'],
    moc: [
      ['2/9/1945', 'Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình.'],
      ['2/9/1973', 'Khởi công Lăng tại vị trí lễ đài cũ.'],
      ['29/8/1975', 'Khánh thành Lăng, cao 21,6 m, rộng 41,2 m.'],
    ],
  },
  'chua-mot-cot': {
    moc: [
      ['1049', 'Vua Lý Thái Tông cho dựng chùa Diên Hựu, theo truyền thuyết từ một giấc mơ.'],
      ['1105', 'Vua Lý Nhân Tông hoàn thiện chùa.'],
      ['11/9/1954', 'Quân Pháp phá chùa trước khi rút khỏi Hà Nội.'],
      ['1955', 'Kiến trúc sư Nguyễn Bá Lăng dựng lại theo kiểu thời Nguyễn.'],
      ['1962', 'Xếp hạng di tích quốc gia đợt đầu.'],
    ],
  },
  'van-mieu': {
    moc: [
      ['1070', 'Vua Lý Thánh Tông cho xây Văn Miếu.'],
      ['1076', 'Lập Quốc Tử Giám bên cạnh Văn Miếu.'],
      ['1484', 'Vua Lê Thánh Tông cho dựng bia tiến sĩ đầu tiên.'],
      ['1805', 'Xây Khuê Văn Các.'],
      ['13/7/1999', 'Khởi công trùng tu khu Thái Học.'],
    ],
  },
  'hoang-thanh': {
    moc: [
      ['1010', 'Vua Lý Thái Tổ dời đô về Thăng Long.'],
      ['1428', 'Vua Lê Thái Tổ cho xây lại một loạt cung điện.'],
      ['1789', 'Quang Trung đại phá quân Thanh; kinh đô chuyển vào Phú Xuân.'],
      ['1812', 'Xây Cột cờ cùng thời với thành Hà Nội kiểu Vauban.'],
      ['12/8/2009', 'Khu Trung tâm Hoàng thành được xếp hạng Di tích quốc gia đặc biệt.'],
      ['2010', 'UNESCO công nhận Di sản văn hoá thế giới.'],
    ],
  },
  'cot-co-ha-noi': {
    moc: [
      ['1805', 'Khởi công Kỳ đài cùng thành Hà Nội.'],
      ['1812', 'Hoàn thành.'],
      ['1956', 'Cột cờ thuộc khuôn viên Bảo tàng Quân đội, đến năm 2024.'],
    ],
  },
  'cau-long-bien': {
    moc: [
      ['4/6/1897', 'Toàn quyền Đông Dương thông qua dự án và cho đấu thầu.'],
      ['1898–1902', 'Công ty Daydé & Pillé xây cầu.'],
      ['1903', 'Đưa vào sử dụng.'],
      ['1972', 'Bom Mỹ phá hỏng 1.500 m cầu và hai trụ lớn.'],
    ],
  },
  'nha-hat-lon': {
    moc: [
      ['1901', 'Khởi công theo mẫu Nhà hát Opéra Garnier ở Paris.'],
      ['1911', 'Hoàn thành.'],
      ['28/8/1945', 'Một trong những cuộc duyệt binh đầu tiên của Việt Nam Giải phóng quân.'],
      ['1946', 'Quốc hội họp tại đây, thông qua bản Hiến pháp đầu tiên.'],
      ['1995', 'Bắt đầu trùng tu do kiến trúc sư Hồ Thiệu Trị thiết kế.'],
    ],
  },
  'nha-tho-lon': {
    moc: [
      ['1884', 'Bắt đầu xây nhà thờ gạch thay nhà thờ gỗ tạm.'],
      ['1887', 'Khánh thành vào lễ Giáng Sinh.'],
      ['Thập niên 1920', 'Toà giám mục chuyển từ Sở Kiện về đây.'],
    ],
  },
  'chua-tran-quoc': {
    moc: [
      ['541–547', 'Dựng chùa Khai Quốc bên sông Hồng thời Lý Nam Đế.'],
      ['1615', 'Dời chùa vào trong đê Yên Phụ, vị trí hiện nay.'],
      ['1639', 'Trạng nguyên Nguyễn Xuân Chính soạn văn bia.'],
      ['1821', 'Vua Minh Mạng thăm chùa, ban 20 lạng bạc tu sửa.'],
      ['1998', 'Xây Bảo tháp lục độ đài sen.'],
    ],
  },
  'hoa-lo': {
    moc: [
      ['1896', 'Pháp xây nhà tù trên đất làng Hoả Lò.'],
      ['1899', 'Đưa vào sử dụng khi chưa hoàn thiện.'],
      ['3/1945', 'Hơn 100 tù chính trị vượt ngục theo đường cống ngầm.'],
      ['18/6/1997', 'Công nhận di tích lịch sử quốc gia.'],
    ],
  },
  'co-loa': {
    nguon: ['Thành Cổ Loa', 'Trận Bạch Đằng (938)'],
    moc: [
      ['Thế kỷ 3 TCN', 'An Dương Vương xây thành, kinh đô nước Âu Lạc.'],
      ['939', 'Ngô Quyền xưng vương, đóng đô tại Cổ Loa sau chiến thắng Bạch Đằng năm 938.'],
      ['27/9/2012', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'chua-huong': {
    moc: [
      ['1467', 'Vua Lê Thánh Tông đi tuần, đóng quân nghỉ ở thung lũng này.'],
      ['1947', 'Chùa bị huỷ hoại trong chiến tranh Đông Dương.'],
      ['1950', 'Máy bay Pháp ném bom san phẳng chùa Thiên Trù.'],
      ['1991', 'Khánh thành chùa Thiên Trù dựng lại.'],
    ],
  },
  'chua-thay': {
    moc: [
      ['1602', 'Phùng Khắc Khoan cho xây hai cây cầu Nhật Tiên và Nguyệt Tiên.'],
    ],
  },
  'chua-tay-phuong': {
    moc: [
      ['1632', 'Xây thượng điện 3 gian, hậu cung và hành lang 20 gian.'],
      ['1657–1682', 'Trịnh Tạc cho phá chùa cũ, xây chùa mới và tam quan.'],
      ['1794', 'Đại tu thời Tây Sơn, hình dáng còn đến nay.'],
      ['1960', 'Huy Cận viết bài thơ "Các vị La Hán chùa Tây Phương".'],
    ],
  },
  'duong-lam': {
    moc: [
      ['1684', 'Xây đình Mông Phụ.'],
      ['1947', 'Nhiều công trình bị phá trong tiêu thổ kháng chiến.'],
      ['19/5/2006', 'Làng cổ đầu tiên của Việt Nam nhận bằng di tích quốc gia.'],
    ],
  },
  'bat-trang': {
    moc: [
      ['1010', 'Vua Lý Thái Tổ dời đô về Thăng Long, thu hút thợ gốm về lập làng.'],
      ['1567', 'Nhà Minh mở lại buôn bán đường biển, gốm Việt có thêm cơ hội xuất khẩu.'],
      ['1684', 'Nhà Thanh bỏ cấm biển, gốm Việt sút giảm trên thị trường Đông Nam Á.'],
      ['1958', 'Đào sông Bắc Hưng Hải qua vùng.'],
    ],
  },
  'den-quan-thanh': {
    moc: [
      ['1010–1028', 'Đền có từ đời vua Lý Thái Tổ, thờ Huyền Thiên Trấn Vũ.'],
      ['1474', 'Dời đền về phía nam hồ Tây khi mở rộng Hoàng thành.'],
      ['1794', 'Đô đốc Tây Sơn Lê Văn Ngữ cho đúc khánh đồng lớn.'],
      ['1842', 'Vua Thiệu Trị thăm đền, ban tiền đúc vòng vàng cho tượng.'],
      ['1962', 'Xếp hạng di tích quốc gia đợt đầu.'],
    ],
  },
  'o-quan-chuong': {
    moc: [
      ['1749', 'Xây cửa ô của toà thành đất bao quanh Thăng Long.'],
      ['1817', 'Xây lại, giữ nguyên kiểu đến ngày nay.'],
      ['20/11/1873', 'Quân Pháp đánh thành Hà Nội; tên Ô Quan Chưởng gắn với viên chưởng cơ giữ cửa.'],
      ['1881', 'Tổng đốc Hoàng Diệu đặt bia cấm lính canh sách nhiễu dân.'],
    ],
  },
  'den-hat-mon': {
    moc: [
      ['9/12/2013', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'den-phu-dong': {
    moc: [
      ['1010', 'Vua Lý Thái Tổ cho dựng đền khi dời đô.'],
      ['1660', 'Dựng bia đá trong đền.'],
      ['1705', 'Tạc đôi rồng đá trên bậc thềm.'],
    ],
  },
  'dinh-tuong-phieu': {
    moc: [
      ['1430', 'Khởi công đình vào khoảng những năm này.'],
      ['18/2/2019', 'Đón bằng Di tích quốc gia đặc biệt.'],
    ],
  },
  'dinh-so': {
    moc: [
      ['1601', 'Đạo sắc phong thần cổ nhất còn giữ, trong 40 đạo sắc của đình.'],
      ['1673', 'Xây đình thờ ba vị tướng nhà Đinh.'],
      ['1980', 'Xếp hạng di tích quốc gia.'],
    ],
  },
  'go-dong-da': {
    moc: [
      ['1789', 'Quân Tây Sơn đại phá quân Thanh trong trận Ngọc Hồi – Đống Đa.'],
      ['1851', 'Mở đường, thu gom hài cốt thành gò thứ 13, gò còn lại hiện nay.'],
      ['1989', 'Lập Công viên Văn hoá Đống Đa nhân 200 năm chiến thắng.'],
    ],
  },
  'dinh-chem': {
    moc: [
      ['1888', 'Tạc tượng gỗ vợ chồng Lý Thân.'],
      ['1902', 'Dân làng nâng cả ngôi đình lên cao thêm 2,4 m bằng dụng cụ nhà nông.'],
    ],
  },
  'dinh-ha-hiep': {
    moc: [
      ['1751', 'Dân làng quyên tiền tu sửa đình.'],
      ['1771', 'Dựng bia "Tại đình bi".'],
      ['1856', 'Dựng toà tiền tế.'],
      ['1991', 'Cấp bằng di tích quốc gia.'],
      ['2020', 'Công nhận Di tích quốc gia đặc biệt.'],
    ],
  },
  'dinh-dai-phung': {
    moc: [
      ['1684', 'Tên gọi đình được định hình ít nhất từ năm này.'],
      ['2020', 'Công nhận Di tích quốc gia đặc biệt.'],
    ],
  },
  'den-dong-nhan': {
    moc: [
      ['1142', 'Theo truyền thuyết, pho tượng đá toả sáng nổi trên sông Nhị Hà.'],
      ['1819', 'Đất lở, dân làng dời đền về thôn Hương Viên.'],
      ['4/4/1926', 'Nhân dân Hà Nội làm lễ truy điệu Phan Chu Trinh tại sân đền.'],
      ['31/12/2019', 'Công nhận Di tích quốc gia đặc biệt.'],
    ],
  },
  'chua-boi-khe': {
    moc: [
      ['1338', 'Khoảng năm này dựng chùa, theo phân tích phong cách nghệ thuật.'],
      ['1454', 'Dựng bia niên hiệu Thái Hoà.'],
      ['1979', 'Xếp hạng di tích quốc gia.'],
      ['2025', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'den-bach-ma': {
    moc: [
      ['1010', 'Lý Thái Tổ đắp thành Thăng Long; truyền thuyết kể ngựa trắng chỉ chỗ đắp luỹ.'],
      ['1839', 'Tu bổ đền, dựng văn chỉ riêng.'],
    ],
  },
  'den-voi-phuc': {
    moc: [
      ['1065', 'Tương truyền dựng đền dưới đời vua Lý Thánh Tông.'],
      ['1947', 'Thực dân Pháp phá huỷ đền cũ.'],
      ['28/4/1962', 'Xếp hạng di tích lịch sử văn hoá.'],
      ['10/8/2000', 'Khởi công tu sửa đền.'],
    ],
  },
  'den-kim-lien': {
    moc: [
      ['1509', 'Vua cho xây lại đền to đẹp để tạ ơn thần Cao Sơn.'],
      ['1510', 'Sử thần Lê Tung soạn văn bia "Cao Sơn Đại Vương thần từ bi minh".'],
      ['2/2009', 'Tu bổ đình đền.'],
    ],
  },
  'den-hung': {
    moc: [
      ['19/9/1954', 'Chủ tịch Hồ Chí Minh thăm Đền Hùng, dặn dò bộ đội cùng nhau giữ nước.'],
      ['1962', 'Xếp hạng khu di tích đặc biệt của quốc gia.'],
      ['12/2004', 'Khánh thành đền Mẫu Âu Cơ trên núi Ốc Sơn.'],
      ['6/12/2012', 'UNESCO công nhận Tín ngưỡng thờ cúng Hùng Vương.'],
    ],
  },
  'tam-dao': {
    moc: [
      ['230 triệu năm trước', 'Dãy Tam Đảo hình thành từ dung nham núi lửa kỷ Trias.'],
    ],
  },
  'thap-binh-son': {
    moc: [
      ['1969', 'Nước ngập chân móng 60 cm, phải dựng khung sắt chống tháp.'],
      ['5/1972', 'Lập xưởng phục chế tháp ở Hương Canh.'],
      ['3/2016', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'thuy-dien-hoa-binh': {
    moc: [
      ['1979', 'Khởi công nhà máy với sự giúp đỡ của Liên Xô.'],
      ['1994', 'Khánh thành; cùng lúc xây đường dây 500 kV Bắc – Nam.'],
    ],
  },
  'thung-nai': {
    moc: [
      ['1979', 'Đắp đập thuỷ điện Hoà Bình, đền Thác Bờ xưa chìm dưới lòng hồ.'],
    ],
  },
  'dinh-tho-tang': {
    moc: [
      ['1964', 'Xếp hạng di tích quốc gia.'],
      ['24/12/2018', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'dinh-huong-canh': {
    moc: [
      ['1890', 'Hương Canh là lỵ sở của đạo Vĩnh Yên.'],
      ['19/12/2014', 'Trò kéo song được công nhận di sản phi vật thể quốc gia.'],
    ],
  },
  'hang-xom-trai': {
    moc: [
      ['1975', 'Phát hiện hang.'],
      ['5/1981', 'Khai quật di chỉ.'],
      ['2011', 'Xếp hạng di tích khảo cổ quốc gia.'],
    ],
  },
  'ho-ba-be': {
    moc: [
      ['Hơn 200 triệu năm trước', 'Hồ hình thành.'],
      ['1995', 'Hội nghị Hồ nước ngọt thế giới xếp vào 20 hồ cần bảo vệ.'],
      ['2004', 'Vườn quốc gia Ba Bể thành Vườn di sản ASEAN.'],
      ['27/9/2012', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'bao-tang-van-hoa-dan-toc': {
    moc: [
      ['1960', 'Xây dựng Bảo tàng Việt Bắc.'],
      ['31/3/1990', 'Đổi tên thành Bảo tàng Văn hoá các dân tộc Việt Nam.'],
    ],
  },
  'ho-nui-coc': {
    moc: [
      ['1972', 'Khởi công đập, rồi phải dừng vì Mỹ ném bom.'],
      ['10/1978', 'Lũ lịch sử trên sông Công làm vỡ hai vai đập.'],
      ['1982', 'Hoàn thành toàn bộ công trình.'],
    ],
  },
  'ai-chi-lang': {
    moc: [
      ['1285', 'Quân Trần chặn đánh quân Nguyên, giết tướng Nghê Nhuận.'],
      ['1427', 'Quân Lam Sơn chém Liễu Thăng, rồi diệt đạo viện binh ở Xương Giang.'],
      ['1804', 'Nguyễn Du đi sứ qua ải, viết thơ về Quỷ Môn.'],
    ],
  },
  'mau-son': {
    moc: [
      ['Thập niên 1990', 'Lạng Sơn xây dựng Khu du lịch Mẫu Sơn.'],
    ],
  },
  'thanh-nha-mac': {
    moc: [
      ['1592', 'Quân Trịnh Tùng chiếm Thăng Long, nhà Mạc rút lên phía bắc.'],
      ['1962', 'Thành nằm trong khu danh thắng Tam Thanh được công nhận di tích quốc gia.'],
    ],
  },
  'bac-son': {
    moc: [
      ['22/9/1940', 'Quân Nhật đánh Lạng Sơn, quân Pháp rút chạy qua Bắc Sơn.'],
      ['27/9/1940', 'Nhân dân Bắc Sơn nổi dậy khởi nghĩa.'],
    ],
  },
  'thac-ban-gioc': {
    moc: [
      ['1892', 'Pháp và nhà Thanh cắm mốc biên giới dọc sông.'],
      ['1999', 'Việt Nam và Trung Quốc ký Hiệp ước biên giới trên đất liền.'],
      ['6/2013', 'Khởi công chùa Phật Tích Trúc Lâm Bản Giốc cạnh thác.'],
    ],
  },
  'pac-bo': {
    moc: [
      ['8/2/1941', 'Bác Hồ về nước, chọn sống và làm việc tại hang Cốc Bó.'],
      ['10/5/2012', 'Pác Bó được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'nguom-ngao': {
    moc: [
      ['1921', 'Phát hiện động.'],
      ['1995', 'Hiệp hội Hang động Hoàng gia Anh đo được 2.144 m.'],
      ['1996', 'Mở cửa đón khách.'],
      ['24/1/1998', 'Xếp hạng di tích quốc gia.'],
    ],
  },
  'rung-tran-hung-dao': {
    moc: [
      ['22/12/1944', 'Thành lập Đội Việt Nam Tuyên truyền Giải phóng quân gồm 34 chiến sĩ do Võ Nguyên Giáp chỉ huy.'],
      ['1994', 'Dựng nhà bia tưởng niệm 34 chiến sĩ.'],
      ['2014', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'ho-thang-hen': {
    moc: [
      ['2000', 'Xuất hiện một giếng sụt gần 100 m ở nguồn suối, sâu 50–70 m.'],
    ],
  },
  'cot-co-lung-cu': {
    moc: [
      ['1887', 'Dựng lại cột cờ thời Pháp thuộc.'],
      ['2002', 'Trùng tu, mở rộng cột cờ.'],
      ['25/9/2010', 'Khánh thành cột cờ hiện nay.'],
    ],
  },
  'ma-pi-leng': {
    moc: [
      ['1959', 'Bắt đầu mở đường Hạnh Phúc, thanh niên xung phong thuộc 16 dân tộc tham gia.'],
      ['15/6/1965', 'Hoàn thành con đường sau gần 3 triệu ngày công, hầu hết làm bằng tay.'],
      ['16/11/2009', 'Xếp hạng danh lam thắng cảnh quốc gia.'],
    ],
  },
  'dinh-vua-meo': {
    moc: [
      ['1898', 'Khởi công dinh thự họ Vương.'],
      ['1907', 'Hoàn thành sau 9 năm.'],
      ['1923', 'Vua Khải Định tặng bức hoành phi.'],
      ['1993', 'Công nhận di tích quốc gia.'],
    ],
  },
  'pho-co-dong-van': {
    moc: [
      ['1860', 'Khoảng năm này dựng nhà ông Lương Huy Ngò, một trong những nhà cổ nhất phố.'],
      ['2006', 'Bắt đầu tổ chức "đêm phố cổ" các ngày 14, 15, 16 âm lịch.'],
    ],
  },
  'hoang-su-phi': {
    moc: [
      ['2012', 'Ruộng bậc thang ở 6 xã được công nhận di tích quốc gia.'],
      ['2017', 'Thêm 5 xã được công nhận.'],
    ],
  },
  'nha-tho-sa-pa': {
    moc: [
      ['1902', 'Hội Thừa sai Paris lập giáo xứ Sa Pa.'],
      ['1925', 'Xây nhà thờ và nhà xứ.'],
      ['1995', 'Sửa chữa nhà thờ, giáo xứ sinh hoạt trở lại.'],
    ],
  },
  'mu-cang-chai': {
    moc: [
      ['7/5/1955', 'Lập Khu tự trị Thái – Mèo ở Tây Bắc.'],
      ['9/5/1998', 'Thành lập thị trấn Mù Cang Chải.'],
    ],
  },
  'bac-ha': {
    moc: [
      ['1914', 'Khởi công dinh Hoàng A Tưởng.'],
      ['1921', 'Hoàn thành.'],
      ['1950', 'Gia đình Hoàng Yến Tchao rời dinh.'],
      ['11/6/1999', 'Xếp hạng di tích quốc gia.'],
    ],
  },
  'ho-thac-ba': {
    moc: [
      ['1971', 'Đập thuỷ điện Thác Bà hoàn tất, sông Chảy thành hồ.'],
      ['1996', 'Công nhận di tích lịch sử văn hoá quốc gia.'],
    ],
  },
  'y-ty': {
    moc: [
      ['2010', 'Bắt đầu triển khai đề án phát triển du lịch Y Tý.'],
    ],
  },
  'den-bao-ha': {
    moc: [
      ['1740–1786', 'Thời Cảnh Hưng, Bảo Hà là trung tâm của châu Văn Bàn.'],
      ['5/11/1997', 'Đền được công nhận di tích quốc gia.'],
    ],
  },
  'cau-kinh-rong-may': {
    moc: [
      ['2017', 'Khởi công.'],
      ['16/11/2019', 'Khánh thành.'],
    ],
  },
  'nha-tu-son-la': {
    moc: [
      ['1908', 'Pháp xây nhà tù, ban đầu rộng 500 m².'],
      ['1940', 'Mở rộng thêm một trại giam lớn.'],
      ['1980', 'Bảo tàng Sơn La bắt đầu phục chế nhà tù.'],
    ],
  },
  'thuy-dien-son-la': {
    moc: [
      ['29/6/2001', 'Quốc hội thông qua chủ trương đầu tư.'],
      ['2/12/2005', 'Khởi công.'],
      ['4/2010', 'Hoàn thành di dời dân khỏi lòng hồ.'],
      ['23/12/2012', 'Khánh thành, nhà máy 2.400 MW lớn nhất Đông Nam Á lúc đó.'],
    ],
  },
  'cau-kinh-bach-long': {
    moc: [
      ['2021', 'Khởi công cầu.'],
      ['29/4/2022', 'Mở cửa, được coi là cầu kính dài nhất thế giới lúc khánh thành.'],
    ],
  },
  'tuong-dai-dien-bien': {
    moc: [
      ['1954', 'Chiến thắng Điện Biên Phủ, sự kiện mà tượng đài tưởng niệm.'],
      ['30/4/2004', 'Khánh thành tượng đài đồng nhân 50 năm chiến thắng.'],
    ],
  },
  'a-pa-chai': {
    moc: [
      ['27/6/2005', 'Ba nước Việt Nam, Lào, Trung Quốc thống nhất cắm cột mốc ngã ba biên giới.'],
    ],
  },
  'him-lam': {
    moc: [
      ['13/3/1954', 'Trận Him Lam mở màn chiến dịch Điện Biên Phủ; Trần Can dẫn đầu mũi nhọn mang cờ xông lên đồn.'],
    ],
  },
  'ho-pa-khoang': {
    moc: [
      ['1974', 'Bắt đầu xây hồ.'],
      ['1979', 'Hoàn thành, tưới cho cánh đồng Mường Thanh.'],
    ],
  },
  'bitexco': {
    nguon: ['Bitexco Financial Tower'],
    moc: [
      ['31/10/2010', 'Toà nhà hoàn thành, cao nhất Việt Nam lúc đó.'],
      ['2011', 'Keangnam Hanoi Landmark Tower vượt qua, giữ ngôi cao nhất.'],
    ],
  },
  'buu-dien-thanh-pho': {
    nguon: ['Bưu điện Sài Gòn'],
    moc: [
      ['11/11/1860', 'Khởi công Sở Dây thép Sài Gòn, tiền thân của bưu điện.'],
      ['13/1/1863', 'Sở Bưu điện Sài Gòn chính thức khánh thành.'],
      ['1886–1891', 'Xây toà nhà hiện nay theo thiết kế của Vildieu và Foulhoux.'],
      ['1/7/1894', 'Sài Gòn bắt đầu dùng hệ thống điện thoại.'],
    ],
  },
  'lang-sen': {
    nguon: ['Khu di tích lịch sử Kim Liên'],
    moc: [
      ['1901', 'Dân làng dựng ngôi nhà lá năm gian mừng ông Nguyễn Sinh Sắc đỗ phó bảng.'],
      ['1901–1906', 'Hồ Chí Minh thời niên thiếu sống ở làng Kim Liên.'],
      ['29/4/1979', 'Khu di tích được công nhận di tích lịch sử văn hoá quốc gia.'],
    ],
  },
  'hoang-tru': {
    nguon: ['Hồ Chí Minh'],
    moc: [
      ['19/5/1890', 'Nguyễn Sinh Cung, sau này là Chủ tịch Hồ Chí Minh, sinh tại quê ngoại Hoàng Trù.'],
      ['1895', 'Cậu Cung rời Hoàng Trù sau những năm đầu đời ở quê ngoại.'],
    ],
  },
  'dong-tam-thanh': {
    nguon: ['Chùa Tam Thanh'],
    moc: [
      ['Thế kỷ 15', 'Tượng Phật A Di Đà được tạc vào vách đá trong động.'],
      ['1677', 'Niên đại tấm bia ma nhai cổ nhất còn lại ở đây.'],
    ],
  },
  'chua-vinh-nghiem': {
    nguon: ['Chùa Vĩnh Nghiêm (Bắc Ninh)'],
    moc: [
      ['1010–1028', 'Tương truyền chùa được dựng dưới thời Lý Thái Tổ.'],
      ['1330', 'Thiền sư Huyền Quang kế tục Pháp Loa, trở thành Tổ thứ ba của phái Trúc Lâm.'],
      ['2015', 'Chùa được xếp hạng Di tích quốc gia đặc biệt.'],
      ['2025', 'UNESCO ghi danh trong quần thể Yên Tử – Vĩnh Nghiêm – Côn Sơn, Kiếp Bạc.'],
    ],
  },
  'huu-nghi-quan': {
    nguon: ['Nam Quan'],
    moc: [
      ['1368', 'Nhà Minh đổi tên cửa ải thành Kê Lăng Quan.'],
      ['1407', 'Đổi tên thành Trấn Di Quan.'],
      ['26/6/1887', 'Pháp và nhà Thanh ký công ước hoạch định biên giới, sau đó cắm mốc.'],
      ['10/1954', 'Ải được đổi tên thành Mục Nam Quan.'],
      ['1957', 'Xây lại lầu cổng như dáng hiện nay.'],
      ['1/1965', 'Đổi tên thành Hữu Nghị Quan.'],
    ],
  },
  'cat-ba': {
    nguon: ['Vườn quốc gia Cát Bà', 'Quần đảo Cát Bà'],
    moc: [
      ['31/3/1986', 'Thành lập Vườn quốc gia Cát Bà.'],
      ['2/12/2004', 'UNESCO công nhận Khu dự trữ sinh quyển thế giới.'],
      ['2023', 'Vịnh Hạ Long – Quần đảo Cát Bà trở thành Di sản thiên nhiên thế giới.'],
    ],
  },
  'bach-dang-giang': {
    nguon: ['Quần thể di tích – danh thắng Tràng Kênh'],
    moc: [
      ['938', 'Ngô Quyền thắng quân Nam Hán trên sông Bạch Đằng.'],
      ['981', 'Lê Hoàn chống quân Tống trên dòng sông này.'],
      ['1288', 'Trần Hưng Đạo thắng quân Nguyên trong trận Bạch Đằng.'],
      ['4/11/2020', 'Khu di tích được xếp hạng cấp quốc gia.'],
    ],
  },
  'bai-coc-bach-dang': {
    nguon: ['Khu di tích lịch sử Bạch Đằng', 'Trận Bạch Đằng (1288)'],
    moc: [
      ['9/4/1288', 'Trần Hưng Đạo dùng bãi cọc và con nước, bắt hơn 400 chiến thuyền quân Nguyên.'],
      ['1953', 'Phát hiện bãi cọc Yên Giang.'],
      ['1958', 'Khai quật bãi cọc lần đầu, tiếp theo là các đợt 1969, 1976, 1984 và 1988.'],
      ['27/9/2012', 'Khu di tích Bạch Đằng được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'bao-tang-cham': {
    nguon: ['Bảo tàng Điêu khắc Chăm Đà Nẵng'],
    moc: [
      ['1902', 'Henri Parmentier đề xuất xây bảo tàng điêu khắc Chăm.'],
      ['1915–1919', 'Xây dựng và mở cửa bảo tàng.'],
      ['1936', 'Mở rộng thêm toà nhà.'],
      ['1946', 'Chiến tranh khiến nhiều hiện vật bị lấy mất.'],
      ['1948', 'Thu hồi được khoảng 150 hiện vật.'],
    ],
  },
  'lang-stor': {
    nguon: ['Đinh Núp'],
    moc: [
      ['2/5/1914', 'Đinh Núp sinh tại làng Stơr.'],
      ['1935', 'Núp dùng nỏ bắn lính Pháp chảy máu, chứng minh cho dân làng thấy có thể chống lại.'],
      ['1950–1951', 'Pháp mười lần hành quân lên đốt làng, đều bị đánh trả.'],
      ['1964', 'Anh hùng Núp sang thăm Cuba.'],
    ],
  },
  'lang-dong-khanh': {
    nguon: ['Lăng Đồng Khánh'],
    moc: [
      ['2/1888', 'Bắt đầu dựng điện Truy Tư để thờ thân phụ vua Đồng Khánh.'],
      ['1889', 'Vua Đồng Khánh mất, điện được đổi thành nơi thờ nhà vua.'],
      ['8/1916', 'Vua Khải Định cho tu sửa lăng của cha.'],
      ['7/1917', 'Phần lăng mộ hoàn tất.'],
      ['1923', 'Kết thúc các đợt tu sửa.'],
    ],
  },
  'lang-thieu-tri': {
    nguon: ['Lăng Thiệu Trị'],
    moc: [
      ['4/11/1847', 'Vua Thiệu Trị mất.'],
      ['11/2/1848', 'Khởi công xây lăng dưới thời vua Tự Đức.'],
      ['19/11/1848', 'Dựng bia do vua Tự Đức soạn, công việc xây lăng hoàn tất.'],
      ['11/12/1993', 'UNESCO ghi danh Quần thể di tích Cố đô Huế, trong đó có lăng.'],
    ],
  },
  'pu-luong': {
    nguon: ['Khu bảo tồn thiên nhiên Pù Luông'],
    moc: [
      ['1999', 'Thành lập Khu bảo tồn thiên nhiên Pù Luông.'],
    ],
  },
  'nha-tho-tac-say': {
    nguon: ['Phanxicô Xaviê Trương Bửu Diệp'],
    moc: [
      ['1/1/1897', 'Linh mục Trương Bửu Diệp sinh ra.'],
      ['1924', 'Ông được thụ phong linh mục.'],
      ['12/3/1946', 'Linh mục Trương Bửu Diệp bị sát hại khi ở lại cùng giáo dân.'],
      ['2/7/2026', 'Lễ tuyên phong chân phước cử hành tại Tắc Sậy.'],
    ],
  },
  'doi-a1': {
    nguon: ['Trận đồi A1'],
    moc: [
      ['31/3/1954', 'Quân ta đánh đồi A1, hai bên giằng co từng thước đất.'],
      ['6/5/1954', 'Khối bộc phá 1 tấn đặt trong đường hầm nổ, làm hiệu lệnh xung phong đánh chiếm đồi.'],
    ],
  },
  'ham-do-cat': {
    nguon: ['Chiến dịch Điện Biên Phủ'],
    moc: [
      ['20/11/1953', 'Quân Pháp nhảy dù xuống Điện Biên Phủ.'],
      ['13/3/1954', 'Quân đội Nhân dân Việt Nam nổ súng mở màn chiến dịch.'],
      ['7/5/1954', 'Tướng De Castries và bộ tham mưu bị bắt, quân Pháp đầu hàng.'],
    ],
  },
  'muong-phang': {
    nguon: ['Chiến dịch Điện Biên Phủ', ['Báo Nhân Dân', 'https://nhandan.vn/ve-muong-phang-nho-ghe-che-can-post751173.html']],
    moc: [
      ['14/1/1954', 'Tại hang Thẩm Púa, nơi đóng trước Mường Phăng, phổ biến phương án “đánh nhanh thắng nhanh”.'],
      ['25/1/1954', 'Đại tướng Võ Nguyên Giáp cân nhắc suốt ngày đêm rồi quyết định lui quân.'],
      ['31/1/1954', 'Sở chỉ huy chiến dịch chuyển về đóng tại Mường Phăng, ở đến 15/5/1954.'],
      ['13/3/1954', 'Mở màn chiến dịch với trận Him Lam.'],
      ['7/5/1954', 'Chiến dịch toàn thắng.'],
    ],
  },
  'dien-gio-bac-lieu': {
    nguon: ['Nhà máy điện gió Bạc Liêu'],
    moc: [
      ['9/9/2010', 'Khởi công nhà máy.'],
      ['29/5/2013', 'Những turbine đầu tiên phát điện thương mại.'],
      ['17/1/2016', 'Hoàn thành giai đoạn 2, đủ 62 turbine, công suất 99,2 MW.'],
    ],
  },
  'tan-trao': {
    nguon: ['Chiến khu Tân Trào'],
    moc: [
      ['1923', 'Dân làng dựng đình Tân Trào.'],
      ['4/6/1945', 'Hội nghị cán bộ họp tại Tân Trào, thành lập khu giải phóng.'],
      ['13/8/1945', 'Hội nghị toàn quốc của Đảng quyết định tổng khởi nghĩa.'],
      ['16/8/1945', 'Quốc dân Đại hội họp ở đình Tân Trào. Chiều cùng ngày, Quân giải phóng xuất quân dưới gốc đa.'],
      ['20/3/1961', 'Chủ tịch Hồ Chí Minh về thăm lại Tân Trào.'],
    ],
  },
  'quang-truong-lam-vien': {
    nguon: ['Quảng trường Lâm Viên', 'Hồ Xuân Hương (hồ nước)'],
    moc: [
      ['1919', 'Ngăn suối làm hồ, tiền thân của hồ Xuân Hương bên cạnh quảng trường.'],
      ['3/1932', 'Bão lớn làm vỡ cả hai đập của hồ.'],
      ['1934–1935', 'Xây đập lớn bằng đá theo thiết kế của kỹ sư Trần Đăng Khoa.'],
      ['1953', 'Hồ mang tên Xuân Hương.'],
      ['2009', 'Bắt đầu xây quảng trường.'],
    ],
  },
  'thap-vinh-hung': {
    nguon: ['Tháp Vĩnh Hưng'],
    moc: [
      ['1911', 'Lunet de Lajonquière khảo sát và công bố về tháp.'],
      ['1917', 'Henri Parmentier đến nghiên cứu.'],
      ['1992', 'Tháp được xếp hạng di tích quốc gia.'],
      ['18/7/2024', 'Xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'chua-keo-thai-binh': {
    nguon: ['Chùa Keo Thái Bình'],
    moc: [
      ['1061', 'Tương truyền Thiền sư Không Lộ dựng chùa Nghiêm Quang.'],
      ['1167', 'Chùa đổi tên thành Thần Quang Tự.'],
      ['1611', 'Lũ lớn cuốn trôi làng và chùa.'],
      ['1630–1632', 'Dựng lại chùa Keo ở vị trí hiện nay.'],
    ],
  },
  'cong-tu-bac-lieu': {
    nguon: ['Công tử Bạc Liêu'],
    moc: [
      ['1900', 'Trần Trinh Huy, người được gọi là Công tử Bạc Liêu, sinh ra.'],
      ['1/1974', 'Ông mất tại Sài Gòn.'],
    ],
  },
  'cua-lo': {
    nguon: ['Cửa Lò'],
    moc: [
      ['29/8/1994', 'Thành lập thị xã Cửa Lò.'],
      ['12/3/2009', 'Cửa Lò được công nhận đô thị loại III.'],
    ],
  },
  'do-son': {
    nguon: ['Đồ Sơn (quận)'],
    moc: [
      ['1687', 'Newton nhắc đến thuỷ triều ở “Batsha”, vùng cửa sông gần Đồ Sơn, trong cuốn Principia.'],
      ['1688', 'Nhà hàng hải Anh William Dampier đến vùng này.'],
    ],
  },
  'phong-nha': {
    nguon: ['Vườn quốc gia Phong Nha – Kẻ Bàng'],
    moc: [
      ['2003', 'UNESCO công nhận Di sản thiên nhiên thế giới nhờ giá trị địa chất, địa mạo.'],
      ['4/2009', 'Đoàn thám hiểm Hiệp hội Hang động Hoàng gia Anh công bố Sơn Đoòng là hang lớn nhất thế giới.'],
      ['3/7/2015', 'UNESCO công nhận lần thứ hai với tiêu chí đa dạng sinh học, sinh thái.'],
    ],
  },
  'thap-banh-it': {
    nguon: ['Tháp Bánh Ít'],
    moc: [
      ['Cuối thế kỷ 11 – đầu thế kỷ 12', 'Người Chăm xây cụm tháp trên đỉnh đồi.'],
    ],
  },
  'thap-duong-long': {
    nguon: ['Tháp Dương Long'],
    moc: [
      ['Cuối thế kỷ 12', 'Người Chăm dựng ba ngọn tháp.'],
    ],
  },
  'thap-hoa-lai': {
    nguon: ['Tháp Hòa Lai'],
    moc: [
      ['Thế kỷ 9', 'Người Chăm xây cụm tháp.'],
    ],
  },
  'thap-po-rome': {
    nguon: ['Tháp Po Rome'],
    moc: [
      ['Thế kỷ 17', 'Tháp được xây để thờ vua Po Rome.'],
    ],
  },
  'thien-cam': {
    nguon: ['Thiên Cầm'],
    moc: [
      ['3/10/2003', 'Thành lập thị trấn Thiên Cầm.'],
    ],
  },
  'den-mai-hac-de': {
    nguon: ['Mai Hắc Đế'],
    moc: [
      ['670', 'Mai Thúc Loan sinh ra. Sử liệu còn bàn cãi khởi nghĩa Hoan Châu nổ ra đúng năm nào.'],
      ['722', 'Nhà Đường huy động 10 vạn quân do Dương Tư Húc chỉ huy sang đàn áp.'],
      ['723', 'Tương truyền Mai Thiếu Đế tiếp tục chống trả tới năm này.'],
      ['2013', 'Nghệ An kỷ niệm 1300 năm khởi nghĩa Hoan Châu.'],
    ],
  },
  'hai-thuong-lan-ong': {
    nguon: ['Hải Thượng Lãn Ông'],
    moc: [
      ['1724', 'Lê Hữu Trác sinh ra.'],
      ['1746', 'Ông rời quân đội, về Hương Sơn nuôi mẹ.'],
      ['1782', 'Ông nhận lệnh triệu về kinh chữa bệnh trong phủ chúa Trịnh.'],
      ['1783', 'Viết xong Thượng kinh ký sự.'],
      ['1791', 'Đại danh y Hải Thượng Lãn Ông qua đời.'],
    ],
  },
  'fansipan': {
    nguon: ['Fansipan'],
    moc: [
      ['1905', 'Người Pháp chinh phục đỉnh Fansipan.'],
      ['1909', 'Phép đo thời Pháp cho kết quả 3143 m.'],
      ['2013', 'Khởi công cáp treo Fansipan.'],
      ['2016', 'Khánh thành cáp treo.'],
      ['6/2019', 'Công bố độ cao mới: 3147,3 m.'],
    ],
  },
  'dong-khe': {
    nguon: ['Chiến dịch Biên giới'],
    moc: [
      ['13/9/1950', 'Chủ tịch Hồ Chí Minh ra mặt trận Đông Khê trực tiếp theo dõi trận mở màn.'],
      ['16/9/1950', 'Pháo nổ mở màn chiến dịch. Trong trận này Trần Cừ lấy thân lấp lỗ châu mai, La Văn Cầu chặt cánh tay bị thương để đánh tiếp.'],
      ['14/10/1950', 'Chiến dịch Biên giới kết thúc.'],
    ],
  },
  'den-hai-ba-trung-me-linh': {
    nguon: ['Hai Bà Trưng', 'Đền Hai Bà Trưng (Hạ Lôi)'],
    moc: [
      ['40', 'Trưng Trắc và Trưng Nhị khởi nghĩa chống nhà Đông Hán. Trưng Trắc xưng Vương.'],
      ['42', 'Nhà Hán sai Mã Viện đem quân sang đánh.'],
      ['43', 'Hai Bà thất thế ở Cấm Khê và tử trận.'],
      ['1980', 'Đền được công nhận di tích lịch sử - văn hoá cấp quốc gia.'],
    ],
  },
  'la-vang': {
    nguon: ['Đức Mẹ La Vang'],
    moc: [
      ['1798', 'Các tín hữu tin rằng Đức Mẹ hiện ra tại nơi họ lánh nạn cấm đạo.'],
      ['1901', 'Đại hội La Vang đầu tiên, mừng khánh thành nhà thờ ngói.'],
      ['20/8/1928', 'Khánh thành đền thánh mới theo đồ án của kiến trúc sư Carpentier.'],
      ['1961', 'Nhà thờ được tôn phong Vương cung thánh đường.'],
      ['1972', 'Bom đạn làm sập thánh đường, chỉ còn tháp chuông.'],
    ],
  },
  'rung-sac': {
    nguon: ['Khu dự trữ sinh quyển rừng ngập mặn Cần Giờ'],
    moc: [
      ['1966–1975', 'Đặc công Rừng Sác đánh gần 400 trận lớn nhỏ.'],
      ['23/9/1973', 'Đoàn 10 đặc công Rừng Sác được phong Anh hùng Lực lượng vũ trang nhân dân.'],
      ['1979', 'Thành phố phát động trồng lại rừng Cần Giờ.'],
      ['21/1/2000', 'UNESCO công nhận khu dự trữ sinh quyển đầu tiên của Việt Nam.'],
    ],
  },
  'hoanh-son-quan': {
    nguon: [['Báo Nhân Dân', 'https://nhandan.vn/qua-deo-ngang-ghe-hoanh-son-quan-post806655.html'], 'Dãy núi Hoành Sơn'],
    moc: [
      ['Thế kỷ 16', 'Nguyễn Bỉnh Khiêm khuyên Nguyễn Hoàng: “Hoành Sơn nhất đái, vạn đại dung thân”.'],
      ['1833', 'Vua Minh Mạng cho xây Hoành Sơn Quan để kiểm soát người qua lại.'],
      ['8/2004', 'Hầm đường bộ Đèo Ngang hoàn thành.'],
    ],
  },
  'bia-le-loi': {
    nguon: ['Hai bài thơ khắc trên vách núi của Lê Lợi'],
    moc: [
      ['1431', 'Lê Lợi đi đánh dẹp Đèo Cát Hãn, cho khắc thơ lên vách đá bên sông Đà.'],
      ['1981', 'Bia được công nhận Di tích lịch sử cấp quốc gia.'],
      ['2012', 'Di dời bia lên cao 500 m cách chỗ cũ để tránh ngập lòng hồ thuỷ điện Sơn La.'],
      ['2016', 'Bia được công nhận Bảo vật quốc gia.'],
    ],
  },
  'nha-mac-duong-kinh': {
    nguon: ['Từ đường họ Mạc'],
    moc: [
      ['2009', 'Khu tưởng niệm được đưa vào danh mục công trình kỷ niệm 1000 năm Thăng Long - Hà Nội.'],
      ['2010', 'Thanh Định Nam đao được đưa từ Nam Định về đây thờ và trưng bày.'],
      ['2020', 'Định Nam đao được công nhận Bảo vật quốc gia.'],
    ],
  },
  'chua-ba-thien-hau': {
    nguon: ['Thiên Hậu Cung (Phú Cường)'],
    moc: [
      ['1923', 'Bốn bang người Hoa chung sức dựng lại chùa ở vị trí hiện nay.'],
    ],
  },
  'dao-che-thanh-chuong': {
    nguon: ['Hồ Cầu Cau'],
    moc: [
      ['1963', 'Đắp hồ Cầu Cau lấy nước tưới cho vùng lân cận.'],
      ['2003', 'Đường Hồ Chí Minh đi ngang khu vực hồ, du khách dần biết đến các đảo chè.'],
    ],
  },
  'kim-binh': {
    nguon: ['Đại hội Đảng Cộng sản Việt Nam lần thứ II'],
    moc: [
      ['11–19/2/1951', 'Đại hội đại biểu toàn quốc lần thứ II của Đảng họp tại xã Vinh Quang, huyện Chiêm Hoá.'],
    ],
  },
  'dak-to': {
    nguon: ['Chiến dịch Đăk Tô – Tân Cảnh (1967)', 'Chiến dịch Đăk Tô (1972)'],
    moc: [
      ['3–22/11/1967', 'Trận Đăk Tô – Tân Cảnh giữa Quân Giải phóng và quân đội Mỹ.'],
      ['23/4/1972', '15 giờ, pháo binh Quân Giải phóng bắn vào căn cứ Tân Cảnh.'],
      ['24/4/1972', 'Xe tăng T-54 dẫn bộ binh đánh vào. Trưa hôm đó, căn cứ Tân Cảnh thất thủ.'],
    ],
  },
  'tuong-dai-me-thu': {
    nguon: ['Nguyễn Thị Thứ', ['VOV', 'https://english.vov.vn/en/photos/heroic-vietnamese-mother-monument-inaugurated-289452.vov']],
    moc: [
      ['17/12/1994', 'Mẹ Nguyễn Thị Thứ được trao danh hiệu Bà mẹ Việt Nam anh hùng. Mẹ có chồng, 9 con trai, một con rể và 2 cháu ngoại là liệt sĩ.'],
      ['27/7/2009', 'Khởi công tượng đài lấy nguyên mẫu Mẹ Thứ.'],
      ['10/12/2010', 'Mẹ Thứ qua đời tại Đà Nẵng.'],
      ['24/3/2015', 'Khánh thành Tượng đài Mẹ Việt Nam anh hùng.'],
    ],
  },
  'lo-gach-mang-thit': {
    nguon: ['Làng gạch Mang Thít'],
    moc: [
      ['Đầu thế kỷ 20', 'Nghề làm gạch gốm hình thành ở Mang Thít.'],
      ['1960–1980', 'Thời hoàng kim của làng gạch.'],
      ['Từ những năm 1990', 'Vật liệu mới và giá nguyên liệu tăng khiến nhiều lò tắt lửa.'],
    ],
  },
  'doi-che-tan-cuong': {
    nguon: ['Trà Tân Cương'],
    moc: [
      ['1920–1922', 'Ông Đội Năm (Võ Văn Thiệt) đưa giống chè về vùng này.'],
      ['10/2007', 'Trà Tân Cương được đăng ký chỉ dẫn địa lý.'],
      ['2011', 'Thái Nguyên lần đầu tổ chức Festival trà Quốc tế.'],
    ],
  },
  'mai-chau': {
    nguon: ['Mai Châu (huyện)'],
    moc: [
      ['1886', 'Mai Châu là một trong 5 châu của phủ Chợ Bờ khi lập tỉnh Mường, tiền thân tỉnh Hoà Bình.'],
      ['21/9/1956', 'Huyện Mai Đà chia thành hai huyện Đà Bắc và Mai Châu.'],
    ],
  },
  'bien-ho': {
    nguon: ['Biển Hồ (xã)'],
    moc: [
      ['1990', 'Biển Hồ được công nhận di tích.'],
    ],
  },
  'atk-hiep-hoa': {
    nguon: ['An toàn khu II'],
    moc: [
      ['1938', 'Hoàng Quốc Việt về vùng Hoàng Vân gây dựng cơ sở cách mạng.'],
      ['Đầu 1944', 'Trung ương công nhận Hiệp Hoà, Phổ Yên, Phú Bình là An toàn khu dự bị.'],
      ['15–20/4/1945', 'Hội nghị quân sự cách mạng Bắc Kỳ lần thứ nhất họp tại làng Liễu Ngạn.'],
      ['1/6/1945', 'Lực lượng vũ trang xuất phát từ đình Vân Xuyên giành chính quyền ở huyện lỵ Hiệp Hoà.'],
    ],
  },
  'tay-thien': {
    nguon: ['Khu di tích và danh thắng Tây Thiên', 'Thiền viện Trúc Lâm Tây Thiên', 'Đại Bảo Tháp Tây Thiên'],
    moc: [
      ['1991', 'Khu danh thắng Tây Thiên được xếp hạng cấp quốc gia.'],
      ['4/4/2004', 'Khởi công Thiền viện Trúc Lâm Tây Thiên.'],
      ['25/11/2005', 'Khánh thành thiền viện.'],
      ['2011', 'Động thổ xây Đại Bảo Tháp.'],
      ['23/12/2015', 'Tây Thiên – Tam Đảo được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'den-giong': {
    nguon: ['Đền Sóc', 'Hội Gióng'],
    moc: [
      ['1962', 'Đền Sóc được xếp hạng di tích lịch sử văn hoá quốc gia.'],
      ['2010', 'UNESCO vinh danh Hội Gióng là Di sản văn hoá phi vật thể đại diện của nhân loại.'],
      ['2014', 'Đền được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'ghenh-rang': {
    nguon: ['Ghềnh Ráng Tiên Sa'],
    moc: [
      ['11/11/1940', 'Nhà thơ Hàn Mặc Tử mất tại Trại phong Quy Hoà.'],
      ['1959', 'Mộ Hàn Mặc Tử được cải táng về Ghềnh Ráng.'],
      ['11/1991', 'Ghềnh Ráng được xếp hạng thắng cảnh quốc gia.'],
    ],
  },
  'ta-dung': {
    nguon: ['Vườn quốc gia Tà Đùng'],
    moc: [
      ['2002', 'Thành lập ban quản lý khu bảo tồn Tà Đùng.'],
      ['8/2/2018', 'Tà Đùng được chuyển hạng thành vườn quốc gia.'],
    ],
  },
  'quan-ba': {
    nguon: ['Cao nguyên đá Đồng Văn'],
    moc: [
      ['3/10/2010', 'Cao nguyên đá Đồng Văn, nơi có Núi Đôi Quản Bạ, được công nhận Công viên địa chất toàn cầu.'],
    ],
  },
  'chua-chen-kieu': {
    nguon: ['Chùa Sà Lôn'],
    moc: [
      ['1815', 'Tương truyền chùa được dựng bằng cây lá.'],
      ['1969', 'Sư cả Tăng Đuch quyết định dựng lại chùa sau khi chánh điện bị bom đạn đánh sập.'],
      ['1980', 'Việc xây dựng cơ bản hoàn thành. Thiếu kinh phí, nhà chùa lấy chén dĩa kiểu trang trí.'],
      ['20/11/2012', 'Chùa được xếp hạng di tích cấp tỉnh.'],
    ],
  },
  'truong-bon': {
    nguon: [['Báo Tiền Phong', 'https://tienphong.vn/dang-huong-tuong-niem-13-liet-si-o-truong-bon-post1886596.tpo'], ['Báo Nhân Dân', 'https://nhandan.vn/ocop/truong-bon-mot-huyen-thoai-trong-chien-tranh-chong-my-cuu-nuoc-post780346.html']],
    moc: [
      ['31/10/1968', '13 thanh niên xung phong Đại đội 317 hy sinh khi đang san lấp hố bom giữ thông đường 15A.'],
      ['12/1/1996', 'Truông Bồn được công nhận di tích lịch sử quốc gia.'],
      ['23/9/2008', 'Truy tặng danh hiệu Anh hùng Lực lượng vũ trang nhân dân cho 14 thanh niên xung phong Đại đội 317.'],
    ],
  },
  'nguc-kon-tum': {
    nguon: [['Báo Nhân Dân', 'https://nhandan.vn/ocop/kon-tum-to-chuc-le-ky-niem-90-nam-cuoc-dau-tranh-luu-huyet-tai-nguc-kon-tum-post677916.html'], ['TTXVN', 'https://www.vietnamplus.vn/ky-niem-cuoc-dau-tranh-luu-huyet-tai-nguc-kon-tum-post119837.vnp']],
    moc: [
      ['1915–1917', 'Thực dân Pháp xây nhà ngục.'],
      ['12/12/1931', 'Cuộc đấu tranh lưu huyết: tù chính trị phản đối bị đưa đi làm đường, nhiều người ngã xuống.'],
      ['16/12/1931', 'Tù nhân tiếp tục tuyệt thực.'],
      ['16/11/1988', 'Xếp hạng Di tích lịch sử quốc gia.'],
    ],
  },
  'ta-thiet': {
    nguon: [['Báo Nhân Dân', 'https://nhandan.vn/manh-dat-cuoi-day-truong-son-post750525.html'], ['VOV', 'https://vov.vn/chinh-tri/ve-ta-thiet-tham-bo-chi-huy-quan-giai-phong-mien-nam-397111.vov']],
    moc: [
      ['7/4/1972', 'Lộc Ninh được giải phóng. Sau đó Bộ Tư lệnh Miền dời về Tà Thiết.'],
      ['1975', 'Tà Thiết là nơi tập kết lực lượng chuẩn bị Chiến dịch Hồ Chí Minh.'],
      ['16/11/1988', 'Căn cứ được công nhận di tích cấp quốc gia.'],
    ],
  },
  'chuong-thien': {
    nguon: [['Báo Thanh tra', 'https://thanhtra.com.vn/an-sinh-AFA9C5670/ve-noi-chien-thang-75-luot-tieu-doan-dich-98BC9812.html']],
    moc: [
      ['1973', 'Quân dân miền Tây đánh bại kế hoạch bình định Chương Thiện với 75 lượt tiểu đoàn.'],
      ['9/12/2013', 'Di tích được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'di-tich-viet-lao': {
    nguon: [['Báo Nhân Dân', 'https://nhandan.vn/khu-di-tich-lich-su-cach-mang-viet-nam-lao-don-nhan-bang-xep-hang-di-tich-quoc-gia-dac-biet-post712686.html']],
    moc: [
      ['1948', 'Thành lập Ban xung phong Lào Bắc gồm 14 đồng chí Việt Nam và Lào.'],
      ['2012', 'Bản Lao Khô được xếp hạng Di tích lịch sử cấp quốc gia.'],
      ['18/1/2022', 'Thủ tướng ký quyết định xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'tien-luc': {
    nguon: [['Báo Nhân Dân', 'https://nhandan.vn/cay-da-huong-tien-luc-post420830.html'], ['TTXVN', 'https://www.vietnamplus.vn/cay-da-huong-nghin-nam-tuoi-bau-vat-linh-thieng-cua-vung-dat-bac-ninh-post1146118.vnp']],
    moc: [
      ['Thời Lê Cảnh Hưng (1740–1786)', 'Tương truyền nhà vua phong cây dã hương là “Quốc chúa đô mộc Dã Đại vương”.'],
      ['2012', 'Cây được công nhận Cây di sản Việt Nam.'],
      ['26/11/2024', 'Cụm đền, đình, chùa Tiên Lục cùng cây dã hương được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'nga-ba-dong-duong': {
    nguon: [['VOV', 'https://vov5.vov.gov.vn/discovery-vietnam/border-marker-between-vietnam-laos-cambodia-witnesses-trust-solidarity-and-peace-1744510.vov5']],
    moc: [
      ['18/1/2008', 'Khánh thành cột mốc ba biên giới Việt Nam – Lào – Campuchia, dựng ở độ cao 1.086 m.'],
    ],
  },
  'atk-dinh-hoa': {
    nguon: [['Báo Văn Hóa', 'https://baovanhoa.vn/van-hoa/bien-dia-chi-do-atk-dinh-hoa-thanh-diem-den-van-hoa-lich-su-hap-dan-172951.html'], ['Tạp chí Công Thương', 'https://tapchicongthuong.vn/den-tin-keo-huyen-thoai--thay-suc-manh-nhan-dan-49254.htm']],
    moc: [
      ['20/5/1947', 'Chủ tịch Hồ Chí Minh về ở và làm việc tại đồi Khau Tý.'],
      ['6/12/1953', 'Tại lán Tỉn Keo, Bộ Chính trị quyết định mở chiến dịch Điện Biên Phủ.'],
      ['10/5/2012', 'ATK Định Hoá được xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'co-to': {
    nguon: [['Báo Nhân Dân', 'https://nhandan.vn/ocop/khu-luu-niem-chu-tich-ho-chi-minh-tren-dao-co-to-duoc-xep-hang-di-tich-quoc-gia-dac-biet-post696221.html'], ['SGGP', 'https://www.sggp.org.vn/tuong-dai-bac-ho-tren-dao-co-to-post795855.html']],
    moc: [
      ['9/5/1961', 'Chủ tịch Hồ Chí Minh ra thăm quân dân đảo Cô Tô.'],
      ['1968', 'Bắt đầu xây khu lưu niệm và tượng Bác, khi Người còn sống.'],
      ['1997', 'Khu lưu niệm được công nhận di tích quốc gia.'],
      ['18/1/2022', 'Thủ tướng ký quyết định xếp hạng Di tích quốc gia đặc biệt.'],
    ],
  },
  'dong-kinh-chu': {
    nguon: [['Báo Tiền Phong', 'https://tienphong.vn/bao-vat-thi-thu-co-trong-nam-thien-de-luc-dong-post1891230.tpo']],
    moc: [
      ['1368', 'Niên đại văn bia cổ nhất trong động, bút tích của Phạm Sư Mạnh đời Trần.'],
      ['25/12/2017', 'Hệ thống bia ma nhai được công nhận Bảo vật quốc gia.'],
      ['2025', 'UNESCO ghi danh động trong quần thể Yên Tử – Vĩnh Nghiêm – Côn Sơn, Kiếp Bạc.'],
    ],
  },
  'lang-tranh-dong-ho': {
    nguon: [['SGGP', 'https://www.sggp.org.vn/unesco-ghi-danh-nghe-lam-tranh-dan-gian-dong-ho-vao-danh-sach-di-san-can-bao-ve-khan-cap-post827752.html']],
    moc: [
      ['2012', 'Nghề làm tranh Đông Hồ vào Danh mục Di sản văn hoá phi vật thể quốc gia.'],
      ['9/12/2025', 'UNESCO ghi danh nghề vào danh sách di sản cần bảo vệ khẩn cấp.'],
    ],
  },
  'den-cuong': {
    nguon: [['Báo Quân đội Nhân dân', 'https://en.qdnd.vn/culture-sports/sports/spring-pilgrims-to-cuong-temple-commemorate-king-thuc-an-duong-vuong-381561'], 'Đền Cuông'],
    moc: [
      ['Đầu thế kỷ 19', 'Phạm Đình Hổ nhắc đến đền trong sách Vũ Trung tuỳ bút.'],
      ['1864', 'Vua Tự Đức cho trùng tu đền quy mô lớn.'],
    ],
  },
  'khuoi-ky': {
    nguon: [['VnExpress', 'https://vnexpress.net/lang-da-co-o-cao-bang-4336257.html']],
    moc: [
      ['Khoảng thế kỷ 16', 'Theo lời kể trong vùng, nhà sàn đá xuất hiện khi nhà Mạc lên Cao Bằng.'],
      ['2008', 'Khuổi Ky được công nhận làng văn hoá truyền thống tiêu biểu.'],
    ],
  },
};
