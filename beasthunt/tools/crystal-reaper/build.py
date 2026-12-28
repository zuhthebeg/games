"""Crystal Reaper (수정낫) — original Beast Hunt monster, built headless with Blender's
Python module (pip package `bpy`, Blender 5.3). No external art: every shape, bone,
weight and key below is authored here.

Pipeline (see README.md next to this file):
  1. Sculpt the organic body from metaballs (implicit surfaces) laid along the bones.
  2. Voxel-remesh the field into one watertight mesh, smooth it, decimate to a game budget.
  3. Bake chitin colours into vertex colours (dorsal/ventral gradient + Voronoi plates).
  4. Build a 33-bone armature and bind the body with bone-heat automatic weights.
  5. Author rigid "hard" parts (crystal crown, scythe blades, tail club, back shards,
     eyes, mandibles) as separate meshes parented to single bones, named BRK_* so the
     game can shatter them on part breaks.
  6. Key 13 actions procedurally (world-axis rotations converted to bone space) and
     export one .glb with every action as a glTF animation.

Run:  python build.py OUT.glb [--preview DIR]
"""
import bpy, bmesh, math, sys, random
from mathutils import Vector, Quaternion, Matrix, noise

OUT = sys.argv[1] if len(sys.argv) > 1 else 'CrystalReaper.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
random.seed(7)

# ---------------------------------------------------------------- scene reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
col = bpy.context.collection

def V(*a): return Vector(a)

# Blender: +Z up, model faces -Y (glTF export turns this into +Y up, +Z forward).
# ---------------------------------------------------------------- skeleton plan
B = {}  # name -> (head, tail, parent)
def bone(name, h, t, parent=None): B[name] = (V(*h), V(*t), parent)

bone('Hips', (0, .15, 1.95), (0, -.35, 2.25))
bone('Spine', (0, -.35, 2.25), (0, -.85, 2.55), 'Hips')
bone('Chest', (0, -.85, 2.55), (0, -1.25, 2.78), 'Spine')
bone('Neck', (0, -1.25, 2.78), (0, -1.72, 3.05), 'Chest')
bone('Head', (0, -1.72, 3.05), (0, -2.45, 2.95), 'Neck')
bone('Jaw', (0, -1.86, 2.9), (0, -2.38, 2.7), 'Head')
for s, n in ((1, 'L'), (-1, 'R')):
    x = lambda v: v * s
    bone(f'Shoulder.{n}', (x(.3), -1.0, 2.66), (x(.74), -1.02, 2.62), 'Chest')
    bone(f'UpperArm.{n}', (x(.74), -1.02, 2.62), (x(1.0), -1.62, 2.12), f'Shoulder.{n}')
    bone(f'Forearm.{n}', (x(1.0), -1.62, 2.12), (x(1.06), -2.38, 2.38), f'UpperArm.{n}')
    bone(f'Blade.{n}', (x(1.06), -2.38, 2.38), (x(1.1), -2.62, 1.2), f'Forearm.{n}')
    bone(f'Thigh.{n}', (x(.45), .1, 1.9), (x(.62), -.45, 1.2), 'Hips')
    bone(f'Shin.{n}', (x(.62), -.45, 1.2), (x(.62), .25, .56), f'Thigh.{n}')
    bone(f'Foot.{n}', (x(.62), .25, .56), (x(.62), .06, .1), f'Shin.{n}')
    bone(f'Toe.{n}', (x(.62), .06, .1), (x(.62), -.42, .04), f'Foot.{n}')
TAIL = [V(0, .5, 1.88), V(0, 1.05, 1.76), V(0, 1.6, 1.6), V(0, 2.15, 1.47), V(0, 2.68, 1.38), V(0, 3.18, 1.36), V(0, 3.62, 1.44)]
for i in range(6): bone(f'Tail{i+1}', TAIL[i], TAIL[i + 1], 'Hips' if i == 0 else f'Tail{i}')

# ---------------------------------------------------------------- 1. metaball body
mb_data = bpy.data.metaballs.new('ReaperField'); mb_data.resolution = .045; mb_data.render_resolution = .045; mb_data.threshold = .3
mb_obj = bpy.data.objects.new('ReaperField', mb_data); col.objects.link(mb_obj)

def ball(p, r, sx=1, sy=1, sz=1, rot=None, neg=False):
    e = mb_data.elements.new(); e.co = p; e.radius = r * (1 if neg else 1.2); e.use_negative = neg
    if (sx, sy, sz) != (1, 1, 1):
        e.type = 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = sx, sy, sz
        if rot: e.rotation = rot
    return e

def tube(a, b, ra, rb, step=.45):
    a, b = V(*a), V(*b); n = max(2, int((b - a).length / (min(ra, rb) * step)) + 1)
    for i in range(n + 1):
        k = i / n; ball(a.lerp(b, k), ra + (rb - ra) * k)

# Pelvis, abdomen and a broad, hunched thorax.
ball(V(0, .2, 1.95), .62, .8, .95, .75)
tube((0, .1, 1.98), (0, -.45, 2.28), .5, .55)
ball(V(0, -.8, 2.5), .7, .95, .85, .8)
ball(V(0, -.6, 2.18), .5, .7, .8, .55)          # keel / belly plate
tube((0, -1.1, 2.68), (0, -1.65, 3.02), .32, .25)  # neck
# Wedge head: wide brow, narrow snout, flat crown.
ball(V(0, -1.97, 3.05), .62, .66, .9, .5)
tube((0, -2.1, 3.0), (0, -2.52, 2.9), .23, .12)
ball(V(0, -1.82, 3.18), .3, 1.1, .7, .5)          # brow shelf
ball(V(0, -2.1, 2.82), .2, 1, 1, 1, neg=True)       # cheek hollow under the brow
for s in (1, -1):
    x = lambda v: v * s
    ball(V(x(.48), -.98, 2.68), .42, .8, .8, .8)    # shoulder cap
    tube((x(.7), -1.02, 2.6), (x(1.0), -1.62, 2.12), .23, .17)
    tube((x(1.0), -1.62, 2.12), (x(1.06), -2.32, 2.36), .2, .15)
    ball(V(x(1.03), -1.95, 2.26), .3, 1.15, .75, .75)   # forearm armour bulge
    # Digitigrade leg: heavy thigh, thin shin, long metatarsal, splayed toes.
    ball(V(x(.5), -.12, 1.62), .52, .75, .95, 1.1)
    tube((x(.45), .05, 1.85), (x(.62), -.45, 1.2), .36, .22)
    tube((x(.62), -.45, 1.2), (x(.62), .25, .56), .2, .14)
    tube((x(.62), .25, .56), (x(.62), .06, .12), .12, .1)
    ball(V(x(.62), -.06, .1), .17, 1.1, 1.2, .6)
    for dx in (-.16, 0, .16):
        tube((x(.62) + dx, -.1, .09), (x(.62) + dx * 1.5, -.46, .05), .07, .04)
    tube((x(.62), .18, .1), (x(.62), .4, .05), .06, .035)   # dew claw
for i in range(4):
    tube(TAIL[i], TAIL[i + 1], .42 - i * .065, .42 - (i + 1) * .065)

dg = bpy.context.evaluated_depsgraph_get()
body_me = bpy.data.meshes.new_from_object(mb_obj.evaluated_get(dg))
body = bpy.data.objects.new('ReaperBody', body_me); col.objects.link(body)
bpy.data.objects.remove(mb_obj)

def apply_mods(obj):
    bpy.context.view_layer.objects.active = obj
    for m in list(obj.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

# ---------------------------------------------------------------- 2. remesh, smooth, decimate
r = body.modifiers.new('voxel', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .035
sm = body.modifiers.new('smooth', 'SMOOTH'); sm.iterations = 6; sm.factor = .5
apply_mods(body)
# Chitin ridges: carve shallow grooves along Voronoi cell borders on the back/tail.
bm = bmesh.new(); bm.from_mesh(body.data); bm.normal_update()
for v in bm.verts:
    p = v.co
    f1, f2 = noise.voronoi(p * 2.2, distance_metric='DISTANCE')[0][:2]
    edge = max(0., 1. - (f2 - f1) * 9.)
    dorsal = max(0., v.normal.z)
    v.co = p - v.normal * edge * .028 * dorsal + v.normal * noise.noise(p * 3.1) * .012
bm.to_mesh(body.data); bm.free()
dec = body.modifiers.new('dec', 'DECIMATE'); dec.ratio = .12
apply_mods(body)
for poly in body.data.polygons: poly.use_smooth = True

# ---------------------------------------------------------------- 3. vertex colours
# Colours (#124, 2026-12-28): the old violet chitin sat in the same purple as the crystal cave and
# melted into it at hunting distance. Now a near-black obsidian back, a pale bone-lilac belly and
# flanks, and pale seams outlining each Voronoi plate, so the body reads against the cave.
DARK, MID, BELLY, RIDGE = V(.025, .02, .045), V(.07, .06, .12), V(.85, .8, .9), V(.42, .38, .58)
attr = body.data.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
me = body.data
for poly in me.polygons:
    for li in poly.loop_indices:
        v = me.vertices[me.loops[li].vertex_index]; p, n = v.co, v.normal
        f1, f2 = noise.voronoi(p * 2.2, distance_metric='DISTANCE')[0][:2]
        plate = max(0., 1. - (f2 - f1) * 9.)
        up = (n.z + 1) * .5
        c = BELLY.lerp(MID, min(1, max(0., up - .32) * 3.)).lerp(DARK, min(1., max(0, up - .5) * 2.4))
        c = c.lerp(RIDGE, plate * .45 * min(1., max(0., up - .35) * 3.))
        c *= .92 + noise.noise(p * 7) * .16
        attr.data[li].color = (c.x, c.y, c.z, 1)

# ---------------------------------------------------------------- 4. armature + heat weights
arm_data = bpy.data.armatures.new('ReaperRig'); rig = bpy.data.objects.new('ReaperRig', arm_data); col.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
for name, (h, t, parent) in B.items():
    eb = arm_data.edit_bones.new(name); eb.head, eb.tail = h, t
    # Roll so every bone's local X points to armature +X (lateral): stable hinge axis.
    eb.align_roll(V(0, 0, 1) if abs((t - h).normalized().z) < .9 else V(0, -1, 0))
    if parent: eb.parent = arm_data.edit_bones[parent]; eb.use_connect = (arm_data.edit_bones[parent].tail - h).length < 1e-4
bpy.ops.object.mode_set(mode='OBJECT')
REST = {b.name: b.matrix_local.to_3x3().copy() for b in arm_data.bones}

bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
# Blades are rigid hard parts; the body must not carry Blade weights.
for n in ('Blade.L', 'Blade.R'):
    g = body.vertex_groups.get(n)
    if g: body.vertex_groups.remove(g)
bpy.context.view_layer.objects.active = body
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
bpy.ops.object.vertex_group_limit_total(limit=4)

# ---------------------------------------------------------------- 5. hard parts
def material(name, color, emissive=None, strength=0., rough=.35, metal=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*color, 1); bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if emissive:
        bsdf.inputs['Emission Color'].default_value = (*emissive, 1); bsdf.inputs['Emission Strength'].default_value = strength
    return m

def vcol_material():
    m = bpy.data.materials.new('ReaperChitin'); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes['Principled BSDF']
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
    nt.links.new(a.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = .48
    return m

CHITIN = vcol_material(); body.data.materials.append(CHITIN)
CRYSTAL = material('ReaperCrystal', (.08, .7, .95), (.1, .75, 1.0), 1.1, .12)
CRYSTAL_DEEP = material('ReaperCrystalCore', (.3, .12, .8), (.4, .15, 1.0), .9, .15)
SHELL = material('ReaperShell', (.11, .09, .19), rough=.3, metal=.15)
EYE = material('ReaperEye', (.5, 1., .95), (.3, 1., .85), 5.)

def to_bone(obj, bname):
    """Parent rigidly to one bone, keeping the world transform."""
    obj.parent = rig; obj.parent_type = 'BONE'; obj.parent_bone = bname
    pb = rig.pose.bones[bname]
    obj.matrix_parent_inverse = (rig.matrix_world @ pb.matrix @ Matrix.Translation((0, pb.length, 0))).inverted()
    return obj

def crystal(name, base, tip, r, sides=6, mat=CRYSTAL, facet=.35, bend=None):
    """Hexagonal prism with a faceted point: base->tip, radius r."""
    base, tip = V(*base), V(*tip); axis = tip - base; L = axis.length; d = axis.normalized()
    side = d.orthogonal().normalized(); up = d.cross(side)
    bm = bmesh.new(); rings = []
    for z, rr in ((0, r * .82), (L * (1 - facet), r), (L, 0)):
        ring = []
        for i in range(sides if rr else 1):
            a = i / sides * math.tau + .3
            o = (side * math.cos(a) + up * math.sin(a)) * rr
            c = base + d * z + o
            if bend and z: c += V(*bend) * (z / L) ** 2
            ring.append(bm.verts.new(c))
        rings.append(ring)
    bm.faces.new(list(reversed(rings[0])))
    for i in range(sides):
        j = (i + 1) % sides
        bm.faces.new([rings[0][i], rings[0][j], rings[1][j], rings[1][i]])
        bm.faces.new([rings[1][i], rings[1][j], rings[2][0]])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.data.materials.append(mat)
    return o

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = name; objs[0].data.name = name
    return objs[0]

def loft(name, rings, mat, sides=8):
    """Rings of (centre, half-width-x, half-height-z) along a path -> closed tube."""
    bm = bmesh.new(); vs = []
    for c, w, h in rings:
        ring = [bm.verts.new(V(*c) + V(math.cos(i / sides * math.tau) * w, 0, math.sin(i / sides * math.tau) * h)) for i in range(sides)]
        vs.append(ring)
    for a, b in zip(vs, vs[1:]):
        for i in range(sides):
            j = (i + 1) % sides; bm.faces.new([a[i], a[j], b[j], b[i]])
    bm.faces.new(list(reversed(vs[0]))); bm.faces.new(vs[-1])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.data.materials.append(mat); return o

# Crown: five crystals fanning back over the skull; tips break off, stubs remain.
CROWN = [((0, -1.82, 3.28), (0, -1.25, 4.2), .13, (0, .25, 0)),
         ((.2, -1.85, 3.25), (.62, -1.3, 4.0), .1, (.1, .2, 0)), ((-.2, -1.85, 3.25), (-.62, -1.3, 4.0), .1, (-.1, .2, 0)),
         ((.3, -1.98, 3.16), (.85, -1.62, 3.62), .08, (.1, .1, 0)), ((-.3, -1.98, 3.16), (-.85, -1.62, 3.62), .08, (-.1, .1, 0))]
for i, (a, b, r, bend) in enumerate(CROWN):
    a, b = V(*a), V(*b); mid = a.lerp(b, .3)
    to_bone(crystal(f'BRK_head_stub{i}', a - (b - a).normalized() * .1, mid, r * 1.05, mat=CRYSTAL_DEEP, facet=.2), 'Head')
    to_bone(crystal(f'BRK_head_tip{i}', mid - (b - a).normalized() * .04, b, r, bend=bend), 'Head')
# Eyes (two pairs) and mandibles.
eyes = []
for s in (1, -1):
    for (x, y, z, rr) in ((.27, -2.22, 3.04, .07), (.21, -2.38, 2.96, .045)):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rr, location=(x * s, y, z)); o = bpy.context.object; o.data.materials.append(EYE); eyes.append(o)
to_bone(join(eyes, 'ReaperEyes'), 'Head')
mand = []
for s in (1, -1):
    mand.append(crystal(f'mand{s}', (.16 * s, -2.0, 2.78), (.08 * s, -2.62, 2.66), .06, sides=5, mat=SHELL, facet=.5, bend=(-.1 * s, -.05, -.06)))
to_bone(join(mand, 'ReaperMandibles'), 'Jaw')

# Scythe arms: a curved crystal blade grown out of a chitin cuff at the wrist.
for s, n in ((1, 'L'), (-1, 'R')):
    w = B[f'Blade.{n}'][0]
    cuff = loft(f'cuff{n}', [((w.x, w.y + .2, w.z + .02), .2, .18), ((w.x, w.y - .02, w.z), .19, .17), ((w.x + .01 * s, w.y - .14, w.z - .08), .12, .11)], SHELL)
    to_bone(cuff, f'Forearm.{n}')
    # Blade profile in the Y/Z plane (forward = -Y, down = -Z), thickness along X.
    # Crescent scythe: thick spine at the back, honed edge in front, tip hooks forward.
    prof = [(.0, .08), (.14, -.3), (.19, -.7), (.12, -1.1), (-.1, -1.45), (-.42, -1.7), (-.85, -1.8)]   # spine
    inner = [(-.07, -.1), (-.15, -.35), (-.17, -.7), (-.25, -1.02), (-.4, -1.3), (-.62, -1.53), (-.85, -1.8)]  # edge
    pieces = []
    cut = [0, 2, 4, 6]  # stub = segment 0..2, three shards beyond
    for k in range(3):
        a0, a1 = cut[k], cut[k + 1]
        bm = bmesh.new(); top = []; bot = []
        for j in range(a0, a1 + 1):
            for (py, pz), lst in ((prof[j], top), (inner[j], bot)):
                lst.append((py, pz))
        # Build a thin bevelled slab: outer edge sharp (x=0), spine thicker.
        quads = []
        for j in range(len(top)):
            oy, oz = top[j]; iy, iz = bot[j]; th = .09 * (1 - (a0 + j) / 7) + .025
            o = bm.verts.new(w + V(0, iy, iz)); i1 = bm.verts.new(w + V(th * s, oy, oz)); i2 = bm.verts.new(w + V(-th * s, oy, oz))
            quads.append((o, i1, i2))
        for (o0, a, b_), (o1, c, d) in zip(quads, quads[1:]):
            bm.faces.new([o0, o1, c, a]); bm.faces.new([o0, b_, d, o1]); bm.faces.new([a, c, d, b_])
        bm.faces.new([quads[0][0], quads[0][1], quads[0][2]]); bm.faces.new([quads[-1][0], quads[-1][2], quads[-1][1]])
        me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); me.validate()
        o = bpy.data.objects.new(f'BRK_arms_{"stub" if k == 0 else "tip"}{n}{k}', me); col.objects.link(o)
        o.data.materials.append(CRYSTAL_DEEP if k == 0 else CRYSTAL); to_bone(o, f'Blade.{n}'); pieces.append(o)

# Tail club: the last tail segment plus a crystal mace; the whole piece severs on a tail break.
t4, t5, t6 = TAIL[4], TAIL[5], TAIL[6]
tail_end = loft('tailEnd', [((0, t4.y - .05, t4.z), .17, .16), ((0, t5.y, t5.z), .14, .13), ((0, t6.y - .1, t6.z), .1, .1)], SHELL, sides=7)
club = [tail_end]
for i in range(7):
    a = i / 7 * math.tau
    d = V(math.cos(a) * .9, .55, math.sin(a) * .9 + .2).normalized()
    club.append(crystal(f'club{i}', t6 + V(0, -.05, 0), t6 + d * (.55 if i % 2 else .42), .09))
club.append(crystal('clubTip', t6, t6 + V(0, .7, .12), .12))
to_bone(join(club, 'BRK_tail_end'), 'Tail5')
collar = loft('BRK_tail_stub', [((0, t4.y - .14, t4.z), .25, .24), ((0, t4.y + .02, t4.z), .23, .22)], CRYSTAL_DEEP, sides=7)
to_bone(collar, 'Tail4')

# Back shards: a dorsal ridge of crystals that glows when enraged.
for i, (y, z, h, bn) in enumerate(((-.95, 3.08, .65, 'Chest'), (-.55, 2.92, .8, 'Spine'), (-.12, 2.62, .62, 'Spine'), (.3, 2.45, .5, 'Hips'))):
    for s in (1, -1):
        to_bone(crystal(f'back{i}{s}', (.16 * s, y, z - .15), (.32 * s, y + .35, z + h), .1 - i * .012, bend=(.05 * s, .1, 0)), bn)
for i, bn in enumerate(('Tail1', 'Tail2', 'Tail3')):
    p = TAIL[i].lerp(TAIL[i + 1], .5)
    to_bone(crystal(f'tailShard{i}', p + V(0, 0, .25 - i * .05), p + V(0, .35, .7 - i * .12), .08 - i * .012), bn)

# ---------------------------------------------------------------- 6. animation
pbs = rig.pose.bones
for pb in pbs: pb.rotation_mode = 'QUATERNION'
X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)

def qw(bname, *rots):
    """World-axis rotations (axis, degrees) about the bone's rest frame -> local quaternion."""
    q = Quaternion()
    for axis, deg in rots: q = Quaternion(axis, math.radians(deg)) @ q
    R = REST[bname]; return (R.transposed() @ q.to_matrix() @ R).to_quaternion()

def mirror(rots, s):
    """Mirror world-axis rotations for the right side (negate yaw and roll)."""
    return [(ax, deg * (s if ax is not X else 1)) for ax, deg in rots]

def key_action(name, length, pose_fn, fps=30, loop=False):
    act = bpy.data.actions.new(name); rig.animation_data_create(); rig.animation_data.action = act
    n = max(2, int(round(length * fps)))
    for f in range(n + 1):
        t = f / n; pose = pose_fn(t)
        for pb in pbs:
            pb.rotation_quaternion = Quaternion(); pb.location = (0, 0, 0)
        for bname, val in pose.items():
            if bname == 'root': pbs['Hips'].location = REST['Hips'].transposed() @ V(*val); continue
            pbs[bname].rotation_quaternion = qw(bname, *val)
        for pb in pbs:
            pb.keyframe_insert('rotation_quaternion', frame=f + 1)
        pbs['Hips'].keyframe_insert('location', frame=f + 1)
    act.use_fake_user = True
    track = rig.animation_data.nla_tracks.new(); track.name = name
    track.strips.new(name, 1, act); rig.animation_data.action = None
    return act

S, C = math.sin, math.cos
def sm(k): k = max(0., min(1., k)); return k * k * (3 - 2 * k)
def seg(t, a, b): return sm((t - a) / (b - a)) if b > a else float(t >= a)

def base_pose(breath=0., guard=1.):
    """Mantis guard: scythes folded up in front of the chest, tail level."""
    p = {}
    for s, n in ((1, 'L'), (-1, 'R')):
        p[f'UpperArm.{n}'] = mirror([(X, -12 * guard), (Z, 8)], s)
        p[f'Forearm.{n}'] = mirror([(X, 5 * guard - breath * 4)], s)
        p[f'Blade.{n}'] = mirror([(X, 15 * guard), (Y, -10)], s)
    p['Neck'] = [(X, breath * 3)]; p['Head'] = [(X, -6 - breath * 2)]
    p['Chest'] = [(X, -breath * 2)]
    return p

def legs(p, ph, amp, lift, s_off=0.):
    for s, n in ((1, 'L'), (-1, 'R')):
        a = ph + (0 if s == 1 else math.pi)
        sw = S(a); up = max(0., C(a))
        p[f'Thigh.{n}'] = [(X, -sw * amp)]
        p[f'Shin.{n}'] = [(X, -up * lift)]
        p[f'Foot.{n}'] = [(X, up * lift * .9 + sw * amp * .3)]
        p[f'Toe.{n}'] = [(X, -max(0., -sw) * 25)]

def tail(p, t, wag, lift=0., curl=0.):
    for i in range(6):
        p[f'Tail{i+1}'] = [(Z, S(t * math.tau + i * .7) * wag * (1 + i * .25) + curl * (i + 1) * .4), (X, -lift * (1 - i * .15))]

def idle(t):
    br = S(t * math.tau); p = base_pose(br)
    p['root'] = (0, 0, br * .025); p['Head'] = [(X, -6 - br * 2), (Z, S(t * math.tau * 2) * 4)]
    tail(p, t, 4); legs(p, 0, 0, 0); return p

def gait(speed, amp, lift, lean):
    def f(t):
        ph = t * math.tau; p = base_pose(S(ph) * .5, guard=1.)
        legs(p, ph, amp, lift); tail(p, t * 2, 6 * speed, curl=0)
        p['root'] = (0, 0, abs(S(ph)) * .08 * speed - .04 * speed)
        p['Hips'] = [(X, lean), (Y, S(ph) * 4 * speed)]
        p['Chest'] = [(Y, -S(ph) * 5 * speed)]; p['Neck'] = [(X, -lean * .6)]; p['Head'] = [(X, -6 - lean * .4), (Z, S(ph) * 3)]
        for s, n in ((1, 'L'), (-1, 'R')):
            p[f'UpperArm.{n}'] = mirror([(X, -12 - C(ph + (0 if s > 0 else math.pi)) * 8 * speed), (Z, 8)], s)
        return p
    return f

def swipe(t):
    """Right scythe: rear back (36%), diagonal slash across, recover."""
    w, a = seg(t, 0, .36), seg(t, .36, .5); r = seg(t, .6, 1)
    k = w * (1 - a) ; strike = a * (1 - r)
    p = base_pose(0, guard=1 - strike * .5)
    p['Chest'] = [(Z, 30 * k - 45 * strike), (X, -10 * k + 15 * strike)]
    p['Hips'] = [(Z, 10 * k - 15 * strike)]
    p['UpperArm.R'] = mirror([(X, -12 - 70 * k + 60 * strike), (Z, 8 - 40 * k + 50 * strike)], -1)
    p['Forearm.R'] = mirror([(X, 5 - 40 * k + 50 * strike)], -1)
    p['Blade.R'] = mirror([(X, 15 - 10 * k - 50 * strike)], -1)
    p['Neck'] = [(X, 8 * strike)]; p['Head'] = [(X, -6 + 10 * strike), (Z, -10 * k)]
    p['Thigh.L'] = [(X, 20 * strike)]; p['Thigh.R'] = [(X, -15 * strike)]
    p['root'] = (0, -.35 * strike, -.12 * strike); tail(p, t, 2, curl=-12 * k + 18 * strike); return p

def smash(t):
    """Both scythes high over the crown, then driven into the ground ahead."""
    w, a = seg(t, 0, .45), seg(t, .45, .55); r = seg(t, .65, 1)
    k = w * (1 - a); hit = a * (1 - r)
    p = base_pose(0)
    for s, n in ((1, 'L'), (-1, 'R')):
        p[f'UpperArm.{n}'] = mirror([(X, -12 - 100 * k + 120 * hit), (Z, 8 + 10 * k)], s)
        p[f'Forearm.{n}'] = mirror([(X, 5 - 20 * k + 35 * hit)], s)
        p[f'Blade.{n}'] = mirror([(X, 15 - 30 * k - 40 * hit)], s)
    p['Spine'] = [(X, -14 * k + 25 * hit)]; p['Chest'] = [(X, -10 * k + 15 * hit)]
    p['Neck'] = [(X, -18 * k + 12 * hit)]; p['Head'] = [(X, -15 * k + 10 * hit)]
    p['root'] = (0, -.25 * hit, .18 * k - .3 * hit)
    for n in 'LR': p[f'Thigh.{n}'] = [(X, 18 * hit - 10 * k)]; p[f'Shin.{n}'] = [(X, -25 * hit)]; p[f'Foot.{n}'] = [(X, 20 * hit)]
    tail(p, t, 2, lift=-15 * k + 10 * hit); return p

def spin(t):
    """Tail sweep: crouch, tail whips around (the game spins the root), recover."""
    w, a = seg(t, 0, .35), seg(t, .35, .6); r = seg(t, .7, 1); k = max(w * (1 - r), 0)
    p = base_pose(0, guard=1 - k * .6)
    p['Hips'] = [(X, 12 * k)]; p['Chest'] = [(Z, -25 * k * (1 - a) + 20 * a * (1 - r))]
    for s, n in ((1, 'L'), (-1, 'R')):
        p[f'UpperArm.{n}'] = mirror([(X, -12 + 20 * k), (Z, 8 + 55 * k)], s)
    for n in 'LR': p[f'Thigh.{n}'] = [(X, -20 * k)]; p[f'Shin.{n}'] = [(X, -25 * k)]; p[f'Foot.{n}'] = [(X, 20 * k)]
    p['root'] = (0, 0, -.25 * k)
    for i in range(6): p[f'Tail{i+1}'] = [(Z, (-22 * (1 - a) + 30 * a) * k * (1 - i * .08)), (X, 6 * k)]
    return p

def rush(t):
    """Charge: low crouch windup (30%), then head-down sprint with scythes forward."""
    w = seg(t, 0, .3); run = seg(t, .28, .35) * (1 - seg(t, .85, 1))
    ph = max(0, t - .3) * 9 * math.tau; p = base_pose(0, guard=1 - run * .4)
    legs(p, ph, 45 * run, 70 * run)
    for n in 'LR':
        if w < 1: p[f'Thigh.{n}'] = [(X, -25 * w * (1 - run))]; p[f'Shin.{n}'] = [(X, -30 * w * (1 - run))]
        p[f'UpperArm.{n}'] = mirror([(X, -12 - 40 * run), (Z, 8)], 1 if n == 'L' else -1)
        p[f'Blade.{n}'] = mirror([(X, 15 - 60 * run)], 1 if n == 'L' else -1)
    p['Hips'] = [(X, 14 * run + 8 * w)]; p['Neck'] = [(X, 18 * run)]; p['Head'] = [(X, 10 * run)]
    p['root'] = (0, 0, -.2 * w * (1 - run) + abs(S(ph)) * .12 * run)
    tail(p, t * 4, 8 * run, lift=6 * run); return p

def leap(t):
    """Pounce: deep crouch, full extension, legs tucked, scythes thrown forward, land."""
    w = seg(t, 0, .3); up = seg(t, .3, .42) * (1 - seg(t, .6, .72)); land = seg(t, .72, .8) * (1 - seg(t, .85, 1))
    p = base_pose(0, guard=1 - up * .6)
    c = w * (1 - up) + land
    for n in 'LR':
        p[f'Thigh.{n}'] = [(X, -30 * c + 55 * up)]; p[f'Shin.{n}'] = [(X, -40 * c - 20 * up)]; p[f'Foot.{n}'] = [(X, 30 * c + 35 * up)]
        p[f'UpperArm.{n}'] = mirror([(X, -12 - 40 * up), (Z, 8 + 20 * up)], 1 if n == 'L' else -1)
        p[f'Blade.{n}'] = mirror([(X, 15 - 55 * up)], 1 if n == 'L' else -1)
    p['Hips'] = [(X, 14 * up + 10 * c)]; p['Neck'] = [(X, -8 * up)]
    p['root'] = (0, 0, -.35 * c); tail(p, t, 0, lift=-20 * up + 10 * c); return p

def cast(t):
    """Crystal volley: rear up, crown flares, head snaps forward to fire."""
    w, a = seg(t, 0, .4), seg(t, .4, .5); r = seg(t, .6, 1); k = w * (1 - a); fire = a * (1 - r)
    p = base_pose(0)
    p['Hips'] = [(X, -18 * k)]; p['Spine'] = [(X, -15 * k + 8 * fire)]; p['Chest'] = [(X, -10 * k + 6 * fire)]
    p['Neck'] = [(X, -30 * k + 30 * fire)]; p['Head'] = [(X, -15 * k + 15 * fire)]; p['Jaw'] = [(X, 25 * fire + 10 * k)]
    for s, n in ((1, 'L'), (-1, 'R')):
        p[f'UpperArm.{n}'] = mirror([(X, -12 - 20 * k), (Z, 8 + 45 * k)], s); p[f'Blade.{n}'] = mirror([(X, 15 - 20 * k)], s)
    for n in 'LR': p[f'Thigh.{n}'] = [(X, 15 * k)]
    p['root'] = (0, .2 * k, .1 * k); tail(p, t, 3, lift=-12 * k); return p

def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base_pose(0, guard=1 - k)
    p['Hips'] = [(X, -14 * k)]; p['Spine'] = [(X, -10 * k)]; p['Chest'] = [(X, -6 * k)]
    p['Neck'] = [(X, -24 * k + sh * 3)]; p['Head'] = [(X, -25 * k), (Z, sh * 4)]; p['Jaw'] = [(X, 38 * k)]
    for s, n in ((1, 'L'), (-1, 'R')):
        p[f'UpperArm.{n}'] = mirror([(X, -60 * k), (Z, 70 * k)], s); p[f'Forearm.{n}'] = mirror([(X, -10 * k)], s)
        p[f'Blade.{n}'] = mirror([(X, 15 - 60 * k), (Z, 20 * k)], s)
    for n in 'LR': p[f'Thigh.{n}'] = [(X, 18 * k)]; p[f'Shin.{n}'] = [(X, 10 * k)]
    p['root'] = (0, .25 * k, .15 * k); tail(p, t * 3, 10 * k, lift=-25 * k); return p

def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base_pose(0, guard=1 - k * .5)
    p['Hips'] = [(X, -14 * k), (Y, 8 * k)]; p['Chest'] = [(X, -12 * k), (Z, 10 * k)]
    p['Neck'] = [(X, -25 * k)]; p['Head'] = [(X, -20 * k), (Z, -15 * k)]; p['Jaw'] = [(X, 20 * k)]
    p['root'] = (0, .35 * k, 0); tail(p, t, 0, lift=-10 * k, curl=10 * k); return p

def topple(t):
    """Legs give out: crash onto the right side, flail, then scramble back up."""
    fall = seg(t, 0, .18); up = seg(t, .78, .97); k = fall * (1 - up); fl = S(t * 34) * k * (1 - seg(t, .55, .7))
    p = base_pose(0, guard=1 - k)
    p['Hips'] = [(Y, -78 * k)]
    p['root'] = (0, .15 * k, -1.05 * k)
    p['Neck'] = [(Y, 25 * k), (X, -10 * k)]; p['Head'] = [(Y, 15 * k), (X, 10 * k)]; p['Jaw'] = [(X, 25 * k)]
    for s, n in ((1, 'L'), (-1, 'R')):
        p[f'Thigh.{n}'] = [(X, -35 * k + fl * 25 * s), (Z, 10 * k * s)]; p[f'Shin.{n}'] = [(X, -45 * k - fl * 20)]
        p[f'UpperArm.{n}'] = mirror([(X, -12 + 40 * k + fl * 15), (Z, 8 + 30 * k)], s); p[f'Blade.{n}'] = mirror([(X, 15 - 50 * k)], s)
    tail(p, t * 4, 12 * k * (1 - seg(t, .6, .7)), curl=-8 * k); return p

def dead(t):
    fall = seg(t, 0, .35); settle = seg(t, .3, .5)
    p = base_pose(0, guard=1 - fall)
    p['Hips'] = [(Y, -82 * fall)]; p['root'] = (0, .1 * fall, -1.1 * fall + .08 * S(fall * math.pi))
    p['Spine'] = [(Y, -8 * settle)]; p['Neck'] = [(Y, 30 * settle), (X, 15 * settle)]; p['Head'] = [(Y, 15 * settle), (X, 15 * settle)]; p['Jaw'] = [(X, 30 * settle)]
    for s, n in ((1, 'L'), (-1, 'R')):
        p[f'Thigh.{n}'] = [(X, -30 * fall), (Z, 12 * fall * s)]; p[f'Shin.{n}'] = [(X, -40 * fall)]
        p[f'UpperArm.{n}'] = mirror([(X, 20 * fall), (Z, 8 + 35 * fall)], s); p[f'Blade.{n}'] = mirror([(X, 15 - 40 * fall)], s)
    tail(p, 0, 0, curl=-10 * settle); return p

ACTIONS = [('idle', 2.4, idle), ('walk', 1.2, gait(.6, 26, 40, 6)), ('run', .72, gait(1., 38, 60, 14)),
           ('swipe', 1.5, swipe), ('smash', 2.0, smash), ('spin', 2.25, spin), ('rush', 3.2, rush), ('leap', 2.5, leap),
           ('cast', 1.75, cast), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: key_action(name, length, fn)

# ---------------------------------------------------------------- export
for o in col.objects:
    if o.type == 'MESH' and o is not body and not o.parent: print('UNPARENTED', o.name)
if PREVIEW:
    import os; os.makedirs(PREVIEW, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(PREVIEW, 'reaper.blend'))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS',
                          export_force_sampling=True, export_frame_step=1, export_skins=True, export_all_influences=False,
                          export_vertex_color='ACTIVE', export_apply=False, export_yup=True, export_def_bones=False,
                          export_optimize_animation_size=True, export_materials='EXPORT')
print('TRIS', sum(len(p.vertices) - 2 for o in col.objects if o.type == 'MESH' for p in o.data.polygons))
print('VERTS body', len(body.data.vertices), 'bones', len(arm_data.bones))
