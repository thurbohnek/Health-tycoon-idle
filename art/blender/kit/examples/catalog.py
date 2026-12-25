# SPDX-License-Identifier: GPL-3.0-or-later
"""Look at every part of the kit. Run:
   /opt/blend/v/bin/python art/blender/kit/examples/catalog.py <name|all> [outdir]
names: ages people crowd eras poses aliens machines places pads items room centre tower port space worlds export"""
import math
import os
import sys
import time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..', '..')))
from kit import *
from kit.core import box
from kit import aliens, buildings, export, items, machines, nature, pads, people, space

OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', 'previews')


def p_people():
    studio('stone_age')
    ground(14, '#D9CBB2', bump=0)
    rows = [('adult', 'stand', 3), ('round', 'belly_ache', 12), ('tall', 'toothache', 8), ('elder', 'hunched', 11), ('child', 'wave', 7), ('broad', 'carry', 23), ('curvy', 'cradle', 47), ('teen', 'cheer', 80)]
    for i, (b, p, s) in enumerate(rows):
        q = person(None, s, p, b, 'classical_world', loc=(-3.5 + i, .12 * (i % 2), 0), rot_z=.25 - i * .07)
        if p == 'carry':
            h = (socket(q, 'hand_l').location + socket(q, 'hand_r').location) / 2
            stack('linen', 3, 'classical_world', (h.x, h.y - .02, h.z - .01), q)
    look_dev((0, 0, .86), 14, 0, 9, fov=13)
    return (1400, 560)


def p_eras():
    studio('genome_ai')
    ground(16, '#DAD6CA', bump=0)
    for i, (a, j, b, s) in enumerate((('stone_age', 'healer', 'adult', 1), ('classical_world', 'doctor', 'slim', 5), ('healing_houses', 'nurse', 'curvy', 9), ('ether_soap', None, 'broad', 14), ('germ_lab', 'doctor', 'tall', 26),
                                      ('scanner_age', 'nurse', 'curvy', 32), ('genome_ai', 'surgeon', 'round', 44), ('genome_ai', 'healer', 'adult', 1))):
        person('healer' if j == 'healer' else None, s, ('stand', 'clipboard', 'stand', 'walk')[i % 4], b, a, job=j, loc=(-3.6 + i * 1.03, 0, 0), rot_z=.2 - i * .06)
    look_dev((0, 0, .86), 14, 0, 9, fov=13)
    return (1400, 560)


def p_aliens():
    studio('star_port')
    ground(14, '#A9B8B4', bump=0)
    alien('mirrimi', (-1.75, 0, 0))
    alien('veluun', (-.35, .1, 0))
    alien('karrok', (1.45, .3, 0))
    alien('hoom', (2.95, -.2, 0), awake=True)
    look_dev((.55, 0, 1.15), 9.6, 8, 9, fov=20)
    return (1000, 640)


def p_machines():
    studio('scanner_age')
    ground(18, '#C9C4B4', bump=0)
    machines.xray('germ_lab', (-2.3, 0, 0), level=2, upgraded=True)
    machines.scanner('scanner_age', (1.4, .3, 0), upgraded=True)
    machines.bed('germ_lab', (3.9, .6, 0), blanket='#5F8F4F')
    look_dev((.7, 0, .8), 14, 24, 20, fov=21)
    return (1100, 640)


def p_pads():
    light('stone_age', el=35)
    ground(30)
    for i, s in enumerate(pads.STATES):
        sprout_stone(s, .55 if s != 'locked' else 0, 2, loc=(-3.6 + i * 1.8, 0, 0))
    lifeline([(-3.6, .62), (-3.4, 1.4), (-2.4, 2.0), (-2.6, 2.9)], .6)
    tag('2.9K', loc=(-2.6, 3, .9))
    tag('240', 'Sharper image  2/5', loc=(.4, 2.6, .9))
    look_dev((0, 1.0, .2), 13, 0, 36, fov=23)
    return (1200, 640)


def p_items():
    studio('classical_world')
    ground(8, '#D9CBB2', bump=0)
    for j, a in enumerate(('stone_age', 'germ_lab', 'scanner_age', 'nano_clinic')):
        for i, k in enumerate(ITEMS):
            item(k, a, (-1.05 + i * .30, .45 - j * .30, 0))
    stack('remedy', 4, 'stone_age', (-.8, -.85, 0))
    stack('linen', 3, 'stone_age', (-.25, -.85, 0))
    stack('sample', 4, 'scanner_age', (.35, -.85, 0))
    items.jug(loc=(.85, -.85, 0), band='#8CCDB8')
    look_dev((0, -.2, 0), 5.6, 12, 42, fov=20)
    return (1200, 800)


def p_space():
    light('space')
    space.planet('ring_sea', 2.0, (-3.2, 3, .2))
    space.planet('earth', 1.1, (3.8, 5, 2.6))
    space.planet('glow_wood', .8, (-5.0, 6, 3.6))
    space.seed_ship(.45, .62, (1.7, 0, -1.4), tilt=(12, -10))
    space.visitor_ship('kettle', (-.6, -2, -1.7), .6)
    look_dev((0, 0, .5), 15, 0, 6, fov=26)
    return (1000, 680)


def p_port():
    light('star_port')
    space.star_port()
    look_dev((0, 0, 2.6), 25, 20, 16, fov=26)
    return (1000, 680)


def p_room():
    light('germ_lab')
    ground(40, '#B9C1B0', bump=0)
    buildings.room('germ_lab', 3, 2, upgraded=True, roof=.95)
    machines.xray('germ_lab', (.3, -.1, 0), level=2, upgraded=True)
    look_dev((0, 0, 1.0), 19, 28, 38, fov=26)
    return (900, 760)


def p_centre():
    light('classical_world', el=30, az=-60)
    Land('meadow', 2, flat=75, age='healing_houses').mesh((0, -160, 90), near=60, far=1200, rows=260, cols=300)
    buildings.centre(5)
    rise((0, 0, 3), 46, 20, 34)
    return (900, 900)


def p_poses():
    studio('miracle_drugs')
    ground(16, '#D6D4C6', bump=0)
    T = lambda c, **k: dict(kind='tunic', col=c, **{**dict(length=.6, sleeve=.6), **k})
    rows = [('headache', 'round', 'straw', 3), ('support', 'slim', 'wrap', 5), ('reach', 'curvy', 'scarf', 9), ('point', 'short', 'band', 14), ('kneel', 'teen', None, 19), ('sit_mat', 'broad', 'cap', 24), ('cheer', 'toddler', None, 29)]
    for i, (p, b, h, sd) in enumerate(rows):
        person(None, sd, p, b, 'first_clinics', loc=(-3.6 + i * .98, .5, 0), rot_z=.2, hat=h)
    machines.bed('miracle_drugs', (-2.2, -1.5, 0), 1.35, blanket='#7FB0A8')
    person('patient', 33, 'lie', 'adult', 'miracle_drugs', loc=(-2.2, -1.5, .49), rot_z=1.35)
    box('stool', (.5, .5, .40), mat('wood'), '#8A6242', .04, (.2, -1.2, 0))
    person('patient', 38, 'sit_chair', 'elder', 'miracle_drugs', loc=(.2, -1.28, .0), rot_z=.3, ail='head')
    person(None, 40, 'stand', 'adult', 'plague_port', loc=(1.4, -1.3, 0), wear=[T('#6F7F86', length=.9), dict(kind='cloak', col='#4D5A52', length=.8, hood=True)])
    person(None, 41, 'stand', 'adult', 'nano_clinic', job='therapist', loc=(2.4, -1.3, 0), hat='visor')
    look_dev((-.6, -.4, .7), 13, 6, 18, fov=17)
    return (1400, 760)


def p_places():
    light('healing_houses')
    ground(60, '#A9B08A', bump=0)
    for i, k in enumerate(('umbrella', 'round', 'poplar', 'glow')):
        tree(k, i, 3.6, (-6 + i * 3.2, 4.5, 0))
    for i in range(3):
        nature.bush((-6 + i * 1.1, 1.9, 0), .6, i, flowers=(None, '#E7A48E', '#F0D9A0')[i])
    for i, a in enumerate(('stone_age', 'classical_world', 'genome_ai')):
        buildings.column(a, loc=(-1.6 + i * 1.3, 1.6, 0))
    machines.pharmacy_shelf('classical_world', (3.6, 1.5, 0))
    machines.basin('healing_houses', (5.4, 1.2, 0), upgraded=True)
    buildings.shelter((-4.8, -1.4, 0), .2)
    machines.bed('stone_age', (-4.8, -1.4, 0), .2)
    machines.bed('organ_foundry', (-1.6, -1.2, 0), .5, upgraded=True)
    machines.scanner('organ_foundry', (1.4, -.8, 0), .4, upgraded=True, level=3)
    machines.xray('scanner_age', (4.8, -2.0, 0), .2, level=3, upgraded=True)
    look_dev((-.2, .6, 1.1), 26, 10, 22, fov=21)
    return (1400, 860)


def p_worlds():
    light('space')
    for i, k in enumerate(('glass_peaks', 'sky_leaves', 'ember', 'firstlight')):
        space.planet(k, 1.25, (-4.6 + i * 3.05, 2, 2.2), seed=i)
    space.moon_ring(1.7, .5, (-1.55, 2, 2.2))
    space.seed_ship(0.0, .42, (-4.2, 0, -1.5))
    space.seed_ship(1.0, .42, (-1.0, 0, -1.6), tilt=(35, 0))
    space.visitor_ship('lantern', (1.6, 0, -1.4))
    space.visitor_ship('gate', (3.2, 0, -1.6))
    space.visitor_ship('crescent', (4.9, 0, -1.8))
    look_dev((0, 0, .4), 17, 0, 6, fov=26)
    return (1200, 760)


def p_tower():
    light('organ_foundry')
    ground(300, '#B9C4B0', bump=0)
    buildings.tower('genome_ai', 9, 6.5, (0, 0, 0))
    buildings.tower('organ_foundry', 13, 6.5, (17, 6, 0))
    buildings.tower('nano_clinic', 6, 5, (-14, 4, 0))
    look_dev((2, 0, 16), 120, 20, 10, fov=22)
    return (900, 800)


def p_crowd():
    light('first_clinics')
    L = Land('meadow', 4, flat=8, age='first_clinics')
    L.river([(-14, 16), (-6, 11), (-3, 7), (-9, 2)], 1.2)
    L.mesh((2, -12, 3), rows=360, cols=300, half_deg=40)
    L.water()
    crowd(12, 3, 'first_clinics', ((-2.6, 2.8), (-1.5, 4)), face=(0, -3))
    nature.clouds(5, seed=2)
    nature.wisps([(-6, 9, 1), (-2, 8, 1.4), (3, 9, 1.1), (7, 10, 1.6)], .8)
    items.roll(loc=(.6, -3.2, L.z(.6, -3.2)))
    tree('round', 2, 4.5, (4.8, 6, L.z(4.8, 6)))
    wander((0, 0, 1.2), 12, 8)
    return (1000, 760)


def p_ages():
    """One small picture per age: same place, new light."""
    out = []
    for a in AGES:
        reset()
        A = light(a)
        Land('dunes' if a in ('golden', 'stone_age', 'red_clinic') else 'plain', 5, flat=9, height=.5, age=a).mesh((1.2, -9, 2.2), rows=260, cols=220)
        person('healer', pose='stand', age=a if a in ERAS else 'nano_clinic', loc=(-.75, 0, 0), rot_z=.35, detail='mid')
        person(None, 7, 'walk', 'child', a if a in ERAS else 'nano_clinic', loc=(.15, .3, 0), rot_z=-.2, detail='mid')
        w = buildings.wall(a if a in ERAS else 'nano_clinic', opening='arch', loc=(1.5, 1.6, 0), rot_z=-.25, upgraded=ERAS.index(a) > 7 if a in ERAS else True)
        buildings.roof_leaf(a if a in ERAS else 'nano_clinic', 2.4, 2.3, .25, loc=(1.3, 1.9, 2.85), rot_z=-.25)
        camera((1.2, -9, 2.2), (.35, 1, 1.55), fov=30)
        p = os.path.join(OUT, '_age_' + a + '.png')
        out.append(shot(p, (330, 400), 16))
    sheet(out, os.path.join(OUT, 'ages.png'), 6)
    for p in out:
        os.remove(p)


def p_export():
    """Not a picture: writes test .glb files and prints size and triangles."""
    d = os.environ.get('KIT_GLB', '/tmp/kit_glb')
    arm, ob = rigged(5, body='adult', age='stone_age')
    print('person', glb([arm], d + '/person.glb'))
    f = machines.fire(with_pot=True)
    simplify(f, 6000)
    print('fire', glb([f], d + '/fire.glb'))
    p = sprout_stone('ready', .5)
    simplify(p, 2500)
    print('pad', glb([p], d + '/pad.glb'))


if __name__ == '__main__':
    names = [k[2:] for k in list(globals()) if k.startswith('p_')]
    for n in (names if sys.argv[1] == 'all' else sys.argv[1].split(',')):
        t = time.time()
        reset()
        size = globals()['p_' + n]()
        if size:
            shot(os.path.join(OUT, n + '.png'), size, int(os.environ.get('KIT_SPP', 32)))
        print(n, round(time.time() - t), 's')
