# SPDX-License-Identifier: GPL-3.0-or-later
"""Light per age: sky, sun, haze and palette. Era ids match data/eras.json, plus
'golden' (hero image), 'star_port' and 'space'."""
import math
import bpy
import numpy as np
from mathutils import Vector
from .core import srgb, link
from .materials import Nodes

# az = compass direction of the sun in degrees (0 = +Y, 90 = +X), el = height.
# sky = zenith, middle, horizon. haze = (colour, colour towards the sun, density, start)
AGES = {
 'golden': dict(ground='#D9A06C', main='#C98B5E', accent='#6E7F4E', cloth=['#8B5A3C', '#B98A5A', '#5F6B52', '#A8553A', '#CDB08A', '#3F5F63'],
    az=6.5, el=6.8, sun='#FFB169', power=6.5, size=1.6, sky=['#2C7C98', '#F0AE92', '#FFB878'], stops=(.02, .09, .225), fill=1.08, cool=.34,
    lamp_az=30, lamp_el=12, disc=1.2,
    haze=('#F5BC9A', '#FFDCA8', 0.020, 9), clouds=.82, glow=.85),
 'stone_age': dict(ground='#C99B6B', main='#B9805A', accent='#6E7F4E', cloth=['#8B5A3C', '#B98A5A', '#5F6B52', '#7A4A34', '#CDB08A'],
    az=40, el=16, sun='#FFC58C', power=4.6, size=2.5, sky=['#5D8FA8', '#CFC6B0', '#FFD9AE'], fill=0.8,
    haze=('#E8C3A2', '#FFDDB0', 0.012, 10), clouds=0.5, glow=0.8),
 'first_clinics': dict(ground='#D9B98C', main='#C79A6A', accent='#2F7F8C', cloth=['#E9DDC4', '#2F7F8C', '#C76F4A', '#D8B070'],
    az=120, el=48, sun='#FFF0D6', power=4.6, size=1.0, sky=['#4E93B8', '#A9CBD2', '#F1E3C6'], fill=0.9,
    haze=('#EAD9BC', '#FFF0D0', 0.008, 14), clouds=0.25, glow=0.35),
 'classical_world': dict(ground='#E9DCC4', main='#E6DAC4', accent='#A6523A', cloth=['#F0E6D2', '#A6523A', '#4F6F8C', '#C9A063'],
    az=-115, el=42, sun='#FFF3DC', power=5.0, size=0.5, sky=['#3F86B8', '#9CC6D8', '#E9E6D4'], fill=0.9,
    haze=('#DDE3DC', '#FFF2D8', 0.006, 16), clouds=0.3, glow=0.3),
 'healing_houses': dict(ground='#A9A58F', main='#8A6A4A', accent='#3F6B5A', cloth=['#3F6B5A', '#D9CDB4', '#8B4F45', '#6A6F87'],
    az=100, el=34, sun='#FFE9BE', power=4.0, size=2.5, sky=['#6FA0A8', '#BFD2C2', '#EDE5C8'], fill=0.85,
    haze=('#D3DCC4', '#FFF0C8', 0.012, 10), clouds=0.5, glow=0.4),
 'plague_port': dict(ground='#8E9C94', main='#7C6A58', accent='#B07A4A', cloth=['#6F7F86', '#B07A4A', '#D3CDBB', '#4D5A52'],
    az=-95, el=20, sun='#F6E3CC', power=2.2, size=8, sky=['#8CA3A8', '#B9C6C4', '#DCD9CC'], fill=1.0,
    haze=('#C5CFCC', '#E9DFCB', 0.03, 6), clouds=0.8, glow=0.3),
 'anatomy_age': dict(ground='#A07458', main='#6E4630', accent='#5B2F45', cloth=['#5B2F45', '#D8C6A4', '#3E4F5C', '#8C5A36'],
    az=110, el=38, sun='#FFE0B0', power=4.2, size=2, sky=['#6C8FA6', '#C2C4B8', '#F0DDBE'], fill=0.55,
    haze=('#D9C0A0', '#FFE2B4', 0.012, 8), clouds=0.4, glow=0.4),
 'ether_soap': dict(ground='#B9B7A6', main='#9A5B47', accent='#7D3F3A', cloth=['#3C4A5A', '#E3DCCB', '#7D3F3A', '#8A8468'],
    az=-100, el=24, sun='#CFE0EE', power=2.0, size=8, sky=['#5D7488', '#95A6AE', '#C9CDC6'], fill=0.9,
    haze=('#A9B7BD', '#D5D6CA', 0.02, 8), clouds=0.85, glow=0.2),
 'germ_lab': dict(ground='#C9D1C4', main='#E6E8DE', accent='#5F8F4F', cloth=['#F1EFE4', '#5F8F4F', '#54606B', '#B98B4A'],
    az=125, el=36, sun='#FFF1D2', power=3.4, size=2, sky=['#7FA9B8', '#C3D6D4', '#EFEBD8'], fill=0.9,
    haze=('#DDE4DA', '#FFF4DA', 0.007, 12), clouds=0.4, glow=0.3),
 'miracle_drugs': dict(ground='#DDE3D8', main='#D5DDD2', accent='#C28A3A', cloth=['#F4F3EA', '#7FB0A8', '#C28A3A', '#55708A'],
    az=-120, el=40, sun='#F4F4EC', power=3.0, size=5, sky=['#86AEBE', '#C6D9DB', '#EDEFE6'], fill=1.0,
    haze=('#DFE8E6', '#F8F6E8', 0.006, 12), clouds=0.5, glow=0.2),
 'scanner_age': dict(ground='#CFDCDD', main='#E3E8E4', accent='#C4663F', cloth=['#5FA0A6', '#F2F3EE', '#C4663F', '#4C5F78'],
    az=130, el=44, sun='#FFF6E6', power=3.0, size=3, sky=['#6FA7C4', '#BAD5DE', '#EAF0EC'], fill=1.0,
    haze=('#DCE8EA', '#F8F6EC', 0.005, 14), clouds=0.4, glow=0.2),
 'genome_ai': dict(ground='#E4E8E2', main='#D9C6A6', accent='#3E8E93', cloth=['#3E8E93', '#F6F4EC', '#E08E6A', '#6E86A6'],
    az=115, el=52, sun='#FFFAF0', power=3.8, size=1.5, sky=['#4C97C8', '#A6D0E2', '#E6F2F0'], fill=1.05,
    haze=('#DDEDEE', '#FFF9EA', 0.004, 18), clouds=0.15, glow=0.2),
 'organ_foundry': dict(ground='#E3DDE4', main='#E8D9DA', accent='#C65C78', cloth=['#C65C78', '#F5EFF2', '#6D6A94', '#E3A77E'],
    az=-30, el=20, sun='#FFDCD2', power=2.6, size=4, sky=['#6E78A8', '#C2B4CC', '#FBD5C6'], fill=0.9,
    haze=('#E2CEDA', '#FFDCCB', 0.007, 12), clouds=0.4, glow=0.6),
 'nano_clinic': dict(ground='#5C6A82', main='#D3DCE6', accent='#5566B5', cloth=['#5566B5', '#E9EEF4', '#7FC5C8', '#3A4668'],
    az=-20, el=9, sun='#BFD0F0', power=1.4, size=4, sky=['#141D3A', '#33487A', '#7F92B8'], fill=1.5,
    haze=('#4E6392', '#9FB3D6', 0.012, 10), clouds=0.35, glow=0.4, stars=0.7),
 'red_clinic': dict(ground='#B98A72', main='#C79C84', accent='#3E8FA0', cloth=['#3E8FA0', '#EFE3D6', '#C76F4A', '#59627E'],
    az=10, el=8, sun='#CFE2F2', power=3.0, size=1, sky=['#7E5B50', '#C39A82', '#A9C4D6'], fill=0.8,
    haze=('#C9A08A', '#B4CFE0', 0.02, 8), clouds=0.2, glow=0.8),
 'star_port': dict(ground='#3B5568', main='#CFE0DA', accent='#8CCDB8', cloth=['#8CCDB8', '#FFF4E2', '#FF8F70', '#5B7FA6'],
    az=12, el=5, sun='#FFB489', power=2.8, size=2, sky=['#0F2338', '#2E5670', '#F0A07E'], fill=1.25,
    haze=('#4E7486', '#FFB594', 0.008, 14), clouds=0.35, glow=0.9, stars=0.8),
 'living_ship': dict(ground='#20344A', main='#2F5566', accent='#8CCDB8', cloth=['#8CCDB8', '#FFF4E2', '#FF8F70', '#7F78B0'],
    az=-130, el=30, sun='#FFE0C8', power=3.4, size=1, sky=['#050B14', '#0D2230', '#27434D'], fill=2.6,
    haze=('#2B4C58', '#FFC3A6', 0.0, 50), clouds=0.0, glow=0.3, stars=1.0),
 'space': dict(ground='#20344A', main='#2F5566', accent='#8CCDB8', cloth=['#8CCDB8', '#FFF4E2', '#FF8F70', '#7F78B0'],
    az=-128, el=24, sun='#FFE3CC', power=5.5, size=0.6, sky=['#04080F', '#081521', '#0D2230'], fill=0.6,
    haze=('#2B4C58', '#FFC3A6', 0.0, 50), clouds=0.0, glow=0.35, stars=1.0),
}
ERAS = [k for k in AGES if k not in ('golden', 'space', 'star_port')]


def sun_dir(age):
    """Unit vector FROM the scene TOWARDS the sun."""
    a = AGES[age] if isinstance(age, str) else age
    az, el = math.radians(a['az']), math.radians(a['el'])
    return Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))


def light(age='golden', scene=None, **over):
    """Set sky + sun + haze for an age. over: any AGES field, e.g. el=20, power=3.
    Returns the merged settings. Haze is applied to materials at render time."""
    sc = scene or bpy.context.scene
    a = dict(AGES[age])
    a.update(over)
    d = sun_dir(a)
    for o in [o for o in sc.collection.all_objects if o.name.startswith('KIT_sun')]:
        bpy.data.objects.remove(o)
    ld = bpy.data.lights.new('KIT_sun', 'SUN')
    ld.energy, ld.angle, ld.color = a['power'], math.radians(a['size']), srgb(a['sun'])[:3]
    ob = link(bpy.data.objects.new('KIT_sun', ld))
    # the lamp may stand a little to the side of the painted sun: raking light on dunes
    k = sun_dir(dict(az=a.get('lamp_az', a['az']), el=a.get('lamp_el', a['el'])))
    ob.rotation_euler = k.to_track_quat('Z', 'Y').to_euler()
    _sky(sc, a, d)
    sc['kit_haze'] = [*srgb(a['haze'][0])[:3], *srgb(a['haze'][1])[:3], a['haze'][2],
                      a['haze'][3], *d]
    sc['kit_age'] = age
    return a


def _sky(sc, a, d):
    w = bpy.data.worlds.new('KIT_sky')
    sc.world = w
    if not w.node_tree:
        w.use_nodes = True
    t = w.node_tree
    t.nodes.clear()
    n = Nodes(t)
    out = n('OutputWorld')
    D = n('TexCoord').outputs['Generated']
    s = n('SeparateXYZ', {0: D})
    z = s.outputs[2]
    top, mid, hor = a['sky']
    p0, p1, p2 = a.get('stops', (.04, .26, .75))
    col = n.ramp(n.math('MULTIPLY_ADD', z, 1.0, 0.0, clamp=True),
                 [(0.0, hor), (p0, hor), (p1, mid), (p2, top)], 'EASE')
    dot = n.math('MAXIMUM', n.vec('DOT_PRODUCT', D, tuple(d)), 0.0)
    g = a.get('glow', 0.4)
    sunc = srgb(a['sun'])
    wide = n.math('MULTIPLY', n.math('POWER', dot, 26.0), 0.34 * g)
    tight = n.math('MULTIPLY', n.math('POWER', dot, 160.0), 0.5 * g)
    ang = n.math('ARCCOSINE', n.math('MINIMUM', dot, 1.0))
    disc = math.radians(a.get('disc', 1.7))
    core = n.math('MULTIPLY', n.math('SMOOTH_MIN', 1.0, n.math('MULTIPLY', n.math('SUBTRACT', disc * 1.17, ang), 1 / (disc * .34)), .25), 1.0)
    core = n.math('MULTIPLY', n.math('MAXIMUM', core, 0.0), 2.6 * g)
    # two cloud layers, drawn on a plane above so they stretch towards the horizon
    if a.get('clouds', 0) > 0:
        inv = n.math('DIVIDE', 1.0, n.math('ADD', n.math('MAXIMUM', z, 0.0), a.get('cloud_h', 0.13)))
        px, py = n.math('MULTIPLY', s.outputs[0], inv), n.math('MULTIPLY', s.outputs[1], inv)
        lit_any = None
        for k, (sc1, thr, hgt, sx) in enumerate(((0.95, 0.66, 0.0, 0.62), (1.9, 0.68, 5.2, 0.40))):
            v = n('CombineXYZ', {0: n.math('MULTIPLY', px, sx), 1: py, 2: hgt}).outputs[0]
            v2 = n('VectorMath', {0: v, 1: (d[0] * 0.10, d[1] * 0.16, 0)}, operation='ADD').outputs[0]
            a1, a2 = n.noise(v, sc1, 7, 0.56), n.noise(v2, sc1, 7, 0.56)
            cov = a['clouds'] * 0.24
            m = n.ramp(a1, [(thr - cov, 0.0), (thr - cov + 0.11, 1.0)], 'EASE')
            m = n.math('MULTIPLY', m, n.ramp(z, [(0.03, 0.0), (0.12, 1.0)]))
            m = n.math('MULTIPLY', m, 0.9 if k == 0 else 0.6)
            edge = n.math('MULTIPLY_ADD', n.math('SUBTRACT', a1, a2), 9.0, 0.45, clamp=True)
            warm = n.math('MULTIPLY_ADD', n.math('POWER', dot, 3.0), 0.75, 0.25, clamp=True)
            dark = n.mix(0.45, n.mix(0.5, mid, '#8C5F78'), top)
            bright = n.mix(warm, n.mix(0.5, hor, '#FFFFFF'), a['sun'])
            c = n.mix(edge, dark, bright)
            col = n.mix(m, col, c)
    for f in (wide, tight, core):
        v = n('VectorMath', {0: sunc[:3], 3: 1.0}, operation='SCALE')
        t.links.new(f, v.inputs[3])
        col = n.vec('ADD', col, v.outputs[0])
    if a.get('stars'):
        vor = n('TexVoronoi', {'Vector': D, 'Scale': 60.0}).outputs[0]
        st = n.math('MULTIPLY', n.math('LESS_THAN', vor, 0.055), n.ramp(n.noise(D, 9, 2), [(0.5, 0.0), (0.7, 1.0)]))
        st = n.math('MULTIPLY', st, n.math('MULTIPLY', n.ramp(z, [(0.05, 0.0), (0.45, 1.0)])
                                           if a['stars'] < 1 else 1.0, 2.4 * a['stars']))
        col = n.vec('ADD', col, n('CombineXYZ', {0: st, 1: st, 2: st}).outputs[0])
        if a['stars'] >= 1:   # broad dust in petrol and peach, never purple fog
            band = n.ramp(n.noise(D, 1.6, 6, 0.6), [(0.48, 0.0), (0.78, 1.0)])
            dust = n.mix(n.ramp(n.noise(D, 1.1, 3), [(0.45, 0.0), (0.65, 1.0)]), '#1F5560', '#B5654C')
            col = n.mix(n.math('MULTIPLY', band, 0.45), col, dust)
    lp = n('LightPath')
    cam = n.math('MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray'])   # water mirrors the real sky
    b1 = n('Background', {'Color': col, 'Strength': 1.0})
    b2 = n('Background', {'Color': n.mix(a.get('cool', 0.0), col, '#7FA6D6'), 'Strength': a.get('fill', 0.8)})
    x = n('MixShader', {0: cam, 1: b2.outputs[0], 2: b1.outputs[0]})
    t.links.new(x.outputs[0], out.inputs[0])


def lamp(kind='POINT', loc=(0, 0, 3), power=60, col='#FFC890', size=0.3, target=None, parent=None):
    """Extra light. kind POINT | AREA | SPOT. target = point to aim at."""
    ld = bpy.data.lights.new('KIT_lamp', kind)
    ld.energy, ld.color = power, srgb(col)[:3]
    if kind == 'AREA':
        ld.size = size
    else:
        ld.shadow_soft_size = size
    ob = link(bpy.data.objects.new('KIT_lamp', ld), parent)
    ob.location = loc
    if target is not None:
        ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return ob


def studio(age='genome_ai', power=1.0):
    """Neutral three-light look-dev set for checking one object."""
    a = light(age, clouds=0.0, power=2.4 * power, el=38, az=-140, size=6, fill=0.7,
              haze=('#EEE6DA', '#EEE6DA', 0.0, 50), glow=0.0,
              sky=['#B9C7C6', '#D8D6CA', '#EFE6D6'])
    lamp('AREA', (2.5, 3.5, 3.2), 160 * power, '#FFD9B8', 2.0, (0, 0, 0.8))
    return a


def add_haze(sc=None):
    """Wrap every surface material with aerial perspective (called by render.shot)."""
    sc = sc or bpy.context.scene
    h = sc.get('kit_haze')
    if h is None or h[6] <= 0:
        return
    h = list(h)
    foc = sc.get('kit_focus', 0.0)
    h[7] = max(h[7], foc * .8)              # far cameras: keep the subject clear
    h[6] *= min(1.0, 34.0 / max(foc, 1.0))
    for m in bpy.data.materials:
        t = m.node_tree
        if t is None or 'KIT_HAZE' in t.nodes:
            continue
        out = next((x for x in t.nodes if x.type == 'OUTPUT_MATERIAL'), None)
        if out is None or not out.inputs[0].links:
            continue
        n = Nodes(t)
        src = out.inputs[0].links[0].from_socket
        dist = n('CameraData').outputs['View Distance']
        geo = n('NewGeometry')
        dv = n.math('MAXIMUM', n.math('SUBTRACT', dist, h[7]), 0.0)
        zz = n('SeparateXYZ', {0: geo.outputs['Position']}).outputs[2]
        low = n.math('MULTIPLY_ADD', n.math('EXPONENT', n.math('MULTIPLY', n.math('MAXIMUM', zz, 0.0), -0.12)), 0.75, 0.25)
        f = n.math('SUBTRACT', 1.0, n.math('EXPONENT', n.math('MULTIPLY', n.math('MULTIPLY', dv, low), -h[6])))
        lp = n('LightPath').outputs['Is Camera Ray']
        f = n.math('MULTIPLY', f, lp)
        sd = n.vec('DOT_PRODUCT', geo.outputs['Incoming'], tuple(-x for x in h[8:11]))
        sg = n.math('POWER', n.math('MAXIMUM', sd, 0.0), 10.0)
        c = n.mix(sg, (*h[0:3], 1), (*h[3:6], 1))
        e = n('Emission', {'Color': c, 'Strength': 1.0})
        x = n('MixShader', {0: f, 1: src, 2: e.outputs[0]})
        x.name = 'KIT_HAZE'
        x['src'] = src.node.name
        t.links.new(x.outputs[0], out.inputs[0])


def strip_haze():
    """Undo add_haze (needed before glTF export)."""
    for m in bpy.data.materials:
        t = m.node_tree
        if t is None or 'KIT_HAZE' not in t.nodes:
            continue
        x = t.nodes['KIT_HAZE']
        out = next(q for q in t.nodes if q.type == 'OUTPUT_MATERIAL')
        t.links.new(x.inputs[1].links[0].from_socket, out.inputs[0])
        t.nodes.remove(x)
