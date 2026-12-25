# SPDX-License-Identifier: GPL-3.0-or-later
"""Stations and machines. Each returns a root; moving parts are named children so the
game can animate them ('spin', 'slide', 'glow' ...). upgraded=True fires the matt clay
to glaze and lights the Lifeline seam. All face -Y, base centre at 0,0,0."""
import math
import numpy as np
from .core import Clay, F, box, empty, fbm, folds, lathe, lumps, make_mesh, merge, mix, noise, rot, smoothstep, srgb, tube, instance
from .materials import mat, CELADON, SEAM, LINEN, COPPER, DAWN, INK
from .lighting import AGES, lamp
from . import items


# ------------------------------------------------------------------ age 1
def flames(size=.45, seed=0, parent=None, loc=(0, 0, 0), strength=7.0, name='flames'):
    """Sculpted flame tongues, bright heart, soft edges."""
    r = np.random.default_rng(seed)
    g = empty(name, loc, parent=parent)
    for layer, (n, sc, st) in enumerate(((7, 1.0, strength * .75), (5, .62, strength * 1.5))):
        c = Clay('#000000')
        c.ball((0, 0, size * .13), (size * .24 * sc, size * .24 * sc, size * .15))
        for i in range(n):
            a = i * 2.4 + layer
            q = size * .17 * sc * math.sqrt((i + .3) / n)
            h = size * sc * (1.10 - .72 * (i / n)) * r.uniform(.78, 1.12)
            x, y = math.cos(a) * q, math.sin(a) * q
            tw = r.uniform(-.12, .12, 4) * size
            c.path([(x, y, size * .08), (x * 1.15 + tw[0], y * 1.15 + tw[1], h * .45), (x * .75 + tw[2], y * .75 + tw[3], h * .78), (x * .9 - tw[0], y * .9 - tw[1], h * 1.05)],
                   [size * .098 * sc, size * .074 * sc, size * .034 * sc, size * .004], k=size * .045, n=14)
        c.tint(lambda p: np.ones(len(p), F), lambda p: np.repeat(np.clip(p[:, 2] / F(size * sc * 1.05), 0, 1)[:, None], 3, 1))
        c.mesh('flame', mat('flame', strength=st), size * .014, g)
    sp = []
    for i in range(14):      # a few lazy sparks
        z = size * r.uniform(.8, 2.4)
        k = Clay('#FFB04A')
        k.ball((r.normal(0, .10 + z * .10), r.normal(0, .10 + z * .06), z), r.uniform(.0022, .0045))
        sp.append(k.mesh('spark', mat('seam', col='#FFA24A', strength=14.0), .0016, g))
    merge(sp, 'sparks')
    return g


def fire(loc=(0, 0, 0), size=.45, with_pot=True, light_power=38, seed=0, parent=None, stones='#8F8378', smoke=False):
    """The first fire. It stays in the middle of the centre in every age."""
    g = empty('fire', loc, parent=parent)
    r = np.random.default_rng(seed)
    R = size * .78
    from .nature import rock
    n = 11
    st = []
    for i in range(n):
        a = i * 2 * math.pi / n + r.uniform(-.08, .08)
        s = size * r.uniform(.34, .46)
        o = rock((s, s * .72, s * r.uniform(.62, .85)), seed + i, mix(stones, '#6A5F58', float(r.uniform(0, .5))), (math.cos(a) * R, math.sin(a) * R, -.02), parent=g, rough=.7, voxel=s / 22)
        o.rotation_euler[2] = a + 1.57
        st.append(o)
    merge(st, 'stones')
    c = Clay('#3A2E28')
    c.ball((0, 0, 0), (R * .95, R * .95, size * .10))
    c.push(lumps(14, .03, seed))
    c.mesh('embers', mat('ember'), .012, g)
    lg = []
    for i in range(6):
        a = i * 1.05 + .3
        o = (math.cos(a), math.sin(a))
        c = Clay('#5E4030')
        c.limb((o[0] * R * 1.02, o[1] * R * 1.02, size * .10), (o[0] * R * .08, o[1] * R * .08, size * (.26 + .05 * (i % 2))), size * .070, size * .055)
        c.push(folds((o[0], o[1], -.2), 22, .010, i, .15))
        c.tint(lambda p: smoothstep(R * .75, R * .45, np.hypot(p[:, 0], p[:, 1])), '#1B1412')
        lg.append(c.mesh('log', mat('wood'), .008, g))
    merge(lg, 'logs')
    flames(size * 1.15, seed, g, (0, 0, size * .16))
    if with_pot:
        for i in range(3):
            a = i * 2.094 + .5
            tube('leg', [(math.cos(a) * R * 1.25, math.sin(a) * R * 1.25, 0), (math.cos(a) * -.03, math.sin(a) * -.03, size * 2.75)], [.017, .013], mat('wood'), '#7E5B40', 10, g, 8)
        tube('cord', [(0, 0, size * 2.65), (0, 0, size * 2.05)], .006, mat('cloth'), '#C9A873', 6, g)
        p = items.pot(size * .34, size * .50, '#7B4632', (0, 0, size * 1.42), g, soot=True, band=CELADON, seed=seed)
        p.name = 'pot'
        tube('bail', [(math.cos(a) * size * .25, 0, size * 1.88 + math.sin(a) * size * .19) for a in np.linspace(0, math.pi, 12)], .006, mat('wood'), '#5B4030', 6, g)
    lamp('POINT', (0, 0, size * .75), light_power, '#FF9A4E', size * .28, parent=g)
    return g


def mat_bed(loc=(0, 0, 0), rot_z=0.0, size=(.95, 1.9), col='#C9A66B', trim='#A6523A', pillow='#D9C7A6', parent=None, blanket=None):
    """Woven sleeping mat, head at +Y."""
    g = empty('mat', loc, rot_z, parent=parent)
    n, m = 130, 200
    X, Y = np.meshgrid(np.linspace(-size[0] / 2, size[0] / 2, n), np.linspace(-size[1] / 2, size[1] / 2, m), indexing='ij')
    x, y = X.ravel(), Y.ravel()
    e = np.maximum(np.abs(x) / (size[0] / 2), np.abs(y) / (size[1] / 2))
    over = np.sign(np.sin(x * 105) * np.sin(y * 105))
    z = .016 + .0035 * over * np.abs(np.sin(x * 105) * np.sin(y * 105)) ** .5 + .008 * noise(np.stack([x * 2.2, y * 2.2, x * 0], 1), 4) - .016 * smoothstep(.985, 1.0, e)
    x2 = x + .012 * noise(np.stack([y * 3, y * 0, x * 0], 1), 1) * (np.abs(x) > size[0] * .4)
    c = np.array(srgb(col)[:3])[None] * (1 + .10 * over)[:, None]
    q = np.array(srgb(trim)[:3])
    band = np.maximum((np.abs(np.abs(y) - size[1] * .40) < .028), (np.abs(np.abs(y) - size[1] * .345) < .010))
    c = np.where(band[:, None], q * (1 + .12 * over)[:, None], c)
    i = np.arange(n * m).reshape(n, m)
    f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    make_mesh('weave', np.stack([x2, y, z], 1), f, mat('cloth'), c, parent=g)
    r = np.random.default_rng(3)
    from .nature import _blades
    k = 90
    for s in (-1, 1):
        root = np.stack([np.linspace(-size[0] / 2, size[0] / 2, k), np.full(k, s * (size[1] / 2 - .01)), np.full(k, .012)], 1)
        d = np.stack([r.normal(0, .2, k), np.full(k, s * 1.0)], 1)
        V, ff = _blades(root, np.full(k, .055), np.full(k, .0035), np.full(k, .9), d, np.full(k, .1), 3)
        V[:, 2] = np.clip(V[:, 2] * .15 + .006, .004, None)
        make_mesh('fringe', V, ff, mat('cloth'), srgb(col), parent=g)
    if pillow:
        c = Clay(pillow)
        c.block((0, size[1] * .39, .055), (size[0] * .30, .105, .035), r=.034)
        c.ball((0, size[1] * .39, .06), (size[0] * .27, .10, .055), k=.03)
        c.push(folds((1, 0, 0), 14, .010, 2, .3))
        c.mesh('pillow', mat('cloth'), .009, g)
    if blanket:
        c = Clay(blanket)
        c.block((0, -size[1] * .17, .11), (size[0] * .40, size[1] * .27, .09), r=.08)
        c.cut((0, 0, .012), (0, 0, -1))
        c.push(folds((.3, 1, 0), 7, .035, 5, .25))
        c.mesh('blanket', mat('cloth'), .012, g)
    g['bed_z'] = .02
    return g


def bed(age='germ_lab', loc=(0, 0, 0), rot_z=0.0, parent=None, upgraded=False, blanket=None):
    """Raised bed by age, head at +Y. lie pose at z = g['bed_z']."""
    A = AGES[age]
    t = items._tier(age)
    if age in ('stone_age', 'golden'):
        return mat_bed(loc, rot_z, trim=A['accent'], parent=parent, blanket=blanket)
    g = empty('bed', loc, rot_z, parent=parent)
    fin = mat('glaze' if upgraded else 'clay')
    z = .42
    if t == 3:
        c = Clay(A['main'])
        c.ball((0, 0, .27), (.58, 1.14, .24))
        c.ball((0, 0, .60), (.53, 1.08, .28), op='sub', k=.04)
        c.limb((0, 0, 0), (0, 0, .2), .26, .15, k=.10)
        c.cut((0, 0, .004), (0, 0, -1))
        c.mesh('cradle', mat('pearl' if upgraded else 'clay'), .018, g)
        z = .41
    elif t == 2:
        c = Clay('#E6E9E2')
        c.block((0, 0, .30), (.42, .98, .035), r=.03)
        c.limb((0, .35, .05), (0, .35, .28), .09, .07, k=.05)
        c.block((0, .1, .07), (.26, .62, .035), r=.03, k=.05)
        for y in (.96, -.96):
            c.block((0, y, .52), (.43, .03, .22), r=.03, k=.02)
            c.block((0, y, .50), (.30, .08, .09), r=.03, op='sub', k=.02)
        c.mesh('frame', fin if upgraded else mat('plastic'), .012, g)
        for x in (-.24, .24):
            for y in (-.5, .7):
                lathe('wheel', [(.012, -.02), (.045, -.018), (.05, 0), (.045, .018), (.012, .02)], mat('plastic'), '#4B5560', 20, 0, g, (x, y, .05)).rotation_euler = (0, 1.5708, 0)
    else:
        for x in (-.42, .42):
            for y in (-.95, .95):
                lathe('post', [(.030, 0), (.034, .02), (.026, .10), (.034, .30), (.028, .52), (.040, .60), (.020, .66)], mat('wood' if t == 0 else 'metal'), A['main'] if t == 0 else '#B98A4A', 20, .01, g, (x, y, 0))
            box('rail', (.045, 1.9, .09), mat('wood' if t == 0 else 'metal'), A['main'] if t == 0 else '#B98A4A', .012, (x, 0, .24), g)
        for y in (-.95, .95):
            box('end', (.84, .04, .22), mat('wood' if t == 0 else 'metal'), A['main'] if t == 0 else '#B98A4A', .015, (0, y, .32), g)
    c = Clay('#F1EADB')
    c.block((0, 0, z - .03), (.385, .90, .06), r=.05) if t < 3 else c.ball((0, 0, z - .02), (.36, .86, .07))
    c.push(lumps(5, .010, 1))
    c.mesh('mattress', mat('cloth'), .013, g)
    c = Clay('#FBF6EA')
    c.ball((0, .72, z + .055), (.27, .14, .065))
    c.push(folds((1, .2, 0), 12, .010, 2, .3))
    c.mesh('pillow', mat('cloth'), .010, g)
    if blanket:
        c = Clay(blanket)
        c.block((0, -.32, z + .01), (.42, .60, .07), r=.06)
        c.push(folds((.2, 1, .1), 6, .022, 5, .25))
        c.tint(lambda p: (p[:, 1] > .20) * 1.0, LINEN)
        c.mesh('blanket', mat('cloth'), .013, g)
    if upgraded:
        if t == 3:
            tube('seam', [(math.cos(a) * .575, math.sin(a) * 1.13, .30) for a in np.linspace(0, 2 * math.pi, 60)], .010, mat('seam'), SEAM, 8, g)
        else:
            for x in (-1, 1):
                tube('seam', [(x * .445, y, z - .09) for y in np.linspace(-.8, .8, 12)], .008, mat('seam'), SEAM, 8, g)
    g['bed_z'] = z + .04
    return g


# ------------------------------------------------------------------ machines
def _skeleton_plate(g, w=.62, h=.86, strength=2.2, col='#BFF0E0'):
    """Friendly glowing X-ray image: ribs, spine, arm bones. Drawn, not scary."""
    back = box('plate', (w, .035, h), mat('plastic', rough=.25), '#0E2A2E', .012, (0, 0, 0), g)
    c = Clay('#FFFFFF')
    zc = h * .56
    for i in range(9):      # spine
        c.ball((0, 0, h * .22 + i * h * .062), (.020, .006, .016), k=.004)
    for i in range(6):      # ribs
        z = zc + .16 - i * .052
        q = .13 + .035 * math.sin((i + .6) * .55)
        for s in (-1, 1):
            c.path([(s * .015, 0, z + .012), (s * q * .75, 0, z + .022), (s * q, 0, z - .030), (s * q * .62, 0, z - .062)], [.0065, .0075, .007, .004], k=.003, n=10)
    for s in (-1, 1):
        c.path([(s * .02, 0, zc + .205), (s * .10, 0, zc + .225), (s * .19, 0, zc + .20)], .009, k=.004, n=8)
        c.path([(s * .205, 0, zc + .18), (s * .225, 0, zc + .02), (s * .235, 0, zc - .13)], [.016, .010, .014], k=.004, n=8)
        c.ball((s * .062, 0, h * .20), (.062, .006, .040), k=.02)
    c.ball((0, 0, zc + .335), (.075, .006, .085), k=.004)
    c.ball((0, 0, zc + .262), (.040, .006, .022), k=.02)
    for s in (-1, 1):
        c.ball((s * .027, -.004, zc + .335), (.013, .012, .009), op='sub', k=.003)
    c.mesh('glow_bones', mat('screen', strength=strength, col=col), .0045, g, (0, -.020, 0))
    return back


def xray(age='germ_lab', loc=(0, 0, 0), rot_z=0.0, parent=None, upgraded=False, level=1):
    """Early X-ray corner: a glass tube on a stand sends light through the patient to a
    plate. level 1 hand-cranked coil, 2 motor + shield, 3 slim modern arm.
    Patient stands at (0, 0); plate behind at y=+.45; tube in front at y=-1.1.
    Historical form should be checked before game use."""
    g = empty('xray', loc, rot_z, parent=parent)
    A = AGES[age]
    wood = '#7A4E34'
    # plate frame
    p = empty('plate', (0, .45, .74), parent=g)
    _skeleton_plate(p)
    for x in (-.36, .36):
        if level < 3:
            lathe('post', [(.05, 0), (.055, .02), (.028, .06), (.026, .7), (.032, .74), (.026, .78), (.024, 1.62), (.036, 1.66), (.018, 1.72)], mat('wood'), wood, 24, 0, g, (x, .47, 0))
        else:
            box('post', (.06, .06, 1.7), mat('glaze' if upgraded else 'plastic'), '#E3E8E4', .02, (x, .47, 0), g)
    box('foot', (.95, .42, .055), mat('wood' if level < 3 else 'plastic'), wood if level < 3 else '#D5DDD8', .015, (0, .45, 0), g)
    # tube on its stand, slides up/down
    lathe('column', [(.16, 0), (.17, .03), (.10, .06), (.035, .10), (.030, 1.72), (.045, 1.75), (.02, 1.80)], mat('metal' if level < 3 else 'plastic'), '#B98A4A' if level < 3 else '#E3E8E4', 32, 0, g, (.42, -1.15, 0))
    s = empty('slide', (.42, -1.15, 1.18), parent=g)
    lathe('clamp', [(.05, -.06), (.065, -.05), (.065, .05), (.05, .06)], mat('metal'), '#C79A5A', 24, 0, s)
    tube('arm', [(0, 0, 0), (-.18, .0, .0), (-.42, .0, .0)], [.020, .018, .016], mat('metal'), '#C79A5A', 12, s)
    k = empty('tube', (-.42, .02, 0), parent=s)
    c = Clay('#D9F2E4')
    c.ball((0, 0, 0), (.13, .12, .12))
    c.limb((-.10, 0, 0), (-.28, 0, 0), .040, .030, k=.05)
    c.limb((.10, 0, 0), (.22, 0, .03), .036, .028, k=.05)
    c.mesh('bulb', mat('glass'), .008, k)
    c = Clay('#C8FFE0')
    c.ball((0, .0, 0), (.062, .055, .055))
    c.mesh('glow', mat('screen', strength=3.0, col='#BFFFD8'), .008, k)
    for x, z in ((-.29, 0), (.235, .033)):
        lathe('cap', [(.012, -.03), (.034, -.026), (.036, .02), (.012, .03)], mat('metal'), '#C79A5A', 20, 0, k, (x, 0, z)).rotation_euler = (0, 1.5708, 0)
    lamp('POINT', (0, .15, 0), 14 if level < 3 else 6, '#BFFFD8', .10, parent=k)
    if level >= 2:       # protective shield for staff
        sh = empty('shield', (1.05, -.75, 0), .5, parent=g)
        box('panel', (.95, .05, 1.35), mat('glaze' if upgraded else 'wood'), A['accent'] if level < 3 else '#DDE6E4', .025, parent=sh)
        fr = Clay('#C79A5A' if level < 3 else '#B9C7C6')
        fr.block((0, 0, 1.57), (.31, .035, .22), r=.03)
        fr.block((0, 0, 1.57), (.255, .2, .165), r=.04, op='sub', k=.008)
        fr.mesh('frame', mat('metal'), .010, sh)
        box('window', (.53, .014, .35), mat('glass'), '#D9EFE8', 0, (0, 0, 1.395), sh)
    # power: coil cabinet, crank or motor. The modern one needs none of it
    if level < 3:
        b = empty('coil', (-.95, -.95, 0), .35, parent=g)
        box('cabinet', (.62, .44, .60), mat('wood' if level < 3 else 'plastic'), wood if level < 3 else '#E3E8E4', .02, parent=b)
        if level < 3:
            for x in (-.12, .12):
                lathe('winding', [(.075, 0), (.08, .01), (.05, .02), (.066, .035), (.066, .27), (.05, .285), (.08, .295), (.075, .31), (.02, .34)], mat('metal'), '#A85A32', 32, 0, b, (x, .06, .60))
            w = empty('spin', (.36, 0, .38), parent=b)
            c = Clay('#C79A5A')
            c.ring((0, 0, 0), .17, .014, rot(0, 90, 0))
            for i in range(5):
                a = i * 1.2566
                c.limb((0, 0, 0), (0, math.cos(a) * .17, math.sin(a) * .17), .009, k=.01)
            c.limb((-.05, 0, 0), (.03, 0, 0), .024, k=.01)
            c.limb((.01, 0, .14), (.10, 0, .14), .013, k=.004, col=wood)
            c.mesh('wheel', mat('metal'), .006, w)
        # hanging cable
        tube('cable', [(-1.083, -.935, .93), (-.98, -.97, 1.33), (-.45, -1.10, 1.42), (-.29, -1.13, 1.19)], .010, mat('cloth'), '#4A3A34', 8, g, 24)
        tube('cable', [(-.858, -.853, .93), (-.62, -1.0, 1.24), (.05, -1.05, 1.36), (.235, -1.13, 1.22)], .010, mat('cloth'), '#4A3A34', 8, g, 24)
    if upgraded:
        tube('seam', [(-.42, .20, .058), (0, .235, .060), (.42, .20, .058)], .010, mat('seam'), SEAM, 8, g, 24)
        for x in (-.325, .325):
            tube('seam', [(x, .425, .78), (x, .425, 1.56)], .008, mat('seam'), SEAM, 8, g)
    return g


def scanner(age='scanner_age', loc=(0, 0, 0), rot_z=0.0, parent=None, upgraded=False, level=1):
    """Ring scanner with sliding couch. 'spin' = inner ring, 'slide' = couch.
    Couch top is z = g['bed_z'], head at +Y inside the ring."""
    g = empty('scanner', loc, rot_z, parent=parent)
    A = AGES[age]
    body = mat('glaze' if upgraded else ('pearl' if level >= 3 else 'clay'))
    base = '#E9EAE0' if level < 3 else '#E8D9DA'
    c = Clay(base)
    zc, R = 1.04, .72
    c.ring((0, 0, zc), R, .27, rot(90, 0, 0), squash=1.0)
    if level < 3:
        c.block((0, 0, .30), (.86, .235, .30), r=.12, k=.22)
    else:                    # future: an open leaf ring on one stem
        c.limb((0, 0, .02), (0, 0, .45), .34, .16, k=.20)
    c.limb((0, .6, zc), (0, -.6, zc), .485, op='sub', k=.05)
    c.cut((0, 0, .004), (0, 0, -1), .01)
    c.push(lumps(1.6, .015, 2))
    c.mesh('ring', body, .020, g)
    s = empty('spin', (0, 0, zc), parent=g)
    c = Clay('#24474C')
    c.ring((0, 0, 0), .505, .040, rot(90, 0, 0))
    c.mesh('drum', mat('plastic', rough=.25), .012, s)
    for i in range(16):
        a = i * math.pi / 8
        c = Clay(CELADON if i % 4 else DAWN)
        c.ball((math.cos(a) * .470, -.012, math.sin(a) * .470), (.020, .012, .020))
        c.mesh('dot', mat('seam', col='#A8F0D8' if i % 4 else SEAM, strength=5.0), .006, s)
    # light line on the face of the ring
    if upgraded:
        a = np.linspace(-2.6, 2.6, 60) - math.pi / 2 + math.pi
        tube('seam', [(math.cos(t) * R, -.274, zc + math.sin(t) * R) for t in a], .010, mat('seam'), SEAM, 8, g)
    # couch
    c = Clay('#DDE3DC')
    c.block((0, -1.35, .28), (.25, .62, .28), r=.10)
    c.cut((0, 0, .004), (0, 0, -1), .01)
    c.mesh('plinth', mat('clay' if not upgraded else 'glaze'), .016, g)
    k = empty('slide', (0, -.95, .62), parent=g)
    c = Clay('#F3EFE3')
    c.block((0, 0, .03), (.29, 1.05, .045), r=.04)
    c.ball((0, .02, .15), (.24, 1.2, .10), op='sub', k=.04)
    c.mesh('couch', mat('plastic'), .014, k)
    c = Clay(A['accent'])
    c.ball((0, .86, .09), (.15, .10, .045))
    c.mesh('headrest', mat('cloth'), .008, k)
    # screen
    m = empty('screen', (.98, -.55, 0), -.45, parent=g)
    lathe('pole', [(.15, 0), (.16, .02), (.03, .05), (.022, .95)], mat('plastic'), '#D5DDD8', 28, 0, m)
    box('monitor', (.56, .05, .38), mat('plastic'), '#EEF0E8', .03, (0, 0, .95), m)
    box('glass', (.50, .01, .32), mat('plastic', rough=.2), '#10343A', .02, (0, -.026, .98), m)
    c = Clay('#FFFFFF')
    for i, (r_, w) in enumerate(((.115, .007), (.080, .005), (.045, .008))):
        a = np.linspace(0, 2 * math.pi, 40)
        c.path([(math.cos(t) * r_ * (1 + .06 * math.sin(3 * t + i)), 0, 1.14 + math.sin(t) * r_ * 1.05) for t in a], w, k=.002)
    c.mesh('glow', mat('screen', strength=2.4, col='#A8F0D8'), .0045, m, (0, -.036, 0))
    lamp('POINT', (0, -.05, zc), 10, '#BFF5E4', .25, parent=g)
    g['bed_z'] = .665
    return g


def pharmacy_shelf(age='classical_world', loc=(0, 0, 0), rot_z=0.0, parent=None, seed=0, upgraded=False):
    """Shelf of jars and bundles (pharmacy)."""
    g = empty('pharmacy', loc, rot_z, parent=parent)
    A, r = AGES[age], np.random.default_rng(seed)
    for x in (-.62, .62):
        box('side', (.05, .34, 1.45), mat('wood'), '#8A6242', .012, (x, 0, 0), g)
    for i, z in enumerate((.08, .52, .94, 1.36)):
        box('shelf', (1.26, .36, .045), mat('wood'), '#9A6F4A', .012, (0, 0, z), g)
        x = -.48
        while x < .52:
            w = r.uniform(.055, .085)
            col = str(r.choice([A['main'], A['accent'], '#C48E67', '#E6D3B0', CELADON]))
            if r.random() < .7:
                items.pot(w, w * r.uniform(2.0, 3.1), col, (x, r.normal(0, .02), z + .045), g, kind='glaze' if upgraded or r.random() < .3 else 'clay', lid=r.random() < .6, seed=int(r.integers(99)))
            else:
                items.bowl(w, w * .8, col, '#7E8F4E', (x, 0, z + .045), g)
            x += w * 2 + r.uniform(.02, .06)
    for i in range(4):
        items.herb_bundle(str(r.choice(['#7E8F4E', '#9A8F4E', '#7F7A9A'])), .20, (-.45 + i * .3, -.19, 1.36), g, i, hang=True)
    return g


def basin(age='healing_houses', loc=(0, 0, 0), rot_z=0.0, parent=None, upgraded=False):
    """Hand-washing place (hygiene). 'glow' water always moves in game."""
    g = empty('basin', loc, rot_z, parent=parent)
    A = AGES[age]
    lathe('basin', [(.20, 0), (.22, .02), (.12, .10), (.10, .45), (.16, .58), (.34, .72), (.36, .78), (.33, .785), (.28, .72), (.05, .66)], mat('glaze' if upgraded else 'clay'), A['main'], 48, .012, g)
    lathe('water', [(.29, .735), (.001, .736)], mat('water'), '#5FA0A6', 40, 0, g, cap=False)
    tube('spout', [(0, .42, 0), (0, .42, .95), (0, .36, 1.10), (0, .22, 1.10), (0, .14, 1.02)], [.032, .028, .026, .024, .022], mat('metal' if items._tier(age) else 'wood'), '#B98A4A' if items._tier(age) else '#8A6242', 14, g, 26)
    tube('stream', [(0, .14, 1.0), (0, .125, .9), (0, .12, .74)], [.010, .011, .015], mat('glass'), '#CFEFF0', 10, g, 10)
    return g
