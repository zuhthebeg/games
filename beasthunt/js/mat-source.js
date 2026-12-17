// Material sources (2026-12-17): tap a material the forge, armor, charm, trophy or plus
// cost is still short of and the hub lists the hunts that drop it, easiest first, with
// the condition (a part break) where one is needed. One tap opens that hunt. Pure: the
// caller hands in the quest list, the loot table and which quests are open.
export const SRC_MAX = 4;
// Story quests come before elite ones, open before locked, sure drops before part breaks.
export function matSources(k, quests, lootTable, isOpen, max = SRC_MAX) {
  const out = [];
  quests.forEach((q, i) => {
    const hits = lootTable(q).filter((x) => x.k === k);
    if (!hits.length) return;
    const sure = hits.find((x) => !x.cond), cond = sure ? null : hits[0].cond;
    out.push({ q, cond, open: !!isOpen(q), order: i });
  });
  const rank = (s) => (s.q.elite ? 4 : 0) + (s.open ? 0 : 2) + (s.cond ? 1 : 0);
  return out.sort((a, b) => rank(a) - rank(b) || a.order - b.order).slice(0, max);
}
