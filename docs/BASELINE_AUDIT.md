# Hiện trạng trước khi nâng cấp

Khảo sát tại commit `409fd31`, nhánh làm việc `feat/vietnam-history-experience`.

## Kết quả chạy nền

| Lệnh | Kết quả |
| --- | --- |
| `npm ci` | đạt, 4 giây, `npm audit` 0 lỗ hổng |
| `npm run typecheck` | đạt |
| `npm test` | đạt, 21 tệp |
| `npm run build` | đạt; `index` 2.424 KB (847 KB gzip), có cảnh báo tệp lớn |
| Mở lần lượt 371 cảnh | 371/371 không lỗi JavaScript, shader, WebGL |

## Kiến trúc

- Trang tĩnh: Vite, TypeScript strict, Three.js. Không framework, không backend.
- `src/data`: 34 tỉnh, 371 địa điểm, mỗi địa điểm là một hàm dựng cảnh bằng DSL `Kit`. `src/data/moc.ts` có 1.020 mốc cho 340 địa điểm.
- `src/world`: dựng cảnh, nhân vật MakeHuman + mocap CMU, đám đông, động vật, thời tiết, va chạm, hậu kỳ, giảm độ phân giải động.
- `src/map`: bản đồ 3D cả nước. `src/ui/app.ts`: toàn bộ giao diện, điều hướng, vòng lặp và trạng thái nằm trong một lớp.
- `public/data`: 115 MB dữ liệu dựng sẵn bằng các script trong `scripts/`.

## Đang hoạt động

Bản đồ, tìm kiếm không dấu, vào cảnh, đi, chạy, nhảy, hai góc nhìn, vào trong nhà, mở cửa, mốc lịch sử khi tới gần, tự tham quan, đổi trang phục, bốn thời điểm trong ngày, mưa, nhạc nền, ẩn điểm tham quan.

## Còn thiếu

- Giao diện: không có trang mở đầu, hướng dẫn lần đầu, bộ lọc, trang khám phá, hành trình, sổ tay. `src/ui/app.ts` gánh quá nhiều việc.
- Lịch sử: chỉ có mốc theo địa điểm; chưa có dòng thời gian cả nước, nhân vật, sự kiện, hiện vật. Nguồn chủ yếu là Wikipedia, chưa có trạng thái kiểm chứng.
- Học tập: chưa có thuyết minh, câu đố, tiến độ, sổ tay.
- Độ bền: chưa xử lý thiếu WebGL, mất ngữ cảnh WebGL, tải dữ liệu lỗi.
- Kiểm thử: chưa có E2E trong kho mã.

## Khoảng trống dữ liệu

- 31 địa điểm chưa có mốc lịch sử, 9 địa điểm không có nguồn nào.
- 20 địa điểm đặt toạ độ gần đúng.
- Hơn 100 địa điểm chưa có ảnh tham khảo đủ rõ. Phần lớn kích thước là ước lượng.
- Chỉ 6 địa điểm có phần quét từ hiện vật thật (7 bản quét).

## Hiệu năng

- Mức trung bình: khoảng 654 lệnh vẽ, 3,0 triệu tam giác mỗi khung; nặng nhất là Ô Quan Chưởng (1.476 lệnh vẽ) và Nhà tù Phú Quốc (7,2 triệu tam giác).
- Phần tính toán CPU khoảng 0,7–1,0 ms mỗi khung trên máy khảo sát.
- **Chưa đo được FPS trên GPU thật**: máy khảo sát chỉ có bộ vẽ phần mềm.

## Rủi ro khi phát hành

- Tổng dữ liệu tĩnh lớn, cần máy chủ có nén và bộ đệm.
- Mô hình dễ bị hiểu nhầm là bản đo vẽ chính xác nếu không ghi mức độ phục dựng.
- Đường dẫn Wikipedia và cơ quan có thể đổi, cần kiểm lại định kỳ.
