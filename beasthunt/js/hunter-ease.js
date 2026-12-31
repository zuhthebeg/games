// Presentation only. Restore the sample before the weapon IK reads it again.
// Undo the final grip layer before restoring the torso that it was built on.
export function clearEase(H) {
  H?.transfer?.scratch.restore();
  const e = H?.ease;
  if (!e?.applied) return;
  for (const j of e.joints) j.bone.quaternion.copy(j.raw);
  e.applied = false;
}

export function settleHunter(H, p, dt, epoch, reduced) {
  const rig = H.gs || H.db || H.bow || H.ln;
  if (!rig?.bones || reduced) { H.ease = null; return; }
  let e = H.ease;
  if (!e || e.rig !== rig || e.epoch !== epoch || dt > .12 ||
      Math.hypot(p.x-e.x,p.z-e.z) > 2.5) {
    const joints = ['Spine','Spine1','Spine2','Neck','Head'].map(n => rig.bones[n]).filter(Boolean)
      .map(bone => ({bone, raw:bone.quaternion.clone(), displayed:bone.quaternion.clone(), from:bone.quaternion.clone()}));
    e = H.ease = {rig,epoch,joints,yaw:p.yaw,age:1,state:p.state,moving:!!p.moving};
  }
  const free = p.state === 'idle' && !p.spin;
  if (!free) { e.age=1; e.yaw=p.yaw; }
  else {
    if (e.moving !== !!p.moving || e.state !== 'idle') {
      e.age=0;
      for (const j of e.joints) j.from.copy(j.displayed);
    }
    const delta = Math.atan2(Math.sin(p.yaw-e.yaw), Math.cos(p.yaw-e.yaw));
    // Shortest arc. The maximum-rate term prevents a long tail on a reversal.
    const distance = Math.abs(delta);
    const step = Math.min(distance, Math.max(10*dt,distance*(1-Math.exp(-18*dt))));
    e.yaw = p.yaw - delta + Math.sign(delta)*step;
    H.root.rotation.y = e.yaw;
    e.age += dt;
  }
  const t = Math.min(1,e.age/.13);
  for (const j of e.joints) {
    const q=j.bone.quaternion;
    j.raw.copy(q);
    if (t<1) q.slerp(j.from,1-t*t*(3-2*t));
    j.displayed.copy(q);
  }
  e.applied = t<1;
  e.state=p.state; e.moving=!!p.moving; e.x=p.x; e.z=p.z;
}
