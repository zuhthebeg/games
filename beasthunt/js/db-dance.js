import { WTYPES } from './data.js?v=20270101bh411';
import * as THREE from 'three';
import { PoseScratch, twoBone, aimTool, twist, crouch } from './limb-ik.js?v=20270101bh411';
// Dual-blade choreography (2026-12-13). The Mixamo source is a one-hand sword
// set, so the off hand used to hang still. This view-only layer drives BOTH
// arms with IK along authored blade paths: each light step and the whirlwind
// get their own slash plane, torso twist and follow-through, and idle/walk
// hold a ready stance. Sim timing (h0/h1/dur) maps onto each path, so hit
// frames line up with the blade crossing the front. No sim or wire state.
//
// Character frame: +Z forward, +X the hunter's LEFT, +Y up. Positions are
// metres from the chest (Spine2), directions are where the blade points.
const SW = .35, SA = .65; // path u at h0 and h1
const K = (u, p, d, e) => ({ u, p: new THREE.Vector3(...p), d: new THREE.Vector3(...d).normalize(), e: e && new THREE.Vector3(...e).normalize() });
const GUARD_R = [-.26, -.30, .26], GUARD_L = [.26, -.32, .22];
const RD = [-.15, .25, 1], LD = [.15, .25, 1];
// h: right hand cuts right-to-left across the front, left hand guards.
const H_R = [K(0, GUARD_R, RD), K(.30, [-.46, -.04, -.08], [-.75, .15, -.6]), K(.42, [-.36, -.10, .38], [-.55, -.05, .85]), K(.52, [-.02, -.13, .52], [0, -.08, 1]), K(.62, [.32, -.15, .36], [.8, -.12, .55]), K(.74, [.40, -.16, .08], [.95, -.18, -.2]), K(1, GUARD_R, RD)];
const H_L = [K(0, GUARD_L, LD), K(.30, [.24, -.28, .30], [.25, .55, .8]), K(.55, [.30, -.30, .02], [.35, .2, -.9]), K(1, GUARD_L, LD)];
const mirror = keys => keys.map(k => ({ u: k.u, p: new THREE.Vector3(-k.p.x, k.p.y, k.p.z), d: new THREE.Vector3(-k.d.x, k.d.y, k.d.z), e: k.e && new THREE.Vector3(-k.e.x, k.e.y, k.e.z) }));
// h3: both blades rise from low and cross outward (an X cut).
const X_R = [K(0, GUARD_R, RD), K(.30, [.12, -.48, .30], [.45, -.7, .55]), K(.45, [-.10, -.22, .48], [-.2, .35, .95]), K(.56, [-.34, .10, .38], [-.55, .75, .4]), K(.70, [-.46, .26, .10], [-.7, .7, -.15]), K(1, GUARD_R, RD)];
// v: both blades over the head, then a double chop down the middle.
const V_R = [K(0, GUARD_R, RD), K(.33, [-.20, .42, -.02], [-.12, .45, -.9]), K(.46, [-.16, .14, .50], [-.05, .55, .85]), K(.56, [-.14, -.30, .52], [-.05, -.45, .9]), K(.68, [-.20, -.55, .36], [-.12, -.85, .5]), K(1, GUARD_R, RD)];
// spin: arms out like blades of a fan, edges leading the turn.
const S_R = [K(0, GUARD_R, RD), K(.14, [-.40, -.16, .30], [-.75, -.1, .65]), K(.30, [-.50, -.05, .10], [-.95, -.05, -.3], [0, 0, 1]), K(.70, [-.52, .02, .12], [-.95, .05, -.3], [0, 0, 1]), K(1, GUARD_R, RD)];
// dbLow (#87): the B after the second cut (node 4) used to be the same upright fan spin as the
// finisher. It is now a low whirl: the hunter sinks and leans in, both blades held out flat at
// knee height, so the shorter spin reads apart from the tall six-hit finish.
const LS_R = [K(0, GUARD_R, RD), K(.18, [-.38, -.34, .30], [-.7, -.35, .6]), K(.32, [-.56, -.42, .06], [-.95, -.28, -.1], [0, 0, 1]), K(.68, [-.56, -.40, .06], [-.95, -.25, -.1], [0, 0, 1]), K(1, GUARD_R, RD)];
const RETURN_R = [K(0, GUARD_R, RD), K(.3,[.33,-.03,.27],[.82,.23,-.52]), K(.5,[0,-.09,.56],[0,.09,1]), K(.72,[-.5,-.21,.11],[-.99,-.09,0]), K(1,GUARD_R,RD)];
const DRAW_R = [K(0,[.16,-.31,.23],[.29,-.14,-1]),K(.19,[.05,-.28,.38],[.56,-.2,-.77]),K(.35,[-.08,-.09,.56],[.21,.05,1]),K(.62,[-.48,.08,.18],[-1,.26,.04]),K(.79,[-.46,-.01,.12],[-.96,.18,-.2]),K(1,GUARD_R,RD)];
// The longer cut starts loaded on the left hip. SW is first contact,
// not the peak of the follow-through: stay low through the step.
const IAI_R=[
 K(0,[.16,-.31,.23],[.29,-.14,-1]),
 K(.09,[.13,-.30,.29],[.94,-.19,-.57]),
 K(.18,[.19,-.24,.40],[1,-.07,.12]),
 K(.27,[.13,-.17,.53],[.68,.02,.74]),
 K(.35,[-.06,-.06,.62],[0,.13,1]),
 K(.49,[-.42,.10,.42],[-.83,.29,.53]),
 K(.65,[-.59,.21,.01],[-.96,.31,-.36]),
 K(.76,[-.52,.23,-.06],[-.84,.26,-.54]),
 K(.87,[-.46,.07,.06],[-.93,.12,.32]),K(1,GUARD_R,RD)
];
// Katana B finish (round 2026-12-21): after the third chop the finish rose from the same
// overhead chop again. Now it whips up from low on the left hip, diagonally across the
// front to high on the right (a rising kesa cut), then flicks the blade down and out to the
// right (chiburi) before settling back into the ready stance.
const KF_R = [
 K(0, GUARD_R, RD),
 K(.28, [.20, -.50, .30], [.55, -.70, -.45]),
 K(.40, [.06, -.30, .50], [.05, .35, .95]),
 K(.52, [-.26, .08, .48], [-.45, .75, .5]),
 K(.66, [-.44, .34, .14], [-.5, .85, -.2]),
 K(.80, [-.42, -.14, .34], [-.62, -.7, .35]),
 K(.90, [-.36, -.22, .30], [-.45, -.5, .75]),
 K(1, GUARD_R, RD)
];
// Dual-blade quick B (node 3, round #54): it used to replay light 1's sideways cut. Now both
// blades draw back to the hips, then drive straight forward together at chest height, tips
// closing in, and snap back to guard: a lunging double thrust.
const DBT_R = [
 K(0, GUARD_R, RD),
 K(.26, [-.22, -.34, -.06], [-.05, -.12, 1]),
 K(.40, [-.07, -.06, .58], [.1, .04, 1]),
 K(.58, [-.06, -.07, .62], [.1, .02, 1]),
 K(.78, [-.22, -.22, .30], [-.1, .15, 1]),
 K(1, GUARD_R, RD)
];
// Katana third cut (round #102): light 3 used the dual blades' straight overhead chop with one
// blade. Now it is a diagonal falling cut (kesa-giri): the blade lifts high over the right
// shoulder, the body turns and the cut runs down across the front to the lower left before it
// comes back to guard. Same timing and hit; the B finish keeps its own rising cut.
const KTV_R = [
 K(0, GUARD_R, RD),
 K(.33, [-.34, .44, -.04], [-.35, .5, -.8]),
 K(.46, [-.20, .18, .48], [-.25, .6, .75]),
 K(.56, [.06, -.20, .52], [.35, -.45, .82]),
 K(.68, [.30, -.48, .32], [.55, -.75, .35]),
 K(.85, [.10, -.30, .30], [.1, -.4, .9]),
 K(1, GUARD_R, RD)
];
// Katana B branches (round #55): after the first cut B (node 3) and after the second (node 4)
// used to replay light 2 and light 1. Now node 3 is a straight thrust (tsuki): the blade
// chambers at the right hip, point first, then drives out at chest height on a deep step.
// Node 4 is a wide sweep: wound far back to the right, a flat cut that turns the whole body
// through the front and out to the far left before it settles.
// Dual-blade B again after the double thrust (round #97): node 3 links to itself, so mashing B
// replayed the same thrust. Every other node-3 blow is now a double rising cut: both blades drop
// low to the hips, then cut up through the front and open out over the shoulders, back to guard.
const DBR_R = [
 K(0, GUARD_R, RD),
 K(.26, [-.20, -.50, .20], [-.2, -.85, .45]),
 K(.40, [-.10, -.22, .52], [-.1, .35, .93]),
 K(.52, [-.26, .14, .46], [-.45, .75, .45]),
 K(.66, [-.36, .30, .20], [-.45, .85, -.2]),
 K(.84, [-.30, -.10, .32], [-.3, -.2, .95]),
 K(1, GUARD_R, RD)
];
const KTT_R = [
 K(0, GUARD_R, RD),
 K(.26, [-.20, -.22, .00], [-.02, .18, 1]),
 K(.40, [-.03, -.05, .68], [.04, .02, 1]),
 K(.58, [-.03, -.06, .70], [.04, .0, 1]),
 K(.80, [-.24, -.16, .30], [-.1, .2, 1]),
 K(1, GUARD_R, RD)
];
const KTS_R = [
 K(0, GUARD_R, RD),
 K(.30, [-.56, -.04, -.14], [-.6, .1, -.8]),
 K(.48, [-.02, -.09, .62], [0, -.05, 1]),
 K(.66, [.58, -.10, .10], [.9, -.1, -.4]),
 K(.82, [.44, -.06, -.10], [.7, 0, -.7]),
 K(1, GUARD_R, RD)
];
// Dual-blade dodge counter (round #61). The counter used to replay the B whirlwind: two full
// turns on the spot while the sim carried the hunter 6 m. Now it is a dash: the hunter faces
// the run with both blades swept back low, the right and left blades take turns cutting across
// the front as they pass the beast, and a last crossing X cut closes it before the guard.
const RB = [-.30, -.50, .0], RBD = [-.3, -.45, -.85];
const RUSH_R = [
 K(0, GUARD_R, RD),
 K(.22, RB, RBD),
 K(.34, [-.46, -.08, .24], [-.8, .05, .6]), K(.40, [.20, -.14, .46], [.6, -.1, .8]), K(.46, RB, RBD),
 K(.50, [-.46, -.06, .26], [-.8, .05, .6]), K(.56, [.20, -.12, .46], [.6, -.1, .8]),
 K(.61, [-.40, .16, .20], [-.5, .6, .6]), K(.68, [.18, -.40, .42], [.4, -.7, .6]),
 K(.82, [-.30, -.40, .20], [-.3, -.2, .9]),
 K(1, GUARD_R, RD)
];
// The left blade answers each right cut a beat later, and meets it in the X.
const RUSH_L = mirror(RUSH_R.map(k => ({ ...k, u: k.u > .3 && k.u < .6 ? Math.min(.6, k.u + .055) : k.u })));
export const RUSH = Object.freeze({ lean: .34, drop: .16 });
const MOVES = {
  iai:{R:IAI_R,L:H_L,yaw:[[0,.94],[.12,1.01],[.36,-.09],[.64,-1.15],[.77,-1.1],[1,0]],
    pitch:[[0,.64],[.22,.68],[.41,.49],[.67,.15],[1,0]],drop:[[0,.36],[.20,.38],[.38,.29],[.68,.055],[.78,.04],[1,0]]},
  ktFinish:{R:KF_R,L:H_L,yaw:[[0,0],[.28,.5],[.42,.1],[.58,-.45],[.7,-.62],[.84,-.3],[1,0]],pitch:[[0,0],[.28,.36],[.44,.12],[.62,-.14],[.8,.12],[1,0]],drop:[[0,0],[.28,.2],[.45,.1],[.66,0],[.82,.06],[1,0]]},
  ktThrust:{R:KTT_R,L:H_L,yaw:[[0,0],[.26,.38],[.42,-.08],[.7,-.04],[1,0]],pitch:[[0,0],[.26,-.08],[.42,.24],[.62,.2],[1,0]],drop:[[0,0],[.26,.06],[.42,.12],[.7,.07],[1,0]]},
  ktKesa:{R:KTV_R,L:H_L,yaw:[[0,0],[.33,-.45],[.5,0],[.68,.42],[.85,.25],[1,0]],pitch:[[0,0],[.33,-.28],[.56,.42],[.8,.3],[1,0]],drop:[[0,0],[.33,0],[.6,.2],[.85,.14],[1,0]]},
  ktSweep:{R:KTS_R,L:H_L,yaw:[[0,0],[.3,-1.05],[.5,.15],[.68,1.0],[.85,.7],[1,0]],pitch:[[0,0],[.5,.1],[1,0]],drop:[[0,0],[.3,.12],[.5,.18],[.75,.1],[1,0]]},
  returnCut:{R:RETURN_R,L:H_L,yaw:[[0,0],[.3,.51],[.7,-.63],[1,0]],pitch:[[0,0],[.5,.14],[1,0]]},
  draw:{R:DRAW_R,L:H_L,yaw:[[0,.72],[.15,.8],[.37,-.12],[.66,-.87],[1,0]],pitch:[[0,.54],[.38,.35],[.65,.19],[1,0]],drop:[[0,.28],[.4,.19],[.7,.1],[1,0]]},
  h: { R: H_R, L: H_L, yaw: [[0, 0], [.30, -.55], [.55, .45], [.75, .35], [1, 0]], pitch: [[0, 0], [.5, .12], [1, 0]] },
  h2: { R: mirror(H_L), L: mirror(H_R), yaw: [[0, 0], [.30, .55], [.55, -.45], [.75, -.35], [1, 0]], pitch: [[0, 0], [.5, .12], [1, 0]] },
  h3: { R: X_R, L: mirror(X_R), yaw: [[0, 0], [1, 0]], pitch: [[0, 0], [.30, .30], [.6, -.18], [1, 0]], drop: [[0, 0], [.30, .14], [.6, 0], [1, 0]] },
  v: { R: V_R, L: mirror(V_R), yaw: [[0, 0], [1, 0]], pitch: [[0, 0], [.33, -.28], [.56, .42], [.8, .30], [1, 0]], drop: [[0, 0], [.33, 0], [.6, .2], [.85, .14], [1, 0]] },
  dbRise: { R: DBR_R, L: mirror(DBR_R), yaw: [[0, 0], [1, 0]], pitch: [[0, 0], [.26, .3], [.44, .02], [.62, -.18], [.8, .05], [1, 0]], drop: [[0, 0], [.26, .14], [.45, .06], [.7, 0], [1, 0]] },
  dbThrust: { R: DBT_R, L: mirror(DBT_R), yaw: [[0, 0], [1, 0]], pitch: [[0, 0], [.26, -.12], [.42, .24], [.62, .2], [1, 0]], drop: [[0, 0], [.26, .12], [.45, .16], [.7, .08], [1, 0]] },
  dbRush: { R: RUSH_R, L: RUSH_L, yaw: [[0, 0], [.36, -.22], [.42, .2], [.52, -.22], [.58, .2], [.64, -.15], [.72, .12], [1, 0]], pitch: [[0, 0], [.2, RUSH.lean], [.6, RUSH.lean], [.72, .2], [1, 0]], drop: [[0, 0], [.2, RUSH.drop], [.6, RUSH.drop], [.75, .08], [1, 0]] },
  dbLow: { R: LS_R, L: mirror(LS_R), yaw: [[0, 0], [1, 0]], pitch: [[0, 0], [.3, .32], [.7, .3], [1, 0]], drop: [[0, 0], [.3, .24], [.7, .24], [1, 0]] },
  spin: { R: S_R, L: mirror(S_R), yaw: [[0, 0], [1, 0]], pitch: [[0, 0], [.3, .1], [.7, .1], [1, 0]], drop: [[0, 0], [.3, .1], [.7, .1], [1, 0]] },
};
// Katana footwork (round 2026-12-21): the cuts used to swing from planted, square feet while
// the lunge slid the whole body. Now the sword-side (right) foot steps in through contact,
// the hips follow it forward and settle a little, and both come back by the end of recovery.
// Curves are path u -> metres (u .35 = first contact, .65 = end of the hit window).
export const KT_STEP = {
  h: { step: [[0, 0], [.25, .06], [.42, .3], [.66, .32], [.88, .1], [1, 0]], fwd: [[0, 0], [.3, .02], [.45, .17], [.66, .18], [.9, .04], [1, 0]], drop: [[0, 0], [.42, .07], [.7, .05], [1, 0]] },
  ktThrust: { step: [[0, 0], [.24, .04], [.42, .46], [.66, .48], [.9, .12], [1, 0]], fwd: [[0, 0], [.28, .01], [.45, .26], [.66, .28], [.9, .06], [1, 0]], drop: [[0, 0], [.45, .06], [.7, .05], [1, 0]] },
  ktKesa: { step: [[0, 0], [.3, .08], [.5, .42], [.72, .44], [.9, .14], [1, 0]], fwd: [[0, 0], [.33, -.04], [.52, .24], [.74, .25], [.92, .05], [1, 0]], drop: [[0, 0], [1, 0]] },
  ktSweep: { step: [[0, 0], [.3, .06], [.5, .3], [.72, .32], [.9, .1], [1, 0]], fwd: [[0, 0], [.32, .02], [.5, .16], [.72, .17], [.92, .04], [1, 0]], drop: [[0, 0], [.5, .08], [.75, .06], [1, 0]] },
  returnCut: { step: [[0, 0], [.25, .05], [.45, .24], [.68, .26], [.9, .08], [1, 0]], fwd: [[0, 0], [.3, .02], [.48, .13], [.68, .14], [.92, .03], [1, 0]], drop: [[0, 0], [.45, .05], [.72, .04], [1, 0]] },
  v: { step: [[0, 0], [.3, .08], [.5, .42], [.72, .44], [.9, .14], [1, 0]], fwd: [[0, 0], [.33, -.04], [.52, .24], [.74, .25], [.92, .05], [1, 0]], drop: [[0, 0], [1, 0]] },
  ktFinish: { step: [[0, 0], [.28, .1], [.45, .4], [.68, .42], [.88, .14], [1, 0]], fwd: [[0, 0], [.3, .03], [.47, .2], [.68, .22], [.9, .05], [1, 0]], drop: [[0, 0], [1, 0]] },
  // iai (#90): a full draw now drives in deep and stays low through the cut (zanshin); a tap
  // draw (IAI_LOW, mixed in by p.frac) is a short step that is back on its feet quickly.
  iai: { step: [[0, .06], [.2, .1], [.36, .62], [.7, .64], [.9, .2], [1, 0]], fwd: [[0, 0], [.2, .02], [.38, .38], [.7, .4], [.92, .08], [1, 0]], drop: [[0, 0], [.3, .06], [.4, .13], [.72, .12], [.9, .04], [1, 0]] },
  // draw (#90): the parry riposte steps in with the return cut instead of swinging from planted feet.
  draw: { step: [[0, .04], [.25, .08], [.42, .34], [.66, .36], [.88, .1], [1, 0]], fwd: [[0, 0], [.28, .02], [.44, .18], [.66, .2], [.9, .04], [1, 0]], drop: [[0, 0], [.42, .05], [.7, .04], [1, 0]] },
};
// Dual blades footwork (round 2026-12-21): the same idea for the twin blades, but the foot
// follows the blade that cuts: a right-hand cut steps in with the right foot, the mirrored
// left-hand cut with the left, the double chop and the X cut drive in on the right. The whirl
// and the flurry turn on the spot and keep their feet.
export const DB_STEP = {
  h: { foot: 'R', step: [[0, 0], [.25, .05], [.42, .24], [.66, .26], [.88, .08], [1, 0]], fwd: [[0, 0], [.3, .02], [.45, .13], [.66, .14], [.9, .03], [1, 0]], drop: [[0, 0], [.42, .05], [.7, .04], [1, 0]] },
  h2: { foot: 'L', step: [[0, 0], [.25, .05], [.42, .24], [.66, .26], [.88, .08], [1, 0]], fwd: [[0, 0], [.3, .02], [.45, .13], [.66, .14], [.9, .03], [1, 0]], drop: [[0, 0], [.42, .05], [.7, .04], [1, 0]] },
  v: { foot: 'R', step: [[0, 0], [.3, .06], [.5, .34], [.72, .36], [.9, .1], [1, 0]], fwd: [[0, 0], [.33, -.03], [.52, .19], [.74, .2], [.92, .04], [1, 0]], drop: [[0, 0], [1, 0]] },
  dbRise: { foot: 'R', step: [[0, 0], [.26, .06], [.44, .3], [.66, .32], [.9, .1], [1, 0]], fwd: [[0, 0], [.3, .02], [.46, .16], [.66, .17], [.9, .04], [1, 0]], drop: [[0, 0], [.46, .06], [.7, .04], [1, 0]] },
  dbThrust: { foot: 'R', step: [[0, 0], [.24, .03], [.42, .36], [.66, .38], [.9, .1], [1, 0]], fwd: [[0, 0], [.28, .01], [.45, .22], [.66, .24], [.9, .05], [1, 0]], drop: [[0, 0], [.45, .06], [.7, .05], [1, 0]] },
  h3: { foot: 'R', step: [[0, 0], [.28, .08], [.46, .32], [.68, .34], [.9, .1], [1, 0]], fwd: [[0, 0], [.3, .03], [.48, .17], [.68, .18], [.9, .04], [1, 0]], drop: [[0, 0], [1, 0]] },
};
export const dbStep = (name, u) => { const S = DB_STEP[name]; return S ? { foot: S.foot, step: curve(S.step, u), fwd: curve(S.fwd, u), drop: curve(S.drop, u) } : null; };
export const IAI_LOW = Object.freeze({ step: [[0, .04], [.2, .06], [.36, .28], [.6, .3], [.82, .08], [1, 0]], fwd: [[0, 0], [.38, .14], [.6, .15], [.85, .03], [1, 0]], drop: [[0, 0], [1, 0]] });
// frac: how far the draw was charged (only the iai uses it; leave it out for a full draw).
export const ktStep = (name, u, frac = 1) => { const S = KT_STEP[name]; if (!S) return null;
  const k = name === 'iai' ? Math.max(0, Math.min(1, Number.isFinite(frac) ? frac : 1)) : 1, L = IAI_LOW, mix = (a, b) => k >= 1 ? curve(b, u) : curve(a, u) * (1 - k) + curve(b, u) * k;
  return name === 'iai' ? { step: mix(L.step, S.step), fwd: mix(L.fwd, S.fwd), drop: mix(L.drop, S.drop) } : { step: curve(S.step, u), fwd: curve(S.fwd, u), drop: curve(S.drop, u) }; };
// Right foot forward by `step`, hips forward by `fwd` and down by `drop`; the left foot stays put.
function stepIn(n, st, fwdW, w) {
  const hips = n.Hips; if (!hips || !n.LeftFoot || !n.RightFoot) return;
  hips.updateWorldMatrix(true, true);
  const feet = ['Left', 'Right'].map(S => ({ S, p: n[S + 'Foot'].getWorldPosition(new THREE.Vector3()), q: n[S + 'Foot'].getWorldQuaternion(new THREE.Quaternion()) }));
  feet[st.foot === 'L' ? 0 : 1].p.addScaledVector(fwdW, st.step * w);
  const hw = hips.getWorldPosition(new THREE.Vector3()), want = hw.clone().addScaledVector(fwdW, st.fwd * w); want.y -= st.drop * w;
  hips.position.add(hips.parent.worldToLocal(want.clone()).sub(hips.parent.worldToLocal(hw.clone()))); hips.updateWorldMatrix(false, true);
  for (const f of feet) {
    const up = n[f.S + 'UpLeg'], lo = n[f.S + 'Leg'], ft = n[f.S + 'Foot'];
    const side = up.getWorldPosition(new THREE.Vector3()).sub(hw).setY(0).normalize();
    twoBone(up, lo, ft, f.p, fwdW.clone().addScaledVector(side, .35).addScaledVector(UP, .1));
    ft.updateWorldMatrix(true, false);
    const pq = ft.parent.getWorldQuaternion(new THREE.Quaternion()); ft.quaternion.copy(pq.invert().multiply(f.q)); ft.updateWorldMatrix(false, true);
  }
}
// Ready stance (idle) and a low swept-back carry (moving).
const STANCE = { R: [-.28, -.36, .24], Rd: [-.25, .35, 1], L: [.27, -.40, .16], Ld: [.35, .1, 1] };
const RUN = { R: [-.30, -.52, .02], Rd: [-.3, -.4, -.85], L: [.30, -.52, .02], Ld: [.3, -.4, -.85] };
// Every move starts and lands exactly on the ready stance, so attack -> idle
// never pops (the landing weight also hands over to the stance weight).
for (const m of Object.values(MOVES)) for (const S of ['R', 'L']) for (const k of [m[S][0], m[S][m[S].length - 1]]) { if(m===MOVES.iai && S==='R' && !k.u)continue; k.p.set(...STANCE[S]); k.d.set(...STANCE[S + 'd']).normalize(); k.e = null; }

const cr = (a, b, c, d, t) => { const t2 = t * t, t3 = t2 * t; return .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); };
function sample(keys, u, out) {
  let i = 0; while (i < keys.length - 2 && u > keys[i + 1].u) i++;
  const k1 = keys[i], k2 = keys[i + 1], k0 = keys[Math.max(0, i - 1)], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t = THREE.MathUtils.clamp((u - k1.u) / Math.max(1e-6, k2.u - k1.u), 0, 1);
  for (const ax of ['x', 'y', 'z']) { out.p[ax] = cr(k0.p[ax], k1.p[ax], k2.p[ax], k3.p[ax], t); out.d[ax] = cr(k0.d[ax], k1.d[ax], k2.d[ax], k3.d[ax], t); }
  out.d.normalize(); out.e = k1.e && k2.e ? out.e0.lerpVectors(k1.e, k2.e, t).normalize() : null;
  return out;
}
function curve(pairs, u) {
  let i = 0; while (i < pairs.length - 2 && u > pairs[i + 1][0]) i++;
  const [u0, a] = pairs[i], [u1, b] = pairs[i + 1], t = THREE.MathUtils.clamp((u - u0) / Math.max(1e-6, u1 - u0), 0, 1), s = t * t * (3 - 2 * t);
  return a + (b - a) * s;
}
// Sim action time -> path u: windup, contact window and recovery each get a band.
// Bridge time for a chained blow: a good part of its wind-up, always done well before it lands.
export const DB_CHAIN = Object.freeze({ min: .07, max: .16, frac: .55 });
export const chainBlendT = (a) => Math.max(DB_CHAIN.min, Math.min(DB_CHAIN.max, (a?.h0 || 0) * DB_CHAIN.frac));
export function dbPathU(p) {
  const a = p.cur; if (!a) return 0;
  const t = Math.max(0, Math.min(a.dur, p.t || 0));
  if(a.riposte && t<=a.h0)return SW*THREE.MathUtils.smoothstep(t,a.land,a.h0);
  if (t <= a.h0) return SW * t / Math.max(a.h0, 1e-6);
  if (t <= a.h1) return SW + (SA - SW) * (t - a.h0) / Math.max(a.h1 - a.h0, 1e-6);
  return SA + (1 - SA) * (t - a.h1) / Math.max(a.dur - a.h1, 1e-6);
}
// The counter (p.counter) plays the dash, not the whirl. A remote hunter without the flag keeps the whirl.
export const isDbRush = p => p?.weapon === 'db' && p.state === 'atk' && !!p.counter && p.combo === -1 && p.cur?.sw === 'spin';
// Every other dual-blade node-3 blow in a row is the double rising cut (round #97): thrust, rise, thrust...
export const chainAltName = (name, prev) => name === 'dbThrust' && prev === 'dbThrust' ? 'dbRise' : name;
export function dbMoveName(p) {
  if (p.state !== 'atk' || !p.cur) return null;
  if (p.weapon==='kt' && (p.cur.draw||p.cur.drawCounter)) return 'iai';
  if (p.weapon==='kt' && p.cur.riposte) return 'draw';
  // The B finish (node 5) used to replay the third light chop; it now has its own rising cut.
  if (p.weapon==='kt' && p.combo===5) return 'ktFinish';
  if (p.weapon==='kt' && p.combo===3) return 'ktThrust';
  if (p.weapon==='kt' && p.combo===4) return 'ktSweep';
  if (p.weapon==='kt' && p.cur.sw==='h2') return 'returnCut';
  if (p.weapon==='kt' && p.cur.sw==='v') return 'ktKesa';
  if (p.weapon==='db' && p.combo===3) return 'dbThrust';
  if (p.weapon==='db' && p.combo===4 && p.cur.sw === 'spin' && !p.counter) return 'dbLow';
  if (p.cur.sw === 'h3') return 'h3';
  if (isDbRush(p)) return 'dbRush';
  if (p.cur.sw === 'spin') return 'spin';
  if (p.cur.sw === 'v') return 'v';
  if (p.cur.sw === 'h2') return 'h2';
  return p.combo === 2 ? 'h3' : 'h';
}
const TIP = new THREE.Vector3(0, -.92, 0), BASE = new THREE.Vector3(0, -.14, 0), EDGE = new THREE.Vector3(1, 0, 0);
const UP = new THREE.Vector3(0, 1, 0);
const angWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class DbDance {
  constructor(b) {
    this.b = b; this.scratch = new PoseScratch(); this.stance = 0; this.prev = null; this.lastKey = null; this.blend = null;
    const n = b.bones; this.chain = ['Spine', 'Spine1', 'Spine2', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].map(k => n[k]).filter(Boolean);
    this.ok = this.chain.length === 18;
    this.s = { R: { p: new THREE.Vector3(), d: new THREE.Vector3(), e0: new THREE.Vector3(), e: null }, L: { p: new THREE.Vector3(), d: new THREE.Vector3(), e0: new THREE.Vector3(), e: null } };
    this.last = { R: new THREE.Vector3(), L: new THREE.Vector3() }; this.tips = { R: null, L: null };
  }
  restore() { this.scratch.restore(); }
  chestYaw(n, rq) {
    const l = n.LeftArm.getWorldPosition(new THREE.Vector3()), r = n.RightArm.getWorldPosition(new THREE.Vector3());
    const across = l.sub(r).applyQuaternion(rq.clone().invert()); // hunter frame, points to the hunter's left
    return Math.atan2(-across.z, across.x);
  }
  // Called after the mixer and the normal-pose bridge, before floor grounding.
  apply(p, dt, clock) {
    if (!this.ok) return;
    const b = this.b, n = b.bones, base = dbMoveName(p);
    // A new blow picks its move once (the dual-blade B chain alternates, see chainAltName).
    if (base) {
      const mk = (p.attackTick ?? '') + ':' + (p.combo ?? '') + ':' + base;
      if (mk !== this.altKey || (p.t || 0) < (this.altT ?? 0) - 1e-6) { this.move = chainAltName(base, this.move); this.altKey = mk; }
      this.altT = p.t || 0;
    }
    const name = base ? this.move : null, move = name && MOVES[name];
    const armed = !['roll', 'drink', 'dead', 'down', 'stun', 'hit'].includes(p.state);
    const want = move ? 1 : armed ? 1 : 0, k = dt > 0 ? 1 - Math.exp(-14 * dt) : 0;
    this.stance += (want - this.stance) * k;
    if (this.stance < .01 && !move) { this.tips.R = this.tips.L = null; return; }
    this.scratch.begin(this.chain);
    const root = b.model.parent || b.model; root.updateWorldMatrix(true, true);
    const rq = root.getWorldQuaternion(new THREE.Quaternion()), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(rq);
    const key = move ? name + ':' + (p.attackTick ?? '') + ':' + (p.combo ?? '') : 'stance';
    const restarted = move && (key !== this.lastKey || (p.t || 0) < (this.lastT ?? 0) - 1e-6);
    const u = move ? dbPathU(p) : 0;
    // Weight: attacks snap in over 70ms (bridged from the last overlay pose),
    // then hand back to the stance at the end of recovery.
    const land = move ? Math.max(0, Math.min(1, (u - .85) / .15)) : 0, w = move ? 1 + (this.stance - 1) * land * land * (3 - 2 * land) : this.stance;
    // Torso: twist and pitch split across the three spine bones.
    const sheathing=p.weapon==='kt' && p.state==='charge';
    const tuck=sheathing?THREE.MathUtils.smoothstep(p.t,0,.26):0;
    const load=sheathing?THREE.MathUtils.smoothstep(p.t,.26,WTYPES.kt.heavy.charge):0;
    const guard = p.weapon==='kt' && p.state==='guard', rule=WTYPES.kt.parry;
    const brace = guard ? THREE.MathUtils.smoothstep(p.t+.018,0,rule.open+.018) *
      (1-THREE.MathUtils.smoothstep(p.t,rule.close,rule.recovery)) : 0;
    if (p.weapon==='kt'){
      const live=guard && p.t>=rule.open-1e-9 && p.t<=rule.close+1e-9;
      if(b.guardLit!==live){
        b.guardLit=live;
        b.blades.Right.traverse(m=>{
          if(m.material?.emissive && m.geometry.type==='BufferGeometry')
            m.material.emissive.setHex(live?0x48edff:0);
        });
      }
    }
    const yaw = sheathing ? .72*tuck+.22*load : guard ? -.68*brace : move ? curve(move.yaw, u) : 0, pitch = sheathing ? .54*tuck+.10*load : guard ? .57*brace : move ? curve(move.pitch, u) : 0, drop = sheathing ? .28*tuck+.08*load : guard ? .29*brace : move?.drop ? curve(move.drop, u) : 0;
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(rq);
    // The one-hand source clips swing the whole body round; measure where the
    // chest faces relative to the hunter and turn it to the authored yaw.
    const chestYaw = this.chestYaw(n, rq), dy = angWrap(yaw - chestYaw) * w;
    for (const s of ['Spine', 'Spine1', 'Spine2']) { twist(n[s], UP, dy / 3); twist(n[s], right, pitch / 3 * w); }
    const kst = !move ? null : p.weapon === 'kt' ? ktStep(name, u, p.cur?.drawCounter ? 1 : p.frac) : p.weapon === 'db' && !p.cur?.dance ? dbStep(name, u) : null;
    if (kst) stepIn(n, { foot: kst.foot, step: kst.step, fwd: kst.fwd, drop: kst.drop + Math.max(0, drop) }, fwd, w);
    else if (drop > 0) crouch(n, drop, fwd, w);
    n.Spine2.updateWorldMatrix(true, true);
    const chest = n.Spine2.getWorldPosition(new THREE.Vector3());
    const side = (S) => {
      const out = this.s[S];
      if (move) { sample(move[S], u, out); out.p.y += Math.sin(clock * 2.2 + (S === 'L' ? 1 : 0)) * .012 * land; }
      else {
        const run = Math.min(1, p.moving || 0), st = STANCE, rn = RUN, bob = Math.sin(clock * 2.2 + (S === 'L' ? 1 : 0)) * .012;
        out.p.set(...st[S]).lerp(new THREE.Vector3(...rn[S]), run); out.p.y += bob;
        out.d.set(...st[S + 'd']).normalize().lerp(new THREE.Vector3(...rn[S + 'd']).normalize(), run).normalize(); out.e = null;
      }
      if(p.weapon==='kt' && armed){
        if(S==='L'){
          const pull=name==='iai'?1.55*Math.sin(Math.PI*u):name==='draw'?Math.sin(Math.PI*u):0;
          out.p.set(.27+.07*pull,-.33,.08-.15*pull);out.d.set(.29,-.14,-1).normalize();
        } else if(sheathing){
          out.p.set(-.27+.43*tuck,-.32+.01*tuck,.21+.02*tuck);
          out.d.set(-.34+.63*tuck+.78*Math.sin(tuck*Math.PI),-.28+.14*tuck,.9-1.9*tuck).normalize();
        } else if(p.state==='guard'){
          out.p.set(-.27+.1*brace,-.32+.25*brace,.21+.2*brace);out.d.set(-.34+1.19*brace,-.28+.72*brace,.9-.78*brace).normalize();
        } else if(!move){
          out.p.set(-.27,-.32,.21);out.d.set(-.34,-.28,.9).normalize();
        }
      }
      if(p.weapon==='db' && p.state==='charge'){
        const s=S==='R'?-1:1;
        out.p.set(-s*.09,-.23,.34);out.d.set(-s*.64,.69,.25).normalize();
      }
      if(p.state==='atk' && p.cur?.dance){
        const f=THREE.MathUtils.clamp((p.t-p.cur.h0)/(p.cur.h1-p.cur.h0),0,1);
        // Four whole beats per round so a running flurry (user 2026-12-21) loops seamlessly:
        // later rounds start at full weight, and a round that will go on does not fade out.
        const angle=f*8*Math.PI, s=S==='R'?-1:1, goes=!p.dlStop&&(p.st>1e-6||p.spT!==undefined);
        const weight=Math.min(1,(p.dl|0)>1?1:p.t/.12,goes?1:Math.max(0,(p.cur.dur-p.t)/.27));
        const travel=Math.sin(angle);
        out.p.lerp(new THREE.Vector3(s*.19+.26*travel,s*.13*Math.cos(angle)-.1,.4-.08*travel*travel),weight);
        out.d.lerp(new THREE.Vector3(travel,.54*s*Math.cos(angle),.91).normalize(),weight).normalize();
      }
      const target = out.p.clone().applyQuaternion(rq).add(chest), dir = out.d.clone().applyQuaternion(rq);
      // Edge (character frame): authored, else the path's own direction of
      // travel, handing over to the stance's edge-down grip while landing.
      const rest = new THREE.Vector3(0, -1, 0).lerp(new THREE.Vector3(0, 0, 1), Math.min(1, p.moving || 0) * (move ? 0 : 1));
      let e = out.e ? out.e.clone() : null;
      if (!e && move) {
        const ahead = sample(move[S], Math.min(1, u + .03), { p: new THREE.Vector3(), d: new THREE.Vector3(), e0: new THREE.Vector3() }).p.sub(out.p);
        e = ahead.lengthSq() > 1e-6 ? ahead.normalize().multiplyScalar(1 - land).addScaledVector(rest, land) : rest;
      }
      const edge = (e || rest).applyQuaternion(rq);
      const sgn = S === 'R' ? -1 : 1;
      const pole = new THREE.Vector3(sgn * .8, -1, -.45).applyQuaternion(rq);
      const up = n[S === 'R' ? 'RightArm' : 'LeftArm'], lo = n[S === 'R' ? 'RightForeArm' : 'LeftForeArm'], hand = n[S === 'R' ? 'RightHand' : 'LeftHand'];
      twoBone(up, lo, hand, target, pole, w);
      aimTool(hand, b.blades[S === 'R' ? 'Right' : 'Left'], TIP, EDGE, dir, edge || null, w);
    };
    side('R'); side('L');
    // A new act bridges from the last drawn overlay for 70ms, never a pop. A blow chained straight
    // out of another (round #103/#105) bridges for longer, into its wind-up, because the last blow
    // left the blades far from guard: 70ms made the hands jump half a metre in two frames.
    if (restarted && this.prev && dt > 0) this.blend = { from: this.prev.map(q => q.clone()), t: 0, T: this.lastKey && this.lastKey !== 'stance' ? chainBlendT(p.cur) : DB_CHAIN.min };
    if (this.blend && !(dt > 0)) this.blend = null;
    if (this.blend) {
      this.blend.t += Math.max(0, dt); const s = Math.min(1, this.blend.t / (this.blend.T || DB_CHAIN.min)), e = s * s * (3 - 2 * s);
      this.chain.forEach((bone, i) => bone.quaternion.slerpQuaternions(this.blend.from[i], bone.quaternion.clone(), e));
      if (s >= 1) this.blend = null;
    }
    this.prev = this.chain.map(bone => bone.quaternion.clone());
    this.lastKey = key; this.lastT = p.t || 0; this.prevU = u;
    b.model.updateWorldMatrix(true, true);
    for (const S of ['Right', 'Left']) { const bl = b.blades[S]; this.tips[S[0]] = { base: bl.localToWorld(BASE.clone()), tip: bl.localToWorld(p.weapon==='kt'?new THREE.Vector3(-.153,-1.54,0):TIP.clone()) }; }
  }
}
