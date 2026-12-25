# SPDX-License-Identifier: GPL-3.0-or-later
"""The one growing health centre. Modules share a 2 m grid (B) and an age; rings of
modules grow round the first fire. No crosses anywhere, also not as window bars."""
import math
import numpy as np
from .core import (Clay, F, box, children, empty, fbm, folds, grid_mesh, instance, lathe, lumps, make_mesh, merge, mix, noise,
                   rot, smoothstep, srgb, tube)
from .materials import mat, SEAM, CELADON, LINEN, DAWN
from .lighting import AGES, ERAS

B = 2.0          # one bay, metres
H = 2.7          # wall height

# wall, roof, trim, floor, wall material, opening shape ('round','pointed','flat','oval')
STYLE = {
 'stone_age':       ('#B9805A', '#B59A62', '#7A4A34', '#C99B6B', 'clay', 'round'),
 'first_clinics':   ('#D2A676', '#B98F56', '#2F7F8C', '#D9B98C', 'clay', 'round'),
 'classical_world': ('#EADFC9', '#B4613F', '#A6523A', '#E9DCC4', 'stone', 'round'),
 'healing_houses':  ('#CDBFA4', '#7A5A40', '#3F6B5A', '#A9A58F', 'clay', 'pointed'),
 'plague_port':     ('#9FA79E', '#6A5B50', '#B07A4A', '#8E9C94', 'stone', 'flat'),
 'anatomy_age':     ('#B98A68', '#5A3C2E', '#5B2F45', '#A07458', 'clay', 'round'),
 'ether_soap':      ('#A5634E', '#5E6A70', '#7D3F3A', '#B9B7A6', 'clay', 'round'),
 'germ_lab':        ('#E6E6DA', '#6F8F72', '#5F8F4F', '#C9D1C4', 'clay', 'flat'),
 'miracle_drugs':   ('#DDE3D8', '#9FB4AC', '#C28A3A', '#DDE3D8', 'clay', 'flat'),
 'scanner_age':     ('#D9E2E0', '#7FA0A6', '#C4663F', '#CFDCDD', 'clay', 'flat'),
 'genome_ai':       ('#E9DFC9', '#7FAE8E', '#3E8E93', '#E4E8E2', 'clay', 'oval'),
 'organ_foundry':   ('#EFE0E0', '#D59AA6', '#C65C78', '#E3DDE4', 'pearl', 'oval'),
 'nano_clinic':     ('#C3CFE0', '#7382BE', '#5566B5', '#8E9BB4', 'pearl', 'oval'),
 'red_clinic':      ('#C79C84', '#9A6E5C', '#3E8FA0', '#B98A72', 'clay', 'oval'),
 'living_ship':     ('#7FB3A8', '#8CCDB8', '#FFB59A', '#20344A', 'pearl', 'oval'),
}


def _st(age):
    return STYLE.get(age, STYLE['stone_age'] if age == 'golden' else STYLE['living_ship'])


def _opening(c, shape, w, h, z0, x=0.0, d=.6):
    """Press a door/window hole through a wall along Y."""
    r = w / 2
    if shape == 'oval':
        c.ball((x, 0, z0 + h / 2), (r, d * 6, h / 2), op='sub', k=.05)
        return
    top = h - r if shape == 'round' else h - r * 1.414 if shape == 'pointed' else h
    c.block((x, 0, z0 + top / 2 - .1), (r, d, top / 2 + .1), r=.03, op='sub', k=.03)
    if shape == 'round':
        c.limb((x, -d, z0 + top), (x, d, z0 + top), r, op='sub', k=.03)
    elif shape == 'pointed':
        zt, R0 = z0 + top, 1.5 * r          # two circles that meet in a point
        c.field(lambda p: np.maximum(np.maximum(np.hypot(p[:, 0] - x - F(.5 * r), p[:, 2] - F(zt)), np.hypot(p[:, 0] - x + F(.5 * r), p[:, 2] - F(zt))) - F(R0),
                                     np.maximum(np.abs(p[:, 1]) - F(d), F(zt - .02) - p[:, 2])), (0, 0, 0), (0, 0, 0), op='sub', k=.03)


def wall(age='stone_age', length=B, height=H, opening=None, width=.9, thick=.26, loc=(0, 0, 0), rot_z=0.0, parent=None, upgraded=False, low=False):
    """Wall panel centred on X. opening: None | 'door' | 'window' | 'arch'.
    low=True = knee height, for walls between the camera and the player."""
    w, r, tr, fl, k, sh = _st(age)
    g = empty('wall', loc, rot_z, parent=parent)
    h = .42 if low else height
    c = Clay(w)
    c.block((0, 0, h / 2), (length / 2, thick / 2, h / 2), r=.07 if ERAS.index(age if age in ERAS else 'stone_age') < 5 else .04)
    if opening and not low:
        if opening == 'window':
            _opening(c, sh, width * .8, 1.05, 1.0)
        else:
            _opening(c, sh, width if opening == 'door' else length * .74, 2.1 if opening == 'door' else height * .86, 0)
    c.push(lumps(1.6, .045 if k == 'clay' and age in ('stone_age', 'first_clinics', 'golden') else .014, 3))
    if age in ('ether_soap', 'classical_world', 'plague_port', 'anatomy_age'):   # courses
        ch, cw = (.115, .30) if age == 'ether_soap' else (.36, .74)
        def course(p):
            row = np.floor(p[:, 2] / ch)
            a = np.abs((p[:, 2] / ch) % 1 - .5) * 2
            b = np.abs(((p[:, 0] / cw) + row * .5) % 1 - .5) * 2
            return -F(.012) * np.maximum(smoothstep(.86, 1, a), smoothstep(1 - .14 * ch / cw * 2, 1, b))
        c.push(course)
    c.tint(lambda p: .55 * smoothstep(.45, 0, p[:, 2]), mix(w, fl, .7))
    c.tint(lambda p: smoothstep(h - .17, h - .15, p[:, 2]) * .9, tr if not low else mix(w, tr, .5))
    c.mesh('wall', mat('glaze' if upgraded else k), .030, g)
    if upgraded and not low:
        tube('seam', [(-length / 2 + .05, -thick / 2 - .012, h - .17), (0, -thick / 2 - .016, h - .17), (length / 2 - .05, -thick / 2 - .012, h - .17)], .012, mat('seam'), SEAM, 8, g)
    if opening == 'window' and not low and age in ERAS and ERAS.index(age) >= 5:
        box('glass', (width * .8, .02, 1.05), mat('glass'), '#DCEBE6', .0, (0, 0, 1.0), g)
    return g


def column(age='classical_world', height=H, r=.14, loc=(0, 0, 0), parent=None, upgraded=False):
    w, rf, tr, fl, k, sh = _st(age)
    e = ERAS.index(age) if age in ERAS else 0
    if e < 2:
        c = Clay('#8A6242')
        c.path([(0, 0, 0), (.03, .02, height * .5), (0, 0, height)], [r * .8, r * .62, r * .7], n=12)
        c.path([(0, 0, height * .72), (.16, 0, height * .88), (.30, 0, height)], [r * .4, r * .4, r * .35], k=.05, n=8)
        c.path([(0, 0, height * .72), (-.16, 0, height * .88), (-.30, 0, height)], [r * .4, r * .4, r * .35], k=.05, n=8)
        c.push(folds((0, 0, 1), 14, .014, 2, .1))
        return c.mesh('post', mat('wood'), .016, parent, loc)
    if e >= 10:              # a stem that opens into the roof
        ob = lathe('stem', [(r * 1.7, 0), (r * 1.55, height * .03), (r * .95, height * .16), (r * .72, height * .45), (r * .80, height * .70), (r * 1.25, height * .84),
                            (r * 2.3, height * .94), (r * 3.7, height * .985), (r * 3.75, height)], mat('glaze' if upgraded else k), w, 40, .01, parent, loc)
        return ob
    ob = lathe('column', [(r * 1.6, 0), (r * 1.6, .08), (r * 1.25, .11), (r * 1.3, .16), (r, .22), (r * 1.04, height * .4), (r * .86, height - .30), (r * 1.05, height - .26), (r * .95, height - .22), (r * 1.55, height - .10), (r * 1.6, height)],
               mat('glaze' if upgraded else k), w if e < 5 else tr, 28, .004, parent, loc)
    return ob


def roof_leaf(age='stone_age', length=3.2, width=1.9, open_=0.0, curl=.35, loc=(0, 0, 0), rot_z=0.0, pitch=18, parent=None, upgraded=False, veins=7):
    """One roof petal: hinge at the origin, points along -Y and falls. open_ 0..1 lifts it
    like a flower when the player is inside. The centre's own silhouette in every age."""
    w, r, tr, fl, k, sh = _st(age)
    g = empty('roof_leaf', loc, rot_z, parent=parent)
    n, m = 40, 25
    q, s = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij')
    hw = width / 2 * (np.sin(np.pi * np.clip(q * .80 + .20, 0, 1)) ** .62 * .98 + .02)
    hw[0] = hw[1]
    X = s * hw
    a = math.radians(pitch - 85 * open_)
    bend = a + curl * 1.5 * q ** 1.7 * (1 - open_)
    ds = length / (n - 1)
    Y = -np.cumsum(np.cos(bend), 0) * ds
    Z = -np.cumsum(np.sin(bend), 0) * ds
    Z = Z - .16 * width * (s ** 2) * (1 - .5 * q) + .035 * np.exp(-(s / .07) ** 2)
    phase = (q * 1.0 - np.abs(s) * .28) * veins
    e = ERAS.index(age) if age in ERAS else 0
    amp = .035 if e < 5 else .018
    Z = Z + amp * np.abs(np.sin(phase * np.pi)) ** .6
    if e < 2:               # reed thatch
        Z = Z + .018 * noise(np.stack([X.ravel() * 22, q.ravel() * 3, q.ravel() * 0], 1), 3).reshape(X.shape)
    base = np.array(srgb(r)[:3])
    c = base * (.86 + .28 * np.abs(np.sin(phase * np.pi)).ravel()[:, None])
    rim = (np.abs(s).ravel() > .93) | (q.ravel() > .965)
    c[rim] = np.array(srgb(tr)[:3])
    ob = grid_mesh('leaf', X, Y, Z, mat('glaze' if upgraded else ('clay' if e > 1 else 'cloth')), c, g)
    sm = ob.modifiers.new('thick', 'SOLIDIFY')
    sm.thickness, sm.offset = .07, -1
    if upgraded:
        i = m // 2
        tube('seam', [(X[j, i], Y[j, i], Z[j, i] + .012) for j in range(1, n - 1, 2)], .013, mat('seam'), SEAM, 8, g)
    return g


def floor_tile(age='stone_age', size=B, loc=(0, 0, 0), parent=None, seed=0):
    """One bay of floor, laid in the way of the age."""
    w, r, tr, fl, k, sh = _st(age)
    e = ERAS.index(age) if age in ERAS else 0
    if e < 2:
        from .nature import ground
        o = ground(size, fl, kind='clay', bump=.012, parent=parent, n=24)
        o.location = loc
        return o
    n = 72
    a = np.linspace(-size / 2, size / 2, n)
    X, Y = np.meshgrid(a, a, indexing='ij')
    t = {2: .5, 3: .33, 4: .66, 5: .25, 6: .33, 7: .2, 8: .5}.get(e, 1.0)
    fx, fy = (X / t + 100) % 1, (Y / t + 100) % 1
    if e in (4, 5):          # boards
        fx = (X / (t * .6) + 100) % 1
        fy = np.full_like(fy, .5)
    gap = np.maximum(np.abs(fx - .5), np.abs(fy - .5)) * 2
    Z = -.012 * smoothstep(.93, 1.0, gap)
    idx = np.floor(X / t) * 7.3 + np.floor(Y / t) * 3.1
    v = .93 + .14 * ((np.sin(idx * 12.9 + seed) * 43758.5) % 1)
    c = np.array(srgb(fl)[:3])[None] * v.ravel()[:, None] * (1 - .35 * smoothstep(.93, 1, gap)).ravel()[:, None]
    if e in (2, 3, 7):       # a quiet accent
        m = ((np.floor(X / t) + np.floor(Y / t)) % 4 == 0).ravel()
        c[m] = c[m] * .6 + np.array(srgb(tr)[:3]) * .4
    o = grid_mesh('floor', X, Y, Z + .025, mat('wood' if e in (4, 5) else 'clay' if e < 9 else 'plastic'), c, parent)
    o.location = loc
    return o


def room(age='germ_lab', nx=3, ny=2, loc=(0, 0, 0), rot_z=0.0, parent=None, roof=None, upgraded=False, door=0):
    """Open play room for the Work camera: full walls at the back (+Y) and left (-X),
    knee-high walls towards the camera. roof 0..1 = leaves lifted, None = no roof."""
    g = empty('room', loc, rot_z, parent=parent)
    W, D = nx * B, ny * B
    for i in range(nx):
        for j in range(ny):
            floor_tile(age, B, (-W / 2 + (i + .5) * B, -D / 2 + (j + .5) * B, 0), g, i * 3 + j)
        x = -W / 2 + (i + .5) * B
        wall(age, B, opening='window' if i != door else 'door', loc=(x, D / 2, 0), parent=g, upgraded=upgraded)
        if i != door:
            wall(age, B, low=True, loc=(x, -D / 2, 0), parent=g)
        if roof is not None:
            roof_leaf(age, D * .72, B * 1.08, roof, loc=(x, D / 2 + .1, H + .18), parent=g, upgraded=upgraded, pitch=14)
    for j in range(ny):
        y = -D / 2 + (j + .5) * B
        wall(age, B, opening='window', loc=(-W / 2, y, 0), rot_z=math.pi / 2, parent=g, upgraded=upgraded)
        wall(age, B, low=True, loc=(W / 2, y, 0), rot_z=math.pi / 2, parent=g)
    return g


def shelter(loc=(0, 0, 0), rot_z=0.0, parent=None, col='#D9B98C', trim='#A6523A', w=2.6, d=2.0, h=1.9):
    """Growth step 2: a first cloth roof on bent poles."""
    g = empty('shelter', loc, rot_z, parent=parent)
    n, m = 40, 34
    q, s = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m), indexing='ij')
    X, Y = q * w / 2, s * d / 2
    Z = h - .26 * (1 - q ** 2) * (1 - .35 * s ** 2) - .30 * (s < 0) * s ** 2 + .10 * q ** 2 * s ** 2
    Z = Z + .02 * noise(np.stack([X.ravel() * 5, Y.ravel() * 1.2, X.ravel() * 0], 1), 3).reshape(X.shape)
    c = np.tile(np.array(srgb(col)[:3]), (X.size, 1))
    c[(np.abs(np.abs(s).ravel() - .86) < .035)] = np.array(srgb(trim)[:3])
    o = grid_mesh('cloth', X, Y, Z, mat('leaf'), c, g)
    o.modifiers.new('t', 'SOLIDIFY').thickness = .012
    for i, (x, y) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
        z = h - .26 * 0 - (.30 if y < 0 else 0) + .10
        tube('pole', [(x * w * .54, y * d * .56, -.05), (x * w * .50, y * d * .52, z * .5), (x * w * .495, y * d * .495, z + .10)], [.030, .024, .020], mat('wood'), '#8A6242', 10, g, 10)
    return g


# ------------------------------------------------------------------ the growing centre
def bay(age, upgraded=False, floors=1, parent=None, detail=1.0):
    """One outward-facing bay (2 m wide, front at -Y) as a merged low-cost mesh."""
    w, r, tr, fl, k, sh = _st(age)
    e = ERAS.index(age)
    fh = 2.9
    c = Clay(w)
    for f in range(floors):
        z = f * fh
        c.block((0, 0, z + fh / 2), (B * .52, 1.0, fh / 2), r=.10, k=.05)
        c.block((0, -.02, z + fh - .10), (B * .52, 1.06, .09), r=.05, k=.03, col=tr)
    for f in range(floors):
        z = f * fh
        if f == 0:
            _opening(c, sh, B * .60, 2.15, 0, d=1.4) if sh != 'oval' else c.ball((0, -1.0, 1.05), (B * .33, .7, 1.05), op='sub', k=.05)
            c.block((0, .55, 1.2), (B * .6, .45, 1.6), r=.05, k=.02, col=mix(w, '#3A2A24', .35))
        else:
            c.ball((0, -1.0, z + 1.35), (B * .28, .30, .72), op='sub', k=.04) if sh in ('oval', 'round', 'pointed') else c.block((0, -1.0, z + 1.35), (B * .30, .16, .62), r=.05, op='sub', k=.03)
    c.push(lumps(1.2, .03 if e < 4 else .010, 2))
    g = empty('bay', parent=parent)
    c.mesh('body', mat('glaze' if upgraded else k), .062 / detail, g)
    for f in range(floors):          # warm windows
        z = f * fh + (1.05 if f == 0 else 1.35)
        q = Clay('#FFD9A0')
        q.ball((0, -.78 if f else .08, z), (B * .22, .02, .5 if f else .9))
        q.mesh('light', mat('screen', strength=2.2 if e < 8 else 2.8, col='#FFCF92' if e < 8 else '#FFE9CC'), .07, g)
    return g


def ring(age, radius, arc=(0, 360), floors=1, upgraded=False, skip=(), parent=None, land=None, roof=True, detail=1.0):
    """A ring of joined bays round the first fire, with leaf roofs towards the outside.
    skip = list of (from, to) degrees left open for paths. 0 deg = +Y, clockwise."""
    g = empty(f'ring_{age}', parent=parent)
    n = max(6, round(2 * math.pi * radius / B))
    lf = roof_leaf(age, 2.9, B * 1.12, 0, pitch=20, parent=g, upgraded=upgraded)
    li = roof_leaf(age, 1.7, B * 1.0, 0, pitch=24, parent=g)
    bays = {}
    used = set()

    def put(src, x, y, z, rz):
        o = src if src.name not in used else instance(src, (0, 0, 0), parent=g)
        used.add(src.name)
        o.location, o.rotation_euler = (x, y, z), (0, 0, rz)
    for i in range(n):
        d = i * 360 / n
        if not arc[0] <= d < arc[1] + 1e-6 or any(a <= d <= e for a, e in skip):
            continue
        a = math.radians(d)
        # wings of different height: calm steps, not a stadium wall
        f = max(1, floors + int(np.round(1.25 * math.sin(a * 3 + radius) * math.cos(a * 2 - radius * .7)))) if floors > 1 else 1
        if f not in bays:
            bays[f] = bay(age, upgraded, f, g, detail)
        x, y = math.sin(a) * radius, math.cos(a) * radius
        z = land.z(x, y) - .1 if land else 0
        put(bays[f], x, y, z, math.pi - a)
        if roof:
            r_ = -.30
            put(lf, x + math.sin(a) * r_, y + math.cos(a) * r_, z + f * 2.9 + .32, math.pi - a)
            put(li, x + math.sin(a) * r_, y + math.cos(a) * r_, z + f * 2.9 + .30, 2 * math.pi - a)
    return g


def gallery(age, r0, r1, deg, width=2.6, parent=None, upgraded=False):
    """Covered walk from ring to ring, so everything is ONE building."""
    w, r, tr, fl, k, sh = _st(age)
    g = empty('gallery', rot_z=-math.radians(deg), parent=parent)
    n = max(4, int((r1 - r0) / 1.0))
    t = np.linspace(0, math.pi, 19)
    y = np.linspace(r0, r1, n * 4 + 1)
    Y, T = np.meshgrid(y, t, indexing='ij')
    rib = np.abs(np.sin((Y - r0) / (r1 - r0) * n * np.pi))
    R = width / 2 * (1.0 + .07 * (1 - rib))
    c = np.array(srgb(r)[:3])[None] * (.8 + .3 * rib.ravel())[:, None]
    c[rib.ravel() < .25] = np.array(srgb(tr)[:3])
    grid_mesh('vault', -np.cos(T) * R, Y, 1.5 + np.sin(T) * R * .85, mat('glaze' if upgraded else 'clay'), c, g)
    for s in (-1, 1):
        for i in range(n + 1):
            box('pier', (.22, .30, 1.6), mat(k), w, .05, (s * width / 2, r0 + (r1 - r0) * i / n, 0), g)
    tube('line', [(0, r0, .03), (0, r1, .03)], .06, mat('seam'), SEAM, 8, g)
    return g


def tower(age='genome_ai', floors=6, r=4.0, loc=(0, 0, 0), parent=None, twist=14, upgraded=True):
    """High building for steps 6-8: stacked petal floors round a warm core."""
    w, rf, tr, fl, k, sh = _st(age)
    g = empty('tower', loc, parent=parent)
    m = 7
    N = 126
    a = np.linspace(0, 2 * math.pi, N, endpoint=False)
    V, Fc, C = [], [], []
    prof = [(.80, 0), (.80, 2.05), (.885, 2.40), (.915, 2.62), (.900, 2.84), (.80, 2.97)]
    for f in range(floors):
        s = r * (1 - .42 * (f / max(1, floors)) ** 1.6)
        for q, z in prof:
            rr = s * q * (1 + (.065 if q > .85 else .03) * np.cos(m * (a - math.radians(twist) * f)))
            V.append(np.stack([np.cos(a) * rr, np.sin(a) * rr, np.full(N, f * 3.0 + z)], 1))
            C.append(np.tile(np.array(srgb(w if q > .85 else '#5C7F86')[:3]), (N, 1)))
    V, C = np.concatenate(V), np.concatenate(C)
    i = np.arange(len(V)).reshape(-1, N)
    j = np.roll(i, -1, 1)
    f = np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4)
    make_mesh('floors', V, f, mat('glaze' if upgraded else k), C, parent=g)
    rng = np.random.default_rng(int(r * 10) + floors)
    vv, ff = [], []
    for fl_ in range(floors):
        s = r * (1 - .42 * (fl_ / max(1, floors)) ** 1.6)
        for t in range(28):
            if rng.random() < .30:
                continue
            x = t * 2 * math.pi / 28
            rr = s * .80 * (1 + .03 * math.cos(m * (x - math.radians(twist) * fl_))) + .02
            for dx, z in ((-.075, .55), (.075, .55), (.075, 2.0), (-.075, 2.0)):
                vv.append((math.cos(x + dx) * rr, math.sin(x + dx) * rr, fl_ * 3.0 + z))
            ff.append(range(len(vv) - 4, len(vv)))
    make_mesh('windows', vv, ff, mat('screen', strength=1.5, col='#FFDCA4'), srgb('#FFE2B4'), parent=g, smooth=False)
    top = r * .58
    l0 = roof_leaf(age, top * 1.5, top * 1.15, .78, loc=(0, 0, floors * 3.0 - .1), parent=g, upgraded=upgraded)
    for q in range(1, 7):
        instance(l0, (0, 0, floors * 3.0 - .1), q * 2 * math.pi / 7, parent=g)
    return g


# growth steps of the identity doc, part 11 (radius of the outer ring in metres).
# Each ring keeps the material of its own age for ever.
GROWTH = [
    (1, 'stone_age', 5), (2, 'stone_age', 7), (3, 'first_clinics', 12), (3, 'classical_world', 17), (4, 'healing_houses', 24),
    (4, 'plague_port', 31), (5, 'anatomy_age', 39), (5, 'ether_soap', 48), (6, 'germ_lab', 58), (6, 'miracle_drugs', 69),
    (7, 'scanner_age', 82), (7, 'genome_ai', 97), (8, 'organ_foundry', 114), (8, 'nano_clinic', 132)]


def centre(step=4, parent=None, paths=(180,), seed=0, detail=.5, land=None):
    """The whole centre at growth step 1..8, drawn compact: every ring is still there.
    paths = degrees where a walkway stays open from the fire to the outside."""
    from . import machines, nature
    g = empty(f'centre_{step}', parent=parent)
    machines.fire((0, 0, 0), .7, False, 120, parent=g)
    rng = np.random.default_rng(seed)
    if step == 2:
        shelter((-2.2, 1.6, 0), .6, g)
        shelter((2.4, 1.8, 0), -.7, g, col='#C98B5E')
    floors = {'stone_age': 1, 'first_clinics': 1, 'classical_world': 1, 'healing_houses': 2, 'plague_port': 2, 'anatomy_age': 2, 'ether_soap': 3,
              'germ_lab': 3, 'miracle_drugs': 4, 'scanner_age': 5, 'genome_ai': 5, 'organ_foundry': 6, 'nano_clinic': 7}
    inner = 3.0
    for s, age, rad in GROWTH[2:]:
        if s > step:
            break
        for d in range(0, 360, 45):          # eight directions, one for each kind of care
            if min(abs((d - p + 180) % 360 - 180) for p in paths) > 20 and (inner > 4 or d % 90 == 0):
                gallery(age, inner + (1.0 if inner > 4 else 1.5), rad - 1.0, d, 2.0 + rad * .012, g, s >= 6)
        inner = rad
        gap = [(p - 130 / rad - 1, p + 130 / rad + 1) for p in paths]
        ring(age, rad, floors=floors[age], upgraded=s >= 6, skip=gap, parent=g, detail=detail, land=land)
        m = int(rad * 1.3)
        for i in range(m):       # garden between the rings
            a = rng.uniform(0, 6.28)
            q = rad - rng.uniform(2.6, 5.2)
            if any(abs((math.degrees(a) - p + 180) % 360 - 180) < 200 / rad for p in paths) or abs((math.degrees(a) + 22.5) % 45 - 22.5) < 130 / rad:
                continue
            t = rng.uniform(.8, 1.7)
            c = Clay('#6F8F56' if i % 3 else '#A3B36A')
            c.ball((0, 0, t * .8), (t * .55, t * .55, t * .5))
            c.push(lumps(2.4, .16, i))
            c.mesh('crown', mat('clay'), .13, g, (math.sin(a) * q, math.cos(a) * q, 0))
    if step >= 7:
        for i in range(9):
            a = math.radians(i * 40 + 15)
            if any(abs((math.degrees(a) - p + 180) % 360 - 180) < 14 for p in paths):
                continue
            tower('genome_ai' if i % 2 else 'organ_foundry', 9 + i % 4 * 2, 6.5, (math.sin(a) * 89, math.cos(a) * 89, 0), g)
    return g
