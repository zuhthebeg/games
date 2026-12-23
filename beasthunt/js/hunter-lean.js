// Turn lean (2026-12-24, motion round #72, view only). A running hunter turned like a weather vane:
// the body yawed round on the spot with the spine bolt upright, however sharp the turn. Now a
// moving, free hunter leans the upper body into a turn (more the faster the facing swings, up to
// `max`), tips a little forward while running, and keeps the head nearer level, then eases back
// upright when the turn ends or the hunter stops. Mixamo spine: local X bends forward, local Z
// rolls; the sign of the roll was checked on the live rigs.
import * as THREE from 'three';

export const LEAN = Object.freeze({ k: .045, max: .2, fwd: .07, rate: 9, rateHz: 12, head: .5 });
const free = (p) => !!p && p.state === 'idle' && !p.spin && !p.cur;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// Target roll (into the turn) and pitch for a yaw rate in rad/s.
export function leanWant(p, yawRate) {
  if (!free(p) || !p.moving) return { roll: 0, pitch: 0 };
  const roll = Math.max(-LEAN.max, Math.min(LEAN.max, -yawRate * LEAN.k));
  return { roll, pitch: LEAN.fwd * Math.min(1, +p.moving || 0) };
}
export function clearLean(H) {
  const s = H?.lean; if (!s?.applied) return;
  for (const j of s.joints) j.bone.quaternion.copy(j.raw);
  s.applied = false;
}
const qa = new THREE.Quaternion(), ea = new THREE.Euler(0, 0, 0, 'YXZ');
// After the animation and the facing ease: lean by how fast the drawn facing turns.
export function settleLean(H, p, dt, reduced = false) {
  const rig = H?.gs || H?.db || H?.bow || H?.ln, B = rig?.bones;
  if (!B?.Spine || !B?.Spine1 || !B?.Head || reduced) { if (H) H.lean = null; return 0; }
  let s = H.lean; const yaw = H.root.rotation.y;
  if (!s || s.rig !== rig) s = H.lean = { rig, yaw, rate: 0, roll: 0, pitch: 0, joints: ['Spine', 'Spine1', 'Head'].map((n) => ({ n, bone: B[n], raw: new THREE.Quaternion() })) };
  const d = Math.min(Math.max(dt, 0), .1);
  if (d > 0) { const r = wrap(yaw - s.yaw) / d; s.rate += (r - s.rate) * (1 - Math.exp(-LEAN.rateHz * d)); }
  s.yaw = yaw;
  const want = leanWant(p, s.rate), k = 1 - Math.exp(-LEAN.rate * d);
  s.roll += (want.roll - s.roll) * k; s.pitch += (want.pitch - s.pitch) * k;
  if (Math.abs(s.roll) < 1e-4 && Math.abs(s.pitch) < 1e-4) return 0;
  for (const j of s.joints) {
    j.raw.copy(j.bone.quaternion);
    if (j.n === 'Head') ea.set(-s.pitch * .5, 0, -s.roll * LEAN.head); else ea.set(s.pitch / 2, 0, s.roll / 2);
    j.bone.quaternion.multiply(qa.setFromEuler(ea));
  }
  s.applied = true; return Math.abs(s.roll) + s.pitch;
}
