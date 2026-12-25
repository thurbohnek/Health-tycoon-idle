# SPDX-License-Identifier: GPL-3.0-or-later
"""Builds every model for b-3d.html with the kit in art/blender and packs them.
  /opt/blend/v/bin/python models.py <group|name,name> <outdir>
groups: people people2 props water herb. One .npz-like pair per model: <name>.json + <name>.bin
Blender axes: Z up, front faces -Y. The game turns them itself."""
import json, math, os, sys, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..', '..', '..', 'art', 'blender')))
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from kit import *
from kit.core import box, tube, lathe, grid_mesh, make_mesh, merge, noise, fbm, smoothstep, mix, folds, lumps, children, empty, srgb, rot
from kit import items, machines, nature, people, buildings
from kit.nature import _leaf_cards, rock
F = np.float32
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)

KIND = {'leaf': 'L', 'glaze': 'G', 'metal': 'G'}
_dirs = None


def dirs(n=40):
    global _dirs
    if _dirs is None:
        i = np.arange(n) + .5
        ph, th = np.arccos(1 - 2 * i / n), math.pi * (1 + 5 ** .5) * i
        _dirs = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1)
    return _dirs


def srgb8(c):
    c = np.clip(c, 0, 1)
    s = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
    return np.round(s * 255).astype(np.uint8)


def gather(root):
    """-> list of (kind, V, N, C, T, extra) after modifiers, world space."""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    out = []
    for o in children(root):
        if o.type != 'MESH':
            continue
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        me.calc_loop_triangles()
        n = len(me.vertices)
        if not n or not len(me.loop_triangles):
            continue
        v = np.empty(n * 3, F); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
        nn = np.empty(n * 3, F); me.vertices.foreach_get('normal', nn); nn = nn.reshape(-1, 3)
        t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', t); t = t.reshape(-1, 3)
        M = np.array(o.matrix_world)
        v = v @ M[:3, :3].T + M[:3, 3]
        nn = nn @ np.linalg.inv(M[:3, :3]); nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9
        if np.linalg.det(M[:3, :3]) < 0:
            t = t[:, ::-1]
        at = me.color_attributes.get('Col')
        ms = o.material_slots[0].material if o.material_slots else None
        kind = ms.name.split('_')[1].split('.')[0] if ms and '_' in ms.name else 'clay'
        c = np.ones((n, 4), F) * .8
        if at is not None and at.domain == 'POINT':
            q = np.empty(n * 4, F); at.data.foreach_get('color', q); c = q.reshape(-1, 4)
        elif ms and ms.node_tree:
            a = next((x for x in ms.node_tree.nodes if x.type == 'RGB'), None)
            if a: c[:] = tuple(a.outputs[0].default_value)
        out.append([KIND.get(kind, 'S'), v, nn, c[:, :3].copy(), t])
        ev.to_mesh_clear()
    return out


def ao(parts, dist, floor=True, strength=1.0):
    V, T, b = [], [], 0
    for k, v, n, c, t in parts:
        V.append(v); T.append(t + b); b += len(v)
    V = np.concatenate(V); T = np.concatenate(T)
    if floor:
        s = 60
        V = np.concatenate([V, np.array([[-s, -s, 0], [s, -s, 0], [s, s, 0], [-s, s, 0]], F)])
        T = np.concatenate([T, np.array([[b, b + 1, b + 2], [b, b + 2, b + 3]])])
    bvh = BVHTree.FromPolygons(V.tolist(), T.tolist())
    D = dirs()
    for p in parts:
        k, v, n, c, t = p
        a = np.ones(len(v), F)
        for i in range(len(v)):
            nn = n[i]
            if k == 'L':
                nn = np.array([0, 0, 1.])
            w = D @ nn
            o = Vector(v[i] + nn * dist * .012)
            hit = tot = 0.
            for j in np.nonzero(w > .08)[0]:
                tot += w[j]
                h = bvh.ray_cast(o, Vector(D[j]), dist)
                if h[0] is not None:
                    hit += w[j] * (1 - (h[3] / dist) ** 1.5 * .8)
            a[i] = 1 - hit / max(tot, 1e-6)
        a = np.clip(a, 0, 1) ** (1.15 * strength)
        # warm shade: dark places keep colour, never grey
        sh = np.array([.42, .30, .27], F)
        p[3] = c * (sh + (1 - sh) * a[:, None])


def smooth_n(v, t):
    f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    n = np.zeros_like(v)
    for i in range(3):
        np.add.at(n, t[:, i], f)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)


def write(name, parts, skin=None, meta=None):
    kinds = {}
    for i, p in enumerate(parts):
        kinds.setdefault(p[0], []).append(i)
    blob, desc = b'', []
    allv = np.concatenate([p[1] for p in parts])
    lo, hi = allv.min(0), allv.max(0)
    s = np.maximum(hi - lo, 1e-6)
    tris = 0
    for k, ids in kinds.items():
        v = np.concatenate([parts[i][1] for i in ids]); n = np.concatenate([parts[i][2] for i in ids])
        c = np.concatenate([parts[i][3] for i in ids])
        b, T = 0, []
        for i in ids:
            T.append(parts[i][4] + b); b += len(parts[i][1])
        t = np.concatenate(T)
        assert len(v) < 65536, (name, len(v))
        q = np.round((v - lo) / s * 65535).astype(np.uint16)
        d = dict(k=k, n=len(v), t=len(t), o=len(blob))
        blob += q.tobytes()
        if len(blob) % 4: blob += b'\0' * (4 - len(blob) % 4)
        blob += np.round(np.clip(n, -1, 1) * 127).astype(np.int8).tobytes() + srgb8(c).tobytes()
        if skin is not None:
            blob += skin[0].astype(np.uint8).tobytes() + skin[1].astype(np.uint8).tobytes()
            d['skin'] = 1
        if len(blob) % 4: blob += b'\0' * (4 - len(blob) % 4)
        d['i'] = len(blob)
        blob += t.astype(np.uint16).tobytes()
        if len(blob) % 4: blob += b'\0' * (4 - len(blob) % 4)
        desc.append(d); tris += len(t)
    j = dict(name=name, lo=[round(float(x), 5) for x in lo], s=[round(float(x), 5) for x in s], parts=desc, tris=tris)
    j.update(meta or {})
    json.dump(j, open(f'{OUT}/{name}.json', 'w'))
    open(f'{OUT}/{name}.bin', 'wb').write(blob)
    print(f'{name:14s} {tris:6d} tris {len(blob) / 1024:7.1f} kB', flush=True)


def static(name, root, tris=None, dist=.6, floor=True, strength=1.0, keep=()):
    ms = [o for o in children(root) if o.type == 'MESH']
    if tris:
        cnt = {o: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in ms}
        leaf = [o for o in ms if o.material_slots and '_leaf' in o.material_slots[0].material.name and 'leaves' in o.name]
        budget = tris - sum(cnt[o] for o in leaf)
        rest = [o for o in ms if o not in leaf]
        # give small parts a bit more than their share
        w = {o: cnt[o] ** .72 for o in rest}
        tw = sum(w.values())
        for o in rest:
            r = budget * w[o] / tw / max(cnt[o], 1)
            if r < 1:
                m = o.modifiers.new('d', 'DECIMATE'); m.ratio = max(r, .004)
    p = gather(root)
    ao(p, dist, floor, strength)
    write(name, p)


# ---------------------------------------------------------------- people
def human(name, tris, **kw):
    kw.setdefault('detail', 'mid')
    arm, ob = people.rigged(tris=round(tris * 1.32), anims=(), **kw)
    parts = gather(ob)
    k, v, n, c, t = parts[0]
    G = {g.index: g.name for g in ob.vertex_groups}
    names = [b[0] for b in people.BONES]
    I, W = np.zeros((len(v), 2), int), np.zeros((len(v), 2))
    for i, vv in enumerate(ob.data.vertices):
        gs = sorted(((g.weight, names.index(G[g.group])) for g in vv.groups), reverse=True)[:2]
        for j, (w, b) in enumerate(gs):
            I[i, j], W[i, j] = b, w
    W /= np.maximum(W.sum(1, keepdims=True), 1e-6)
    w0 = np.round(W[:, 0] * 255)
    W8 = np.stack([w0, 255 - w0], 1)
    ao(parts, .22, False, .9)
    write(name, parts, (I, W8), dict(body={k: float(x) for k, x in people.BODIES[kw['body']].items()}))


def tun(col, trim, length=.8, sleeve=.55, belt='#6B4630', **k):
    return dict(kind='tunic', col=col, trim=trim, length=length, sleeve=sleeve, belt=belt, **k)


def sh(col, trim, slant=.5, **k):
    return dict(kind='shawl', col=col, trim=trim, slant=slant, **k)


P1 = {
 'healer': dict(tris=4200, body='adult', who='healer', seed=1),
 'helperA': dict(tris=3000, body='curvy', seed=21, wear=[tun('#E4D2B0', '#7E8F4E', .92, .5, '#6E7F4E')], look=dict(skin='#C98F6A', hair='bun', hair_col='#3B2417', beard=0, smile=.6)),
 'helperB': dict(tris=3000, body='broad', seed=22, wear=[tun('#D8C39A', '#2F7F8C', .7, .4, '#2F5A5E')], look=dict(skin='#5A3826', hair='crop', hair_col='#1D1512', beard=1.0, smile=.6)),
 'runner': dict(tris=2800, body='teen', seed=23, wear=[tun('#A9B56B', '#E9DDC4', .5, .35, '#5B3D2B')], look=dict(skin='#A66B48', hair='curly', hair_col='#2A1A14', beard=0, smile=.7)),
 'travW': dict(tris=3000, body='tall', seed=31, wear=[tun('#2F7F8C', '#A9E3EC', .98, .8, '#1F4F63'), sh('#A9D8DE', '#1F6F8B', -.5)], look=dict(skin='#7A4A32', hair='braid', hair_col='#1D1512', beard=0, smile=.5)),
 'travM': dict(tris=3000, body='round', seed=32, wear=[tun('#6E8F3E', '#E4D9A0', .75, .6, '#5B3D2B'), sh('#C9A05A', '#4F7A2E', .5)], look=dict(skin='#D8A07C', hair='short', hair_col='#8A5A38', beard=1.6, smile=.6), hat='straw'),
 'p1': dict(tris=2300, body='elder', seed=41, wear=[tun('#7F8FA0', '#E9DDC4', .95, .8), sh('#B9A2B8', '#6A5F87', .4)], look=dict(skin='#D9A886', hair='bun', hair_col='#D8D4CC', beard=0)),
 'p2': dict(tris=2000, body='child', seed=42, wear=[tun('#D9A03F', '#8C3524', .55, .35)], look=dict(skin='#8A5638', hair='afro', hair_col='#241712', beard=0)),
 'p3': dict(tris=2300, body='round', seed=43, wear=[tun('#8B4A3A', '#E3C79A', .7, .45)], look=dict(skin='#C98F6A', hair='fringe', hair_col='#5B3A28', beard=.4)),
 'p4': dict(tris=2300, body='tall', seed=44, wear=[tun('#5F6B52', '#D8B070', .6, .35), sh('#8B5A3C', '#CDB08A', -.5)], look=dict(skin='#4A2D20', hair='crop', hair_col='#15100E', beard=.3)),
}
P2 = {
 'p5': dict(tris=2300, body='curvy', seed=45, wear=[tun('#4F6F8C', '#F0E6D2', .98, .9), dict(kind='scarf', col='#C76F4A')], look=dict(skin='#A66B48', hair='none', beard=0)),
 'p6': dict(tris=2300, body='broad', seed=46, wear=[tun('#B98A5A', '#5B2F45', .62, .35)], look=dict(skin='#E3B393', hair='curly', hair_col='#A5532E', beard=1.8)),
 'p7': dict(tris=2100, body='teen', seed=47, wear=[tun('#A6627A', '#EBD3B0', .75, .4)], look=dict(skin='#6B4430', hair='braid', hair_col='#1D1512', beard=0)),
 'p8': dict(tris=2300, body='short', seed=48, wear=[tun('#6E7F87', '#CDB08A', .5, .5), dict(kind='cloak', col='#54606B', length=.6)], look=dict(skin='#D8A07C', hair='none', hair_col='#C9C4BA', beard=1.4)),
 # clothes of the clay town
 'healer2': dict(tris=4200, body='adult', seed=1, age='first_clinics', wear=[tun('#FBF4E6', '#E2674A', .98, .55, '#C9983C'), sh('#E2674A', '#FFE3C0', .62, back=.45)], look=dict(skin='#8A5638', hair='topknot', hair_col='#241712', beard=.35, smile=.7, nose=(.5, 1.02))),
 'c1': dict(tris=2300, body='adult', seed=61, wear=[tun('#F3ECDC', '#2F7F8C', .98, .5, '#2F7F8C')], look=dict(skin='#C98F6A', hair='long', hair_col='#2A1A14', beard=0, smile=.7), hat='band'),
 'c2': dict(tris=2300, body='slim', seed=62, wear=[tun('#2F7F8C', '#F3ECDC', .95, .4, '#D8B070'), sh('#F3ECDC', '#2F7F8C', -.5)], look=dict(skin='#5A3826', hair='crop', hair_col='#15100E', beard=.5, smile=.6)),
 'c3': dict(tris=2300, body='round', seed=63, wear=[tun('#D9853F', '#F6E3BC', .95, .5, '#7A4A30')], look=dict(skin='#E3B393', hair='bun', hair_col='#8A5A38', beard=0, smile=.7)),
 'c4': dict(tris=2300, body='elder', seed=64, wear=[tun('#E9DDC4', '#A6523A', .98, .8, '#A6523A'), sh('#C76F4A', '#F0E6D2', .5)], look=dict(skin='#7A4A32', hair='short', hair_col='#D8D4CC', beard=1.6, smile=.6)),
}


# ---------------------------------------------------------------- props
def R0(n='g'):
    return empty(n)


def props():
    g = R0(); f = machines.fire(parent=g, with_pot=False, size=.62)
    for o in list(children(f)):
        if 'flame' in o.name or 'spark' in o.name or o.type == 'LIGHT':
            bpy.data.objects.remove(o)
    yield 'fire', g, 1900, .4
    g = R0(); nature.tree('umbrella', 4, 6.2, lean=(-.20, .02), leaves=.42, parent=g, voxel=.05, leaf=.25)
    yield 'acacia', g, 5200, 1.6
    # rack for drying herbs
    g = R0(); c = Clay('#8A6242')
    for x in (-.95, .95):
        for y in (-.34, .34):
            c.limb((x * 1.08, y, 0), (x * .96, y * .05, 1.72), .05, .036)
        c.limb((x * 1.05, -.24, .5), (x * 1.05, .24, .5), .026)
    for z, y in ((1.60, 0), (.98, -.18), (.98, .18)):
        c.limb((-1.22, y, z + .02), (1.22, y, z - .02), .034)
    c.push(lumps(9, .012, 2))
    c.mesh('rack', mat('wood'), .022, g)
    t = Clay('#C9A873')
    for x in (-.96, .96):
        for i in range(3):
            t.ring((x, 0, 1.57 + i * .022), .055, .014)
    t.mesh('cord', mat('cloth'), .010, g)
    yield 'rack', g, 1100, .5
    g = R0(); r = np.random.default_rng(3)
    C = [(math.cos(i * 2.4) * .045, math.sin(i * 2.4) * .045, .20 + .05 * (i % 3)) for i in range(6)]
    V, f, cc = _leaf_cards(C, 13, .085, .115, 5, '#5F7F3A', '#C2D07A', droop=-.8, squash=1.4)
    make_mesh('leaves', V, f, mat('leaf'), cc, parent=g)
    c = Clay('#8F8A52'); c.limb((0, 0, 0), (0, 0, .16), .028, .022)
    c.ring((0, 0, .09), .034, .012, col='#D9774E'); c.mesh('st', mat('cloth'), .008, g)
    yield 'bundle', g, 260, .2, False
    g = R0(); rock((1.75, 1.35, 1.35), 8, '#8F857C', moss=.95, parent=g, rough=.8)
    c = Clay('#6C625C')
    yield 'stone', g, 1900, .7
    for i, (s, k) in enumerate((((.42, .34, .24), '#A08F7E'), ((.26, .30, .16), '#8E8378'), ((.6, .44, .34), '#A38C76'))):
        g = R0(); rock(s, 20 + i, k, parent=g, rough=.6); yield f'rock{i}', g, 170, .3
    g = R0(); rock((.62, .5, .16), 33, '#B7A792', parent=g, rough=.4); yield 'step', g, 170, .3
    g = R0(); items.jug(.12, .36, '#C46A3E', parent=g, band='#2F8FA8'); yield 'jug', g, 420, .3
    g = R0(); items.pot(.17, .25, '#8E4E34', parent=g, band='#8CCDB8'); yield 'pot', g, 420, .3
    g = R0(); items.pot(.10, .21, '#C98B4E', parent=g, lid=True); yield 'jarA', g, 260, .2
    g = R0(); items.pot(.11, .16, '#A9502F', parent=g, lid=True, band='#B9D477'); yield 'jarB', g, 300, .2
    g = R0(); items.bowl(.13, .08, '#A9623F', '#6F8F3E', parent=g); yield 'bowl', g, 260, .2
    def bask(r, h):
        g = R0(); c = Clay('#B98A52')
        c.limb((0, 0, r * .8), (0, 0, h), r * .82, r * .98, k=.02)
        c.cut((0, 0, h), (0, 0, 1), .01); c.limb((0, 0, h * .55), (0, 0, h * 1.6), r * .80, r * .86, op='sub', k=.01, col='#6E4A2C')
        for i in range(5):
            c.ring((0, 0, .02 + i * (h - .02) / 4), r * (.83 + .035 * i), .018, k=.01, col='#94683A' if i % 2 else '#D0A468')
        c.mesh('b', mat('cloth'), .011, g)
        return g
    yield 'basket', bask(.20, .19), 520, .3
    g = bask(.24, .22)
    C = [(math.cos(i * 2.4) * .09, math.sin(i * 2.4) * .09, .25) for i in range(5)]
    V, f, cc = _leaf_cards(C, 16, .11, .13, 5, '#5F7F3A', '#C2D07A', droop=-.8, squash=.8)
    make_mesh('leaves', V, f, mat('leaf'), cc, parent=g)
    yield 'herbbasket', g, 900, .3
    # a duck
    g = R0(); c = Clay('#F4EBD8')
    c.ball((0, .02, .10), (.105, .165, .085))
    c.limb((0, .13, .12), (0, .235, .185), .055, .016, k=.04)
    c.limb((0, -.10, .13), (0, -.135, .245), .046, .040, k=.04)
    c.ball((0, -.145, .275), .060, k=.02)
    for s in (-1, 1):
        c.ball((s * .088, .045, .125), (.030, .115, .055), k=.012, col='#D9C39A')
        c.ball((s * .046, -.175, .292), .011, k=.001, col='#1E1A18')
    c.limb((0, -.19, .262), (0, -.262, .252), .026, .021, k=.006, col='#F09A3E')
    c.mesh('duck', mat('cloth'), .008, g)
    yield 'duck', g, 620, .15, False
    # cauldron over small fire
    g = R0(); items.pot(.30, .42, '#5E3A2C', (0, 0, .34), g, soot=True, band='#B9D477')
    for i in range(3):
        a = i * 2.094 + .5
        tube('leg', [(math.cos(a) * .52, math.sin(a) * .52, 0), (math.cos(a) * -.03, math.sin(a) * -.03, 1.45)], [.034, .026], mat('wood'), '#7E5B40', 7, g, 5)
    nature.rocks([(math.cos(a) * .36, math.sin(a) * .36, 0, .17) for a in np.linspace(0, 5.6, 8)], 5, parent=g)
    yield 'cauldron', g, 1500, .4
    g = R0(); nature.bush(size=.75, seed=3, col='#4F7A2E', tip='#B9D477', parent=g, leaves=0)
    for o in children(g):
        if 'leaves' in o.name: bpy.data.objects.remove(o); break
    r = np.random.default_rng(5)
    C = np.stack([r.normal(0, .20, 8), r.normal(0, .20, 8), r.uniform(.22, .55, 8)], 1)
    V, f, cc = _leaf_cards(C, 26, .22, .22, 7, '#41702A', '#B9D477', droop=-.35, squash=.9)
    make_mesh('leaves', V, f, mat('leaf'), cc, parent=g)
    k = Clay('#E8A0B8')
    for i in range(12):
        v = r.normal(size=3); v /= np.linalg.norm(v); q = C[i % 8] + v * .22 * np.array([1, 1, .9]); q[2] = max(q[2], .2)
        k.ball(q, .034, k=1e-3, col=['#F2C0A0', '#D98AB0', '#FFF0C8'][i % 3])
    k.mesh('fl', mat('cloth'), .018, g)
    yield 'bush', g, 900, .5
    # palm
    g = R0(); c = Clay('#8A6848')
    pts = [(0, 0, -.1), (.10, 0, .9), (.30, 0, 1.9), (.62, 0, 2.85)]
    c.path(pts, [.17, .12, .105, .10], n=12, k=.03)
    for i in range(14):
        q = i / 13; z = .15 + q * 2.6
        x = .02 + .62 * q ** 1.8
        c.ring((x, 0, z), .115 - .02 * q, .022, k=.02, col='#75563C')
    for i in range(5):
        c.ball((.62 + math.cos(i * 1.26) * .13, math.sin(i * 1.26) * .13, 2.74), .065, k=.01, col='#C9782E')
    c.mesh('trunk', mat('wood'), .032, g)
    VV, FF, CC = [], [], []
    r = np.random.default_rng(2)
    for i in range(13):
        a = i * 2.4; up = r.uniform(.2, .95) if i % 2 else r.uniform(-.1, .4); L = r.uniform(1.25, 1.7)
        d = np.array([math.cos(a), math.sin(a), 0]); s = np.array([-d[1], d[0], 0])
        n = 7
        for j in range(n):
            q = j / (n - 1)
            p = np.array([.62, 0, 2.86]) + d * L * q * (1 - .12 * q) + np.array([0, 0, L * (up * q - (up * .9 + .55) * q * q)])
            w = .24 * math.sin(math.pi * min(1, .12 + q * .9)) ** .8 + .005
            b = len(VV)
            VV += [p - s * w - (0, 0, w * .55), p, p + s * w - (0, 0, w * .55)]
            col = np.array(srgb('#3F7A3A')[:3]) * (1 - q) + np.array(srgb('#B7CB62')[:3]) * q
            CC += [col * .82, col * 1.05, col * .82]
            if j:
                FF += [(b - 3, b, b + 1), (b - 3, b + 1, b - 2), (b - 2, b + 1, b + 2), (b - 2, b + 2, b - 1)]
    make_mesh('leaves', np.array(VV), np.array(FF), mat('leaf'), np.array(CC), parent=g)
    yield 'palm', g, 1400, .8
    g = R0(); nature.tree('round', 6, 3.4, lean=(.05, 0), leaves=.33, parent=g, voxel=.035, leaf=.21, col='#3F6F30', tip='#B9D477')
    yield 'roundtree', g, 3400, 1.0


# ---------------------------------------------------------------- buildings
PALE, PALE2, BLUE, TEAL = '#E3C89E', '#CFAF82', '#1F7FA0', '#6FC3D0'
RED, RED2, GREEN = '#BE6F4C', '#9C5238', '#5F8A36'


def tiles(c, band_z, h, col, col2, axis=0, step=.16):
    """paint a glazed-looking tile band"""
    def f(p):
        return ((p[:, 2] > band_z) & (p[:, 2] < band_z + h)) * 1.0
    def g(p):
        q = np.floor(p[:, axis] / step) + np.floor(p[:, 1 - axis] / step) + np.floor((p[:, 2] - band_z) / (h / 2))
        a, b = np.array(srgb(col)[:3], F), np.array(srgb(col2)[:3], F)
        return np.where((q % 2 < 1)[:, None], a, b)
    c.tint(f, g)


def grade(c, h, low, amt=.55):
    c.tint(lambda p: (1 - smoothstep(0, h, p[:, 2])) * amt, low)


def arch(c, x, y, w, h, d=.5, z=0.0, col=None, axis='y'):
    ex = (w / 2, d, h - w / 2) if axis == 'y' else (d, w / 2, h - w / 2)
    c.block((x, y, z + (h - w / 2) / 2 - .02), (ex[0], ex[1], (h - w / 2) / 2 + .02), r=.02, op='sub', k=.03, col=col)
    a, b = ((x, y - d, z + h - w / 2), (x, y + d, z + h - w / 2)) if axis == 'y' else ((x - d, y, z + h - w / 2), (x + d, y, z + h - w / 2))
    c.limb(a, b, w / 2, op='sub', k=.03, col=col)


def pool_pts(a, b, n, seed=0, wob=.05):
    t = np.linspace(0, 2 * math.pi, n, endpoint=False)
    return [(math.copysign(abs(math.cos(x)) ** .82, math.cos(x)) * a * (1 + wob * math.sin(3 * x + seed)),
             math.copysign(abs(math.sin(x)) ** .82, math.sin(x)) * b * (1 + wob * math.cos(2 * x + seed)), 0) for x in t]


def water():
    # pool: soft clay lip set with round stones
    def pool(a, b, seed, n, blue=True):
        g = R0(); c = Clay(PALE)
        P = pool_pts(a, b, 64, seed)
        c.path([(x, y, .10) for x, y, z in P + P[:1]], .20, k=.05)
        if blue:
            an = lambda p: np.arctan2(p[:, 1] / b, p[:, 0] / a)
            def f(p):
                rr = np.hypot(p[:, 0] / a, p[:, 1] / b)
                return ((rr < .985) & (p[:, 2] > .05)) * 1.0
            def cc(p):
                q = np.floor(an(p) * 13) % 2
                return np.where((q < 1)[:, None], np.array(srgb(BLUE)[:3], F), np.array(srgb(TEAL)[:3], F))
            c.tint(f, cc)
        c.push(lumps(3, .035, seed))
        c.mesh('lip', mat('clay'), .045, g)
        Q = pool_pts(a + .24, b + .24, n, seed)
        r = np.random.default_rng(seed)
        nature.rocks([(x, y, 0, r.uniform(.24, .46)) for x, y, z in Q], seed, '#B9A68C', g)
        return g
    yield 'pool', pool(2.25, 1.35, 1, 26), 4600, .5
    yield 'pool2', pool(1.25, .95, 3, 15), 2400, .5
    yield 'pond', pool(.72, .55, 5, 12, False), 1300, .4
    # low bright wall with three arches and a spout
    g = R0(); c = Clay(PALE)
    c.block((0, 0, .72), (2.35, .20, .76), r=.12)
    for x, h in ((-1.55, 1.05), (0, 1.32), (1.55, 1.05)):
        c.ball((x, 0, h * .98), (.74, .22, .46), k=.12)
        arch(c, x, 0, .86, h, .5)
    for x in (-2.35, -.78, .78, 2.35):
        c.limb((x, 0, 0), (x, 0, 1.2), .25, .19, k=.08)
        c.ball((x, 0, 1.38), .17, k=.05, col=TEAL)
    tiles(c, 1.02, .16, BLUE, TEAL)
    c.limb((0, -.10, 1.44), (0, -.46, 1.40), .13, .11, k=.05)
    c.limb((0, -.10, 1.47), (0, -.62, 1.43), .07, .075, op='sub', k=.01, col=BLUE)
    grade(c, .7, '#B98C62'); c.push(lumps(2.4, .045, 3)); c.push(lumps(9, .012, 4))
    c.cut((0, 0, -.01), (0, 0, -1))
    c.mesh('wall', mat('clay'), .042, g)
    yield 'waterwall', g, 4600, .9
    # striped sail
    def sail(w, d, z, cols, sag=.28, n=17):
        X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, n), np.linspace(-d / 2, d / 2, n), indexing='ij')
        u, v = X / w * 2, Y / d * 2
        Z = z + .35 * u * v - sag * (1 - u * u) * (1 - v * v) + .10 * v
        s = 1 - .12 * (1 - v ** 2) * np.abs(u) ** 2
        t = 1 - .12 * (1 - u ** 2) * np.abs(v) ** 2
        k = np.floor((u.ravel() + 1) * 3.99).astype(int) % 2
        C = np.where(k[:, None] == 0, np.array(srgb(cols[0])[:3]), np.array(srgb(cols[1])[:3]))
        return X * s, Y * t, Z, C
    g = R0(); X, Y, Z, C = sail(2.7, 2.1, 2.05, ('#F6EEDC', '#4FA7BC'))
    grid_mesh('leaves', X, Y, Z, mat('leaf'), C, g)
    for sx in (-1, 1):
        for sy in (-1, 1):
            z = 2.05 + .35 * sx * sy + .1 * sy
            tube('pole', [(sx * 1.45, sy * 1.12, 0), (sx * 1.34, sy * 1.04, z + .08)], [.05, .036], mat('wood'), '#8A6242', 7, g, 4)
    yield 'sail', g, 900, .8
    # drain: stepped stone channel
    g = R0(); r = np.random.default_rng(4)
    sp = []
    for i in range(9):
        for s in (-1, 1):
            sp.append((s * (.27 + .03 * r.random()), -.1 - i * .27, 0, r.uniform(.26, .36)))
    nature.rocks(sp, 9, '#C2B49E', g)
    c = Clay(PALE); c.block((0, .05, .22), (.42, .13, .26), r=.07); arch(c, 0, .05, .34, .34, .4)
    c.push(lumps(5, .02, 2)); c.mesh('gate', mat('clay'), .025, g)
    yield 'drain', g, 1900, .4
    # houses
    def house(w, d, h, seed, dome=False, up=False, tile=True, col=PALE, low='#B98C62', c1=BLUE, c2=TEAL, stair=False):
        c = Clay(col)
        c.block((0, 0, h / 2 - .1), (w / 2, d / 2, h / 2 + .1), r=.13)
        c.block((0, 0, h + .06), (w / 2 + .04, d / 2 + .04, .10), r=.05, k=.05)
        c.block((0, 0, h + .22), (w / 2 - .14, d / 2 - .14, .16), r=.04, op='sub', k=.04)
        if dome:
            c.ball((0, 0, h * .98), (w * .43, d * .43, h * .52), k=.10)
            c.ball((0, 0, h * 1.52), .11, k=.05, col=c1)
        if up:
            c.block((w * .18, d * .1, h + .5), (w * .27, d * .32, .56), r=.10, k=.04)
            c.block((w * .18, d * .1, h + 1.04), (w * .29, d * .34, .07), r=.04, k=.03)
            arch(c, w * .18, -d * .25, .34, .72, .16, h + .1, '#5B3B2C')
        arch(c, -w * .12, -d / 2, .56, 1.12, .24, 0, '#5B3B2C')
        for x in (w * .28,):
            arch(c, x, -d / 2, .30, .5, .16, h * .48, '#6B4632')
        for y in (-d * .15, d * .2):
            arch(c, w / 2, y, .26, .44, .14, h * .5, '#6B4632', 'x')
            arch(c, -w / 2, y, .26, .44, .14, h * .5, '#6B4632', 'x')
        if tile:
            tiles(c, h - .30, .17, c1, c2)
        if stair:
            for i in range(6):
                q = h * (i + 1) / 6
                c.block((w / 2 + .22, d / 2 - .2 - i * d / 7, q / 2), (.22, d / 14 + .02, q / 2), r=.03, k=.02)
        for i in range(4):
            x = -w * .36 + i * w * .24
            c.limb((x, -d / 2 - .13, h - .42), (x, -d / 2 + .1, h - .42), .036, k=.01, col='#7A5236')
        grade(c, h * .55, low, .6)
        c.push(lumps(1.9, .05, seed)); c.push(lumps(8, .012, seed + 1))
        c.cut((0, 0, -.01), (0, 0, -1))
        return c
    g = R0(); house(2.0, 1.7, 1.55, 1, up=True).mesh('h', mat('clay'), .042, g); yield 'wtA', g, 2900, .9
    g = R0(); house(2.2, 2.0, 1.25, 2, dome=True).mesh('h', mat('clay'), .045, g); yield 'wtB', g, 2500, .9
    g = R0(); house(2.6, 1.6, 1.45, 3, stair=True).mesh('h', mat('clay'), .045, g); yield 'wtC', g, 2500, .9
    # upper floor: arched water gallery on legs, water falls from its middle
    g = R0(); c = Clay(PALE)
    c.block((0, 0, 1.35), (3.3, .42, 1.36), r=.12)
    for i in range(5):
        arch(c, -2.6 + i * 1.3, 0, .94, 1.95, .8)
    c.block((0, 0, 2.86), (3.4, .5, .14), r=.06, k=.05)
    for i in range(7):
        c.limb((-3.0 + i * 1.0, -.36, 2.9), (-3.0 + i * 1.0, -.36, 3.7), .09, .07, k=.05)
        c.limb((-3.0 + i * 1.0, .36, 2.9), (-3.0 + i * 1.0, .36, 3.7), .09, .07, k=.05)
    c.block((0, 0, 3.80), (3.3, .5, .10), r=.05, k=.06)
    for x in (-2.0, 2.0):
        c.ball((x, 0, 3.86), (.85, .5, .55), k=.08)
        c.ball((x, 0, 4.46), .10, k=.05, col=BLUE)
    c.block((0, 0, 3.98), (.62, .5, .16), r=.05, k=.05, col=TEAL)
    c.block((0, -.3, 2.98), (.5, .5, .12), r=.03, op='sub', k=.02, col=BLUE)
    tiles(c, 2.62, .24, BLUE, TEAL, step=.2)
    grade(c, 1.4, '#B98C62'); c.push(lumps(1.8, .05, 5)); c.push(lumps(7, .012, 6))
    c.cut((0, 0, -.01), (0, 0, -1)); c.mesh('up', mat('clay'), .055, g)
    yield 'wtUpper', g, 5200, 1.1
    # bridge
    g = R0(); c = Clay(PALE2)
    for s in (-1, 1):
        c.path([(-1.0, s * .40, .12), (-.5, s * .40, .42), (0, s * .40, .52), (.5, s * .40, .42), (1.0, s * .40, .12)], .085, n=12, k=.05)
    c.path([(-1.05, 0, -.18), (-.5, 0, .10), (0, 0, .19), (.5, 0, .10), (1.05, 0, -.18)], .19, n=12, k=.05)
    for y in (-.2, .2):
        c.path([(-1.05, y, -.18), (-.5, y, .10), (0, y, .19), (.5, y, .10), (1.05, y, -.18)], .19, n=12, k=.05)
    for x in (-1.0, 1.0):
        for s in (-1, 1):
            c.limb((x, s * .4, 0), (x, s * .4, .34), .12, .10, k=.04); c.ball((x, s * .4, .42), .10, k=.03, col=BLUE)
    c.push(lumps(4, .03, 3)); c.cut((0, 0, -.01), (0, 0, -1)); c.mesh('br', mat('clay'), .03, g)
    yield 'bridge', g, 1300, .5


def leaves_on(g, C, n, spread, size, seed, col='#41702A', tip='#B9D477', droop=.2, squash=.5):
    V, f, cc = _leaf_cards(C, n, spread, size, seed, col, tip, droop=droop, squash=squash)
    make_mesh('leaves', V, f, mat('leaf'), cc, parent=g)


def jarrow(c, x0, x1, y, z, seed, cols=('#C98B4E', '#8E4E34', '#E6D3B0', '#6FA08F', '#D9774E', '#7E8F4E')):
    r = np.random.default_rng(seed); x = x0
    while x < x1:
        w = r.uniform(.075, .125); h = r.uniform(.17, .30); k = str(r.choice(cols))
        c.ball((x + w, y, z + h * .42), (w, w, h * .44), k=.004, col=k)
        c.limb((x + w, y, z + h * .7), (x + w, y, z + h * .92), w * .55, w * .62, k=.02, col=k)
        x += w * 2 + r.uniform(.03, .09)


def herb():
    # herb house: tall timber frame, red clay back wall with niches full of jars
    g = R0(); c = Clay(RED)
    c.block((0, 1.1, 1.45), (2.15, .24, 1.5), r=.12)
    for z in (.55, 1.25, 1.95):
        for x in (-1.45, 0, 1.45):
            c.block((x, .84, z + .20), (.58, .20, .25), r=.06, op='sub', k=.03, col='#7A3F2C')
    c.ball((0, 1.1, 2.9), (1.3, .25, .42), k=.2)
    grade(c, 1.0, '#84442E'); c.push(lumps(2.2, .05, 2)); c.push(lumps(9, .012, 3))
    c.cut((0, 0, -.01), (0, 0, -1)); c.mesh('back', mat('clay'), .045, g)
    k = Clay('#C98B4E')
    for i, z in enumerate((.54, 1.24, 1.94)):
        for j, x in enumerate((-1.45, 0, 1.45)):
            jarrow(k, x - .52, x + .36, .82, z, i * 7 + j)
    k.mesh('jars', mat('clay'), .024, g)
    w = Clay('#7E5638')
    for x in (-2.2, 2.2):
        w.path([(x * 1.02, -1.15, 0), (x, -1.12, 1.6), (x * .97, -1.05, 3.05)], [.13, .10, .08], n=8)
        w.path([(x * 1.02, .9, 0), (x, .9, 1.7), (x * .97, .9, 3.35)], [.13, .10, .08], n=8)
        w.limb((x * 1.0, -1.45, 2.92), (x * .98, 1.35, 3.30), .075)
        w.limb((x * .99, -1.1, 2.2), (x * .74, -1.1, 2.88), .05)
    for y, z in ((-1.1, 2.98), (-.1, 3.12), (.9, 3.26)):
        w.limb((-2.6, y, z), (2.6, y, z), .075)
    for i in range(7):
        x = -2.1 + i * .7
        w.limb((x, -1.5, 3.04), (x, 1.4, 3.42), .042)
    w.push(lumps(7, .02, 5)); w.mesh('frame', mat('wood'), .034, g)
    yield 'herbhouse', g, 7200, .9
    g = R0(); r = np.random.default_rng(6)
    C = [(r.uniform(-2.4, 2.4), y, 3.25 + .14 * y + r.uniform(0, .25)) for y in np.linspace(-1.5, 1.3, 7) for _ in range(6)]
    leaves_on(g, C, 34, .42, .30, 3, droop=.1, squash=.55)
    C = [(x, -1.5 + r.uniform(-.1, .1), 2.95 - q * .28) for x in np.linspace(-2.4, 2.4, 9) for q in range(int(r.integers(1, 5)))]
    leaves_on(g, C, 12, .15, .19, 4, '#4F7A2E', '#CFE08A', droop=.7, squash=1.2)
    k = Clay('#F2C0A0')
    for i in range(26):
        k.ball((r.uniform(-2.4, 2.4), r.uniform(-1.9, .6), r.uniform(3.35, 3.7)), .06, k=1e-3, col=['#F6D8A8', '#E58FA8', '#FFF2D0'][i % 3])
    k.mesh('fl', mat('cloth'), .03, g)
    yield 'herbroof', g, 4500, .9, False
    g = R0(); machines_shelf(g); yield 'shelf', g, 2100, .5
    # market stall
    g = R0(); w = Clay('#8A6242')
    for x in (-.95, .95):
        w.limb((x, -.45, 0), (x, -.45, 1.75), .05, .04); w.limb((x, .45, 0), (x, .45, 2.15), .05, .04)
    w.block((0, -.30, .78), (1.02, .36, .05), r=.02); w.block((0, -.62, .40), (.98, .03, .36), r=.02, col='#A8744A')
    w.block((0, .42, 1.25), (.95, .14, .03), r=.01)
    w.push(lumps(8, .01, 2)); w.mesh('w', mat('wood'), .026, g)
    k = Clay('#C98B4E'); jarrow(k, -.9, .8, -.34, .83, 3); jarrow(k, -.86, .74, .42, 1.28, 9); k.mesh('j', mat('clay'), .02, g)
    n = 15
    X, Y = np.meshgrid(np.linspace(-1.2, 1.2, n), np.linspace(-1.0, .62, 9), indexing='ij')
    Z = 2.10 + (Y - .5) * .30 - .07 * np.sin((X + 1.2) / 2.4 * math.pi) - .05 * np.abs(np.sin(X * 6.5)) * (Y < -.8)
    q = np.floor((X.ravel() + 1.2) / 2.401 * 7).astype(int) % 2
    grid_mesh('leaves', X, Y, Z, mat('leaf'), np.where(q[:, None] == 0, np.array(srgb('#F6E9CC')[:3]), np.array(srgb('#5F8A36')[:3])), g)
    yield 'stall', g, 2600, .6
    # tall red houses with green roofs
    def house(w, d, h, seed, floors, wy=0):
        g = R0(); c = Clay(RED if seed % 2 else '#C98058')
        for i in range(floors):
            s = 1 - .13 * i; z = h / floors
            c.block((0, i * d * .07, z * (i + .5)), (w / 2 * s, d / 2 * s, z / 2 + .08), r=.11, k=.05)
            c.block((0, i * d * .07, z * (i + 1)), (w / 2 * s + .07, d / 2 * s + .07, .07), r=.04, k=.04, col=RED2)
            fy = i * d * .07 - d / 2 * s
            for j, x in enumerate((-w * .24 * s, w * .24 * s)):
                if i == 0 and j == 0:
                    arch(c, x, fy, .54, 1.10, .24, 0, '#4E2C20')
                else:
                    arch(c, x, fy, .34, .56, .16, z * i + z * .34, '#5B3324')
            arch(c, w / 2 * s, i * d * .07, .3, .5, .14, z * i + z * .36, '#5B3324', 'x')
            arch(c, -w / 2 * s, i * d * .07, .3, .5, .14, z * i + z * .36, '#5B3324', 'x')
        grade(c, h * .4, '#7E402C', .6); c.push(lumps(1.9, .05, seed)); c.push(lumps(8, .012, seed + 1))
        c.cut((0, 0, -.01), (0, 0, -1)); c.mesh('h', mat('clay'), .045, g)
        r = np.random.default_rng(seed); s = 1 - .13 * (floors - 1); y0 = (floors - 1) * d * .07
        C = [(r.uniform(-.42, .42) * w * s, y0 + r.uniform(-.42, .42) * d * s, h + .16 + r.uniform(0, .12)) for _ in range(12)]
        for i in range(1, floors):
            z = h / floors * i; q = 1 - .13 * (i - 1)
            C += [(x * w * q, (i - 1) * d * .07 - d / 2 * q + .02, z + .10) for x in np.linspace(-.42, .42, 5)]
        leaves_on(g, C, 15, .26, .22, seed, droop=.35, squash=.6)
        return g
    yield 'htA', house(1.9, 1.7, 3.1, 1, 2), 3300, .9
    yield 'htB', house(2.1, 1.8, 4.5, 2, 3), 3900, .9
    # terraces: three wide planted steps with shelf wall
    def terrace(z0, lv, seed, wbase=5.6):
        g = R0(); c = Clay(RED)
        for i in range(lv):
            w = wbase * (1 - .20 * i); y = i * .85
            c.block((0, y + .9, z0 + 1.25 * (i + .5)), (w / 2, .95 + .2, .66), r=.10, k=.03)
            c.block((0, y - .22, z0 + 1.25 * (i + 1) + .05), (w / 2 + .04, .10, .15), r=.05, k=.03, col=RED2)
            m = int(w / 1.05)
            for j in range(m):
                x = (j - (m - 1) / 2) * w / m
                if (i + j) % 2:
                    c.block((x, y - .25, z0 + 1.25 * i + .62), (.36, .22, .30), r=.05, op='sub', k=.02, col='#6E3826')
                else:
                    arch(c, x, y - .25, .58, .98, .3, z0 + 1.25 * i, '#5B3324')
        grade(c, 1.2, '#7E402C', .6); c.push(lumps(1.7, .05, seed)); c.push(lumps(8, .012, seed + 1))
        c.cut((0, 0, -.01), (0, 0, -1)); c.mesh('t', mat('clay'), .055, g)
        k = Clay('#C98B4E'); hasj = False
        for i in range(lv):
            w = wbase * (1 - .20 * i); y = i * .85; m = int(w / 1.05)
            for j in range(m):
                if (i + j) % 2:
                    x = (j - (m - 1) / 2) * w / m; jarrow(k, x - .32, x + .16, y - .16, z0 + 1.25 * i + .34, i * 9 + j); hasj = True
        if hasj: k.mesh('j', mat('clay'), .026, g)
        r = np.random.default_rng(seed); C = []
        for i in range(lv):
            w = wbase * (1 - .20 * i); y = i * .85
            C += [(x, y - .12 + r.uniform(-.12, .18), z0 + 1.25 * (i + 1) + .20 + r.uniform(0, .12)) for x in np.linspace(-w / 2 + .15, w / 2 - .15, int(w * 2.6))]
        leaves_on(g, C, 15, .25, .22, seed, droop=.25, squash=.7)
        return g
    yield 'terrace', terrace(0, 3, 4), 6400, 1.0
    # upper floor for the herb town: roof garden pavilion
    g = R0(); c = Clay(RED)
    c.block((0, 0, .06), (1.75, 1.0, .12), r=.05, col=RED2)
    for x in (-1.45, -.5, .5, 1.45):
        for y in (-.75, .75):
            c.limb((x, y, 0), (x, y, 1.45), .10, .08, k=.05)
    c.block((0, 0, 1.52), (1.8, 1.05, .10), r=.05, k=.05, col=RED2)
    c.block((0, 0, 1.95), (1.1, .7, .40), r=.10, k=.05)
    for x in (-.6, 0, .6):
        arch(c, x, -.7, .34, .56, .2, 1.68, '#5B3324')
    c.block((0, 0, 2.40), (1.2, .8, .07), r=.03, k=.04, col=RED2)
    c.push(lumps(2.4, .04, 7)); c.mesh('u', mat('clay'), .042, g)
    r = np.random.default_rng(8)
    leaves_on(g, [(r.uniform(-1.1, 1.1), r.uniform(-.7, .7), 2.55) for _ in range(14)] + [(x, -1.0, 1.55 - .16 * j) for x in np.linspace(-1.7, 1.7, 8) for j in range(1 + int(x * 7) % 3)], 16, .24, .22, 9, droop=.3, squash=.8)
    yield 'htUpper', g, 3600, .8, False
    # drying tower: open timber floors with hanging bundles
    g = R0(); w = Clay('#8A6040'); H = 6.6
    for sx in (-1, 1):
        for sy in (-1, 1):
            w.limb((sx * .95, sy * .95, 0), (sx * .52, sy * .52, H), .11, .07)
    for i in range(5):
        z = 1.1 + i * 1.25; q = .95 - .43 * z / H + .16
        w.block((0, 0, z), (q, q, .05), r=.02, col='#A8784E')
        if i < 4:
            for s in (-1, 1):
                w.limb((-q * .9 * s, -q * .86, z), (q * .82 * s, -q * .80, z + 1.2), .035)
    w.push(lumps(6, .012, 3)); w.mesh('w', mat('wood'), .036, g)
    c = Clay(RED); c.limb((0, 0, H - .05), (0, 0, H + 1.0), .95, .06, k=.02); c.block((0, 0, H - .6), (1.4, 1.4, .56), op='sub', r=.01, k=.02)
    c.push(folds((0, 0, 1), 8, .03, 2)); c.mesh('cap', mat('clay'), .045, g)
    r = np.random.default_rng(4); C = []
    for i in range(1, 5):
        z = 1.1 + i * 1.25; q = .95 - .43 * z / H
        for a in range(8):
            t = a * math.pi / 4; C.append((max(-q, min(q, math.cos(t) * q * 1.3)), max(-q, min(q, math.sin(t) * q * 1.3)), z - .34))
    leaves_on(g, C, 14, .15, .22, 5, '#5F7F3A', '#D8D07A', droop=1.3, squash=1.6)
    yield 'dryer', g, 3400, .7


def machines_shelf(g):
    w = Clay('#9A6F4A')
    for x in (-.72, .72):
        w.block((x, 0, .85), (.04, .19, .86), r=.015, col='#7E5638')
    for z in (.12, .60, 1.08, 1.56):
        w.block((0, 0, z), (.74, .20, .028), r=.01)
    w.push(lumps(9, .008, 1)); w.mesh('w', mat('wood'), .02, g)
    k = Clay('#C98B4E')
    for i, z in enumerate((.15, .63, 1.11, 1.59)):
        jarrow(k, -.66, .5, 0, z, 20 + i)
    k.mesh('j', mat('clay'), .018, g)


if __name__ == '__main__':
    what = sys.argv[1]
    only = None
    G = dict(people=P1, people2=P2, props=props, water=water, herb=herb)
    if what not in G:
        only = what.split(',')
    t0 = time.time()
    for gn, G1 in G.items():
        if only is None and gn != what:
            continue
        if isinstance(G1, dict):
            for n, kw in G1.items():
                if only and n not in only: continue
                reset(); human(n, **kw)
        else:
            reset()
            for n, root, tris, dist, *fl in G1():
                if only is None or n in only:
                    static(n, root, tris, dist, *(fl or [True]))
    print('seconds', round(time.time() - t0))
