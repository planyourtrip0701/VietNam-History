// In danh sách địa điểm (id, tên, tỉnh, tọa độ) ra JSON cho các script Python.
import { SITES } from '../src/data/sites/index.ts';
console.log(JSON.stringify(SITES.map((s) => ({ id: s.id, name: s.name, prov: s.prov, lat: s.lat, lon: s.lon }))));
