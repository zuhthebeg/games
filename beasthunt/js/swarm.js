// Glow moth swarms (2026-12-20, map round): three little clouds of glowing moths drift through
// every live hunting ground, around the middle where the fight is, never near the hunter's start.
// Run or roll through one and the hunter catches it: an amber swarm heals a little over a moment,
// a cyan one makes the hunter quicker on their feet for a while, a green one refills stamina
// faster for a while. A caught swarm comes back after SWARM.back seconds. Each hunter catches
// their own (like the gathering spots), so co-op needs nothing on the wire. The drift is a pure
// function of the quest and the clock, so every peer draws the same moths. The hunting ground
// does not grow and nobody has to walk anywhere new. Pure rules: no imports, no randomness.
const TAU = Math.PI * 2;
export const SWARM = Object.freeze({ ring: 12, wander: 3.5, rad: 1.6, y: 1.3, back: 60, heal: 25, dur: 30, spd: 1.15, regen: 1.6, keep: 1.1 });
export const SWARM_KINDS = Object.freeze(['heal', 'swift', 'vigor']);
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const cache = new Map();
// Swarm centres: three on a ring round the middle, turned per quest, pushed out of the south
// sector the hunter walks in from (start (0,-30), respawn (0,-34)) by at least SWARM.keep rad.
export function swarmCentres(q) {
  const id = q?.id ?? '';
  if (!id || id === 'practice' || !Number.isFinite(q?.arena)) return [];
  if (!cache.has(id)) {
    const h = qhash(id), off = (h % 1000) / 1000 * TAU, rot = (h >>> 12) % 3;
    cache.set(id, Object.freeze([0, 1, 2].map((i) => {
      let a = off + i * TAU / 3; const d = ang(a - Math.PI);
      if (Math.abs(d) < SWARM.keep) a = Math.PI + Math.sign(d || 1) * SWARM.keep;
      return Object.freeze({ x: Math.sin(a) * SWARM.ring, z: Math.cos(a) * SWARM.ring, k: SWARM_KINDS[(i + rot) % 3], ph: ((h >>> (4 + i * 5)) % 360) / 360 * TAU });
    })));
  }
  return cache.get(id);
}
// Where swarm i floats at sim time t.
export function swarmPos(c, t) {
  return { x: c.x + Math.sin(t * .23 + c.ph) * SWARM.wander, z: c.z + Math.cos(t * .17 + c.ph * 1.3) * SWARM.wander, y: SWARM.y + Math.sin(t * 1.3 + c.ph) * .25 };
}
// Index of a ready swarm within reach of (x,z) at time t, else -1. `caught` maps index -> ready time.
export function swarmAt(cs, caught, x, z, t) {
  for (let i = 0; i < cs.length; i++) {
    if ((caught?.[i] ?? 0) > t) continue;
    const p = swarmPos(cs[i], t); if (Math.hypot(p.x - x, p.z - z) < SWARM.rad) return i;
  }
  return -1;
}
export const swarmSpeed = (p, t) => p?.swT > t ? SWARM.spd : 1;
export const swarmRegen = (p, t) => p?.vgT > t ? SWARM.regen : 1;
