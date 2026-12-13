"""Frost Tusk (서리상아) — a giant woolly mammoth, original Beast Hunt monster.

Chapter 5 returns to the snowfields: the frost mane's old range has a new master, a towering
mammoth whose shaggy coat is crusted with ice and whose tusks have grown frozen points. Tall
pillar legs, a high shoulder hump, a long trunk, two great curling tusks and a short frozen
tail. Its trunk grabs a hunter and flings them aside, three rearing stomps each send a line of
ice spikes racing out, and its blizzard drags every hunter in before it bursts. Breakable: the
frozen tusk tips (head), the ice greaves on its front knees (arms) and the icicle tail (tail).

Run:  python mammoth.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import V, X, Y, Z, S, C, bone, ball, tube, seg, mirror, phases, to_bone, horn, crystal, ico, material
from mathutils import Vector
import bmesh

OUT = sys.argv[1] if len(sys.argv) > 1 else 'FrostTusk.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(91)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .9, 2.15), (0, -.3, 2.35))
bone('Chest', (0, -.3, 2.35), (0, -1.3, 2.5), 'Hips')
bone('Neck', (0, -1.3, 2.5), (0, -1.85, 2.55), 'Chest')
bone('Head', (0, -1.85, 2.55), (0, -2.45, 2.25), 'Neck')
TRUNK = [V(0, -2.5, 2.1), V(0, -2.72, 1.6), V(0, -2.84, 1.05), V(0, -2.86, .55), V(0, -2.78, .2)]
for i in range(4): bone(f'Trunk{i + 1}', TRUNK[i], TRUNK[i + 1], 'Head' if i == 0 else f'Trunk{i}')
TAIL = [V(0, 1.0, 2.15), V(0, 1.32, 1.7), V(0, 1.42, 1.2)]
for i in range(2): bone(f'Tail{i + 1}', TAIL[i], TAIL[i + 1], 'Hips' if i == 0 else f'Tail{i}')
ARM, LEG = {}, {}
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = V(.78 * s, -1.1, 1.85), V(.82 * s, -1.18, 1.0), V(.82 * s, -1.14, .28), V(.82 * s, -1.4, .04)
    ARM[n] = (sh, el, wr, tip)
    bone(f'ArmA.{n}', sh, el, 'Chest'); bone(f'ArmB.{n}', el, wr, f'ArmA.{n}'); bone(f'Hand.{n}', wr, tip, f'ArmB.{n}')
    hip, knee, ank, toe = V(.76 * s, .7, 1.85), V(.8 * s, .62, 1.0), V(.8 * s, .74, .28), V(.8 * s, .5, .04)
    LEG[n] = (hip, knee, ank, toe)
    bone(f'LegA.{n}', hip, knee, 'Hips'); bone(f'LegB.{n}', knee, ank, f'LegA.{n}'); bone(f'Foot.{n}', ank, toe, f'LegB.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, .1, 2.15), 1.3, .9, 1.2, .82)           # barrel
ball(V(0, -1.0, 2.45), 1.15, .9, .95, 1.0)        # high shoulder hump
ball(V(0, -1.15, 3.05), .62, 1.1, 1.2, .8)        # top of the hump
ball(V(0, -2.1, 2.55), .7, .95, 1.0, 1.05)        # head
ball(V(0, -2.15, 3.0), .48, 1.0, 1.0, .9)         # domed forehead
for i in range(4): tube(TRUNK[i], TRUNK[i + 1], .3 - i * .05, .25 - i * .05)
for i in range(2): tube(TAIL[i], TAIL[i + 1], .14, .09)
for s in (1, -1):
    for leg in (ARM['L' if s > 0 else 'R'], LEG['L' if s > 0 else 'R']):
        a, b, c, d = leg
        tube(a + V(0, 0, .25), b, .5, .42); tube(b, c, .42, .38); ball(c + V(0, -.06, -.12), .4, 1.0, 1.05, .55)
    ball(V(.55 * s, -2.0, 2.55), .38, .35, 1.1, 1.2)   # ear flap


def skin(p, n, c):
    """Russet-brown shaggy coat, darker on the legs and trunk, frost-pale along the top."""
    if p.z > 2.8 or (n.z > .7 and p.z > 2.4): c = c.lerp(Vector((.72, .78, .82)), .45)
    if p.z < 1.2: c = c.lerp(Vector((.16, .1, .07)), .45)
    if p.y < -2.4 and p.z < 2.2: c = c.lerp(Vector((.22, .15, .11)), .4)
    return c

body = kit.make_body('Mammoth', ((.24, .14, .09), (.36, .22, .14), (.3, .2, .14), (.5, .36, .26)), groove=1.3, ratio=.12, colour_fn=skin)
rig = kit.make_rig('Mammoth', body, rigid=['Hand.L', 'Hand.R', 'Foot.L', 'Foot.R'])

# ---------------------------------------------------------------- hard parts
IVORY = material('TuskIvory', (.86, .8, .66), rough=.38)
ICE = material('TuskIce', (.72, .93, 1.), (.45, .8, 1.), 1.6, .12, .1)
FROST = material('TuskFrost', (.85, .97, 1.), (.6, .9, 1.), 3., .1)
FUR = material('TuskFur', (.26, .15, .09), rough=.95)
NAIL = material('TuskNail', (.3, .27, .23), rough=.5)
EYE = material('TuskEye', (.6, .9, 1.), (.5, .85, 1.), 3.5)

# Tusks: long ivory curls sweeping down, out and up; their frozen points break off (head).
for s, n in ((1, 'L'), (-1, 'R')):
    pts = [V(.32 * s, -2.42, 2.15), V(.5 * s, -2.9, 1.65), V(.75 * s, -3.45, 1.55), V(.9 * s, -3.85, 1.9), V(.82 * s, -3.95, 2.35)]
    to_bone(horn(f'tusk{n}', pts, (.22, .21, .19, .16, .12), IVORY, sides=10), 'Head')
    to_bone(crystal(f'BRK_head_tip{n}0', pts[-1] - V(0, -.05, .1), pts[-1] + V(-.05 * s, -.1, .6), .13, ICE, sides=5, facet=.45), 'Head')
    to_bone(crystal(f'BRK_head_tip{n}1', pts[-2] + V(.05 * s, 0, 0), pts[-2] + V(.35 * s, -.25, .2), .08, ICE, sides=4, facet=.5), 'Head')
    to_bone(ico(f'eye{n}', V(.42 * s, -2.42, 2.75), .06, EYE), 'Head')
to_bone(ico('BRK_head_stub', V(0, -2.3, 3.15), .18, FROST), 'Head')

# A crown of frost shards along the hump and spine (fixed) and long hanging fur strands.
for j in range(9):
    y = -1.6 + j * .32; z = 3.42 - abs(y + 1.1) * .32 - max(0., y) * .1
    for o in ((-.22, .18), (0, .26), (.22, .18)) if j % 2 == 0 else ((0, .22),):
        b = V(o[0], y, z - .1)
        to_bone(crystal(f'frost{j}{o[0]}', b, b + V(o[0] * .8, .12, o[1] + .2 + (j % 3) * .08), .08, FROST if o[0] == 0 else ICE, sides=4, facet=.5), 'Chest' if y < -.3 else 'Hips')


def skirt_piece(name, a0, a1, top, bot, cy, rx, ry, flare, jag, mat, n=6):
    """A strip of the shaggy coat round the body between angles a0..a1 (0 = front, -Y): a
    ring at `top` flaring outward and down to a ragged hem around `bot`."""
    bm = bmesh.new(); T, Bo = [], []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n; c, sn = math.cos(a), math.sin(a)
        T.append(bm.verts.new(V(sn * rx, cy - c * ry, top)))
        hem = bot - (jag if (i + int(a0 * 7)) % 2 else 0) * (.6 + .4 * math.sin(a * 13))
        Bo.append(bm.verts.new(V(sn * (rx + flare), cy - c * (ry + flare), hem)))
    for i in range(n):
        bm.faces.new([Bo[i], Bo[i + 1], T[i + 1], T[i]])
    return kit._obj(name, bm, mat)


N = 24
for i in range(N):
    a0, a1 = i / N * math.tau, (i + 1) / N * math.tau; mid = (a0 + a1) / 2; y = -.25 - math.cos(mid) * 1.75
    to_bone(skirt_piece(f'coat{i}', a0, a1, 2.05, 1.25, -.25, 1.0, 1.75, .22, .3, FUR), 'Chest' if y < -.5 else 'Hips')
k = 0
for s in (1, -1):
    for i in range(5):   # beard of fur under the chin
        b = V(.12 * s * i / 4, -2.0 - i * .05, 2.05)
        to_bone(crystal(f'beard{s}{i}', b, b + V(0, .04, -.5), .07, FUR, sides=3, facet=.7), 'Head')

# Front knees: plates of ice that shatter (arms).
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    to_bone(ico(f'BRK_arms_stub{n}', el + V(0, -.42, 0), .14, FROST), f'ArmA.{n}')
    for j in range(3):
        b = el + V((j - 1) * .17, -.38, .1 - abs(j - 1) * .05)
        to_bone(crystal(f'BRK_arms_tip{n}{j}', b, b + V((j - 1) * .15, -.32, .35), .12, ICE, sides=5, facet=.45), f'ArmA.{n}')
    for leg, bn in ((ARM[n], f'Hand.{n}'), (LEG[n], f'Foot.{n}')):
        for j in range(3):
            to_bone(ico(f'nail{n}{bn}{j}', leg[2] + V((j - 1) * .2, -.35, -.18), .09, NAIL), bn)

# Tail: a club of icicles (tail).
to_bone(ico('BRK_tail_stub', TAIL[2], .14, FROST), 'Tail2')
for j in range(5):
    a = j / 5 * math.tau
    b = TAIL[2] + V(math.cos(a) * .06, 0, math.sin(a) * .06)
    to_bone(crystal(f'BRK_tail_tip{j}', b, b + V(math.cos(a) * .25, .25, -.35 + math.sin(a) * .2), .07, ICE, sides=4, facet=.5), 'Tail2')

# ---------------------------------------------------------------- animation
SIDES = (('L', 1), ('R', -1))


def legs(p, f=0., h=0., spread=0., fk=0., hk=0.):
    """f/h swing the front/hind legs forward (+); fk/hk bend their knees."""
    for n, s in SIDES:
        p[f'ArmA.{n}'] = mirror([(X, -f), (Z, spread * s)], s); p[f'ArmB.{n}'] = mirror([(X, fk)], s)
        p[f'LegA.{n}'] = mirror([(X, -h), (Z, -spread * s)], s); p[f'LegB.{n}'] = mirror([(X, -hk)], s)


def trunk(p, lift=0., side=0., curl=0.):
    """lift raises the trunk forward and up (+); curl rolls the tip back under (+)."""
    for i in range(4):
        p[f'Trunk{i + 1}'] = [(X, -lift * (.6 + i * .25) + curl * (.3 + i * .35)), (Z, side * (.5 + i * .3))]


def tail(p, lift=0., side=0.):
    for i in range(2): p[f'Tail{i + 1}'] = [(X, lift), (Z, side)]


def base(): return {}


def idle(t):
    ph = t * math.tau; p = base(); b = S(ph)
    legs(p); trunk(p, 6 + 6 * b, 12 * S(ph * .5), 8 * S(ph + 1)); tail(p, 0, 14 * S(ph * 2))
    p['Head'] = [(X, 3 * b), (Z, 4 * S(ph * .5))]; p['Chest'] = [(X, -1.5 * b)]
    p['root'] = (0, 0, b * .03)
    return p


def gait(speed, amp):
    """Heavy pacing stride: diagonal pairs, the hump rocking and the trunk swinging."""
    def f(t):
        ph = t * math.tau; p = base()
        for n, s in SIDES:
            o = ph + (n == 'L') * math.pi
            p[f'ArmA.{n}'] = mirror([(X, -S(o) * amp)], s); p[f'ArmB.{n}'] = mirror([(X, max(0., S(o)) * amp * .9)], s)
            p[f'LegA.{n}'] = mirror([(X, -S(o + math.pi) * amp)], s); p[f'LegB.{n}'] = mirror([(X, -max(0., S(o + math.pi)) * amp * .8)], s)
        trunk(p, 8 + 6 * S(ph * 2), 14 * S(ph)); tail(p, 0, 12 * S(ph))
        p['Hips'] = [(Z, 3 * S(ph)), (Y, 2 * S(ph))]; p['Head'] = [(X, 4 * S(ph * 2)), (Z, -3 * S(ph))]
        p['root'] = (0, 0, abs(S(ph)) * .1 * speed)
        return p
    return f


W_GORE = phases(.9, .3, .8)
def swipe(t):
    """Tusk gore: dip the head low, then toss it up hard."""
    a0, a1 = W_GORE; dip = seg(t, 0, a0) * (1 - seg(t, a0, a1)); toss = seg(t, a0, a1) * (1 - seg(t, a1 + .15, 1))
    p = base(); legs(p, -8 * dip + 6 * toss, 4 * dip, 4 * dip, 14 * dip); trunk(p, -6 * dip + 40 * toss, 0, 20 * dip)
    p['Head'] = [(X, 30 * dip - 35 * toss)]; p['Neck'] = [(X, 10 * dip - 10 * toss)]; p['Chest'] = [(X, 6 * dip - 6 * toss)]
    p['root'] = (0, .2 * dip - .5 * toss, -.15 * dip + .15 * toss)
    return p


W_STOMP = phases(1.0, .2, 1.0)
def smash(t):
    """Rear up on the hind legs, front legs high, and drop them onto the ground."""
    a0, a1 = W_STOMP; up = seg(t, 0, a0) * (1 - seg(t, a0, a1)); down = seg(t, a0, a1) * (1 - seg(t, a1 + .2, 1))
    p = base(); legs(p, 55 * up - 8 * down, -20 * up, 6 * up, 60 * up, 10 * up); trunk(p, 45 * up, 0, 0); tail(p, -10 * up)
    p['Hips'] = [(X, -32 * up + 4 * down)]; p['Head'] = [(X, 10 * up + 6 * down)]
    p['root'] = (0, .6 * up, .55 * up - .08 * down)
    return p


W_SWING = phases(.8, .55, .9)
def spin(t):
    """Tusk sweep: wind the head round to one side and scythe the tusks across (the game turns the root)."""
    a0, a1 = W_SWING; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); w = seg(t, a0, a0 + .12) * (1 - seg(t, a1, 1))
    p = base(); legs(p, 6 * k, -4 * k, 10 * k, 10 * k); trunk(p, 10 * k, 35 * k - 70 * w); tail(p, 0, -25 * k + 50 * w)
    p['Head'] = [(Z, 35 * k - 70 * w), (X, 10 * k)]; p['Neck'] = [(Z, 12 * k - 24 * w)]; p['Hips'] = [(Z, -8 * k + 16 * w)]
    return p


W_TRUNK = phases(1.0, .5, 1.1)
def trunk_fling(t):
    """Coil the trunk up and back, lash it down and forward, then hurl it out to the side."""
    a0, a1 = W_TRUNK; coil = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .08)); lash = seg(t, a0, a0 + .1) * (1 - seg(t, a1 + .1, 1))
    fling = seg(t, a0 + .1, a1 + .05) * (1 - seg(t, a1 + .2, 1))
    p = base(); legs(p, 4 * coil, 0, 6 * coil, 8 * lash); trunk(p, 70 * coil + 30 * lash, 60 * fling, 50 * coil)
    p['Head'] = [(X, -15 * coil + 12 * lash), (Z, 18 * fling)]; p['Neck'] = [(Z, 8 * fling)]
    p['root'] = (0, -.25 * lash, 0)
    return p


W_STAMP = phases(1.1, 1.5, 1.0)
def stampede(t):
    """Rear up, then three slams of the front legs, one per third of the active window."""
    a0, a1 = W_STAMP
    if t < a0: up = seg(t, 0, a0)
    elif t < a1:
        u = (t - a0) / (a1 - a0) * 3; i = min(2, int(u)); f = u - i
        up = 1 - seg(f, 0, .1) if f < .1 else (.85 * seg(f, .4, .95) if i < 2 else 0.)
    else: up = 0.
    slam = seg(t, a0, a0 + .03) * (1 - seg(t, a1 + .15, 1))
    p = base(); legs(p, 55 * up - 6 * slam, -18 * up, 6 * up, 55 * up, 10 * up); trunk(p, 50 * up + 10 * slam, 0, 10 * slam); tail(p, -10 * up)
    p['Hips'] = [(X, -30 * up)]; p['Head'] = [(X, 12 * up - 8 * slam)]
    p['root'] = (0, .55 * up, .5 * up)
    return p


W_BLIZ = phases(.9, 2.4, 1.1)
def blizzard(t):
    """Brace low, raise the trunk high and trumpet; the whole body trembles, then it slams down."""
    a0, a1 = W_BLIZ; k = seg(t, 0, a0) * (1 - seg(t, a1, a1 + .08)); act = seg(t, a0, a0 + .05) * (1 - seg(t, a1, 1)); sh = S(t * 90) * act
    burst = seg(t, a1, a1 + .06) * (1 - seg(t, a1 + .25, 1))
    p = base(); legs(p, -10 * k, 8 * k, 14 * k, 18 * k, 12 * k); trunk(p, 110 * k + 4 * sh, 3 * sh, -15 * k); tail(p, 30 * k, 4 * sh)
    p['Head'] = [(X, -28 * k + 2 * sh)]; p['Neck'] = [(X, -10 * k)]; p['Chest'] = [(Z, 1.5 * sh)]
    p['root'] = (0, 0, -.25 * k - .3 * burst)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base(); legs(p, 12 * k, -4 * k, 8 * k, 14 * k); trunk(p, 100 * k + 4 * sh, 3 * sh, -10 * k); tail(p, 20 * k)
    p['Head'] = [(X, -25 * k), (Z, sh * 3)]; p['Hips'] = [(X, -8 * k)]
    p['root'] = (0, .15 * k, .2 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base(); legs(p, -6 * k, 6 * k, 6 * k, 12 * k); trunk(p, 30 * k, 20 * k, 20 * k)
    p['Head'] = [(X, -18 * k), (Z, 10 * k)]; p['Hips'] = [(Y, 6 * k)]
    p['root'] = (0, .3 * k, .05 * k)
    return p


def topple(t):
    """Front knees buckle: it drops onto its chest, trunk flailing, then heaves itself up."""
    fall = seg(t, 0, .14); up = seg(t, .8, .97); k = fall * (1 - up); th = t * 10 * math.tau
    p = base(); legs(p, -20 * k, -10 * k, 8 * k, 95 * k, 60 * k); trunk(p, 25 * k + S(th) * 20 * k, S(th * .7) * 25 * k, 0)
    p['Chest'] = [(X, 14 * k), (Y, 8 * k)]; p['Hips'] = [(X, 8 * k)]; p['Head'] = [(X, 10 * k + S(th * .5) * 6 * k)]
    p['root'] = (0, 0, -.85 * k)
    return p


def dead(t):
    """Keels over onto its side, legs stretched out flat."""
    fall = seg(t, 0, .5)
    p = base(); legs(p, 15 * fall, -15 * fall, 0, 5 * fall); trunk(p, 0, 30 * fall, 30 * fall); tail(p, 0, 20 * fall)
    p['Hips'] = [(Y, 84 * fall)]; p['Head'] = [(X, 10 * fall), (Y, 10 * fall)]
    p['root'] = (0, 0, -.4 * fall)
    return p


ACTIONS = [('idle', 3.2, idle), ('walk', 1.6, gait(.6, 22)), ('run', 1.0, gait(1., 30)),
           ('swipe', 2.0, swipe), ('smash', 2.2, smash), ('spin', 2.25, spin), ('trunk', 2.6, trunk_fling), ('stampede', 3.6, stampede),
           ('blizzard', 4.4, blizzard), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn, fps=30 if name != 'stampede' else 60)
kit.export(OUT, PREVIEW, 'mammoth.blend')
