// Spirit stand feel (2026-12-24, hit-feel round #76, view only). Letting the spirit bar out gave
// a burst at the moment and a few sim sparks, then for ten seconds the hunter looked and hit the
// same as ever, so the stand was easy to forget. Now, while it runs, the hunter you play glows a
// slow-pulsing gold (one tint on its own materials, the beast hit flash's shader trick), and
// every blow lands heavier: a gold ring and streak at the hit, a longer stop and a harder shake.
// Solo only for the glow, since co-op hunters can share materials with yours.
export const SPIRIT_FEEL = Object.freeze({ glow: .13, pulse: .07, hz: 1.6, col: 0xffb347, stop: 1.3, shake: .08, ring: 1.6 });
// Glow strength at time t (0 when the stand is not running).
export const spiritGlow = (on, t, reduced = false) => (!on ? 0 : SPIRIT_FEEL.glow + (reduced ? 0 : SPIRIT_FEEL.pulse * (.5 + .5 * Math.sin(t * SPIRIT_FEEL.hz * Math.PI * 2))));
// What a blow during the stand adds: stop and shake to apply on top of the weapon's own.
export const spiritHitFeel = (stop = 0, shake = 0) => ({ stop: Math.max(stop * SPIRIT_FEEL.stop, .03), shake: shake + SPIRIT_FEEL.shake });
