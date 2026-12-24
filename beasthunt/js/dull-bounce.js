// Bounce off a hard part (2026-12-24, hit-feel round #79, view only). A blow on a hard part
// ("dull": the part takes under 90%) only showed a smaller number and a faint grey blink, so
// a player could not feel why the damage dropped. Now the local hunter's melee blade glances:
// white-grey sparks fly back toward the hunter, a short hard stop and shake, and the body is
// knocked back a hand's width (upper body tipping back, head with it) and comes forward again.
// Heavier blades bounce harder; the bow never bounces. Nothing in the fight changes.
import * as THREE from 'three';

export const BOUNCE = Object.freeze({ life: .26, peak: .05, push: .1, spine: .18, head: .12, stop: .05, shake: .16, sparks: 8 });
const WEIGHT = Object.freeze({ gs: 1, kt: .9, hm: .8, db: .7, ln: .6, bow: 0 });
export const bounceWeight = (weapon) => WEIGHT[weapon] ?? .7;
export const isDull = (e) => String(e?.cls || '').split(' ').includes('dull');
// Strength `t` seconds after the glance: a quick kick, then eased back.
export function bounceEnv(t) {
  if (!(t >= 0) || t >= BOUNCE.life) return 0;
  if (t < BOUNCE.peak) return t / BOUNCE.peak;
  const k = (t - BOUNCE.peak) / (BOUNCE.life - BOUNCE.peak); return (1 - k) * (1 - k);
}
// Pushback of the drawn body along its back, in metres.
export const bouncePush = (w, t, reduced = false) => (reduced ? 0 : BOUNCE.push * w * bounceEnv(t));

export function clearBounce(H) {
  const s = H?.bounce; if (!s?.applied) return;
  for (const j of s.joints) j.bone.quaternion.copy(j.raw);
  s.applied = false;
}
const qa = new THREE.Quaternion(), ax = new THREE.Vector3(1, 0, 0);
// Upper body tips back with the glance (negative X on the Mixamo spine leans back).
export function settleBounce(H, w, t, reduced = false) {
  const rig = H?.gs || H?.db || H?.bow || H?.ln, B = rig?.bones;
  if (!B?.Spine || !B?.Spine1 || !B?.Spine2 || !B?.Head) { if (H) H.bounce = null; return 0; }
  let s = H.bounce;
  if (!s || s.rig !== rig) s = H.bounce = { rig, joints: ['Spine', 'Spine1', 'Spine2', 'Head'].map((n) => ({ n, bone: B[n], raw: new THREE.Quaternion() })) };
  const e = w * bounceEnv(t) * (reduced ? .5 : 1); if (e <= 0) return 0;
  for (const j of s.joints) {
    j.raw.copy(j.bone.quaternion);
    j.bone.quaternion.multiply(qa.setFromAxisAngle(ax, -(j.n === 'Head' ? BOUNCE.head : BOUNCE.spine / 3) * e));
  }
  s.applied = true; return e;
}
