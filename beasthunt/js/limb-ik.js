import * as THREE from 'three';
// View-only pose helpers for skinned hunters (2026-12-13). They write bone
// rotations AFTER the mixer evaluated a frame and remember what they touched,
// so the next frame can put the clip's own values back before the mixer runs.
// Nothing here reads or writes simulation, wire or input state.
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
const wp = (o, v) => o.getWorldPosition(v);

// Remembers the clip's local transforms of the bones an overlay touches, so
// the next frame starts from the clip again (paused mixers may skip writes).
export class PoseScratch {
  constructor() { this.rows = []; this.applied = false; }
  begin(bones) {
    if (this.rows.length !== bones.length || this.rows.some((r, i) => r.b !== bones[i])) this.rows = bones.map(b => ({ b, q: new THREE.Quaternion(), p: new THREE.Vector3() }));
    for (const r of this.rows) { r.q.copy(r.b.quaternion); r.p.copy(r.b.position); }
    this.applied = true;
  }
  restore() { if (!this.applied) return; for (const r of this.rows) { r.b.quaternion.copy(r.q); r.b.position.copy(r.p); } this.applied = false; }
}

// Rotate a bone by a world-space delta (applied before its current world rotation).
export function rotateWorld(bone, delta) {
  bone.updateWorldMatrix(true, false);
  const parent = bone.parent.getWorldQuaternion(_q2);
  const world = bone.getWorldQuaternion(_q3).premultiply(delta);
  bone.quaternion.copy(parent.invert().multiply(world));
  bone.updateWorldMatrix(false, true);
}
// Turn a bone so its child moves from where it is toward `to` (world).
export function swing(bone, child, to, weight = 1) {
  const o = wp(bone, _a), from = wp(child, _b).sub(o).normalize(), want = _c.copy(to).sub(o).normalize();
  _q.setFromUnitVectors(from, want);
  if (weight < 1) _q.slerp(_q2.identity(), 1 - weight);
  rotateWorld(bone, _q.clone());
}
// Two-bone IK: upper/lower/end bones, world target and pole hint. The elbow
// (or knee) bends toward the pole. Lengths come from the current pose.
export function twoBone(upper, lower, end, target, pole, weight = 1) {
  if (weight <= 0) return;
  upper.updateWorldMatrix(true, true);
  const s = wp(upper, new THREE.Vector3()), e = wp(lower, new THREE.Vector3()), w = wp(end, new THREE.Vector3());
  const la = e.distanceTo(s), lb = w.distanceTo(e);
  const goal = new THREE.Vector3().lerpVectors(w, target, weight);
  const dir = goal.clone().sub(s); let d = dir.length(); if (d < 1e-5) return; dir.divideScalar(d);
  d = THREE.MathUtils.clamp(d, Math.abs(la - lb) + 1e-4, la + lb - 1e-4);
  const cosA = THREE.MathUtils.clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  const perp = _d.copy(pole).addScaledVector(dir, -pole.dot(dir));
  if (perp.lengthSq() < 1e-8) perp.copy(e).sub(s).addScaledVector(dir, -_e.copy(e).sub(s).dot(dir));
  perp.normalize();
  const elbow = s.clone().addScaledVector(dir, la * cosA).addScaledVector(perp, la * sinA);
  swing(upper, lower, elbow);
  swing(lower, end, s.addScaledVector(dir, d));
}
// Orient `end` so a tool held in it points along wantDir with its flat/edge
// axis along wantEdge. toolTip/toolEdge are functions returning world vectors
// of the tool's current long axis and edge axis.
export function aimTool(end, tool, tipLocal, edgeLocal, wantDir, wantEdge, weight = 1) {
  if (weight <= 0) return;
  tool.updateWorldMatrix(true, false);
  const base = wp(tool, new THREE.Vector3());
  const cur = tool.localToWorld(tipLocal.clone()).sub(base).normalize();
  const want = wantDir.clone().normalize();
  const q1 = new THREE.Quaternion().setFromUnitVectors(cur, want);
  if (wantEdge) {
    const edge = edgeLocal.clone().transformDirection(tool.matrixWorld).applyQuaternion(q1);
    const ew = wantEdge.clone().addScaledVector(want, -wantEdge.dot(want));
    const ec = edge.addScaledVector(want, -edge.dot(want));
    if (ew.lengthSq() > 1e-6 && ec.lengthSq() > 1e-6) {
      ew.normalize(); ec.normalize(); if (ec.dot(ew) < 0) ew.negate(); // both edges cut: take the short roll
      const ang = Math.atan2(ec.clone().cross(ew).dot(want), ec.dot(ew));
      q1.premultiply(new THREE.Quaternion().setFromAxisAngle(want, ang));
    }
  }
  if (weight < 1) q1.slerp(new THREE.Quaternion(), 1 - weight);
  rotateWorld(end, q1);
}
// Additive local rotation in the bone's parent frame around a world axis.
export function twist(bone, axisWorld, angle) {
  if (!angle) return;
  rotateWorld(bone, _q.setFromAxisAngle(axisWorld, angle).clone());
}
// Lower the hips by `drop` metres (world) and keep each foot where it was.
export function crouch(bones, drop, forwardWorld, weight = 1) {
  const d = drop * weight; if (d <= 1e-4) return;
  const hips = bones.Hips; hips.updateWorldMatrix(true, true);
  const feet = ['Left', 'Right'].map(s => ({ s, p: wp(bones[s + 'Foot'], new THREE.Vector3()), q: bones[s + 'Foot'].getWorldQuaternion(new THREE.Quaternion()) }));
  const hw = wp(hips, new THREE.Vector3()), want = hw.clone(); want.y -= d;
  const local = hips.parent.worldToLocal(want.clone()), now = hips.parent.worldToLocal(hw.clone());
  hips.position.add(local.sub(now)); hips.updateWorldMatrix(false, true);
  for (const f of feet) {
    const up = bones[f.s + 'UpLeg'], lo = bones[f.s + 'Leg'], ft = bones[f.s + 'Foot'];
    const side = wp(up, new THREE.Vector3()).sub(hw).setY(0).normalize();
    twoBone(up, lo, ft, f.p, forwardWorld.clone().multiplyScalar(1).addScaledVector(side, .35));
    ft.updateWorldMatrix(true, false);
    const pq = ft.parent.getWorldQuaternion(new THREE.Quaternion());
    ft.quaternion.copy(pq.invert().multiply(f.q)); ft.updateWorldMatrix(false, true);
  }
}
