// Topple finisher (2026-12-18, round #24). While the beast lies toppled (a wall slam, a broken
// leg, a knockout, a boulder, a shattered ice coat), a hunter close to its head can press heavy
// once to swing a full-power heavy at once, with no charge time, aimed at the head, and the
// blow lands in slow motion. One finisher per hunter per topple; a bow can do it from range.
// The swing is the weapon's own heavy at full charge, so co-op hit checks treat it as one.
export const FINISH = { reach: 3.4, bow: 16, slow: .32 };
// The part the finisher aims at: the head, or the body for a beast without one.
export function finishPart(parts) { return parts.find(c => c.n === 'head') || parts.find(c => c.n === 'body') || null; }
// Close enough to the part (a bow measures from much further away).
export function finishNear(p, part, shot) { return !!part && Math.hypot(part.x - p.x, part.z - p.z) <= (shot ? FINISH.bow : FINISH.reach) + part.r; }
