// Wounded hunter (round #59, view only). Low on health, the hunter stops standing tall: the back
// rounds forward, the chest heaves with hard breaths (faster the closer to fainting), and walking
// takes on a limp sway. The screen edge pulses red for the hunter you play. A potion or regained
// health eases it all away. Only while free (standing or walking), like the head turn.
import * as THREE from 'three';

export const WOUND = Object.freeze({ from: .35, full: .12, hunch: .32, breath: .07, hz: [.75, 1.4], sway: .09, swayHz: .9, rate: 3 });

// 0 above WOUND.from of max health, 1 at WOUND.full or below; dead or fainted hunters 0.
export function woundLevel(p) {
  if (!p || !(p.maxHp > 0) || p.hp <= 0 || p.state === 'dead') return 0;
  const f = p.hp / p.maxHp;
  return Math.max(0, Math.min(1, (WOUND.from - f) / (WOUND.from - WOUND.full)));
}
// Spine bend at time t for wound level w: forward hunch plus a breath; sway when walking.
export function woundBend(w, t, moving = false, reduced = false) {
  if (w <= 0) return { pitch: 0, roll: 0 };
  const hz = WOUND.hz[0] + (WOUND.hz[1] - WOUND.hz[0]) * w;
  const breath = reduced ? 0 : Math.sin(t * hz * Math.PI * 2) * WOUND.breath * w;
  const roll = moving && !reduced ? Math.sin(t * WOUND.swayHz * Math.PI * 2) * WOUND.sway * w : 0;
  return { pitch: WOUND.hunch * w + breath, roll };
}
const free = (p) => !!p && p.state === 'idle' && !p.spin && !p.cur;

export function clearWound(H) {
  const s = H?.wound; if (!s?.applied) return;
  for (const j of s.joints) j.bone.quaternion.copy(j.raw);
  s.applied = false;
}
const qa = new THREE.Quaternion(), ea = new THREE.Euler(0, 0, 0, 'YXZ');
export function settleWound(H, p, dt, reduced = false, clock = 0) {
  const rig = H?.gs || H?.db || H?.bow || H?.ln, B = rig?.bones;
  if (!B?.Spine || !B?.Spine1 || !B?.Spine2) { if (H) H.wound = null; return 0; }
  let s = H.wound;
  if (!s || s.rig !== rig) s = H.wound = { rig, w: 0, joints: [B.Spine, B.Spine1, B.Spine2].map((bone) => ({ bone, raw: new THREE.Quaternion() })) };
  const want = free(p) ? woundLevel(p) : 0;
  s.w += (want - s.w) * (1 - Math.exp(-WOUND.rate * Math.min(Math.max(dt, 0), .1)));
  if (s.w < 1e-3) return 0;
  const b = woundBend(s.w, clock, !!p.moving, reduced);
  s.joints.forEach((j) => {
    j.raw.copy(j.bone.quaternion);
    // Mixamo spine: local X bends forward (+), local Z rolls side to side. Spread over three joints.
    ea.set(b.pitch / 3, 0, b.roll / 3); j.bone.quaternion.multiply(qa.setFromEuler(ea));
  });
  s.applied = true; return s.w;
}
