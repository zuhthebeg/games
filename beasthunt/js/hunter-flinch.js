// Hit flinch by direction (2026-12-24, motion round #78, view only). Every light hit played the
// same "hit" clip, so a blow from the side or from behind looked exactly like one from the front.
// Now, for the short hit stagger, the upper body is thrown the way the blow pushed it: back from
// a blow in front, forward from one behind, sideways from one at the side, with the head
// snapping a little further, then it settles back as the stagger ends. The direction is the
// knock-back the sim already gives the hunter (p.kbx/kbz); with none it reads as a blow in front.
import * as THREE from 'three';

export const FLINCH = Object.freeze({ dur: .42, peak: .12, pitch: .34, roll: .3, twist: .14, head: 1.5 });
// How far into the stagger the throw is: up fast to the peak, then eased out.
export function flinchEnv(t) {
  if (!(t >= 0) || t >= FLINCH.dur) return 0;
  if (t < FLINCH.peak) return t / FLINCH.peak;
  const k = (t - FLINCH.peak) / (FLINCH.dur - FLINCH.peak); return (1 - k) * (1 - k);
}
// Push direction in the hunter's frame: back (>0 thrown backward) and side (>0 thrown to its right).
// `yaw` is the drawn facing; forward is (sin, cos) and the hunter's right is (-cos, sin).
export function flinchDir(kbx, kbz, yaw) {
  const l = Math.hypot(kbx || 0, kbz || 0); if (l < 1e-6) return { back: 1, side: 0 };
  const dx = kbx / l, dz = kbz / l, s = Math.sin(yaw), c = Math.cos(yaw);
  return { back: -(dx * s + dz * c), side: -dx * c + dz * s };
}
// Body angles for a stagger `t` seconds in: pitch (>0 forward), roll (>0 to the right), twist.
export function flinchWant(p, yaw) {
  if (!p || p.state !== 'hit') return null;
  const e = flinchEnv(p.t); if (!e) return null;
  const { back, side } = flinchDir(p.kbx, p.kbz, yaw);
  return { pitch: -back * FLINCH.pitch * e, roll: side * FLINCH.roll * e, twist: -side * FLINCH.twist * e };
}

export function clearFlinch(H) {
  const s = H?.flinch; if (!s?.applied) return;
  for (const j of s.joints) j.bone.quaternion.copy(j.raw);
  s.applied = false;
}
const qa = new THREE.Quaternion(), ea = new THREE.Euler(0, 0, 0, 'YXZ');
export function settleFlinch(H, p, reduced = false) {
  const rig = H?.gs || H?.db || H?.bow || H?.ln, B = rig?.bones;
  if (!B?.Spine || !B?.Spine1 || !B?.Spine2 || !B?.Head) { if (H) H.flinch = null; return 0; }
  let s = H.flinch;
  if (!s || s.rig !== rig) s = H.flinch = { rig, joints: ['Spine', 'Spine1', 'Spine2', 'Head'].map((n) => ({ n, bone: B[n], raw: new THREE.Quaternion() })) };
  const w = flinchWant(p, H.root.rotation.y); if (!w) return 0;
  const k = reduced ? .5 : 1;
  for (const j of s.joints) {
    j.raw.copy(j.bone.quaternion);
    const f = j.n === 'Head' ? FLINCH.head / 3 : 1 / 3;
    ea.set(w.pitch * f * k, j.n === 'Head' ? 0 : w.twist / 3 * k, w.roll * f * k);
    j.bone.quaternion.multiply(qa.setFromEuler(ea));
  }
  s.applied = true; return Math.abs(w.pitch) + Math.abs(w.roll);
}
