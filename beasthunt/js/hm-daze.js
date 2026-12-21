// Hammer daze stars (round #49, view only). A hammer blow to the head builds the beast's
// knockout meter (sim m.ko toward m.koTh), which used to be invisible until the beast fell.
// Now gold stars circle its head: one, two, then three as the meter fills, spinning faster
// near the knockout. They stay a while after the last head blow, then fade.
export const DAZE = Object.freeze({ show: 7, fade: 1.2, r: .6, spin0: 2.2, spin1: 7.5, size: .2 });

// Stars for a filled share of the meter: any head blow shows one, a third two, two thirds three.
export function dazeStars(ko, th) {
  if (!(ko > 0) || !(th > 0)) return 0;
  const f = Math.min(1, ko / th);
  return f >= 2 / 3 ? 3 : f >= 1 / 3 ? 2 : 1;
}

export const dazeSpin = (f) => DAZE.spin0 + (DAZE.spin1 - DAZE.spin0) * Math.min(1, Math.max(0, f || 0));

// Opacity some seconds after the last head blow.
export function dazeAlpha(since) {
  if (!(since >= 0)) return 0;
  if (since < DAZE.show) return 1;
  return Math.max(0, 1 - (since - DAZE.show) / DAZE.fade);
}

// The head blow itself: a ring at the head that grows with the meter, and a firmer stop near the end.
export function dazeHitFeel(f) {
  const k = Math.min(1, Math.max(0, f || 0));
  return { ring: 1 + k * 1.6, stop: k >= 2 / 3 ? .06 : .03, shake: .18 + k * .3 };
}
