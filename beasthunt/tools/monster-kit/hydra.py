"""Magma Hydra (삼두 용암뱀) — a three-headed lava serpent, original Beast Hunt monster.

Chapter 5 climbs back into the volcano. A low, heavy basalt body on four splayed legs, a thick
tail, and three long serpent necks rising from the chest, each ending in a horned head with a
glowing throat. The three heads breathe while the whole body turns, so three jets of fire wheel
round it with gaps between them; they strike one after another at long range; and it drives
rings of lava geysers out through the ground, each ring with its gaps where the last one had
geysers. Breakable: the horns of the three heads (head), the obsidian claws of its front feet
(arms) and the obsidian spikes of its tail (tail).

Run:  python hydra.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import V, X, Y, Z, S, C, bone, ball, tube, seg, mirror, phases, to_bone, horn, crystal, ico, material
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'MagmaHydra.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(113)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .7, 1.2), (0, -.4, 1.3))
bone('Chest', (0, -.4, 1.3), (0, -1.25, 1.45), 'Hips')
# Three necks: the centre one reaches forward and up, the side ones splay out to either side.
NECKS = {
    'C': [V(0, -1.25, 1.55), V(0, -1.8, 2.4), V(0, -2.15, 3.1), V(0, -2.4, 3.5)],
    'L': [V(.4, -1.1, 1.5), V(1.15, -1.35, 2.1), V(1.75, -1.55, 2.55), V(2.15, -1.75, 2.8)],
    'R': [V(-.4, -1.1, 1.5), V(-1.15, -1.35, 2.1), V(-1.75, -1.55, 2.55), V(-2.15, -1.75, 2.8)],
}
HEADS = {}
for n, P in NECKS.items():
    for i in range(3): bone(f'Neck{n}{i + 1}', P[i], P[i + 1], 'Chest' if i == 0 else f'Neck{n}{i}')
    tip = P[3] + V(.25 if n == 'L' else -.25 if n == 'R' else 0, -.72, -.12)
    bone(f'Head{n}', P[3], tip, f'Neck{n}3'); bone(f'Jaw{n}', P[3] + V(0, -.05, -.18), tip + V(0, .05, -.3), f'Head{n}')
    HEADS[n] = (P[3], tip)
TAIL = [V(0, .7, 1.15), V(0, 1.6, 1.0), V(0, 2.5, .75), V(0, 3.35, .5), V(0, 4.1, .35)]
for i in range(4): bone(f'Tail{i + 1}', TAIL[i], TAIL[i + 1], 'Hips' if i == 0 else f'Tail{i}')
ARM, LEG = {}, {}
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = V(.7 * s, -.95, 1.15), V(1.3 * s, -1.05, .85), V(1.45 * s, -1.15, .22), V(1.5 * s, -1.5, .04)
    ARM[n] = (sh, el, wr, tip)
    bone(f'ArmA.{n}', sh, el, 'Chest'); bone(f'ArmB.{n}', el, wr, f'ArmA.{n}'); bone(f'Hand.{n}', wr, tip, f'ArmB.{n}')
    hip, knee, ank, toe = V(.7 * s, .6, 1.1), V(1.3 * s, .7, .8), V(1.45 * s, .75, .22), V(1.5 * s, .45, .04)
    LEG[n] = (hip, knee, ank, toe)
    bone(f'LegA.{n}', hip, knee, 'Hips'); bone(f'LegB.{n}', knee, ank, f'LegA.{n}'); bone(f'Foot.{n}', ank, toe, f'LegB.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, -.1, 1.2), 1.05, .95, 1.5, .7)          # long low barrel
ball(V(0, -1.05, 1.45), .85, 1.15, .9, .85)       # chest where the necks join
for n, P in NECKS.items():
    for i in range(3): tube(P[i], P[i + 1], .36 - i * .05, .31 - i * .05)
    a, b = HEADS[n]
    ball(a + (b - a) * .35, .36, .85, 1.25, .75)       # skull
    ball(a + (b - a) * .8 + V(0, 0, -.06), .24, .8, 1.2, .6)   # snout
    ball(a + (b - a) * .45 + V(0, 0, -.25), .25, .8, 1.3, .55)  # jaw
for i in range(4): tube(TAIL[i], TAIL[i + 1], .5 - i * .1, .42 - i * .1)
for s in (1, -1):
    for leg in (ARM['L' if s > 0 else 'R'], LEG['L' if s > 0 else 'R']):
        a, b, c, d = leg
        tube(a, b, .36, .3); tube(b, c, .3, .24); ball(c + V(0, -.12, -.1), .3, 1.1, 1.3, .45)


def skin(p, n, c):
    """Black basalt scales, red-brown belly, ash-grey on the ridges."""
    if n.z < -.4 and p.z < 1.6: c = c.lerp(Vector((.42, .12, .06)), .55)
    if n.z > .75: c = c.lerp(Vector((.32, .3, .3)), .35)
    return c

body = kit.make_body('Hydra', ((.07, .06, .06), (.12, .09, .08), (.26, .1, .06), (.09, .07, .07)), groove=1.6, ratio=.12, colour_fn=skin)
rig = kit.make_rig('Hydra', body, rigid=['Hand.L', 'Hand.R', 'Foot.L', 'Foot.R', 'JawC', 'JawL', 'JawR'])

# ---------------------------------------------------------------- hard parts
OBS = material('HydraObsidian', (.1, .08, .1), (.3, .05, .02), .4, .22, .2)
MAGMA = material('HydraMagma', (1., .45, .1), (1., .42, .08), 4.5, .3)
EMBER = material('HydraEmber', (1., .7, .25), (1., .6, .15), 6., .3)
HORN = material('HydraHorn', (.26, .2, .17), rough=.45)
TOOTH = material('HydraTooth', (.92, .86, .74), rough=.4)

# Heads: two swept-back horns each (head breakable), glowing eyes and a burning throat.
for n, (a, b) in HEADS.items():
    d = (b - a).normalized(); s = 1 if n == 'L' else -1 if n == 'R' else 0
    for k, sx in ((0, 1), (1, -1)):
        side = V(sx * .17, 0, 0)
        base = a + d * .2 + side + V(0, 0, .18)
        pts = [base, base + V(sx * .12, .25, .25), base + V(sx * .2, .6, .35), base + V(sx * .22, .9, .32)]
        to_bone(horn(f'horn{n}{k}', pts[:3], (.1, .08, .06), HORN, sides=6), f'Head{n}')
        to_bone(crystal(f'BRK_head_tip{n}{k}', pts[2], pts[3] + V(0, .1, .05), .06, OBS, sides=5, facet=.45), f'Head{n}')
        to_bone(ico(f'eye{n}{k}', a + d * .48 + V(sx * .2, 0, .1), .055, EMBER), f'Head{n}')
    to_bone(ico(f'BRK_head_stub{n}', a + d * .25 + V(0, 0, .3), .1, MAGMA), f'Head{n}')
    to_bone(ico(f'throat{n}', a + d * .62 + V(0, 0, -.2), .14, MAGMA), f'Jaw{n}')
    for j in range(4):   # fangs along the upper jaw
        for sx in (1, -1):
            t0 = a + d * (.55 + j * .1) + V(sx * .13, 0, -.12)
            to_bone(crystal(f'fang{n}{j}{sx}', t0, t0 + V(0, 0, -.14 + j * .02), .03, TOOTH, sides=3, facet=.6), f'Head{n}')

# Magma plates along the back and necks (fixed): glowing cracked ridge.
for j in range(8):
    y = -1.0 + j * .3; z = 1.85 - abs(y) * .12
    b = V(0, y, z - .1)
    to_bone(crystal(f'plate{j}', b, b + V(0, .18, .32 - abs(j - 3) * .03), .13, MAGMA if j % 2 else OBS, sides=4, facet=.5, flat=.45), 'Chest' if y < -.4 else 'Hips')
for n, P in NECKS.items():
    for i in range(3):
        b = P[i] + (P[i + 1] - P[i]) * .5; b = b + V(0, .1, .32 - i * .05)
        to_bone(crystal(f'nplate{n}{i}', b, b + V(0, .22, .18), .08, MAGMA, sides=4, facet=.5, flat=.5), f'Neck{n}{i + 1}')
for s in (1, -1):   # glowing lava cracks on the flanks
    for j in range(5):
        b = V(.95 * s, -.6 + j * .35, 1.25 + .08 * S(j))
        to_bone(crystal(f'crack{s}{j}', b, b + V(.08 * s, .14, .05), .05, MAGMA, sides=3, facet=.6, flat=.4), 'Chest' if b.y < -.4 else 'Hips')

# Front claws: obsidian talons (arms); hind feet keep plain claws.
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    to_bone(ico(f'BRK_arms_stub{n}', wr + V(0, -.25, -.05), .1, MAGMA), f'Hand.{n}')
    for j in range(3):
        b = wr + V((j - 1) * .15, -.3, -.12)
        to_bone(crystal(f'BRK_arms_tip{n}{j}', b, b + V((j - 1) * .08, -.32, -.12), .07, OBS, sides=4, facet=.5), f'Hand.{n}')
    for j in range(3):
        to_bone(crystal(f'hclaw{n}{j}', LEG[n][2] + V((j - 1) * .15, -.28, -.12), LEG[n][2] + V((j - 1) * .18, -.5, -.18), .05, HORN, sides=4), f'Foot.{n}')

# Tail: a row of obsidian spikes and a burning tip (tail).
to_bone(ico('BRK_tail_stub', TAIL[3] + V(0, 0, .2), .12, MAGMA), 'Tail4')
for j in range(5):
    f = j / 4; b = TAIL[2] + (TAIL[4] - TAIL[2]) * f + V(0, 0, .3 - f * .18)
    to_bone(crystal(f'BRK_tail_tip{j}', b, b + V(0, .15, .38 - f * .15), .09 - f * .03, OBS, sides=4, facet=.45), 'Tail3' if f < .5 else 'Tail4')
to_bone(ico('tailfire', TAIL[4], .14, EMBER), 'Tail4')

# ---------------------------------------------------------------- animation
SIDES = (('L', 1), ('R', -1))


def legs(p, f=0., h=0., spread=0., fk=0., hk=0.):
    for n, s in SIDES:
        p[f'ArmA.{n}'] = mirror([(X, -f), (Z, spread * s)], s); p[f'ArmB.{n}'] = mirror([(X, fk)], s)
        p[f'LegA.{n}'] = mirror([(X, -h), (Z, -spread * s)], s); p[f'LegB.{n}'] = mirror([(X, -hk)], s)


def neck(p, n, lift=0., side=0., jaw=0.):
    """lift rears the neck back and up (+), side turns it (+ = toward +X), jaw opens the mouth."""
    for i in range(3): p[f'Neck{n}{i + 1}'] = [(X, -lift * (.25 + i * .15)), (Z, side * (.25 + i * .15))]
    p[f'Head{n}'] = [(X, lift * .2)]; p[f'Jaw{n}'] = [(X, jaw)]


def necks(p, lift=0., side=0., jaw=0., spread=0.):
    for n, s in (('C', 0), ('L', 1), ('R', -1)): neck(p, n, lift, side + spread * s, jaw)


def tail(p, side=0., lift=0.):
    for i in range(4): p[f'Tail{i + 1}'] = [(Z, side * (.6 + i * .2)), (X, lift)]


def base(): return {}


def idle(t):
    ph = t * math.tau; p = base(); b = S(ph)
    legs(p)
    for k, (n, s) in enumerate((('C', 0), ('L', 1), ('R', -1))): neck(p, n, 6 * S(ph + k * 2), 8 * S(ph * .5 + k), 4 + 4 * S(ph * 2 + k))
    tail(p, 10 * S(ph * .5)); p['Chest'] = [(X, -1.5 * b)]
    p['root'] = (0, 0, b * .02)
    return p


def gait(speed, amp):
    """Sprawling lizard gait: the body snakes side to side while diagonal legs reach."""
    def f(t):
        ph = t * math.tau; p = base()
        for n, s in SIDES:
            o = ph + (n == 'L') * math.pi
            p[f'ArmA.{n}'] = mirror([(X, -S(o) * amp), (Y, C(o) * amp * .4)], s); p[f'ArmB.{n}'] = mirror([(X, max(0., S(o)) * amp * .6)], s)
            p[f'LegA.{n}'] = mirror([(X, -S(o + math.pi) * amp), (Y, C(o) * amp * .4)], s)
        p['Hips'] = [(Z, 7 * S(ph))]; p['Chest'] = [(Z, -9 * S(ph))]; tail(p, 16 * S(ph + 1))
        for k, n in enumerate('CLR'): neck(p, n, 4 * S(ph * 2 + k), 8 * S(ph + k), 3)
        p['root'] = (0, 0, abs(S(ph)) * .05 * speed)
        return p
    return f


W_BITE = phases(.55, .22, .75)
def swipe(t):
    """Centre head pulls back and snaps forward."""
    a0, a1 = W_BITE; back = seg(t, 0, a0) * (1 - seg(t, a0, a1)); snap = seg(t, a0, a1) * (1 - seg(t, a1 + .2, 1))
    p = base(); legs(p, -4 * back, 0, 4 * back); necks(p, 8 * back, 0, 10 * back, 6 * back)
    neck(p, 'C', 40 * back - 50 * snap, 0, 35 * back + 10 * snap); p['Chest'] = [(X, -6 * back + 6 * snap)]
    p['root'] = (0, .15 * back - .35 * snap, 0)
    return p


W_STOMP = phases(.9, .15, .95)
def smash(t):
    """Rears up on the hind legs with the necks high and crashes the front down."""
    a0, a1 = W_STOMP; up = seg(t, 0, a0) * (1 - seg(t, a0, a1)); down = seg(t, a0, a1) * (1 - seg(t, a1 + .2, 1))
    p = base(); legs(p, 45 * up - 6 * down, -15 * up, 8 * up, 40 * up); necks(p, 30 * up - 15 * down, 0, 20 * up, 10 * up); tail(p, 0, -12 * up)
    p['Hips'] = [(X, -26 * up + 4 * down)]
    p['root'] = (0, .45 * up, .5 * up - .06 * down)
    return p


W_SWEEP = phases(.8, .55, .9)
def spin(t):
    """Tail lash: coils the tail round one side and whips it across (the game turns the root)."""
    a0, a1 = W_SWEEP; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); w = seg(t, a0, a0 + .15) * (1 - seg(t, a1, 1))
    p = base(); legs(p, 0, 0, 8 * k); necks(p, 10 * k, -25 * k + 40 * w, 8 * k); tail(p, 45 * k - 90 * w)
    p['Hips'] = [(Z, -10 * k + 20 * w)]; p['Chest'] = [(Z, 6 * k - 12 * w)]
    return p


W_FAN = phases(1.0, 2.4, 1.0)
def fan(t):
    """Three heads splay wide and breathe while the body slowly wheels (the game turns the root)."""
    a0, a1 = W_FAN; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); act = seg(t, a0, a0 + .08) * (1 - seg(t, a1, a1 + .1)); sh = S(t * 70) * act
    p = base(); legs(p, 6 * k, -4 * k, 12 * k, 10 * k)
    for n, s in (('C', 0), ('L', 1), ('R', -1)): neck(p, n, 25 * k - 40 * act + sh * 2, s * (35 * k + 10 * act), 10 * k + 35 * act)
    tail(p, 20 * act * S(t * 3)); p['Chest'] = [(X, 8 * k)]
    p['root'] = (0, 0, -.1 * k)
    return p


W_LUNGE = phases(.9, 1.2, 1.0)
def lunge(t):
    """All three heads coil back, then strike one after another: left, centre, right."""
    a0, a1 = W_LUNGE; coil = seg(t, 0, a0); p = base(); legs(p, -6 * coil, 4 * coil, 8 * coil, 12 * coil)
    for i, (n, s) in enumerate((('L', 1), ('C', 0), ('R', -1))):
        st = a0 + (a1 - a0) * i / 3; strike = seg(t, st, st + .06) * (1 - seg(t, st + .2, min(1, st + .32)))
        back = coil * (1 - seg(t, st, st + .05)) + seg(t, st + .22, min(1, st + .4)) * (1 - seg(t, a1 + .05, 1)) * .4
        neck(p, n, 45 * back - 70 * strike, s * (15 * back - 10 * strike), 30 * back + 15 * strike)
    p['Chest'] = [(X, -8 * coil * (1 - seg(t, a1, 1)))]
    p['root'] = (0, .15 * coil * (1 - seg(t, a1, 1)), 0)
    return p


W_GEY = phases(1.0, 2.0, 1.1)
def geyser(t):
    """Heads raised high and roaring, it beats the ground with its front feet three times."""
    a0, a1 = W_GEY; k = seg(t, 0, a0) * (1 - seg(t, a1, 1))
    if a0 <= t < a1: u = (t - a0) / (a1 - a0) * 3; f = u - int(u); beat = 1 - seg(f, 0, .12) if f < .12 else seg(f, .55, .95)
    else: beat = seg(t, 0, a0) if t < a0 else 0.
    p = base(); legs(p, 35 * beat, -8 * beat, 6 * k, 30 * beat); necks(p, 35 * k, 0, 30 * k, 18 * k); tail(p, 0, 15 * k)
    p['Hips'] = [(X, -18 * beat)]
    p['root'] = (0, .25 * beat, .3 * beat)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base(); legs(p, 8 * k, -4 * k, 6 * k); necks(p, 35 * k + sh * 3, 0, 40 * k, 20 * k); tail(p, sh * 6, 10 * k)
    p['root'] = (0, .1 * k, .12 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base(); legs(p, -6 * k, 6 * k, 6 * k); necks(p, 25 * k, 12 * k, 20 * k, 10 * k)
    p['Hips'] = [(Y, 6 * k)]; p['root'] = (0, .3 * k, .04 * k)
    return p


def topple(t):
    """Belly-flops flat, necks sprawled on the ground and thrashing, then lifts back up."""
    fall = seg(t, 0, .14); up = seg(t, .8, .97); k = fall * (1 - up); th = t * 9 * math.tau
    p = base(); legs(p, -25 * k, 20 * k, 40 * k, 10 * k)
    for i, (n, s) in enumerate((('C', 0), ('L', 1), ('R', -1))): neck(p, n, -45 * k, s * 25 * k + S(th + i * 2) * 18 * k, 20 * k * (S(th + i) > 0))
    tail(p, S(th * .6) * 25 * k)
    p['root'] = (0, 0, -.55 * k)
    return p


def dead(t):
    """Collapses onto its side; the necks fall slack one after another."""
    fall = seg(t, 0, .5)
    p = base(); legs(p, 10 * fall, -10 * fall, 8 * fall)
    for i, (n, s) in enumerate((('C', 0), ('L', 1), ('R', -1))): neck(p, n, -40 * seg(t, .1 * i, .4 + .1 * i), s * 20 * fall, 25 * fall)
    tail(p, 25 * fall); p['Hips'] = [(Y, 75 * fall)]
    p['root'] = (0, 0, -.35 * fall)
    return p


ACTIONS = [('idle', 3.2, idle), ('walk', 1.4, gait(.6, 24)), ('run', .9, gait(1., 32)),
           ('swipe', 1.52, swipe), ('smash', 2.0, smash), ('spin', 2.25, spin), ('fan', 4.4, fan), ('lunge', 3.1, lunge),
           ('geyser', 4.1, geyser), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn, fps=30 if name != 'lunge' else 60)
kit.export(OUT, PREVIEW, 'hydra.blend')
