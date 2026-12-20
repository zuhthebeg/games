// Barrel bomb (2026-12-21, item round). Before a solo hunt the hunter can buy up to two barrels
// in the hunt panel (paid at once, kept until the next solo hunt starts). In the hunt a press
// sets one down just ahead; its fuse burns for `fuse` s under a warning ring, then it blows:
// the beast caught in the blast loses `dmg` of its health and staggers, or `held` of it when it
// is pinned in a trap or already down (set the trap, then the bomb). Hunters in the blast are
// thrown and hurt, so step away. One barrel burns at a time. Co-op hunts neither take nor use
// them, like the flash orb. Pure rules: no imports, no randomness.
export const BOMB = Object.freeze({ cost: 100, n: 2, ahead: 1.4, fuse: 3, r: 4.4, dmg: .05, held: .08, stag: 1.6, hurt: 30 });
export const bombOfSave = (save) => Math.max(0, Math.min(BOMB.n, save?.bomb | 0));
// Hub: buy one more, or tap at the limit to refund all. Returns false (changes nothing) when short.
export function pickBomb(save) {
  const n = bombOfSave(save);
  if (n >= BOMB.n) { delete save.bomb; save.shards = (save.shards | 0) + n * BOMB.cost; return true; }
  if ((save.shards | 0) < BOMB.cost) return false;
  save.shards = (save.shards | 0) - BOMB.cost; save.bomb = n + 1; return true;
}
// Departure of a solo hunt: the barrels go into the hunt that just started.
export function takeBomb(save) { const n = bombOfSave(save); delete save.bomb; return n; }
// Share of the beast's health one blast takes: more when it cannot get away.
export const bombCut = (held) => (held ? BOMB.held : BOMB.dmg);
