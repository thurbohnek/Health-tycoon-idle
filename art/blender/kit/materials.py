# SPDX-License-Identifier: GPL-3.0-or-later
"""Living Glaze materials. Colour comes from the vertex colours ('Col') that every
kit mesh carries, so ONE material serves many objects.

    mat('clay')                 matte, dry clay (needs help / not upgraded)
    mat('glaze')                same colour under glossy glaze (healed / upgraded)
    mat('seam', strength=8)     the glowing Lifeline
"""
import bpy
from .core import srgb

SEAM, DAWN, CELADON = '#FFB59A', '#FF8F70', '#8CCDB8'
INK, LINEN, COPPER = '#12343B', '#FFF4E2', '#9A4B2C'

_cache = {}


def clear_cache():
    _cache.clear()


class Nodes:
    """Tiny helper: n('ShaderNodeX', input=value_or_socket, _prop=value)."""

    def __init__(self, tree):
        self.t = tree

    def __call__(self, kind, _in=None, **kw):
        n = self.t.nodes.new('ShaderNode' + kind)
        for k, v in kw.items():
            setattr(n, k, v)
        for k, v in (_in or {}).items():
            s = n.inputs[k]
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, s)
            else:
                s.default_value = v
        return n

    def math(self, op, a, b=0.0, c=0.0, clamp=False):
        n = self('Math', {0: a, 1: b, 2: c}, operation=op)
        n.use_clamp = clamp
        return n.outputs[0]

    def vec(self, op, a, b=(0, 0, 0)):
        n = self('VectorMath', {0: a, 1: b}, operation=op)
        return n.outputs['Value'] if op in ('DOT_PRODUCT', 'LENGTH') else n.outputs[0]

    def mix(self, f, a, b, blend='MIX'):
        n = self('Mix', data_type='RGBA', blend_type=blend)
        s = [i for i in n.inputs if i.type == 'RGBA']
        for i, (sock, v) in enumerate(((n.inputs[0], f), (s[0], a), (s[1], b))):
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, sock)
            else:
                sock.default_value = v if i == 0 else srgb(v)
        return [o for o in n.outputs if o.type == 'RGBA'][0]

    def ramp(self, f, stops, interp='EASE'):
        n = self('ValToRGB', {0: f})
        r = n.color_ramp
        r.interpolation = interp
        while len(r.elements) < len(stops):
            r.elements.new(1.0)
        for e, (p, c) in zip(r.elements, stops):
            e.position = p
            e.color = srgb(c) if not isinstance(c, (int, float)) else (c, c, c, 1)
        return n.outputs[0]

    def noise(self, vec, scale, detail=3.0, rough=0.5):
        return self('TexNoise', {'Vector': vec, 'Scale': scale, 'Detail': detail,
                                 'Roughness': rough}).outputs[0]


def _new(name):
    m = bpy.data.materials.new('LG_' + name)
    if not m.node_tree:
        m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    n = Nodes(t)
    out = n('OutputMaterial')
    return m, n, out


KINDS = ('clay', 'skin', 'cloth', 'hair', 'leaf', 'wood', 'stone', 'metal', 'glaze',
         'plastic', 'pearl', 'soft', 'glass', 'water', 'sand', 'seam', 'screen',
         'flame', 'ember', 'ghost', 'veil')


def mat(kind='clay', **o):
    """Get a material. Options (by kind): strength, rough, bump, col, alpha."""
    key = (kind, tuple(sorted(o.items())))
    if key in _cache:
        return _cache[key]
    m, n, out = _new(kind)
    L = n.t.links
    attr = n('Attribute', attribute_name='Col').outputs['Color']
    if 'col' in o:
        attr = n('RGB').outputs[0]
        attr.default_value = srgb(o['col'])
    P = n('TexCoord').outputs['Object']
    bump_amt = o.get('bump', 1.0)

    def principled(base, rough, height=None, bump=0.2, dist=0.004, **kw):
        ins = {'Base Color': base, 'Roughness': o.get('rough', rough)}
        ins.update({k.replace('_', ' '): v for k, v in kw.items()})
        if height is not None and bump * bump_amt > 0:
            b = n('Bump', {'Strength': bump * bump_amt, 'Distance': dist, 'Height': height})
            ins['Normal'] = b.outputs[0]
        b = n('BsdfPrincipled', ins)
        L.new(b.outputs[0], out.inputs[0])
        return b

    def vary(c, scale, amt, seed=0.0):
        """Hand-made tone variation: a touch darker/lighter."""
        v = n('VectorMath', {0: P, 1: (seed, seed, seed)}, operation='ADD').outputs[0]
        f = n.math('MULTIPLY_ADD', n.noise(v, scale, 4), 2 * amt, 1 - amt)
        return n.vec('MULTIPLY', c, n('CombineXYZ', {0: f, 1: f, 2: f}).outputs[0])

    if kind == 'clay':
        h = n.math('ADD', n.noise(P, 38, 5), n.math('MULTIPLY', n.noise(P, 9, 2), 1.5))
        principled(vary(attr, 5, 0.16), 0.86, h, 0.35, 0.006, Specular_IOR_Level=0.3)
    elif kind == 'skin':
        principled(vary(attr, 14, 0.07), 0.70, n.math('ADD', n.noise(P, 90, 4), n.noise(P, 18, 2)), 0.16, 0.003,
                   Subsurface_Weight=0.22, Subsurface_Scale=0.02,
                   Subsurface_Radius=(1.0, 0.42, 0.25), Specular_IOR_Level=0.25)
    elif kind == 'cloth':
        s = n('SeparateXYZ', {0: P})
        w = n.math('ADD',
                   n.math('SINE', n.math('MULTIPLY', n.math('ADD', s.outputs[0], s.outputs[1]), 900)),
                   n.math('SINE', n.math('MULTIPLY', s.outputs[2], 900)))
        h = n.math('ADD', n.math('MULTIPLY', w, 0.12), n.noise(P, 30, 4))
        principled(vary(attr, 7, 0.14), 0.92, h, 0.3, 0.004, Sheen_Weight=0.35,
                   Sheen_Roughness=0.4, Specular_IOR_Level=0.15)
    elif kind == 'hair':
        principled(vary(attr, 25, 0.2), 0.55, n.noise(P, 60, 3), 0.3, 0.004,
                   Specular_IOR_Level=0.4)
    elif kind == 'leaf':
        d = n('BsdfDiffuse', {'Color': vary(attr, 2.2, 0.28)})
        t = n('BsdfTranslucent', {'Color': n.mix(1.0, attr, '#FFE9A0', 'MULTIPLY')})
        g = n('BsdfAnisotropic', {'Color': (1, 1, 1, 1), 'Roughness': 0.45})
        a = n('MixShader', {0: 0.42, 1: d.outputs[0], 2: t.outputs[0]})
        b = n('MixShader', {0: 0.04, 1: a.outputs[0], 2: g.outputs[0]})
        L.new(b.outputs[0], out.inputs[0])
    elif kind == 'wood':
        v = n('VectorMath', {0: P, 1: (9, 9, 1.1)}, operation='MULTIPLY').outputs[0]
        g = n.noise(v, 5, 6, 0.6)
        c = n.mix(n.math('MULTIPLY', g, 0.8), attr, n.mix(1.0, attr, '#8A7468', 'MULTIPLY'))
        principled(c, 0.72, g, 0.5, 0.008, Specular_IOR_Level=0.3)
    elif kind == 'stone':
        g = n.noise(P, 6, 8, 0.62)
        c = n.mix(n.math('MULTIPLY_ADD', g, 1.6, -0.5, clamp=True), attr,
                  n.mix(1.0, attr, '#A79C94', 'MULTIPLY'))
        principled(c, 0.88, n.math('ADD', g, n.math('MULTIPLY', n.noise(P, 60, 3), 0.2)),
                   0.55, 0.02, Specular_IOR_Level=0.25)
    elif kind == 'metal':
        principled(vary(attr, 6, 0.12), 0.34, n.noise(P, 14, 3), 0.12, 0.004, Metallic=0.9)
    elif kind == 'glaze':
        principled(vary(attr, 4, 0.12), 0.35, n.noise(P, 7, 2), 0.10, 0.006,
                   Coat_Weight=1.0, Coat_Roughness=0.06, Coat_IOR=1.55,
                   Subsurface_Weight=0.12, Subsurface_Scale=0.03)
    elif kind == 'plastic':
        principled(vary(attr, 5, 0.05), 0.42, n.noise(P, 50, 2), 0.05, 0.002,
                   Specular_IOR_Level=0.4)
    elif kind == 'pearl':
        principled(vary(attr, 3, 0.10), 0.28, n.noise(P, 5, 2), 0.1, 0.01,
                   Coat_Weight=0.6, Coat_Roughness=0.12, Thin_Film_Thickness=380.0,
                   Thin_Film_IOR=1.45, Subsurface_Weight=0.2, Subsurface_Scale=0.05)
    elif kind == 'soft':      # lit from within: alien skin, paper lantern, biotech
        b = principled(attr, 0.5, n.noise(P, 8, 2), 0.1, 0.01,
                       Subsurface_Weight=0.8, Subsurface_Scale=0.08, Coat_Weight=0.25,
                       Coat_Roughness=0.2)
        fr = n.math('SUBTRACT', 1.0, n('LayerWeight', {0: 0.35}).outputs['Facing'])
        L.new(attr, b.inputs['Emission Color'])
        L.new(n.math('MULTIPLY', fr, o.get('strength', 0.6)), b.inputs['Emission Strength'])
    elif kind == 'glass':
        fr = n('Fresnel', {0: 1.35}).outputs[0]
        tr = n('BsdfTransparent', {'Color': n.mix(0.25, (1, 1, 1, 1), attr)})
        gl = n('BsdfAnisotropic', {'Color': (1, 1, 1, 1), 'Roughness': 0.05})
        s = n('MixShader', {0: n.math('MULTIPLY_ADD', fr, 0.9, 0.04, clamp=True),
                            1: tr.outputs[0], 2: gl.outputs[0]})
        L.new(s.outputs[0], out.inputs[0])
    elif kind == 'water':
        v = n('VectorMath', {0: P, 1: (1.0, 2.2, 1)}, operation='MULTIPLY').outputs[0]
        h = n.math('ADD', n.noise(v, 2.2, 2), n.math('MULTIPLY', n.noise(v, 9, 2), 0.18))
        principled(attr, 0.06, h, 0.22, 0.05, Specular_IOR_Level=0.8, IOR=1.33)
    elif kind == 'sand':
        # large tone drift, wind ripples that fade with distance, warm grain
        G = n('NewGeometry').outputs['Position']
        dist = n('CameraData').outputs['View Distance']
        near = n.math('SUBTRACT', 1.0, n.math('DIVIDE', dist, o.get('fade', 46.0)), clamp=True)
        wob = n('TexNoise', {'Vector': G, 'Scale': 0.7, 'Detail': 3.0}).outputs[1]
        gv = n('VectorMath', {0: G, 1: n.vec('MULTIPLY', wob, (1.6, 1.6, 0))},
               operation='ADD').outputs[0]
        w = n('TexWave', {'Vector': gv, 'Scale': 1.9, 'Distortion': 1.2, 'Detail': 2.0,
                          'Detail Scale': 1.6}, bands_direction='Y', wave_profile='SIN').outputs[1]
        grain = n.noise(G, 160, 2)
        patch = n.ramp(n.noise(G, 0.35, 2), [(0.38, 0.12), (0.62, 1.0)])
        h = n.math('ADD', n.math('MULTIPLY', n.math('MULTIPLY', w, near), patch),
                   n.math('MULTIPLY', n.math('MULTIPLY', grain, near), 0.10))
        c = n.mix(n.math('MULTIPLY_ADD', n.noise(G, 0.5, 5), 1.5, -0.4, clamp=True), attr,
                  n.mix(1.0, attr, '#D9B79C', 'MULTIPLY'))
        c = n.mix(n.math('MULTIPLY', n.math('GREATER_THAN', grain, 0.66), n.math('MULTIPLY', near, 0.35)),
                  c, '#FFE6C0')
        principled(c, 0.95, h, 0.55, 0.035, Specular_IOR_Level=0.12)
    elif kind in ('seam', 'screen'):
        c = attr if kind == 'screen' else srgb(o.get('col', '#FF9C7C'))
        e = n('Emission', {'Color': c, 'Strength': o.get('strength', 3.2 if kind == 'seam' else 1.6)})
        L.new(e.outputs[0], out.inputs[0])
    elif kind == 'flame':
        # soft edge, hot heart. vertex colour R = height 0..1 in the flame
        f = n('LayerWeight', {0: 0.42}).outputs['Facing']
        hgt = n('SeparateColor', {0: attr}).outputs[0]
        c = n.ramp(hgt, [(0.0, '#FFE2A0'), (0.35, '#FFB04A'), (0.75, '#FF6A2C'), (1.0, '#E8452A')])
        s = n.math('MULTIPLY', n.math('POWER', n.math('SUBTRACT', 1.0, f), 1.3),
                   n.math('SUBTRACT', 1.15, hgt))
        e = n('Emission', {'Color': c, 'Strength': o.get('strength', 7.0)})
        tr = n('BsdfTransparent', {})
        x = n('MixShader', {0: n.math('MULTIPLY', s, 1.1, clamp=True), 1: tr.outputs[0], 2: e.outputs[0]})
        L.new(x.outputs[0], out.inputs[0])
    elif kind == 'ember':
        g = n.ramp(n.noise(P, o.get('scale', 22), 4), [(0.42, '#1B1210'), (0.56, '#7A1F0C'), (0.7, '#FF8A3A')])
        b = n('BsdfPrincipled', {'Base Color': srgb('#2A1F1A'), 'Roughness': 0.95,
                                 'Emission Color': g, 'Emission Strength': o.get('strength', 2.2)})
        L.new(b.outputs[0], out.inputs[0])
    elif kind == 'ghost':     # the unfired, still missing part of an upgrade
        d = n('BsdfDiffuse', {'Color': n.mix(0.65, attr, '#FFF4E2')})
        tr = n('BsdfTransparent', {})
        x = n('MixShader', {0: o.get('alpha', 0.38), 1: tr.outputs[0], 2: d.outputs[0]})
        L.new(x.outputs[0], out.inputs[0])
    elif kind == 'veil':      # vertex alpha: planet clouds, blowing sand
        a = n('Attribute', attribute_name='Col').outputs['Alpha']
        d = n('BsdfDiffuse', {'Color': attr})
        tl = n('BsdfTranslucent', {'Color': attr})
        s = n('MixShader', {0: .3, 1: d.outputs[0], 2: tl.outputs[0]})
        x = n('MixShader', {0: a, 1: n('BsdfTransparent').outputs[0], 2: s.outputs[0]})
        L.new(x.outputs[0], out.inputs[0])
    else:
        raise KeyError(f'unknown material {kind!r}; use one of {KINDS}')
    _cache[key] = m
    return m
