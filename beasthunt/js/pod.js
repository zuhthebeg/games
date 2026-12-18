// Blast blooms (2026-12-18, map round #30): two fat seed pods grow in every live hunting ground,
// between the pillars and the vents. Hit one (any attack close by, or an arrow) and it swells
// for POD.fuse s, then bursts: the beast in the blast takes POD.dmg of its health and
// staggers, and goes down if it set the pod off itself by charging into it. Hunters in the
// blast are knocked back too, so light it and step away, or lure the beast onto it.
// A burst pod grows back after POD.back s. The hunting ground does not grow.
// Placement is a pure function of the quest. Solo only (like the boulder): co-op has none.
// Pure rules: no imports, no randomness.
const TAU = Math.PI * 2;
export const POD = Object.freeze({ ring: 19, rad: .9, reach: 2.6, arrow: 1.3, fuse: 1.6, mfuse: .5, r: 5.2, dmg: .03, stag: 1.8, down: 3, hurt: 24, back: 90 });
// Pod colour per hunting ground: c = pod skin, g = glow inside, fx = burst particle.
export const POD_LOOK = Object.freeze({
  forest: { c: 0x8a3a2a, g: 0xffb04a, fx: 'fire' }, swamp: { c: 0x5a6a2a, g: 0xd8ff6a, fx: 'poison' },
  snow: { c: 0x5a7a9a, g: 0xbfefff, fx: 'ice' }, volcano: { c: 0x3a1e1a, g: 0xff5a1a, fx: 'fire' },
  crystal: { c: 0x4a3a7a, g: 0xd6b8ff, fx: 'crystal' }, cliff: { c: 0x7a4a2a, g: 0xffc06a, fx: 'fire' },
  dune: { c: 0x9a6a2a, g: 0xffd27a, fx: 'sand' }, shore: { c: 0x2a5a6a, g: 0x8af0ff, fx: 'water' },
  abyss: { c: 0x1e2a4a, g: 0x7ff6ff, fx: 'prism' },
});
export const podLook = (biome) => POD_LOOK[biome] || POD_LOOK.forest;
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cache = new Map();
// The pillars (pillars.js) stand at off + i*120 degrees, 26 m out; the vents at +60 degrees,
// 14 m; the mud at -30 degrees, 22 m; the gathering spots at +20 degrees, 34 m. A pod grows at
// +30 degrees, 19 m: about 13 m from a pillar, 10 m from a vent, 20 m from a pool. Of the
// three the quest drops one, and any within 10 m of the hunter's start (0,-30) or 7 m of the
// monster's (0,12) is dropped instead, so one or two stand.
export function podSpots(q) {
  const id = q?.id ?? '';
  if (!id || id === 'practice' || !Number.isFinite(q?.arena)) return [];
  if (!cache.has(id)) {
    const h = qhash(id), off = (h % 1000) / 1000 * .6 - .3 + TAU / 12, skip = (h >>> 17) % 3, all = [];
    for (let i = 0; i < 3; i++) { const a = off + i * TAU / 3, x = Math.sin(a) * POD.ring, z = Math.cos(a) * POD.ring;
      if (Math.hypot(x, z + 30) >= 10 && Math.hypot(x, z - 12) >= 7) all.push({ i, x: +x.toFixed(3), z: +z.toFixed(3) }); }
    const keep = all.length > 2 ? all.filter((o) => o.i !== skip) : all;
    cache.set(id, Object.freeze(keep.map((o) => Object.freeze({ x: o.x, z: o.z }))));
  }
  return cache.get(id);
}
// Seconds until pod i has grown back (0 = ready). rest holds clock times, lazily.
export const podRest = (rest, i, clock) => Math.max(0, (rest?.[i] ?? 0) - clock);
// Index of a ready pod within r of (x, z), else -1. lit: indices already swelling.
export function podNear(spots, rest, lit, x, z, r, clock) {
  for (let i = 0; i < spots.length; i++) if (!lit?.[i] && podRest(rest, i, clock) <= 0 && Math.hypot(x - spots[i].x, z - spots[i].z) < r) return i;
  return -1;
}
