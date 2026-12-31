# Việt Nam 3D

Bản đồ 3D của Việt Nam với 34 tỉnh thành. Chọn một tỉnh (hoặc gõ tên vào ô tìm kiếm), chọn một địa điểm, rồi điều khiển nhân vật mặc trang phục Việt Nam đi bộ quanh mô hình 3D của nơi đó. Có 371 địa điểm, xếp từ Mũi Cà Mau ra tới Điện Biên, gồm cả Hoàng Sa và Trường Sa.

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
| V hoặc nút hình con mắt | Nhìn bằng mắt nhân vật, tiện khi vào trong nhà |
| P hoặc nút ghim | Ẩn, hiện điểm tham quan (hoa sen, danh sách, thuyết minh) để ngắm cảnh không bị che; được nhớ cho lần sau |
| H hoặc nút đồng hồ | Mở cả dòng thời gian các mốc lịch sử của nơi đang đứng |
| Đứng yên trong buồng thang máy | Lên hoặc xuống tầng (Landmark 81, Bitexco) |

Trong cảnh còn có danh sách điểm tham quan để đi nhanh, danh sách phòng "Vào bên trong", chế độ tự dẫn tham quan, đổi buổi trong ngày, đổi trang phục và nhạc nền.

## Cấu trúc

```
src/
  core/    chữ và tìm kiếm không dấu, số ngẫu nhiên có hạt giống, lưu trạng thái, âm thanh
  data/    provinces.ts (34 tỉnh thành), sites/*.ts (địa điểm theo vùng)
  kit/     bộ dựng cảnh thuần dữ liệu, không cần trình duyệt
           kit.ts (nguyên khối, địa hình, va chạm) · arch.ts (kiến trúc) · nature.ts (thiên nhiên)
           chua.ts (bộ phận chùa: toà gỗ, ống muống, hành lang, gác chuông, tháp, tượng) ·
           chua-bac.ts, chua-nui.ts, chua-nam.ts, chua-khmer.ts (từng ngôi chùa theo mặt bằng riêng)
           noi.ts, noi-rieng.ts (nội thất: tường có cửa, cầu thang, đồ thờ, trưng bày, tháp rỗng, thang máy) ·
           hanoi.ts, hanoi-pho.ts (từng di tích Hà Nội) · hang.ts (hang rỗng khoét trong núi) · hang-dong.ts (từng hang)
           hue.ts (bộ phận cung điện, lăng Huế) · hue-canh.ts, hue-khac.ts (từng di tích Huế)
           den-dinh.ts, thap-cham.ts, nha-tho.ts, phap.ts, do-thi.ts, do-thi-nam.ts, lang-pho.ts, bien-dao.ts,
           nui-rung.ts, rung-dong.ts, song-ho.ts, chien-tranh.ts, tuong-niem.ts (từng địa điểm theo nhóm)
           landmarks.ts (công trình riêng) · khi-tai.ts (xe tăng, pháo, máy bay) · presets.ts (người, cây, tiện ích)
           mat-tien.ts (mặt tiền nhà phố) · osm.ts, vung.ts (nhà, đường theo bản đồ thật)
           detail.ts (gờ chỉ, chạm khắc, đồ vật) · dress.ts (bày đồ vật theo loại địa điểm)
  world/   biến Kit thành cảnh three.js: realize, plants, env, character, player, path, site
           figures.ts (tạc tượng đá, đồng từ cơ thể người và thú)
           character.ts, people.ts, cu-dong.ts, do-cam.ts (người, xương, đồ cầm) · thoi-tiet.ts, tham.ts, bay.ts (mưa, cỏ hoa, chim)
  map/     bản đồ địa hình cả nước
  ui/      giao diện
scripts/   tạo dữ liệu bản đồ và địa hình
tests/     dữ liệu, va chạm, người và việc, thời tiết, và đi bộ thử ở mọi địa điểm
```

Một địa điểm là một hàm nhận `Kit` rồi đặt khối, địa hình, cây, người. `Kit` không phụ thuộc WebGL nên test dựng được cả 371 cảnh trong Node, dùng đúng mô hình va chạm của game để tìm đường từ điểm xuất phát tới từng điểm tham quan.

Chi tiết nhỏ đặt trong `k.fine(() => …)`: chúng vào các ô 32 m riêng, chỉ vẽ khi camera ở gần (62 m ở mức Cao, 40 m ở mức Vừa, 18 m ở mức Thấp) và không được chứa vật cản hay gọi `k.rand`. Tượng người, thú dùng `k.figure(…)`. Đồ đạc khuất sau tường nhà dân bọc thêm `k.indoor(…)` để chỉ vẽ khi tới sát.

Mỗi gian vào được khai bằng `k.room(…)`. Test đi bộ kiểm tra từ điểm xuất phát có lối đi thật tới từng điểm tham quan và từng phòng.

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

- Bản quét thật (photogrammetry), CC BY 4.0, lấy qua Objaverse, đã giảm lưới, trải lại ảnh và cắt bớt cây:
  - Nhà bia lăng Tự Đức: [Tu Duc's Tomb - Stele Building (CyArk Dataset)](https://sketchfab.com/3d-models/b5d78ecd5e62483192d7ccd193bc063b), Vasilis Haroupas
  - Cung An Định: [An Dinh Palace - Open Heritage 3D](https://sketchfab.com/3d-models/b6143a3e8ff1446aa0c6d5694d08f9e7), Alexei Tiong
  - Tháp G4 Mỹ Sơn: [G4 building at MySon (Vietnam)](https://sketchfab.com/3d-models/518acfd077b14520bd126dee56cd2dbf), Computer Vision and Reverse Engineering Lab
  - Tượng ở Mỹ Sơn: [Statue in Mỹ Sơn, Vietnam](https://sketchfab.com/3d-models/a283dde8a7da4211af6cd4f4e9914164), xorgol
  - Kim Thân Phật Tổ, chùa Long Sơn: [Buddha](https://sketchfab.com/3d-models/5eff064d4bb7455c804fa085e0855a7f), garrryman
  - Tháp Trầm Hương: [Lotus](https://sketchfab.com/3d-models/cb427979804740258e43835de08955b4), garrryman
  - Tượng Shiva, Bảo tàng Chăm: [The Lord SIVA _ XIII-XIVth century](https://sketchfab.com/3d-models/53511798f33a4ca8a2ef4cd9c5fbbb28), MicMac
- Thú vật, CC BY 4.0, có chỉnh sửa:
  - bò: [Cow](https://sketchfab.com/3d-models/99d333e3b4e4470a8d7d38436489c001), Josué Boisvert
  - trâu: [Cow frame test](https://sketchfab.com/3d-models/c5782e43dcf442718a25b49bed00f582), Nyilonelycompany
  - voi: [Asian Female Elephant](https://sketchfab.com/3d-models/4745c4a7b42c467c91851c17de3c8fbe), BlueMesh
  - ngựa: [Horse Walk](https://sketchfab.com/3d-models/93b53ddcec414592842753d1819f3133), Amitesh Nandan
  - dê: [goat animation](https://sketchfab.com/3d-models/6efcfd71eb54471da0ddeccc79336d80), dinomaster
  - chó: [Animated Dog, Shiba Inu](https://sketchfab.com/3d-models/9abfce885a834399b2c3ccaed51cd474), quander
  - gà: [Chicken- Free](https://sketchfab.com/3d-models/f0acb761248b489689ef87c726d43959), animated3d.us
  - gà mái: [chicken](https://sketchfab.com/3d-models/fef7c1969ee2420ea0e1481c3b4e6ec0), polyplant3d
  - vịt: [Redhead Duck](https://sketchfab.com/3d-models/14f196c232d14b4d819c9377463169ff), Innovation Studio
  - lợn: [Pig](https://sketchfab.com/3d-models/6d78fe9cec03483ba6d3e4ff30dc6265), BojanBabic
  - khỉ: [Realsitic Monkey](https://sketchfab.com/3d-models/50e4b1da03494429b1265fc095f2c530), TdoubleU8
  - hươu: [Walk Deer](https://sketchfab.com/3d-models/7d988ce63dae499297bc2c46007240f0), Eseyeyo
  - hải âu, cò: [1 seagull](https://sketchfab.com/3d-models/c6017a4c52a544a6a3f8244c80bb9e2c), vicente betoret ferrero
  - bướm: [Blue Monarch Butterfly](https://sketchfab.com/3d-models/1684014e89534311b149b165828c23dc), Kianga
  - cá: [Tosakin goldfish](https://sketchfab.com/3d-models/b2f0681c1e2145bcb0289f03ed75ea37), somitsu
  - bồ câu: [Pigeon](https://sketchfab.com/3d-models/5884a0f5200c44ceaa7d0399bea577f9), FourthGreen
  - mèo: [3d modelling my cat: Fripouille](https://sketchfab.com/3d-models/0ab14bf98e754f8d90fe1bf1c84ca66c), guillaume bolis
- Người: cơ thể MakeHuman (CC0). Dáng đi: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
- Mặt bằng nhà, đường, cây: © OpenStreetMap contributors, ODbL. Các tệp trong `public/data/osm/` là dữ liệu phái sinh, cùng giấy phép ODbL.
- Vành ngoài mở rộng (`public/data/vung/`): [Overture Maps](https://overturemaps.org) bản 2026-12-16.0, gồm nhà, đường, mặt nước và loại đất từ © OpenStreetMap contributors (ODbL), Microsoft ML Buildings (ODbL), Google Open Buildings (CC BY 4.0) và TomTom. Các tệp này là dữ liệu phái sinh, giấy phép ODbL.
- Ảnh vệ tinh: Sentinel-2 cloudless – https://s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017), CC BY 4.0.
- Ảnh vật liệu, cây, bầu trời: Poly Haven (CC0).
- Ranh giới tỉnh: Natural Earth 1:10m (public domain), gộp từ 63 tỉnh cũ theo Nghị quyết 202/2025/QH15.
- Địa hình: Terrain Tiles trên AWS Open Data (Mapzen/Tilezen, tổng hợp SRTM, GMTED2010, ETOPO1 và các nguồn khác). Núi non phía xa ở mỗi địa điểm là địa hình thật thu nhỏ còn 1/10.
- Nội dung: đối chiếu với Wikipedia tiếng Việt (CC BY-SA 4.0), bài dùng cho từng nơi ghi ở `src/data/nguon.ts`.
- Mốc lịch sử: `src/data/moc.ts`, 1.020 mốc cho 340 nơi, mỗi nơi kèm nguồn (Wikipedia tiếng Việt, hoặc bài báo có đường dẫn khi chưa có bài). `src/core/moc.ts` chia mốc theo thứ tự thời gian cho từng điểm tham quan. 31 nơi không tìm được nguồn đủ tin cậy thì để trống.
- Phông chữ: Phudu, Be Vietnam Pro (SIL OFL).

## Hình ảnh

Vật liệu gốc là ảnh chụp Poly Haven (CC0). Ở mức chất lượng cao, `public/data/tex/hd/` nạp thêm mặt đất độ phân giải cao, vật liệu có thêm lớp vân li ti khi nhìn gần, kèm đổ bóng khe (SSAO) và làm nét ảnh cuối. Vân gỗ tự chạy theo chiều dài nhất của cấu kiện (`Kit.add`), nên cột có thớ đứng và xà có thớ ngang.

Cạnh của các khối được vát và sờn ngay trong shader (`boCanh`, `src/world/realize.ts`), không thêm tam giác: `src/kit/kit.ts` ghi sẵn khoảng cách từ mỗi đỉnh tới cạnh gãy lồi.

Đã tìm ảnh chụp thật cho cả 371 nơi rồi so cạnh nhau với cảnh dựng; chỗ lệch rõ thì dựng lại. Trên một trăm nơi không tìm được ảnh dùng được (không có ảnh, hoặc ảnh chụp thứ khác), nên các nơi đó vẫn chỉ dựa vào tư liệu chữ. Ảnh chỉ dùng để đối chiếu, không nằm trong kho mã.

Một phần nhóm không có ảnh đã được chỉnh theo mô tả kiến trúc trong báo và trang di tích: đền Cuông, Trần Thương, Đền Đô, Lam Kinh, Mê Linh, Hát Môn, đình Chèm, Mao Điền, Nguyễn Du, Phù Đổng, Mai Hắc Đế, Nguyễn Xí, đình So, mũi Sa Vĩ, Bạch Đằng Giang, thành Vinh, thành Xương Giang, nhà tù Sơn La, chùa Cổ Lễ. Tư liệu cho biết có hạng mục gì, số tầng, chất liệu và đôi khi kích thước; vị trí chính xác, tỉ lệ và màu vôi vẫn là ước lượng. Ruộng lúa thêm quanh các đền ở đồng bằng cũng là ước lượng.

Đợt tư liệu thứ hai có số đo rõ hơn nên dựng lại được thêm:

- Theo số đo hoặc bố cục trong tư liệu: tháp Vĩnh Hưng, bảo tàng Văn hóa các dân tộc (Thái Nguyên), phù điêu Him Lam, khu tưởng niệm Vương triều Mạc, Truông Bồn, bến K15, cầu Hàm Rồng, đền Bà Triệu, đền Đa Hòa, cây dã hương Tiên Lục.
- Chỉ biết có hạng mục, hình dáng là ước lượng: đài hoa hữu nghị Việt – Lào, hình khắc trên sáu trụ và hai nhóm tượng Truông Bồn, từng nhân vật trên phù điêu Him Lam, mô hình tàu ở bến K15, mái và màu sơn bảo tàng Thái Nguyên.

Các nơi không ảnh còn lại chưa đủ mô tả để sửa thêm.

### Chuyển động

- **Cửa** (`k.cua` trong `src/kit/kit.ts`, vẽ ở `src/world/dong.ts`): cửa bức bàn, cửa ván, cửa kính pa-nô tự mở khi nhân vật hoặc khách tới gần, khép lại khi đi xa. Nhân vật đưa tay đẩy; bật nhạc thì có tiếng gỗ kêu. Cánh cửa chỉ là hình vẽ, không cản đường, nên không ai bị kẹt. Cửa cuốn, cửa đặc vốn khóa ngoài đời vẫn để đóng.
- **Lá**: lá và cánh hoa rụng từ đúng những cây quanh nhân vật, màu theo loài (phượng đỏ, đào hồng, đại trắng, tre vàng), chạm đúng mặt đất, không rơi vào trong nhà.
- **Khác**: khói lư hương, đèn lồng đung đưa, đom đóm ban đêm.
- **Con vật** (`src/world/animals.ts`): nhịp chân tính từ quãng đường thật nên bàn chân bám đất. Ngựa, hươu, chó, dê, bò, trâu, lợn biết phi. Dữ liệu gốc chỉ có dáng đi; dáng phi được dựng lại bằng cách đo pha từng chân rồi xếp theo thứ tự phi, là gần đúng chứ không phải ghi hình thật.
- Lông, lông vũ, nếp da và đốm hươu sao vẽ bằng shader, không phải ảnh chụp.

### Người và sinh hoạt

- **Cơ thể** (`src/world/character.ts`, dữ liệu dựng bằng `scripts/build_people.py`): bộ xương có ngón tay, mặt chớp mắt, mấp máy, cười, nhai; hai người nói chuyện nhìn nhau, khách liếc theo khi nhân vật đi ngang. Bàn chân bám dốc và bậc thang bằng IK hai đoạn, tà áo và tóc trễ theo quán tính (`src/world/cu-dong.ts`).
- **Việc đang làm** (`nhomViec` trong `src/kit/crowd.ts`): thắp hương trước lư hương, chụp ảnh và tạo dáng, trà đá và ăn phở vỉa hè, tập thái cực quyền, câu cá, cuốc đất, cào cỏ, gánh hàng rong, nghe điện thoại, chỉ đường. Chuyển động toàn thân lấy từ bản ghi CMU; tư thế tay cầm đồ (máy ảnh, nén nhang, cán cuốc, đòn gánh, ô) là tính bằng IK, không phải ghi hình.
- Những cảnh này minh hoạ đời sống thường ngày, không khẳng định nơi đó đúng là có hàng nước hay người câu cá ở vị trí ấy. Nơi thờ tự, lăng mộ và di tích chiến tranh không đặt người câu cá.

### Quang cảnh và thời tiết

- **Trời mưa** bật trong bảng "Giờ và thời tiết". Mặt đường ướt, đọng vũng có gợn, chỗ có mái che vẫn khô; người đi đường che ô, hàng quán vỉa hè nghỉ (`src/world/thoi-tiet.ts`).
- **Khí trời**: sương dày ở thung lũng và loãng dần lên cao, ấm lên về phía mặt trời; bóng mây trôi trên mặt đất.
- **Cỏ, lúa, hoa dại** (`src/world/tham.ts`): lớp gần dày từng ngọn, lớp xa trải tới khoảng 88 m. Cò bay hình chữ V, én trong phố, bướm quanh bụi hoa (`src/world/bay.ts`).
- **Ruộng bậc thang** (`bac` trong `src/kit/rung-dong.ts`): bờ ruộng uốn theo đường đồng mức, mỗi bậc một độ chín. Thác nước và bọt sóng vẽ bằng shader.

### Mức hình ảnh

`Siêu nét 4K` vẽ mỗi khung với số điểm ảnh của 3840×2160 rồi thu về màn hình (tối đa gấp đôi mỗi chiều), bóng đổ 6144 px. Chế độ Tự động chỉ chọn mức này với card đồ họa mạnh, và tự hạ khi khung hình chậm.

### Vành ngoài

349 nơi đi tiếp được ra vành ngoài, bán kính 436 m thay cho khoảng 130 m trước đây (`src/kit/vung.ts`, `src/world/pho.ts`): 114.670 nhà và 25.549 đoạn đường đặt đúng vị trí, đúng hình chân nhà theo bản đồ. Mặt tiền, màu sơn và phần lớn số tầng là ước lượng vì dữ liệu nguồn không có. Khối nhà dài được tách thành các nhà ống 4–5,5 m. 22 nơi không có vành ngoài (hang động, đảo xa, nơi thiếu dữ liệu).

- **Mặt tiền** (`src/kit/mat-tien.ts`): năm kiểu nhà (hiện đại, tân cổ điển, nhà cũ có lồng sắt, phố cũ cửa chớp, hộp đơn giản) dựng khối thật: tường dày có hốc cửa, ban công, lan can, cục nóng, mái hiên, cửa cuốn, hàng bày trước tiệm. Mỗi nhà một tổ hợp theo hạt giống, không phải mặt tiền thật của căn nhà ở vị trí đó.
- **Bên trong tiệm** là căn phòng ảo vẽ bằng shader (interior mapping, `vatPhong` trong `src/world/facade.ts`): nhìn được chiều sâu, kệ hàng, bàn, rèm nhưng không bước vào được.
- **Biển hiệu** dùng chung một ảnh 2048 px, tên đặt theo mặt hàng chung ("PHỞ BÒ", "TẠP HÓA"), không phải cửa hàng có thật.
- Các phần trên chỉ dựng quanh nhân vật (66 m ở mức Cao, 44 m ở mức Vừa, 22 m ở mức Thấp) theo ô 44 m, chia từng gian qua nhiều khung hình; xe dựng vẽ bằng instancing.
- Xe máy, ô tô chạy bên phải trên đường thật và nhường nhân vật.
- Bóng đổ xa ±250 m là một bản đồ bóng thứ hai, chỉ vẽ lại khi đi được 55 m hoặc đổi buổi. Mặt nước phản chiếu cảnh thật bằng một lượt vẽ gương (`src/world/xa.ts`).
- Ban đêm cửa sổ và đèn đường sáng; ánh nắng có luồng qua không khí (`KhongKhiPass`, `src/world/post.ts`).

Tạo lại dữ liệu:

```bash
python3 scripts/fetch_overture.py sites.json ov
```

```bash
node --no-warnings scripts/export_cho.ts 0 1 > cho.json
```

```bash
python3 scripts/build_vung.py ov cho.json
```

## Hiệu năng

Chế độ tự dẫn tham quan tìm đường tối đa 5 ms mỗi khung hình (`src/world/path.ts`) nên không khựng ở cảnh lớn. `src/core/drs.ts` đo thời gian mỗi khung hình rồi co giãn độ phân giải (55–100 %). Nếu đã giảm hết mức mà vẫn chậm và chất lượng đang để tự động, ứng dụng hạ thêm một bậc chất lượng. Tốc độ trên card đồ hoạ thật chưa được đo; môi trường phát triển chỉ có WebGL bằng phần mềm.

## Giới hạn cần biết

- Đây là bộ chọn lọc 371 nơi tiêu biểu, không phải toàn bộ di tích đã xếp hạng của cả nước.
- Chỉ bảy hiện vật kể trên là bản quét. Các nơi khác dựng bằng code theo hình dáng đặc trưng, có giản lược và thay đổi tỉ lệ; mỗi nơi có bố cục riêng theo tư liệu công khai, nhưng chỉ một phần kích thước tìm được nguồn xác nhận, phần còn lại ước lượng; nội thất và khoảng cách giữa các toà có chỗ phục x bản đo vẽ.
- Đường mòn, cầu dài, đập, thác và núi được thu ngắn cho vừa vùng dựng tay bán kính khoảng 130 m, ví dụ cầu Hiền Lương 178 m dựng 96 m, cầu kính Bạch Long 632 m dựng khoảng 108 m.
- Hang động rút ngắn chiều dài, nhũ đá đặt theo mô tả chứ không theo bản đo. Sơn Đoòng thay đoạn đu dây bằng dốc đi bộ và hạ thấp trần.
- Tháp chuông nhà thờ, tháp mộ, tượng và đài đặc ngoài đời thì trong mô hình cũng không vào được. Đồ đạc trong nhà là phục dựng.
- Không dùng ảnh hay dữ liệu của Google Maps vì điều khoản sử dụng không cho phép.
- Năm và số liệu được so tự động với bài Wikipedia ở những nơi có bài, phần lệch đã xem lại bằng tay. Các câu không chứa số và những nơi chưa có bài thì chưa kiểm. Một số nơi mới thêm chỉ biết tọa độ tới cấp xã, có ghi rõ trên thẻ. Cần rà soát trước khi dùng cho giảng dạy hoặc xuất bản.
- Đường ranh giới tỉnh là gần đúng, không có giá trị pháp lý.
