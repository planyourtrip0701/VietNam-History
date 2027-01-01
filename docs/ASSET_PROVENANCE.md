# Nguồn gốc và giấy phép tài sản

Sinh bởi `scripts/check_assets.ts`. Đừng sửa tay. Dấu vết từng tệp ở `docs/asset-manifest.json`.

1091 tệp, 203,4 MB. Không dùng ảnh hay dữ liệu Google Maps vì điều khoản không cho phép. Ảnh chụp thật dùng để đối chiếu khi dựng cảnh không nằm trong kho mã.

| Nhóm | Số tệp | MB | Nguồn | Giấy phép | Thay đổi | Dựng bằng |
| --- | ---: | ---: | --- | --- | --- | --- |
| Bản quét hiện vật thật | 21 | 23,1 | Sketchfab, qua Objaverse (danh sách bên dưới) | CC BY 4.0 | giảm lưới, trải lại ảnh, cắt bớt cây | `scripts/build_scans.py` |
| Thú vật | 34 | 9,6 | Sketchfab, qua Objaverse (danh sách bên dưới) | CC BY 4.0 | giảm lưới, nướng chuyển động | `scripts/bake_animals.mjs` |
| Người | 18 | 9,9 | MakeHuman; chuyển động từ mocap.cs.cmu.edu (NSF EIA-0196217) | CC0; CMU cho dùng tự do | giảm lưới, ghép trang phục, chuyển xương | `scripts/build_people.py` |
| Ảnh cành lá vẽ bằng mã | 1 | 0,7 | Dự án | của dự án | không | `scripts/build_la.py` |
| Ảnh vật liệu nén cho GPU | 55 | 29,4 | Poly Haven | CC0 | nén ETC1S từ ảnh JPG cùng tên | `scripts/build_ktx2.py` |
| Ảnh vật liệu, cây | 61 | 41,2 | Poly Haven | CC0 | đổi cỡ, nén | `scripts/build_textures.py` |
| Bầu trời | 6 | 0,6 | Poly Haven | CC0 | chuyển HDR sang JPEG | `scripts/build_sky.py` |
| Ảnh vệ tinh | 35 | 20,0 | Sentinel-2 cloudless, EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017) | CC BY 4.0 | cắt, thu nhỏ | `scripts/build_sat.py` |
| Mặt bằng quanh di tích | 35 | 1,3 | © OpenStreetMap contributors | ODbL (dữ liệu phái sinh cùng giấy phép) | lọc, đơn giản hoá | `scripts/build_osm.ts` |
| Vành ngoài | 35 | 4,3 | Overture Maps 2026-12-16.0 (OpenStreetMap, Microsoft, Google Open Buildings, TomTom) | ODbL (dữ liệu phái sinh cùng giấy phép) | lọc, đơn giản hoá | `scripts/build_vung.py` |
| Địa hình xa | 35 | 8,9 | Terrain Tiles trên AWS Open Data (Mapzen/Tilezen: SRTM, GMTED2010, ETOPO1…) | theo từng nguồn, có ghi công | lấy mẫu lại | `scripts/build_terrain.py` |
| Bản đồ cả nước | 4 | 0,9 | Terrain Tiles; ranh giới Natural Earth 1:10m | theo nguồn địa hình; phạm vi công cộng | gộp thành 34 đơn vị theo Nghị quyết 202/2025/QH15, đơn giản hoá | `scripts/build_map.py` |
| Lời thuyết minh | 379 | 41,3 | Dự án tự viết lời; giọng máy Piper vi_VN-vais1000-medium (bộ dữ liệu VAIS-1000) | giọng: CC BY 4.0 | tổng hợp, nén MP3 32 kbps | `scripts/voice_text.ts`, `scripts/build_voice.py` |
| Ảnh thu nhỏ | 371 | 12,0 | Chụp từ cảnh 3D của chính ứng dụng | của dự án (cảnh có bản quét CC BY 4.0) | không | `scripts/build_thumbs.mjs` |
| Ảnh tư liệu | 1 | 0,2 | Wikimedia Commons (danh sách bên dưới) | theo từng ảnh | bản 960 px | tải tay |

Phông chữ Phudu và Be Vietnam Pro theo SIL OFL 1.1, đóng gói qua Fontsource. Biểu tượng tự vẽ trong `src/ui/icons.ts`. Nhạc và âm thanh môi trường tổng hợp bằng Web Audio trong `src/core/audio.ts`, không dùng bản ghi.

## Bản quét hiện vật

| Dùng cho | Tên gốc | Tác giả | Giấy phép |
| --- | --- | --- | --- |
| Nhà bia lăng Tự Đức | [Tu Duc's Tomb - Stele Building (CyArk Dataset)](https://sketchfab.com/3d-models/b5d78ecd5e62483192d7ccd193bc063b) | Vasilis Haroupas | CC BY 4.0 |
| Cung An Định | [An Dinh Palace - Open Heritage 3D](https://sketchfab.com/3d-models/b6143a3e8ff1446aa0c6d5694d08f9e7) | Alexei Tiong | CC BY 4.0 |
| Tháp G4 Mỹ Sơn | [G4 building at MySon (Vietnam)](https://sketchfab.com/3d-models/518acfd077b14520bd126dee56cd2dbf) | Computer Vision and Reverse Engineering Lab | CC BY 4.0 |
| Tượng ở Mỹ Sơn | [Statue in Mỹ Sơn, Vietnam](https://sketchfab.com/3d-models/a283dde8a7da4211af6cd4f4e9914164) | xorgol | CC BY 4.0 |
| Kim Thân Phật Tổ, chùa Long Sơn | [Buddha](https://sketchfab.com/3d-models/5eff064d4bb7455c804fa085e0855a7f) | garrryman | CC BY 4.0 |
| Tháp Trầm Hương | [Lotus](https://sketchfab.com/3d-models/cb427979804740258e43835de08955b4) | garrryman | CC BY 4.0 |
| Tượng Shiva, Bảo tàng Chăm | [The Lord SIVA _ XIII-XIVth century](https://sketchfab.com/3d-models/53511798f33a4ca8a2ef4cd9c5fbbb28) | MicMac | CC BY 4.0 |

## Thú vật

| Dùng cho | Tên gốc | Tác giả | Giấy phép |
| --- | --- | --- | --- |
| bò | [Cow](https://sketchfab.com/3d-models/99d333e3b4e4470a8d7d38436489c001) | Josué Boisvert | CC BY 4.0 |
| trâu | [Cow frame test](https://sketchfab.com/3d-models/c5782e43dcf442718a25b49bed00f582) | Nyilonelycompany | CC BY 4.0 |
| voi | [Asian Female Elephant](https://sketchfab.com/3d-models/4745c4a7b42c467c91851c17de3c8fbe) | BlueMesh | CC BY 4.0 |
| ngựa | [Horse Walk](https://sketchfab.com/3d-models/93b53ddcec414592842753d1819f3133) | Amitesh Nandan | CC BY 4.0 |
| dê | [goat animation](https://sketchfab.com/3d-models/6efcfd71eb54471da0ddeccc79336d80) | dinomaster | CC BY 4.0 |
| chó | [Animated Dog, Shiba Inu](https://sketchfab.com/3d-models/9abfce885a834399b2c3ccaed51cd474) | quander | CC BY 4.0 |
| gà | [Chicken- Free](https://sketchfab.com/3d-models/f0acb761248b489689ef87c726d43959) | animated3d.us | CC BY 4.0 |
| gà mái | [chicken](https://sketchfab.com/3d-models/fef7c1969ee2420ea0e1481c3b4e6ec0) | polyplant3d | CC BY 4.0 |
| vịt | [Redhead Duck](https://sketchfab.com/3d-models/14f196c232d14b4d819c9377463169ff) | Innovation Studio | CC BY 4.0 |
| lợn | [Pig](https://sketchfab.com/3d-models/6d78fe9cec03483ba6d3e4ff30dc6265) | BojanBabic | CC BY 4.0 |
| khỉ | [Realsitic Monkey](https://sketchfab.com/3d-models/50e4b1da03494429b1265fc095f2c530) | TdoubleU8 | CC BY 4.0 |
| hươu | [Walk Deer](https://sketchfab.com/3d-models/7d988ce63dae499297bc2c46007240f0) | Eseyeyo | CC BY 4.0 |
| hải âu, cò | [1 seagull](https://sketchfab.com/3d-models/c6017a4c52a544a6a3f8244c80bb9e2c) | vicente betoret ferrero | CC BY 4.0 |
| bướm | [Blue Monarch Butterfly](https://sketchfab.com/3d-models/1684014e89534311b149b165828c23dc) | Kianga | CC BY 4.0 |
| cá | [Tosakin goldfish](https://sketchfab.com/3d-models/b2f0681c1e2145bcb0289f03ed75ea37) | somitsu | CC BY 4.0 |
| bồ câu | [Pigeon](https://sketchfab.com/3d-models/5884a0f5200c44ceaa7d0399bea577f9) | FourthGreen | CC BY 4.0 |
| mèo | [3d modelling my cat: Fripouille](https://sketchfab.com/3d-models/0ab14bf98e754f8d90fe1bf1c84ca66c) | guillaume bolis | CC BY 4.0 |

## Ảnh tư liệu

| Địa điểm | Ảnh | Thời gian | Tác giả | Giấy phép | Trong kho |
| --- | --- | --- | --- | --- | --- |
| van-mieu | [Khuê Văn Các lúc hoàng hôn, hai bên lối đi trồng ngô. Ảnh màu autochrome](https://commons.wikimedia.org/wiki/File:Soleil_couchant_sur_le_Khue-van-cac_%28%22_Kiosque_de_la_Litt%C3%A9rature_%22%29%2C_vu_de_la_deuxi%C3%A8me_cour_du_Van-mieu_-_A6604.jpg) | tháng 7 – 8/1915 | Léon Busy, Musée Albert-Kahn | CC0 | có |
| van-mieu | [Mặt trước Văn Miếu trên bưu ảnh](https://commons.wikimedia.org/wiki/File:Hano%C3%AF_-_Pagode_de_la_litt%C3%A9rature_-_Route_de_Sinh-Thu.jpg) | cuối thế kỷ XIX – đầu thế kỷ XX | Pierre Dieulefils | phạm vi công cộng | chỉ dẫn liên kết |
| buu-dien-thanh-pho | [Bưu điện Sài Gòn vài năm sau khi khánh thành](https://commons.wikimedia.org/wiki/File:Cochinchine_Sa%C3%AFgon_La_poste_-_%28...%29Salles_Andr%C3%A9_btv1b530132026.jpg) | 1895 | André Salles, Gallica | phạm vi công cộng | chỉ dẫn liên kết |
| buu-dien-thanh-pho | [Bưu điện Sài Gòn trên phim kính](https://commons.wikimedia.org/wiki/File:Postes_et_T%C3%A9l%C3%A9graphe%2C_Sa%C3%AFgon_%28PV0028685%29.jpg) | 1920 – 1929 | Musée du quai Branly | phạm vi công cộng | chỉ dẫn liên kết |
| ngo-mon | [Kỳ đài Huế, đối diện Ngọ Môn, còn dấu đạn sau Tết Mậu Thân](https://commons.wikimedia.org/wiki/File:Flag_Tower_of_Vietnam%2C_1969_%2816402194756%29.jpg) | 1969 | Lưu trữ Thuỷ quân lục chiến Hoa Kỳ | CC BY 2.0 | chỉ dẫn liên kết |
