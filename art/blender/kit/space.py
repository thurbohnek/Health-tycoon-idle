# SPDX-License-Identifier: GPL-3.0-or-later
"""Planets, the seed ship, visitor ships and the star port. No faces on planets, no
wheels on an axis, no white domes on red ground."""
import math
import numpy as np
from .core import Clay, F, catmull, empty, fbm, grid_mesh, instance, lathe, lumps, make_mesh, mix, noise, rot, smoothstep, srgb, tube
from .materials import mat, SEAM, CELADON, DAWN, LINEN
from .lighting import lamp

PLANETS = {   # id: (deep, low, high, top, air)
 'earth':     ('#1F5A78', '#7E9A5E', '#C9A872', '#F2F4EE', '#A9DDF0'),
 'ring_sea':  ('#1D5F6B', '#3F9A94', '#A8D9C4', '#F3F2DE', '#A6E6DA'),
 'glass_peaks': ('#4A3F6B', '#7E78B0', '#C4C9E8', '#F6EFFA', '#C9C4F5'),
 'sky_leaves': ('#B5703A', '#E0A45A', '#F3CE92', '#FFF0CE', '#FFD9A0'),
 'glow_wood': ('#123A3A', '#1F5F52', '#4E9A72', '#BFF0C8', '#7FE0C0'),
 'ember':     ('#4A2018', '#8A4030', '#C2714A', '#F0B070', '#FFB080'),
 'firstlight': ('#3E5F66', '#7F9A7A', '#D9C79A', '#FFF4DC', '#FFE3B8'),
}


def _sphere(n=256):
    a, b = np.meshgrid(np.linspace(0, 2 * math.pi, n * 2), np.linspace(-math.pi / 2, math.pi / 2, n), indexing='ij')
    return np.cos(b) * np.cos(a), np.cos(b) * np.sin(a), np.sin(b)


def planet(kind='earth', radius=2.0, loc=(0, 0, 0), seed=0, parent=None, detail=1.0, healed=False):
    """One readable shape each: ring sea, glass peaks, sky leaves, glowing wood..."""
    deep, low, high, top, air = PLANETS[kind]
    g = empty(f'planet_{kind}', loc, parent=parent)
    X, Y, Z = _sphere(int(220 * detail))
    p = np.stack([X, Y, Z], -1).reshape(-1, 3)
    w = p + .25 * np.stack([noise(p * 2, seed + 5), noise(p * 2, seed + 6), noise(p * 2, seed + 7)], 1)
    h = fbm(w * 1.7, 6, seed, .52)
    if kind == 'ring_sea':           # circular reefs in one great ocean
        c0 = np.array([.35, -.85, .35]) / np.linalg.norm([.35, -.85, .35])
        d = np.arccos(np.clip(p @ c0, -1, 1))
        h = .20 * np.sin(d * 15 + 1.2 * noise(p * 3, 3)) * np.exp(-d * .55) - .06 + .25 * h
    elif kind == 'glass_peaks':
        h = np.abs(h) * 1.5 - .20 + .15 * np.abs(noise(p * 9, seed))
    elif kind == 'sky_leaves':
        h = .5 * np.sin(p[:, 2] * 13 + 2.2 * noise(p * np.array([1.2, 1.2, 3]), seed)) * .5 + .3 * h + .1
    elif kind == 'earth':
        h = h * 1.25 + .02
    t = smoothstep(-.02, .05, h)
    land = np.maximum(h, 0)
    c = np.array(srgb(deep)[:3]) * (1 + .8 * np.clip(h + .25, 0, .25))[:, None]
    L = np.array(srgb(low)[:3])[None] + (np.array(srgb(high)[:3]) - np.array(srgb(low)[:3])) * smoothstep(.04, .30, h)[:, None]
    c = c + (L - c) * t[:, None]
    cap = smoothstep(.40, .55, h) if kind != 'earth' else np.maximum(smoothstep(.45, .6, h), smoothstep(.80, .90, np.abs(p[:, 2]) + .10 * noise(p * 6, 2)))
    c = c + (np.array(srgb(top)[:3]) - c) * cap[:, None]
    q = p * (radius * (1 + .055 * land ** .8))[:, None]
    V = q.reshape(X.shape + (3,))
    grid_mesh('ground', V[..., 0], V[..., 1], V[..., 2], mat('glaze' if healed or kind == 'ring_sea' else 'clay', bump=.4), c, g)
    if kind in ('earth', 'firstlight', 'ring_sea', 'sky_leaves'):
        m = fbm(p * np.array([1.6, 1.6, 3.4]) + .4 * noise(p * 2.5, 9)[:, None], 6, seed + 20)
        a = smoothstep(.02, .34, m)
        idx = np.arange(len(p)).reshape(X.shape)
        f = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
        cc = np.concatenate([np.tile(np.array(srgb('#FBF5EA')[:3]), (len(p), 1)), (a * .95)[:, None]], 1)
        make_mesh('clouds', p * (radius * (1.018 + .022 * a))[:, None], f, mat('veil'), cc, parent=g)
    if kind == 'glow_wood':
        r = np.random.default_rng(seed)
        k = Clay('#BFFFD8')
        n = 0
        for v in p[r.integers(0, len(p), 900)]:
            if noise(v[None] * 3, 4)[0] > .12 and n < 170:
                k.ball(v * radius * 1.012, radius * r.uniform(.006, .014), k=1e-3)
                n += 1
        k.mesh('glow', mat('seam', col='#9AFFD0', strength=4.0), radius * .006, g)
    # thin air
    A = lathe('air', [(max(.001, math.cos(b)) * radius * 1.055, math.sin(b) * radius * 1.055) for b in np.linspace(-1.57, 1.57, 60)], _air(air), air, 96, 0, g, cap=False)
    return g


def _air(col):
    import bpy
    from .materials import Nodes, _cache
    if ('air', col) in _cache:
        return _cache[('air', col)]
    m = bpy.data.materials.new('LG_air')
    if not m.node_tree:
        m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    n = Nodes(t)
    f = n('LayerWeight', {0: .5}).outputs['Facing']
    a = n.ramp(f, [(0.0, 0.0), (.55, .10), (.82, .55), (1.0, 0.0)], 'EASE')
    x = n('MixShader', {0: a, 1: n('BsdfTransparent').outputs[0], 2: n('BsdfDiffuse', {'Color': srgb(col)}).outputs[0]})
    t.links.new(x.outputs[0], n('OutputMaterial').inputs[0])
    _cache[('air', col)] = m
    return m


def moon_ring(radius=3.4, width=.9, loc=(0, 0, 0), tilt=18, parent=None, col='#D9C7A6'):
    g = empty('dust_ring', loc, parent=parent)
    g.rotation_euler = (math.radians(tilt), math.radians(8), 0)
    a, q = np.meshgrid(np.linspace(0, 2 * math.pi, 220), np.linspace(0, 1, 40), indexing='ij')
    R = radius + width * q
    v = .5 + .5 * noise(np.stack([q.ravel() * 13, q.ravel() * 0, q.ravel() * 0], 1), 4)
    grid_mesh('dust', R * np.cos(a), R * np.sin(a), R * 0, mat('ghost', alpha=.45), np.array(srgb(col)[:3])[None] * (.5 + v)[:, None], g)
    return g


def _petal(name, L, W, open_deg, cup, m, col, tip, parent, n=54, k=27, seam=True, windows=0, seed=0, thick=.06):
    """Ship petal: hinge at origin, grows up (+Z) and outwards (-Y) as it opens."""
    g = empty(name, parent=parent)
    q, s = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, k), indexing='ij')
    hw = W * (np.sin(np.pi * np.clip(q * .885 + .11, 0, 1)) ** .70)
    a = math.radians(open_deg) * (.35 + .9 * q) - cup * (q - .25) * (1 - open_deg / 130)
    ds = L / (n - 1)
    out, up = np.cumsum(np.sin(a), 0) * ds, np.cumsum(np.cos(a), 0) * ds
    X = s * hw
    inward = hw * .42 * s ** 2
    Y = -out + inward * np.cos(a)
    Z = up + inward * np.sin(a)
    X = X * (1 - .10 * s ** 2)
    rib = .5 + .5 * np.cos((q * 9 - np.abs(s) * 2.6) * 2 * np.pi)
    c0, c1 = np.array(srgb(col)[:3]), np.array(srgb(tip)[:3])
    c = (c0 + (c1 - c0) * smoothstep(.45, 1, q).ravel()[:, None]) * (.88 + .18 * rib.ravel())[:, None]
    ob = grid_mesh('shell', X, Y, Z, m, c, g)
    sm = ob.modifiers.new('t', 'SOLIDIFY')
    sm.thickness, sm.offset = thick, 0
    if seam:
        i = k // 2
        pts = [(X[j, i], Y[j, i] - thick * .55, Z[j, i]) for j in range(2, n - 2, 2)]
        tube('seam', pts, thick * .30, mat('seam', strength=3.0), SEAM, 8, g)
    if windows:
        r = np.random.default_rng(seed)
        V, f = [], []
        for _ in range(windows):
            i, j = int(r.integers(5, n - 12)), int(r.integers(3, k - 4))
            if abs(j - k // 2) < 2:
                continue
            P = np.array([X[i, j], Y[i, j], Z[i, j]])
            u = np.array([X[i, j + 1], Y[i, j + 1], Z[i, j + 1]]) - P
            v = np.array([X[i + 1, j], Y[i + 1, j], Z[i + 1, j]]) - P
            nn = np.cross(u, v)
            nn /= np.linalg.norm(nn)
            if nn[1] > 0:
                nn = -nn
            u, v = u / np.linalg.norm(u) * W * .035, v / np.linalg.norm(v) * W * .018
            o = P + nn * thick * .56
            b = len(V)
            V += [o - u - v, o + u - v, o + u + v, o - u + v]
            f.append((b, b + 1, b + 2, b + 3))
        make_mesh('windows', V, f, mat('screen', strength=4.0, col='#FFE0B0'), srgb('#FFE0B0'), parent=g, smooth=False)
    return g


def seed_ship(open_=0.35, size=1.0, loc=(0, 0, 0), parent=None, tilt=(0, 0), detail=1.0):
    """The Living Ship: twelve petals round a daybreak heart. open_ 0 = closed seed for
    travel, 1 = open flower that is a hospital over a planet. About 5 m tall at size 1."""
    g = empty('seed_ship', loc, 0, size, parent)
    g.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), 0)
    for ring_, (n, L, W, dg, cup, col, tip, o) in enumerate((
            (6, 5.0, 1.12, 8 + 78 * open_, 1.35, '#2F6A6C', CELADON, 0),
            (6, 3.9, .95, 5 + 50 * open_, 1.35, '#8CCDB8', '#FFE9CE', 30))):
        for i in range(n):
            p = _petal('petal', L, W, dg, cup, mat('pearl'), col, tip, g, windows=46 if ring_ == 0 else 22, seed=i + ring_ * 9)
            a = math.radians(i * 60 + o)
            r0 = .52 - .14 * ring_
            p.location = (math.sin(a) * r0, -math.cos(a) * r0, 0)
            p.rotation_euler = (0, 0, a)
    c = Clay('#FFE3B8')
    c.ball((0, 0, 1.15), (.40, .40, .75))
    c.mesh('daybreak', mat('seam', col='#FFC48A', strength=5.0), .05, g)
    # root: the calyx with slow glowing roots, no engines in a row
    c = Clay('#3E5F58')
    c.ball((0, 0, -.05), (.80, .80, .46))
    c.limb((0, 0, -.2), (0, 0, -1.05), .42, .10, k=.25)
    c.push(lambda p: F(.045) * np.cos(np.arctan2(p[:, 1], p[:, 0]) * 12))
    c.mesh('calyx', mat('glaze'), .035, g)
    for i in range(7):
        a = i * 2 * math.pi / 7
        L = 1.7 + .5 * math.sin(i * 2.1)
        tube('root', [(math.cos(a) * .25, math.sin(a) * .25, -.55), (math.cos(a) * .42, math.sin(a) * .42, -1.1), (math.cos(a + .4) * .30, math.sin(a + .4) * .30, -1.2 - L * .5), (math.cos(a + .9) * .42, math.sin(a + .9) * .42, -1.1 - L)],
             [.055, .042, .028, .008], mat('soft', strength=1.4), '#FFB59A' if i % 2 else CELADON, 10, g, 26)
    lamp('POINT', (0, 0, 1.6), 260 * size * size, '#FFC48A', .5, parent=g)
    return g


def visitor_ship(kind='kettle', loc=(0, 0, 0), size=1.0, parent=None, rot_z=0.0):
    """Small ships shaped like their people: 'kettle' (Mirrimi), 'lantern' (Veluun),
    'gate' (Karrok), 'crescent' (Duskan)."""
    g = empty(f'ship_{kind}', loc, rot_z, size, parent)
    if kind == 'kettle':
        c = Clay('#F2A97E')
        c.ball((0, 0, .42), (.52, .52, .40))
        c.path([(.44, 0, .36), (.72, 0, .48), (.80, 0, .74)], [.11, .075, .055], k=.08, n=10)
        c.ball((0, 0, .80), (.24, .24, .08), k=.05)
        c.ball((0, 0, .92), .06, k=.03)
        c.mesh('body', mat('glaze'), .018, g)
        tube('handle', [(-.42, 0, .62), (-.70, 0, .86), (-.52, 0, 1.12), (-.12, 0, .98)], .035, mat('glaze'), '#B5653F', 12, g, 20)
        for i in range(6):
            a = -.9 - i * .30
            k = Clay('#FFE0B0')
            k.ball((math.cos(a) * .50, math.sin(a) * .50, .46), .055)
            k.mesh('port', mat('screen', strength=3.0, col='#FFE0B0'), .012, g)
        for i in range(3):
            a = i * 2.094
            tube('leg', [(math.cos(a) * .25, math.sin(a) * .25, .14), (math.cos(a) * .36, math.sin(a) * .36, 0)], [.03, .045], mat('glaze'), '#B5653F', 10, g)
    elif kind == 'lantern':
        from .aliens import alien
        n = 40
        lathe('hull', [(.06, 0), (.30, .12), (.52, .42), (.58, .75), (.46, 1.10), (.20, 1.32), (.05, 1.38)], mat('soft', strength=1.0), '#F0A046', 64, .02, g)
        for i in range(10):
            a = i * .6283
            tube('rib', [(math.cos(a) * r, math.sin(a) * r, z) for r, z in ((.07, 0), (.31, .12), (.535, .42), (.595, .75), (.475, 1.10), (.21, 1.33))], .012, mat('glaze'), '#B5486A', 8, g, 20)
        tube('string', [(0, 0, 0), (.06, 0, -.5), (-.05, 0, -1.0), (.02, 0, -1.5)], .010, mat('cloth'), '#F3D9A8', 8, g, 24)
    elif kind == 'gate':
        a = np.linspace(-.15, math.pi + .15, 20)
        c = Clay('#8A4030')
        c.path([(math.cos(t) * .8, 0, math.sin(t) * .9 + .2) for t in a], [.16 + .05 * math.sin(i * 1.7) for i in range(20)], k=.05)
        c.push(lumps(4, .05, 3))
        c.mesh('arch', mat('stone'), .022, g)
        k = Clay('#F08A3C')
        k.ball((0, 0, .75), (.55, .03, .66))
        k.mesh('glow', mat('soft', strength=.35), .03, g)
    elif kind == 'crescent':
        a = np.linspace(-1.15, 1.15, 22)
        c = Clay('#2B2B30')
        c.path([(math.cos(t) * .9 - .5, 0, math.sin(t) * .9 + .9) for t in a], [.03 + .19 * math.cos(t * 1.25) for t in a], k=.03)
        c.tint(lambda p: smoothstep(.27, .37, p[:, 0]), '#F1E2C6')
        c.mesh('hull', mat('pearl'), .018, g)
    else:
        raise KeyError(kind)
    lamp('POINT', (0, -.1, .7), 6 * size * size, '#FFC890', .3, parent=g)
    return g


def star_port(loc=(0, 0, 0), size=1.0, parent=None, ships=('kettle', 'lantern', 'gate')):
    """Crown of six long leaves high above the centre, each one a berth."""
    g = empty('star_port', loc, 0, size, parent)
    c = Clay('#CFE0DA')
    c.limb((0, 0, 0), (0, 0, 2.6), .75, .42, k=.3)
    c.limb((0, 0, 2.4), (0, 0, 3.2), .42, 1.0, k=.4)
    c.push(lambda p: F(.05) * np.cos(np.arctan2(p[:, 1], p[:, 0]) * 6 + p[:, 2] * .8))
    c.mesh('stem', mat('pearl'), .05, g)
    for i in range(6):
        dg, cup, L = 72, .25, 5.2
        p = _petal('berth', L, 1.15, dg, cup, mat('glaze'), '#4F8F8A', '#CFEBDD', g, windows=26, seed=i)
        a = i * math.pi / 3
        p.location = (math.sin(a) * .5, -math.cos(a) * .5, 2.9)
        p.rotation_euler = (0, 0, a)
        if i < len(ships) and ships[i]:        # rest the ship on the leaf itself
            q = np.linspace(0, .78, 60)
            t = math.radians(dg) * (.35 + .9 * q) - cup * (q - .25) * (1 - dg / 130)
            o_, u_ = np.trapezoid(np.sin(t), q) * L, np.trapezoid(np.cos(t), q) * L
            visitor_ship(ships[i], (math.sin(a) * (.5 + o_), -math.cos(a) * (.5 + o_), 2.9 + u_ + (.55 if ships[i] == 'lantern' else .10)), .95, g, a)
    lamp('POINT', (0, 0, 4.2), 90 * size * size, '#FFC8A0', .5, parent=g)
    return g
