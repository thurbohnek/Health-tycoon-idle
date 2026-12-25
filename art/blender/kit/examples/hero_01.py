# SPDX-License-Identifier: GPL-3.0-or-later
"""Hero image 1, 'It starts with you'. Run:
   /opt/blend/v/bin/python art/blender/kit/examples/hero_01.py out.png [preview|final]"""
import math
import os
import sys
import time
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from kit import *
from kit import machines, items
from kit.core import tube
import numpy as np

out = sys.argv[1] if len(sys.argv) > 1 else 'hero.png'
mode = sys.argv[2] if len(sys.argv) > 2 else 'preview'
crop = [float(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
hi = mode != 'preview'
D = 'hero' if hi else 'near'
t0 = time.time()

reset(4)
light('golden')
CAM = (0.35, -6.4, 2.25)

# ---- land: one long crest the travellers follow, softer dunes far behind
L = Land('dunes', seed=5, flat=7, height=.42, wind=(.35, 1))
L.ridge([(-2, 78, .8), (14, 62, 1.1), (34, 60, 1)], height=8, front=26, back=40)
L.ridge([(3.6, 5.5, .06), (3.0, 9, .34), (1.9, 14, .66), (.1, 21, .90), (-2.6, 29, 1.0), (-8, 38, 1.15), (-22, 44, 1.2)], height=3.5, front=7.5, back=16)
L.river([(-6.5, 17), (-3.4, 10.5), (-1.5, 6.6), (-1.35, 4.2), (-2.3, 2.2), (-3.4, .2)], width=[1.1, .85, .62, .60, .6, .6], depth=.32)
path = [(1.15, 1.2), (2.0, 3.4), (2.6, 6.2), (2.45, 9.8), (1.75, 14), (-.05, 20.8), (-2.7, 28.6), (-8, 37.6)]
for i in range(3):
    L.trail([(x + .15 * (i - 1) * (1 + .4 * math.sin(y * 1.3 + i)), y) for x, y in path], step=.36, seed=i, size=1.15)
L.green(-1.7, 3.2, 1.5).green(-1.2, -1.6, .7)
L.mesh(cam=CAM, rows=1000 if hi else 560, cols=640 if hi else 360, half_deg=27)
L.water(level=-.11, col='#3B6468')

# ---- the two
HL, HR = (-.52, .12), math.radians(70)
PL, PR = (.52, .16), math.radians(-64)
hz, pz = L.z(*HL), L.z(*PL) + .03
meet = np.array([.03, -.10, .50])                      # where the hands meet
person('patient', seed=21, pose='sit_mat', body='elder', loc=(*PL, pz), rot_z=PR, detail=D, age='golden', name='patient',
       ail='arm_l', healed=True,
       look=dict(skin='#B57C56', hair='bun', hair_col='#B5ADA3', beard=0, eyes=.45, smile=.5, wrinkle=1.0, nose=(.45, .95)),
       wear=[dict(kind='tunic', col='#3F6F78', trim='#E3C79A', length=1.0, sleeve=.50),
             dict(kind='shawl', col='#8FA398', trim='#E3C79A', slant=-.5, drop=.05, tail=False)],
       tweak=dict(hl=reach_to(meet + (.075, 0, .0), (*PL, pz), PR, 'elder'), hdl=(.1, -1, .05), pnl=(0, .1, 1), curl=.25, el=(.6, .2, -1)))
person('healer', pose='kneel_care', loc=(*HL, hz), rot_z=HR, detail=D, age='golden', name='healer',
       tweak=dict(hl=reach_to(meet + (-.055, .05, .065), (*HL, hz), HR), hdl=(-.2, -1, -.1), pnl=(0, .0, -1),
                  hr=reach_to(meet + (-.07, -.05, -.045), (*HL, hz), HR), hdr=(.15, -1, .05), pnr=(0, 0, 1), curl=.3))
lamp('POINT', meet + (0, -.06, .02), 1.6, '#FFC7A6', .05)
machines.mat_bed((*PL, L.z(*PL)), math.radians(24), size=(.95, 1.35), col='#CBA468', trim='#A6523A', pillow=None)

# ---- the first fire and the healer's few things
f = machines.fire((.0, -1.05, L.z(0, -1.05)), size=.30, with_pot=False, light_power=26, seed=2)
items.pot(.085, .13, '#8A4E36', (.33, -.98, L.z(.33, -.98)), soot=True, band='#8CCDB8')
items.basket(.13, .11, loc=(-.62, -.62, L.z(-.62, -.62)), fill=['#7E8F4E', '#9A8F4E', '#8C86A8'])
items.bowl(.07, .05, '#B4704A', '#6E7F4E', (-.34, -.52, L.z(-.34, -.52)), band='#8CCDB8')
items.jug(.07, .20, '#A9623F', (.98, -.22, L.z(.98, -.22)), rot_z=.6, band='#8CCDB8')
items.cloth_fold((.17, .13, .045), loc=(.72, -.52, L.z(.72, -.52)), trim='#A6523A')

# ---- the stone that is always first in line
rock((.62, .52, .50), 8, '#8D8A84', (1.22, 1.35, L.z(1.22, 1.35) - .05), moss=.75, voxel=.010)

# ---- tree, reeds, grass, stones
T = (-2.25, 3.9)
tr = tree('umbrella', 4, 5.6, (*T, L.z(*T)), lean=(.10, -.04), leaves=3.2 if hi else 1.6, leaf=.052)
hp = np.array(tr['hang']).reshape(-1, 3)
for i, (k, q) in enumerate(((0, .34), (6, .42), (1, .5))):      # herbs drying in the shade
    x, y, z = hp[k]
    tube('cord', [(x, y, z + .02), (x + .01, y, z - q)], .006, mat('cloth'), '#C9A873', 6, tr)
    items.herb_bundle(('#7E8F4E', '#9A8F4E', '#8C86A8')[i], .34, (x + .01, y, z - q + .06), tr, i, hang=True)
rg = np.random.default_rng(3)
def bank(n, y0, y1, side, off):
    out = []
    P, w, d = L.rivers[0]
    for i in range(n * 3):
        k = rg.integers(0, len(P) - 1)
        t = P[k + 1] - P[k]
        nn = np.array([-t[1], t[0]]) / np.hypot(*t)
        q = P[k] + nn * side * (w[k] + rg.uniform(*off))
        if y0 < q[1] < y1 and len(out) < n:
            out.append((*q, rg.uniform(.7, 1.3)))
    return out
grass(bank(26, 1, 11, 1, (.05, .6)) + bank(20, 1, 11, -1, (.05, .6)) + [(-.98, -1.25, .8), (-.80, -1.62, 1.0), (-.62, -1.85, .7), (1.08, -1.55, .8), (.95, -1.9, .6)], 1, .24, 50, land=L)
reeds(bank(8, 3, 9, -1, (-.15, .02)) + bank(4, 3, 9, 1, (-.15, .02)), 2, .62, land=L)
grass([(rg.uniform(-3, 3.5), rg.uniform(1.5, 9), rg.uniform(.5, .9)) for _ in range(9)], 5, .26, 26, land=L, col='#A08F5A')
rocks([(-.72, -1.52, L.z(-.72, -1.52), .17), (-.55, -1.70, L.z(-.55, -1.70), .09), (.92, -1.62, L.z(.92, -1.62), .13), (-.95, 3.6, L.z(-.95, 3.6), .26)], 3, '#A08F7E')

# ---- those who have heard about him
from mathutils import Vector
robe = lambda c, t, l=.9, **k: dict(kind='tunic', col=c, trim=t, length=l, sleeve=.85, belt='#6B4530', **k)
who = [  # x, y, turn, pose, body, seed, clothes
    (2.00, 10.6, 24, 'walk_staff', 'tall', 31, [robe('#6B4A3A', '#D9B07A'), dict(kind='cloak', col='#A8553A', length=.72)]),
    (2.50, 11.7, 14, 'walk2', 'child', 34, [robe('#C9A25F', '#7A4A34', .5)]),
    (1.62, 15.2, 34, 'hunched', 'elder', 41, [robe('#7C7F6A', '#D9C49A', .95), dict(kind='shawl', col='#B7A88C', trim='#6B4530', slant=0)]),
    (1.20, 15.45, 34, 'support', 'curvy', 47, [robe('#3F5F63', '#E3C79A', .97)]),
    (.05, 20.6, 38, 'cradle', 'adult', 52, [robe('#8A5A6A', '#E3C79A', .97), dict(kind='cloak', col='#5F6B52', length=.8, hood=True)]),
    (-1.55, 25.4, 44, 'walk_staff', 'broad', 63, [robe('#A06A44', '#E3C79A', .7), dict(kind='cloak', col='#4F5B5C', length=.7)]),
    (-2.15, 27.4, 44, 'walk', 'slim', 71, [robe('#B98A5A', '#5B3A2C', .95)]),
    (-3.9, 31.8, 50, 'walk2', 'round', 77, [robe('#7A4A44', '#E3C79A', .95)]),
    (-4.45, 32.8, 50, 'walk', 'teen', 80, None),
    (-6.3, 36.0, 52, 'walk_staff', 'adult', 83, [robe('#5F6B52', '#E3C79A', .8), dict(kind='cloak', col='#8B5A3C', length=.8, hood=True)])]
for x, y, turn, p, b, sd, w in who:
    pr = person(None, sd, p, b, 'golden', detail='near' if hi and y < 17 else 'mid', loc=(x, y, L.z(x, y) - .02), rot_z=math.radians(turn), wear=w,
                look=dict(hair='short', hair_col='#2C1D16', beard=1.0) if sd == 31 else None)
    if p in ('walk_staff', 'hunched'):
        h = socket(pr, 'hand_r').location
        items.staff(h.z + (.42 if p == 'walk_staff' else .10), loc=(h.x, h.y - .02, 0), parent=pr)
    if p == 'cradle':                                 # a small child asleep in the arms
        c = Clay('#D9B98C')
        h = (socket(pr, 'hand_l').location + socket(pr, 'hand_r').location) / 2
        c.limb((h.x + .13, h.y - .02, h.z + .10), (h.x - .12, h.y - .02, h.z + .05), .085, .065)
        c.ball((h.x + .22, h.y - .03, h.z + .15), .075, k=.02, col='#7A4A30')
        c.mesh('child', mat('cloth'), .012, pr)
birds(6, (-1.5, 60, 13.5), 5, 2, .50)
lamp('AREA', (.5, -4.6, 1.7), 16, '#FFB98A', 1.6, (.0, .1, .6))      # soft bounce on the faces

camera(CAM, (.12, 3.0, 1.42), fov=44)
print('built', round(time.time() - t0))
shot(out, {'preview': PREVIEW, 'half': (540, 1170), 'final': FINAL}[mode], samples={'preview': 28, 'half': 48, 'final': 64}[mode], border=crop,
     exposure=1.10, contrast=1.16, saturation=1.12, bloom=.11, vignette=.16, raw=os.environ.get('KIT_RAW'))
print('total', round(time.time() - t0))
