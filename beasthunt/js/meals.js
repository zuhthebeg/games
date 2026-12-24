// Pre-hunt meals (2026-12-17): before departing, the hunter can buy one meal in the hunt
// panel. It is paid at once, kept until the next hunt starts, and eaten then (one hunt).
// Picking it again cancels and refunds; picking another meal swaps and refunds the first.
// Sim data: only the eaten id goes into the player (player.meal), and only when there is
// one, so meal-less hunts keep their snapshots byte-identical. Co-op partners send it
// through the lobby profile, like the charm.
export const MEALS = Object.freeze({
  stew: Object.freeze({ hp: 30 }),               // hearty stew: max health +30
  dango: Object.freeze({ regen: 1.3 }),          // honey dango: stamina refills 30% faster
  broth: Object.freeze({ red: 2, wait: 1.2 }),   // herb broth: red health flows back twice as fast, after 1.2 s
  jerky: Object.freeze({ cut: .88 }),            // ironbark jerky (2026-12-24): damage taken 12% lower
});
export const MEAL_IDS = Object.freeze(Object.keys(MEALS));
export const MEAL_COST = 100;
export const mealOfSave = (save) => (typeof save?.meal === 'string' && MEALS[save.meal] ? save.meal : null);
export const mealHp = (id) => MEALS[id]?.hp || 0;
export const mealRegen = (p) => (p?.meal === 'dango' ? MEALS.dango.regen : 1);
export const mealRed = (p) => (p?.meal === 'broth' ? MEALS.broth.red : 1);
// Ironbark jerky (item round #80): a defensive meal for hard hunts. Like the spirit stand's cut it
// only touches the hunter's own damage taken, never damage dealt, so co-op hit claims are unchanged.
export const mealCut = (p) => (p?.meal === 'jerky' ? MEALS.jerky.cut : 1);
export const mealWait = (p) => (p?.meal === 'broth' ? MEALS.broth.wait : undefined);
// Hub: buy, swap or cancel. Returns false (and changes nothing) when Luma is short.
export function pickMeal(save, id) {
  if (!MEALS[id]) return false;
  const cur = mealOfSave(save);
  if (cur === id) { delete save.meal; save.shards += MEAL_COST; return true; }
  const have = (save.shards | 0) + (cur ? MEAL_COST : 0);
  if (have < MEAL_COST) return false;
  save.shards = have - MEAL_COST; save.meal = id; return true;
}
// Departure: the meal is eaten by the hunt that just started.
export function eatMeal(save) { const id = mealOfSave(save); delete save.meal; return id; }
