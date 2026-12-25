// Forge and crystal rules (redesigned 2026-12-25). A weapon's rank asks for that rank's own
// monster, its element for element crystals. A rank some weapon has already reached costs
// crystals and half the Luma only. Every hunt pays crystals of the monster's element
// as a settlement reward, independent of the RNG and part loot peers use.
import { QUEST_REC, FORGE, ELEMS, UPG } from 'bh/data';
import { monElem } from './mon-elem.js?v=20261225bh322';

export const coreKey = (el, grade) => 'core_' + el + grade;
export const isCore = (k) => k.startsWith('core_');
const gradeOf = (q) => { const r = QUEST_REC[q.base || q.id]; return r ? (q.elite || r >= 15 ? 3 : r >= 6 ? 2 : 1) : 0; };
export function coreDrop(q) {
  const el = monElem(q.mon), g = gradeOf(q);
  return el && g ? { k: coreKey(el, g), n: q.elite ? 3 : 2 } : null;
}
export function forgeDrops(q, lootTable) {
  const core = coreDrop(q);
  return core ? [core, ...lootTable(q)] : lootTable(q);
}

// ---------- weapon cost ----------
// Crystals of one forging step: first time at this rank / a rank already reached. Grade II
// from rank 7 on: the hunts open by then drop it. Grade III is left to rank-15 plus and resistance.
export const stepCores = (rank, first) => (first ? (rank >= 15 ? 4 : 2) : rank >= 15 ? 2 : 1);
export const forgeGrade = (rank) => (rank <= 6 ? 1 : 2);
const ranksOf = (own) => (own || []).map((id) => FORGE[id]?.rank || 0);
// The best rank any of the hunter's weapons has reached.
export const reachedRank = (save) => Math.max(1, ...Object.values(save?.wo || {}).flatMap(ranksOf));
const ready = (mats, bag) => coverCores(mats, bag).ok;
const short = (mats, bag) => Object.values(coverCores(mats, bag).miss).reduce((a, n) => a + n, 0);
// What weapon type k pays for node id now; null when it can't be forged yet (or is owned).
// { shards, mats, first, from, alts, alt }: `from` is the first rank a jump covers (null for a
// single step), `alts` the monsters a first-time rank can be made from, `alt` the one priced.
export function forgeCost(save, k, id, pick = null) {
  const n = FORGE[id], own = save?.wo?.[k] || [];
  if (!n || n.rank < 2 || own.includes(id)) return null;
  const ranks = ranksOf(own), reached = reachedRank(save), core = coreKey(n.elem, forgeGrade(n.rank));
  if (n.rank > reached) {
    if (!ranks.includes(n.rank - 1)) return null;
    const list = n.alts.map((a) => ({ p: a.p, mats: { [core]: stepCores(n.rank, true), ...a.mats } }));
    const bag = save.mats || {};
    const best = list.find((a) => a.p === pick) || list.find((a) => ready(a.mats, bag))
      || [...list].sort((a, b) => short(a.mats, bag) - short(b.mats, bag))[0];
    return { shards: n.shards, mats: best.mats, first: true, from: null, alts: n.alts.map((a) => a.p), alt: best.p };
  }
  // Reached before: straight there, paying each skipped rank's crystals and half Luma.
  const below = Math.max(0, ...ranks.filter((r) => r < n.rank)), mats = {};
  let shards = 0;
  for (let r = below + 1; r <= n.rank; r++) {
    const c = coreKey(n.elem, forgeGrade(r));
    mats[c] = (mats[c] || 0) + stepCores(r, false);
    shards += Math.round(UPG[r - 1].shards / 20) * 10;
  }
  return { shards, mats, first: false, from: below + 1 < n.rank ? below + 1 : null, alts: [], alt: null };
}

// ---------- crystals standing in for each other ----------
// Short of one crystal: two of another element at its grade, three of the grade below (nine two below), or one of
// any higher grade fill in for it, cheapest first. Nothing else is ever substituted.
export const SWAP = Object.freeze({ same: 2, lower: 3, higher: 1 });
export function coverCores(mats, bag = {}) {
  const left = { ...bag }, use = {}, miss = {}, swaps = {};
  const take = (k, n) => { left[k] -= n; use[k] = (use[k] || 0) + n; };
  for (const [k, n] of Object.entries(mats)) { const got = Math.min(n, Math.max(0, left[k] || 0)); if (got) take(k, got); if (got < n) miss[k] = n - got; }
  let filled = 0;
  for (const k of Object.keys(miss)) {
    if (!isCore(k)) continue;
    const g = Number(k.at(-1)), pools = [];
    pools.push([SWAP.same, ELEMS.map((e) => coreKey(e, g)).filter((x) => x !== k)]);
    for (let l = g - 1; l >= 1; l--) pools.push([SWAP.lower ** (g - l), ELEMS.map((e) => coreKey(e, l))]);
    for (let h = g + 1; h <= 3; h++) pools.push([SWAP.higher, ELEMS.map((e) => coreKey(e, h))]);
    for (const [rate, keys] of pools) {
      while (miss[k] > 0 && keys.reduce((a, x) => a + (left[x] || 0), 0) >= rate) {
        for (let i = 0; i < rate; i++) { const x = keys.reduce((a, b) => ((left[b] || 0) > (left[a] || 0) ? b : a)); take(x, 1); swaps[x] = (swaps[x] || 0) + 1; }
        miss[k]--; filled++;
      }
    }
    if (!miss[k]) delete miss[k];
  }
  return { ok: !Object.keys(miss).length, use, miss, swaps, filled };
}
// Pays Luma and materials (substitutes included). Returns false and changes nothing if short.
export function payCost(save, cost) {
  const c = coverCores(cost.mats, save.mats);
  if (!c.ok || !(save.shards >= cost.shards)) return false;
  save.shards -= cost.shards;
  for (const [k, n] of Object.entries(c.use)) save.mats[k] -= n;
  return true;
}
// Armor plus takes crystals of any one element: the one the hunter has most of.
export function richElem(bag = {}, grade = 3) { return ELEMS.reduce((a, b) => ((bag[coreKey(b, grade)] || 0) > (bag[coreKey(a, grade)] || 0) ? b : a)); }
