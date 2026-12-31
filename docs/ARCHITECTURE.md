# Kiến trúc

Trang tĩnh: Vite, TypeScript strict, Three.js. Không framework giao diện, không máy chủ. Mọi trạng thái của người dùng nằm trong `localStorage`.

## Các lớp

```
src/main.ts      khởi động
src/app/         ghép mọi thứ lại
  app.ts           App: định tuyến, vào và rời cảnh, hành trình, thuyết minh, khôi phục khi mất ngữ cảnh WebGL
  routes.ts        đọc và dựng địa chỉ (#/su-kien/…, #van-mieu)
  stage.ts         hậu kỳ, mức chất lượng, độ phân giải động
  packs.ts         tải dữ liệu theo tỉnh
  input.ts         bàn phím, chuột, cảm ứng
src/core/        thuần logic, không đụng DOM hay WebGL (trừ audio.ts); có unit test
  store.ts         bản lưu và kiểm tra từng trường khi đọc
  progress.ts      đếm tiến độ, huy hiệu       tour.ts    tiến trình hành trình
  quiz.ts          chấm và xáo câu đố          filter.ts  lọc địa điểm
  speech.ts        chuẩn hoá chữ để đọc        moc.ts     chia mốc cho điểm dừng
  direction.ts     chỉ hướng                   audio.ts   nhạc, âm thanh môi trường
src/data/        dữ liệu
  sites/           371 địa điểm, mỗi nơi một hàm dựng cảnh
  moc.ts           mốc từng địa điểm           nguon.ts   nguồn từng địa điểm
  knowledge/       thời kỳ, triều đại, sự kiện, nhân vật, hiện vật, nguồn, danh hiệu, hành trình, câu đố
                   schema.ts là hợp đồng kiểu; verified.json và site-meta.json do script sinh
src/kit/         DSL dựng cảnh thuần dữ liệu, chạy được trong Node
src/world/       biến Kit thành cảnh three.js, nhân vật, đám đông, thời tiết, va chạm, tìm đường
src/map/         bản đồ 3D cả nước
src/ui/          giao diện DOM: hud, bản đồ, thẻ địa điểm, trình phát, hộp thoại; pages/ là các trang đọc; css/ theo từng phần
```

Chiều phụ thuộc: `ui`, `app` → `world`, `map` → `kit` → `core`, `data`. Lịch sử không viết thẳng trong mã giao diện.

## Luồng vào một cảnh

1. Đổi `location.hash`; `parseRoute` trả về trang, địa điểm hoặc "không còn đúng".
2. `App.enter` tải gói của tỉnh (`Packs`), chạy hàm dựng của địa điểm trên một `Kit`.
3. `World` biến `Kit` thành cảnh: gộp hình, chia ô chi tiết 32 m, dựng va chạm, người, thú.
4. Biên dịch shader trước khi hiện. Lỗi ở bất kỳ bước nào mở hộp thoại có nút thử lại.
5. Rời cảnh thì giải phóng hình, ảnh, bộ đệm của cảnh cũ.

## Lời thuyết minh

`src/ui/story.ts` là nơi duy nhất định nghĩa các đoạn lời. Script dựng tiếng và trình phát cùng dùng nó, nên phụ đề khớp giọng. Trình phát chọn theo thứ tự: tệp MP3 dựng sẵn, giọng Việt của trình duyệt, chỉ phụ đề.

## Kit

Một địa điểm là một hàm nhận `Kit` rồi đặt khối, địa hình, cây, người. `Kit` không phụ thuộc WebGL nên test dựng được cả 371 cảnh trong Node và dùng đúng mô hình va chạm của ứng dụng để tìm đường tới từng điểm tham quan.

- `k.fine(() => …)`: chi tiết nhỏ, vào ô 32 m riêng, chỉ vẽ khi camera ở gần (62 m ở mức Cao, 40 m ở mức Vừa, 18 m ở mức Thấp). Không được chứa vật cản hay gọi `k.rand`.
- `k.figure(…)`: tượng người, thú. `k.indoor(…)`: đồ đạc khuất sau tường, chỉ vẽ khi tới sát.
- `k.room(…)`: khai một gian vào được. `k.spot(…)`: điểm tham quan.

Trục x hướng đông, z hướng nam, đơn vị mét.

## Thêm địa điểm

Thêm một dòng vào tệp vùng trong `src/data/sites/`:

```ts
['ten-khong-dau', 'Tên địa điểm', 21.03, 105.85, 'chua', 'Thế kỷ XI', 'aodai', 'Lời giới thiệu.',
  (k) => P.pagoda(k, [['Tam quan', 'Mô tả'], ['Chính điện', 'Mô tả'], ['Vườn tháp', 'Mô tả']], { name: 'TÊN CHÙA' })],
```

Thêm mốc vào `moc.ts`, nguồn vào `nguon.ts`, rồi tạo lại địa hình xa, lời thuyết minh, ảnh thu nhỏ và bảng kiểm kê (xem `INSTALLATION.md`). Địa hình xa:

```bash
node --no-warnings scripts/export_sites.ts > sites.json
```

```bash
python3 scripts/build_terrain.py --sites sites.json --cache .cache
```

## Thêm nội dung lịch sử

Thêm vào `events.ts`, `figures.ts` hoặc `artifacts.ts`, mỗi mục phải có ít nhất một nguồn kèm các dữ kiện cần khớp. Chạy `check_sources.ts` để máy mở nguồn và tìm dữ kiện; chỉ mục khớp với nguồn chính thức mới được gắn "Đã kiểm chứng". `tests/knowledge.test.ts` chặn liên kết chéo hỏng.
