# Khảo sát hình ảnh 371 địa điểm (Phase 0)

Khảo sát trên mã `177e747`, ngày 01/01/2027. Mỗi nơi chụp ba góc: điểm vào, góc vừa và góc gần; mức Vừa, 768×432, giờ mặc định của nơi đó, WebGL phần mềm. 371/371 nơi dựng được, không lỗi. Số đo máy nằm ở `docs/audit/audit-371.json`; tệp này sinh bởi `scripts/build_audit.mjs`.

**Giới hạn cần biết**

- Bốn điểm hình ảnh (1–5) do người làm dự án tự chấm bằng mắt trên ba ảnh đó, chưa qua người có chuyên môn. 3 là “nhận ra được, còn thấy rõ là mô hình”; 5 là “gần như ảnh chụp”.
- Góc vừa và góc gần do máy tự chọn. 14 nơi không có góc vừa, 16 nơi không có góc gần; vài nơi máy chọn trúng nhà phố cạnh di tích, đã ghi chú.
- Số tam giác và lượt vẽ dùng để so sánh. **Chưa có FPS trên card đồ hoạ thật hay điện thoại thật.**

## Kết quả chung

| Tiêu chí | Trung bình | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
{{TB}}

## Vấn đề chính, theo mức ảnh hưởng

1. **Dùng chung khuôn kiến trúc.** Trái quy tắc “không dùng một mẫu chung cho nhiều di tích”. Kích thước, số gian và mặt bằng có khác nhau, nhưng đứng trước cửa thì gần như một toà nhà, cùng bộ hoành phi, câu đối, đèn lồng, lỗ bộ, hạc.

| Khuôn | Số nơi |
| --- | ---: |
{{KHUON}}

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
{{20}}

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

## Bảng từng nơi

KT: kiến trúc. MT: môi trường. VL: vật liệu. CT: chi tiết. “Tin cậy sử liệu” lấy từ `docs/FIDELITY_REGISTRY.md`. “Tư liệu”: mức có sẵn nguồn và ảnh để đối chiếu. “Hiệu năng”: số tam giác và lượt vẽ lớn nhất trong ba góc. In đậm là năm nơi chuẩn.
