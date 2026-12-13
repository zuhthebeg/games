"""Cycles CPU check renders of a kit-built .blend (any rig).
python preview.py monster.blend OUTDIR [action:frame ...]"""
import bpy, sys, math, os
from mathutils import Vector
blend, out = sys.argv[1], sys.argv[2]
poses = sys.argv[3:] or ['idle:1']
bpy.ops.wm.open_mainfile(filepath=blend)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 20; sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y = 560, 420
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.06, .05, .1, 1); world.node_tree.nodes['Background'].inputs[1].default_value = .6
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 3.5; sun.rotation_euler = (math.radians(50), 0, math.radians(35))
fill = bpy.data.objects.new('fill', bpy.data.lights.new('fill', 'SUN')); sc.collection.objects.link(fill)
fill.data.energy = 1.2; fill.rotation_euler = (math.radians(60), 0, math.radians(200))
bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(bpy.data.materials.new('floor'))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 35
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
pts = [o.matrix_world @ Vector(c) for o in bpy.data.objects if o.type == 'MESH' and o.name != 'Plane' for c in o.bound_box]
lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
ctr = (lo + hi) / 2; R = max((hi - lo).length * .5, 1)
def look(pos, target):
    cam.location = pos; d = Vector(target) - Vector(pos); cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
views = {'front3q': ctr + Vector((-.62, -.82, .42)) * R * 2.3, 'side': ctr + Vector((-1, -.05, .2)) * R * 2.3,
         'back3q': ctr + Vector((.6, .8, .5)) * R * 2.3}
for spec in poses:
    act, frame = spec.split(':'); frame = int(frame)
    for t in rig.animation_data.nla_tracks: t.mute = t.name != act
    sc.frame_set(frame)
    for name, pos in views.items():
        if len(poses) > 1 and name != 'front3q': continue
        look(pos, ctr)
        sc.render.filepath = os.path.join(out, f'{act}{frame}_{name}.png'); bpy.ops.render.render(write_still=True)
