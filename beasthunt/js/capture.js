// Capture tranquilliser (2026-12-21, item round). Before a solo hunt the hunter can buy one
// dose in the hunt panel (paid at once, kept until the next solo hunt starts). It works with
// the shock trap: when the beast is pinned in the trap while its health is at or below `hp`
// of its maximum, the dose goes in, the beast falls asleep `sleep` s later and the hunt ends
// as a capture. A capture pays `bonus` more of the quest's reward. A dose that never finds a
// weak, trapped beast is simply used up with the hunt. Co-op hunts neither take nor use it.
// Pure rules: no imports, no randomness.
export const CAPTURE = Object.freeze({ cost: 150, hp: .25, sleep: 1.2, bonus: .25 });
export const tranqOfSave = (save) => save?.tranq === 1;
// Hub: buy, or tap again to refund. Returns false (changes nothing) when short.
export function pickTranq(save) {
  if (tranqOfSave(save)) { delete save.tranq; save.shards = (save.shards | 0) + CAPTURE.cost; return true; }
  if ((save.shards | 0) < CAPTURE.cost) return false;
  save.shards = (save.shards | 0) - CAPTURE.cost; save.tranq = 1; return true;
}
// Departure of a solo hunt: the dose goes into the hunt that just started.
export function takeTranq(save) { const had = tranqOfSave(save); delete save.tranq; return had; }
// Can a trapped beast be captured now?
export const canCapture = (hp, maxHp) => maxHp > 0 && hp > 0 && hp <= maxHp * CAPTURE.hp;
// Shards a capture adds on top of the quest reward.
export const captureBonus = (shards) => Math.round((shards | 0) * CAPTURE.bonus);
