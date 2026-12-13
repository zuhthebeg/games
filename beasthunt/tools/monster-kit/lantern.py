"""Source Lantern (근원등불) — a floating abyssal angler, original Beast Hunt monster.

The light that turned the beasts savage rises from this creature: a huge-headed deep
fish that swims through the air of the abyss, wide wing-like pectoral fins, a fan tail,
hanging glow tendrils and a lure on a long stalk that burns like a small sun. It sweeps a
beam from the lure, rains prism shards and bursts in light rings. Breakable: the lure
crystals and fangs (head), the crystal fin rays (arms) and the tail fan (tail).

Run:  python lantern.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import bmesh
from kit import V, X, Y, Z, S, C, bone, ball, tube, chain, seg, mirror, phases, to_bone, horn, crystal, ico, slab, material
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'SourceLantern.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(53)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, 1.0, 2.75), (0, -.1, 2.85))
bone('Head', (0, -.1, 2.85), (0, -1.75, 3.05), 'Hips')
bone('Jaw', (0, -.15, 2.3), (0, -1.95, 1.95), 'Head')
LURE = [(0, -.9, 3.95), (0, -1.15, 4.75), (0, -1.75, 5.25), (0, -2.55, 5.15), (0, -3.05, 4.6)]
for i in range(4): bone(f'Lure{i + 1}', LURE[i], LURE[i + 1], 'Head' if i == 0 else f'Lure{i}')
TAIL = [(0, 1.0, 2.75), (0, 2.1, 2.72), (0, 3.15, 2.7), (0, 4.1, 2.72)]
for i in range(3): bone(f'Tail{i + 1}', TAIL[i], TAIL[i + 1], 'Hips' if i == 0 else f'Tail{i}')
FIN = {}
for s, n in ((1, 'L'), (-1, 'R')):
    a, b, c = V(1.05 * s, -.25, 2.45), V(2.2 * s, .1, 2.4), V(3.3 * s, .55, 2.15)
    FIN[n] = (a, b, c)
    bone(f'Fin.{n}', a, b, 'Hips'); bone(f'FinB.{n}', b, c, f'Fin.{n}')
TEND = {}
for s, n in ((1, 'L'), (-1, 'R')):
    for k, (x, y) in enumerate(((.45, .15), (.3, 1.0))):
        top = V(x * s, y, 2.0 - k * .05); mid = top + V(.15 * s, .25, -.85); end = mid + V(.05 * s, .35, -.8)
        TEND[(n, k)] = (top, mid, end)
        bone(f'Tend{k}.{n}', top, mid, 'Hips'); bone(f'TendB{k}.{n}', mid, end, f'Tend{k}.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, -.8, 2.9), 1.5, 1.0, 1.15, .95)          # great domed head
ball(V(0, -.2, 2.55), 1.0, 1.0, 1.0, .85)          # throat
chain([(0, .2, 2.8), (0, 1.0, 2.75), (0, 2.1, 2.72), (0, 3.15, 2.7), (0, 3.9, 2.72)], [.85, .62, .44, .3, .17])
ball(V(0, -1.55, 3.25), .5, 1.2, .9, .6)           # brow over the mouth
ball(V(0, -.6, 3.75), .45, .8, 1.2, .5)            # forehead hump at the lure root


def glowspots(p, n, c):
    """Deep indigo hide, a pale belly and rows of luminous cyan spots along the flanks."""
    if n.z < -.35: c = c.lerp(Vector((.45, .5, .7)), .5)
    spot = (math.sin(p.y * 9.0) * math.sin(p.z * 8.0 + abs(p.x) * 3) + 1) * .5
    if abs(n.x) > .45 and spot > .9: c = c.lerp(Vector((.35, 1., 1.)), .8)
    return c

body = kit.make_body('Lantern', ((.06, .07, .2), (.12, .14, .34), (.3, .32, .56), (.03, .03, .1)), groove=2.2, ratio=.12, colour_fn=glowspots)
rig = kit.make_rig('Lantern', body, rigid=[b for b in kit.B if b.startswith(('Jaw', 'Lure', 'Fin', 'Tend'))])

# ---------------------------------------------------------------- hard parts
HIDE = material('LanternHide', (.08, .09, .24), rough=.4)
FANG = material('LanternFang', (.82, .95, 1.), (.6, .9, 1.), .6, .15)
MEMB = material('LanternMembrane', (.18, .3, .6), (.15, .4, .9), .5, .5)
RAY = material('LanternRay', (.55, .95, 1.), (.4, .9, 1.), 1.8, .2)
SUN = material('LanternSun', (1., .92, .6), (1., .85, .45), 9.)
CORE = material('LanternCore', (1., .8, .4), (1., .75, .35), 3.)
SPOT = material('LanternSpot', (.4, 1., 1.), (.3, 1., 1.), 4.)

# Lower jaw: a deep scoop lined with crystal fangs; upper fangs hang from the brow.
to_bone(horn('jaw', [V(0, -.15, 2.25), V(0, -1.0, 1.95), V(0, -1.85, 1.98), V(0, -2.05, 2.15)], [.75, .78, .55, .25], HIDE, 8), 'Jaw')
for k in range(5):
    t = .2 + k * .17
    for s in (1, -1):
        b = V(.55 * s * (1 - t * .6), -.2 - 1.8 * t, 2.25 - .2 * math.sin(t * 3))
        to_bone(crystal(f'BRK_head_tipJ{s}{k}', b, b + V(-.05 * s, -.08, .62 - k * .05), .09, FANG, sides=4), 'Jaw')
        u = V(.6 * s * (1 - t * .55), -.35 - 1.6 * t, 2.95)
        to_bone(crystal(f'BRK_head_tipU{s}{k}', u, u + V(0, -.05, -.55 + k * .05), .085, FANG, sides=4), 'Head')
# Eyes: small cold glints set far back.
for s in (1, -1): to_bone(ico(f'eye{s}', V(.85 * s, -1.0, 3.35), .13, SPOT), 'Head')

# Lure: a jointed stalk ending in a burning crystal bulb (the source light).
for i in range(4):
    a, b = Vector(LURE[i]), Vector(LURE[i + 1])
    to_bone(horn(f'stalk{i}', [a, a.lerp(b, .5), b], [.13 - i * .02, .12 - i * .02, .1 - i * .02], HIDE, 6), f'Lure{i + 1}')
bulb = Vector(LURE[-1]) + V(0, -.15, -.25)
to_bone(ico('BRK_head_stub', bulb, .32, CORE, 2), 'Lure4')
for k in range(6):
    a = k / 6 * math.tau
    d = V(math.cos(a), math.sin(a) * .4, math.sin(a)) * .32
    to_bone(crystal(f'BRK_head_tipL{k}', bulb + d * .6, bulb + d * 2.1, .1, SUN, sides=4, facet=.3), 'Lure4')
to_bone(ico('BRK_head_tipLs', bulb, .42, SUN, 2), 'Lure4')

# Pectoral fins: a glowing membrane on crystal rays (the rays break).
for s, n in ((1, 'L'), (-1, 'R')):
    a, b, c = FIN[n]
    to_bone(horn(f'finroot{n}', [a, a.lerp(b, .5), b], [.28, .24, .18], HIDE, 6), f'Fin.{n}')
    rays = [V(c.x + .4 * s, c.y - 1.4, c.z + .7), V(c.x + .8 * s, c.y - .35, c.z + .2), V(c.x + .65 * s, c.y + .7, c.z - .25), V(c.x, c.y + 1.55, c.z - .55)]
    for k, r in enumerate(rays):
        base = b.lerp(c, .3 + k * .15)
        to_bone(crystal(f'BRK_arms_tip{n}{k}', base, r, .07, RAY, sides=4, facet=.2), f'FinB.{n}')
    # Membrane between root and rays: one triangle per gap (glTF exports the material double-sided).
    for k in range(len(rays) - 1):
        bm = bmesh.new(); vs = [bm.verts.new(b), bm.verts.new(rays[k]), bm.verts.new(rays[k + 1])]
        bm.faces.new(vs)
        to_bone(kit._obj(f'memb{n}{k}', bm, MEMB), f'FinB.{n}')
    to_bone(ico(f'BRK_arms_stub{n}', c, .18, CORE), f'FinB.{n}')

# Glow tendrils hanging below the belly, tipped with lights.
for (n, k), (top, mid, end) in TEND.items():
    to_bone(horn(f'tend{n}{k}', [top, top.lerp(mid, .5) + V(0, .05, 0), mid], [.09, .07, .06], HIDE, 5), f'Tend{k}.{n}')
    to_bone(horn(f'tendb{n}{k}', [mid, mid.lerp(end, .5), end], [.06, .045, .03], HIDE, 5), f'TendB{k}.{n}')
    to_bone(ico(f'tendlamp{n}{k}', end, .12, SPOT), f'TendB{k}.{n}')

# Dorsal crystal spines and flank light organs.
for k in range(5):
    b = V(0, -.1 + k * .75, 3.6 - k * .17)
    to_bone(crystal(f'spine{k}', b, b + V(0, .45, .65 - k * .08), .1, RAY, sides=4, flat=.4), 'Hips' if k else 'Head')
for s in (1, -1):
    for k in range(4):
        to_bone(ico(f'organ{s}{k}', V(.82 * s - k * .12 * s, -.3 + k * .7, 2.55 - k * .04), .08, SPOT), 'Hips' if k else 'Head')

# Tail fan: a vertical spread of crystal rays (breakable) on a glowing root.
tend_ = Vector(TAIL[-1])
for k in range(7):
    a = (k / 6 - .5) * 1.9
    to_bone(crystal(f'BRK_tail_tip{k}', tend_, tend_ + V(0, math.cos(a) * 1.35, math.sin(a) * 1.35), .1, RAY, sides=4, flat=.35), 'Tail3')
for k in range(6):
    a0, a1 = (k / 6 - .5) * 1.9, ((k + 1) / 6 - .5) * 1.9
    bm = bmesh.new(); vs = [bm.verts.new(tend_), bm.verts.new(tend_ + V(0, math.cos(a0) * 1.25, math.sin(a0) * 1.25)), bm.verts.new(tend_ + V(0, math.cos(a1) * 1.25, math.sin(a1) * 1.25))]
    bm.faces.new(vs)
    to_bone(kit._obj(f'fan{k}', bm, MEMB), 'Tail3')
to_bone(ico('BRK_tail_stub', tend_, .2, CORE), 'Tail3')

# ---------------------------------------------------------------- animation
TAILS = ['Tail1', 'Tail2', 'Tail3']


def fins(p, ph, amp, sweep=0., lift=0.):
    """Manta beat: both fins rise and fall together; sweep folds them back (+), lift raises (+)."""
    for n, s in (('L', 1), ('R', -1)):
        p[f'Fin.{n}'] = mirror([(Y, -(S(ph) * amp + lift) * s), (Z, sweep * s)], s)
        p[f'FinB.{n}'] = mirror([(Y, -(S(ph - .8) * amp * .8 + lift * .5) * s)], s)


def tail(p, ph, amp):
    for i, t in enumerate(TAILS): p[t] = [(Z, S(ph - (i + 1) * .9) * amp * (1 + i * .3))]


def tendrils(p, ph, amp, up=0.):
    for (n, k) in TEND:
        o = ph + k * 1.3 + (n == 'L') * .7
        p[f'Tend{k}.{n}'] = [(X, S(o) * amp - up), (Y, C(o) * amp * .4)]
        p[f'TendB{k}.{n}'] = [(X, S(o - .8) * amp * 1.2 - up * .6)]


AIM = (25, 5, -20, -30)
def lure(p, bend=0., sway=0., aim=0.):
    """bend > 0 curls the stalk down toward the face, < 0 raises it high; aim (0..1)
    straightens the stalk out ahead so the bulb points forward like a searchlight."""
    for i in range(4): p[f'Lure{i + 1}'] = [(X, bend * (.5 + i * .25) + AIM[i] * aim), (Z, sway * (1 + i * .3))]


def base(): return {}


def idle(t):
    ph = t * math.tau; p = base()
    fins(p, ph, 14); tail(p, ph, 8); tendrils(p, ph * 2, 8); lure(p, S(ph) * 3, S(ph * .5) * 5)
    p['Jaw'] = [(X, 4 + 3 * S(ph * 2))]; p['Head'] = [(X, S(ph) * 2)]
    p['root'] = (0, 0, S(ph) * .14)
    return p


def gait(speed, amp):
    def f(t):
        ph = t * math.tau; p = base()
        fins(p, ph, amp, 8 * speed); tail(p, ph * 2, 12 + 8 * speed); tendrils(p, ph * 2, 6, 15 * speed); lure(p, -6 * speed, S(ph) * 4)
        p['Hips'] = [(X, 5 * speed)]; p['Jaw'] = [(X, 3)]
        p['root'] = (0, 0, S(ph) * .18)
        return p
    return f


W_BITE = phases(.55, .22, .75)
def swipe(t):
    """Gulp: rear back with the jaw dropping wide open, then lunge and slam it shut."""
    a0, a1 = W_BITE; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .06)); hit = seg(t, a0, a0 + .06) * (1 - seg(t, a1 + .15, 1))
    shut = seg(t, a0 + .02, a0 + .08)
    p = base(); fins(p, t * 6, 10, -20 * k + 30 * hit); tail(p, t * 8, 14); tendrils(p, t * 6, 8, 20 * hit); lure(p, -18 * k + 10 * hit)
    p['Hips'] = [(X, -10 * k + 12 * hit)]; p['Head'] = [(X, -12 * k + 8 * hit)]; p['Jaw'] = [(X, 50 * k + 50 * hit * (1 - shut) + 4)]
    p['root'] = (0, .4 * k - .9 * hit, .2 * k - .2 * hit)
    return p


W_SWEEP = phases(.8, .55, .9)
def spin(t):
    """Tail whip: the body bends into a hook, then the fan tail lashes round (the game turns the root)."""
    a0, a1 = W_SWEEP; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); w = seg(t, a0, a1)
    p = base(); fins(p, t * 4, 8, 0, 10 * k); tendrils(p, t * 5, 10)
    for i, tb in enumerate(TAILS): p[tb] = [(Z, (20 * k - 45 * w * k) * (1 + i * .25))]
    p['Head'] = [(Z, -15 * k + 25 * w * k)]; lure(p, 0, -20 * k + 35 * w * k); p['Jaw'] = [(X, 10 * k)]
    return p


def rush(t):
    """Dive: fins sweep back flat, the tail drives hard and the jaw gapes like a ram."""
    w = seg(t, 0, .3); run = seg(t, .28, .34) * (1 - seg(t, .86, 1)); ph = t * 10 * math.tau
    p = base(); fins(p, ph * .5, 6 * run + 10, 45 * run + 10 * w); tail(p, ph, 22 * run + 6); tendrils(p, ph, 4, 40 * run)
    lure(p, -15 * run, 0); p['Hips'] = [(X, 8 * run - 6 * w)]; p['Head'] = [(X, 6 * run)]; p['Jaw'] = [(X, 10 + 30 * run)]
    p['root'] = (0, .3 * w * (1 - run), .3 * w - .3 * run)
    return p


W_BEAM = phases(1.0, 2.4, 1.0)
def beam(t):
    """Lure beam: the stalk bows forward and the bulb points ahead while the body holds still."""
    a0, a1 = W_BEAM; aim = seg(t, 0, a0) * (1 - seg(t, a1, 1)); burn = seg(t, a0, a0 + .03) * (1 - seg(t, a1, 1))
    p = base(); fins(p, t * 5, 6 + 4 * burn, 0, 12 * aim); tail(p, t * 3, 6); tendrils(p, t * 4, 5, 10 * aim)
    lure(p, 0, S(t * 40) * 2 * burn, aim); p['Head'] = [(X, 6 * aim)]; p['Jaw'] = [(X, 18 * aim)]
    p['root'] = (0, .25 * aim, .15 * aim)
    return p


W_RAIN = phases(.9, 1.2, .9)
def rain(t):
    """Prism rain: rise high, spread the fins wide and hold the lure aloft as shards fall."""
    a0, a1 = W_RAIN; up = seg(t, 0, a0) * (1 - seg(t, a1, 1)); sh = S(t * 50) * seg(t, a0, a1) * (1 - seg(t, a1, 1))
    p = base(); fins(p, t * 3, 6, -15 * up, 30 * up); tail(p, t * 3, 6 + 6 * up); tendrils(p, t * 6, 6 + 8 * up, -10 * up)
    lure(p, -28 * up, sh * 4); p['Hips'] = [(X, -10 * up)]; p['Head'] = [(X, -10 * up)]; p['Jaw'] = [(X, 25 * up)]
    p['root'] = (0, 0, .9 * up)
    return p


W_NOVA = phases(.9, 1.2, 1.0)
def nova(t):
    """Light burst: wrap the fins and curl up tight, then fling everything open as rings blast out."""
    a0, a1 = W_NOVA; curl = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .05)); blast = seg(t, a0, a0 + .05) * (1 - seg(t, a1 + .1, 1))
    p = base(); fins(p, 0, 0, -30 * curl + 15 * blast, -40 * curl + 45 * blast); tendrils(p, t * 8, 6, 30 * curl - 25 * blast)
    for i, tb in enumerate(TAILS): p[tb] = [(X, -15 * curl + 10 * blast)]
    lure(p, 25 * curl - 30 * blast, 0); p['Hips'] = [(X, 12 * curl - 8 * blast)]; p['Jaw'] = [(X, 4 + 45 * blast)]
    p['root'] = (0, 0, -.2 * curl + .3 * blast)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base(); fins(p, t * 8, 10, -10 * k, 25 * k); tail(p, t * 6, 10); tendrils(p, t * 8, 10, -10 * k)
    lure(p, -25 * k, sh * 5); p['Head'] = [(X, -15 * k), (Z, sh * 3)]; p['Jaw'] = [(X, 55 * k + 4)]
    p['root'] = (0, .2 * k, .3 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base(); fins(p, t * 6, 10, 20 * k); tail(p, t * 6, 10); tendrils(p, t * 8, 10)
    p['Hips'] = [(X, -10 * k), (Y, 15 * k)]; p['Head'] = [(X, -15 * k)]; p['Jaw'] = [(X, 25 * k)]; lure(p, -10 * k, 15 * k)
    p['root'] = (0, .3 * k, .15 * k)
    return p


def topple(t):
    """Light falters: it sinks to the floor on its side, fins beating weakly, then lifts off again."""
    fall = seg(t, 0, .18); up = seg(t, .8, .97); k = fall * (1 - up); th = t * 18 * math.tau
    p = base(); fins(p, th, 18 * k * (1 - seg(t, .6, .75)) + 4); tail(p, th, 14 * k); tendrils(p, th, 4, -40 * k)
    p['Hips'] = [(Y, 75 * k)]; p['Jaw'] = [(X, 30 * k)]; lure(p, 30 * k, 20 * k)
    # The fin underneath (left, after the roll) swings up with the roll so it lies on the floor, not straight down.
    p['Fin.L'] = mirror([(Y, -85 * k)], 1); p['FinB.L'] = mirror([(Y, -10 * k)], 1)
    p['root'] = (0, 0, -1.35 * k)
    return p


def dead(t):
    fall = seg(t, 0, .5)
    p = base(); fins(p, 0, 0, 10 * fall, -10 * fall); tendrils(p, 0, 0, -50 * fall)
    for i, tb in enumerate(TAILS): p[tb] = [(Z, 10 * fall * (i + 1))]
    p['Hips'] = [(Y, 80 * fall)]; p['Jaw'] = [(X, 35 * fall)]; lure(p, 40 * fall, 25 * fall)
    p['Fin.L'] = mirror([(Y, -88 * fall)], 1); p['FinB.L'] = mirror([(Y, -10 * fall)], 1)
    p['root'] = (0, 0, -1.4 * fall)
    return p


ACTIONS = [('idle', 3.0, idle), ('walk', 1.8, gait(.6, 18)), ('run', 1.1, gait(1., 24)),
           ('swipe', 1.52, swipe), ('spin', 2.25, spin), ('rush', 3.25, rush), ('beam', 4.4, beam), ('rain', 3.0, rain),
           ('nova', 3.1, nova), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn)
kit.export(OUT, PREVIEW, 'lantern.blend')
