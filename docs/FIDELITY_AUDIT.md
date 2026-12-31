# Khảo sát độ chân thực và ba nguyên mẫu

Ngày 31/12/2026, nhánh `feat/vietnam-history-experience`. Số đo hình ảnh lấy ở mức Cao, 1280×720, bằng WebGL phần mềm (SwiftShader). Số lệnh vẽ và tam giác dùng được để so sánh; **tốc độ khung hình trên card đồ hoạ thật và điện thoại thật chưa được đo**.

## Đã tốt, giữ nguyên

- Kết xuất: bộ đệm HalfFloat có MSAA, SSAO, tia nắng qua không khí, bloom, làm nét, ánh sáng môi trường (PMREM) riêng cho từng buổi, hai bản đồ bóng gần và xa. Không có lý do đổi engine.
- Vật liệu ảnh chụp CC0 của Poly Haven, có vân li ti khi nhìn gần và cạnh sờn trong shader.
- Độ phân giải tự hạ theo tốc độ, bốn mức chất lượng, instancing cho cây, cỏ, xe, người ở xa.
- 371 nơi đều có hàm dựng riêng, đi bộ tới được mọi điểm tham quan và có kiểm thử cho việc đó.

## Hạn chế độ chân thực

| Vấn đề | Nguyên nhân | Tình trạng |
| --- | --- | --- |
| Tường, gạch sạch và đều màu | Không có lớp phong hoá theo loại công trình | Đã sửa chung (`k.reu`, `PHONG_HOA`) |
| Cỏ dại cao ở mọi nơi, kể cả sân di tích | Mật độ cỏ không theo loại nơi | Đã sửa quanh khu trung tâm (`k.xen`, mặc định 48 m); lối vào xa hơn vẫn là cỏ dại |
| Tán lá quá tươi; cây trên đồi to như cây gần | Màu và cỡ cây không đổi theo khoảng cách | Đã sửa chung |
| Nhà phố từ bản đồ thật mọc trên đồi dựng tay | Lớp nhà không biết tới đồi | Đã sửa chung |
| Khuê Văn Các sai tỉ lệ | Dựng theo trí nhớ hình dáng | Đã dựng lại theo số đo |
| Tháp Chăm đỏ, thẳng, mới | Dùng khối hộp trơn | Mỹ Sơn đã dựng lại; 13 nơi tháp Chăm khác **chưa** |
| Vào Bản Giốc không thấy thác | Tre, quán nằm giữa tầm nhìn | Đã sửa; các thác khác **chưa soát** |
| Trong hang vẫn nghe chim | Chỉ xét `k.cave`, trong khi hang dựng bằng `k.hang` | Đã sửa |
| Tán cây nhìn gần vẫn vón cục | Lá là tấm phẳng xếp cụm | **Chưa sửa** |

## Cần thay thế, cần bổ sung

- Thay: tháp Chăm còn lại bằng `kalanMon`; cổng và gác của các di tích có số đo công bố bằng cách làm như Khuê Văn Các.
- Bổ sung: bản vẽ đo đạc hoặc ảnh được phép dùng cho 87 nơi mức 1; người có chuyên môn thẩm định; giọng đọc người thật; tiếng thu tại chỗ.

## Rủi ro hiệu năng

- Văn Miếu nặng nhất trong nhóm đo, gần 7 triệu tam giác ở mức Cao. Máy yếu cần mức Vừa hoặc Thấp; chế độ Tự động đã lo việc hạ mức.
- Chi tiết thêm vào phải đổi bằng việc bỏ bớt thứ không nhìn thấy. Mỹ Sơn và Bản Giốc nhẹ hơn trước dù chi tiết hơn vì bớt nhà, bớt cỏ cao.

## Ba nguyên mẫu

| Cảnh | Lệnh vẽ trước → sau | Tam giác trước → sau |
| --- | ---: | ---: |
| Văn Miếu, từ cổng | 1061 → 1075 | 6,65 → 6,98 triệu |
| Khuê Văn Các | 866 → 878 | 5,69 → 6,68 triệu |
| Mỹ Sơn, nhóm B, C, D | 398 → 251 | 5,30 → 3,06 triệu |
| Bản Giốc, điểm xuất phát | 639 → 496 | 5,00 → 4,95 triệu |

Trái là trước, phải là sau.

### 1. Khuê Văn Các, Văn Miếu – công trình lịch sử

![Khuê Văn Các](anh/truoc-sau-van-mieu-kvc.jpg)

Cạnh nền 6,8 m, trụ 1 m; các tỉ lệ còn lại đo trên ảnh Léon Busy 1915 (CC0), sai số khoảng 5 %. Một nguồn khác ghi trụ 0,85 m. Nguồn: [Wikipedia tiếng Việt](https://vi.wikipedia.org/wiki/V%C4%83n_Mi%E1%BA%BFu_%E2%80%93_Qu%E1%BB%91c_T%E1%BB%AD_Gi%C3%A1m), [VietnamPlus](https://www.vietnamplus.vn/khue-van-cac-hon-cot-van-hien-cua-thu-do-nghin-nam-tuoi-post1145743.vnp), [Hoa Tiêu](https://hoatieu.vn/tim-hieu-ve-van-mieu-quoc-tu-giam-217965).

### 2. Mỹ Sơn – quần thể trong cảnh quan rộng

![Mỹ Sơn](anh/truoc-sau-my-son-b.jpg)

Tháp xây theo từng hàng gạch, thân mòn, tầng trên thắt lại, tường sụt, đồi có rừng. Dáng tháp C1 đo trên ảnh; kích thước từng tháp nhóm B, C, D **không tìm được nguồn** nên là phỏng dựng. Tháp G4 là bản quét năm 2019. Nguồn: [Smarthistory](https://smarthistory.org/my-son-hindu-temple-complex/), [Wikipedia](https://vi.wikipedia.org/wiki/Th%C3%A1nh_%C4%91%E1%BB%8Ba_M%E1%BB%B9_S%C6%A1n).

### 3. Thác Bản Giốc – cảnh tự nhiên

![Thác Bản Giốc](anh/truoc-sau-thac-ban-gioc-a.jpg)

Mở tầm nhìn từ điểm xuất phát, tia nước kéo dài, bụi nước ở chân thác, vách nhiều rêu và cây. Chiều cao trong các nguồn chênh nhau: 30 m ([Wikipedia](https://en.wikipedia.org/wiki/Ban_Gioc%E2%80%93Detian_Falls)), 53 m ([VOV](https://vov.vn/du-lich/toan-canh-thac-ban-gioc-hung-vy-noi-bien-cuong-677017.vov)), 60 m ([Kiến Thức](https://kienthuc.net.vn/kho-tri-thuc/kham-pha-de-nhat-danh-thang-tren-que-huong-cach-mang-cao-bang-1102803.html)); cảnh dùng khoảng 30 m. Mới ở mức 2: chưa đo tỉ lệ từ ảnh, vách và mép bậc còn đều hơn ngoài đời.

## Kiểm chứng

- Vitest đạt toàn bộ. Khi máy quá tải, bài ruộng bậc thang trong `troi.test.ts` quá hạn 5 giây một lần; chạy lại riêng thì đạt.
- E2E bản build bằng Chromium: máy tính, iPhone 13 giả lập, 13 trang, các tình huống mất WebGL và mất mạng đều đạt.
- Mở lần lượt 371 cảnh ở mức Vừa: không lỗi JS, shader, WebGL. Trung bình 687 lệnh vẽ, 3,13 triệu tam giác, bằng lần quét trước đợt này. Nặng nhất: Văn Miếu 7,5 triệu tam giác, đình Đình Bảng 1.515 lệnh vẽ.
- Đổi qua lại Ngọ Môn và Văn Miếu tám lần: bộ nhớ đứng yên ở khoảng 247 và 320 MB.

## Lộ trình ưu tiên

1. Áp cách làm của Mỹ Sơn cho 13 nơi tháp Chăm còn lại.
2. 22 nơi hạng S chưa tới mức 3: đo tỉ lệ trên ảnh được phép dùng, sửa từng chi tiết, ghi căn cứ vào `REVIEWED` trong `src/data/knowledge/fidelity.ts`.
3. Tán cây gần: thay cụm lá phẳng bằng nhánh lá nhiều lớp, đo lại tam giác.
4. Soát tầm nhìn từ điểm xuất phát của các thác, hồ, hang.
5. 44 nơi hạng A, rồi hạng B. Hạng C chờ có tư liệu, không làm đẹp khi chưa biết hình dáng thật.

Danh sách đầy đủ: [FIDELITY_REGISTRY.md](FIDELITY_REGISTRY.md).
