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

`docs/asset-registry.json` có tám trường cho mỗi mục: mã, nguồn, người tạo, giấy phép, ảnh tham khảo, cách làm, độ tin cậy, lịch sử sửa. Dựng lại bằng:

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
