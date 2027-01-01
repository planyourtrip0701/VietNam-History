import { ANIMALS, SCANS, type Credit } from '../../data/credits.ts';
import { ALL_SOURCES } from '../../data/knowledge/sources.ts';
import { metaOf } from '../../data/knowledge/meta.ts';
import { PAST } from '../../data/knowledge/past.ts';
import { RECON_LABEL, RECON_NOTE, SOURCE_TYPE_LABEL, STATUS_LABEL, STATUS_NOTE, type DataStatus, type ReconstructionClass } from '../../data/knowledge/schema.ts';
import { SITES } from '../../data/sites/index.ts';
import { el, h, link } from '../dom.ts';
import { head } from './parts.ts';

const credits = (l: readonly Credit[]) => el('ul', '', ...l.map(([use, title, author, , url]) => el('li', '', `${use}: `, link(url, title), `, ${author}`)));
const block = (title: string, ...kids: (Node | string)[]) => el('section', '', el('h2', '', title), ...kids.map((k) => (typeof k === 'string' ? h('p', '', k) : k)));
const X = 'target="_blank" rel="noopener noreferrer"';

export function aboutPage(): HTMLElement {
  const metas = SITES.map((s) => metaOf(s.id)), rows = <T extends string | number>(keys: T[], of: (k: T) => number, name: (k: T) => string, note: (k: T) => string) => el('dl', 'facts', ...keys.flatMap((k) => { const n = of(k); return n ? [el('dt', '', `${name(k)}: ${n} nơi`), el('dd', '', note(k))] : []; }));
  return el('article', 'wrap read about', head('Nguồn dữ liệu và giới hạn', 'Ứng dụng dựng từ dữ liệu mở và tư liệu công khai. Trang này nói rõ phần nào chắc, phần nào là ước lượng.'),
    block('Mô hình 3D dựng từ gì', rows([1, 2, 3, 4] as ReconstructionClass[], (c) => metas.filter((m) => m.recon.class === c).length, (c) => RECON_LABEL[c], (c) => RECON_NOTE[c]), 'Khoảng cách giữa các công trình được rút ngắn để đi bộ thuận tiện. Người đi lại, người dẫn đường và thú vật là minh hoạ.'),
    block('Nội dung lịch sử được kiểm tới đâu', rows(['partial', 'review'] as DataStatus[], (c) => metas.filter((m) => m.status === c).length, (c) => STATUS_LABEL[c], (c) => STATUS_NOTE[c]), 'Không địa điểm nào được gắn nhãn đã kiểm chứng ở cấp toàn bài, vì mốc thời gian của từng nơi chủ yếu đối chiếu với Wikipedia và báo chí. Nhãn đó chỉ dành cho từng sự kiện, nhân vật, hiện vật có nguồn chính thức khớp dữ kiện. Mốc theo truyền thuyết hoặc còn bàn cãi được ghi rõ.', 'Danh hiệu di tích quốc gia đặc biệt lấy theo danh mục trên trang Cục Di sản văn hoá, cập nhật tới tháng 12/2018; các đợt công nhận sau đó có thể còn thiếu. Giờ mở cửa và giá vé không hiển thị vì chưa có nguồn chính thức được kiểm chứng.'),
    block('Phần quét từ hiện vật thật', 'Giấy phép CC BY 4.0. Đã giảm lưới, trải lại ảnh, cắt bớt cây.', credits(SCANS)),
    block('Bản đồ và địa hình', `Phố xá, làng xóm, sông hồ, ruộng rừng ở vành ngoài đặt theo <a href="https://overturemaps.org" ${X}>Overture Maps Foundation</a>, gồm © OpenStreetMap contributors (ODbL), Microsoft ML Buildings (ODbL), Google Open Buildings (CC BY 4.0) và TomTom. Mặt tiền, màu tường và phần lớn số tầng là ước đoán.`,
      `Nhà, đường, cây quanh nhiều địa điểm theo mặt bằng của <a href="https://www.openstreetmap.org/copyright" ${X}>© OpenStreetMap contributors</a> (ODbL). Chiều cao và màu tường ở nơi thiếu dữ liệu là ước đoán.`,
      `Núi non xung quanh là địa hình thật, lấy từ Terrain Tiles (Mapzen/Tilezen, tổng hợp SRTM, GMTED, ETOPO1), thu nhỏ theo góc nhìn và tăng chiều cao 1,6 lần. Ảnh vệ tinh: <a href="https://s2maps.eu" ${X}>Sentinel-2 cloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017), CC BY 4.0.`,
      'Ranh giới tỉnh: Natural Earth, gộp thành 34 đơn vị theo Nghị quyết 202/2025/QH15, đã đơn giản hoá, không dùng cho mục đích pháp lý. Toạ độ đối chiếu một phần với Wikidata (CC0).'),
    block('Người, thú vật, vật liệu', 'Cơ thể MakeHuman (CC0); dáng đi thu từ người thật. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.', 'Ảnh vật liệu, cây, bầu trời: Poly Haven (CC0). Thú vật (CC BY 4.0, có chỉnh sửa):', credits(ANIMALS)),
    block('Giọng đọc và ảnh', `Lời thuyết minh do máy đọc: phần mềm <a href="https://github.com/OHF-Voice/piper1-gpl" ${X}>Piper</a>, giọng vi_VN-vais1000 huấn luyện từ bộ dữ liệu VAIS-1000 (CC BY 4.0). Đây là giọng tổng hợp, không phải phát thanh viên, nên có chỗ đọc chưa chuẩn tên riêng. Nơi chưa có tệp lời đọc thì dùng giọng Việt của trình duyệt nếu máy có, không thì chỉ hiện phụ đề.`, 'Ảnh thu nhỏ của các địa điểm là ảnh chụp từ cảnh 3D của ứng dụng, không phải ảnh thật.', ...(PAST.length ? ['Ảnh tư liệu xưa:', el('ul', '', ...PAST.map((p) => el('li', '', link(p.url, p.caption), `, ${p.author}, ${p.licence}`)))] : [])),
    block('Nguồn của sự kiện, nhân vật, hiện vật', el('ul', '', ...ALL_SOURCES.map((s) => el('li', '', link(s.url, s.title), ` · ${s.publisher} · ${SOURCE_TYPE_LABEL[s.type]}`))), 'Các mục còn lại dẫn bài Wikipedia tiếng Việt (CC BY-SA 4.0) ngay trong từng trang. Lời giới thiệu và mốc thời gian được viết lại ngắn gọn.'),
    block('Tốc độ trên máy của bạn', 'Trang <a href="#/do-may">Đo máy</a> chạy năm cảnh và cho biết số khung hình mỗi giây thật trên thiết bị này.'),
    block('Quyền riêng tư', 'Không có tài khoản và không có máy chủ thu thập dữ liệu. Tiến độ chỉ nằm trong bộ nhớ trình duyệt trên máy của bạn.'));
}
