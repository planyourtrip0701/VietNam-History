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
| Tháp Chăm đỏ, thẳng, mới | Dùng khối hộp trơn, chung một khuôn | Đã dựng lại: Mỹ Sơn, 10 nơi tháp Chăm Chót Mạt, Vĩnh Hưng; Cát Tiên chỉ chỉnh gò chính và linga (xem mục Tháp gạch) |
| Vào Bản Giốc không thấy thác | Tre, quán nằm giữa tầm nhìn | Đã sửa; các thác khác **chưa soát** |
| Trong hang vẫn nghe chim | Chỉ xét `k.cave`, trong khi hang dựng bằng `k.hang` | Đã sửa |
| Tán cây nhìn gần vón cục | Mỗi cụm lá chỉ có hai tấm phẳng lớn, không có nhánh; mọi nơi dùng chung một dáng cây | Đã thay bằng cây sinh từ cấu trúc cành (`src/world/cay.ts`) |
| Bãi đất trơ giữa rừng | Vùng trũng hơn 2 cm bị coi là mép nước | Đã sửa: chỉ mép ao, sông mới lộ bùn |
| Tán cây xuyên nhà, gốc trùng nhau | Rải cây không xét bề rộng tán | Đã sửa (`tanhNha` trong `kit.ts`) |
| Chậu cảnh bày ở phế tích | Dùng chung bộ đồ vật với đền, lăng | Đã bỏ ở nhóm tháp cổ |

## Cần thay thế, cần bổ sung

- Thay: cổng và gác của các di tích có số đo công bố bằng cách làm như Khuê Văn Các.
- Bổ sung: bản vẽ đo đạc hoặc ảnh được phép dùng cho 87 nơi mức 1; người có chuyên môn thẩm định; giọng đọc người thật; tiếng thu tại chỗ.

## Rủi ro hiệu năng

- Văn Miếu nặng nhất trong nhóm đo, khoảng 6,7 triệu tam giác ở mức Cao. Máy yếu cần mức Vừa hoặc Thấp; chế độ Tự động đã lo việc hạ mức.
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

## Tháp gạch ở 13 nơi

Các bản ghi trước gọi chung là "13 nơi tháp Chăm". Đúng ra có 10 nơi là tháp Chăm; Chót Mạt và Vĩnh Hưng thuộc văn hoá Óc Eo và giai đoạn sau đó, còn chủ nhân thánh địa Cát Tiên vẫn được tranh luận.

Mỗi tháp có một hồ sơ hình dáng riêng trong `src/kit/ho-so-thap.ts`: bề ngang, chia tầng, số trụ ốp, kiểu vòm cửa giả, tháp góc, kiểu đỉnh, độ mòn, màu gạch. Phần dựng hình dùng chung nằm ở `src/kit/thap-gach.ts` và xếp theo từng hàng gạch.

| Nơi | Dựa vào số đo đã công bố | Phỏng dựng |
| --- | --- | --- |
| Ponagar | Tháp chính khoảng 23 m; nguồn khác 25 m | Bề ngang, các tháp phụ, phù điêu |
| Po Klong Garai | 20,5 m; 9,31 m; 8,56 m | Bề ngang, tượng trên cửa |
| Po Sah Inư | 15 m; nguồn khác 16 m; tháp nhỏ khoảng 5 m | Tháp thứ hai, hoa văn |
| Tháp Đôi | 20 m và 18 m; nguồn khác 25 m và 23 m | Bề ngang, tượng góc |
| Bánh Ít | Cổng 13 m, tháp chính 22 m; nguồn khác gần 30 m | Bề ngang, khoảng cách giữa các tháp |
| Dương Long | 39 m và 32 m (trước đây dựng 37 m và 31 m) | Bề ngang, đá chạm |
| Tháp Nhạn | 23,5 m, cạnh chân 10 m | Trang trí; chưa có ảnh rõ để so |
| Po Rome | 16,5 m; nguồn khác chỉ 8 m | Trang trí; chưa có ảnh rõ để so |
| Hòa Lai | Không có số đo | Toàn bộ kích thước; chưa có ảnh rõ để so |
| Đồng Dương | Không có số đo cho phần còn đứng | Chiều cao mảng tường, chỗ sứt |
| Chót Mạt | Cạnh 5 m, cao trên 10 m | Chia tầng, hoa văn |
| Vĩnh Hưng | Thân 5,6 × 6,9 m, cao 8,2 m; nguồn khác khoảng 10 m | Bệ (dựng gần đúng), vị trí sứt |
| Cát Tiên | Linga 2,1 m, yoni 2,26 m, gò chính 12 × 12 m, tường 2–2,5 m | Các gò phụ, khung cửa đá. Không dựng lại toàn bộ: tường sụt dùng từ đợt trước |

![Tháp trước và sau](anh/truoc-sau-thap.jpg)

Nguồn: Wikipedia tiếng Việt ([Hòa Lai](https://vi.wikipedia.org/wiki/Th%C3%A1p_H%C3%B2a_Lai), [Dương Long](https://vi.wikipedia.org/wiki/Th%C3%A1p_D%C6%B0%C6%A1ng_Long), [Po Klong Garai](https://vi.wikipedia.org/wiki/Th%C3%A1p_Po_Klong_Garai), [Po Rome](https://vi.wikipedia.org/wiki/Th%C3%A1p_Po_Rome), [Nhạn](https://vi.wikipedia.org/wiki/Th%C3%A1p_Nh%E1%BA%A1n), [Chót Mạt](https://vi.wikipedia.org/wiki/Th%C3%A1p_Ch%C3%B3t_M%E1%BA%A1t), [Vĩnh Hưng](https://vi.wikipedia.org/wiki/Th%C3%A1p_V%C4%A9nh_H%C6%B0ng)), [Po Nagar](https://en.wikipedia.org/wiki/Po_Nagar), [VnExpress về Tháp Đôi](https://vnexpress.net/net-dep-thap-cham-4241744.html), [PLO về Cát Tiên](https://plo.vn/ve-cat-tien-tham-di-tich-ngan-nam-post759844.html).

## Thực vật và cảnh quan

`src/kit/moi-truong.ts` xếp mỗi nơi vào một trong chín môi trường, từ loại đất, nước, độ dốc và loại di tích; một số nơi ghi tay theo vị trí thật. Môi trường quyết định dáng tán, cỡ, mật độ, màu lá, cỏ, dương xỉ và rêu gốc cây. Đây là phân loại sinh cảnh, **không phải định danh loài**: các dáng cây lá rộng không gắn với tên loài nào.

| Môi trường | Số nơi |
| --- | ---: |
| Khuôn viên di tích được chăm sóc | 126 |
| Ven sông | 46 |
| Ven biển | 45 |
| Khu di tích đô thị | 44 |
| Rừng núi | 35 |
| Rừng nhiệt đới | 29 |
| Đồng bằng | 24 |
| Địa hình đá | 15 |
| Vùng khô hạn, thảm thưa | 7 |

- Cành lá vẽ bằng mã (`scripts/build_la.py`), không lấy từ ảnh nào.
- Đếm trên cả 371 nơi, trước → sau: tán xuyên nhà 76 → 2 cây (Tam Đảo, chùa Dơi), gốc nằm trong tường 6 → 0, gốc trùng nhau 278 → 34. Cây lớn 165.956 → 137.982; bụi 140.278 → 152.475. Cách đếm là hình học trên dữ liệu cảnh, không phải soi mắt từng nơi.

![Cây trước và sau](anh/truoc-sau-cay.jpg)

## Kiểm chứng

- Vitest: 24 tệp, 833 bài đạt, chạy khi không ai sửa code.
- E2E bản build bằng Chromium: máy tính, iPhone 13 giả lập, 13 trang, các tình huống mất WebGL và mất mạng đều đạt.
- Mở lần lượt 371 cảnh ở mức Vừa: không lỗi JS, shader, WebGL. 273 cảnh mở trên bản dựng ngay trước khi sửa tháp Vĩnh Hưng và bệ tượng Mỹ Sơn, 98 cảnh trên bản sau đó; hai nơi này được chụp kiểm tra lại riêng.
- Đổi qua lại Ngọ Môn và Văn Miếu tám lần ở mức Thấp: bộ nhớ đứng yên ở khoảng 234 và 307 MB.
- Mức Thấp, Vừa, Cao, Rất cao đều dựng được ở Mỹ Sơn, Cúc Phương, Ponagar.
- Ảnh thu nhỏ mới chụp lại cho 44 nơi (tháp gạch, rừng nhiệt đới, vùng khô); các nơi khác vẫn là ảnh với cây kiểu cũ.

| Đo trước → sau | Lệnh vẽ | Tam giác |
| --- | --- | --- |
| 371 cảnh, mức Vừa, trung bình | 687 → 720 | 3,13 → 2,97 triệu |
| 51 góc máy, mức Cao, trung bình | 596 → 645 | 3,84 → 3,24 triệu |
| Văn Miếu, cổng | 993 → 1.054 | 6,63 → 6,11 triệu |
| Mỹ Sơn, lối vào | 613 → 727 | 5,89 → 4,58 triệu |
| Bản Giốc, lối vào | 496 → 561 | 4,95 → 3,36 triệu |
| Tràng An | 871 → 994 | 5,02 → 3,41 triệu |
| Ngọ Môn | 968 → 1.012 | 5,16 → 4,63 triệu |
| Tháp Dương Long, lối vào | 567 → 613 | 3,12 → 3,84 triệu |

Số lệnh vẽ tăng khoảng 5–8% vì mỗi cảnh có nhiều dáng cây hơn. Trên cùng 273 cảnh, số ảnh vật liệu gần như không đổi (116 → 114), số hình khối tăng từ 311 lên 334. Thời gian vào cảnh trên máy đo không đổi đáng kể (trung vị 6,4 → 6,2 giây ở nhóm tháp, 8,8 → 9,2 giây ở nhóm còn lại, dựng bằng CPU). **Chưa đo tốc độ khung hình trên GPU thật.**

## Đợt hình ảnh cao cấp: năm nơi làm chuẩn

Chuẩn hình ảnh: [ART_DIRECTION.md](ART_DIRECTION.md). Ảnh chụp ở mức Cao, cùng vị trí máy, trước là commit `e15a082`. Ảnh trước chụp buổi trưa vì đó là giờ mặc định cũ; ảnh sau chụp ở giờ mặc định mới của từng nơi. Một phần khác biệt về màu vì vậy đến từ giờ trong ngày, không phải từ mô hình.

### Vấn đề tìm thấy khi khảo sát

| Vấn đề | Nguyên nhân | Đã làm |
| --- | --- | --- |
| Sơn Đoòng cháy sáng màu cam, vân đá kéo sọc, măng đá hình xoắn đều | Đèn đặt sát đất, vân đá không lặp theo chiều cao, măng đá dựng từ một công thức đều | Nắng trưa qua hố sụt, đèn trắng dịu, vân lặp đúng tỉ lệ, măng đá không đều |
| Thác là các dải rời | Mỗi đoạn một tấm phẳng | Tấm nước liền theo mép đá, hơi nước, bọt |
| Mọi nơi cùng một ánh trưa gắt | Giờ mặc định cố định | Giờ hợp với từng nơi, thêm Nắng chiều |
| Vạch sơn đường chạy lên gạch, mép cỏ thẳng như kẻ | Lớp sơn không xét vật liệu, mép nền không có biến thiên | Chỉ sơn trên nhựa đường, mép lồi lõm có đất và rêu |
| Dương xỉ khổng lồ và mảng xanh phẳng trên núi đá vôi | Bụi nhỏ bị phóng to, mảng cây xa là một màu | Cây có thân cành ở gần, vòm tán có sáng tối ở xa |
| Lá nhìn gần là tấm phẳng | Thẻ lá phẳng ở mọi khoảng cách | Tấm lá cong trong 24 m ở mức Cao và Rất cao |

### Đánh giá

Thang 1 đến 10, do người làm tự chấm khi so ảnh, **không phải số đo và chưa có chuyên gia thẩm định**. Cột hiệu năng dựa vào lệnh vẽ và tam giác.

| Nơi | Hình ảnh | Đúng lịch sử | Môi trường | Hiệu năng |
| --- | --- | --- | --- | --- |
| Văn Miếu | 6,5 → 7,5 | 7 → 7 | 6 → 7 | 5 → 5 |
| Mỹ Sơn | 6 → 7 | 7 → 7 | 6 → 7 | 6 → 6 |
| Bản Giốc | 5,5 → 7 | 6 → 6 | 5,5 → 7 | 7 → 6,5 |
| Tràng An | 5,5 → 7 | 6 → 6 | 5 → 7 | 6,5 → 6 |
| Sơn Đoòng | 3 → 6,5 | 4 → 5,5 | 3 → 6,5 | 8 → 7 |

Cột lịch sử gần như đứng yên vì đợt này không sửa kiến trúc. Sơn Đoòng tăng do bỏ dừa và lối lát gạch trong hang, và vì hố sụt đã có rừng.

![Văn Miếu](anh/hinh-anh-van-mieu.jpg)

![Mỹ Sơn](anh/hinh-anh-my-son.jpg)

![Bản Giốc](anh/hinh-anh-thac-ban-gioc.jpg)

![Tràng An](anh/hinh-anh-trang-an.jpg)

![Sơn Đoòng](anh/hinh-anh-son-doong.jpg)

### Số đo trước → sau

Trung bình 15 góc máy (năm nơi, ba khoảng cách), 1280×720.

| Mức | Lệnh vẽ | Tam giác | Texture |
| --- | --- | --- | --- |
| Thấp | 182 → 184 | 1,04 → 1,03 triệu | 62 → 61 |
| Vừa | 296 → 312 | 1,83 → 1,99 triệu | 89 → 89 |
| Cao | 462 → 478 | 2,94 → 3,39 triệu | 93 → 93 |
| Rất cao | 463 → 480 | 3,07 → 3,59 triệu | 93 → 93 |

Mức Cao và Rất cao nặng hơn khoảng 15 đến 17% tam giác, chủ yếu do cành lá cong và cây trên vách đá. Mức Thấp không nặng thêm. Nặng nhất vẫn là cổng Văn Miếu: 6,68 triệu ở mức Cao.

### Kiểm chứng đợt này

- Vitest: 25 tệp, 839 bài đạt, chạy ở commit `431a857`. Sau đó chỉ sửa một nhãn nút trong `src/ui/hud.ts`, không bài Vitest nào kiểm phần đó.
- E2E ở `86b5990`: máy tính 12 bước, iPhone 13 giả lập 12 bước, 13 trang, các tình huống mất WebGL và mất mạng đều đạt. Lượt đầu nhóm điện thoại hỏng vì một nút bị đổi tên; đã trả lại tên cũ trong ứng dụng, không sửa bài thử.
- Mở lần lượt 371 cảnh ở mức Vừa trên `86b5990`: không lỗi JS, shader, WebGL. Trung bình 720 → 739 lệnh vẽ, 2,97 → 3,19 triệu tam giác. Tăng nhiều nhất: đền Bạch Mã (+1,34 triệu), mũi Cà Mau (+1,16 triệu).
- Đổi qua lại Ngọ Môn và Văn Miếu tám lần ở mức Thấp: bộ nhớ đứng yên ở khoảng 235 và 307 MB.
- Chưa đo: FPS và bộ nhớ trên card đồ hoạ thật, điện thoại thật.

## Lộ trình ưu tiên

1. Tìm ảnh được phép dùng và số đo cho Hòa Lai, Po Rome, Nhạn, Đồng Dương, Cát Tiên.
2. 22 nơi hạng S chưa tới mức 3: đo tỉ lệ trên ảnh được phép dùng, sửa từng chi tiết, ghi căn cứ vào `REVIEWED` trong `src/data/knowledge/fidelity.ts`.
3. Nơi nào có tư liệu về thảm thực vật thì thay dáng cây chung bằng loài cụ thể, có ghi nguồn.
4. Soát tầm nhìn từ điểm xuất phát của các thác, hồ, hang.
5. 44 nơi hạng A, rồi hạng B. Hạng C chờ có tư liệu, không làm đẹp khi chưa biết hình dáng thật.

Danh sách đầy đủ: [FIDELITY_REGISTRY.md](FIDELITY_REGISTRY.md).
