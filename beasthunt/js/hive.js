// Wild hive (2026-12-22, map round #53): one beehive hangs from a dead tree in every live
// hunting ground. Hit it (an attack close by, or an arrow) and it drops; HIVE.fall s later it
// splits on the ground and the swarm goes for the beast if it is within HIVE.seek m. On the
// beast the bees make it flail for HIVE.stag s, then for HIVE.dur s it moves at HIVE.spd of its
// speed, rests HIVE.think s longer between attacks and loses HIVE.dot of its health a second.
// A beast too far away is spared: the swarm drifts off after HIVE.life s. The hive comes back
// after HIVE.back s. The hunting ground does not grow. Solo only (like the pods): co-op has none.
// Pure rules: no imports, no randomness.
const TAU = Math.PI * 2;
export const HIVE = Object.freeze({ ring: 30, h: 3.1, reach: 2.8, arrow: 1.4, fall: .7, fly: 9, seek: 18, life: 6, stag: 2.2, dur: 8, spd: .7, think: .7, dot: .003, back: 120 });
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cache = new Map();
// The pillars (pillars.js) stand at off + i*120 degrees, 26 m out; the vents at +60, 14 m; the mud
// at -30, 22 m; the gathering spots at +20, 34 m; the pods at +30, 19 m. The hive hangs at
// off + 285 degrees, 30 m: between two pillars, well away from the hunter's start (0,-30) and
// the monster's (0,12).
export function hiveSpot(q) {
  const id = q?.id ?? '';
  if (!id || id === 'practice' || !Number.isFinite(q?.arena)) return null;
  if (!cache.has(id)) {
    const off = (qhash(id) % 1000) / 1000 * .6 - .3, a = off + TAU * 285 / 360;
    cache.set(id, Object.freeze({ x: +(Math.sin(a) * HIVE.ring).toFixed(3), z: +(Math.cos(a) * HIVE.ring).toFixed(3) }));
  }
  return cache.get(id);
}
// Is the hive hanging and ready to be knocked down?
export const hiveReady = (hv, clock) => !hv || (hv.fall == null && !hv.swarm && clock >= (hv.rest || 0));
