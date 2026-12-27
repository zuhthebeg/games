"""Bastion Crab (성채게) — a fortress-shelled shore crab, original Beast Hunt monster.

A wide, low crab on six walking legs carries a little stone fortress on its back:
a hexagonal keep, two side towers and a rear tower joined by walls, with glowing
sea-lantern windows. Two huge pincers (the left one larger) do the fighting, and
the towers fire mortar shells. Breakable: the eye stalks and brow spikes (head),
the pincer fingers and teeth (arms) and the battlements on the towers (tail, so
the game's "tail" break weakens the shell guard). Every shape is authored here.

Run:  python crab.py OUT.glb [--preview DIR]
"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import bmesh
from kit import V, X, Y, Z, S, C, bone, ball, tube, seg, mirror, phases, to_bone, horn, crystal, ico, material, loft
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'BastionCrab.glb'
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
kit.reset(41)

# ---------------------------------------------------------------- skeleton
bone('Hips', (0, .9, 1.45), (0, -.2, 1.5))
bone('Chest', (0, -.2, 1.5), (0, -1.0, 1.55), 'Hips')
bone('Head', (0, -1.0, 1.55), (0, -1.6, 1.7), 'Chest')
bone('Fort', (0, .45, 2.0), (0, .45, 3.0), 'Hips')
for s, n in ((1, 'L'), (-1, 'R')):
    bone(f'Eye.{n}', (.32 * s, -1.2, 1.85), (.46 * s, -1.42, 2.7), 'Head')

# Pincers: shoulder -> elbow -> wrist -> palm (fixed finger) + the moving finger below.
CLAW = {}
for s, n in ((1, 'L'), (-1, 'R')):
    k = 1.4 if n == 'L' else 1.15
    sh = V(1.0 * s, -.95, 1.45); el = V(1.85 * s, -1.45, 1.75); wr = V(1.75 * s, -2.35, 1.35)
    palm = wr + V(-.05 * s, -.75 * k, -.1); tip = palm + V(-.08 * s, -.9 * k, -.05)
    hinge = wr + V(0, -.55 * k, -.32 * k); ftip = hinge + V(-.05 * s, -1.05 * k, -.12)
    CLAW[n] = (sh, el, wr, palm, tip, hinge, ftip, k)
    bone(f'ArmA.{n}', sh, el, 'Chest')
    bone(f'ArmB.{n}', el, wr, f'ArmA.{n}')
    bone(f'Claw.{n}', wr, palm, f'ArmB.{n}')
    bone(f'Pinch.{n}', hinge, ftip, f'Claw.{n}')

# Six walking legs from the carapace rim; front pair angled forward, back pair back.
LEGS = [(1, -.5, (.92, -.38)), (2, .2, (1., .02)), (3, .85, (.86, .5))]
LEGPTS = {}
for i, y0, (dx, dy) in LEGS:
    d = Vector((dx, dy, 0)).normalized()
    for s, n in ((1, 'L'), (-1, 'R')):
        dd = Vector((d.x * s, d.y, 0))
        root = Vector((1.3 * s, y0, 1.35))
        knee = root + dd * 1.05 + V(0, 0, .6)
        foot = root + dd * 1.85 + V(0, 0, -.9)
        tip = root + dd * 2.12 + V(0, 0, -1.35)
        LEGPTS[(i, n)] = (root, knee, foot, tip, dd)
        bone(f'Leg{i}A.{n}', root, knee, 'Hips')
        bone(f'Leg{i}B.{n}', knee, foot, f'Leg{i}A.{n}')
        bone(f'Leg{i}C.{n}', foot, tip, f'Leg{i}B.{n}')

# ---------------------------------------------------------------- body sculpt
ball(V(0, .05, 1.55), 1.35, 1.5, 1.15, .75)       # wide flat carapace
ball(V(0, -.75, 1.55), .8, 1.3, .7, .55)         # front shelf toward the eyes
ball(V(0, .1, 1.1), 1.05, 1.3, 1.0, .6)          # underside plastron
ball(V(0, -1.2, 1.4), .42, 1.1, .7, .7)          # mouth block
for s in (1, -1):
    ball(V(1.0 * s, -.9, 1.45), .3)              # pincer sockets
    for y0 in (-.5, .2, .85): ball(V(1.3 * s, y0, 1.35), .26)


def barnacled(p, n, c):
    """Rust-red shell, a paler belly and dark mottling toward the rim."""
    if n.z < -.4: return c.lerp(Vector((.86, .66, .5)), .55)
    rim = min(1., abs(p.x) / 2.2)
    m = (math.sin(p.x * 7.1) * math.sin(p.y * 6.3) + 1) * .5
    return c.lerp(Vector((.2, .06, .05)), rim * .45 + m * .15)

body = kit.make_body('Crab', ((.42, .12, .08), (.66, .22, .12), (.82, .42, .26), (.22, .06, .04)), groove=2.4, ratio=.12, colour_fn=barnacled)
rig = kit.make_rig('Crab', body, rigid=[b for b in kit.B if b.startswith(('Leg', 'Arm', 'Claw', 'Pinch', 'Eye', 'Fort'))])

# ---------------------------------------------------------------- hard parts
SHELL = material('CrabShell', (.5, .13, .08), rough=.35, metal=.05)
TIP = material('CrabTip', (.12, .07, .06), rough=.25, metal=.2)
STONE = material('CrabStone', (.62, .6, .55), rough=.85)
DARK = material('CrabStoneDark', (.38, .37, .36), rough=.9)
MOSS = material('CrabMoss', (.24, .38, .2), rough=.95)
LAMP = material('CrabLamp', (.4, 1., .95), (.3, 1., .9), 5.)
CORE = material('CrabCore', (.5, 1., .95), (.4, 1., .9), 2.5)


def block(name, c, sx, sy, sz, mat, rz=0.):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.)
    for v in bm.verts:
        q = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        if rz: q = Vector((q.x * math.cos(rz) - q.y * math.sin(rz), q.x * math.sin(rz) + q.y * math.cos(rz), q.z))
        v.co = q + Vector(c)
    return kit._obj(name, bm, mat)


def prism(name, rings, mat, sides=6):
    """Upright prism through rings of (centre, radius), stacked along Z, capped at both ends."""
    bm = bmesh.new(); vs = []
    for c, r in rings:
        vs.append([bm.verts.new(Vector(c) + Vector((math.cos(i / sides * math.tau + .26) * r, math.sin(i / sides * math.tau + .26) * r, 0))) for i in range(sides)])
    for u, w in zip(vs, vs[1:]):
        for i in range(sides):
            j = (i + 1) % sides; bm.faces.new([u[i], u[j], w[j], w[i]])
    bm.faces.new(list(reversed(vs[0]))); bm.faces.new(vs[-1])
    return kit._obj(name, bm, mat)


def tower(tag, c, r, h, sides=6, crown=6):
    """Hex stone tower with a mossy plinth, lantern windows and a ring of battlements (breakable)."""
    c = Vector(c)
    to_bone(prism(f'tower{tag}', [(c, r * 1.12), (c + V(0, 0, h * .15), r), (c + V(0, 0, h), r * .94), (c + V(0, 0, h + .08), r * 1.14), (c + V(0, 0, h + .14), r * 1.14)], STONE, sides), 'Fort')
    to_bone(prism(f'plinth{tag}', [(c - V(0, 0, .15), r * 1.25), (c + V(0, 0, .18), r * 1.22)], MOSS, sides), 'Fort')
    for k in range(2):
        a = (k + .5) / 2 * math.pi - math.pi * .75
        w = c + V(math.cos(a) * r * .97, math.sin(a) * r * .97, h * (.5 + k * .2))
        to_bone(block(f'win{tag}{k}', w, .12, .12, .2, LAMP, a), 'Fort')
    top = c + V(0, 0, h + .14)
    for k in range(crown):
        a = k / crown * math.tau
        b = top + V(math.cos(a) * r * .95, math.sin(a) * r * .95, 0)
        to_bone(crystal(f'BRK_tail_tip{tag}{k}', b, b + V(0, 0, .42), .14, DARK, sides=4, facet=.25), 'Fort')
    return top


keep = tower('K', (0, .55, 1.95), .55, 1.75, 6, 6)
tower('L', (.98, .2, 1.85), .36, 1.15, 6, 4)
tower('R', (-.98, .2, 1.85), .36, 1.15, 6, 4)
tower('B', (0, 1.45, 1.8), .38, 1.0, 6, 4)
to_bone(crystal('BRK_tail_tipKS', keep + V(0, 0, .05), keep + V(0, 0, 1.05), .22, DARK, sides=6, facet=.35), 'Fort')
to_bone(ico('BRK_tail_stub', keep + V(0, 0, .2), .3, CORE), 'Fort')
# Curtain walls between the towers, a gate arch and a few loose stones.
for (a, b) in (((.98, .2), (0, .55)), ((-.98, .2), (0, .55)), ((.98, .2), (0, 1.45)), ((-.98, .2), (0, 1.45))):
    ca, cb = Vector((*a, 2.3)), Vector((*b, 2.3)); mid = (ca + cb) / 2; d = cb - ca
    to_bone(block(f'wall{a}{b}', mid, d.length * .5, .12, .45, STONE, math.atan2(d.y, d.x)), 'Fort')
    for k in range(3):
        q = ca.lerp(cb, .25 + k * .25) + V(0, 0, .5)
        to_bone(block(f'cren{a}{b}{k}', q, .09, .12, .09, DARK, math.atan2(d.y, d.x)), 'Fort')
to_bone(block('gate', V(0, -.05, 2.2), .28, .1, .35, DARK), 'Fort')
to_bone(block('gatelamp', V(0, -.11, 2.35), .12, .06, .14, LAMP), 'Fort')
for k, (x, y) in enumerate(((.6, -.3), (-.55, -.35), (.4, 1.05), (-.5, 1.0))):
    to_bone(ico(f'rubble{k}', V(x, y, 2.0), .14 + .03 * k, MOSS if k % 2 else DARK), 'Fort')

# Carapace rim spikes: a row of short dark thorns around the shell edge.
for s in (1, -1):
    for k, (y, x) in enumerate(((-1.05, 1.15), (-.65, 1.55), (-.15, 1.75), (.4, 1.75), (.95, 1.5))):
        b = V(x * s, y, 1.72)
        to_bone(crystal(f'rim{s}{k}', b, b + V(.38 * s, .05 * k - .1, .12), .12, TIP, sides=4, flat=.5), 'Hips' if y > -.2 else 'Chest')

# Head: stalked eyes with lantern pupils, brow spikes on the front rim (breakable).
for s, n in ((1, 'L'), (-1, 'R')):
    to_bone(horn(f'stalk{n}', [V(.32 * s, -1.2, 1.85), V(.4 * s, -1.32, 2.3), V(.46 * s, -1.42, 2.62)], [.1, .08, .07], SHELL, 6), f'Eye.{n}')
    to_bone(ico(f'BRK_head_tip{n}e', V(.47 * s, -1.44, 2.72), .15, LAMP), f'Eye.{n}')
    for k in range(3):
        b = V((.35 + k * .32) * s, -1.42 + k * .12, 1.72 - k * .03)
        to_bone(crystal(f'BRK_head_tip{n}{k}', b, b + V(.12 * s, -.42, .18), .1, TIP, sides=4, flat=.5), 'Head')
to_bone(crystal('BRK_head_tipM', V(0, -1.45, 1.65), V(0, -1.95, 1.75), .14, TIP, sides=4, flat=.6), 'Head')
to_bone(ico('BRK_head_stub', V(0, -1.35, 1.6), .14, CORE), 'Head')

# Pincers: armoured segments, a heavy palm with a fixed finger and a moving finger,
# both lined with teeth. Fingers and teeth snap off; the palm core is left glowing.
for s, n in ((1, 'L'), (-1, 'R')):
    sh, el, wr, palm, tip, hinge, ftip, k = CLAW[n]
    to_bone(horn(f'armA{n}', [sh, sh.lerp(el, .5) + V(0, 0, .12), el], [.24, .3, .24], SHELL, 7), f'ArmA.{n}')
    to_bone(ico(f'elbow{n}', el, .25, SHELL), f'ArmA.{n}')
    to_bone(horn(f'armB{n}', [el, el.lerp(wr, .5) + V(.08 * s, 0, .08), wr], [.24, .32 * k, .33 * k], SHELL, 7), f'ArmB.{n}')
    dw = (wr - el).normalized(); to_bone(horn(f'wristRing{n}', [wr - dw * .08, wr + dw * .05], [.36 * k, .35 * k], TIP, 8), f'ArmB.{n}')
    # A tall, flat crab chela (deep top to bottom, narrow side to side) with a toothed crest.
    to_bone(loft(f'palm{n}', [(wr, .28 * k, .3 * k), (wr.lerp(palm, .3) + V(.02 * s, 0, .07), .38 * k, .58 * k), (wr.lerp(palm, .72) + V(.01 * s, 0, .05), .36 * k, .56 * k), (palm + V(0, 0, .02), .29 * k, .42 * k)], SHELL, 10), f'Claw.{n}')
    crest = [wr + V(.02 * s, -.1, .32 * k), wr.lerp(palm, .5) + V(.03 * s, 0, .55 * k), palm + V(0, .05, .4 * k)]
    to_bone(horn(f'crest{n}', crest, [.05 * k, .08 * k, .05 * k], TIP, 5), f'Claw.{n}')
    for j in range(4):
        b = crest[0].lerp(crest[2], .12 + j * .25) + V(0, 0, .06 * k + .05 * math.sin(j * 1.3) * k)
        to_bone(crystal(f'crestSpur{n}{j}', b, b + V(.03 * s, .08, .14 * k), .045 * k, TIP, sides=4), f'Claw.{n}')
    # Thick, curved fingers: red at the root, black at the hooked tip (one piece each, they snap off whole).
    fx = [palm + V(0, .02, .08), palm.lerp(tip, .45) + V(.04 * s, 0, .14), tip + V(0, .05, .06), tip + V(-.06 * s, -.22, .2)]
    fixed = [horn(f'BRK_arms_tip{n}F', [fx[0], fx[0].lerp(fx[1], .55)], [.32 * k, .26 * k], SHELL, 8), horn(f'fTip{n}', [fx[0].lerp(fx[1], .5), fx[1], fx[2], fx[3]], [.265 * k, .21 * k, .12 * k, 0], TIP, 8)]
    to_bone(kit.join(fixed, f'BRK_arms_tip{n}F'), f'Claw.{n}')
    mv = [hinge, hinge.lerp(ftip, .5) + V(0, 0, -.2), ftip + V(0, 0, -.06), ftip + V(-.04 * s, -.2, .18)]
    moving = [horn(f'BRK_arms_tip{n}M', [mv[0], mv[0].lerp(mv[1], .5)], [.25 * k, .2 * k], SHELL, 8), horn(f'mTip{n}', [mv[0].lerp(mv[1], .45), mv[1], mv[2], mv[3]], [.205 * k, .16 * k, .1 * k, 0], TIP, 8)]
    to_bone(kit.join(moving, f'BRK_arms_tip{n}M'), f'Pinch.{n}')
    for j in range(3):
        a = fx[1].lerp(fx[2], j * .4) + V(0, 0, -.16 * k)
        to_bone(crystal(f'BRK_arms_tip{n}t{j}', a, a + V(0, -.04, -.2 * k), .065 * k, TIP, sides=4), f'Claw.{n}')
        b = mv[0].lerp(mv[2], .3 + j * .22) + V(0, 0, .13 * k)
        to_bone(crystal(f'BRK_arms_tip{n}u{j}', b, b + V(0, -.04, .19 * k), .06 * k, TIP, sides=4), f'Pinch.{n}')
    to_bone(ico(f'BRK_arms_stub{n}', palm + V(0, -.1, 0), .2 * k, CORE), f'Claw.{n}')

# Legs: three tapering segments, banded joints, dark pointed tips.
for (i, n), (root, knee, foot, tip, dd) in LEGPTS.items():
    r0 = .28 - i * .015
    to_bone(horn(f'leg{i}a{n}', [root, root.lerp(knee, .5) + V(0, 0, .1), knee], [r0 * .95, r0 * 1.35, r0 * .9], SHELL, 7), f'Leg{i}A.{n}')
    to_bone(ico(f'knee{i}{n}', knee, r0 * .95, TIP), f'Leg{i}A.{n}')
    for k2 in range(3):   # a row of short spines along the top of each thigh
        q = root.lerp(knee, .3 + k2 * .22) + V(0, 0, r0 * 1.2)
        to_bone(crystal(f'legSpine{i}{n}{k2}', q, q + dd * .08 + V(0, 0, .2), .05, TIP, sides=4), f'Leg{i}A.{n}')
    to_bone(horn(f'leg{i}b{n}', [knee, knee.lerp(foot, .45) + dd * .12, foot], [r0 * .85, r0 * 1.0, r0 * .62], SHELL, 7), f'Leg{i}B.{n}')
    dk = (foot - knee).normalized(); to_bone(horn(f'legRing{i}{n}', [knee + dk * .04, knee + dk * .14], [r0 * .95, r0 * .9], TIP, 7), f'Leg{i}B.{n}')
    dt = (tip - foot).normalized(); to_bone(horn(f'legCuff{i}{n}', [foot - dt * .03, foot + dt * .08], [r0 * .68, r0 * .6], TIP, 7), f'Leg{i}C.{n}')
    to_bone(horn(f'leg{i}c{n}', [foot, foot.lerp(tip, .5) + dd * .05, tip], [r0 * .55, r0 * .38, .015], TIP, 6), f'Leg{i}C.{n}')

# Lofted and hand-built parts: point every face outward so one-sided shading stays lit.
for o in list(kit.state['col'].objects):
    if o.type == 'MESH' and o is not body:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()

# ---------------------------------------------------------------- animation
def leg_pose(p, i, n, lift=0., swing=0., spread=0., curl=0.):
    root, knee, foot, tip, dd = LEGPTS[(i, n)]
    hinge = dd.cross(Z).normalized()
    sgn = -1 if dd.x > 0 else 1
    p[f'Leg{i}A.{n}'] = [(hinge, lift + spread * .3), (Z, swing * sgn)]
    p[f'Leg{i}B.{n}'] = [(hinge, -lift * .6 - spread + curl)]
    p[f'Leg{i}C.{n}'] = [(hinge, -lift * .25 + curl * .6)]


def legs(p, fn):
    for i in (1, 2, 3):
        for n in 'LR': fn(p, i, n)


def claw(p, n, raise_=0., out=0., reach=0., open_=0., wrist=0.):
    """raise_ lifts the whole arm (+up), out swings it outward (+), reach straightens the
    elbow forward (+), open_ drops the moving finger (0..1), wrist bends the palm down (+)."""
    s = 1 if n == 'L' else -1
    p[f'ArmA.{n}'] = mirror([(X, -raise_), (Z, -out)], s)
    p[f'ArmB.{n}'] = mirror([(X, -reach * .6), (Z, reach * .35)], s)
    p[f'Claw.{n}'] = [(X, wrist)]
    p[f'Pinch.{n}'] = [(X, 38 * open_)]


def base():
    p = {}
    legs(p, lambda p, i, n: leg_pose(p, i, n))
    for n in 'LR': claw(p, n, 8, 0, 0, .1)
    return p


def eyes(p, k=0., look=0.):
    p['Eye.L'] = [(X, -k), (Z, look)]; p['Eye.R'] = [(X, -k), (Z, look)]


def idle(t):
    ph = t * math.tau; br = S(ph); p = base()
    for n, s in (('L', 0), ('R', 1.4)): claw(p, n, 10 + 4 * S(ph + s), 2 * S(ph * .5 + s), 0, .12 + .1 * max(0, S(ph * 2 + s)))
    eyes(p, 4 * S(ph * 2), 8 * S(ph))
    p['Fort'] = [(Y, br * .6)]
    p['root'] = (0, 0, br * .03)
    return p


def gait(speed, amp, lift):
    def f(t):
        ph = t * math.tau; p = base()
        for i in (1, 2, 3):
            for n in 'LR':
                off = 0 if (i % 2 == 1) == (n == 'L') else math.pi
                a = ph * 2 + off
                leg_pose(p, i, n, lift=max(0., S(a)) * lift, swing=C(a) * amp)
        for n, o in (('L', 0), ('R', math.pi)): claw(p, n, 18 + 4 * S(ph * 2 + o), 4, -5, .1)
        eyes(p, 6 * speed)
        p['Hips'] = [(Y, S(ph * 2) * 2.5 * speed)]; p['Fort'] = [(Y, -S(ph * 2) * 1.5 * speed)]
        p['root'] = (0, 0, abs(S(ph * 2)) * .06 * speed)
        return p
    return f


W_BITE = phases(.55, .22, .75)
def swipe(t):
    """Pincer jab: the big left claw draws back open, then shoots forward and snaps shut."""
    a0, a1 = W_BITE; k = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .06)); hit = seg(t, a0, a0 + .06) * (1 - seg(t, a1 + .15, 1))
    shut = seg(t, a0 + .03, a0 + .09)
    p = base()
    claw(p, 'L', 25 * k + 5 * hit, 10 * k, -25 * k + 35 * hit, k * 1.0 + hit * (1 - shut) + .1, -10 * k + 10 * hit)
    claw(p, 'R', 15 + 6 * k, -4 * k, 0, .2)
    p['Hips'] = [(Z, -10 * k + 14 * hit)]; p['Chest'] = [(X, 4 * hit)]
    eyes(p, -6 * k)
    p['root'] = (0, .25 * k - .55 * hit, 0)
    return p


W_STOMP = phases(.9, .15, .95)
def smash(t):
    """Double hammer: both pincers rise high overhead, then crash down together."""
    a0, a1 = W_STOMP; up = seg(t, 0, a0) * (1 - seg(t, a0, a0 + .05)); hit = seg(t, a0, a0 + .05) * (1 - seg(t, a1 + .15, 1))
    p = base()
    for n in 'LR': claw(p, n, 75 * up - 25 * hit, -6 * up, 10 * up + 20 * hit, .5 * up, -20 * up + 25 * hit)
    p['Hips'] = [(X, -8 * up + 6 * hit)]
    legs(p, lambda p, i, n: leg_pose(p, i, n, spread=-6 * up + 10 * hit))
    eyes(p, 10 * up - 10 * hit)
    p['root'] = (0, .15 * up, .2 * up - .3 * hit)
    return p


W_SWEEP = phases(.8, .55, .9)
def spin(t):
    """Claw sweep: pincers fling wide and the body wheels round (the game turns the root)."""
    a0, a1 = W_SWEEP; k = seg(t, 0, a0) * (1 - seg(t, a1, 1)); w = seg(t, a0, a1)
    p = base()
    for n in 'LR': claw(p, n, 12, 55 * k, 25 * k, .6 * k, 0)
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=max(0., S(t * 8 * math.tau + i + (n == 'L') * 3)) * 18 * w * (1 - seg(t, a1, 1))))
    p['Hips'] = [(Z, 8 * k - 16 * w * k)]
    p['root'] = (0, 0, -.1 * k)
    return p


W_SHELL = phases(.4, 2.6, .7)
def shell(t):
    """Hunker into the fortress: legs tuck, pincers fold over the face; then burst out in a spin."""
    a0, a1 = W_SHELL; cnt = (2.6 - .6 + .4) / 3.7
    hide = seg(t, 0, a0) * (1 - seg(t, cnt, cnt + .04)); burst = seg(t, cnt, cnt + .05) * (1 - seg(t, a1 + .05, 1))
    tremble = S(t * 70) * hide * .8
    p = base()
    for n in 'LR': claw(p, n, 30 * hide + 10 * burst, -38 * hide + 60 * burst, -40 * hide + 20 * burst, .1 + .7 * burst, 35 * hide)
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=-8 * hide, curl=40 * hide, spread=-10 * burst))
    eyes(p, 70 * hide)
    p['Fort'] = [(Y, tremble)]
    p['root'] = (0, 0, -.55 * hide - .1 * burst)
    return p


W_MORTAR = phases(.8, 1.0, .9)
def mortar(t):
    """Brace and fire: the crab rocks back so the towers face up, then recoils as five shells launch."""
    a0, a1 = W_MORTAR; aim = seg(t, 0, a0) * (1 - seg(t, a1, 1)); fire = seg(t, a0, a0 + .04) * (1 - seg(t, a0 + .04, a0 + .3))
    kick = sum(max(0., 1 - abs(t - (a0 + j * (a1 - a0) / 5)) * 30) for j in range(5))
    p = base()
    p['Hips'] = [(X, -12 * aim + 4 * kick)]; p['Fort'] = [(X, -6 * aim + 8 * kick)]
    for n in 'LR': claw(p, n, -15 * aim, 25 * aim, 30 * aim, .05, 30 * aim)
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=(-12 if i == 3 else 8) * aim, spread=8 * aim))
    eyes(p, -20 * aim)
    p['root'] = (0, .1 * aim, -.15 * aim - .12 * fire)
    return p


W_SCUTTLE = phases(.5, 1.0, .8)
def scuttle(t):
    """Sideways rush: claws spread like a ram, the legs blur and the body leans into the run."""
    a0, a1 = W_SCUTTLE; w = seg(t, 0, a0); run = seg(t, a0 * .8, a0) * (1 - seg(t, a1, a1 + .1)); ph = t * 16 * math.tau
    p = base()
    for i in (1, 2, 3):
        for n in 'LR':
            off = 0 if (i % 2 == 1) == (n == 'L') else math.pi
            a = ph + off
            leg_pose(p, i, n, lift=max(0., S(a)) * 28 * run, swing=C(a) * 8 * run, spread=C(a) * 10 * run - 6 * w * (1 - run))
    for n in 'LR': claw(p, n, 10 + 8 * run, 30 * run, 15 * run, .5 * run, 10 * run)
    eyes(p, 25 * run)
    p['Fort'] = [(Y, S(ph) * 2 * run)]
    p['root'] = (0, 0, -.15 * w + abs(S(ph)) * .08 * run)
    return p


def roar(t):
    k = seg(t, 0, .2) * (1 - seg(t, .82, 1)); sh = S(t * 60) * k
    p = base()
    for n in 'LR': claw(p, n, 60 * k, 35 * k, 20 * k, 1.0 * k + .1, -15 * k + sh * 6)
    p['Hips'] = [(X, -12 * k)]; eyes(p, 18 * k, sh * 6)
    legs(p, lambda p, i, n: leg_pose(p, i, n, spread=8 * k))
    p['Fort'] = [(Y, sh * 1.5)]
    p['root'] = (0, .1 * k, .25 * k)
    return p


def flinch(t):
    k = seg(t, 0, .15) * (1 - seg(t, .35, 1))
    p = base()
    for n in 'LR': claw(p, n, 30 * k, -15 * k, -15 * k, .5 * k, 20 * k)
    p['Hips'] = [(X, -10 * k), (Y, 6 * k)]; eyes(p, 40 * k)
    p['root'] = (0, .3 * k, .1 * k)
    return p


def topple(t):
    """Tipped onto its side: legs kick at the air, then it rights itself."""
    fall = seg(t, 0, .15); up = seg(t, .8, .97); k = fall * (1 - up); th = t * 26 * math.tau
    kick = k * (1 - seg(t, .6, .75))
    p = base()
    p['Hips'] = [(Y, 72 * k)]
    # The legs underneath (left side, after the roll) fold up against the shell so it lies on the ground.
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=95 * k + S(th + i * 1.7) * 6 * kick, curl=70 * k) if n == 'L' else
         leg_pose(p, i, n, lift=20 * k + S(th + i * 1.7) * 25 * kick, curl=20 * k))
    for n in 'LR': claw(p, n, 20 * k + S(th + (n == 'L')) * 15 * kick, 20 * k, 0, .8 * kick)
    eyes(p, 50 * k)
    p['root'] = (0, 0, -.25 * k)
    return p


def dead(t):
    fall = seg(t, 0, .45)
    p = base()
    p['Hips'] = [(Y, 12 * fall), (X, 6 * fall)]
    legs(p, lambda p, i, n: leg_pose(p, i, n, lift=-6 * fall, curl=55 * fall))
    for n in 'LR': claw(p, n, 5 * fall, 40 * fall, 15 * fall, .6 * fall)  # pincers splay flat beside it
    eyes(p, 75 * fall)
    p['root'] = (0, 0, -.55 * fall)
    return p


ACTIONS = [('idle', 2.4, idle), ('walk', 1.3, gait(.6, 14, 18)), ('run', .8, gait(1., 18, 24)),
           ('swipe', 1.52, swipe), ('smash', 2.0, smash), ('spin', 2.25, spin), ('shell', 3.7, shell), ('mortar', 2.7, mortar),
           ('scuttle', 2.3, scuttle), ('roar', 1.75, roar), ('flinch', .95, flinch), ('topple', 4.6, topple), ('dead', 3.0, dead)]
for name, length, fn in ACTIONS: kit.key_action(name, length, fn)
kit.export(OUT, PREVIEW, 'crab.blend')
