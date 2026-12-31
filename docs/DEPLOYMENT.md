# Triển khai

`npm run build` cho ra `dist/`: tệp tĩnh, đường dẫn tương đối, đặt được ở gốc tên miền hoặc trong thư mục con. Điều hướng bằng `#` nên máy chủ không cần luật viết lại địa chỉ.

## Máy chủ cần có

- HTTPS.
- Nén gzip hoặc brotli cho `.js`, `.css`, `.json`, `.bin`, `.html`.
- Hỗ trợ Range cho `.mp3` để tua thuyết minh, nhất là trên Safari.
- Bộ đệm: `assets/*` có mã băm trong tên, để `max-age=31536000, immutable`. `index.html` để `no-cache`. `data/*` không có mã băm, để ngắn hơn, ví dụ `max-age=86400`.

Ví dụ nginx:

```nginx
location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
location /data/   { add_header Cache-Control "public, max-age=86400"; }
location = /index.html { add_header Cache-Control "no-cache"; }
gzip on; gzip_types text/css application/javascript application/json application/octet-stream;
```

Ứng dụng không gọi dịch vụ ngoài nào. CSP sau đã thử trên bản build (trang đầu, vào cảnh, nghe thuyết minh) và không chặn nhầm gì:

```
default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; connect-src 'self' blob: data:
```

## Dung lượng

Cả bộ khoảng 170 MB, nhưng người dùng chỉ tải phần cần: mã và bản đồ khi mở trang, dữ liệu của một tỉnh khi vào cảnh, một tệp tiếng khi bấm nghe. Tính băng thông theo lượt vào cảnh, không theo tổng.

## Quay lại bản trước

Giữ bản `dist/` cũ. Bản lưu của người dùng đọc được xuôi và ngược: trường lạ bị bỏ qua, trường thiếu lấy mặc định.
