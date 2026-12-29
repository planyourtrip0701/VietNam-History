"""Rút gọn các bản quét 3D thật để chạy trên web mà vẫn giữ ảnh chụp gốc.

  python3 scripts/build_scans.py --glb <thư mục glb> --out public/data/scan [mã…]
Các bước: đọc .glb → hàn đỉnh → rút gọn hình (meshoptimizer) → trải UV mới (xatlas) → lấy màu từ điểm gần nhất
trên mô hình gốc → ghi bản đồ độ cao để nhân vật đi lại. Nguồn và giấy phép nằm trong scripts/scans.json.
"""
import argparse, base64, io, json, math, pathlib, struct, subprocess, tempfile
import numpy as np, xatlas
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage

def read(path):
    b = path.read_bytes(); n = struct.unpack_from('<I', b, 12)[0]; J = json.loads(b[20:20 + n]); o = 20 + n + 8; B = b[o:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; T = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; s = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride'); w = np.dtype(T).itemsize * k
        if st and st != w: return np.lib.stride_tricks.as_strided(np.frombuffer(B, 'u1', offset=s), (a['count'], w), (st, 1)).copy().view(T).reshape(-1, k)
        return np.frombuffer(B, '<' + T, a['count'] * k, s).reshape(-1, k)
    def img(m):
        q = m.get('extensions', {}).get('KHR_materials_pbrSpecularGlossiness', {}); t = m.get('pbrMetallicRoughness', {}).get('baseColorTexture') or q.get('diffuseTexture')
        if not t: return None
        v = J['bufferViews'][J['images'][J['textures'][t['index']]['source']]['bufferView']]; s = v.get('byteOffset', 0); return np.asarray(Image.open(io.BytesIO(B[s:s + v['byteLength']])).convert('RGB'))
    out = []; ims = [img(m) for m in J.get('materials', [{}])]
    def go(i, M):
        d = J['nodes'][i]
        if 'matrix' in d: L = np.array(d['matrix'], float).reshape(4, 4).T
        else:
            L = np.eye(4); x, y, z, w = d.get('rotation', [0, 0, 0, 1]); R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]); L[:3, :3] = R * np.array(d.get('scale', [1, 1, 1])); L[:3, 3] = d.get('translation', [0, 0, 0])
        M = M @ L
        if 'mesh' in d:
            for p in J['meshes'][d['mesh']]['primitives']:
                a = p['attributes']; P = acc(a['POSITION']) @ M[:3, :3].T + M[:3, 3]; I = acc(p['indices']).ravel().astype('u4') if 'indices' in p else np.arange(len(P), dtype='u4'); out.append((P, acc(a['TEXCOORD_0']) if 'TEXCOORD_0' in a else np.zeros((len(P), 2)), I.reshape(-1, 3), ims[p.get('material', 0)]))
        for c in d.get('children', []): go(c, M)
    for r in J['scenes'][J.get('scene', 0)]['nodes']: go(r, np.eye(4))
    return out

def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

def cut(parts, X, C, Hm, Wl, size, base, o):
    """Tán cây quét từ trên không chỉ còn là khối đặc xù xì: bỏ đi, vá lại nền đất và ghi vị trí, chiều cao để trồng cây 3D đúng chỗ."""
    g = 0.5; nx, nz = int(size[0] / g) + 1, int(size[2] / g) + 1; ix = lambda P: (np.clip(((P[:, 2] + size[2] / 2) / g).astype(int), 0, nz - 1), np.clip(((P[:, 0] + size[0] / 2) / g).astype(int), 0, nx - 1)); J = ix(X)
    low = np.full((nz, nx), 1e9); np.minimum.at(low, J, X[:, 1]); has = low < 1e8; low = low[tuple(ndimage.distance_transform_edt(~has, return_distances=False, return_indices=True))]; gr = ndimage.gaussian_filter(ndimage.minimum_filter(ndimage.median_filter(low, 5), o.get('open', 9)), 2.5)
    top = np.full((nz, nx), -1e9); np.maximum.at(top, J, X[:, 1]); c = C.astype('f4'); hi = X[:, 1] > gr[J] + o.get('over', 0.9); lum = c.mean(1); green = ((c[:, 1] > c[:, 0] * 1.0) & (c[:, 1] > c[:, 2] * 1.1)) | (lum < o.get('dark', 42)); n = np.zeros((nz, nx)); m = n.copy(); np.add.at(n, J, hi); np.add.at(m, J, hi & green); n, m = ndimage.gaussian_filter(n, 1.5), ndimage.gaussian_filter(m, 1.5)
    L = ndimage.binary_opening((m > o.get('ratio', 0.55) * n) & (n > 0.5), iterations=1); L = ndimage.binary_dilation(L, iterations=2) & (m > 0.4 * n) & (n > 0.05); keep = []
    for P, U, I, im in parts: ct = P[I].mean(1); j = ix(ct); keep.append((P, U, I[~(L[j] & (ct[:, 1] > gr[j] - 0.3))], im))
    ok = ~L[J]; far = X[ok][:, 1] < gr[J][ok] + 0.6; Gx, Gc = X[ok][far], C[ok][far]; tr = cKDTree(Gx[:, [0, 2]]); zz, xx = np.nonzero(ndimage.binary_dilation(L, iterations=1) & has); q = np.stack([xx * g - size[0] / 2, zz * g - size[2] / 2], 1); V = np.concatenate([q + d for d in ([0, 0], [g, 0], [0, g], [g, g])]); vy = ndimage.map_coordinates(gr, [(V[:, 1] + size[2] / 2) / g, (V[:, 0] + size[0] / 2) / g], order=1, mode='nearest') - 0.05
    k = len(q); a = np.arange(k); P = np.stack([V[:, 0], vy, V[:, 1]], 1); keep.append((P, np.zeros((4 * k, 2)), np.concatenate([np.stack([a, a + 2 * k, a + k], 1), np.stack([a + k, a + 2 * k, a + 3 * k], 1)]).astype('u4'), None))
    rng = np.random.default_rng(2); s = np.repeat(q, 40, 0) + rng.random((k * 40, 2)) * g; sy = ndimage.map_coordinates(gr, [(s[:, 1] + size[2] / 2) / g, (s[:, 0] + size[0] / 2) / g], order=1, mode='nearest') - 0.05; _, i = tr.query(s + rng.normal(0, 0.8, s.shape), workers=-1); X = np.concatenate([X[ok], np.stack([s[:, 0], sy, s[:, 1]], 1).astype('f4')]); C = np.concatenate([C[ok], Gc[i]])
    cs = o.get('cell', 0.35); zz, xx = np.nonzero(Hm > -9000); cx, cz = (xx + 0.5) * cs, (zz + 0.5) * cs; j = (np.clip((cz / g).astype(int), 0, nz - 1), np.clip((cx / g).astype(int), 0, nx - 1)); w = L[j]; Hm[zz[w], xx[w]] = np.round((gr[j][w] - base) * 100); Wl = Wl.copy(); Wl[zz[w], xx[w]] = 0
    return keep, X, C, Hm, Wl, plant(top, L, gr, o, size, g, base)

def plant(H, L, gr, o, size, g, base):
    h = np.where(L, H - gr, 0); h = ndimage.gaussian_filter(np.clip(h, 0, 30), 1); out = []; order = np.argsort(-h, axis=None); used = np.zeros(h.shape, bool)
    for f in order:
        z, x = np.unravel_index(f, h.shape); v = h[z, x]
        if v < 1.2 or len(out) >= o.get('maxtree', 90): break
        if used[z, x] or any(math.hypot(x * g - size[0] / 2 - a, z * g - size[2] / 2 - b) < c for a, b, c in o.get('clear', [])): continue
        r = max(2, int(v * o.get('gap', 0.42) / g)); used[max(0, z - r):z + r + 1, max(0, x - r):x + r + 1] = True; out.append([round(x * g - size[0] / 2, 1), round(gr[z, x] - base, 2), round(z * g - size[2] / 2, 1), round(float(v), 1)])
    return out

def bake(k, o, src, out):
    parts = read(src / f"{o['src']}.glb"); a = math.radians(o.get('yaw', 0)); R = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    parts = [(P @ R.T, U, I, im) for P, U, I, im in parts]; allp = np.concatenate([p[0] for p in parts]); lo, hi = allp.min(0), allp.max(0); s = o['h'] / (hi[1] - lo[1]) if 'h' in o else o['w'] / (hi[0] - lo[0]); c = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]); rng = np.random.default_rng(1)
    parts = [((P - c) * s, U, I, im) for P, U, I, im in parts]; size = (hi - lo) * s
    # --- đám mây điểm màu từ ảnh gốc, mật độ theo diện tích
    area = [np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) / 2 for P, U, I, im in parts]; tot = sum(x.sum() for x in area); want = o.get('pts', 5_000_000); C, X, NY = [], [], []
    for (P, U, I, im), ar in zip(parts, area):
        cnt = np.maximum(1, rng.poisson(ar / tot * want)); cnt = np.minimum(cnt, 4000); t = np.repeat(np.arange(len(I)), cnt); u, v = rng.random(len(t)), rng.random(len(t)); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; w = 1 - u - v; q = I[t]
        X.append((P[q[:, 0]] * w[:, None] + P[q[:, 1]] * u[:, None] + P[q[:, 2]] * v[:, None]).astype('f4')); n = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); NY.append((n[:, 1] / (np.linalg.norm(n, axis=1) + 1e-12))[t])
        if im is None: C.append(np.full((len(t), 3), o.get('rgb', [150, 146, 138]), 'u1'))
        else: uv = U[q[:, 0]] * w[:, None] + U[q[:, 1]] * u[:, None] + U[q[:, 2]] * v[:, None]; H, W = im.shape[:2]; C.append(im[np.clip((uv[:, 1] % 1.0 * H).astype(int), 0, H - 1), np.clip((uv[:, 0] % 1.0 * W).astype(int), 0, W - 1)])
    X, C, NY = np.concatenate(X), np.concatenate(C), np.concatenate(NY)
    # --- đi lại: sàn thấp nhất đủ chỗ đứng, ô có vật chắn ngang người
    cs = o.get('cell', 0.35); gx, gz = int(size[0] / cs) + 1, int(size[2] / cs) + 1; ci = np.clip(((X[:, 2] + size[2] / 2) / cs).astype(int), 0, gz - 1) * gx + np.clip(((X[:, 0] + size[0] / 2) / cs).astype(int), 0, gx - 1); od = np.lexsort((X[:, 1], ci)); ci, y, ny = ci[od], X[od, 1], NY[od]; st = np.searchsorted(ci, np.arange(gx * gz + 1)); Hm = np.full(gx * gz, -9999, 'i2'); Wl = np.zeros(gx * gz, 'u1'); fz = o.get('floor', 1.4)
    for i in range(gx * gz):
        q = y[st[i]:st[i + 1]]
        if not len(q): continue
        n = ny[st[i]:st[i + 1]]; fl = q[min(len(q) - 1, 1)]; up = q[(n > 0.6) & (q < fl + fz)]
        for v in up:
            if v > fl + 0.55: break
            fl = v
        Hm[i] = int(round(fl * 100)); Wl[i] = ((q > fl + 0.6) & (q < fl + 1.7)).sum() > max(1, len(q) * 0.06)
    ok = Hm > -9000; base = np.percentile(Hm[ok], o.get('base', 50)) / 100; Hm[ok] -= int(round(base * 100)); Wl = (ndimage.uniform_filter(Wl.reshape(gz, gx).astype('f4'), 3) > 0.3) & (Wl.reshape(gz, gx) > 0)
    trees = []
    if o.get('leaf'): parts, X, C, Hm, Wl, trees = cut(parts, X, C, Hm.reshape(gz, gx), Wl, size, base, o)
    # --- hàn đỉnh, rút gọn, trải UV
    P = np.concatenate([p[0] for p in parts]).astype('f4'); off = np.cumsum([0] + [len(p[0]) for p in parts]); I = np.concatenate([p[2] + off[i] for i, p in enumerate(parts)]); e = size.max() / 60000; _, first, inv = np.unique(np.round(P / e).astype('i4'), axis=0, return_index=True, return_inverse=True); P = np.ascontiguousarray(P[first]); I = inv.ravel()[I].astype('u4'); I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
    T = o.get('tris', 60000)
    with tempfile.TemporaryDirectory() as d:
        P.tofile(d + '/p'); I.tofile(d + '/i'); subprocess.run(['node', str(pathlib.Path(__file__).parent / 'simplify.mjs'), d + '/p', d + '/i', d + '/o', str(T), str(int(T * 0.2))], check=True, stdout=subprocess.DEVNULL); J = [np.fromfile(d + f'/o{i}', 'u4').reshape(-1, 3) for i in (0, 1)]
    tree = cKDTree(X); meshes = []
    for lv, F in enumerate(J):
        u, F = np.unique(F, return_inverse=True); Q = P[u]; F = F.reshape(-1, 3).astype('u4'); at = xatlas.Atlas(); at.add_mesh(Q, F); co, po = xatlas.ChartOptions(), xatlas.PackOptions(); co.max_iterations = 1; co.max_cost = 4; S = o.get('tex', 2048) >> lv; po.resolution = S; po.padding = 2; po.bilinear = True; po.bruteForce = False; at.generate(co, po); vm, F2, uv = at[0]; Q = Q[vm]; W, H = at.width, at.height
        # gộp về một tấm vuông S×S
        m = max(W, H); uv = uv * [W / m, H / m]; px = uv * S; pos = np.zeros((S, S, 3), 'f4'); hit = np.zeros((S, S), bool); A, B_, C_ = px[F2[:, 0]], px[F2[:, 1]], px[F2[:, 2]]; mn = np.floor(np.minimum(np.minimum(A, B_), C_) - 0.5).astype(int); mx = np.ceil(np.maximum(np.maximum(A, B_), C_) + 0.5).astype(int); sz = (mx - mn).max(1)
        den = (B_[:, 0] - A[:, 0]) * (C_[:, 1] - A[:, 1]) - (C_[:, 0] - A[:, 0]) * (B_[:, 1] - A[:, 1]); den[abs(den) < 1e-9] = 1e-9; lim = 0
        for step in (3, 5, 8, 12, 18, 28, 48, 90, 200, 600, 4096):
            idx = np.nonzero((sz > lim) & (sz <= step))[0]; lim = step
            for blk in np.array_split(idx, max(1, len(idx) * step * step // 6_000_000 + 1)):
                if not len(blk): continue
                gy, gx_ = np.mgrid[0:step, 0:step]; X_ = mn[blk, 0][:, None] + gx_.ravel(); Y_ = mn[blk, 1][:, None] + gy.ravel(); dx, dy = X_ + 0.5 - A[blk, 0][:, None], Y_ + 0.5 - A[blk, 1][:, None]; b1, b2 = B_[blk] - A[blk], C_[blk] - A[blk]; D = den[blk][:, None]; w1 = (dx * b2[:, 1][:, None] - b2[:, 0][:, None] * dy) / D; w2 = (b1[:, 0][:, None] * dy - dx * b1[:, 1][:, None]) / D; tol = 0.02; ins = (w1 >= -tol) & (w2 >= -tol) & (w1 + w2 <= 1 + tol) & (X_ >= 0) & (Y_ >= 0) & (X_ < S) & (Y_ < S); t, j = np.nonzero(ins); f = F2[blk[t]]; p1, p2 = w1[t, j][:, None], w2[t, j][:, None]; yy, xx = Y_[t, j], X_[t, j]; pos[yy, xx] = Q[f[:, 0]] * (1 - p1 - p2) + Q[f[:, 1]] * p1 + Q[f[:, 2]] * p2; hit[yy, xx] = True
        im = np.zeros((S, S, 3), 'u1'); dd, ii = tree.query(pos[hit], k=2, workers=-1); ww = 1 / (dd + 1e-4); im[hit] = (C[ii].astype('f4') * ww[..., None]).sum(1) / ww.sum(1)[:, None]; near = ndimage.distance_transform_edt(~hit, return_distances=False, return_indices=True); im = im[near[0], near[1]]; Image.fromarray(im).save(out / f'{k}_{lv}.jpg', quality=o.get('q', 80), optimize=True)
        Q = Q - [0, base, 0]; l, h = Q.min(0), Q.max(0); meshes.append(dict(n=len(Q), lo=l.tolist(), hi=h.tolist(), V=b64(np.round((Q - l) / (h - l) * 65535).astype('<u2')), U=b64(np.round(np.clip(uv, 0, 1) * 65535).astype('<u2')), I=b64(F2.astype('<u4').ravel()), t=len(F2)))
    (out / f'{k}.json').write_text(json.dumps(dict(size=size.tolist(), f=dict(cs=cs, gx=gx, gz=gz, x0=-size[0] / 2, z0=-size[2] / 2, h=b64(Hm), w=b64(Wl.astype('u1'))), tr=trees, m=meshes))); print(k, np.round(size, 1), 'tam giác', [m['t'] for m in meshes], 'sàn', round(base, 2), 'KB', sum(f.stat().st_size for f in out.glob(k + '*')) // 1024, flush=True)

ap = argparse.ArgumentParser(); ap.add_argument('--glb', type=pathlib.Path, required=True); ap.add_argument('--out', type=pathlib.Path, required=True); ap.add_argument('ids', nargs='*'); z = ap.parse_args(); z.out.mkdir(parents=True, exist_ok=True)
for k, o in json.loads((pathlib.Path(__file__).parent / 'scans.json').read_text()).items():
    if not z.ids or k in z.ids: bake(k, o, z.glb, z.out)
