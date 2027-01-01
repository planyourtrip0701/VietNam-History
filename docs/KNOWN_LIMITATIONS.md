# Giới hạn đã biết

## Nội dung và mô hình

- Đây là bộ chọn lọc 371 nơi tiêu biểu, không phải toàn bộ di tích đã xếp hạng của cả nước.
- Chỉ bảy hiện vật kể trên là bản quét. Các nơi khác dựng bằng code theo hình dáng đặc trưng, có giản lược và thay đổi tỉ lệ; mỗi nơi có bố cục riêng theo tư liệu công khai, nhưng chỉ một phần kích thước tìm được nguồn xác nhận, phần còn lại ước lượng; nội thất và khoảng cách giữa các toà có chỗ phục x bản đo vẽ.
- Đường mòn, cầu dài, đập, thác và núi được thu ngắn cho vừa vùng dựng tay bán kính khoảng 130 m, ví dụ cầu Hiền Lương 178 m dựng 96 m, cầu kính Bạch Long 632 m dựng khoảng 108 m.
- Hang động rút ngắn chiều dài, nhũ đá đặt theo mô tả chứ không theo bản đo. Sơn Đoòng thay đoạn đu dây bằng dốc đi bộ và hạ thấp trần.
- Tháp chuông nhà thờ, tháp mộ, tượng và đài đặc ngoài đời thì trong mô hình cũng không vào được. Đồ đạc trong nhà là phục dựng.
- Không dùng ảnh hay dữ liệu của Google Maps vì điều khoản sử dụng không cho phép.
- Năm và số liệu được so tự động với bài Wikipedia ở những nơi có bài, phần lệch đã xem lại bằng tay. Các câu không chứa số và những nơi chưa có bài thì chưa kiểm. Một số nơi mới thêm chỉ biết tọa độ tới cấp xã, có ghi rõ trên thẻ. Cần rà soát trước khi dùng cho giảng dạy hoặc xuất bản.
- Chỉ Văn Miếu và Mỹ Sơn được soát tỉ lệ theo ảnh (mức 3 trong `docs/FIDELITY_REGISTRY.md`), và cả hai vẫn có phần phỏng dựng. 87 nơi chưa đối chiếu được với ảnh.
- Đường ranh giới tỉnh là gần đúng, không có giá trị pháp lý.
- Sổ khẳng định mới có 11 trên 371 nơi. Sáu nơi ở Huế dựa vào cổng Khám phá Huế và bách khoa mở, chưa có bản vẽ của cơ quan bảo tồn.
- Văn Miếu: ngói mũi hài chưa tạc từng viên, tầng trên Hậu Đường chưa lên được. Mỹ Sơn: kích thước tháp B5 và C1 là ước lượng.
- 31 địa điểm chưa có mốc lịch sử vì không tìm được nguồn đủ tin cậy.
- Dòng thời gian của địa điểm không đổi hình 3D theo thời kỳ. Chỉ Văn Miếu có ảnh xưa trong ứng dụng; vài nơi khác dẫn liên kết tới trang gốc.

## Âm thanh

- Nền âm mỗi nơi (gió, sóng, thác, suối, ve, chim, ếch, chuông, xe) suy từ thứ có trong cảnh và do máy tổng hợp, không phải thu tại chỗ. Tiếng chuông không mô phỏng một quả chuông cụ thể nào.
- Lời thuyết minh là giọng máy Piper, có chỗ đọc chưa chuẩn tên riêng, tên tiếng dân tộc và tiếng nước ngoài. Đây không phải giọng phát thanh viên.

## Kỹ thuật

- FPS trên card đồ hoạ thật và trên điện thoại thật chưa được đo. Môi trường phát triển chỉ có WebGL bằng phần mềm.
- Safari trên iPhone chưa được thử trên máy thật; phần tương thích dựa vào Chromium giả lập và tránh API riêng.
- Đợt hình ảnh cao cấp chỉ so kỹ ở năm nơi: Văn Miếu, Mỹ Sơn, Bản Giốc, Tràng An, Sơn Đoòng. Các nơi khác hưởng cùng ánh sáng, mặt đất, cây, nước nhưng chưa được xem từng góc.
- Nhìn thật gần vẫn thấy lá là tấm ảnh cong; loài cây là dáng chung, không phải loài xác định. Vách đất đá ở vài đồi núi còn ngả hồng và lặp vân; nền cát trong hang còn cam hơn ngoài đời.
- Ảnh vật liệu nén ETC1S mềm hơn ảnh gốc một chút, thấy rõ nhất ở khe đá nhỏ. Mức Cao và Rất cao giữ ảnh pháp tuyến gốc.
- Mức Thấp dùng lưới nhẹ cho tượng dưới 5 m ở nơi có nhiều tượng, và thu ảnh bản quét còn một nửa mỗi chiều.
- Mức Cao ở Văn Miếu vẫn cần khoảng 600 MB cho ảnh, tính cả bản đồ bóng; chỉ hợp với máy có card đồ hoạ riêng.
- Mức Cao và Rất cao nặng hơn trước khoảng 15 đến 17% tam giác ở năm nơi trên.
- Tiến độ chỉ ở trong trình duyệt. Xoá dữ liệu trình duyệt là mất; không đồng bộ giữa các máy.
- Không có chế độ ngoại tuyến (PWA): dữ liệu quá lớn để lưu trước, và người xem thường chỉ mở vài nơi.
