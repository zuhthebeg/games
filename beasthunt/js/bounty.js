// Daily bounties (2026-12-15): three hunts a day, each with a twist, for a bonus on top of the
// quest reward. Pure rules: the day key and the open quests in, the bounties out. The save
// keeps the day, paid slots and the quest pool used to assign those slots (save.bty).
import { MONSTERS, PREFIX, WTYPES, TIME_LIMIT, lootTable } from './data.js?v=20261222bh216';

export const BOUNTY = Object.freeze({ n: 3, fast: Math.round(TIME_LIMIT * .7), topples: 2, parts: 2, pay: .8 });
const KINDS = ['fast', 'topple', 'weapon', 'parts'];
const RARE = ['_gem', '_tail', '_blade', '_claw', '_horn'];

// Local calendar day, so bounties turn over at the player's midnight.
export function dayKey(d = new Date()) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const breakable = (mon) => Object.values(MONSTERS[mon].brk || {}).filter((v) => v != null).length;

// The monster's rarest everyday part; a gem pays one, anything else two.
export function bountyMat(q) {
  const keys = lootTable(q).map((x) => x.k), p = PREFIX[q.mon];
  for (const s of RARE) if (keys.includes(p + s)) return { k: p + s, n: s === '_gem' ? 1 : 2 };
  return { k: p + '_fang', n: 2 };
}
export function bountyReward(q) { return { shards: Math.max(10, Math.round(q.shards * BOUNTY.pay / 10) * 10), mat: bountyMat(q) }; }

// open: the story quests this save can hunt, in story order. Different monsters where the
// save has three or more open; never the same twist twice on one monster.
export function dailyBounties(day, open) {
  if (!open?.length) return [];
  const r = rng(hash('bty:' + day)), pool = open.slice(-8), picks = [];
  for (let i = 0; i < BOUNTY.n; i++) {
    const left = pool.filter((q) => !picks.some((b) => b.q.id === q.id));
    const q = (left.length ? left : pool)[Math.floor(r() * (left.length || pool.length))];
    const used = picks.filter((b) => b.q.id === q.id).map((b) => b.kind);
    const kinds = KINDS.filter((k) => !used.includes(k) && (k !== 'parts' || breakable(q.mon) >= BOUNTY.parts));
    const kind = kinds[Math.floor(r() * kinds.length)];
    const wkeys = Object.keys(WTYPES), w = kind === 'weapon' ? wkeys[Math.floor(r() * wkeys.length)] : undefined;
    picks.push({ i, q, kind, ...(w ? { w } : {}), ...bountyReward(q) });
  }
  return picks;
}
// Freeze the pool on first view so an unlock cannot change existing assignments or paid slots.
export function bountyBoard(save, day, open) {
  const ids = save.bty?.d === day ? save.bty.pool : null;
  const pool = Array.isArray(ids) && ids.length > 0 && ids.length <= 8
    ? ids.map((id) => open.find((q) => q.id === id)) : [];
  if (pool.length && pool.every(Boolean) && new Set(ids).size === ids.length) return dailyBounties(day, pool);
  if (!open.length) return [];
  save.bty = { d: day, m: paidMask(save, day), pool: open.slice(-8).map((q) => q.id) };
  return dailyBounties(day, open);
}
// Whether one won hunt meets a bounty. run: { weapon, topples } from the hunt itself.
export function bountyMet(b, res, run = {}) {
  if (!res?.win || res.quest?.id !== b.q.id || res.quest?.elite) return false;
  if (b.kind === 'fast') return res.time <= BOUNTY.fast;
  if (b.kind === 'topple') return (run.topples | 0) >= BOUNTY.topples;
  if (b.kind === 'weapon') return run.weapon === b.w;
  if (b.kind === 'parts') return Object.values(res.broke || {}).filter(Boolean).length >= BOUNTY.parts;
  return false;
}
// Paid mask for today (a stale day counts as nothing paid).
export const paidMask = (save, day) => save.bty?.d === day ? save.bty.m | 0 : 0;
// Pays every bounty this hunt meets and has not been paid today; returns the ones paid.
export function payBounties(save, day, list, res, run) {
  let m = paidMask(save, day); const paid = [];
  for (const b of list) if (!(m >> b.i & 1) && bountyMet(b, res, run)) {
    m |= 1 << b.i; save.shards += b.shards; save.mats[b.mat.k] = (save.mats[b.mat.k] || 0) + b.mat.n; paid.push(b);
  }
  if (paid.length) save.bty = { ...(save.bty?.d === day ? save.bty : null), d: day, m };
  return paid;
}
