// Victory pose (2026-12-24, character round #71, view only). The beast fell and the hunter just
// stood there with the idle loop until the result card came up. Now, a moment after a won hunt's
// kill, a free (standing) hunter straightens the back, looks up and raises the weapon high in the
// weapon hand (the bow in the bow hand), and holds it until the result. The arm is aimed in world
// space, so it works on every rig without knowing its bone axes; the spine and head use the same
// Mixamo axes as the head turn and the wounded hunch.
import * as THREE from 'three';

export const VICTORY = Object.freeze({ delay: 1.1, rate: 4, up: 1, out: .65, fwd: .15, spine: -.12, head: -.3, fore: .6 });
const free = (p) => !!p && p.state === 'idle' && !p.spin && !p.cur;
// Which arm goes up: the bow is held high in the bow hand, every other weapon in the right hand.
export const victoryArm = (weapon) => (weapon === 'bow' ? 'Left' : 'Right');
// Weight wanted `since` seconds after the kill of a won hunt (0 before the delay).
export const victoryWant = (won, since, p) => (won && since >= VICTORY.delay && free(p) ? 1 : 0);

export function clearVictory(H) {
  const s = H?.victory; if (!s?.applied) return;
  for (const j of s.joints) j.bone.quaternion.copy(j.raw);
  s.applied = false;
}
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), ax = new THREE.Vector3(1, 0, 0), right = new THREE.Vector3(), fwd = new THREE.Vector3(), tgt = new THREE.Vector3();
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), qp = new THREE.Quaternion(), ident = new THREE.Quaternion();
// Turn `bone` (by weight w) so the line to `child` points along `target` (world space).
function aim(bone, child, target, w) {
  bone.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
  bone.getWorldPosition(v1); child.getWorldPosition(v2); v2.sub(v1); if (v2.lengthSq() < 1e-10) return;
  qa.setFromUnitVectors(v2.normalize(), target); qb.copy(ident).slerp(qa, w);
  bone.getWorldQuaternion(qc); bone.parent.getWorldQuaternion(qp);
  bone.quaternion.copy(qp.invert().multiply(qb).multiply(qc));
}
// Pose after the animation: `won` the hunt is won with the beast down, `since` seconds since the kill.
export function settleVictory(H, p, dt, won, since, reduced = false) {
  const rig = H?.gs || H?.db || H?.bow || H?.ln, B = rig?.bones, side = victoryArm(p?.weapon);
  const need = ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head', side + 'Arm', side + 'ForeArm', side + 'Hand'];
  if (!B || need.some((n) => !B[n])) { if (H) H.victory = null; return 0; }
  let s = H.victory;
  if (!s || s.rig !== rig || s.side !== side) s = H.victory = { rig, side, w: 0, joints: need.slice(0, 7).map((n) => ({ bone: B[n], raw: new THREE.Quaternion() })) };
  const want = victoryWant(won, since, p);
  s.w = reduced ? want : s.w + (want - s.w) * (1 - Math.exp(-VICTORY.rate * Math.min(Math.max(dt, 0), .1)));
  if (s.w < 1e-3) { s.w = 0; return 0; }
  for (const j of s.joints) j.raw.copy(j.bone.quaternion);
  const w = s.w;
  for (const [n, a] of [['Spine', VICTORY.spine / 3], ['Spine1', VICTORY.spine / 3], ['Spine2', VICTORY.spine / 3], ['Neck', VICTORY.head * .4], ['Head', VICTORY.head * .6]]) B[n].quaternion.multiply(qa.setFromAxisAngle(ax, a * w));
  H.root.updateWorldMatrix(true, false);
  const e = H.root.matrixWorld.elements; right.set(-e[0], -e[1], -e[2]).normalize(); fwd.set(e[8], e[9], e[10]).normalize();
  // The hunter faces local +Z, so its right hand is on local -X.
  tgt.set(0, VICTORY.up, 0).addScaledVector(right, side === 'Right' ? VICTORY.out : -VICTORY.out).addScaledVector(fwd, VICTORY.fwd).normalize();
  aim(B[side + 'Arm'], B[side + 'ForeArm'], tgt, w);
  aim(B[side + 'ForeArm'], B[side + 'Hand'], tgt, w * VICTORY.fore);
  s.applied = true; return w;
}
