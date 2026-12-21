// Dual blades hit feel (round 2026-12-21): every hit used to draw the same two marks at
// random angles, so a long chain read as noise. Now the marks follow the cut that made them:
// a sideways cut lies flat and tilts with its direction, a downward chop stands up, the two
// blades take turns (one mark each, mirrored), and each step of the chain lands a little
// harder. The last hit of a multi-hit move closes it with a white edge and a short stop,
// a whirl finish drops a ring, and the X cut finisher draws one big crossing X.
// stage = combo stage the sim reports (1..4); sw = the move's swing; hit = hits landed so
// far in this move (1-based); n = hits the move has; round = flurry round (0 outside it).
export const DB_FEEL = {
  size: 1.55, step: .22, close: .55,
  shake: [.08, .035], stop: [.018, .006], fov: [.25, .09],
  closeStop: .05, closeShake: .26,
  cross: { size: 3.9, ring: 2.6, stop: .09, shake: .46, fov: 1.5, sparks: 18 },
};
const ROLL = { h: .34, h2: -.34, v: 1.32 };
export function dbChainFeel(stage, sw, hit = 1, n = 1, round = 0) {
  const F = DB_FEEL, s = Math.max(1, Math.min(4, stage | 0 || 1));
  const total = Math.max(1, n | 0), k = Math.max(1, Math.min(total, hit | 0 || 1));
  if (sw === 'h3') {
    // X cut: both blades rise and cross. The first hit draws the X, the second closes it.
    const c = F.cross, last = k >= total;
    return {
      marks: [{ roll: .82, size: c.size, white: true }, { roll: -.82, size: c.size, white: true }],
      ring: last ? c.ring : 1.6, sparks: last ? c.sparks : 10,
      shake: last ? c.shake : .22, stop: last ? c.stop : .04, fov: last ? c.fov : .7, close: last,
    };
  }
  const spin = sw === 'spin', dance = round > 0;
  // Which blade: hits alternate right/left, so the marks swap sides in rhythm.
  const left = (k % 2) === 0, close = total > 1 && k >= total && !dance || dance && k >= total;
  const base = spin ? .08 : ROLL[sw] ?? ROLL.h;
  const roll = sw === 'v' ? (left ? base - .28 : base) : left ? -base : base;
  const grow = dance ? Math.min(round, 4) * .08 : 0;
  const size = +(F.size + F.step * s + grow + (close ? F.close : 0)).toFixed(3);
  const marks = spin ? [{ roll, size: +(size * .92).toFixed(3) }] : [{ roll, size }, { roll: roll + (left ? -.5 : .5), size: +(size * .62).toFixed(3), white: true }];
  if (close) marks.push({ roll, size: +(size * .8).toFixed(3), white: true });
  return {
    marks,
    ring: close && (spin || s >= 4 || dance) ? (spin ? 2.3 : dance ? 1.7 : 2) : 0,
    sparks: 5 + s + (close ? 6 : 0),
    shake: +(close ? F.closeShake + .04 * s : F.shake[0] + F.shake[1] * s).toFixed(3),
    stop: spin && !close ? 0 : +(close ? F.closeStop + .01 * Math.min(s, 3) : F.stop[0] + F.stop[1] * s).toFixed(3),
    fov: +(F.fov[0] + F.fov[1] * s + (close ? .45 : 0)).toFixed(3),
    close,
  };
}
