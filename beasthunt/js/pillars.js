// Arena pillars (2026-12-15): three stone columns stand in every hunting ground. A monster
// that charges into one smashes it and goes down; hunters and monsters walk around them.
// Placement is a pure function of the quest, so host, guests and replays agree; the sim
// only keeps which ones are broken (a bit mask, absent until the first one falls).
const TAU = Math.PI * 2;
export const PILLAR = Object.freeze({ n: 3, ring: 26, rad: 2.1, dmg: .03, down: 4.2 });
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cache = new Map();
export function pillarSpots(q) {
  const id = q?.id ?? '';
  if (id === 'practice') return [];
  if (!cache.has(id)) {
    const off = (qhash(id) % 1000) / 1000 * .6 - .3;
    cache.set(id, Object.freeze([0, 1, 2].map((i) => { const a = off + i * TAU / 3; return Object.freeze({ x: +(Math.sin(a) * PILLAR.ring).toFixed(3), z: +(Math.cos(a) * PILLAR.ring).toFixed(3) }); })));
  }
  return cache.get(id);
}
export const pillarUp = (mask, i) => !((mask | 0) >> i & 1);
// Index of a standing pillar within `r` of (x, z), else -1.
export function pillarAt(spots, mask, x, z, r) {
  for (let i = 0; i < spots.length; i++) if (pillarUp(mask, i) && Math.hypot(x - spots[i].x, z - spots[i].z) < PILLAR.rad + r) return i;
  return -1;
}
// Push a body of radius r out of every standing pillar. Returns true if it moved.
export function pushOut(o, spots, mask, r) {
  let moved = false;
  for (let i = 0; i < spots.length; i++) {
    if (!pillarUp(mask, i)) continue;
    const dx = o.x - spots[i].x, dz = o.z - spots[i].z, d = Math.hypot(dx, dz), min = PILLAR.rad + r;
    if (d < min && d > 1e-6) { o.x = spots[i].x + dx / d * min; o.z = spots[i].z + dz / d * min; moved = true; }
  }
  return moved;
}
