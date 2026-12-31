#!/usr/bin/env python3
"""Ảnh trời thật (Poly Haven HDRI, CC0) → JPG nửa trên, mặt trời xoay về giữa ảnh.  python3 scripts/build_sky.py <thư mục .hdr> [tên giờ…]"""
import json, pathlib, sys
import numpy as np
from PIL import Image
OUT = pathlib.Path(__file__).parent.parent / "public/data/sky"
SET = {"morning": ("qwantani_morning_puresky", 0.95), "day": ("kloofendal_48d_partly_cloudy_puresky", 1.55), "dawn": ("qwantani_sunrise_puresky", 0.75), "dusk": ("belfast_sunset_puresky", 0.85), "night": ("qwantani_moonrise_puresky", 0.10)}


def hdr(p):
    b = open(p, "rb").read(); i = b.index(b"\n\n") + 2; e = b.index(b"\n", i); t = b[i:e].split(); h, w = int(t[1]), int(t[3]); a = np.frombuffer(b, np.uint8); p = e + 1; o = np.zeros((h, w, 4), np.uint8)
    for y in range(h * 53 // 100):
        p += 4
        for c in range(4):
            x = 0
            while x < w:
                n = int(a[p]); p += 1
                if n > 128: o[y, x:x + n - 128, c] = a[p]; p += 1; x += n - 128
                else: o[y, x:x + n, c] = a[p:p + n]; p += n; x += n
    return o[..., :3].astype(np.float32) * np.exp2(o[..., 3:].astype(np.float32) - 136)


def film(x): return np.clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1)  # ACES xấp xỉ


OUT.mkdir(parents=True, exist_ok=True); info = {}
for k, (n, ex) in SET.items():
    if sys.argv[2:] and k not in sys.argv[2:]: continue
    a = hdr(pathlib.Path(sys.argv[1]) / f"{n}.hdr"); h, w = a.shape[:2]; l = a.mean(2); y, x = np.unravel_index(l.argmax(), l.shape); a = np.roll(a, w // 2 - x, 1); top = h * 52 // 100; a = a[:top]
    hz = a[int(h * 0.485):h // 2]; c = film(a * ex * 0.75); c = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - 0.055)
    Image.fromarray((c * 255).round().astype(np.uint8)).save(OUT / f"{k}.jpg", quality=82); m = c[int(h * 0.47):int(h * 0.495)]; info[k] = {"sun": round(90 - y / h * 180, 1), "fog": "#%02x%02x%02x" % tuple((np.median(m, axis=(0, 1)) * 255).astype(int)), "up": "#%02x%02x%02x" % tuple((c[:h // 3].mean((0, 1)) * 255).astype(int))}
print(info)
