"""Cannon Scarab (화포 풍뎅이) — a volcano beetle that lobs burning eggs, original Beast Hunt monster.

The lava fields have a gunner: a heavy beetle with an obsidian domed shell veined with magma,
a long rhinoceros horn, two raised spiked forelegs and an abdomen that ends in a stubby
cannon barrel. It gores with the horn, rears and slams with the forelegs, charges head down,
and its own move, the brood volley, tips the barrel up and fires a clutch of glowing eggs that
land round the hunters and burst one after another; anyone standing behind it when it fires is
caught in the back blast. Breakable: the horn (head), the foreleg spikes and claws (arms) and
the cannon barrel and muzzle (tail).

Hand-off (draft for Astra, see docs/plans/beasthunt-collab.md):
- Breakable parts: BRK_head_tipHorn, BRK_head_tipBrow{L,R}, core BRK_head_stub;
  BRK_arms_tip{L,R}{0,1,2} (tibia spikes), BRK_arms_tip{L,R}C (claws), cores BRK_arms_stub{L,R};
  BRK_tail_tipBarrel, BRK_tail_tipRing{0,1}, BRK_tail_tipMuzzle, core BRK_tail_stub.
- Clips (one glTF animation each): idle walk run swipe(bite = horn gore) smash(stomp = foreleg
  slam) rush(charge) brood roar flinch topple dead. brood = 1.2 s windup (squat, barrel tips up),
  .5 s active (the volley fires at its start with a recoil), 1.2 s recover. topple = flipped on
  its back with the legs kicking.
- Size: about 3.3 model units from the floor to the horn tip, 5.6 long from horn to muzzle,
  4.6 wide across the legs; the game scales it to dims.h * 2 * scale.
- Floor point: leg tips on z = 0, origin under the body centre, facing -Y in Blender (+Z in glTF).

Run:  python scarab.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import bmesh
from kit import V, X, Y, Z, S, C, bone, ball, seg, mirror, phases, to_bone, horn, crystal, ico, material
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'CannonScarab.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(40)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .35, 1.25), (0, -.45, 1.3))
bone('Chest', (0, -.45, 1.3), (0, -1.05, 1.28), 'Hips')
bone('Head', (0, -1.05, 1.25), (0, -1.55, 1.15), 'Chest')
# Abdomen tip, then the cannon barrel angled up and back.
TP = [V(0, 1.15, 1.18), V(0, 1.85, 1.3), V(0, 2.5, 1.82)]
bone('Tail1', TP[0], TP[1], 'Hips')
bone('Tail2', TP[1], TP[2], 'Tail1')

# Forelegs held up as weapons: shoulder -> elbow -> wrist -> claw.
ARM = {}
for s, n in ((1, 'L'), (-1, 'R')):
    sh = V(.5 * s, -.85, 1.05); el = V(1.2 * s, -1.2, 1.5); wr = V(1.18 * s, -1.95, 1.0); tip = V(1.02 * s, -2.38, .42)
    ARM[n] = (sh, el, wr, tip)
    bone(f'ArmA.{n}', sh, el, 'Chest')
    bone(f'ArmB.{n}', el, wr, f'ArmA.{n}')
    bone(f'Claw.{n}', wr, tip, f'ArmB.{n}')

# Four walking legs (mid and hind pairs).
LEGS = [(1, -.1, (1., -.12)), (2, .7, (.84, .56))]
LEGPTS = {}
for i, y0, (dx, dy) in LEGS:
    d = Vector((dx, dy, 0)).normalized()
    for s, n in ((1, 'L'), (-1, 'R')):
        dd = Vector((d.x * s, d.y, 0))
        root = Vector((.62 * s, y0, 1.0))
        knee = root + dd * .72 + V(0, 0, .42)
        foot = root + dd * 1.28 + V(0, 0, -.42)
        tip = root + dd * 1.48 + V(0, 0, -1.0)
        LEGPTS[(i, n)] = (root, knee, foot, tip, dd)
        bone(f'Leg{i}A.{n}', root, knee, 'Hips' if i > 1 else 'Chest')
        bone(f'Leg{i}B.{n}', knee, foot, f'Leg{i}A.{n}')
        bone(f'Leg{i}C.{n}', foot, tip, f'Leg{i}B.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, .5, 1.6), 1.08, 1.12, 1.32, .78)       # domed shell (elytra)
ball(V(0, .55, 1.15), .78, 1.15, 1.3, .6)        # abdomen under the shell
ball(V(0, 1.3, 1.22), .42, 1., 1.1, .8)          # abdomen tip
ball(V(0, -.62, 1.32), .6, 1.22, .9, .78)        # pronotum
ball(V(0, -1.18, 1.18), .36, 1.1, 1.0, .85)      # head
ball(V(0, .05, .95), .6, 1.2, 1.8, .42)          # underside
for s in (1, -1):
    ball(V(.5 * s, -.85, 1.05), .2)                # foreleg sockets
    for _, y0, _d in LEGS: ball(V(.62 * s, y0, 1.0), .17)


def magma(p, n, c):
    """Obsidian plates with thin magma veins on the shell, a dark rust belly and a pale seam."""
    if n.z < -.35: return c.lerp(Vector((.32, .12, .06)), .5)
    vein = max(0., 1. - abs(math.sin(p.y * 6.3 + math.sin(p.x * 4.1) * 1.4)) * 7.)
    seam = max(0., 1. - abs(p.x) * 9.) * (p.y > -.2) * (n.z > .2)
    c = c.lerp(Vector((1., .42, .08)), vein * .55 * (n.z > .15) * (p.y > -.25))
    return c.lerp(Vector((.95, .6, .2)), seam * .6)

body = kit.make_body('Scarab', ((.07, .06, .08), (.16, .12, .13), (.38, .2, .12), (.28, .17, .14)), groove=2.4, ratio=.12, colour_fn=magma)
rig = kit.make_rig('Scarab', body, rigid=[b for b in kit.B if b.startswith(('Leg', 'Arm', 'Claw', 'Tail'))])

# ---------------------------------------------------------------- hard parts
SHELL = material('ScarabShell', (.1, .08, .1), rough=.22, metal=.35)
PLATE = material('ScarabPlate', (.22, .13, .12), rough=.45, metal=.15)
HORN = material('ScarabHorn', (.16, .1, .07), rough=.3, metal=.2)
TIP = material('ScarabTip', (.05, .04, .04), rough=.2, metal=.3)
LAVA = material('ScarabLava', (1., .45, .1), (1., .38, .06), 5.)
EGG = material('ScarabEgg', (1., .72, .3), (1., .55, .15), 3.2)
EYE = material('ScarabEye', (1., .82, .35), (1., .7, .2), 3.5)
CORE = material('ScarabCore', (1., .55, .2), (1., .45, .12), 2.4)

# Shell: elytra ridges either side of the seam and glowing vents along the rim (fixed).
for s in (1, -1):
    for j in range(5):
        y = -.25 + j * .42
        to_bone(crystal(f'ridge{s}{j}', V(.42 * s, y, 2.3 - abs(y - .5) * .25), V(.5 * s, y + .3, 2.38 - abs(y - .5) * .25), .09, SHELL, sides=4, flat=.45), 'Hips')
        to_bone(ico(f'vent{s}{j}', V(1.18 * s, y + .1, 1.38 - abs(y - .5) * .1), .08, LAVA), 'Hips')
    to_bone(crystal(f'flare{s}', V(.85 * s, 1.35, 1.45), V(1.05 * s, 1.75, 1.38), .14, SHELL, sides=4, flat=.4), 'Hips')
# Pronotum horn (fixed): the upper jaw of the pincer the two horns make.
to_bone(horn('pronHorn', [V(0, -.55, 1.82), V(0, -.95, 2.1), V(0, -1.45, 2.05)], [.17, .1, 0], HORN, 6), 'Chest')
for s in (1, -1):
    to_bone(crystal(f'pronSpur{s}', V(.42 * s, -.6, 1.66), V(.62 * s, -.95, 1.8), .07, HORN, sides=4), 'Chest')

# Head: eyes, short mandibles, the long horn and two brow spikes (head breaks).
for s, n in ((1, 'L'), (-1, 'R')):
    to_bone(ico(f'eye{n}', V(.3 * s, -1.3, 1.28), .075, EYE), 'Head')
    to_bone(horn(f'mand{n}', [V(.16 * s, -1.42, 1.02), V(.22 * s, -1.62, .98), V(.08 * s, -1.74, .92)], [.07, .05, 0], TIP, 5), 'Head')
    to_bone(crystal(f'BRK_head_tipBrow{n}', V(.22 * s, -1.25, 1.4), V(.34 * s, -1.5, 1.62), .06, HORN, sides=4), 'Head')
to_bone(horn('BRK_head_tipHorn', [V(0, -1.36, 1.36), V(0, -1.9, 1.62), V(0, -2.3, 2.25), V(0, -2.2, 3.0)], [.28, .22, .13, 0], HORN, 7), 'Head')
to_bone(ico('BRK_head_stub', V(0, -1.4, 1.42), .13, CORE), 'Head')

# Forelegs: armoured femur, a broad tibia with three spikes, a hooked claw (arms break).
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    to_bone(horn(f'armA{n}', [sh, sh.lerp(el, .5) + V(0, 0, .08), el], [.15, .19, .15], PLATE, 7), f'ArmA.{n}')
    to_bone(ico(f'elbow{n}', el, .16, TIP), f'ArmA.{n}')
    to_bone(horn(f'armB{n}', [el, el.lerp(wr, .5) + V(.05 * s, 0, .05), wr], [.18, .27, .2], PLATE, 7), f'ArmB.{n}')
    for j in range(3):
        b = el.lerp(wr, .25 + j * .27) + V(.1 * s, 0, 0)
        to_bone(crystal(f'BRK_arms_tip{n}{j}', b, b + V(.36 * s, -.1, .14), .07, TIP, sides=4), f'ArmB.{n}')
    to_bone(horn(f'BRK_arms_tip{n}C', [wr, wr.lerp(tip, .55) + V(0, -.12, .05), tip], [.13, .09, 0], TIP, 6), f'Claw.{n}')
    to_bone(ico(f'BRK_arms_stub{n}', wr, .14, CORE), f'Claw.{n}')

# Walking legs: three tapering segments, dark joints, sharp tips.
for (i, n), (root, knee, foot, tip, dd) in LEGPTS.items():
    r0 = .19 - i * .01
    to_bone(horn(f'leg{i}a{n}', [root, root.lerp(knee, .5) + V(0, 0, .06), knee], [r0, r0 * 1.2, r0 * .85], PLATE, 6), f'Leg{i}A.{n}')
    to_bone(ico(f'knee{i}{n}', knee, r0 * .95, TIP), f'Leg{i}A.{n}')
    to_bone(horn(f'leg{i}b{n}', [knee, knee.lerp(foot, .5) + dd * .08, foot], [r0 * .85, r0 * .75, r0 * .55], PLATE, 6), f'Leg{i}B.{n}')
    to_bone(horn(f'leg{i}c{n}', [foot, foot.lerp(tip, .5), tip], [r0 * .5, r0 * .35, .012], TIP, 5), f'Leg{i}C.{n}')
    for k in range(2):
        b = knee.lerp(foot, .35 + k * .3)
        to_bone(crystal(f'lspur{i}{n}{k}', b, b + dd * .14 + V(0, 0, .1), .03, TIP, sides=4), f'Leg{i}B.{n}')

# Abdomen: banded plates and a clutch of glowing eggs, then the cannon (tail breaks).
to_bone(horn('abdo', [TP[0], TP[0].lerp(TP[1], .5) + V(0, 0, .04), TP[1]], [.36, .38, .3], PLATE, 8), 'Tail1')
for j, (dx, dy, dz) in enumerate(((.18, -.08, .3), (-.18, -.02, .3), (0, .14, .38))):
    to_bone(ico(f'egg{j}', TP[0].lerp(TP[1], .45) + V(dx, dy, dz), .14, EGG), 'Tail1')
to_bone(ico('BRK_tail_stub', TP[1], .2, CORE), 'Tail2')
to_bone(horn('BRK_tail_tipBarrel', [TP[1], TP[1].lerp(TP[2], .5), TP[2]], [.3, .27, .34], SHELL, 9), 'Tail2')
for j, k in enumerate((.3, .82)):
    c = TP[1].lerp(TP[2], k); d = (TP[2] - TP[1]).normalized()
    to_bone(horn(f'BRK_tail_tipRing{j}', [c - d * .07, c + d * .07], [.36 + j * .04, .36 + j * .04], TIP, 9), 'Tail2')
to_bone(ico('BRK_tail_tipMuzzle', TP[2] + (TP[2] - TP[1]).normalized() * .02, .26, LAVA), 'Tail2')

for o in list(kit.state['col'].objects):
    if o.type == 'MESH' and o is not body:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()

# ---------------------------------------------------------------- animation
def leg_pose(p, i, n, lift=0., swing=0., spread=0., curl=0.):
    root, knee, foot, tip, dd = LEGPTS[(i, n)]
    hinge = dd.cross(Z).normalized()
    sgn = -1 if dd.x > 0 else 1
    p[f'Leg{i}A.{n}'] = [(hinge, lift + spread * .3), (Z, swing * sgn)]
    p[f'Leg{i}B.{n}'] = [(hinge, -lift * .6 - spread + curl)]
    p[f'Leg{i}C.{n}'] = [(hinge, -lift * .25 + curl * .6)]


def legs(p, fn):
    for i in (1, 2):
        for n in 'LR': fn(p, i, n)


def arm(p, n, raise_=0., out=0., reach=0., claw=0.):
    """raise_ lifts the foreleg, out swings it outward, reach straightens it, claw hooks the claw."""
    s = 1 if n == 'L' else -1
    p[f'ArmA.{n}'] = mirror([(X, -raise_), (Z, -out)], s)
    p[f'ArmB.{n}'] = mirror([(X, -reach * .7), (Z, reach * .25)], s)
    p[f'Claw.{n}'] = [(X, claw)]


def cannon(p, lift=0., side=0., kick=0.):
    """lift (+) tips the abdomen and barrel up, side swings them, kick snaps the barrel."""
    p['Tail1'] = [(X, lift * .45), (Z, side * .5)]
    p['Tail2'] = [(X, lift * .75 + kick), (Z, side * .7)]


def base():
    p = {}
    legs(p, lambda p, i, n: leg_pose(p, i, n))
    for n in 'LR': arm(p, n, 4)
    cannon(p)
    return p


def idle(t):
    ph = t * math.tau; br = S(ph); p = base()
    for n, o in (('L', 0), ('R', 1.9)): arm(p, n, 4 + 5 * S(ph + o), 2 * S(ph * .5 + o), 0, 6 * max(0, S(ph * 2 + o)))
    cannon(p, 3 * br, 3 * S(ph * .5))
    p['Head'] = [(Z, 5 * S(ph * .5)), (X, 2 * br)]
    p['root'] = (0, 0, br * .025)
    return p


def gait(speed, amp, lift):
    def f(t):
        ph = t * math.tau; p = base()
        for i in (1, 2):
            for n in 'LR':
                off = 0 if (i % 2 == 1) == (n == 'L') else math.pi
                a = ph * 2 + off
                leg_pose(p, i, n, lift=max(0., S(a)) * lift, swing=C(a) * amp)
        for n, o in (('L', 0), ('R', math.pi)): arm(p, n, 8 + 8 * S(ph * 2 + o), 3, 10 * speed * max(0, S(ph * 2 + o)), 5)
        cannon(p, 4 * speed + 3 * S(ph * 2), 4 * S(ph))
        p['Hips'] = [(Z, S(ph * 2) * 2.5 * speed), (Y, S(ph * 2) * 2 * speed)]
        p['root'] = (0, 0, abs(S(ph * 2)) * .05 * speed)
        return p
    return f


W_GORE = phases(.55, .22, .75)
def swipe(t):
    """Horn gore: the head dips low, then hooks up hard."""
    a0, a1 = W_GORE; dip = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .08)); up = seg(t, a0, a0 + .08) * (1 - seg(t, a1 + .15, 1))
    p = base()
    p['Head'] = [(X, 22 * dip - 30 * up)]
    p['Chest'] = [(X, 8 * dip - 12 * up)]
    p['Hips'] = [(X, 6 * dip - 4 * up)]
    for n in 'LR': arm(p, n, 4 - 6 * dip + 14 * up, 8 * dip, 0, 8)
    legs(p, lambda p, i, n: leg_pose(p, i, n, spread=6 * dip, swing=(-8 if i == 2 else 4) * up))
    cannon(p, -6 * dip + 8 * up)
    p['root'] = (0, .25 * dip - .55 * up, -.06 * dip)
    return p


W_SLAM = phases(.9, .15, .95)
def smash(t):
    """Foreleg slam: it rears onto its hind legs, forelegs high, and drives both into the ground."""
    a0, a1 = W_SLAM; up = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .05)); hit = seg(t, a0, a0 + .05) * (1 - seg(t, a1 + .15, 1))
    p = base()
    p['Hips'] = [(X, -24 * up + 8 * hit)]
    p['Head'] = [(X, -10 * up + 12 * hit)]
    for n in 'LR': arm(p, n, 75 * up - 40 * hit, 14 * up, 10 * up + 30 * hit, 20 * up - 25 * hit)
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=(26 * up if i == 1 else -6 * up) - 4 * hit, spread=(10 * hit if i == 1 else 6 * up)))
    cannon(p, -16 * up + 6 * hit)
    p['root'] = (0, .15 * up, .32 * up - .1 * hit)
    return p


def rush(t):
    """Charge: horn levelled, forelegs tucked, legs a blur."""
    p = gait(1.2, 20, 28)(t * 3 % 1)
    p['Head'] = [(X, 14)]
    p['Hips'] = p['Hips'] + [(X, 6)]
    for n in 'LR': arm(p, n, -6, 10, -10, 20)
    cannon(p, -8)
    return p


W_BROOD = phases(1.2, .5, 1.2)
def brood(t):
    """Brood volley: it squats, the barrel tips up over its back and glows, then fires with a recoil."""
    a0, a1 = W_BROOD; aim = seg(t, 0, a0 * .7) * (1 - seg(t, a1 + .1, 1))
    kick = seg(t, a0, a0 + .04) * (1 - seg(t, a0 + .04, a1)); shake = S(t * 70) * seg(t, a0 * .5, a0) * (1 - seg(t, a0, a0 + .02))
    p = base()
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=-8 * aim, spread=12 * aim + 6 * kick, curl=6 * aim))
    for n in 'LR': arm(p, n, -4 * aim + 10 * kick, 18 * aim, -8 * aim, 18 * aim)
    cannon(p, 52 * aim + shake * 4, shake * 3, 18 * kick)
    p['Hips'] = [(X, 8 * aim - 10 * kick)]
    p['Head'] = [(X, 10 * aim + 6 * kick)]
    p['root'] = (0, -.2 * kick, -.2 * aim - .08 * kick)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base()
    for n in 'LR': arm(p, n, 60 * k, 30 * k, 15 * k, 25 * k + sh * 6)
    p['Head'] = [(X, -18 * k + sh * 3)]
    p['Hips'] = [(X, -14 * k)]
    cannon(p, 30 * k, sh * 5)
    legs(p, lambda p, i, n: leg_pose(p, i, n, spread=8 * k, lift=(14 * k if i == 1 else 0)))
    p['root'] = (0, .08 * k, .22 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base()
    for n in 'LR': arm(p, n, 30 * k, 20 * k, -12 * k, 20 * k)
    p['Head'] = [(X, -14 * k), (Z, 10 * k)]
    cannon(p, -12 * k, 10 * k)
    p['Hips'] = [(X, -8 * k), (Y, 6 * k)]
    p['root'] = (0, .25 * k, .08 * k)
    return p


def topple(t):
    """Flipped on its back: legs paddle at the air, then it rocks over and rights itself."""
    fall = seg(t, 0, .15); up = seg(t, .8, .97); k = fall * (1 - up); th = t * 22 * math.tau
    kick = k * (1 - seg(t, .65, .78))
    p = base()
    p['Hips'] = [(Y, 165 * k)]
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=40 * k + S(th + i * 1.7 + (n == 'L') * 2) * 28 * kick, curl=30 * k))
    for n in 'LR': arm(p, n, 30 * k + S(th + (n == 'L') * 2) * 25 * kick, 20 * k, 0, 30 * kick)
    cannon(p, -10 * k, S(th * .5) * 18 * kick)
    p['Head'] = [(X, S(th * .5) * 8 * kick)]
    p['root'] = (0, 0, .25 * k)
    return p


def dead(t):
    fall = seg(t, 0, .45)
    p = base()
    p['Hips'] = [(Y, 14 * fall), (X, 6 * fall)]
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=-8 * fall, curl=60 * fall))
    for n in 'LR': arm(p, n, -10 * fall, 30 * fall, -20 * fall, 40 * fall)
    p['Head'] = [(X, 20 * fall)]
    cannon(p, -20 * fall, 12 * fall)
    p['root'] = (0, 0, -.42 * fall)
    return p


ACTIONS = [('idle', 2.4, idle), ('walk', 1.2, gait(.6, 12, 18)), ('run', .8, gait(1., 16, 24)),
           ('swipe', 1.52, swipe), ('smash', 2.0, smash), ('rush', 1.6, rush), ('brood', 2.9, brood),
           ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.2, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn)
kit.export(OUT, PREVIEW, 'scarab.blend')
