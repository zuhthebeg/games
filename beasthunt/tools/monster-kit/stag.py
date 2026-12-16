"""Mossback Stag (이끼뿔 사슴) — a great forest stag, original Beast Hunt monster.

Chapter 1 opens in the bramble wood, and the wood has an old guardian: a tall stag whose
branching antlers have grown thick with moss and pale glowing flowers. Long slender legs, a
deep chest, a raised neck with a shaggy ruff, a short white tail tuft. It lowers its antlers
and charges, bounds onto a hunter, sends a line of thorny roots chasing them through the
ground, and rears to make a ring of moss flowers burst around it (safe only right next to it
or well away). Breakable: the antler tines (head), the bark greaves on its forelegs (arms)
and the tail tuft (tail).

Run:  python stag.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import V, X, Y, Z, S, bone, ball, tube, seg, mirror, phases, to_bone, horn, crystal, ico, material
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'MossStag.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(23)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .7, 1.55), (0, -.2, 1.62))
bone('Chest', (0, -.2, 1.62), (0, -.92, 1.72), 'Hips')
bone('Neck', (0, -.92, 1.82), (0, -1.32, 2.42), 'Chest')
bone('Head', (0, -1.32, 2.42), (0, -1.92, 2.2), 'Neck')
TAIL = [V(0, .86, 1.62), V(0, 1.02, 1.5), V(0, 1.08, 1.3)]
for i in range(2): bone(f'Tail{i + 1}', TAIL[i], TAIL[i + 1], 'Hips' if i == 0 else f'Tail{i}')
ARM, LEG = {}, {}
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = V(.3 * s, -.78, 1.38), V(.32 * s, -.84, .78), V(.32 * s, -.8, .2), V(.32 * s, -.94, .03)
    ARM[n] = (sh, el, wr, tip)
    bone(f'ArmA.{n}', sh, el, 'Chest'); bone(f'ArmB.{n}', el, wr, f'ArmA.{n}'); bone(f'Hand.{n}', wr, tip, f'ArmB.{n}')
    hip, knee, ank, toe = V(.3 * s, .5, 1.42), V(.32 * s, .3, .88), V(.32 * s, .62, .42), V(.32 * s, .52, .03)
    LEG[n] = (hip, knee, ank, toe)
    bone(f'LegA.{n}', hip, knee, 'Hips'); bone(f'LegB.{n}', knee, ank, f'LegA.{n}'); bone(f'Foot.{n}', ank, toe, f'LegB.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, .1, 1.58), .62, .78, 1.45, .82)         # barrel
ball(V(0, -.7, 1.62), .6, .85, .9, 1.0)           # deep chest
ball(V(0, .55, 1.6), .5, .9, .8, .85)             # haunch
for a, b, ra, rb in ((V(0, -.85, 1.75), V(0, -1.25, 2.3), .34, .24),):
    tube(a, b, ra, rb)
ball(V(0, -1.08, 1.95), .36, .9, 1.0, 1.15)       # ruff under the throat
ball(V(0, -1.45, 2.4), .26, .85, 1.0, .95)        # skull
tube(V(0, -1.5, 2.35), V(0, -1.95, 2.18), .19, .12)   # long muzzle
for i in range(2): tube(TAIL[i], TAIL[i + 1], .1, .08)
for s in (1, -1):
    a, b, c, d = ARM['L' if s > 0 else 'R']
    tube(a + V(0, 0, .15), b, .2, .13); tube(b, c, .11, .09); ball(c + V(0, -.04, -.1), .1, 1.0, 1.2, .8)
    a, b, c, d = LEG['L' if s > 0 else 'R']
    tube(a + V(0, 0, .1), b, .26, .15); tube(b, c, .13, .09); tube(c, d + V(0, 0, .08), .09, .08); ball(d + V(0, -.02, .05), .09, 1.0, 1.2, .8)
    ball(V(.2 * s, -1.4, 2.6), .11, .6, .35, 1.3)   # ear


def skin(p, n, c):
    """Chestnut coat, a moss-green saddle along the back, pale throat and belly, dark lower legs."""
    if n.z > .55 and p.z > 1.6: c = c.lerp(Vector((.24, .38, .14)), .55)
    if p.z < .7: c = c.lerp(Vector((.14, .1, .07)), .5)
    if n.z < -.3 and p.z > .9: c = c.lerp(Vector((.82, .76, .62)), .55)
    if p.y < -1.0 and p.z > 1.8 and n.z < .2: c = c.lerp(Vector((.78, .72, .58)), .4)
    return c

body = kit.make_body('Stag', ((.22, .13, .07), (.36, .21, .11), (.58, .44, .28), (.3, .42, .16)), groove=1.6, ratio=.14, colour_fn=skin)
rig = kit.make_rig('Stag', body, rigid=['Hand.L', 'Hand.R', 'Foot.L', 'Foot.R'])

# ---------------------------------------------------------------- hard parts
ANTLER = material('StagAntler', (.78, .7, .54), rough=.6)
MOSS = material('StagMoss', (.3, .52, .18), rough=.95)
BLOOM = material('StagBloom', (.86, 1., .7), (.6, 1., .45), 2.4, .3)
BARK = material('StagBark', (.3, .2, .12), rough=.9)
HOOF = material('StagHoof', (.12, .1, .08), rough=.5)
EYE = material('StagEye', (.7, 1., .5), (.55, 1., .35), 3.2)
TUFT = material('StagTuft', (.92, .9, .84), rough=.95)

# Antlers: two great branching racks. The main beams are fixed; every tine breaks off (head).
for s, n in ((1, 'L'), (-1, 'R')):
    beam = [V(.12 * s, -1.42, 2.6), V(.32 * s, -1.38, 2.95), V(.55 * s, -1.25, 3.3), V(.72 * s, -1.05, 3.6), V(.78 * s, -.85, 3.85)]
    to_bone(horn(f'beam{n}', beam, (.075, .068, .058, .046, .032), ANTLER, sides=7), 'Head')
    tines = ((0, V(.0, -.35, .25)), (1, V(-.05 * s, -.4, .35)), (2, V(.1 * s, -.32, .42)), (3, V(.18 * s, -.18, .4)), (4, V(.08 * s, .05, .38)))
    for j, (k, d) in enumerate(tines):
        b = beam[k] if k else beam[0].lerp(beam[1], .5)
        mid = b + d * .55 + V(0, 0, .04)
        to_bone(horn(f'BRK_head_tine{n}{j}', [b, mid, b + d], (.04, .03, .014), ANTLER, sides=5), 'Head')
    for j in range(4):   # moss clinging along the beams, flowers on top
        p = beam[j].lerp(beam[j + 1], .5)
        to_bone(ico(f'moss{n}{j}', p + V(0, 0, .02), .085 - j * .012, MOSS), 'Head')
        to_bone(ico(f'BRK_head_bloom{n}{j}', p + V(.04 * s, -.03, .1), .045, BLOOM), 'Head')
    to_bone(ico(f'eye{n}', V(.17 * s, -1.6, 2.48), .04, EYE), 'Head')
to_bone(ico('BRK_head_stub', V(0, -1.38, 2.66), .1, BLOOM), 'Head')

# Moss saddle with sprigs along the spine (fixed).
for j in range(7):
    y = -.75 + j * .24; z = 2.02 - abs(y + .1) * .18
    to_bone(ico(f'saddle{j}', V(0, y, z - .04), .14, MOSS), 'Chest' if y < -.2 else 'Hips')
    for o in (-.12, .12):
        b = V(o, y, z)
        to_bone(crystal(f'sprig{j}{o}', b, b + V(o * .9, .06, .22 + (j % 2) * .06), .035, MOSS, sides=3, facet=.6), 'Chest' if y < -.2 else 'Hips')
    if j % 2 == 0: to_bone(ico(f'flower{j}', V(.06, y, z + .14), .04, BLOOM), 'Chest' if y < -.2 else 'Hips')

# Forelegs: bark greaves over the knees that split off (arms).
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    to_bone(ico(f'BRK_arms_stub{n}', el + V(0, -.12, 0), .07, BLOOM), f'ArmA.{n}')
    for j in range(3):
        b = el + V((j - 1) * .07, -.11, .2 - j * .16)
        to_bone(crystal(f'BRK_arms_bark{n}{j}', b, b + V((j - 1) * .04, -.1, .18), .07, BARK, sides=4, facet=.4, flat=.5), f'ArmA.{n}')
    for leg, bn in ((ARM[n], f'Hand.{n}'), (LEG[n], f'Foot.{n}')):
        for j in (-1, 1):
            to_bone(crystal(f'hoof{n}{bn}{j}', leg[2] + V(j * .04, -.05, -.12), leg[3] + V(j * .045, -.02, 0), .05, HOOF, sides=4, facet=.3), bn)

# Tail: a white tuft (tail).
to_bone(ico('BRK_tail_stub', TAIL[2], .07, BLOOM), 'Tail2')
for j in range(5):
    a = j / 5 * math.tau
    b = TAIL[1].lerp(TAIL[2], .4) + V(math.cos(a) * .04, 0, math.sin(a) * .04)
    to_bone(crystal(f'BRK_tail_tuft{j}', b, b + V(math.cos(a) * .1, .18, -.12 + math.sin(a) * .1), .06, TUFT, sides=4, facet=.6), 'Tail2')

# ---------------------------------------------------------------- animation
SIDES = (('L', 1), ('R', -1))


def legs(p, f=0., h=0., spread=0., fk=0., hk=0.):
    """f/h swing the front/hind legs forward (+); fk/hk bend their knees."""
    for n, s in SIDES:
        p[f'ArmA.{n}'] = mirror([(X, -f), (Z, spread * s)], s); p[f'ArmB.{n}'] = mirror([(X, fk)], s)
        p[f'LegA.{n}'] = mirror([(X, -h), (Z, -spread * s)], s); p[f'LegB.{n}'] = mirror([(X, -hk)], s)


def tail(p, lift=0., side=0.):
    for i in range(2): p[f'Tail{i + 1}'] = [(X, lift), (Z, side)]


def base(): return {}


def idle(t):
    ph = t * math.tau; p = base(); b = S(ph)
    legs(p); tail(p, 10 + 8 * S(ph * 3), 18 * S(ph * 1.5))
    look = S(ph * .5)
    p['Neck'] = [(X, 3 * b), (Z, 6 * look)]; p['Head'] = [(X, 4 * b), (Z, 8 * look), (Y, 4 * look)]; p['Chest'] = [(X, -1.5 * b)]
    p['root'] = (0, 0, b * .02)
    return p


def gait(speed, amp, bound=0.):
    """Trot (bound=0) or a springing gallop (bound=1): diagonal pairs, the neck pumping."""
    def f(t):
        ph = t * math.tau; p = base()
        for n, s in SIDES:
            o = ph + (n == 'L') * math.pi * (1 - bound * .8)
            p[f'ArmA.{n}'] = mirror([(X, -S(o) * amp)], s); p[f'ArmB.{n}'] = mirror([(X, max(0., S(o)) * amp * 1.2)], s)
            ho = o + math.pi * (1 - bound)
            p[f'LegA.{n}'] = mirror([(X, -S(ho) * amp)], s); p[f'LegB.{n}'] = mirror([(X, -max(0., S(ho)) * amp)], s)
        tail(p, 20 + 10 * S(ph * 2), 8 * S(ph))
        p['Hips'] = [(X, 4 * bound * S(ph)), (Z, 2 * S(ph))]; p['Neck'] = [(X, 6 * S(ph * 2) - 6 * bound)]; p['Head'] = [(X, -4 * S(ph * 2))]
        p['root'] = (0, 0, abs(S(ph)) * (.06 + .14 * bound) * speed)
        return p
    return f


W_BUTT = phases(.7, .3, .8)
def swipe(t):
    """Antler toss: dip the rack low, then hook it up hard."""
    a0, a1 = W_BUTT; dip = seg(t, 0, a0) * (1 - seg(t, a0, a1)); toss = seg(t, a0, a1) * (1 - seg(t, a1 + .15, 1))
    p = base(); legs(p, -6 * dip + 8 * toss, 4 * dip, 4 * dip, 12 * dip)
    p['Neck'] = [(X, 30 * dip - 22 * toss)]; p['Head'] = [(X, 25 * dip - 30 * toss)]; p['Chest'] = [(X, 6 * dip - 5 * toss)]
    p['root'] = (0, .15 * dip - .4 * toss, -.12 * dip + .1 * toss)
    return p


W_REAR = phases(.9, .2, .9)
def smash(t):
    """Rear up on the hind legs, forelegs pawing, and drive the hooves down."""
    a0, a1 = W_REAR; up = seg(t, 0, a0) * (1 - seg(t, a0, a1)); down = seg(t, a0, a1) * (1 - seg(t, a1 + .2, 1))
    paw = S(t * 30) * up * .4
    p = base(); legs(p, 60 * up - 8 * down, -18 * up, 4 * up, 80 * up + 20 * paw, 14 * up); tail(p, 25 * up)
    p['Hips'] = [(X, -38 * up + 4 * down)]; p['Neck'] = [(X, -15 * up + 10 * down)]; p['Head'] = [(X, 10 * up)]
    p['root'] = (0, .45 * up, .5 * up - .06 * down)
    return p


W_HOOK = phases(.7, .55, .85)
def spin(t):
    """Antler sweep: wind the rack round to one side and rake it across (the game turns the root)."""
    a0, a1 = W_HOOK; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); w = seg(t, a0, a0 + .12) * (1 - seg(t, a1, 1))
    p = base(); legs(p, 6 * k, -4 * k, 10 * k, 10 * k); tail(p, 10 * k, -25 * k + 50 * w)
    p['Neck'] = [(Z, 25 * k - 50 * w), (X, 15 * k)]; p['Head'] = [(Z, 20 * k - 40 * w), (Y, 15 * k - 30 * w)]; p['Hips'] = [(Z, -8 * k + 16 * w)]
    return p


def rush(t):
    """Charge: head down, antlers levelled forward, galloping hard."""
    p = gait(1.2, 38, 1.)(t * 2 % 1)
    p['Neck'] = [(X, 38)]; p['Head'] = [(X, 25)]; tail(p, 30)
    return p


W_LEAP = phases(.7, 1.0, .8)
def leap(t):
    """Crouch, spring high with the legs tucked, land on the forehooves."""
    a0, a1 = W_LEAP; crouch = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .08)); air = seg(t, a0, a0 + .1) * (1 - seg(t, a1 - .05, a1))
    land = seg(t, a1 - .05, a1) * (1 - seg(t, a1 + .2, 1)); arc = math.sin(max(0., min(1., (t - a0) / (a1 - a0))) * math.pi) if a0 < t < a1 else 0.
    p = base(); legs(p, -10 * crouch + 45 * air - 10 * land, 20 * crouch - 35 * air, 0, 30 * crouch + 70 * air, 40 * crouch + 50 * air); tail(p, 30 * air)
    p['Hips'] = [(X, 8 * crouch - 6 * air + 6 * land)]; p['Neck'] = [(X, 10 * crouch - 10 * air + 20 * land)]
    p['root'] = (0, 0, -.25 * crouch - .15 * land + 1.6 * arc)
    return p


W_ROOT = phases(.9, 1.4, .9)
def roots(t):
    """Stamp a forehoof three times and hold the antlers low, glaring, while the roots run."""
    a0, a1 = W_ROOT; k = seg(t, 0, a0) * (1 - seg(t, a1, 1))
    u = max(0., min(1., (t - a0) / (a1 - a0))) * 3 if a0 <= t < a1 else (0. if t < a0 else 3.)
    stamp = 1 - abs(((u % 1) - .5) * 2) if t < a1 else 0.
    p = base(); legs(p, 10 * k, 0, 4 * k, 10 * k); tail(p, 20 * k)
    p['ArmA.L'] = mirror([(X, -50 * seg(t, 0, a0) * (1 - seg(t, a1, 1)) * (.5 + .5 * stamp))], 1); p['ArmB.L'] = mirror([(X, 70 * k * stamp)], 1)
    p['Neck'] = [(X, 30 * k)]; p['Head'] = [(X, 20 * k), (Z, 6 * S(t * 20) * k)]; p['Chest'] = [(X, 5 * k)]
    p['root'] = (0, 0, -.06 * k)
    return p


W_BLOOM = phases(1.0, .5, 1.1)
def bloom(t):
    """Rear up tall, shake the flowering antlers, and slam down so the ring of moss bursts."""
    a0, a1 = W_BLOOM; up = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .15)); slam = seg(t, a0, a0 + .15) * (1 - seg(t, a1 + .3, 1))
    sh = S(t * 70) * up
    p = base(); legs(p, 70 * up - 10 * slam, -22 * up + 6 * slam, 6 * up + 8 * slam, 90 * up, 16 * up); tail(p, 35 * up)
    p['Hips'] = [(X, -45 * up)]; p['Neck'] = [(X, -25 * up + 25 * slam), (Z, 3 * sh)]; p['Head'] = [(X, -20 * up + 15 * slam), (Y, 8 * sh)]
    p['root'] = (0, .5 * up, .65 * up - .1 * slam)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base(); legs(p, 8 * k, -4 * k, 6 * k, 10 * k); tail(p, 30 * k)
    p['Neck'] = [(X, -30 * k)]; p['Head'] = [(X, -35 * k), (Z, sh * 4)]; p['Hips'] = [(X, -6 * k)]
    p['root'] = (0, .1 * k, .12 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base(); legs(p, -8 * k, 8 * k, 6 * k, 14 * k)
    p['Neck'] = [(X, -20 * k), (Z, 12 * k)]; p['Head'] = [(X, -15 * k)]; p['Hips'] = [(Y, 6 * k)]
    p['root'] = (0, .3 * k, .05 * k)
    return p


def topple(t):
    """Forelegs fold: it drops onto its chest, head thrashing, then springs back up."""
    fall = seg(t, 0, .14); up = seg(t, .8, .97); k = fall * (1 - up); th = t * 10 * math.tau
    p = base(); legs(p, -25 * k, -15 * k, 8 * k, 110 * k, 70 * k); tail(p, 0, S(th) * 20 * k)
    p['Chest'] = [(X, 18 * k), (Y, 8 * k)]; p['Hips'] = [(X, 8 * k)]; p['Neck'] = [(X, 10 * k + S(th * .5) * 10 * k), (Z, S(th * .3) * 15 * k)]
    p['root'] = (0, 0, -.55 * k)
    return p


def dead(t):
    """Keels over onto its side, legs stretched out."""
    fall = seg(t, 0, .5)
    p = base(); legs(p, 20 * fall, -20 * fall, 0, 5 * fall); tail(p, 0, 20 * fall)
    p['Hips'] = [(Y, 84 * fall)]; p['Neck'] = [(X, 20 * fall), (Y, 15 * fall)]; p['Head'] = [(X, 10 * fall)]
    p['root'] = (0, 0, -.3 * fall)
    return p


ACTIONS = [('idle', 3.0, idle), ('walk', 1.2, gait(.6, 24)), ('run', .8, gait(1., 34, .6)),
           ('swipe', 1.8, swipe), ('smash', 2.0, smash), ('spin', 2.1, spin), ('rush', 1.0, rush), ('leap', 2.5, leap),
           ('roots', 3.2, roots), ('bloom', 2.6, bloom), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.2, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn, fps=30)
kit.export(OUT, PREVIEW, 'stag.blend')
