// Arena vents (2026-12-16): two cracks in the floor of every live hunting ground, between the
// stone pillars and close to the middle where the fight happens. When the monster stands on
// one it wakes: the crack glows and the ground shakes for VENT.warn s, then it bursts. The
// burst hurts the monster (VENT.dmg of its max HP) and makes it stagger, and hurts hunters
// standing in it too, so the play is to lure the beast onto a vent and step off. A vent then
// rests for VENT.cd s. The hunting ground does not grow and nobody has to walk anywhere.
// Placement is a pure function of the quest, so every peer draws the same ground; each peer
// wakes vents from the monster it sees, the host alone hurts the monster (like the pillars).
// Records without a hunting-ground radius (older tests and saves) have no vents.
// Pure rules: no imports, no randomness.
const TAU = Math.PI * 2;
export const VENT = Object.freeze({ ring: 14, r: 3.2, wake: 3, warn: 1.3, cd: 30, dmg: .02, stag: 1.4, hurt: 1.2, life: .8 });
// Look per hunting ground: burst particle, warning colour, column colour and glow.
export const VENT_LOOK = Object.freeze({
  forest: { fx: 'poison', c: 0x9cff5a, sc: 0x8fd35a, se: 0x2f6a10 }, swamp: { fx: 'poison', c: 0x8cff4a, sc: 0x7fae3a, se: 0x2a5a10 },
  snow: { fx: 'ice', c: 0x9fe8ff, sc: 0xd8f4ff, se: 0x2a6f9a }, volcano: { fx: 'fire', c: 0xff6a1a, sc: 0xff7a2a, se: 0xc03a08 },
  crystal: { fx: 'crystal', c: 0xc79bff, sc: 0xd6b8ff, se: 0x5a2aa0 }, cliff: { fx: 'dust', c: 0xe8dcc0, sc: 0xd9ceb0, se: 0x3a3428 },
  dune: { fx: 'sand', c: 0xffc060, sc: 0xe8b870, se: 0x5a3a10 }, shore: { fx: 'water', c: 0x7fd4ff, sc: 0xa8e8ff, se: 0x1a5a8a },
  abyss: { fx: 'prism', c: 0x7ff6ff, sc: 0x9ff8ff, se: 0x2a6aa0 },
});
export const ventLook = (biome) => VENT_LOOK[biome] || VENT_LOOK.forest;
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cache = new Map();
// Halfway between two pillars (pillars.js uses the same angle offset), 14 m out. Of the three
// gaps the quest drops one, so two vents stand. None lies on the hunter's start (0,-30) or the
// monster's (0,12).
export function ventSpots(q) {
  const id = q?.id ?? '';
  if (!id || id === 'practice' || !Number.isFinite(q?.arena)) return [];
  if (!cache.has(id)) {
    const h = qhash(id), off = (h % 1000) / 1000 * .6 - .3 + TAU / 6, skip = (h >>> 7) % 3, out = [];
    for (let i = 0; i < 3; i++) if (i !== skip) { const a = off + i * TAU / 3; out.push(Object.freeze({ x: +(Math.sin(a) * VENT.ring).toFixed(3), z: +(Math.cos(a) * VENT.ring).toFixed(3) })); }
    cache.set(id, Object.freeze(out));
  }
  return cache.get(id);
}
// Seconds until vent i can wake again (0 = ready). rest holds clock times, lazily.
export const ventRest = (rest, i, clock) => Math.max(0, (rest?.[i] ?? 0) - clock);
// Index of a ready vent under a body at (x, z), else -1.
export function ventUnder(spots, rest, x, z, clock) {
  for (let i = 0; i < spots.length; i++) if (ventRest(rest, i, clock) <= 0 && Math.hypot(x - spots[i].x, z - spots[i].z) < VENT.wake) return i;
  return -1;
}
// Whether a body of radius `br` centred at (x, z) is caught by a burst at spot sp.
export const ventCatches = (sp, x, z, br = 0) => Math.hypot(x - sp.x, z - sp.z) < VENT.r + br;
