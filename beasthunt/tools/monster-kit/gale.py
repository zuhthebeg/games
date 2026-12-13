"""Gale Wing (폭풍날개) — a two-legged storm wyvern, original Beast Hunt monster.

It stands on digitigrade hind legs; its forelimbs are wings built from rigid
bladed feathers riding the arm bones, so a wing beat moves every feather as one
hard plate. Breakable: the gold crest (head), the long primary feathers (arms —
a clipped wing can no longer climb out of reach) and the tail fan (tail).

Run:  python gale.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import V, X, Y, Z, S, C, bone, ball, tube, chain, seg, mirror, phases, to_bone, horn, crystal, ico, join, material
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'GaleWing.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(23)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .1, 2.3), (0, -.5, 2.55))
bone('Chest', (0, -.5, 2.55), (0, -1.1, 2.95), 'Hips')
bone('Neck1', (0, -1.1, 2.95), (0, -1.45, 3.55), 'Chest')
bone('Neck2', (0, -1.45, 3.55), (0, -1.65, 4.05), 'Neck1')
bone('Head', (0, -1.65, 4.05), (0, -2.45, 3.95), 'Neck2')
bone('Jaw', (0, -1.85, 3.88), (0, -2.45, 3.72), 'Head')
TAIL = [(0, .1, 2.3), (0, .95, 2.25), (0, 1.8, 2.12), (0, 2.6, 1.98), (0, 3.4, 1.82), (0, 4.15, 1.68)]
for i in range(5): bone(f'Tail{i + 1}', TAIL[i], TAIL[i + 1], 'Hips' if i == 0 else f'Tail{i}')
LEG = {}
WING = {}
for s, n in ((1, 'L'), (-1, 'R')):
    hip, knee, ankle, foot, toe = V(.42 * s, 0, 2.15), V(.56 * s, -.5, 1.35), V(.5 * s, .35, .62), V(.48 * s, -.02, .14), V(.48 * s, -.55, .05)
    LEG[n] = (hip, knee, ankle, foot, toe)
    bone(f'Thigh.{n}', hip, knee, 'Hips'); bone(f'Shin.{n}', knee, ankle, f'Thigh.{n}')
    bone(f'Tarsus.{n}', ankle, foot, f'Shin.{n}'); bone(f'Toe.{n}', foot, toe, f'Tarsus.{n}')
    sh, el, wr, tip = V(.75 * s, -.72, 3.0), V(1.95 * s, -.38, 3.25), V(3.25 * s, -.55, 3.12), V(4.65 * s, -.2, 2.9)
    WING[n] = (sh, el, wr, tip)
    bone(f'Shoulder.{n}', (.32 * s, -.78, 2.85), sh, 'Chest')
    bone(f'UpperArm.{n}', sh, el, f'Shoulder.{n}'); bone(f'Forearm.{n}', el, wr, f'UpperArm.{n}'); bone(f'Hand.{n}', wr, tip, f'Forearm.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, -.35, 2.5), .78, .95, 1.35, .95)                  # barrel torso
ball(V(0, -.95, 2.85), .62, 1.05, 1., 1.0)                   # keel chest
ball(V(0, -.6, 2.15), .5, 1., 1.2, .6)                       # belly
chain([(0, -1.05, 2.98), (0, -1.42, 3.5), (0, -1.62, 3.98)], [.42, .32, .27])   # neck
ball(V(0, -1.86, 4.05), .34, .95, 1.45, .95)                 # skull
tube((0, -2.05, 4.0), (0, -2.4, 3.92), .2, .1)               # snout base under the beak
for s in (1, -1):
    tube((.42 * s, 0, 2.15), (.56 * s, -.48, 1.38), .4, .25)  # drumstick thigh
    ball(V(.6 * s, -.74, 2.98), .32)                          # wing shoulder
chain(TAIL, [.48, .38, .29, .21, .14, .08])                  # tail

def throat(p, n, c):
    """Storm banding: pale throat and chest, dark lightning bars across the back."""
    if p.y < -.7 and n.z < .35 and abs(p.x) < .45: c = c.lerp(Vector((.86, .84, .74)), .55)
    if n.z > .3 and p.y > -.6:
        w = (p.y * 1.7 + abs(p.x) * .8) % 1.0
        c = c.lerp(Vector((.02, .03, .06)), max(0., 1 - abs(w - .5) * 9) * .7)
    return c

body = kit.make_body('Gale', ((.08, .12, .19), (.24, .36, .5), (.7, .7, .62), (.04, .06, .1)), groove=2.4, ratio=.13, colour_fn=throat)
rig = kit.make_rig('Gale', body, rigid=[b for b in kit.B if b.startswith(('UpperArm', 'Forearm', 'Hand', 'Shin', 'Tarsus', 'Toe', 'Jaw'))])

# ---------------------------------------------------------------- hard parts
SLATE = material('GaleSlate', (.1, .15, .22), rough=.4, metal=.15)
FEATHER = material('GaleFeather', (.2, .32, .46), rough=.5)
STORM = material('GaleStorm', (.45, .75, .95), (.35, .85, 1.), .7, .3)
GOLD = material('GaleGold', (.95, .72, .25), (1., .6, .15), .35, .3, .5)
BEAK = material('GaleBeak', (.85, .78, .55), rough=.3)
TALON = material('GaleTalon', (.12, .1, .09), rough=.25, metal=.2)
EYE = material('GaleEye', (1., .9, .35), (1., .85, .2), 6.)
GLOW = material('GaleGlow', (.4, .95, 1.), (.4, .95, 1.), 3.)


def feather(name, base, tip, w, mat, thick=.035):
    """Flat bladed feather lying in the wing plane, base -> tip (slope kept), widest at 40%."""
    import bmesh
    base, tip = Vector(base), Vector(tip); d = tip - base
    side = Vector((-d.y, d.x, 0)).normalized(); nrm = d.cross(side).normalized()
    if nrm.z < 0: nrm = -nrm
    mid = base.lerp(tip, .4)
    ring = [base + side * w * .25, mid + side * w, base.lerp(tip, .8) + side * w * .45, tip,
            base.lerp(tip, .8) - side * w * .45, mid - side * w, base - side * w * .25]
    c = base.lerp(tip, .42)
    bm = bmesh.new(); top = bm.verts.new(c + nrm * thick); bot = bm.verts.new(c - nrm * thick)
    vs = [bm.verts.new(p) for p in ring]
    for i in range(len(vs)):
        j = (i + 1) % len(vs); bm.faces.new([vs[i], vs[j], top]); bm.faces.new([vs[j], vs[i], bot])
    return kit._obj(name, bm, mat)


for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = WING[n]
    to_bone(horn(f'arm{n}', [sh, sh.lerp(el, .5) + V(0, 0, .08), el], [.2, .17, .14], SLATE, 7), f'UpperArm.{n}')
    to_bone(horn(f'fore{n}', [el, el.lerp(wr, .5) + V(0, 0, .05), wr], [.14, .12, .11], SLATE, 7), f'Forearm.{n}')
    to_bone(horn(f'hand{n}', [wr, wr.lerp(tip, .5), tip], [.11, .08, .03], SLATE, 6), f'Hand.{n}')
    # Coverts along the upper arm (stay on), secondaries on the forearm (stay on).
    for k in range(4):
        b = sh.lerp(el, .2 + k * .22)
        to_bone(feather(f'cov{n}{k}', b, b + V(.12 * s, .95 - k * .06, -.12), .2, FEATHER), f'UpperArm.{n}')
    for k in range(6):
        b = el.lerp(wr, .05 + k * .18)
        to_bone(feather(f'sec{n}{k}', b, b + V(.18 * s * k * .25, 1.65 - k * .08, -.18), .24, FEATHER), f'Forearm.{n}')
    # Primaries fan from the hand: the breakable storm blades.
    for k in range(5):
        b = wr.lerp(tip, .1 + k * .2); a = math.radians(70 - k * 16)
        end = b + V(math.cos(a) * s, math.sin(a), 0) * (2.2 - k * .12) + V(0, 0, -.15)
        to_bone(feather(f'BRK_arms_tip{n}{k}', b, end, .26, STORM), f'Hand.{n}')
    to_bone(ico(f'BRK_arms_stub{n}', wr, .19, GLOW), f'Forearm.{n}')
    to_bone(crystal(f'alula{n}', wr, wr + V(.15 * s, -.45, .25), .08, TALON, sides=4), f'Forearm.{n}')
    # Legs: scaled shin and tarsus shells, three forward talons and a hind spur.
    hip, knee, ankle, foot, toe = LEG[n]
    to_bone(horn(f'shin{n}', [knee, knee.lerp(ankle, .5), ankle], [.2, .16, .12], SLATE, 7), f'Shin.{n}')
    to_bone(horn(f'tars{n}', [ankle, ankle.lerp(foot, .5), foot], [.12, .11, .1], BEAK, 6), f'Tarsus.{n}')
    for k, ox in enumerate((-.16, 0, .16)):
        p0 = foot + V(ox, 0, 0)
        to_bone(horn(f'toe{n}{k}', [p0, p0 + V(ox * .6, -.4, -.05), p0 + V(ox * .8, -.62, -.1)], [.07, .06, 0], TALON, 5), f'Toe.{n}')
    to_bone(horn(f'spur{n}', [foot, foot + V(0, .3, -.04), foot + V(0, .45, -.1)], [.06, .05, 0], TALON, 5), f'Tarsus.{n}')

# Beak, eyes, crest (breakable: gold blades snap, the glowing ridge stays).
h0 = V(0, -1.95, 4.12)
to_bone(horn('beak', [V(0, -2.0, 4.08), V(0, -2.42, 4.02), V(0, -2.78, 3.86), V(0, -2.86, 3.74)], [.2, .14, .06, 0], BEAK, 7), 'Head')
to_bone(horn('jawbk', [V(0, -1.95, 3.86), V(0, -2.4, 3.76), V(0, -2.62, 3.7)], [.14, .08, 0], BEAK, 6), 'Jaw')
to_bone(join([ico('eyeL', (.2, -2.02, 4.16), .06, EYE), ico('eyeR', (-.2, -2.02, 4.16), .06, EYE)], 'GaleEyes'), 'Head')
to_bone(horn('ridge', [V(0, -2.1, 4.28), V(0, -1.7, 4.36), V(0, -1.35, 4.22)], [.07, .09, .05], GLOW, 5), 'Head')
for k, (y, up, back, sp) in enumerate(((-1.95, .55, .7, 0), (-1.75, .75, 1.0, .25), (-1.75, .75, 1.0, -.25), (-1.55, .6, 1.15, .45), (-1.55, .6, 1.15, -.45))):
    b = V(sp * .3, y, 4.3); to_bone(crystal(f'BRK_head_tip{k}', b, b + V(sp, back, up), .1, GOLD, sides=4, flat=.35, bend=(0, .2, .1)), 'Head')
to_bone(ico('BRK_head_stub', V(0, -1.7, 4.36), .1, GLOW), 'Head')
# Neck ruff and back spines for the silhouette.
for k in range(5):
    b = V(0, -1.15 - k * .1, 3.15 + k * .2)
    to_bone(crystal(f'ruff{k}', b, b + V(0, .55, .25), .09, FEATHER, sides=4, flat=.3), 'Neck1' if k < 3 else 'Neck2')
for k in range(4):
    b = V(0, -.6 + k * .4, 3.25 - k * .1)
    to_bone(crystal(f'spine{k}', b, b + V(0, .3, .35), .08, SLATE, sides=4), 'Chest' if k < 2 else 'Hips')
# Tail fan (breakable) and a glowing tail knob that stays.
tend = V(*TAIL[-1])
for k in range(5):
    a = math.radians(-50 + k * 25)
    to_bone(feather(f'BRK_tail_tip{k}', tend + V(math.sin(a) * .1, 0, 0), tend + V(math.sin(a) * 1.3, math.cos(a) * 1.5, -.05), .3, STORM if k == 2 else FEATHER), 'Tail5')
to_bone(ico('BRK_tail_stub', tend, .16, GLOW), 'Tail5')

# ---------------------------------------------------------------- animation
def wing(p, n, lift=0., fold=0., sweep=0., hand=0.):
    """lift: +up; fold: tuck the wing back along the body; sweep: +back, -forward; hand: bend the tip down."""
    s = 1 if n == 'L' else -1
    p[f'UpperArm.{n}'] = mirror([(Y, -lift), (Z, sweep + fold * 45)], s)
    p[f'Forearm.{n}'] = mirror([(Y, -lift * .35 + fold * 25), (Z, fold * 40)], s)
    p[f'Hand.{n}'] = mirror([(Y, hand - lift * .25 + fold * 20), (Z, fold * 55)], s)


def leg(p, n, swing=0., bend=0.):
    """swing: + forward; bend: crouch."""
    p[f'Thigh.{n}'] = [(X, -swing - bend * 35)]; p[f'Shin.{n}'] = [(X, bend * 70)]
    p[f'Tarsus.{n}'] = [(X, -bend * 45 + swing * .3)]; p[f'Toe.{n}'] = [(X, bend * 10 - swing * .4)]


def base(br=0., fold=.75):
    p = {}
    for n in 'LR': wing(p, n, lift=br * 3, fold=fold); leg(p, n)
    p['Neck1'] = [(X, -br * 2)]; p['Head'] = [(X, br * 2)]
    for i in range(1, 6): p[f'Tail{i}'] = [(X, -br * 1.5)]
    return p


def flap(p, ph, amp=55., fold=0.):
    for n in 'LR': wing(p, n, lift=S(ph) * amp + 15, fold=fold, sweep=C(ph) * 12, hand=-S(ph - .8) * amp * .35)


def idle(t):
    br = S(t * math.tau); p = base(br)
    p['root'] = (0, 0, br * .04); p['Neck2'] = [(Z, S(t * math.tau) * 6)]; p['Head'] = [(Z, S(t * math.tau * 2) * 5), (X, br * 3)]
    for i in range(1, 6): p[f'Tail{i}'] = [(Z, S(t * math.tau + i * .5) * 3)]
    return p


def gait(speed, amp, open_):
    def f(t):
        ph = t * math.tau; p = base(0, .75 - open_)
        for n, o in (('L', 0), ('R', math.pi)):
            a = ph + o; leg(p, n, swing=C(a) * amp, bend=max(0., S(a)) * .35 + .1)
        p['root'] = (0, 0, -abs(S(ph)) * .08 * speed)
        p['Hips'] = [(Z, S(ph) * 4), (X, 6 * speed)]; p['Neck1'] = [(X, -8 * speed + S(ph * 2) * 3)]; p['Head'] = [(X, -4 * speed)]
        for i in range(1, 6): p[f'Tail{i}'] = [(Z, -S(ph - i * .4) * 4), (X, -2 * speed)]
        for n in 'LR': wing(p, n, lift=10 * speed + S(ph * 2) * 6 * speed, fold=.75 - open_)
        return p
    return f


W_BITE = phases(.55, .22, .75)
def swipe(t):
    """Beak strike: neck coils back like a heron, then stabs down and forward."""
    a0, a1 = W_BITE; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .05)); hit = seg(t, a0, a0 + .05) * (1 - seg(t, a1 + .12, 1))
    p = base()
    p['Hips'] = [(X, -10 * k + 14 * hit)]; p['Chest'] = [(X, -8 * k + 10 * hit)]
    p['Neck1'] = [(X, -35 * k + 30 * hit)]; p['Neck2'] = [(X, -25 * k + 25 * hit)]; p['Head'] = [(X, 30 * k - 10 * hit)]
    p['Jaw'] = [(X, 30 * k * (1 - hit) + 8 * hit)]
    for n in 'LR': wing(p, n, lift=25 * k, fold=.75 - .4 * k)
    leg(p, 'L', swing=-10 * k + 20 * hit, bend=.2); leg(p, 'R', swing=10 * k - 10 * hit, bend=.2)
    p['root'] = (0, .25 * k - .4 * hit, -.05 * k)
    return p


W_SWEEP = phases(.8, .55, .9)
def spin(t):
    """Tail whip (the game turns the whole body): tail cocked to one side, wings tucked."""
    a0, a1 = W_SWEEP; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); whip = seg(t, a0, a1)
    p = base(0, .9)
    for i in range(1, 6): p[f'Tail{i}'] = [(Z, (30 * k - 60 * whip * k) * (.5 + i * .15)), (X, -6 * k)]
    p['Hips'] = [(Z, -15 * k + 30 * whip * k)]; p['Neck1'] = [(Z, 20 * k - 40 * whip * k)]
    for n in 'LR': leg(p, n, bend=.35 * k)
    p['root'] = (0, 0, -.15 * k)
    return p


def rush(t):
    """Charge: head low like a spear, wings half open for balance, long strides."""
    w = seg(t, 0, .3); run = seg(t, .28, .34) * (1 - seg(t, .85, 1)); ph = max(0, t - .3) * 9 * math.tau
    p = base(0, .75 - .45 * run)
    p['Hips'] = [(X, 18 * run + 5 * w)]; p['Neck1'] = [(X, 25 * run + 15 * w)]; p['Neck2'] = [(X, 10 * run)]; p['Head'] = [(X, -20 * run)]
    for n, o in (('L', 0), ('R', math.pi)):
        a = ph + o; leg(p, n, swing=C(a) * 40 * run, bend=.4 * w * (1 - run) + (max(0., S(a)) * .45 + .1) * run)
        wing(p, n, lift=20 * run - 10 * w, fold=.75 - .45 * run, sweep=15 * run)
    for i in range(1, 6): p[f'Tail{i}'] = [(X, -5 * run), (Z, S(ph - i * .5) * 5 * run)]
    p['root'] = (0, 0, -.25 * w * (1 - run) - abs(S(ph)) * .1 * run)
    return p


W_GUST = phases(.8, .5, .8)
def gust(t):
    """Gale blast: wings swept high and back, chest out, then one huge forward downstroke."""
    a0, a1 = W_GUST; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .07)); hit = seg(t, a0, a0 + .07) * (1 - seg(t, a1 + .1, 1))
    p = base(0, .75 * (1 - max(k, hit)))
    for n in 'LR': wing(p, n, lift=75 * k - 30 * hit, fold=.75 * (1 - max(k, hit)), sweep=35 * k - 40 * hit, hand=-25 * hit)
    p['Hips'] = [(X, -15 * k + 8 * hit)]; p['Chest'] = [(X, -10 * k)]; p['Neck1'] = [(X, -20 * k + 15 * hit)]; p['Head'] = [(X, 15 * k)]
    p['Jaw'] = [(X, 25 * hit)]
    for n in 'LR': leg(p, n, bend=.25 * k + .45 * hit)
    p['root'] = (0, .3 * k, .1 * k - .2 * hit)
    return p


W_DIVE = phases(.9, 1.6, 1.5)
def skydive(t):
    """Climb with heavy wing beats, hover, then fold and dive talons-first; land in a crouch."""
    a0, a1 = W_DIVE; hover_end = a0 + (a1 - a0) * (.85 / 1.6)
    climb = seg(t, 0, .05); dive = seg(t, hover_end, hover_end + .05) * (1 - seg(t, a1 + .02, a1 + .08)); land = seg(t, a1, a1 + .04) * (1 - seg(t, .9, 1))
    flying = climb * (1 - dive) * (1 - land)
    ph = t * 4.0 * 7 * math.tau / 4
    p = base(0, .75 * (1 - climb) + .75 * land)
    flap(p, ph, 60 * flying, 0)
    for n in 'LR':
        if dive: wing(p, n, lift=30 * dive, fold=.95 * dive, sweep=35 * dive)
        if land > .01 and not dive: wing(p, n, lift=40 * land * (1 - seg(t, .8, 1)), fold=.75 * seg(t, .75, 1))
        leg(p, n, swing=(-25 * flying + 45 * dive) * (1 - land), bend=.5 * flying + .1 * dive + .55 * land)
    p['Hips'] = [(X, -10 * flying + 35 * dive - 5 * land)]; p['Neck1'] = [(X, 10 * dive + 15 * land)]; p['Head'] = [(X, -15 * dive)]
    for i in range(1, 6): p[f'Tail{i}'] = [(X, 4 * flying - 6 * dive), (Z, S(ph * .5 - i * .6) * 6 * flying)]
    p['root'] = (0, 0, -.45 * land)
    return p


W_FEATH = phases(.7, 1.1, .9)
def feathers(t):
    """Hover and fling two volleys of storm feathers with a snap of both wings."""
    a0, a1 = W_FEATH; up = seg(t, 0, .08) * (1 - seg(t, a1 + .05, .92))
    ph = t * 2.7 * 3.2 * math.tau
    p = base(0, .75 * (1 - up))
    flap(p, ph, 50 * up)
    for j in range(2):
        f0 = a0 + j * (.5 / 2.7); snap = seg(t, f0 - .04, f0) * (1 - seg(t, f0 + .02, f0 + .12))
        if snap > .01:
            for n in 'LR': wing(p, n, lift=10 + 30 * (1 - snap), sweep=-40 * snap, hand=-30 * snap)
    for n in 'LR': leg(p, n, swing=-20 * up, bend=.45 * up)
    p['Hips'] = [(X, -12 * up)]; p['Neck1'] = [(X, 12 * up)]; p['Head'] = [(X, 10 * up)]
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 55) * k
    p = base(0, .75 * (1 - k))
    for n in 'LR': wing(p, n, lift=55 * k + sh * 4, fold=.75 * (1 - k), sweep=-10 * k)
    p['Hips'] = [(X, -18 * k)]; p['Neck1'] = [(X, -25 * k)]; p['Neck2'] = [(X, -15 * k)]; p['Head'] = [(X, -20 * k), (Z, sh * 3)]
    p['Jaw'] = [(X, 40 * k)]
    for n in 'LR': leg(p, n, bend=.2 * k)
    p['root'] = (0, .2 * k, .05 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base(0, .75 - .3 * k)
    p['Hips'] = [(X, -10 * k), (Y, 8 * k)]; p['Neck1'] = [(X, -20 * k), (Z, -15 * k)]; p['Head'] = [(X, -15 * k)]
    for n in 'LR': wing(p, n, lift=35 * k, fold=.75 - .3 * k); leg(p, n, bend=.25 * k)
    p['root'] = (0, .35 * k, 0)
    return p


def topple(t):
    """Crashes onto its side, one wing pinned under it, legs kicking; then rights itself."""
    fall = seg(t, 0, .15); up = seg(t, .8, .97); k = fall * (1 - up); kick = S(t * 26) * k * (1 - seg(t, .6, .72))
    p = base(0, .75 * (1 - k))
    p['Hips'] = [(Y, 75 * k)]
    # The pinned wing folds and swings up with the roll so it lies along the ground, not straight down.
    wing(p, 'L', lift=72 * k, fold=.75 + .2 * k, sweep=-10 * k); wing(p, 'R', lift=60 * k + kick * 8, fold=.75 * (1 - k))
    leg(p, 'L', swing=kick * 30, bend=.3 * k); leg(p, 'R', swing=-kick * 30, bend=.3 * k)
    p['Neck1'] = [(Y, -20 * k), (X, 10 * k)]
    p['root'] = (0, 0, -1.25 * k)
    return p


def dead(t):
    fall = seg(t, 0, .4)
    p = base(0, .75 * (1 - fall))
    p['Hips'] = [(Y, 80 * fall), (X, 10 * fall)]
    wing(p, 'L', lift=78 * fall, fold=.75 + .2 * fall); wing(p, 'R', lift=40 * fall, fold=.75 * (1 - fall), hand=-30 * fall)
    for n in 'LR': leg(p, n, bend=.5 * fall)
    p['Neck1'] = [(X, 25 * fall), (Y, -25 * fall)]; p['Neck2'] = [(X, 20 * fall)]; p['Jaw'] = [(X, 20 * fall)]
    p['root'] = (0, 0, -1.3 * fall)
    return p


ACTIONS = [('idle', 2.4, idle), ('walk', 1.1, gait(.6, 22, .1)), ('run', .6, gait(1., 34, .3)),
           ('swipe', 1.52, swipe), ('spin', 2.25, spin), ('rush', 3.25, rush), ('gust', 2.1, gust), ('skydive', 4.0, skydive),
           ('feathers', 2.7, feathers), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn)
kit.export(OUT, PREVIEW, 'gale.blend')
