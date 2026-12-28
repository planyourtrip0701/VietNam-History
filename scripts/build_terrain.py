#!/usr/bin/env python3
"""Cắt địa hình thật (DEM Terrarium z11) quanh từng địa điểm làm phông nền xa.

    node --no-warnings scripts/export_sites.ts > /tmp/sites.json
    python3 scripts/build_terrain.py --sites /tmp/sites.json --cache <thư mục tạm>

Mỗi tỉnh một tệp JSON chứa chuỗi base64: các ô N×N Int16 (mét), hàng 0 ở phía bắc, cạnh SIZE mét.
Đồng thời báo địa điểm có tọa độ nằm ngoài tỉnh của nó.
"""
import argparse, json, math, pathlib, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build_map import OUT, Dem, dump, load

N, SIZE = 97, 24000

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--sites", type=pathlib.Path, required=True); ap.add_argument("--cache", type=pathlib.Path, required=True)
    a = ap.parse_args(); sites = json.loads(a.sites.read_text()); dem = Dem(a.cache, 11)
    off = np.linspace(-SIZE / 2, SIZE / 2, N); gx, gy = np.meshgrid(off, -off)
    lat = np.array([s["lat"] for s in sites])[:, None, None]; lon = np.array([s["lon"] for s in sites])[:, None, None]
    z = dem.sample(lon + gx / (111320 * np.cos(np.radians(lat))), lat + gy / 110574)
    z = np.clip(np.nan_to_num(z), -60, 8000)
    (OUT / "terrain").mkdir(exist_ok=True); index = {}
    for p in sorted({s["prov"] for s in sites}):
        idx = [i for i, s in enumerate(sites) if s["prov"] == p]
        dump(OUT / "terrain" / f"{p}.json", z[idx].round().astype("<i2"))
        index[p] = {"ids": [sites[i]["id"] for i in idx], "elev": [int(z[i, N // 2, N // 2]) for i in idx], "n": N, "size": SIZE}
    (OUT / "terrain" / "index.json").write_text(json.dumps(index, separators=(",", ":")))
    own = load(OUT / "vietnam-owner.json", np.uint8); m = json.loads((OUT / "vietnam-dem.json").read_text()); own = own.reshape(m["rows"], m["cols"])
    keys = list(json.loads((OUT / "provinces.json").read_text()))
    for s in sites:
        r, c = round((m["north"] - s["lat"]) / m["step"]), round((s["lon"] - m["west"]) / m["step"])
        if not (0 <= r < m["rows"] and 0 <= c < m["cols"]): print("ngoài lưới:", s["id"]); continue
        near = own[max(0, r - 1):r + 2, max(0, c - 1):c + 2]
        if keys.index(s["prov"]) not in near: print("lệch tỉnh:", s["id"], s["prov"], sorted({keys[v] if v < 250 else ("biển" if v == 255 else "nước ngoài") for v in near.ravel()}))
    print(len(sites), "địa điểm,", len(index), "tỉnh")

if __name__ == "__main__": main()
