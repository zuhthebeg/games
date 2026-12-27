// Hunting companions (2026-12-15). Pure rules: no renderer, clock or browser globals.
// Three roles, one unlock per species. Skill unlocks at 5/10, recovery at 20/30.
export const PETS = Object.freeze({
  reaper: { role: 'atk', mon: 'reaper', quest: 'q12', elem: 'crystal', h: 1.15, col: 0xc79bff },
  lantern: { role: 'heal', mon: 'lantern', quest: 'q17', h: 1.05, col: 0xffe08a },
  pangolin: { role: 'ctl', mon: 'pangolin', quest: 'q19', elem: 'thunder', h: .95, col: 0xffe25a },
  bramble: { role:'atk', mon:'bramble', quest:'q9', elem:'crystal', h:.96, col:0xff9369, voice:'reaper', combo:15 },
  rhino: { role:'atk', mon:'rhino', quest:'q71', elem:'crystal', h:1.04, col:0x9bcaff, voice:'reaper', burst:55 },
  stag: { role:'heal', mon:'stag', quest:'q23', h:1.17, col:0xaceb8c, voice:'lantern', below:.6 },
  basin: { role:'heal', mon:'basin', quest:'q69', h:1.02, col:0xffabd6, voice:'lantern', healing:1.2 },
  penguin: { role:'ctl', mon:'penguin', quest:'q53', elem:'thunder', h:1, col:0x8eefff, voice:'pangolin', para:.25 },
  shrimp: { role:'ctl', mon:'shrimp', quest:'q54', elem:'thunder', h:1.04, col:0x75ffd4, voice:'pangolin', haste:3 },
});
export const petVoice = k => PETS[k]?.voice || k;
export const PET_KINDS = Object.freeze(Object.keys(PETS));
export const PET_MAX = 30;
export const PET_XP = Object.freeze({ win: 3, loss: 1, elite: 4 });
export const petNeed = lv => 6 + 2 * lv;
export const PET_CAP = (PET_MAX - 1) * (6 + PET_MAX);
// Only persisted v1 saves used L+2. Never scale wire XP, or XP earned after the old cap.
export function migratePets(save) {
  if (save.petCurve === 2 || !save.pets) return;
  for (const k of ['reaper','lantern','pangolin']) {
    if (!Object.hasOwn(save.pets,k)) continue;
    let rest = Math.max(0, Math.floor(+save.pets[k] || 0)), xp = 0, lv = 1;
    while (lv < 10 && rest >= lv + 2) { rest -= lv + 2; xp += petNeed(lv++); }
    save.pets[k] = Math.min(PET_CAP, xp + (lv === 10 ? rest : Math.round(rest * petNeed(lv) / (lv + 2))));
  }
  save.petCurve = 2;
}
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
export function petGain(win, elite) { return !win ? PET_XP.loss : elite ? PET_XP.elite : PET_XP.win; }

// Combat numbers. mv is the share of the hunter's attack in one pet blow
// (hunter blows are .35-1.8 of it, several a second).
export const PET = Object.freeze({
  speed: 7.5, follow: 2.4, side: .55, leash: 20, reach: 1.7, down: 6, inv: 1.5, aggro: .2, aggroEvery: 4, aggroR: 6,
  atk: { every: 1.5, mv0: .15, mvLv: .01, dur: .7, hit: .32,
    combo: { lv: 5, every: 20, hits: 3, mv: .18, dur: 1.2 },
    burst: { lv: 10, every: 75, k: .3 } },
  ctl: { reach: 6, every: 2.4, mv0: .06, mvLv: .004, dur: .6, hit: .3,
    skill: { every0: 26, everyLv: .8, para0: 1.2, paraLv: .05, dur: 1.1, hit: .55 },
    topple: { lv: 5, dur: 3 }, chain: { lv: 10, k: .3 } },
  heal: { below: .5, every0: 32, everyLv: 1.2, amt0: .25, amtLv: .015, time: 4, r: 3.6, dur: 1.2,
    guard: { lv: 5, cut: .3, time: 6 }, revive: { lv: 10, hp: .4, inv: 2 } },
});
const growth = lv => Math.min(lv,10) - 1 + .2 * Math.max(0,Math.min(PET_MAX,lv)-10);
export const petDown = lv => PET.down - (lv >= 20 ? 1 : 0) - (lv >= 30 ? 1 : 0);
export const petMv = (role, lv) => role === 'atk' ? PET.atk.mv0 + PET.atk.mvLv * growth(lv) : PET.ctl.mv0 + PET.ctl.mvLv * growth(lv);
export const ctlEvery = (lv,k) => Math.round((PET.ctl.skill.every0 - (PETS[k]?.haste || 0) - PET.ctl.skill.everyLv * growth(lv)) * 10) / 10;
export const ctlPara = (lv,k) => Math.round((PET.ctl.skill.para0 + (PETS[k]?.para || 0) + PET.ctl.skill.paraLv * growth(lv)) * (lv >= PET.ctl.chain.lv ? 2 : 1) * 100) / 100;
export const healEvery = (lv) => Math.round((PET.heal.every0 - PET.heal.everyLv * growth(lv)) * 10) / 10;
export const healAmt = (lv,k) => Math.round((PET.heal.amt0 + PET.heal.amtLv * growth(lv)) * (PETS[k]?.healing || 1) * 1000) / 1000;
// Skills a pet of that kind has at that level, in order (the base one, then 5 and 10).
export function petSkills(kind, lv) {
  const r = PETS[kind]?.role; if (!r) return [];
  return [r + '_s0', r + '_s5', r + '_s10'].map((id, i) => ({ id, lv: [1, 5, 10][i], on: lv >= [1, 5, 10][i] }));
}
// Wire row for a pet (world -> guests): [ownerId, kind, lv, x, z, yaw, state, t].
export const PET_STATES = Object.freeze(['idle', 'move', 'atk', 'cast', 'down']);
