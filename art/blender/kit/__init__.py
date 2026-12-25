# SPDX-License-Identifier: GPL-3.0-or-later
"""Living Glaze kit for Health Tycoon Idle. See ../README.md."""
import importlib
_m = ('core', 'materials', 'lighting', 'camera', 'render', 'people', 'nature', 'items', 'pads',
      'buildings', 'machines', 'aliens', 'space', 'export')
for _n in _m:
    try:
        globals()[_n] = importlib.import_module('.' + _n, __name__)
    except ModuleNotFoundError as e:
        if e.name != f'{__name__}.{_n}':
            raise
from .core import reset, Clay, empty, place, instance, srgb, mix, merge, bbox
from .materials import mat
from .lighting import light, lamp, studio, AGES, ERAS
from .camera import camera, work, wander, rise, orbit, look_dev
from .render import shot, finish, sheet, PREVIEW, FINAL
from .people import person, crowd, socket, reach_to, rigged
from .nature import Land, ground, rock, rocks, grass, reeds, tree, bush, clouds, birds, wisps
from .items import item, stack, ITEMS
from .pads import sprout_stone, lifeline, tag
from .aliens import alien, SPECIES
from .export import glb, simplify, triangles
