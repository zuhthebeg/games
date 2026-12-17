// Rolling boulder (2026-12-18): one loose boulder sits near the edge of every live hunting
// ground, in the one gap between pillars that has no vent. A hunter who leans on it for
// BOULDER.push s sets it rolling straight through the middle. A monster in its path takes
// BOULDER.dmg of its max HP and goes down for BOULDER.down s; hunters in its path are knocked
// down too, so the play is to let the monster chase you to the rock, step aside of the lane
// and push when it lines up. Once it has rolled BOULDER.len m it breaks, and a new boulder
// settles at the spot BOULDER.back s later. The hunting ground does not grow.
// Placement is a pure function of the quest, so replays agree. Solo hunts only for now (the
// co-op host would need the push on the wire), so the sim and the view skip it in co-op.
// Pure rules: no imports, no randomness.
const TAU = Math.PI * 2;
export const BOULDER = Object.freeze({ ring: 38, r: 2.3, reach: 3.6, push: .7, v: 17, len: 48, dmg: .05, down: 3.2, hurt: 22, back: 90 });
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cache = new Map();
// The vents (vents.js) use the pillars' angle offset turned 60 degrees and drop one of their
// three gaps: the boulder takes that free gap, out near the edge. If that lands within 15 m of
// the hunter's start (0,-30) or respawn (0,-34) it takes the next gap instead. (dx, dz) points
// from the boulder through the middle of the ground: the way it rolls.
export function boulderSpot(q) {
  const id = q?.id ?? '';
  if (!id || id === 'practice' || !Number.isFinite(q?.arena)) return null;
  if (!cache.has(id)) {
    const h = qhash(id), off = (h % 1000) / 1000 * .6 - .3 + TAU / 6, skip = (h >>> 7) % 3;
    let a = off + skip * TAU / 3, x = Math.sin(a) * BOULDER.ring, z = Math.cos(a) * BOULDER.ring;
    if (Math.hypot(x, z + 32) < 15) { a += TAU / 3; x = Math.sin(a) * BOULDER.ring; z = Math.cos(a) * BOULDER.ring; }
    cache.set(id, Object.freeze({ x: +x.toFixed(3), z: +z.toFixed(3), dx: +(-Math.sin(a)).toFixed(5), dz: +(-Math.cos(a)).toFixed(5) }));
  }
  return cache.get(id);
}
// bd is the sim's state: undefined = resting and ready; { s } = rolling, s metres along;
// { at } = broken, a new one settles at clock `at`.
export const boulderReady = (bd, clock) => !bd || (bd.s === undefined && (bd.at ?? 0) <= clock);
export const boulderRolling = (bd) => bd?.s !== undefined;
// Where the boulder is now (null while gone).
export function boulderPos(sp, bd, clock) {
  if (!sp) return null;
  if (boulderRolling(bd)) return { x: sp.x + sp.dx * bd.s, z: sp.z + sp.dz * bd.s, rolling: true };
  return boulderReady(bd, clock) ? { x: sp.x, z: sp.z, rolling: false } : null;
}
// Whether a hunter at (x, z) can lean on the resting boulder: close, and behind it or at its
// side, never in front of it on the lane it will roll down.
export const boulderNear = (sp, x, z) => !!sp && Math.hypot(x - sp.x, z - sp.z) < BOULDER.reach && (x - sp.x) * sp.dx + (z - sp.z) * sp.dz < 1;
