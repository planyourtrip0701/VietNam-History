#!/usr/bin/env python3
"""Ảnh vệ tinh Sentinel-2 không mây 2016 (EOX, CC BY 4.0) phủ lên phần địa hình xa và bản đồ cả nước.

    python3 scripts/build_sat.py --sites /tmp/sites.json --cache <thư mục tạm>
"""
import base64, io
import argparse, concurrent.futures as cf, io, json, math, pathlib, time, urllib.request
import numpy as np
from PIL import Image
OUT = pathlib.Path(__file__).parent.parent / "public/data/sat"; SIZE = 24000; PX = 512
URL = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"


def tile(cache, z, x, y):
    f = cache / f"{z}_{x}_{y}.jpg"
    if not f.exists() or not f.stat().st_size:
        for k in range(4):
            try: f.write_bytes(urllib.request.urlopen(urllib.request.Request(URL.format(z=z, x=x, y=y), headers={"User-Agent": "vn3d-build/1.0"}), timeout=30).read()); break
            except Exception:
                if k == 3: return np.zeros((256, 256, 3), np.uint8)
                time.sleep(2 * (k + 1))
    return np.asarray(Image.open(io.BytesIO(f.read_bytes())).convert("RGB"))


def merc(lon, lat, z): n = 256 * 2 ** z; return (lon + 180) / 360 * n, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n


def grid(cache, lon, lat, z, ex):
    """Lấy màu tại lưới kinh, vĩ độ (nội suy song tuyến)."""
    x, y = merc(lon, lat, z); x0, x1, y0, y1 = int(x.min() // 256), int(x.max() // 256), int(y.min() // 256), int(y.max() // 256)
    ks = [(a, b) for b in range(y0, y1 + 1) for a in range(x0, x1 + 1)]; im = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256, 3), np.uint8)
    for (a, b), t in zip(ks, ex.map(lambda k: tile(cache, z, *k), ks)): im[(b - y0) * 256:(b - y0 + 1) * 256, (a - x0) * 256:(a - x0 + 1) * 256] = t
    x = np.clip(x - x0 * 256 - 0.5, 0, im.shape[1] - 1.001); y = np.clip(y - y0 * 256 - 0.5, 0, im.shape[0] - 1.001); i, j = x.astype(int), y.astype(int); a, b = (x - i)[..., None], (y - j)[..., None]
    return (im[j, i] * (1 - a) + im[j, i + 1] * a) * (1 - b) + (im[j + 1, i] * (1 - a) + im[j + 1, i + 1] * a) * b


def grade(c):
    """Ảnh gốc tối và nhạt: nâng sáng nhẹ, giữ nguyên màu."""
    c = np.clip(c / 255, 0, 1); return (np.clip(c * 1.28 + 0.015, 0, 1) ** 0.92 * 255).round().astype(np.uint8)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--sites", type=pathlib.Path, required=True); ap.add_argument("--cache", type=pathlib.Path, required=True); a = ap.parse_args(); a.cache.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    off = (np.arange(PX) + 0.5) / PX * SIZE - SIZE / 2; gx, gy = np.meshgrid(off, -off)
    with cf.ThreadPoolExecutor(10) as ex:
        m = json.loads((OUT.parent / "vietnam-dem.json").read_text()); w, h = 1024, 2048; lon = m["west"] + (np.arange(w) + 0.5) / w * (m["cols"] - 1) * m["step"]; lat = m["north"] - (np.arange(h) + 0.5) / h * (m["rows"] - 1) * m["step"]
        if not (OUT / "vietnam.jpg").exists(): Image.fromarray(grade(grid(a.cache, *np.meshgrid(lon, lat), 8, ex))).save(OUT / "vietnam.jpg", quality=80)
        S = json.loads(a.sites.read_text())
        for prov in sorted({s["prov"] for s in S}):  # gộp theo tỉnh, ảnh JPEG dạng base64
            f = OUT / f"{prov}.json"; o = json.loads(f.read_text()) if f.exists() else {}
            for s in S:
                if s["prov"] != prov or s["id"] in o: continue
                la = s["lat"] + gy / 110574; lo = s["lon"] + gx / (111320 * math.cos(math.radians(s["lat"]))); q = io.BytesIO(); Image.fromarray(grade(grid(a.cache, lo, la, 12, ex))).save(q, "JPEG", quality=72); o[s["id"]] = base64.b64encode(q.getvalue()).decode()
            f.write_text(json.dumps(o, separators=(",", ":"))); print(prov, len(o), flush=True)
    print("xong", len(S))


if __name__ == "__main__": main()
