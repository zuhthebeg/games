// Element resistance (2026-12-25, user: "방어구 강화도 신경써주고, 속성별 강화를 추가한다던가해서 소재가
// 더 들어가게끔"). The armor line itself has no element; instead each of the six elements has
// its own resistance level, 0-5, paid in that element's crystals. A level takes 4% off every
// blow (and venom, fire pools...) of monsters of that element. The level cap follows the armor
// tier (one every three tiers), and a resistance stays through armor upgrades.
// Save: res = { fire: 2, ... }, only written once one is bought. The sim stores the hunt's cut
// (player.rcut) only when there is one, so saves without it keep their snapshots.
import { monElem } from './mon-elem.js?v=20261225bh339';
export const RESIST = Object.freeze({
  max: 5, cut: .04,
  cores: Object.freeze([2, 3, 3, 4, 6]), grade: Object.freeze([1, 1, 2, 2, 3]),
  shards: Object.freeze([400, 1500, 5000, 12000, 24000]),
});
const ELS = ['raw', 'poison', 'ice', 'thunder', 'fire', 'crystal'];
export const resistCap = (tier) => Math.max(1, Math.min(RESIST.max, Math.ceil((tier | 0) / 3)));
export function resistOf(save, el) {
  const v = save?.res?.[el];
  return ELS.includes(el) && Number.isInteger(v) ? Math.max(0, Math.min(RESIST.max, v)) : 0;
}
// Price of the next level, or null at the top or at this armor's cap.
export function resistCost(save, el) {
  const n = resistOf(save, el);
  if (!ELS.includes(el) || n >= resistCap(save?.armor)) return null;
  return { shards: RESIST.shards[n], mats: { ['core_' + el + RESIST.grade[n]]: RESIST.cores[n] } };
}
export const resistPct = (n) => Math.round(RESIST.cut * 100 * n);
// Share taken off this monster's damage.
export const resistCut = (save, mon) => Math.round(RESIST.cut * 100 * resistOf(save, monElem(mon))) / 100;
// A save's res field: known elements with whole levels only, or null when nothing is left.
export function cleanResist(res) {
  const out = {};
  if (res && typeof res === 'object') for (const el of ELS) { const n = resistOf({ res }, el); if (n) out[el] = n; }
  return Object.keys(out).length ? out : null;
}
