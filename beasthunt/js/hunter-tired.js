// Out of breath (2026-12-25, character round #83, view only). Running the stamina bar dry only
// showed on the HUD bar, so the hunter on screen looked as fresh as ever. Now a standing or
// walking hunter whose stamina is low hunches a little and heaves for breath, faster the emptier
// the bar, with the head dipping on each breath; it eases off once stamina is back over a third.
// It stacks with the wounded hunch (low health) and lets go during attacks, rolls and staggers.
import * as THREE from 'three';

export const TIRED = Object.freeze({ on: 25, off: 40, hunch: .24, heave: .08, head: .16, hz: [1.6, 2.6], rate: 5 });
const free = (p) => !!p && p.state === 'idle' && !p.spin && !p.cur;
// Wanted weight from stamina with hysteresis: full below `on`, gone above `off`, held between.
export function tiredWant(p, was = 0) {
  if (!free(p) || !Number.isFinite(p.st)) return 0;
  if (p.st <= TIRED.on) return 1;
  if (p.st >= TIRED.off) return 0;
  return was > .5 ? 1 : 0;
}
// Breaths per second: faster the emptier the bar.
export const tiredHz = (st) => TIRED.hz[0] + (TIRED.hz[1] - TIRED.hz[0]) * Math.max(0, Math.min(1, 1 - (st || 0) / TIRED.on));

export function clearTired(H) {
  const s = H?.tired; if (!s?.applied) return;
  for (const j of s.joints) j.bone.quaternion.copy(j.raw);
  s.applied = false;
}
const qa = new THREE.Quaternion(), ax = new THREE.Vector3(1, 0, 0);
export function settleTired(H, p, dt, reduced = false) {
  const rig = H?.gs || H?.db || H?.bow || H?.ln, B = rig?.bones;
  if (!B?.Spine || !B?.Spine1 || !B?.Spine2 || !B?.Head) { if (H) H.tired = null; return 0; }
  let s = H.tired;
  if (!s || s.rig !== rig) s = H.tired = { rig, w: 0, ph: 0, joints: ['Spine', 'Spine1', 'Spine2', 'Head'].map((n) => ({ n, bone: B[n], raw: new THREE.Quaternion() })) };
  const d = Math.min(Math.max(dt, 0), .1), want = tiredWant(p, s.w);
  s.w += (want - s.w) * (1 - Math.exp(-TIRED.rate * d)); s.ph += d * tiredHz(p?.st) * Math.PI * 2;
  if (s.w < 1e-3) { s.w = 0; return 0; }
  const breath = reduced ? 0 : Math.sin(s.ph), w = s.w;
  for (const j of s.joints) {
    j.raw.copy(j.bone.quaternion);
    const a = j.n === 'Head' ? TIRED.head * (.5 + .5 * breath) : TIRED.hunch / 3 + (j.n === 'Spine' ? 0 : TIRED.heave / 2 * breath);
    j.bone.quaternion.multiply(qa.setFromAxisAngle(ax, a * w));
  }
  s.applied = true; return w;
}
