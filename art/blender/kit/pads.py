# SPDX-License-Identifier: GPL-3.0-or-later
"""Upgrade place: Sprout Stone, Lifeline and linen tag (identity doc part 8).
Never a square or round price pad."""
import math
import bpy
import numpy as np
from .core import Clay, F, catmull, empty, folds, grid_mesh, link, lumps, make_mesh, mix, noise, rot, smoothstep, srgb, tube
from .materials import mat, SEAM, DAWN, CELADON, LINEN, INK
from .lighting import AGES

STATES = ('ready', 'poor', 'locked', 'bottleneck', 'done')


LEAF = (1.12, .33, .105)       # length, half width, thickness of one stone leaf


def _hw(q):
    """Leaf outline: half width at 0..1 along the leaf, pointed at the tip."""
    q = np.clip(q, 0, 1)
    return LEAF[1] * (np.maximum(np.sin(np.pi * q ** .82), 0) ** .72) * (1 - .10 * q)


def _leaf(c, side, lift, col=None):
    """Half of the stone: a leaf from the stem (0,-.52) outwards, tilted by lift."""
    R = rot(0, 0, -side * 33) @ rot(lift * .55, -side * lift * .6, 0)
    R = R.astype(F)
    o = np.array([side * .035, -.50, .03], F)
    L, W, T = LEAF

    def fn(p):
        q = (p - o) @ R
        s = q[:, 1] / F(L)
        hw = _hw(s) + F(.012)
        d = (np.abs(q[:, 0]) - hw) * F(.80)
        d = np.maximum(d, np.maximum(-q[:, 1], q[:, 1] - F(L)))
        crown = F(T) * (.62 + .38 * (1 - np.clip(np.abs(q[:, 0]) / hw, 0, 1) ** 2)) * (1 - .25 * np.clip(s, 0, 1))
        dz = np.maximum(q[:, 2] - crown, -q[:, 2] - F(.12))
        r = F(.030)
        a, b = np.maximum(d + r, 0), np.maximum(dz + r, 0)
        return np.sqrt(a * a + b * b) + np.minimum(np.maximum(d, dz) + r, 0) - r
    e = np.array([.95, 1.15, .75])
    c.field(fn, (-e[0], -.62, -.10), (e[0], .72, .62), k=.02, col=col)
    return R, o


def sprout_stone(state='ready', paid=0.0, level=2, levels=5, loc=(0, 0, 0), rot_z=0.0, parent=None, age='stone_age'):
    """Two-leaf standing stone, about 1.6 x 1.2 m, stem towards the player (-Y).
    paid 0..1 fills the left leaf vein; level/levels = lit notches on the right leaf.
    Socket child 'out' is where the Lifeline leaves the stone."""
    if state not in STATES:
        raise KeyError(f'{state}: use one of {STATES}')
    g = empty('sprout_stone', loc, rot_z, parent=parent)
    if state == 'done':        # the stone has turned into a small plant
        from .nature import _leaf_cards
        for i in range(5):
            a = i * 1.256
            t = (math.cos(a) * .10, math.sin(a) * .10, .16 + .03 * (i % 2))
            tube('stem', [(0, 0, 0), (t[0] * .4, t[1] * .4, .09), t], [.008, .006, .003], mat('leaf'), '#6E8F5A', 6, g, 8)
            V = np.array([(0, 0, 0), (.028, .04, .006), (0, .10, .0), (-.028, .04, .006)]) @ rot(12, 0, math.degrees(a) - 90).T + t
            make_mesh('leaf', V, np.array([[0, 1, 2, 3]]), mat('leaf'), srgb(CELADON if i % 2 else '#8FAF6A'), parent=g)
        return g
    base = mix(AGES[age]['main'], '#B9AC9C', .55)
    lift = {'ready': 9, 'poor': 0, 'locked': 24, 'bottleneck': 4}[state]
    veins = []
    c = Clay(base)
    for s in (-1, 1):
        R, o = _leaf(c, s, lift, col=mix(base, '#FFFFFF', .05) if s < 0 else base)
        veins.append((R, o))
    c.ball((0, -.50, .03), (.085, .12, .055), k=.05)
    c.cut((0, 0, 0), (0, 0, -1), .01)
    def vein(i, q0, q1, dz=.0, n=16):
        R, o = veins[i]
        return [o + R @ np.array([0, LEAF[0] * q, LEAF[2] * (1 - .25 * q) + dz]) for q in np.linspace(q0, q1, n)]
    c.path(vein(0, .06, .90), .020, op='sub', k=.012)
    notch = []
    R, o = veins[1]
    for i in range(levels):
        q = .20 + .56 * i / max(1, levels - 1)
        p = vein(1, q, q + .001, 0, 2)[0]
        d = R @ np.array([float(_hw(q)) * .46, 0, -.012])
        notch.append((p - d * .9, p + d * .9))
        c.path([p - d, p + (0, 0, .004), p + d], .018, op='sub', k=.010)
    c.push(lumps(4, .010, 3))
    c.mesh('stone', mat('stone'), .011, g)
    dark = '#3B2F2A'
    if paid > 0:
        tube('paid', vein(0, .07, .07 + .82 * min(1, paid), -.004), .013, mat('seam'), SEAM, 8, g, 30)
    if paid < 1:
        tube('groove', vein(0, .07 + .82 * paid, .89, -.012), .009, mat('clay'), dark if state != 'ready' else '#C48E70', 8, g, 30)
    for i, (a, b) in enumerate(notch):
        on = i < level
        tube('notch', [a - (0, 0, .004), (a + b) / 2 - (0, 0, .003), b - (0, 0, .004)], .010 if on else .007, mat('glaze') if on else mat('clay'), CELADON if on else dark, 8, g)
    if state == 'locked':
        for y in (-.02, .12):
            r = []
            for t in np.linspace(0, 2 * math.pi, 26):
                r.append((math.cos(t) * .50, y + .03 * math.sin(t), .19 + math.sin(t) * .20))
            tube('cord', [p for p in r if p[2] > .0], .016, mat('cloth'), '#C9A873', 8, g)
        k = Clay('#C9A873')
        k.ball((0, .04, .39), .045)
        k.path([(0, .04, .39), (.13, -.02, .43), (.05, -.07, .36), (0, .03, .38)], .012, n=14, k=.01)
        k.path([(0, .04, .39), (-.13, -.02, .43), (-.05, -.07, .36), (0, .03, .38)], .012, n=14, k=.01)
        k.mesh('knot', mat('cloth'), .006, g)
    if state == 'bottleneck':
        for i in range(3):
            q = 1.05 + i * .24
            a = np.linspace(-.9, .9, 26) - math.pi / 2
            tube('wave', [(math.cos(t) * q, math.sin(t) * q + .15, .012) for t in a], [.004 + .022 * math.sin(math.pi * j / 25) for j in range(26)], mat('clay'), '#A8243C', 8, g)
    e = empty('out', (0, .52, .06), parent=g)
    return g


def lifeline(pts, paid=1.0, land=None, width=.045, parent=None, height=.012, col='#FF9C7C'):
    """Groove in the ground from the stone (first point) to the part (last). The lit
    length is the share that is paid. pts = [(x,y)|(x,y,z)...]."""
    g = empty('lifeline', parent=parent)
    P = np.array([(p[0], p[1], p[2] if len(p) > 2 else (land.z(p[0], p[1]) if land else 0)) for p in pts], float)
    n = max(24, len(P) * 14)
    C = catmull(P, np.linspace(0, len(P) - 1, n))
    if land is not None and all(len(p) == 2 for p in pts):
        C[:, 2] = land.height(C[:, 0], C[:, 1])
    T = np.gradient(C, axis=0)
    N = np.stack([-T[:, 1], T[:, 0], np.zeros(n)], 1)
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    w = width * (1 + .18 * noise(C * 3, 2))
    def strip(a, b, k, z, m, c, name):
        s = slice(a, b)
        prof = [(-1, 0), (-.72, 1), (-.38, .55), (.38, .55), (.72, 1), (1, 0)] if name == 'groove' else [(-1, 0), (0, 1), (1, 0)]
        X = np.stack([C[s] + N[s] * (w[s] * k * o)[:, None] + np.array([0, 0, z * h + (.002 if name == 'groove' else .004)]) for o, h in prof], 1)
        return grid_mesh(name, X[..., 0], X[..., 1], X[..., 2], m, srgb(c), g)
    strip(0, n, 1.5, height, mat('clay'), '#A07458', 'groove')
    m = int(n * min(1, max(0, paid)))
    if m > 1:
        strip(0, m, .62, height * .9, mat('seam', col=col), col, 'light')
    return g


def tag(text='2.9K', sub=None, loc=(0, 0, 1), rot_z=0.0, tilt=0.0, size=.30, parent=None, font=None, icon='coin'):
    """Linen tag that stands at the OBJECT, never on the stone. font = path to a .ttf
    (Atkinson Hyperlegible Next); without it Blender's own font is used for previews."""
    g = empty('tag', loc, rot_z, parent=parent)
    g.rotation_euler = (math.radians(tilt), 0, rot_z)
    w = size * (2.3 if not sub else 3.3)
    c = Clay(LINEN)
    c.block((0, 0, 0), (w / 2, .012, size / 2), r=.012)
    c.cut((w / 2 - size * .16, 0, size / 2 - size * .0), (1, 0, 1), .003)
    c.push(lambda p: F(.012) * noise(p * F(4.5), 3) * (np.abs(p[:, 1]) < .03))
    c.mesh('linen', mat('cloth'), size * .024, g)
    f = Clay('#EAD9BC')
    f.block((w / 2 - size * .10, -.016, size / 2 - size * .10), (size * .11, .006, size * .11), rot(0, 45, 0), .004)
    f.cut((w / 2 - size * .16, 0, size / 2), (1, 0, 1), .003)
    f.mesh('fold', mat('cloth'), size * .016, g)
    x0 = -w / 2 + size * .16
    if icon == 'coin':          # copper coin with a sprout
        k = Clay('#9A4B2C')
        cx = x0 + size * .27
        k.ball((cx, -.014, 0), (size * .27, .014, size * .27))
        for s in (-1, 1):
            k.ball((cx + s * size * .075, -.026, size * .05), (size * .085, .007, size * .045), rot(0, s * 32, 0), k=.004, col='#F0C8A6')
        k.limb((cx, -.026, -size * .13), (cx, -.026, size * .02), size * .016, k=.004, col='#F0C8A6')
        k.mesh('coin', mat('metal', rough=.45), size * .016, g)
        x0 += size * .66
    def txt(s, h, z):
        cu = bpy.data.curves.new('txt', 'FONT')
        cu.body, cu.size, cu.extrude, cu.align_y = s, h, .003, 'CENTER'
        if font:
            cu.font = bpy.data.fonts.load(font)
        cu.materials.append(mat('plastic', col=INK, rough=.8))
        o = link(bpy.data.objects.new('text', cu), g)
        o.location, o.rotation_euler = (x0, -.020, z), (math.pi / 2, 0, 0)
    txt(text, size * (.62 if not sub else .40), size * (.0 if not sub else .19))
    if sub:
        txt(sub, size * .24, -size * .22)
    return g
