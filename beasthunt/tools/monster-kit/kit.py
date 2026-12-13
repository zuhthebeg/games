"""Shared headless Blender (bpy 5.3) kit for Beast Hunt's original monsters.

Generalised from tools/crystal-reaper/build.py (that script stays as it was so the
Crystal Reaper rebuilds byte-for-byte). A monster script imports this module, plans
bones, sculpts metaballs, adds rigid hard parts and keys procedural actions:

    import kit
    kit.reset(seed)
    kit.bone('Hips', head, tail); ...
    kit.ball(...), kit.tube(...)            # metaball sculpt (implicit surface)
    body = kit.make_body('Name', palette)    # remesh, grooves, decimate, vertex colours
    rig = kit.make_rig('Name', body, rigid=['Blade.L'])   # bone-heat weights
    kit.to_bone(kit.crystal(...), 'Head')     # hard parts, BRK_<part>_<stub|tip|end> break
    kit.key_action('idle', 2.4, fn)           # fn(t) -> {bone: [(axis, deg)...], 'root': (x,y,z)}
    kit.export(OUT, PREVIEW_DIR)

Blender axes: +Z up, the model faces -Y (glTF export turns this into +Y up, +Z forward).
Every shape, bone, weight and key is authored in code; no external art.
"""
import bpy, bmesh, math, random, os
from mathutils import Vector, Quaternion, Matrix, noise

X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
S, C = math.sin, math.cos
B = {}            # bone name -> (head, tail, parent)
REST = {}
state = {}


def V(*a): return Vector(a)


def reset(seed=7):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30
    random.seed(seed); B.clear(); REST.clear(); state.clear(); SCALE.clear()
    state['col'] = bpy.context.collection
    mb = bpy.data.metaballs.new('Field'); mb.resolution = .045; mb.render_resolution = .045; mb.threshold = .3
    o = bpy.data.objects.new('Field', mb); state['col'].objects.link(o)
    state['mb'], state['mbo'] = mb, o


def bone(name, h, t, parent=None): B[name] = (V(*h), V(*t), parent)


def side_bones(fn):
    """Call fn(s, n, x) for the left (+X, 'L') and right (-X, 'R') sides."""
    for s, n in ((1, 'L'), (-1, 'R')): fn(s, n, lambda v, s=s: v * s)


# ---------------------------------------------------------------- metaballs
def ball(p, r, sx=1, sy=1, sz=1, rot=None, neg=False):
    e = state['mb'].elements.new(); e.co = Vector(p); e.radius = r * (1 if neg else 1.2); e.use_negative = neg
    if (sx, sy, sz) != (1, 1, 1):
        e.type = 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = sx, sy, sz
        if rot: e.rotation = rot
    return e


def tube(a, b, ra, rb, step=.45):
    a, b = Vector(a), Vector(b); n = max(2, int((b - a).length / (min(ra, rb) * step)) + 1)
    for i in range(n + 1):
        k = i / n; ball(a.lerp(b, k), ra + (rb - ra) * k)


def chain(pts, radii, step=.45):
    for i in range(len(pts) - 1): tube(pts[i], pts[i + 1], radii[i], radii[i + 1], step)


def apply_mods(obj):
    bpy.context.view_layer.objects.active = obj
    for m in list(obj.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)


def make_body(name, palette, voxel=.035, ratio=.12, groove=2.2, groove_depth=.028, smooth=6, colour_fn=None):
    """Metaball field -> one watertight, decimated, vertex-coloured mesh."""
    col = state['col']; dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(state['mbo'].evaluated_get(dg))
    body = bpy.data.objects.new(name + 'Body', me); col.objects.link(body)
    bpy.data.objects.remove(state['mbo'])
    r = body.modifiers.new('voxel', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel
    sm = body.modifiers.new('smooth', 'SMOOTH'); sm.iterations = smooth; sm.factor = .5
    apply_mods(body)
    bm = bmesh.new(); bm.from_mesh(body.data); bm.normal_update()
    for v in bm.verts:
        p = v.co
        f1, f2 = noise.voronoi(p * groove, distance_metric='DISTANCE')[0][:2]
        edge = max(0., 1. - (f2 - f1) * 9.)
        dorsal = max(0., v.normal.z)
        v.co = p - v.normal * edge * groove_depth * dorsal + v.normal * noise.noise(p * 3.1) * .012
    bm.to_mesh(body.data); bm.free()
    dec = body.modifiers.new('dec', 'DECIMATE'); dec.ratio = ratio
    apply_mods(body)
    for poly in body.data.polygons: poly.use_smooth = True
    DARK, MID, BELLY, RIDGE = (Vector(c) for c in palette)
    attr = body.data.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); me = body.data
    for poly in me.polygons:
        for li in poly.loop_indices:
            v = me.vertices[me.loops[li].vertex_index]; p, n = v.co, v.normal
            f1, f2 = noise.voronoi(p * groove, distance_metric='DISTANCE')[0][:2]
            plate = max(0., 1. - (f2 - f1) * 9.)
            up = (n.z + 1) * .5
            c = BELLY.lerp(MID, min(1, up * 1.4)).lerp(DARK, max(0, up - .55) * 2.2)
            c = c.lerp(RIDGE, plate * .7 * up)
            if colour_fn: c = colour_fn(p, n, c)
            c = c * (.92 + noise.noise(p * 7) * .16)
            attr.data[li].color = (c.x, c.y, c.z, 1)
    m = bpy.data.materials.new(name + 'Skin'); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes['Principled BSDF']
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
    nt.links.new(a.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = .5
    body.data.materials.append(m)
    state['body'] = body
    return body


def make_rig(name, body, rigid=()):
    col = state['col']
    arm = bpy.data.armatures.new(name + 'Rig'); rig = bpy.data.objects.new(name + 'Rig', arm); col.objects.link(rig)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    for bn, (h, t, parent) in B.items():
        eb = arm.edit_bones.new(bn); eb.head, eb.tail = h, t
        eb.align_roll(Vector((0, 0, 1)) if abs((t - h).normalized().z) < .9 else Vector((0, -1, 0)))
        if parent: eb.parent = arm.edit_bones[parent]; eb.use_connect = (arm.edit_bones[parent].tail - h).length < 1e-4
    bpy.ops.object.mode_set(mode='OBJECT')
    REST.update({b.name: b.matrix_local.to_3x3().copy() for b in arm.bones})
    bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    # Skin under a rigid part follows the nearest non-rigid ancestor instead (a vertex left
    # with no weight at all would stay behind at the rest pose and stretch).
    rigid = set(rigid)
    for n in rigid:
        g = body.vertex_groups.get(n)
        if not g: continue
        up = B[n][2]
        while up in rigid: up = B[up][2]
        if up:
            dst = body.vertex_groups.get(up) or body.vertex_groups.new(name=up)
            for v in body.data.vertices:
                for ge in v.groups:
                    if ge.group == g.index and ge.weight > 0: dst.add([v.index], ge.weight, 'ADD')
        body.vertex_groups.remove(g)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    bpy.ops.object.vertex_group_limit_total(limit=4)
    for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
    state['rig'] = rig
    return rig


# ---------------------------------------------------------------- hard parts
def material(name, color, emissive=None, strength=0., rough=.35, metal=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*color, 1); bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if emissive:
        bsdf.inputs['Emission Color'].default_value = (*emissive, 1); bsdf.inputs['Emission Strength'].default_value = strength
    return m


def to_bone(obj, bname):
    """Parent rigidly to one bone, keeping the world transform."""
    rig = state['rig']
    obj.parent = rig; obj.parent_type = 'BONE'; obj.parent_bone = bname
    pb = rig.pose.bones[bname]
    obj.matrix_parent_inverse = (rig.matrix_world @ pb.matrix @ Matrix.Translation((0, pb.length, 0))).inverted()
    return obj


def _obj(name, bm, mat):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.validate()
    o = bpy.data.objects.new(name, me); state['col'].objects.link(o); o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = False
    return o


def crystal(name, base, tip, r, mat, sides=6, facet=.35, bend=None, flat=1.):
    """Faceted spike / horn / claw: prism base->tip with a point. flat squashes one axis."""
    base, tip = Vector(base), Vector(tip); axis = tip - base; L = axis.length; d = axis.normalized()
    side = d.orthogonal().normalized(); up = d.cross(side)
    bm = bmesh.new(); rings = []
    for z, rr in ((0, r * .82), (L * (1 - facet), r), (L, 0)):
        ring = []
        for i in range(sides if rr else 1):
            a = i / sides * math.tau + .3
            o = (side * math.cos(a) * flat + up * math.sin(a)) * rr
            c = base + d * z + o
            if bend and z: c += Vector(bend) * (z / L) ** 2
            ring.append(bm.verts.new(c))
        rings.append(ring)
    bm.faces.new(list(reversed(rings[0])))
    for i in range(sides):
        j = (i + 1) % sides
        bm.faces.new([rings[0][i], rings[0][j], rings[1][j], rings[1][i]])
        bm.faces.new([rings[1][i], rings[1][j], rings[2][0]])
    return _obj(name, bm, mat)


def horn(name, pts, radii, mat, sides=6):
    """Curved tapered horn/claw along a polyline; last radius may be 0 for a point."""
    bm = bmesh.new(); rings = []
    pts = [Vector(p) for p in pts]
    for i, (p, r) in enumerate(zip(pts, radii)):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        side = d.orthogonal().normalized(); up = d.cross(side)
        if r <= 1e-4: rings.append([bm.verts.new(p)]); continue
        rings.append([bm.verts.new(p + (side * math.cos(a) + up * math.sin(a)) * r) for a in (k / sides * math.tau for k in range(sides))])
    bm.faces.new(list(reversed(rings[0])))
    for a, b in zip(rings, rings[1:]):
        if len(b) == 1:
            for i in range(sides): bm.faces.new([a[i], a[(i + 1) % sides], b[0]])
        else:
            for i in range(sides): bm.faces.new([a[i], a[(i + 1) % sides], b[(i + 1) % sides], b[i]])
    if len(rings[-1]) > 1: bm.faces.new(rings[-1])
    return _obj(name, bm, mat)


def loft(name, rings, mat, sides=8):
    """Rings of (centre, half-width-x, half-height-z) along a path -> closed tube."""
    bm = bmesh.new(); vs = []
    for c, w, h in rings:
        vs.append([bm.verts.new(Vector(c) + Vector((math.cos(i / sides * math.tau) * w, 0, math.sin(i / sides * math.tau) * h))) for i in range(sides)])
    for a, b in zip(vs, vs[1:]):
        for i in range(sides):
            j = (i + 1) % sides; bm.faces.new([a[i], a[j], b[j], b[i]])
    bm.faces.new(list(reversed(vs[0]))); bm.faces.new(vs[-1])
    return _obj(name, bm, mat)


def slab(name, outline, thick, mat, centre=(0, 0, 0), axis='X'):
    """Flat blade/fin/feather from a 2D outline (u,v) in the plane normal to `axis`;
    edges thin to a point, `thick` at the centre line."""
    c = Vector(centre); bm = bmesh.new(); n = len(outline)
    def P(u, v, w):
        return c + (Vector((w, u, v)) if axis == 'X' else Vector((u, w, v)) if axis == 'Y' else Vector((u, v, w)))
    mid = [sum(o[0] for o in outline) / n, sum(o[1] for o in outline) / n]
    top = bm.verts.new(P(mid[0], mid[1], thick)); bot = bm.verts.new(P(mid[0], mid[1], -thick))
    ring = [bm.verts.new(P(u, v, 0)) for u, v in outline]
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([ring[i], ring[j], top]); bm.faces.new([ring[j], ring[i], bot])
    return _obj(name, bm, mat)


def ico(name, p, r, mat, sub=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=p)
    o = bpy.context.object; o.name = name; o.data.materials.append(mat); return o


def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = name; objs[0].data.name = name
    return objs[0]


# ---------------------------------------------------------------- animation
def qw(bname, *rots):
    """World-axis rotations (axis, degrees) about the bone's rest frame -> local quaternion."""
    q = Quaternion()
    for axis, deg in rots: q = Quaternion(axis, math.radians(deg)) @ q
    R = REST[bname]; return (R.transposed() @ q.to_matrix() @ R).to_quaternion()


def mirror(rots, s):
    """Mirror world-axis rotations for the right side (negate yaw and roll)."""
    return [(ax, deg * (s if ax is not X else 1)) for ax, deg in rots]


def sm(k): k = max(0., min(1., k)); return k * k * (3 - 2 * k)


def seg(t, a, b): return sm((t - a) / (b - a)) if b > a else float(t >= a)


def phases(w, a, r):
    """Fractions of a clip at which windup ends and the active window ends (sim MA timing)."""
    T = w + a + r; return w / T, (w + a) / T


SCALE = set()   # bones whose uniform scale is keyed (a pose value of ('s', k) sets it)


def key_action(name, length, pose_fn, fps=30, root_bone='Hips'):
    rig = state['rig']; pbs = rig.pose.bones
    act = bpy.data.actions.new(name); rig.animation_data_create(); rig.animation_data.action = act
    n = max(2, int(round(length * fps)))
    for f in range(n + 1):
        t = f / n; pose = pose_fn(t)
        for pb in pbs:
            pb.rotation_quaternion = Quaternion(); pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
        for bname, val in pose.items():
            if bname == 'root': pbs[root_bone].location = REST[root_bone].transposed() @ Vector(val); continue
            sc = [v for v in val if v[0] == 's']; val = [v for v in val if v[0] != 's']
            if sc: pbs[bname].scale = (sc[0][1],) * 3
            pbs[bname].rotation_quaternion = qw(bname, *val)
        for pb in pbs: pb.keyframe_insert('rotation_quaternion', frame=f + 1)
        for bn in SCALE: pbs[bn].keyframe_insert('scale', frame=f + 1)
        pbs[root_bone].keyframe_insert('location', frame=f + 1)
    act.use_fake_user = True
    track = rig.animation_data.nla_tracks.new(); track.name = name
    track.strips.new(name, 1, act); rig.animation_data.action = None
    return act


def export(out, preview=None, blend_name='monster.blend'):
    col = state['col']; body = state['body']; rig = state['rig']
    for o in col.objects:
        if o.type == 'MESH' and o is not body and not o.parent: print('UNPARENTED', o.name)
    if preview:
        os.makedirs(preview, exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(preview, blend_name))
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS',
                              export_force_sampling=True, export_frame_step=1, export_skins=True, export_all_influences=False,
                              export_vertex_color='ACTIVE', export_apply=False, export_yup=True, export_def_bones=False,
                              export_optimize_animation_size=True, export_materials='EXPORT')
    print('TRIS', sum(len(p.vertices) - 2 for o in col.objects if o.type == 'MESH' for p in o.data.polygons))
    print('VERTS body', len(body.data.vertices), 'bones', len(rig.data.bones))
    pts = [o.matrix_world @ v.co for o in col.objects if o.type == 'MESH' for v in o.data.vertices]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    print('BBOX', tuple(round(c, 2) for c in lo), tuple(round(c, 2) for c in hi), 'HEIGHT', round(hi.z - lo.z, 3))
