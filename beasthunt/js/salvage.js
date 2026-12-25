// Spare parts into crystals (2026-12-25): monster parts nothing in the forge will ask for any
// more turn into crystals of that monster's element, so old and rank-15 monsters' parts all
// have a use. Parts still wanted (`reserve`) are always left alone.
import { QUESTS, PREFIX } from 'bh/data';
import { coreDrop, isCore } from './forge-materials.js?v=20261225bh327';
export const SALVAGE = Object.freeze({ batch: 8, hide: 1, fang: 1, horn: 2, blade: 2, claw: 2, tail: 2, gem: 4 });
const CORE_OF = Object.fromEntries(QUESTS.map((q) => [PREFIX[q.mon], coreDrop(q)?.k]).filter(([, k]) => k));
const split = (k) => { const i = k.lastIndexOf('_'); return [k.slice(0, i), k.slice(i + 1)]; };
export function addMats(into, mats, times = 1) { for (const [k, n] of Object.entries(mats || {})) into[k] = (into[k] || 0) + n * times; return into; }
// { take: parts to give, gain: crystals to get, parts, cores } for a bag and what to keep of it.
export function salvagePlan(bag = {}, reserve = {}) {
  const pools = {}, take = {}, gain = {};
  for (const [k, n] of Object.entries(bag)) {
    const [p, kind] = split(k), core = CORE_OF[p], w = SALVAGE[kind], spare = n - (reserve[k] || 0);
    if (isCore(k) || !core || !w || spare <= 0) continue;
    (pools[core] ||= []).push({ k, w, n: spare });
  }
  let parts = 0, cores = 0;
  for (const [core, list] of Object.entries(pools)) {
    const got = Math.floor(list.reduce((a, x) => a + x.w * x.n, 0) / SALVAGE.batch); if (!got) continue;
    // Heaviest first: weights divide each other, so whole batches always come out even.
    let left = got * SALVAGE.batch;
    for (const x of list.sort((a, b) => b.w - a.w)) { const n = Math.min(x.n, Math.floor(left / x.w)); if (n) { take[x.k] = n; left -= n * x.w; parts += n; } }
    gain[core] = got; cores += got;
  }
  return { take, gain, parts, cores };
}
export function salvage(save, reserve) {
  const plan = salvagePlan(save.mats, reserve); if (!plan.cores) return null;
  for (const [k, n] of Object.entries(plan.take)) save.mats[k] -= n;
  addMats(save.mats, plan.gain); return plan;
}
