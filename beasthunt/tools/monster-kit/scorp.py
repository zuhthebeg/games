"""Sand-tail Scorpion (모래꼬리 전갈) — a great desert scorpion, original Beast Hunt monster.

Chapter 4 opens at the edge of the dunes, and the dunes have a gatekeeper: a low, wide
scorpion of sun-bleached sand plates banded with dark umber, eight spiky legs, two heavy
pincers and a long segmented tail that arches over its back to an amber venom bulb. It
snaps and slams with the pincers, rakes the tail round, stabs the sting far forward (the
strike leaves a puddle of venom), and drives the tail into the sand to open a whirlpool
that drags hunters to its centre before it bursts. Breakable: the fangs and brow spikes
(head), the pincer fingers (arms) and the sting barb and venom bulb (tail).

Hand-off (draft for Astra, see docs/plans/beasthunt-collab.md):
- Breakable parts: BRK_head_tipF{L,R} (fangs), BRK_head_tip{L,R}{0,1} (brow spikes), core
  BRK_head_stub; BRK_arms_tip{L,R}{F,M} (pincer fingers), cores BRK_arms_stub{L,R};
  BRK_tail_tipBulb, BRK_tail_tipBarb, BRK_tail_tipSpur{0,1,2} (sting), core BRK_tail_stub.
- Clips (one glTF animation each): idle walk run swipe(bite) smash(stomp) spin(sweep)
  rush(charge) sting whirl roar flinch topple dead. sting = .85 s windup, .3 s stab, .9 s
  recover; whirl = 1.0 / .4 / 1.0 (the tail rams the sand at the start of the active part).
- Size: 3.6 model units from the floor to the top of the tail arch, 5.5 long from pincer tips
  to tail bend, 4.5 wide across the legs; the game scales it to dims.h * 2 * scale.
- Floor point: leg tips on z = 0, origin under the body centre, facing -Y in Blender (+Z in glTF).

Run:  python scorp.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import bmesh
from kit import V, X, Y, Z, S, C, bone, ball, tube, seg, mirror, phases, to_bone, horn, crystal, ico, material
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'DuneScorpion.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(27)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .55, 1.0), (0, -.25, 1.05))
bone('Chest', (0, -.25, 1.05), (0, -1.0, 1.08), 'Hips')
bone('Head', (0, -1.0, 1.08), (0, -1.45, 1.05), 'Chest')
# The tail: five segments arching up and over the back, then the sting bone pointing forward.
TP = [V(0, 1.0, 1.05), V(0, 1.65, 1.38), V(0, 2.02, 2.02), V(0, 1.94, 2.72), V(0, 1.5, 3.18), V(0, .95, 3.3)]
STING_TIP = V(0, .58, 2.98)
for i in range(5): bone(f'Tail{i + 1}', TP[i], TP[i + 1], 'Hips' if i == 0 else f'Tail{i}')
bone('Sting', TP[5], STING_TIP, 'Tail5')

# Pincers: shoulder -> elbow -> wrist -> palm (fixed finger) + the moving finger.
CLAW = {}
for s, n in ((1, 'L'), (-1, 'R')):
    sh = V(.55 * s, -1.0, 1.0); el = V(1.25 * s, -1.42, 1.22); wr = V(1.08 * s, -2.12, 1.05)
    palm = wr + V(-.05 * s, -.55, 0); tip = palm + V(-.12 * s, -.62, -.02)
    hinge = wr + V(.02 * s, -.38, -.2); ftip = hinge + V(-.08 * s, -.78, -.04)
    CLAW[n] = (sh, el, wr, palm, tip, hinge, ftip)
    bone(f'ArmA.{n}', sh, el, 'Chest')
    bone(f'ArmB.{n}', el, wr, f'ArmA.{n}')
    bone(f'Claw.{n}', wr, palm, f'ArmB.{n}')
    bone(f'Pinch.{n}', hinge, ftip, f'Claw.{n}')

# Eight walking legs from the body rim, fanning from forward to back.
LEGS = [(1, -.6, (.86, -.5)), (2, -.2, (1., -.15)), (3, .2, (1., .2)), (4, .58, (.8, .6))]
LEGPTS = {}
for i, y0, (dx, dy) in LEGS:
    d = Vector((dx, dy, 0)).normalized()
    for s, n in ((1, 'L'), (-1, 'R')):
        dd = Vector((d.x * s, d.y, 0))
        root = Vector((.62 * s, y0, .98))
        knee = root + dd * .78 + V(0, 0, .52)
        foot = root + dd * 1.42 + V(0, 0, -.5)
        tip = root + dd * 1.62 + V(0, 0, -.97)
        LEGPTS[(i, n)] = (root, knee, foot, tip, dd)
        bone(f'Leg{i}A.{n}', root, knee, 'Hips' if i > 2 else 'Chest')
        bone(f'Leg{i}B.{n}', knee, foot, f'Leg{i}A.{n}')
        bone(f'Leg{i}C.{n}', foot, tip, f'Leg{i}B.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, -.55, 1.08), .74, 1.25, 1.15, .6)      # head-chest shield
ball(V(0, .05, 1.08), .72, 1.2, .95, .6)          # front belly plates
ball(V(0, .5, 1.07), .66, 1.1, .9, .58)
ball(V(0, .9, 1.06), .5, 1.0, .9, .55)           # narrowing toward the tail
ball(V(0, -.1, .82), .62, 1.15, 1.5, .4)          # underside
ball(V(0, -1.12, 1.0), .3, 1.2, .8, .7)           # mouth block
for s in (1, -1):
    ball(V(.55 * s, -1.0, 1.0), .22)              # pincer sockets
    for _, y0, _d in LEGS: ball(V(.62 * s, y0, .98), .16)


def sandy(p, n, c):
    """Sun-bleached sand plates, dark umber bands across the back, a pale belly."""
    if n.z < -.4: return c.lerp(Vector((.86, .76, .58)), .55)
    band = (math.sin(p.y * 7.4) + 1) * .5
    rim = min(1., abs(p.x) / 1.1)
    return c.lerp(Vector((.2, .12, .06)), band * .35 * (n.z > .3) + rim * .25)

body = kit.make_body('Scorp', ((.5, .36, .2), (.74, .57, .33), (.88, .74, .5), (.32, .2, .1)), groove=2.6, ratio=.12, colour_fn=sandy)
rig = kit.make_rig('Scorp', body, rigid=[b for b in kit.B if b.startswith(('Leg', 'Arm', 'Claw', 'Pinch', 'Tail', 'Sting'))])

# ---------------------------------------------------------------- hard parts
PLATE = material('ScorpPlate', (.72, .55, .3), rough=.5, metal=.05)
DARK = material('ScorpDark', (.2, .12, .07), rough=.35, metal=.15)
TIP = material('ScorpTip', (.1, .06, .04), rough=.25, metal=.2)
VENOM = material('ScorpVenom', (1., .66, .22), (1., .55, .12), 4.)
EYE = material('ScorpEye', (1., .85, .4), (1., .7, .25), 3.5)
CORE = material('ScorpCore', (1., .7, .3), (1., .6, .2), 2.2)

# Back: a ridge of dark plate crests along the spine (fixed).
for j in range(7):
    y = -.9 + j * .3; z = 1.42 - abs(y + .1) * .08
    to_bone(crystal(f'crest{j}', V(0, y, z - .06), V(0, y + .12, z + .16 + (j % 2) * .05), .1, DARK, sides=4, flat=.5), 'Chest' if y < -.2 else 'Hips')
    for o in (-.32, .32):
        to_bone(crystal(f'plate{j}{o}', V(o, y, z - .16), V(o * 1.25, y + .1, z - .02), .07, PLATE, sides=4, flat=.4), 'Chest' if y < -.2 else 'Hips')

# Head: a cluster of glowing eyes, two fangs (chelicerae) and brow spikes (head breaks).
for s, n in ((1, 'L'), (-1, 'R')):
    to_bone(ico(f'eye{n}', V(.1 * s, -.86, 1.52), .07, EYE), 'Head')
    for j in range(3): to_bone(ico(f'eyeS{n}{j}', V((.42 + j * .07) * s, -1.12 + j * .06, 1.3), .035, EYE), 'Head')
    to_bone(horn(f'BRK_head_tipF{n}', [V(.12 * s, -1.3, 1.0), V(.14 * s, -1.52, .96), V(.06 * s, -1.66, .84)], [.08, .06, 0], TIP, 5), 'Head')
    for j in range(2):
        b = V((.2 + j * .2) * s, -1.15 + j * .1, 1.42)
        to_bone(crystal(f'BRK_head_tip{n}{j}', b, b + V(.1 * s, -.3, .28), .07, DARK, sides=4, flat=.5), 'Head')
to_bone(ico('BRK_head_stub', V(0, -1.2, 1.25), .1, CORE), 'Head')

# Pincers: armoured segments, a heavy palm with a fixed and a moving finger. The fingers
# snap off and leave the glowing palm core.
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, palm, tip, hinge, ftip = CLAW[n]
    to_bone(horn(f'armA{n}', [sh, sh.lerp(el, .5) + V(0, 0, .1), el], [.15, .18, .15], PLATE, 7), f'ArmA.{n}')
    to_bone(ico(f'elbow{n}', el, .16, DARK), f'ArmA.{n}')
    to_bone(horn(f'armB{n}', [el, el.lerp(wr, .5) + V(.06 * s, 0, .06), wr], [.15, .2, .22], PLATE, 7), f'ArmB.{n}')
    to_bone(horn(f'palm{n}', [wr, wr.lerp(palm, .45) + V(0, 0, .04), palm], [.24, .36, .3], PLATE, 8), f'Claw.{n}')
    to_bone(horn(f'BRK_arms_tip{n}F', [palm + V(0, 0, .04), palm.lerp(tip, .5) + V(.05 * s, 0, .08), tip], [.22, .14, 0], TIP, 6), f'Claw.{n}')
    to_bone(horn(f'BRK_arms_tip{n}M', [hinge, hinge.lerp(ftip, .55) + V(0, 0, -.08), ftip], [.16, .12, 0], TIP, 6), f'Pinch.{n}')
    for j in range(3):
        b = wr.lerp(palm, .15 + j * .3) + V(.08 * s, 0, .25)
        to_bone(crystal(f'knob{n}{j}', b, b + V(.06 * s, .04, .14), .06, DARK, sides=4), f'Claw.{n}')
    to_bone(ico(f'BRK_arms_stub{n}', palm + V(0, -.08, 0), .15, CORE), f'Claw.{n}')

# Legs: three tapering segments, dark joints, sharp tips.
for (i, n), (root, knee, foot, tip, dd) in LEGPTS.items():
    r0 = .14 - i * .007
    to_bone(horn(f'leg{i}a{n}', [root, root.lerp(knee, .5) + V(0, 0, .06), knee], [r0, r0 * 1.15, r0 * .85], PLATE, 6), f'Leg{i}A.{n}')
    to_bone(ico(f'knee{i}{n}', knee, r0 * .95, DARK), f'Leg{i}A.{n}')
    to_bone(horn(f'leg{i}b{n}', [knee, knee.lerp(foot, .5) + dd * .08, foot], [r0 * .8, r0 * .72, r0 * .55], PLATE, 6), f'Leg{i}B.{n}')
    to_bone(horn(f'leg{i}c{n}', [foot, foot.lerp(tip, .5), tip], [r0 * .5, r0 * .35, .012], TIP, 5), f'Leg{i}C.{n}')

# Tail: thick banded segments with a pair of knobs each, then the bulb and the barb (tail breaks).
for i in range(5):
    a, b = TP[i], TP[i + 1]; r = .27 - i * .025
    to_bone(horn(f'tail{i}', [a, a.lerp(b, .5), b], [r, r * 1.1, r * .9], PLATE if i % 2 == 0 else DARK, 8), f'Tail{i + 1}')
    to_bone(ico(f'joint{i}', b, r * .85, DARK), f'Tail{i + 1}')
    for s in (1, -1):
        k = a.lerp(b, .5) + V(r * .9 * s, 0, 0)
        to_bone(crystal(f'tknob{i}{s}', k, k + V(.12 * s, 0, .08), .05, DARK, sides=4), f'Tail{i + 1}')
bulb = TP[5].lerp(STING_TIP, .35)
to_bone(ico('BRK_tail_stub', TP[5], .14, CORE), 'Sting')
to_bone(ico('BRK_tail_tipBulb', bulb, .24, VENOM), 'Sting')
to_bone(horn('BRK_tail_tipBarb', [bulb + V(0, -.12, -.06), bulb.lerp(STING_TIP, .6), STING_TIP + V(0, -.12, -.18)], [.11, .07, 0], TIP, 6), 'Sting')
for j, (dx, dz) in enumerate(((.12, .1), (-.12, .1), (0, .2))):
    to_bone(crystal(f'BRK_tail_tipSpur{j}', bulb + V(dx, 0, dz), bulb + V(dx * 1.6, .1, dz + .22), .045, DARK, sides=4), 'Sting')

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
    for i in (1, 2, 3, 4):
        for n in 'LR': fn(p, i, n)


def claw(p, n, raise_=0., out=0., reach=0., open_=0., wrist=0.):
    """raise_ lifts the arm, out swings it outward, reach straightens it forward,
    open_ drops the moving finger (0..1), wrist bends the palm down."""
    s = 1 if n == 'L' else -1
    p[f'ArmA.{n}'] = mirror([(X, -raise_), (Z, -out)], s)
    p[f'ArmB.{n}'] = mirror([(X, -reach * .6), (Z, reach * .35)], s)
    p[f'Claw.{n}'] = [(X, wrist)]
    p[f'Pinch.{n}'] = [(X, 36 * open_)]


def tail(p, curl=0., side=0., sting=0., spread=None):
    """curl (+) bends every segment forward over the back, side swings it round (yaw),
    sting (+) cocks the barb further forward. spread weights the curl along the tail."""
    w = spread or (.6, .8, 1., 1.1, 1.2)
    for i in range(5): p[f'Tail{i + 1}'] = [(X, curl * w[i]), (Z, side * (.5 + i * .2))]
    p['Sting'] = [(X, sting)]


def base():
    p = {}
    legs(p, lambda p, i, n: leg_pose(p, i, n))
    for n in 'LR': claw(p, n, 6, 0, 0, .1)
    tail(p)
    return p


def idle(t):
    ph = t * math.tau; br = S(ph); p = base()
    for n, o in (('L', 0), ('R', 1.6)): claw(p, n, 8 + 4 * S(ph + o), 2 * S(ph * .5 + o), 0, .1 + .25 * max(0, S(ph * 2 + o)))
    tail(p, 3 * br, 6 * S(ph * .5), 8 * S(ph * 2))
    p['Head'] = [(Z, 4 * S(ph * .5))]
    p['root'] = (0, 0, br * .02)
    return p


def gait(speed, amp, lift):
    def f(t):
        ph = t * math.tau; p = base()
        for i in (1, 2, 3, 4):
            for n in 'LR':
                off = 0 if (i % 2 == 1) == (n == 'L') else math.pi
                a = ph * 2 + off
                leg_pose(p, i, n, lift=max(0., S(a)) * lift, swing=C(a) * amp)
        for n, o in (('L', 0), ('R', math.pi)): claw(p, n, 14 + 4 * S(ph * 2 + o), 4, 8 * speed, .1)
        tail(p, 6 * speed + 3 * S(ph * 2), 5 * S(ph), 6 * speed)
        p['Hips'] = [(Z, S(ph * 2) * 2 * speed)]
        p['root'] = (0, 0, abs(S(ph * 2)) * .04 * speed)
        return p
    return f


W_SNAP = phases(.55, .22, .75)
def swipe(t):
    """Pincer snap: both claws draw back wide open, then lunge in and slam shut."""
    a0, a1 = W_SNAP; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .06)); hit = seg(t, a0, a0 + .06) * (1 - seg(t, a1 + .15, 1))
    shut = seg(t, a0 + .02, a0 + .08)
    p = base()
    for n in 'LR': claw(p, n, 18 * k + 4 * hit, 25 * k - 12 * hit, -20 * k + 40 * hit, k + hit * (1 - shut) + .1, -8 * k + 8 * hit)
    tail(p, -8 * k + 6 * hit, 0, 10 * k)
    p['Chest'] = [(X, -4 * k + 5 * hit)]
    p['root'] = (0, .2 * k - .5 * hit, 0)
    return p


W_SLAM = phases(.9, .15, .95)
def smash(t):
    """Pincer slam: both claws rise high and hammer the sand together."""
    a0, a1 = W_SLAM; up = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .05)); hit = seg(t, a0, a0 + .05) * (1 - seg(t, a1 + .15, 1))
    p = base()
    for n in 'LR': claw(p, n, 70 * up - 30 * hit, -5 * up, 8 * up + 25 * hit, .6 * up, -20 * up + 30 * hit)
    legs(p, lambda p, i, n: leg_pose(p, i, n, spread=-6 * up + 10 * hit))
    tail(p, -10 * up + 8 * hit, 0, 12 * up)
    p['Hips'] = [(X, -6 * up + 5 * hit)]
    p['root'] = (0, .1 * up, .18 * up - .2 * hit)
    return p


W_RAKE = phases(.8, .55, .9)
def spin(t):
    """Tail rake: the tail swings out to one side, then lashes round low (the game turns the root)."""
    a0, a1 = W_RAKE; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); w = seg(t, a0, a1)
    p = base()
    for n in 'LR': claw(p, n, 10, 20 * k, 10 * k, .4 * k, 0)
    tail(p, -25 * k, 40 * k - 80 * w * (1 - seg(t, a1, 1)), -10 * k)
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=max(0., S(t * 8 * math.tau + i + (n == 'L') * 3)) * 14 * w * (1 - seg(t, a1, 1))))
    p['Hips'] = [(Z, -10 * k + 20 * w * k)]
    p['root'] = (0, 0, -.08 * k)
    return p


def rush(t):
    """Charge: pincers forward like a ram, tail cocked high, legs a blur."""
    p = gait(1.2, 20, 26)(t * 3 % 1)
    for n in 'LR': claw(p, n, 10, -8, 35, .5, 10)
    tail(p, 14, 0, 20)
    return p


W_STING = phases(.85, .3, .9)
def sting(t):
    """Sting: the tail coils back, then whips over the head and stabs far forward."""
    a0, a1 = W_STING; cock = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .05)); stab = seg(t, a0, a0 + .05) * (1 - seg(t, a1 + .2, 1))
    shake = S(t * 50) * cock * .5
    p = base()
    for n in 'LR': claw(p, n, 12 + 10 * cock, 25 * cock + 10 * stab, -10 * cock, .3 + .4 * cock, 0)
    tail(p, -14 * cock + 34 * stab, shake * 4, -20 * cock + 45 * stab, (.4 + .9 * stab, .7 + .4 * stab, 1. - .8 * stab, 1.2 - 1.9 * stab, 1.3 - 2.1 * stab))
    legs(p, lambda p, i, n: leg_pose(p, i, n, spread=8 * cock - 4 * stab, lift=(-8 if i == 4 else 6) * stab))
    p['Hips'] = [(X, 6 * cock - 8 * stab)]
    p['root'] = (0, .25 * cock - .45 * stab, -.08 * cock - .1 * stab)
    return p


W_WHIRL = phases(1.0, .4, 1.0)
def whirl(t):
    """Whirlpool: legs dig in, the tail spins like a drill overhead, then rams into the sand."""
    a0, a1 = W_WHIRL; dig = seg(t, 0, a0) * (1 - seg(t, a1, 1)); ram = seg(t, a0, a0 + .08) * (1 - seg(t, a1 + .15, 1))
    drill = S(t * 9 * math.tau) * dig * (1 - ram)
    p = base()
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=-10 * dig, spread=14 * dig, curl=10 * dig))
    for n in 'LR': claw(p, n, -8 * dig, 30 * dig, 10 * dig, .2, 25 * dig)
    tail(p, -10 * dig + 40 * ram, 22 * drill, 15 * drill + 30 * ram)
    p['Hips'] = [(X, -5 * dig + 10 * ram)]
    p['root'] = (0, 0, -.18 * dig - .06 * ram)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base()
    for n in 'LR': claw(p, n, 55 * k, 35 * k, 15 * k, 1.0 * k + .1, -15 * k + sh * 6)
    tail(p, 10 * k, sh * 6, 25 * k)
    p['Hips'] = [(X, -10 * k)]
    legs(p, lambda p, i, n: leg_pose(p, i, n, spread=8 * k))
    p['root'] = (0, .1 * k, .22 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base()
    for n in 'LR': claw(p, n, 28 * k, -15 * k, -15 * k, .5 * k, 20 * k)
    tail(p, -15 * k, 10 * k, -10 * k)
    p['Hips'] = [(X, -8 * k), (Y, 6 * k)]
    p['root'] = (0, .25 * k, .08 * k)
    return p


def topple(t):
    """Flipped on its side: legs kick at the air, tail thrashing, then it rights itself."""
    fall = seg(t, 0, .15); up = seg(t, .8, .97); k = fall * (1 - up); th = t * 24 * math.tau
    kick = k * (1 - seg(t, .6, .75))
    p = base()
    p['Hips'] = [(Y, 70 * k)]
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=95 * k + S(th + i * 1.7) * 6 * kick, curl=70 * k) if n == 'L' else
         leg_pose(p, i, n, lift=20 * k + S(th + i * 1.7) * 25 * kick, curl=20 * k))
    for n in 'LR': claw(p, n, 20 * k + S(th + (n == 'L')) * 15 * kick, 20 * k, 0, .8 * kick)
    tail(p, -20 * k, S(th * .5) * 25 * kick, 0)
    p['root'] = (0, 0, -.2 * k)
    return p


def dead(t):
    fall = seg(t, 0, .45)
    p = base()
    p['Hips'] = [(Y, 10 * fall), (X, 5 * fall)]
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=-6 * fall, curl=55 * fall))
    for n in 'LR': claw(p, n, 4 * fall, 40 * fall, 15 * fall, .6 * fall)
    tail(p, -45 * fall, 30 * fall, -20 * fall, (1., .9, .6, .3, .2))
    p['root'] = (0, 0, -.4 * fall)
    return p


ACTIONS = [('idle', 2.4, idle), ('walk', 1.2, gait(.6, 12, 16)), ('run', .8, gait(1., 16, 22)),
           ('swipe', 1.52, swipe), ('smash', 2.0, smash), ('spin', 2.25, spin), ('rush', 1.6, rush),
           ('sting', 2.05, sting), ('whirl', 2.4, whirl), ('roar', 1.75, roar), ('flinch', .95, flinch),
           ('topple', 4.2, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn)
kit.export(OUT, PREVIEW, 'scorp.blend')
