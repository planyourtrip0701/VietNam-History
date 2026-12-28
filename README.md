# Việt Nam 3D

Bản đồ 3D của Việt Nam với 34 tỉnh thành. Chọn một tỉnh (hoặc gõ tên vào ô tìm kiếm), chọn một địa điểm, rồi điều khiển nhân vật mặc trang phục Việt Nam đi bộ quanh mô hình 3D của nơi đó. Có 305 địa điểm, xếp từ Mũi Cà Mau ra tới Điện Biên, gồm cả Hoàng Sa và Trường Sa.

## Chạy

```bash
npm install
```

```bash
npm run dev
```

Bản phát hành (`dist/`) là trang tĩnh, đặt lên máy chủ web nào cũng chạy:

```bash
npm run build
```

Kiểm tra:

```bash
npm run typecheck && npm test
```

## Điều khiển

| Thao tác | Tác dụng |
| --- | --- |
| Phím mũi tên hoặc WASD, nút mũi tên trên màn hình | Đi lại |
| Shift | Chạy |
| Space | Nhảy |
| Kéo chuột hoặc vuốt | Xoay góc nhìn |
| Cuộn chuột hoặc chụm hai ngón | Phóng to, thu nhỏ |

Trong cảnh còn có danh sách điểm tham quan để đi nhanh, chế độ tự dẫn tham quan, đổi buổi trong ngày, đổi trang phục và nhạc nền.

## Cấu trúc

```
src/
  core/    chữ và tìm kiếm không dấu, số ngẫu nhiên có hạt giống, lưu trạng thái, âm thanh
  data/    provinces.ts (34 tỉnh thành), sites/*.ts (địa điểm theo vùng)
  kit/     bộ dựng cảnh thuần dữ liệu, không cần trình duyệt
           kit.ts (nguyên khối, địa hình, va chạm) · arch.ts (kiến trúc) · nature.ts (thiên nhiên)
           landmarks.ts (công trình riêng) · presets.ts (mẫu cảnh: chùa, bãi biển, núi, hang…)
  world/   biến Kit thành cảnh three.js: realize, plants, env, character, player, path, site
  map/     bản đồ địa hình cả nước
  ui/      giao diện
scripts/   tạo dữ liệu bản đồ và địa hình
tests/     dữ liệu, va chạm, và đi bộ thử ở mọi địa điểm
```

Một địa điểm là một hàm nhận `Kit` rồi đặt khối, địa hình, cây, người. `Kit` không phụ thuộc WebGL nên test dựng được cả 305 cảnh trong Node, dùng đúng mô hình va chạm của game để tìm đường từ điểm xuất phát tới từng điểm tham quan.

## Thêm địa điểm

Thêm một dòng vào tệp vùng tương ứng trong `src/data/sites/`:

```ts
['ten-khong-dau', 'Tên địa điểm', 21.03, 105.85, 'chua', 'Thế kỷ XI', 'aodai', 'Lời giới thiệu.',
  (k) => P.pagoda(k, [['Tam quan', 'Mô tả'], ['Chính điện', 'Mô tả'], ['Vườn tháp', 'Mô tả']], { name: 'TÊN CHÙA' })],
```

Trục x hướng đông, z hướng nam, đơn vị mét. Sau đó tạo lại địa hình xa:

```bash
node --no-warnings scripts/export_sites.ts > /tmp/sites.json
```

```bash
python3 scripts/build_terrain.py --sites /tmp/sites.json --cache .cache
```

Các script Python cần `numpy`, `pillow`, `shapely`, `pyshp`.

## Nguồn dữ liệu

- Ranh giới tỉnh: Natural Earth 1:10m (public domain), gộp từ 63 tỉnh cũ theo Nghị quyết 202/2025/QH15.
- Địa hình: Terrain Tiles trên AWS Open Data (Mapzen/Tilezen, tổng hợp SRTM, GMTED2010, ETOPO1 và các nguồn khác). Núi non phía xa ở mỗi địa điểm là địa hình thật thu nhỏ còn 1/10.
- Phông chữ: Phudu, Be Vietnam Pro (SIL OFL).

## Giới hạn cần biết

- Đây là bộ chọn lọc 305 nơi tiêu biểu, không phải toàn bộ di tích đã xếp hạng của cả nước.
- Mô hình được dựng bằng code theo hình dáng đặc trưng của từng nơi, có giản lược và thay đổi tỉ lệ. Đây không phải bản quét hay bản đo vẽ. Nhiều chùa, bãi biển, làng bản dùng chung mẫu cảnh rồi biến tấu.
- Không dùng ảnh hay dữ liệu của Google Maps vì điều khoản sử dụng không cho phép.
- Lời giới thiệu và tọa độ được biên soạn từ kiến thức chung. Tọa độ đã so tự động với Wikidata ở những nơi trùng tên, còn nội dung thì chưa đối chiếu từng mục với nguồn chính thức. Cần rà soát trước khi dùng cho giảng dạy hoặc xuất bản.
- Đường ranh giới tỉnh là gần đúng, không có giá trị pháp lý.
