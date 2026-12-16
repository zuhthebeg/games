// Arena gathering spots (2026-12-16): three glowing patches in every hunting ground, out past
// the stone pillars near the edge (live hunting grounds grew to 50 m for them, data.js HUNT_ARENA). Stand on one for a moment and the hunter picks it: a herb heals,
// a dew flower refills stamina and speeds its recovery, a hard ore cuts the damage taken for a
// while. A picked spot grows back after GATHER.back seconds. Each hunter has their own spots
// (like their own potions), so co-op needs nothing on the wire. Placement is a pure function
// of the quest, so every peer draws the same ground. Pure rules: no imports, no randomness.
const TAU = Math.PI * 2;
export const GATHER = Object.freeze({ ring: 34, rad: 1.8, need: .9, back: 75, heal: 35, dew: 30, dewRegen: 1.6, ore: 30, oreCut: .8 });
export const GATHER_KINDS = Object.freeze(['herb', 'dew', 'ore']);
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cache = new Map();
// Same angle offset as the pillars (pillars.js), turned 20 degrees and further out, so each
// spot lies past a pillar and off to its side. Leaving the fight to pick one is a short run:
// from a fight 15 m from the middle the nearest spot is about 20 to 30 m away (4 to 6 s on
// foot, 3 to 4 s sprinting). No spot lands on the hunter's start (0,-30) or respawn (0,-34).
export function gatherSpots(q) {
  const id = q?.id ?? '';
  if (!id || id === 'practice') return [];
  if (!cache.has(id)) {
    const h = qhash(id), off = (h % 1000) / 1000 * .6 - .3 + TAU / 18, rot = (h >>> 10) % 3;
    cache.set(id, Object.freeze([0, 1, 2].map((i) => { const a = off + i * TAU / 3;
      return Object.freeze({ x: +(Math.sin(a) * GATHER.ring).toFixed(3), z: +(Math.cos(a) * GATHER.ring).toFixed(3), k: GATHER_KINDS[(i + rot) % 3] }); })));
  }
  return cache.get(id);
}
// Seconds until spot i grows back for this hunter (0 = ready). p.gat holds clock times, lazily.
export const gatherWait = (p, i, clock) => Math.max(0, (p?.gat?.[i] ?? 0) - clock);
// Index of a ready spot within reach of (x, z), else -1.
export function gatherAt(spots, p, clock) {
  for (let i = 0; i < spots.length; i++) if (gatherWait(p, i, clock) <= 0 && Math.hypot(p.x - spots[i].x, p.z - spots[i].z) < GATHER.rad) return i;
  return -1;
}
// Active effects: stamina regen factor and damage-taken factor.
export const dewRegen = (p, clock) => (p?.dew > clock ? GATHER.dewRegen : 1);
export const oreCut = (p, clock) => (p?.ore > clock ? GATHER.oreCut : 1);
