# Khảo sát hình ảnh 371 địa điểm (Phase 0)

Khảo sát trên mã `177e747`, ngày 01/01/2027. Mỗi nơi chụp ba góc: điểm vào, góc vừa và góc gần; mức Vừa, 768×432, giờ mặc định của nơi đó, WebGL phần mềm. 371/371 nơi dựng được, không lỗi. Số đo máy nằm ở `docs/audit/audit-371.json`; tệp này sinh bởi `scripts/build_audit.mjs`.

**Giới hạn cần biết**

- Bốn điểm hình ảnh (1–5) do người làm dự án tự chấm bằng mắt trên ba ảnh đó, chưa qua người có chuyên môn. 3 là “nhận ra được, còn thấy rõ là mô hình”; 5 là “gần như ảnh chụp”.
- Góc vừa và góc gần do máy tự chọn. 14 nơi không có góc vừa, 16 nơi không có góc gần; vài nơi máy chọn trúng nhà phố cạnh di tích, đã ghi chú.
- Số tam giác và lượt vẽ dùng để so sánh. **Chưa có FPS trên card đồ hoạ thật hay điện thoại thật.**

## Kết quả chung

| Tiêu chí | Trung bình | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kiến trúc | 2.86 | 0 | 107 | 208 | 56 | 0 |
| Môi trường | 2.92 | 0 | 43 | 313 | 15 | 0 |
| Vật liệu | 2.95 | 1 | 37 | 312 | 21 | 0 |
| Chi tiết | 2.77 | 1 | 146 | 162 | 62 | 0 |

## Vấn đề chính, theo mức ảnh hưởng

1. **Dùng chung khuôn kiến trúc.** Trái quy tắc “không dùng một mẫu chung cho nhiều di tích”. Kích thước, số gian và mặt bằng có khác nhau, nhưng đứng trước cửa thì gần như một toà nhà, cùng bộ hoành phi, câu đối, đèn lồng, lỗ bộ, hạc.

| Khuôn | Số nơi |
| --- | ---: |
| Đền, văn miếu (`den-dinh.cum`) | 34 |
| Đình làng (`den-dinh.cumDinh`) | 11 |
| Nhà trưng bày (`chien-tranh.baoTang`) | 23 |
| Chùa Khmer (`landmarks.chuaKhmer`) | 4 |

![Mười tám nơi dùng ba khuôn](anh/p0-khuon-chung.jpg)

2. **Một loại đá cho mọi thứ.** Cả 371 nơi chỉ có một ảnh đá: khối sa thạch thô xếp lớn. Nó được dán lên cả bậc thềm, tảng kê cột, bia, tượng, cột cờ, tường bê tông, nên mặt đá đục phẳng trông như tường đá hộc và sáng bệch.
3. **Bảy bộ vật liệu cho mọi vùng miền.** Chưa tách đá xanh đục, đá ong, bê tông, ngói lưu ly, gạch lát. Chưa dùng ảnh nén cho GPU (KTX2).
4. **Trong nhà trống.** Mảng tường kem trơn, cột quá to và bóng đều; chồng rường, cốn, ván chạm gần như không có ở đình làng.
5. **Hơi nước thác thành mảng trắng đục** ở Sìn Suối Hồ, Đatanla, Cát Cát.
6. **Vách núi kéo vân và loang tím, vàng** ở Fansipan, Ô Quy Hồ, Mã Pì Lèng, Núi Cấm.
7. **Vật che góc vào:** cột đèn ở Sầm Sơn, Đồ Sơn, Lăng Cô, Nhà hát Hải Phòng; cột trơn ở chợ Bến Thành; thân cây ở nhà cổ Huỳnh Thủy Lê.
8. **Chưa có Heritage Mode và Cinematic Mode:** màu phim đang nằm cứng trong bước làm nét.

Đang tốt, giữ nguyên: tháp gạch cổ, Văn Miếu, nhà trăm cột, Bưu điện thành phố; cây cỏ; ánh sáng và bóng; instancing và tự hạ độ phân giải.

## Hai mươi nơi làm trước

Chọn từ hạng S (24 nơi, bỏ Mỹ Sơn, Po Klong Garai, Văn Miếu đã làm ở đợt trước và Dinh Độc Lập, Điện Thái Hoà đang đạt khá), thêm Đình Bảng vì sửa nó là mở khoá 11 ngôi đình.

| # | Địa điểm | Hạng | KT MT VL CT | Còn thiếu |
| ---: | --- | --- | --- | --- |
| 1 | Ngọ Môn – Đại Nội Huế | S | 3 3 3 3 | gạch, đá thanh và ngói lưu ly chưa đúng chất, nội thất lầu còn sơ |
| 2 | Thành nhà Hồ | S | 3 3 2 3 | nhà trưng bày riêng, đá theo loại; cổng thiếu khối đá lớn đúng cỡ, cảnh thưa |
| 3 | Chùa Cầu | S | 3 3 3 3 | mố cầu đá, ngói âm dương, ván sàn cần đúng chất |
| 4 | Đình làng Đình Bảng | B | 2 3 3 4 | khung đình và đồ thờ riêng |
| 5 | Thác Bản Giốc | S | 3 3 3 3 | hơi nước thác |
| 6 | Chùa Keo Thái Bình | S | 3 3 3 3 | ảnh đối chiếu |
| 7 | Lăng Khải Định | S | 3 3 2 3 | đá thanh thô và sáng, thiếu chạm |
| 8 | Động Phong Nha | S | 3 3 3 2 | chi tiết gần |
| 9 | Vịnh Hạ Long | S | 3 3 3 2 | chi tiết gần |
| 10 | Đồi A1 | S | 2 3 3 2 | nhà trưng bày riêng, chi tiết gần, ảnh đối chiếu |
| 11 | Đền Hùng | S | 3 3 3 3 | ảnh đối chiếu |
| 12 | Chùa Thiên Mụ | S | 3 3 3 3 | gạch tháp và đá bậc chưa đúng chất |
| 13 | Thành Cổ Loa | S | 3 3 3 3 | đá theo loại |
| 14 | Hoàng thành Thăng Long | S | 3 3 3 3 | đá theo loại |
| 15 | Lăng Minh Mạng | S | 3 3 3 3 | đá thanh và ngói lưu ly chưa đúng chất |
| 16 | Lăng Tự Đức | S | 3 3 3 3 | đá thanh, bi đình và hồ Lưu Khiêm cần soát |
| 17 | Pác Bó – suối Lê-nin | S | 3 3 3 3 | lòng suối, đá ngập nước cần soát gần |
| 18 | Địa đạo Củ Chi | S | 3 3 3 3 | lòng địa đạo cần soát gần |
| 19 | Phố cổ Hội An | S | 3 3 3 4 | mặt nhà lặp, ngói âm dương chưa đúng chất |
| 20 | Tràng An | S | 3 4 3 2 | chi tiết gần |

### Năm nơi chuẩn

| Nơi | Đại diện cho | Căn cứ dùng được |
| --- | --- | --- |
| Ngọ Môn | Cung điện, gạch vồ, ngói lưu ly | Kích thước nền đài, số cột, niên đại đã công bố |
| Thành nhà Hồ | Đá khối lớn | Kích thước cổng, vòm, khối đá đã công bố |
| Chùa Cầu | Gỗ, cầu, phố cổ | Kích thước và hồ sơ trùng tu 2022–2024 |
| Đình Đình Bảng | Kết cấu gỗ đình làng | Số gian, nhà sàn, hơn 60 cột lim |
| Thác Bản Giốc | Nước, đá vôi, hơi nước | Bề rộng, chiều cao; các nguồn lệch nhau |

![Năm nơi chuẩn trước khi sửa](anh/p0-nam-noi-chuan.jpg)

## Thứ tự làm

1. Sổ tài nguyên và chuẩn nghiệm thu; bộ đá mới; hơi nước thác.
2. Năm nơi chuẩn, có ảnh trước và sau cùng góc.
3. Mười lăm nơi còn lại trong nhóm đầu.
4. Tách khuôn đình, khuôn đền, nhà trưng bày theo vùng.
5. Heritage Mode và Cinematic Mode, rồi mở rộng theo từng lô tới đủ 371 nơi.

## Đã sửa sau khảo sát

Các điểm trong bảng phía dưới là điểm lúc khảo sát, chưa chấm lại.

- Mười một đình không còn chung một khuôn: số gian, chiều sâu, cao sàn, kiểu vách, gác thờ và sân khác nhau theo tư liệu từng nơi.
- Chùa Cầu và cổng thành nhà Hồ dựng lại theo ảnh và số đo.
- Tường đá tách thành năm loại: đá đục, khối đá có mạch, đá hộc, đá ong, bê tông.
- Vách núi hết ngả tím vàng và bớt kéo vân. Cát biển mịn hơn, Bãi Sao trắng hơn.
- Gành Đá Đĩa có cột nhỏ, thấp, nứt ngang; cây cổ thụ Cát Tiên có thớ dọc; hàng rào dâm bụt ở Làng Sen, Hoàng Trù thành bụi lá thật.
- Chiếc ô che lối vào bến Ninh Kiều đã dời. Khi lùi máy gặp cột đèn hay thân cây, máy tự nhích lên trước.
- Hơi nước thác theo đúng cỡ thác, Đatanla không còn bị phủ trắng.

## Bảng từng nơi

KT: kiến trúc. MT: môi trường. VL: vật liệu. CT: chi tiết. “Tin cậy sử liệu” lấy từ `docs/FIDELITY_REGISTRY.md`. “Tư liệu”: mức có sẵn nguồn và ảnh để đối chiếu. “Hiệu năng”: số tam giác và lượt vẽ lớn nhất trong ba góc. In đậm là năm nơi chuẩn.

### Thiên nhiên (63)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cực Tây A Pa Chải | B | 2 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.7tr/401 | công trình chính riêng, chi tiết gần |
| Vườn quốc gia Bạch Mã | B | 3 | 3 | 3 | 3 | vừa | vừa | nhẹ 1.8tr/416 | – |
| Biển Hồ Pleiku | B | 3 | 4 | 3 | 2 | vừa | vừa | nhẹ 1.2tr/378 | chi tiết gần |
| Bình Liêu | B | 3 | 3 | 3 | 3 | vừa | vừa | nhẹ 1.2tr/316 | – |
| Vườn quốc gia Cát Tiên | B | 2 | 4 | 2 | 2 | vừa | vừa | vừa 2.3tr/411 | công trình chính riêng, chi tiết gần; gốc cổ thụ là nón trơn |
| Núi lửa Chư Đăng Ya | C | 2 | 3 | 3 | 2 | thấp | vừa | vừa 2.3tr/541 | công trình chính riêng, chi tiết gần |
| Vườn quốc gia Cúc Phương | C | 3 | 4 | 3 | 3 | vừa | thấp | vừa 2.3tr/378 | ảnh đối chiếu |
| Đá Ba Chồng | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.1tr/520 | chi tiết gần |
| Đảo chè Thanh Chương | C | 2 | 3 | 3 | 3 | vừa | thấp | nhẹ 1.4tr/320 | công trình chính riêng, ảnh đối chiếu |
| Đèo Ô Quy Hồ | C | 3 | 3 | 2 | 2 | thấp | vừa | nhẹ 1.8tr/426 | hơi nước thác; đá loang tím |
| Cao nguyên Mộc Châu | C | 3 | 3 | 2 | 2 | thấp | vừa | nhẹ 1.4tr/421 | chi tiết gần |
| Động Kính Chủ | C | 3 | 3 | 3 | 2 | vừa | thấp | vừa 2.5tr/487 | chi tiết gần, ảnh đối chiếu |
| Động Thiên Đường | A | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.4tr/273 | chi tiết gần |
| Thác Dray Nur | C | 3 | 3 | 3 | 2 | thấp | vừa | vừa 1.8tr/451 | hơi nước thác |
| Đỉnh Fansipan | B | 3 | 2 | 2 | 2 | vừa | vừa | vừa 2.3tr/543 | bối cảnh, chi tiết gần; đá loang vàng tím |
| Gành Đá Đĩa | B | 2 | 2 | 1 | 2 | vừa | vừa | nhẹ 1.5tr/305 | công trình chính riêng, bối cảnh, chi tiết gần; cột bazan ra hình hộp, vân đá nứt sai kiểu |
| Hang Con Moong | C | 3 | 3 | 3 | 2 | vừa | thấp | vừa 2.5tr/462 | chi tiết gần, ảnh đối chiếu |
| Hang Múa | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/420 | – |
| Hang Sửng Sốt | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.3tr/356 | chi tiết gần |
| Hang Xóm Trại | C | 3 | 3 | 3 | 2 | vừa | thấp | vừa 2.2tr/533 | chi tiết gần, ảnh đối chiếu |
| Hồ Ba Bể | A | 2 | 4 | 3 | 3 | vừa | vừa | vừa 2.2tr/458 | công trình chính riêng |
| Hồ Dầu Tiếng | B | 2 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.4tr/389 | công trình chính riêng, chi tiết gần |
| Hồ Lắk | B | 3 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.3tr/333 | chi tiết gần |
| Hồ Núi Cốc | B | 2 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.2tr/402 | công trình chính riêng, chi tiết gần |
| Hồ Pá Khoang | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 2.1tr/430 | công trình chính riêng, chi tiết gần |
| Hồ Thác Bà | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 1.4tr/466 | công trình chính riêng, chi tiết gần |
| Hồ Thang Hen | C | 2 | 4 | 3 | 3 | vừa | thấp | vừa 2.3tr/404 | công trình chính riêng, ảnh đối chiếu |
| Ruộng bậc thang Hoàng Su Phì | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/565 | – |
| Núi Langbiang | C | 3 | 3 | 3 | 3 | thấp | vừa | nhẹ 1.8tr/358 | – |
| Đèo Mã Pí Lèng | B | 3 | 3 | 2 | 2 | vừa | vừa | vừa 1.9tr/479 | chi tiết gần; vách đá kéo vân |
| Măng Đen | C | 3 | 3 | 3 | 3 | thấp | vừa | nhẹ 1.7tr/381 | hơi nước thác |
| Núi Mẫu Sơn | C | 3 | 3 | 3 | 2 | vừa | thấp | nhẹ 1.2tr/376 | chi tiết gần, ảnh đối chiếu |
| Mù Cang Chải | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/557 | – |
| Đồi cát Mũi Né | C | 3 | 3 | 2 | 2 | thấp | vừa | nhẹ 1.0tr/320 | chi tiết gần; cồn cát thiếu gợn |
| Hồ Na Hang – Lâm Bình | C | 2 | 3 | 3 | 2 | thấp | vừa | vừa 1.9tr/441 | công trình chính riêng, hơi nước thác |
| Ngũ Hành Sơn | A | 3 | 3 | 3 | 2 | vừa | vừa | nặng 3.5tr/630 | chi tiết gần |
| Động Ngườm Ngao | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.0tr/415 | chi tiết gần |
| Núi Bà Rá | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.1tr/373 | chi tiết gần |
| Núi Mắt Thần | C | 3 | 4 | 3 | 2 | thấp | vừa | nhẹ 1.6tr/391 | chi tiết gần |
| Núi Non Nước | C | 3 | 3 | 3 | 3 | vừa | thấp | vừa 1.7tr/557 | ảnh đối chiếu |
| Động Phong Nha | S | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.4tr/482 | chi tiết gần |
| Pú Đao | C | 3 | 3 | 3 | 2 | thấp | thấp | nhẹ 1.2tr/380 | chi tiết gần, ảnh đối chiếu |
| Núi đôi Quản Bạ | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.9tr/624 | chi tiết gần |
| Rừng dừa Bảy Mẫu | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 2.2tr/724 | công trình chính riêng, chi tiết gần |
| Căn cứ Rừng Sác Cần Giờ | B | 3 | 3 | 3 | 3 | vừa | vừa | nhẹ 1.5tr/432 | – |
| Rừng thông Bản Áng | C | 3 | 3 | 3 | 2 | thấp | vừa | nhẹ 1.5tr/387 | chi tiết gần |
| Rừng tràm Trà Sư | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.4tr/493 | chi tiết gần |
| Hang Sơn Đoòng | A | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.3tr/288 | chi tiết gần |
| Suối cá thần Cẩm Lương | C | 3 | 3 | 3 | 3 | thấp | thấp | vừa 2.3tr/485 | ảnh đối chiếu |
| Hồ Tà Đùng | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.7tr/477 | chi tiết gần |
| Tà Xùa | C | 3 | 4 | 3 | 3 | thấp | vừa | vừa 1.1tr/493 | – |
| Tam Cốc – Bích Động | B | 3 | 4 | 3 | 2 | vừa | vừa | vừa 2.3tr/682 | chi tiết gần |
| Thị trấn Tam Đảo | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 3.0tr/662 | hơi nước thác |
| **Thác Bản Giốc** | S | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/406 | hơi nước thác |
| Thác Dải Yếm | C | 3 | 3 | 3 | 2 | thấp | vừa | vừa 2.0tr/465 | hơi nước thác |
| Thác Datanla | C | 3 | 3 | 2 | 2 | thấp | vừa | vừa 2.0tr/455 | hơi nước thác; hơi nước thành mảng trắng đục |
| Thác Pongour | C | 3 | 3 | 3 | 2 | thấp | vừa | vừa 2.2tr/434 | hơi nước thác |
| Thạch Động Hà Tiên | C | 3 | 3 | 3 | 2 | thấp | vừa | vừa 2.1tr/493 | chi tiết gần |
| Thung Nai – hồ Hòa Bình | B | 2 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.5tr/393 | công trình chính riêng, chi tiết gần |
| Vườn quốc gia Tràm Chim | B | 2 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.3tr/387 | công trình chính riêng, chi tiết gần |
| Tràng An | S | 3 | 4 | 3 | 2 | vừa | vừa | vừa 2.5tr/599 | chi tiết gần |
| Rừng U Minh Hạ | B | 3 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.1tr/280 | chi tiết gần |
| Đầm Vân Long | C | 2 | 4 | 3 | 2 | vừa | thấp | vừa 2.7tr/536 | công trình chính riêng, chi tiết gần, ảnh đối chiếu |

### Đền, đình, văn miếu (56)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Đàn Nam Giao | A | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.3tr/736 | chi tiết gần |
| Đền An Xá (Đậu An) | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.4tr/582 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Đền Bà Triệu | B | 3 | 3 | 3 | 4 | vừa | vừa | vừa 1.9tr/601 | – |
| Đền Bạch Mã | B | 2 | 2 | 3 | 2 | vừa | vừa | nặng 3.1tr/869 | công trình chính riêng, bối cảnh, chi tiết gần; góc tự động trúng nhà phố |
| Đền Bảo Hà | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.6tr/577 | công trình chính riêng, ảnh đối chiếu |
| Đền Bia – Đại danh y Tuệ Tĩnh | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.2tr/549 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Đền Cao An Phụ | C | 3 | 3 | 3 | 3 | vừa | thấp | nhẹ 1.6tr/429 | đá theo loại, ảnh đối chiếu |
| Đền Cửa Ông | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 1.8tr/461 | công trình chính riêng, ảnh đối chiếu |
| Đền Cuông | B | 3 | 3 | 3 | 4 | vừa | khá | vừa 1.6tr/469 | – |
| Đền Đa Hòa | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.7tr/584 | khung đền và đồ thờ riêng |
| Đền Đô | A | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.7tr/739 | khung đền và đồ thờ riêng |
| Đền Hai Bà Trưng – Đồng Nhân | C | 2 | 3 | 3 | 2 | vừa | thấp | vừa 2.6tr/774 | khung đền và đồ thờ riêng, chi tiết gần, ảnh đối chiếu |
| Đền Gióng Sóc Sơn | C | 3 | 2 | 3 | 3 | vừa | thấp | vừa 2.7tr/684 | bối cảnh, ảnh đối chiếu; sườn đồi loang lổ |
| Đền Hai Bà Trưng – Mê Linh | A | 2 | 3 | 3 | 2 | vừa | khá | vừa 2.8tr/716 | khung đền và đồ thờ riêng, chi tiết gần |
| Đền Hát Môn | B | 2 | 2 | 3 | 3 | vừa | vừa | vừa 2.2tr/573 | khung đền và đồ thờ riêng, bối cảnh |
| Đền Hùng | S | 3 | 3 | 3 | 3 | vừa | thấp | vừa 2.4tr/558 | ảnh đối chiếu |
| Đền Kim Liên | C | 2 | 3 | 3 | 2 | vừa | thấp | vừa 2.2tr/740 | khung đền và đồ thờ riêng, chi tiết gần, ảnh đối chiếu |
| Đền thờ Lê Hoàn | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.3tr/610 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Đền thờ Vua Mai Hắc Đế | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/540 | khung đền và đồ thờ riêng |
| Lăng mộ và đền thờ Nguyễn Xí | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/623 | khung đền và đồ thờ riêng |
| Đền Ông Hoàng Mười | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/594 | khung đền và đồ thờ riêng |
| Đền Phù Đổng | A | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.7tr/782 | khung đền và đồ thờ riêng |
| Đền Quán Thánh | B | 3 | 3 | 3 | 4 | vừa | vừa | vừa 2.2tr/656 | – |
| Đền Trần Nam Định | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.4tr/626 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Đền Trần Thái Bình | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.4tr/535 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Đền Trần Thương | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.5tr/524 | khung đền và đồ thờ riêng |
| Đền Trạng Trình Nguyễn Bỉnh Khiêm | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.4tr/642 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Đền Voi Phục | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/813 | khung đền và đồ thờ riêng |
| Đền Xám | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.4tr/686 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Điện Hòn Chén | A | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/527 | – |
| Dinh Cậu | B | 3 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.6tr/440 | đá theo loại, chi tiết gần |
| Đình Chèm | B | 2 | 3 | 3 | 4 | vừa | vừa | vừa 2.5tr/623 | khung đình và đồ thờ riêng |
| Đình Đại Phùng | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 2.5tr/706 | khung đình và đồ thờ riêng, ảnh đối chiếu |
| **Đình làng Đình Bảng** | B | 2 | 3 | 3 | 4 | vừa | vừa | vừa 2.4tr/752 | khung đình và đồ thờ riêng |
| Đình Hạ Hiệp | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 2.5tr/707 | khung đình và đồ thờ riêng, ảnh đối chiếu |
| Cụm đình Hương Canh | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 2.5tr/737 | khung đình và đồ thờ riêng, ảnh đối chiếu |
| Đình So | A | 2 | 3 | 3 | 4 | vừa | vừa | vừa 2.4tr/625 | khung đình và đồ thờ riêng |
| Đình Tây Đằng | C | 2 | 3 | 3 | 4 | thấp | thấp | vừa 2.5tr/722 | khung đình và đồ thờ riêng, ảnh đối chiếu |
| Đình Thổ Tang | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 2.6tr/794 | khung đình và đồ thờ riêng, ảnh đối chiếu |
| Đình Trà Cổ | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 1.9tr/520 | khung đình và đồ thờ riêng, ảnh đối chiếu |
| Đình Tường Phiêu | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 2.4tr/737 | khung đình và đồ thờ riêng, ảnh đối chiếu |
| Khu di tích Gò Tháp | A | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.5tr/495 | khung đền và đồ thờ riêng |
| Mộ và khu lưu niệm Lê Hữu Trác | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/647 | đá theo loại |
| Hồ Gươm – Đền Ngọc Sơn | A | 3 | 2 | 3 | 3 | vừa | vừa | vừa 2.6tr/754 | bối cảnh |
| Cố đô Hoa Lư | A | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/610 | khung đền và đồ thờ riêng |
| Đền Kiếp Bạc | B | 2 | 3 | 3 | 4 | vừa | vừa | vừa 2.4tr/646 | khung đền và đồ thờ riêng |
| Miếu Bà Chúa Xứ Núi Sam | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.6tr/686 | – |
| Khu tưởng niệm Vương triều Mạc | B | 2 | 3 | 3 | 4 | vừa | vừa | vừa 2.5tr/628 | khung đền và đồ thờ riêng |
| Phủ Dầy | C | 3 | 3 | 3 | 3 | vừa | thấp | vừa 2.7tr/649 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Đình, đền, chùa Tiên Lục | B | 2 | 3 | 3 | 3 | vừa | khá | vừa 2.7tr/784 | khung đình và đồ thờ riêng |
| Từ Lương Xâm | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.3tr/789 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Văn Miếu – Quốc Tử Giám | S | 4 | 3 | 4 | 4 | vừa | vừa | nặng 3.7tr/711 | đá theo loại |
| Văn miếu Mao Điền | A | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/623 | khung đền và đồ thờ riêng |
| Văn miếu Trấn Biên | B | 3 | 3 | 3 | 4 | vừa | vừa | vừa 2.4tr/628 | khung đền và đồ thờ riêng |
| Văn miếu Xích Đằng | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.4tr/571 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Văn Thánh Miếu Vĩnh Long | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.7tr/802 | khung đền và đồ thờ riêng |

### Chùa (44)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Chùa Âng và Ao Bà Om | B | 3 | 3 | 3 | 4 | vừa | vừa | nặng 3.6tr/587 | chi tiết chùa Khmer riêng |
| Chùa Bà Thiên Hậu | B | 3 | 2 | 3 | 2 | vừa | vừa | vừa 2.9tr/748 | bối cảnh, chi tiết gần |
| Chùa Bái Đính | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.9tr/398 | – |
| Chùa Bổ Đà | A | 2 | 3 | 3 | 4 | vừa | vừa | vừa 2.7tr/571 | công trình chính riêng |
| Chùa Bối Khê | B | 2 | 3 | 3 | 4 | vừa | vừa | vừa 2.7tr/549 | công trình chính riêng |
| Chùa Bút Tháp | A | 2 | 3 | 3 | 4 | vừa | vừa | vừa 2.8tr/467 | công trình chính riêng |
| Chùa Chén Kiểu (Sà Lôn) | B | 3 | 3 | 4 | 4 | vừa | vừa | vừa 3.0tr/382 | chi tiết chùa Khmer riêng |
| Chùa Chuông | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 2.5tr/522 | công trình chính riêng, ảnh đối chiếu |
| Chùa Cổ Lễ | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/584 | – |
| Chùa Dâu | A | 3 | 3 | 3 | 4 | vừa | vừa | nặng 3.2tr/808 | – |
| Chùa Dơi (Mahatup) | B | 3 | 3 | 3 | 4 | vừa | vừa | nặng 3.2tr/711 | chi tiết chùa Khmer riêng |
| Chùa Long Đọi Sơn | C | 2 | 3 | 3 | 4 | vừa | thấp | nặng 3.1tr/701 | công trình chính riêng, ảnh đối chiếu |
| Chùa Giám | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 1.9tr/475 | công trình chính riêng, ảnh đối chiếu |
| Chùa Hương | C | 3 | 3 | 2 | 2 | vừa | thấp | vừa 2.3tr/525 | đá theo loại, chi tiết gần, ảnh đối chiếu; cửa động là vòng đá tảng xếp |
| Chùa Hương Tích Hà Tĩnh | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/508 | công trình chính riêng |
| Chùa Keo Thái Bình | S | 3 | 3 | 3 | 3 | vừa | thấp | vừa 2.7tr/607 | ảnh đối chiếu |
| Chùa Linh Phước | B | 4 | 3 | 3 | 4 | vừa | vừa | vừa 2.4tr/701 | – |
| Chùa Linh Ứng Sơn Trà | B | 3 | 3 | 3 | 2 | vừa | vừa | nặng 3.1tr/461 | chi tiết gần |
| Chùa Long Sơn | B | 3 | 3 | 3 | 4 | vừa | bản quét | nặng 3.4tr/819 | đá theo loại |
| Chùa Minh Thành | B | 3 | 3 | 3 | 3 | vừa | vừa | nặng 3.0tr/778 | – |
| Chùa Một Cột | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.9tr/767 | đá theo loại |
| Chùa Phật Tích | C | 3 | 3 | 3 | 3 | vừa | thấp | vừa 2.8tr/523 | đá theo loại, ảnh đối chiếu |
| Tháp Phổ Minh | C | 3 | 3 | 3 | 3 | vừa | thấp | nặng 3.1tr/670 | đá theo loại, ảnh đối chiếu |
| Chùa Tam Chúc | C | 3 | 3 | 3 | 3 | thấp | thấp | vừa 2.9tr/430 | ảnh đối chiếu |
| Chùa Tây Phương | C | 3 | 2 | 3 | 4 | vừa | thấp | vừa 3.0tr/750 | đá theo loại, bối cảnh, ảnh đối chiếu |
| Chùa Thái Lạc | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 2.3tr/606 | công trình chính riêng, ảnh đối chiếu |
| Chùa Thầy | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.8tr/562 | đá theo loại |
| Chùa Thiên Ấn | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.1tr/542 | công trình chính riêng, đá theo loại |
| Chùa Thiên Mụ | S | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/433 | gạch tháp và đá bậc chưa đúng chất |
| Chùa Trấn Quốc | B | 3 | 3 | 3 | 3 | vừa | vừa | nhẹ 1.5tr/402 | – |
| Chùa Vĩnh Nghiêm | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 2.7tr/604 | công trình chính riêng, ảnh đối chiếu |
| Chùa Vĩnh Tràng | B | 4 | 3 | 3 | 4 | vừa | vừa | nặng 3.3tr/811 | – |
| Chùa Xiêm Cán | B | 3 | 3 | 3 | 4 | vừa | vừa | nặng 3.5tr/402 | chi tiết chùa Khmer riêng |
| Chùa Côn Sơn | A | 3 | 3 | 3 | 4 | vừa | vừa | vừa 2.5tr/503 | – |
| Động Tam Thanh – núi Tô Thị | C | 3 | 3 | 3 | 2 | vừa | thấp | vừa 2.6tr/708 | chi tiết gần, ảnh đối chiếu |
| Chùa Keo Hành Thiện | C | 3 | 3 | 3 | 4 | vừa | thấp | vừa 2.5tr/479 | ảnh đối chiếu |
| Núi Bà Đen | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.7tr/614 | đá theo loại, chi tiết gần |
| Núi Cấm | B | 3 | 3 | 2 | 2 | vừa | vừa | nặng 3.1tr/566 | chi tiết gần; đá loang |
| Núi Tà Cú | C | 3 | 3 | 3 | 3 | thấp | vừa | vừa 2.7tr/432 | – |
| Tây Thiên | A | 3 | 3 | 3 | 3 | vừa | khá | vừa 2.4tr/403 | – |
| Tây Yên Tử | C | 3 | 3 | 3 | 3 | thấp | thấp | vừa 2.1tr/470 | ảnh đối chiếu |
| Tháp Bình Sơn | C | 3 | 3 | 4 | 4 | vừa | thấp | vừa 2.3tr/645 | ảnh đối chiếu |
| Thiền viện Trúc Lâm Phương Nam | B | 3 | 3 | 3 | 4 | vừa | vừa | nặng 3.6tr/700 | – |
| Yên Tử | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/455 | – |

### Di tích chiến tranh (41)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ải Chi Lăng | C | 3 | 3 | 3 | 3 | vừa | thấp | nhẹ 1.4tr/346 | nhà trưng bày riêng, đá theo loại, ảnh đối chiếu |
| Chiến thắng Ấp Bắc | B | 3 | 2 | 2 | 2 | vừa | vừa | vừa 2.4tr/621 | nhà trưng bày riêng, bối cảnh, chi tiết gần; sân trống, nhà trưng bày dùng khuôn chung |
| An toàn khu Chợ Đồn | C | 3 | 4 | 3 | 3 | thấp | thấp | vừa 2.6tr/629 | ảnh đối chiếu |
| ATK Định Hóa | C | 3 | 3 | 3 | 3 | vừa | thấp | vừa 2.4tr/515 | ảnh đối chiếu |
| An toàn khu II Hiệp Hòa | C | 3 | 3 | 3 | 3 | vừa | thấp | vừa 1.9tr/498 | ảnh đối chiếu |
| Bãi cọc Bạch Đằng – Yên Giang | C | 3 | 3 | 3 | 4 | vừa | thấp | vừa 1.9tr/623 | đá theo loại, ảnh đối chiếu |
| Bến K15 – Đường Hồ Chí Minh trên biển | B | 2 | 2 | 2 | 2 | vừa | vừa | vừa 2.7tr/411 | nhà trưng bày riêng, đá theo loại, bối cảnh, chi tiết gần |
| Căn cứ Cái Chanh | C | 2 | 3 | 3 | 2 | vừa | thấp | vừa 1.7tr/537 | công trình chính riêng, chi tiết gần, ảnh đối chiếu |
| Chiến thắng Chương Thiện | B | 2 | 2 | 3 | 2 | vừa | vừa | vừa 2.6tr/607 | nhà trưng bày riêng, bối cảnh, chi tiết gần |
| Chiến trường Đăk Tô – Tân Cảnh | A | 2 | 3 | 3 | 2 | vừa | khá | vừa 2.0tr/477 | nhà trưng bày riêng, chi tiết gần |
| Di tích cách mạng Việt Nam – Lào | C | 3 | 3 | 3 | 2 | vừa | thấp | vừa 2.0tr/523 | nhà trưng bày riêng, chi tiết gần, ảnh đối chiếu |
| Địa đạo Củ Chi | S | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.0tr/576 | lòng địa đạo cần soát gần |
| Địa đạo Vịnh Mốc | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 2.6tr/628 | nhà trưng bày riêng, chi tiết gần; nhà trưng bày khuôn chung |
| Đồi A1 | S | 2 | 3 | 3 | 2 | vừa | thấp | vừa 2.4tr/762 | nhà trưng bày riêng, chi tiết gần, ảnh đối chiếu |
| Đông Khê – Chiến dịch Biên giới | C | 3 | 3 | 3 | 2 | vừa | thấp | vừa 2.5tr/627 | nhà trưng bày riêng, chi tiết gần, ảnh đối chiếu |
| Đồng Khởi Bến Tre | A | 2 | 2 | 3 | 2 | vừa | vừa | vừa 2.2tr/612 | nhà trưng bày riêng, bối cảnh, chi tiết gần; nhà trưng bày khuôn chung |
| Gò Đống Đa | C | 3 | 3 | 3 | 3 | vừa | thấp | nặng 3.9tr/844 | nhà trưng bày riêng, ảnh đối chiếu |
| Hầm Đờ Cát | C | 4 | 3 | 3 | 3 | vừa | thấp | vừa 2.0tr/513 | ảnh đối chiếu |
| Trung tâm đề kháng Him Lam | B | 2 | 3 | 3 | 2 | vừa | vừa | nặng 4.8tr/791 | nhà trưng bày riêng, chi tiết gần |
| Nhà tù Hỏa Lò | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/723 | – |
| Sân bay Tà Cơn – Khe Sanh | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 1.8tr/491 | công trình chính riêng, chi tiết gần |
| Khởi nghĩa Ba Tơ | C | 2 | 3 | 3 | 2 | vừa | thấp | vừa 2.4tr/619 | nhà trưng bày riêng, chi tiết gần, ảnh đối chiếu; nhà trưng bày khuôn chung |
| Kim Bình – Đại hội II của Đảng | C | 2 | 3 | 3 | 2 | vừa | thấp | vừa 2.5tr/636 | nhà trưng bày riêng, chi tiết gần, ảnh đối chiếu |
| Sở chỉ huy Mường Phăng | A | 3 | 4 | 3 | 3 | vừa | khá | vừa 2.8tr/475 | – |
| Ngục Kon Tum | C | 3 | 3 | 3 | 3 | thấp | khá | vừa 2.2tr/600 | – |
| Nhà đày Buôn Ma Thuột | A | 3 | 3 | 2 | 2 | vừa | vừa | nặng 3.8tr/757 | chi tiết gần |
| Nhà tù Côn Đảo | A | 3 | 2 | 2 | 2 | vừa | vừa | nặng 3.4tr/614 | đá theo loại, bối cảnh, chi tiết gần; tường bê tông mang vân đá phóng to |
| Nhà tù Phú Lợi | B | 3 | 2 | 2 | 2 | vừa | vừa | nặng 3.8tr/758 | bối cảnh, chi tiết gần |
| Nhà tù Phú Quốc | A | 3 | 2 | 3 | 2 | vừa | vừa | nặng 3.7tr/696 | nhà trưng bày riêng, bối cảnh, chi tiết gần |
| Nhà tù Sơn La | A | 3 | 3 | 2 | 2 | vừa | vừa | vừa 2.8tr/854 | đá theo loại, chi tiết gần |
| Pác Bó – suối Lê-nin | S | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/500 | lòng suối, đá ngập nước cần soát gần |
| Rạch Gầm – Xoài Mút | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/674 | – |
| Rừng Trần Hưng Đạo | C | 2 | 3 | 3 | 3 | vừa | thấp | nặng 3.3tr/535 | công trình chính riêng, ảnh đối chiếu |
| Căn cứ Tà Thiết | A | 3 | 3 | 3 | 3 | vừa | khá | vừa 1.5tr/493 | – |
| Tân Trào | C | 3 | 3 | 3 | 3 | vừa | thấp | vừa 1.8tr/456 | ảnh đối chiếu |
| Tây Sơn Thượng Đạo | B | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/795 | khung đền và đồ thờ riêng |
| Thành cổ Quảng Trị | A | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.4tr/740 | nhà trưng bày riêng, chi tiết gần |
| Thành Xương Giang | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.5tr/664 | – |
| Căn cứ Trung ương Cục miền Nam | A | 3 | 4 | 3 | 3 | vừa | vừa | vừa 2.6tr/497 | – |
| Vịnh Vũng Rô | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 1.8tr/500 | công trình chính riêng, chi tiết gần |
| Khởi nghĩa Yên Thế | C | 2 | 3 | 3 | 2 | vừa | thấp | vừa 2.7tr/775 | nhà trưng bày riêng, chi tiết gần, ảnh đối chiếu |

### Phố, làng (29)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Thung lũng Bắc Sơn | B | 3 | 4 | 3 | 3 | vừa | vừa | vừa 2.5tr/624 | – |
| Làng gốm Bát Tràng | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.6tr/698 | – |
| Buôn Akô Dhông | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.1tr/598 | chi tiết gần |
| Buôn Đôn | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.9tr/569 | chi tiết gần |
| Bản Cát Cát | C | 3 | 3 | 3 | 2 | thấp | thấp | vừa 2.3tr/802 | hơi nước thác, ảnh đối chiếu |
| Chợ nổi Cái Răng | B | 2 | 2 | 3 | 2 | vừa | vừa | nặng 2.6tr/1082 | công trình chính riêng, bối cảnh, chi tiết gần |
| Cồn Phụng | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.8tr/544 | chi tiết gần |
| Đồi chè Tân Cương | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 1.6tr/495 | công trình chính riêng, chi tiết gần |
| Làng cổ Đường Lâm | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/494 | – |
| Làng Hoàng Trù | B | 3 | 3 | 2 | 2 | vừa | vừa | vừa 2.2tr/572 | chi tiết gần; hàng rào là chuỗi cầu xanh |
| Làng đá Khuổi Ky | C | 3 | 4 | 3 | 3 | thấp | thấp | vừa 2.4tr/368 | ảnh đối chiếu |
| Làng gốm Bàu Trúc | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.1tr/752 | – |
| Làng hoa Sa Đéc | B | 2 | 2 | 3 | 2 | vừa | vừa | vừa 2.3tr/727 | công trình chính riêng, bối cảnh, chi tiết gần |
| Làng Sen quê Bác | A | 3 | 3 | 2 | 2 | vừa | vừa | vừa 2.6tr/680 | chi tiết gần; hàng rào là chuỗi cầu xanh |
| Làng kháng chiến Stơr | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.0tr/414 | – |
| Làng cổ Thổ Hà | C | 2 | 3 | 3 | 3 | vừa | thấp | vừa 2.0tr/514 | công trình chính riêng, ảnh đối chiếu |
| Làng tranh Đông Hồ | C | 2 | 3 | 3 | 3 | thấp | thấp | vừa 2.1tr/574 | công trình chính riêng, ảnh đối chiếu |
| Lò gạch Mang Thít | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 1.8tr/458 | – |
| Bản Lác Mai Châu | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/521 | – |
| Khu lưu niệm Phan Bội Châu | A | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/714 | – |
| Ô Quan Chưởng và phố cổ | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.9tr/869 | – |
| Phố cổ Đồng Văn | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/715 | – |
| Phố cổ Hội An | S | 3 | 3 | 3 | 4 | vừa | vừa | vừa 2.5tr/659 | mặt nhà lặp, ngói âm dương chưa đúng chất |
| Pù Luông | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.4tr/494 | chi tiết gần |
| Cao nguyên Sìn Hồ | C | 3 | 3 | 3 | 2 | thấp | vừa | vừa 2.4tr/746 | chi tiết gần |
| Bản Sin Suối Hồ | C | 3 | 3 | 2 | 2 | thấp | vừa | vừa 1.8tr/542 | hơi nước thác; hơi nước thành mảng trắng đục |
| Sóc Bom Bo | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 1.6tr/471 | – |
| Tả Van – Lao Chải | C | 3 | 3 | 3 | 3 | thấp | vừa | vừa 2.3tr/650 | – |
| Y Tý – Lảo Thẩn | C | 3 | 3 | 3 | 2 | vừa | thấp | nhẹ 1.4tr/424 | chi tiết gần, ảnh đối chiếu |

### Lăng tẩm, tưởng niệm (28)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Khu di tích Bạch Đằng Giang | B | 3 | 2 | 3 | 3 | vừa | vừa | vừa 2.0tr/423 | bối cảnh |
| Bảo tàng Quang Trung | B | 3 | 3 | 3 | 4 | vừa | vừa | nặng 3.5tr/673 | – |
| Bến Nhà Rồng | B | 4 | 3 | 4 | 4 | vừa | vừa | vừa 2.0tr/552 | – |
| Bia Lê Lợi | C | 3 | 3 | 3 | 4 | vừa | thấp | vừa 1.8tr/486 | ảnh đối chiếu |
| Chứng tích Sơn Mỹ | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 2.6tr/595 | nhà trưng bày riêng, chi tiết gần |
| Ngã ba Đồng Lộc | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 1.9tr/439 | nhà trưng bày riêng |
| Ghềnh Ráng – mộ Hàn Mặc Tử | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 2.1tr/372 | công trình chính riêng, chi tiết gần |
| Khu di tích Lam Kinh | A | 3 | 3 | 3 | 4 | vừa | vừa | vừa 2.8tr/549 | – |
| Lăng Chủ tịch Hồ Chí Minh | B | 4 | 2 | 4 | 3 | vừa | khá | vừa 2.1tr/658 | bối cảnh |
| Lăng Đồng Khánh | A | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.5tr/584 | – |
| Lăng Gia Long | A | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.2tr/487 | chi tiết gần |
| Lăng Khải Định | S | 3 | 3 | 2 | 3 | vừa | vừa | nặng 3.0tr/565 | đá thanh thô và sáng, thiếu chạm |
| Lăng Minh Mạng | S | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.9tr/534 | đá thanh và ngói lưu ly chưa đúng chất |
| Khu lưu niệm Nguyễn Đình Chiểu | A | 2 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/697 | khung đền và đồ thờ riêng |
| Lăng Nguyễn Sinh Sắc | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 3.0tr/784 | – |
| Lăng Thiệu Trị | A | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.1tr/613 | – |
| Lăng Trương Định | B | 2 | 2 | 2 | 2 | vừa | vừa | vừa 2.4tr/757 | khung đền và đồ thờ riêng, bối cảnh, chi tiết gần |
| Lăng Tự Đức | S | 3 | 3 | 3 | 3 | vừa | bản quét | nặng 3.3tr/611 | đá thanh, bi đình và hồ Lưu Khiêm cần soát |
| Mộ cự thạch Hàng Gòn | A | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.1tr/553 | – |
| Nghĩa trang Hàng Dương | B | 3 | 3 | 2 | 3 | vừa | vừa | vừa 2.0tr/565 | đá theo loại |
| Nghĩa trang Trường Sơn | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.0tr/464 | đá theo loại |
| Khu lưu niệm Nguyễn Du | A | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.0tr/616 | khung đền và đồ thờ riêng |
| Khu di tích nhà Trần tại Đông Triều | C | 2 | 3 | 3 | 4 | vừa | thấp | vừa 2.3tr/626 | khung đền và đồ thờ riêng, ảnh đối chiếu |
| Khu di tích Truông Bồn | C | 3 | 3 | 3 | 3 | thấp | khá | vừa 2.1tr/379 | nhà trưng bày riêng |
| Trường Dục Thanh | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.4tr/755 | chi tiết gần |
| Tượng đài Chiến thắng Điện Biên Phủ | C | 3 | 3 | 2 | 3 | vừa | thấp | nặng 4.8tr/659 | đá theo loại, ảnh đối chiếu |
| Tượng đài Mẹ Việt Nam Anh hùng | B | 4 | 3 | 2 | 3 | vừa | khá | vừa 2.0tr/602 | đá theo loại |
| Vũng Chùa – Đảo Yến | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.3tr/469 | đá theo loại, chi tiết gần |

### Biển đảo (27)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Đảo Bạch Long Vĩ | B | 3 | 2 | 3 | 2 | vừa | vừa | nhẹ 1.5tr/315 | đá theo loại, bối cảnh, chi tiết gần |
| Bãi Sao Phú Quốc | C | 2 | 2 | 2 | 2 | thấp | vừa | nhẹ 1.5tr/378 | công trình chính riêng, bối cảnh, chi tiết gần; cát xám, thực tế nổi tiếng cát trắng mịn |
| Vịnh Lan Hạ – Cát Bà | A | 3 | 3 | 3 | 2 | vừa | khá | vừa 2.7tr/524 | chi tiết gần |
| Đảo Cô Tô | B | 2 | 2 | 3 | 2 | vừa | khá | vừa 1.9tr/366 | công trình chính riêng, bối cảnh, chi tiết gần |
| Đảo Cồn Cỏ | C | 2 | 3 | 3 | 2 | vừa | thấp | vừa 1.8tr/367 | công trình chính riêng, đá theo loại, chi tiết gần, ảnh đối chiếu |
| Cù Lao Chàm | B | 2 | 3 | 3 | 2 | vừa | vừa | vừa 1.9tr/306 | công trình chính riêng, chi tiết gần |
| Biển Cửa Lò | B | 2 | 2 | 2 | 2 | vừa | vừa | vừa 2.1tr/526 | công trình chính riêng, bối cảnh, chi tiết gần |
| Đảo Điệp Sơn | C | 2 | 3 | 3 | 2 | thấp | vừa | nhẹ 1.2tr/395 | công trình chính riêng, chi tiết gần |
| Đồ Sơn – Bến Nghiêng | C | 2 | 2 | 3 | 2 | vừa | thấp | nhẹ 1.3tr/356 | công trình chính riêng, bối cảnh, chi tiết gần, ảnh đối chiếu; cột đèn chắn góc vào |
| Eo Gió | C | 3 | 3 | 3 | 3 | thấp | vừa | vừa 2.2tr/688 | đá theo loại |
| Hải đăng Kê Gà | B | 3 | 3 | 3 | 3 | vừa | vừa | nhẹ 1.1tr/343 | đá theo loại |
| Quần đảo Hoàng Sa | B | 2 | 3 | 3 | 3 | vừa | vừa | nhẹ 1.3tr/366 | công trình chính riêng |
| Hòn Chồng – Hòn Vợ | C | 3 | 3 | 3 | 2 | thấp | vừa | vừa 1.9tr/452 | chi tiết gần |
| Đảo Hòn Khoai | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.2tr/389 | đá theo loại, chi tiết gần |
| Hòn Phụ Tử | B | 3 | 3 | 3 | 3 | vừa | vừa | nhẹ 1.3tr/210 | – |
| Bãi Kỳ Co | C | 2 | 3 | 2 | 2 | thấp | vừa | nhẹ 1.4tr/340 | công trình chính riêng, chi tiết gần |
| Vịnh Lăng Cô | B | 2 | 2 | 3 | 2 | vừa | vừa | vừa 1.9tr/468 | công trình chính riêng, bối cảnh, chi tiết gần; cột đèn chắn góc vào |
| Đảo Lý Sơn | B | 3 | 3 | 3 | 3 | vừa | vừa | nhẹ 1.7tr/298 | – |
| Mũi Cà Mau | B | 3 | 3 | 2 | 2 | vừa | vừa | nhẹ 1.2tr/307 | đá theo loại, chi tiết gần; cột cờ ốp vân đá phóng to |
| Mũi Điện – Bãi Môn | B | 3 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.5tr/309 | đá theo loại, chi tiết gần |
| Mũi Sa Vĩ | B | 2 | 2 | 3 | 2 | vừa | vừa | nhẹ 1.6tr/326 | công trình chính riêng, bối cảnh, chi tiết gần; đình dùng khuôn |
| Sầm Sơn – Hòn Trống Mái | C | 2 | 2 | 2 | 2 | vừa | thấp | vừa 2.1tr/530 | công trình chính riêng, bối cảnh, chi tiết gần, ảnh đối chiếu; cột đèn chắn góc vào |
| Biển Thiên Cầm | C | 2 | 2 | 3 | 2 | vừa | thấp | vừa 2.0tr/515 | công trình chính riêng, bối cảnh, chi tiết gần, ảnh đối chiếu |
| Thương cảng Vân Đồn | C | 2 | 3 | 3 | 2 | vừa | thấp | nhẹ 1.2tr/319 | công trình chính riêng, chi tiết gần, ảnh đối chiếu |
| Quần đảo Trường Sa | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 1.6tr/465 | – |
| Vịnh Hạ Long | S | 3 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.6tr/406 | chi tiết gần |
| Vịnh Vĩnh Hy | B | 3 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.5tr/391 | chi tiết gần |

### Công trình (27)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bạch Dinh | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/509 | vài ô cửa chỉ là hốc trống |
| Bảo tàng Điêu khắc Chăm | B | 4 | 3 | 3 | 3 | vừa | bản quét | vừa 2.2tr/540 | – |
| Bảo tàng Quảng Ninh | C | 3 | 2 | 2 | 1 | vừa | thấp | vừa 2.0tr/513 | bối cảnh, chi tiết gần, ảnh đối chiếu; khối đen trơn, thiếu mặt kính |
| Bảo tàng Văn hóa các dân tộc Việt Nam | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/852 | – |
| Tháp Bitexco | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/704 | – |
| Bưu điện Trung tâm Sài Gòn | B | 4 | 3 | 4 | 4 | vừa | vừa | vừa 2.6tr/627 | – |
| Chợ Bến Thành | B | 3 | 2 | 2 | 2 | vừa | vừa | vừa 2.4tr/665 | bối cảnh, chi tiết gần; cột trơn chắn góc vào |
| Nhà Công tử Bạc Liêu | B | 4 | 3 | 3 | 4 | vừa | vừa | vừa 2.4tr/798 | – |
| Cột cờ Lũng Cú | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.8tr/571 | đá theo loại, chi tiết gần |
| Cánh đồng điện gió Bạc Liêu | B | 3 | 2 | 3 | 2 | vừa | vừa | nhẹ 1.6tr/383 | đá theo loại, bối cảnh, chi tiết gần |
| Ga Đà Lạt | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.1tr/747 | – |
| Hữu Nghị Quan | C | 3 | 2 | 3 | 2 | vừa | thấp | vừa 2.0tr/538 | bối cảnh, chi tiết gần, ảnh đối chiếu |
| Landmark 81 | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 1.9tr/510 | – |
| Cột mốc Ngã ba Đông Dương | C | 2 | 3 | 3 | 2 | thấp | vừa | vừa 1.7tr/507 | công trình chính riêng, chi tiết gần |
| Nhà cổ Bình Thủy | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/700 | – |
| Nhà cổ Huỳnh Thủy Lê | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/556 | thân cây chắn góc vào |
| Nhà hát lớn Hải Phòng | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.5tr/663 | cột đèn chắn góc vào |
| Nhà hát Lớn Hà Nội | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.5tr/788 | – |
| Nhà hát Thành phố | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.7tr/773 | – |
| Nhà trăm cột | B | 4 | 3 | 4 | 4 | vừa | vừa | vừa 2.2tr/615 | – |
| Bến Ninh Kiều | B | 3 | 2 | 2 | 2 | vừa | vừa | vừa 2.1tr/467 | bối cảnh, chi tiết gần; cầu đi bộ nửa trắng nửa vàng |
| Hồ Xuân Hương và Quảng trường Lâm Viên | B | 4 | 3 | 3 | 2 | vừa | khá | vừa 2.6tr/567 | chi tiết gần |
| Tháp Trầm Hương | B | 4 | 2 | 2 | 2 | vừa | bản quét | nhẹ 1.8tr/415 | bối cảnh, chi tiết gần; sân phủ một màu tím nhạt |
| Thủy điện Hòa Bình | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.9tr/539 | đá theo loại, hơi nước thác |
| Thủy điện Sơn La | C | 3 | 3 | 3 | 2 | vừa | thấp | nhẹ 1.4tr/405 | hơi nước thác, ảnh đối chiếu |
| Trường Quốc Học Huế | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.6tr/701 | – |
| Trụ sở UBND TP.HCM | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.8tr/741 | – |

### Thành, cung điện (19)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Dinh Hoàng A Tưởng – Bắc Hà | C | 4 | 3 | 3 | 3 | vừa | thấp | vừa 2.2tr/827 | ảnh đối chiếu |
| Thành Cổ Loa | S | 3 | 3 | 3 | 3 | vừa | khá | vừa 2.8tr/809 | đá theo loại |
| Cột cờ Hà Nội | A | 4 | 3 | 4 | 3 | vừa | vừa | vừa 2.0tr/636 | đá theo loại |
| Cung An Định | B | 4 | 3 | 4 | 4 | vừa | bản quét | vừa 2.4tr/722 | – |
| Điện Thái Hòa và Cửu Đỉnh | S | 3 | 3 | 3 | 4 | vừa | vừa | vừa 2.4tr/521 | – |
| Dinh III Bảo Đại | B | 4 | 2 | 3 | 2 | vừa | vừa | vừa 2.2tr/683 | bối cảnh, chi tiết gần |
| Dinh Độc Lập | S | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/772 | – |
| Dinh thự họ Vương | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.0tr/638 | đá theo loại |
| Hải Vân Quan | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 1.8tr/407 | – |
| Hoàng thành Thăng Long | S | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.2tr/649 | đá theo loại |
| Hoành Sơn Quan | B | 3 | 3 | 3 | 2 | vừa | khá | vừa 2.0tr/580 | đá theo loại, chi tiết gần |
| **Ngọ Môn – Đại Nội Huế** | S | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.6tr/556 | gạch, đá thanh và ngói lưu ly chưa đúng chất, nội thất lầu còn sơ |
| Di chỉ Óc Eo – Ba Thê | A | 2 | 2 | 3 | 2 | vừa | vừa | vừa 2.6tr/606 | nhà trưng bày riêng, bối cảnh, chi tiết gần |
| Quảng Bình Quan | C | 3 | 3 | 3 | 2 | vừa | thấp | vừa 2.3tr/681 | chi tiết gần, ảnh đối chiếu |
| Di chỉ Sa Huỳnh | B | 2 | 2 | 3 | 2 | vừa | vừa | vừa 2.0tr/491 | công trình chính riêng, bối cảnh, chi tiết gần |
| Thành Điện Hải | A | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.5tr/784 | nhà trưng bày riêng |
| **Thành nhà Hồ** | S | 3 | 3 | 2 | 3 | vừa | vừa | nhẹ 1.6tr/387 | nhà trưng bày riêng, đá theo loại; cổng thiếu khối đá lớn đúng cỡ, cảnh thưa |
| Thành nhà Mạc | C | 2 | 2 | 2 | 2 | vừa | thấp | vừa 2.1tr/709 | công trình chính riêng, bối cảnh, chi tiết gần, ảnh đối chiếu; tấm đất trơn chắn góc vào |
| Thành cổ Vinh | B | 3 | 3 | 3 | 3 | vừa | vừa | nặng 3.6tr/792 | – |

### Tháp cổ (14)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Phật viện Đồng Dương | C | 3 | 2 | 3 | 3 | vừa | thấp | vừa 1.9tr/529 | bối cảnh, ảnh đối chiếu |
| Thánh địa Mỹ Sơn | S | 4 | 3 | 4 | 4 | vừa | bản quét | vừa 2.9tr/398 | – |
| Thánh địa Cát Tiên | A | 4 | 3 | 3 | 3 | vừa | thấp | vừa 1.9tr/481 | ảnh đối chiếu |
| Tháp Bánh Ít | B | 4 | 3 | 4 | 4 | vừa | vừa | vừa 2.7tr/695 | – |
| Tháp cổ Chót Mạt | B | 4 | 3 | 4 | 4 | vừa | vừa | nhẹ 1.7tr/392 | – |
| Tháp Đôi Quy Nhơn | B | 4 | 3 | 4 | 4 | vừa | vừa | vừa 2.6tr/777 | – |
| Tháp Dương Long | B | 4 | 3 | 4 | 4 | vừa | vừa | nặng 3.1tr/561 | – |
| Tháp Hòa Lai | B | 4 | 3 | 4 | 4 | vừa | thấp | vừa 2.4tr/657 | ảnh đối chiếu |
| Tháp Nhạn | B | 4 | 3 | 4 | 4 | vừa | thấp | vừa 2.6tr/663 | ảnh đối chiếu |
| Tháp Po Klong Garai | S | 4 | 3 | 4 | 4 | vừa | vừa | vừa 2.6tr/729 | – |
| Tháp Po Rome | B | 4 | 3 | 4 | 4 | vừa | thấp | vừa 1.6tr/547 | ảnh đối chiếu |
| Tháp Po Sah Inư | B | 4 | 3 | 4 | 4 | vừa | vừa | vừa 2.1tr/530 | – |
| Tháp Bà Ponagar | B | 4 | 3 | 4 | 4 | vừa | vừa | vừa 2.5tr/560 | – |
| Tháp cổ Vĩnh Hưng | B | 4 | 3 | 4 | 3 | vừa | vừa | vừa 2.1tr/486 | – |

### Nhà thờ (12)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Thánh địa La Vang | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/565 | đá theo loại |
| Nhà thờ Con Gà Đà Lạt | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/804 | – |
| Nhà thờ Đức Bà Sài Gòn | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.8tr/731 | – |
| Nhà thờ gỗ Kon Tum | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.8tr/705 | – |
| Nhà thờ Lớn Hà Nội | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.8tr/740 | – |
| Nhà thờ Mằng Lăng | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 1.9tr/526 | – |
| Nhà thờ Núi Nha Trang | B | 3 | 3 | 2 | 3 | vừa | vừa | vừa 2.7tr/831 | đá thô phóng to |
| Nhà thờ đá Phát Diệm | B | 4 | 3 | 2 | 3 | vừa | vừa | vừa 2.9tr/751 | đá thô phóng to, thiếu chạm |
| Nhà thờ đá Sa Pa | B | 4 | 3 | 3 | 3 | vừa | vừa | nặng 2.8tr/1006 | – |
| Nhà thờ Tắc Sậy | B | 3 | 3 | 3 | 3 | vừa | vừa | vừa 1.7tr/475 | – |
| Tòa Thánh Tây Ninh | B | 4 | 3 | 3 | 4 | vừa | vừa | vừa 2.6tr/795 | – |
| Tượng Chúa Kitô Vua | B | 3 | 2 | 2 | 2 | vừa | vừa | vừa 2.8tr/582 | đá theo loại, bối cảnh, chi tiết gần; thân tượng trơn, tường vân đá phóng to |

### Cầu (11)

| Địa điểm | Hạng | KT | MT | VL | CT | Tin cậy sử liệu | Tư liệu | Hiệu năng | Còn thiếu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cầu Hàm Rồng | B | 3 | 2 | 3 | 2 | vừa | vừa | vừa 2.0tr/616 | bối cảnh, chi tiết gần |
| Cầu Hiền Lương – sông Bến Hải | A | 3 | 3 | 3 | 2 | vừa | vừa | vừa 2.1tr/441 | đá theo loại, chi tiết gần |
| Cầu kính Bạch Long | C | 3 | 3 | 3 | 2 | vừa | thấp | vừa 2.0tr/514 | chi tiết gần, ảnh đối chiếu |
| Cầu kính Rồng Mây | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.7tr/508 | chi tiết gần |
| Cầu treo Kon Klor | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.1tr/507 | – |
| Cầu Long Biên | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.8tr/477 | chi tiết gần |
| Cầu ngói Thanh Toàn | B | 4 | 3 | 3 | 3 | vừa | vừa | vừa 2.3tr/628 | – |
| Cầu Rồng | B | 3 | 2 | 3 | 2 | vừa | vừa | vừa 1.8tr/594 | bối cảnh, chi tiết gần |
| Cầu Trường Tiền | B | 3 | 3 | 3 | 2 | vừa | vừa | vừa 1.9tr/605 | chi tiết gần |
| Cầu Vàng – Bà Nà | B | 3 | 3 | 3 | 2 | vừa | vừa | nhẹ 1.4tr/348 | chi tiết gần |
| **Chùa Cầu** | S | 3 | 3 | 3 | 3 | vừa | vừa | vừa 2.4tr/798 | mố cầu đá, ngói âm dương, ván sàn cần đúng chất |
