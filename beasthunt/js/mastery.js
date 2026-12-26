// Weapon mastery (2026-12-26, content round #101). Six weapons, and nothing to show for sticking
// with one or for picking up another. Now each weapon counts its won hunts and climbs ten
// mastery levels; reaching a level pays a share of that hunt's quest reward once. The hub shows
// the current weapon's level and the wins to the next, the result card the progress. Nothing
// here touches the hunt itself. Debug runs and replays (duplicate results) do not count.
// Pure rules: the save keeps one count per weapon, save.mast[weapon].
export const MASTERY = Object.freeze({ wins: Object.freeze([1, 3, 6, 10, 15, 21, 28, 36, 45, 55]), pay: .25 });
export const MAX_MASTERY = MASTERY.wins.length;
export const masteryWins = (save, w) => { const n = save?.mast?.[w]; return Number.isInteger(n) && n > 0 ? n : 0; };
// Level for a win count, and the wins still needed for the next level (0 at the top).
export function masteryLevel(wins) {
  const W = MASTERY.wins; let lv = 0; while (lv < W.length && wins >= W[lv]) lv++;
  return { lv, need: lv < W.length ? W[lv] - wins : 0, next: lv < W.length ? W[lv] : 0 };
}
// Count one won hunt with weapon w. Returns { w, wins, lv, up, need, pay } and updates save.mast.
export function noteMastery(save, w, win, shards = 0) {
  if (!save || !w) return null;
  const all = save.mast && typeof save.mast === 'object' && !Array.isArray(save.mast) ? save.mast : (save.mast = {});
  const was = masteryWins(save, w), wins = win ? was + 1 : was;
  if (win) all[w] = wins;
  const before = masteryLevel(was).lv, L = masteryLevel(wins), up = L.lv > before;
  return { w, wins, lv: L.lv, need: L.need, up, pay: up ? Math.round(shards * MASTERY.pay) : 0 };
}
