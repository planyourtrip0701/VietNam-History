#!/usr/bin/env python3
"""Dựng nhân vật từ dữ liệu người MakeHuman (CC0) và chuyển động ghi từ người thật (CMU Mocap).

    python3 scripts/build_people.py --mh <makehuman/data> --clips <thư mục .glb> --out public/data/people

Kết quả: mỗi vóc dáng một tệp JSON (các mảnh lưới đã gắn xương), một tệp chuyển động và ảnh da, tóc.
"""
import argparse, base64, json, pathlib, struct
import numpy as np
from PIL import Image

B64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
SCALE = 1 / 10000  # vị trí lưu Int16, đơn vị 0,1 mm
# vóc dáng: giới, tuổi, chiều cao mong muốn (m), ảnh da
BODIES = {
    "nu": ("female", "young", 1.58, "young_lightskinned_female_diffuse2"), "nam": ("male", "young", 1.68, "young_lightskinned_male_diffuse2"),
    "ba": ("female", "old", 1.50, "old_lightskinned_female_diffuse2"), "ong": ("male", "old", 1.60, "old_lightskinned_male_diffuse2"),
    "be": ("female", "child", 1.22, "young_lightskinned_female_diffuse2"),
}
HAIR = {"nu": ["long01", "ponytail01"], "nam": ["short02"], "ba": ["ponytail01"], "ong": ["short04"], "be": ["ponytail01"]}
KEEP = ["pelvis", "spine_01", "spine_02", "spine_03", "neck_01", "head", "clavicle_l", "upperarm_l", "lowerarm_l", "hand_l", "clavicle_r", "upperarm_r", "lowerarm_r", "hand_r", "thigh_l", "calf_l", "foot_l", "ball_l", "thigh_r", "calf_r", "foot_r", "ball_r"]
# bốn ngón đi chung hai khớp, ngón cái một khớp: đủ để nắm, cầm mà mỗi người chỉ thêm sáu xương
NGON = {f"{t}_{s}": [f"{a}_{k}_{s}" for a in g for k in ks] for s in "lr" for t, g, ks in (("ngon1", ("index", "middle", "ring", "pinky"), ("01",)), ("ngon2", ("index", "middle", "ring", "pinky"), ("02", "03")), ("cai", ("thumb",), ("02", "03")))}
ALL = KEEP + list(NGON)
# nét mặt: (nhóm, các biến dạng MakeHuman, mức)
MAT = {"nham": ["eye-left-closure", "eye-right-closure"], "ha": ["mouth-open"], "cuoi": ["mouth-corner-puller"]}


class MH:
    def __init__(s, d):
        s.d = d; z = np.load(d / "3dobjs/base.npz", allow_pickle=True); s.base = z["coord"].astype(float); raw = z["fgstr"].tobytes().decode(); ix = list(z["fgidx"]) + [len(raw)]
        s.names = [raw[a:b] for a, b in zip(ix, ix[1:])]; s.f = z["fvert"].astype(int); s.fuv = z["fuvs"].astype(int); s.uv = z["texco"]; s.g = z["group"]
        s.t = np.load(d / "targets.npz", allow_pickle=True); s.rig = json.loads((d / "rigs/game_engine.mhskel").read_text()); s.dflt = json.loads((d / "rigs/default.mhskel").read_text())
        w = json.loads((d / "rigs/default_weights.mhw").read_text())["weights"]; s.W = np.zeros((len(s.base), len(KEEP)))
        up = {b: v["parent"] for b, v in s.rig["bones"].items()}
        thuoc = {b: k for k, v in NGON.items() for b in v}; s.W = np.zeros((len(s.base), len(ALL))); own = {}; dp = {x: v["parent"] for x, v in s.dflt["bones"].items()}
        for b, v in s.rig["bones"].items():
            k = b
            while k and k not in KEEP and k not in thuoc: k = up[k]
            k = thuoc.get(k, k)
            for r in v.get("weights_reference") or v.get("reference") or []: own[r] = k or "pelvis"
        for r, ws in w.items():
            k = r
            while k and k not in own: k = dp.get(k)
            for i, x in ws: s.W[int(i), ALL.index(own.get(k, "pelvis"))] += x
        s.W[s.W.sum(1) == 0, 0] = 1; s.W /= s.W.sum(1, keepdims=True); s.up = {b: (up[b] if up[b] in KEEP else None) for b in KEEP}

    def add(s, c, name, w=1.0):
        k = f"targets/macrodetails/{name}"
        c[s.t[k + ".index"].astype(int)] += s.t[k + ".vector"] * 1e-3 * w

    def faces(s, group): return np.where(s.g == s.names.index(group))[0]

    def body(s, sex, age, h):
        c = s.base.copy(); s.add(c, f"asian-{sex}-{age}"); a = "averagemuscle-averageweight"
        if age == "old" or sex == "female": s.add(c, f"universal-{sex}-{age}-{a}", 0.6); s.add(c, f"universal-{sex}-{age}-averagemuscle-minweight", 0.4)
        else: s.add(c, f"universal-{sex}-{age}-{a}")
        if age != "child": s.add(c, f"proportions/{sex}-{age}-{a}-idealproportions", 0.5)
        b = c[np.unique(s.f[s.faces("body")])]; lo, hi = b[:, 1].min(), b[:, 1].max(); c[:, 1] -= lo; s.k = h / (hi - lo); return c * s.k

    def mat(s, ten):
        """Độ dời từng đỉnh (mét) của một nét mặt."""
        d = np.zeros_like(s.base)
        for t in MAT[ten]: k = f"targets/expression/units/asian/{t}"; d[s.t[k + ".index"].astype(int)] += s.t[k + ".vector"] * 1e-3 * s.k
        return d

    def joint(s, c, key):
        for r in (s.rig, s.dflt):
            if key in r["joints"]: return c[r["joints"][key]].mean(0)
        raise KeyError(key)

    def bones(s, c): return {b: (s.joint(c, v["head"]), s.joint(c, v["tail"])) for b, v in s.rig["bones"].items()}


def normals(p, f):
    n = np.zeros_like(p); a, b, c, d = (p[f[:, i]] for i in range(4)); fn = np.cross(c - a, d - b)
    for i in range(4): np.add.at(n, f[:, i], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def pack(p, uv, w, f, fuv, nrm=None, dm=None):
    """Gộp (đỉnh, uv) trùng nhau, trả về mảnh lưới tam giác đã lượng tử hoá."""
    n = normals(p, f) if nrm is None else nrm; key = np.stack([f.ravel(), fuv.ravel()], 1); u, inv = np.unique(key, axis=0, return_inverse=True); q = inv.reshape(-1, 4)
    tri = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]
    vi, ui = u[:, 0], u[:, 1]; W = w[vi]; o = np.argsort(-W, axis=1)[:, :4]; ww = np.take_along_axis(W, o, 1); ww /= ww.sum(1, keepdims=True); wi = np.round(ww * 255).astype(int); wi[:, 0] += 255 - wi.sum(1)
    ex = {} if dm is None else {"m": B64(np.round(np.concatenate([dm[k][vi] for k in MAT], 1) / SCALE).astype("<i2"))}
    return {**ex, "n": len(vi), "p": B64(np.round(p[vi] / SCALE).astype("<i2")), "nr": B64(np.round(np.c_[n[vi], np.zeros(len(vi))] * 127).astype("i1")), "uv": B64(np.round(uv[ui] * 4096).astype("<i2")), "j": B64(o.astype("u1")), "w": B64(wi.astype("u1")), "i": B64(tri.astype("<u2"))}


def cloth_uv(p, f, W, J):
    """UV theo mét quanh trục xương gần nhất, tách đường nối để vải không bị kéo giãn."""
    limb = {"l": ["upperarm_l", "lowerarm_l", "hand_l"], "r": ["upperarm_r", "lowerarm_r", "hand_r"], "tl": ["thigh_l", "calf_l", "foot_l"], "tr": ["thigh_r", "calf_r", "foot_r"]}
    m = np.stack([1 - sum(W[:, [KEEP.index(b) for b in v]].sum(1) for v in limb.values())] + [W[:, [KEEP.index(b) for b in v]].sum(1) for v in limb.values()], 1); part = m[f].sum(1).argmax(1); uv = []; fu = np.zeros_like(f)
    for i, fc in enumerate(f):
        k = part[i]
        if k == 0: ax, o, rep = np.array([0, 1.0, 0]), np.array([0, 0, J["spine_02"][0][2]]), 0.9
        else: b = list(limb.values())[k - 1]; o = J[b[0]][0]; ax = J[b[2]][0] - o; ax = ax / np.linalg.norm(ax); rep = 0.3 if k < 3 else 0.5
        e = np.cross(ax, [0, 0, 1.0]); e /= np.linalg.norm(e); g = np.cross(ax, e); d = p[fc] - o; an = np.arctan2(d @ g, d @ e) / (2 * np.pi); an = np.where(an - an[0] > 0.5, an - 1, np.where(an - an[0] < -0.5, an + 1, an))
        for j in range(4): fu[i, j] = len(uv); uv.append((round(an[j] * rep * 4, 3), round((d[j] @ ax) * 4, 3)))
    u, inv = np.unique(np.array(uv), axis=0, return_inverse=True); return u, inv.reshape(-1)[fu]


def smooth_field(x, f, n):
    a = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); a = np.concatenate([a, a[:, ::-1]])
    for _ in range(n):
        s = np.zeros_like(x); c = np.zeros(len(x)); np.add.at(s, a[:, 0], x[a[:, 1]]); np.add.at(c, a[:, 0], 1); k = c > 0; x = x.copy(); x[k] = 0.5 * x[k] + 0.5 * (s[k] / c[k].reshape((-1,) + (1,) * (x.ndim - 1)))
    return x


def build(m, name, out):
    sex, age, h, skin = BODIES[name]; c = m.body(sex, age, h); DM = {k: m.mat(k) for k in MAT}; J = m.bones(c); W = m.W; parts = {}; S = h / 1.6
    idx = ALL.index; arm = W[:, [idx(b) for b in ALL if "arm" in b or "hand" in b or b in NGON]].sum(1); jy = lambda b, e=0: J[b][e][1]
    waist, crotch, knee, ankle, neck = jy("spine_02") - 0.02 * S, (jy("thigh_l") - 0.09 * S), jy("calf_l"), jy("foot_l"), jy("neck_01")
    # tham số dọc cánh tay: 0 ở vai, 1 ở cổ tay
    t = np.zeros(len(c))
    for s in "lr":
        a, b = J[f"upperarm_{s}"][0], J[f"hand_{s}"][0]; k = c[:, 0] * a[0] > 0; t[k] = ((c[k] - a) @ (b - a)) / ((b - a) @ (b - a))
    bf = m.faces("body"); F, FU = m.f[bf], m.fuv[bf]; cy, ct, ca = c[F, 1].mean(1), t[F].mean(1), arm[F].mean(1); A = ca > 0.5
    sel = {"head": ~A & (cy > neck - 0.115 * S), "hands": A & (ct > 0.93), "arms": A & (ct > 0.1) & (ct <= 0.96), "feet": ~A & (cy < ankle + 0.03 * S), "legs": ~A & (cy < crotch - 0.05 * S) & (cy >= ankle)}
    nb = normals(c, F)
    for k, v in sel.items(): parts[k] = pack(c, m.uv, W, F[v], FU[v], nb, DM if k == "head" else None)
    # mắt, mày, mi, tóc bám theo ba đỉnh của thân
    def proxy(folder, file):
        d = m.d / folder; px = np.load(d / f"{file}.mhpxy", allow_pickle=True); z = np.load(d / f"{file}.npz", allow_pickle=True); r = px["ref_vIdxs"].astype(int); one = r.ndim == 1; r = r[:, None] if one else r; w = np.ones(r.shape) if "weights" not in px.files else px["weights"].reshape(r.shape); off = px["offsets"] if "offsets" in px.files else 0; ts, ti = px["tmat_scale"], px["tmat_scale_idx"].astype(int)
        sc = np.ones(3) * h / 16.0 if len(ts) != 3 or len(ti) != 6 else np.array([abs(c[ti[2 * i], i] - c[ti[2 * i + 1], i]) / ts[i] if ts[i] else 0.1 for i in range(3)])
        p = (c[r] * w[..., None]).sum(1) + off * sc; f = z["fvert"].astype(int)
        return p, z["texco"], (W[r] * w[..., None]).sum(1).clip(0) + 1e-9, f, z["fuvs"].astype(int), None, {k: (d[r] * w[..., None]).sum(1) for k, d in DM.items()}
    parts["eyes"] = pack(*(lambda q: (q[0], q[1], q[2], q[3], q[4]))(proxy("eyes/low-poly", "low-poly"))); parts["brow"] = pack(*proxy("eyebrows/eyebrow001", "eyebrow001")); parts["lash"] = pack(*proxy("eyelashes/eyelashes01", "eyelashes01"))
    for x in HAIR[name]:
        p, uv, w, f, fu = proxy(f"hair/{x}", x)[:5]; hd = np.zeros_like(w); hd[:, idx("head")] = 1; k = np.clip((p[:, 1] - neck + 0.02) / 0.08, 0, 1)[:, None]; parts["hair_" + x] = pack(p, uv, hd * k + w / w.sum(1, keepdims=True) * (1 - k), f, fu)
    # quần áo dựng từ lưới bó sát, nới ra theo từng kiểu
    tf = m.faces("helper-tights"); T = m.f[tf]; tn = smooth_field(normals(c, T), T, 3); tn /= np.maximum(np.linalg.norm(tn, axis=1, keepdims=True), 1e-9); base = smooth_field(c, T, 2); base = np.where((c[:, 1:2] > neck) | (c[:, 1:2] < ankle), c, base)
    ty, tt, TA = c[T, 1].mean(1), t[T].mean(1), arm[T].mean(1) > 0.5
    up_n = np.array([0, 0.995, 0.1]) / np.linalg.norm([0, 0.995, 0.1]); nk = J["neck_01"][0]
    def clip(p, Wt, f, d, it=2):
        """Cắt lưới theo d>=0 bằng cách trượt đỉnh ở mép về đúng mặt cắt, để gấu và cổ áo thẳng."""
        f = f[(d[f] > 0).sum(1) >= it]; p, Wt = p.copy(), Wt.copy(); out = np.unique(f[d[f] <= 0]); acc, ac, cnt = np.zeros_like(p), np.zeros_like(Wt), np.zeros(len(p))
        for i in range(4):
            for j in ((i + 1) % 4, (i + 3) % 4, (i + 2) % 4):
                a, b = f[:, i], f[:, j]; k = (d[a] <= 0) & (d[b] > 0); a, b = a[k], b[k]; u = (d[a] / (d[a] - d[b]))[:, None]; np.add.at(acc, a, p[a] + (p[b] - p[a]) * u); np.add.at(ac, a, Wt[a] * (1 - u) + Wt[b] * u); np.add.at(cnt, a, 1)
        k = out[cnt[out] > 0]; p[k] = acc[k] / cnt[k][:, None]; Wt[k] = ac[k] / cnt[k][:, None]; return p, Wt, f
    sleeve = {}
    vong = {}
    def upper(off, t1, widen, y0, yn, tron=None):
        """Thân trên và tay áo: cắt ở eo, ở cổ (mặt nghiêng) và ở gấu tay."""
        p = base + tn * off * S
        for s in "lr":
            a, b = J[f"upperarm_{s}"][0], J[f"hand_{s}"][0]; ax = (b - a) / np.linalg.norm(b - a); k = (arm > 0.5) & (c[:, 0] * a[0] > 0); d = p[k] - a; al = (d @ ax)[:, None] * ax; p[k] = a + al + (d - al) * (1 + widen * np.clip((t[k] - 0.15) / 0.85, 0, 1)[:, None])
        f, q, w = T, p, W; f = f[(arm[f].mean(1) > 0.5) | (c[f, 1].mean(1) > y0 - 0.06 * S)]
        q, w, f = clip(q, w, f, np.where(arm > 0.5, 1.0, q[:, 1] - y0));
        if tron:  # cổ tròn: khoét theo hình bầu dục quanh gốc cổ rồi may viền đúng theo mép vừa cắt
            o = nk + [0, 0, 0.012 * S]; e = np.where(q[:, 1] < neck - 0.09 * S, 1.0, np.hypot(q[:, 0] / (0.078 * S), (q[:, 2] - o[2]) / np.where(q[:, 2] > o[2], 0.082 * S, 0.062 * S)) - 1); e = np.where((q[:, 1] > neck + 0.03 * S) | ((q[:, 1] > neck - 0.035 * S) & (abs(q[:, 0]) < 0.058 * S)), np.minimum(e, -0.3), e); q, w, f = clip(q, w, f, e, 1)
            v = np.unique(f); v = v[e[v] <= 0]; a_ = np.arctan2(q[v, 0], q[v, 2] - o[2]); P, U, Wv = [], [], []
            for j in range(4):
                for t_ in th: g = np.exp(-(np.angle(np.exp(1j * (a_ - t_))) / 0.2) ** 2); g /= g.sum(); c_ = g @ q[v]; R = np.array([np.sin(t_) * 0.078, 0, np.cos(t_) * (0.082 if np.cos(t_) > 0 else 0.062)]) * S; m_ = 1.03 - 0.035 * j; P.append([o[0] + R[0] * m_, c_[1] + (0.0005 + (j - 1) * 0.0045) * S, o[2] + R[2] * m_]); U.append((t_ / 3, j * 0.03)); Wv.append(g @ w[v])
            n = len(th); vong[tron] = (np.array(P), np.array(U), np.array(Wv), np.array([(j * n + i, j * n + i + 1, j * n + n + i + 1, j * n + n + i) for j in range(3) for i in range(n - 1)]))
        else: q, w, f = clip(q, w, f, (nk + [0, yn * S, 0] - q) @ up_n)
        q, w, f = clip(q, w, f, np.where(arm > 0.5, (t1 - t) * 0.5, 1.0)); return q, w, f
    legax = {s: (J[f"thigh_{s}"][0], J[f"foot_{s}"][0]) for s in "lr"}; tv = np.unique(T[~TA]); th = np.linspace(-np.pi, np.pi, 33); zc = J["pelvis"][0][2]
    E = np.concatenate([T[~TA][:, [i, (i + 1) % 4]] for i in range(4)])
    def section(y, off, sel_x=None, o=None):
        """Bán kính bao lồi của mặt cắt ngang tại cao độ y theo các góc th."""
        P = base + tn * off; a, b = P[E[:, 0]], P[E[:, 1]]; k = (a[:, 1] - y) * (b[:, 1] - y) < 0
        if sel_x is not None: k &= a[:, 0] * sel_x > 0
        a, b = a[k], b[k]; u = ((y - a[:, 1]) / (b[:, 1] - a[:, 1]))[:, None]; q = (a + (b - a) * u)[:, [0, 2]] - o; ph = np.linspace(-np.pi, np.pi, 73)[:-1]; h = (q @ np.stack([np.sin(ph), np.cos(ph)])).max(0); D = np.cos(ph[None] - th[:, None]); return np.where(D > 0.15, h[None] / np.maximum(D, 0.15), 9).min(1)
    def near_w(q): return W[tv[np.linalg.norm(c[tv][None] - q[:, None], axis=2).argmin(1)]]
    def leg_w(q):
        y, x = q[:, 1], q[:, 0]; w = np.zeros((len(q), len(ALL))); k = np.clip((crotch + 0.1 * S - y) / (0.25 * S), 0, 1) * 0.85; s1 = np.clip(0.5 + x / (0.2 * S), 0, 1); kk = np.clip((knee + 0.06 - y) / 0.25, 0, 1) * 0.55; w[:, idx("pelvis")] = 1 - k
        for e, ss in (("l" if J["thigh_l"][0][0] > 0 else "r", s1), ("r" if J["thigh_l"][0][0] > 0 else "l", 1 - s1)): w[:, idx("thigh_" + e)] = k * ss * (1 - kk); w[:, idx("calf_" + e)] = k * ss * kk
        u = np.clip((y - crotch - 0.02 * S) / (0.12 * S), 0, 1)[:, None]; return w * (1 - u) + near_w(q) * u
    def tube(y0, y1, off, flare, arc=None, wave=0.0, rows=14):
        """Vải rủ từ y0 xuống y1: chỉ xoè ra, không thắt lại theo chân."""
        o = np.array([0, zc]); P, U, R = [], [], None; F_ = []
        for j in range(rows + 1):
            y = y0 + (y1 - y0) * j / rows; r = section(max(y, ankle + 0.05 * S), off * S, None, o); R = r if R is None else np.maximum(r, R * (0.985 if y > crotch else 1)); u = j / rows; rr = R + flare * S * u ** 1.3 + wave * S * u * np.sin(th * 9 + 0.7)
            P += [(np.sin(a) * q, y, zc + np.cos(a) * q) for a, q in zip(th, rr)]; U += [(a / np.pi * 1.9, y * 4) for a in th]
        n = len(th)
        for j in range(rows):
            for i in range(n - 1):
                m = abs((th[i] + th[i + 1]) / 2)
                if arc and not arc(m, y0 + (y1 - y0) * (j + 0.5) / rows): continue
                F_.append((j * n + i, j * n + n + i, j * n + n + i + 1, j * n + i + 1))
        P = np.array(P); return P, np.array(U), leg_w(P), np.array(F_)
    def leg_tubes(y0, y1, r0, r1, off):
        """Ống quần: bán kính từ đùi tới gấu theo trục chân."""
        out = []
        for s in "lr":
            a, b = legax[s]; P, U, Wt, F_ = [], [], [], []; n = len(th); rows = 14; sg = np.sign(a[0]); prev = None
            for j in range(rows + 1):
                y = y0 + (y1 - y0) * j / rows; v = (a[1] - y) / (a[1] - b[1]); o = (a + (b - a) * min(v, 1.0))[[0, 2]]; r = section(max(y, ankle + 0.02 * S), off * S, sg, o); g = r0 + (r1 - r0) * j / rows; r = np.maximum(r, g * S * (j / rows) ** 0.5 * (1 + 0.12 * np.cos(th * 2)));
                if j: r = np.maximum(r, prev * 0.94)
                prev = r; P += [(o[0] + np.sin(q) * z, y + (0.012 * S * -np.cos(q) if j == rows else 0), o[1] + np.cos(q) * z) for q, z in zip(th, r)]; U += [(q / np.pi, y * 4) for q in th]
                w = np.zeros((n, len(ALL))); k = np.clip((knee + 0.06 * S - y) / (0.12 * S), 0, 1); w[:, idx("thigh_" + s)] = 1 - k; w[:, idx("calf_" + s)] = k; Wt.append(w)
            for j in range(rows):
                for i in range(n - 1): F_.append((j * n + i, j * n + n + i, j * n + n + i + 1, j * n + i + 1))
            P = np.array(P); Wt = np.concatenate(Wt); u = np.clip((P[:, 1] - y0 + 0.08 * S) / (0.08 * S), 0, 1)[:, None]; Wt = Wt * (1 - u) + near_w(P) * u; out.append((P, np.array(U), Wt, np.array(F_)))
        return out
    def emit(key, bits):
        P, U, WW, Ff, Fu, N = [], [], [], [], [], []; o = q = 0
        for b in bits:
            if len(b) == 3: p, w, f = b; uv, fu = cloth_uv(p, f, W, J); uv = uv
            else: p, uv, w, f = b; fu = f
            n = normals(p, f)
            if len(b) == 4:  # khép đường may
                m = len(th); a = np.arange(0, len(p), m); s_ = n[a] + n[a + m - 1]; s_ /= np.maximum(np.linalg.norm(s_, axis=1, keepdims=True), 1e-9); n[a] = n[a + m - 1] = s_
            P.append(p); U.append(uv); WW.append(w); Ff.append(f + o); Fu.append(fu + q); N.append(n); o += len(p); q += len(uv)
        parts[key] = pack(np.concatenate(P), np.concatenate(U), np.concatenate(WW), np.concatenate(Ff), np.concatenate(Fu), np.concatenate(N))
    hip = crotch + 0.09 * S; y0 = waist - 0.02 * S
    collar = lambda r: [tuple(x for x in ring(r))]
    def ring(r):  # cổ đứng
        q = c[tv]; n = len(th); P, U = [], []; o = nk + [0, 0.008 * S, 0.0]
        nv = np.unique(T); d = (c[nv] - o) @ up_n; k = nv[(abs(d) < 0.02 * S) & (abs(c[nv, 0]) < 0.12 * S)]; e1 = np.array([1.0, 0, 0]); e2 = np.cross(up_n, e1); e2 *= np.sign(e2[2]); cc = c[k].mean(0); cc -= up_n * ((cc - o) @ up_n); g = c[k] - cc; ph = np.arctan2(g @ e1, g @ e2); rad = np.hypot(g @ e1, g @ e2)
        for j in range(4):
            for a in th: w_ = np.exp(-((np.angle(np.exp(1j * (ph - a)))) / 0.35) ** 2); R = (w_ * rad).sum() / w_.sum() + (0.007 - 0.001 * j) * S; P.append(cc + up_n * (j - 1.25) * r * S / 3 + e1 * np.sin(a) * R + e2 * np.cos(a) * R); U.append((a / 3, j * 0.05))
        F_ = [(j * n + i, j * n + i + 1, j * n + n + i + 1, j * n + n + i) for j in range(3) for i in range(n - 1)]; P = np.array(P); w = np.zeros((len(P), len(ALL))); w[:, idx("neck_01")] = 0.6; w[:, idx("spine_03")] = 0.4; return P, np.array(U), w, np.array(F_)
    om, ro, co = (0.006, 0.965, 0.12), (0.012, 0.93, 0.5), (0.010, 0.36, 0.35)
    emit("ao_om", [upper(*om, y0, 0.004), tube(y0 + 0.012, hip, om[0] + 0.0015, 0.0, None, 0, 6), ring(0.026)])
    emit("ao_ngan", [upper(*om, waist - 0.03 * S, 0.004), ring(0.014)])
    emit("ao_rong", [upper(*ro, y0, 0.006), tube(y0 + 0.012, crotch - 0.03 * S, ro[0] + 0.0015, 0.02, lambda m, y: not (abs(m - np.pi / 2) < 0.1 and y < hip), 0.004, 9), ring(0.024)])
    emit("ao_baba", [upper(*ro, y0, 0, "r"), vong["r"], tube(y0 + 0.012, crotch - 0.03 * S, ro[0] + 0.0015, 0.02, lambda m, y: not (abs(m - np.pi / 2) < 0.1 and y < hip), 0.004, 9)])
    emit("ao_coc", [upper(*co, y0, 0, "c"), vong["c"], tube(y0 + 0.012, crotch + 0.02 * S, co[0] + 0.0015, 0.008, None, 0.002, 8)])
    pt = crotch - 0.07 * S
    def pants(o, y1, r0, r1):
        p = base + tn * o * S; f = T[(~TA) & (ty > pt - 0.06 * S) & (ty < waist + 0.06 * S)]; q, w, f = clip(p, W, f, np.minimum(p[:, 1] - pt, waist + 0.012 * S - p[:, 1])); return [(q, w, f)] + leg_tubes(pt + 0.012, y1, r0, r1, o + 0.0012)
    emit("quan_rong", pants(0.004, 0.03 * S, 0.085, 0.125)); emit("quan_thuong", pants(0.004, 0.055 * S, 0.075, 0.075)); emit("quan_dui", pants(0.005, knee + 0.03 * S, 0.09, 0.1))
    emit("vay_dai", [tube(waist + 0.02 * S, ankle + 0.02 * S, 0.011, 0.03, None, 0.006, 20)]); emit("vay_ngan", [tube(waist + 0.02 * S, knee - 0.06 * S, 0.011, 0.13, None, 0.016, 12)])
    slit = lambda w0: lambda m, y: m < np.pi / 2 - w0 or m > np.pi / 2 + w0 or y > waist - 0.05 * S
    emit("ta_dai", [tube(y0 + 0.01, ankle + 0.17 * S, 0.0078, 0.02, slit(0.12), 0.006, 20)]); emit("ta_lung", [tube(y0 + 0.01, knee - 0.02 * S, 0.0145, 0.03, slit(0.1), 0.006, 16)]); emit("ta_mo", [tube(y0 + 0.01, knee - 0.14 * S, 0.0145, 0.03, lambda m, y: (m > 0.32 or y > waist - 0.06 * S) and slit(0.12)(m, y), 0.008, 14)])
    joints = [{"n": b, "p": KEEP.index(m.up[b]) if m.up[b] else -1, "x": [round(float(v), 4) for v in J[b][0]]} for b in KEEP]
    for sd in "lr":  # trục gập: vuông góc với đốt gần và đốt xa, sẵn hơi cong về phía lòng bàn tay
        b4 = ("index", "middle", "ring", "pinky"); k1, k2, k3 = (np.mean([J[f"{a}_{k}_{sd}"][0] for a in b4], 0) for k in ("01", "02", "03")); e = np.mean([J[f"{a}_03_{sd}"][1] for a in b4], 0); ngang = J[f"pinky_01_{sd}"][0] - J[f"index_01_{sd}"][0]; ngang /= np.linalg.norm(ngang); ngang *= np.sign(np.cross(k2 - k1, e - k2) @ ngang)
        t2, t3 = J[f"thumb_02_{sd}"][0], J[f"thumb_02_{sd}"][1]; tr = np.cross(t3 - t2, k1 - t2); tr /= np.linalg.norm(tr); h_, n1 = KEEP.index(f"hand_{sd}"), len(joints)
        for ten, p_, x_, a_ in ((f"ngon1_{sd}", h_, k1, ngang), (f"ngon2_{sd}", n1, k2, ngang), (f"cai_{sd}", h_, t2, tr)): joints.append({"n": ten, "p": p_, "x": [round(float(v), 4) for v in x_], "a": [round(float(v), 3) for v in a_]})
    top = c[np.unique(F)][:, 1].max(); hv = np.unique(F[sel["head"]]); hv = hv[c[hv, 1] > top - 0.1 * S]
    meta = {"h": h, "headTop": round(float(top), 4), "headR": [round(float(np.ptp(c[hv, 0]) / 2), 4), round(float(np.ptp(c[hv, 2]) / 2), 4)], "headC": [round(float((c[hv, 2].max() + c[hv, 2].min()) / 2), 4)], "waist": round(float(waist), 4), "skin": skin}
    (out / f"{name}.json").write_text(json.dumps({"meta": meta, "joints": joints, "parts": parts}, separators=(",", ":"))); print(name, {k: v["n"] for k, v in parts.items()}, meta)
    return J


# ------------------------------------------------------------------ chuyển động
def qm(a, b): x1, y1, z1, w1 = np.moveaxis(a, -1, 0); x2, y2, z2, w2 = np.moveaxis(b, -1, 0); return np.stack([w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2], -1)
def qi(q): return q * np.array([-1, -1, -1, 1])
def qr(q, v): u = q[..., :3]; t = 2 * np.cross(u, v); return v + q[..., 3:] * t + np.cross(u, t)
def swing(a, b): a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); q = np.append(np.cross(a, b), 1 + a @ b); return q / np.linalg.norm(q)


class Clip:
    def __init__(s, path):
        b = path.read_bytes(); n = struct.unpack("<I", b[12:16])[0]; s.j = json.loads(b[20:20 + n]); s.bin = b[28 + n:]; N = s.j["nodes"]; s.name = [x.get("name") for x in N]; s.par = [-1] * len(N)
        for i, x in enumerate(N):
            for c in x.get("children", []): s.par[c] = i
        an = s.j["animations"][0]; s.T = 0; tr = {}
        for ch in an["channels"]: sm = an["samplers"][ch["sampler"]]; tr[(ch["target"]["node"], ch["target"]["path"])] = (s.acc(sm["input"]).ravel(), s.acc(sm["output"])); s.T = max(s.T, float(s.acc(sm["input"]).max()))
        s.F = int(s.T * 30); ts = np.arange(s.F) / 30; s.rest, s.pos, s.rp = {}, {}, {}; s.q = {}
        def loc(i):
            x = N[i]; q0 = np.array(x.get("rotation", [0, 0, 0, 1.0])); p0 = np.array(x.get("translation", [0, 0, 0.0]))
            def at(path, d):
                if (i, path) not in tr: return np.repeat(d[None], s.F, 0)
                a, v = tr[(i, path)]; v = v.astype(float)
                if path == "rotation":
                    for k in range(1, len(v)):
                        if v[k] @ v[k - 1] < 0: v[k:] *= -1
                o = np.stack([np.interp(ts, a, v[:, k]) for k in range(v.shape[1])], 1); return o / np.linalg.norm(o, axis=1, keepdims=True) if path == "rotation" else o
            return q0, p0, at("rotation", q0), at("translation", p0)
        def go(i):
            nm = s.name[i]
            if nm in s.rest: return
            q0, p0, q, p = loc(i); a = s.par[i]
            if a >= 0: go(a); A = s.name[a]; s.rest[nm] = qm(s.rest[A], q0); s.rp[nm] = s.rp[A] + qr(s.rest[A], p0); s.q[nm] = qm(s.q[A], q); s.pos[nm] = s.pos[A] + qr(s.q[A], p)
            else: s.rest[nm], s.rp[nm], s.q[nm], s.pos[nm] = q0, p0, q, p
        for i in range(len(N)): go(i)
    def acc(s, i):
        a = s.j["accessors"][i]; v = s.j["bufferViews"][a["bufferView"]]; T = {5126: "<f4", 5123: "<u2", 5122: "<i2", 5121: "u1", 5120: "i1"}[a["componentType"]]; n = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "MAT4": 16}[a["type"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride"); sz = np.dtype(T).itemsize * n
        x = np.frombuffer(s.bin, T, a["count"] * n, o).reshape(-1, n) if not st or st == sz else np.stack([np.frombuffer(s.bin, T, n, o + k * st) for k in range(a["count"])])
        return x / {"<i2": 32767, "i1": 127}.get(T, 1) if a.get("normalized") else x


def retarget(cl, J, up):
    """Xoay toàn cục của từng xương = chuyển động so với tư thế nghỉ của bản ghi, áp lên hướng xương của người mới."""
    src = lambda b: "Head" if b == "head" else b; nxt = {"pelvis": "spine_01", "spine_01": "spine_02", "spine_02": "spine_03", "spine_03": "neck_01", "neck_01": "head", "clavicle": "upperarm", "upperarm": "lowerarm", "lowerarm": "hand", "thigh": "calf", "calf": "foot", "foot": "ball"}
    G = {}
    for b in KEEP:
        r, sd = (b[:-2], b[-2:]) if b[-2:] in ("_l", "_r") else (b, ""); D = qm(cl.q[src(b)], np.repeat(qi(cl.rest[src(b)])[None], cl.F, 0)); n = nxt.get(r)
        if n and r in ("clavicle", "upperarm", "lowerarm", "thigh", "calf", "foot"): n += sd; al = swing(J[n][0] - J[b][0], cl.rp[src(n)] - cl.rp[src(b)])
        elif r in ("hand", "ball"): al = None
        else: al = np.array([0, 0, 0, 1.0])
        if al is None: al = G["_al" + m_parent(b, up)]
        G["_al" + b] = al; G[b] = qm(D, np.repeat(al[None], cl.F, 0))
    return G


def m_parent(b, up): return up[b]


def rx(a): return np.array([np.sin(a / 2), 0, 0, np.cos(a / 2)])


def clip_out(cl, J, up, kind, a=None, b=None, key="", cui=None):
    G = retarget(cl, J, up); legs = np.linalg.norm(cl.rp["thigh_l"] - cl.rp["foot_l"]); my = np.linalg.norm(J["thigh_l"][0] - J["foot_l"][0]); k = my / legs; P = cl.pos["pelvis"] * k; f0, f1 = a or 0, b or cl.F - 1; info = {}
    if kind == "cycle":
        fl = cl.pos["foot_l"][:, :3] - cl.pos["pelvis"]; feat = np.concatenate([(cl.pos[x] - cl.pos["pelvis"]) for x in ("foot_l", "foot_r", "hand_l", "hand_r", "calf_l", "calf_r")], 1); best = None
        lo, hi = (22, 45) if cl.F > 60 else (15, 30)
        for i in range(2, cl.F - lo - 2):
            for T in range(lo, min(hi, cl.F - i - 2)):
                if np.linalg.norm((P[i + T] - P[i])[[0, 2]]) * 30 / T < 0.4: continue  # đoạn đứng yên không phải bước đi
                d = np.linalg.norm(feat[i] - feat[i + T]) + np.linalg.norm((feat[i + 1] - feat[i]) - (feat[i + T + 1] - feat[i + T])) * 4
                if best is None or d < best[0]: best = (d, i, i + T)
        _, f0, f1 = best
    v = P[f1] - P[f0]; T = f1 - f0; head = np.arctan2(v[0], v[2]) if kind == "cycle" else 0.0
    if kind != "cycle": fw = qr(G["pelvis"][f0:f1].mean(0) / np.linalg.norm(G["pelvis"][f0:f1].mean(0)), np.array([0, 0, 1.0])); head = np.arctan2(fw[0], fw[2])
    H = np.array([0, np.sin(-head / 2), 0, np.cos(-head / 2)]); L = {}; fr = np.arange(f0, f1)
    for x in KEEP:
        g = qm(np.repeat(H[None], cl.F, 0), G[x]); G[x] = g
    if kind != "ground":  # bản ghi gốc luôn gập gối tối thiểu khoảng 11 độ: trả lại cho gối duỗi tự nhiên
        dl = np.radians(10 if T > 20 else 6)
        for s in "lr": G["thigh_" + s] = qm(np.repeat(rx(dl / 2)[None], cl.F, 0), G["thigh_" + s]); G["calf_" + s] = qm(np.repeat(rx(-dl / 2)[None], cl.F, 0), G["calf_" + s])
    # thân trên: chỉnh độ nghiêng trung bình về mức người thật khi đứng, đi, chạy
    if key in ("walk", "run", "idle", "idle2", "talk", "wave", "nhin", "nhin2", "cho", "cho_nu", "noi2", "chiduong", "cuoi", "di_nu", "di_cham", "uong", "uong2", "nghe", "di_mang"):
        d = np.zeros(3)
        for a_, b_ in (("pelvis", "spine_01"), ("spine_01", "spine_02"), ("spine_02", "spine_03"), ("spine_03", "neck_01")): d = d + qr(G[a_], np.repeat((J[b_][0] - J[a_][0])[None], cl.F, 0))[f0:f1].mean(0)
        r0_ = J["neck_01"][0] - J["pelvis"][0]; g = np.arctan2(r0_[2], r0_[1]) + np.radians({"walk": 2, "run": 9, "di_nu": 1, "di_cham": 2, "di_mang": 1}.get(key, 0)) - np.arctan2(d[2], d[1]); print(" nghiêng", round(float(np.degrees(g)), 1), end="")
        for b_, w_ in (("pelvis", 0.6), ("spine_01", 1.0), ("spine_02", 1.1), ("spine_03", 1.15)): G[b_] = qm(np.repeat(rx(g * w_)[None], cl.F, 0), G[b_])
        for b_ in ("clavicle_l", "clavicle_r"): G[b_] = qm(np.repeat(rx(g)[None], cl.F, 0), G[b_])
    fwd = qr(G["head"], np.repeat(np.array([[0, 0, 1.0]]), cl.F, 0))[f0:min(f1, f0 + 12) if key == "bow" else f1].mean(0); e = np.arctan2(fwd[1], np.hypot(fwd[0], fwd[2])) + np.radians(cui if cui is not None else 12 if key == "sweep" else 2); print(" ngẩng đầu", round(float(np.degrees(e)), 1), end="")
    G["head"] = qm(np.repeat(rx(e)[None], cl.F, 0), G["head"]); G["neck_01"] = qm(np.repeat(rx(e * 0.55)[None], cl.F, 0), G["neck_01"])
    pos = qr(np.repeat(H[None], cl.F, 0), P); lin = pos[f0] + (pos[f1] - pos[f0]) * ((np.arange(cl.F) - f0) / T)[:, None]
    # đặt bàn chân thấp nhất chạm đất: tính lại vị trí cổ chân theo xương mới
    rel = pos - (lin if kind == "cycle" else pos[f0:f1].mean(0)); rel[:, 1] = 0
    def fk(x, off): 
        c = []; b = x
        while b: c.append(b); b = up[b]
        c = c[::-1]; q = np.zeros((cl.F, 3))
        for u, w in zip(c, c[1:]): q += qr(G[u], np.repeat((J[w][0] - J[u][0])[None], cl.F, 0))
        return q + qr(G[x], np.repeat(np.array([off]), cl.F, 0))
    low = np.min([fk(f"{b}_{s}", o)[:, 1] for s in "lr" for b, o in (("ball", [0, -J["ball_l"][0][1], 0.02]), ("foot", [0, -J["foot_l"][0][1], -0.04]))], 0)
    if kind == "cycle" and cl.F < 60: rel[:, 1] = pos[:, 1] - np.min(pos[f0:f1, 1] + low[f0:f1]) - J["pelvis"][0][1]
    elif kind == "ground": hipy = J["pelvis"][0][1]; rel[:, 1] = pos[:, 1] - hipy
    else: ker = np.ones(5) / 5; rel[:, 1] = np.convolve(np.pad(-low, 2, mode="edge"), ker, "valid") - J["pelvis"][0][1]
    out = {}
    bl = max(3, int(T * (0.18 if kind == "cycle" else 0.12)))
    def loop(x, quat):
        y = x[fr].copy()
        for i in range(bl):
            w = (i + 1) / (bl + 1) if kind == "cycle" else (i + 1) / (bl + 1); s = x[max(0, f0 - bl + i)]; e = y[T - bl + i]
            if f0 - bl + i < 0: continue
            if quat and s @ e < 0: s = -s
            y[T - bl + i] = e * (1 - w) + s * w
            if quat: y[T - bl + i] /= np.linalg.norm(y[T - bl + i])
        return y
    for x in KEEP:
        l = G[x] if not up[x] else qm(qi(G[up[x]]), G[x])
        for i in range(1, len(l)):
            if l[i] @ l[i - 1] < 0: l[i:] *= -1
        out[x] = loop(l, True)
    q = np.stack([out[x] for x in KEEP], 1); r = loop(rel, False); sp = np.linalg.norm((P[f1] - P[f0])[[0, 2]]) / (T / 30) if kind == "cycle" else 0
    print(" clip", kind, f0, f1, "T", round(T / 30, 2), "s  v", round(float(sp), 2), "m/s", r[:, 1].min().round(3), r[:, 1].max().round(3))
    return {"n": T, "fps": 30, "v": round(float(sp), 3), "q": B64(np.round(q * 32767).astype("<i2")), "p": B64(np.round(r / SCALE).astype("<i2"))}


# Động tác bổ sung: khoá, bản ghi CMU, kiểu, khoảng khung tìm đoạn lặp, độ dài đoạn (khung 30 hình/giây), độ cúi đầu
THEM = (
    ("di_nu", "137_24", "cycle", 0, 0, 0, 0, 2), ("di_gia", "142_07", "cycle", 0, 0, 0, 0, 6), ("di_be", "142_01", "cycle", 0, 0, 0, 0, 0), ("di_cham", "91_27", "cycle", 0, 0, 0, 0, 4), ("di_mang", "111_36", "cycle", 0, 0, 0, 0, 3),
    ("ngoi", "13_05", "stand", 100, 1000, 150, 240, 4), ("ngoi2", "14_30", "stand", 100, 620, 90, 200, 4), ("ngoi3", "114_05", "stand", 60, 400, 150, 260, 3),
    ("an", "80_33", "stand", 120, 850, 150, 260, 14), ("com", "80_24", "stand", 100, 800, 150, 260, 14), ("uong", "80_40", "stand", 0, 456, 400, 456, 2), ("uong2", "79_38", "stand", 0, 269, 240, 269, 2),
    ("nghe", "79_36", "stand", 105, 215, 60, 105, 3), ("cuoi", "79_70", "stand", 0, 380, 300, 380, 2), ("thaicuc", "12_04", "stand", 200, 4200, 560, 760, 2),
    ("cao", "80_34", "stand", 80, 960, 160, 260, 18), ("cuoc", "80_05", "stand", 60, 540, 120, 260, 22), ("chat", "80_02", "stand", 90, 250, 60, 140, 20), ("cheo", "79_95", "stand", 60, 430, 90, 220, 4), ("cau", "80_12", "stand", 150, 740, 180, 300, 6), ("lau", "80_50", "stand", 60, 600, 160, 260, 0),
    ("nhat", "26_10", "stand", 0, 173, 150, 173, 14), ("nhin", "77_04", "stand", 0, 440, 200, 330, 1), ("nhin2", "139_03", "stand", 0, 244, 150, 240, 1), ("cho", "40_10", "stand", 0, 1552, 240, 360, 2), ("cho_nu", "137_23", "stand", 0, 1135, 220, 330, 2), ("vuonvai", "113_23", "stand", 0, 251, 220, 251, 2),
    ("noi2", "19_08", "stand", 40, 520, 220, 330, 2), ("chiduong", "139_25", "stand", 60, 164, 60, 104, 1), ("nhun", "10_01", "stand", 0, 199, 150, 199, 6),
)


def doan(cl, lo, hi, t0, t1, ngoi):
    """Đoạn lặp khép kín nhất: tư thế và vận tốc hai đầu gần nhau, ít trôi khỏi chỗ đứng."""
    P = cl.pos; g = P["pelvis"]; x = np.concatenate([P[b] - g for b in ("Head", "hand_l", "hand_r", "foot_l", "foot_r", "calf_l", "calf_r", "lowerarm_l", "lowerarm_r")] + [g], 1); v = np.gradient(x, axis=0) * 6; f = np.concatenate([x, v], 1); hi = min(hi, cl.F - 2); y = g[:, 1] / cl.rp["pelvis"][1]; best = None
    for a in range(lo, hi - t0, 3):
        for b in range(a + t0, min(hi, a + t1) + 1, 3):
            if ngoi and y[a:b].max() > 0.76: break
            d = np.linalg.norm(f[a] - f[b]) + 0.4 * np.ptp(g[a:b:5, 0]) + 0.4 * np.ptp(g[a:b:5, 2])
            if best is None or d < best[0]: best = (d, a, b)
    return best[1], best[2]


def main():
    ap = argparse.ArgumentParser(); [ap.add_argument(x, type=pathlib.Path, required=True) for x in ("--mh", "--clips", "--out")]; a = ap.parse_args(); a.out.mkdir(parents=True, exist_ok=True)
    m = MH(a.mh); J = {n: build(m, n, a.out) for n in BODIES}; C = lambda n: Clip(a.clips / f"{n}.glb"); up = m.up; X = {}
    for key, n, kind, f0, f1 in (("walk", "35_01", "cycle", None, None), ("run", "16_55", "cycle", None, None), ("idle", "111_28", "stand", 40, 300), ("idle2", "77_02", "stand", 60, 300), ("talk", "18_08", "stand", 60, 400), ("wave", "111_37", "stand", None, None), ("sweep", "79_55", "stand", 20, 280), ("sit", "82_05", "ground", 150, 400), ("bow", "111_02", "stand", None, None)):
        print(key, end=""); X[key] = clip_out(C(n), J["nam"], up, kind, f0, f1, key)
    (a.out / "motion.json").write_text(json.dumps({"bones": KEEP, "clips": X}, separators=(",", ":")))
    Y = {}
    for key, n, kind, lo, hi, t0, t1, cui in THEM:
        c = C(n); f0, f1 = (None, None) if kind == "cycle" else doan(c, lo, hi, t0, t1, key.startswith("ngoi")); print(key, end=""); q = clip_out(c, J["nam"], up, kind, f0, f1, key, cui)
        if kind != "cycle":  # động tác chậm: 15 hình/giây là đủ, nội suy khi chạy
            Q = np.frombuffer(base64.b64decode(q["q"]), "<i2").reshape(-1, len(KEEP), 4)[::2]; P = np.frombuffer(base64.b64decode(q["p"]), "<i2").reshape(-1, 3)[::2]; q.update(n=len(Q), fps=15, q=B64(Q), p=B64(P))
        Y[key] = q
    (a.out / "motion2.json").write_text(json.dumps({"clips": Y}, separators=(",", ":")))
    tex = a.mh / "skins/textures"
    for f in {b[3] for b in BODIES.values()}: Image.open(tex / f"{f}.png").convert("RGB").resize((1024, 1024), Image.LANCZOS).save(a.out / f"{f}.jpg", quality=86)
    for x in {h for v in HAIR.values() for h in v}: Image.open(a.mh / f"hair/{x}/{x}_diffuse.png").convert("RGBA").resize((512, 512), Image.LANCZOS).save(a.out / f"hair_{x}.webp", quality=85)
    Image.open(a.mh / "eyebrows/eyebrow001/eyebrow001.png").convert("RGBA").resize((256, 256)).save(a.out / "brow.webp"); Image.open(a.mh / "eyelashes/eyelashes01/eyelashes01.png").convert("RGBA").resize((256, 256)).save(a.out / "lash.webp"); Image.open(a.mh / "eyes/materials/brown_eye.png").convert("RGBA").resize((256, 256)).save(a.out / "eye.webp")


if __name__ == "__main__": main()
