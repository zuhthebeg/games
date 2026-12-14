import * as THREE from 'three';
import { syncHunterGS } from 'bh/gs-motion';
import { PoseScratch, twoBone, rotateWorld } from './limb-ik.js?v=20261214bh52';
import { mix, mix2, plantHips, hammerWeight } from './hammer-motion.js?v=20261214bh52';
// Greatsword normal chain (2026-12-14), view only. The three normal blows are
// posed here on top of Maria's stance, the way the hammer's are, so they flow
// into each other: a two-handed overhead chop that ends with the tip on the
// floor; a rising cut that drags the blade back along the ground and heaves it
// up across the body to the left shoulder; and the finisher, which drops into a
// deep squat with the blade low behind and lifts the whole body to scoop it up
// over the head. The blade is a heavy mass on a spring behind the pose (it lags
// on the way up, catches up on the hit and the body takes its weight), and the
// swing itself slows when the sim says the blow bit in (p.bite). Charged
// slams, the B branch, guard and recoveries keep Maria's baked clips.
// Nothing here writes simulation or wire state.
const clamp = THREE.MathUtils.clamp;
const ease = k => k * k * (3 - 2 * k), out2 = k => 1 - (1 - k) * (1 - k);
const V = () => new THREE.Vector3();
// Blow phases as fractions of h0: heave up to `lift`, sink into the load to `swing`, then the downswing.
export const GS_COMBO_PHASE = { lift: .48, swing: .7 };
export const gsComboSwingAt = a => (a?.h0 || 0) * GS_COMBO_PHASE.swing;
// The blade spring: a little softer than the hammer head, less rebound (an edge cuts, a head bounces).
export const GS_COMBO_WEIGHT = { k: 210, zeta: .62, bounce: .1, lag: .36, counter: .06, sink: .04, drag: .05, dip: .1 };

// Poses for a 1.45 m shoulder: [forward, right, up]. g right palm, d toward the
// tip, s the way the edge travels (the edge leads it), crouch/lean/twist/shift/lift
// as for the hammer, hip the share of the twist the hips take.
const P = (g, d, s, crouch = 0, lean = 0, twist = 0, shift = [0, 0], lift = 0, hip = .35) => ({ g, d, s, crouch, lean, twist, shift, lift, hip, ext: 0 });
// Ready: both hands low on the grip in front of the right hip, the blade raised ahead.
export const GS_READY = P([.3, .16, .95], [.55, .12, .83], [.8, 0, -.55], .04, .04, -.05);
export const GS_MOVES = {
  // 1: the blade heaved back over the right shoulder, the body arched under it,
  // then a two-handed chop straight down the middle that buries the tip in the floor.
  v: { wind: P([-.06, .16, 1.74], [-.6, .16, .78], [.78, 0, .6], .02, -.22, -.22, [-.06, .03]),
    hit: P([.6, .04, .98], [.95, 0, -.3], [0, 0, -1], .3, .48, .04, [.16, 0]),
    follow: P([.56, .02, .8], [.9, -.04, -.43], [0, 0, -1], .36, .54, .04, [.17, 0]), hold: true, ext: .1 },
  // 2: from the floor the blade is dragged back past the right hip, tip trailing low,
  // then heaved up across the body; the cut ends upright over the left shoulder.
  up: { wind: P([.04, .4, .74], [-.5, .58, -.33], [.62, -.25, .75], .32, .3, -.72, [-.04, .07], 0, .4),
    hit: P([.5, -.04, 1.22], [.84, -.3, .44], [-.25, -.5, .83], .12, .06, .26, [.14, -.02]),
    follow: P([.2, -.3, 1.6], [-.1, -.6, .8], [-.55, -.3, .6], .04, -.12, .72, [.08, -.05]), ext: .08 },
  // 3: the finisher. The blade swings down behind into a deep squat, then the legs
  // drive the whole body up and the blade is scooped from the floor over the head.
  lift: { wind: P([-.04, .26, .6], [-.74, .3, -.6], [.6, 0, -.8], .46, .4, -.42, [-.07, .04], 0, .4),
    hit: P([.46, .05, 1.36], [.62, 0, .78], [-.78, 0, .62], .08, -.04, .06, [.16, 0], .08),
    follow: P([.14, .08, 1.86], [-.42, .05, .9], [-.9, 0, -.42], 0, -.26, .04, [.12, 0], .16), hold: true, ext: .12 },
};
export const GS_LIGHT = ['v', 'up', 'lift'];
// A normal-chain blow this module poses (combo 0..2 with an authored move).
export const gsComboMove = p => p?.state === 'atk' && p.cur && Number.isInteger(p.combo) && p.combo >= 0 && p.combo <= 2 && GS_MOVES[p.cur.sw] ? GS_MOVES[p.cur.sw] : null;
function deepen(M) {
  if (M.deep) return M.deep;
  const o = mix(M.hit, M.wind, 1.14); o.crouch = M.wind.crouch + .06; o.lift = M.wind.lift; o.hip = M.wind.hip; o.ext = 0;
  return (M.deep = o);
}
// The pose for a normal-chain blow at p.t. `start` is where the last blow left the
// blade (its follow-through), or the ready pose.
export function gsComboPose(p, start = GS_READY) {
  const M = gsComboMove(p); if (!M) return GS_READY;
  const a = p.cur, t = p.t || 0, h0 = a.h0, h1 = a.h1, dur = a.dur;
  const lift = h0 * GS_COMBO_PHASE.lift, swing = h0 * GS_COMBO_PHASE.swing, deep = deepen(M);
  // Heave: the hips sink first and the arms bring the blade round after them.
  if (t < lift) { const k = t / lift; return mix2(start, M.wind, ease(Math.min(1, k * 1.4)), ease(k)); }
  // The load: a beat sinking deeper under the blade before it goes.
  if (t < swing) return mix(M.wind, deep, out2((t - lift) / Math.max(.01, swing - lift)));
  // The swing: the body leads, the blade comes late and fast.
  if (t < h0) {
    const k = (t - swing) / (h0 - swing), o = mix2(deep, M.hit, ease(Math.min(1, k * 1.5)), k * k * k);
    o.ext = (M.ext || 0) * Math.sin(Math.PI * k); return o;
  }
  if (t < h1) { const k = (t - h0) / Math.max(.01, h1 - h0); return mix2(M.hit, M.follow, out2(k), out2(k) + .12 * Math.sin(Math.PI * k)); }
  // Hold the follow-through a beat, then haul the blade back up to the ready pose.
  const k = clamp((t - h1) / Math.max(.01, dur - h1), 0, 1), hold = M.hold ? .32 : .22, back = clamp((k - hold) / (1 - hold), 0, 1);
  return mix2(M.follow, GS_READY, ease(Math.min(1, back * 1.3)), ease(back) ** 2);
}

export function syncHunterGSCombo(p, H, dt, clock = 0) {
  const gs = H.gs; if (!gs) return false;
  const st = H.gsc ||= { scratch: new PoseScratch(), w: 0, pose: null, from: null, fromAge: 1, start: GS_READY };
  st.scratch.restore();
  const M = gsComboMove(p);
  // Legs and stance come from Maria's idle; this pose replaces the arms, trunk and blade.
  syncHunterGS(M ? { ...p, state: 'idle', cur: null, combo: undefined, spin: 0, counter: false, moving: 0 } : p, H, dt, clock);
  const target = M ? 1 : 0;
  st.w = dt > 0 ? st.w + (target - st.w) * (1 - Math.exp(-(M ? 26 : 14) * dt)) : target;
  if (!M) { st.sig = null; st.hitCur = null; if (st.w < .002) { st.pose = null; st.wt = {}; return true; } }
  else {
    // A new blow starts from wherever the blade was (a linked blow from the last follow-through).
    const sig = p.cur.sw + ':' + p.combo;
    if (sig !== st.sig || (p.t || 0) < (st.lastT ?? 0) - 1e-6) {
      st.start = st.sig && st.lastMove ? GS_MOVES[st.lastMove].follow : GS_READY;
      if (st.pose) { st.from = st.pose; st.fromAge = 0; }
    }
    st.sig = sig; st.lastT = p.t || 0; st.lastMove = p.cur.sw;
    let pose = gsComboPose(p, st.start);
    if (st.from && st.fromAge < .1) { pose = mix(st.from, pose, ease(st.fromAge / .1)); st.fromAge += Math.max(0, dt); }
    st.pose = pose;
  }
  if (!st.touched) {
    const B = gs.bones;
    st.touched = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].map(n => B[n]).filter(Boolean);
  }
  const a = M ? p.cur : null, t = p.t || 0, hit = !!a && t >= a.h0 && st.hitCur !== a;
  if (hit) st.hitCur = a; if (!a || t < a.h0) st.hitCur = null;
  const sw = a ? gsComboSwingAt(a) : 0, lock = a && t > sw && t < a.h0 ? ((t - sw) / Math.max(.01, a.h0 - sw)) ** 2 : 0;
  const weighted = hammerWeight(st.wt ||= {}, st.pose, dt, hit, lock, GS_COMBO_WEIGHT);
  // The bite: while the blade is in the hide the knees keep giving under it.
  if (p.bite > 0) weighted.crouch += .05 * Math.min(1, p.bite / .14);
  applySwordPose(gs, H, st, weighted, st.w, clock);
  return true;
}

// Blade tip and edge directions in the right-hand socket's frame (fixed by the model).
function bladeAxes(gs) {
  const b = gs.sword.getObjectByName('hunter-blade'); if (!b) return null;
  if (gs.bladeAxes?.blade === b) return gs.bladeAxes;
  gs.socket.updateWorldMatrix(true, true);
  const m = gs.socket.matrixWorld.clone().invert().multiply(b.matrixWorld);
  const tip = new THREE.Vector3(0, 0, 1).transformDirection(m), edge = new THREE.Vector3(-1, 0, 0).transformDirection(m);
  edge.addScaledVector(tip, -edge.dot(tip)).normalize();
  const basis = new THREE.Matrix4().makeBasis(tip, edge, tip.clone().cross(edge));
  return (gs.bladeAxes = { blade: b, basisT: basis.transpose() });
}
const F = V(), R = V(), U = new THREE.Vector3(0, 1, 0), O = V();
const world = (v, k, out) => out.copy(O).addScaledVector(F, v[0] * k).addScaledVector(R, v[1] * k).addScaledVector(U, v[2] * k);
const dir = (v, out) => out.set(0, 0, 0).addScaledVector(F, v[0]).addScaledVector(R, v[1]).addScaledVector(U, v[2]).normalize();
function applySwordPose(gs, H, st, Pz, w, clock) {
  const B = gs.bones, axes = bladeAxes(gs); if (!axes || w <= .002) return;
  st.scratch.begin(st.touched);
  const yaw = H.root.rotation.y; F.set(Math.sin(yaw), 0, Math.cos(yaw)); R.set(-Math.cos(yaw), 0, Math.sin(yaw));
  H.root.position.y = Pz.lift * w; O.copy(H.root.position); O.y = 0;
  H.root.updateWorldMatrix(true, true);
  if (!st.k) { const s = B.RightArm.getWorldPosition(V()).y - H.root.position.y; st.k = s > .5 ? s / 1.45 : 1; }
  const k = st.k, sh = Pz.shift || [0, 0];
  const step = V().addScaledVector(F, sh[0] * k).addScaledVector(R, sh[1] * k);
  plantHips(B, Pz.crouch * k, step, Pz.twist * Pz.hip, F, w);
  const qLean = new THREE.Quaternion().setFromAxisAngle(R, -Pz.lean * w / 3), qTwist = new THREE.Quaternion().setFromAxisAngle(U, Pz.twist * (1 - Pz.hip) * w / 3);
  for (const n of ['Spine', 'Spine1', 'Spine2']) if (B[n]) rotateWorld(B[n], qLean.clone().multiply(qTwist));
  const look = new THREE.Quaternion().setFromAxisAngle(U, -Pz.twist * .55 * w).multiply(new THREE.Quaternion().setFromAxisAngle(R, Pz.lean * .45 * w));
  if (B.Neck) rotateWorld(B.Neck, look);
  const D = dir(Pz.d, V()), G = world(Pz.g, k, V()); G.y += Pz.lift * w;
  if (Pz.ext) G.addScaledVector(V().copy(D).setY(0), Pz.ext * k);
  // Right palm (the socket) onto the grip.
  const poleR = V().copy(U).negate().addScaledVector(R, .8).addScaledVector(F, -.25).normalize();
  for (let i = 0; i < 2; i++) {
    const err = gs.socket.getWorldPosition(V()).sub(B.RightHand.getWorldPosition(V()));
    twoBone(B.RightArm, B.RightForeArm, B.RightHand, G.clone().sub(err), poleR, i ? 1 : w);
  }
  // Blade frame: tip along D, the single edge facing the way the swing travels.
  const S = dir(Pz.s, V()); S.addScaledVector(D, -S.dot(D));
  if (S.lengthSq() < 1e-6) S.copy(U).addScaledVector(D, -U.dot(D));
  S.normalize();
  const want = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(D, S, D.clone().cross(S)).multiply(axes.basisT));
  const parentQ = gs.socket.parent.getWorldQuaternion(new THREE.Quaternion()), cur = gs.socket.getWorldQuaternion(new THREE.Quaternion());
  gs.socket.quaternion.copy(parentQ.invert().multiply(cur.slerp(want, w)));
  gs.socket.updateWorldMatrix(false, true);
  // Left hand on the grip below the right, toward the pommel.
  const L = gs.target.getWorldPosition(V());
  twoBone(B.LeftArm, B.LeftForeArm, B.LeftHand, L, V().copy(U).negate().addScaledVector(R, -.8).normalize(), w);
}
