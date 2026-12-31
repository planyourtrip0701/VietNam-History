# Việt Nam 3D: Đi vào lịch sử Việt Nam

Trang web 3D để đi thăm di tích, thắng cảnh Việt Nam: chọn một trong 34 tỉnh thành, chọn một trong 371 địa điểm, rồi điều khiển nhân vật mặc trang phục Việt đi bộ, vào nhà, nghe thuyết minh và đọc những mốc lịch sử có dẫn nguồn. Không cần đăng nhập.

## Chạy

```bash
npm ci
```

```bash
npm run dev
```

Yêu cầu và cách chạy chi tiết ở [docs/INSTALLATION.md](docs/INSTALLATION.md).

## Có gì trong ứng dụng

- **Bản đồ 3D** cả nước: tìm không dấu, lọc, sáu lớp thông tin (kinh đô, khảo cổ, Champa, trận đánh, UNESCO, quốc gia đặc biệt) và bảy tuyến hành trình.
- **371 cảnh 3D** đi bộ được, vào được trong nhà ở nhiều nơi, có người dẫn đường, năm thời điểm trong ngày, trời mưa.
- **Lịch sử**: dòng thời gian cả nước, 67 sự kiện, 46 nhân vật, 36 hiện vật (7 hiện vật có bản quét 3D), 1.020 mốc của từng địa điểm. Mỗi mục có nguồn và trạng thái đối chiếu.
- **Thuyết minh** tiếng Việt có phụ đề cho mọi địa điểm, giọng máy.
- **Bảy hành trình** có nhiệm vụ ở từng chặng, 31 câu đố thuộc sáu kiểu, 13 huy hiệu, sổ tay lưu trên máy.

## Điều khiển

| Thao tác | Tác dụng |
| --- | --- |
| Phím mũi tên, WASD, hoặc cần gạt trên điện thoại | Đi lại |
| Shift, Space | Chạy, nhảy |
| Kéo chuột hoặc vuốt; cuộn hoặc chụm hai ngón | Xoay; phóng to, thu nhỏ |
| E | Trò chuyện, xem điểm hoặc hiện vật ở gần |
| V | Nhìn bằng mắt nhân vật |
| P | Ẩn, hiện điểm tham quan |
| H | Dòng thời gian của nơi đang đứng |

## Tài liệu

| Tệp | Nội dung |
| --- | --- |
| [INSTALLATION](docs/INSTALLATION.md) | Cài đặt, lệnh, tạo lại dữ liệu |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Kiến trúc, luồng dữ liệu, cách thêm địa điểm và nội dung |
| [HISTORICAL_SOURCES](docs/HISTORICAL_SOURCES.md) | Nguồn lịch sử, quy tắc đối chiếu, chỗ còn tranh luận |
| [CONTENT_INVENTORY](docs/CONTENT_INVENTORY.md) | Kiểm kê từng địa điểm (sinh tự động) |
| [ASSET_PROVENANCE](docs/ASSET_PROVENANCE.md) | Nguồn gốc, giấy phép tài sản (sinh tự động) |
| [RENDERING](docs/RENDERING.md) | Hình ảnh, chuyển động, hiệu năng |
| [TESTING](docs/TESTING.md) | Các lớp kiểm thử |
| [DEPLOYMENT](docs/DEPLOYMENT.md) | Đưa lên máy chủ tĩnh |
| [KNOWN_LIMITATIONS](docs/KNOWN_LIMITATIONS.md) | Giới hạn đã biết |
| [RELEASE_CHECKLIST](docs/RELEASE_CHECKLIST.md) | Việc cần kiểm trước khi phát hành |
| [BASELINE_AUDIT](docs/BASELINE_AUDIT.md) | Hiện trạng trước đợt nâng cấp |

Phần lớn mô hình dựng theo ảnh và mô tả, không phải bản sao chính xác của di tích. Mỗi địa điểm ghi rõ mức độ phục dựng của mình.
