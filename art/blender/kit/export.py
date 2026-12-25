# SPDX-License-Identifier: GPL-3.0-or-later
"""glTF for three.js. Vertex colours (COLOR_0) carry the paint; each kind of surface
becomes one plain PBR material, so a whole room can use a handful of materials."""
import os
import bpy
from .core import children, srgb
from .lighting import strip_haze

# kind: (roughness, metallic, emission, alpha)
PBR = {'clay': (.88, 0, 0, 1), 'skin': (.70, 0, 0, 1), 'cloth': (.95, 0, 0, 1), 'hair': (.6, 0, 0, 1), 'leaf': (.8, 0, 0, 1),
       'wood': (.75, 0, 0, 1), 'stone': (.9, 0, 0, 1), 'metal': (.35, .9, 0, 1), 'glaze': (.16, 0, 0, 1), 'plastic': (.42, 0, 0, 1),
       'pearl': (.26, 0, 0, 1), 'soft': (.45, 0, .5, 1), 'glass': (.05, 0, 0, .3), 'water': (.06, 0, 0, 1), 'sand': (.95, 0, 0, 1),
       'seam': (.5, 0, 3.0, 1), 'screen': (.5, 0, 1.6, 1), 'flame': (1, 0, 4.0, .85), 'ember': (.95, 0, 1.0, 1), 'ghost': (1, 0, 0, .4), 'veil': (1, 0, 0, .8), 'air': (1, 0, 0, .2)}


def triangles(obs):
    """Triangle count after modifiers."""
    dg = bpy.context.evaluated_depsgraph_get()
    n = 0
    for r in obs:
        for o in children(r):
            if o.type == 'MESH':
                me = o.evaluated_get(dg).to_mesh()
                n += sum(len(p.vertices) - 2 for p in me.polygons)
                o.evaluated_get(dg).to_mesh_clear()
    return n


def simplify(root, tris):
    """Bring a piece down to a triangle budget (Decimate on each mesh, by share)."""
    ms = [o for o in children(root) if o.type == 'MESH']
    total = triangles([root])
    if total > tris:
        for o in ms:
            m = o.modifiers.new('budget', 'DECIMATE')
            m.ratio = max(.02, tris / total)
    return triangles([root])


def glb(obs, path, lights=False, animations=True):
    """Export pieces (with children) to one .glb. Call last: it swaps materials.
    Returns (path, bytes, triangles)."""
    strip_haze()
    obs = list(obs) if isinstance(obs, (list, tuple)) else [obs]
    todo = [c for o in obs for c in children(o)]
    new = {}
    for o in todo:
        if o.type != 'MESH':
            continue
        for s in o.material_slots:
            if s.material is None or s.material.name.startswith('X_'):
                continue
            kind = s.material.name.split('_')[1].split('.')[0]
            attr = next((x for x in s.material.node_tree.nodes if x.type == 'RGB'), None)
            if s.material.name not in new:
                r, me, em, al = PBR.get(kind, PBR['clay'])
                m = bpy.data.materials.new('X_' + kind)
                if not m.node_tree:
                    m.use_nodes = True
                b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
                b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = r, me
                b.inputs['Alpha'].default_value = al
                b.inputs['Base Color'].default_value = tuple(attr.outputs[0].default_value) if attr else (1, 1, 1, 1)
                if em:
                    e = next((x for x in s.material.node_tree.nodes if x.type == 'EMISSION'), None)
                    c = tuple(e.inputs[0].default_value) if e and not e.inputs[0].links else (1, .75, .5, 1)
                    b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = c, em
                if al < 1:
                    m.surface_render_method = 'BLENDED'
                new[s.material.name] = m
            s.material = new[s.material.name]
    tri = triangles(obs)
    bpy.ops.object.select_all(action='DESELECT') if bpy.context.view_layer.objects.active else None
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in todo:
        o.select_set(True)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(path), export_format='GLB', use_selection=True, export_apply=not animations or not any(o.type == 'ARMATURE' for o in todo),
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_lights=lights, export_animations=animations,
                              export_yup=True, export_draco_mesh_compression_enable=False)
    return path, os.path.getsize(path), tri
