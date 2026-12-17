// Material trade (2026-12-14): the forge can buy the few materials an upgrade is short of,
// paid in Luma, but only materials of monsters the hunter has already brought down.
// A rare part costs about one hunt's Luma, so hunting stays the better deal; the trade
// just ends the "one tail short, hunt it again" grind. Hub only: nothing here reaches the sim.
import { QUESTS, PREFIX } from 'bh/data';

// Price of one material as a share of its monster's quest reward.
export const PART_MULT = Object.freeze({ hide: .3, fang: .4, horn: .9, claw: .9, blade: .9, tail: 1.1, gem: 2 });
const MON_OF = Object.fromEntries(Object.entries(PREFIX).map(([m, p]) => [p, m]));
const split = (k) => { const i = k.indexOf('_'); return [k.slice(0, i), k.slice(i + 1)]; };

// The quest a material comes from (lowest reward if a monster has several).
export function matQuest(k) {
  const [p] = split(k), mon = MON_OF[p];
  return QUESTS.filter((q) => q.mon === mon).sort((a, b) => a.shards - b.shards)[0] || null;
}
export function matPrice(k) {
  const q = matQuest(k), mult = PART_MULT[split(k)[1]];
  return q && mult ? Math.max(10, Math.round(q.shards * mult / 10) * 10) : 0;
}
// Tradable once any quest for its monster has been won.
export function matTradable(k, clears) {
  const [p] = split(k), mon = MON_OF[p];
  return !!matPrice(k) && QUESTS.some((q) => q.mon === mon && clears?.[q.id]?.n > 0);
}
// What buying the shortfall of `mats` would cost. ok: every missing material can be traded.
export function tradeQuote(mats, have, clears, purpose='armor') {
  const items = [], locked = [];
  for (const [k, n] of Object.entries(mats)) {
    const miss = n - (have[k] || 0); if (miss <= 0) continue;
    if (matTradable(k, clears)) items.push({ k, n: miss, price: matPrice(k) * miss }); else locked.push(k);
  }
  // A weapon trade is a last-item top-up, not a replacement for hunting.
  if(purpose==='weapon' && !locked.length && items.length &&
     (items.length!==1 || items[0].n!==1 || !/_(hide|fang)$/.test(items[0].k))){
    return {items,locked,total:0,ok:false,hunt:true};
  }
  return { items, locked, total: items.reduce((a, x) => a + x.price, 0), ok: items.length > 0 && !locked.length };
}
// Buy the quote's materials. Returns false (and changes nothing) if Luma falls short.
export function buyQuote(save, quote, extra = 0) {
  if (!quote.ok || save.shards < quote.total + extra) return false;
  save.shards -= quote.total;
  for (const x of quote.items) save.mats[x.k] = (save.mats[x.k] || 0) + x.n;
  return true;
}
