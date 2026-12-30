"""Vành ngoài mở rộng quanh mỗi địa điểm: nhà, đường, ruộng, rừng, mặt nước thật (Overture Maps, gộp OpenStreetMap,
Google Open Buildings, Microsoft ML Buildings).

    python3 scripts/build_vung.py <thư mục chứa building.json, segment.json…> cho0.json [cho1.json…]

Mỗi nơi: {h: [x, z, nửa rộng, nửa sâu (dm), góc (độ), tầng, mái]…, d: [rộng dm, loại, x, z… (dm)]…, m: [loại, x, z… (m)]…}
Trục x hướng đông, z hướng nam rồi xoay theo góc `a` của cảnh như trong build_osm.ts.
"""
import json, math, random, sys, os, zlib
import numpy as np, shapely
from shapely.geometry import shape, LineString, Polygon, box
from shapely.ops import unary_union
OV, R, MAX = sys.argv[1], 450, 1500
W = dict(motorway=16, trunk=16, primary=14, secondary=12, tertiary=9, residential=6, unclassified=6, living_street=5, service=4.5, pedestrian=6, track=3, footway=2.4, path=1.8, steps=2.4, cycleway=2.4, unknown=4)
KIND = {'farmland': 1, 'farm': 1, 'agriculture': 1, 'meadow': 6, 'orchard': 5, 'plant_nursery': 5, 'forest': 2, 'wood': 2, 'tree': 0, 'park': 4, 'garden': 4, 'grass': 4, 'grassland': 4, 'recreation_ground': 4, 'pitch': 4, 'cemetery': 4, 'golf_course': 4, 'scrub': 6, 'heath': 6, 'shrub': 6, 'wetland': 1, 'sand': 7, 'beach': 7, 'salt_pond': 3, 'aquaculture': 3, 'fishpond': 3}
cho = {}
for f in sys.argv[2:]: cho.update(json.load(open(f)))
D = {t: json.load(open(f'{OV}/{t}.json')) for t in ('building', 'segment', 'water', 'land_use', 'land')}
out, tong = {}, [0, 0, 0]
for sid, c in cho.items():
    rnd = random.Random(zlib.crc32(sid.encode())); mx = 111320 * math.cos(math.radians(c['lat'])); th = -math.radians(c['a']); ct, st = math.cos(th), math.sin(th); n = c['n']
    bits = np.array([int(q, 16) >> s & 1 for q in c['b'] for s in (3, 2, 1, 0)], bool).reshape(n, n)
    def xy(p): x = (p[:, 0] - c['lon']) * mx; z = -(p[:, 1] - c['lat']) * 110574; return np.c_[x * ct - z * st, x * st + z * ct]
    def tk(x, z):
        i, j = math.floor(x / 3 + n / 2), math.floor(z / 3 + n / 2); return 0 <= i < n and 0 <= j < n and bool(bits[j, i])
    geo = lambda q: shapely.transform(shape(q['g']), xy)
    trong = max(c['t'], 120 if c['plan'] else min(150, c['r'] + 4)); tron = shapely.Point(0, 0).buffer(R, 48)
    # đường: chỉ phần ngoài vùng dựng tay; nối tiếp mạng đường đã có
    d, tam = [], []
    for q in D['segment'].get(sid, []):
        k = q.get('class'); rail = q.get('subtype') == 'rail'
        if rail and k != 'standard_gauge' or q.get('subtype') == 'water': continue
        if not rail and k not in W: continue
        g = geo(q).intersection(tron)
        for l in getattr(g, 'geoms', [g]):
            if l.geom_type != 'LineString' or l.length < 4: continue
            r0 = 196 if c['plan'] else trong; m = max(1, math.ceil(l.length / 7)); cur = []
            def xa():
                if len(cur) > 1:
                    s = LineString(cur).simplify(0.25); w = 3.2 if rail else W[k]; d.append([round(w * 10), 3 if rail else 2 if k in ('track', 'path') else 1 if k in ('footway', 'steps', 'pedestrian', 'cycleway') else 0] + [round(v * 10) for p in s.coords for v in p]); tam.append(s.buffer(w / 2 + 0.4))
            for i in range(m + 1):
                p = l.interpolate(i / m, normalized=True)
                if math.hypot(p.x, p.y) < r0 or (tk(p.x, p.y) and math.hypot(p.x, p.y) < 205): xa(); cur = []
                else: cur.append((p.x, p.y))
            xa()
    d.sort(key=lambda q: -q[0]); lo = shapely.STRtree(tam) if tam else None
    # nhà: hình chữ nhật bao nhỏ nhất, bỏ nhà đè lên cảnh dựng tay, lòng đường và nhà khác
    h, giu = [], []
    ds = []
    for q in D['building'].get(sid, []):
        if q.get('class') in ('roof', 'houseboat', 'shelter'): continue
        g = geo(q); g = max(g.geoms, key=lambda e: e.area) if g.geom_type == 'MultiPolygon' else g; o = g.minimum_rotated_rectangle
        if o.geom_type != 'Polygon' or not 12 < o.area < 9000: continue
        ds.append((math.hypot(g.centroid.x, g.centroid.y), q, g, o))
    ds.sort(key=lambda q: q[0]); dong = len(ds) > 260
    luoi = {}
    for r, q, g, o in ds:
        if r < trong or r > R - 8 or len(h) >= MAX: continue
        p = np.array(o.exterior.coords)[:4]; a, b = p[1] - p[0], p[2] - p[1]; la, lb = np.hypot(*a), np.hypot(*b)
        if lb > la: a, la, lb = b, lb, la
        x, z = p.mean(0); ang = math.atan2(a[1], a[0]); k = math.sqrt(max(0.55, min(1, g.area / o.area))); hw, hd = la / 2 * k, lb / 2 * k
        if hd < 1.6: continue
        u = [(x + s * hw * math.cos(ang) - t * hd * math.sin(ang), z + s * hw * math.sin(ang) + t * hd * math.cos(ang)) for s in (-1, -.5, 0, .5, 1) for t in (-1, 0, 1)]
        if r < 262 and any(tk(*w) for w in u): continue
        e = Polygon([u[0], u[2], u[14], u[12]])
        if lo is not None and any(e.intersection(tam[i]).area > 0.12 * e.area for i in lo.query(e)): continue
        kh = [(i, j) for i in range(int((x - 40) // 40), int((x + 40) // 40) + 1) for j in range(int((z - 40) // 40), int((z + 40) // 40) + 1)]
        if any(e.intersection(v).area > 0.1 * min(e.area, v.area) for w in kh for v in luoi.get(w, [])): continue
        luoi.setdefault((int(x // 40), int(z // 40)), []).append(e); ar = 4 * hw * hd; pho = c['bio'] == 'city' or dong
        lv = q.get('num_floors') or round((q.get('height') or 0) / 3.4) or ((1 if ar < 25 else rnd.choice((2, 2, 3, 3, 4, 5)) if ar < 140 else rnd.choice((2, 3, 4)) if ar < 600 else rnd.choice((2, 2, 3))) if pho else 1 if rnd.random() < .7 else 2)
        doc = q.get('subtype') == 'religious' or 'gabl' in (q.get('roof_shape') or '') or rnd.random() < (.3 if pho else .82) * (.1 if lv > 4 else 1)
        h.append([round(x * 10), round(z * 10), round(hw * 10), round(hd * 10), round(math.degrees(ang)), min(40, int(lv)), int(doc)])
    # mảng đất: nước vẽ sau cùng để đè lên ruộng, rừng; lỗ (đảo) ghi loại 0
    m = []
    for t in ('land', 'land_use', 'water'):
        for q in D[t].get(sid, []):
            k = (0 if q.get('subtype') == 'ocean' or q.get('class') == 'ocean' else 3) if t == 'water' else KIND.get(q.get('class'), KIND.get(q.get('subtype'), 0))
            if not k: continue
            g = geo(q)
            if t == 'water' and 'Line' in g.geom_type: g = g.buffer({'river': 9, 'canal': 4, 'stream': 1.6}.get(q.get('class'), 1.4))
            if g.is_empty or 'Polygon' not in g.geom_type and g.geom_type != 'GeometryCollection': continue
            g = g.buffer(0).intersection(tron)
            for e in getattr(g, 'geoms', [g]):
                if e.geom_type != 'Polygon' or e.area < 60: continue
                e = e.simplify(1.2)
                if e.geom_type != 'Polygon' or len(e.exterior.coords) > 700: continue
                m.append([k] + [round(v) for p in e.exterior.coords[:-1] for v in p])
                for i in e.interiors:
                    if Polygon(i).area > 120: m.append([0] + [round(v) for p in i.coords[:-1] for v in p])
    if len(h) + len(d) + len(m) < 3: continue
    out.setdefault(c['prov'], {})[sid] = {'a': c['a'], 'r': round(trong), 'h': [v for q in h for v in q], 'd': d, 'm': m}; tong[0] += len(h); tong[1] += len(d); tong[2] += len(m)
os.makedirs('public/data/vung', exist_ok=True)
for p, o in out.items(): json.dump(o, open(f'public/data/vung/{p}.json', 'w'), separators=(',', ':'))
json.dump(sorted(i for o in out.values() for i in o), open('public/data/vung/index.json', 'w'), separators=(',', ':'))
print(sum(map(len, out.values())), 'nơi;', *tong, '(nhà, đường, mảng đất)')
