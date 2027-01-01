# Kiểm thử

| Lớp | Tệp | Kiểm gì |
| --- | --- | --- |
| Unit | `tests/core.test.ts` | Địa chỉ trang, bản lưu hỏng hoặc cũ, tiến trình hành trình, chấm câu đố, huy hiệu, lọc, chuẩn bị lời đọc, chỉ hướng |
| Dữ liệu | `tests/knowledge.test.ts`, `data.test.ts`, `moc.test.ts` | Liên kết chéo, nguồn, năm sinh và năm mất so với sự kiện, trạng thái kiểm chứng, nhiệm vụ làm được |
| Cảnh | `tests/scene.test.ts`, `walk-*.test.ts`, `vung-*.test.ts`, `mat-tien.test.ts`, `detail.test.ts` | Dựng cả 371 cảnh trong Node; có lối đi thật từ điểm xuất phát tới từng điểm tham quan và từng phòng |
| Người, vật | `nguoi*.test.ts`, `body.test.ts`, `thu.test.ts`, `dong.test.ts`, `troi.test.ts`, `don-khach.test.ts` | Máy quay đón khách trả quyền điều khiển, dáng đi, va chạm, việc đang làm, cửa, thời tiết |
| Tài sản, ngân sách | `so-tai-san.test.ts`, `budget.test.ts`, `chia-o.test.ts` | Giấy phép và nguồn từng tệp, dung lượng ảnh trên GPU, chia ô không mất tam giác |
| Sử liệu | `claims.test.ts`, `fidelity.test.ts` | Mức tin cậy có đủ nguồn, câu trích đã khớp nguyên văn |
| Cả bản build | `npm run check:scenes` | Mở 371 cảnh: lỗi, khung hình trống, chỗ đứng, đường đi, tải trọng |
| Đầu cuối | `e2e/run.mjs` | Chrome thật trên bản build, khổ máy tính và điện thoại |

```bash
npm test
```

```bash
npm run build && npm run e2e
```

`npm run e2e` gồm bốn nhóm, chạy riêng được bằng tên: `desktop`, `phone` (12 bước từ lần đầu mở trang tới khi quay lại), `pages` (mọi trang và mọi liên kết trong ứng dụng, tràn ngang, cỡ nút), `fallback` (không có WebGL, mất ngữ cảnh đồ hoạ, mất mạng khi vào cảnh). Ảnh lỗi nằm ở `e2e/ket-qua`.

Khổ "điện thoại" là Chromium giả lập iPhone 13. Safari thật và máy thật chưa được thử.
