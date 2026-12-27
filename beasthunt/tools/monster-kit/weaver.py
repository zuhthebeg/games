"""Swamp Weaver (독그물) — eight-legged marsh spider, original Beast Hunt monster.

Soft cephalothorax + swollen abdomen are one metaball sculpt skinned to the spine;
each leg segment is a rigid chitin shell riding its own bone (a real exoskeleton,
so joints never smear). Breakable: fangs (head), hooked forelegs (arms) and the
venom-sac spikes on the abdomen (tail).

Run:  python weaver.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import V, X, Y, Z, S, C, bone, ball, tube, seg, sm, mirror, phases, to_bone, horn, crystal, ico, join, material
from mathutils import Vector, noise

OUT = sys.argv[1] if len(sys.argv) > 1 else 'SwampWeaver.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(11)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .35, 1.45), (0, -.15, 1.5))
bone('Chest', (0, -.15, 1.5), (0, -.95, 1.52), 'Hips')
bone('Head', (0, -.95, 1.52), (0, -1.65, 1.4), 'Chest')
bone('Abdomen', (0, .35, 1.45), (0, 1.45, 1.95), 'Hips')
bone('Abdomen2', (0, 1.45, 1.95), (0, 2.55, 1.6), 'Abdomen')
kit.side_bones(lambda s, n, x: (
    bone(f'Fang.{n}', (x(.22), -1.7, 1.3), (x(.14), -2.0, .78), 'Head'),
    bone(f'Palp.{n}', (x(.38), -1.5, 1.3), (x(.55), -2.1, 1.0), 'Head')))
# Leg roots on the thorax rim, outward directions (front pair reaches forward, hind pair back).
LEGS = [(1, -.85, (.55, -.84)), (2, -.62, (.95, -.3)), (3, -.38, (.95, .32)), (4, -.12, (.6, .8))]
LEGPTS = {}
for i, y0, (dx, dy) in LEGS:
    d = Vector((dx, dy, 0)).normalized()
    reach = 3.05 if i == 1 else 2.7 if i in (2, 3) else 2.9
    for s, n in ((1, 'L'), (-1, 'R')):
        dd = Vector((d.x * s, d.y, 0))
        root = Vector((.42 * s, y0, 1.5))
        knee = root + dd * reach * .42 + V(0, 0, 1.05 if i != 1 else 1.2)
        foot = root + dd * reach * .86 + V(0, 0, -1.05)
        tip = root + dd * reach + V(0, 0, -1.46)
        LEGPTS[(i, n)] = (root, knee, foot, tip, dd)
        bone(f'Leg{i}A.{n}', root, knee, 'Chest')
        bone(f'Leg{i}B.{n}', knee, foot, f'Leg{i}A.{n}')
        bone(f'Leg{i}C.{n}', foot, tip, f'Leg{i}B.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, -.55, 1.55), .82, .92, 1.1, .62)              # cephalothorax shield
ball(V(0, -1.15, 1.5), .55, .9, .8, .72)                # head lobe
ball(V(0, -1.38, 1.68), .28, 1.3, .6, .5)               # brow over the eye cluster
ball(V(0, -.5, 1.2), .5, .9, 1.0, .5)                   # sternum underside
tube((0, -.05, 1.52), (0, .45, 1.6), .28, .32)          # pedicel (waist)
ball(V(0, 1.4, 1.95), 1.25, .95, 1.05, .82)             # abdomen
ball(V(0, 2.15, 1.85), .95, .9, 1.0, .82)
ball(V(0, 2.75, 1.65), .4, .8, 1, .8)                   # spinneret cone
ball(V(0, .95, 2.7), .4, 1.4, 1, .5, neg=True)          # shallow dorsal saddle
for s in (1, -1):
    ball(V(.2 * s, -1.55, 1.3), .22, .9, 1.1, 1.1)      # chelicera bases


def stripes(p, n, c):
    """Bold moss-yellow chevrons across a near-black abdomen (strong enough to read in a dim
    swamp), pale radial lines on the head shield and a lighter belly."""
    if n.z < -.35: return c.lerp(Vector((.36, .33, .22)), .5)
    if p.y > .5 and n.z > .1:
        w = abs(p.x) * 1.2 + p.y * 1.6
        d = abs(((w * 1.4) % 1.0) - .5)
        band = max(0., 1 - d * 5)
        k = min(1, (p.y - .5) * 2)
        c = c.lerp(Vector((.02, .025, .015)), .5 * k)                     # darker ground between the bands
        c = c.lerp(Vector((.62, .78, .26)), band * .9 * k)                 # pale moss chevrons
        if abs(p.x) < .07: c = c.lerp(Vector((.6, .58, .4)), .6 * k)       # thin pale midline
    elif p.y < .1 and n.z > .3:
        a = math.atan2(p.x, -(p.y + .55))
        ray = max(0., 1 - abs(((a / math.tau * 10) % 1.0) - .5) * 5)
        c = c.lerp(Vector((.5, .48, .32)), ray * .5 * min(1., n.z))
    return c

body = kit.make_body('Weaver', ((.08, .095, .06), (.22, .25, .14), (.42, .38, .26), (.03, .04, .025)), groove=2.6, ratio=.14, colour_fn=stripes)
rig = kit.make_rig('Weaver', body, rigid=[b for b in kit.B if b.startswith(('Leg', 'Fang', 'Palp'))])

# ---------------------------------------------------------------- hard parts
SHELL = material('WeaverShell', (.06, .075, .05), rough=.32, metal=.1)
BAND = material('WeaverBand', (.25, .3, .12), rough=.45)
FANG = material('WeaverFang', (.82, .86, .7), (.25, .9, .2), .25, .3)
VENOM = material('WeaverVenom', (.3, .78, .18), (.35, 1., .2), .9, .2)
EYE = material('WeaverEye', (1., .35, .25), (1., .25, .15), 3.)
PALE = material('WeaverPale', (.58, .55, .38), rough=.55)

for (i, n), (root, knee, foot, tip, dd) in LEGPTS.items():
    s = 1 if n == 'L' else -1
    r0 = .25 if i == 1 else .2
    up = (knee - root); mid = root.lerp(knee, .55) + V(0, 0, .06)
    to_bone(horn(f'leg{i}a{n}', [root, root.lerp(knee, .25) + V(0, 0, .05), mid, knee], [r0 * .9, r0 * 1.15, r0, r0 * .78], SHELL, 7), f'Leg{i}A.{n}')
    to_bone(ico(f'knee{i}{n}', knee, r0 * .85, BAND), f'Leg{i}A.{n}')
    to_bone(horn(f'leg{i}b{n}', [knee, knee.lerp(foot, .5) + dd * .08, foot], [r0 * .72, r0 * .62, r0 * .5], SHELL, 7), f'Leg{i}B.{n}')
    if i == 1:
        # Hooked foreleg: a serrated sickle where the tarsus would be. Breaks off.
        hook = [foot, foot.lerp(tip, .45) + V(0, 0, .12), tip + dd * .05 + V(0, 0, .18), tip - dd * .15 + V(0, -.05, .02)]
        to_bone(horn(f'BRK_arms_tip{n}', hook, [.14, .15, .1, 0], FANG, 6), f'Leg1C.{n}')
        for k in range(3):
            p = foot.lerp(tip, .3 + k * .2) + V(0, 0, .12)
            to_bone(crystal(f'BRK_arms_tipS{n}{k}', p, p + V(0, 0, .38) - dd * .05, .06, FANG, sides=4), f'Leg1C.{n}')
        to_bone(ico(f'BRK_arms_stub{n}', foot, .16, VENOM), f'Leg1B.{n}')
    else:
        to_bone(horn(f'leg{i}c{n}', [foot, foot.lerp(tip, .5), tip], [r0 * .45, r0 * .32, .015], SHELL, 6), f'Leg{i}C.{n}')
    # Bristle spines on the femur.
    for k in range(2):
        p = root.lerp(knee, .4 + k * .3) + V(0, 0, r0 * .7)
        to_bone(crystal(f'sp{i}{n}{k}', p, p + V(0, 0, .3) - dd * .08, .05, SHELL, sides=4), f'Leg{i}A.{n}')
    # Pale bands at each joint and mid-femur so the legs read as jointed in a dark swamp,
    # and a row of bristles down the tibia.
    for k, (q0, q1, rr, bn) in enumerate(((root, knee, r0 * 1.12, f'Leg{i}A.{n}'), (knee, foot, r0 * .7, f'Leg{i}B.{n}'))):
        dq = (q1 - q0).normalized()
        for t0 in ((.62,) if k == 0 else (.08, .9)):
            c0 = q0.lerp(q1, t0); to_bone(horn(f'band{i}{n}{k}{int(t0 * 10)}', [c0 - dq * .06, c0 + dq * .06], [rr * (.98 if k == 0 else 1.05)] * 2, PALE, 7), bn)
    for k in range(3):
        p = knee.lerp(foot, .25 + k * .22) + V(0, 0, r0 * .55)
        to_bone(crystal(f'hair{i}{n}{k}', p, p + V(0, 0, .2) + dd * .1, .028, SHELL, sides=3), f'Leg{i}B.{n}')

# Fangs (chelicerae tips) break off; the gland bases stay and glow.
for s, n in ((1, 'L'), (-1, 'R')):
    h, t, _ = kit.B[f'Fang.{n}']
    to_bone(horn(f'BRK_head_tip{n}', [h, h.lerp(t, .5) + V(.04 * s, -.08, 0), t + V(0, .06, 0)], [.15, .12, 0], FANG, 6), f'Fang.{n}')
    to_bone(ico(f'BRK_head_stub{n}', h + V(0, .04, .06), .15, VENOM), 'Head')
    ph, pt, _ = kit.B[f'Palp.{n}']
    to_bone(horn(f'palp{n}', [ph, ph.lerp(pt, .5) + V(0, 0, .1), pt], [.09, .08, .05], SHELL, 5), f'Palp.{n}')
# Eye cluster: two big front eyes and six small ones.
eyes = []
for s in (1, -1):
    for (x, y, z, r) in ((.13, -1.6, 1.72, .1), (.3, -1.5, 1.78, .07), (.38, -1.36, 1.86, .055), (.2, -1.44, 1.9, .06)):
        eyes.append(ico(f'eye{s}{x}', (x * s, y, z), r, EYE))
to_bone(join(eyes, 'WeaverEyes'), 'Head')
# Abdomen: venom sacs with spikes on the rear (breaks: spikes snap, sacs stay lit).
sacs = []
for (x, y, z, r) in ((.55, 2.0, 2.5, .22), (-.55, 2.0, 2.5, .22), (0, 2.5, 2.4, .2), (.4, 1.35, 2.9, .17), (-.4, 1.35, 2.9, .17)):
    sacs.append(ico(f'sac{x}{y}', (x, y, z), r, VENOM))
to_bone(join(sacs, 'BRK_tail_stub'), 'Abdomen2')
for k, (x, y, z, h) in enumerate(((.55, 2.0, 2.58, .85), (-.55, 2.0, 2.58, .85), (0, 2.5, 2.48, .75), (.4, 1.35, 2.98, .7), (-.4, 1.35, 2.98, .7), (0, .95, 2.95, .55))):
    b = V(x, y, z); tipp = b + V(x * .5, .25, h)
    to_bone(crystal(f'BRK_tail_tip{k}', b, tipp, .11, FANG, sides=5, bend=(0, .12, 0)), 'Abdomen2' if y > 1.5 else 'Abdomen')
to_bone(crystal('spinneret', V(0, 2.75, 1.65), V(0, 3.2, 1.5), .14, SHELL, sides=6), 'Abdomen2')

# ---------------------------------------------------------------- animation
def leg_pose(p, i, n, lift=0., swing=0., spread=0., curl=0.):
    """Rotate a leg about its own hinge: lift (+up), swing (+forward), spread (+outward), curl (+tuck)."""
    root, knee, foot, tip, dd = LEGPTS[(i, n)]
    hinge = dd.cross(Z).normalized()          # +angle lifts the leg
    sgn = -1 if dd.x > 0 else 1               # +swing moves the foot toward -Y (forward)
    p[f'Leg{i}A.{n}'] = [(hinge, lift + spread * .3), (Z, swing * sgn)]
    p[f'Leg{i}B.{n}'] = [(hinge, -lift * .6 - spread + curl)]
    p[f'Leg{i}C.{n}'] = [(hinge, -lift * .25 + curl * .6)]


def all_legs(p, fn):
    for i in range(1, 5):
        for n in 'LR': fn(p, i, n)


def base(br=0.):
    p = {}
    all_legs(p, lambda p, i, n: leg_pose(p, i, n))
    p['Abdomen'] = [(X, br * 3)]; p['Abdomen2'] = [(X, br * 2)]
    for n in 'LR': p[f'Fang.{n}'] = [(X, br * 4)]; p[f'Palp.{n}'] = [(X, -br * 6)]
    return p


def idle(t):
    br = S(t * math.tau); p = base(br)
    p['root'] = (0, 0, br * .03); p['Head'] = [(Z, S(t * math.tau * 2) * 3)]
    for n, s in (('L', 1), ('R', -1)): p[f'Palp.{n}'] = [(X, -br * 10 + S(t * math.tau * 3 + s) * 6)]
    return p


def gait(speed, amp, lift):
    def f(t):
        ph = t * math.tau; p = base()
        # Alternating tetrapod: L1 R2 L3 R4 against R1 L2 R3 L4.
        for i in range(1, 5):
            for n in 'LR':
                off = 0 if (i % 2 == 1) == (n == 'L') else math.pi
                a = ph + off
                leg_pose(p, i, n, lift=max(0., S(a)) * lift, swing=C(a) * amp)
        p['root'] = (0, 0, abs(S(ph * 2)) * .05 * speed); p['Hips'] = [(Y, S(ph * 2) * 2 * speed)]
        p['Abdomen'] = [(Z, S(ph) * 4 * speed), (X, -2 * speed)]
        return p
    return f


W_BITE = phases(.55, .22, .75)
def swipe(t):
    """Bite: rear the thorax, fangs spread, then lunge down and stab."""
    a0, a1 = W_BITE; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .06)); hit = seg(t, a0, a0 + .06) * (1 - seg(t, a1 + .1, 1))
    p = base()
    p['Hips'] = [(X, -14 * k + 10 * hit)]; p['Chest'] = [(X, -8 * k + 8 * hit)]; p['Head'] = [(X, -10 * k + 14 * hit)]
    for n, s in (('L', 1), ('R', -1)):
        p[f'Fang.{n}'] = [(X, -35 * k + 40 * hit), (Y, 25 * k * s - 10 * hit * s)]
        leg_pose(p, 1, n, lift=55 * k - 10 * hit, swing=30 * k + 20 * hit, spread=10 * k)
        leg_pose(p, 4, n, lift=-8 * k, swing=-10 * k)
    p['root'] = (0, -.45 * hit, .15 * k - .12 * hit)
    return p


W_STOMP = phases(.9, .15, .95)
def smash(t):
    """Foreleg slam: both hooked forelegs high, then hammered into the mud."""
    a0, a1 = W_STOMP; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .04)); hit = seg(t, a0, a0 + .04) * (1 - seg(t, a1 + .15, 1))
    p = base()
    p['Hips'] = [(X, -22 * k + 12 * hit)]; p['Chest'] = [(X, -10 * k + 6 * hit)]
    for n in 'LR':
        leg_pose(p, 1, n, lift=95 * k - 25 * hit, swing=25 * k + 35 * hit, curl=-20 * k)
        leg_pose(p, 2, n, lift=40 * k - 10 * hit, swing=20 * k)
        leg_pose(p, 4, n, lift=-12 * k, spread=-10 * k)
    p['root'] = (0, .2 * k - .3 * hit, .28 * k - .1 * hit)
    return p


def rush(t):
    """Charge: crouch, then skitter flat-out, forelegs raised like a battering ram."""
    w = seg(t, 0, .3); run = seg(t, .28, .34) * (1 - seg(t, .85, 1))
    ph = max(0, t - .3) * 10 * math.tau; p = gait(1, 0, 0)(0)
    for i in range(1, 5):
        for n in 'LR':
            off = 0 if (i % 2 == 1) == (n == 'L') else math.pi
            a = ph + off
            if i == 1: leg_pose(p, 1, n, lift=50 * run + 10 * w, swing=25 * run)
            else: leg_pose(p, i, n, lift=max(0., S(a)) * 40 * run - 15 * w * (1 - run), swing=C(a) * 32 * run)
    p['Hips'] = [(X, 8 * run)]; p['root'] = (0, 0, -.2 * w * (1 - run) + abs(S(ph)) * .06 * run)
    return p


W_WEB = phases(.7, .3, .8)
def web(t):
    """Web volley: the abdomen swings up over the back and the spinnerets fire forward."""
    a0, a1 = W_WEB; k = seg(t, 0, a0); fire = seg(t, a0, a0 + .05) * (1 - seg(t, a1, 1)); back = seg(t, a1, 1)
    up = k * (1 - back)
    p = base()
    p['Abdomen'] = [(X, 75 * up + 8 * fire)]; p['Abdomen2'] = [(X, 50 * up + 15 * fire)]
    p['Hips'] = [(X, 10 * up)]; p['Head'] = [(X, 8 * up)]
    for n in 'LR':
        leg_pose(p, 4, n, lift=-10 * up, swing=-15 * up); leg_pose(p, 3, n, lift=-6 * up)
        leg_pose(p, 1, n, lift=15 * up, swing=10 * up)
    p['root'] = (0, .1 * up, -.08 * up)
    return p


W_POOL = phases(.8, .5, .9)
def pool(t):
    """Venom lob: rear up on the hind legs, abdomen pumps, fangs fling a glob high."""
    a0, a1 = W_POOL; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); fire = seg(t, a0, a0 + .08) * (1 - seg(t, a1, 1))
    pump = S(t * math.tau * 5) * k * (1 - fire)
    p = base()
    p['Hips'] = [(X, -28 * k + 10 * fire)]; p['Chest'] = [(X, -10 * k + 8 * fire)]; p['Head'] = [(X, -15 * k + 25 * fire)]
    p['Abdomen'] = [(X, 18 * k + pump * 4)]; p['Abdomen2'] = [(X, pump * 6)]
    for n, s in (('L', 1), ('R', -1)):
        p[f'Fang.{n}'] = [(X, -30 * k + 30 * fire), (Y, 20 * k * s)]
        leg_pose(p, 1, n, lift=70 * k, swing=10 * k, spread=20 * k)
        leg_pose(p, 2, n, lift=30 * k, spread=10 * k)
    p['root'] = (0, .25 * k, .35 * k)
    return p


W_HOP = phases(.65, .6, .9)
def hop(t):
    """Pounce: skitter back and crouch flat, spring (the game moves the body), land sprawled."""
    a0, a1 = W_HOP; c = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .05)); air = seg(t, a0, a0 + .06) * (1 - seg(t, a1 - .05, a1))
    land = seg(t, a1 - .03, a1 + .02) * (1 - seg(t, a1 + .15, 1))
    p = base()
    for i in range(1, 5):
        for n in 'LR':
            leg_pose(p, i, n, lift=-25 * c + (35 if i < 3 else -25) * air - 18 * land, swing=(18 if i < 3 else -18) * air, spread=12 * land, curl=10 * c)
    p['Hips'] = [(X, 12 * air - 6 * c)]
    for n in 'LR': p[f'Fang.{n}'] = [(X, -30 * air + 20 * land)]
    p['root'] = (0, 0, -.32 * c - .25 * land)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 55) * k
    p = base()
    p['Hips'] = [(X, -30 * k)]; p['Chest'] = [(X, -10 * k)]; p['Head'] = [(X, -10 * k), (Z, sh * 3)]
    for n, s in (('L', 1), ('R', -1)):
        p[f'Fang.{n}'] = [(X, -40 * k), (Y, 30 * k * s)]
        leg_pose(p, 1, n, lift=100 * k + sh * 4, swing=-10 * k, spread=30 * k)
        leg_pose(p, 2, n, lift=60 * k, spread=25 * k)
        leg_pose(p, 4, n, lift=-10 * k)
    p['Abdomen'] = [(X, 25 * k)]; p['root'] = (0, .3 * k, .35 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base()
    p['Hips'] = [(X, -12 * k), (Y, 10 * k)]; p['Head'] = [(X, -15 * k), (Z, -12 * k)]
    all_legs(p, lambda p, i, n: leg_pose(p, i, n, lift=(25 if i < 3 else -8) * k, curl=20 * k))
    p['root'] = (0, .4 * k, .05 * k)
    return p


def topple(t):
    """Legs give out: belly hits the mud, legs splay and flail, then it scrambles up."""
    fall = seg(t, 0, .15); up = seg(t, .8, .97); k = fall * (1 - up); fl = S(t * 30) * k * (1 - seg(t, .6, .72))
    p = base()
    p['Hips'] = [(Y, 18 * k)]
    for i in range(1, 5):
        for n, s in (('L', 1), ('R', -1)):
            leg_pose(p, i, n, lift=35 * k + fl * 18 * (1 if i % 2 else -1) * s, spread=-25 * k, swing=fl * 10)
    p['root'] = (0, 0, -.78 * k)
    return p


def dead(t):
    """The classic dead spider: on its back, legs curled over the belly."""
    fall = seg(t, 0, .35); curl = seg(t, .3, .6)
    p = base()
    p['Hips'] = [(Y, 165 * fall)]; p['root'] = (0, 0, -.35 * fall + .5 * S(fall * math.pi))
    all_legs(p, lambda p, i, n: leg_pose(p, i, n, lift=-45 * curl, curl=-75 * curl))
    p['Abdomen'] = [(X, 10 * curl)]
    return p


ACTIONS = [('idle', 2.4, idle), ('walk', 1.0, gait(.6, 20, 28)), ('run', .55, gait(1., 30, 40)),
           ('swipe', 1.5, swipe), ('smash', 2.0, smash), ('rush', 3.2, rush), ('web', 1.8, web), ('pool', 2.2, pool),
           ('hop', 2.2, hop), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn)
# Chevron glow (#122, 2026-12-27): the moss chevrons are vertex colour on a near-black body and
# vanish in a dark swamp, so each band gets a thin strip laid on the skin by raycasts that glows
# softly the same moss colour. Strips ride the abdomen bone their band sits on; the body mesh is
# untouched. Emission stays at 1.1, where the game still shows it as moss colour and not white.
import bmesh
from mathutils.bvhtree import BVHTree
_bv = BVHTree.FromPolygons([v.co.copy() for v in body.data.vertices], [list(f.vertices) for f in body.data.polygons])
GLOWBAND = material('WeaverGlowBand', (.62, .78, .26), (.55, .85, .22), 1.1, .6)
def band_strip(name, w0, half=.075, nv=15):
    bm = bmesh.new(); rows = []; ys = []
    for dw in (-half, half):
        row = []
        for k in range(nv):
            u = -1 + 2 * k / (nv - 1); hit = None; xm = .9
            for _ in range(14):
                x = u * xm; y = (w0 + dw - abs(x) * 1.2) / 1.6
                hit, nrm, _, _ = _bv.ray_cast(Vector((x, y, 6)), Vector((0, 0, -1)))
                if hit is not None and nrm.z > .1 and y > .55: break
                hit = None; xm *= .88
            if hit is None: return None
            row.append(bm.verts.new(hit + nrm * .012)); ys.append(y)
        rows.append(row)
    for k in range(nv - 1): bm.faces.new([rows[0][k], rows[0][k + 1], rows[1][k + 1], rows[1][k]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = kit._obj(name, bm, GLOWBAND)
    return to_bone(ob, 'Abdomen2' if sum(ys) / len(ys) > 1.45 else 'Abdomen')
for nb in range(1, 8):
    band_strip(f'glowband{nb}', (nb + .5) / 1.4)

kit.export(OUT, PREVIEW, 'weaver.blend')
