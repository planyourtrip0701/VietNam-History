# Tiêu chuẩn nghiệm thu một địa điểm

Mỗi nơi được chấm năm phần riêng. Đạt phần này không bù cho phần kia, và chưa chạy kiểm thử thì ghi “chưa kiểm”, không ghi đạt.

| Phần | Cần có | Bằng chứng |
| --- | --- | --- |
| Hình ảnh | Xem gần, vừa, xa cùng góc, cùng giờ, cùng mức chất lượng với bản trước; không có mảng trống, vật che lối vào, vân ảnh bị kéo | Ảnh ghép trước và sau |
| Lịch sử | Kích thước, kiểu dáng có nguồn; phần không có nguồn ghi rõ là phỏng dựng | Hồ sơ trong `src/data/knowledge/fidelity.ts` |
| Môi trường | Cây, nước, đồ vật hợp với nơi đó; không gán loài cây khi chưa có căn cứ | Ảnh ghép, kiểm thử thực vật |
| Hiệu năng | Số lệnh vẽ và tam giác không tăng vô cớ; không rò bộ nhớ khi đổi cảnh | `docs/RENDERING.md`, lần quét 371 cảnh |
| Ổn định | Test, E2E và lần quét 371 cảnh chạy trên đúng bản sẽ giao | Kết quả chạy, không lấy lúc đang sửa code |

FPS chỉ được ghi khi đo trên máy có card đồ hoạ thật. Trình duyệt dùng trong kho này vẽ bằng phần mềm nên số FPS của nó không có giá trị.

## Nhãn nguồn gốc

- **Công trình còn lại**: dựng theo hiện trạng, có ảnh để so.
- **Công trình đã trùng tu**: dựng theo hình dáng sau trùng tu, ghi năm trùng tu nếu biết.
- **Phục dựng lịch sử**: phần đã mất, dựng lại theo tư liệu có số đo.
- **Phỏng dựng nghệ thuật**: phần không có tư liệu đủ rõ.

Trong dữ liệu, `historical` là phần có số đo công bố, `artistic` là phần phỏng theo ảnh hay mô tả, `scan` và `photogrammetry` chỉ dùng khi có bản quét thật.

## Sổ tài sản

`docs/asset-registry.json` có mười hai trường cho mỗi mục: tám trường cũ (mã, nguồn, người tạo, giấy phép, ảnh tham khảo, cách làm, độ tin cậy, lịch sử sửa) cùng loại, chỗ đã sửa, ngày nhập và hạn chế sử dụng. Dựng lại bằng:

```bash
node --no-warnings --experimental-strip-types scripts/build_registry.ts
```

`tests/so-tai-san.test.ts` báo lỗi khi có tệp vật liệu, bầu trời, bản quét hay thú vật chưa vào sổ.
Sổ hiện chưa có mục riêng cho từng người, giọng đọc, địa hình và ảnh tư liệu; các nhóm đó nằm trong `docs/ASSET_PROVENANCE.md`. Mô hình chỉ vào sổ khi đã có hồ sơ căn cứ, nên phần lớn 371 nơi chưa có mục.

## Lần nghiệm thu 2027-01-01

| Phần | Kết quả |
| --- | --- |
| Kiểm kiểu và build | Sạch |
| Unit và integration | 846 kiểm thử trong 26 tệp đạt |
| E2E | 4 nhóm đạt: điện thoại giả lập, máy tính, các trang, máy không có WebGL |
| Mở đủ 371 cảnh | 371 cảnh mở được, không lỗi JavaScript hay shader |
| Chi phí vẽ | Trung bình 741 lệnh vẽ và 3,19 triệu tam giác mỗi cảnh, bằng đợt trước. Gành Đá Đĩa tăng 0,9 triệu |
| Bộ nhớ | Ra vào hai cảnh bốn lượt, bộ nhớ không tăng dần |
| FPS trên máy thật | Chưa kiểm |
| Chuyên gia di sản xem | Chưa có |

![Công trình, trước và sau](anh/p1-cong-trinh.jpg)

![Vật liệu, trước và sau](anh/p1-vat-lieu.jpg)

## Chấm năm nơi chuẩn, bản 10

Năm góc A–E của mỗi nơi: A toàn cảnh, B tầm trung, C gần, D môi trường, E góc người chơi.

![Năm nơi, năm góc](anh/v10-nam-goc.jpg)

![Bên trái là bản 94b7644 hoặc ngay trước khi sửa, bên phải là bản này](anh/v10-truoc-sau.jpg)

Thang 0–5: 3 là nhận ra đúng nơi nhưng còn thấy rõ là mô hình, 4 là nhìn kỹ mới thấy chỗ giản lược, 5 là ngang ảnh chụp. **Điểm do người làm dự án tự chấm bằng mắt, chưa có chuyên gia di sản xem.** Cột căn cứ mới là phần kiểm lại được.

| Hạng mục | Văn Miếu | Mỹ Sơn | Tràng An | Bản Giốc | Sơn Đoòng | Căn cứ |
| --- | :-: | :-: | :-: | :-: | :-: | --- |
| 1. Lịch sử | 4 | 3 | 3 | 3 | 3 | Sổ khẳng định, từng câu kèm nguyên văn nguồn |
| 2. Kiến trúc | 4 | 3 | 3 | – | – | `FIDELITY_REGISTRY.md`; kích thước tháp B5, C1 của Mỹ Sơn còn ước lượng |
| 3. Hình khối | 4 | 3 | 3 | 3 | 3 | Ảnh năm góc |
| 4. Vật liệu | 4 | 4 | 3 | 3 | 4 | Ảnh gần; đá hang hết bị kéo giãn |
| 5. Ảnh vật liệu | 4 | 4 | 3 | 3 | 4 | `budget.test.ts`; ETC1S mềm hơn ảnh gốc một chút |
| 6. Ánh sáng | 4 | 4 | 4 | 3 | 3 | Ảnh năm góc |
| 7. Địa hình | 3 | 3 | 3 | 3 | 3 | Rút ngắn cự ly, xem `KNOWN_LIMITATIONS.md` |
| 8. Cây cỏ | 3 | 3 | 3 | 3 | 3 | Dáng cây chung, chưa xác định loài |
| 9. Nước | 3 | 3 | 3 | 3 | 3 | Ảnh góc A, C |
| 10. Không khí | 4 | 4 | 4 | 3 | 3 | Ảnh năm góc |
| 11. Nội thất | 4 | 2 | 3 | – | – | Bái Đường đủ 40 cột theo tư liệu; lòng tháp Mỹ Sơn đơn giản |
| 12. Tương tác | 4 | 4 | 4 | 4 | 4 | `walk-*.test.ts`, `vung-*.test.ts`, E2E |
| 13. Hiệu năng | chưa chấm | chưa chấm | chưa chấm | chưa chấm | chưa chấm | Tải trọng nằm trong ngân sách, chưa có FPS thật |
| 14. Điện thoại | chưa chấm | chưa chấm | chưa chấm | chưa chấm | chưa chấm | Mới chạy trên Chromium giả lập |

Việc cần làm để lên điểm: bản vẽ đo đạc cho tháp Mỹ Sơn; ảnh thật của từng loài cây ở mỗi nơi; màn nước Bản Giốc có bề dày; chạy `#/do-may` trên máy có card đồ hoạ và trên điện thoại.

### Kết quả chạy

| Phần | Kết quả |
| --- | --- |
| Kiểm kiểu và build | Sạch |
| Unit và integration | 860 kiểm thử trong 30 tệp đạt |
| E2E | 4 nhóm đạt |
| Quét 371 cảnh, mức Thấp | 371 mở được, không lỗi, đều đứng và bước đi được |
| Tam giác mỗi khung, mức Thấp | Trung bình 1,03 triệu, cao nhất 1,78 triệu (trước khi giảm lưới tượng là 2,58 triệu), trần 2,2 triệu |
| Lệnh vẽ mỗi khung, mức Thấp | Trung bình 335, cao nhất 528, trần 900 |
| Ảnh trên GPU, mức Thấp | Trung bình 91 MB, cao nhất 141 MB ở Nhà thờ Lớn Hà Nội; trần 140 MB, riêng nơi này nới lên 145 MB |
| Sổ khẳng định | 92 câu ở 16 nơi: 2 đã kiểm chứng, 71 có nguồn đỡ, 9 mâu thuẫn, 10 suy luận, ước lượng hoặc chưa rõ |
| FPS trên máy thật | Chưa kiểm |
| Chuyên gia di sản xem | Chưa có |

Con số mức Thấp không so trực tiếp được với lần trước, vì lần trước đo ở mức Vừa.

## Lộ trình mở rộng

Mỗi lô đi qua cùng các bước: thu nguồn, ghi sổ khẳng định, chạy `check_claims.ts`, sửa cảnh theo tư liệu, chụp trước và sau, chạy toàn bộ kiểm thử và quét 371 cảnh. Lùi lại bằng cách hoàn tác commit của lô.

| Lô | Nơi | Tình trạng |
| --- | --- | --- |
| Chuẩn | Văn Miếu, Mỹ Sơn, Tràng An, Bản Giốc, Sơn Đoòng | Có sổ khẳng định và bảng chấm |
| 1 | Ngọ Môn, điện Thái Hoà, lăng Khải Định, Minh Mạng, Tự Đức, chùa Thiên Mụ | Có sổ khẳng định. Mới sửa cảnh ở Ngọ Môn; năm nơi còn lại chưa đủ năm góc và chưa chấm |
| 2 | Hoàng thành Thăng Long, phố cổ Hội An, chùa Keo, Đền Hùng, Cổ Loa | Có sổ khẳng định, đã sửa cảnh cả năm nơi (mục "Lô 2" bên dưới). Chưa chấm đủ năm góc |
| 3 | Phong Nha, vịnh Hạ Long, đồi A1, địa đạo Củ Chi | Có sổ khẳng định. Củ Chi có cảnh riêng; Hạ Long và đồi A1 sửa một phần; Phong Nha dựng lại góc Bi Ký ở lô 4 (mục "Lô 3" và "Lô 4" bên dưới) |
| Sau đó | 351 nơi còn lại, ưu tiên nơi điểm thấp trong `AUDIT_371.md` | Chưa làm |

## Lô 2

Ảnh: [trước và sau](anh/lo2-truoc-sau.jpg), cột trái là trước, mỗi cặp cùng một góc máy.

| Nơi | Đã sửa theo nguồn | Còn phỏng dựng hoặc thiếu |
| --- | --- | --- |
| Hoàng thành Thăng Long | Đoan Môn mặt bằng chữ U, cỡ năm cửa và biển; nền Kính Thiên sâu 41,5 m, thềm 10 bậc | Hướng và bề rộng hai cánh Đoan Môn |
| Cổ Loa | Trả biển "Ngự Triều Di Quy" về đúng đình; hồ bán nguyệt; gốc đa thành cửa vòm trước am | Thành Nội rút ngắn và uốn tròn; cỡ hồ |
| Đền Hùng | Cổng cao 8,5 m với hai võ sĩ; đền Trung 7,2 × 3,7 m; bàn đá tám chỗ; cây vạn tuế; dựng mới đền Giếng, chuôi vồ và hai nhà oản; lăng có ba cửa vòm, tường đá, rồng, hổ phù, kỳ lân, quả ngọc; nhà bia 1917 lục giác | Số bậc đá; kích thước lăng; vị trí nhà oản |
| Chùa Keo | Gác chuông 8,92 × 8,53 m, bốn cột cái, khánh đá, ba chuông; cột cờ 25 m | Niên đại chuông mâu thuẫn giữa các nguồn |
| Hội An | Kiểu mặt nhà theo từng phố; dây đèn ven sông có cột; mặt cầu hết lẫn màu gỗ | Thứ tự từng căn; hội quán chưa có số đo |

`tests/so-do.test.ts` đo lại chiều cao gác chuông chùa Keo, cổng Đền Hùng và Đoan Môn trên mô hình.

## Lô 3

Ảnh: [trước và sau](anh/lo3-truoc-sau.jpg), cột trái là trước, mỗi cặp cùng một góc máy.

| Nơi | Đã sửa theo nguồn | Còn phỏng dựng hoặc thiếu |
| --- | --- | --- |
| Địa đạo Củ Chi | Bỏ cảnh căn cứ rừng dùng chung. Một vòng hầm tầng trên đi được, nền sâu khoảng 3 m; hầm họp, hầm cứu thương; mặt cắt ba tầng 3, 6, 12 m; ụ mối thông hơi, nắp hầm, hầm chông, bếp Hoàng Cầm, giếng | Hầm rộng hơn hầm thật để đi lọt; mặt cắt là hình minh hoạ; vị trí các hầm là sắp xếp của cảnh; tổng chiều dài mâu thuẫn giữa các nguồn |
| Vịnh Hạ Long | Thêm hòn Đỉnh Hương và hòn Chó Đá cao 8 m; hòn Trống Mái từ 13 m hạ còn 11 m | Khoảng cách giữa các đảo bị rút lại; cỡ hòn Đỉnh Hương ước lượng |
| Đồi A1 | Lô cốt có gốc đa cụt; bỏ số 49 m không có nguồn, thay bằng 82 m theo VietnamPlus | Chưa dựng đường hầm; số đo hố bộc phá chưa có nguồn |
| Phong Nha | Sổ khẳng định; phần cảnh xem lô 4 | Chưa có bản đồ hang để đối chiếu |

`tests/so-do.test.ts` đo thêm hòn Trống Mái, hòn Chó Đá và độ sâu tầng trên của địa đạo Củ Chi.

Kết quả ngày 01/01/2027: 863/863 kiểm thử qua, E2E qua, quét 371/371 cảnh ở mức Thấp không có vấn đề. Chưa đo FPS trên card đồ hoạ hay điện thoại thật, chưa có người chuyên môn di sản soát.

## Lô 4

Ảnh: [trước và sau](anh/lo4-truoc-sau.jpg), cột trái là trước, mỗi cặp cùng một góc máy.

| Việc | Đã làm | Còn phỏng dựng hoặc thiếu |
| --- | --- | --- |
| Góc Bi Ký, động Phong Nha | 97 ký tự trên vách, bệ thờ, gạch và mảnh gốm theo bài của VietNamNet | Nét chữ tượng trưng, không chép văn khắc; vị trí trong hang là sắp xếp của cảnh |
| Hang nhiều nhánh | Hết mảnh đá nhọn lơ lửng ở chỗ hai nhánh giao nhau (`Hang.chia`) | – |
| Nhà trưng bày ở 23 di tích | Tách khuôn chung thành năm kiểu: ngói hai mái, hiên cột, mái bằng, nhà gỗ miền núi, hai lớp mái | Dáng ngoài chọn theo vùng, **không** dựng theo ảnh từng nhà; đồ bên trong vẫn dùng bộ chung |

Kết quả lô 4 ngày 01/01/2027: 863/863 kiểm thử qua, E2E qua, quét 371/371 cảnh ở mức Thấp không có vấn đề. Chưa đo FPS trên thiết bị thật.
