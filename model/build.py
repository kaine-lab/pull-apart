"""BodyParts3D OBJ -> body.js: grouped muscles + bones + skin parts, decimated, with fibre coordinates and baked AO.
Model: BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0.
Rectus abdominis and latissimus dorsi do not exist in the archive: they are draped here over the layers below."""
import base64, collections, json, pathlib, re, time, zipfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy import ndimage as ni, sparse

H = pathlib.Path(__file__).resolve().parent; S = H / "src"; Z = S / "bp3d" / "isa_BP3D_4.0_obj_99.zip"
GROUPS = [  # first match wins
    ("chest", r"pectoralis"), ("delts", r"deltoid"), ("biceps", r"biceps brachii|brachialis$|coracobrach"),
    ("triceps", r"triceps brachii|anconeus"), ("traps", r"trapezius"),
    ("quads", r"rectus femoris|vastus"), ("hams", r"biceps femoris|semitend|semimemb"), ("glutes", r"gluteus|tensor fasciae|iliotibial"),
    ("calves", r"gastrocnemius|soleus|calcaneal|plantaris"), ("adductors", r"adductor (longus|brevis|magnus|minimus)|gracilis|pectineus"),
    ("sartorius", r"sartorius"), ("obliques", r"external oblique"), ("serratus", r"serratus anterior"),
    ("shins", r"tibialis|fibularis|digitorum longus|hallucis longus|popliteus"),
    ("forearms", r"brachioradialis|carpi|extensor (digitorum|digiti minimi|indicis|pollicis)|digitorum (prof|superf)|flexor pollicis longus|palmaris|pronator|supinator|abductor pollicis longus"),
    ("cuff", r"infraspinatus|supraspinatus|teres|subscapularis"),
    ("back", r"rhomboid|iliocostalis|longissimus|spinalis|splenius|levator scap|psoas|iliacus|piriformis|quadratus femoris|obturator|gemellus"),
    ("neck", r"sternocleido|scalenus|sternohyoid|sternothyroid|omohyoid|digastric|mylohyoid|thyrohyoid"),
]
EXTRA = r"sternum|manubrium|xiphoid|costal cartilage|^linea alba$|^decussation$"
SKIP = r"artery|vein|nerve|ligament|membrane|arch|of (hand|foot)|branch|bone marrow|subclavius|capitis$"


def load(e):
    with zipfile.ZipFile(Z) as z: t = z.read(f"isa_BP3D_4.0_obj_99/{e}.obj").decode("latin1")
    v = np.array([l.split()[1:4] for l in t.splitlines() if l.startswith("v ")], float)
    f = np.array([[int(p.split("/")[0]) for p in l.split()[1:4]] for l in t.splitlines() if l.startswith("f ")]) - 1
    return e, v, f


def weld(v, f, cell):
    k = np.round(v / cell).astype(np.int64); _, inv = np.unique(k, axis=0, return_inverse=True); inv = inv.ravel(); m = inv.max() + 1
    c = np.bincount(inv, minlength=m); nv = np.stack([np.bincount(inv, v[:, i], m) / c for i in range(3)], 1)
    g = inv[f]; g = g[(g[:, 0] != g[:, 1]) & (g[:, 1] != g[:, 2]) & (g[:, 0] != g[:, 2])]
    _, i = np.unique(np.sort(g, 1), axis=0, return_index=True)
    g = g[np.sort(i)]; u, inv = np.unique(g, return_inverse=True); return nv[u], inv.reshape(-1, 3)  # drop orphan points


def smooth(v, f, n, w=0.5, mask=None):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); m = len(v)
    A = sparse.csr_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (m, m)); A.data[:] = 1
    d = np.maximum(np.asarray(A.sum(1)).ravel(), 1)[:, None]
    for i in range(n):
        q = w if i % 2 == 0 or mask is not None else -w * 1.04
        s = v + q * (A @ v / d - v); v = s if mask is None else v + (s - v) * mask[:, None]
    return v


def normals(v, f):
    a = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v)
    for k in range(3): np.add.at(n, f[:, k], a)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


FAN = {"chest": (165, -95, 1255), "lats": (150, -72, 1300), "traps": (150, -50, 1350), "delts": (218, -80, 1200), "glutes": (125, -60, 800)}


def fibre(v, g, side):
    if g in FAN:
        o = np.array(FAN[g], float) * [side, 1, 1]; d = v - o; r = np.linalg.norm(d, axis=1)
        c = d.mean(0); c /= np.linalg.norm(c); up = np.array([0, 0, 1.]) if abs(c[2]) < .8 else np.array([1., 0, 0])
        b = np.cross(c, up); b /= np.linalg.norm(b); h = np.cross(b, c)
        return np.stack([r, np.arctan2(d @ h, np.maximum(d @ c, 5)) * r.mean() * .8, np.arctan2(d @ b, np.maximum(d @ c, 5)) * r.mean() * .35], 1)
    q = v - v.mean(0); _, _, w = np.linalg.svd(q[:: max(1, len(q) // 2000)], full_matrices=False); return q @ w.T


def drape(under, rects):
    """Abs and lats as smooth shells over the under-layer."""
    out = []; P = np.concatenate(under); P = P[(np.abs(P[:, 0]) < 175) & (P[:, 2] > 840) & (P[:, 2] < 1340)]
    # abs: front height field y(x,z)
    xs = np.arange(-90, 91, 2.); zs = np.arange(860, 1216, 2.)
    Y = np.full((len(zs), len(xs)), np.nan); F = P[(P[:, 1] < -80) & (np.abs(P[:, 0]) < 92)]
    ix = np.round((F[:, 0] + 90) / 2).astype(int); iz = np.round((F[:, 2] - 860) / 2).astype(int)
    ok = (ix >= 0) & (ix < len(xs)) & (iz >= 0) & (iz < len(zs)); G = np.full(Y.shape, 1e9); np.minimum.at(G, (iz[ok], ix[ok]), F[ok, 1])
    G = ni.minimum_filter(G, 5); bad = G > 1e8
    G = G[tuple(ni.distance_transform_edt(bad, return_distances=False, return_indices=True))]; G = ni.gaussian_filter(G, 7)
    X, ZZ = np.meshgrid(xs, zs)
    for s in (-1, 1):
        u = X * s; top = 1205 - 18 * np.clip((u - 10) / 60, 0, 1) ** 2; wid = np.interp(ZZ, [865, 930, 1040, 1120, 1205], [20, 40, 62, 70, 72])
        a = (u - 1) / (wid - 1); b = np.clip((ZZ - 866) / 40, 0, 1) * np.clip((top - ZZ) / 22, 0, 1)
        prof = np.clip(1 - np.abs(2 * a - 1) ** 3.2, 0, 1) ** .55 * np.sqrt(b)
        cut = np.ones_like(ZZ)
        for zc in (1030, 1088, 1144): cut -= .62 * np.exp(-((ZZ - zc - 4 * np.sin(u / 14)) / 5.5) ** 2)
        T = prof * (3 + 9 * cut) - 1; keep = (a > 0) & (a < 1) & (ZZ < top) & (ZZ > 866)
        out.append((f"rectus abdominis {'left' if s > 0 else 'right'}", "abs", s, *grid(np.stack([X, G - T, ZZ], -1), keep, np.array([0, -1, 0]))))
    # lats: radial field around the trunk axis
    ax = np.array([0, -75.]); th = np.radians(np.arange(-20, 111, 1.)); zs = np.arange(925, 1301, 2.5)
    for s in (-1, 1):
        d = P[:, :2] - ax; ang = np.arctan2(d[:, 0] * s, d[:, 1]); r = np.hypot(*d.T)  # 0 = straight back, 90 = side
        it = np.round((np.degrees(ang) + 20)).astype(int); iz = np.round((P[:, 2] - 925) / 2.5).astype(int)
        ok = (it >= 0) & (it < len(th)) & (iz >= 0) & (iz < len(zs)) & (r < 165); R = np.zeros((len(zs), len(th))); np.maximum.at(R, (iz[ok], it[ok]), r[ok])
        R = ni.maximum_filter(R, 5); R = R[tuple(ni.distance_transform_edt(R < 30, return_distances=False, return_indices=True))]; R = ni.gaussian_filter(R, (5, 4))
        h, w = np.meshgrid(np.linspace(0, 1, 70), np.linspace(0, 1, 130)); Zm = 925 + 48 * h ** 1.6; ZZ = Zm + (1300 - Zm) * w  # grid follows the muscle outline
        lat = np.interp(ZZ, [925, 960, 1040, 1150, 1230, 1300], [48, 66, 84, 94, 98, 96]); med = np.interp(ZZ, [925, 1185, 1225, 1262, 1300], [2, 2, 30, 62, 84]); T = med + (lat - med) * h; R = ni.map_coordinates(R, [(ZZ - 925) / 2.5, T + 20], order=1, mode="nearest")
        e = np.clip((T - med) / 14, 0, 1) * np.clip((lat - T) / 9, 0, 1) * np.clip((ZZ - Zm) / 25, 0, 1)
        belly = np.interp(ZZ, [925, 1000, 1080, 1180, 1300], [1, 3, 8, 13, 12]) * np.clip((T - med) / 45, .12, 1)
        RR = R + np.sqrt(e) * (2 + belly) - 1.5; pt = np.stack([np.sin(np.radians(T)) * RR * s, ax[1] + np.cos(np.radians(T)) * RR, ZZ], -1)
        out.append((f"latissimus dorsi {'left' if s > 0 else 'right'}", "lats", s, *grid(pt, np.ones(T.shape, bool), np.array([0, 1, 0]))))
    return out


def cap(v, f):
    """Close open ends (the archive leaves some tendon ends open) with a slightly domed fan."""
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); k = {(a, b) for a, b in e.tolist()}; nx = {a: b for a, b in k if (b, a) not in k}; nv = []; nf = []
    while nx:
        a, b = nx.popitem(); loop = [a]
        while b in nx and b != a: loop.append(b); b = nx.pop(b)
        if b == a and 3 <= len(loop) < 400:
            c = len(v) + len(nv); nv.append(v[loop].mean(0)); nf += [(loop[(i + 1) % len(loop)], loop[i], c) for i in range(len(loop))]
    return (np.concatenate([v, nv]), np.concatenate([f, nf])) if nv else (v, f)


def cover(low):
    """Plain smooth modesty cover over the front of the pelvis."""
    P = np.concatenate(low); P = P[(np.abs(P[:, 0]) < 92) & (P[:, 2] > 740) & (P[:, 2] < 930) & (P[:, 1] < -40)]
    xs = np.arange(-90, 91, 1.5); zs = np.arange(745, 926, 1.5); G = np.full((len(zs), len(xs)), 1e9)
    ix = np.clip(np.round((P[:, 0] + 90) / 1.5).astype(int), 0, len(xs) - 1); iz = np.clip(np.round((P[:, 2] - 745) / 1.5).astype(int), 0, len(zs) - 1); np.minimum.at(G, (iz, ix), P[:, 1])
    G = ni.minimum_filter(G, 11); G = G[tuple(ni.distance_transform_edt(G > 1e8, return_distances=False, return_indices=True))]; G = ni.gaussian_filter(G, 9); X, Z_ = np.meshgrid(xs, zs)
    half = 12 + 72 * np.clip((Z_ - 778) / 118, 0, 1) ** 1.25; top = 896 + 6 * (X / 80) ** 2; e = np.clip((half - np.abs(X)) / 9, 0, 1) * np.clip((top - Z_) / 7, 0, 1) * np.clip((Z_ - 772) / 10, 0, 1)
    v, f = grid(np.stack([X, G - 15 * np.sqrt(e) + 8, Z_], -1), (np.abs(X) <= half) & (Z_ < top) & (Z_ > 772), np.array([0, -1, 0])); return [("cover", "brief", 1, v, f)]


def grid(p, keep, face):
    h, w = keep.shape; idx = np.arange(h * w).reshape(h, w); q = keep[:-1, :-1] & keep[1:, :-1] & keep[:-1, 1:] & keep[1:, 1:]
    a, b, c, d = idx[:-1, :-1][q], idx[:-1, 1:][q], idx[1:, :-1][q], idx[1:, 1:][q]
    f = np.concatenate([np.stack([a, b, c], 1), np.stack([b, d, c], 1)]); u, inv = np.unique(f, return_inverse=True); v = p.reshape(-1, 3)[u]; f = inv.reshape(-1, 3)
    if (normals(v, f) @ face).mean() < 0: f = f[:, ::-1]
    return v, f


def bake_ao(V, N, nd=72, cell=4.0):
    """Share of sky each vertex sees, by point-splat depth maps from many directions."""
    i = np.arange(nd) + .5; ph = np.arccos(1 - 2 * i / nd); t = np.pi * (1 + 5 ** .5) * i; D = np.stack([np.cos(t) * np.sin(ph), np.sin(t) * np.sin(ph), np.cos(ph)], 1)
    vis = np.zeros(len(V)); tot = np.zeros(len(V)); C = V - V.mean(0)
    for d in D:
        a = np.cross(d, [0, 0, 1.] if abs(d[2]) < .9 else [1., 0, 0]); a /= np.linalg.norm(a); b = np.cross(d, a)
        x = np.round(C @ a / cell).astype(int); y = np.round(C @ b / cell).astype(int); x -= x.min(); y -= y.min(); h = C @ d
        M = np.full((x.max() + 1, y.max() + 1), -1e9); np.maximum.at(M, (x, y), h); M = ni.median_filter(ni.maximum_filter(M, 2), 3)
        c = np.maximum(N @ d, 0); tot += c; vis += c * np.clip(1 - (M[x, y] - h - 7) / 10, 0, 1)
    return vis / np.maximum(tot, 1e-6)


def main():
    t0 = time.time(); names = collections.defaultdict(list); cnt = collections.Counter(); bones = set()
    for l in (S / "bp3d/isa_element_parts.txt").read_text(encoding="utf-8").splitlines()[1:]:
        _, n, e = l.split("\t")[:3]; names[e].append(n); cnt[n] += 1
        if n == "bone organ": bones.add(e)
    pick = {}
    for e, ns in names.items():
        n = min(ns, key=lambda a: (cnt[a], -len(a)))
        if e == "FJ2810": pick[e] = (n, "skin"); continue
        if e in bones: pick[e] = (n, "bone"); continue

        if re.search(EXTRA, n): pick[e] = (n, "bone"); continue
        if re.search(SKIP, n): continue
        g = next((g for g, r in GROUPS if re.search(r, n)), None)
        if g: pick[e] = (n, g)
    print(len(pick), collections.Counter(g for _, g in pick.values()))
    with ProcessPoolExecutor(6) as ex: raw = {e: (v, f) for e, v, f in ex.map(load, pick, chunksize=6)}
    print("loaded", round(time.time() - t0)); parts = []; under = []; low = []
    for e, (n, g) in pick.items():
        v, f = raw[e]; cell = .8 if g == "skin" else 3.0 if g == "bone" else 2.6 if len(v) > 9000 else .4
        v, f = weld(v, f, cell); vol = np.einsum("ij,ij->i", v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum()
        if vol < 0: f = f[:, ::-1]
        if g == "bone" and v[:, 2].mean() > 1475: continue
        if g not in ("bone", "skin"): v, f = cap(smooth(v, f, 6), f)
        side = 1 if v[:, 0].mean() > 0 else -1
        if g in ("obliques", "serratus", "bone", "back"): under.append(v)
        if g in ("obliques", "bone", "adductors", "quads", "sartorius", "back"): low.append(v)
        if g == "skin":
            x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]
            brief = np.clip((z - 760) / 30, 0, 1) * np.clip((925 - z) / 30, 0, 1) * (x < 190); v = smooth(v, f, 160, .6, brief * (x < 75) * np.clip((-60 - y) / 30, 0, 1)); v = smooth(v, f, 14, .5, brief); v = smooth(v, f, 40, .5, np.clip((z - 1440) / 60, 0, 1))
            x, z = np.abs(v[:, 0]), v[:, 2]; c = lambda m: f[m[f].all(1)]
            for nm, m in (("head", z > 1438 + .42 * (v[:, 1] + 90)), ("hand", (x > 200) & (z - .35 * (x - 240) < 818)), ("foot", z < 34)):
                ff = c(m); u, inv = np.unique(ff, return_inverse=True); parts.append((nm, nm, 1, v[u], inv.reshape(-1, 3)))
            continue
        parts.append((n, g, side, v, f))
    parts += drape(under, None) + cover(low)
    V = np.concatenate([p[3] for p in parts]); N = np.concatenate([normals(p[3], p[4]) for p in parts]); print("verts", len(V), "tris", sum(len(p[4]) for p in parts))
    ao = bake_ao(V, N); F = np.concatenate([p[4] + k for p, k in zip(parts, np.cumsum([0] + [len(p[3]) for p in parts[:-1]]))]); ao = smooth(ao[:, None], F, 3, .6, np.ones(len(V)))[:, 0].clip(0, 1); print("ao", round(time.time() - t0)); meta = []; bufs = []; off = 0; o = 0
    def put(a):
        nonlocal off
        b = a.tobytes(); b += b"\0" * (-len(b) % 4); bufs.append(b); r = off; off += len(b); return r
    for n, g, s, v, f in parts:
        m = len(v); nn = N[o:o + m]; A = ao[o:o + m]; o += m; fc = fibre(v, g, s)
        meta.append(dict(n=n, g=g, s=s, nv=m, ni=f.size, c=[round(float(x), 1) for x in v.mean(0)], ext=round(float(np.ptp(fc[:, 0])), 1), f0=round(float(fc[:, 0].min()), 1),
                         p=put(np.round(v * 16).astype(np.int16)), nr=put(np.concatenate([np.round(nn * 127), np.zeros((m, 1))], 1).astype(np.int8)),
                         a=put((A * 255).astype(np.uint8)), fb=put(np.round(fc * 20).astype(np.int16)), i=put(f.astype(np.uint32))))
    (H / "body.js").write_text("window.BODY=" + json.dumps(dict(parts=meta, data=base64.b64encode(b"".join(bufs)).decode())), encoding="utf-8")
    print("body.js MB", round((H / "body.js").stat().st_size / 1e6, 1), "sec", round(time.time() - t0))
    for p in meta:
        if p["g"] in ("quads", "lats", "abs", "head", "hand", "foot", "brief"): print(p["n"], p["g"], p["nv"], p["c"])


if __name__ == "__main__": main()
