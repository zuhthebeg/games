import * as THREE from 'three';
import { syncHunterGS } from 'bh/gs-motion';
import { PoseScratch, twoBone, rotateWorld, crouch } from './limb-ik.js?v=20261213bh18';
import { chargeGlow, glowMats } from './heavy-arms.js?v=20261213bh18';
// Hammer hunter presentation (2026-12-13, rev 2), view only. Maria's own
// clips still carry the legs (stance, walk, roll, hits, downs), but every
// armed pose is the hammer's own, solved on top: the hammer rides on the
// shoulder at rest, a wide waist-high side swing, a rising uppercut from the
// floor, an arched overhead slam, a low spin with the head trailing out at
// arm's length while charging, and a hop-over charged slam that buries the
// head in the ground. Nothing here writes simulation or wire state.
const TAU = Math.PI * 2;
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const ease = k => k * k * (3 - 2 * k), accel = k => k * k * k;
const V = () => new THREE.Vector3();
const WIND = .28;
// Turns of the hold: eases in, then 0.8 -> 2.2 turns/s across the charge, then holds.
export function hammerSpin(t, charge = 1.3) {
  const w0 = .8, w1 = 2.2, a = Math.min(t, WIND), ramp = a * a / (2 * WIND) * w0;
  const u = Math.min(Math.max(t - WIND, 0), charge - WIND), mid = w0 * u + (w1 - w0) * u * u / (2 * (charge - WIND));
  const rest = Math.max(0, t - charge) * w1;
  return (ramp + mid + rest) * TAU;
}
const wrap = a => { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; };

// Poses for a 1.45 m shoulder: [forward, right, up]. g grip (right palm),
// d toward the head, s the striking face's travel, lift raises the whole body.
const P = (g, d, s, crouch = 0, lean = 0, twist = 0, lift = 0) => ({ g, d, s, crouch, lean, twist, lift });
const REST = P([.16, .2, 1.1], [-.62, .2, .76], [1, 0, 0], 0, .02, -.04);
const SPIN = P([.26, .36, .92], [-.3, .94, -.14], [1, 0, 0], .2, .16, -.38);
const MOVES = {
  // Light 1: wound back to the right, then a flat swing across the body.
  h: { wind: P([-.06, .44, 1.0], [-.55, .82, .12], [.5, -.8, 0], .12, -.04, -.72),
    hit: P([.52, .06, 1.0], [.96, -.26, -.06], [-.2, -1, 0], .17, .24, .26),
    follow: P([.3, -.42, 1.02], [.14, -1, -.04], [-.6, -.7, 0], .13, .18, .82) },
  // Light 2: from low on the left, an uppercut that ends overhead.
  h2: { wind: P([.26, -.36, .78], [.55, -.65, -.22], [.3, 0, 1], .28, .36, .5),
    hit: P([.46, .06, 1.26], [.55, .05, .83], [0, 0, 1], .06, .05, -.1),
    follow: P([.14, .14, 1.62], [-.22, .1, .97], [-.6, 0, .4], 0, -.12, -.2) },
  // Light 3: arched back, then the head comes over the top into the floor.
  v: { wind: P([-.06, .08, 1.8], [-.62, .05, .78], [.8, 0, .6], .02, -.22, 0),
    hit: P([.55, .05, .78], [.95, 0, -.31], [0, 0, -1], .32, .5, .05),
    follow: P([.5, .05, .8], [.95, 0, -.29], [0, 0, -1], .3, .46, .05), hold: true },
  // Charged slam: a hop that lifts the hammer over the head, then a buried strike.
  heavy: { wind: P([-.1, .06, 1.92], [-.5, .04, .86], [.86, 0, .5], 0, -.26, 0, .26),
    hit: P([.58, .05, .76], [.95, 0, -.27], [0, 0, -1], .4, .6, .04),
    follow: P([.54, .05, .78], [.95, 0, -.27], [0, 0, -1], .38, .56, .04), hold: true },
};
function mix(a, b, k) {
  const out = {};
  for (const key in a) out[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], k)) : lerp(a[key], b[key], k);
  return out;
}
// The pose the sim state calls for (view only).
export function hammerPose(p) {
  if (p.state === 'charge') return mix(REST, SPIN, ease(clamp((p.t || 0) / WIND, 0, 1)));
  if (p.state === 'atk' && p.cur) {
    const a = p.cur, M = MOVES[a.sw] || MOVES.h, t = p.t || 0, h0 = a.h0, h1 = a.h1, dur = a.dur;
    const lead = h0 * .62, start = a.sw === 'heavy' ? SPIN : REST;
    if (t < lead) return mix(start, M.wind, ease(t / lead));
    if (t < h0) return mix(M.wind, M.hit, accel((t - lead) / (h0 - lead)));
    if (t < h1) return mix(M.hit, M.follow, ease((t - h0) / Math.max(.01, h1 - h0)));
    // Slams stay planted a beat before the hammer is hauled back to the shoulder.
    const k = clamp((t - h1) / Math.max(.01, dur - h1), 0, 1), back = M.hold ? clamp((k - .3) / .7, 0, 1) : k;
    return mix(M.follow, REST, ease(back));
  }
  return REST;
}

export function syncHunterHammer(p, H, dt, clock = 0, charge = 1.3) {
  const gs = H.gs; if (!gs) return false;
  const hm = H.hm ||= { last: null, angle: 0, carry: 0, carryAge: 1, mats: glowMats(gs.sword), scratch: new PoseScratch(), w: 0, pose: null, from: null, fromAge: 1 };
  hm.scratch.restore();
  // Legs and body come from Maria's idle/walk; the hammer pose replaces the arms.
  const armed = ['idle', 'charge', 'atk'].includes(p.state);
  const q = armed ? { ...p, state: 'idle', cur: null, combo: undefined, spin: 0, counter: false, moving: p.state === 'atk' ? 0 : p.moving } : p;
  syncHunterGS(q, H, dt, clock);
  if (!hm.touched) {
    const B = gs.bones;
    hm.touched = ['Hips', 'Spine', 'Spine1', 'Spine2', 'RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].map(n => B[n]).filter(Boolean);
  }
  // Root turn: the hold spins the body; the release unwinds the leftover turn into the slam.
  let spin = 0;
  if (p.state === 'charge') { hm.angle = hammerSpin(p.t || 0, charge); spin = hm.angle; }
  else {
    if (hm.last === 'charge' && p.state === 'atk') { hm.carry = wrap(hm.angle); hm.carryAge = 0; }
    if (p.state === 'atk' && hm.carryAge < .16) { spin = hm.carry * (1 - ease(hm.carryAge / .16)); hm.carryAge += Math.max(0, dt); }
  }
  H.root.rotation.y = (p.yaw || 0) + spin;
  // A new move (or a combo link) starts from wherever the last pose was.
  const sig = p.state + ':' + (p.cur?.sw || '') + ':' + (p.combo ?? '');
  if (sig !== hm.sig || (p.t || 0) < (hm.lastT ?? 0) - 1e-6) { if (hm.pose) { hm.from = hm.pose; hm.fromAge = 0; } }
  hm.sig = sig; hm.lastT = p.t || 0;
  let pose = hammerPose(p);
  if (hm.from && hm.fromAge < .08) { pose = mix(hm.from, pose, ease(hm.fromAge / .08)); hm.fromAge += Math.max(0, dt); }
  hm.pose = pose;
  const target = armed ? 1 : 0;
  hm.w = dt > 0 ? hm.w + (target - hm.w) * (1 - Math.exp(-20 * dt)) : target;
  if (hm.w > .002) applyHammerPose(gs, H, hm, pose, hm.w, p, clock);
  if (p.state === 'charge') gs.mariaLastState = 'charge';
  const level = p.state === 'charge' ? Math.min(2, Math.floor(p.clv || 0)) : p.state === 'atk' && p.combo === -1 && p.t < (p.cur?.h1 ?? 0) ? Math.min(2, Math.floor((p.frac || 0) * 3)) : -1;
  chargeGlow(hm.mats, level, gs.sword.userData.weaponColor || 0xffb13b, clock);
  hm.last = p.state;
  return true;
}

const F = V(), R = V(), U = new THREE.Vector3(0, 1, 0), O = V();
const world = (v, k, out) => out.copy(O).addScaledVector(F, v[0] * k).addScaledVector(R, v[1] * k).addScaledVector(U, v[2] * k);
const dir = (v, out) => out.set(0, 0, 0).addScaledVector(F, v[0]).addScaledVector(R, v[1]).addScaledVector(U, v[2]).normalize();
function applyHammerPose(gs, H, hm, Pz, w, p, clock) {
  const B = gs.bones;
  hm.scratch.begin(hm.touched);
  const yaw = H.root.rotation.y; F.set(Math.sin(yaw), 0, Math.cos(yaw)); R.set(-Math.cos(yaw), 0, Math.sin(yaw));
  H.root.position.y = Pz.lift * w; O.copy(H.root.position); O.y = 0;
  H.root.updateWorldMatrix(true, true);
  if (!hm.k) { const s = B.RightArm.getWorldPosition(V()).y - H.root.position.y; hm.k = s > .5 ? s / 1.45 : 1; }
  const k = hm.k;
  if (Pz.crouch > .001 && B.Hips && B.LeftFoot && B.RightFoot) crouch(B, Pz.crouch * k, F, w);
  // Chest: lean forward about the right axis, turn about up, spread over the spine.
  const qLean = new THREE.Quaternion().setFromAxisAngle(R, -Pz.lean * w / 3), qTwist = new THREE.Quaternion().setFromAxisAngle(U, Pz.twist * w / 3);
  for (const n of ['Spine', 'Spine1', 'Spine2']) if (B[n]) rotateWorld(B[n], qLean.clone().multiply(qTwist));
  // Charge tremble once the hold reaches level 2.
  const shake = p.state === 'charge' && (p.clv || 0) >= 2 ? Math.sin(clock * 41) * .012 : 0;
  const D = dir(Pz.d, V()), G = world(Pz.g, k, V()); G.y += shake + Pz.lift * w;
  // Right palm (the socket) onto the grip: two passes correct the palm offset.
  const poleR = V().copy(U).negate().addScaledVector(R, .8).addScaledVector(F, -.25).normalize();
  for (let i = 0; i < 2; i++) {
    const err = gs.socket.getWorldPosition(V()).sub(B.RightHand.getWorldPosition(V()));
    twoBone(B.RightArm, B.RightForeArm, B.RightHand, G.clone().sub(err), poleR, i ? 1 : w);
  }
  // Hammer frame: handle +Y (away from the head), striking face +X along the swing.
  const y = D.clone().negate(), x = dir(Pz.s, V()).addScaledVector(y, -dir(Pz.s, V()).dot(y));
  if (x.lengthSq() < 1e-6) x.copy(F).addScaledVector(y, -F.dot(y));
  x.normalize(); const z = x.clone().cross(y);
  const want = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const parentQ = gs.socket.parent.getWorldQuaternion(new THREE.Quaternion()), cur = gs.socket.getWorldQuaternion(new THREE.Quaternion());
  gs.socket.quaternion.copy(parentQ.invert().multiply(cur.slerp(want, w)));
  gs.socket.updateWorldMatrix(false, true);
  // Left hand further down the grip, toward the head.
  const L = gs.socket.getWorldPosition(V()).addScaledVector(D, .34);
  twoBone(B.LeftArm, B.LeftForeArm, B.LeftHand, L, V().copy(U).negate().addScaledVector(R, -.8).normalize(), w);
}
// World position of the hammer head's centre and its nearer striking face.
export function hammerHead(H, out = new THREE.Vector3()) {
  const head = H.gs?.sword.userData.head; if (!head) return null;
  head.updateWorldMatrix(true, false); return head.getWorldPosition(out);
}
// Ribbon pair for the trail: inner haft point to the head's centre.
export function hammerTrailPair(H, pair) {
  const head = H.gs?.sword.userData.head; if (!head) return null;
  head.updateWorldMatrix(true, false);
  pair.tip.set(0, -.1, 0); head.localToWorld(pair.tip);
  pair.base.set(0, .9, 0); head.localToWorld(pair.base);
  return pair;
}
// Slam contact: light 3 (overhead) and the charged slam cross h0 once.
export function crossedSlam(p, view) {
  const slam = p.weapon === 'hm' && p.state === 'atk' && p.cur?.slam;
  if (!slam) { view.slamSeen = false; return false; }
  if (!view.slamSeen || p.t < view.slamTime || p.cur.sw !== view.slamSw) view.slamFired = false;
  view.slamSeen = true; view.slamTime = p.t; view.slamSw = p.cur.sw;
  if (view.slamFired || p.t < p.cur.h0) return false;
  view.slamFired = true; return true;
}
