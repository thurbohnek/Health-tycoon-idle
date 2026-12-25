# SPDX-License-Identifier: GPL-3.0-or-later
"""Ground, dunes, water, grass, trees, rocks, sky extras."""
import math
import numpy as np
from .core import (Clay, F, empty, fbm, folds, grid_mesh, link, lumps, make_mesh, noise, smoothstep, srgb, mix,
                   tube, catmull, set_colors)
from .materials import mat
from .lighting import AGES


# ------------------------------------------------------------------ ground
class Land:
    """A height function you can stand things on.

        land = Land('dunes', seed=3, flat=4)     # flat = calm radius round the origin
        land.river([(x,y),...], width=1.2)       # carve a stream
        land.trail([(x,y),...])                  # footprints
        land.mesh(cam=(0,-6,2))                  # fine near the camera, coarse far away
        z = land.z(x, y)
    """

    def __init__(self, kind='dunes', seed=3, flat=4.0, height=1.0, age='golden', wind=(0.35, 1.0)):
        self.kind, self.seed, self.flat, self.hgt = kind, seed, flat, height
        self.col = AGES[age]['ground']
        self.rivers, self.trails, self.bumps, self.greens, self.ridges = [], [], [], [], []
        w = np.array(wind, float)
        self.w = w / np.linalg.norm(w)

    def ridge(self, pts, height=3.0, front=6.0, back=14.0):
        """A dune crest along a line: steep slip face on the left side of the line
        direction, long wind side on the right. pts = [(x, y[, factor])...]"""
        P = np.array([(p + (1.0,))[:3] if len(p) == 2 else p for p in pts], float)
        self.ridges.append((catmull(P, np.linspace(0, len(P) - 1, 60)), height, front, back))
        return self

    def river(self, pts, width=1.0, depth=.30):
        t = np.linspace(0, len(pts) - 1, 60)
        w = np.full(len(pts), width) if np.isscalar(width) else np.array(width)
        P = catmull(np.array([(*p, 0) for p in pts]), t)[:, :2]
        self.rivers.append((P, np.interp(t, np.arange(len(w)), w), depth))
        return self

    def trail(self, pts, step=.30, seed=0, size=1.0, gait=.075):
        t = np.linspace(0, len(pts) - 1, 400)
        P = catmull(np.array([(*p, 0) for p in pts]), t)[:, :2]
        s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
        r = np.random.default_rng(seed)
        for i, d in enumerate(np.arange(0, s[-1], step)):
            q = np.array([np.interp(d, s, P[:, 0]), np.interp(d, s, P[:, 1])])
            e = np.array([np.interp(d + .05, s, P[:, 0]), np.interp(d + .05, s, P[:, 1])]) - q
            e /= np.linalg.norm(e) + 1e-9
            n = np.array([-e[1], e[0]]) * (gait if i % 2 else -gait)
            self.trails.append((*(q + n + r.normal(0, .012, 2)), *e, size))
        return self

    def bump(self, x, y, r, h):
        """Soft mound (h > 0) or hollow (h < 0)."""
        self.bumps.append((x, y, r, h))
        return self

    def green(self, x, y, r, col='#8E9A5C'):
        """Tint a damp, planted patch."""
        self.greens.append((x, y, r, col))
        return self

    @staticmethod
    def _line(p, P):
        """Distance, side and parameter to a polyline."""
        best = np.full(len(p), 1e9)
        side, par = np.zeros(len(p)), np.zeros(len(p))
        for i in range(len(P) - 1):
            a, e = P[i, :2], P[i + 1, :2] - P[i, :2]
            q = p - a
            h = np.clip(q @ e / (e @ e + 1e-12), 0, 1)
            d = np.linalg.norm(q - h[:, None] * e, axis=1)
            m = d < best
            best[m] = d[m]
            side[m] = np.sign(e[0] * q[m, 1] - e[1] * q[m, 0])
            par[m] = i + h[m]
        return best, side, par

    def height(self, x, y):
        x, y = np.atleast_1d(np.asarray(x, float)).ravel(), np.atleast_1d(np.asarray(y, float)).ravel()
        p = np.stack([x, y], 1)
        r = np.hypot(x, y)
        out = smoothstep(self.flat, self.flat * 3.2, r)
        P3 = lambda s, k=0.0: np.stack([x * s, y * s, np.full(len(x), k + self.seed * 3.7)], 1)
        base = fbm(P3(.35), 3, self.seed) * .05
        if self.kind == 'dunes':
            u = p @ self.w
            v = p @ np.array([-self.w[1], self.w[0]])
            wob = noise(np.stack([v * .035, u * .03, np.full(len(u), self.seed)], 1), 2) * 9
            ph = (u + wob) / 27.0
            fr = ph - np.floor(ph)
            saw = np.where(fr < .72, .5 - .5 * np.cos(np.pi * fr / .72), .5 + .5 * np.cos(np.pi * (fr - .72) / .28))
            amp = .55 + .75 * (noise(np.stack([v * .02, u * .02, np.full(len(u), 9.)], 1), 5) + .3)
            h = out * self.hgt * (saw ** 1.15 * 3.0 * np.clip(amp, .1, 2) + fbm(P3(.06), 3, 4) * 1.6)
            h += out * smoothstep(60, 220, r) * 9 * (fbm(P3(.012), 3, 8) + .35)
        elif self.kind == 'meadow':
            h = out * self.hgt * (fbm(P3(.05), 4, 4) * 2.2 + .3)
        else:                       # 'plain'
            h = out * self.hgt * fbm(P3(.03), 3, 4) * .5
        h = h + base
        for P, H, fr_, bk in self.ridges:
            d, s, t = self._line(p, P)
            k = np.interp(t, np.arange(len(P)), P[:, 2])
            d = np.sqrt(d * d + .10) - .316          # wind-rounded crest
            f = np.where(s > 0, np.clip(1 - d / fr_, 0, 1) ** 1.25, np.clip(1 - d / bk, 0, 1) ** 1.9)
            hh = H * k * f
            m = np.clip(.5 + .5 * (hh - h) / .5, 0, 1) * smoothstep(0, .25, hh)
            h = h + (hh - h) * m + .5 * m * (1 - m) * smoothstep(0, .6, hh)
        for bx, by, br, bh in self.bumps:
            h = h + bh * np.exp(-((x - bx) ** 2 + (y - by) ** 2) / br ** 2)
        for P, w, dep in self.rivers:
            d, s, t = self._line(p, P)
            ww = np.interp(t, np.arange(len(w)), w) * (1 + .16 * noise(P3(1.3), 6))
            f = smoothstep(ww * 1.9, ww * .45, d)
            h = h * (1 - f) + (-dep) * f
        return h

    def z(self, x, y):
        v = self.height(x, y)
        return float(v[0]) if np.isscalar(x) else v

    def mesh(self, cam=(0, -8, 2), near=1.5, far=420.0, rows=520, cols=420, half_deg=34.0, look=(0, 1), name='land'):
        """View-shaped grid: triangles are about the same size on screen everywhere."""
        a0 = math.atan2(look[0], look[1])
        A = np.linspace(-math.radians(half_deg), math.radians(half_deg), cols) + a0
        Rr = near * (far / near) ** np.linspace(0, 1, rows)
        R, T = np.meshgrid(Rr, A, indexing='ij')
        X, Y = cam[0] + R * np.sin(T), cam[1] + R * np.cos(T)
        H = self.height(X, Y).reshape(X.shape)
        x, y = X.ravel(), Y.ravel()
        # small wind ripples and footprints near the camera
        d = np.zeros(len(x))
        fine = (R.ravel() < 16)
        H = H.ravel()
        for tx, ty, ex, ey, sz in self.trails:
            m = np.nonzero((np.abs(x - tx) < .3 * sz) & (np.abs(y - ty) < .3 * sz))[0]
            if not len(m):
                continue
            q = np.stack([x[m] - tx, y[m] - ty], 1) / sz
            lo, la = q @ np.array([ex, ey]), q @ np.array([-ey, ex])
            e = np.hypot(lo / .115, la / (.046 + .012 * smoothstep(-.05, .08, lo)))
            d[m] += (-.030 * smoothstep(1.15, .6, e) + .011 * np.exp(-((e - 1.35) / .28) ** 2)) * sz
        H = H + d
        c = np.tile(np.array(srgb(self.col)[:3]), (len(x), 1))
        dark = np.array(srgb(mix(self.col, '#8A5A3E', .55))[:3])
        c += (dark - c) * np.clip(-d * 14, 0, .55)[:, None]
        for gx, gy, gr, gc in self.greens:
            e = np.hypot(x - gx, y - gy) / gr + .35 * noise(np.stack([x * 1.4, y * 1.4, x * 0], 1), 3)
            c += (np.array(srgb(gc)[:3]) - c) * (smoothstep(1.1, .35, e) * .8)[:, None]
        p = np.stack([x, y], 1)
        for P, w, dep in self.rivers:       # wet edge
            dd, s, t = self._line(p, P)
            ww = np.interp(t, np.arange(len(w)), w)
            c += (np.array(srgb('#7D5436')[:3]) - c) * (smoothstep(ww * 2.0, ww * 1.05, dd + .1 * noise(np.stack([x * 3, y * 3, x * 0], 1), 1)) * .8)[:, None]
        kind = 'sand' if self.kind != 'meadow' else 'clay'
        return grid_mesh(name, X, Y, H.reshape(X.shape), mat(kind), c)

    def water(self, level=-.10, col='#2F5A60', name='water'):
        """Flat water sheet over all carved rivers."""
        out = []
        for i, (P, w, dep) in enumerate(self.rivers):
            T = np.gradient(P, axis=0)
            T /= np.linalg.norm(T, axis=1, keepdims=True)
            N = np.stack([-T[:, 1], T[:, 0]], 1)
            k = np.linspace(-1.7, 1.7, 9)
            X = P[:, 0:1] + N[:, 0:1] * w[:, None] * k
            Y = P[:, 1:2] + N[:, 1:2] * w[:, None] * k
            out.append(grid_mesh(f'{name}{i}', X, Y, np.full(X.shape, level), mat('water'), srgb(col)))
        return out


def ground(size=12.0, col=None, age='stone_age', kind='clay', bump=.02, parent=None, n=80):
    """Simple slightly uneven square ground."""
    a = np.linspace(-size / 2, size / 2, n)
    X, Y = np.meshgrid(a, a, indexing='ij')
    Z = fbm(np.stack([X.ravel() * .5, Y.ravel() * .5, X.ravel() * 0], 1), 3) * bump
    return grid_mesh('ground', X, Y, Z.reshape(X.shape), mat(kind), srgb(col or AGES[age]['ground']), parent)


# ------------------------------------------------------------------ rocks
def rock(size=(.5, .4, .3), seed=0, col='#9A8F84', loc=(0, 0, 0), moss=0.0, voxel=None, parent=None, kind='stone', rough=1.0):
    """River stone. moss 0..1 adds a green cap. rough 0 = pebble smooth."""
    s = np.array(size, float) / 2
    r = np.random.default_rng(seed)
    c = Clay(col)
    c.ball((0, 0, s[2] * .75), s)
    for i in range(3):
        o = r.uniform(-.45, .45, 3) * s
        c.ball((o[0], o[1], s[2] * .7 + o[2] * .5), s * r.uniform(.55, .8, 3), k=float(s.min() * .7))
    c.push(lumps(1.6 / s.max(), float(s.min() * .22 * rough), seed))
    c.push(lumps(5 / s.max(), float(s.min() * .05 * rough), seed + 1))
    if moss:
        m = 1.0 / s.max()
        for k, (g, th) in enumerate((('#6E7F4E', .0), ('#8E9A55', .22), ('#57683F', .38))):
            c.tint(lambda p, k=k, th=th: smoothstep(.0, .12, (p[:, 2] / (s[2] * 1.75) - .55) * .9 + .55 * fbm(p * F(2.6 * m), 4, seed + k * 7) + .35 * moss - th - .12) * .95, g)
        c.push(lambda p: F(.010 * s.max()) * smoothstep(0, .15, (p[:, 2] / (s[2] * 1.75) - .55) * .9 + .55 * fbm(p * F(2.6 * m), 4, seed) + .35 * moss - .12) * (1 + noise(p * F(34 * m), 2)))
    return c.mesh('rock', mat(kind), voxel or float(max(s) / 28), parent, loc)


def rocks(spots, seed=0, col='#A08F7E', parent=None):
    """[(x,y,z,size)...] of varied stones."""
    r = np.random.default_rng(seed)
    g = empty('rocks', parent=parent)
    for i, (x, y, z, s) in enumerate(spots):
        o = rock((s * r.uniform(.8, 1.3), s * r.uniform(.7, 1.1), s * r.uniform(.45, .8)), seed + i, mix(col, '#6F6660', float(r.uniform(0, .5))), (x, y, z - s * .06), parent=g, rough=.6)
        o.rotation_euler[2] = r.uniform(0, 6)
    return g


# ------------------------------------------------------------------ plants
def _blades(roots, heights, widths, leans, dirs, bends, seg=5):
    """Many tapered curved blades as one quad array."""
    n = len(roots)
    t = np.linspace(0, 1, seg + 1)
    V = np.zeros((n, seg + 1, 2, 3))
    side = np.stack([-dirs[:, 1], dirs[:, 0], np.zeros(n)], 1)
    for j, q in enumerate(t):
        out = leans * q + bends * q ** 2.2
        c = roots + np.concatenate([dirs * (out * heights)[:, None], (heights * (q - .32 * bends * q ** 2.5))[:, None]], 1)
        w = widths * (1 - q ** 1.7) * (.55 + .9 * q * (1 - q) * 2) + widths * .04
        V[:, j, 0] = c - side * w[:, None]
        V[:, j, 1] = c + side * w[:, None]
    i = np.arange(n * (seg + 1) * 2).reshape(n, seg + 1, 2)
    f = np.stack([i[:, :-1, 0], i[:, :-1, 1], i[:, 1:, 1], i[:, 1:, 0]], -1).reshape(-1, 4)
    return V.reshape(-1, 3), f


def grass(spots, seed=0, height=.35, blades=34, col='#8E8F55', tip='#D9C27E', spread=.13, land=None, wind=(.6, .2), parent=None, width=.006):
    """Tufts at [(x,y[,scale])...]. Dry gold tips catch the sun."""
    r = np.random.default_rng(seed)
    R, H, W, D, L, B = [], [], [], [], [], []
    for sp in spots:
        x, y = sp[:2]
        k = sp[2] if len(sp) > 2 else 1.0
        n = int(blades * r.uniform(.7, 1.3))
        a = r.uniform(0, 2 * math.pi, n)
        q = np.abs(r.normal(0, spread * k, n))
        px, py = x + np.cos(a) * q, y + np.sin(a) * q
        pz = land.height(px, py) if land else np.zeros(n)
        R.append(np.stack([px, py, pz - .01], 1))
        h = height * k * r.uniform(.5, 1.15, n)
        H.append(h)
        W.append(width * r.uniform(.7, 1.4, n) * (k ** .5))
        dv = np.stack([np.cos(a), np.sin(a)], 1) + np.array(wind)
        D.append(dv / np.linalg.norm(dv, axis=1, keepdims=True))
        L.append(r.uniform(.05, .32, n))
        B.append(r.uniform(.15, .75, n))
    R, H, W, D, L, B = map(np.concatenate, (R, H, W, D, L, B))
    seg = 5
    V, f = _blades(R, H, W, L, D, B, seg)
    q = np.tile(np.repeat(np.linspace(0, 1, seg + 1), 2), len(R))[:, None]
    v = np.repeat(r.uniform(.75, 1.2, len(R)), (seg + 1) * 2)[:, None]
    c = (np.array(srgb(col)[:3]) * (1 - q ** 1.5) + np.array(srgb(tip)[:3]) * q ** 1.5) * v * (.55 + .45 * np.minimum(1, q * 2.5))
    return make_mesh('grass', V, f, mat('leaf'), c, parent=parent)


def reeds(spots, seed=0, height=.95, land=None, parent=None):
    """Water reeds with soft seed heads."""
    g = empty('reeds', parent=parent)
    grass(spots, seed, height, 16, '#6F7F4C', '#C9B26C', .10, land, (.35, .1), g, .009)
    r = np.random.default_rng(seed)
    for sp in spots:
        for _ in range(3):
            x, y = sp[0] + r.normal(0, .07), sp[1] + r.normal(0, .07)
            z = land.z(x, y) if land else 0
            h = height * r.uniform(.85, 1.2) * (sp[2] if len(sp) > 2 else 1)
            top = np.array([x + .10 * h, y + .02, z + h])
            tube('stalk', [(x, y, z), (x + .03 * h, y, z + h * .5), top], [.005, .004, .003], mat('leaf'), '#A79A5E', 6, g, 8)
            tube('seedhead', [top, top + (.018, 0, .06), top + (.045, 0, .13)], [.005, .014, .004], mat('hair'), '#9A6B42', 8, g, 7)
    return g


def _leaf_cards(centres, n, spread, size, seed, col, tip, droop=.3, squash=.55):
    """Clouds of small folded leaves round centres."""
    r = np.random.default_rng(seed)
    C = np.repeat(np.asarray(centres, float), n, 0)
    v = r.normal(size=(len(C), 3))
    v /= np.linalg.norm(v, axis=1, keepdims=True)
    rad = np.repeat(np.full(len(centres), spread) if np.isscalar(spread) else np.array(spread), n)
    p = C + v * (rad * r.uniform(.35, 1, len(C)) ** .6)[:, None] * np.array([1, 1, squash])
    d = v + r.normal(0, .55, v.shape) + np.array([0, 0, -droop])
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    s = np.cross(d, r.normal(size=d.shape))
    s /= np.linalg.norm(s, axis=1, keepdims=True)
    up = np.cross(d, s)
    L = size * r.uniform(.6, 1.3, len(C))[:, None]
    w = L * .19
    V = np.stack([p, p + d * L * .45 + s * w + up * w * .35, p + d * L, p + d * L * .45 - s * w + up * w * .35], 1).reshape(-1, 3)
    i = np.arange(len(V)).reshape(-1, 4)
    f = np.concatenate([i[:, [0, 1, 2]], i[:, [0, 2, 3]]])
    t = np.clip((v[:, 2] * .5 + .5) * r.uniform(.6, 1.2, len(v)), 0, 1)[:, None]
    c = np.array(srgb(col)[:3]) * (1 - t) + np.array(srgb(tip)[:3]) * t
    return V, f, np.repeat(c, 4, 0)


def tree(kind='umbrella', seed=0, height=3.6, loc=(0, 0, 0), lean=(.25, 0), leaves=1.0, col=None, tip=None, parent=None, voxel=None, leaf=.085):
    """kind: 'umbrella' (dry-land), 'round' (garden), 'poplar' (tall), 'glow' (far future)."""
    r = np.random.default_rng(seed)
    root = empty('tree', loc, parent=parent)
    H = height
    cols = {'umbrella': ('#5A6E46', '#C2B464'), 'round': ('#4F7048', '#A9BE6A'), 'poplar': ('#4B6A46', '#9FB765'), 'glow': ('#3E8E83', '#BFF0D8')}[kind]
    col, tip = col or cols[0], tip or cols[1]
    c = Clay('#7A5A44')
    if kind == 'poplar':
        lean = (lean[0] * .15, lean[1] * .15)
    fork = .52 if kind == 'umbrella' else (.38 if kind != 'poplar' else .85)
    ln = np.array([lean[0], lean[1], 0]) * H
    T = [np.array([0, 0, -.08 * H * .3]), ln * .12 + (0, 0, H * .18), ln * .42 + np.array([.03 * H, .02 * H, H * .36]), ln * .75 + (0, 0, H * fork)]
    w = .042 * H
    c.path(T, [w * 1.45, w * .95, w * .8, w * .62] if kind != 'poplar' else [w * 1.2, w * .8, w * .5, w * .12], k=.03, n=14)
    for i in range(5):           # roots
        a = i * 1.257 + r.uniform(-.3, .3)
        c.path([(0, 0, .10 * H * .5), (math.cos(a) * w * 1.7, math.sin(a) * w * 1.7, .015), (math.cos(a) * w * 3.2, math.sin(a) * w * 3.2, -.05)], [w * .8, w * .42, w * .15], k=w * .7, n=6)
    tips, hang = [], []
    top = T[-1]
    if kind == 'poplar':
        for i in range(9):
            q = .25 + .75 * i / 8
            tips.append((ln * q + (r.normal(0, .02 * H), r.normal(0, .02 * H), H * q), H * .15 * (1.10 - abs(q - .45) * 1.2)))
    else:
        nb = 7
        for i in range(nb):
            a = i * 2 * math.pi / nb + r.uniform(-.3, .3)
            rr = H * r.uniform(.28, .46) * (1 if kind == 'umbrella' else .62)
            zz = H * (r.uniform(.80, .92) if kind == 'umbrella' else r.uniform(.6, .95))
            e = np.array([top[0] + math.cos(a) * rr, top[1] + math.sin(a) * rr, zz])
            m = top * .55 + e * .45 + np.array([0, 0, .02 * H * r.uniform(-1, 1)]) + r.normal(0, .015 * H, 3)
            c.path([top - (0, 0, .03 * H), m, e], [w * .55, w * .30, w * .10], k=w * .35, n=9)
            tips.append((e, H * r.uniform(.14, .20)))
            b = m * .5 + e * .5 + np.array([math.cos(a + 1.2) * .13 * H, math.sin(a + 1.2) * .13 * H, .07 * H])
            hang.append(m * .45 + e * .55)
            c.path([m, (m + b) / 2 + (0, 0, .01 * H), b], [w * .26, w * .18, w * .07], k=w * .2, n=6)
            tips.append((b, H * r.uniform(.10, .15)))
        tips.append((top + (0, 0, H * .32 if kind == 'umbrella' else H * .4), H * .16))
    c.push(folds((lean[0] * .4, 0, 1), 26 / H * 3.6, .008 * H, seed, .12))
    c.mesh('trunk', mat('wood'), voxel or H * .0045, root)
    if leaves:
        C = np.array([t[0] for t in tips])
        S = np.array([t[1] for t in tips]) * (1.15 if kind == 'umbrella' else 1.45)
        V, f, cc = _leaf_cards(C, int(330 * leaves), S, leaf * H / 3.6, seed, col, tip, squash=.34 if kind == 'umbrella' else .85)
        make_mesh('leaves', V, f, mat('leaf'), cc, parent=root)
    root['hang'] = [float(x) for h in hang for x in h]     # points on branches to hang things from
    return root


def bush(loc=(0, 0, 0), size=.5, seed=0, col='#6B7A4A', tip='#B9B878', flowers=None, parent=None, leaves=420):
    """Herb bush. flowers = hex for small blossoms."""
    r = np.random.default_rng(seed)
    root = empty('bush', loc, parent=parent)
    C = np.stack([r.normal(0, size * .28, 7), r.normal(0, size * .28, 7), size * r.uniform(.25, .75, 7)], 1)
    V, f, c = _leaf_cards(C, leaves // 7, size * .30, size * .17, seed, col, tip, droop=-.3, squash=.9)
    make_mesh('leaves', V, f, mat('leaf'), c, parent=root)
    for q in C:
        tube('twig', [(0, 0, 0), q * .5 + (0, 0, .02), q], [.012 * size * 2, .008 * size * 2, .003], mat('wood'), '#6E5240', 6, root, 6)
    if flowers:
        k = Clay(flowers)
        for i in range(26):
            v = r.normal(size=3)
            v /= np.linalg.norm(v)
            q = C[i % 7] + v * size * .30 * np.array([1, 1, .9])
            k.ball(q, size * .034, k=1e-3)
        k.mesh('flowers', mat('cloth'), size * .012, root)
    return root


# ------------------------------------------------------------------ air
def clouds(n=6, area=(400, 260), dist=300, height=70, size=40, seed=0, col='#FFE9D2', flat=.34):
    """Modelled clay clouds for Wander/Rise shots (the sky shader has soft ones)."""
    r = np.random.default_rng(seed)
    g = empty('clouds')
    for i in range(n):
        s = size * r.uniform(.5, 1.2)
        c = Clay(col)
        for j in range(7):
            q = (j / 6 - .5) * 2
            c.ball((q * s, r.normal(0, s * .12), s * .12 * (1 - q * q) * r.uniform(.6, 1.6)), (s * .36 * (1.15 - abs(q) * .6), s * .26, s * flat * (1.1 - abs(q) * .6)), k=s * .12)
        c.push(lumps(3.2 / s, s * .06, seed + i, 4))
        c.mesh('cloud', mat('clay'), s * .035, g, (r.uniform(-area[0], area[0]) / 2, dist + r.uniform(0, area[1]), height * r.uniform(.8, 1.4)))
    return g


def birds(n=7, loc=(0, 60, 22), spread=9, seed=0, size=.7, col='#3B3230'):
    """Small far flock in a loose line."""
    r = np.random.default_rng(seed)
    V, f = [], []
    for i in range(n):
        p = np.array(loc) + np.array([(i - n / 2) * spread / n * 1.6, abs(i - n * .35) * 1.2, -abs(i - n * .35) * spread / n * .5]) + r.normal(0, .5, 3)
        fl = r.uniform(.05, .5)
        s = size * r.uniform(.8, 1.1)
        b = len(V)
        V += [p + (0, .28 * s, 0), p + (0, -.25 * s, .02), p + (-.45 * s, .05, fl * .45 * s), p + (-1.0 * s, -.18 * s, fl * .3 * s), p + (.45 * s, .05, fl * .45 * s), p + (1.0 * s, -.18 * s, fl * .3 * s), p + (0, 0, .09 * s)]
        f += [(b, b + 2, b + 6), (b + 2, b + 1, b + 6), (b + 2, b + 3, b + 1), (b, b + 6, b + 4), (b + 4, b + 6, b + 1), (b + 4, b + 1, b + 5)]
    return make_mesh('birds', np.array(V), f, mat('cloth'), srgb(col), smooth=False)


def wisps(pts, width=.5, seed=0, strength=.18, col='#FFD9A8'):
    """Thin veil of blowing sand or warm steam along a path."""
    P = catmull(np.array(pts, float), np.linspace(0, len(pts) - 1, 60))
    r = np.random.default_rng(seed)
    n = 9
    X = np.zeros((60, n, 3))
    for j in range(n):
        q = (j / (n - 1) - .5)
        X[:, j] = P + np.array([0, 0, 1]) * (q * width * (1 + .4 * np.sin(np.linspace(0, 7, 60) + seed)))[:, None]
    q = np.linspace(-1, 1, n)
    al = (np.sin(np.linspace(0, np.pi, 60))[:, None] * (1 - q ** 2)[None]).ravel() * strength * (.7 + .6 * noise(X.reshape(-1, 3) * 1.5, seed))
    c = np.concatenate([np.tile(np.array(srgb(col)[:3]), (60 * n, 1)), np.clip(al, 0, 1)[:, None]], 1)
    return grid_mesh('wisp', X[..., 0], X[..., 1], X[..., 2], mat('veil'), c)
