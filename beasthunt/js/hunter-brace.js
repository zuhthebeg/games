// Roar brace (2026-12-24, character round #77, view only). A beast's roar played its sound and
// shook the camera, but the hunter stood through it with the idle loop as if nothing happened.
// Now a free (standing or walking) hunter near a roaring beast braces: hunches a little, tucks
// the head and throws the free forearm up across the face, then lets go when the roar ends. It
// changes nothing in the fight; the roar still stuns no one. The arm is aimed in world space,
// so it works on every rig, the same way the victory pose raises the weapon.
import * as THREE from 'three';

export const BRACE = Object.freeze({ reach: 22, rateIn: 12, rateOut: 5, spine: .16, head: .26, up: .7, fwd: .75, across: .55, fore: .85 });
const free = (p) => !!p && p.state === 'idle' && !p.spin && !p.cur;
// The arm that covers the face: the empty hand, so the bow hand stays on the bow.
export const braceArm = (weapon) => (weapon === 'bow' ? 'Right' : 'Left');
// Weight wanted: 1 while a beast within reach roars at a free hunter.
export function braceWant(m, p) {
  if (!m || m.state !== 'roar' || !free(p)) return 0;
  return Math.hypot((m.x || 0) - p.x, (m.z || 0) - p.z) <= BRACE.reach ? 1 : 0;
}

export function clearBrace(H) {
  const s = H?.brace; if (!s?.applied) return;
  for (const j of s.joints) j.bone.quaternion.copy(j.raw);
  s.applied = false;
}
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), ax = new THREE.Vector3(1, 0, 0), right = new THREE.Vector3(), fwd = new THREE.Vector3(), tgt = new THREE.Vector3(), tgt2 = new THREE.Vector3();
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), qp = new THREE.Quaternion(), ident = new THREE.Quaternion();
function aim(bone, child, target, w) {
  bone.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
  bone.getWorldPosition(v1); child.getWorldPosition(v2); v2.sub(v1); if (v2.lengthSq() < 1e-10) return;
  qa.setFromUnitVectors(v2.normalize(), target); qb.copy(ident).slerp(qa, w);
  bone.getWorldQuaternion(qc); bone.parent.getWorldQuaternion(qp);
  bone.quaternion.copy(qp.invert().multiply(qb).multiply(qc));
}
// Pose after the animation (and after the other overlays). Returns the weight used.
export function settleBrace(H, p, m, dt, reduced = false) {
  const rig = H?.gs || H?.db || H?.bow || H?.ln, B = rig?.bones, side = braceArm(p?.weapon);
  const need = ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head', side + 'Arm', side + 'ForeArm', side + 'Hand'];
  if (!B || need.some((n) => !B[n])) { if (H) H.brace = null; return 0; }
  let s = H.brace;
  if (!s || s.rig !== rig || s.side !== side) s = H.brace = { rig, side, w: 0, joints: need.slice(0, 7).map((n) => ({ bone: B[n], raw: new THREE.Quaternion() })) };
  const want = braceWant(m, p), k = want > s.w ? BRACE.rateIn : BRACE.rateOut;
  s.w = reduced ? want : s.w + (want - s.w) * (1 - Math.exp(-k * Math.min(Math.max(dt, 0), .1)));
  if (s.w < 1e-3) { s.w = 0; return 0; }
  for (const j of s.joints) j.raw.copy(j.bone.quaternion);
  const w = s.w;
  for (const [n, a] of [['Spine', BRACE.spine / 3], ['Spine1', BRACE.spine / 3], ['Spine2', BRACE.spine / 3], ['Neck', BRACE.head * .4], ['Head', BRACE.head * .6]]) B[n].quaternion.multiply(qa.setFromAxisAngle(ax, a * w));
  H.root.updateWorldMatrix(true, false);
  const e = H.root.matrixWorld.elements; right.set(-e[0], -e[1], -e[2]).normalize(); fwd.set(e[8], e[9], e[10]).normalize();
  // Upper arm forward and up toward the face; the forearm then crosses in front of it.
  const out = side === 'Right' ? 1 : -1;
  tgt.set(0, BRACE.up * .55, 0).addScaledVector(fwd, BRACE.fwd).addScaledVector(right, out * .25).normalize();
  tgt2.set(0, BRACE.up, 0).addScaledVector(right, -out * BRACE.across).addScaledVector(fwd, .2).normalize();
  aim(B[side + 'Arm'], B[side + 'ForeArm'], tgt, w);
  aim(B[side + 'ForeArm'], B[side + 'Hand'], tgt2, w * BRACE.fore);
  s.applied = true; return w;
}
