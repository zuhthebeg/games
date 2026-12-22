// Hunt records (2026-12-23, content round #62). Each hunt tracks the hardest single blow you
// landed and the longest run of hits you chained without being hit. The result card shows both,
// beside your best with that weapon, and marks a new best. Bests are kept per weapon in the
// save (save.recs), so every weapon has its own two numbers to beat. Pure rules, no DOM.
export const REC_WEAPONS = Object.freeze(['gs', 'db', 'bow', 'hm', 'ln', 'kt']);
// Live tracking from hit/hurt events (game.js).
export function recHit(st, damage) {
  if (!st || !(damage > 0)) return st;
  st.maxHit = Math.max(st.maxHit | 0, Math.round(damage));
  st.chain = (st.chain | 0) + 1; st.bestChain = Math.max(st.bestChain | 0, st.chain);
  return st;
}
export function recHurt(st) { if (st) st.chain = 0; return st; }
// Compare this hunt with the weapon's bests; when keep is true (a real hunt, not a debug trial
// or a replayed result) write any new best into save.recs. Returns what the card shows.
export function noteRecords(save, weapon, st, keep = true) {
  const hit = st?.maxHit | 0, chain = st?.bestChain | 0;
  if (!REC_WEAPONS.includes(weapon) || (!hit && !chain)) return null;
  const all = save && typeof save.recs === 'object' && save.recs ? save.recs : null, old = all?.[weapon] || {};
  const out = { hit, chain, bestHit: old.hit | 0, bestChain: old.chain | 0, newHit: hit > (old.hit | 0), newChain: chain > (old.chain | 0) };
  if (keep && save && (out.newHit || out.newChain)) {
    const recs = save.recs && typeof save.recs === 'object' ? save.recs : (save.recs = {});
    recs[weapon] = { hit: Math.max(hit, old.hit | 0), chain: Math.max(chain, old.chain | 0) };
  }
  return out;
}
