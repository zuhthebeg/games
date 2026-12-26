// Thorn snare (2026-12-26, map round #104): a patch of thorny vines grows in every live hunting
// ground. When the beast steps into it (any part but the tail within VINE.reach m of its edge) the
// vines whip round its legs and hold it for VINE.hold s, like the hunter's shock trap but shorter
// and free; a held beast also opens the topple finisher. The patch is spent and grows back after
// VINE.back s. Luring the beast across it is the play. Flying, burrowed, held or toppled beasts
// pass over it. The hunting ground does not grow. Solo only (like the pods and the hive).
// Pure rules: no imports, no randomness.
const TAU = Math.PI * 2;
export const VINE = Object.freeze({ ring: 16, r: 1.5, reach: .5, hold: 3.2, back: 100 });
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cache = new Map();
// The pillars stand at off + i*120 degrees (26 m), the vents at +60 + i*120 (14 m), the mud at -30
// (22 m), the gathering spots at +20 (34 m), the pods at +30 + i*120 (19 m), the hive at +285 (30 m).
// The thorns grow at off + 210 degrees, 16 m out: between a vent and a pod, 18 m from the hunter's
// start (0,-30) and 26 m from the monster's (0,12).
export function vineSpot(q) {
  const id = q?.id ?? '';
  if (!id || id === 'practice' || !Number.isFinite(q?.arena)) return null;
  if (!cache.has(id)) {
    const off = (qhash(id) % 1000) / 1000 * .6 - .3, a = off + TAU * 210 / 360;
    cache.set(id, Object.freeze({ x: +(Math.sin(a) * VINE.ring).toFixed(3), z: +(Math.cos(a) * VINE.ring).toFixed(3) }));
  }
  return cache.get(id);
}
export const vineReady = (vn, clock) => !vn || clock >= (vn.rest || 0);
// Touched by any part of the beast but its tail.
export const vineCaught = (sp, parts) => !!sp && parts.some((c) => c.n !== 'tail' && Math.hypot(c.x - sp.x, c.z - sp.z) <= c.r + VINE.r + VINE.reach);
