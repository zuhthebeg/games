"""Render turnaround / pose sheets of the built .blend with Cycles on CPU.
python preview.py reaper.blend OUTDIR [action:frame ...]"""
import bpy, sys, math, os
from mathutils import Vector
blend, out = sys.argv[1], sys.argv[2]
poses = sys.argv[3:] or ['idle:1']
bpy.ops.wm.open_mainfile(filepath=blend)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y = 640, 480
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.06, .05, .1, 1); world.node_tree.nodes['Background'].inputs[1].default_value = .6
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 3.5; sun.rotation_euler = (math.radians(50), 0, math.radians(35))
fill = bpy.data.objects.new('fill', bpy.data.lights.new('fill', 'SUN')); sc.collection.objects.link(fill)
fill.data.energy = 1.2; fill.rotation_euler = (math.radians(60), 0, math.radians(200))
bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.data.materials.append(bpy.data.materials.new('floor'))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 35
rig = bpy.data.objects['ReaperRig']
def look(pos, target=(0, -.4, 2.0)):
    cam.location = pos; d = Vector(target) - Vector(pos); cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
views = {'front3q': (-6.5, -8.5, 4.2), 'side': (-10.5, -.6, 2.6), 'back3q': (5.5, 7.5, 4.6), 'top': (0, -.5, 12)}
for spec in poses:
    act, frame = spec.split(':'); frame = int(frame)
    tr = [t for t in rig.animation_data.nla_tracks if t.name == act]
    for t in rig.animation_data.nla_tracks: t.mute = t.name != act
    sc.frame_set(frame)
    for name, pos in views.items():
        if len(poses) > 1 and name not in ('front3q', 'side'): continue
        look(pos, (0, -.4, 2.0) if name != 'top' else (0, -.4, 0))
        if name == 'top': cam.rotation_euler = (0, 0, 0)
        sc.render.filepath = os.path.join(out, f'{act}{frame}_{name}.png'); bpy.ops.render.render(write_still=True)
