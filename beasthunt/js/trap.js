// Shock trap (2026-12-18, round #25). Before a solo hunt the hunter can buy one shock trap in
// the hunt panel; it is paid at once, kept until the next solo hunt starts, and carried into it.
// In the hunt a press sets it at the hunter's feet. After `arm` s it is live, and the first time
// the beast's body or legs come within `reach` m of it, it locks the beast in place for `hold` s
// (a shock that stops it on the spot). A held beast also opens the topple finisher (finish.js).
// Co-op hunts neither take nor use it: setting it would need its own message to the host.
export const TRAP = { cost: 120, arm: 1.2, reach: 1.4, hold: 5 };
export const trapOfSave = (save) => save?.trap === 1;
// Hub: buy, or tap again to refund. Returns false (and changes nothing) when Luma is short.
export function pickTrap(save) {
  if (trapOfSave(save)) { delete save.trap; save.shards = (save.shards | 0) + TRAP.cost; return true; }
  if ((save.shards | 0) < TRAP.cost) return false;
  save.shards = (save.shards | 0) - TRAP.cost; save.trap = 1; return true;
}
// Departure of a solo hunt: the trap goes into the hunt that just started.
export function takeTrap(save) { const had = trapOfSave(save); delete save.trap; return had; }
// Live and touched by any part of the beast but its tail.
export function trapCaught(tr, parts, clock) {
  if (!tr || tr.at > clock) return false;
  return parts.some((c) => c.n !== 'tail' && Math.hypot(c.x - tr.x, c.z - tr.z) <= c.r + TRAP.reach);
}
