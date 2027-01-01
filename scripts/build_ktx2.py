#!/usr/bin/env python3
"""Nén ảnh vật liệu JPG trong public/data/tex thành KTX2 (ETC1S) để nằm trên GPU ở dạng nén, nhỏ hơn 4 tới 8 lần.

    python3 scripts/build_ktx2.py đường/tới/basisu [phần/tổng]

`basisu` là bộ nén Basis Universal 1.16 (Apache-2.0), có trong gói npm `basis_universal`. Ảnh JPG vẫn là bản gốc, và là bản dự phòng khi máy không đọc được KTX2.
Ảnh dải `ground_*` thành mảng 14 lớp; màu trung bình từng lớp (linear) ghi vào ground.json.
"""
import json, pathlib, subprocess, sys, tempfile
import numpy as np
from PIL import Image

TEX = pathlib.Path(__file__).parent.parent / "public/data/tex"; NL = 14


def nen(bo, src, out, mau, mang):
    with tempfile.TemporaryDirectory() as d:
        im = Image.open(src).convert("RGB"); s = im.width; ps = []
        for k in range(NL if mang else 1):  # TextureLoader lật ảnh theo trục y, ảnh nén không lật được lúc nạp nên lật sẵn; lớp nền thì không
            q = im.crop((0, k * s, s, (k + 1) * s)) if mang else im.transpose(Image.Transpose.FLIP_TOP_BOTTOM); p = f"{d}/{k:02}.png"; q.save(p); ps.append(p)
        o = ["-ktx2", "-mipmap", "-q", "255", "-comp_level", "1"] + ([] if mau else ["-linear", "-normal_map", "-mip_linear"]) + (["-tex_array", "-tex_type", "2darray"] if mang else [])
        subprocess.run([bo, *o, *ps, "-output_file", str(out)], check=True, stdout=subprocess.DEVNULL)


def main():
    bo = str(pathlib.Path(sys.argv[1]).resolve()); i, n = map(int, (sys.argv[2] if len(sys.argv) > 2 else "0/1").split("/"))
    for src in sorted([*TEX.glob("*_[cn].jpg"), *TEX.glob("hd/*_[cn].jpg")], key=lambda f: -f.stat().st_size)[i::n]:
        out = src.with_suffix(".ktx2")
        if not out.exists() or out.stat().st_mtime < src.stat().st_mtime: nen(bo, src, out, src.stem.endswith("_c"), src.stem.startswith("ground"))
    if i == 0:
        a = np.asarray(Image.open(TEX / "ground_c.jpg").convert("RGB"), np.float64) / 255; a = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4); s = a.shape[1]
        (TEX / "ground.json").write_text(json.dumps([[round(float(v), 5) for v in a[k * s:(k + 1) * s].mean((0, 1))] for k in range(NL)]))


main()
