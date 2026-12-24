// Part-break moment (2026-12-25, hit-feel round #84, view only). Breaking a horn or a tail is
// one of the hunt's biggest payoffs, but it landed with a toast and the beast's flinch, the same
// stop and shake as any other blow. Now the break itself hits hard: a longer freeze-frame, a strong
// shake and a camera punch, a white shock ring and a gold ring at the broken part, and a burst
// of shards flying out from it. Reduced motion keeps the rings and drops the freeze and shake.
export const BREAK_FEEL = Object.freeze({ stop: .12, shake: .9, fov: 2.4, ring: 2.6, ring2: 4.2, shards: 18, sp: 9, life: .55 });
// Where to burst: the broken part's live position, else the beast's middle at its height.
export function breakSpot(parts, part, m, h = 2) {
  const q = Array.isArray(parts) ? parts.find((x) => x?.n === part) : null;
  if (q && Number.isFinite(q.x) && Number.isFinite(q.z)) return { x: q.x, y: Number.isFinite(q.y) ? q.y : h, z: q.z };
  return { x: m?.x || 0, y: h, z: m?.z || 0 };
}
