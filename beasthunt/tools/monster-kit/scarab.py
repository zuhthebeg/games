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
CRACK = material('ScarabCrack', (1., .5, .12), (1., .42, .08), 3.2)
SCORCH = material('ScarabScorch', (.16, .06, .035), (.55, .12, .03), .2, .5)
EGG = material('ScarabEgg', (1., .72, .3), (1., .55, .15), 3.2)
EYE = material('ScarabEye', (1., .82, .35), (1., .7, .2), 3.5)
CORE = material('ScarabCore', (1., .55, .2), (1., .45, .12), 2.4)

# Shell: two split wing covers (elytra) over the dome, each with a raised keel, a flared rim and
# two glowing magma cracks across it; the split between them glows down the middle (fixed).
def shell_patch(name, c, r, th, ph, keel=None, lip=0., cracks=(), mats=(SHELL, LAVA), thick=.07, depth=.06):
    """Thick ellipsoid patch: th = list of polar params along Y (0..1 of pi), ph = list of angles
    from the top (0) round to the side. keel = (phi, height, width) ridge; lip flares the last ring.
    Each crack (between th[i] and th[i+1]) is cut as a real groove: two scorched walls slope down to
    a glowing floor, closed at both ends, so the light sits inside the shell, not painted on top."""
    rows = []          # (u, crack-row?, groove depth, kind) ; kind: 0 plain, 1 groove wall start, 2 floor start
    for i, u0 in enumerate(th):
        cr = any(i in (k, k + 1) for k in cracks)
        rows.append((u0, cr, 0., 0))
        if i in cracks:
            u1 = th[i + 1]
            rows.append((u0 + (u1 - u0) * .3, True, depth, 1)); rows.append((u0 + (u1 - u0) * .7, True, depth, 2))
    bm = bmesh.new(); grid = []
    J = len(ph)
    for k, sc in enumerate((1., 1. - thick)):
        g2 = []
        for ri, (u0, cr, dp, kind) in enumerate(rows):
            row = []
            for j, f in enumerate(ph):
                u = u0 + (.022 * math.sin(j * 1.9 + (ri if not cr else 0)) if cr else 0.)   # wavy cracks (both walls shift together)
                a = math.pi * u; R = max(.04, math.sin(a)) ** .8
                b = 1. + (keel[1] * math.exp(-((abs(f) - keel[0]) / keel[2]) ** 2) if keel else 0)
                b *= 1. + lip * max(0., (abs(f) - abs(ph[-2])) / max(1e-4, abs(ph[-1]) - abs(ph[-2]))) if abs(f) >= abs(ph[-2]) and lip else 1.
                rr = R * b * sc - (dp if (k == 0 and 0 < j < J - 1) else 0.)
                row.append(bm.verts.new(Vector((c.x + math.sin(f) * rr * r.x, c.y - math.cos(a) * r.y, c.z + math.cos(f) * rr * r.z))))
            g2.append(row)
        grid.append(g2)
    o, n = grid
    I = len(rows)
    for i in range(I - 1):
        kind = rows[i + 1][3] if rows[i + 1][3] else (3 if rows[i][3] == 2 else 0)   # 1 wall in, 2 floor, 3 wall out
        for j in range(J - 1):
            f = bm.faces.new([o[i][j], o[i + 1][j], o[i + 1][j + 1], o[i][j + 1]])
            f.material_index = {0: 0, 1: 2, 2: 1, 3: 2}[kind]
            bm.faces.new([n[i][j + 1], n[i + 1][j + 1], n[i + 1][j], n[i][j]])
    for i in range(I - 1):
        for j in (0, J - 1):
            q = [o[i][j], o[i + 1][j], n[i + 1][j], n[i][j]]
            bm.faces.new(q if j == J - 1 else q[::-1])
    for i in (0, I - 1):
        for j in range(J - 1):
            q = [o[i][j], o[i][j + 1], n[i][j + 1], n[i][j]]
            bm.faces.new(q if i == 0 else q[::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = kit._obj(name, bm, mats[0]); obj.data.materials.append(mats[1]); obj.data.materials.append(mats[2] if len(mats) > 2 else mats[0])
    return obj


EC, ER = V(0, .55, 1.32), V(1.14, 1.38, .94)
ETH = [.12, .2, .28, .36, .415, .455, .52, .6, .68, .735, .775, .82, .88, .93]
EPH = [.07, .28, .5, .72, .94, 1.15, 1.34, 1.48]
for s, n in ((1, 'L'), (-1, 'R')):
    to_bone(shell_patch(f'elytra{n}', EC, ER, ETH, [f * s for f in EPH], keel=(.62, .07, .16), lip=.06, cracks=(4, 9), mats=(SHELL, CRACK, SCORCH)), 'Hips')
# Magma glowing down the split between the covers.
to_bone(horn('seamGlow', [EC + V(0, -math.cos(math.pi * u) * ER.y, max(.04, math.sin(math.pi * u)) ** .8 * ER.z * .94) for u in (.13, .3, .5, .7, .85, .92)],
             [.06, .07, .07, .06, .05, 0], LAVA, 5), 'Hips')
# Pronotum shield: one curved plate over the neck, its front lip curling up under the horn.
to_bone(shell_patch('pronShield', V(0, -.62, 1.28), V(.84, .6, .62), [.08, .2, .35, .5, .65, .8, .92],
                    [-1.6, -1.25, -.9, -.55, -.2, .2, .55, .9, 1.25, 1.6], keel=(.0, .05, .3), lip=.05, mats=(SHELL, LAVA)), 'Chest')
# Pronotum horn (fixed): the upper jaw of the pincer the two horns make.
to_bone(horn('pronHorn', [V(0, -.55, 1.82), V(0, -.95, 2.1), V(0, -1.45, 2.05)], [.17, .1, 0], HORN, 6), 'Chest')
for s in (1, -1):
    to_bone(crystal(f'pronSpur{s}', V(.42 * s, -.6, 1.66), V(.62 * s, -.95, 1.8), .07, HORN, sides=4), 'Chest')

# Head: eyes, short mandibles, the long horn and two brow spikes (head breaks).
for s, n in ((1, 'L'), (-1, 'R')):
    to_bone(ico(f'eye{n}', V(.3 * s, -1.3, 1.28), .075, EYE), 'Head')
    to_bone(horn(f'mand{n}', [V(.16 * s, -1.42, 1.02), V(.22 * s, -1.62, .98), V(.08 * s, -1.74, .92)], [.07, .05, 0], TIP, 5), 'Head')
    to_bone(crystal(f'BRK_head_tipBrow{n}', V(.22 * s, -1.25, 1.4), V(.34 * s, -1.5, 1.62), .06, HORN, sides=4), 'Head')
_horn = [horn('BRK_head_tipHorn', [V(0, -1.36, 1.36), V(0, -1.96, 1.58), V(0, -2.34, 2.12), V(0, -2.3, 2.68), V(0, -2.08, 3.0)], [.36, .29, .2, .11, 0], HORN, 8)]
for sx in (1, -1):   # rhinoceros-beetle fork just under the tip
    _horn.append(horn(f'hornFork{sx}', [V(0, -2.33, 2.42), V(.16 * sx, -2.45, 2.56), V(.27 * sx, -2.44, 2.78)], [.1, .07, 0], HORN, 6))
to_bone(kit.join(_horn, 'BRK_head_tipHorn'), 'Head')
to_bone(ico('BRK_head_stub', V(0, -1.4, 1.42), .13, CORE), 'Head')

# Forelegs: armoured femur, a broad tibia with three spikes, a hooked claw (arms break).
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    to_bone(horn(f'armA{n}', [sh, sh.lerp(el, .5) + V(0, 0, .1), el], [.2, .27, .2], PLATE, 7), f'ArmA.{n}')
    to_bone(ico(f'elbow{n}', el, .21, TIP), f'ArmA.{n}')
    to_bone(horn(f'armB{n}', [el, el.lerp(wr, .45) + V(.08 * s, 0, .06), wr], [.22, .36, .25], PLATE, 7), f'ArmB.{n}')
    for p0 in (el, wr):   # dark joint collars
        dd = (wr - el).normalized(); to_bone(horn(f'armRing{n}{int(p0 == wr)}', [p0 - dd * .06, p0 + dd * .06], [.27, .27], TIP, 7), f'ArmB.{n}')
    for j in range(3):
        b = el.lerp(wr, .25 + j * .27) + V(.17 * s, 0, 0)
        to_bone(crystal(f'BRK_arms_tip{n}{j}', b, b + V(.36 * s, -.1, .14), .07, TIP, sides=4), f'ArmB.{n}')
    to_bone(horn(f'BRK_arms_tip{n}C', [wr, wr.lerp(tip, .55) + V(0, -.12, .05), tip], [.13, .09, 0], TIP, 6), f'Claw.{n}')
    to_bone(ico(f'BRK_arms_stub{n}', wr, .14, CORE), f'Claw.{n}')

# Walking legs: three tapering segments, dark joints, sharp tips.
for (i, n), (root, knee, foot, tip, dd) in LEGPTS.items():
    r0 = .25 - i * .015
    to_bone(horn(f'leg{i}a{n}', [root, root.lerp(knee, .5) + V(0, 0, .08), knee], [r0, r0 * 1.32, r0 * .88], PLATE, 7), f'Leg{i}A.{n}')
    to_bone(ico(f'knee{i}{n}', knee, r0 * 1.05, TIP), f'Leg{i}A.{n}')
    to_bone(horn(f'leg{i}b{n}', [knee, knee.lerp(foot, .45) + dd * .1, foot], [r0 * .9, r0 * .95, r0 * .6], PLATE, 7), f'Leg{i}B.{n}')
    for k, (q0, q1, rr, bn) in enumerate(((knee, foot, r0 * 1.0, f'Leg{i}B.{n}'), (foot, tip, r0 * .68, f'Leg{i}C.{n}'))):
        dq = (q1 - q0).normalized(); to_bone(horn(f'legRing{i}{n}{k}', [q0 - dq * .04, q0 + dq * .06], [rr, rr * .95], TIP, 7), bn)
    to_bone(horn(f'leg{i}c{n}', [foot, foot.lerp(tip, .5), tip], [r0 * .5, r0 * .35, .012], TIP, 5), f'Leg{i}C.{n}')
    for k in range(2):
        b = knee.lerp(foot, .35 + k * .3)
        to_bone(crystal(f'lspur{i}{n}{k}', b, b + dd * .14 + V(0, 0, .1), .03, TIP, sides=4), f'Leg{i}B.{n}')

# Abdomen: banded plates and a clutch of glowing eggs, then the cannon (tail breaks).
to_bone(horn('abdo', [TP[0], TP[0].lerp(TP[1], .5) + V(0, 0, .04), TP[1]], [.36, .38, .3], PLATE, 8), 'Tail1')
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
