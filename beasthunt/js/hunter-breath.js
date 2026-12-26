// Cold breath (round #98, character), view only. In cold air every breath the hunter takes
// shows as a small white puff in front of the face. The rhythm follows the effort: slow and
// faint standing still, quicker walking and running, quick and big sprinting or out of
// stamina, so a glance at the hunter tells how worn out they are. Each screen draws its own.
export const BREATH = Object.freeze({
  rest: 3.2, walk: 2.2, run: 1.35, sprint: .95, tired: .7, low: 25, // seconds between breaths
  n: 2, nHard: 5, sp: .7, spHard: 1.5, life: .9, lifeHard: 1.3, ahead: .16,
});
const COOL = new Set(['forest', 'swamp', 'cliff', 'shore']);
// Cold air: the snowfield always; the temperate maps at night.
export const coldAir = (biome, wx) => biome === 'snow' || (wx === 'night' && COOL.has(biome));
const QUIET = new Set(['dead', 'down', 'stun', 'drink']);
// How hard the hunter is breathing, 0 (at rest) to 1 (spent), or -1 for no visible breath.
export function breathHard(p) {
  if (!p || QUIET.has(p.state)) return -1;
  if ((p.st ?? 100) <= BREATH.low) return 1;
  if ((p.spr || 0) > 0) return .85;
  if (p.state === 'atk' || p.state === 'roll' || (p.moving || 0) > .5) return .6;
  if ((p.moving || 0) > .05) return .25;
  return 0;
}
export function breathGap(hard) {
  if (hard < 0) return 0;
  return hard >= 1 ? BREATH.tired : hard >= .85 ? BREATH.sprint : hard >= .6 ? BREATH.run : hard > 0 ? BREATH.walk : BREATH.rest;
}
// Advance one hunter's breathing clock; returns the effort (0..1) when a breath goes out, else null.
export function breathTick(s, p, dt) {
  const hard = breathHard(p), gap = breathGap(hard);
  if (!gap) { s.t = undefined; return null; }
  if (s.t === undefined) s.t = gap * .5;
  s.t = Math.min(s.t, gap) - dt;
  if (s.t > 0) return null;
  s.t = Math.max(s.t + gap, gap * .25);
  return hard;
}
