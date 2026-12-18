// Sprint dive (2026-12-18, character round #28). Sprint for DIVE.need s, then dodge:
// the hunter throws themself forward instead of rolling. It goes farther than a roll and
// stays invulnerable longer (the perfect-dodge window too), but costs more stamina and ends
// lying flat for a moment before getting up. It is still the 'roll' state on the wire, so
// co-op needs nothing new: other hunters just see a roll followed by getting up.
export const DIVE = Object.freeze({ need: .35, cost: 1.4, air: .45, slide: .62, dur: 1.05, speed: 15, iframe: .55, lift: .55 });
// Forward speed (m/s) t seconds into a dive: full speed in the air, sliding to a stop, then still.
export function diveSpeed(t) {
  if (t < DIVE.air) return DIVE.speed;
  if (t < DIVE.slide) return 6 * (1 - (t - DIVE.air) / (DIVE.slide - DIVE.air));
  return 0;
}
// A hunter's view object for the animation code. A dive plays the first part of the roll
// clip in the air and the getting-up end of the knockdown clip on the ground. A roll that
// runs past a normal roll's length is a remote hunter's dive (dv is not sent).
export function diveView(p) {
  if (p.state !== 'roll' || !(p.dv || p.t > .72)) return p;
  const v = Object.create(p);
  if (p.t < DIVE.air) { v.t = p.t / DIVE.air * .62 * .6; return v; }
  v.state = 'down'; v.t = .5 + (p.t - DIVE.air) / (DIVE.dur - DIVE.air) * .45; // standing again right at the end
  return v;
}
// Height the body is lifted during the airborne part.
export const diveLift = (p) => p.state === 'roll' && p.dv && p.t < DIVE.air ? DIVE.lift * Math.sin(Math.PI * p.t / DIVE.air) : 0;
