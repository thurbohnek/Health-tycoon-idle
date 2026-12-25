# SPDX-License-Identifier: GPL-3.0-or-later
"""Visitors from docs/research/20-romvesener-og-finale.md. None is a human in a mask:
    alien('mirrimi')  twelve small bells stacked into one wobbling figure
    alien('veluun')   folded paper lantern that floats on a long string
    alien('karrok')   a walking stone arch with warm light in its seams
    alien('hoom')     the round mossy stone that was always first in line
ail=True = the light rhythm is uneven (some parts dark). Base centre at 0,0,0."""
import math
import numpy as np
from .core import Clay, F, catmull, empty, fbm, folds, grid_mesh, lathe, lumps, make_mesh, mix, noise, rot, smoothstep, srgb, tube
from .materials import mat, SEAM, CELADON, DAWN
from .lighting import lamp

SPECIES = ('mirrimi', 'veluun', 'karrok', 'hoom')


def alien(kind, loc=(0, 0, 0), rot_z=0.0, scale=1.0, parent=None, seed=0, ail=False, **kw):
    g = empty(kind, loc, rot_z, scale, parent)
    {'mirrimi': _mirrimi, 'veluun': _veluun, 'karrok': _karrok, 'hoom': _hoom}[kind](g, np.random.default_rng(seed), ail, **kw)
    return g


def _bell(g, p, s, col, dot, r, lit=True, tilt=(0, 0), look=0.0):
    """One Mirrimi: a soft bell with two folded eyes and its own spot."""
    b = empty('bell', p, look, s, g)
    b.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), look)
    c = Clay(col)
    c.ball((0, 0, .30), (.155, .150, .165))
    c.limb((0, 0, .26), (0, 0, .08), .150, .185, k=.05)
    c.limb((0, 0, .10), (0, 0, .045), .16, .185, k=.05)
    c.ring((0, 0, .050), .205, .024, k=.04, squash=.9, col=mix(col, '#A8503A', .45))
    c.ring((0, 0, .175), .172, .010, k=.012, col=mix(col, '#FFF0D8', .6))
    c.ball((0, 0, 0), (.165, .165, .15), op='sub', k=.02, col='#FFE2B8')
    c.cut((0, 0, .022), (0, 0, -1), .006)
    c.ring((0, 0, .478), .030, .013, k=.016, col=mix(col, '#A8503A', .45))
    c.spot((.10 * dot[0], -.13, .15), .038, dot[1], 1.0)
    c.spot((0, 0, .05), .10, mix(col, '#FFFFFF', .5), .6)
    c.mesh('skin', mat('soft', strength=.22 if lit else .02), .0085, b)
    e = Clay('#3B2A33')
    for x in (-1, 1):
        a = np.linspace(.2, math.pi - .2, 9)
        e.path([(x * .055 + math.cos(t) * .023, -.150 + .012 * abs(math.cos(t)), .285 + math.sin(t) * .014) for t in a], .0052, k=.002)
    e.mesh('eyes', mat('plastic', rough=.4), .0035, b)
    k = Clay('#FFE9C8')
    k.ball((0, 0, .075), .038)
    k.mesh('clapper', mat('seam', col='#FFD9A8', strength=4.0 if lit else .3), .008, b)
    return b


def _mirrimi(g, r, ail, form='stack'):
    """form 'stack' (one wobbling person) or 'row' (queue inside the queue)."""
    cols = ['#E8915F', '#EBA873', '#DB7A52', '#F0B98C', '#DD8C6A']
    dots = ['#3F7F86', '#B5486A', '#5B6FB0', '#7E9A4E', '#8A5AA0', '#C9853A']
    if form == 'row':
        P = [(i * .42 - 2.3, .04 * math.sin(i * 1.7), 0, .8 + .12 * math.sin(i * 2.3), 0) for i in range(12)]
    else:
        P = [(-.27, -.04, 0, .86, 0), (.24, .02, 0, .92, 0), (-.03, .25, 0, .80, 0),      # feet
             (-.12, .03, .36, .84, 1), (.18, .05, .38, .78, 1), (.03, -.15, .35, .74, 1),
             (-.02, .04, .70, .88, 2), (-.33, .0, .62, .60, 2), (.36, -.02, .66, .62, 2),
             (.02, .01, 1.05, .74, 3), (.50, -.05, .90, .46, 3), (.03, .0, 1.36, .56, 4)]
    for i, (x, y, z, s, lv) in enumerate(P):
        _bell(g, (x, y, z), s, cols[i % 5], ((-1) ** i, dots[i % 6]), r, not (ail and i % 3 == 0),
              (r.normal(0, 4 + lv), r.normal(0, 4 + 1.5 * lv)), r.normal(0, .28))


def _veluun(g, r, ail, height=1.55, string=1.25):
    """Pleated lantern of amber and rose, warm heart, long ground string with a small weight."""
    n, m = 150, 90
    a, q = np.meshgrid(np.linspace(0, 2 * math.pi, n), np.linspace(0, 1, m), indexing='ij')
    pr = np.sin(np.pi * q) ** .62 * (1 + .30 * np.sin(np.pi * q * 1.0 + .7)) * .40 + .035
    pl = 1 + .085 * np.cos(a * 16) * np.sin(np.pi * q) ** .5
    fold = 1 + .10 * np.abs(((q * 7) % 1) - .5)
    R = pr * pl * fold
    sway = .06 * np.sin(q * 3)
    X, Y, Z = R * np.cos(a) + sway, R * np.sin(a), height + (q - .5) * 1.05 * 1.0
    t = np.clip(q + .10 * np.cos(a * 16) - .05, 0, 1).ravel()[:, None]
    amber, rose, pale = (np.array(srgb(h)[:3]) for h in ('#F0A046', '#D9708A', '#FFE6B8'))
    c = amber * (1 - t) + rose * t
    c = c + (pale - c) * (np.exp(-((q.ravel() - .42) / .16) ** 2) * .5)[:, None]
    if ail:
        c = c * (1 - .7 * np.exp(-((q.ravel() - .68) / .07) ** 2) * (np.cos(a.ravel()) < .2))[:, None]
    grid_mesh('lantern', X, Y, Z, mat('soft', strength=.55), c, g)
    h = Clay('#FFF0C8')
    h.ball((.02, 0, height - .05), (.11, .11, .20))
    h.mesh('heart', mat('seam', col='#FFC880', strength=5.0), .02, g)
    for i in range(5):               # upper veils, like slow petals
        b = i * 1.2566
        nn = 22
        s, w = np.meshgrid(np.linspace(0, 1, nn), np.linspace(-1, 1, 9), indexing='ij')
        rr = .05 + .42 * s ** 1.2
        ww = .13 * np.sin(np.pi * np.clip(s * .9 + .1, 0, 1)) * w
        z = height + .50 + .34 * s - .30 * s ** 3 + .03 * np.cos(w * 3)
        x, y = rr * math.cos(b) - ww * math.sin(b), rr * math.sin(b) + ww * math.cos(b)
        grid_mesh('veil', x + .02, y, z, mat('leaf'), srgb('#F2B27A' if i % 2 else '#E59AA0'), g)
    for x in (-1, 1):                # calm slit eyes that glow
        e = [(x * .13 + .03 + math.cos(t) * .035, -.505 + .02 * abs(x * math.cos(t)), height + .10 - math.sin(t) * .016) for t in np.linspace(.1, math.pi - .1, 9)]
        tube('eye', e, .008, mat('plastic', rough=.4), '#4A2436', 8, g)
    zz = height - .52
    pts = [(.0 - .05, 0, zz), (.05, .02, zz - .35), (-.05, -.02, max(.35, zz - .7)), (.03, 0, .10), (0, 0, .05)]
    tube('string', pts, .007, mat('cloth'), '#F3D9A8', 8, g, 40)
    for i in range(4):
        q_ = catmull(np.array(pts), np.array([.6 + i * .8]))[0]
        k = Clay('#E59AA0' if i % 2 else '#F0A046')
        k.ball(q_, (.032, .032, .045))
        k.mesh('bead', mat('soft', strength=.8), .006, g)
    k = Clay('#B98A5A')
    k.ball((0, 0, .045), (.075, .075, .05))
    k.mesh('weight', mat('stone'), .009, g)
    lamp('POINT', (0, 0, height - .1), 9, '#FFC27A', .25, parent=g)


def _karrok(g, r, ail, height=2.5, span=1.55, step=.18):
    """Keystone arch on two pillars; the seams glow like embers."""
    n = 13
    pts = []
    for i in range(n):
        t = i / (n - 1)
        a = math.pi * (1 - t)
        x = math.cos(a) * span / 2 * (1 + .10 * math.sin(a))
        z = .10 + (height - .42) * math.sin(a) ** .72
        y = step * (1 if x < 0 else -1) * (1 - math.sin(a)) ** 2
        pts.append(np.array([x, y, z]))
    P = np.array(pts)
    T = np.gradient(P, axis=0)
    cols = ['#9A4A33', '#A85A3C', '#8A4030', '#B06A48']
    for i in range(n):
        d = T[i] / np.linalg.norm(T[i])
        s = np.array([0, 1, 0]) - d * d[1]
        s /= np.linalg.norm(s)
        u = np.cross(s, d)
        R = np.stack([d, s, u], 1)
        key = i == n // 2
        big = 1.45 if i in (0, n - 1) else (1.22 if key else 1.0) * (1.10 - .10 * math.sin(math.pi * i / (n - 1)))
        L = np.linalg.norm(T[i]) * (.62 if i in (0, n - 1) else .50) * (1.12 if key else 1)
        c = Clay(cols[i % 4] if not key else '#C27A50')
        c.block((0, 0, 0), (L, .25 * big, .205 * big), r=.07)
        c.push(lumps(3.2, .055, i))
        c.push(lumps(14, .010, i + 30))
        c.tint(lambda p: .5 * smoothstep(.05, .35, fbm(p * 5, 3, 7)), '#6E3428')
        o = c.mesh('voussoir', mat('stone'), .017, g)
        from mathutils import Matrix
        o.matrix_local = Matrix.Translation(P[i] + (np.array([0, 0, .05]) if key else 0)) @ Matrix(R.tolist()).to_4x4()
    core = Clay('#FFB04A')
    core.path([p * np.array([.985, 1, .99]) for p in P], [.15] + [.125] * (n - 2) + [.15], n=40)
    core.mesh('ember', mat('ember', strength=2.0 if ail else 6.0, scale=5) if ail else mat('seam', col='#FF7A2C', strength=2.6), .022, g)
    k = P[n // 2]                    # a kind, sleepy face in the keystone
    for x in (-1, 1):
        tube('eye', [(k[0] + x * .075 + math.cos(t) * .036, k[1] - .335, k[2] + .055 - math.sin(t) * .022) for t in np.linspace(.1, math.pi - .1, 9)], .009, mat('seam', col='#FFC27A', strength=2.6), '#FFC27A', 8, g)
    lamp('POINT', (0, 0, height * .55), 12, '#FF9A4E', .3, parent=g)


def _hoom(g, r, ail, size=.62, awake=False):
    """awake=False: only a stone. awake=True: two late, kind eyes are open."""
    from .nature import rock
    s = size
    rock((s, s * .88, s * .86), 8, '#85857F', (0, 0, -.04 * s), moss=.75, voxel=s * .017, parent=g, rough=.5)
    if awake:
        for x in (-1, 1):
            c = Clay('#6F706B')
            c.ball((x * .125 * s, -.405 * s, .45 * s), .080 * s)
            c.ball((x * .125 * s, -.49 * s, .435 * s), (.066 * s, .06 * s, .030 * s), op='sub', k=.01 * s)
            c.mesh('lid', mat('stone'), s * .007, g)
            e = Clay('#C9B98A')
            e.ball((x * .125 * s, -.405 * s, .45 * s), .071 * s)
            q = np.array([x * .118 * s, -.475 * s, .437 * s], F)
            e.tint(lambda p, q=q: 1 - smoothstep(.036 * s, .042 * s, np.linalg.norm(p - q, axis=1)), '#4A6B5A')
            e.tint(lambda p, q=q: 1 - smoothstep(.020 * s, .024 * s, np.linalg.norm(p - q, axis=1)), '#17201C')
            e.mesh('eye', mat('glaze'), s * .006, g)
        tube('smile', [(-.09 * s, -.425 * s, .285 * s), (0, -.452 * s, .268 * s), (.09 * s, -.425 * s, .285 * s)], .007 * s, mat('stone'), '#3E403D', 8, g, 12)
