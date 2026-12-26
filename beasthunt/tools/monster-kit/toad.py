"""Mire Toad (수렁두꺼비) — a giant bog toad, original Beast Hunt monster.

Chapter 5 opens back in the swamp: the light from the abyss soaked into the bog and woke
something old under it. A squat four-legged toad as wide as a cart, with a mouth that splits
its whole head, gold eyes on top, a throat sac that swells and glows, and venom glands on
its rump. It lashes its tongue at hunters out of reach and drags them in, belly-flops from
high up, and puffs drifting venom bubbles that follow their target. Breakable: the brow horns
(head), the venom claws on its hands (arms) and the rump glands (tail).

Run:  python toad.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import bmesh
from kit import V, X, Y, Z, S, C, bone, ball, tube, seg, mirror, phases, to_bone, horn, crystal, ico, material
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'MireToad.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(61)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .7, 1.2), (0, -.3, 1.3))
bone('Head', (0, -.3, 1.3), (0, -1.7, 1.45), 'Hips')
bone('Jaw', (0, -.35, .95), (0, -1.85, .82), 'Head')
bone('Sac', (0, -.9, .78), (0, -1.15, .45), 'Jaw')
kit.SCALE.add('Sac')
ARM, LEG = {}, {}
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = V(.95 * s, -.95, 1.0), V(1.42 * s, -1.25, .58), V(1.32 * s, -1.62, .14), V(1.5 * s, -2.05, .06)
    ARM[n] = (sh, el, wr, tip)
    bone(f'ArmA.{n}', sh, el, 'Hips'); bone(f'ArmB.{n}', el, wr, f'ArmA.{n}'); bone(f'Hand.{n}', wr, tip, f'ArmB.{n}')
    # Frog hind leg folded under: thigh forward and out, shin back, a long foot forward again.
    hip, knee, ank, toe = V(.95 * s, .8, .95), V(1.95 * s, .05, .8), V(1.8 * s, 1.35, .32), V(2.2 * s, .35, .05)
    LEG[n] = (hip, knee, ank, toe)
    bone(f'LegA.{n}', hip, knee, 'Hips'); bone(f'LegB.{n}', knee, ank, f'LegA.{n}'); bone(f'Foot.{n}', ank, toe, f'LegB.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, .4, 1.15), 1.45, 1.0, 1.15, .7)        # squat round body
ball(V(0, -.95, 1.2), 1.2, 1.05, .85, .58)       # broad flat head
ball(V(0, -1.0, .72), .75, 1.0, 1.0, .7)         # throat
ball(V(0, 1.15, 1.3), .85, 1.0, .9, .75)         # rump
for s in (1, -1):
    ball(V(.68 * s, -1.05, 1.78), .4, 1.0, 1.0, .8)  # eye mounds
    hip, knee, ank, toe = LEG['L' if s > 0 else 'R']
    tube(hip, knee, .6, .42); tube(knee, ank, .42, .28); tube(ank, toe, .24, .16)
    sh, el, wr, tip = ARM['L' if s > 0 else 'R']
    tube(sh, el, .34, .26); tube(el, wr, .26, .2); ball(wr + V(.05 * s, -.2, 0), .24, 1.2, 1.4, .6)
    # Toad shape: long parotoid glands behind the eyes and a lumpy ridge down each side of the back.
    ball(V(.98 * s, -.5, 1.68), .4, 1.0, 1.65, .55)
    for k in range(5): ball(V((.8 - k * .03) * s, -.05 + k * .36, 1.86 - k * .07), .19 - k * .012, 1.0, 1.35, .7)
    ball(V(1.25 * s, -.15, .72), .42, .8, 1.6, .55)   # belly fold above the arm
# Warts sculpted into the back (not separate pieces): a golden-angle scatter on the body dome.
for i in range(18):
    a = i * 2.39996; rr = math.sqrt((i + .5) / 18)
    x, y = 1.15 * rr * math.cos(a), .45 + 1.25 * rr * math.sin(a)
    q = 1 - (x / 1.45) ** 2 - ((y - .4) / 1.67) ** 2
    if q <= .05 or abs(abs(x) - .8) < .15 or abs(x) < .12: continue
    ball(V(x, y, 1.15 + 1.02 * math.sqrt(q) - .06), .085 + .035 * ((i * 7) % 3) / 2)
ball(V(0, -1.3, .99), .95, 1.15, .85, .07, neg=True)   # lip line splitting the head


def warty(p, n, c):
    """Olive-brown back with dark blotches and pale warts, a cream belly, a dark lip line,
    a pale stripe down the spine and ochre parotoid glands."""
    if n.z < -.3:
        c = c.lerp(Vector((.82, .78, .52)), .6)
        return c.lerp(Vector((.3, .28, .16)), .5) if math.sin(p.x * 9) * math.sin(p.y * 8) > .8 else c
    if abs(p.x) < .07 and n.z > .5 and p.y > -.7: return c.lerp(Vector((.7, .66, .38)), .55)
    for sx in (1, -1):
        d = ((p.x - .98 * sx) / .42) ** 2 + ((p.y + .5) / .66) ** 2
        if d < 1 and p.z > 1.5: c = c.lerp(Vector((.55, .45, .14)), .55 * (1 - d))
    blot = (math.sin(p.x * 3.1 + p.y * 1.7) * math.sin(p.y * 2.9 - p.x) + 1) * .5
    if blot > .78: c = c.lerp(Vector((.07, .09, .03)), .7)
    elif blot > .68: c = c.lerp(Vector((.18, .2, .08)), .45)
    wart = (math.sin(p.x * 13) * math.sin(p.y * 12) * math.sin(p.z * 11) + 1) * .5
    if wart > .86 and n.z > .2: c = c.lerp(Vector((.7, .72, .45)), .6)
    if abs(p.z - .95) < .06 and p.y < -1.1: c = c.lerp(Vector((.08, .05, .04)), .7)
    return c

body = kit.make_body('Toad', ((.26, .3, .12), (.38, .42, .16), (.55, .58, .3), (.1, .12, .05)), groove=2.0, ratio=.12, colour_fn=warty)
rig = kit.make_rig('Toad', body, rigid=['Sac', 'Hand.L', 'Hand.R'])

# ---------------------------------------------------------------- hard parts
EYE = material('ToadEye', (.95, .72, .12), (.9, .6, .1), .8, .15)
PUPIL = material('ToadPupil', (.02, .02, .02), rough=.1)
HORN = material('ToadHorn', (.2, .16, .1), rough=.45)
VENOM = material('ToadVenom', (.5, .78, .22), (.45, .9, .2), .8, .25)
SAC = material('ToadSac', (.62, .78, .36), (.4, .8, .2), .45, .35)
TONGUE = material('ToadTongue', (.85, .32, .38), rough=.4)
CORE = material('ToadCore', (.6, 1., .3), (.5, 1., .2), 1.8)
CLAW = material('ToadClaw', (.18, .15, .1), rough=.3)

# Eyes: big gold domes with a slot pupil, set on top of the head.
for s in (1, -1):
    e = V(.7 * s, -1.12, 1.95)
    to_bone(ico(f'eye{s}', e, .3, EYE, 2), 'Head')
    to_bone(crystal(f'pupil{s}', e + V(.12 * s, -.24, -.08), e + V(.16 * s, -.29, .12), .05, PUPIL, sides=4, flat=.3), 'Head')
    # Brow horns over each eye (break with the head).
    for k in range(3):
        b = e + V((-.15 + k * .16) * s, .18 + k * .05, .2)
        to_bone(crystal(f'BRK_head_tip{s}{k}', b, b + V(.22 * s, .35 + k * .1, .45 - k * .08), .09, HORN, sides=5, facet=.3), 'Head')
to_bone(ico('BRK_head_stub', V(0, -1.25, 1.7), .18, CORE), 'Head')
# Rows of nostril knobs on the snout.
for s in (1, -1): to_bone(ico(f'nostril{s}', V(.25 * s, -1.95, 1.3), .07, HORN), 'Head')
# Tongue lying in the lower jaw (the game draws the long lash).
to_bone(horn('tongue', [V(0, -.5, 1.0), V(0, -1.1, 1.04), V(0, -1.6, 1.0)], [.26, .3, .22], TONGUE, 8), 'Jaw')
# Throat sac: a glowing bladder that swells for the bubble attack.
to_bone(ico('sac', V(0, -1.05, .55), .55, SAC, 2), 'Sac')

# Hands: four splayed fingers, each tipped with a venom claw (break with the arms).
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    to_bone(ico(f'BRK_arms_stub{n}', wr + V(.05 * s, -.18, .05), .16, CORE), f'Hand.{n}')
    for k in range(4):
        a = (k / 3 - .5) * 1.5
        f0 = wr + V(.05 * s, -.2, -.02); f1 = f0 + V(math.sin(a) * .42 * s, -math.cos(a) * .42, -.06)
        to_bone(horn(f'finger{n}{k}', [f0, f0.lerp(f1, .5), f1], [.09, .08, .07], CLAW, 5), f'Hand.{n}')
        to_bone(crystal(f'BRK_arms_tip{n}{k}', f1, f1 + V(math.sin(a) * .25 * s, -math.cos(a) * .25, .02), .06, VENOM, sides=4, facet=.4), f'Hand.{n}')
    # Webbed feet: three long toes.
    hip, knee, ank, toe = LEG[n]
    for k in range(3):
        a = (k - 1) * .45
        to_bone(horn(f'toe{n}{k}', [toe, toe + V(math.sin(a) * .35 * s, -math.cos(a) * .35, 0)], [.08, .05], CLAW, 5), f'Foot.{n}')

# Venom glands: glowing crystal blisters on the rump and along the back ridges.
for k in range(7):
    a = (k / 6 - .5) * 2.2
    b = V(math.sin(a) * .7, 1.25 + math.cos(a) * .2, 1.85 - abs(a) * .15)
    to_bone(ico(f'BRK_tail_tip{k}', b + V(math.sin(a) * .05, .06, .04), .17 - abs(k - 3) * .012, VENOM, 1), 'Hips')
to_bone(ico('BRK_tail_stub', V(0, 1.25, 1.9), .26, CORE), 'Hips')

# ---------------------------------------------------------------- animation
SIDES = (('L', 1), ('R', -1))


def legs(p, crouch=0., kick=0., spread=0.):
    """Hind legs: crouch folds them tighter (+), kick straightens them back (+)."""
    for n, s in SIDES:
        p[f'LegA.{n}'] = mirror([(X, -20 * kick + 8 * crouch), (Z, (10 * spread - 15 * kick) * s)], s)
        p[f'LegB.{n}'] = mirror([(X, 55 * kick - 10 * crouch)], s)
        p[f'Foot.{n}'] = mirror([(X, -40 * kick)], s)


def arms(p, lift=0., reach=0., spread=0.):
    for n, s in SIDES:
        p[f'ArmA.{n}'] = mirror([(X, -lift - .5 * reach), (Z, spread * s)], s)
        p[f'ArmB.{n}'] = mirror([(X, lift * .6 + reach * .8)], s)
        p[f'Hand.{n}'] = mirror([(X, -reach * .4)], s)


def base(): return {}


def idle(t):
    ph = t * math.tau; p = base(); b = S(ph)
    legs(p, .2 * b); arms(p, 3 * b)
    p['Sac'] = [('s', 1 + .12 * (S(ph * 2) * .5 + .5))]
    p['Head'] = [(X, S(ph) * 1.5)]; p['Jaw'] = [(X, 1 + S(ph * 2))]
    p['root'] = (0, 0, b * .04)
    return p


def gait(speed, amp):
    """A heavy crawl-hop: hands step, the hind legs push, the body bobs."""
    def f(t):
        ph = t * math.tau; p = base(); h = max(0., S(ph))
        for n, s in SIDES:
            o = ph + (n == 'L') * math.pi
            p[f'ArmA.{n}'] = mirror([(X, -S(o) * amp), (Z, C(o) * 8 * s)], s); p[f'ArmB.{n}'] = mirror([(X, max(0., S(o)) * amp * .8)], s)
        legs(p, .3 - h, h * .7 * speed)
        p['Hips'] = [(X, -h * 6 * speed)]; p['Head'] = [(X, h * 4)]; p['Jaw'] = [(X, 2)]
        p['root'] = (0, 0, h * (.18 + .25 * speed))
        return p
    return f


W_BITE = phases(.55, .22, .75)
def swipe(t):
    """Snap: rear back, then lunge low with the mouth flung wide and clap it shut."""
    a0, a1 = W_BITE; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .06)); hit = seg(t, a0, a0 + .05) * (1 - seg(t, a1 + .15, 1))
    shut = seg(t, a0 + .04, a0 + .1)
    p = base(); legs(p, .8 * k, .6 * hit); arms(p, 10 * k, 20 * hit)
    p['Hips'] = [(X, -8 * k + 8 * hit)]; p['Head'] = [(X, -10 * k + 6 * hit)]; p['Jaw'] = [(X, 40 * k + 45 * hit * (1 - shut) + 2)]
    p['root'] = (0, .3 * k - 1.1 * hit, .1 * k)
    return p


W_SLAM = phases(.9, .15, .95)
def smash(t):
    """Two-hand slam: rear up on the hind legs and bring both hands down."""
    a0, a1 = W_SLAM; up = seg(t, 0, a0) * (1 - seg(t, a0, a1)); down = seg(t, a0, a1) * (1 - seg(t, a1 + .2, 1))
    p = base(); legs(p, .6 * up - .3 * down, .3 * up); arms(p, 70 * up - 10 * down, 0, 15 * up)
    p['Hips'] = [(X, -30 * up + 6 * down)]; p['Head'] = [(X, -10 * up + 8 * down)]; p['Jaw'] = [(X, 20 * up + 10 * down)]
    p['root'] = (0, .3 * up, .7 * up - .1 * down)
    return p


W_KICK = phases(.8, .55, .9)
def spin(t):
    """Hind kick: brace on the hands, the hind legs shoot out and sweep round (the game turns the root)."""
    a0, a1 = W_KICK; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); w = seg(t, a0, a0 + .08) * (1 - seg(t, a1, 1))
    p = base(); legs(p, .9 * k * (1 - w), 1.1 * w, .8 * w); arms(p, -10 * k, 15 * k)
    p['Hips'] = [(X, 18 * w - 6 * k)]; p['Head'] = [(X, 10 * w)]; p['Jaw'] = [(X, 12 * k)]
    p['root'] = (0, 0, .25 * w)
    return p


W_TONGUE = phases(.8, .5, 1.0)
def tongue(t):
    """Tongue lash: crouch, aim the snout and throw the mouth open; the head snaps back as it reels in."""
    a0, a1 = W_TONGUE; aim = seg(t, 0, a0) * (1 - seg(t, a1 + .1, 1)); out = seg(t, a0, a0 + .04) * (1 - seg(t, a1, a1 + .08))
    reel = seg(t, (a0 + a1) / 2, a1) * (1 - seg(t, a1 + .1, 1))
    p = base(); legs(p, .7 * aim); arms(p, 5 * aim, 10 * aim)
    p['Hips'] = [(X, 8 * aim - 6 * reel)]; p['Head'] = [(X, -6 * aim + 8 * out - 14 * reel)]; p['Jaw'] = [(X, 10 * aim + 38 * out)]
    p['Sac'] = [('s', 1 + .25 * aim)]
    p['root'] = (0, -.2 * aim + .5 * reel, -.15 * aim)
    return p


W_FLOP = phases(.7, 1.0, 1.1)
def flop(t):
    """Belly flop: crouch, spring high with legs flung out (the game lifts the root), land flat."""
    a0, a1 = W_FLOP; crouch = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .05)); air = seg(t, a0, a0 + .08) * (1 - seg(t, a1 - .06, a1))
    land = seg(t, a1 - .04, a1) * (1 - seg(t, a1 + .25, 1))
    p = base(); legs(p, 1.2 * crouch - .2 * land, 1.1 * air, 1.2 * air + 1.4 * land); arms(p, 40 * air - 30 * land, 0, 30 * air + 45 * land)
    p['Hips'] = [(X, -15 * air + 4 * land)]; p['Head'] = [(X, -10 * air + 6 * land)]; p['Jaw'] = [(X, 25 * air + 15 * land)]
    p['Sac'] = [('s', 1 + .35 * air)]
    p['root'] = (0, 0, -.25 * crouch - .35 * land)
    return p


W_BUBBLE = phases(.9, 1.0, .8)
def bubbles(t):
    """Venom bubbles: swell the throat sac until it glows, then puff it out in bursts."""
    a0, a1 = W_BUBBLE; swell = seg(t, 0, a0) * (1 - seg(t, a1, 1)); act = seg(t, a0, a1) * (1 - seg(t, a1, 1))
    puff = max(0., S((t - a0) / (a1 - a0) * 3 * math.tau)) * act
    p = base(); legs(p, .4 * swell); arms(p, 6 * swell, 0, 8 * swell)
    p['Hips'] = [(X, -6 * swell)]; p['Head'] = [(X, -12 * swell + 5 * puff)]; p['Jaw'] = [(X, 8 * swell + 22 * puff)]
    p['Sac'] = [('s', 1 + .9 * swell - .35 * puff)]
    p['root'] = (0, 0, .12 * swell)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base(); legs(p, .3 * k); arms(p, 25 * k, 0, 10 * k)
    p['Hips'] = [(X, -14 * k)]; p['Head'] = [(X, -18 * k), (Z, sh * 3)]; p['Jaw'] = [(X, 55 * k + 2)]
    p['Sac'] = [('s', 1 + .7 * k + .1 * sh)]
    p['root'] = (0, .15 * k, .3 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base(); legs(p, .4 * k); arms(p, 15 * k, 0, 10 * k)
    p['Hips'] = [(X, -10 * k), (Y, 12 * k)]; p['Head'] = [(X, -15 * k)]; p['Jaw'] = [(X, 25 * k)]
    p['root'] = (0, .3 * k, .1 * k)
    return p


def topple(t):
    """Flipped on its back: legs paddle in the air, then it rolls over and rights itself."""
    fall = seg(t, 0, .16); up = seg(t, .8, .97); k = fall * (1 - up); th = t * 16 * math.tau
    p = base(); kick = S(th) * k
    for n, s in SIDES:
        o = th + (n == 'L') * 1.3
        p[f'LegA.{n}'] = mirror([(X, -30 * k + S(o) * 15 * k), (Z, 20 * k * s)], s); p[f'LegB.{n}'] = mirror([(X, 40 * k + S(o) * 20 * k)], s)
        p[f'ArmA.{n}'] = mirror([(X, -50 * k + S(o + 1) * 20 * k), (Z, 25 * k * s)], s); p[f'ArmB.{n}'] = mirror([(X, 30 * k)], s)
    p['Hips'] = [(Y, 165 * k)]; p['Jaw'] = [(X, 30 * k + kick * 5)]; p['Head'] = [(X, 10 * k)]
    p['root'] = (0, 0, .0 * k)
    return p


def dead(t):
    fall = seg(t, 0, .5)
    p = base()
    for n, s in SIDES:
        p[f'LegA.{n}'] = mirror([(X, -25 * fall), (Z, 35 * fall * s)], s); p[f'LegB.{n}'] = mirror([(X, 60 * fall)], s); p[f'Foot.{n}'] = mirror([(X, -35 * fall)], s)
        p[f'ArmA.{n}'] = mirror([(X, -20 * fall), (Z, 40 * fall * s)], s)
    p['Hips'] = [(X, 4 * fall)]; p['Head'] = [(X, 8 * fall)]; p['Jaw'] = [(X, 30 * fall)]
    p['Sac'] = [('s', 1 - .3 * fall)]
    p['root'] = (0, 0, -.25 * fall)
    return p


ACTIONS = [('idle', 3.0, idle), ('walk', 1.6, gait(.6, 22)), ('run', 1.0, gait(1., 30)),
           ('swipe', 1.52, swipe), ('smash', 2.0, smash), ('spin', 2.25, spin), ('tongue', 2.3, tongue), ('flop', 2.8, flop),
           ('bubbles', 2.7, bubbles), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn)
kit.export(OUT, PREVIEW, 'toad.blend')
