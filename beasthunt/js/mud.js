// Mud pools (2026-12-18): two soft patches of mud in every live hunting ground, between the
// pillars and the middle. Everything wades through them slowly: the monster at MUD.mon of its
// speed, hunters at MUD.hunt. A monster that runs into a pool at full tilt (a charge, a lunge,
// a roll) sinks in and is stuck for MUD.stick s, so the play is to stand behind a pool and let
// the beast charge you through it. A pool that caught the beast needs MUD.cd s to settle
// before it can catch it again. Rolling stays full speed, so a hunter can roll out.
// The hunting ground does not grow and nobody has to walk anywhere new.
// Placement is a pure function of the quest, so every peer draws the same ground. Each hunter
// wades on their own; only the host (or a solo sim) slows and sticks the monster.
// Pure rules: no imports, no randomness.
const TAU = Math.PI * 2;
export const MUD = Object.freeze({ ring: 22, r: 4.2, mon: .6, hunt: .72, rush: 11, stick: 2.4, cd: 18, body: .3 });
// Look per hunting ground: mud colour, sheen colour and the particle a splash throws.
export const MUD_LOOK = Object.freeze({
  forest: { c: 0x4a3a26, s: 0x7a6040, fx: 'dust' }, swamp: { c: 0x3a3a22, s: 0x6f7a3a, fx: 'poison' },
  snow: { c: 0x8fa2b0, s: 0xe6f2fa, fx: 'ice' }, volcano: { c: 0x2a2224, s: 0xff6a2a, fx: 'fire' },
  crystal: { c: 0x3a2f52, s: 0xb08cff, fx: 'crystal' }, cliff: { c: 0x5a4c38, s: 0x9a8a6a, fx: 'dust' },
  dune: { c: 0x8a6a3a, s: 0xd8b070, fx: 'sand' }, shore: { c: 0x4c4a44, s: 0x8ac8d8, fx: 'water' },
  abyss: { c: 0x1e2a3a, s: 0x7ff6ff, fx: 'prism' },
});
export const mudLook = (biome) => MUD_LOOK[biome] || MUD_LOOK.forest;
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cache = new Map();
// The pillars (pillars.js) stand at off + i*120 degrees, 26 m out. A pool sits 30 degrees
// before each pillar, 22 m out: clear of the pillars (13 m), the vents (12 m) and the boulder's
// lane (11 m). Of the three the quest drops one, and any that would lie within 10 m of the
// hunter's start (0,-30) or 7 m of the monster's (0,12) is dropped instead, so one or two stand.
export function mudSpots(q) {
  const id = q?.id ?? '';
  if (!id || id === 'practice' || !Number.isFinite(q?.arena)) return [];
  if (!cache.has(id)) {
    const h = qhash(id), off = (h % 1000) / 1000 * .6 - .3 - TAU / 12, skip = (h >>> 13) % 3, all = [];
    for (let i = 0; i < 3; i++) { const a = off + i * TAU / 3, x = Math.sin(a) * MUD.ring, z = Math.cos(a) * MUD.ring;
      if (Math.hypot(x, z + 30) >= 10 && Math.hypot(x, z - 12) >= 7) all.push({ i, x: +x.toFixed(3), z: +z.toFixed(3) }); }
    const keep = all.length > 2 ? all.filter((o) => o.i !== skip) : all;
    cache.set(id, Object.freeze(keep.map((o) => Object.freeze({ x: o.x, z: o.z }))));
  }
  return cache.get(id);
}
// Index of the pool a body of radius br at (x, z) stands in (its middle within reach), else -1.
export function mudUnder(spots, x, z, br = 0) {
  for (let i = 0; i < spots.length; i++) if (Math.hypot(x - spots[i].x, z - spots[i].z) < MUD.r + br * MUD.body) return i;
  return -1;
}
// Seconds until pool i can catch the beast again (0 = ready). rest holds clock times, lazily.
export const mudRest = (rest, i, clock) => Math.max(0, (rest?.[i] ?? 0) - clock);
// Whether the beast, moving at v m/s in state `state`, gets stuck in a ready pool.
export const mudSticks = (state, v, rest, i, clock) => state === 'atk' && v > MUD.rush && mudRest(rest, i, clock) <= 0;
