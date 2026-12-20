// Weakness oil (2026-12-20, item round). Before a solo hunt the hunter can buy up to two flasks
// in the hunt panel (paid at once, kept until the next solo hunt starts). In the hunt a press
// coats the weapon with the element the beast is weakest to for `dur` seconds: every blow then
// hits at least that hard (the weapon's own element still counts if it is better). A beast with
// no weakness keeps the flask. Co-op hunts neither take nor use them, like the flash orb.
export const OIL = { cost: 120, n: 2, dur: 60 };
export const OIL_ELEMS = Object.freeze(['fire', 'ice', 'thunder', 'poison', 'crystal']);
export const oilOfSave = (save) => Math.max(0, Math.min(OIL.n, save?.oil | 0));
// Hub: buy one more, or tap at the limit to refund all. Returns false (changes nothing) when short.
export function pickOil(save) {
  const n = oilOfSave(save);
  if (n >= OIL.n) { delete save.oil; save.shards = (save.shards | 0) + n * OIL.cost; return true; }
  if ((save.shards | 0) < OIL.cost) return false;
  save.shards = (save.shards | 0) - OIL.cost; save.oil = n + 1; return true;
}
// Departure of a solo hunt: the flasks go into the hunt that just started.
export function takeOil(save) { const n = oilOfSave(save); delete save.oil; return n; }
// The element a beast is weakest to (its largest multiplier above 1), or null.
export function oilElem(weak) {
  let best = null, f = 1;
  for (const e of OIL_ELEMS) { const v = weak?.[e]; if (v > f + 1e-9) { f = v; best = e; } }
  return best;
}
