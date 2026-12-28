#!/usr/bin/env python3
"""Sinh dữ liệu bản đồ: ranh giới 34 tỉnh/thành (gộp từ 63 tỉnh cũ theo Nghị quyết
202/2025/QH15) và lưới độ cao toàn quốc.

Nguồn: Natural Earth 10m admin-1 (public domain); Terrain Tiles trên AWS (Mapzen/Tilezen).
Dùng: python3 scripts/build_map.py --cache <thư mục tạm>
Cần: numpy pillow shapely pyshp
"""
import argparse, base64, io, json, math, pathlib, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np, shapefile
from PIL import Image
from shapely.geometry import shape, mapping
from shapely.ops import unary_union

OUT = pathlib.Path(__file__).resolve().parent.parent / "public" / "data"
NE0 = "https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_0_countries.zip"
NE = "https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_1_states_provinces.zip"

def dump(path, a):
    """Ghi mảng nhị phân thành JSON một chuỗi base64, vì có nơi lưu trữ web không phục vụ tệp .bin."""
    path.write_text('["' + base64.b64encode(a.tobytes()).decode() + '"]')


def load(path, dtype):
    return np.frombuffer(base64.b64decode(json.loads(path.read_text())[0]), dtype)


TILE = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
# Khung lưới độ cao: tây, đông, nam, bắc, bước (độ)
W, E, S, N, STEP = 101.5, 110.0, 8.0, 23.75, 0.025

MERGE = {
 "ca-mau": ["Cà Mau", "Bạc Liêu"], "an-giang": ["An Giang", "Kiên Giang"],
 "can-tho": ["Cần Thơ", "Sóc Trăng", "Hậu Giang"], "vinh-long": ["Vĩnh Long", "Bến Tre", "Trà Vinh"],
 "dong-thap": ["Đồng Tháp", "Tiền Giang"], "tay-ninh": ["Tây Ninh", "Long An"],
 "ho-chi-minh": ["Thành phố Hồ Chí Minh", "Bình Dương", "Bà Rịa - Vũng Tàu"],
 # Natural Earth gán nhầm name_vi của 3 tỉnh này theo tên vùng
 "dong-nai": ["Đông Nam Bộ", "Bình Phước"], "thai-nguyen": ["Thái Nguyên", "Vùng Đông Bắc"],
 "hung-yen": ["Đồng Bằng Sông Hồng", "Thái Bình"],
 "lam-dong": ["Lâm Đồng", "Đắk Nông", "Bình Thuận"], "khanh-hoa": ["Khánh Hòa", "Ninh Thuận"],
 "dak-lak": ["Đắk Lắk", "Phú Yên"], "gia-lai": ["Gia Lai", "Bình Định"],
 "quang-ngai": ["Quảng Ngãi", "Kon Tum"], "da-nang": ["Đà Nẵng", "Quảng Nam"],
 "hue": ["Thừa Thiên Huế"], "quang-tri": ["Quảng Trị", "Quảng Bình"], "ha-tinh": ["Hà Tĩnh"],
 "nghe-an": ["Nghệ An"], "thanh-hoa": ["Thanh Hóa"], "ninh-binh": ["Ninh Bình", "Hà Nam", "Nam Định"],
 "hai-phong": ["Hải Phòng", "Hải Dương"], "bac-ninh": ["Bắc Ninh", "Bắc Giang"],
 "quang-ninh": ["Quảng Ninh"], "ha-noi": ["Hà Nội"], "phu-tho": ["Phú Thọ", "Vĩnh Phúc", "Hòa Bình"],
 "lang-son": ["Lạng Sơn"], "cao-bang": ["Cao Bằng"], "tuyen-quang": ["Tuyên Quang", "Hà Giang"],
 "lao-cai": ["Lào Cai", "Yên Bái"], "lai-chau": ["Lai Châu"], "son-la": ["Sơn La"], "dien-bien": ["Điện Biên"],
}

def fetch(url, path, timeout=30):
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(url, headers={"User-Agent": "heritage-map-build/1.0"})
        for attempt in range(3):
            try:
                path.write_bytes(urllib.request.urlopen(req, timeout=timeout).read()); break
            except Exception:
                if attempt == 2: raise
    return path

def tile_xy(lon, lat, z):
    n = 2 ** z
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n

class Dem:
    def __init__(self, cache, z): self.cache, self.z, self.t = cache, z, {}
    def load(self, keys):
        def one(k):
            p = fetch(TILE.format(z=self.z, x=k[0], y=k[1]), self.cache / f"dem{self.z}" / f"{k[0]}_{k[1]}.png")
            a = np.asarray(Image.open(io.BytesIO(p.read_bytes())).convert("RGB")).astype(np.float32)
            return k, a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        todo = [k for k in keys if k not in self.t]
        with ThreadPoolExecutor(16) as ex: self.t.update(ex.map(one, todo))
    def sample(self, lons, lats):
        n = 2 ** self.z
        x = (lons + 180) / 360 * n * 256
        y = (1 - np.arcsinh(np.tan(np.radians(lats))) / math.pi) / 2 * n * 256
        xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
        keys = {(a, b) for a, b in zip((xi // 256).ravel().tolist(), (yi // 256).ravel().tolist())}
        self.load(keys)
        out = np.zeros(x.shape, np.float32)
        for k in keys:
            m = (xi // 256 == k[0]) & (yi // 256 == k[1])
            out[m] = self.t[k][yi[m] % 256, xi[m] % 256]
        return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--cache", type=pathlib.Path, required=True)
    cache = ap.parse_args().cache; OUT.mkdir(parents=True, exist_ok=True)
    z = zipfile.ZipFile(fetch(NE, cache / "ne.zip"))
    base = "ne_10m_admin_1_states_provinces"
    r = shapefile.Reader(shp=io.BytesIO(z.read(base + ".shp")), dbf=io.BytesIO(z.read(base + ".dbf")), shx=io.BytesIO(z.read(base + ".shx")), encoding="utf-8")
    old = {s.record["name_vi"]: shape(s.shape.__geo_interface__).buffer(0) for s in r.iterShapeRecords() if s.record["adm0_a3"] == "VNM"}
    used = [n for v in MERGE.values() for n in v]
    assert len(old) == 63 and sorted(used) == sorted(old), set(old) ^ set(used)
    out = {}
    for pid, names in MERGE.items():
        g = unary_union([old[n].buffer(0.004) for n in names]).buffer(-0.004).simplify(0.006)
        polys = [g] if g.geom_type == "Polygon" else list(g.geoms)
        polys = [p for p in polys if p.area > 0.0004] or polys
        polys.sort(key=lambda p: -p.area)
        out[pid] = [[[round(x, 3), round(y, 3)] for x, y in p.exterior.coords] for p in polys]
    (OUT / "provinces.json").write_text(json.dumps(out, separators=(",", ":")))
    lon = np.arange(W, E + 1e-6, STEP); lat = np.arange(N, S - 1e-6, -STEP)
    LON, LAT = np.meshgrid(lon, lat)
    h = np.zeros(LON.shape, np.float32)
    dem = Dem(cache, 8); d = STEP / 4
    for dx in (-d, d):
        for dy in (-d, d): h += dem.sample(LON + dx, LAT + dy) / 4
    dump(OUT / "vietnam-dem-h.json", np.clip(np.round(h), -200, 9000).astype("<i2"))
    # Lưới chủ thể: chỉ số tỉnh, 254 = nước láng giềng, 255 = biển. Đảo nhỏ không có trong
    # Natural Earth được gán về tỉnh gần nhất.
    import shapely
    pts = shapely.points(LON, LAT); own = np.full(LON.shape, 255, np.uint8); land = h > 0
    z0 = zipfile.ZipFile(fetch(NE0, cache / "ne0.zip")); b0 = "ne_10m_admin_0_countries"
    r0 = shapefile.Reader(shp=io.BytesIO(z0.read(b0 + ".shp")), dbf=io.BytesIO(z0.read(b0 + ".dbf")), shx=io.BytesIO(z0.read(b0 + ".shx")), encoding="utf-8")
    foreign = unary_union([shape(s.shape.__geo_interface__).buffer(0) for s in r0.iterShapeRecords() if s.record["ADM0_A3"] in ("CHN", "LAO", "KHM", "THA", "MYS", "MMR")]).buffer(0.05)
    geoms = [unary_union([old[n] for n in v]) for v in MERGE.values()]
    for g in geoms: shapely.prepare(g)
    for i, g in enumerate(geoms): own[shapely.intersects(g, pts)] = i
    shapely.prepare(foreign); own[(own == 255) & land & shapely.intersects(foreign, pts)] = 254
    rest = np.argwhere((own == 255) & land)
    for a, b in rest:
        if LON[a, b] < 103.3 and LAT[a, b] < 14: own[a, b] = 254; continue
        dist = [g.distance(pts[a, b]) for g in geoms]; own[a, b] = int(np.argmin(dist))
    dump(OUT / "vietnam-owner.json", own)
    (OUT / "vietnam-dem.json").write_text(json.dumps(dict(west=W, north=N, step=STEP, cols=len(lon), rows=len(lat))))
    print(len(out), h.shape, float(h.max()))

if __name__ == "__main__": main()
