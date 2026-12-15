// Hunting companions (2026-12-15). Pure rules: no renderer, clock or browser globals.
// Three pets, each the baby of a beast the hunter has already beaten:
//   atk  - Crystal Reaper whelp: bites with crystal, builds the crystal status
//   heal - Source Lantern whelp: lays a healing field when its hunter is low
//   ctl  - Storm Pangolin whelp: zaps with thunder and stuns or topples the beast
// Each grows from level 1 to 10 by hunting with its hunter; level 5 and level 10
// each open one bigger skill. Pet blows are small next to the hunter's own (about a
// tenth). The beast now and then turns on a pet; a pet that is hit lies down a while.
export const PETS = Object.freeze({
  reaper: { role: 'atk', mon: 'reaper', quest: 'q12', elem: 'crystal', h: 1.15, col: 0xc79bff },
  lantern: { role: 'heal', mon: 'lantern', quest: 'q17', h: 1.05, col: 0xffe08a },
  pangolin: { role: 'ctl', mon: 'pangolin', quest: 'q19', elem: 'thunder', h: .95, col: 0xffe25a },
});
export const PET_KINDS = Object.freeze(Object.keys(PETS));
export const PET_MAX = 10;
// Experience per hunt with the pet along: a win 3, a loss 1, strengthened beasts double.
export const PET_XP = Object.freeze({ win: 3, loss: 1, elite: 2 });
// Experience to go from level L to L+1 is L+2 (level 10 after 63 in all, about 21 wins).
export const petNeed = (lv) => lv + 2;
export function petLevel(xp) {
  let lv = 1, left = Math.max(0, Math.floor(+xp || 0));
  while (lv < PET_MAX && left >= petNeed(lv)) { left -= petNeed(lv); lv++; }
  return { lv, xp: left, need: lv < PET_MAX ? petNeed(lv) : 0 };
}
export const petUnlocked = (kind, clears = {}) => !!PETS[kind] && clears?.[PETS[kind].quest]?.n > 0;
// The pet a save or a co-op loadout brings: { kind, lv } or null.
export function petOf(save) {
  const k = save?.pet;
  if (!PETS[k] || (save.clears && !petUnlocked(k, save.clears))) return null;
  return { kind: k, lv: petLevel(save.pets?.[k]).lv };
}
export function petGain(win, elite) { return (win ? PET_XP.win : PET_XP.loss) * (elite ? PET_XP.elite : 1); }

// Combat numbers. mv is the share of the hunter's attack in one pet blow
// (hunter blows are .35-1.8 of it, several a second).
export const PET = Object.freeze({
  speed: 7.5, follow: 2.4, side: .55, leash: 20, reach: 1.7, down: 6, inv: 1.5, aggro: .2, aggroEvery: 4, aggroR: 16,
  atk: { every: 1.5, mv0: .15, mvLv: .01, dur: .7, hit: .32,
    combo: { lv: 5, every: 20, hits: 3, mv: .18, dur: 1.2 },
    burst: { lv: 10, every: 75, k: .3 } },
  ctl: { reach: 6, every: 2.4, mv0: .06, mvLv: .004, dur: .6, hit: .3,
    skill: { every0: 26, everyLv: .8, para0: 1.2, paraLv: .05, dur: 1.1, hit: .55 },
    topple: { lv: 5, dur: 3 }, chain: { lv: 10, k: .3 } },
  heal: { below: .5, every0: 32, everyLv: 1.2, amt0: .25, amtLv: .015, time: 4, r: 3.6, dur: 1.2,
    guard: { lv: 5, cut: .3, time: 6 }, revive: { lv: 10, hp: .4, inv: 2 } },
});
export const petMv = (role, lv) => role === 'atk' ? PET.atk.mv0 + PET.atk.mvLv * (lv - 1) : PET.ctl.mv0 + PET.ctl.mvLv * (lv - 1);
export const ctlEvery = (lv) => Math.round((PET.ctl.skill.every0 - PET.ctl.skill.everyLv * (lv - 1)) * 10) / 10;
export const ctlPara = (lv) => Math.round((PET.ctl.skill.para0 + PET.ctl.skill.paraLv * (lv - 1)) * (lv >= PET.ctl.chain.lv ? 2 : 1) * 100) / 100;
export const healEvery = (lv) => Math.round((PET.heal.every0 - PET.heal.everyLv * (lv - 1)) * 10) / 10;
export const healAmt = (lv) => Math.round((PET.heal.amt0 + PET.heal.amtLv * (lv - 1)) * 1000) / 1000;
// Skills a pet of that kind has at that level, in order (the base one, then 5 and 10).
export function petSkills(kind, lv) {
  const r = PETS[kind]?.role; if (!r) return [];
  return [r + '_s0', r + '_s5', r + '_s10'].map((id, i) => ({ id, lv: [1, 5, 10][i], on: lv >= [1, 5, 10][i] }));
}
// Wire row for a pet (world -> guests): [ownerId, kind, lv, x, z, yaw, state, t].
export const PET_STATES = Object.freeze(['idle', 'move', 'atk', 'cast', 'down']);
