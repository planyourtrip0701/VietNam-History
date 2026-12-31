#!/usr/bin/env python3
"""Ảnh trời thật (Poly Haven HDRI, CC0) → JPG nửa trên, mặt trời xoay về giữa ảnh.  python3 scripts/build_sky.py <thư mục .hdr> [tên giờ…]"""
import json, pathlib, sys
import numpy as np
from PIL import Image
OUT = pathlib.Path(__file__).parent.parent / "public/data/sky"
# tên giờ: (HDRI, phơi sáng, độ cao mặt trời trong cảnh hoặc None, cân bằng trắng ở chân trời). Độ cao nên sát `sun` (lệch vài độ thì mắt không nhận ra) của PRESET trong src/world/env.ts:
# ảnh được kéo giãn theo chiều cao để quầng sáng trong ảnh trùng hướng nắng chiếu vào cảnh.
SET = {"dawn": ("hilly_terrain_01_puresky", 0.5, 13, (1.14, 1, .84)), "morning": ("kloofendal_38d_partly_cloudy_puresky", 1.75, 24, (1.08, 1, .92)), "day": ("kloofendal_48d_partly_cloudy_puresky", 1.55, None, (1, 1, 1)), "chieu": ("table_mountain_2_puresky", 1.9, 13, (1.12, 1, .86)), "dusk": ("evening_road_01_puresky", 0.27, 9, (1.42, .98, .7)), "night": ("qwantani_moonrise_puresky", 0.10, None, (1, 1, 1))}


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
for k, (n, ex, cao, wb) in SET.items():
    if sys.argv[2:] and k not in sys.argv[2:]: continue
    a = hdr(pathlib.Path(sys.argv[1]) / f"{n}.hdr"); h, w = a.shape[:2]; l = a.mean(2); y, x = np.unravel_index(l.argmax(), l.shape); a = np.roll(a, w // 2 - x, 1); top = h * 52 // 100; sun = 90 - y / h * 180
    if cao:
        p = np.log(sun / 90) / np.log(cao / 90); e = 90 - np.arange(top) / h * 180; q = np.where(e > 0, 90 * (np.clip(e, 0, 90) / 90) ** p, e); r = np.clip((90 - q) / 180 * h, 0, h * .53 - 2); i = r.astype(int); f = (r - i)[:, None, None]; a = a[i] * (1 - f) + a[i + 1] * f
        # Kéo giãn làm sát chân trời thành vệt dọc: làm nhoè ngang dần về phía chân trời cho thành hơi ẩm.
        if p > 1.25:
            c = np.cumsum(np.concatenate([a[:, -60:], a, a[:, :61]], 1), 1); bl = (c[:, 120:120 + w] - c[:, :w]) / 120; g = np.clip(1.25 - e / 13, 0, 1)[:, None, None]; a = a * (1 - g) + bl * g
        am = np.clip(1 - e / 55, 0, 1)[:, None, None] ** 1.5; a = a * (1 + (np.array(wb, np.float32) - 1) * am)
    a = a[:top]
    hz = a[int(h * 0.485):h // 2]; c = film(a * ex * 0.75); c = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - 0.055)
    Image.fromarray((c * 255).round().astype(np.uint8)).save(OUT / f"{k}.jpg", quality=82); m = c[int(h * 0.47):int(h * 0.495)]; info[k] = {"sun": cao or round(float(sun), 1), "fog": "#%02x%02x%02x" % tuple((np.median(m, axis=(0, 1)) * 255).astype(int)), "up": "#%02x%02x%02x" % tuple((c[:h // 3].mean((0, 1)) * 255).astype(int))}
print(info)
