// All views are derived from unlocked quests. Never reorder the progression or payout pools.
export function storyRows(mode, open, clears, stars) {
  if (mode === 'unhunted') return open.filter(q=>!(clears[q.id]?.n>0 || clears[q.id+'e']?.n>0));
  const newest = open.slice().reverse();
  const done = q => clears[q.id]?.n > 0;
  if (mode === 'recent') {
    const pending = newest.filter(q => !done(q));
    return pending.length ? pending : newest.slice(0, 3);
  }
  if (mode === 'farm') return newest.filter(done);
  return newest.filter(q => mode === 'ch' + q.ch || mode === 'rank' + stars(q))
    .sort((a,b) => Number(done(a)) - Number(done(b)));
}
export function dailyRows(list, mask) {
  return list.slice().sort((a,b) => ((mask >> a.i) & 1) - ((mask >> b.i) & 1));
}
