// Mega potion (2026-12-23, item round #68). Before a solo hunt the hunter can buy up to two
// mega potions in the hunt prep tab (paid at once, kept until the next solo hunt starts). They
// ride on the ordinary potion button, so the HUD gets no new button: a drink takes a mega
// potion when health is at or below `at` of its maximum (or when the ordinary potions are gone),
// and an ordinary one otherwise. A mega potion heals `heal` times an ordinary potion and fills
// the stamina bar. Co-op hunts neither take nor use them, like the other packed items.
// Pure rules: no imports, no randomness.
export const MEGA = Object.freeze({ cost: 90, n: 2, at: .5, heal: 2.2 });
export const megaOfSave = (save) => Math.max(0, Math.min(MEGA.n, save?.mega | 0));
// Hub: buy one more, or tap at the limit to refund all. Returns false (changes nothing) when short.
export function pickMega(save) {
  const n = megaOfSave(save);
  if (n >= MEGA.n) { delete save.mega; save.shards = (save.shards | 0) + n * MEGA.cost; return true; }
  if ((save.shards | 0) < MEGA.cost) return false;
  save.shards = (save.shards | 0) - MEGA.cost; save.mega = n + 1; return true;
}
// Departure of a solo hunt: the potions go into the hunt that just started.
export function takeMega(save) { const n = megaOfSave(save); delete save.mega; return n; }
// Can this hunter drink at all, and which potion would it be?
export const canDrink = (p) => !!p && p.hp < p.maxHp && ((p.potions | 0) > 0 || (p.mega | 0) > 0);
export const drinksMega = (p) => (p?.mega | 0) > 0 && ((p.potions | 0) <= 0 || p.hp <= p.maxHp * MEGA.at);
// Spend one potion for a drink that starts now; returns true when it was a mega potion.
export function spendDrink(p) {
  if (drinksMega(p)) { p.mega--; if (!p.mega) delete p.mega; return true; }
  p.potions--; return false;
}
