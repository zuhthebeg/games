// Blade trail by combo stage (2026-12-24, hit-feel round #73, view only). The dual blades' and the
// katana's swing ribbons were the same short, same-coloured arc on every cut, so a chain did not
// build up to anything until the hit marks. Now the ribbon grows with the combo: an opener leaves
// a short, softer arc, each later stage a longer and brighter one, and the closing cut (a combo
// finisher, a counter or a draw) the longest, with a white-hot edge.
import * as THREE from 'three';
import { RibbonTrail } from './weapon-fx.js?v=20261225bh338';

export const BLADE_TRAIL = Object.freeze({
  n: 12,                                  // samples a ribbon can hold
  len: [7, 6, 8, 10, 12],                 // by combo stage 0..4 (0: a move outside the chain)
  bright: [.9, .72, .85, 1, 1],
  white: [0, 0, 0, .14, .3],
  fin: { len: 12, bright: 1, white: .42 },
});
const clampStage = (s) => Math.max(0, Math.min(4, s | 0));
// How a swing's ribbon looks: sample count, brightness and how far toward white.
export function bladeTrailLook(p) {
  const a = p?.cur;
  if (a?.finisher || a?.draw || a?.drawCounter || a?.riposte || p?.counter) return { ...BLADE_TRAIL.fin };
  const s = clampStage(p?.comboStage);
  return { len: BLADE_TRAIL.len[s], bright: BLADE_TRAIL.bright[s], white: BLADE_TRAIL.white[s] };
}
// Hammer trail (#94): the hammer's ribbon was one fixed arc on every blow. It now follows the same
// combo build-up, and a charged release grows with its charge tier (side swing, rising strike, full
// slam); the bat spin and a counter draw the full white-hot arc. tier: hammerTier(p) (-1 if none).
export const HAMMER_TRAIL = Object.freeze({ len: Object.freeze([8, 10, 12]), bright: Object.freeze([.85, .95, 1]), white: Object.freeze([0, .14, .36]) });
export function hammerTrailLook(p, tier = -1) {
  if (p?.state === 'charge' || p?.cur?.sw === 'bat') return { ...BLADE_TRAIL.fin };
  if (tier >= 0) { const k = Math.min(2, tier | 0); return { len: HAMMER_TRAIL.len[k], bright: HAMMER_TRAIL.bright[k], white: HAMMER_TRAIL.white[k] }; }
  return bladeTrailLook(p);
}
const tint = new THREE.Color(), white = new THREE.Color(0xffffff);
// The colour a ribbon is drawn in for a look: toward white, then scaled.
export function bladeTrailColor(color, look) {
  if (!look) return color;
  return tint.setHex(color).lerp(white, look.white).multiplyScalar(look.bright).getHex();
}
export class BladeTrail extends RibbonTrail {
  constructor(scene) { super(scene, BLADE_TRAIL.n); }
  update(dt, pair, active, color, look = null) {
    if (active && look && this.samples.length >= look.len) this.samples.length = Math.max(1, look.len - 1);
    super.update(dt, pair, active, active ? bladeTrailColor(color, look) : color);
  }
}
