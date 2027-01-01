#!/usr/bin/env python3
"""Đóng gói vật liệu quét thật của Poly Haven (CC0) cho game.

    python3 scripts/build_textures.py --src <thư mục t/ gồm *_c.jpg *_n.jpg *_r.jpg> --bark <thư mục bk/> --pine <twig.jpg> --grass <grass.jpg>

    python3 scripts/build_textures.py --hd <thư mục *_c _n _r _a .jpg>   (chỉ dựng bộ nét hd/)
    python3 scripts/build_textures.py --them <thư mục *_c _n _r _a .jpg> stone daong betong   (chỉ dựng cả hai bộ cho vài vật liệu)

Vật liệu công trình được chuẩn hoá quanh màu trung bình để nhân với màu của từng công trình; nền đất giữ nguyên màu chụp.
"""
import argparse, json, pathlib, sys
import numpy as np
from PIL import Image
OUT = pathlib.Path(__file__).parent.parent / "public/data/tex"
MAT = {"tile": "clay_roof_tiles_02", "plaster": "white_plaster_02", "brick": "large_red_bricks", "stone": "rock_surface", "dahoc": "large_sandstone_blocks_01", "daong": "medieval_blocks_02", "betong": "concrete_wall_008", "wood": "dark_wood", "thatch": "reed_roof_03", "rock": "rock_face_03", "bark": "japanese_camphor_bark", "palmbark": "palm_tree_bark"}
GROUND = ["leafy_grass", "forrest_ground_01", "coast_sand_01", "withered_grass", "aerial_rocks_02", "red_laterite_soil_stones", "brown_mud_leaves_01", "terracotta_floor_tiles", "granite_tile_04", "concrete_floor_02", "asphalt_02", "dirt_floor", "weathered_planks", "damp_beach_sand"]
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
rd = lambda f, n: np.asarray(Image.open(f).convert("RGB").resize((n, n), Image.LANCZOS)) / 255
sv = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8)).save(OUT / f, quality=q, subsampling=0 if "n" in f.split("_")[-1] else 2)


def hd(src):
    """Bộ nét (hd/): công trình 2048, nền 1024, nhân thêm ảnh AO vào màu để khe gạch, khe ngói có chiều sâu."""
    (OUT / "hd").mkdir(parents=True, exist_ok=True)
    def nr(n, s): return np.concatenate([rd(src / f"{n}_n.jpg", s)[..., :2], rd(src / f"{n}_r.jpg", s)[..., :1]], 2)
    def ao(n, s): return 0.35 + 0.65 * rd(src / f"{n}_a.jpg", s)[..., :1]
    for k, n in MAT.items():
        if "bark" in k: continue
        c = lin(rd(src / f"{n}_c.jpg", 2048)) * ao(n, 2048); c = c / c.reshape(-1, 3).mean(0); l = c.mean(2, keepdims=True); c = np.clip(l + (c - l) * 0.8, 0, 3.2)
        sv(srgb(c * 0.3), f"hd/{k}_c.jpg", 80); sv(nr(n, 2048), f"hd/{k}_n.jpg", 78)
    g = []
    for n in GROUND: c = lin(rd(src / f"{n}_c.jpg", 1024)); a = c * ao(n, 1024); g.append(srgb(a * c.mean((0, 1)) / a.mean((0, 1))))
    sv(np.concatenate(g), "hd/ground_c.jpg", 80); sv(np.concatenate([nr(n, 1024) for n in GROUND]), "hd/ground_n.jpg", 78)


def them(src, ks):
    """Dựng riêng vài vật liệu, không đụng tới tệp của vật liệu khác."""
    for k in ks:
        n = MAT[k]
        for s, d, q in ((1024, "", 84), (2048 if k == "stone" else 1024, "hd/", 80)):
            c = lin(rd(src / f"{n}_c.jpg", s)) * (0.35 + 0.65 * rd(src / f"{n}_a.jpg", s)[..., :1]); c = c / c.reshape(-1, 3).mean(0); l = c.mean(2, keepdims=True); c = np.clip(l + (c - l) * 0.8, 0, 3.2)
            sv(srgb(c * 0.3), f"{d}{k}_c.jpg", q); sv(np.concatenate([rd(src / f"{n}_n.jpg", s)[..., :2], rd(src / f"{n}_r.jpg", s)[..., :1]], 2), f"{d}{k}_n.jpg", q)


def main():
    if "--them" in sys.argv: i = sys.argv.index("--them"); return them(pathlib.Path(sys.argv[i + 1]), sys.argv[i + 2:])
    if "--hd" in sys.argv: return hd(pathlib.Path(sys.argv[sys.argv.index("--hd") + 1]))
    ap = argparse.ArgumentParser(); [ap.add_argument(f"--{x}", type=pathlib.Path, required=True) for x in ("src", "bark", "pine", "grass")]; a = ap.parse_args(); OUT.mkdir(parents=True, exist_ok=True); dims = {}
    def nr(n, s): N = rd(a.src / f"{n}_n.jpg", s); r = rd(a.src / f"{n}_r.jpg", s)[..., :1]; return np.concatenate([N[..., :2], r], 2)
    for k, n in MAT.items():
        s = 1024 if "bark" not in k else 512; c = lin(rd(a.src / f"{n}_c.jpg", s)); m = c.reshape(-1, 3).mean(0); c = c / m; l = c.mean(2, keepdims=True); c = np.clip(l + (c - l) * 0.8, 0, 3.2)
        sv(srgb(c * 0.3), f"{k}_c.jpg", 84); sv(nr(n, s), f"{k}_n.jpg", 84)
    sv(np.concatenate([rd(a.src / f"{n}_c.jpg", 512) for n in GROUND]), "ground_c.jpg", 84); sv(np.concatenate([nr(n, 512) for n in GROUND]), "ground_n.jpg", 84)
    # lá: chuẩn hoá màu, lan màu ra ngoài mép để không viền đen
    def leaf(rgba, f, size):
        x = np.asarray(rgba.resize(size, Image.LANCZOS)) / 255; al = x[..., 3:]; c = lin(np.where(al > 0.02, x[..., :3], 0)); w = (al > 0.5).astype(float); m = (c * w).sum((0, 1)) / w.sum(); c = c / m; acc, ws = c * w, w
        for _ in range(6):
            pad = [np.roll(np.roll(acc, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)]; pw = [np.roll(np.roll(ws, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)]; A, B = sum(pad), sum(pw); k = ws > 0; acc = np.where(k, acc, np.where(B > 0, A / np.maximum(B, 1e-6), 0)); ws = np.where(k, ws, (B > 0).astype(float))
        c = np.where(ws > 0, acc, 1.0); Image.fromarray((np.concatenate([np.clip(srgb(np.clip(c, 0, 3) * 0.33), 0, 1), al], 2) * 255).round().astype(np.uint8)).save(OUT / f, quality=88, method=6, exact=True); print(f, "màu trung bình", srgb(m).round(2))
    leaf(Image.open(a.bark / "cong_leaf.png"), "leaf_broad.webp", (1024, 1024)); leaf(Image.open(a.bark / "phuong_leaf.png"), "leaf_fine.webp", (1024, 1024))
    p = Image.open(a.pine).convert("RGB").resize((1024, 1024)); tw = []
    for box in ((20, 40, 225, 455), (640, 330, 950, 535)):
        q = p.crop(box); l = np.asarray(q).max(2).astype(float); q = q.convert("RGBA"); q.putalpha(Image.fromarray((np.clip((l - 22) / 26, 0, 1) * 255).astype(np.uint8))); tw.append(q)
    tw[1] = tw[0]; im = Image.new("RGBA", (1024, 1024)); R = np.random.default_rng(3)
    for t in range(4):
        c = Image.new("RGBA", (512, 512))
        for i in range(9): q = tw[i % 2]; k = 0.5 + 0.25 * R.random(); q = q.resize((int(q.width * k), int(q.height * k))); g = Image.new("RGBA", (512, 512)); g.paste(q, (256 - q.width // 2, 256 - q.height)); g = g.rotate(i * 40 + R.random() * 30, center=(256, 256), translate=(int(R.integers(-60, 60)), int(R.integers(-60, 60)))); c.alpha_composite(g)
        im.paste(c, (t % 2 * 512, t // 2 * 512))
    leaf(im, "leaf_pine.webp", (1024, 1024))
    g = Image.open(a.grass).convert("RGB"); g = g.resize((1024, 1024)); im = Image.new("RGBA", (1024, 256))
    for i, b in enumerate(((200, 765, 525, 905), (600, 772, 800, 875), (20, 890, 230, 1005), (590, 890, 860, 1015))):
        q = g.crop(b); l = np.asarray(q).max(2).astype(float); q = q.convert("RGBA"); q.putalpha(Image.fromarray((np.clip((l - 30) / 30, 0, 1) * 255).astype(np.uint8))); q = q.resize((250, 250)); im.paste(q, (i * 256 + 3, 6))
    leaf(im, "grass.webp", (1024, 256))
    for k in ("co", "phuong", "cong"):
        j = json.loads((a.bark / f"{k}.json").read_text()); (OUT / f"tree_{k}.json").write_text(json.dumps(j, separators=(",", ":")))
        Image.open(a.bark / f"{k}_bark.png").convert("RGB").save(OUT / f"tree_{k}_c.jpg", quality=82); Image.open(a.bark / f"{k}_nor.png").convert("RGB").save(OUT / f"tree_{k}_n.jpg", quality=82, subsampling=0)


if __name__ == "__main__": main()
