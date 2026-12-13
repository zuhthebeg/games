"""Dune Wyrm (모래굴뱀) — a burrowing sand serpent, original Beast Hunt monster.

A long legless body lies on the sand while the front third rears up; a pair of
spade claws near the chest digs. The head opens into three armoured mandibles
around a glowing throat. Breakable: the mandible blades (head), the spade claws
(arms) and the drill spikes at the tail tip (tail). Dorsal plates ride the spine
bones as rigid shells, so the back reads as a row of armour as it coils.

Run:  python wyrm.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import V, X, Y, Z, S, C, bone, ball, tube, chain, seg, mirror, phases, to_bone, horn, crystal, ico, join, material
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'DuneWyrm.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(31)

# ---------------------------------------------------------------- skeleton
# Front: hips -> spine -> rising neck -> head. Back: hips -> six tail bones lying on the sand.
FRONT = [(0, 1.3, .9), (0, .2, 1.0), (0, -.8, 1.35), (0, -1.55, 2.05), (0, -2.05, 2.85), (0, -2.35, 3.45)]
NAMES = ['Hips', 'Spine1', 'Spine2', 'Neck1', 'Neck2']
for i, n in enumerate(NAMES): bone(n, FRONT[i], FRONT[i + 1], None if i == 0 else NAMES[i - 1])
bone('Head', (0, -2.35, 3.45), (0, -3.45, 3.3), 'Neck2')
for n, h, t in (('Mand.L', (.28, -3.0, 3.38), (.55, -3.95, 3.25)), ('Mand.R', (-.28, -3.0, 3.38), (-.55, -3.95, 3.25)), ('Mand.B', (0, -2.9, 3.05), (0, -3.85, 2.85))):
    bone(n, h, t, 'Head')
TAIL = [(0, 1.3, .9), (0, 2.5, .8), (0, 3.7, .7), (0, 4.9, .6), (0, 6.0, .5), (0, 7.0, .42), (0, 7.9, .38)]
for i in range(6): bone(f'Tail{i + 1}', TAIL[i], TAIL[i + 1], 'Hips' if i == 0 else f'Tail{i}')
for s, n in ((1, 'L'), (-1, 'R')):
    bone(f'Arm.{n}', (.62 * s, -.55, 1.15), (1.25 * s, -.95, .85), 'Spine1')
    bone(f'Fore.{n}', (1.25 * s, -.95, .85), (1.45 * s, -1.55, .2), f'Arm.{n}')

# ---------------------------------------------------------------- body sculpt
chain([(0, -2.35, 3.45), (0, -2.05, 2.85), (0, -1.55, 2.05), (0, -.8, 1.35), (0, .2, 1.0), (0, 1.3, .9)], [.62, .66, .74, .84, .9, .88])
chain(TAIL, [.88, .8, .68, .55, .42, .3, .2])
ball(V(0, -2.8, 3.42), .78, 1.15, 1.35, .85)     # head dome
ball(V(0, -.2, .85), .7, 1.1, 1.6, .55)          # belly sag on the sand
for s in (1, -1): ball(V(.7 * s, -.6, 1.1), .32)  # claw shoulders

def bands(p, n, c):
    """Dune banding: dark stripes across the back, a pale scaled belly."""
    if n.z < -.45: return c.lerp(Vector((.8, .68, .46)), .5)
    w = (p.y * 1.25) % 1.0
    k = max(0., 1 - abs(w - .5) * 6) * max(0., n.z)
    return c.lerp(Vector((.14, .08, .04)), k * .85)

body = kit.make_body('Wyrm', ((.3, .2, .1), (.56, .38, .19), (.76, .58, .32), (.18, .11, .05)), groove=2.8, ratio=.07, colour_fn=bands)
rig = kit.make_rig('Wyrm', body, rigid=[b for b in kit.B if b.startswith(('Mand', 'Arm', 'Fore'))])

# ---------------------------------------------------------------- hard parts
PLATE = material('WyrmPlate', (.16, .1, .055), rough=.4, metal=.15)
BONE = material('WyrmBone', (.86, .78, .6), rough=.35)
CLAW = material('WyrmClaw', (.18, .12, .08), rough=.25, metal=.25)
GLOW = material('WyrmGlow', (1., .55, .2), (1., .5, .15), 4.)
EMBER = material('WyrmEmber', (.95, .6, .3), (1., .45, .1), .8, .3)


def plate(name, at, w, l, up, mat, bname, tilt=0.):
    """Curved armour shell: a low horn arched over the back, wide across X."""
    at = Vector(at)
    pts = [at + V(-w, 0, -up * .4), at + V(-w * .55, -l * .1, up * .5), at + V(0, -l * .15, up), at + V(w * .55, -l * .1, up * .5), at + V(w, 0, -up * .4)]
    o = horn(name, pts, [l * .25, l * .42, l * .5, l * .42, l * .25], mat, 5)
    to_bone(o, bname); return o


# Dorsal armour row (front to back), each plate rides the bone under it.
ROW = [((0, -2.0, 3.45), .5, .5, .2, 'Neck2'), ((0, -1.6, 2.72), .58, .55, .22, 'Neck1'), ((0, -1.05, 2.0), .68, .6, .24, 'Spine2'),
       ((0, -.3, 1.72), .78, .65, .26, 'Spine1'), ((0, .6, 1.7), .82, .7, .26, 'Hips'), ((0, 1.6, 1.62), .78, .7, .25, 'Tail1'),
       ((0, 2.6, 1.5), .7, .65, .23, 'Tail2'), ((0, 3.6, 1.32), .6, .6, .2, 'Tail3'), ((0, 4.6, 1.1), .48, .55, .18, 'Tail4'),
       ((0, 5.6, .9), .36, .5, .15, 'Tail5'), ((0, 6.5, .74), .26, .45, .12, 'Tail6')]
for i, (at, w, l, up, b) in enumerate(ROW): plate(f'plate{i}', at, w, l, up, PLATE, b)
# A spine ridge along the plate row for silhouette.
for i, (at, w, l, up, b) in enumerate(ROW[:9]):
    a = Vector(at) + V(0, 0, up * .8)
    to_bone(crystal(f'ridge{i}', a, a + V(0, .35, .55 - i * .04), .1, BONE, sides=4, flat=.35), b)

# Head: a bone helmet with brow horns, a glowing eye cluster and throat.
to_bone(horn('helm', [V(0, -2.15, 3.85), V(0, -2.75, 3.98), V(0, -3.3, 3.8), V(0, -3.68, 3.42)], [.5, .58, .48, .2], PLATE, 7), 'Head')
to_bone(horn('crest', [V(0, -2.6, 4.5), V(0, -2.2, 4.8), V(0, -1.75, 4.95)], [.12, .09, 0], BONE, 5), 'Head')
for s in (1, -1):
    to_bone(horn(f'brow{s}', [V(.45 * s, -2.6, 3.95), V(.95 * s, -2.3, 4.35), V(1.25 * s, -1.8, 4.55)], [.16, .1, 0], BONE, 5), 'Head')
    for k in range(3):
        to_bone(ico(f'eye{s}{k}', (.55 * s, -3.05 + k * .17, 3.62 - k * .05), .07 - k * .012, GLOW), 'Head')
to_bone(ico('throat', V(0, -3.1, 3.25), .26, GLOW), 'Head')

# Three mandibles: bone plates lined with teeth; the blade edges are the breakable part.
for n, s in (('L', 1), ('R', -1)):
    base, tip = V(.3 * s, -3.0, 3.38), V(.55 * s, -3.95, 3.25)
    to_bone(crystal(f'mand{n}', base, tip + V(.1 * s, 0, 0), .3, PLATE, sides=5, facet=.3, flat=.45, bend=(-.15 * s, 0, 0)), f'Mand.{n}')
    for k in range(3):
        b = base.lerp(tip, .25 + k * .25)
        to_bone(crystal(f'BRK_head_tip{n}{k}', b, b + V(-.32 * s, -.15, -.08), .07, EMBER, sides=4, flat=.4), f'Mand.{n}')
    to_bone(crystal(f'BRK_head_tip{n}h', tip, tip + V(-.35 * s, -.45, -.05), .12, EMBER, sides=4, flat=.4), f'Mand.{n}')
base, tip = V(0, -2.9, 3.05), V(0, -3.85, 2.85)
to_bone(crystal('mandB', base, tip, .32, PLATE, sides=5, facet=.3, flat=.45), 'Mand.B')
for k in range(3):
    b = base.lerp(tip, .25 + k * .25)
    to_bone(crystal(f'BRK_head_tipB{k}', b, b + V(0, -.12, .32), .07, EMBER, sides=4, flat=.4), 'Mand.B')
to_bone(ico('BRK_head_stub', V(0, -3.3, 3.25), .14, GLOW), 'Head')

# Spade claws: an armoured arm and three broad digging blades (breakable).
for s, n in ((1, 'L'), (-1, 'R')):
    to_bone(horn(f'arm{n}', [V(.62 * s, -.55, 1.15), V(.95 * s, -.8, 1.08), V(1.25 * s, -.95, .85)], [.22, .2, .17], PLATE, 6), f'Arm.{n}')
    to_bone(horn(f'fore{n}', [V(1.25 * s, -.95, .85), V(1.38 * s, -1.25, .55), V(1.45 * s, -1.55, .25)], [.17, .15, .14], PLATE, 6), f'Fore.{n}')
    for k, ox in enumerate((-.2, 0, .2)):
        b = V(1.45 * s + ox * s, -1.6, .25)
        to_bone(crystal(f'BRK_arms_tip{n}{k}', b, b + V(ox * .8 * s, -.55, -.18), .14, CLAW, sides=4, flat=.35, bend=(0, 0, -.12)), f'Fore.{n}')
    to_bone(ico(f'BRK_arms_stub{n}', V(1.45 * s, -1.58, .28), .15, GLOW), f'Fore.{n}')

# Tail drill: a crown of spiral spikes (breakable) around a glowing core.
tend, tdir = V(*TAIL[-1]), V(0, 1, 0)
for k in range(6):
    a = k / 6 * math.tau
    off = V(math.cos(a) * .2, 0, math.sin(a) * .2)
    to_bone(crystal(f'BRK_tail_tip{k}', tend + off, tend + off * 2.2 + tdir * 1.0 + V(math.cos(a + 1) * .15, 0, math.sin(a + 1) * .15), .11, CLAW, sides=4, flat=.5), 'Tail6')
to_bone(ico('BRK_tail_stub', tend, .2, GLOW), 'Tail6')

# ---------------------------------------------------------------- animation
TAILS = [f'Tail{i}' for i in range(1, 7)]


def base():
    return {}


def wave(p, ph, amp, k=.9, lift=0.):
    """Side-to-side travelling wave along the body (S-curve slither)."""
    p['Spine1'] = [(Z, S(ph + .6) * amp * .5)]; p['Spine2'] = [(Z, S(ph + 1.2) * amp * .4)]
    for i, t in enumerate(TAILS): p[t] = [(Z, S(ph - (i + 1) * k) * amp), (X, lift)]


def claws(p, ph, amp, dig=0.):
    for n, s in (('L', 1), ('R', -1)):
        a = ph + (0 if n == 'L' else math.pi)
        p[f'Arm.{n}'] = mirror([(X, -S(a) * amp - dig * 30), (Y, C(a) * amp * .4 * s)], s)
        p[f'Fore.{n}'] = [(X, max(0., S(a)) * amp * .6 + dig * 25)]


def jaws(p, o):
    """o: 0 closed .. 1 wide open (three mandibles flare out)."""
    p['Mand.L'] = [(Z, 28 * o), (X, -6 * o)]; p['Mand.R'] = [(Z, -28 * o), (X, -6 * o)]; p['Mand.B'] = [(X, 18 * o)]


def idle(t):
    ph = t * math.tau; p = base(); wave(p, ph, 6, .7)
    p['Neck1'] = [(Z, S(ph) * 5), (X, S(ph * 2) * 2)]; p['Neck2'] = [(Z, S(ph - .7) * 6)]; p['Head'] = [(Z, -S(ph - .7) * 6), (X, S(ph * 2) * 3)]
    jaws(p, .08 + .06 * S(ph * 2)); claws(p, 0, 0)
    p['root'] = (0, 0, S(ph * 2) * .03)
    return p


def gait(speed, amp):
    def f(t):
        ph = t * math.tau; p = base(); wave(p, ph, amp, .95)
        p['Hips'] = [(Z, S(ph) * amp * .25)]
        p['Neck1'] = [(X, 8 * speed), (Z, -S(ph + .6) * amp * .3)]; p['Head'] = [(X, -6 * speed), (Z, S(ph) * amp * .2)]
        claws(p, ph * 2, 28 * speed); jaws(p, .1)
        p['root'] = (S(ph) * .1 * speed, 0, abs(S(ph * 2)) * .05)
        return p
    return f


W_BITE = phases(.55, .22, .75)
def swipe(t):
    """Strike: neck coils back and up, then lunges down with all three mandibles open, snapping shut."""
    a0, a1 = W_BITE; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .06)); hit = seg(t, a0, a0 + .06) * (1 - seg(t, a1 + .15, 1))
    p = base(); wave(p, t * 2, 4)
    p['Spine2'] = [(X, -10 * k + 12 * hit)]; p['Neck1'] = [(X, -22 * k + 28 * hit)]; p['Neck2'] = [(X, -20 * k + 22 * hit)]; p['Head'] = [(X, 20 * k - 8 * hit)]
    jaws(p, .9 * k + .9 * hit * (1 - seg(t, a0 + .03, a1)) + .1)
    claws(p, 0, 0, .5 * hit)
    p['root'] = (0, .2 * k - .5 * hit, 0)
    return p


W_SWEEP = phases(.8, .55, .9)
def spin(t):
    """Tail lash: the body curls into a C, then the tail whips round (the game turns the root)."""
    a0, a1 = W_SWEEP; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); whip = seg(t, a0, a1)
    p = base()
    p['Spine1'] = [(Z, -10 * k)]; p['Neck1'] = [(Z, -18 * k + 30 * whip * k)]
    for i, tb in enumerate(TAILS): p[tb] = [(Z, (16 * k - 34 * whip * k) * (1 + i * .1)), (X, 4 * k * whip)]
    jaws(p, .3 * k)
    return p


def rush(t):
    """Charge: head low like a battering ram, body throws a fast deep S-wave."""
    w = seg(t, 0, .3); run = seg(t, .28, .34) * (1 - seg(t, .86, 1)); ph = max(0, t - .28) * 12 * math.tau
    p = base(); wave(p, ph, 22 * run + 4, 1.0)
    p['Spine2'] = [(X, 10 * run)]; p['Neck1'] = [(X, 30 * run + 10 * w)]; p['Neck2'] = [(X, 15 * run)]; p['Head'] = [(X, -25 * run - 10 * w)]
    claws(p, ph * 2, 40 * run, .3 * w); jaws(p, .25 + .35 * run)
    p['root'] = (0, .3 * w * (1 - run), -.2 * run - .1 * w)
    return p


W_SPIT = phases(.7, .2, .85)
def cast(t):
    """Sand spit: rear up tall, throat swells, mandibles flare and hurl a sand bolt."""
    a0, a1 = W_SPIT; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .05)); hit = seg(t, a0, a0 + .05) * (1 - seg(t, a1 + .2, 1))
    p = base(); wave(p, t * 3, 3)
    p['Spine1'] = [(X, -6 * k)]; p['Spine2'] = [(X, -12 * k + 6 * hit)]; p['Neck1'] = [(X, -18 * k + 22 * hit)]; p['Neck2'] = [(X, -10 * k + 10 * hit)]; p['Head'] = [(X, 18 * k - 12 * hit)]
    jaws(p, .4 * k + 1.0 * hit)
    p['root'] = (0, .25 * k, .1 * k)
    return p


W_BURROW = phases(1.0, 2.6, 1.1)
def burrow(t):
    """Rear, then dive head-first into the sand; hidden 'swimming' while under; burst out jaws wide."""
    a0, a1 = W_BURROW; rear = seg(t, 0, a0 * .45) * (1 - seg(t, a0 * .45, a0)); dive = seg(t, a0 * .4, a0) * (1 - seg(t, a1, a1 + .03))
    burst = seg(t, a1, a1 + .05) * (1 - seg(t, .82, 1)); ph = t * 14 * math.tau
    p = base(); wave(p, ph, 10 * dive + 4, 1.0)
    p['Spine2'] = [(X, -10 * rear + 25 * dive - 25 * burst)]; p['Neck1'] = [(X, -20 * rear + 35 * dive - 30 * burst)]; p['Neck2'] = [(X, 25 * dive - 15 * burst)]
    p['Head'] = [(X, 15 * rear + 20 * dive - 5 * burst)]
    for i, tb in enumerate(TAILS): p[tb] = [(Z, S(ph - (i + 1)) * (10 * dive + 4)), (X, 6 * dive * (i + 1) / 6 * (1 - burst))]
    claws(p, ph * 2, 45 * dive, .4 * burst); jaws(p, .2 * rear + 1.0 * burst)
    p['root'] = (0, .3 * rear, .3 * rear + .4 * burst)
    return p


W_QUAKE = phases(.9, 1.4, .9)
def quake(t):
    """Rear up very high, then crash the whole front body down; the shock runs ahead in a line."""
    a0, a1 = W_QUAKE; up = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .06)); slam = seg(t, a0, a0 + .06) * (1 - seg(t, a1 + .1, 1))
    p = base(); wave(p, t * 3, 4)
    p['Hips'] = [(X, -6 * up)]; p['Spine1'] = [(X, -18 * up + 10 * slam)]; p['Spine2'] = [(X, -22 * up + 26 * slam)]
    p['Neck1'] = [(X, -15 * up + 30 * slam)]; p['Neck2'] = [(X, -10 * up + 10 * slam)]; p['Head'] = [(X, 25 * up - 20 * slam)]
    claws(p, 0, 0, -.6 * up + .9 * slam); jaws(p, .7 * up + .4 * slam)
    for i, tb in enumerate(TAILS): p[tb] = [(X, (8 * up - 4 * slam) * (1 - i * .12))]
    p['root'] = (0, .3 * up, .35 * up - .3 * slam)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base(); wave(p, t * 4, 5 + 4 * k)
    p['Spine1'] = [(X, -8 * k)]; p['Spine2'] = [(X, -14 * k)]; p['Neck1'] = [(X, -10 * k)]; p['Neck2'] = [(X, 4 * k), (Z, sh * 3)]; p['Head'] = [(X, 16 * k), (Z, sh * 4)]
    jaws(p, 1.15 * k + .1); claws(p, 0, 0, -.5 * k)
    p['root'] = (0, .2 * k, .2 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base(); wave(p, t * 6, 6)
    p['Spine2'] = [(X, -12 * k), (Z, 10 * k)]; p['Neck1'] = [(X, -20 * k), (Z, -15 * k)]; p['Head'] = [(X, -15 * k), (Z, 10 * k)]
    jaws(p, .6 * k)
    p['root'] = (0, .3 * k, 0)
    return p


def topple(t):
    """Rolls onto its side belly-up, thrashing the claws and tail, then rolls back."""
    fall = seg(t, 0, .15); up = seg(t, .8, .97); k = fall * (1 - up); th = S(t * 24) * k * (1 - seg(t, .6, .75))
    p = base()
    p['Hips'] = [(Y, 85 * k)]; p['Spine1'] = [(X, 12 * k)]; p['Spine2'] = [(X, 25 * k)]; p['Neck1'] = [(X, 30 * k), (Z, th * 10)]; p['Neck2'] = [(X, 10 * k)]
    for i, tb in enumerate(TAILS): p[tb] = [(Z, th * 12 * (1 + i * .2))]
    claws(p, t * 30, 40 * k * (1 - seg(t, .6, .75))); jaws(p, .7 * k)
    p['root'] = (0, 0, -.35 * k)
    return p


def dead(t):
    fall = seg(t, 0, .45)
    p = base()
    p['Hips'] = [(Y, 70 * fall)]; p['Spine1'] = [(X, 10 * fall)]; p['Spine2'] = [(X, 25 * fall)]; p['Neck1'] = [(X, 40 * fall), (Z, 15 * fall)]; p['Neck2'] = [(X, 25 * fall)]
    p['Head'] = [(X, 10 * fall)]
    for i, tb in enumerate(TAILS): p[tb] = [(Z, 10 * fall * S(i))]
    jaws(p, .5 * fall)
    p['root'] = (0, 0, -.35 * fall)
    return p


ACTIONS = [('idle', 2.6, idle), ('walk', 1.4, gait(.6, 12)), ('run', .8, gait(1., 18)),
           ('swipe', 1.52, swipe), ('spin', 2.25, spin), ('rush', 3.25, rush), ('cast', 1.75, cast), ('burrow', 4.7, burrow),
           ('quake', 3.2, quake), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn)
kit.export(OUT, PREVIEW, 'wyrm.blend')
