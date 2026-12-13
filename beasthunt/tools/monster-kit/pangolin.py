"""Storm Pangolin (번개비늘) — a giant armoured pangolin, original Beast Hunt monster.

Chapter 5 climbs back to the windy cliffs: the gale wing's roost is empty, and the storm it
rode now crackles in the scales of a beast that used to sleep under the ledges. A long low
anteater body covered in overlapping storm-blue plates with charged gold edges, a narrow
snout, huge digging claws and a broad scaled tail. It curls into a ball and ricochets across
the cliff, calls lightning down on hunters who keep their distance, and throws a chain of
lightning that jumps from one hunter to the next. Breakable: the head crest (head), the
digging claws (arms) and the charged tail spines (tail).

Run:  python pangolin.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import V, X, Y, Z, S, C, bone, ball, tube, seg, mirror, phases, to_bone, horn, crystal, ico, material
from mathutils import Vector
import bmesh

OUT = sys.argv[1] if len(sys.argv) > 1 else 'StormPangolin.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(73)

# ---------------------------------------------------------------- skeleton
# Hips sits at the middle of the body so a curled-up roll turns about the ball's centre.
bone('Hips', (0, .35, 1.0), (0, -.35, 1.05))
bone('Chest', (0, -.35, 1.05), (0, -1.05, .98), 'Hips')
bone('Neck', (0, -1.05, .98), (0, -1.5, .9), 'Chest')
bone('Head', (0, -1.5, .9), (0, -2.45, .62), 'Neck')
TAIL = [V(0, .35, 1.0), V(0, 1.1, .9), V(0, 1.8, .68), V(0, 2.45, .45), V(0, 3.0, .3)]
for i in range(4): bone(f'Tail{i + 1}', TAIL[i], TAIL[i + 1], 'Hips' if i == 0 else f'Tail{i}')
ARM, LEG = {}, {}
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = V(.55 * s, -.95, .85), V(.72 * s, -1.08, .45), V(.7 * s, -1.22, .1), V(.74 * s, -1.6, .03)
    ARM[n] = (sh, el, wr, tip)
    bone(f'ArmA.{n}', sh, el, 'Chest'); bone(f'ArmB.{n}', el, wr, f'ArmA.{n}'); bone(f'Hand.{n}', wr, tip, f'ArmB.{n}')
    hip, knee, ank, toe = V(.6 * s, .3, .85), V(.76 * s, .05, .45), V(.74 * s, .32, .1), V(.76 * s, -.02, .03)
    LEG[n] = (hip, knee, ank, toe)
    bone(f'LegA.{n}', hip, knee, 'Hips'); bone(f'LegB.{n}', knee, ank, f'LegA.{n}'); bone(f'Foot.{n}', ank, toe, f'LegB.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, .0, 1.0), 1.0, .82, 1.15, .78)          # long low barrel
ball(V(0, -.85, .98), .75, .85, 1.0, .8)          # chest
ball(V(0, -1.45, .9), .45, .9, 1.0, .85)          # neck
tube(V(0, -1.6, .88), V(0, -2.5, .6), .38, .12)   # tapering snout
for i in range(4): tube(TAIL[i], TAIL[i + 1], .62 - i * .13, .5 - i * .12)
for s in (1, -1):
    hip, knee, ank, toe = LEG['L' if s > 0 else 'R']
    tube(hip, knee, .32, .24); tube(knee, ank, .24, .18); tube(ank, toe, .17, .12)
    sh, el, wr, tip = ARM['L' if s > 0 else 'R']
    tube(sh, el, .3, .24); tube(el, wr, .24, .2); ball(wr + V(0, -.12, -.02), .22, 1.2, 1.5, .6)


def skin(p, n, c):
    """Dusky grey-brown hide, paler belly, a dark muzzle."""
    if n.z < -.35: return c.lerp(Vector((.55, .5, .45)), .55)
    if p.y < -2.0: c = c.lerp(Vector((.08, .07, .07)), .5)
    return c

body = kit.make_body('Pangolin', ((.2, .19, .2), (.3, .28, .29), (.46, .43, .42), (.07, .06, .07)), groove=1.6, ratio=.12, colour_fn=skin)
rig = kit.make_rig('Pangolin', body, rigid=['Hand.L', 'Hand.R'])

# ---------------------------------------------------------------- hard parts
PLATE = material('PangPlate', (.17, .21, .32), rough=.32, metal=.35)
EDGE = material('PangEdge', (1., .85, .3), (1., .82, .25), 2.2, .25)
STORM = material('PangStorm', (1., .95, .5), (1., .9, .35), 4., .2)
CLAW = material('PangClaw', (.22, .2, .17), rough=.3)
EYE = material('PangEye', (1., .9, .4), (1., .85, .3), 3.)
CORE = material('PangCore', (1., .95, .6), (1., .9, .4), 3.)

# Overlapping plates over the back and down the tail: each a flat faceted shingle laid
# toward the tail, with a thin glowing edge sliver under its rim.
SPINE = [(-1.25, .62, .55, .55, 'Chest'), (-.85, .78, .7, .6, 'Chest'), (-.45, .86, .78, .62, 'Hips'), (-.05, .9, .8, .62, 'Hips'),
         (.35, .86, .78, .6, 'Hips'), (.75, .7, .66, .55, 'Tail1'), (1.15, .58, .58, .5, 'Tail1'), (1.55, .48, .48, .42, 'Tail2'),
         (1.95, .38, .4, .36, 'Tail2'), (2.35, .3, .32, .3, 'Tail3'), (2.7, .22, .26, .25, 'Tail4')]


def centre(y):
    """Spine height at y (follows the body then the tail's droop)."""
    if y < .35: return 1.0 - max(0., -y - .9) * .25
    return 1.0 - (y - .35) * .26


def shingle(name, b, out, w, L, mat, t=.05):
    """One armour scale lying on the body: a rounded leaf from b toward the tail (+Y), curved
    over the surface normal `out`, thick at the root and thin at the rim."""
    along = V(0, 1, 0); side = along.cross(out).normalized(); out = out.normalized()
    pts = [(-1, 0, 0), (-1.1, .45, .1), (-.75, .85, .06), (0, 1.0, 0), (.75, .85, .06), (1.1, .45, .1), (1, 0, 0)]
    bm = bmesh.new()
    top = [bm.verts.new(b + side * u * w + along * v * L + out * (t + h * w)) for u, v, h in pts]
    bot = [bm.verts.new(b + side * u * w * .9 + along * v * L * .95 - out * t * .4) for u, v, h in pts]
    ct = bm.verts.new(b + along * L * .45 + out * (t * 2.2 + .12 * w)); cb = bm.verts.new(b + along * L * .45 - out * t)
    n = len(pts)
    for i in range(n - 1):
        bm.faces.new([top[i], top[i + 1], ct]); bm.faces.new([bot[i + 1], bot[i], cb])
        bm.faces.new([top[i + 1], top[i], bot[i], bot[i + 1]])
    bm.faces.new([top[0], bot[0], bot[-1], top[-1]])
    return kit._obj(name, bm, mat)


k = 0
for row, (y, rx, rz, sz, bn) in enumerate(SPINE):
    cz = centre(y); n = 7 if rx > .5 else 5
    for j in range(n):
        a = (j / (n - 1) - .5) * (2.4 if rx > .5 else 2.0) + (.12 if row % 2 else 0)
        b = V(math.sin(a) * rx, y, cz + math.cos(a) * rz)
        out = V(math.sin(a), 0, math.cos(a))
        w = sz * (.55 if rx > .5 else .5)
        to_bone(shingle(f'plate{k}', b + out * .02, out, w, sz * .95, PLATE), bn)
        # A charged sliver along every other scale's rim.
        if (j + row) % 2 == 0: to_bone(crystal(f'edge{k}', b + out * .1 + V(0, sz * .55, 0), b + out * .12 + V(0, sz * 1.0, 0), w * .18, EDGE, sides=3, facet=.6, flat=.4), bn)
        k += 1

# Head: small plated crown, a charged crest (breaks with the head), glowing eyes, a long tongue slit.
for s in (1, -1):
    to_bone(ico(f'eye{s}', V(.24 * s, -1.85, 1.02), .07, EYE), 'Head')
    for j in range(3):
        b = V(.12 * s, -1.6 - j * .2, 1.12 - j * .05)
        to_bone(crystal(f'hplate{s}{j}', b, b + V(.08 * s, .3, .1), .14, PLATE, sides=4, facet=.45, flat=.3), 'Head')
for j in range(4):
    b = V(0, -1.55 - j * .16, 1.2 - j * .06)
    to_bone(crystal(f'BRK_head_tip{j}', b, b + V(0, .28, .38 - j * .06), .1, STORM, sides=4, facet=.4, flat=.35), 'Head')
to_bone(ico('BRK_head_stub', V(0, -1.75, 1.12), .12, CORE), 'Head')

# Digging claws: three long hooked claws per hand (break with the arms).
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    to_bone(ico(f'BRK_arms_stub{n}', wr + V(0, -.2, .0), .14, CORE), f'Hand.{n}')
    for j in range(3):
        o = (j - 1) * .13
        b = wr + V(o * s, -.25, .02)
        to_bone(crystal(f'BRK_arms_tip{n}{j}', b, b + V(o * .6 * s, -.55, -.08), .08, CLAW, sides=5, facet=.5, bend=(0, 0, -.18)), f'Hand.{n}')
        to_bone(crystal(f'clawglow{n}{j}', b + V(0, -.05, .05), b + V(o * .6 * s, -.45, .0), .025, EDGE, sides=3, facet=.5), f'Hand.{n}')
    hip, knee, ank, toe = LEG[n]
    for j in range(3):
        o = (j - 1) * .1
        to_bone(crystal(f'toe{n}{j}', toe + V(o * s, 0, 0), toe + V(o * 1.5 * s, -.25, -.02), .05, CLAW, sides=4), f'Foot.{n}')

# Tail tip: a fan of charged spines (break with the tail).
for j in range(5):
    a = (j / 4 - .5) * 1.6
    b = V(math.sin(a) * .2, 2.85, .42 + math.cos(a) * .12)
    to_bone(crystal(f'BRK_tail_tip{j}', b, b + V(math.sin(a) * .35, .55, .3 * math.cos(a)), .1, STORM, sides=4, facet=.45, flat=.4), 'Tail4')
to_bone(ico('BRK_tail_stub', V(0, 2.9, .4), .16, CORE), 'Tail4')

# ---------------------------------------------------------------- animation
SIDES = (('L', 1), ('R', -1))


def limbs(p, a=0., l=0., spread=0.):
    for n, s in SIDES:
        p[f'ArmA.{n}'] = mirror([(X, -a), (Z, spread * s)], s); p[f'ArmB.{n}'] = mirror([(X, a * .5)], s)
        p[f'LegA.{n}'] = mirror([(X, l), (Z, -spread * s)], s); p[f'LegB.{n}'] = mirror([(X, -l * .5)], s)


def tail(p, lift=0., side=0., curl=0.):
    """lift raises the tail (+), curl wraps it down and under the belly (+)."""
    for i in range(4):
        p[f'Tail{i + 1}'] = [(X, lift * (1 - i * .15) - curl * (.8 + i * .25)), (Z, side * (.6 + i * .3))]


def base(): return {}


def idle(t):
    ph = t * math.tau; p = base(); b = S(ph)
    limbs(p); tail(p, 4 * b, 6 * S(ph * .5))
    p['Head'] = [(X, 4 * S(ph * 2)), (Z, 6 * S(ph))]; p['Chest'] = [(X, -2 * b)]
    p['root'] = (0, 0, b * .03)
    return p


def gait(speed, amp):
    """A low waddle on the knuckles, hind legs pushing, tail swinging for balance."""
    def f(t):
        ph = t * math.tau; p = base()
        for n, s in SIDES:
            o = ph + (n == 'L') * math.pi
            p[f'ArmA.{n}'] = mirror([(X, -S(o) * amp)], s); p[f'ArmB.{n}'] = mirror([(X, max(0., S(o)) * amp * .7)], s)
            p[f'LegA.{n}'] = mirror([(X, S(o + math.pi) * amp)], s); p[f'LegB.{n}'] = mirror([(X, -max(0., S(o + math.pi)) * amp * .7)], s)
        tail(p, 3, 10 * S(ph))
        p['Hips'] = [(Z, 4 * S(ph))]; p['Head'] = [(X, 3 * S(ph * 2)), (Z, -4 * S(ph))]
        p['root'] = (0, 0, abs(S(ph)) * .08 * speed)
        return p
    return f


W_RAKE = phases(.6, .25, .75)
def swipe(t):
    """Claw rake: rear onto the hind legs and drag both digging claws down through the target."""
    a0, a1 = W_RAKE; up = seg(t, 0, a0) * (1 - seg(t, a0, a1)); hit = seg(t, a0, a1) * (1 - seg(t, a1 + .2, 1))
    p = base(); limbs(p, 70 * up - 20 * hit, 10 * up, 12 * up); tail(p, -6 * up)
    p['Hips'] = [(X, -22 * up + 8 * hit)]; p['Chest'] = [(X, -10 * up + 10 * hit)]; p['Head'] = [(X, -6 * up + 10 * hit)]
    p['root'] = (0, .3 * up - .5 * hit, .35 * up)
    return p


W_SLAM = phases(.9, .15, .95)
def smash(t):
    """Stand tall on the tail and hind legs, then drop the whole plated chest down."""
    a0, a1 = W_SLAM; up = seg(t, 0, a0) * (1 - seg(t, a0, a1)); down = seg(t, a0, a1) * (1 - seg(t, a1 + .2, 1))
    p = base(); limbs(p, 80 * up - 10 * down, 20 * up, 20 * up); tail(p, -14 * up)
    p['Hips'] = [(X, -45 * up + 6 * down)]; p['Chest'] = [(X, -10 * up + 6 * down)]; p['Head'] = [(X, 8 * up + 6 * down)]
    p['root'] = (0, .5 * up, .9 * up - .1 * down)
    return p


W_SWEEP = phases(.8, .55, .9)
def spin(t):
    """Tail sweep: wind the plated tail round and lash it through a full circle (the game turns the root)."""
    a0, a1 = W_SWEEP; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); w = seg(t, a0, a0 + .1) * (1 - seg(t, a1, 1))
    p = base(); limbs(p, 10 * k, -10 * k, 12 * k); tail(p, 8 * k, -35 * k + 70 * w)
    p['Hips'] = [(Z, -10 * k + 20 * w)]; p['Head'] = [(Z, 8 * k - 16 * w)]
    return p


ROLL_TURNS = 5.5
W_ROLL = phases(.9, 2.4, 1.0)
def roll(t):
    """Curl into a plated ball (head tucked, tail wrapped over), spin up, roll, then uncurl."""
    a0, a1 = W_ROLL; c = seg(t, 0, a0 * .7) * (1 - seg(t, a1 + .05, a1 + .2))
    spin = 0.
    if t > a0 * .6: spin = (min(t, a1) - a0 * .6) / (a1 - a0 * .6) * ROLL_TURNS * 360
    p = base(); limbs(p, -60 * c, -60 * c, 0); tail(p, 0, 0, 52 * c)
    p['Chest'] = [(X, 35 * c)]; p['Neck'] = [(X, 45 * c)]; p['Head'] = [(X, 60 * c)]
    p['Hips'] = [(X, 20 * c + spin)]
    p['root'] = (0, 0, .15 * c)
    return p


W_BOLTS = phases(1.0, 1.6, .9)
def bolts(t):
    """Call the storm: rear up, raise the charged tail high over the back and hold it crackling."""
    a0, a1 = W_BOLTS; up = seg(t, 0, a0 * .8) * (1 - seg(t, a1, 1)); act = seg(t, a0, a1) * (1 - seg(t, a1, 1)); sh = S(t * 70) * act
    p = base(); limbs(p, 50 * up, 15 * up, 15 * up); tail(p, 38 * up + 3 * sh, 4 * sh)
    p['Hips'] = [(X, -25 * up)]; p['Chest'] = [(X, -10 * up)]; p['Head'] = [(X, -25 * up), (Z, 3 * sh)]
    p['root'] = (0, .3 * up, .45 * up)
    return p


W_CHAIN = phases(1.0, .35, 1.0)
def chain(t):
    """Chain lightning: crouch low, arch the tail forward over the back like a lance and discharge."""
    a0, a1 = W_CHAIN; aim = seg(t, 0, a0) * (1 - seg(t, a1 + .1, 1)); fire = seg(t, a0, a0 + .05) * (1 - seg(t, a1, 1))
    p = base(); limbs(p, -10 * aim, -15 * aim, 18 * aim); tail(p, 30 * aim + 12 * fire, 0)
    p['Hips'] = [(X, 6 * aim - 6 * fire)]; p['Chest'] = [(X, 8 * aim)]; p['Head'] = [(X, -10 * aim - 10 * fire)]
    p['root'] = (0, .2 * fire, -.12 * aim)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base(); limbs(p, 40 * k, 10 * k, 15 * k); tail(p, 25 * k + 3 * sh, 3 * sh)
    p['Hips'] = [(X, -22 * k)]; p['Head'] = [(X, -30 * k), (Z, sh * 4)]
    p['root'] = (0, .2 * k, .35 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base(); limbs(p, 15 * k, 0, 10 * k); tail(p, -8 * k, 15 * k)
    p['Hips'] = [(X, -8 * k), (Y, 10 * k)]; p['Head'] = [(X, -18 * k)]
    p['root'] = (0, .3 * k, .1 * k)
    return p


def topple(t):
    """Rolled onto its back: legs paddle, plates scrape, then it rocks over and rights itself."""
    fall = seg(t, 0, .16); up = seg(t, .8, .97); k = fall * (1 - up); th = t * 14 * math.tau
    p = base()
    for n, s in SIDES:
        o = th + (n == 'L') * 1.4
        p[f'ArmA.{n}'] = mirror([(X, -40 * k + S(o) * 20 * k), (Z, 20 * k * s)], s); p[f'ArmB.{n}'] = mirror([(X, 30 * k)], s)
        p[f'LegA.{n}'] = mirror([(X, 30 * k + S(o + 1) * 18 * k), (Z, -20 * k * s)], s); p[f'LegB.{n}'] = mirror([(X, -30 * k)], s)
    tail(p, 0, 12 * S(th * .5) * k, 25 * k)
    p['Hips'] = [(Y, 170 * k)]; p['Head'] = [(X, 15 * k)]; p['Chest'] = [(X, 10 * k)]
    return p


def dead(t):
    fall = seg(t, 0, .5)
    p = base(); limbs(p, -20 * fall, 20 * fall, 30 * fall); tail(p, 0, 20 * fall, 15 * fall)
    p['Hips'] = [(Y, 80 * fall)]; p['Head'] = [(X, 12 * fall)]; p['Chest'] = [(X, 8 * fall)]
    p['root'] = (0, 0, -.2 * fall)
    return p


ACTIONS = [('idle', 3.0, idle), ('walk', 1.4, gait(.6, 24)), ('run', .85, gait(1., 34)),
           ('swipe', 1.6, swipe), ('smash', 2.0, smash), ('spin', 2.25, spin), ('roll', 4.3, roll), ('bolts', 3.5, bolts),
           ('chain', 2.35, chain), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn, fps=30 if name != 'roll' else 60)
kit.export(OUT, PREVIEW, 'pangolin.blend')
