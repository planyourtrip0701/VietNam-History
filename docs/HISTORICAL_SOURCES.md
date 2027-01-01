# Nguồn lịch sử

## Bậc nguồn

| Bậc | Loại nguồn |
| ---: | --- |
| 1 | UNESCO, cơ quan quản lý di sản, bảo tàng, ban quản lý di tích, lưu trữ, cơ quan nhà nước, hồ sơ khảo cổ |
| 2 | Bài báo bình duyệt, đại học, viện nghiên cứu, báo cáo khai quật đã xuất bản |
| 3 | Kho ảnh, tư liệu nghề, chuyên khảo đáng tin |
| 4 | Báo chí, bách khoa mở, trang chung |

Trang dẫn lại nguồn khác được xếp theo chính nó, không theo nơi nó dẫn. Ví dụ: số đo tháp A1 của Parmentier đọc trên một trang tổng hợp là bậc 3. Wikipedia chỉ để bắt đầu; một mình nó không đủ để gắn "Đã kiểm chứng".

## Khẳng định về mô hình

Từng hạng mục của một địa điểm ghi trong `src/data/knowledge/claims.ts`: khẳng định, nguồn, chuỗi chữ phải có trên nguồn, mức tin cậy, cảnh 3D theo tới đâu, tệp dựng, ghi chú chỗ mâu thuẫn. Cơ quan phát hành và ngày mở nguồn được lưu kèm.

| Mức | Điều kiện |
| --- | --- |
| Đã kiểm chứng | Từ hai nguồn khác cơ quan, có ít nhất một nguồn bậc 1 |
| Có nguồn | Một nguồn bậc 1 tới 3, hoặc bậc 4 kèm ghi chú |
| Suy luận | Suy từ ảnh hoặc công trình cùng loại; phải nói suy từ đâu |
| Ước lượng | Chỉ gần đúng để dựng cảnh; phải có ghi chú |
| Chưa rõ | Đã tìm mà chưa có; phải ghi đã tìm ở đâu |
| Nguồn mâu thuẫn | Ghi đủ các con số và con số cảnh đang dùng |

Chạy `node --no-warnings --experimental-strip-types scripts/check_claims.ts` sau mỗi lần sửa: máy mở nguồn, tìm nguyên văn, rồi sinh [sổ bất định](HISTORICAL_UNCERTAINTY_REGISTER.md). Khẳng định sai một chữ so với nguồn thì không ghi tệp.

## Trạng thái

| Trạng thái | Điều kiện |
| --- | --- |
| Đã kiểm chứng | Dữ kiện khai trong mục được máy tìm thấy trên trang của nguồn chính thức |
| Đã đối chiếu một phần | Chỉ khớp với bách khoa hoặc báo chí; với địa điểm là từ 60 % mốc có năm khớp với nguồn |
| Cần xem xét | Chưa khớp, hoặc chưa có nguồn |
| Phục dựng, Ước lượng | Dành cho mô hình 3D |

`scripts/check_sources.ts` mở từng nguồn, tìm từng dữ kiện (năm, tên) rồi ghi `verified.json` kèm ngày truy cập. Máy chỉ so được chữ, không đánh giá được lập luận: "Đã kiểm chứng" nghĩa là dữ kiện có trên nguồn chính thức, không có nghĩa một nhà sử học đã duyệt bài.

Lần chạy gần nhất (30/12/2026): 149 mục, 180 nguồn đều mở được, 115 mục đã kiểm chứng, 34 mục đối chiếu một phần. Không địa điểm nào được gắn "Đã kiểm chứng" ở cấp toàn bài.

## Chỗ các nguồn không thống nhất

- **Quyết định 1426/QĐ-TTg** công nhận 30 bảo vật quốc gia đợt đầu: có nơi ghi ngày 1/10/2012, có nơi ghi 1/12/2012. Ứng dụng dùng 1/10/2012.
- **Chiều dài địa đạo Củ Chi**: có nơi ghi khoảng 250 km, có nơi ghi trên 200 km, ngay trong cùng một bài. Ứng dụng ghi "hơn 200 ki-lô-mét".
- **Mốc truyền thuyết** (Hùng Vương, An Dương Vương) ghi rõ là theo truyền thuyết, không gắn năm chính xác.
- **Diễn giải còn bàn cãi** ghi ở khung "Còn nhiều cách hiểu" của trang sự kiện.

## Danh hiệu

Di tích quốc gia đặc biệt lấy theo danh mục trên trang Cục Di sản văn hoá, cập nhật tới tháng 12/2018. Các đợt công nhận sau đó có thể còn thiếu. Di sản thế giới lấy theo UNESCO.

## Những thứ cố ý không đưa vào

- Giờ mở cửa, giá vé: chưa có nguồn chính thức kiểm chứng được theo ngày.
- Chân dung nhân vật: chưa có bộ ảnh đủ rõ bản quyền và đủ tin cậy về dung mạo, nên dùng chữ cái đầu.
- Lời nói gán cho nhân vật lịch sử: người dẫn đường trong cảnh là nhân vật minh hoạ.
- Cảnh 3D theo từng thời kỳ: chưa có tư liệu đo vẽ đủ tin cậy, nên "Dòng thời gian" dùng chữ và ảnh tư liệu.
