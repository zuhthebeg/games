// Break drops (2026-12-22, content round #56): when a part breaks, a glowing piece of it falls
// to the ground a few metres from the beast, toward the hunter. Walk over it within DROP.life s
// to pick it up: the part's material (head = horn, tail = tail, arms = blade or claw) joins the
// win's loot, on top of what the break already pays. Left alone, it blinks for its last
// DROP.blink s and fades. Solo only (like the pods). Pure rules: no imports, no randomness.
export const DROP = Object.freeze({ life: 40, blink: 6, r: 1.5, off: 2.6 });
// Material key for a broken part of a monster with prefix p (actor: Mixamo beasts carry a weapon).
export function dropMat(p, part, actor = false) {
  if (!p) return null;
  return part === 'head' ? p + '_horn' : part === 'tail' ? p + '_tail' : part === 'arms' ? p + (actor ? '_blade' : '_claw') : p + '_hide';
}
// Where it lands: from the part, DROP.off m toward the hunter (or straight out if they overlap).
export function dropSpot(px, pz, hx, hz) {
  const dx = hx - px, dz = hz - pz, d = Math.hypot(dx, dz);
  if (d < .01) return { x: px + DROP.off, z: pz };
  const k = Math.min(DROP.off, d * .7) / d;
  return { x: +(px + dx * k).toFixed(3), z: +(pz + dz * k).toFixed(3) };
}
// Merge picked-up materials into a loot table (returns a new object).
export function withPicked(loot, picked) {
  const out = { ...(loot || {}) };
  for (const [k, n] of Object.entries(picked || {})) out[k] = (out[k] || 0) + n;
  return out;
}
