# Cài đặt

Cần Node.js 22.18 trở lên (script dữ liệu chạy TypeScript trực tiếp). Người xem cần trình duyệt có WebGL 2: Chrome, Edge, Firefox bản mới, hoặc Safari từ 16.4.

| Lệnh | Việc |
| --- | --- |
| `npm ci` | Cài đúng phiên bản trong `package-lock.json` |
| `npm run dev` | Máy chủ phát triển |
| `npm run build` | Kiểm kiểu rồi dựng `dist/` |
| `npm run preview` | Mở thử `dist/` |
| `npm run typecheck` | Kiểm kiểu |
| `npm test` | Toàn bộ test Node |
| `npm run e2e` | Kiểm thử đầu cuối, cần dựng `dist/` trước và cần Playwright kèm Chromium |
| `npm run check:assets` | Kiểm tra tài sản, không ghi tệp |
| `npm run check:scenes` | Mở cả 371 cảnh trong bản build, cần Playwright; thêm `-- 1/3`, `-- 2/3`, `-- 3/3` để chia ba |

Không có biến môi trường, khoá API hay máy chủ riêng. Playwright không nằm trong `package.json`; cài riêng khi cần chạy E2E hoặc chụp ảnh thu nhỏ:

```bash
npm install --no-save playwright && npx playwright install chromium
```

## Tạo lại dữ liệu

Dữ liệu dựng sẵn đã nằm trong `public/data`, chỉ cần các bước này khi đổi nội dung. Script Python cần `numpy`, `pillow`, `shapely`, `pyshp`.

Danh sách nguồn và kiểm kê nội dung:

```bash
node --no-warnings --experimental-strip-types scripts/check_sources.ts
```

```bash
node --no-warnings --experimental-strip-types scripts/build_inventory.ts
```

Lời thuyết minh, cần `piper-tts`, `ffmpeg` và giọng `vi_VN-vais1000-medium`. Tệp nào lời không đổi thì được bỏ qua:

```bash
node --no-warnings --experimental-strip-types scripts/voice_text.ts loi.json
```

```bash
python3 scripts/build_voice.py loi.json vi_VN-vais1000-medium.onnx
```

```bash
python3 scripts/build_voice.py --gop
```

Ảnh thu nhỏ, khi máy chủ phát triển đang chạy:

```bash
node scripts/build_thumbs.mjs http://localhost:5173/
```

Ảnh nén cho GPU, khi đổi ảnh vật liệu. Cần công cụ `basisu` 1.16.4 (gói npm `basis_universal`):

```bash
python3 scripts/build_ktx2.py ./basisu
```

Sau khi đổi tài sản, cập nhật bảng nguồn gốc:

```bash
node --no-warnings --experimental-strip-types scripts/check_assets.ts
```
