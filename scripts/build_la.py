"""Vẽ bộ ảnh cành lá dùng cho tán cây: tám kiểu cành, mỗi ô 512 px, cuống nằm giữa cạnh dưới. Toàn bộ là hình vẽ bằng mã, không lấy từ ảnh nào.
Chạy: python3 scripts/build_la.py public/data/tex/leaf_spray.webp"""
import math, random, sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

N, SS = 512, 3; M = N * SS
rnd = random.Random(20)

def mau(k, xanh=0.0):
    """Màu gần trung tính (màu cây do đỉnh lưới quyết định), chỉ lệch nhẹ vàng hoặc xanh."""
    k = max(0.12, min(1.0, k)); return tuple(int(255 * max(0, min(1, v))) for v in (k * (0.98 + xanh), k * 1.03, k * (0.86 - xanh)))

def la(d, x, y, a, L, W, k, nhon=1.0, cong=0.0):
    """Một phiến lá: hai nửa sáng khác nhau, gân giữa sáng hơn, mép dưới sẫm."""
    n = 12; gan, tr, ph = [], [], []; px, py, h = x, y, a
    for i in range(n + 1):
        t = i / n; w = W * 0.5 * math.sin(math.pi * min(1, t ** (0.72 / nhon) * 0.985 + 0.01)) ** 0.85
        gan.append((px, py)); tr.append((px + math.cos(h + math.pi / 2) * w, py + math.sin(h + math.pi / 2) * w)); ph.append((px - math.cos(h + math.pi / 2) * w, py - math.sin(h + math.pi / 2) * w))
        px += math.cos(h) * L / n; py += math.sin(h) * L / n; h += cong / n
    x1 = rnd.uniform(-0.04, 0.06); d.line(tr + ph[::-1] + tr[:1], fill=mau(k * 0.4) + (255,), width=max(3, int(W * 0.13)))
    d.polygon(gan + tr[::-1], fill=mau(k * 1.06, x1) + (255,)); d.polygon(gan + ph[::-1], fill=mau(k * 0.84, x1) + (255,))
    if L > 60: d.line(gan[:-1], fill=mau(k * 1.28, 0.06) + (255,), width=max(2, int(W * 0.05)))

def canh(d, p, w0, w1, k=0.42):
    for i in range(len(p) - 1):
        t = i / (len(p) - 1); w = w0 + (w1 - w0) * t; c = (int(255 * k), int(255 * k * 0.84), int(255 * k * 0.64), 255)
        d.line([p[i], p[i + 1]], fill=c, width=max(2, int(w))); r = w / 2; d.ellipse([p[i][0] - r, p[i][1] - r, p[i][0] + r, p[i][1] + r], fill=c)

def nhanh(x, y, a, L, cong, n=14):
    p = [(x, y)]
    for i in range(n): x += math.cos(a) * L / n; y += math.sin(a) * L / n; a += cong / n + rnd.uniform(-0.05, 0.05); p.append((x, y))
    return p

def huong(p, i): i = min(max(i, 1), len(p) - 1); return math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])

def khung(so, lech=0.75, dai=0.8):
    """Cành chính và các nhánh con so le toả sang hai bên."""
    g = nhanh(M / 2, M * 0.995, -math.pi / 2 + rnd.uniform(-0.08, 0.08), M * dai, rnd.uniform(-0.25, 0.25), 18); l = [(g, 17)]
    for i in range(so):
        j = 3 + int(i * 13 / so); s = 1 if i % 2 else -1; L = M * (0.40 - 0.2 * abs(i / so - 0.35)) * rnd.uniform(0.8, 1.1)
        l.append((nhanh(*g[j], huong(g, j) + s * lech * rnd.uniform(0.8, 1.2), L, -s * 0.5), 8))
    return l

def ve(kieu):
    lop = []
    for tang in (0, 1):
        im = Image.new('RGBA', (M, M), (0, 0, 0, 0)); d = ImageDraw.Draw(im); sang = (0.36, 0.64)[tang]
        if kieu == 'rong' or kieu == 'rong2':
            L0, W0 = (150, 62) if kieu == 'rong' else (122, 54)
            for p, w in khung(6 if kieu == 'rong' else 7, 0.85):
                canh(d, p, w, 3)
                for i in range(2, len(p), 1):
                    for s in (-1, 1):
                        if rnd.random() < 0.55: continue
                        q = rnd.uniform(0.7, 1.12); la(d, *p[i], huong(p, i) + s * rnd.uniform(0.5, 1.15), L0 * q, W0 * q * rnd.uniform(0.7, 1), sang * rnd.uniform(0.62, 1.35), 1.1, -s * 0.4)
                la(d, *p[-1], huong(p, 99), L0, W0, sang * 1.2)
        elif kieu == 'nho':
            for p, w in khung(9, 0.95, 0.84):
                canh(d, p, w * 0.8, 2)
                for i in range(1, len(p)):
                    for s in (-1, 1):
                        q = rnd.uniform(0.7, 1.2); la(d, p[i][0] + rnd.uniform(-9, 9), p[i][1] + rnd.uniform(-9, 9), huong(p, i) + s * rnd.uniform(0.4, 1.3), 66 * q, 34 * q, sang * rnd.uniform(0.75, 1.3), 0.9)
        elif kieu == 'kep':
            for p, w in khung(7, 1.0, 0.82):
                canh(d, p, w * 0.7, 3, 0.5)
                for i in range(1, len(p)):
                    for f in (0,):
                        x = p[i][0] + (p[i - 1][0] - p[i][0]) * f; y = p[i][1] + (p[i - 1][1] - p[i][1]) * f
                        for s in (-1, 1): la(d, x, y, huong(p, i) + s * 1.15, 84 * math.sin(0.5 + 2.2 * i / len(p)), 26, sang * rnd.uniform(0.8, 1.2), 0.8)
        elif kieu == 'hep':
            for p, w in khung(7, 0.8, 0.84):
                canh(d, p, w * 0.8, 2, 0.5)
                for i in range(1, len(p)):
                    for s in (-1, 1):
                        q = rnd.uniform(0.8, 1.2); la(d, *p[i], huong(p, i) + s * rnd.uniform(0.3, 0.8), 165 * q, 22 * q, sang * rnd.uniform(0.78, 1.28), 0.8, s * 0.3)
        elif kieu in ('thong', 'thong2'):
            for p, w in khung(5 if kieu == 'thong' else 7, 0.95, 0.84):
                canh(d, p, w, 6, 0.42)
                for i in range(len(p) // 2, len(p), 2):
                    a = huong(p, i)
                    for _ in range(26):
                        b = a + rnd.uniform(-1.05, 1.05); L = rnd.uniform(95, 165) * (0.75 if kieu == 'thong2' else 1); x = p[i][0] + rnd.uniform(-12, 12); y = p[i][1] + rnd.uniform(-12, 12)
                        d.line([(x, y), (x + math.cos(b) * L, y + math.sin(b) * L)], fill=mau(sang * rnd.uniform(0.7, 1.35)) + (255,), width=rnd.choice((3, 4, 5)))
        else:  # quyet: lá kép hai lần cong, dùng cho cây thấp dưới tán
            g = nhanh(M / 2, M * 0.995, -math.pi / 2, M * 0.93, rnd.uniform(-0.15, 0.15), 26); canh(d, g, 14, 3, 0.5)
            for i in range(2, 27):
                t = i / 26; L = M * 0.36 * math.sin(math.pi * (0.16 + 0.82 * t)) ** 0.8
                for s in (-1, 1):
                    L2 = M * 0.33 * (1 - t) ** 0.75 * min(1, 0.35 + t * 4); a = huong(g, i) + s * 1.05; k = sang * rnd.uniform(0.8, 1.2); la(d, *g[i], a, L2, 30, k, 0.7, -s * 0.35)
                    p = nhanh(*g[i], a, L2 * 0.94, -s * 0.35, 9)
                    for j in range(1, 10):
                        for e in (-1, 1): la(d, *p[j], huong(p, j) + e * 0.85, 40 * (1.15 - j / 11), 17, k * rnd.uniform(0.9, 1.15), 0.8)
        lop.append(im)
    im = Image.alpha_composite(lop[0], lop[1]).resize((N, N), Image.LANCZOS); a = np.asarray(im).astype(np.float32)
    # kéo màu ra nền trong suốt để mip không viền đen
    nen = im.copy()
    for b in (2, 5, 12, 40):
        m = Image.merge('RGBA', [*Image.fromarray((a[..., :3] * (a[..., 3:] / 255)).astype(np.uint8)).split(), im.split()[3]]).filter(ImageFilter.GaussianBlur(b)); q = np.asarray(m).astype(np.float32); al = np.maximum(q[..., 3:], 1) / 255; mo = np.clip(q[..., :3] / al, 0, 255); n = np.asarray(nen).astype(np.float32).copy(); w = (a[..., 3:] < 200) & (q[..., 3:] > 3) if b == 2 else (n[..., 3:] < 0); n[..., :3] = np.where(w, mo, n[..., :3])
        if b != 2: n[..., :3] = np.where((a[..., 3:] < 4) & (q[..., 3:] > 2) & (n[..., :3].sum(-1, keepdims=True) < 30), mo, n[..., :3])
        nen = Image.fromarray(n.astype(np.uint8), 'RGBA')
    n = np.asarray(nen).copy(); t = n[..., :3].sum(-1) < 30; n[t & (a[..., 3] < 4), :3] = (120, 126, 104); n[..., 3] = a[..., 3]; n[0:3, :, 3] = 0; n[:, 0:3, 3] = 0; n[:, -3:, 3] = 0
    return Image.fromarray(n, 'RGBA')

to = Image.new('RGBA', (N * 4, N * 2))
for i, k in enumerate(['rong', 'rong2', 'nho', 'kep', 'hep', 'thong', 'thong2', 'quyet']): to.paste(ve(k), ((i % 4) * N, (i // 4) * N))
to.save(sys.argv[1], quality=86, method=6, exact=True)
