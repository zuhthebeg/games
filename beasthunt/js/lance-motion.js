import * as THREE from 'three';
import { recoveryClips, groundRecovery } from './motion-authoring.js?v=20261117mt1';
import { PoseScratch, twoBone, aimTool, rotateWorld } from './limb-ik.js?v=20261221bh191';
import { chargeGlow, glowMats } from './heavy-arms.js?v=20261221bh191';
// Lance hunter presentation (2026-12-13), view only. The Paladin rig's own
// clips carry the legs and body (stance, strafe walk, roll, hits, downs);
// the lance and tower shield poses are solved on top: couched lance at the
// hip, shield across the front, thrusts that drive the hand forward with the
// chest, a crouched braced guard while the heavy is held, and a running dash
// with the lance levelled. Reads sim state, writes bones and props only.
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, ease = k => k * k * (3 - 2 * k);
const STATE_SECONDS = { roll: .62, drink: 1.25, hit: .42, stun: 1.25, down: 1.15, dead: 2.3 };
const UNARMED = ['roll', 'drink', 'dead', 'down'];
const V = () => new THREE.Vector3();
// Poses in metres for a 1.45 m shoulder height: [forward, right, up].
// rh right hand, dir lance tip direction, lh left hand, sn shield face normal.
const REST = { rh: [.06, .27, .98], dir: [1, -.05, -.07], lh: [.3, -.28, 1.16], sn: [.78, -.62, 0], crouch: 0, lean: .04, twist: -.08 };
const GUARD = { rh: [.04, .3, 1.04], dir: [1, -.02, .02], lh: [.5, -.08, 1.14], sn: [1, -.12, 0], crouch: .17, lean: .2, twist: -.32 };
const DASH = { rh: [.42, .24, 1.12], dir: [1, -.02, -.01], lh: [.46, -.1, 1.18], sn: [1, -.18, 0], crouch: .1, lean: .34, twist: -.18 };
// Braced charge: lance drawn back at the hip, low like a sprinter at the line.
const CHARGE = { rh: [-.16, .3, .96], dir: [1, -.03, -.06], lh: [.5, -.1, 1.12], sn: [1, -.12, 0], crouch: .26, lean: .32, twist: -.26 };
// Light combo, monster-hunter style: two mid thrusts that step deeper, then an
// upward thrust that rises out of a gathered crouch with the shield dropped.
const THRUSTS = {
  thrust: {
    cock: { rh: [-.28, .3, 1.0], dir: [1, -.04, -.03], lh: [.4, -.18, 1.15], sn: [.9, -.44, 0], crouch: .08, lean: .02, twist: -.36, fwd: -.05, step: .08 },
    reach: { rh: [.68, .2, 1.17], dir: [1, -.02, 0], lh: [.24, -.28, 1.12], sn: [.72, -.7, 0], crouch: .12, lean: .28, twist: .32, fwd: .17, step: .3 },
  },
  thrust2: {
    cock: { rh: [-.08, .26, 1.04], dir: [1, -.03, -.02], lh: [.36, -.2, 1.14], sn: [.86, -.5, 0], crouch: .12, lean: .14, twist: -.18, fwd: .02, step: .2 },
    reach: { rh: [.84, .16, 1.15], dir: [1, -.01, -.01], lh: [.18, -.32, 1.1], sn: [.64, -.76, 0], crouch: .19, lean: .4, twist: .48, fwd: .25, step: .4 },
  },
  thrustHi: {
    cock: { rh: [-.22, .3, .9], dir: [1, -.03, -.2], lh: [.44, -.16, 1.08], sn: [.95, -.3, -.1], crouch: .22, lean: .2, twist: -.3, fwd: -.03, step: .22 },
    reach: { rh: [.5, .22, 1.62], dir: [.74, -.02, .68], lh: [.12, -.36, 1.02], sn: [.5, -.78, -.35], crouch: 0, lean: -.08, twist: .24, fwd: .12, step: .26 },
  },
  // Perfect-dodge counter (user 2026-12-21): gather behind the tower shield, then
  // drive it forward with the shoulder and a long step; the lance stays couched.
  bash: {
    cock: { rh: [-.36, .34, .9], dir: [1, -.05, -.32], lh: [.02, -.36, 1.08], sn: [.8, -.6, 0], crouch: .24, lean: .08, twist: -.55, fwd: -.08, step: .1 },
    reach: { rh: [-.3, .34, .92], dir: [1, -.06, -.3], lh: [1.18, -.04, 1.2], sn: [1, .1, 0], crouch: .12, lean: .48, twist: .45, fwd: .36, step: .52 },
  },
};
// Shell shot (2026-12-21): brace with the lance level at the chest, then the
// recoil kicks the hand back and the point up at the moment of fire.
const SHOT = {
  cock: { rh: [.04, .28, 1.08], dir: [1, -.02, .01], lh: [.5, -.08, 1.14], sn: [1, -.14, 0], crouch: .17, lean: .2, twist: -.3 },
  reach: { rh: [-.2, .3, 1.13], dir: [1, -.02, .17], lh: [.44, -.12, 1.17], sn: [1, -.14, 0], crouch: .22, lean: .04, twist: -.36 },
};
// In-place evade (user 2026-12-21, replaces the hold-attack guard): a quick deep tuck
// behind the shield, i-frames only, no travel.
const EVADE = { rh: [-.12, .3, .92], dir: [1, -.03, -.14], lh: [.36, -.12, .98], sn: [1, -.08, 0], crouch: .42, lean: .36, twist: -.34 };
const rollingIn = p => p.state === 'atk' && p.cur?.rollIn > 0 && (p.t || 0) < p.cur.rollIn;
const thrustPoses = sw => THRUSTS[sw] || THRUSTS.thrust;
// How far the muzzle leaves are open, and the fire flash, for a shell action.
export function muzzleOpen(p) {
  if (p.state !== 'atk' || !p.cur?.shell) return [0, 0];
  const a = p.cur, t = p.t || 0, last = blasts(a).at(-1);
  // The leaves open while the charge cooks and close after the last blast.
  const open = t < a.h0 ? ease(clamp((t - .03) / Math.max(.01, a.h0 - .1), 0, 1)) : 1 - ease(clamp((t - last - .22) / .24, 0, 1));
  // The bore glows hotter until the boom, then each blast flashes.
  const cook = t < a.h0 ? .35 * clamp((t - a.h0 * .4) / (a.h0 * .6), 0, 1) : 0;
  return [open, Math.max(cook, kick(a, t, .12, 0))];
}
// Blast times of a shell move, and a 0..1 recoil kick that peaks fast after each.
const blasts = a => (a.multi || 1) > 1 ? [a.h0, a.h1] : [a.h0];
function kick(a, t, fall = .3, rise = .05) {
  let k = 0;
  for (const b of blasts(a)) { const d = t - b; if (d >= 0) k = Math.max(k, d < rise ? d / rise : Math.max(0, 1 - (d - rise) / fall)); }
  return k;
}
function mix(a, b, k) {
  // Keys one pose leaves out (the thrusts' fwd/step) count as 0, so blends never pop.
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) out[key] = Array.isArray(a[key] ?? b[key]) ? (a[key] ?? b[key]).map((v, i) => lerp(a[key]?.[i] ?? v, b[key]?.[i] ?? v, k)) : lerp(a[key] ?? 0, b[key] ?? 0, k);
  return out;
}

export function createLanceMotion(model, clips, lance, shield) {
  const mixer = new THREE.AnimationMixer(model), actions = {};
  for (const source of recoveryClips(clips)) { const a = mixer.clipAction(source); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.paused = true; actions[source.name] = a; }
  const bones = {}; model.traverse(o => { if (o.isBone) bones[o.name.replace('mixamorig:', '').replace('mixamorig', '')] = o; });
  const sockets = {};
  for (const [side, prop] of [['Right', lance], ['Left', shield]]) {
    const hand = bones[side + 'Hand'], socket = new THREE.Group(); socket.name = 'ln-' + side + '-hand-socket';
    socket.scale.setScalar(1 / hand.getWorldScale(V()).x); hand.add(socket);
    socket.position.copy(bones[side + 'HandMiddle1'].position).multiplyScalar(.5);
    socket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(side === 'Right' ? 1 : -1, 0, 0));
    socket.add(prop); sockets[side] = socket;
  }
  model.updateWorldMatrix(true, true);
  const shoulder = bones.RightArm.getWorldPosition(V()).y;
  const b = { model, mixer, actions, bones, sockets, lance, shield, key: null, idleTime: 0, lastPos: null, dirW: { walkF: 0, walkB: 0, walkL: 0, walkR: 0 },
    k: shoulder > .5 ? shoulder / 1.45 : 1, w: 0, scratch: new PoseScratch(), mats: [...glowMats(lance), ...glowMats(shield)], pose: null };
  b.touched = ['Hips', 'Spine', 'Spine1', 'Spine2', 'RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].map(n => bones[n]).filter(Boolean);
  return b;
}

// Which Paladin clip carries the body, and at what time.
function baseClip(p, b, dt) {
  // The shield-bash counter rolls in first on the rig's own roll clip.
  if (rollingIn(p)) { const d = b.actions.roll?.getClip().duration || 1; return { name: 'roll', time: d * clamp((p.t || 0) / p.cur.rollIn, 0, 1) }; }
  if (p.state === 'roll' && p.still) { b.idleTime += Math.max(0, dt); const d = b.actions.idle?.getClip().duration || 1; return { name: 'idle', time: b.idleTime % d }; }
  if (p.state === 'atk' && p.cur?.dash) {
    const d = b.actions.walkF?.getClip().duration || 1;
    return { name: 'walkF', time: (p.t * 2.4 * d) % d, run: p.t < p.cur.h1 };
  }
  if ((p.state === 'idle' || p.state === 'charge' || p.state === 'guard') && p.moving) return { name: 'walk', time: (p.walk || 0) / (p.state === 'charge' ? 2.0 : 2.6) };
  if (p.state === 'idle' || p.state === 'charge' || p.state === 'guard' || p.state === 'atk') { b.idleTime += Math.max(0, dt); const d = b.actions.idle?.getClip().duration || 1; return { name: 'idle', time: b.idleTime % d }; }
  const name = STATE_SECONDS[p.state] ? p.state : 'idle', a = b.actions[name], d = a?.getClip().duration || 1;
  return { name, time: d * clamp((p.t || 0) / (STATE_SECONDS[p.state] || d), 0, 1) };
}

export function lancePose(p) {
  if (p.state === 'roll' && p.still) {
    const t = p.t || 0, inK = ease(clamp(t / .08, 0, 1)), outK = ease(clamp((t - .36) / .14, 0, 1));
    return mix(REST, EVADE, inK * (1 - outK));
  }
  if (p.state === 'guard') {
    const up = ease(clamp((p.t || 0) / .1, 0, 1)), down = ease(clamp((p.guardRelease || 0) / .12, 0, 1));
    return mix(REST, GUARD, up * (1 - down));
  }
  if (p.state === 'charge') return mix(GUARD, CHARGE, ease(clamp((p.t || 0) / .22, 0, 1)));
  if (p.state === 'atk' && p.cur) {
    const a = p.cur, t = p.t || 0;
    if (a.dash) {
      if (t < a.h0) return mix(CHARGE, DASH, ease(t / a.h0));
      if (t < a.h1) return DASH;
      return mix(DASH, REST, ease(clamp((t - a.h1) / Math.max(.01, a.dur - a.h1), 0, 1)));
    }
    if (a.shell) {
      // Brace early, hold while it cooks, kick back with every blast, then recover.
      const last = blasts(a).at(-1), braced = mix(REST, SHOT.cock, ease(clamp(t / (a.h0 * .7), 0, 1)));
      const pose = mix(braced, SHOT.reach, kick(a, t) * (a.finisher && t >= last - 1e-9 && blasts(a).length > 1 ? 1.25 : 1));
      return mix(pose, REST, ease(clamp((t - last - .3) / Math.max(.01, a.dur - last - .3), 0, 1)));
    }
    const P = thrustPoses(a.sw);
    if (a.rollIn > 0) {
      // Rolled in: come up behind the shield, then drive it into the beast.
      if (t < a.rollIn) return P.cock;
      if (t < a.h0) return mix(P.cock, P.reach, ease((t - a.rollIn) / Math.max(.01, a.h0 - a.rollIn)));
      if (t < a.h1) return P.reach;
      return mix(P.reach, REST, ease(clamp((t - a.h1) / Math.max(.01, a.dur - a.h1), 0, 1)));
    }
    if (t < a.h0) return mix(REST, P.cock, ease(t / a.h0));
    if (t < a.h1) return mix(P.cock, P.reach, ease((t - a.h0) / (a.h1 - a.h0)));
    const back = clamp((t - a.h1) / Math.max(.01, a.dur - a.h1), 0, 1);
    return mix(P.reach, REST, ease(clamp(back * 1.15 - .1, 0, 1)));
  }
  return REST;
}

export function syncHunterLance(p, H, dt, clock = 0, charge = 1.1) {
  const b = H.ln; if (!b) return false;
  b.scratch.restore();
  H.root.position.set(p.x || 0, 0, p.z || 0); H.root.rotation.y = p.yaw || 0;
  H.root.visible = !(p.inv > 0 && p.state !== 'roll' && Math.floor(clock * 20) % 2 === 0);
  const base = baseClip(p, b, dt), clip = base.name === 'walk' ? 'walkF' : base.name, action = b.actions[clip];
  if (b.key !== base.name) {
    const immediate = ['roll', 'hit', 'down', 'stun'].includes(p.state) && !p.still || rollingIn(p) || !b.key;
    for (const a of Object.values(b.actions)) if (a !== action && !(base.name === 'walk' && a._walk)) { if (immediate) { a.stop(); a._walk = false; } else a.fadeOut(.12); }
    if (action) { action.reset(); action.paused = true; action.enabled = true; action.setEffectiveWeight(1); action.play(); if (!immediate) action.fadeIn(.12); }
    b.key = base.name;
  }
  if (base.name === 'walk') {
    let f = 1, s = 0;
    if (b.lastPos && dt > 0) { const dx = p.x - b.lastPos.x, dz = p.z - b.lastPos.z, d = Math.hypot(dx, dz); if (d > 1e-4) { const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw); f = (dx * sy + dz * cy) / d; s = (dx * cy - dz * sy) / d; } }
    const w = { walkF: Math.max(0, f), walkB: Math.max(0, -f), walkL: Math.max(0, s), walkR: Math.max(0, -s) }, sum = w.walkF + w.walkB + w.walkL + w.walkR || 1;
    for (const k in w) { const a = b.actions[k]; if (!a) continue; a._walk = true; const cur = b.dirW[k] + (w[k] / sum - b.dirW[k]) * Math.min(1, dt * 10); b.dirW[k] = cur; a.enabled = true; a.setEffectiveWeight(cur); if (!a.isRunning()) { a.reset().play(); a.paused = true; } const d = a.getClip().duration; a.time = ((base.time % d) + d) % d; }
  } else { for (const k in b.dirW) { const a = b.actions[k]; if (a && a._walk && a !== action) { a.fadeOut(.12); a._walk = false; } b.dirW[k] = 0; } if (action) action.time = base.time; }
  b.lastPos = { x: p.x, z: p.z };
  b.mixer.update(Math.max(0, dt));
  groundRecovery(b, p);
  // Overlay weight: armed states solve the lance and shield, others keep the clip.
  const armed = (['idle', 'charge', 'guard', 'atk'].includes(p.state) || p.state === 'roll' && p.still) && !rollingIn(p), target = armed ? 1 : 0;
  b.w = dt > 0 ? b.w + (target - b.w) * (1 - Math.exp(-18 * dt)) : target;
  b.lance.visible = (!UNARMED.includes(p.state) || p.state === 'roll' && p.still) && !rollingIn(p); b.shield.visible = !['drink', 'dead'].includes(p.state);
  // A new move (or a combo link) starts from wherever the last pose was.
  const sig = p.state + ':' + (p.cur?.sw || '') + ':' + (p.combo ?? '');
  if (sig !== b.sig || (p.t || 0) < (b.lastT ?? 0) - 1e-6) { if (b.pose) { b.from = b.pose; b.fromAge = 0; } }
  b.sig = sig; b.lastT = p.t || 0;
  let pose = lancePose(p);
  if (b.from && b.fromAge < .09) { pose = mix(b.from, pose, ease(b.fromAge / .09)); b.fromAge += Math.max(0, dt); }
  b.pose = pose;
  if (b.w > .002) applyPose(b, H, pose, b.w, p, clock, charge);
  const level = p.state === 'charge' ? Math.min(2, Math.floor(p.clv || 0)) : p.state === 'atk' && p.combo === -1 && p.t < (p.cur?.h1 ?? 0) ? Math.min(2, Math.floor((p.frac || 0) * 3)) : -1;
  chargeGlow(b.mats, level, b.lance.userData.weaponColor || 0xffb13b, clock);
  const [open, flash] = muzzleOpen(p); b.lance.userData.muzzle?.set(open, flash);
  return true;
}

const F = V(), R = V(), U = new THREE.Vector3(0, 1, 0), O = V();
function world(v, out) { return out.copy(O).addScaledVector(F, v[0]).addScaledVector(R, v[1]).addScaledVector(U, v[2]); }
function dir(v, out) { return out.set(0, 0, 0).addScaledVector(F, v[0]).addScaledVector(R, v[1]).addScaledVector(U, v[2]).normalize(); }
function applyPose(b, H, P, w, p, clock, charge) {
  const B = b.bones, k = b.k;
  b.scratch.begin(b.touched);
  const yaw = H.root.rotation.y; F.set(Math.sin(yaw), 0, Math.cos(yaw)); R.set(-Math.cos(yaw), 0, Math.sin(yaw)); O.copy(H.root.position);
  H.root.updateWorldMatrix(true, true);
  // Brace: lower the hips, keep the feet where the clip put them. A thrust
  // (2026-12-21) also steps the shield-side foot forward and carries the hips
  // after it, so the weight drives the point instead of the arm alone.
  const crouch = P.crouch * k * w, fwd = (P.fwd || 0) * k * w, step = (P.step || 0) * k * w;
  if ((crouch > .001 || Math.abs(fwd) > .001 || step > .001) && B.Hips && B.LeftFoot && B.RightFoot) {
    const feet = [B.LeftFoot.getWorldPosition(V()), B.RightFoot.getWorldPosition(V())];
    if (step > .001) feet[0].addScaledVector(F, step);
    const hip = B.Hips.getWorldPosition(V()).addScaledVector(U, -crouch).addScaledVector(F, fwd);
    B.Hips.position.copy(B.Hips.parent.worldToLocal(hip)); B.Hips.updateWorldMatrix(false, true);
    const knee = F.clone().multiplyScalar(1).addScaledVector(U, .1);
    twoBone(B.LeftUpLeg, B.LeftLeg, B.LeftFoot, feet[0], knee.clone().addScaledVector(R, -.3));
    twoBone(B.RightUpLeg, B.RightLeg, B.RightFoot, feet[1], knee.clone().addScaledVector(R, .3));
  }
  // Chest: lean forward around the right axis, turn about up.
  const lean = -P.lean * w, twist = P.twist * w;
  const qLean = new THREE.Quaternion().setFromAxisAngle(R, lean * .5), qTwist = new THREE.Quaternion().setFromAxisAngle(U, twist * .5);
  for (const n of ['Spine', 'Spine1']) if (B[n]) rotateWorld(B[n], qLean.clone().multiply(qTwist));
  // Charge tremble on the lance arm once the hold reaches level 2.
  const shake = p.state === 'charge' && (p.clv || 0) >= 2 ? Math.sin(clock * 47) * .008 : 0;
  const rh = world([P.rh[0] * k, P.rh[1] * k + shake, P.rh[2] * k], V()), lh = world([P.lh[0] * k, P.lh[1] * k, P.lh[2] * k], V());
  twoBone(B.RightArm, B.RightForeArm, B.RightHand, rh, V().copy(U).negate().addScaledVector(R, .8).addScaledVector(F, -.3).normalize(), w);
  twoBone(B.LeftArm, B.LeftForeArm, B.LeftHand, lh, V().copy(U).negate().addScaledVector(R, -.9).normalize(), w);
  aimTool(B.RightHand, b.lance, new THREE.Vector3(0, -1, 0), null, dir(P.dir, V()), null, w);
  // Shield: world basis from the pose (face normal, up), blended over the hand's own.
  const n = dir(P.sn, V()), up = U.clone().addScaledVector(n, -U.dot(n)).normalize(), x = up.clone().cross(n);
  const want = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, n));
  const parent = b.shield.parent; parent.updateWorldMatrix(true, false);
  b.shield.quaternion.identity();
  const pq = parent.getWorldQuaternion(new THREE.Quaternion()), cur = pq.clone();
  b.shield.quaternion.copy(pq.invert().multiply(cur.slerp(want, w)));
  b.shield.updateWorldMatrix(false, true);
}
// World tip of the lance (trail / impact point).
export function lanceTipPair(H, pair) {
  const l = H.ln?.lance; if (!l) return null; l.updateWorldMatrix(true, false);
  pair.tip.set(0, -3.0, 0); l.localToWorld(pair.tip); pair.base.set(0, -1.2, 0); l.localToWorld(pair.base); return pair;
}
