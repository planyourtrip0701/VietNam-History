# Hình ảnh, chuyển động và hiệu năng

## Vật liệu và đối chiếu

Vật liệu gốc là ảnh chụp Poly Haven (CC0). Ở mức chất lượng cao, `public/data/tex/hd/` nạp thêm mặt đất độ phân giải cao, vật liệu có thêm lớp vân li ti khi nhìn gần, kèm đổ bóng khe (SSAO) và làm nét ảnh cuối. Vân gỗ tự chạy theo chiều dài nhất của cấu kiện (`Kit.add`), nên cột có thớ đứng và xà có thớ ngang.

Cạnh của các khối được vát và sờn ngay trong shader (`boCanh`, `src/world/realize.ts`), không thêm tam giác: `src/kit/kit.ts` ghi sẵn khoảng cách từ mỗi đỉnh tới cạnh gãy lồi.

Đã tìm ảnh chụp thật cho cả 371 nơi rồi so cạnh nhau với cảnh dựng; chỗ lệch rõ thì dựng lại. Trên một trăm nơi không tìm được ảnh dùng được (không có ảnh, hoặc ảnh chụp thứ khác), nên các nơi đó vẫn chỉ dựa vào tư liệu chữ. Ảnh chỉ dùng để đối chiếu, không nằm trong kho mã.

Một phần nhóm không có ảnh đã được chỉnh theo mô tả kiến trúc trong báo và trang di tích: đền Cuông, Trần Thương, Đền Đô, Lam Kinh, Mê Linh, Hát Môn, đình Chèm, Mao Điền, Nguyễn Du, Phù Đổng, Mai Hắc Đế, Nguyễn Xí, đình So, mũi Sa Vĩ, Bạch Đằng Giang, thành Vinh, thành Xương Giang, nhà tù Sơn La, chùa Cổ Lễ. Tư liệu cho biết có hạng mục gì, số tầng, chất liệu và đôi khi kích thước; vị trí chính xác, tỉ lệ và màu vôi vẫn là ước lượng. Ruộng lúa thêm quanh các đền ở đồng bằng cũng là ước lượng.

Đợt tư liệu thứ hai có số đo rõ hơn nên dựng lại được thêm:

- Theo số đo hoặc bố cục trong tư liệu: tháp Vĩnh Hưng, bảo tàng Văn hóa các dân tộc (Thái Nguyên), phù điêu Him Lam, khu tưởng niệm Vương triều Mạc, Truông Bồn, bến K15, cầu Hàm Rồng, đền Bà Triệu, đền Đa Hòa, cây dã hương Tiên Lục.
- Chỉ biết có hạng mục, hình dáng là ước lượng: đài hoa hữu nghị Việt – Lào, hình khắc trên sáu trụ và hai nhóm tượng Truông Bồn, từng nhân vật trên phù điêu Him Lam, mô hình tàu ở bến K15, mái và màu sơn bảo tàng Thái Nguyên.

Các nơi không ảnh còn lại chưa đủ mô tả để sửa thêm.

## Phong hoá, cỏ và rừng theo nơi

Các trường của `Kit` để chỉnh từng nơi; giá trị -1 nghĩa là lấy theo loại địa điểm:

- `reu`: độ phong hoá 0–1 của vôi cổ, gạch, gạch Chăm (`PHONG_HOA` trong `src/world/realize.ts`).
- `xen`: bán kính thảm cỏ cắt ngắn, ngoài đó mới có cỏ dại.
- `batTrang`: lát gạch vuông 30 cm. `rung`: từ bán kính này sườn đồi là rừng.
- `thapGach`, `thapYen`, `manhTuong` (`src/kit/thap-gach.ts`): tháp gạch theo hồ sơ hình dáng riêng của từng tháp trong `src/kit/ho-so-thap.ts`.
- `moiTruong` (`src/kit/moi-truong.ts`): chín môi trường thực vật, quyết định dáng tán, mật độ, màu, cỏ, dương xỉ. `cay`, `bui` (`src/world/cay.ts`): cây, bụi sinh từ cấu trúc cành; ảnh cành lá `leaf_spray.webp` vẽ bằng `scripts/build_la.py`.
- `kalanMon`, `tuongSut` (`src/kit/thap-mon.ts`): tháp và tường gạch Chăm xây theo từng hàng, mòn và sụt.

## Chuyển động

- **Cửa** (`k.cua` trong `src/kit/kit.ts`, vẽ ở `src/world/dong.ts`): cửa bức bàn, cửa ván, cửa kính pa-nô tự mở khi nhân vật hoặc khách tới gần, khép lại khi đi xa. Nhân vật đưa tay đẩy; bật nhạc thì có tiếng gỗ kêu. Cánh cửa chỉ là hình vẽ, không cản đường, nên không ai bị kẹt. Cửa cuốn, cửa đặc vốn khóa ngoài đời vẫn để đóng.
- **Lá**: lá và cánh hoa rụng từ đúng những cây quanh nhân vật, màu theo loài (phượng đỏ, đào hồng, đại trắng, tre vàng), chạm đúng mặt đất, không rơi vào trong nhà.
- **Khác**: khói lư hương, đèn lồng đung đưa, đom đóm ban đêm.
- **Con vật** (`src/world/animals.ts`): nhịp chân tính từ quãng đường thật nên bàn chân bám đất. Ngựa, hươu, chó, dê, bò, trâu, lợn biết phi. Dữ liệu gốc chỉ có dáng đi; dáng phi được dựng lại bằng cách đo pha từng chân rồi xếp theo thứ tự phi, là gần đúng chứ không phải ghi hình thật.
- Lông, lông vũ, nếp da và đốm hươu sao vẽ bằng shader, không phải ảnh chụp.

## Người và sinh hoạt

- **Cơ thể** (`src/world/character.ts`, dữ liệu dựng bằng `scripts/build_people.py`): bộ xương có ngón tay, mặt chớp mắt, mấp máy, cười, nhai; hai người nói chuyện nhìn nhau, khách liếc theo khi nhân vật đi ngang. Bàn chân bám dốc và bậc thang bằng IK hai đoạn, tà áo và tóc trễ theo quán tính (`src/world/cu-dong.ts`).
- **Việc đang làm** (`nhomViec` trong `src/kit/crowd.ts`): thắp hương trước lư hương, chụp ảnh và tạo dáng, trà đá và ăn phở vỉa hè, tập thái cực quyền, câu cá, cuốc đất, cào cỏ, gánh hàng rong, nghe điện thoại, chỉ đường. Chuyển động toàn thân lấy từ bản ghi CMU; tư thế tay cầm đồ (máy ảnh, nén nhang, cán cuốc, đòn gánh, ô) là tính bằng IK, không phải ghi hình.
- Những cảnh này minh hoạ đời sống thường ngày, không khẳng định nơi đó đúng là có hàng nước hay người câu cá ở vị trí ấy. Nơi thờ tự, lăng mộ và di tích chiến tranh không đặt người câu cá.

## Quang cảnh và thời tiết

- **Trời mưa** bật trong bảng "Giờ và thời tiết". Mặt đường ướt, đọng vũng có gợn, chỗ có mái che vẫn khô; người đi đường che ô, hàng quán vỉa hè nghỉ (`src/world/thoi-tiet.ts`).
- **Khí trời**: sương dày ở thung lũng và loãng dần lên cao, ấm lên về phía mặt trời; bóng mây trôi trên mặt đất.
- **Cỏ, lúa, hoa dại** (`src/world/tham.ts`): lớp gần dày từng ngọn, lớp xa trải tới khoảng 88 m. Cò bay hình chữ V, én trong phố, bướm quanh bụi hoa (`src/world/bay.ts`).
- **Ruộng bậc thang** (`bac` trong `src/kit/rung-dong.ts`): bờ ruộng uốn theo đường đồng mức, mỗi bậc một độ chín. Thác nước và bọt sóng vẽ bằng shader.

## Chất lượng hình ảnh (đợt hình ảnh cao cấp)

Chuẩn chung nằm ở [ART_DIRECTION.md](ART_DIRECTION.md). Các phần chính trong mã:

- **Giờ đẹp theo nơi** (`src/world/anh-sang.ts`): mỗi nơi mở ở giờ hợp với nó, thêm giờ Nắng chiều. Người chơi chọn giờ khác thì được giữ. Ảnh trời được nắn để mặt trời trong ảnh trùng hướng nắng (`scripts/build_sky.py`).
- **Thác** (`src/world/thac.ts`): mỗi dòng là một tấm nước liền theo mép đá, thêm hơi nước ở chân và bọt sôi trên mặt hồ. Cây rải tự động không mọc trước chân thác.
- **Nước**: bọt ven bờ chỉ rõ ở biển; ao hồ mỏng dần ở mép và nhìn thấy đáy.
- **Mặt đất** (`src/world/realize.ts`, `src/world/tham.ts`): mép đất với cỏ lồi lõm, đất và rêu lấn vào mép nền lát, lá rụng dưới tán, sỏi ở lối đất và bờ nước.
- **Núi đá vôi**: mảng cây xa là các vòm tán có sườn sáng và kẽ tối; bụi lớn bám vách ở gần dựng bằng cây có thân cành.
- **Hang có giếng trời** (`GIENG` trong `src/world/env.ts`): nắng trưa rọi thẳng xuống hố sụt, bản đồ bóng lo việc che nên đứng trong tối vẫn thấy cột nắng. Vân đá lặp theo chiều cao vách, không bị kéo sọc.
- **Cây gần** (`La.the` trong `src/world/cay.ts`): trong 24 m, ở mức Cao và Rất cao, cành lá là tấm cong 3 × 3 đỉnh, khum và rủ; xa hơn, hoặc ở mức Vừa và Thấp, dùng thẻ phẳng. Cây nhỏ chuyển sang bản nhẹ sớm hơn theo cỡ.
- **Máy quay đón khách** (`src/world/don-khach.ts`): phần lệch cộng vào góc nhìn, mất dần trong 5,2 giây; đi, xoay, phóng, chạm hay nhảy đều trả quyền trong 0,45 giây. Tắt khi máy bật giảm chuyển động, khi quay lại chỗ đứng cũ, hoặc khi quanh chỗ đứng quá chật.

## Mức hình ảnh

`Siêu nét 4K` vẽ mỗi khung với số điểm ảnh của 3840×2160 rồi thu về màn hình (tối đa gấp đôi mỗi chiều), bóng đổ 6144 px. Chế độ Tự động chỉ chọn mức này với card đồ họa mạnh, và tự hạ khi khung hình chậm.

## Vành ngoài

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

## Ảnh nén cho GPU

`scripts/build_ktx2.py` nén ảnh vật liệu JPG thành KTX2 (ETC1S). Card đồ hoạ giữ nguyên dạng nén, tốn khoảng 1 byte mỗi điểm thay vì 4. Ảnh JPG vẫn là bản gốc và là bản dự phòng: `moKtx` (`src/world/pbr.ts`) thử giải nén, hỏng hoặc quá 8 giây thì quay về JPG. Ở mức Cao và Rất cao, ảnh pháp tuyến vẫn dùng JPG vì ETC1S làm mờ khe nhỏ (sai lệch vân đá 29,2 dB so với ảnh gốc).

Bộ nhớ ảnh đo lúc chạy (cộng mọi texture, bản đồ bóng và bộ đệm khung hình), cùng cách tính:

| Cảnh | Trước | Sau |
| --- | ---: | ---: |
| Văn Miếu, điện thoại, mức Vừa | 277 MB | 175 MB |
| Văn Miếu, điện thoại, mức Thấp | 222 MB | 120 MB |

Điện thoại chỉ tự chọn mức Vừa khi có từ 8 nhân và 8 GB bộ nhớ; còn lại là Thấp.

`tests/budget.test.ts` giữ ngân sách: mỗi JPG có bản KTX2 đủ mipmap, tổng bộ ảnh nét dưới 140 MB trên GPU, dung lượng tải không quá 110 % bản JPG.

## Chia ô và đá ba mặt

`chiaO` (`src/world/realize.ts`) chia khối tĩnh trên 24.000 tam giác theo ô 36 m để card đồ hoạ bỏ qua ô ngoài khung nhìn và ngoài vùng bóng. Không bớt tam giác nào. Ở Văn Miếu, số tam giác mỗi khung (kể cả bóng) giảm từ 4 % khi nhìn dọc trục đến 21 % khi đứng trong sân.

`baMat` chiếu ảnh đá theo ba mặt cho khối hang (`kit.hang`), nên vân không còn bị kéo giãn quanh cửa và vòm.

## Hiệu năng

Trang `#/do-may` chạy năm cảnh chuẩn, mỗi cảnh xoay một vòng, rồi ghi FPS thật, 1 % khung chậm nhất, thời gian vào cảnh và tên card đồ hoạ. Kết quả chỉ nằm trên máy người dùng. Trang báo rõ khi trình duyệt đang vẽ bằng phần mềm.

`scripts/quet_371.mjs` mở cả 371 cảnh trong bản build và kiểm lỗi, khung hình đen, chỗ đứng, đường đi và tải trọng ở mức Thấp.

Chế độ tự dẫn tham quan tìm đường tối đa 5 ms mỗi khung hình (`src/world/path.ts`) nên không khựng ở cảnh lớn. `src/core/drs.ts` đo thời gian mỗi khung hình rồi co giãn độ phân giải (55–100 %). Nếu đã giảm hết mức mà vẫn chậm và chất lượng đang để tự động, ứng dụng hạ thêm một bậc chất lượng. Tốc độ trên card đồ hoạ thật chưa được đo; môi trường phát triển chỉ có WebGL bằng phần mềm.

### Số đo (31/12/2026, Chromium, WebGL bằng phần mềm)

| Phép đo | Kết quả |
| --- | --- |
| Mở trang đầu trên bản build, có gzip | 2,1 MB, 35 tệp |
| Tải nền sau khi trang đã dùng được (người, vật liệu, bầu trời) | 8,5 MB |
| Vào Ngọ Môn ở mức Thấp lần đầu | 9,5 MB |
| Một lời thuyết minh | khoảng 0,2 MB |
| Vào ra Ngọ Môn và Văn Miếu tám lượt | geometry (305/333), texture (115/104), chương trình shader (67) và heap (khoảng 235/307 MB) không tăng theo lượt |
| Mở lần lượt 371 cảnh ở mức Vừa | 371/371 không lỗi JavaScript, shader, WebGL; trung bình 739 lệnh vẽ, 3,19 triệu tam giác; nặng nhất phố cổ Đồng Văn 1.582 lệnh vẽ, nhà tù Phú Lợi 7,4 triệu tam giác |
| Mất ngữ cảnh WebGL | tự khôi phục, giữ chỗ đứng |

Các con số này nói về lượng tải và rò rỉ bộ nhớ, không nói gì về FPS trên máy người dùng.
