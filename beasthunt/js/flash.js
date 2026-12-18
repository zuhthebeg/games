// Flash orb (2026-12-18, item round #29). Before a solo hunt the hunter can buy up to two flash
// orbs in the hunt panel (paid at once, kept until the next solo hunt starts). In the hunt a
// press throws one ahead; it bursts after `fuse` s. If the beast's head is within `reach` m
// and it is looking toward the burst (within `cone` rad), it is blinded and stands reeling,
// and a beast in the air falls and is toppled. Each flash in one hunt blinds for less time.
// Co-op hunts neither take nor use them, like the shock trap.
export const FLASH = { cost: 80, n: 2, throw: 9, fuse: .55, reach: 15, cone: 1.3, blind: [4.2, 3, 2], down: 3.2, lob: 2.6 };
export const flashOfSave = (save) => Math.max(0, Math.min(FLASH.n, save?.flash | 0));
// Hub: buy one more, or tap at the limit to refund all. Returns false (changes nothing) when short.
export function pickFlash(save) {
  const n = flashOfSave(save);
  if (n >= FLASH.n) { delete save.flash; save.shards = (save.shards | 0) + n * FLASH.cost; return true; }
  if ((save.shards | 0) < FLASH.cost) return false;
  save.shards = (save.shards | 0) - FLASH.cost; save.flash = n + 1; return true;
}
// Departure of a solo hunt: the orbs go into the hunt that just started.
export function takeFlash(save) { const n = flashOfSave(save); delete save.flash; return n; }
// Blind time for the k-th flash that lands (k from 1).
export const flashBlind = (k) => FLASH.blind[Math.min(FLASH.blind.length, Math.max(1, k)) - 1];
// Does a beast whose head is at (hx,hz) and faces yaw see a burst at (x,z)?
export function flashSeen(hx, hz, yaw, x, z) {
  const d = Math.hypot(x - hx, z - hz); if (d > FLASH.reach) return false; if (d < 2) return true;
  let a = Math.atan2(x - hx, z - hz) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
  return Math.abs(a) <= FLASH.cone;
}
// Where a thrown orb is at time `clock` (for the view): an arc from the hand to the burst point.
export function flashPos(fb, clock) {
  const k = Math.max(0, Math.min(1, (clock - fb.t0) / (fb.at - fb.t0)));
  return { x: fb.x0 + (fb.x - fb.x0) * k, y: 1.4 * (1 - k) + .4 * k + FLASH.lob * 4 * k * (1 - k), z: fb.z0 + (fb.z - fb.z0) * k, k };
}
