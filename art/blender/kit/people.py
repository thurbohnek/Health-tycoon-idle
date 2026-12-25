# SPDX-License-Identifier: GPL-3.0-or-later
"""People: 4 heads tall, sculpted in clay, posed by targets (IK). No outlines, no
dot eyes. Posture carries emotion.

    p = person('healer', pose='kneel_care', loc=(0,0,0), rot_z=1.2)
    q = person('patient', seed=5, pose='sit_mat', ail='arm')
    c = person(seed=9, age='scanner_age', job='doctor', pose='stand', detail='mid')

A person faces -Y. Left hand is +X. Returns an empty; children are meshes, and the
empties '<name>.hand_l/.hand_r/.head/.lap' are sockets to parent items to.
"""
import math
import bpy
import numpy as np
from .core import (Clay, F, empty, folds, lumps, make_mesh, merge, noise, rot, set_colors,
                   smoothstep, srgb, mix, link, children)
from .materials import mat, SEAM, CELADON
from .lighting import AGES

SKINS = ['#5A3524', '#7A4A30', '#935C3C', '#AD7450', '#C48E67', '#D7A681', '#E6BE9C', '#EFCDB2']
HAIRS = ['#1E1613', '#2C1D16', '#46301F', '#6B452A', '#8E6238', '#A84F2A', '#8D8780', '#D9D4CA']
VOX = dict(hero=(0.0042, 0.0062), near=(0.0065, 0.0095), mid=(0.010, 0.014), far=(0.016, 0.020))

# height, girth, shoulder, hip, belly, head, stoop(deg), limb thickness
BODIES = {
    'adult':  dict(h=1.62, g=1.00, sh=1.00, hip=1.00, belly=0.0, head=1.00, stoop=0, limb=1.0),
    'slim':   dict(h=1.66, g=0.88, sh=0.95, hip=0.94, belly=0.0, head=0.97, stoop=2, limb=0.88),
    'broad':  dict(h=1.64, g=1.14, sh=1.16, hip=1.02, belly=0.2, head=1.00, stoop=0, limb=1.16),
    'round':  dict(h=1.56, g=1.26, sh=1.06, hip=1.22, belly=0.9, head=1.02, stoop=0, limb=1.14),
    'curvy':  dict(h=1.58, g=1.05, sh=0.94, hip=1.20, belly=0.2, head=1.00, stoop=0, limb=1.0),
    'tall':   dict(h=1.80, g=0.98, sh=1.04, hip=0.98, belly=0.0, head=0.95, stoop=3, limb=0.98),
    'elder':  dict(h=1.48, g=0.96, sh=0.92, hip=1.02, belly=0.3, head=1.03, stoop=20, limb=0.86),
    'short':  dict(h=1.36, g=1.12, sh=1.08, hip=1.08, belly=0.3, head=1.08, stoop=0, limb=1.1),
    'teen':   dict(h=1.42, g=0.88, sh=0.92, hip=0.94, belly=0.0, head=1.06, stoop=0, limb=0.86),
    'child':  dict(h=1.10, g=0.92, sh=0.92, hip=0.98, belly=0.3, head=1.20, stoop=0, limb=0.92),
    'toddler': dict(h=0.80, g=1.05, sh=0.94, hip=1.05, belly=0.6, head=1.38, stoop=0, limb=1.05),
}


# ------------------------------------------------------------------ poses
# Metres for a 1.62 m adult; scaled to each body. pelvis (x,y,z); pel/chest/head =
# (pitch forward, roll, yaw) degrees; hl/hr = wrist target; fl/fr = ankle target;
# el/er, kl/kr = elbow/knee hint; hdl/hdr finger direction; pnl/pnr palm normal.
def _stand():
    return dict(pelvis=(0, 0, .635), pel=(0, 0, 0), chest=(2, 0, 0), head=(-2, 0, 0),
                hl=(.265, -.03, .63), hr=(-.265, -.03, .63), fl=(.10, .0, .065), fr=(-.10, .0, .065),
                el=(.3, 1, 0), er=(-.3, 1, 0), kl=(.1, -1, 0), kr=(-.1, -1, 0),
                hdl=(0, -.15, -1), hdr=(0, -.15, -1), pnl=(-1, 0, 0), pnr=(1, 0, 0), curl=.5)


def _walk(t=0.17, stride=.22):
    """t = 0..1 around the walk cycle."""
    p = _stand()
    a = math.sin(2 * math.pi * t)
    b = math.cos(2 * math.pi * t)
    p.update(pelvis=(0, 0, .622 + .012 * abs(b)), pel=(3, 0, 6 * a), chest=(4, 0, -12 * a), head=(-4, 0, 6 * a),
             fl=(.075, -stride * a, .065 + .07 * max(0, b)), fr=(-.075, stride * a, .065 + .07 * max(0, -b)),
             hl=(.25, .17 * a - .05, .66 + .05 * abs(a)), hr=(-.25, -.17 * a - .05, .66 + .05 * abs(a)),
             tl=(0, -1, .35 * -min(0, a)), tr=(0, -1, .35 * max(0, a)))
    return p


def _p(base, **kw):
    d = base()
    d.update(kw)
    return d


POSES = {
    'stand': _stand,
    'walk': _walk,
    'walk2': lambda: _walk(.70),
    'walk_staff': lambda: _p(lambda: _walk(.2), hr=(-.27, -.27, .92), hdr=(.3, -.6, .3), pnr=(.9, 0, 0), curl=.95,
                             chest=(8, 0, -6), er=(-.6, .6, -.4)),
    'hunched': lambda: _p(lambda: _walk(.15, .1), pel=(12, 0, 0), chest=(20, 0, 0), head=(-14, 0, 0),
                          hr=(-.20, -.32, .70), hdr=(0, -.4, -.9), curl=.95, hl=(.04, -.20, .80), hdl=(-.8, -.3, .2), pnl=(0, 1, 0)),
    'support': lambda: _p(lambda: _walk(.17, .14), hl=(.34, -.10, .92), hdl=(.6, -.5, .3), pnl=(0, -.2, -1), el=(.6, .8, -.5), chest=(6, -5, -8), head=(6, -6, 16)),
    'hold_arm': lambda: _p(_stand, hl=(-.10, -.19, .86), hdl=(-1, -.2, .1), pnl=(0, 1, 0),
                           hr=(-.03, -.24, .82), hdr=(1, -.1, .15), pnr=(0, .9, .4), chest=(10, 4, 0), head=(12, 8, 8)),
    'belly_ache': lambda: _p(_stand, hl=(.06, -.22, .76), hdl=(-1, 0, -.1), pnl=(0, 1, 0), hr=(-.06, -.22, .80),
                             hdr=(1, 0, -.1), pnr=(0, 1, 0), chest=(18, 0, 0), head=(6, 6, 0)),
    'toothache': lambda: _p(_stand, hl=(.17, -.17, 1.21), hdl=(-.2, .1, 1), pnl=(-1, .2, 0), el=(.7, -.3, -.8),
                            head=(8, 14, 0), chest=(6, 0, 0)),
    'headache': lambda: _p(_stand, hl=(.19, -.12, 1.40), hdl=(-.3, .1, 1), pnl=(-1, .2, 0), el=(1, -.2, -.3),
                           hr=(-.19, -.12, 1.40), hdr=(.3, .1, 1), pnr=(1, .2, 0), er=(-1, -.2, -.3), head=(16, 0, 0), chest=(8, 0, 0)),
    'carry': lambda: _p(lambda: _walk(.15), hl=(.15, -.30, .80), hr=(-.15, -.30, .80), hdl=(-.5, -.8, .1), hdr=(.5, -.8, .1),
                        pnl=(0, 0, 1), pnr=(0, 0, 1), chest=(-3, 0, 0), el=(.7, .8, -.3), er=(-.7, .8, -.3), curl=.35),
    'cradle': lambda: _p(_stand, hl=(-.06, -.23, .88), hdl=(-1, -.1, .1), pnl=(0, .5, .9), hr=(.04, -.24, .80),
                         hdr=(1, -.1, .1), pnr=(0, .5, .9), head=(16, 6, 12)),
    'reach': lambda: _p(_stand, hl=(.17, -.46, 1.02), hdl=(0, -1, .1), pnl=(-.4, 0, -1), hr=(-.17, -.44, .98),
                        hdr=(0, -1, .1), pnr=(.4, 0, -1), chest=(10, 0, 0), head=(8, 0, 0)),
    'wave': lambda: _p(_stand, hr=(-.40, -.12, 1.36), hdr=(-.1, 0, 1), pnr=(0, -1, 0), er=(-1, 0, -.8), curl=.1, head=(-4, -4, 0)),
    'cheer': lambda: _p(_stand, hr=(-.34, -.10, 1.50), hdr=(-.1, 0, 1), pnr=(0, -1, 0), er=(-1, 0, -.4), hl=(.34, -.10, 1.50),
                        hdl=(.1, 0, 1), pnl=(0, -1, 0), el=(1, 0, -.4), curl=.1, head=(-10, 0, 0)),
    'point': lambda: _p(_stand, hl=(.24, -.46, 1.10), hdl=(.1, -1, .1), pnl=(-1, 0, 0), curl=.2),
    'clipboard': lambda: _p(_stand, hl=(.08, -.25, .92), hdl=(-.8, -.4, .2), pnl=(0, .5, .8), hr=(-.10, -.26, .98), hdr=(.6, -.5, -.4), pnr=(0, .2, -1), head=(18, 0, 0)),
    'kneel': lambda: _p(_stand, pelvis=(0, .06, .215), pel=(4, 0, 0), chest=(6, 0, 0), head=(6, 0, 0),
                        fl=(.09, .12, .05), fr=(-.09, .12, .05), kl=(.25, -1, -.6), kr=(-.25, -1, -.6), tl=(0, 1, -.15), tr=(0, 1, -.15),
                        hl=(.12, -.24, .24), hr=(-.12, -.24, .24), hdl=(-.3, -1, -.1), hdr=(.3, -1, -.1), pnl=(0, 0, -1), pnr=(0, 0, -1)),
    'kneel_care': lambda: _p(POSES['kneel'], pelvis=(0, .03, .27), pel=(10, 0, 0), chest=(14, 0, 0), head=(10, 0, 0),
                             hl=(.085, -.46, .52), hr=(-.075, -.44, .50), hdl=(-.35, -1, .10), hdr=(.30, -1, .12),
                             pnl=(-.35, 0, -1), pnr=(.35, 0, .9), curl=.35),
    'sit_mat': lambda: _p(_stand, pelvis=(0, .06, .115), pel=(-4, 0, 0), chest=(10, 0, 0), head=(4, 0, 0),
                          fl=(.0, -.12, .035), fr=(.07, -.29, .055), kl=(1, -.3, .25), kr=(-1, -.3, .25), tl=(-1, -.4, 0), tr=(1, -.4, 0),
                          hl=(.13, -.20, .26), hr=(-.13, -.20, .26), hdl=(-.3, -1, -.3), hdr=(.3, -1, -.3), pnl=(0, 0, -1), pnr=(0, 0, -1)),
    'sit_chair': lambda: _p(_stand, pelvis=(0, .06, .47), pel=(-4, 0, 0), chest=(6, 0, 0), fl=(.10, -.27, .065), fr=(-.10, -.27, .065),
                            hl=(.11, -.24, .54), hr=(-.11, -.24, .54), hdl=(-.2, -1, -.1), hdr=(.2, -1, -.1), pnl=(0, 0, -1), pnr=(0, 0, -1)),
    # lying on the back, head towards +Y, feet towards -Y; rests on z = 0
    'lie': lambda: _p(_stand, pelvis=(0, 0, .12), pel=(-88, 0, 0), chest=(2, 0, 0), head=(8, 0, 0),
                      fl=(.09, -.58, .06), fr=(-.09, -.58, .06), kl=(.2, 0, 1), kr=(-.2, 0, 1), tl=(.25, -.3, 1), tr=(-.25, -.3, 1),
                      hl=(.09, .13, .24), hr=(-.09, .10, .24), hdl=(-1, -.2, 0), hdr=(1, -.2, 0), pnl=(0, 0, -1), pnr=(0, 0, -1), el=(1, 0, -.4), er=(-1, 0, -.4)),
}


def _ik(a, t, l1, l2, hint):
    a, t, hint = np.array(a, float), np.array(t, float), np.array(hint, float)
    d = t - a
    L = np.linalg.norm(d) + 1e-9
    n = d / L
    L = min(max(L, abs(l1 - l2) + 1e-3), (l1 + l2) * .995)
    c = (l1 * l1 + L * L - l2 * l2) / (2 * L)
    s = math.sqrt(max(l1 * l1 - c * c, 0))
    h = hint - n * (hint @ n)
    h /= np.linalg.norm(h) + 1e-9
    return a + n * c + h * s, a + n * L


def _unit(v):
    v = np.array(v, float)
    return v / (np.linalg.norm(v) + 1e-9)


def skeleton(body, pose):
    """Joint positions (dict of np arrays) + frames for a posed body."""
    B = BODIES[body] if isinstance(body, str) else body
    P = pose
    u = B['h'] / 1.62
    J = dict(u=u)
    e = lambda t: rot(t[0], t[1], t[2])
    Rp = e(P['pel'])
    st = B['stoop']
    c = P['chest']
    Rm = Rp @ e((c[0] * .5 + st * .5, c[1] * .5, c[2] * .5))
    Rc = Rp @ e((c[0] + st, c[1], c[2]))
    h = P['head']
    Rh = Rc @ e((h[0] - st * .7, h[1], h[2]))
    # child: longer head share, shorter legs
    hs = u * B['head']
    pel = np.array(P['pelvis'], float) * u
    J['pelvis'] = pel
    J['belly'] = pel + Rm @ np.array([0, -.005, .13]) * u
    J['chest'] = pel + Rm @ np.array([0, 0, .14]) * u + Rc @ np.array([0, .005, .135]) * u
    ch = J['chest']
    J['neck'] = ch + Rc @ np.array([0, .01, .185]) * u
    J['head'] = J['neck'] + (Rc * .5 + Rh * .5) @ np.array([0, -.015, .10]) * u + Rh @ np.array([0, -.005, .205]) * hs
    J['Rp'], J['Rc'], J['Rh'], J['Rm'], J['hs'] = Rp, Rc, Rh, Rm, hs
    for s, sg in (('l', 1), ('r', -1)):
        J['sh_' + s] = ch + Rc @ np.array([sg * .168 * B['sh'], .005, .135]) * u
        J['hip_' + s] = pel + Rp @ np.array([sg * .083 * B['hip'], 0, 0]) * u
        k, a = _ik(J['hip_' + s], np.array(P['f' + s]) * u, .30 * u, .285 * u, P['k' + s])
        J['kn_' + s], J['an_' + s] = k, a
        w = P['h' + s]
        el, wr = _ik(J['sh_' + s], np.array(w) * u, .235 * u, .225 * u, P['e' + s])
        J['el_' + s], J['wr_' + s] = el, wr
        f = _unit(P['hd' + s])
        n = np.array(P['pn' + s], float)
        n = _unit(n - f * (n @ f))
        J['hf_' + s], J['hn_' + s] = f, n
        J['toe_' + s] = _unit(P.get('t' + s, (sg * .15, -1, 0)))
    J['B'], J['curl'] = B, P.get('curl', .4)
    return J


# ------------------------------------------------------------------ body parts
def _hand(c, J, s, col):
    u, sg = J['u'] * 1.08, (1 if s == 'l' else -1)
    w, f, n = J['wr_' + s], J['hf_' + s], J['hn_' + s]
    side = np.cross(f, n)
    # thumb side: towards the body mid-line / upwards for a relaxed hand
    tdir = side * (1 if (np.cross(f, n) @ np.array([-sg, -.6, .5])) > 0 else -1)
    R = np.stack([side, n, f], 1).astype(F)
    c.ball(w + f * .045 * u, (.036 * u, .017 * u, .048 * u), R, k=.02 * u, col=col)
    cu = J['curl']
    for i, (o, l) in enumerate(((.027, .050), (.0095, .058), (-.0085, .055), (-.025, .044))):
        a = w + (f * .078 + tdir * o) * u
        d1 = _unit(f * (1 - cu * .35) + n * cu * .55 + tdir * o * 3)
        d2 = _unit(f * (1 - cu * 1.1) + n * cu * 1.25 + tdir * o * 2)
        m = a + d1 * l * .55 * u
        t = m + d2 * l * .55 * u
        c.path([a, m, t], [.0112 * u, .0102 * u, .0085 * u], k=.006 * u, col=col)
    a = w + (f * .022 + tdir * .026) * u
    m = a + _unit(f * .7 + tdir * .75 + n * .2) * .036 * u
    c.path([a, m, m + _unit(f + tdir * .15 + n * .35 * cu) * .028 * u], [.0145 * u, .0125 * u, .0095 * u], k=.012 * u, col=col)


def _foot(c, J, s, col, shoe=False):
    u = J['u'] * J['B']['limb'] ** .5
    a, t = J['an_' + s], J['toe_' + s]
    up = _unit(a - J['kn_' + s]) * -1
    up = _unit(up - t * (up @ t))
    side = np.cross(t, up)
    r = 1.15 if shoe else 1.0
    c.limb(a - up * .022 * u - t * .03 * u, a - up * .034 * u + t * .10 * u, .034 * u * r, .029 * u * r, k=.03 * u, col=col)
    c.limb(a, a - up * .03 * u + t * .07 * u, .032 * u * r, .024 * u * r, k=.03 * u, col=col)
    if not shoe:
        for i, o in enumerate((-.022, -.008, .006, .018)):
            b = a - up * .042 * u + t * (.128 - abs(o) * .4) * u + side * o * u
            c.ball(b, (.0135 - .001 * i) * u, k=.006 * u, col=col)


def _limbs(c, J, col, hide=0.0):
    """hide = fraction of the leg that clothes cover (skin there is left out)."""
    B, u = J['B'], J['u']
    t = B['limb'] * u
    for s in 'lr':
        if hide < .45:
            c.limb(_leg_point(J, s, hide), J['kn_' + s], (.070 - .02 * hide) * t, .050 * t, k=.03 * u, col=col)
        if hide < .60:
            c.limb(J['kn_' + s], J['an_' + s], .049 * t, .032 * t, k=.03 * u, col=col)
            c.ball(J['kn_' + s] * .65 + J['an_' + s] * .35, .049 * t, k=.03 * u, col=col)
        else:
            c.limb(_leg_point(J, s, hide), J['an_' + s], .038 * t, .032 * t, k=.02 * u, col=col)
        c.limb(J['sh_' + s], J['el_' + s], .049 * t, .037 * t, k=.03 * u, col=col)
        c.limb(J['el_' + s], J['wr_' + s], .038 * t, .025 * t, k=.02 * u, col=col)
        c.ball(J['el_' + s] * .7 + J['wr_' + s] * .3, .038 * t, k=.02 * u, col=col)


def _torso(c, J, inflate, col, k=.06):
    B, u = J['B'], J['u']
    g, i = B['g'], inflate
    Rc, Rm, Rp = J['Rc'], J['Rm'], J['Rp']
    c.ball(J['chest'] + Rc @ np.array([0, .004, .02]) * u, (np.array([.148 * B['sh'] * g ** .5, .108 * g, .145]) * u + i), Rc, k=k * u, col=col)
    c.ball(J['belly'] + Rm @ np.array([0, -.03 * B['belly'], -.01]) * u, (np.array([.128 * g, (.098 + .05 * B['belly']) * g, .13]) * u + i), Rm, k=k * u, col=col)
    c.ball(J['pelvis'] + Rp @ np.array([0, .005, .02]) * u, (np.array([.142 * B['hip'], .112 * g, .11]) * u + i), Rp, k=k * u, col=col)
    for s in 'lr':
        c.limb(J['neck'] - Rc @ np.array([0, 0, .03]) * u, J['sh_' + s], .052 * u + i, .056 * u * B['limb'] + i, k=.05 * u, col=col)


def _head(name, J, look, mats, parent, vox):
    s, R, o = J['hs'], J['Rh'], J['head']
    W = lambda x, y, z: o + R @ np.array([x, y, z]) * s
    skin = srgb(look['skin'])
    dark, lip = mix(skin, '#6B2B20', .30), mix(skin, '#A8483E', .38)
    age, op = look['wrinkle'], look['eyes']
    c = Clay(skin)
    c.ball(W(0, .02, .035), np.array([.142, .160, .152]) * s, R)
    c.ball(W(0, -.030, -.065), np.array([.112 * look['jaw'], .112, .118]) * s, R, k=.05 * s)
    c.ball(W(0, -.088, -.150), .043 * s * look['chin'], k=.05 * s)
    for x in (1, -1):
        c.ball(W(x * .064, -.090, -.058), .040 * s * look['cheek'], k=.045 * s)
        c.limb(W(x * .022, -.142, .043), W(x * .088, -.116, .040), .015 * s, .011 * s, k=.028 * s)
        c.ball(W(x * .056, -.176, .006), .038 * s, op='sub', k=.034 * s)
        # ear
        Re = R @ rot(0, 0, x * -22)
        c.ball(W(x * .143, .012, -.018), np.array([.017, .032, .046]) * s, Re, k=.012 * s)
        c.ball(W(x * .156, -.002, -.014), np.array([.012, .016, .026]) * s, Re, op='sub', k=.012 * s)
    nl, nw = look['nose']
    c.path([W(0, -.140, .030), W(0, -.158 - .012 * nl, -.008), W(0, -.166 - .026 * nl, -.040)], np.array([.013, .015, .0205 * nw]) * s, k=.022 * s)
    for x in (1, -1):
        c.ball(W(x * .0175 * nw, -.158 - .010 * nl, -.045), .0135 * s * nw, k=.012 * s)
    sm = look['smile']
    for x in (1, -1):   # lids: calm, heavy
        c.ball(W(x * .056, -.112, .006), .0335 * s, k=.008 * s)
        c.ball(W(x * .056, -.150, .002 - .003 * (1 - op)), np.array([.0275, .030, .0025 + .0125 * op]) * s, R, op='sub', k=.004 * s, col=dark)
    # lips and mouth line
    c.path([W(-.030, -.140, -.092), W(0, -.158, -.089), W(.030, -.140, -.092)], np.array([.007, .0115, .007]) * s, k=.012 * s, col=lip)
    c.path([W(-.027, -.138, -.108), W(0, -.153, -.111), W(.027, -.138, -.108)], np.array([.007, .0125, .007]) * s, k=.012 * s, col=lip)
    c.path([W(-.040, -.142, -.098 + .012 * sm), W(-.018, -.164, -.101), W(0, -.170, -.101 - .003 * sm), W(.018, -.164, -.101), W(.040, -.142, -.098 + .012 * sm)],
           .0032 * s, op='sub', k=.006 * s, col=dark)
    if age > 0:
        for x in (1, -1):
            c.path([W(x * .034, -.160, -.045), W(x * .054, -.146, -.078), W(x * .052, -.128, -.108)], .0035 * s, op='sub', k=.012 * s * age)
            c.path([W(x * .030, -.158, -.028), W(x * .056, -.150, -.034), W(x * .080, -.128, -.022)], .0025 * s, op='sub', k=.008 * s * age)
        for z in (.078, .094):
            c.path([W(-.055, -.146, z), W(0, -.158, z + .004), W(.055, -.146, z)], .002 * s, op='sub', k=.007 * s * age)
    w = look['worry']       # brows sit in the skin itself, so they never float
    for x in (1, -1):
        c.path([W(x * .025, -.149, .051 + .010 * w), W(x * .054, -.146, .061 + .002 * w), W(x * .086, -.124, .050 - .007 * w)],
               np.array([.0060, .0085, .0045]) * s, k=.003 * s, col=look['hair_col'])
    c.limb(J['neck'] - J['Rc'] @ np.array([0, 0, .05]) * J['u'], W(0, .025, -.10), .058 * J['u'] * J['B']['limb'], .054 * s, k=.035 * s)
    blush = mix(skin, '#C4503C', .36)
    for x in (1, -1):
        c.spot(W(x * .075, -.115, -.052), .036 * s, blush, .7)
        c.spot(W(x * .150, 0, -.02), .03 * s, blush, .6)
    c.spot(W(0, -.185, -.042), .024 * s, blush, .6)
    c.mesh(name + '.face', mats['skin'], vox, parent)
    # eyes
    e = Clay('#EFE6DA')
    gx, gz = look['gaze']
    for x in (1, -1):
        C = W(x * .056, -.112, .006)
        e.ball(C, .0305 * s, k=1e-4)
        d = R @ _unit((gx, -1, gz)) * .0305 * s
        for r, col, soft in ((.0165, look['iris'], .0015), (.0085, '#17100D', .001)):
            e.tint(lambda p, q=(C + d).astype(F), r=r * s, w=soft * s: 1 - smoothstep(r - w, r + w, np.linalg.norm(p - q, axis=1)), col)
    e.mesh(name + '.eyes', mats['eye'], min(vox * .9, .0045), parent)


def _hair(name, J, look, mats, parent, vox):
    s, R, o = J['hs'], J['Rh'], J['head']
    W = lambda x, y, z: o + R @ np.array([x, y, z]) * s
    st, col = look['hair'], srgb(look['hair_col'])
    rng = np.random.default_rng(look['seed'])
    c = Clay(col)
    base = lambda g=0.0, hl=.100: (c.ball(W(0, .026, .042), np.array([.153 + g, .170 + g, .160 + g]) * s, R, k=.01),
                                   c.field(lambda p, q=W(0, -.118, hl).astype(F), n=(R @ np.array([0, -.76, -.65])).astype(F): (p - q) @ n,
                                           W(0, 0, 0), W(0, 0, 0), op='and', k=.022 * s))
    ax = R @ np.array([0, .75, -.66])
    if st in ('short', 'crop', 'bun', 'tail', 'braid', 'long', 'topknot'):
        base(0 if st != 'crop' else -.006, .112 if look['wrinkle'] > .5 else .098)
        if st != 'crop':      # combed locks from the hairline back
            for i in range(15):
                a = (i / 14 - .5) * 2 + rng.normal(0, .03)
                p0 = W(a * .122, -.118 + .085 * a * a, .108 - .085 * a * a)
                p1 = W(a * .150, .02, .165 - .10 * a * a + rng.normal(0, .004))
                p2 = W(a * .105, .168, .06 - .03 * a * a)
                p3 = W(a * .06, .172, -.05)
                c.path([p0, p1, p2, p3], np.array([.013, .022, .022, .012]) * s, k=.011 * s, n=9)
    if st in ('curly', 'afro'):
        base(.002 if st == 'curly' else .035, .112)
    if look['beard']:
        b = look['beard']
        for i in range(13):
            a = (i / 12 - .5) * 2
            top = W(a * .128, -.045 - .075 * (1 - a * a), -.070 - .035 * (1 - a * a))
            bot = W(a * .085, -.075 - .070 * (1 - a * a), -.165 - .055 * b * (1 - a * a) - .01 * rng.random())
            c.path([top, (top + bot) / 2 + R @ np.array([a * .012, -.016, 0]) * s, bot], np.array([.014, .025, .010]) * s, k=.014 * s)
        for x in (1, -1):
            c.path([W(x * .004, -.168, -.074), W(x * .030, -.155, -.083), W(x * .052, -.128, -.108)], np.array([.008, .0105, .007]) * s, k=.006 * s)
    if st == 'bun':
        c.ball(W(0, .185, .085), .066 * s, k=.02 * s)
        for i in range(5):
            a = i * 1.256
            c.path([W(.05 * math.cos(a), .17, .085 + .05 * math.sin(a)), W(.04 * math.cos(a + .9), .235, .085 + .04 * math.sin(a + .9)), W(0, .25, .085)], np.array([.02, .02, .012]) * s, k=.008 * s, n=7)
    elif st == 'topknot':
        c.ball(W(0, .05, .215), .050 * s, k=.02 * s)
        c.ball(W(.01, .06, .262), .030 * s, k=.02 * s)
    elif st in ('tail', 'braid'):
        prev = W(0, .185, .02)
        for i in range(6 if st == 'braid' else 4):
            q = W(.012 * (-1) ** i, .205 - .006 * i, -.02 - .052 * i)
            c.ball(q, (.034 - .003 * i) * s, k=.008 * s if st == 'braid' else .04 * s)
        c.ball(prev, .036 * s, k=.02 * s)
    elif st == 'long':
        for i in range(16):
            a = math.pi * (i / 15) * 1.24 - .37
            x, y = math.cos(a), math.sin(a)
            c.path([W(.13 * x, .03 + .13 * y, .06), W(.158 * x, .03 + .150 * y, -.06), W(.150 * x, .03 + .155 * y, -.19 - .02 * rng.random())],
                   np.array([.028, .032, .012]) * s, k=.012 * s, n=7)
    elif st in ('curly', 'afro'):
        g = .012 if st == 'curly' else .045
        for i in range(150):
            v = _unit(rng.normal(size=3))
            if -.76 * (v[1] * .17 + .118) - .65 * (v[2] * .16 - .075) > .0:
                continue
            c.ball(W(v[0] * (.146 + g), .026 + v[1] * (.163 + g), .042 + v[2] * (.153 + g)), (.022 + .010 * rng.random()) * s, k=.007 * s)
    elif st == 'fringe':      # balding elder: ring of soft hair
        for i in range(15):
            a = math.pi * (i / 14) * 1.16 - .25
            x, y = math.cos(a), math.sin(a)
            c.path([W(.140 * x, .025 + .150 * y, .040), W(.156 * x, .025 + .165 * y, -.01), W(.140 * x, .025 + .150 * y, -.055)], np.array([.018, .026, .012]) * s, k=.010 * s, n=6)
    o_, R_ = o.astype(F), R.astype(F)
    if st in ('long', 'fringe'):          # strands fall
        c.push(folds(R @ np.array([0, 0, 1]), 34 / s, .006 * s, look['seed'], .05))
    elif st not in ('curly', 'afro'):     # strands are combed from the face backwards
        def comb(p):
            q = (p - o_) @ R_ / F(s)
            a_ = np.arctan2(q[:, 0], q[:, 2] + F(.03))
            n_ = noise(np.stack([a_ * F(7.5), q[:, 1] * F(2.5), q[:, 1] * 0], 1), look['seed'])
            up_ = smoothstep(-.02, .06, q[:, 2] + q[:, 1] * F(.6))
            return F(.011 * s) * (F(.45) - np.abs(n_)) * up_
        c.push(comb)
    if c.ops:
        c.mesh(name + '.hair', mats['hair'], vox, parent)


# ------------------------------------------------------------------ clothes
def _leg_point(J, s, L):
    """Point a fraction L (0 hip .. .5 knee .. 1 ankle) down the leg."""
    h, k, a = J['hip_' + s], J['kn_' + s], J['an_' + s]
    return h + (k - h) * L * 2 if L <= .5 else k + (a - k) * (L * 2 - 1)


def _band(d, half, vox):
    """Soft-edged stripe where |d| < half."""
    return 1 - smoothstep(half - vox * .5, half + vox * .9, np.abs(d))


def tunic(name, J, g, mats, parent, vox, seed):
    """Tunic, robe, dress, gown, coat. g: col, trim, length, sleeve, flare, belt, open."""
    B, u = J['B'], J['u']
    c = Clay(g['col'])
    L, fl, inf = g.get('length', .6), g.get('flare', 1.0), g.get('inflate', .016) * u
    trim = srgb(g['trim']) if g.get('trim') else None
    floor = J['pelvis'][2] < .45 * u and L > .3      # sitting or kneeling
    end = {s: _leg_point(J, s, L) for s in 'lr'}
    mid_h, mid_e = J['pelvis'], (end['l'] + end['r']) / 2
    r0 = .135 * B['hip'] * B['g'] ** .5 * u + inf
    spread = np.linalg.norm(end['l'] - end['r']) / 2
    r1 = max(r0 * (.82 + .36 * L * fl), spread + .075 * u)
    upright = not floor and J['pelvis'][2] > .55 * u
    # sleeves come first, so their open cuffs never cut into the skirt
    sl = g.get('sleeve', .6)
    if sl > 0:
        for s in 'lr':
            sh, el, wr = J['sh_' + s], J['el_' + s], J['wr_' + s]
            t, w = B['limb'] * u, g.get('cuff', 1.0)
            c.limb(sh, el, .058 * t + inf, .046 * t * w + inf, k=.045 * u)
            if sl > .5:
                e = el + (wr - el) * (sl * 2 - 1)
                c.limb(el, e + _unit(wr - el) * .05 * u, .046 * t * w + inf, .043 * t * w ** 1.6 + inf, k=.02 * u)
                q, d = e, _unit(wr - el)
            else:
                q, d = sh + (el - sh) * sl * 2, _unit(el - sh)
            # open cuff: cut only near the wrist
            R0 = .085 * u * w + inf
            c.field(lambda p, q=q.astype(F), d=d.astype(F), R0=R0: np.maximum(np.linalg.norm(p - q - d * F(R0), axis=1) - F(R0 * 1.45), -((p - q) @ d)),
                    q, q, op='sub', k=.004)
            if trim is not None:
                c.tint(lambda p, q=q.astype(F), d=d.astype(F): _band((p - q) @ d + .016 * u, .011 * u, vox) * (np.linalg.norm(p - q, axis=1) < .09 * u), trim)
    if upright:
        c.limb(mid_h, mid_e + (mid_e - mid_h) * .10, r0, r1 * 1.02, k=.05 * u)
        n = _unit(mid_e - mid_h)
        for s in 'lr':          # the striding leg pushes the cloth forward
            t = B['limb'] * u
            c.limb(J['hip_' + s], _leg_point(J, s, min(L, .5)), .080 * t + inf, .074 * t + inf, k=.07 * u)
            if L > .5:
                c.limb(J['kn_' + s], end[s] + (end[s] - J['kn_' + s]) * .2, .074 * t + inf, .062 * t + inf, k=.07 * u)
        c.cut(mid_e, n, k=.006)
        if vox < .012:
            c.limb(mid_h + (mid_e - mid_h) * .72, mid_e + n * .08 * u, r1 * .50, r1 * 1.0 - .034 * u, op='sub', k=.012)
    else:
        for s in 'lr':
            h, k, a = J['hip_' + s], J['kn_' + s], J['an_' + s]
            t = B['limb'] * u
            c.limb(h, _leg_point(J, s, min(L, .5)), .085 * t + inf, .072 * t + inf, k=.05 * u)
            if L > .5:
                c.limb(k, _leg_point(J, s, L), .072 * t + inf, .066 * t * fl + inf, k=.05 * u)
        m = (J['kn_l'] + J['kn_r']) / 2
        gap = np.linalg.norm(J['kn_l'] - J['kn_r'])
        if gap < .36 * u:       # cloth hangs between the knees: one robe, not two legs
            for o in (-.35, 0, .35):
                q = m + (J['kn_l'] - J['kn_r']) * o
                c.limb(mid_h, q, .13 * u, .078 * u + inf, k=.07 * u)
                c.limb(q, q * .35 + (end['l'] + end['r']) / 2 * .65, .075 * u + inf, .070 * u + inf, k=.06 * u)
        else:
            c.limb(mid_h - np.array([0, 0, .02]) * u, m * .7 + mid_h * .3, .105 * u, .055 * u, k=.09 * u)
    _torso(c, J, inf, None)
    # neck opening
    nk = J['neck'] + J['Rc'] @ np.array([0, -.035, .035]) * u
    c.ball(nk, np.array([.066, .066, .05]) * u, J['Rc'], op='sub', k=.012 * u)
    ax = _unit(J['neck'] - J['pelvis'])
    amp = g.get('folds', 1.0)
    hipz = J['pelvis']
    if upright:
        c.push(folds(n, 8.5 / u, .020 * u * amp, seed, .10, lambda p: smoothstep(-.06 * u, .5 * u, (p - hipz.astype(F)) @ n.astype(F))))
        c.push(folds(ax, 11 / u, .007 * u * amp, seed + 3, .25))
    else:
        c.push(folds((.5, .2, .6), 7.0 / u, .011 * u * amp, seed, .16))
        c.push(folds((0, 1, .15), 9 / u, .006 * u * amp, seed + 2, .14))
        c.cut((0, 0, .004), (0, 0, -1), k=.02 * u)
    if trim is not None and upright:
        E, N = mid_e.astype(F), n.astype(F)
        c.tint(lambda p: _band((p - E) @ N + .040 * u, .013 * u, vox), trim)
        c.tint(lambda p: _band((p - E) @ N + .070 * u, .005 * u, vox), trim)
    if g.get('fade'):       # sun-bleached or dusty hem
        c.tint(lambda p: .5 * smoothstep(.35 * u, 0, p[:, 2]), g['fade'])
    if g.get('open'):       # coat: front opening with inner colour
        Rc, C0 = J['Rc'].astype(F), J['chest'].astype(F)
        c.tint(lambda p: ((np.abs(((p - C0) @ Rc)[:, 0]) < .012 * u + .06 * u * smoothstep(.02 * u, .17 * u, ((p - C0) @ Rc)[:, 2])) * (((p - C0) @ Rc)[:, 1] < 0)) * 1.0, g['open'])
    if g.get('pattern'):    # woven stripes across
        N = ax.astype(F)
        c.tint(lambda p: (np.sin((p @ N) * F(95 / u)) > .72) * .85, g['pattern'])
    c.mesh(name + '.tunic', mats['cloth'], vox, parent)
    J['under'] = c           # shawls and belts drape over exactly this shape
    if g.get('belt'):
        b = Clay(g['belt'])
        w = J['belly'] * .55 + J['pelvis'] * .45 + ax * .02 * u
        Rm = J['Rm']
        w_, ax_, th_ = w.astype(F), ax.astype(F), F(.012 * u)
        def sash(p):
            q = p - w_
            h_ = q @ ax_ + F(.006 * u) * np.sin(np.arctan2(q[:, 1], q[:, 0]) * 3)
            side = np.linalg.norm(q - h_[:, None] * ax_, axis=1) - F(.24 * u * max(1, B['g']))
            d_ = c.dist(p) - th_ - F(.004 * u) * np.cos(h_ * F(330 / u))
            r_ = F(.012 * u)
            a_, b_ = np.maximum(d_ + r_, 0), np.maximum(np.abs(h_) - F(.021 * u) + r_, 0)
            return np.maximum(np.sqrt(a_ * a_ + b_ * b_) - r_ + np.minimum(np.maximum(d_, np.abs(h_) - F(.021 * u)) + r_, 0), side)
        b.field(sash, w - .26 * u * max(1, B['g']), w + .26 * u * max(1, B['g']))
        k0 = w + Rm @ np.array([.05, 0, 0]) * u
        fw = Rm @ np.array([0, -1.0, 0])                  # walk out until just outside the cloth
        for _ in range(12):
            k0 = k0 + fw * max(.002, float(c.dist(k0[None].astype(F))[0]) * -1 + .010 * u) if float(c.dist(k0[None].astype(F))[0]) < .008 * u else k0
        b.ball(k0, .022 * u, k=.01)
        if upright:
            b.path([k0, k0 + np.array([.01, -.012, -.07]) * u, k0 + np.array([.014, -.004, -.16]) * u], np.array([.012, .013, .015]) * u, k=.01)
            b.path([k0, k0 + np.array([-.02, -.012, -.06]) * u, k0 + np.array([-.024, -.002, -.12]) * u], np.array([.012, .013, .015]) * u, k=.01)
        b.mesh(name + '.belt', mats['cloth'], vox, parent)


def trousers(name, J, g, mats, parent, vox, seed):
    B, u = J['B'], J['u']
    c = Clay(g['col'])
    t = B['limb'] * u
    for s in 'lr':
        w = g.get('wide', 1.0)
        c.limb(J['hip_' + s], J['kn_' + s], .080 * t, .064 * t * w, k=.03 * u)
        d = _unit(J['an_' + s] - J['kn_' + s])
        c.limb(J['kn_' + s], J['an_' + s] + d * .02 * u, .062 * t * w, .056 * t * w, k=.02 * u)
    c.ball(J['pelvis'] + J['Rp'] @ np.array([0, .005, .02]) * u, np.array([.145 * B['hip'], .115 * B['g'], .11]) * u, J['Rp'], k=.05 * u)
    c.push(folds((0, .3, 1), 13 / u, .009 * u, seed, .5))
    c.mesh(name + '.trousers', mats['cloth'], vox, parent)


def shawl(name, J, g, mats, parent, vox, seed):
    """The healer's mark: a wrapped shawl. drop = how far down, tail = hanging end."""
    B, u = J['B'], J['u']
    Rc, nk = J['Rc'], J['neck']
    W = lambda x, y, z: J['chest'] + Rc @ np.array([x, y, z]) * u
    c = Clay(g['col'])
    inf = .034 * u
    _torso(c, J, inf, None)
    if 'under' in J:
        un, th_ = J['under'], F(.013 * u)
        C_, R0 = W(0, 0, .03).astype(F), F(.255 * u * max(1, B['sh'], B['g'] ** .5))
        c.field(lambda p: np.maximum(un.dist(p) - th_, np.linalg.norm(p - C_, axis=1) - R0), c.lo, c.hi, k=.02 * u)
    for s in 'lr':
        c.limb(J['sh_' + s], J['sh_' + s] * .45 + J['el_' + s] * .55, .064 * u * B['limb'] + inf * .7, .060 * u * B['limb'] + inf * .8, k=.05 * u)
    drop = g.get('drop', .03)
    sl = g.get('slant', .55)
    c.cut(W(0, 0, -drop), Rc @ np.array([sl, -.22, -1]), k=.012 * u)
    N0 = nk.astype(F)
    # folds run in loops around the neck
    def loops(p):
        r = np.linalg.norm((p - N0) * np.array([1, 1.15, .9], F), axis=1)
        wv = noise(p * F(5 / u), seed) * F(.9)
        v = np.sin(r * F(150 / u) * (1 + .1 * wv) + wv * 3)
        return F(.0070 * u) * (v * .6 + np.abs(v) * .5) * smoothstep(.05 * u, .11 * u, r)
    c.push(loops)
    # rolled collar
    a = np.linspace(0, 2 * math.pi, 22)
    for j, (r, z, th) in enumerate(((.082, .150, .034), (.098, .122, .036))):
        c.path([W(math.cos(t) * r * 1.12, .012 - math.sin(t) * r * (1.02 + .1 * j), z - .040 * math.sin(t) * (1 if math.sin(t) > 0 else .3) + .008 * math.sin(2 * t + j * 2)) for t in a], th * u * .82, k=.012 * u)
    c.push(folds(Rc @ np.array([1, .3, sl]), 10 / u, .009 * u, seed + 4, .15))
    if g.get('tail', True):
        q = g.get('tail_side', 1)
        t = Clay(g['col'])
        P = [W(q * .085, -.120, .13), W(q * .10, -.158, .05), W(q * .105, -.172, -.06), W(q * .11, -.168, -.17), W(q * .118, -.160, -.27)]
        X = Rc @ np.array([1, .12 * q, 0])
        for j in range(5):
            o = (j - 2) * .019
            t.path([p + X * o * u * (.7 + .15 * i) + Rc @ np.array([0, -.006 * (j % 2), 0]) * u for i, p in enumerate(P)], np.array([.018, .0175, .0165, .016, .014]) * u, k=.012 * u, n=9)
        E, N = P[-1], _unit(P[-1] - P[-2])
        t.cut(E - N * .004, N, k=.004)
        if g.get('trim'):
            t.tint(lambda p, E=E.astype(F), N=N.astype(F): _band((p - E) @ N + .030 * u, .009 * u, vox), g['trim'])
        t.push(lumps(9, .008 * u, seed))
        t.mesh(name + '.tail', mats['cloth'], vox, parent)
    if g.get('back'):           # long end thrown over the shoulder, hanging down the back
        q, ln = g.get('back_side', -1), g['back']
        t = Clay(g['col'])
        up = np.array([0, 0, 1.0])
        P = [W(q * .06, .02, .205), W(q * .07, .125, .15), W(q * .085, .168, .02)]
        P += [P[-1] + (Rc @ np.array([q * .01, .035, 0]) - up * .5) * ln * u * k_ + np.array([0, 0, 0]) for k_ in (.5, 1.0, 1.5, 2.0)]
        X = Rc @ np.array([1, 0, 0])
        for j in range(7):
            o = (j - 3) * .021
            t.path([p + X * o * u * (.75 + .09 * i) + Rc @ np.array([0, .010 * (j % 2), 0]) * u for i, p in enumerate(P)], np.array([.020, .020, .019, .018, .017, .017, .016]) * u, k=.012 * u, n=14)
        E, N = P[-1], _unit(P[-1] - P[-2])
        t.cut(E - N * .004, N, k=.004)
        if g.get('trim'):
            t.tint(lambda p, E=E.astype(F), N=N.astype(F): _band((p - E) @ N + .036 * u, .010 * u, vox), g['trim'])
            t.tint(lambda p, E=E.astype(F), N=N.astype(F): _band((p - E) @ N + .064 * u, .004 * u, vox), g['trim'])
        t.push(lumps(7, .012 * u, seed + 9))
        t.mesh(name + '.back', mats['cloth'], vox, parent)
    if g.get('trim'):
        P0, N = W(0, 0, -drop).astype(F), _unit(Rc @ np.array([sl, -.22, -1])).astype(F)
        c.tint(lambda p: smoothstep(-.034 * u - vox, -.034 * u + vox, (p - P0) @ N), g['trim'])
    c.mesh(name + '.shawl', mats['cloth'], vox, parent)


def cloak(name, J, g, mats, parent, vox, seed):
    """Long back cloak, optional hood (up)."""
    B, u = J['B'], J['u']
    Rc = J['Rc']
    W = lambda x, y, z: J['chest'] + Rc @ np.array([x, y, z]) * u
    c = Clay(g['col'])
    b = (J['an_l'] + J['an_r']) / 2 * g.get('length', .8) + J['pelvis'] * (1 - g.get('length', .8))
    top = W(0, .03, .10)
    n = _unit(b - top)
    c.limb(top, b + np.array([0, .10, 0]) * u, .135 * u * B['sh'], .235 * u, k=.04 * u)
    for s in 'lr':
        c.limb(W(0, .01, .12), J['sh_' + s] * .7 + J['el_' + s] * .3, .075 * u, .078 * u, k=.06 * u)
    c.cut(b, n, k=.006)
    c.limb(W(0, -.26, .02), b + np.array([0, -.36, 0]) * u, .19 * u, .30 * u, op='sub', k=.03 * u)
    c.push(folds(n, 9 / u, .022 * u, seed, .08, lambda p: smoothstep(0, .5 * u, (p - top.astype(F)) @ n.astype(F))))
    if g.get('hood'):
        s, R, o = J['hs'], J['Rh'], J['head']
        H = lambda x, y, z: o + R @ np.array([x, y, z]) * s
        c.ball(H(0, .035, .035), np.array([.182, .195, .188]) * s, R, k=.04 * s)
        c.limb(H(0, .06, -.05), W(0, .02, .14), .16 * s, .13 * u, k=.06 * u)
        c.ball(H(0, -.15, -.035), np.array([.130, .19, .150]) * s, R, op='sub', k=.03 * s)
    c.mesh(name + '.cloak', mats['cloth'], vox, parent)


def headwear(name, J, kind, col, mats, parent, vox, seed):
    s, R, o = J['hs'], J['Rh'], J['head']
    H = lambda x, y, z: o + R @ np.array([x, y, z]) * s
    c = Clay(col)
    if kind == 'wrap':        # turban-like cloth wrap
        c.ball(H(0, .03, .072), np.array([.158, .172, .142]) * s, R)
        c.field(lambda p, q=H(0, -.12, .085).astype(F), n=(R @ np.array([0, -.42, -.9])).astype(F): (p - q) @ n, H(0, 0, 0), H(0, 0, 0), op='and', k=.02 * s)
        for i in range(6):
            t = np.linspace(-.35, math.pi + .35, 12)
            z = .085 + .020 * i
            r = 1.0 - .075 * i
            sg = (-1) ** i
            c.path([H(math.cos(a) * .162 * r, .03 - math.sin(a) * .172 * r, z + sg * .030 * math.cos(a)) for a in t] +
                   [H(math.cos(a) * .162 * r, .03 - math.sin(a) * .172 * r, z + sg * .030 * math.cos(a)) for a in np.linspace(math.pi + .35, 2 * math.pi - .35, 8)], .024 * s, k=.010 * s)
        c.push(folds(R @ np.array([1, 0, .2]), 22, .004 * s, seed, .2))
    elif kind == 'band':
        c.path([H(math.cos(a) * .150, .024 + math.sin(a) * .168, .062 - .025 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 24)], .0135 * s, k=.004)
    elif kind == 'scarf':     # head scarf tied behind
        c.ball(H(0, .030, .045), np.array([.163, .178, .168]) * s, R)
        c.limb(H(0, .06, -.04), H(0, .10, -.17), .135 * s, .10 * s, k=.05 * s)
        c.ball(H(0, -.135, -.028), np.array([.112, .13, .124]) * s, R, op='sub', k=.03 * s)
        c.push(folds(R @ np.array([.1, 1, -.7]), 13, .009 * s, seed, .15))
    elif kind == 'straw':
        c.ball(H(0, .02, .125), np.array([.150, .160, .105]) * s, R)
        c.ball(H(0, .02, .098), np.array([.285, .285, .020]) * s, R, k=.03 * s)
        c.push(lambda p: F(.003) * np.sin(np.linalg.norm(p - o.astype(F), axis=1) * 260))
    elif kind == 'cap':       # surgical / nurse cap, no emblem
        c.ball(H(0, .030, .060), np.array([.160, .175, .155]) * s, R)
        c.field(lambda p, q=H(0, -.12, .082).astype(F), n=(R @ np.array([0, -.35, -.93])).astype(F): (p - q) @ n, H(0, 0, 0), H(0, 0, 0), op='and', k=.015 * s)
        c.push(lumps(9, .010 * s, seed))
    elif kind == 'visor':     # nano/space era halo band
        c.path([H(math.cos(a) * .166, .015 + math.sin(a) * .182, .070) for a in np.linspace(0, 2 * math.pi, 30)], .011 * s, k=.004)
    c.mesh(name + '.hat', mats['glaze'] if kind == 'visor' else mats['cloth'], vox, parent)


def apron(name, J, g, mats, parent, vox):
    """Lies on the cloth below it (needs a tunic in the same outfit)."""
    B, u = J['B'], J['u']
    if 'under' not in J:
        return
    un = J['under']
    c = Clay(g['col'])
    e = (_leg_point(J, 'l', .56) + _leg_point(J, 'r', .56)) / 2
    top = J['chest'] + J['Rc'] @ np.array([0, 0, .07]) * u
    ax = _unit(top - e)
    fw = _unit(np.cross(J['Rm'] @ np.array([1.0, 0, 0]), ax)) * -1
    if (fw @ (J['Rm'] @ np.array([0, -1.0, 0]))) < 0:
        fw = -fw
    sd = np.cross(ax, fw)
    O, ax_, fw_, sd_, L = e.astype(F), ax.astype(F), fw.astype(F), sd.astype(F), F(np.linalg.norm(top - e))

    def sheet(p):
        q = p - O
        h, f, s = q @ ax_, q @ fw_, np.abs(q @ sd_)
        half = F(.115 * u) + F(.045 * u) * smoothstep(.62 * L, .50 * L, h)      # bib, then skirt
        edge = np.maximum(np.maximum(-h, h - L), np.maximum(s - half, -f))
        d = un.dist(p) - F(.013 * u)
        r = F(.008 * u)
        a_, b_ = np.maximum(d + r, 0), np.maximum(edge + r, 0)
        return np.sqrt(a_ * a_ + b_ * b_) - r + np.minimum(np.maximum(d, edge) + r, 0)
    m = .34 * u
    c.field(sheet, np.minimum(e, top) - m, np.maximum(e, top) + m)
    c.mesh(name + '.apron', mats['cloth'], vox, parent)


# ------------------------------------------------------------------ who
# what people wear, by age. Names point to AGES[age]['cloth'] by index or a hex.
def outfit(age, rng, job=None):
    """List of garment dicts for a person of this age. job None = ordinary people."""
    A = AGES.get(age, AGES['stone_age'])
    pal = A['cloth']
    pick = lambda: pal[int(rng.integers(len(pal)))]
    a, b = pick(), pick()
    e = age if age != 'golden' else 'stone_age'
    early = ('stone_age', 'first_clinics', 'classical_world', 'healing_houses', 'plague_port')
    if e in early:
        L = {'stone_age': (.45, .8), 'first_clinics': (.5, .95), 'classical_world': (.45, .98), 'healing_houses': (.6, .98), 'plague_port': (.5, .9)}[e]
        g = [dict(kind='tunic', col=a, trim=b if b != a else A['accent'], length=float(rng.uniform(*L)), sleeve=float(rng.choice([.35, .55, .85])),
                  belt=mix(A['main'], '#3A2418', .4), fade=A['ground'])]
        if e in ('healing_houses', 'plague_port') and rng.random() < .4:
            g.append(dict(kind='cloak', col=pick(), length=.75, hood=rng.random() < .5))
        elif rng.random() < .45:
            g.append(dict(kind='shawl', col=pick(), trim=pick(), slant=float(rng.choice([-.5, .5, 0]))))
        shoes = None if e in ('stone_age', 'first_clinics') and rng.random() < .6 else '#5B3D2B'
    elif e in ('anatomy_age', 'ether_soap', 'germ_lab'):
        if rng.random() < .5:
            g = [dict(kind='tunic', col=a, trim=b, length=.95, sleeve=.95, belt=b, flare=1.35)]
        else:
            g = [dict(kind='trousers', col=mix(a, '#2A2A30', .5)), dict(kind='tunic', col=b, length=.32, sleeve=.95, open='#EFE6D4')]
        shoes = '#3A2A24'
    else:
        r = rng.random()
        if r < .3:
            g = [dict(kind='tunic', col=a, length=.6, sleeve=.35, flare=1.2, pattern=b if rng.random() < .3 else None)]
        else:
            g = [dict(kind='trousers', col=mix(b, '#2F3A48', .55), wide=1.1), dict(kind='tunic', col=a, length=.16, sleeve=float(rng.choice([.4, .95])), folds=.7)]
        shoes = str(rng.choice(['#F2EEE4', '#4B5560', '#C76F4A']))
    if job in ('healer', 'player'):
        g = [dict(kind='tunic', col='#E9DAC0' if e in early else '#F3EADB', trim='#9A4B2C', length=.85 if e in early else .35, sleeve=.62,
                  belt='#2F5A5E' if e in early else None, fade=A['ground'] if e in early else None)]
        if e not in early:
            g.insert(0, dict(kind='trousers', col='#4B5D62'))
        g.append(dict(kind='shawl', col='#E2674A', trim='#8C3524', slant=.62, drop=.035, back=.30, tail=False))
    elif job in ('doctor', 'nurse', 'surgeon', 'porter', 'cleaner', 'dentist', 'therapist', 'pharmacist'):
        tone = dict(doctor='#F4F0E6', nurse='#8FC0B8', surgeon='#5E9A94', porter='#7D93AD', cleaner='#D8B26A', dentist='#A9CBD6',
                    therapist='#D79A7A', pharmacist='#B7C08C')[job]
        if e in early:
            g = [dict(kind='tunic', col=tone, trim=A['accent'], length=.8, sleeve=.6, belt=A['accent'])]
            if job != 'doctor':
                g.append(dict(kind='apron', col='#F3E8D4'))
        elif job == 'doctor':
            g = [dict(kind='trousers', col='#4C5A66'), dict(kind='tunic', col=tone, length=.5, sleeve=.95, open=A['accent'], folds=.6)]
        else:
            g = [dict(kind='trousers', col=tone, wide=1.15), dict(kind='tunic', col=tone, trim=mix(tone, '#FFFFFF', .5), length=.17, sleeve=.38, folds=.7)]
            if job in ('surgeon', 'nurse') and rng.random() < .7:
                g.append(dict(kind='cap', col=mix(tone, '#FFFFFF', .2)))
    return g, shoes


def look_of(seed, body, age='stone_age', **over):
    """Repeatable face, hair and skin for a seed."""
    r = np.random.default_rng(seed + 1000)
    kid = body in ('child', 'toddler', 'teen')
    old = body == 'elder' or (r.random() < .12 and not kid)
    si = int(r.integers(len(SKINS)))
    hi = int(r.integers(6 if si > 4 else 4)) if not old else int(r.integers(6, 8))
    fem = r.random() < .5
    hair = str(r.choice(['bun', 'long', 'braid', 'tail', 'curly', 'afro', 'short'] if fem else
                        (['short', 'crop', 'curly', 'topknot', 'afro', 'tail'] if not old else ['fringe', 'crop', 'short', 'none'])))
    d = dict(seed=seed, skin=SKINS[si], hair=hair, hair_col=HAIRS[hi], beard=0 if fem or kid else float(r.choice([0, 0, .3, 1.0, 1.8])),
             wrinkle=1.0 if old else 0.0, eyes=float(r.uniform(.55, .95)), gaze=(0, 0), smile=float(r.uniform(-.1, .7)), worry=0.0,
             nose=(float(r.uniform(.2, 1.1)) * (.4 if kid else 1), float(r.uniform(.85, 1.15))), jaw=float(r.uniform(.92, 1.08)), chin=float(r.uniform(.8, 1.15)),
             cheek=float(r.uniform(.9, 1.2)) * (1.12 if kid else 1), iris=str(r.choice(['#3B2417', '#4F3420', '#5F6B4A', '#51707C'])))
    d.update(over)
    return d


def person(who=None, seed=1, pose='stand', body=None, age='stone_age', job=None, detail='near',
           loc=(0, 0, 0), rot_z=0.0, parent=None, wear=None, shoes='auto', look=None, ail=None,
           healed=False, tweak=None, name=None, hat=None):
    """Make a person.
    who    'healer' (the player), 'patient', or None for a random person from seed
    pose   key in POSES or a full pose dict; tweak = dict that overrides pose fields
    body   key in BODIES (random if None);  age = era id for clothes;  job = staff role
    wear   list of garment dicts instead of outfit();  look = dict overriding look_of()
    ail    'arm'|'leg'|'head'|'belly': that part is dull and grey; healed=True gives it
           a celadon glaze band with a glowing seam instead
    detail 'hero' | 'near' | 'mid' | 'far'
    """
    rng = np.random.default_rng(seed)
    name = name or f'{who or "person"}_{seed}'
    if who == 'healer':
        job, body = 'healer', body or 'adult'
        base = dict(skin='#8A5638', hair='topknot', hair_col='#241712', beard=.35, smile=.55, eyes=.5, wrinkle=0.0, nose=(.50, 1.02))
        base.update(look or {})
        look = base
    if body is None:
        body = str(rng.choice(list(BODIES), p=[.16, .10, .10, .10, .12, .08, .13, .05, .06, .08, .02]))
    look = look_of(seed, body, age, **(look or {}))
    P = dict(POSES[pose]() if isinstance(pose, str) else pose)
    P.update(tweak or {})
    if who == 'patient':
        look['worry'] = max(look['worry'], .8)
        look['smile'] = min(look['smile'], 0.05)
    if healed:
        look.update(worry=0.0, smile=.8)
    J = skeleton(body, P)
    g, sh = outfit(age, rng, job)
    if wear is not None:
        g = wear
    if shoes == 'auto':
        shoes = sh
    vh, vb = VOX[detail]
    M = dict(skin=mat('skin'), cloth=mat('cloth'), hair=mat('hair'), eye=mat('plastic', rough=.12), glaze=mat('glaze'))
    root = empty(name, loc, rot_z, parent=parent)
    # skin of the body
    c = Clay(look['skin'])
    cover = max([.86 if x['kind'] == 'trousers' else x.get('length', .6) - .22 for x in g if x['kind'] in ('tunic', 'trousers')] + [0.0])
    _limbs(c, J, None, cover)
    for s in 'lr':
        _hand(c, J, s, None)
        _foot(c, J, s, shoes, bool(shoes))
    if ail:
        a, b = {'arm': ('el_r', 'wr_r'), 'arm_l': ('el_l', 'wr_l'), 'leg': ('kn_l', 'an_l'), 'head': ('head', 'head'), 'belly': ('belly', 'belly')}[ail]
        A, Bb = J[a].astype(F), J[b].astype(F)
        seg = (Bb - A)
        def along(p):
            h = np.clip((p - A) @ seg / F(max(seg @ seg, 1e-6)), 0, 1)
            return h, np.linalg.norm(p - A - h[:, None] * seg, axis=1)
        grey = mix(look['skin'], '#8D8F8C', .55)
        if not healed:
            c.tint(lambda p: (1 - smoothstep(.05, .09, along(p)[1])) * smoothstep(.1, .35, along(p)[0]), grey)
    c.mesh(name + '.body', M['skin'], vb if detail != 'hero' else .005, root)
    if ail and healed:
        u, t = J['u'], J['B']['limb'] * J['u']
        e, w = J[a], J[b]
        if np.linalg.norm(w - e) > .05:
            z = Clay(CELADON)
            z.limb(e + (w - e) * .30, e + (w - e) * .86, .041 * t, .033 * t)
            z.mesh(name + '.glaze', M['glaze'], .005, root)
            d = _unit(w - e)
            x = _unit(np.cross(d, (0.3, .2, 1)))
            y = np.cross(d, x)
            pts = [e + (w - e) * (.30 + .56 * q) + (x * math.cos(q * 9) + y * math.sin(q * 9)) * (.0415 - .008 * q) * t for q in np.linspace(0, 1, 40)]
            sm = Clay(SEAM)
            sm.path(pts, .0038 * u)
            sm.mesh(name + '.seam', mat('seam', strength=4.5), .0035, root)
    _head(name, J, look, M, root, vh) if detail != 'far' else _far_head(name, J, look, M, root, vh)
    hats = [x for x in g if x['kind'] in ('cap', 'wrap', 'scarf', 'straw', 'band', 'visor')]
    if hat:
        hats = [dict(kind=hat, col=look.get('hat_col', AGES.get(age, AGES['golden'])['cloth'][1]))]
    hooded = any(x.get('hood') for x in g)
    if look['hair'] != 'none' or look['beard']:
        lk = dict(look)
        if (hats and hats[0]['kind'] in ('cap', 'wrap', 'scarf', 'straw')) or hooded:
            lk['hair'] = 'none' if hats and hats[0]['kind'] in ('scarf', 'cap') or hooded else 'crop'
        if lk['hair'] == 'none' and detail == 'far' and not lk['beard']:
            pass
        else:
            _hair(name, J, lk, M, root, vh)
    for i, x in enumerate(g):
        k = x['kind']
        if k == 'tunic':
            tunic(name, J, x, M, root, vb, seed * 7 + i)
        elif k == 'trousers':
            trousers(name, J, x, M, root, vb, seed)
        elif k == 'shawl':
            shawl(name, J, x, M, root, vb, seed)
        elif k == 'cloak':
            cloak(name, J, x, M, root, vb, seed)
        elif k == 'apron':
            apron(name, J, x, M, root, vb)
    for x in hats:
        headwear(name, J, x['kind'], x['col'], M, root, vb, seed)
    for s in 'lr':
        e = empty(f'{name}.hand_{s}', J['wr_' + s] + J['hf_' + s] * .06 * J['u'], parent=root)
    empty(f'{name}.head', J['head'], parent=root)
    empty(f'{name}.lap', (J['kn_l'] + J['kn_r']) / 2 + np.array([0, 0, .07]), parent=root)
    root['body'], root['height'] = body if isinstance(body, str) else 'custom', J['B']['h']
    return root


def _far_head(name, J, look, M, root, v):
    s, R, o = J['hs'], J['Rh'], J['head']
    W = lambda x, y, z: o + R @ np.array([x, y, z]) * s
    c = Clay(look['skin'])
    c.ball(W(0, .02, .035), np.array([.142, .160, .152]) * s, R)
    c.ball(W(0, -.030, -.065), np.array([.112, .112, .118]) * s, R, k=.05 * s)
    c.ball(W(0, -.17, -.03), .026 * s, k=.03 * s)
    c.limb(J['neck'], W(0, .02, -.1), .056 * J['u'], .054 * s, k=.03)
    c.mesh(name + '.face', M['skin'], v, root)


def reach_to(world, loc, rot_z, body='adult'):
    """World point -> pose units, so a hand target can touch something:
    tweak=dict(hl=reach_to(point, loc, rot_z, 'adult'))."""
    d = np.array(world, float) - np.array(loc, float)
    c, s = math.cos(-rot_z), math.sin(-rot_z)
    return np.array([c * d[0] - s * d[1], s * d[0] + c * d[1], d[2]]) / (BODIES[body]['h'] / 1.62)


def socket(p, which):
    """Find a socket empty: 'hand_l', 'hand_r', 'head', 'lap'."""
    return next(c for c in p.children if c.name.split('.')[-1] == which or f'.{which}' in c.name)


def crowd(n, seed=0, age='stone_age', area=((-3, 3), (-3, 3)), detail='mid', poses=('stand', 'walk', 'hold_arm', 'belly_ache'), face=None):
    """n varied people spread in an area without overlap. face = point they look at."""
    rng = np.random.default_rng(seed)
    out, pts = [], []
    while len(out) < n:
        x, y = rng.uniform(*area[0]), rng.uniform(*area[1])
        if any((x - a) ** 2 + (y - b) ** 2 < .55 for a, b in pts):
            continue
        pts.append((x, y))
        r = rng.uniform(0, 6.28) if face is None else math.atan2(face[0] - x, -(face[1] - y))
        out.append(person(None, seed * 100 + len(out), str(rng.choice(poses)), age=age, detail=detail, loc=(x, y, 0), rot_z=r))
    return out


# ------------------------------------------------------------------ rig for the game
BONES = [('hips', None, 'pelvis', 'belly'), ('chest', 'hips', 'belly', 'neck'), ('head', 'chest', 'neck', 'head')]
for _s in 'lr':
    BONES += [(f'arm_{_s}', 'chest', f'sh_{_s}', f'el_{_s}'), (f'fore_{_s}', f'arm_{_s}', f'el_{_s}', f'wr_{_s}'),
              (f'leg_{_s}', 'hips', f'hip_{_s}', f'kn_{_s}'), (f'shin_{_s}', f'leg_{_s}', f'kn_{_s}', f'an_{_s}')]


def rigged(seed=1, tris=1500, anims=('idle', 'walk', 'carry'), **kw):
    """Game person: one mesh, 11 bones, looping actions. Returns (armature, mesh).
    Default is the crowd version without a drawn face. For people near the camera:
    rigged(seed, tris=4500, detail='mid').
    Export with export.glb([arm], 'person.glb')."""
    kw.setdefault('detail', 'far')
    body = kw.get('body') or 'adult'
    kw['body'] = body
    ap = _stand()
    ap.update(hl=(.33, -.02, .67), hr=(-.33, -.02, .67), hdl=(.2, 0, -1), hdr=(-.2, 0, -1))
    root = person(seed=seed, pose=ap, **kw)
    J = skeleton(body, ap)
    ms = [c for c in children(root) if c.type == 'MESH']
    eyes = [c for c in ms if '.eyes' in c.name]
    ob = merge([c for c in ms if c not in eyes], f'person_{seed}')
    keep = [ob] + eyes
    one = mat('clay')
    for o, share in ((ob, .92 if eyes else 1.0), *((e, .08) for e in eyes)):   # eyes keep their own budget
        w = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = w
        o.data.materials.clear()
        o.data.materials.append(one)
        d = o.modifiers.new('dec', 'DECIMATE')
        d.ratio = min(1.0, tris * share / max(1, sum(len(p.vertices) - 2 for p in o.data.polygons)))
    ob = merge(keep, f'person_{seed}')
    if ob.modifiers:                     # single mesh: merge() had nothing to join
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        ob.modifiers.clear()
        ob.data = me
    for m in list(children(root)):
        if m is not ob:
            bpy.data.objects.remove(m)
    arm = bpy.data.objects.new(f'rig_{seed}', bpy.data.armatures.new(f'rig_{seed}'))
    link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    for n, par, a, b in BONES:
        e = arm.data.edit_bones.new(n)
        e.head, e.tail = J[a], J[b]
        e.roll = 0
        if par:
            e.parent = arm.data.edit_bones[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    # smooth distance weights, two bones per vertex
    v = np.empty(len(ob.data.vertices) * 3, F)
    ob.data.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3)
    D = []
    for n, par, a, b in BONES:
        A, S = J[a].astype(F), (J[b] - J[a]).astype(F)
        h = np.clip((v - A) @ S / (S @ S), 0, 1)
        e = np.linalg.norm(v - A - h[:, None] * S, axis=1)
        e -= .08 if n in ('chest', 'hips') else (.13 if n == 'head' else 0)
        D.append(np.maximum(e, .004))
    W = 1 / np.array(D) ** 4
    top = np.argsort(-W, 0)[:2]
    for i, (n, *_r) in enumerate(BONES):
        g = ob.vertex_groups.new(name=n)
        ww = np.where(top[0] == i, W[top[0], np.arange(len(v))], np.where(top[1] == i, W[top[1], np.arange(len(v))], 0))
        ww = ww / (W[top[0], np.arange(len(v))] + W[top[1], np.arange(len(v))])
        for k in np.nonzero(ww > .02)[0]:
            g.add([int(k)], float(ww[k]), 'REPLACE')
    ob.parent = arm
    ob.modifiers.new('rig', 'ARMATURE').object = arm
    for a in anims:
        _action(arm, a)
    return arm, ob


def _action(arm, kind, fps=30):
    """Loop as rotations around the person's own X axis (forward/back)."""
    from mathutils import Matrix, Quaternion, Vector
    act = bpy.data.actions.new(kind)
    act.use_fake_user = True
    ad = arm.animation_data_create()
    ad.action = act
    n = {'idle': 60, 'walk': 28, 'carry': 28}[kind]
    for f in range(0, n + 1, 4 if kind != 'idle' else 15):
        t = 2 * math.pi * f / n
        s = math.sin(t)
        A = {}
        if kind == 'idle':
            A = {'chest': 1.6 * s, 'head': -1.2 * s, 'arm_l': 2 * s, 'arm_r': 2 * s}
        else:
            for sd, sg in (('l', 1), ('r', -1)):
                A['leg_' + sd] = 26 * sg * s
                A['shin_' + sd] = -max(0, 40 * math.cos(t) * sg) - 4
                A['arm_' + sd] = -24 * sg * s
                A['fore_' + sd] = 14 + 8 * sg * -s
                if kind == 'carry':
                    A['arm_' + sd], A['fore_' + sd] = 20 + 2 * s, 72
            A['chest'] = 4 if kind == 'walk' else -3
            A['hips'] = 0
        for b in arm.pose.bones:
            deg = A.get(b.name, 0.0)
            ax = b.bone.matrix_local.to_3x3().inverted() @ Vector((-1 if b.name.split('_')[0] in ('leg', 'shin', 'arm', 'fore') else 1, 0, 0))
            b.rotation_mode = 'QUATERNION'
            b.rotation_quaternion = Quaternion(ax, math.radians(deg))
            b.keyframe_insert('rotation_quaternion', frame=f + 1)
        h = arm.pose.bones['hips']
        up = h.bone.matrix_local.to_3x3().inverted() @ Vector((0, 0, -.058 * s * s if kind != 'idle' else 0))     # hips sink in the long step
        h.location = up
        h.keyframe_insert('location', frame=f + 1)
    tr = ad.nla_tracks.new()
    tr.name = kind
    tr.strips.new(kind, 1, act)
    ad.action = None
