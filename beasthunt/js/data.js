// Beast Hunt — static game data (original content).
export const COOP_HP_SCALE = Object.freeze([1, 1.6, 2.2, 2.8]);
export const ATK = [100, 135, 175, 220, 270, 330, 395];
export const ARMOR = [
  { def: 0, hp: 0 }, { def: 10, hp: 10 }, { def: 22, hp: 20 }, { def: 36, hp: 35 }, { def: 52, hp: 50 }, { def: 66, hp: 70 }, { def: 80, hp: 90 },
];
export const TIERS = ['t_iron', 't_boar', 't_frost', 't_ember', 't_starforge', 't_warrok', 't_crystal'];
export const DMG_SCALE = 0.3;
// Late-roll contact mitigation after the existing 0.38s invulnerability.
export const ROLL_HIT_MULT = .5;

// UPG[i] = cost to go from tier i to tier i+1.
export const UPG = [null,
  { shards: 300, w: { b_hide: 2, b_fang: 2, b_horn: 1 }, a: { b_hide: 3, b_fang: 1 } },
  { shards: 800, w: { f_hide: 2, f_fang: 2, f_horn: 1 }, a: { f_hide: 3, f_fang: 1, b_tail: 1 } },
  { shards: 1800, w: { e_hide: 2, e_fang: 2, e_horn: 1 }, a: { e_hide: 3, e_fang: 1, f_tail: 1 } },
  { shards: 4000, w: { b_gem: 1, f_gem: 1, e_gem: 1 }, a: { b_gem: 1, f_gem: 1, e_gem: 1, e_tail: 1 } },
  { shards: 5500, w: { w_hide: 3, w_fang: 2, w_gem: 1 }, a: { w_hide: 4, w_horn: 2, w_claw: 1 } },
  // Crystal Reaper tier: its scythe shards forge the weapons, its tail club the armor.
  { shards: 7500, w: { c_hide: 3, c_fang: 2, c_blade: 2, c_horn: 1 }, a: { c_hide: 4, c_fang: 1, c_tail: 2, c_horn: 1 } },
];

export const WTYPES = {
  gs: {
    speed: 5.4, rollCost: 24,
    light: [
      { dur: .78, h0: .30, h1: .46, mv: 1.0, reach: 3.7, arc: 1.3, lunge: 2.2, sw: 'v' },
      { dur: .80, h0: .30, h1: .48, mv: 1.25, reach: 3.7, arc: 1.7, lunge: 1.8, sw: 'h' },
      { dur: 1.10, h0: .48, h1: .66, mv: 1.8, reach: 4.0, arc: 1.3, lunge: 2.6, sw: 'v' },
    ],
    // Numeric A nodes preserve legacy combo snapshots; B nodes use 3/4.
    combo: {
      next: [[1,3],[2,4],[0,4],[1,4],[0,3]],
      moves: [null,null,null,
        { dur:.70,h0:.24,h1:.36,mv:1.15,reach:3.9,arc:1.2,lunge:2.4,sw:'other' },
        { dur:1.20,h0:.40,h1:.90,mv:1.55,reach:4,arc:Math.PI*2,lunge:1.4,sw:'spin' }],
    },
    heavy: { charge: 1.5, mv0: 1.3, mv1: 3.8, dur: .95, h0: .28, h1: .46, reach: 4.1, arc: 1.3, lunge: 3, sw: 'v' },
  },
  db: {
    speed: 6.8, rollCost: 17,
    light: [
      { dur: .34, h0: .10, h1: .22, mv: .35, reach: 2.7, arc: 1.6, lunge: 1.3, sw: 'h' },
      { dur: .34, h0: .10, h1: .22, mv: .42, reach: 2.7, arc: 1.6, lunge: 1.1, sw: 'h2' },
      { dur: .34, h0: .10, h1: .22, mv: .50, reach: 2.7, arc: 1.6, lunge: 1.1, sw: 'h' },
      { dur: .52, h0: .18, h1: .32, mv: .85, reach: 2.9, arc: 1.6, lunge: 1.6, sw: 'v' },
    ],
    heavy: { charge: 0, cost: 22, multi: 5, mv0: .34, mv1: .34, dur: 1.0, h0: .12, h1: .86, reach: 2.9, arc: 6.4, lunge: 6, sw: 'spin' },
  },
  bow: {
    speed: 6.2, rollCost: 20,
    light: [
      { dur: .50, h0: .22, h1: .22, mv: .35, shot: true, sw: 'bow' },
      { dur: .50, h0: .22, h1: .22, mv: .40, shot: true, sw: 'bow' },
      { dur: .50, h0: .22, h1: .22, mv: .50, shot: true, sw: 'bow' },
    ],
    heavy: { charge: 1.2, mv0: .5, mv1: 2.0, dur: .55, h0: .12, h1: .12, shot: true, sw: 'bow' },
  },
};

export const MONSTERS = {
  boar: {
    hp: 1800, scale: 1.0, speed: 5.6, turn: 2.4, dmg: 1.0, biome: 'forest', proj: null,
    dims: { h: 1.85, bw: 1.45, bh: 1.3, hz: 2.0, headZ: 2.9, tailLen: 1.8, tailN: 3, tailW: .34, legX: 1.0, legZ: 1.25 },
    parts: { head: 1.25, body: 1.0, legs: .85, tail: 1.1 },
    brk: { head: 230, tail: 150, legs: 260 },
    atks: { bite: 3, charge: 4, stomp: 2.2, sweep: 1.5 },
  },
  frost: {
    hp: 3200, scale: 1.15, speed: 7.0, turn: 2.9, dmg: 1.25, biome: 'snow', proj: 'ice',
    dims: { h: 1.9, bw: 1.2, bh: 1.15, hz: 2.2, headZ: 3.2, tailLen: 3.6, tailN: 5, tailW: .5, legX: .95, legZ: 1.45 },
    parts: { head: 1.3, body: .95, legs: .9, tail: 1.15 },
    brk: { head: 340, tail: 300, legs: 380 },
    atks: { bite: 3, sweep: 2.5, leap: 3, spit: 2.5, charge: 1.5 },
  },
  ember: {
    hp: 5000, scale: 1.35, speed: 6.0, turn: 2.2, dmg: 1.55, biome: 'volcano', proj: 'fire',
    dims: { h: 2.1, bw: 1.6, bh: 1.45, hz: 2.4, headZ: 3.6, tailLen: 4.4, tailN: 6, tailW: .62, legX: 1.15, legZ: 1.55 },
    parts: { head: 1.35, body: .9, legs: .85, tail: 1.1 },
    brk: { head: 480, tail: 420, legs: 520 },
    atks: { bite: 2.5, sweep: 2.5, charge: 1.5, fireball: 3, breath: 2.5, leap: 1.5 },
  },
  warrok: {
    hp: 6800, scale: 1.0, speed: 5.2, turn: 2.0, dmg: 1.65, biome: 'volcano', proj: 'fire', biped: true,
    dims: { h: 2.5, bw: 1.5, bh: 2.0, hz: 1.0, headZ: .9, tailLen: 0, tailN: 0, tailW: 0, legX: .6, legZ: .4, armX: 1.6, armZ: .2, sweepR: 3.6, legCoords: [[1, 0], [-1, 0]] },
    parts: { head: 1.35, body: .9, legs: .8, arms: 1.05 },
    brk: { head: 520, arms: 420, legs: 560 },
    atks: { bite: 3, stomp: 2.4, sweep: 2, charge: 2, spit: 2.2, leap: 1.5 },
  },
};

// Preserve the original procedural anatomy before the live actor substitutions.
for (const [id,archetype] of [['bramble','boar'],['legacy_frost','frost'],['legacy_ember','ember']]) {
 MONSTERS[id]={...structuredClone(MONSTERS[archetype]),archetype};
}

// Regional stats and persistent IDs stay unchanged; only anatomy is replaced.
// Actor breaks mirror Warrok: head and arms break, legs build toward a topple.
const ACTOR_BRK = { boar: { head: 230, arms: 190, legs: 260 }, frost: { head: 340, arms: 300, legs: 380 }, ember: { head: 480, arms: 420, legs: 520 } };
for (const [id,actor,bw,h,headZ,armX] of [
 ['boar','Maw',.92,1.85,.32,1.05],['frost','Mutant',.9,1.9,.28,1],['ember','Pumpkinhulk',.95,2.1,.3,1.15],
]) {
 const d=MONSTERS[id];Object.assign(d,{actor,biped:true,brk:{...ACTOR_BRK[id]},parts:{head:d.parts.head,body:d.parts.body,legs:d.parts.legs,arms:1.05}});
 d.dims={h,bw,projectileY:{boar:2.7,frost:3.26,ember:3.7}[id],bh:h*.7,hz:.6,headZ,tailLen:0,tailN:0,tailW:0,legX:.4,legZ:0,armX,armZ:.12,sweepR:armX+1.3,legCoords:[[1,0],[-1,0]]};
}

// Crystal Reaper (2026-12-13): an original rigged model (assets/monsters/CrystalReaper.glb,
// built by tools/crystal-reaper/build.py). Its crown, scythes and tail club are authored
// hard parts, so head, arms and tail all break visibly; legs build toward a topple.
MONSTERS.reaper = {
  hp: 8200, scale: 1.25, speed: 6.4, turn: 2.6, dmg: 1.8, biome: 'crystal', proj: 'ice', biped: true, actor: 'CrystalReaper', loot: 'parts',
  dims: { h: 2.0, bw: .75, bh: 1.4, hz: 1.0, headZ: 2.03, tailLen: 2.6, tailN: 2, tailW: .4, legX: .6, legZ: 0, armX: 1.05, armZ: 1.7, projectileY: 2.9, legCoords: [[1, 0], [-1, 0]] },
  parts: { head: 1.35, body: .9, legs: .85, arms: 1.0, tail: 1.2 },
  brk: { head: 520, arms: 460, tail: 420, legs: 580 },
  atks: { bite: 3, stomp: 2.2, sweep: 2.2, leap: 1.8, spit: 2.4, charge: 1.4 },
  // Quest-brief names for this anatomy (i18n keys a_<name>); the sim keys stay generic.
  atkLabel: { bite: 'swipe_scythe', stomp: 'stomp_scythe', sweep: 'sweep_tail', spit: 'spit_crystal' },
};

export const QUESTS = [
  { id: 'q1', mon: 'boar', hr: 0, shards: 400, gold: 20, need: null },
  { id: 'q2', mon: 'frost', hr: 0, shards: 900, gold: 40, need: 'q1' },
  { id: 'q3', mon: 'ember', hr: 0, shards: 1600, gold: 60, need: 'q2' },
  { id: 'q4', mon: 'boar', hr: 1, shards: 1500, gold: 50, need: 'q3' },
  { id: 'q5', mon: 'frost', hr: 1, shards: 2400, gold: 70, need: 'q4' },
  { id: 'q6', mon: 'ember', hr: 1, shards: 3600, gold: 100, need: 'q5' },
  { id: 'q7', mon: 'warrok', hr: 0, shards: 4200, gold: 120, need: 'q6' },
  { id: 'q8', mon: 'warrok', hr: 1, shards: 5600, gold: 150, need: 'q7' },
  { id: 'q9', mon: 'bramble', hr: 1, shards: 1500, gold: 50, need: 'q8' },
  { id: 'q10', mon: 'legacy_frost', hr: 1, shards: 2400, gold: 70, need: 'q9' },
  { id: 'q11', mon: 'legacy_ember', hr: 1, shards: 3600, gold: 100, need: 'q10' },
  { id: 'q12', mon: 'reaper', hr: 0, shards: 6000, gold: 160, need: 'q8' },
];
export const HR = { hp: 1.9, dmg: 1.45, spd: 1.1 };
export const PREFIX = { boar: 'b', frost: 'f', ember: 'e', warrok: 'w', bramble: 'b', legacy_frost: 'f', legacy_ember: 'e', reaper: 'c' };
export const TIME_LIMIT = 600;
export const MAX_CARTS = 3;
export const POTIONS = 5;

export function rollLoot(q, broke, rnd = Math.random) {
  const p = PREFIX[q.mon], out = {};
  const add = (k, n = 1) => { out[k] = (out[k] || 0) + n; };
  if (MONSTERS[q.mon].loot === 'parts') return partLoot(q, broke, rnd, p, out, add);
  for (let i = 0; i < 3 + (q.hr ? 1 : 0); i++) add(rnd() < .55 ? p + '_hide' : p + '_fang');
  // Compatibility: former guaranteed break slots become clear slots, never stack.
  const actor = !!MONSTERS[q.mon].actor;
  if (actor || broke.head) add(p + '_horn');
  if (actor || broke.tail) add(p + '_tail');
  // Actor break bonuses stay inside each region's existing recipe materials.
  if (actor && broke.head) add(p + '_horn');
  if (broke.arms) add(p + (actor ? '_fang' : '_claw'));
  if (q.hr) add(p + '_gem');
  return out;
}

// Newer monsters: one guaranteed horn, and every broken part pays its own material.
function partLoot(q, broke, rnd, p, out, add) {
  for (let i = 0; i < 3 + (q.hr ? 1 : 0); i++) add(rnd() < .55 ? p + '_hide' : p + '_fang');
  add(p + '_horn');
  if (broke.head) add(p + '_horn');
  if (broke.arms) add(p + '_blade', 2);
  if (broke.tail) add(p + '_tail', 2);
  if (q.hr) add(p + '_gem');
  return out;
}

// ---------- hub presentation helpers (read-only; never used by the sim) ----------
// Recommended weapon/armor tier per quest: the gear the previous region's materials can forge.
export const QUEST_REC = Object.freeze({ q1: 1, q2: 2, q3: 3, q4: 3, q5: 4, q6: 4, q7: 5, q8: 5, q9: 5, q10: 5, q11: 5, q12: 6 });
// Difficulty from effective HP x damage, on a 1–5 star log scale (boar dawn = 1).
export function questStars(q) {
  const d = MONSTERS[q.mon], hp = d.hp * (q.hr ? HR.hp : 1), dmg = d.dmg * (q.hr ? HR.dmg : 1);
  return Math.max(1, Math.min(5, Math.round(Math.log2(hp * dmg / (MONSTERS.boar.hp * MONSTERS.boar.dmg))) + 1));
}
// Possible drops mirroring rollLoot: cond is the i18n key of the condition, null when guaranteed.
export function lootTable(q) {
  const d = MONSTERS[q.mon], p = PREFIX[q.mon], actor = !!d.actor, out = [];
  out.push({ k: p + '_hide', cond: null }, { k: p + '_fang', cond: null });
  if (d.loot === 'parts') {
    out.push({ k: p + '_horn', cond: null }, { k: p + '_horn', cond: 'brk_head' }, { k: p + '_blade', cond: 'brk_arms' }, { k: p + '_tail', cond: 'brk_tail' });
    if (q.hr) out.push({ k: p + '_gem', cond: 'rank1' });
    return out;
  }
  out.push({ k: p + '_horn', cond: actor ? null : 'brk_head' });
  if (actor || d.brk.tail != null) out.push({ k: p + '_tail', cond: actor ? null : 'brk_tail' });
  if (actor && d.brk.head != null) out.push({ k: p + '_horn', cond: 'brk_head' });
  if (d.brk.arms != null) out.push({ k: p + (actor ? '_fang' : '_claw'), cond: 'brk_arms' });
  if (q.hr) out.push({ k: p + '_gem', cond: 'rank1' });
  return out;
}
