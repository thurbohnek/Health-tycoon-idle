# SPDX-License-Identifier: GPL-3.0-or-later
"""Things people carry. The eight ids match data/items.json; the look follows the age.

    item('remedy', 'stone_age')         one item, base centre at 0,0,0
    stack('linen', 4, 'classical_world') 1-4 in the arms, tray or basket, never a tower
Every item has ob['h'] = height to stack on.
"""
import math
import numpy as np
from .core import Clay, F, box, catmull, empty, folds, lathe, lumps, mix, noise, rot, smoothstep, srgb, tube, instance
from .materials import mat, CELADON, COPPER, LINEN, SEAM
from .lighting import AGES, ERAS

ITEMS = ('remedy', 'waste', 'tool', 'linen', 'vaccine', 'sample', 'blood', 'part')


def _tier(age):
    """0 hand-made, 1 workshop, 2 modern, 3 future."""
    i = ERAS.index(age) if age in ERAS else (0 if age == 'golden' else 14)
    return 0 if i < 5 else 1 if i < 8 else 2 if i < 11 else 3


# ------------------------------------------------------------------ vessels
def bowl(r=.09, h=.055, col='#A9623F', fill=None, loc=(0, 0, 0), parent=None, kind='clay', band=None, seed=0):
    g = empty('bowl', loc, parent=parent)
    t = r * .11
    lathe('bowl', [(r * .45, 0), (r * .5, .002), (r * .82, h * .4), (r, h * .95), (r * .985, h), (r - t, h * .96), (r * .74, h * .42), (r * .3, h * .18), (.002, h * .16)], mat(kind), col, 40, .02, g, seed=seed)
    if band:
        lathe('band', [(r * .955, h * .74), (r * 1.004, h * .90), (r * 1.0, h * .92), (r * .95, h * .76)], mat('glaze'), band, 40, 0, g, cap=False)
    if fill:
        z = h * .72
        c = Clay(fill)
        c.ball((0, 0, z - r * .25), (r * .80, r * .80, r * .32))
        c.push(lumps(3.2 / r * .3, r * .06, seed))
        c.mesh('fill', mat('clay'), r * .05, g)
    g['h'] = h
    return g


def pot(r=.14, h=.20, col='#8E4E34', loc=(0, 0, 0), parent=None, kind='clay', lid=False, band=None, seed=0, soot=False):
    """Round belly pot."""
    g = empty('pot', loc, parent=parent)
    pr = [(r * .42, 0), (r * .55, .003), (r * .9, h * .22), (r, h * .45), (r * .9, h * .70), (r * .66, h * .86), (r * .64, h * .92), (r * .74, h), (r * .70, h * 1.005), (r * .58, h * .93), (r * .60, h * .86), (r * .84, h * .66), (.002, h * .55)]
    ob = lathe('pot', pr, mat(kind), col, 48, .03, g, seed=seed)
    if soot:
        me = ob.data
        n = len(me.vertices)
        z = np.array([v.co.z for v in me.vertices]) / h
        c = np.array(srgb(col)[:3])[None] * (1 - smoothstep(.75, .0, z)[:, None] * .75)
        a = me.color_attributes['Col']
        a.data.foreach_set('color', np.concatenate([c, np.ones((n, 1))], 1).astype(F).ravel())
    if band:
        lathe('band', [(r * .985, h * .50), (r * 1.012, h * .47), (r * 1.012, h * .40), (r * .985, h * .37)], mat('glaze'), band, 48, 0, g, cap=False)
    if lid:
        lathe('lid', [(r * .72, h), (r * .74, h * 1.02), (r * .45, h * 1.09), (r * .13, h * 1.12), (r * .16, h * 1.2), (r * .02, h * 1.24)], mat(kind), mix(col, '#FFFFFF', .08), 40, .02, g)
    g['h'] = h * (1.2 if lid else 1.0)
    return g


def jug(r=.085, h=.24, col='#B4704A', loc=(0, 0, 0), parent=None, kind='clay', rot_z=0.0, band=None):
    g = empty('jug', loc, rot_z, parent=parent)
    lathe('jug', [(r * .5, 0), (r * .62, .004), (r, h * .30), (r * .92, h * .50), (r * .48, h * .76), (r * .44, h * .88), (r * .58, h), (r * .54, h), (r * .38, h * .88), (r * .3, h * .7)], mat(kind), col, 40, .025, g)
    tube('handle', [(r * .46, 0, h * .90), (r * 1.15, 0, h * .86), (r * 1.25, 0, h * .62), (r * .90, 0, h * .44)], [.010, .011, .011, .010], mat(kind), col, 10, g, 14)
    if band:
        lathe('band', [(r * .95, h * .42), (r * 1.01, h * .38), (r * 1.02, h * .32), (r * .97, h * .28)], mat('glaze'), band, 40, 0, g, cap=False)
    g['h'] = h
    return g


def basket(r=.16, h=.15, col='#B98A52', loc=(0, 0, 0), parent=None, handle=True, fill=None, seed=0):
    """Coiled basket. fill = list of hex colours for bundles inside."""
    g = empty('basket', loc, parent=parent)
    c = Clay(col)
    n = max(6, int(h / .020))
    for i in range(n):
        q = i / (n - 1)
        rr = r * (.80 + .24 * math.sin(q * 1.9))
        c.ring((0, 0, .011 + q * (h - .02)), rr, .0125, k=.004, col=mix(col, '#7A5230', .35 * (i % 3 == 1)))
    c.ball((0, 0, .012), (r * .82, r * .82, .014), k=.01)
    c.push(lambda p: F(.0028) * np.sin(np.arctan2(p[:, 1], p[:, 0]) * 46 + np.floor(p[:, 2] / .020) * 1.7))
    if handle:
        a = np.linspace(0, math.pi, 15)
        for o in (-.008, .008):
            c.path([(math.cos(t) * r * .98, o + .01 * math.sin(t * 9 + o * 200), h - .02 + math.sin(t) * h * 1.15) for t in a], .008, k=.004)
    c.mesh('basket', mat('cloth'), .0055, g)
    for i, f in enumerate(fill or []):
        a = i * 2.4 + seed
        q = r * .42 * (i > 0)
        herb_bundle(f, .16, (math.cos(a) * q, math.sin(a) * q, h * .55), g, seed + i, tilt=(18 * math.cos(a), 18 * math.sin(a)))
    g['h'] = h
    return g


def herb_bundle(col='#7E8F4E', size=.20, loc=(0, 0, 0), parent=None, seed=0, hang=False, tilt=(0, 0)):
    """Tied bunch; hang=True points down from loc."""
    from .nature import _leaf_cards
    from .core import make_mesh
    r = np.random.default_rng(seed)
    g = empty('herbs', loc, parent=parent)
    g.rotation_euler = (math.radians((180 if hang else 0) + tilt[1]), math.radians(tilt[0]), 0)
    for i in range(9):
        a, q = i * 2.4, .28 * math.sqrt(i / 9)
        e = np.array([math.cos(a) * q, math.sin(a) * q, .72 + .2 * r.random()]) * size
        tube('stem', [(e[0] * .35, e[1] * .35, 0), (e[0] * .25, e[1] * .25, size * .28), e], [.0035, .003, .002], mat('leaf'), mix(col, '#A79A5E', .4), 5, g, 6)
    C = [(math.cos(i * 2.4) * .18 * size, math.sin(i * 2.4) * .18 * size, size * (.62 + .05 * (i % 3))) for i in range(6)]
    V, f, c = _leaf_cards(C, 34, size * .24, size * .22, seed, col, mix(col, '#F0E2A0', .5), droop=-.9, squash=1.5)
    make_mesh('leaves', V, f, mat('leaf'), c, parent=g)
    t = Clay('#C98B5E')
    for i in range(3):
        t.ring((0, 0, size * (.24 + .03 * i)), size * .095, .0042, k=.003)
    t.mesh('tie', mat('cloth'), .003, g)
    g['h'] = size
    return g


def cloth_fold(size=(.26, .18, .055), col='#EFE3CC', trim=None, loc=(0, 0, 0), parent=None, seed=0, layers=3):
    """Folded linen."""
    g = empty('linen', loc, parent=parent)
    c = Clay(col)
    r = np.random.default_rng(seed)
    t = size[2] / layers
    for i in range(layers):
        c.block((r.normal(0, .004), r.normal(0, .004), t * (i + .5)), (size[0] / 2, size[1] / 2, t * .47), r=t * .45, k=.002)
    c.push(lumps(9, .006, seed))
    if trim:
        c.tint(lambda p: (np.abs(np.abs(p[:, 0]) - size[0] * .32) < .007) * 1.0, trim)
    c.mesh('linen', mat('cloth'), .005, g)
    g['h'] = size[2]
    return g


def roll(col='#EFE3CC', r=.032, w=.09, loc=(0, 0, 0), parent=None, rot_z=0.0):
    """Bandage roll lying down."""
    g = empty('bandage', loc, rot_z, parent=parent)
    c = Clay(col)
    c.limb((-w / 2 + .01, 0, r), (w / 2 - .01, 0, r), r)
    c.cut((w / 2 - .005, 0, 0), (1, 0, 0))
    c.cut((-w / 2 + .005, 0, 0), (-1, 0, 0))
    c.path([(0, -r * .4, .003), (0, -r * 1.6, .004), (0, -r * 2.8, .003)], .004, k=.004)
    c.push(lambda p: F(.0014) * np.sin(np.hypot(p[:, 1], p[:, 2] - r) * 900))
    c.mesh('roll', mat('cloth'), .0035, g)
    g['h'] = r * 2
    return g


def staff(h=1.35, col='#8A6242', loc=(0, 0, 0), parent=None, lean=(0, 0), crook=False, seed=0):
    pts = [(0, 0, 0), (.012, .008, h * .33), (-.010, 0, h * .66), (.006, -.006, h)]
    if crook:
        pts += [(.03, 0, h + .07), (.09, 0, h + .08), (.11, 0, h + .02)]
    g = empty('staff', loc, parent=parent)
    g.rotation_euler = (math.radians(lean[0]), math.radians(lean[1]), 0)
    c = Clay(col)
    c.path(pts, [.013, .015, .014, .017] + [.013] * (len(pts) - 4), n=30)
    c.push(lumps(12, .008, seed))
    c.mesh('staff', mat('wood'), .006, g)
    return g


# ------------------------------------------------------------------ the eight ids
def item(kind, age='stone_age', loc=(0, 0, 0), parent=None, dirty=False, seed=0):
    """One carry item in the style of the age. dirty dulls and greys it."""
    t = _tier(age)
    A = AGES[age]
    acc = A['accent']
    g = empty(kind, loc, parent=parent)
    H = .1
    if kind == 'remedy':
        if t == 0:
            H = bowl(.075, .055, '#A9623F', '#7E8F4E', parent=g, seed=seed)['h']
        elif t == 1:
            H = _bottle(g, .034, .13, '#8A4A2A', acc)
        elif t == 2:
            box('pack', (.12, .07, .085), mat('plastic'), LINEN, .010, parent=g)
            box('label', (.121, .071, .022), mat('plastic'), acc, .008, (0, 0, .034), g)
            H = .085
        else:
            _pod(g, '#BFE8D8', acc, .055, .10)
            H = .10
    elif kind == 'waste':
        c = Clay('#8C8576' if t < 2 else '#D8B26A')
        c.ball((0, 0, .06), (.075, .07, .062))
        c.limb((0, 0, .10), (.008, 0, .150), .022, .014, k=.03)
        c.ball((.012, 0, .165), (.030, .024, .018), k=.012)
        c.push(folds((0, 0, 1), 26, .006, seed, .3))
        c.mesh('sack', mat('cloth'), .005, g)
        tube('tie', [(.024 * math.cos(a) + .006, .024 * math.sin(a), .132) for a in np.linspace(0, 6.3, 14)], .0045, mat('cloth'), '#5B4632', 6, g)
        H = .13
    elif kind == 'tool':
        if t == 0:
            c = Clay('#5E6663')
            c.ball((0, .055, .012), (.020, .045, .006))
            c.push(lumps(40, .004, seed))
            c.mesh('blade', mat('stone'), .003, g)
            tube('grip', [(0, .02, .012), (0, -.07, .013)], [.012, .010], mat('wood'), '#8A6242', 10, g)
            tube('bind', [(.0135 * math.cos(a), .012 - a * .0009, .012 + .0135 * math.sin(a)) for a in np.linspace(0, 25, 60)], .0024, mat('cloth'), '#D9C49A', 5, g)
        else:
            box('tray', (.20, .13, .016), mat('metal'), '#C9CFCB' if t > 1 else '#C79A5A', .007, parent=g)
            for i in range(3):
                x = -.055 + i * .055
                tube('t', [(x, -.05, .022), (x, .01, .022), (x + .006 * (i - 1), .05, .024)], [.0045, .004, .002 + .003 * (i == 1)], mat('metal'), '#DDE3E0' if t < 3 else CELADON, 8, g, 8)
        H = .035
    elif kind == 'linen':
        cloth_fold(col='#EFE3CC' if t < 2 else '#F3F6F2', trim=acc, parent=g, seed=seed)
        H = .055
    elif kind == 'vaccine':
        if t < 2:
            box('stand', (.14, .055, .03), mat('wood'), '#8A5A3C', .006, parent=g)
            for i in range(3):
                _vial(g, (-.042 + i * .042, 0, .016), '#C9E3C0' if i % 2 else '#F0D9A0')
        elif t == 2:
            box('cool', (.15, .10, .085), mat('plastic'), '#EAF1F0', .016, parent=g)
            box('lid', (.156, .106, .022), mat('plastic'), acc, .009, (0, 0, .085), g)
        else:
            _pod(g, '#CFE0FF', acc, .05, .11)
        H = .105
    elif kind == 'sample':
        if t == 0:
            H = pot(.045, .07, '#C48E67', parent=g, lid=True)['h']
        else:
            box('rack', (.13, .05, .022), mat('wood' if t == 1 else 'plastic'), '#8A5A3C' if t == 1 else '#EDF1EE', .005, parent=g)
            for i, c in enumerate(('#F2C98A', '#A9D6C6', '#E7A48E')):
                _vial(g, (-.040 + i * .040, 0, .012), c, .085)
            H = .10
    elif kind == 'blood':      # donation pouch: calm berry tone, warm label
        c = Clay('#8E3A4A')
        c.block((0, 0, .022), (.055, .08, .013), r=.013)
        c.ball((0, 0, .022), (.046, .068, .024), k=.02)
        c.mesh('pouch', mat('glaze'), .004, g)
        box('label', (.062, .05, .003), mat('plastic'), LINEN, .001, (0, -.004, .0445), g)
        tube('line', [(0, .08, .02), (.01, .11, .02), (.045, .115, .012), (.06, .07, .008)], .004, mat('plastic'), '#E8D9C8', 8, g, 16)
        H = .047
    elif kind == 'part':
        if t == 0:
            box('timber', (.26, .05, .045), mat('wood'), '#A9784C', .010, parent=g, warp=.002)
            box('timber', (.24, .05, .045), mat('wood'), '#8E6238', .010, (.01, .055, 0), g, warp=.002)
            H = .045
        else:
            c = Clay({1: '#B98A4A', 2: '#B9C4C2', 3: '#8CCDB8'}[t])
            n = 10
            c.ring((0, 0, .022), .062, .020, squash=1.0)
            for i in range(n):
                a = i * 2 * math.pi / n
                c.block((math.cos(a) * .085, math.sin(a) * .085, .022), (.014, .010, .015), rot(0, 0, math.degrees(a)), .004, k=.006)
            c.limb((0, 0, .006), (0, 0, .038), .026, op='add', k=.004)
            for i in range(3):
                a = i * 2.094
                c.limb((0, 0, .022), (math.cos(a) * .06, math.sin(a) * .06, .022), .010, k=.008)
            c.mesh('gear', mat('metal' if t < 3 else 'pearl'), .004, g)
            H = .045
    else:
        raise KeyError(f'{kind}: use one of {ITEMS}')
    if dirty:
        from .core import children
        for o in children(g):
            if o.type == 'MESH':
                a = o.data.color_attributes['Col'].data
                v = np.empty(len(a) * 4, F)
                a.foreach_get('color', v)
                v = v.reshape(-1, 4)
                v[:, :3] = v[:, :3] * .45 + np.array(srgb('#8A7F6C')[:3]) * .4
                a.foreach_set('color', v.ravel())
    g['h'] = H
    return g


def _vial(g, loc, col, h=.075):
    x, y, z = loc
    lathe('vial', [(.006, 0), (.0125, .003), (.013, h * .78), (.010, h * .88), (.0105, h * .92)], mat('glass'), '#EAF4F0', 20, 0, g, (x, y, z))
    lathe('fluid', [(.004, .003), (.0112, .005), (.0112, h * .55), (.001, h * .551)], mat('glaze'), col, 20, 0, g, (x, y, z))
    lathe('cork', [(.0095, h * .86), (.0115, h * .95), (.0105, h)], mat('wood'), '#B98A5A', 16, 0, g, (x, y, z))


def _bottle(g, r, h, col, acc):
    lathe('bottle', [(r * .8, 0), (r, .004), (r, h * .58), (r * .55, h * .74), (r * .36, h * .80), (r * .36, h * .92), (r * .46, h * .94)], mat('glaze'), col, 32, 0, g)
    lathe('label', [(r * 1.01, h * .16), (r * 1.025, h * .17), (r * 1.025, h * .48), (r * 1.01, h * .49)], mat('cloth'), LINEN, 32, 0, g, cap=False)
    lathe('stripe', [(r * 1.03, h * .29), (r * 1.035, h * .30), (r * 1.035, h * .35), (r * 1.03, h * .36)], mat('cloth'), acc, 32, 0, g, cap=False)
    lathe('cork', [(r * .3, h * .90), (r * .36, h * .98), (r * .30, h)], mat('wood'), '#B98A5A', 20, 0, g)
    return h


def _pod(g, col, acc, r, h):
    c = Clay(col)
    c.ball((0, 0, h * .5), (r, r, h * .5))
    c.cut((0, 0, .006), (0, 0, -1), .01)
    c.mesh('pod', mat('soft', strength=.8), r * .08, g)
    for a in range(3):
        t = a * 2.094
        tube('rib', [(math.cos(t) * r * math.cos(b) * 1.02, math.sin(t) * r * math.cos(b) * 1.02, h * .5 + math.sin(b) * h * .5) for b in np.linspace(-1.35, 1.35, 14)], .0045, mat('glaze'), acc, 8, g)


def stack(kind, n=3, age='stone_age', loc=(0, 0, 0), parent=None, carrier='auto', rot_z=0.0):
    """1-4 items. carrier: 'arms' (small pile), 'basket', 'tray', 'auto' by age."""
    n = max(1, min(4, n))
    g = empty(f'stack_{kind}', loc, rot_z, parent=parent)
    if carrier == 'auto':
        carrier = 'arms' if n < 3 or kind in ('linen', 'part') else ('basket' if _tier(age) == 0 else 'tray')
    base = item(kind, age, parent=g)
    h = base['h']
    z0 = 0
    if carrier == 'basket':
        basket(.17, .11, parent=g, handle=True)
        z0 = .055
        P = [(-.07, -.04), (.07, -.04), (0, .07), (0, 0)]
    elif carrier == 'tray':
        t3 = _tier(age) >= 2
        box('tray', (.36, .24, .018), mat('plastic' if t3 else 'wood'), '#EDEFE6' if t3 else '#9A6B42', .008, parent=g)
        z0 = .018
        P = [(-.09, -.05), (.08, -.05), (-.03, .055), (.10, .06)]
    else:
        P = [(0, 0)] * 4
    from .core import instance as inst
    for i in range(n):
        x, y = P[i]
        z = z0 + (i * h * .97 if carrier == 'arms' else (h * .9 if carrier == 'basket' and i == 3 else 0))
        o = base if i == 0 else inst(base, (0, 0, 0), parent=g)
        o.location = (x, y, z)
        o.rotation_euler[2] = (-1) ** i * .10 * i if carrier == 'arms' else i * 1.9
    return g
