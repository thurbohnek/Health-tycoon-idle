# SPDX-License-Identifier: GPL-3.0-or-later
"""Core: scene reset, numpy noise, mesh building and the clay sculptor (SDF).

Units are metres, Z is up, characters and machines face -Y.
Everything is deterministic: same arguments and seed give the same mesh.
"""
import math
import bpy
import numpy as np
from mathutils import Matrix, Vector

F = np.float32


# ---------------------------------------------------------------- colour
def srgb(h, a=1.0):
    """'#RRGGBB' (or an (r,g,b) already linear) -> linear RGBA tuple."""
    if not isinstance(h, str):
        t = tuple(float(x) for x in h)
        return t if len(t) == 4 else t[:3] + (a,)
    h = h.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255.0
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return tuple(out) + (a,)


def mix(a, b, t):
    a, b = srgb(a), srgb(b)
    return tuple(a[i] * (1 - t) + b[i] * t for i in range(4))


# ---------------------------------------------------------------- scene
def reset(seed=1):
    """Empty file, Cycles CPU with two threads. Call first in every script."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.render.threads_mode = 'FIXED'
    sc.render.threads = 2
    sc.cycles.seed = seed
    from . import materials
    materials.clear_cache()
    return sc


def link(ob, parent=None, collection=None):
    (collection or bpy.context.scene.collection).objects.link(ob)
    if parent is not None:
        ob.parent = parent
    return ob


def empty(name='group', loc=(0, 0, 0), rot_z=0.0, scale=1.0, parent=None):
    """Group node. Move/rotate/scale it to place a whole kit piece."""
    ob = bpy.data.objects.new(name, None)
    ob.empty_display_size = 0.2
    ob.location = loc
    ob.rotation_euler = (0, 0, rot_z)
    ob.scale = (scale,) * 3 if np.isscalar(scale) else scale
    return link(ob, parent)


def place(ob, loc=None, rot_z=None, scale=None, parent=None):
    if parent is not None:
        ob.parent = parent
    if loc is not None:
        ob.location = loc
    if rot_z is not None:
        ob.rotation_euler = (0, 0, rot_z)
    if scale is not None:
        ob.scale = (scale,) * 3 if np.isscalar(scale) else scale
    return ob


def children(ob):
    out = [ob]
    for c in ob.children:
        out += children(c)
    return out


def instance(ob, loc, rot_z=0.0, scale=1.0, parent=None):
    """Cheap linked copy of a whole piece (shares mesh data)."""
    def rec(o, par):
        n = o.copy()
        bpy.context.scene.collection.objects.link(n)
        n.parent = par
        for c in o.children:
            rec(c, n)
        return n
    n = rec(ob, parent)
    return place(n, loc, rot_z, scale)


def bbox(ob):
    """World bounding box (lo, hi) of a piece and its children."""
    bpy.context.view_layer.update()
    pts = [c.matrix_world @ Vector(v) for c in children(ob)
           if c.type == 'MESH' for v in c.bound_box]
    a = np.array(pts)
    return a.min(0), a.max(0)


# ---------------------------------------------------------------- noise
_rng = np.random.default_rng(7)
_P = np.concatenate([_rng.permutation(256)] * 3).astype(np.int32)
_G = _rng.normal(size=(256, 3)).astype(F)
_G /= np.linalg.norm(_G, axis=1, keepdims=True)


def noise(p, seed=0):
    """Gradient noise, p is (N,3). About -0.9..0.9."""
    p = np.asarray(p, F) + F(seed * 17.371)
    i = np.floor(p).astype(np.int32)
    f = p - i
    i &= 255
    u = f * f * f * (f * (f * 6 - 15) + 10)
    out = np.zeros(len(p), F)
    for dx in (0, 1):
        wx = u[:, 0] if dx else 1 - u[:, 0]
        hx = _P[i[:, 0] + dx]
        for dy in (0, 1):
            wy = wx * (u[:, 1] if dy else 1 - u[:, 1])
            hy = _P[hx + i[:, 1] + dy]
            for dz in (0, 1):
                g = _G[_P[hy + i[:, 2] + dz] & 255]
                dot = (g[:, 0] * (f[:, 0] - dx) + g[:, 1] * (f[:, 1] - dy)
                       + g[:, 2] * (f[:, 2] - dz))
                out += wy * (u[:, 2] if dz else 1 - u[:, 2]) * dot
    return out * 1.6


def fbm(p, octaves=4, seed=0, gain=0.5):
    p = np.asarray(p, F)
    out, a, s = np.zeros(len(p), F), 1.0, 0.0
    for o in range(octaves):
        out += a * noise(p * (2 ** o), seed + o * 3)
        s += a
        a *= gain
    return out / s


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- mesh
def make_mesh(name, verts, faces, mat=None, cols=None, smooth=True, parent=None,
              loc=(0, 0, 0)):
    """verts (N,3); faces (M,4) or (M,3) array or a list of tuples."""
    me = bpy.data.meshes.new(name)
    verts = np.asarray(verts, F).reshape(-1, 3)
    if isinstance(faces, np.ndarray) and len(faces):
        m, k = faces.shape
        me.vertices.add(len(verts))
        me.vertices.foreach_set('co', verts.ravel())
        me.loops.add(m * k)
        me.loops.foreach_set('vertex_index', faces.astype(np.int32).ravel())
        me.polygons.add(m)
        me.polygons.foreach_set('loop_start', np.arange(0, m * k, k, dtype=np.int32))
        me.update(calc_edges=True)
    else:
        me.from_pydata(verts.tolist(), [], [tuple(int(i) for i in f) for f in faces])
    me.validate()
    if cols is not None:
        set_colors(me, cols)
    if smooth:
        me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    if mat is not None:
        me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    return link(ob, parent)


def set_colors(me, cols):
    """Vertex colours 'Col' (linear). One colour or (N,3|4) array."""
    n = len(me.vertices)
    c = np.asarray(cols, F)
    if c.ndim == 1:
        c = np.tile(np.asarray(srgb(tuple(c)), F), (n, 1))
    if c.shape[1] == 3:
        c = np.concatenate([c, np.ones((n, 1), F)], 1)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', c.ravel())
    me.color_attributes.active_color = at
    return me


def grid_mesh(name, X, Y, Z, mat=None, cols=None, parent=None):
    """Structured grid from three (n,m) arrays."""
    n, m = X.shape
    v = np.stack([X, Y, Z], -1).reshape(-1, 3)
    i = np.arange(n * m).reshape(n, m)
    f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    a, b, c = v[f[0, 0]], v[f[0, 1]], v[f[0, 2]]
    if np.cross(b - a, c - a)[2] < 0:
        f = f[:, ::-1]
    return make_mesh(name, v, f, mat, cols, parent=parent)


def lathe(name, profile, mat=None, col='#CCCCCC', seg=48, wobble=0.0, parent=None,
          loc=(0, 0, 0), seed=0, cap=True):
    """Pottery wheel. profile = [(radius, z), ...] from bottom to top (outside),
    may continue down the inside. wobble makes it hand-thrown."""
    pr = np.array(profile, F)
    k = len(pr)
    a = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    r = np.repeat(pr[:, 0:1], seg, 1)
    z = np.repeat(pr[:, 1:2], seg, 1)
    x, y = r * np.cos(a), r * np.sin(a)
    v = np.stack([x, y, z], -1).reshape(-1, 3)
    if wobble:
        n = noise(v * 7 + 3.1, seed)
        s = 1 + wobble * n / np.maximum(1e-3, np.abs(v[:, :2]).max(1) * 0 + 1)
        v[:, :2] *= s[:, None]
    i = np.arange(k * seg).reshape(k, seg)
    j = np.roll(i, -1, 1)
    f = np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4)
    faces = [tuple(q) for q in f]
    if cap:
        faces.append(tuple(i[0][::-1]))
        faces.append(tuple(i[-1]))
    ob = make_mesh(name, v, faces, mat, None, parent=parent, loc=loc)
    set_colors(ob.data, srgb(col))
    return ob


def box(name, size, mat=None, col='#CCCCCC', bevel=0.02, loc=(0, 0, 0), parent=None,
        rot_z=0.0, seg=3, warp=0.0, seed=0):
    """Bevelled block with its base centre at loc. warp = hand-cut unevenness."""
    sx, sy, sz = (s / 2 for s in size)
    v = np.array([(x, y, z) for x in (-sx, sx) for y in (-sy, sy)
                  for z in (0, 2 * sz)], F)
    if warp:
        v += np.random.default_rng(seed).normal(0, warp, v.shape).astype(F)
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4),
         (1, 5, 7, 3)]
    ob = make_mesh(name, v, f, mat, None, smooth=True, parent=parent, loc=loc)
    ob.rotation_euler = (0, 0, rot_z)
    set_colors(ob.data, srgb(col))
    if bevel:
        m = ob.modifiers.new('bevel', 'BEVEL')
        m.width = min(bevel, min(size) * 0.45)
        m.segments = seg
        m.harden_normals = False
        n = ob.modifiers.new('wn', 'WEIGHTED_NORMAL')
        n.keep_sharp = True
    return ob


def tube(name, pts, radii, mat=None, col='#CCCCCC', seg=12, parent=None, smooth_n=0,
         loc=(0, 0, 0)):
    """Swept tube along points with per-point radius."""
    pts = np.array(pts, F)
    radii = np.full(len(pts), radii, F) if np.isscalar(radii) else np.array(radii, F)
    if smooth_n:
        t = np.linspace(0, len(pts) - 1, smooth_n)
        pts, radii = catmull(pts, t), np.interp(t, np.arange(len(radii)), radii)
    tan = np.gradient(pts, axis=0)
    tan /= np.linalg.norm(tan, axis=1, keepdims=True) + 1e-9
    up = np.array([0, 0, 1.0])
    if abs(tan[0] @ up) > 0.9:
        up = np.array([1.0, 0, 0])
    a = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    rings = []
    nrm = np.cross(tan[0], up)
    nrm /= np.linalg.norm(nrm)
    for i in range(len(pts)):
        nrm = nrm - tan[i] * (nrm @ tan[i])
        nrm /= np.linalg.norm(nrm) + 1e-9
        b = np.cross(tan[i], nrm)
        rings.append(pts[i] + radii[i] * (np.cos(a)[:, None] * nrm + np.sin(a)[:, None] * b))
    v = np.concatenate(rings)
    i = np.arange(len(v)).reshape(len(pts), seg)
    j = np.roll(i, -1, 1)
    f = [tuple(q) for q in np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4)]
    f += [tuple(i[0][::-1]), tuple(i[-1])]
    ob = make_mesh(name, v, f, mat, None, parent=parent, loc=loc)
    set_colors(ob.data, srgb(col))
    return ob


def catmull(P, t):
    P = np.asarray(P, float)
    n = len(P)
    Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]])
    t = np.clip(np.asarray(t, float), 0, n - 1 - 1e-6)
    i = np.floor(t).astype(int)
    f = (t - i)[:, None]
    a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2
                  + (3 * b - a - 3 * c + d) * f ** 3)


def merge(obs, name=None):
    """Join mesh objects into one (applies modifiers). Fewer draw calls."""
    bpy.context.view_layer.update()
    obs = [o for o in obs if o.type == 'MESH']
    dg = bpy.context.evaluated_depsgraph_get()
    for o in obs:
        if o.modifiers:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            o.modifiers.clear()
            o.data = me
    if len(obs) < 2:
        if name and obs:
            obs[0].name = name
        return obs[0]
    with bpy.context.temp_override(active_object=obs[0], object=obs[0],
                                   selected_objects=obs, selected_editable_objects=obs):
        bpy.ops.object.join()
    if name:
        obs[0].name = name
    return obs[0]


# ---------------------------------------------------------------- sculptor
def rot(rx=0, ry=0, rz=0):
    """3x3 numpy rotation, degrees, applied X then Y then Z."""
    return np.array(Matrix.Rotation(math.radians(rz), 3, 'Z')
                    @ Matrix.Rotation(math.radians(ry), 3, 'Y')
                    @ Matrix.Rotation(math.radians(rx), 3, 'X'), F)


class Clay:
    """Sculpt with soft-blended shapes, then .mesh().

        c = Clay('#C46A4A')
        c.ball((0,0,.3), .3)
        c.limb((0,0,.5), (0,0,1), .1, .05, k=.08)      # melts into the ball
        c.ball((0,-.3,.3), .1, op='sub', k=.03)        # press a hollow
        ob = c.mesh('thing', material, voxel=.01)

    k is the blend width in metres. Colour follows the nearest shape.
    """

    def __init__(self, col='#CCCCCC'):
        self.col = srgb(col)[:3]
        self.ops = []
        self.disps = []
        self.tints = []
        self.lo = np.full(3, 1e9)
        self.hi = np.full(3, -1e9)

    def _grow(self, op, *cr):
        if op != 'add':
            return
        for c, r in cr:
            self.lo = np.minimum(self.lo, np.asarray(c, float) - r)
            self.hi = np.maximum(self.hi, np.asarray(c, float) + r)

    def _add(self, fn, op, k, col):
        self.ops.append((fn, op, F(max(k, 1e-5)), None if col is None
                         else np.array(srgb(col)[:3], F)))
        return self

    def ball(self, c, r, R=None, op='add', k=0.02, col=None):
        """Sphere (r number) or ellipsoid (r = (x,y,z)), R 3x3 rotation."""
        c = np.array(c, F)
        if np.isscalar(r):
            self._grow(op, (c, r))
            return self._add(lambda p: np.linalg.norm(p - c, axis=1) - F(r), op, k, col)
        r = np.array(r, F)
        self._grow(op, (c, r.max()))

        def fn(p):
            q = p - c
            if R is not None:
                q = q @ R
            k0 = np.linalg.norm(q / r, axis=1)
            k1 = np.linalg.norm(q / (r * r), axis=1)
            return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
        return self._add(fn, op, k, col)

    def limb(self, a, b, ra, rb=None, op='add', k=0.02, col=None):
        """Round cone from a to b."""
        rb = ra if rb is None else rb
        a, b = np.array(a, F), np.array(b, F)
        self._grow(op, (a, ra), (b, rb))
        ba = b - a
        L2 = F(max(ba @ ba, 1e-9))

        def fn(p):
            pa = p - a
            h = np.clip(pa @ ba / L2, 0, 1)
            return np.linalg.norm(pa - h[:, None] * ba, axis=1) - (ra + (rb - ra) * h)
        return self._add(fn, op, k, col)

    def path(self, pts, radii, op='add', k=0.02, col=None, n=None):
        """Smooth curve of limbs as ONE shape. radii number or list."""
        pts = np.array(pts, F)
        radii = np.full(len(pts), radii, F) if np.isscalar(radii) else np.array(radii, F)
        if n:
            t = np.linspace(0, len(pts) - 1, n)
            radii = np.interp(t, np.arange(len(radii)), radii).astype(F)
            pts = catmull(pts, t).astype(F)
        self._grow(op, *[(p, r) for p, r in zip(pts, radii)])
        c0 = (pts.min(0) + pts.max(0)) / 2
        R0 = F(np.linalg.norm(pts - c0, axis=1).max() + radii.max())

        def fn(p):
            far = np.linalg.norm(p - c0, axis=1) - R0
            d = far + F(0.03)
            m = far < 0.08
            q = p[m]
            if len(q):
                e = np.full(len(q), 1e9, F)
                for i in range(len(pts) - 1):
                    ba = pts[i + 1] - pts[i]
                    pa = q - pts[i]
                    h = np.clip(pa @ ba / F(max(ba @ ba, 1e-9)), 0, 1)
                    e = np.minimum(e, np.linalg.norm(pa - h[:, None] * ba, axis=1)
                                   - (radii[i] + (radii[i + 1] - radii[i]) * h))
                d[m] = e
            return d
        return self._add(fn, op, k, col)

    def block(self, c, half, R=None, r=0.01, op='add', k=0.02, col=None):
        """Rounded box, half = half sizes, r = corner radius."""
        c, h = np.array(c, F), np.array(half, F)
        self._grow(op, (c, float(np.linalg.norm(h)) if R is not None else h))

        def fn(p):
            q = p - c
            if R is not None:
                q = q @ R
            q = np.abs(q) - (h - F(r))
            return (np.linalg.norm(np.maximum(q, 0), axis=1)
                    + np.minimum(q.max(1), 0) - F(r))
        return self._add(fn, op, k, col)

    def ring(self, c, R_big, r, R=None, op='add', k=0.02, col=None, squash=1.0):
        """Torus lying in XY. squash flattens in Z."""
        c = np.array(c, F)
        self._grow(op, (c, R_big + r))

        def fn(p):
            q = p - c
            if R is not None:
                q = q @ R
            a = np.hypot(q[:, 0], q[:, 1]) - F(R_big)
            return (np.hypot(a, q[:, 2] / F(squash)) - F(r)) * F(min(1, squash))
        return self._add(fn, op, k, col)

    def cut(self, point, normal, k=0.004):
        """Remove everything on the side the normal points to."""
        o, n = np.array(point, F), np.array(normal, F)
        n = n / np.linalg.norm(n)
        return self._add(lambda p: -((p - o) @ n), 'sub', k, None)

    def field(self, fn, lo, hi, op='add', k=0.02, col=None):
        """Any distance function of (N,3) points."""
        self._grow(op, (np.array(lo, float), 0), (np.array(hi, float), 0))
        return self._add(fn, op, k, col)

    def push(self, fn):
        """Displace the surface outwards by fn(points) metres (folds, bumps)."""
        self.disps.append(fn)
        return self

    def tint(self, fn, col):
        """Blend in a colour where fn(points) is 0..1. col may be a function."""
        self.tints.append((fn, col if callable(col) else np.array(srgb(col)[:3], F)))
        return self

    def spot(self, c, r, col, amount=1.0):
        c = np.array(c, F)
        return self.tint(lambda p: F(amount) * np.exp(-((p - c) ** 2).sum(1) / F(r * r)), col)

    def dist(self, p, want_col=False):
        d = np.full(len(p), 1e3, F)
        col = np.tile(np.array(self.col, F), (len(p), 1)) if want_col else None
        for fn, op, k, c in self.ops:
            e = fn(p)
            if op == 'add':
                h = np.clip(0.5 + 0.5 * (d - e) / k, 0, 1)
                d = d + (e - d) * h - k * h * (1 - h)
                if want_col:
                    w = np.clip(0.5 + (h - 0.5) * max(1.0, float(k) / 0.008), 0, 1)
                    cc = np.array(self.col, F) if c is None else c
                    col += (cc - col) * w[:, None]
            else:
                h = np.clip(0.5 - 0.5 * (d + e) / k, 0, 1) if op == 'sub' else \
                    np.clip(0.5 - 0.5 * (e - d) / k, 0, 1)
                g = -e if op == 'sub' else e
                if op == 'sub':
                    d = d + (g - d) * h + k * h * (1 - h)
                else:  # 'and'
                    h = np.clip(0.5 + 0.5 * (g - d) / k, 0, 1)
                    d = d + (g - d) * h + k * h * (1 - h)
                if want_col and c is not None:
                    col += (c - col) * h[:, None]
        for fn in self.disps:
            near = np.abs(d) < 0.12
            if near.any():
                d[near] -= fn(p[near]).astype(F)
        if want_col:
            for fn, c in self.tints:
                w = np.clip(fn(p), 0, 1)[:, None]
                col += ((c(p) if callable(c) else c) - col) * w
            return d, col
        return d

    def arrays(self, voxel=0.012, pad=None):
        """Surface nets -> (verts, quads, colours)."""
        B = 6
        pad = voxel * 3 + 0.03 if pad is None else pad
        lo = self.lo - pad
        n = np.ceil((self.hi + pad - lo) / (voxel * B)).astype(int)
        # coarse pass: which blocks can hold surface
        ax = [lo[i] + (np.arange(n[i]) + 0.5) * voxel * B for i in range(3)]
        C = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3).astype(F)
        dc = self.dist(C)
        near = np.abs(dc) < voxel * B * 1.25 + 0.012
        shape = tuple(n * B)
        D = np.where(dc > 0, F(1), F(-1)).reshape(tuple(n))
        D = D.repeat(B, 0).repeat(B, 1).repeat(B, 2)
        ids = np.argwhere(near.reshape(tuple(n))) * B
        off = np.stack(np.meshgrid(*[np.arange(B)] * 3, indexing='ij'), -1).reshape(-1, 3)
        for s in range(0, len(ids), 1500):
            I = (ids[s:s + 1500, None, :] + off[None]).reshape(-1, 3)
            P = (lo + (I + 0.5) * voxel).astype(F)
            D[I[:, 0], I[:, 1], I[:, 2]] = self.dist(P)
        D[0], D[-1], D[:, 0], D[:, -1], D[:, :, 0], D[:, :, -1] = (1,) * 6
        S = D < 0
        # cells with a sign change
        cs = np.zeros(tuple(x - 1 for x in shape), np.int8)
        co = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]
        sl = lambda a, m: slice(a, m - 1 + a)
        for a, b, c in co:
            cs += S[sl(a, shape[0]), sl(b, shape[1]), sl(c, shape[2])]
        act = np.argwhere((cs > 0) & (cs < 8))
        if not len(act):
            raise ValueError('empty sculpt: surface not found')
        idx = np.full(cs.shape, -1, np.int32)
        idx[act[:, 0], act[:, 1], act[:, 2]] = np.arange(len(act))
        dv = {c: D[act[:, 0] + c[0], act[:, 1] + c[1], act[:, 2] + c[2]] for c in co}
        acc, cnt = np.zeros((len(act), 3), F), np.zeros(len(act), F)
        for i in range(8):
            for j in range(i + 1, 8):
                a, b = np.array(co[i]), np.array(co[j])
                if np.abs(a - b).sum() != 1:
                    continue
                da, db = dv[co[i]], dv[co[j]]
                m = (da < 0) != (db < 0)
                t = np.where(m, da / np.where(m, da - db, 1), 0)
                acc += np.where(m[:, None], a + t[:, None] * (b - a), 0)
                cnt += m
        V = (lo + (act + acc / cnt[:, None] + 0.5) * voxel).astype(F)
        quads = []
        for axis in range(3):
            s = [slice(None)] * 3
            s[axis] = slice(0, -1)
            t = [slice(None)] * 3
            t[axis] = slice(1, None)
            A, Bb = S[tuple(s)], S[tuple(t)]
            e = np.argwhere(A != Bb)
            u, w = (axis + 1) % 3, (axis + 2) % 3
            e = e[(e[:, u] > 0) & (e[:, w] > 0) & (e[:, u] < shape[u] - 1)
                  & (e[:, w] < shape[w] - 1)]
            q = []
            for du, dw in ((1, 1), (0, 1), (0, 0), (1, 0)):
                c = e.copy()
                c[:, u] -= du
                c[:, w] -= dw
                q.append(idx[c[:, 0], c[:, 1], c[:, 2]])
            q = np.stack(q, 1)
            flip = ~A[e[:, 0], e[:, 1], e[:, 2]]
            q[flip] = q[flip][:, ::-1]
            quads.append(q)
        Q = np.concatenate(quads)
        # relax then project back on the true surface: clean clay, no steps
        for _ in range(2):
            s = np.zeros_like(V)
            c = np.zeros(len(V), F)
            for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)):
                np.add.at(s, Q[:, a], V[Q[:, b]])
                np.add.at(c, Q[:, a], 1)
                np.add.at(s, Q[:, b], V[Q[:, a]])
                np.add.at(c, Q[:, b], 1)
            V = V * F(0.5) + s / np.maximum(c, 1)[:, None] * F(0.5)
            e = F(voxel * 0.5)
            d0 = self.dist(V)
            g = np.stack([self.dist(V + np.eye(3, dtype=F)[i] * e) - d0
                          for i in range(3)], 1) / e
            g2 = np.maximum((g * g).sum(1), 0.25)
            st = np.clip(d0 / g2, -voxel, voxel)
            V = V - st[:, None] * g
        _, col = self.dist(V, True)
        return V, Q, col

    def mesh(self, name, mat=None, voxel=0.012, parent=None, loc=(0, 0, 0)):
        V, Q, C = self.arrays(voxel)
        return make_mesh(name, V, Q, mat, C, parent=parent, loc=loc)


def folds(axis=(0, 0, 1), freq=9.0, amp=0.012, seed=0, stretch=0.12, where=None):
    """Cloth folds running along axis, for Clay.push()."""
    a = np.array(axis, F)
    a = a / np.linalg.norm(a)

    def fn(p):
        s = p @ a
        q = p - a * (s * F(1 - stretch))[:, None]
        n = noise(q * F(freq), seed)
        r = 1 - np.abs(n) * F(1.9)
        v = F(amp) * (r - F(0.35)) + F(amp * 0.35) * noise(q * F(freq * 2.2), seed + 5)
        return v if where is None else v * where(p)
    return fn


def lumps(freq=4.0, amp=0.03, seed=0, octaves=3):
    """Organic unevenness, for Clay.push()."""
    return lambda p: F(amp) * fbm(p * F(freq), octaves, seed)
