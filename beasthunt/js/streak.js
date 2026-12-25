// Win streak (2026-12-25, content round #89). Hunts had no thread from one to the next: a clean
// win and a scrappy one paid the same. Now every won hunt with no faints adds one to the streak,
// and from the second clean win in a row the quest reward grows by STREAK.step per win, up to
// STREAK.max. A faint or a lost hunt ends the streak. Nothing here makes a hunt longer; it only
// asks for a cleaner one. Debug runs and replays (duplicate results) neither count nor break it.
// Pure rules: the save keeps one number, save.streak.
export const STREAK = Object.freeze({ step: .05, max: .25 });
export const streakOf = (save) => (Number.isInteger(save?.streak) && save.streak > 0 ? save.streak : 0);
// Bonus share of the quest reward for a streak of n clean wins (n includes this win).
export const streakShare = (n) => (n >= 2 ? Math.min(STREAK.max, +(STREAK.step * (n - 1)).toFixed(2)) : 0);
// Apply one finished hunt. Returns { n, was, share, pay, broke } and updates save.streak.
export function noteStreak(save, res, shards = 0) {
  const was = streakOf(save), clean = !!res?.win && (res.carts | 0) === 0, n = clean ? was + 1 : 0;
  if (save) save.streak = n;
  const share = clean ? streakShare(n) : 0;
  return { n, was, share, pay: Math.round(shards * share), broke: !clean && was >= 2 };
}
