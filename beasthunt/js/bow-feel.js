// Bow loose feel (2026-12-21): the moment the string is let go. A quick shot
// barely nudges the camera; a full draw kicks it back, holds a beat and snaps
// a bright string line at the bow with a ring at the feet. View only.
export const LOOSE = { mv0: .42, mv1: 2.4, counter: .8, third: .42 };
// stage: the light-shot combo stage (1-3). The third quick shot (round #52) closes the
// volley with a firmer push and a small ring at the feet.
export function looseFeel(mv, counter = false, stage = 0) {
  let k = Math.max(0, Math.min(1, ((Number(mv) || 0) - LOOSE.mv0) / (LOOSE.mv1 - LOOSE.mv0)));
  if (counter) k = Math.max(k, LOOSE.counter);
  if (stage === 3) k = Math.max(k, LOOSE.third);
  return {
    k: +k.toFixed(3),
    fov: +(.25 + 1.25 * k).toFixed(3),
    shake: +(.05 + .25 * k).toFixed(3),
    stop: k > .6 ? +(.03 + .04 * k).toFixed(3) : 0,
    snap: +(.8 + 1.8 * k).toFixed(3),
    ring: k > .35 ? +(.7 + 1.1 * k).toFixed(3) : 0,
    dust: k > .6 ? Math.round(6 + 8 * k) : 0,
  };
}
