// Hammer light-chain hit feel (round #63, view only). The three normal blows all landed with the
// same crush ring and a puff of sparks, whichever way the hammer was travelling. Now each blow
// throws its debris the way it swung: the side swing (light 1) streaks flat and flings grit off to
// the hunter's left, the uppercut (light 2) streaks upright and knocks sparks up into the air, and
// the slam (light 3) blows a low ring of debris out all round the head and stops hardest.
// side: +1 = the hunter's left (yaw + PI/2), 0 = straight ahead; up = upward speed; all = all round.
const LIGHT = Object.freeze({
  h: { roll: .12, len: 2.9, jets: [{ side: 1, n: 7, sp: 9, up: 1.6 }], stop: .045, shake: .32, fov: .8 },
  h2: { roll: Math.PI / 2 - .18, len: 2.6, jets: [{ side: 0, n: 8, sp: 3.5, up: 7.5 }], stop: .05, shake: .3, fov: .9 },
  v: { roll: Math.PI / 2, len: 3.1, jets: [{ all: true, n: 10, sp: 6, up: 2.2 }], ring: 2.8, stop: .08, shake: .5, fov: 1.3 },
});
export const HM_LIGHT = LIGHT;
// The backhand (B after light 1, round #81) streaks flat the other way and flings grit off to the right.
export const HM_BACK = Object.freeze({ roll: -.12, len: 2.9, jets: [{ side: -1, n: 7, sp: 9, up: 1.6 }], stop: .05, shake: .34, fov: .9 });
// The feel for a normal-chain blow (combo 0..2), or null for anything else (charged, bat, sweep, finisher).
export function hmLightFeel(sw, combo, move) {
  if (combo === 3 && sw === 'h') return move === 'h' ? LIGHT.h : HM_BACK;
  if (!(combo >= 0 && combo <= 2)) return null;
  return LIGHT[sw] || null;
}
// Jet yaws for a feel at hunter facing yaw (n per jet, evenly spread when `all`).
export function hmJetYaws(j, yaw) {
  if (j.all) return Array.from({ length: j.n }, (_, i) => yaw + i * Math.PI * 2 / j.n);
  return Array.from({ length: j.n }, () => yaw + j.side * Math.PI / 2);
}
// Spinning charge (round #99): held past spinAt, the hammer whirls and clips the beast every
// 0.35 s, but each contact landed like a tiny normal blow: the same small crush ring and puff.
// Now a contact grinds: sparks and grit sling off along the spin (to the hunter's left of the
// line to the hit), a flat streak follows the whirl, and both grow with how long it has spun,
// so the build-up to the release reads in the hits. Stops stay tiny so the whirl keeps flowing.
export const HM_SPIN = Object.freeze({ n: [5, 11], sp: [7, 13], len: [1.7, 2.9], roll: .06, up: 1.2, stop: [.012, .028], shake: [.14, .3], fov: [.35, .9], ring: .75 });
// f: 0 at the start of the spin, 1 once it has spun spinFull seconds.
export function hmSpinFeel(spun, full = 1.2) {
  const f = Math.max(0, Math.min(1, (spun || 0) / full)), S = HM_SPIN, l = (a) => a[0] + (a[1] - a[0]) * f;
  return { f, n: Math.round(l(S.n)), sp: l(S.sp), len: l(S.len), roll: S.roll, up: S.up, stop: l(S.stop), shake: l(S.shake), fov: l(S.fov), ring: f >= S.ring };
}
// Sling yaw: along the whirl, a quarter turn to the hunter's left of the line from hunter to hit.
export const hmSpinYaw = (p, e) => Math.atan2(e.x - p.x, e.z - p.z) + Math.PI / 2;
