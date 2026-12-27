"""Prism Colossus (수정 거상) — a walking crystal golem, original Beast Hunt monster.

The last of chapter 5. An upright stone giant on short thick legs, with huge arms that hang to
its knees, a small head sunk between the shoulders, a glowing heart crystal in its chest and
a cluster of violet crystals growing out of its back. Three loose crystal shards float round
its head. It caps a hunter in a ring of crystal pillars with one way out before the ring
bursts inward, fires a fist that flies out and curves back to it, and sends its floating shards
wheeling round it, swinging out wide and back in. Breakable: the crown crystals on the head
(head), the crystal knuckles on the fists (arms) and the crystal cluster on the back (tail).

Run:  python golem.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import bmesh
from kit import V, X, Y, Z, S, C, bone, ball, tube, seg, mirror, phases, to_bone, horn, crystal, ico, material
from mathutils import Vector, Quaternion

OUT = sys.argv[1] if len(sys.argv) > 1 else 'PrismColossus.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(127)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .1, 1.75), (0, .05, 2.35))
bone('Spine', (0, .05, 2.35), (0, -.05, 2.95), 'Hips')
bone('Chest', (0, -.05, 2.95), (0, -.1, 3.55), 'Spine')
bone('Head', (0, -.35, 3.5), (0, -.45, 4.05), 'Chest')
ARM, LEG = {}, {}
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = V(1.15 * s, -.05, 3.3), V(1.55 * s, -.15, 2.35), V(1.65 * s, -.3, 1.45), V(1.65 * s, -.4, .85)
    ARM[n] = (sh, el, wr, tip)
    bone(f'Shoulder.{n}', V(.35 * s, -.05, 3.35), sh, 'Chest')
    bone(f'ArmA.{n}', sh, el, f'Shoulder.{n}'); bone(f'ArmB.{n}', el, wr, f'ArmA.{n}'); bone(f'Hand.{n}', wr, tip, f'ArmB.{n}')
    kit.SCALE.add(f'Hand.{n}')
    hip, knee, ank, toe = V(.55 * s, .1, 1.75), V(.68 * s, -.05, 1.0), V(.72 * s, .05, .3), V(.72 * s, -.45, .06)
    LEG[n] = (hip, knee, ank, toe)
    bone(f'LegA.{n}', hip, knee, 'Hips'); bone(f'LegB.{n}', knee, ank, f'LegA.{n}'); bone(f'Foot.{n}', ank, toe, f'LegB.{n}')
# Three floating shards round the head, each on its own bone so they can drift and vanish.
ORBS = [V(.85 * C(a), .1 + .85 * S(a) * .6, 4.15 + .15 * S(a * 2)) for a in (math.radians(30), math.radians(150), math.radians(270))]
for i, p in enumerate(ORBS):
    bone(f'Orb{i}', p, p + V(0, 0, .3), 'Chest'); kit.SCALE.add(f'Orb{i}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, .05, 2.0), .75, 1.25, .95, .7)          # hips
ball(V(0, -.02, 2.75), .95, 1.3, 1.0, .9)          # belly
ball(V(0, -.05, 3.3), 1.05, 1.45, 1.05, .75)       # broad chest
ball(V(0, -.42, 3.78), .46, 1., 1.05, .9)           # small head, sunk forward
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    ball(sh, .55, 1, 1, 1)                          # shoulder boulder
    tube(sh, el, .48, .42); tube(el, wr, .42, .46)
    ball(wr + (tip - wr) * .45, .52, 1.1, 1.1, 1.0)  # fist block
    hip, knee, ank, toe = LEG[n]
    tube(hip, knee, .45, .42); tube(knee, ank, .42, .38); ball(ank + V(0, -.18, -.15), .42, 1.1, 1.35, .5)


def skin(p, n, c):
    """Grey-blue stone, darker underneath, a lighter dusty top."""
    if n.z < -.5: c = c.lerp(Vector((.06, .06, .09)), .5)
    return c

body = kit.make_body('Golem', ((.13, .14, .19), (.2, .21, .27), (.09, .09, .13), (.34, .26, .5)), groove=2.8, groove_depth=.07, ratio=.045, colour_fn=skin)
for poly in body.data.polygons: poly.use_smooth = False   # rock facets
rig = kit.make_rig('Golem', body, rigid=['Hand.L', 'Hand.R', 'Foot.L', 'Foot.R', 'Head'])

# ---------------------------------------------------------------- hard parts
VIO = material('GolemViolet', (.62, .4, .95), (.55, .3, 1.), 1.6, .12, .1)
ICE = material('GolemPale', (.78, .9, 1.), (.5, .75, 1.), 1.2, .1)
CORE = material('GolemCore', (.95, .85, 1.), (.8, .6, 1.), 7., .2)
EYE = material('GolemEye', (.8, .95, 1.), (.6, .9, 1.), 6., .3)
HEART = material('GolemHeart', (.66, .36, 1.), (.58, .22, 1.), 1.25, .12, .1)
STONE = material('GolemStone', (.36, .37, .49), rough=.85)
MOUTH = material('GolemMouth', (.6, .4, 1.), (.55, .3, 1.), 1.6, .3)

# Head: a crown of crystals (head), glowing eyes.
for j in range(5):
    a = (j - 2) * .35; b = V(S(a) * .25, -.3 + C(a) * -.05, 3.95)
    to_bone(crystal(f'BRK_head_tip{j}', b, b + V(S(a) * .4, .1, .75 - abs(j - 2) * .15), .13, VIO if j % 2 == 0 else ICE, sides=5, facet=.45), 'Head')
to_bone(ico('BRK_head_stub', V(0, -.35, 3.98), .12, CORE), 'Head')
for sx in (1, -1): to_bone(ico(f'eye{sx}', V(sx * .15, -.88, 3.74), .075, EYE), 'Head')
# Heart crystal in the chest: a violet gem (not a white blown-out disc) with a small hot core.
to_bone(crystal('heart', V(0, -.9, 3.2), V(0, -1.0, 3.56), .19, HEART, sides=6, facet=.55, flat=.62), 'Chest')
to_bone(crystal('heartLow', V(0, -.9, 3.2), V(0, -.96, 2.9), .19, HEART, sides=6, facet=.6, flat=.62), 'Chest')
for j in range(6):   # a ring of dark stone teeth round the gem
    a = j / 6 * math.tau + .5; b = V(C(a) * .3, -.86, 3.21 + S(a) * .38)
    to_bone(crystal(f'heartRim{j}', b, b + V(C(a) * .1, -.1, S(a) * .1), .07, STONE, sides=4, facet=.6), 'Chest')
to_bone(ico('heartglow', V(0, -.9, 3.18), .1, CORE), 'Chest')
# Fists: crystal knuckles (arms), a bracelet of pale shards on each wrist.
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    f = wr + (tip - wr) * .45
    to_bone(ico(f'BRK_arms_stub{n}', f + V(0, -.45, 0), .12, CORE), f'Hand.{n}')
    for j in range(4):
        b = f + V((j - 1.5) * .17 * s, -.45, -.05 + (j % 2) * .1)
        to_bone(crystal(f'BRK_arms_tip{n}{j}', b, b + V((j - 1.5) * .06, -.42, -.1), .11, VIO, sides=4, facet=.5), f'Hand.{n}')
    for j in range(5):
        a = j / 5 * math.tau; b = wr + V(C(a) * .42, S(a) * .42, .1)
        to_bone(crystal(f'cuff{n}{j}', b, b + V(C(a) * .2, S(a) * .2, .28), .07, ICE, sides=4, facet=.5), f'ArmB.{n}')
    for j in range(3):   # shoulder shards
        b = sh + V(.1 * s, (j - 1) * .3, .35)
        to_bone(crystal(f'pauld{n}{j}', b, b + V(.35 * s, (j - 1) * .2, .7 - abs(j - 1) * .2), .15, VIO, sides=5, facet=.4), f'Shoulder.{n}')
# Back cluster (tail): a sheaf of big violet crystals out of the upper back.
to_bone(ico('BRK_tail_stub', V(0, .85, 3.2), .18, CORE), 'Chest')
for j in range(6):
    a = (j - 2.5) * .42; b = V(S(a) * .55, .8, 3.0 + C(a) * .3)
    to_bone(crystal(f'BRK_tail_tip{j}', b, b + V(S(a) * .6, .7, 1.05 + C(a) * .4), .25 - abs(j - 2.5) * .03, VIO if j % 2 else ICE, sides=6, facet=.35), 'Chest')
# Smaller crystals on hips and knees (fixed).
for s, n in ((1, 'L'), (-1, 'R')):
    k = LEG[n][1]; to_bone(crystal(f'knee{n}', k + V(0, -.35, 0), k + V(.05 * s, -.6, .25), .1, ICE, sides=4, facet=.5), f'LegA.{n}')
    for j in range(3): to_bone(crystal(f'toe{n}{j}', LEG[n][2] + V((j - 1) * .2, -.55, -.2), LEG[n][2] + V((j - 1) * .24, -.75, -.22), .06, ICE, sides=4), f'Foot.{n}')
# Stone armour plates (fixed): flat faceted slabs set on the skin along its normal, so the
# one-piece sculpt reads as a stacked rock giant (brow, jaw, chest, shoulders, forearms, thighs).
from mathutils.bvhtree import BVHTree
_bv = BVHTree.FromPolygons([v.co.copy() for v in body.data.vertices], [list(f.vertices) for f in body.data.polygons])


ROCK = [material('GolemRockA', (.15, .16, .215), rough=.88), material('GolemRockB', (.19, .2, .26), rough=.88),
        material('GolemRockC', (.12, .13, .18), rough=.9)]
_rk = [0]


def plate(name, at, d, w, h, thick, bname, mat=None, spin=0., lift=.0, n=7):
    """A rock plate grown out of the skin: every vertex is dropped back onto the body, so the plate
    follows its curve; it rises `thick` at the middle and its ragged edge sinks into the body, in
    the body's own stone tones (one of three, so neighbouring plates differ a little)."""
    hit, nrm, _, _ = _bv.ray_cast(Vector(at), Vector(d).normalized())
    if hit is None: raise SystemExit(f'plate {name} missed the body')
    if nrm.dot(Vector(d)) > 0: nrm = -nrm
    t1 = nrm.orthogonal().normalized(); t1 = Quaternion(nrm, math.radians(spin)) @ t1; t2 = nrm.cross(t1)
    seed = sum(map(ord, name))
    def onskin(u, v, rise):
        q = hit + t1 * u + t2 * v
        h2, n2, _, _ = _bv.ray_cast(q + nrm * .6, -nrm)
        if h2 is None: h2, n2 = q, nrm
        return h2 + n2 * rise
    bm = bmesh.new(); outer, inner = [], []
    ctr_o = bm.verts.new(onskin(0, 0, thick)); ctr_i = bm.verts.new(onskin(0, 0, -.05))
    for ring, (rr, rise) in enumerate(((.55, thick * .8), (1., -.025))):
        ro, ri = [], []
        for i in range(n):
            a = i / n * math.tau + .3 + .25 * math.sin(seed + i * 1.7)
            j = 1 + .2 * math.sin(seed * .7 + i * 2.3)
            u, v = math.cos(a) * w * rr * j, math.sin(a) * h * rr * j
            ro.append(bm.verts.new(onskin(u, v, rise))); ri.append(bm.verts.new(onskin(u, v, -.05)))
        outer.append(ro); inner.append(ri)
    for i in range(n):
        k = (i + 1) % n
        bm.faces.new([ctr_o, outer[0][i], outer[0][k]]); bm.faces.new([ctr_i, inner[0][k], inner[0][i]])
        bm.faces.new([outer[0][i], outer[1][i], outer[1][k], outer[0][k]]); bm.faces.new([inner[0][k], inner[1][k], inner[1][i], inner[0][i]])
        bm.faces.new([outer[1][i], inner[1][i], inner[1][k], outer[1][k]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _rk[0] += 1
    return to_bone(kit._obj(name, bm, mat or ROCK[(seed + _rk[0]) % 3]), bname)


# Face: a heavy brow over the eyes, a jutting jaw and a glowing slit of a mouth between.
to_bone(horn('brow', [V(-.38, -.78, 3.86), V(-.16, -.9, 3.92), V(.16, -.9, 3.92), V(.38, -.78, 3.86)], [.07, .12, .12, .07], STONE, 5), 'Head')
to_bone(horn('jaw', [V(-.3, -.76, 3.5), V(-.12, -.93, 3.47), V(.12, -.93, 3.47), V(.3, -.76, 3.5)], [.08, .13, .13, .08], STONE, 5), 'Head')
to_bone(horn('mouth', [V(-.2, -.86, 3.6), V(0, -.9, 3.6), V(.2, -.86, 3.6)], [.018, .028, .018], MOUTH, 4), 'Head')
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, tip = ARM[n]
    plate(f'pec{n}', (.5 * s, -3, 3.3), (0, 1, 0), .34, .28, .09, 'Chest', spin=12 * s)
    plate(f'gut{n}', (.32 * s, -3, 2.65), (0, 1, 0), .26, .2, .07, 'Spine', spin=-8 * s)
    plate(f'shPad{n}', (sh.x + .08 * s, sh.y, 6), (0, 0, -1), .42, .34, .12, f'Shoulder.{n}', spin=20 * s)
    plate(f'upArm{n}', sh.lerp(el, .5) + V(3 * s, 0, 0), (-s, 0, 0), .2, .3, .08, f'ArmA.{n}')
    plate(f'foreArm{n}', el.lerp(wr, .45) + V(3 * s, 0, 0), (-s, 0, 0), .24, .34, .1, f'ArmB.{n}', spin=8 * s)
    plate(f'foreTop{n}', el.lerp(wr, .5) + V(0, -3, 0), (0, 1, 0), .18, .26, .07, f'ArmB.{n}')
    hip, knee, ank, toe = LEG[n]
    plate(f'thigh{n}', hip.lerp(knee, .5) + V(0, -3, 0), (0, 1, 0), .24, .3, .09, f'LegA.{n}')
    plate(f'thighOut{n}', hip.lerp(knee, .45) + V(3 * s, 0, 0), (-s, 0, 0), .2, .28, .07, f'LegA.{n}')
    plate(f'shin{n}', knee.lerp(ank, .55) + V(0, -3, 0), (0, 1, 0), .2, .24, .07, f'LegB.{n}')
    plate(f'flank{n}', (3 * s, -.05, 2.55), (-s, 0, 0), .26, .3, .08, 'Spine')

# The floating shards.
for i, p in enumerate(ORBS):
    to_bone(crystal(f'orb{i}', p - V(0, 0, .18), p + V(0, 0, .3), .13, VIO if i % 2 else ICE, sides=4, facet=.3), f'Orb{i}')

# ---------------------------------------------------------------- animation
SIDES = (('L', 1), ('R', -1))


def arms(p, raise_=0., out=0., bend=0., fwd=0., sides=('L', 'R')):
    """raise_ swings the whole arm forward/up (+), out lifts it sideways, bend folds the elbow."""
    for n, s in SIDES:
        if n not in sides: continue
        p[f'ArmA.{n}'] = mirror([(X, -raise_), (Y, -out)], s); p[f'ArmB.{n}'] = [(X, bend)]
        p[f'Shoulder.{n}'] = mirror([(Z, -fwd)], s)


def arm(p, n, raise_=0., out=0., bend=0., fwd=0.):
    s = 1 if n == 'L' else -1
    p[f'ArmA.{n}'] = mirror([(X, -raise_), (Y, -out)], s); p[f'ArmB.{n}'] = [(X, bend)]; p[f'Shoulder.{n}'] = mirror([(Z, -fwd)], s)


def legs(p, l=0., r=0., kl=0., kr=0., spread=0.):
    for n, s, a, k in (('L', 1, l, kl), ('R', -1, r, kr)):
        p[f'LegA.{n}'] = mirror([(X, -a), (Y, -spread)], s); p[f'LegB.{n}'] = [(X, k)]; p[f'Foot.{n}'] = [(X, (a - k) * .8)]


def orbs(p, t, gone=0.):
    for i in range(3):
        p[f'Orb{i}'] = [(Z, 40 * S(t * math.tau + i * 2)), (X, 15 * S(t * math.tau * 2 + i)), ('s', max(.02, 1 - gone))]


def base(): return {}


def idle(t):
    ph = t * math.tau; p = base(); b = S(ph)
    arms(p, 2 * b, 6, -6 + 2 * b); legs(p, 0, 0, 3, 3)
    p['Chest'] = [(X, -2 * b)]; p['Head'] = [(Z, 6 * S(ph * .5))]; orbs(p, t)
    p['root'] = (0, 0, b * .03)
    return p


def gait(speed, amp):
    """Heavy stomping stride; the arms swing opposite the legs and the body rolls side to side."""
    def f(t):
        ph = t * math.tau; p = base(); w = S(ph)
        legs(p, amp * w, -amp * w, max(0., -w) * amp * 1.2, max(0., w) * amp * 1.2)
        arm(p, 'L', -amp * .6 * w, 8, -10); arm(p, 'R', amp * .6 * w, 8, -10)
        p['Hips'] = [(Y, 4 * w)]; p['Spine'] = [(X, 4 * speed), (Y, -3 * w)]; orbs(p, t)
        p['root'] = (0, 0, abs(C(ph)) * .08 * speed)
        return p
    return f


W_BITE = phases(.55, .22, .75)
def swipe(t):
    """Backhand: the right arm winds across the body and sweeps out."""
    a0, a1 = W_BITE; back = seg(t, 0, a0) * (1 - seg(t, a0, a1)); hit = seg(t, a0, a1) * (1 - seg(t, a1 + .15, 1))
    p = base(); arm(p, 'R', 40 * back + 50 * hit, -40 * back + 50 * hit, -40 * back - 10 * hit); arm(p, 'L', 0, 8, -8)
    legs(p, 8 * back, -6 * back, 4, 6); p['Spine'] = [(Z, 25 * back - 35 * hit)]; orbs(p, t)
    return p


W_STOMP = phases(.9, .15, .95)
def smash(t):
    """Both fists raised over the head, brought down together."""
    a0, a1 = W_STOMP; up = seg(t, 0, a0) * (1 - seg(t, a0, a1)); down = seg(t, a0, a1) * (1 - seg(t, a1 + .25, 1))
    p = base(); arms(p, 160 * up + 70 * down, -10 * up, -30 * up, 10 * up); legs(p, 6 * up - 15 * down, 6 * up - 15 * down, 10 * down, 10 * down, 6)
    p['Spine'] = [(X, -14 * up + 30 * down)]; p['Chest'] = [(X, 10 * down)]; orbs(p, t)
    p['root'] = (0, 0, .1 * up - .35 * down)
    return p


W_SWEEP = phases(.8, .55, .9)
def spin(t):
    """Arms out like a wrecking bar; the game turns the root round."""
    a0, a1 = W_SWEEP; k = seg(t, 0, a0) * (1 - seg(t, a1, 1))
    p = base(); arms(p, 10 * k, 80 * k, -5 * k); legs(p, 0, 0, 10 * k, 10 * k, 8 * k); p['Spine'] = [(Z, -20 * k * (1 - seg(t, a0, a0 + .1)))]; orbs(p, t)
    p['root'] = (0, 0, -.12 * k)
    return p


W_CAGE = phases(.9, 1.9, 1.0)
def cage(t):
    """Both palms slam the ground (the pillars rise), then the fists close as the cage bursts."""
    a0, a1 = W_CAGE; boom = a0 + (a1 - a0) * (1.6 / 1.9)
    up = seg(t, 0, a0 * .8) * (1 - seg(t, a0 * .8, a0)); slam = seg(t, a0 * .8, a0) * (1 - seg(t, boom - .08, boom))
    close = seg(t, boom - .08, boom) * (1 - seg(t, a1 + .05, 1))
    p = base(); arms(p, 120 * up + 40 * slam + 60 * close, 30 * up + 15 * slam - 20 * close, -20 * up - 50 * close, 5 * slam)
    legs(p, 10 * up - 25 * slam, 10 * up - 25 * slam, 30 * slam, 30 * slam, 10 * slam)
    p['Spine'] = [(X, -10 * up + 35 * slam + 5 * close)]; p['Head'] = [(X, -15 * close)]; orbs(p, t)
    p['root'] = (0, 0, -.5 * slam - .1 * close)
    return p


W_FIST = phases(.8, 1.6, .9)
def fist(t):
    """Right arm drawn back and thrust out; the fist leaves (hand scaled away) and comes back."""
    a0, a1 = W_FIST; draw = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .03)); thrust = seg(t, a0, a0 + .03) * (1 - seg(t, a1 - .05, a1 + .1))
    gone = 1. if a0 + .02 <= t < a1 - .06 else 0.
    p = base(); arm(p, 'R', -40 * draw + 85 * thrust, 10 * draw, -70 * draw, -10 * draw + 15 * thrust); arm(p, 'L', 20 * draw, 15, -30)
    p['Hand.R'] = [('s', .02 if gone else 1.)]; p['Hand.L'] = [('s', 1.)]
    legs(p, -10 * draw + 15 * thrust, 15 * draw - 10 * thrust, 8, 8); p['Spine'] = [(Z, 25 * draw - 25 * thrust)]; orbs(p, t)
    return p


W_ORB = phases(1.0, 3.0, 1.0)
def orbit(t):
    """Arms spread wide; the head shards leave to wheel round it (the game draws them)."""
    a0, a1 = W_ORB; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); gone = seg(t, a0 - .05, a0) * (1 - seg(t, a1, a1 + .05))
    p = base(); arms(p, 40 * k + 6 * S(t * 30) * gone, 70 * k, -20 * k); legs(p, 0, 0, 8 * k, 8 * k, 10 * k)
    p['Spine'] = [(X, -12 * k)]; p['Head'] = [(X, -25 * k)]; orbs(p, t, gone)
    p['root'] = (0, 0, .05 * k)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base(); arms(p, 30 * k, 50 * k + sh * 4, -40 * k); legs(p, 0, 0, 8 * k, 8 * k, 6 * k)
    p['Spine'] = [(X, -18 * k)]; p['Head'] = [(X, -30 * k), (Z, sh * 4)]; orbs(p, t)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base(); arms(p, 25 * k, 20 * k, -30 * k); legs(p, -8 * k, 4 * k, 8 * k, 4 * k); p['Spine'] = [(X, -15 * k)]; orbs(p, 0)
    p['root'] = (0, .25 * k, 0)
    return p


def topple(t):
    """Falls onto its knees and hands, shaking, then pushes itself back up."""
    fall = seg(t, 0, .14); up = seg(t, .8, .97); k = fall * (1 - up); sh = S(t * 9 * math.tau) * k
    p = base(); legs(p, -70 * k, -70 * k, 95 * k, 95 * k, 6 * k); arms(p, 55 * k + sh * 4, 12 * k, -10 * k)
    p['Spine'] = [(X, 30 * k)]; p['Head'] = [(Z, sh * 10)]; orbs(p, t, .6 * k)
    p['root'] = (0, 0, -.85 * k)
    return p


def dead(t):
    """Kneels, then topples forward and lies still; the shards fall dark."""
    kneel = seg(t, 0, .35); fall = seg(t, .3, .75)
    p = base(); legs(p, -70 * kneel, -70 * kneel, 95 * kneel, 95 * kneel); arms(p, 20 * kneel - 30 * fall, 20 * fall, -10)
    p['Hips'] = [(X, 70 * fall)]; p['Head'] = [(X, 20 * fall)]; orbs(p, 0, fall)
    p['root'] = (0, 0, -.8 * kneel - .5 * fall)
    return p


ACTIONS = [('idle', 3.4, idle), ('walk', 1.5, gait(.6, 20)), ('run', 1.0, gait(1., 28)),
           ('swipe', 1.52, swipe), ('smash', 2.0, smash), ('spin', 2.25, spin), ('cage', 3.8, cage), ('fist', 3.3, fist),
           ('orbit', 5.0, orbit), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn)
kit.export(OUT, PREVIEW, 'golem.blend')
