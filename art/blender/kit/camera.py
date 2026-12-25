# SPDX-License-Identifier: GPL-3.0-or-later
"""Cameras from docs/research/22-visuell-identitet.md part 6. fov is VERTICAL degrees."""
import math
import bpy
from mathutils import Vector
from .core import link


def camera(loc, target, fov=28.0, focus=None, fstop=None, roll=0.0, ortho=None):
    """Free camera. focus = point in focus, fstop e.g. 2.0 gives soft depth."""
    sc = bpy.context.scene
    cd = bpy.data.cameras.new('KIT_cam')
    ob = link(bpy.data.objects.new('KIT_cam', cd))
    ob.location = loc
    q = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y')
    ob.rotation_euler = q.to_euler()
    if roll:
        ob.rotation_euler.rotate_axis('Z', math.radians(roll))
    cd.sensor_fit = 'VERTICAL'
    cd.angle = math.radians(fov)
    cd.clip_end = 6000
    cd.clip_start = 0.05
    if ortho:
        cd.type, cd.ortho_scale = 'ORTHO', ortho
    if fstop:
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = fstop
        cd.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    sc.camera = ob
    sc['kit_focus'] = (Vector(target) - Vector(loc)).length   # haze starts behind the subject
    return ob


def _orbit(target, dist, down, yaw):
    d, y = math.radians(down), math.radians(yaw)
    t = Vector(target)
    return t + Vector((math.sin(y) * math.cos(d), -math.cos(y) * math.cos(d), math.sin(d))) * dist


def work(target=(0, 0, 0.8), dist=42.0, yaw=30.0):
    """Normal play: 28 deg lens, 42 deg down, 30 deg yaw. Shows about 10 m width."""
    return camera(_orbit(target, dist, 42, yaw), target, 28)


def wander(target=(0, 0, 1.2), dist=12.0, yaw=30.0, fstop=None):
    """Low glide, the sky is visible: 40 deg lens, 12 deg down."""
    return camera(_orbit(target, dist, 12, yaw), target, 40, fstop=fstop)


def rise(target=(0, 0, 0), radius=30.0, yaw=30.0, down=45.0):
    """Overview of a centre with this radius."""
    return camera(_orbit(target, radius * 5.2, down, yaw), target, 28)


def orbit(target=(0, 0, 0), radius=4.0, yaw=20.0, down=8.0):
    """Planet or ship fills about a third of a portrait frame."""
    return camera(_orbit(target, radius * 12.0, down, yaw), target, 34)


def look_dev(target=(0, 0, 0.8), dist=6.0, yaw=25.0, down=14.0, fov=24.0):
    """For checking single pieces."""
    return camera(_orbit(target, dist, down, yaw), target, fov)
