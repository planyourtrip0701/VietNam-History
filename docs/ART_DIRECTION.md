# Định hướng hình ảnh

Tài liệu này là chuẩn chung khi thêm hoặc sửa cảnh. Mục tiêu: giống ảnh chụp tại chỗ vào một buổi đẹp trời, có chiều sâu và có không khí riêng của từng nơi. Không theo hướng thần thoại hay trò chơi giả tưởng. Khi đẹp và đúng mâu thuẫn nhau thì chọn đúng.

## 1. Ánh sáng

| Loại cảnh | Giờ mặc định | Vì sao |
| --- | --- | --- |
| Hang động | Buổi trưa | Nắng gần đỉnh đầu rọi thẳng xuống giếng trời |
| Thác, núi mây | Buổi sáng | Hơi nước và mù sáng còn đọng |
| Tháp Chăm, thành cổ, biển, phố cũ, cầu, nhà thờ | Nắng chiều | Nắng xiên làm nổi khối gạch, gờ đá, mái ngói |
| Đình, chùa, miếu, nhà cổ và các nơi còn lại | Buổi sáng | Nắng dịu, bóng cây dài, tán lá trong |

- Bảng này nằm ở `src/world/anh-sang.ts`. Người chơi chọn giờ khác thì lựa chọn đó được giữ, không bị ghi đè.
- Hướng và độ cao mặt trời phải khớp với mặt trời trong ảnh trời, nếu không bóng đổ sẽ ngược với bầu trời.
- Vùng khuất nắng vẫn phải đọc được chi tiết. Vùng sáng nhất trên tường vôi không được cháy trắng.
- Sương tăng theo khoảng cách từ 35 m trở ra để tách lớp gần, giữa, xa. Không dùng sương để che lỗi.
- Trong hang: nền tối trung tính, đèn trắng ngà rọi vách, trời lạnh hơn đèn. Không phủ một màu cam lên cả hang.

## 2. Màu

- Độ bão hoà lấy theo ảnh chụp: lá xanh ngả vàng hoặc xám, không xanh nõn chuối; gạch đỏ ngả nâu; nước theo độ sâu và độ đục, không xanh đều.
- Màu mạnh chỉ dành cho thứ ngoài đời vốn mạnh: sơn son, thếp vàng, trang phục, cờ hội.
- Mỗi mảng lớn (cỏ, tường, vách đá) phải có biến thiên ở ít nhất hai cỡ: mảng vài mét và hạt vài phân.

## 3. Vật liệu

- Mỗi vật liệu có ảnh màu và ảnh pháp tuyến; đứng sát dưới 9 m có thêm lớp hạt mịn.
- Công trình cổ phải thấy tuổi: vệt nước chảy, rêu ở mặt ngửa và chân tường, gạch lệch sắc, mép mòn.
- Không để lộ ô lặp ở góc nhìn đi bộ. Ảnh vân kéo giãn quá 1,5 lần là lỗi.
- Đất, cát và cỏ gặp nhau bằng mép lồi lõm. Nền lát giữ mép thẳng, có đất và rêu lấn vào.

## 4. Cây cỏ

- Cây gần có thân, cành, nhánh và cụm lá nhiều hướng. Cây xa dùng bản nhẹ, không giữ lưới dày.
- Không phóng to một bụi thấp để làm cây lớn: lá sẽ to bằng người.
- Không gán tên loài nếu không có căn cứ. Hệ sinh thái chọn theo vùng, xem `src/kit/moi-truong.ts`.
- Lá rụng nằm dưới tán, sỏi nằm ở lối đất, mép nước và sườn dốc. Không rải đều khắp nơi.

## 5. Nước

- Thác là màn nước liền theo mép đá, có sợi nước, bọt ở chân và hơi nước; đá sát thác tối và ướt.
- Bọt ven bờ chỉ có ở biển. Ao, hồ, suối lặng có mép nước mỏng dần, nhìn thấy đáy.

## 6. Camera

- Tầm nhìn đi bộ là góc chuẩn để duyệt hình. Ảnh nhìn từ trên cao không thay cho ảnh ngang tầm mắt.
- Lần đầu tới nơi, máy quay lượn từ trên cao về sau lưng nhân vật trong khoảng 5 giây. Chạm vào bất kỳ nút điều khiển nào là trả quyền ngay.
- Tôn trọng cài đặt giảm chuyển động của máy: khi đó vào thẳng góc nhìn đi bộ.

## 7. Giao diện

- Màu nhận diện: nước biển thẫm, giấy dó, son, hoa hoè. Hoạ tiết truyền thống chỉ dùng ở điểm nhấn.
- Khi đi dạo, cảnh 3D là chính: bảng điều khiển mỏng, gom một thanh, tự mờ khi nhân vật đang bước.

## 8. Chi phí

- Mỗi thay đổi hình ảnh phải có ảnh trước và sau cùng góc máy, kèm số lượt vẽ và số tam giác.
- Hiệu ứng nặng chỉ bật ở mức Đẹp và Siêu nét. Mức Nhẹ và Vừa không được nặng thêm đáng kể.
