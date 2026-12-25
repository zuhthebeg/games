import { createBowChargeWalk, restoreBowChargeWalk, applyBowChargeWalk } from './bow-charge-walk.js?v=20261117mt1';
import { normalRestart, restoreNormalPose, blendNormalPose } from './normal-pose.js?v=20261225bh330';
import * as THREE from 'three';
import { recoveryClips, groundRecovery } from './motion-authoring.js?v=20261117mt1';
import { BowPose } from './bow-pose.js?v=20261225bh330';
// Baked source markers (seconds), left-hand-local bow axes and right-hand
// nock samples. Generated from tmp/beasthunt-mixamo-bow/clips.json.
export const BOW_CLIPS = {"idle":{"duration":3.7666666666666666,"impact":null},"walkF":{"duration":1.2,"impact":null},"walkB":{"duration":1.4666666666666666,"impact":null},"walkL":{"duration":1.2,"impact":null},"walkR":{"duration":1.3,"impact":null},"shot":{"duration":1.0666666666666667,"impact":[0.4,0.4]},"charge":{"duration":3.066666666666667,"impact":null,"drawEnd":0.5},"release":{"duration":0.4666666666666667,"impact":[0.06666666666666667,0.1]},"roll":{"duration":1.6333333333333333,"impact":null},"drink":{"duration":3.033333333333333,"impact":null},"hit":{"duration":1.2,"impact":null},"stun":{"duration":1.6666666666666667,"impact":null},"down":{"duration":2.0,"impact":null},"dead":{"duration":2.6,"impact":null}};
const BOW_STATE_SECONDS = { roll: .62, drink: 1.25, hit: .42, stun: 1.25, down: 1.15, dead: 2.3 };
const UNARMED = ['roll', 'drink', 'dead', 'down'];
const Y = new THREE.Vector3(0, 1, 0), V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const clamp = THREE.MathUtils.clamp;

export function createBowMotion(model, clips, bow, { erika = false } = {}) {
  const mixer = new THREE.AnimationMixer(model), actions = {};
  for (const source of (erika ? clips : recoveryClips(clips))) {
    const a = mixer.clipAction(source); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.paused = true; actions[source.name] = a;
  }
  const bones = {}; model.traverse(o => { if (o.isBone) bones[o.name.replace('mixamorig:', '').replace('mixamorig', '')] = o; });
  model.updateMatrixWorld(true);
  const socket = new THREE.Group(); socket.name = 'bow-left-hand-socket';
  socket.scale.setScalar(1 / bones.LeftHand.getWorldScale(V()).x);
  bones.LeftHand.add(socket); socket.add(bow);
  // Left palm midpoint; bone units are cm, socket children are metres.
  socket.position.copy(bones.LeftHandMiddle1.position).multiplyScalar(.5);
  const low = /[?&]lowfx=1/.test(location.search), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const b = { erika, model, mixer, actions, bones, socket, bow, low, reduced, key: null, lastT: 0, combo: null, clipTime: 0, lastPos: null, idleTime: 0, draw: 0, string: null, nockArrow: null, dirW: { walkF: 0, walkB: 0, walkL: 0, walkR: 0 } };
  createBowChargeWalk(b,clips);
  b.pose = new BowPose(b);
  return b;
}

// Dodge counter (user 2026-12-22): a fast tumble along the roll (the roll clip's first `clip`
// share in `tumble` s), then the hunter comes up low, twisting to the beast, and looses at h0.
export const CROLL = Object.freeze({ tumble: .24, clip: .72, turn: .55 });
const croll = p => p.state === 'atk' && !!p.cur?.roll;
const smooth01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export function crollYaw(p) {
  if (!croll(p) || !p.croll) return p.yaw || 0;
  const t0 = CROLL.tumble * CROLL.turn, k = smooth01(((p.t || 0) - t0) / Math.max(.01, p.cur.h0 - t0));
  const d = Math.atan2(Math.sin((p.yaw || 0) - p.croll.yaw), Math.cos((p.yaw || 0) - p.croll.yaw));
  return p.croll.yaw + d * k;
}
// Dodge shot (#88): a dodge right after a landed quick shot fires one more arrow 0.16 s into the
// roll. It used to hold the standing release clip for the whole roll, so the hunter slid 5 m
// upright. Now the body faces the aim and looses as it pushes off, then turns into the roll
// direction and tumbles out from RSHOT.from of the roll clip.
export const RSHOT = Object.freeze({ out: .32, from: .28, turn: .1, end: .62 });
const rshot = p => p.state === 'roll' && !!p.rollShot && !p.dv;
export function rollShotYaw(p) {
  if (!rshot(p) || !Number.isFinite(p.rollShot.yaw)) return p.yaw || 0;
  const k = smooth01(((p.t || 0) - RSHOT.out) / RSHOT.turn), a = p.rollShot.yaw, d = Math.atan2(Math.sin((p.yaw || 0) - a), Math.cos((p.yaw || 0) - a));
  return a + d * k;
}
export function bowClipName(p) {
  if (croll(p)) return (p.t || 0) < CROLL.tumble ? 'roll' : 'release';
  if (rshot(p)) return (p.t || 0) < RSHOT.out ? 'release' : 'roll';
  if (p.state === 'atk') return (p.cur?.charge > 0 || p.combo === -1) ? 'release' : 'shot';
  if (p.state === 'charge') return 'charge';
  if (p.state === 'idle') return p.moving ? 'walk' : 'idle';
  return Object.hasOwn(BOW_STATE_SECONDS, p.state) ? p.state : 'idle';
}
function bowClipTime(p, name, meta) {
  const end = meta.duration;
  if (croll(p) && name === 'roll') return end * CROLL.clip * clamp((p.t || 0) / CROLL.tumble, 0, 1);
  if (rshot(p)) {
    const t = p.t || 0, at = p.rollShot.at || .16;
    if (name === 'roll') return end * (RSHOT.from + (1 - RSHOT.from) * clamp((t - RSHOT.out) / (RSHOT.end - RSHOT.out), 0, 1));
    const r0 = meta.impact?.[0] ?? .07, r1 = meta.impact?.[1] ?? .1;
    return t <= at ? r0 * t / at : Math.min(end, r1 + (t - at));
  }
  if (p.state === 'idle') return ((p.moving ? (p.walk || 0) / 2.6 : (p.t || 0)) % end + end) % end;
  if ((p.state === 'atk' || p.state === 'roll' && p.rollShot) && p.cur) {
    const a = p.cur, t = clamp(p.t, 0, a.dur), [r0, r1] = meta.impact || [.4, .4];
    if (t <= a.h0) return r0 * (t / Math.max(a.h0, 1e-8));
    if (t <= a.h1 && a.h1 > a.h0) return r0 + (r1 - r0) * (t - a.h0) / (a.h1 - a.h0);
    return r1 + (end - r1) * (t - a.h1) / Math.max(a.dur - a.h1, 1e-8);
  }
  if (p.state === 'charge') {
    const de = meta.drawEnd || .5, hold = 1.2, t = clamp(p.t || 0, 0, hold);
    if (t <= .45) return de * (t / .45);
    return de + (end - de) * clamp((t - .45) / (hold - .45), 0, 1);
  }
  return end * clamp(p.t / (BOW_STATE_SECONDS[p.state] || end), 0, 1);
}

// String mesh: two thin links tipTop->nock->tipBottom, plus a nocked arrow.
// Aim-idle/walk sources hold a drawn string. Right palm owns the nock until
// the authoritative shot marker; released string returns between the tips.
// Units are metres in socket space; constants from tmp/beasthunt-mixamo-bow/clips.json.
const TIP_T = new THREE.Vector3(.22, .62, .02), TIP_B = new THREE.Vector3(.22, -.62, .02), TIP_M = new THREE.Vector3(.22, 0, .02);
const AIM_DIR = new THREE.Vector3(-1, 0, 0);
const DRAW_FULL = .72;
function updateString(b, p) {
  const g = b.bow;
  if (!b.string) {
    const sm = new THREE.MeshBasicMaterial({ color: 0x2a2118 });
    b.string = { top: new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 4), sm), bot: new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 4), sm) };
    b.string.top.name = 'bow-string-t'; b.string.bot.name = 'bow-string-b';
    b.nockArrow = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1, 5), new THREE.MeshStandardMaterial({ color: 0xd8c9a8, roughness: .7 }));
    b.nockArrow.name = 'bow-nocked-arrow';
    // Element bows nock a glowing head in their colour (bow-look.js).
    const ac = g.userData.arrowCol, gr = g.userData.grade || 1;
    if (ac != null && g.userData.elem !== 'raw') {
      const head = new THREE.Mesh(new THREE.ConeGeometry(.022 + gr * .006, .09, 5), new THREE.MeshStandardMaterial({ color: ac, emissive: ac, emissiveIntensity: .6 + gr * .4, flatShading: true }));
      head.name = 'bow-nocked-head'; head.position.y = .54; b.nockArrow.add(head);
    }
    g.add(b.string.top, b.string.bot, b.nockArrow);
  }
  const sock = b.socket; sock.updateWorldMatrix(true, false);
  // Palm contact, not wrist bone origin. Aiming clips are already fully drawn.
  // No max-length clamp or temporal lag may detach nock from the string hand.
  const palm = b.bones.RightHand.getWorldPosition(V()).add(b.bones.RightHandMiddle1.getWorldPosition(V())).multiplyScalar(.5);
  const hand = sock.worldToLocal(palm);
  const releaseAt = p.cur?.h0 ?? 0;
  const released = (p.state === 'atk' || p.state === 'roll' && p.rollShot) && p.t >= (p.rollShot?.at ?? releaseAt);
  const held = !released && (['idle','charge','atk'].includes(p.state) || p.state==='roll' && p.rollShot) && !(croll(p) && p.t < CROLL.tumble * .8);
  const nock = held ? hand : TIP_M;
  b.nockPos = nock.clone(); b.stringHeld = held;
  b.draw = held ? clamp(TIP_M.distanceTo(nock) / DRAW_FULL,0,1) : 0;
  const setLink = (m, a, c) => {
    const d = c.clone().sub(a), len = Math.max(d.length(), 1e-4);
    m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, len, 1);
    m.quaternion.setFromUnitVectors(Y, d.normalize()); m.visible = true;
  };
  setLink(b.string.top, TIP_T, nock); setLink(b.string.bot, TIP_B, nock);
  const ad = b.draw > .1 ? TIP_M.clone().sub(nock).normalize() : AIM_DIR;
  b.nockArrow.visible = held;
  b.nockArrow.position.copy(nock).addScaledVector(ad, .31);
  b.nockArrow.scale.set(1, .62, 1);
  b.nockArrow.quaternion.setFromUnitVectors(Y, ad);
}

export function syncHunterBow(p, H, dt, clock = 0) {
  const b = H.bow; if (!b) return false;
  b.pose?.restore();
  restoreBowChargeWalk(b);
  restoreNormalPose(b);
  H.root.position.set(p.x || 0, 0, p.z || 0); H.root.rotation.y = (croll(p) ? crollYaw(p) : rshot(p) ? rollShotYaw(p) : (p.yaw || 0)) + (p.spin || 0);
  H.root.visible = !(p.inv > 0 && p.state !== 'roll' && Math.floor(clock * 20) % 2 === 0);
  const wanted = bowClipName(p), name = wanted === 'walk' ? 'walkF' : wanted, action = b.actions[name], meta = BOW_CLIPS[name] || { duration: action ? action.getClip().duration : 1 };
  const restart = b.key !== wanted || normalRestart(b,p);
  if (restart) {
    // Out of the counter's tumble into the shot: a short blend, not a cut.
    const immediate = (p.state === 'atk' && !(croll(p) && b.key === 'roll')) || !b.key;
    for (const a of Object.values(b.actions)) if (a !== action && (immediate || !a._walk)) { if (immediate) { a.stop(); a.enabled=false; a._walk=false; } else a.fadeOut(.1); }
    if (action) {
      action.reset(); action.paused = true; action.enabled = true; action.setEffectiveWeight(1); action.play();
      if (!immediate) action.fadeIn(.1);
    }
    b.key = wanted;
  }
  b.lastT = p.t; b.combo = p.combo;
  let time = bowClipTime(p, name, meta);
  if (p.state === 'idle' && !p.moving) { b.idleTime += Math.max(0, dt); time = b.idleTime % meta.duration; }
  if (wanted === 'walk') {
    // Directional strafe blend from velocity in aim-local frame.
    let f = 0, s = 0;
    if (b.lastPos && dt > 0) {
      const dx = p.x - b.lastPos.x, dz = p.z - b.lastPos.z, d = Math.hypot(dx, dz);
      if (d > 1e-4) { const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw); f = (dx * sy + dz * cy) / d; s = (dx * cy - dz * sy) / d; }
    }
    const w = { walkF: Math.max(0, f), walkB: Math.max(0, -f), walkL: Math.max(0, s), walkR: Math.max(0, -s) };
    const sum = w.walkF + w.walkB + w.walkL + w.walkR || 1;
    for (const k in w) {
      const a = b.actions[k]; if (!a) continue; a._walk = true;
      const target = w[k] / sum, cur = b.dirW[k] + (target - b.dirW[k]) * Math.min(1, dt * 10);
      b.dirW[k] = cur; a.enabled = true; a.setEffectiveWeight(cur);
      if (!a.isRunning()) { a.reset().play(); a.paused = true; }
      a.time = (time / meta.duration) * (BOW_CLIPS[k]?.duration || 1);
    }
  } else for (const k in b.dirW) { const a = b.actions[k]; if (a && a._walk) { a.fadeOut(.1); a._walk = false; } b.dirW[k] = 0; }
  if (action && wanted !== 'walk') { action.time = time; b.clipTime = time; } else if (wanted === 'walk') b.clipTime = time;
  b.lastPos = { x: p.x, z: p.z };
  // R14 already baked recovery once. Zero-first presentation floor owns only
  // toe support, not cloth/body collision, and never mutates the sim root.
  if (b.erika) b.model.position.y = 0;
  b.mixer.update(Math.max(0, dt));
 blendNormalPose(b,p,restart);
  applyBowChargeWalk(b,p,dt);
  b.pose?.apply(p,dt);
  if (b.erika) {
    b.model.updateWorldMatrix(true,true);
    b.model.position.y = Math.max(0,-Math.min(...['LeftToeBase','RightToeBase'].map(n=>b.bones[n].getWorldPosition(V()).y)));
  } else groundRecovery(b,p);
  // Geometry bends +X toward the tips/string. Point +X back toward the
  // string hand, not arbitrary hand-local X (which put string over the grip).
  // Keep a vertical limb axis in the palm-to-palm plane.
  b.model.updateWorldMatrix(true,true);
  const left = b.socket.getWorldPosition(V());
  const right = b.bones.RightHand.getWorldPosition(V()).add(b.bones.RightHandMiddle1.getWorldPosition(V())).multiplyScalar(.5);
  const x = right.sub(left).normalize();
  const y = Y.clone().addScaledVector(x,-x.y).normalize();
  const z = x.clone().cross(y).normalize(); y.copy(z).cross(x).normalize();
  const world = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
  b.socket.quaternion.copy(b.bones.LeftHand.getWorldQuaternion(Q()).invert().multiply(world));
  b.bow.visible = !UNARMED.includes(p.state) || p.state==='roll' && !!p.rollShot;
  if (b.bow.visible) b.bow.userData.tick?.(clock);
  if (b.bow.visible) updateString(b, p);
  return true;
}
