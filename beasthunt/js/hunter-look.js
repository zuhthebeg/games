// Hunter head turn (round #50, view only). While the hunter stands or walks, the neck and head
// turn toward the monster's head, so the hunter keeps an eye on it instead of staring ahead.
// When the monster starts an attack the head turns faster. Behind the hunter, or during any
// attack, roll, hit or other action, the head eases back to the animation.
import * as THREE from 'three';

export const LOOK = Object.freeze({ yaw: 1.1, walkYaw: .7, back: 2.3, up: .45, down: .3, rate: 5, snap: 13, neck: .4 });

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// How far to turn the head (radians): yaw left/right of the body, pitch up (+) or down.
// Zero when the target is behind the hunter, so the neck never twists round.
export function lookAngles(hx, hy, hz, bodyYaw, tx, ty, tz, moving = false) {
  const d = wrap(Math.atan2(tx - hx, tz - hz) - bodyYaw);
  if (Math.abs(d) > LOOK.back) return { yaw: 0, pitch: 0 };
  const lim = moving ? LOOK.walkYaw : LOOK.yaw, flat = Math.hypot(tx - hx, tz - hz) || 1;
  return { yaw: clamp(d, -lim, lim), pitch: clamp(Math.atan2(ty - hy, flat), -LOOK.down, LOOK.up) };
}

// Only a hunter who is free (idle, standing or walking) looks around.
export const canLook = (p) => !!p && p.state === 'idle' && !p.spin && !p.cur;

export function clearLook(H) {
  const l = H?.look; if (!l?.applied) return;
  for (const j of l.joints) j.bone.quaternion.copy(j.raw);
  l.applied = false;
}

const qa = new THREE.Quaternion(), ea = new THREE.Euler(0, 0, 0, 'YXZ');
// target: {x, y, z} of the monster's head, or null. alert: the monster is attacking.
export function settleLook(H, p, target, dt, reduced, alert = false) {
  const rig = H.gs || H.db || H.bow || H.ln;
  const neck = rig?.bones?.Neck, head = rig?.bones?.Head;
  if (!neck || !head || reduced) { H.look = null; return; }
  let l = H.look;
  if (!l || l.rig !== rig) l = H.look = { rig, yaw: 0, pitch: 0, joints: [neck, head].map(bone => ({ bone, raw: new THREE.Quaternion() })) };
  let want = { yaw: 0, pitch: 0 };
  if (target && canLook(p)) {
    const hy = 1.6;
    want = lookAngles(p.x, hy, p.z, H.root.rotation.y, target.x, target.y, target.z, !!p.moving);
  }
  const k = 1 - Math.exp(-(alert ? LOOK.snap : LOOK.rate) * Math.min(dt, .1));
  l.yaw += (want.yaw - l.yaw) * k; l.pitch += (want.pitch - l.pitch) * k;
  if (Math.abs(l.yaw) < 1e-3 && Math.abs(l.pitch) < 1e-3) return;
  l.joints.forEach((j, i) => {
    const s = i ? 1 - LOOK.neck : LOOK.neck;
    j.raw.copy(j.bone.quaternion);
    // Mixamo neck/head: local Y runs up the spine (turn), local X across (nod; negative looks up).
    ea.set(-l.pitch * s, l.yaw * s, 0); j.bone.quaternion.multiply(qa.setFromEuler(ea));
  });
  l.applied = true;
}
