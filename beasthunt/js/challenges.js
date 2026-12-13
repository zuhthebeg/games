// Hunt challenges (2026-12-13): every quest carries three goals to come back for.
//   win   – slay it
//   break – break its signature part (tail, else arms, else head)
//   clean – slay it without fainting
// The first time a break or clean goal is met it pays a bonus of half the quest's
// reward; all three earn the monster's hunt medal. Kept on the save's clear entry
// as a bit mask (clears[q].m), so it adds nothing to sim, snapshots or co-op.
export const GOAL_BITS = { win: 1, break: 2, clean: 4 };
export const ALL_GOALS = 7;
export const GOAL_BONUS = .5;
// The part a quest's break goal asks for: the showiest one the monster can lose.
export function goalPart(def) {
  const b = def?.brk || {};
  for (const k of ['tail', 'arms', 'head']) if (b[k] != null) return k;
  return null;
}
export function questGoals(q, def) {
  const part = goalPart(def);
  return [{ id: 'win', bit: 1 }, ...(part ? [{ id: 'break', bit: 2, part }] : []), { id: 'clean', bit: 4 }];
}
// Bits the quest's goals can reach (a monster with nothing to break has two goals).
export const goalsMask = (q, def) => questGoals(q, def).reduce((a, g) => a | g.bit, 0);
// Goals one hunt result meets. Every goal needs the win.
export function goalsMet(q, def, res) {
  if (!res?.win) return 0;
  let m = 1; const part = goalPart(def);
  if (part && res.broke?.[part]) m |= 2;
  if (!res.carts) m |= 4;
  return m;
}
// Goals already earned on a clear entry. Clears from before goals existed count the win.
export const earned = (c) => !c ? 0 : (c.m | 0) | (c.n > 0 ? 1 : 0);
// Record one result on the clear entry. Returns the newly earned bits and the bonus.
export function recordGoals(c, q, def, res) {
  const before = earned(c), met = goalsMet(q, def, res), fresh = met & ~before;
  c.m = before | met;
  const paid = ((fresh & 2) ? 1 : 0) + ((fresh & 4) ? 1 : 0);
  const full = goalsMask(q, def);
  return { fresh, bonus: Math.round(q.shards * GOAL_BONUS) * paid, medal: (c.m & full) === full && (before & full) !== full };
}
