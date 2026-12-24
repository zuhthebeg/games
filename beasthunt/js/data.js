// Beast Hunt — static game data (original content).
export const COOP_HP_SCALE = Object.freeze([1, 1.6, 2.2, 2.8]);
export const ATK = [100, 135, 175, 220, 270, 330, 395, 470, 550, 640, 730, 820, 915, 1015, 1120];
export const ARMOR = [
  { def: 0, hp: 0 }, { def: 10, hp: 10 }, { def: 22, hp: 20 }, { def: 36, hp: 35 }, { def: 52, hp: 50 }, { def: 66, hp: 70 }, { def: 80, hp: 90 },
  { def: 94, hp: 110 }, { def: 108, hp: 130 }, { def: 122, hp: 150 },
  // Chapter 5 (2026-12-13): one tier per monster again.
  { def: 136, hp: 170 }, { def: 150, hp: 190 }, { def: 164, hp: 210 }, { def: 178, hp: 230 }, { def: 192, hp: 250 },
];
// Tier order follows the story order (2026-12-13): each region's beast forges the next tier,
// the Crystal Reaper's parts come fifth, the changed ones' heart crystals forge starforge,
// and Warrok's parts are the post-finale gear. Stored tier numbers keep their stats.
// Chapter 4 (2026-12-13) adds one tier per new monster after Warrok, starting with dune gear.
export const TIERS = ['t_iron', 't_boar', 't_frost', 't_ember', 't_crystal', 't_starforge', 't_warrok', 't_dune', 't_bastion', 't_lantern', 't_toad', 't_pango', 't_tusk', 't_hydra', 't_golem'];
export const DMG_SCALE = 0.3;
// Late-roll contact mitigation after the existing 0.38s invulnerability.
export const ROLL_HIT_MULT = .5;

// UPG[i] = cost to go from tier i to tier i+1: shards (shared with the weapon tree's ranks)
// and armor materials. Weapons forge on the tree (FORGE below) since 2026-12-13.
export const UPG = [null,
  { shards: 300, a: { b_hide: 3, b_fang: 1 } },
  // Swamp Weaver (q13): silk hide for the armor.
  { shards: 800, a: { f_hide: 3, f_fang: 1, b_tail: 1, v_hide: 2 } },
  // Gale Wing (q14): storm hide for the armor.
  { shards: 1800, a: { e_hide: 3, e_fang: 1, f_tail: 1, g_hide: 2 } },
  // Crystal Reaper tier: the armor wants a tail club.
  { shards: 2500, a: { c_hide: 4, c_fang: 1, c_tail: 1, e_tail: 1 } },
  // Starforge: the heart crystals of the three changed ones (Maw, Mutant, Pumpkinhulk).
  { shards: 5500, a: { m_gem: 1, u_gem: 1, h_gem: 1, c_tail: 1 } },
  { shards: 7500, a: { w_hide: 4, w_horn: 2, w_claw: 1 } },
  // Chapter 4: each depth's monster forges the next tier.
  { shards: 9500, a: { d_hide: 4, d_fang: 1, d_tail: 1, w_horn: 1 } },
  // Bastion Crab (q16): a battlement for the armor.
  { shards: 11000, a: { k_hide: 4, k_fang: 1, k_tail: 1, d_tail: 1 } },
  // Source Lantern (q17): a tail-fan crystal for the armor.
  { shards: 13000, a: { l_hide: 4, l_fang: 1, l_tail: 1, k_tail: 1 } },
  // Chapter 5, the echo: each old region's new apex forges the next tier.
  // Mire Toad (q18): a venom gland for the armor.
  { shards: 15000, a: { a_hide: 4, a_fang: 1, a_tail: 1, l_tail: 1 } },
  // Storm Pangolin (q19): a charged tail spine for the armor.
  { shards: 17000, a: { p_hide: 4, p_fang: 1, p_tail: 1, a_tail: 1 } },
  // Frost Tusk (q20): an icicle tail for the armor.
  { shards: 19500, a: { z_hide: 4, z_fang: 1, z_tail: 1, p_tail: 1 } },
  // Magma Hydra (q21): a burning tail spike for the armor.
  { shards: 22000, a: { x_hide: 4, x_fang: 1, x_tail: 1, z_tail: 1 } },
  // Prism Colossus (q22): a back crystal for the armor.
  { shards: 25000, a: { o_hide: 4, o_fang: 1, o_tail: 1, x_tail: 1 } },
];

// Greatsword normal blows that land bite in (2026-12-14): the hunter's swing runs at
// `rate` for `dur` s, so the blow lasts up to biteTicks longer than its dur.
export const GS_BITE = { dur: .14, rate: .3 };
export const biteTicks = (weapon, node) => weapon === 'gs' && node >= 0 && node <= 2 ? Math.ceil(GS_BITE.dur * (1 - GS_BITE.rate) * 60) : 0;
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
        // A short heavy press: a rising cut from low up over the head (2026-12-14).
        { dur:.70,h0:.24,h1:.36,mv:1.15,reach:3.9,arc:1.2,lunge:2.4,sw:'up' },
        { dur:1.20,h0:.40,h1:.90,mv:1.55,reach:4,arc:Math.PI*2,lunge:1.4,sw:'spin' }],
    },
    // Charged heavy (2026-12-21, user pick "회전 일섬"): the blade drags low at the
    // hip while charging, then one wide horizontal cut with a step.
    heavy: { charge: 1.5, mv0: 1.3, mv1: 3.8, dur: 1.1, h0: .38, h1: .56, reach: 4.1, arc: 2.1, lunge: 3, sw: 'h', sweep: true },
    // Full charge: the cut's pull carries one more full turn into a second cut.
    heavyFull: { charge: 1.5, mv0: 2.4, mv1: 2.4, dur: 1.65, h0: .38, h1: 1.1, multi: 2, reach: 4.3, arc: 2.3, lunge: 3.4, sw: 'h', sweep: true, full: true },
    // Perfect-dodge counter (user 2026-12-21): the old charged jump slam, as it was.
    dodgeCounter: { charge: 1.5, mv0: 1.3, mv1: 3.8, dur: .95, h0: .28, h1: .46, reach: 4.1, arc: 1.3, lunge: 3, sw: 'v', dodge: true },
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
      { dur: .50, h0: .22, h1: .22, mv: .42, shot: true, sw: 'bow' },
      { dur: .50, h0: .22, h1: .22, mv: .48, shot: true, sw: 'bow' },
      { dur: .50, h0: .22, h1: .22, mv: .60, shot: true, sw: 'bow' },
    ],
    heavy: { charge: 1.2, mv0: .6, mv1: 2.4, dur: .55, h0: .12, h1: .12, shot: true, sw: 'bow' },
    // Dodge counter (user 2026-12-22): a roll that looses as the hunter comes out of the tumble,
    // not a stand-and-shoot after it. Same power as a full draw; rolls `roll` m over `rollT` s.
    dodgeCounter: { charge: 1.2, mv0: .6, mv1: 2.4, dur: .74, h0: .3, h1: .3, shot: true, sw: 'bow', dodge: true, roll: 4.4, rollT: .42 },
  },
  // Hammer (2026-12-13): side swing, return swing, overhead slam. Every blow heaves the
  // hammer up and sinks into the load before it lands (2026-12-14: the released heavy
  // waits .44 s to land, so it is no longer the only move worth pressing). Holding heavy
  // winds up (three levels, movable); a release before spinAt is the ground slam.
  // Held past spinAt the hunter spins on the spot with the hammer out (stamina
  // drains); the release (or empty stamina) is the bat swing, stronger the longer
  // it spun. Head hits build a knock-out (KO) meter that topples the monster.
  hm: {
    speed: 5.6, rollCost: 22, chargeMove: .6, spinMove: .75,
    light: [
      { dur: .68, h0: .30, h1: .42, mv: .95, reach: 3.5, arc: 1.5, lunge: 1.6, sw: 'h' },
      { dur: .70, h0: .30, h1: .42, mv: 1.05, reach: 3.5, arc: 1.5, lunge: 1.4, sw: 'h2' },
      { dur: 1.08, h0: .52, h1: .62, mv: 1.75, reach: 3.7, arc: 1.0, lunge: 2.2, sw: 'v', slam: true },
    ],
    heavy: { charge: 1.3, spinAt: 1.7, spinCost: 16, mv0: .98, mv1: 3.7, dur: 1.30, h0: .62, h1: .76, reach: 4.0, arc: 1.6, lunge: 2.6, sw: 'heavy', slam: true },
    // Bat swing out of the spin: one last fast turn, then a flat full-body sweep.
    // frac = how long it spun (spinFull s for the most power).
    bat: { spinFull: 1.2, mv0: 3.9, mv1: 5.0, dur: 1.12, h0: .4, h1: .54, reach: 4.4, arc: 2.6, lunge: 1.8, sw: 'bat' },
  },
  // Lance: three quick reaching thrusts. Holding heavy raises the tower shield
  // (frontal guard; a block early in the hold is a perfect guard that fills the
  // charge); release is a charging dash thrust, farther the longer it was held.
  ln: {
    speed: 5.0, rollCost: 22, chargeMove: .4,
    light: [
      { dur: .46, h0: .16, h1: .24, mv: .52, reach: 4.6, arc: .6, lunge: .9, sw: 'thrust' },
      { dur: .46, h0: .16, h1: .24, mv: .58, reach: 4.6, arc: .6, lunge: .9, sw: 'thrust2' },
      { dur: .66, h0: .26, h1: .34, mv: .95, reach: 4.9, arc: .75, lunge: 1.6, sw: 'thrustHi' },
    ],
    heavy: { charge: 1.1, mv0: .45, mv1: 1.2, dur: .95, h0: .14, h1: .62, multi: 3, reach: 3.4, arc: .9, dash: [3.5, 11], sw: 'dash', guard: true },
    // Perfect-dodge/guard counter (user 2026-12-22 "바로 방패가격"): an immediate shield bash, no roll, that stuns the beast on contact.
    dodgeCounter: { dur: .78, h0: .2, h1: .3, mv: .9, reach: 3.3, arc: 1.5, lunge: 1.6, sw: 'bash', bash: true, dodge: true },
  },
};
// Katana: stationary draw and a separate, earned cross-cut.
WTYPES.kt = {
  speed: 6.3, rollCost: 20,
  chargeMove: 0, parry: {open:.05, close:.27, recovery:.72, arc:Math.PI*.4},
  light: [
    {dur:.51,h0:.17,h1:.28,mv:.61,reach:3.45,arc:1.65,lunge:1.45,sw:'h'},
    {dur:.55,h0:.19,h1:.31,mv:.74,reach:3.45,arc:1.7,lunge:1.15,sw:'h2'},
    {dur:.79,h0:.32,h1:.46,mv:1.16,reach:3.65,arc:1.4,lunge:1.95,sw:'v'},
  ],
  heavy:{charge:1.15,dur:1.02,h0:.14,h1:.26,mv0:.91,mv1:4.4,reach:4.5,arc:2.7,lunge:2.15,fullStep:3.2,sw:'h',draw:true},
  riposte:{land:.24,dur:.96,h0:.39,h1:.51,mv:2.30,reach:5.2,arc:2.25,sw:'h',riposte:true},
};
// The release counter inherits the neutral crossing clock, not its flat damage.
WTYPES.kt.drawCounter={...WTYPES.kt.riposte,mv:undefined,drawCounter:true,mv0:3.45,mv1:6.6,charge:WTYPES.kt.heavy.charge};
// Flurry (user 2026-12-21): after the first round it keeps going while stamina lasts, draining `drain`/s.
WTYPES.db.dance={charge:.8,cost:32,drain:22,multi:8,mv:.34,dur:1.42,h0:.14,h1:1.12,reach:3.05,arc:2.1,lunge:1.25,sw:'h',dance:true};
// Three normal inputs, three distinct finish routes. Total MV of multi-hit moves is per-hit MV*n.
WTYPES.db.light = [WTYPES.db.light[0],WTYPES.db.light[1],{...WTYPES.db.light[3],mv:.32,multi:3,h0:.14,h1:.36,dur:.60}];
// Blast: centre `at` m past the hunter; fuse = seconds from the press to the boom.
export const LANCE_BLAST = { at: 2.9, fuse: .44, reach: 4.3, arc: 1.25 };
for (const [weapon,W] of Object.entries(WTYPES)) {
 if (weapon === 'bow') continue;
 const last=W.light[2], gs=weapon==='gs', db=weapon==='db', ln=weapon==='ln';
 const moves=[null,null,null,
  { ...W.light[0],dur:gs?.70:db?.50:.65,h0:gs?.24:.18,h1:gs?.36:.30,mv:gs?1.25:db?.55:ln?.85:1.15,multi:1,sw:ln?'thrustHi':gs?'up':'h',branch:'quick'},
  { ...W.light[1],dur:gs?.95:db?.75:.85,h0:.28,h1:db?.56:.48,mv:gs?1.8:db?.25:ln?1.05:1.55,multi:db?4:1,arc:ln?.7:Math.PI*1.4,sw:ln?'thrustHi':gs?'h':'spin',branch:'sweep'},
  { ...last,dur:gs?1.28:db?1.12:1.15,h0:gs?.5:db?.20:.45,h1:db?.86:gs?.68:.62,mv:gs?2.65:db?.32:ln?1.35:2.45,multi:db?6:1,sw:ln?'thrustHi':db?'spin':'v',finisher:true,branch:'finish'}];
 W.combo={next:[[1,3],[2,4],[0,5],[0,3],[0,3],[0,3]],moves};
 if(gs){
   // A short B from neutral is the rising cut (user request 2026-12-14); B again chains into the chop (moves[6]).
   Object.assign(moves[3],{h0:.36,h1:.53,dur:.99});
   Object.assign(moves[4],{h0:.44,h1:.68,dur:1.18});
   Object.assign(moves[5],{h0:.60,h1:.81,dur:1.46});
   moves[6]={...W.light[0],sw:'v',branch:'chop',mv:1.25,h0:.62,h1:.80,dur:1.32,lunge:2.2};
   for(const i of [3,4,5,6]) W.combo.next[i]=[0,6];
 }
 if(db){
   // After the whirl finish, B again rises into an X cut with both blades (2026-12-20):
   // the chain closes on one big crossing blow instead of looping back into the quick cut.
   moves[6]={...W.light[0],dur:.74,h0:.26,h1:.40,mv:.62,multi:2,reach:2.9,arc:2.2,lunge:1.5,sw:'h3',finisher:true,branch:'cross'};
   W.combo.next[5]=[0,6]; W.combo.next[6]=[0,3];
 }
 if(weapon==='hm'){
   Object.assign(moves[3],{h0:.35,h1:.48,dur:.78,mv:1.03});
   Object.assign(moves[4],{h0:.41,h1:.61,dur:.98});
   for(const i of [3,4,5]) W.combo.next[i]=[0];
 }
 if(weapon==='kt'){
   Object.assign(moves[3],{mv:.88,h0:.21,h1:.32,dur:.58,sw:'h2'});
   Object.assign(moves[4],{mv:1.23,h0:.31,h1:.49,dur:.78,sw:'h'});
   Object.assign(moves[5],{mv:1.82,h0:.38,h1:.53,dur:1,sw:'v'});
 }
 if(ln){
   // Lance heavy tap (user 2026-12-21): not a shot but a close blast just past the tip.
   // The muzzle opens and the charge cooks before it goes off; after the third thrust
   // B is the combo finisher, a blast that goes off twice, the second one bigger.
   for(let i=3;i<=4;i++) Object.assign(moves[i],{shell:true,blast:true,sw:'thrustHi',dur:.98,h0:LANCE_BLAST.fuse,h1:LANCE_BLAST.fuse+.06,mv:[.95,1.15][i-3],reach:LANCE_BLAST.reach,arc:LANCE_BLAST.arc,lunge:.3});
   Object.assign(moves[5],{shell:true,blast:true,sw:'thrustHi',dur:1.3,h0:.40,h1:.80,multi:2,mv:.9,reach:LANCE_BLAST.reach+.3,arc:LANCE_BLAST.arc+.25,lunge:.45,finisher:true});moves[7]={...last,mv:.85,branch:'empty'};for(let i=0;i<3;i++)W.combo.next[i].push(7);W.combo.next[7]=[0,3];}
}
// Power of the shot out of a roll, by the quick shot it follows.
export const BOW_ROLL_MV = Object.freeze([.66, .84, 1.26]);
WTYPES.bow.rollshot={shot:true,rollshot:true,dur:.62,h0:.16,h1:.16,mv:1.26};
WTYPES.hm.spinHit={dur:.35,h0:0,h1:.01,mv:.25,reach:3.7,arc:Math.PI*2};
export const shellCapacity = p => Math.max(2,Math.min(4,2+Math.floor(((p?.tier||1)-1)/3)));
// Wire identity of a hunter's current move: 'heavy', the hammer's 'bat', or 'light:N'.
export const moveIdOf = p => p.weapon==='kt' && p.state==='atk' && p.cur?.riposte ? (p.cur.drawCounter?'drawCounter':'riposte') : p.state==='roll' && p.rollShot ? 'rollshot' : p.weapon==='hm'&&p.state==='charge' ? 'spin' : p.combo === -3 ? 'dance' : p.combo === -2 ? 'bat' : p.combo < 0 ? (p.cur?.full ? 'heavyFull' : p.cur?.dodge ? 'counter' : 'heavy') : 'light:' + p.combo;
// The move a wire id names for a weapon (null when it names none).
export function moveOf(W, id) {
  if (id === 'drawCounter') return W?.drawCounter || null;
  if (id === 'riposte') return W?.riposte || null;
  if (id === 'dance') return W?.dance || null;
  if (id === 'rollshot') return W?.rollshot || null;
  if (id === 'spin') return W?.spinHit || null;
  if (id === 'heavy') return W?.heavy || null;
  if (id === 'heavyFull') return W?.heavyFull || null;
  if (id === 'counter') return W?.dodgeCounter || null;
  if (id === 'bat') return W?.bat || null;
  const node = typeof id === 'string' && /^light:[0-9]+$/.test(id) ? Number(id.slice(6)) : -1;
  return node >= 0 ? W?.light[node] || W?.combo?.moves[node] || null : null;
}
// Frontal guard half-angle while a lance is held in charge, and the opening span
// of a hold that counts as a perfect guard.
// arm: how long the first attack press must be held before it becomes the guard
// (before the opening thrust lands, so a long press never pokes).
export const LANCE_GUARD = { arc: 60 * Math.PI / 180, just: .2, chip: .1, cost: .6, bump: .5, arm: .15 };
// Lance heavy (2026-12-21): a release within tap seconds of the press fires a shell; the charged dash keeps super armour (grace between hits so one blow lands once).
// Shield bash counter: how long the beast stays stunned, and how often a bash can stun it.
export const LANCE_BASH = { stun: 2.6, cd: 18 };
export const LANCE_SHOT = { tap: .18, armorGrace: .25 };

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
// Bramble's own move (2026-12-17): a thorn-shedding charge (sim.js THORN).
MONSTERS.bramble.atks.thorn = 2;
// Mutant's own move (2026-12-18): it roars and freezes itself into an ice coat (sim.js COAT).
MONSTERS.frost.atks.icecoat = 2;
MONSTERS.ember.atkLabel = {bite:'hotHammer',breath:'seedTrail'};
MONSTERS.ember.briefAttacks = ['bite','sweep','breath'];
MONSTERS.frost.atkLabel = {bite:'iceAxe'};
MONSTERS.frost.briefAttacks = ['bite','icecoat','iceHalo'];
// Maw's own move (2026-12-18): it runs to a gathering spot to eat (sim.js FORAGE).
MONSTERS.boar.atks.forage = 2.5;
// Warrok's own move (2026-12-20): a counter stance below 70% HP (sim.js STANCE).
MONSTERS.warrok.atks.stance = 2.5;
MONSTERS.warrok.atkLabel = {bite:'boneChop',spit:'crossRift',stomp:'boneHaft'};
MONSTERS.warrok.briefAttacks = ['bite','spit','stance'];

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
  atks: { bite: 3, stomp: 2.2, sweep: 2.2, leap: 1.8, spit: 2.4, charge: 1.4, reap: 2.6 },
  // Quest-brief names for this anatomy (i18n keys a_<name>); the sim keys stay generic.
  atkLabel: { bite: 'swipe_scythe', stomp: 'stomp_scythe', sweep: 'sweep_tail', spit: 'spit_crystal' },
};

// Swamp Weaver (2026-12-13): an eight-legged marsh spider (assets/monsters/SwampWeaver.glb,
// tools/monster-kit/weaver.py). Rigid chitin legs; fangs, hooked forelegs and the venom-sac
// spikes break. It webs hunters in place (slow), lobs venom pools and pounces.
MONSTERS.weaver = {
  hp: 2300, scale: 1.0, speed: 6.6, turn: 3.0, dmg: 1.08, biome: 'swamp', proj: 'ice', actor: 'SwampWeaver', loot: 'parts', fx: 'poison',
  dims: { h: 1.83, bw: .97, bh: 1.2, hz: 1.6, headZ: 1.85, tailLen: 1.0, tailN: 2, tailW: .5, legX: 1.9, legZ: .8, armX: 1.3, armZ: 2.4, projectileY: 1.4 },
  parts: { head: 1.3, body: .95, legs: .85, arms: 1.0, tail: 1.15 },
  brk: { head: 260, arms: 220, tail: 200, legs: 300 },
  atks: { bite: 3, stomp: 2, charge: 1.2, web: 2.4, pool: 2, hop: 2.2 },
  atkLabel: { bite: 'bite_fang', stomp: 'stomp_leg' },
};

// Gale Wing (2026-12-13): a two-legged storm wyvern (assets/monsters/GaleWing.glb,
// tools/monster-kit/gale.py). Its forelimbs are wings of rigid bladed feathers. It blasts
// hunters with a wing gust, climbs out of reach and dive-bombs, and flings feather volleys;
// breaking its primary feathers (arms) keeps the dive low. Gold crest and tail fan break too.
MONSTERS.gale = {
  hp: 3500, scale: 1.1, speed: 7.2, turn: 3.2, dmg: 1.3, biome: 'cliff', proj: 'ice', biped: true, actor: 'GaleWing', loot: 'parts', fx: 'feather',
  dims: { h: 2.2, bw: .8, bh: 1.3, hz: 1.0, headZ: 2.1, tailLen: 3.4, tailN: 3, tailW: .45, legX: .5, legZ: 0, armX: 2.4, armZ: .6, sweepR: 4.6, projectileY: 3.4, legCoords: [[1, 0], [-1, 0]] },
  parts: { head: 1.3, body: .95, legs: .85, arms: 1.15, tail: 1.1 },
  brk: { head: 360, arms: 300, tail: 280, legs: 400 },
  atks: { bite: 2.6, sweep: 2, charge: 1.4, gust: 2.4, skydive: 2, feathers: 2.4 },
  atkLabel: { bite: 'bite_beak', sweep: 'sweep_tail' },
};

// Dune Wyrm (2026-12-13): a burrowing sand serpent (assets/monsters/DuneWyrm.glb,
// tools/monster-kit/wyrm.py). It dives under the sand (no blade or arrow reaches it) and
// erupts beneath a hunter, slams a shock line ahead, lashes its long tail and spits sand.
// Three mandibles (head), spade claws (arms) and the tail drill break.
MONSTERS.wyrm = {
  hp: 12500, scale: 1.2, speed: 6.8, turn: 2.4, dmg: 2.7, biome: 'dune', proj: 'sand', actor: 'DuneWyrm', loot: 'parts', fx: 'sand',
  dims: { h: 2.1, bw: .95, bh: 1.0, hz: 1.4, headZ: 2.9, tailLen: 6.0, tailN: 5, tailW: .55, legX: 1.2, legZ: 1.1, armX: 1.25, armZ: 1.3, sweepR: 6.2, projectileY: 3.2, legCoords: [[1, 1], [-1, 1]] },
  parts: { head: 1.3, body: .9, legs: .85, arms: 1.1, tail: 1.15 },
  brk: { head: 1100, arms: 950, tail: 900, legs: 1250 },
  atks: { bite: 2.6, sweep: 2.4, charge: 1.6, spit: 1.8, burrow: 1.4, quake: 2.2 },
  atkLabel: { bite: 'bite_mandible', sweep: 'sweep_tail', spit: 'spit_sand' },
};

// Bastion Crab (2026-12-13): a shore crab carrying a stone fortress on its back
// (assets/monsters/BastionCrab.glb, tools/monster-kit/crab.py). It hunkers into the shell
// (the battlements stay vulnerable), throws its pincers out to the sides, lobs shells
// from its towers and rams sideways. Eye stalks (head), pincers (arms) and the battlements
// (tail) break.
MONSTERS.crab = {
  hp: 14000, scale: 1.25, speed: 6.2, turn: 2.2, dmg: 2.85, biome: 'shore', proj: 'ice', actor: 'BastionCrab', loot: 'parts', fx: 'water',
  dims: { h: 1.96, bw: 1.3, bh: 1.1, hz: .9, headZ: 1.4, tailLen: 1.3, tailN: 1, tailW: .9, legX: 1.9, legZ: .6, armX: 1.4, armZ: 2.3, sweepR: 5.4, projectileY: 3.6, legCoords: [[1, .5], [-1, .5], [1, -.5], [-1, -.5]] },
  parts: { head: 1.3, body: .8, legs: .9, arms: 1.05, tail: .95 },
  brk: { head: 1200, arms: 1100, tail: 1000, legs: 1400 },
  atks: { bite: 2.4, stomp: 2, sweep: 2, shell: 1.5, mortar: 2.2, scuttle: 2 },
  atkLabel: { bite: 'bite_pincer', stomp: 'stomp_claws', sweep: 'sweep_claw' },
};

// Source Lantern (2026-12-13): the end of chapter 4, a floating abyssal angler whose lure is
// the light that turned the beasts (assets/monsters/SourceLantern.glb, tools/monster-kit/lantern.py).
// It sweeps a beam from the lure, rains prism shards and bursts in light rings; below half
// health it fires the beam both ways and leans on its light attacks. The lure and fangs (head),
// the fin rays (arms) and the tail fan (tail) break.
MONSTERS.lantern = {
  hp: 16000, scale: 1.3, speed: 6.6, turn: 2.4, dmg: 3.0, biome: 'abyss', proj: 'ice', actor: 'SourceLantern', loot: 'parts', fx: 'prism',
  dims: { h: 1.98, bw: .9, bh: 1.0, hz: 1.2, headZ: 1.5, tailLen: 3.0, tailN: 3, tailW: .5, legX: .5, legZ: .3, armX: 2.4, armZ: .2, sweepR: 5.6, projectileY: 4.2, beamY: 2.85, beamZ: 2.85, legCoords: [[1, .3], [-1, .3]] },
  parts: { head: 1.35, body: .9, legs: .8, arms: 1.1, tail: 1.1 },
  brk: { head: 1300, arms: 1150, tail: 1100, legs: 1500 },
  atks: { bite: 2.2, sweep: 1.8, charge: 1.4, beam: 2, rain: 1.8, nova: 1.6 },
  atks2: { bite: 1.8, sweep: 1.6, charge: 1.2, beam: 2.4, rain: 2.4, nova: 2.2 },
  atkLabel: { bite: 'bite_maw', sweep: 'sweep_fan' },
};

// Chapter 5 (2026-12-13), the echo: the light that rose from the abyss soaked back into the
// old regions and woke an apex in each. Mire Toad first (assets/monsters/MireToad.glb,
// tools/monster-kit/toad.py): a squat bog toad that lashes its tongue at hunters out of
// reach and drags them in, belly-flops from high up and puffs venom bubbles that drift after
// their target. Brow horns (head), venom claws (arms) and rump glands (tail) break.
MONSTERS.toad = {
  hp: 17500, scale: 1.3, speed: 6.4, turn: 2.6, dmg: 3.15, biome: 'swamp', proj: 'ice', actor: 'MireToad', loot: 'parts', fx: 'poison',
  dims: { h: 1.34, bw: 1.4, bh: 1.0, hz: .6, headZ: 1.75, tailLen: .6, tailN: 1, tailW: .8, legX: 1.9, legZ: -.3, armX: 1.4, armZ: 2.1, sweepR: 5.2, projectileY: 1.5, mouthY: .95, legCoords: [[1, -.3], [-1, -.3]] },
  parts: { head: 1.3, body: .9, legs: .9, arms: 1.05, tail: 1.15 },
  brk: { head: 1350, arms: 1200, tail: 1150, legs: 1550 },
  atks: { bite: 2.4, stomp: 1.8, sweep: 1.6, tongue: 2.4, flop: 2, bubbles: 2 },
  atks2: { bite: 2, stomp: 1.6, sweep: 1.6, tongue: 2.8, flop: 2.4, bubbles: 2.6 },
  atkLabel: { bite: 'bite_toad', stomp: 'stomp_hands', sweep: 'sweep_kick' },
};

// Storm Pangolin (assets/monsters/StormPangolin.glb, tools/monster-kit/pangolin.py): the
// storm the Gale Wing rode now lives in the plates of a giant pangolin on the cliffs. It
// curls into a ball and ricochets across the arena, calls lightning down (more of it on
// hunters who keep their distance) and throws a chain of lightning that jumps between hunters
// standing near each other. Head crest (head), digging claws (arms) and tail spines (tail) break.
MONSTERS.pangolin = {
  hp: 19000, scale: 1.35, speed: 6.6, turn: 2.6, dmg: 3.3, biome: 'cliff', proj: 'ice', actor: 'StormPangolin', loot: 'parts', fx: 'thunder',
  dims: { h: 1.06, bw: .9, bh: .9, hz: .6, headZ: 2.2, tailLen: 2.0, tailN: 3, tailW: .5, legX: .78, legZ: .05, armX: .75, armZ: 1.45, sweepR: 5.4, projectileY: 1.2, legCoords: [[1, .05], [-1, .05]] },
  parts: { head: 1.3, body: .85, legs: .9, arms: 1.1, tail: 1.15 },
  brk: { head: 1450, arms: 1300, tail: 1250, legs: 1650 },
  atks: { bite: 2.4, stomp: 1.8, sweep: 1.8, roll: 2.2, bolts: 1.8, chain: 1.8 },
  atks2: { bite: 2, stomp: 1.6, sweep: 1.6, roll: 2.6, bolts: 2.4, chain: 2.4 },
  atkLabel: { bite: 'bite_rake', stomp: 'stomp_plates', sweep: 'sweep_tail' },
};

// Frost Tusk (assets/monsters/FrostTusk.glb, tools/monster-kit/mammoth.py): a giant woolly
// mammoth on the frost mane's old snowfield. Its trunk throws a grabbed hunter aside, three
// rearing stomps each send a line of ice spikes, and its blizzard drags every hunter nearby in
// before it bursts. Frozen tusk tips (head), knee ice greaves (arms) and icicle tail (tail) break.
MONSTERS.mammoth = {
  hp: 20500, scale: 1.15, speed: 6.0, turn: 2.2, dmg: 3.45, biome: 'snow', proj: 'ice', actor: 'FrostTusk', loot: 'parts', fx: 'ice',
  dims: { h: 1.97, bw: 1.2, bh: 1.15, hz: 1.2, headZ: 3.0, tailLen: 1.0, tailN: 2, tailW: .3, legX: .8, legZ: .2, armX: .82, armZ: 2.0, sweepR: 6.2, projectileY: 2.4, legCoords: [[1, .2], [-1, .2]] },
  parts: { head: 1.25, body: .85, legs: .9, arms: 1.1, tail: 1.2 },
  brk: { head: 1550, arms: 1400, tail: 1300, legs: 1750 },
  atks: { bite: 2.4, stomp: 2, sweep: 1.8, trunk: 2.2, stampede: 1.8, blizzard: 1.6 },
  atks2: { bite: 2, stomp: 1.8, sweep: 1.6, trunk: 2.4, stampede: 2.4, blizzard: 2.2 },
  atkLabel: { bite: 'bite_gore', stomp: 'stomp_rear', sweep: 'sweep_tusk' },
};

// Magma Hydra (assets/monsters/MagmaHydra.glb, tools/monster-kit/hydra.py): back in the
// volcano, a three-headed lava serpent. Its heads breathe three jets of fire while the body
// wheels round, strike one after another at long range, and it drives rings of lava geysers
// outward through the ground. Head horns (head), obsidian claws (arms) and tail spikes (tail) break.
MONSTERS.hydra = {
  hp: 22000, scale: 1.1, speed: 6.2, turn: 2.3, dmg: 3.6, biome: 'volcano', proj: 'fire', actor: 'MagmaHydra', loot: 'parts', fx: 'fire',
  dims: { h: 2.0, bw: 1.0, bh: .8, hz: 1.2, headZ: 3.45, tailLen: 3.2, tailN: 4, tailW: .45, legX: 1.45, legZ: 0, armX: 1.4, armZ: 1.75, sweepR: 6.4, projectileY: 3.0, legCoords: [[1, 0], [-1, 0]] },
  parts: { head: 1.3, body: .85, legs: .9, arms: 1.1, tail: 1.15 },
  brk: { head: 1650, arms: 1450, tail: 1400, legs: 1850 },
  atks: { bite: 2.2, stomp: 1.8, sweep: 1.8, fan: 2, lunge: 2, geyser: 1.6 },
  atks2: { bite: 1.8, stomp: 1.6, sweep: 1.6, fan: 2.4, lunge: 2.4, geyser: 2.4 },
  atkLabel: { bite: 'bite_heads', stomp: 'stomp_rear2', sweep: 'sweep_lash' },
};

// Prism Colossus (assets/monsters/PrismColossus.glb, tools/monster-kit/golem.py): the last of
// chapter 5, back in the crystal cave where the Reaper's light began. A walking crystal golem:
// it cages a hunter in crystal pillars with one way out before the inside bursts, fires a fist
// that curves back to its arm, and sends its head shards wheeling round it, out wide and back in.
// Crown crystals (head), crystal knuckles (arms) and the back cluster (tail) break.
MONSTERS.golem = {
  hp: 24000, scale: 1.15, speed: 4.8, turn: 1.9, dmg: 3.8, biome: 'crystal', proj: 'ice', actor: 'PrismColossus', loot: 'parts', fx: 'crystal',
  dims: { h: 2.35, bw: 1.2, bh: 2.2, hz: .9, headZ: .6, tailLen: .9, tailN: 1, tailW: .7, legX: .7, legZ: 0, armX: 1.65, armZ: .35, sweepR: 4.4, projectileY: 3.2, legCoords: [[1, 0], [-1, 0]] },
  parts: { head: 1.3, body: .8, legs: .9, arms: 1.15, tail: 1.2 },
  brk: { head: 1800, arms: 1600, tail: 1500, legs: 2000 },
  atks: { bite: 2.2, stomp: 2, sweep: 1.8, cage: 1.8, fist: 2, orbit: 1.6 },
  atks2: { bite: 1.8, stomp: 1.8, sweep: 1.6, cage: 2.4, fist: 2.4, orbit: 2.4 },
  atkLabel: { bite: 'bite_backhand', stomp: 'stomp_fists', sweep: 'sweep_arms' },
};

// Mossback Stag (2026-12-16, assets/monsters/MossStag.glb, tools/monster-kit/stag.py): the
// bramble wood's old guardian, a tall stag whose antlers have grown moss and glowing flowers.
// A stamped line of thorns, followed in rage by flowers on both sides.
// Bark greaves power the leap and the last two spikes. Broken antlers
// leave the line bare and open the front and back of the flower rings.
MONSTERS.stag = {
  hp: 2550, scale: 1.15, speed: 6.8, turn: 2.8, dmg: 1.13, biome: 'forest', proj: null, actor: 'MossStag', loot: 'parts', fx: 'poison',
  dims: { h: 2.0, bw: .55, bh: 1.0, hz: .75, headZ: 1.6, tailLen: .3, tailN: 1, tailW: .25, legX: .3, legZ: .47, armX: .3, armZ: .76, sweepR: 4.2, projectileY: 2.2, legCoords: [[1, -.47], [-1, -.47]] },
  parts: { head: 1.3, body: .95, legs: .85, arms: 1.05, tail: 1.2 },
  brk: { head: 230, arms: 200, tail: 170, legs: 270 },
  atks: { bite: 2.6, stomp: 1.8, sweep: 2, charge: 2.4, leap: 1.4, roots: 2.2, bloom: 1.6 },
  atks2: { bite: 2.2, stomp: 1.6, sweep: 1.8, charge: 2.4, leap: 1.6, roots: 2.6, bloom: 2.4 },
  atkLabel: { bite: 'bite_antler', stomp: 'stomp_hooves', sweep: 'sweep_antler' },
};

// Sand-tail Scorpion (2026-12-16, assets/monsters/DuneScorpion.glb, tools/monster-kit/scorp.py):
// the gatekeeper at the edge of the dunes, before the Dune Wyrm. It snaps and slams with its
// pincers, rakes its tail round, stabs the sting far forward (the strike leaves a puddle of
// venom) and drives the tail into the sand to open a whirlpool that drags hunters toward its
// centre before it bursts (two at once below half health). Breaking the sting barb shortens
// the stab and leaves no venom. Fangs (head), pincer fingers (arms) and sting (tail) break.
MONSTERS.scorp = {
  hp: 12000, scale: 1.2, speed: 6.4, turn: 2.3, dmg: 2.62, biome: 'dune', proj: null, actor: 'DuneScorpion', loot: 'parts', fx: 'sand',
  dims: { h: 1.6, bw: .7, bh: .8, hz: .9, headZ: 1.25, tailLen: 1.3, tailN: 2, tailW: .45, legX: 1.3, legZ: .2, armX: 1.0, armZ: 1.7, sweepR: 4.8, projectileY: 2.6, legCoords: [[1, .4], [-1, .4], [1, -.3], [-1, -.3]] },
  parts: { head: 1.25, body: .85, legs: .9, arms: 1.1, tail: 1.2 },
  brk: { head: 1050, arms: 950, tail: 900, legs: 1200 },
  atks: { bite: 2.6, stomp: 1.6, sweep: 2, charge: 1.6, sting: 2.4, whirl: 1.6 },
  atks2: { bite: 2.2, stomp: 1.6, sweep: 2, charge: 1.8, sting: 2.8, whirl: 2.4 },
  atkLabel: { bite: 'bite_pincer', stomp: 'stomp_claws', sweep: 'sweep_tail' },
};

// An optional coda. q22 still opens elite hunts even on a pre-moth save.
// Ore travels towards the horn first. The return paths bisect the gaps.
MONSTERS.rhino = {
  hp: 34016, scale: 1, speed: 4.74, turn: 1.82, dmg: 4.2116, biome: 'volcano', proj: null, actor: 'LodestoneRhino', loot: 'parts', fx: 'fire',
  dims: { h: 2.45, bw: 1.31, bh: 1.29, hz: 2.23, headZ: 3.52, tailLen: 2.1, tailN: 3, tailW: .39,
    legX: .94, legZ: 1.35, legCoords: [[1,1.35],[-1,1.35],[1,-1.46],[-1,-1.46]], armX: 2.09, armZ: .79, projectileY: 2.17 },
  parts: { head: 1.54, body: .86, legs: 1.12, arms: 1.47, tail: 1.41 },
  brk: { head: 1770, arms: 1580, tail: 1170, legs: 1820 },
  atks: { polarity: 8.7, bite: 2.25, stomp: 2.12, charge: 1.21 },
  atks2: { polarity: 9.7, bite: 2.47, stomp: 2.26, charge: 1.54 },
  atkLabel: { bite:'rhino_bite', stomp:'rhino_stamp', charge:'rhino_run' },
};
// With a corridor under its belly, this glider hunts on the edges.
MONSTERS.glider = {
  hp: 34015, scale: 1, speed: 6.37, turn: 2.49, dmg: 4.2115, biome: 'snow', proj: null, actor: 'AuroraGlider', loot: 'parts', fx: 'ice',
  dims: { h: 2.65, bw: 1.08, bh: 1.03, hz: 1.81, headZ: 2.37, tailLen: 2.44, tailN: 3, tailW: .88,
    legX: 1.2, legZ: 1.38, armX: 2.32, armZ: .77, projectileY: 2.08 },
  parts: { head: 1.5, body: .92, legs: 1.11, arms: 1.46, tail: 1.38 },
  brk: { head: 1620, arms: 1540, tail: 1320, legs: 1730 },
  atks: { skyrail: 9.62, bite: 2.61, stomp: 2.31, charge: 1.21 },
  atks2: { skyrail: 9.84, bite: 2.83, stomp: 2.44, charge: 1.43 },
  atkLabel: { bite:'glider_bite', stomp:'glider_stamp', charge:'glider_run' },
};
// Basin Hippo carries a floating nursery for the Mire Lotus.
MONSTERS.basin = {
  hp: 34014, scale: 1, speed: 5.13, turn: 2.04, dmg: 4.2114, biome: 'swamp', proj: null, actor: 'BasinHippo', loot: 'parts', fx: 'poison',
  dims: { h: 2.18, bw: 1.56, bh: 1.55, hz: 2.37, headZ: 3.29, tailLen: 2.13, tailN: 2, tailW: .7,
    legX: 1.22, legZ: 1.36, armX: 2.23, armZ: -.09, projectileY: 2.45 },
  parts: { head: 1.52, body: .89, legs: 1.17, arms: 1.42, tail: 1.32 },
  brk: { head: 1580, arms: 1460, tail: 1260, legs: 1780 },
  atks: { floodjaw: 8.42, bite: 2.51, stomp: 2.33, charge: 1.89 },
  atks2: { floodjaw: 8.74, bite: 2.83, stomp: 2.52, charge: 2.12 },
  atkLabel: { bite:'basin_bite', stomp:'basin_stamp', charge:'basin_run' },
};
// Ash Frill: shelter in the shadows cast by two basalt teeth.
MONSTERS.frill = {
  hp: 34013, scale: 1, speed: 5.36, turn: 2.10, dmg: 4.2113, biome: 'volcano', proj: null, actor: 'AshFrill', loot: 'parts', fx: 'fire',
  dims: { h: 2.4965, bw: 1.13, bh: 1.02, hz: 2.23, headZ: 3.11, tailLen: 2.56, tailN: 3, tailW: .45,
    legX: 1.66, legZ: 1.32, armX: 1.96, armZ: .55, projectileY: 2.31 },
  parts: { head: 1.46, body: .92, legs: 1.14, arms: 1.39, tail: 1.31 },
  brk: { head: 1510, arms: 1490, tail: 1280, legs: 1760 },
  atks: { sunshade: 7.48, bite: 2.48, stomp: 2.26, charge: 1.96 },
  atks2: { sunshade: 7.82, bite: 2.63, stomp: 2.56, charge: 2.24 },
  atkLabel: { bite:'frill_nip', stomp:'frill_stamp', charge:'frill_run' },
};
// Lantern Eel: the outer teeth close before the throat swallows.
MONSTERS.eel = {
  hp: 34012, scale: 1, speed: 5.29, turn: 1.98, dmg: 4.2112, biome: 'abyss', proj: null, actor: 'LanternEel', loot: 'parts', fx: 'water',
  dims: { h: 2.2155, bw: 1.38, bh: 1.52, hz: 2.39, headZ: 2.97, tailLen: 2.18, tailN: 3, tailW: .46,
    legX: 1.18, legZ: .54, legCoords: [[1,-.54],[-1,-.54]], armX: 2.68, armZ: -1.12, projectileY: 2.13 },
  parts: { head: 1.49, body: .91, legs: 1.12, arms: 1.31, tail: 1.37 },
  brk: { head: 1550, arms: 1470, tail: 1350, legs: 1710 },
  atks: { undertow: 7.61, bite: 2.62, stomp: 2.32, charge: 1.91 },
  atks2: { undertow: 7.93, bite: 2.73, stomp: 2.54, charge: 2.14 },
  atkLabel: { bite:'eel_snap', stomp:'eel_pound', charge:'eel_dive' },
};
// Cloud Yak: the low horn leaves a passage in the rolling bank.
MONSTERS.yak = {
  hp: 34011, scale: 1, speed: 5.12, turn: 1.92, dmg: 4.2111, biome: 'cliff', proj: null, actor: 'CloudYak', loot: 'parts', fx: 'dust',
  dims: { h: 2.2585, bw: 1.41, bh: 1.62, hz: 2.14, headZ: 3.19, tailLen: 1.23, tailN: 2, tailW: .46,
    legX: .89, legZ: 1.44, armX: 2.14, armZ: 3.03, projectileY: 2.17 },
  parts: { head: 1.48, body: .89, legs: 1.11, arms: 1.33, tail: 1.39 },
  brk: { head: 1610, arms: 1480, tail: 1340, legs: 1770 },
  atks: { cloudgate: 7.51, bite: 2.58, stomp: 2.31, charge: 1.94 },
  atks2: { cloudgate: 7.82, bite: 2.83, stomp: 2.49, charge: 2.21 },
  atkLabel: { bite:'yak_gore', stomp:'yak_stamp', charge:'yak_rush' },
};
// Reed Darter: the crown and forewings throw separate trains of sparks.
MONSTERS.darter = {
  hp: 34010, scale: 1, speed: 5.44, turn: 2.16, dmg: 4.211, biome: 'swamp', proj: null, actor: 'ReedDarter', loot: 'parts', fx: 'thunder',
  dims: { h: 1.8655, bw: .97, bh: 1.16, hz: 1.31, headZ: 2.42, tailLen: 3.38, tailN: 4, tailW: .41,
    legX: 1.47, legZ: 1.97, legCoords:[[1.15,-1.83],[-1.15,-1.83],[.92,.14],[-.92,.14],[.82,2.04],[-.82,2.04]],
    armX: 3.03, armZ: 1.11, projectileY: 1.89 },
  parts: { head: 1.46, body: .91, legs: 1.09, arms: 1.31, tail: 1.37 },
  brk: { head: 1570, arms: 1440, tail: 1370, legs: 1810 },
  atks: { skimmer: 7.46, bite: 2.61, stomp: 1.91, charge: 1.76 },
  atks2: { skimmer: 7.78, bite: 2.84, stomp: 2.12, charge: 1.98 },
  atkLabel: { bite:'darter_nip', stomp:'darter_maul', charge:'darter_dart' },
};
// Frost Looper: three banks of silk attached to three breakable tools.
MONSTERS.looper = {
  hp: 34009, scale: 1, speed: 5.14, turn: 2.08, dmg: 4.2109, biome: 'snow', proj: null, actor: 'FrostLooper', loot: 'parts', fx: 'ice',
  dims: { h: 2, bw: .99, bh: 1.26, hz: 1.61, headZ: 3.45, tailLen: 2.03, tailN: 2, tailW: .58,
    legX: .84, legZ: 1.94, legCoords:[[1,-2.17],[-1,-2.17],[1,1.97],[-1,1.97]], armX: 1.94, armZ: 1.57, projectileY: 1.51 },
  parts: { head: 1.47, body: .86, legs: 1.13, arms: 1.31, tail: 1.34 },
  brk: { head: 1570, arms: 1490, tail: 1440, legs: 1810 },
  atks: { diamond: 7.38, bite: 2.23, stomp: 2.16, charge: 1.64 },
  atks2: { diamond: 7.71, bite: 2.42, stomp: 2.35, charge: 1.86 },
  atkLabel: { bite:'looper_nip', stomp:'looper_maul', charge:'looper_dart' },
};
// Kiln Pelican. A cooled clinker casts a wedge of shelter on the second beat.
MONSTERS.pelican = {
  hp: 34008, scale: 1, speed: 5.41, turn: 2.15, dmg: 4.2108, biome: 'volcano', proj: null, actor: 'KilnPelican', loot: 'parts', fx: 'fire',
  dims: { h: 2.54, bw: 1.11, bh: 1.24, hz: 1.45, headZ: 3.47, tailLen: 2.24, tailN: 2, tailW: .62,
    legX: .87, legZ: .66, legCoords:[[1,.66],[-1,.66]], armX: 1.87, armZ: -1.96, projectileY: 2.92 },
  parts: { head: 1.48, body: .82, legs: 1.09, arms: 1.29, tail: 1.33 },
  brk: { head: 1620, arms: 1580, tail: 1420, legs: 1860 },
  atks: { kilnwind: 7.52, bite: 2.12, stomp: 2.36, charge: 1.71 },
  atks2: { kilnwind: 7.81, bite: 2.33, stomp: 2.53, charge: 1.92 },
  atkLabel: { bite:'pelican_nip', stomp:'pelican_maul', charge:'pelican_dart' },
};
// Lacquer Stag: breaks the sap crust with a pair of interlocking saws.
MONSTERS.lacquer = {
  hp: 34007, scale: 1, speed: 5.64, turn: 2.27, dmg: 4.2107, biome: 'forest', proj: null, actor: 'LacquerStag', loot: 'parts', fx: 'poison',
  dims: { h: 1.74, bw: 1.35, bh: 1.04, hz: 1.71, headZ: 2.51, tailLen: 2.41, tailN: 2, tailW: .51,
    legX: 2.06, legZ: 1.64, legCoords:[[1,1.65],[-1,1.65],[1,-.18],[-1,-.18],[1,-2.12],[-1,-2.12]], armX: 1.39, armZ: 3.64, projectileY: 1.85 },
  parts: { head: 1.46, body: .81, legs: 1.13, arms: 1.34, tail: 1.32 },
  brk: { head: 1540, arms: 1680, tail: 1580, legs: 1960 },
  atks: { vise: 7.15, bite: 2.39, stomp: 2.26, charge: 1.86 },
  atks2: { vise: 7.64, bite: 2.55, stomp: 2.29, charge: 2.13 },
  atkLabel: { bite:'lacquer_nip', stomp:'lacquer_maul', charge:'lacquer_dart' },
};
// The reef's giant sea slug unfurls its mantle on two contrary beats.
MONSTERS.dancer = {
  hp: 34006, scale: 1, speed: 5.37, turn: 2.09, dmg: 4.2106, biome: 'shore', proj: null, actor: 'CoralDancer', loot: 'parts', fx: 'water',
  dims: { h: 2.345, bw: 1.39, bh: 1.11, hz: 1.89, headZ: 2.49, tailLen: 1.74, tailN: 2, tailW: .58,
    legX: 1, legZ: 1.52, legCoords:[[1,1.39],[-1,1.39],[1,-2.06],[-1,-2.06]], armX: 2.22, armZ: -.91, projectileY: 2.12 },
  parts: { head: 1.42, body: .84, legs: 1.14, arms: 1.32, tail: 1.38 },
  brk: { head: 1470, arms: 1690, tail: 1750, legs: 1870 },
  atks: { petalturn: 7.55, bite: 2.34, stomp: 2.11, charge: 1.48 },
  atks2: { petalturn: 7.87, bite: 2.58, stomp: 2.44, charge: 1.75 },
  atkLabel: { bite:'dancer_nip', stomp:'dancer_maul', charge:'dancer_dart' },
};
// Salt sails condense the mirage. The brush and brow draw sand inward.
MONSTERS.camel = {
  hp: 34005, scale: .93, speed: 5.94, turn: 1.97, dmg: 4.2105, biome: 'dune', proj: null, actor: 'HourglassCamel', loot: 'parts', fx: 'sand',
  dims: { h: 3.035, bw: 1.09, bh: 1.28, hz: 1.83, headZ: 2.85, tailLen: 1.32, tailN: 2, tailW: .39,
    legX: .8, legZ: 1.49, legCoords:[[1,1.56],[-1,1.56],[1,-1.52],[-1,-1.52]], armX: 1.68, armZ: .32, projectileY: 4.12 },
  parts: { head: 1.47, body: .86, legs: 1.15, arms: 1.36, tail: 1.28 },
  brk: { head: 1520, arms: 1710, tail: 1390, legs: 1970 },
  atks: { hourglass: 7.36, bite: 2.3, stomp: 2.1, charge: 1.93 },
  atks2: { hourglass: 7.68, bite: 2.34, stomp: 2.64, charge: 1.84 },
  atkLabel: { bite:'camel_nip', stomp:'camel_maul', charge:'camel_dart' },
};
// Hunting pollinator in the forest canopy. Its coiled tail braces the cast.
MONSTERS.chameleon = {
  hp: 34004, scale: 1, speed: 5.77, turn: 2.19, dmg: 4.2104, biome: 'forest', proj: null, actor: 'PrismChameleon', loot: 'parts', fx: 'poison',
  dims: { h: 2.456, bw: 1.12, bh: 1.47, hz: 1.8, headZ: 2.07, tailLen: 2.8, tailN: 2, tailW: .46,
    legX: 1.69, legZ: 1.48, legCoords:[[1,1.53],[-1,1.53],[1,-1.62],[-1,-1.62]], armX: 1.81, armZ: .07, projectileY: 2.08 },
  parts: { head: 1.56, body: .84, legs: 1.1, arms: 1.32, tail: 1.24 },
  brk: { head: 1540, arms: 1510, tail: 1420, legs: 1900 },
  atks: { nectar: 7.4, bite: 2.3, stomp: 2.15, charge: 1.84 },
  atks2: { nectar: 7.65, bite: 2.4, stomp: 2.53, charge: 1.79 },
  atkLabel: { bite:'chameleon_nip', stomp:'chameleon_maul', charge:'chameleon_dart' },
};
// A walking cuttlefish paints the drowned road under Atlas' beacon.
MONSTERS.sepia = {
  hp: 34003, scale: 1, speed: 5.63, turn: 2.11, dmg: 4.2103, biome: 'abyss', proj: null, actor: 'InkSepia', loot: 'parts', fx: 'water',
  dims: { h: 2.2, bw: 1.5, bh: 1.25, hz: 1.86, headZ: 2.72, tailLen: 1.84, tailN: 2, tailW: .54,
    legX: 2.05, legZ: .19, legCoords:[[1,.19],[-1,.19]], armX: 2.98, armZ: 2.25, projectileY: 1.21 },
  parts: { head: 1.51, body: .83, legs: 1.14, arms: 1.32, tail: 1.26 },
  brk: { head: 1470, arms: 1580, tail: 1410, legs: 1880 },
  atks: { inkwash: 6.75, bite: 2.59, stomp: 2.31, charge: 1.63 },
  atks2: { inkwash: 7.18, bite: 2.3, stomp: 2.57, charge: 1.98 },
  atkLabel: { bite:'sepia_nip', stomp:'sepia_maul', charge:'sepia_dart' },
};
// A crested porcupine casts one fence across the target, then whistles
// through the hollow tail to raise two more on either side of it.
MONSTERS.quill = {
  hp: 34002, scale: 1, speed: 6.3, turn: 2.35, dmg: 4.2102, biome: 'cliff', proj: null, actor: 'GaleQuill', loot: 'parts', fx: 'feather',
  dims: { h: 2.16, bw: 1.25, bh: 1.16, hz: 1.66, headZ: 2.84, tailLen: 1.84, tailN: 3, tailW: .47,
    legX: 1.08, legZ: 1.27, legCoords:[[1,1.5],[-1,1.5],[1,-1.14],[-1,-1.14]], armX: 1.98, armZ: .16, projectileY: 2.45 },
  parts: { head: 1.54, body: .9, legs: 1.08, arms: 1.36, tail: 1.29 },
  brk: { head: 1510, arms: 1680, tail: 1560, legs: 1800 },
  atks: { harrow: 6.8, bite: 2.54, stomp: 2.23, charge: 1.76 },
  atks2: { harrow: 7.1, bite: 2.4, stomp: 2.66, charge: 1.85 },
  atkLabel: { bite:'quill_nip', stomp:'quill_maul', charge:'quill_dart' },
};
// A forge salamander vents both gill fans before purging its throat.
MONSTERS.newt = {
  hp: 34001, scale: 1, speed: 6.15, turn: 2.45, dmg: 4.2101, biome: 'volcano', proj: null, actor: 'BellowsNewt', loot: 'parts', fx: 'fire',
  dims: { h: 2.02, bw: 1.16, bh: 1.02, hz: 1.64, headZ: 2.91, tailLen: 2.9, tailN: 4, tailW: .48,
    legX: 1.75, legZ: .55, legCoords:[[1,.28],[-1,.28],[1,-1.54],[-1,-1.54]], armX: 2.09, armZ: 1.31, projectileY: 1.32 },
  parts: { head: 1.55, body: .89, legs: 1.08, arms: 1.37, tail: 1.24 },
  brk: { head: 1640, arms: 1720, tail: 1490, legs: 1900 },
  atks: { bellows: 6.3, bite: 2.65, stomp: 2.4, charge: 1.91 },
  atks2: { bellows: 7.2, bite: 2.75, stomp: 2.07, charge: 2 },
  atkLabel: { bite:'newt_nip', stomp:'newt_maul', charge:'newt_dart' },
};
// A leaf-rolling weevil: the raised foreleg leaves a gap in the scroll.
MONSTERS.weevil = {
  hp: 34000, scale: 1, speed: 5.91, turn: 2.16, dmg: 4.21, biome: 'forest', proj: null, actor: 'ScrollWeevil', loot: 'parts', fx: 'poison',
  dims: { h: 2.475, bw: 1.19, bh: 1.24, hz: 1.87, headZ: 2.96, tailLen: 2.4, tailN: 3, tailW: .45,
    legX: 1.87, legZ: .11, legCoords:[[1,.05],[-1,.05],[1,-2.08],[-1,-2.08]], armX: 1.44, armZ: 2.89, projectileY: 2.55 },
  parts: { head: 1.51, body: .86, legs: 1.08, arms: 1.32, tail: 1.26 },
  brk: { head: 1620, arms: 1710, tail: 1510, legs: 1980 },
  atks: { leafroll: 6.72, bite: 2.69, stomp: 2.24, charge: 1.94 },
  atks2: { leafroll: 7.23, bite: 2.42, stomp: 2.47, charge: 2.01 },
  atkLabel: { bite:'weevil_nip', stomp:'weevil_maul', charge:'weevil_dart' },
};
// An asymmetric pistol claw guards the goby's shared shore burrow.
MONSTERS.shrimp = {
  hp: 33990, scale: 1, speed: 6.37, turn: 2.57, dmg: 4.209, biome: 'shore', proj: null, actor: 'SurgeShrimp', loot: 'parts', fx: 'water',
  dims: { h: 2.01, bw: .99, bh: 1.12, hz: 1.35, headZ: 2.55, tailLen: 2.38, tailN: 4, tailW: .74,
    legX: 1.55, legZ: .81, legCoords:[[1,.88],[-1,.88],[1,-1.09],[-1,-1.09]], armX: 1.77, armZ: 2.69, projectileY: 1.81 },
  parts: { head: 1.47, body: .84, legs: 1.09, arms: 1.36, tail: 1.27 },
  brk: { head: 1600, arms: 1750, tail: 1490, legs: 1850 },
  atks: { pistol: 6.84, bite: 2.61, stomp: 1.92, charge: 2.14 },
  atks2: { pistol: 7.12, bite: 2.56, stomp: 2.19, charge: 2.34 },
  atkLabel: { bite:'shrimp_nip', stomp:'shrimp_maul', charge:'shrimp_dart' },
};
// Sliding ice: dodge sideways up close, stay in the widening channel at range.
MONSTERS.penguin = {
  hp: 33980, scale: 1, speed: 5.83, turn: 2.46, dmg: 4.208, biome: 'snow', proj: null, actor: 'RimePenguin', loot: 'parts', fx: 'ice',
  dims: { h: 2.64, bw: 1.13, bh: 1.52, hz: 1.05, headZ: 2.26, tailLen: 1.68, tailN: 2, tailW: .51,
    legX: .86, legZ: .61, legCoords:[[1,.61],[-1,.61]], armX: 2.72, armZ: .21, projectileY: 3.84 },
  parts: { head: 1.46, body: .83, legs: 1.15, arms: 1.32, tail: 1.26 },
  brk: { head: 1630, arms: 1710, tail: 1480, legs: 1860 },
  atks: { calving: 6.77, bite: 2.43, stomp: 1.95, charge: 2.04 },
  atks2: { calving: 7.04, bite: 2.54, stomp: 2.36, charge: 2.28 },
  atkLabel: { bite:'penguin_pick', stomp:'penguin_drop', charge:'penguin_sprint' },
};
// The mirage is a giant paw, not a trail. Step out of the pad onto
// a toe as soon as the four prints cool.
MONSTERS.fennec = {
  hp: 33970, scale: 1, speed: 7.06, turn: 2.31, dmg: 4.207, biome: 'dune', proj: null, actor: 'MirageFox', loot: 'parts', fx: 'sand',
  dims: { h: 2.32, bw: .985, bh: .932, hz: 1.47, headZ: 2.24, tailLen: 2.25, tailN: 3, tailW: .54,
    legX: .72, legZ: -1.16, legCoords:[[1,-1.16],[-1,-1.16]], armX: 1.12, armZ: .94, projectileY: 2.21 },
  parts: { head: 1.42, body: .84, legs: 1.13, arms: 1.31, tail: 1.29 },
  brk: { head: 1640, arms: 1510, tail: 1780, legs: 1890 },
  atks: { spoor: 6.33, bite: 2.69, stomp: 1.86, charge: 2.24 },
  atks2: { spoor: 6.88, bite: 2.92, stomp: 2.12, charge: 2.48 },
  atkLabel: { bite:'fennec_nip', stomp:'fennec_dig', charge:'fennec_dash' },
};
// A seahorse strums the current. First three strings sound; the reply
// occupies the two gaps. Severing the paired fin silences that reply.
MONSTERS.loom = {
  hp: 32400, scale: 1, speed: 5.81, turn: 2.09, dmg: 4.08, biome: 'abyss', proj: null, actor: 'HarpSteed', loot: 'parts', fx: 'water',
  dims: { h: 2.781, bw: 1, bh: 1.36, hz: 1.43, headZ: 2.17, tailLen: 1.9, tailN: 2, tailW: .34,
    legX: 1.05, legZ: -.99, legCoords:[[1,-.99],[-1,-.99]], armX: 2.27, armZ: -.17, projectileY: 3.28 },
  parts: { head: 1.41, body: .83, legs: 1.12, arms: 1.34, tail: 1.26 },
  brk: { head: 1640, arms: 1730, tail: 1590, legs: 1920 },
  atks: { arpeggio: 6.64, bite: 2.53, stomp: 2.21, charge: 1.87 },
  atks2: { arpeggio: 7.17, bite: 2.74, stomp: 2.4, charge: 1.99 },
  atkLabel: { bite:'loom_nip', stomp:'loom_dip', charge:'loom_glide' },
};
// Slag accumulates on a pair of folded heat sinks. The tail splits
// the deposit into two rolling clinkers after the first impact.
MONSTERS.slag = {
  hp: 32700, scale: .915, speed: 5.51, turn: 1.91, dmg: 4.13, biome: 'volcano', proj: null, actor: 'CinderSpine', loot: 'parts', fx: 'fire',
  dims: { h: 3.084, bw: 1.38, bh: 1.56, hz: 2.29, headZ: 3.02, tailLen: 3.45, tailN: 3, tailW: .51,
    legX: 1.35, legZ: -1.19, legCoords:[[1,-1.19],[-1,-1.19]], armX: 2.04, armZ: 1.23, projectileY: 2.37 },
  parts: { head: 1.43, body: .81, legs: 1.1, arms: 1.27, tail: 1.32 },
  brk: { head: 1580, arms: 1620, tail: 1690, legs: 1920 },
  atks: { caldera: 6.76, bite: 2.47, stomp: 2.32, charge: 1.63 },
  atks2: { caldera: 7.22, bite: 2.81, stomp: 2.56, charge: 1.89 },
  atkLabel: { bite:'slag_crop', stomp:'slag_stamp', charge:'slag_ram' },
};
// The Prism Veil captures light on both forearms and reprojects it
// through the hollow tail. Losing the lens kills only the second beat.
MONSTERS.veil = {
  hp: 32100, scale: 1, speed: 6.2, turn: 2.23, dmg: 4.08, biome: 'cliff', proj: null, actor: 'PrismVeil', loot: 'parts', fx: 'prism',
  dims: { h: 2.606, bw: 1.26, bh: 1.39, hz: 1.89, headZ: 2.56, tailLen: 2.64, tailN: 3, tailW: .43,
    legX: 1.88, legZ: -1.56, legCoords:[[1,-1.56],[-1,-1.56]], armX: 3.11, armZ: 1.22, projectileY: 2.01 },
  parts: { head: 1.41, body: .86, legs: 1.08, arms: 1.26, tail: 1.34 },
  brk: { head: 1680, arms: 1490, tail: 1720, legs: 1930 },
  atks: { prism: 6.86, bite: 2.51, stomp: 2.22, charge: 1.71 },
  atks2: { prism: 7.09, bite: 2.94, stomp: 2.36, charge: 1.97 },
  atkLabel: { bite:'veil_snap', stomp:'veil_slap', charge:'veil_skitter' },
};
// Star Mole: two excavations leave a loose seam for the tail to dislodge.
MONSTERS.mole = {
  hp: 32400, scale: 1, speed: 6.04, turn: 2.18, dmg: 4.12, biome: 'crystal', proj: null, actor: 'StarMole', loot: 'parts', fx: 'crystal',
  dims: { h: 2.164, bw: 1.59, bh: 1.31, hz: 1.85, headZ: 3.08, tailLen: 2.36, tailN: 3, tailW: .39,
    legX: 1.46, legZ: -1.09, legCoords:[[1,-1.09],[-1,-1.09]], armX: 3.29, armZ: 2.81, projectileY: 1.71 },
  parts: { head: 1.47, body: .84, legs: 1.09, arms: 1.23, tail: 1.29 },
  brk: { head: 1710, arms: 1520, tail: 1630, legs: 1950 },
  atks: { furrow: 6.6, bite: 2.43, stomp: 2.32, charge: 1.85 },
  atks2: { furrow: 7.15, bite: 2.62, stomp: 2.25, charge: 2.19 },
  atkLabel: { bite:'mole_nip', stomp:'mole_heave', charge:'mole_drill' },
};
// Sail Goby: a marked foam bomb splits into three smaller ones.
MONSTERS.goby = {
  hp: 32200, scale: 1, speed: 6.21, turn: 2.27, dmg: 4.12, biome: 'shore', proj: null, actor: 'SailGoby', loot: 'parts', fx: 'water',
  dims: { h: 2.581, bw: 1.34, bh: 1.15, hz: 1.68, headZ: 3.21, tailLen: 2.74, tailN: 3, tailW: .66,
    legX: .8, legZ: -.85, legCoords:[[1,-.85],[-1,-.85]], armX: 3.27, armZ: 1.18, projectileY: 1.56 },
  parts: { head: 1.42, body: .85, legs: 1.04, arms: 1.29, tail: 1.25 },
  brk: { head: 1640, arms: 1420, tail: 1490, legs: 2030 },
  atks: { spawnfoam: 6.75, bite: 2.66, stomp: 1.87, charge: 1.9 },
  atks2: { spawnfoam: 7.22, bite: 2.51, stomp: 2.08, charge: 2.12 },
  atkLabel: { bite:'goby_snap', stomp:'goby_slap', charge:'goby_skip' },
};
// Amber Eater: a straight filament cast, then a one-sided bow on the return.
MONSTERS.eater = {
  hp: 32600, scale: 1, speed: 6.34, turn: 2.15, dmg: 4.1, biome: 'forest', proj: null, actor: 'AmberEater', loot: 'parts', fx: 'sand',
  dims: { h: 2.286, bw: 1.18, bh: 1.11, hz: 1.61, headZ: 3, tailLen: 3.25, tailN: 3, tailW: .86,
    legX: .84, legZ: -1.22, legCoords:[[1,-1.22],[-1,-1.22]], armX: 1.17, armZ: 2.28, projectileY: 1.38 },
  parts: { head: 1.41, body: .85, legs: 1.04, arms: 1.3, tail: 1.25 },
  brk: { head: 1650, arms: 1410, tail: 1550, legs: 2130 },
  atks: { resin: 6.64, bite: 2.63, stomp: 1.84, charge: 1.81 },
  atks2: { resin: 7.1, bite: 2.4, stomp: 2.1, charge: 2.21 },
  atkLabel: { bite:'eater_hook', stomp:'eater_dig', charge:'eater_run' },
};
// Drift Owl: shelter under either wing, then leave before the snow shelf collapses.
MONSTERS.owl = {
  hp: 32800, scale: 1, speed: 6.18, turn: 2.28, dmg: 4.12, biome: 'snow', proj: null, actor: 'DriftOwl', loot: 'parts', fx: 'ice',
  dims: { h: 2.765, bw: 1.36, bh: 1.36, hz: 1.42, headZ: 2.17, tailLen: 1.99, tailN: 3, tailW: .81,
    legX: 1, legZ: 1.27, legCoords:[[1,1.27],[-1,1.27]], armX: 2.91, armZ: -.64, projectileY: 3.5 },
  parts: { head: 1.4, body: .86, legs: 1.1, arms: 1.28, tail: 1.34 },
  brk: { head: 1620, arms: 1580, tail: 1350, legs: 2130 },
  atks: { eaves: 6.47, bite: 2.42, stomp: 1.92, charge: 1.86 },
  atks2: { eaves: 6.91, bite: 2.5, stomp: 2.07, charge: 2.12 },
  atkLabel: { bite:'owl_peck', stomp:'owl_slam', charge:'owl_glide' },
};
// Sun Cobra: the crown, hood and rattle light three bearings in succession.
MONSTERS.cobra = {
  hp: 33650, scale: 1, speed: 6.44, turn: 2.11, dmg: 4.165, biome: 'dune', proj: null, actor: 'SunCobra', loot: 'parts', fx: 'sand',
  dims: { h: 2.765, bw: 1.58, bh: 1.24, hz: 1.82, headZ: 1.79, tailLen: 1.86, tailN: 3, tailW: .39,
    legX: 1.98, legZ: .76, legCoords:[[1,.76],[-1,.76]], armX: 1.76, armZ: -.65, projectileY: 4.02 },
  parts: { head: 1.38, body: .85, legs: 1.08, arms: 1.28, tail: 1.32 },
  brk: { head: 1690, arms: 1530, tail: 1410, legs: 2170 },
  atks: { sundial: 6.19, bite: 2.71, stomp: 1.87, charge: 2.03 },
  atks2: { sundial: 6.74, bite: 2.85, stomp: 2, charge: 2.01 },
  atkLabel: { bite:'cobra_fang', stomp:'cobra_slam', charge:'cobra_glide' },
};
// A hammerhead surfing the ash slope; its fins forge closing curtains.
MONSTERS.shark = {
  hp: 33600, scale: 1, speed: 6.95, turn: 2.06, dmg: 4.16, biome: 'volcano', proj: null, actor: 'KilnHammer', loot: 'parts', fx: 'fire',
  dims: { h: 2.33, bw: 1.32, bh: 1.24, hz: 1.72, headZ: 3.12, tailLen: 2.44, tailN: 3, tailW: .32,
    legX: 1.12, legZ: -1.58, legCoords:[[1,-1.58],[-1,-1.58]], armX: 3, armZ: -.54, projectileY: 1.73 },
  parts: { head: 1.4, body: .84, legs: 1, arms: 1.26, tail: 1.33 },
  brk: { head: 1740, arms: 1590, tail: 1480, legs: 2240 },
  atks: { press: 6.51, bite: 2.47, stomp: 1.72, charge: 2.07 },
  atks2: { press: 6.75, bite: 2.65, stomp: 1.91, charge: 2.04 },
  atkLabel: { bite:'shark_fang', stomp:'shark_slam', charge:'shark_glide' },
};
// The bracket colonies turn a knuckle walk into a pair of living drums.
MONSTERS.mandrill = {
  hp: 33500, scale: 1, speed: 6.52, turn: 2.15, dmg: 4.15, biome: 'forest', proj: null, actor: 'SporeMandrill', loot: 'parts', fx: 'poison',
  dims: { h: 2.22, bw: 1.18, bh: 1.06, hz: 1.34, headZ: 1.96, tailLen: 2.05, tailN: 3, tailW: .29,
    legX: 1.07, legZ: -.89, legCoords:[[1,-.89],[-1,-.89]], armX: 2.78, armZ: 2.06, projectileY: 2.68 },
  parts: { head: 1.38, body: .84, legs: 1, arms: 1.27, tail: 1.35 },
  brk: { head: 1660, arms: 1740, tail: 1420, legs: 2260 },
  atks: { drum: 6.42, bite: 2.37, stomp: 1.86, charge: 1.97 },
  atks2: { drum: 6.72, bite: 2.48, stomp: 1.79, charge: 2.13 },
  atkLabel: { bite:'mandrill_fang', stomp:'mandrill_slam', charge:'mandrill_crawl' },
};
// Swamp lightning spreads along a branching network of flooded channels.
MONSTERS.caiman = {
  hp: 33400, scale: 1, speed: 6.37, turn: 2.06, dmg: 4.14, biome: 'swamp', proj: null, actor: 'VoltCaiman', loot: 'parts', fx: 'thunder',
  dims: { h: 2.3, bw: 1.21, bh: .94, hz: 1.84, headZ: 3.12, tailLen: 2.91, tailN: 3, tailW: .37,
    legX: 1.74, legZ: -1.31, legCoords:[[1,-1.31],[-1,-1.31]], armX: 2.29, armZ: 1.78, projectileY: 1.49 },
  parts: { head: 1.39, body: .85, legs: 1, arms: 1.22, tail: 1.36 },
  brk: { head: 1760, arms: 1530, tail: 1470, legs: 2190 },
  atks: { fork: 6.5, bite: 2.72, stomp: 1.58, charge: 1.76 },
  atks2: { fork: 6.86, bite: 2.33, stomp: 1.73, charge: 2.03 },
  atkLabel: { bite:'caiman_fang', stomp:'caiman_slam', charge:'caiman_crawl' },
};
// A feathered snow hunter. The sickles split the lake into alternating floes.
MONSTERS.sickle = {
  hp: 33200, scale: 1, speed: 6.76, turn: 2.24, dmg: 4.12, biome: 'snow', proj: null, actor: 'SickleDrake', loot: 'parts', fx: 'ice',
  dims: { h: 2.46, bw: 1.13, bh: 1.02, hz: 1.48, headZ: 2, tailLen: 2.54, tailN: 2, tailW: .36,
    legX: .89, legZ: .26, legCoords:[[1,.26],[-1,.26]], armX: 2.65, armZ: 2.97, projectileY: 3.49 },
  parts: { head: 1.4, body: .88, legs: 1, arms: 1.31, tail: 1.21 },
  brk: { head: 1770, arms: 1680, tail: 1570, legs: 2210 },
  atks: { floe: 6.2, bite: 2.57, stomp: 1.92, charge: 1.58 },
  atks2: { floe: 6.63, bite: 2.19, stomp: 1.86, charge: 1.93 },
  atkLabel: { bite:'sickle_fang', stomp:'sickle_slam', charge:'sickle_crawl' },
};
// A volcano beetle with a cannon for an abdomen. It lobs a clutch of burning eggs onto the
// hunters and blasts whoever stands behind it (sim.js BROOD). Draft art: tools/monster-kit/scarab.py.
MONSTERS.scarab = {
  hp: 33300, scale: 1, speed: 5.9, turn: 2.1, dmg: 4.13, biome: 'volcano', proj: null, actor: 'CannonScarab', loot: 'parts', fx: 'fire',
  dims: { h: 2.3, bw: 1.3, bh: 1.1, hz: 1.6, headZ: 2.1, tailLen: 2, tailN: 2, tailW: .45,
    legX: 1.85, legZ: .3, legCoords: [[1, .3], [-1, .3], [1, -1.7], [-1, -1.7]], armX: 1.8, armZ: 2.4, projectileY: 2.9 },
  parts: { head: 1.3, body: .85, legs: .95, arms: 1.15, tail: 1.3 },
  brk: { head: 1750, arms: 1650, tail: 1600, legs: 2200 },
  atks: { brood: 6, bite: 2.6, stomp: 1.9, charge: 1.6 },
  atks2: { brood: 6.6, bite: 2.2, stomp: 1.9, charge: 1.9 },
  atkLabel: { bite: 'scarab_gore', stomp: 'scarab_slam', charge: 'scarab_ram' },
};
// Chord Bat turns its call around at a fixed point in the crystal cave.
MONSTERS.chord = {
  hp: 33100, scale: 1, speed: 6.32, turn: 2.31, dmg: 4.11, biome: 'crystal', proj: null, actor: 'ChordBat', loot: 'parts', fx: 'crystal',
  dims: { h: 2.63, bw: 1.1, bh: 1.02, hz: 1.52, headZ: 2.39, tailLen: 2.23, tailN: 2, tailW: .32,
    legX: 1.27, legZ: -1.19, legCoords:[[1,-1.19],[-1,-1.19]], armX: 2.51, armZ: 2.09, projectileY: 2.32 },
  parts: { head: 1.43, body: .86, legs: 1, arms: 1.2, tail: 1.28 },
  brk: { head: 1820, arms: 1610, tail: 1520, legs: 2190 },
  atks: { sonar: 6.4, bite: 2.42, stomp: 1.77, charge: 1.64 },
  atks2: { sonar: 6.79, bite: 2.31, stomp: 1.61, charge: 1.84 },
  atkLabel: { bite:'chord_fang', stomp:'chord_slam', charge:'chord_crawl' },
};
// A colony of reef builders riding a tide-splitting walrus.
MONSTERS.walrus = {
  hp: 33000, scale: 1, speed: 5.18, turn: 1.96, dmg: 4.1, biome: 'shore', proj: null, actor: 'ReefWalrus', loot: 'parts', fx: 'water',
  dims: { h: 2.63, bw: 1.6, bh: 1.39, hz: 1.83, headZ: 2.59, tailLen: 1.85, tailN: 2, tailW: .62,
    legX: 1.63, legZ: .56, legCoords:[[1,.56],[-1,.56]], armX: 3.14, armZ: 1.38, projectileY: 3.32 },
  parts: { head: 1.45, body: .82, legs: 1.05, arms: 1.16, tail: 1.27 },
  brk: { head: 1920, arms: 1570, tail: 1680, legs: 2130 },
  atks: { breaker: 6.2, bite: 2.41, stomp: 1.92, charge: 1.33 },
  atks2: { breaker: 6.74, bite: 2.03, stomp: 1.64, charge: 1.81 },
  atkLabel: { bite:'walrus_hook', stomp:'walrus_slam', charge:'walrus_slide' },
};
// The silk bog's walking trap plants each hunter's starting position.
MONSTERS.lotus = {
  hp: 32900, scale: .92, speed: 5.61, turn: 2.08, dmg: 4.09, biome: 'swamp', proj: null, actor: 'MireLotus', loot: 'parts', fx: 'poison',
  dims: { h: 3.07, bw: 1.21, bh: 1.31, hz: 1.2, headZ: 2.17, tailLen: 2.05, tailN: 2, tailW: .53,
    legX: 1.12, legZ: 1.71, legCoords:[[1,1.71],[-1,1.71],[2,0],[-2,0],[1,-1.88],[-1,-1.88]],
    armX: 1.52, armZ: 2.23, projectileY: 3.41 },
  parts: { head: 1.41, body: .88, legs: 1, arms: 1.13, tail: 1.26 },
  brk: { head: 1960, arms: 1550, tail: 1870, legs: 2170 },
  atks: { germinate: 5.55, bite: 2.35, stomp: 1.7, charge: 1.22 },
  atks2: { germinate: 6.17, bite: 2.28, stomp: 1.87, charge: 1.67 },
  atkLabel: { bite:'lotus_trap', stomp:'lotus_slam', charge:'lotus_dash' },
};
// The cliff ram draws two walls into its headbutt.
MONSTERS.ram = {
  hp: 32800, scale: 1, speed: 6.85, turn: 2.11, dmg: 4.08, biome: 'cliff', proj: null, actor: 'GaleRam', loot: 'parts', fx: 'thunder',
  dims: { h: 2.76, bw: 1.18, bh: 1.2, hz: 1.44, headZ: 2.72, tailLen: 1.32, tailN: 2, tailW: .46,
    legX: .79, legZ: 1.39, armX: 1.53, armZ: 1, projectileY: 3.6 },
  parts: { head: 1.36, body: .89, legs: 1.05, arms: 1.15, tail: 1.23 },
  brk: { head: 2120, arms: 1620, tail: 1590, legs: 2260 },
  atks: { crosswind: 5.75, bite: 2.16, stomp: 1.5, charge: 1.76 },
  atks2: { crosswind: 6.3, bite: 2.1, stomp: 1.88, charge: 2.17 },
  atkLabel: { bite:'ram_hook', stomp:'ram_slam', charge:'ram_dash' },
};
// A paired sweep with a hollow centre. The rear mirror is also a weak point.
MONSTERS.opal = {
  hp: 32700, scale: 1, speed: 5.65, turn: 1.97, dmg: 4.07, biome: 'crystal', proj: null, actor: 'OpalNautilus', loot: 'parts', fx: 'crystal',
  dims: { h: 2.7, bw: 1.17, bh: 1.21, hz: 1.25, headZ: 2.17, tailLen: 1.07, tailN: 2, tailW: .48,
    legX: 1.29, legZ: -.95, legCoords: [[1,-.95],[-1,-.95]], armX: 2.41, armZ: 1.68, projectileY: 3.16 },
  parts: { head: 1.31, body: .87, legs: 1.02, arms: 1.15, tail: 1.34 },
  brk: { head: 1870, arms: 1760, tail: 1740, legs: 2300 },
  atks: { helix: 5.8, bite: 2.15, stomp: 1.85, charge: 1.4 },
  atks2: { helix: 6.3, bite: 2.55, stomp: 1.74, charge: 1.92 },
  atkLabel: { bite:'opal_pinch', stomp:'opal_slam', charge:'opal_jet' },
};
// JadePeacock sends five parallel flights of quills through the orchard.
MONSTERS.jade = {
  hp: 32600, scale: 1, speed: 6.4, turn: 2.17, dmg: 4.06, biome: 'forest', proj: null, actor: 'JadePeacock', loot: 'parts', fx: 'feather',
  dims: { h: 2.83, bw: .97, bh: .91, hz: 1.17, headZ: 1.97, tailLen: 2.1, tailN: 3, tailW: .56,
    legX: .64, legZ: .08, legCoords: [[1,.08],[-1,.08]], armX: 1.5, armZ: .51, projectileY: 3.42 },
  parts: { head: 1.34, body: .94, legs: 1.05, arms: 1.16, tail: 1.28 },
  brk: { head: 1680, arms: 1810, tail: 1960, legs: 2290 },
  atks: { plumage: 5.6, bite: 2.3, stomp: 1.55, charge: 1.61 },
  atks2: { plumage: 6.2, bite: 2.3, stomp: 1.8, charge: 2.22 },
  atkLabel: { bite:'jade_peck', stomp:'jade_hammer', charge:'jade_flight' },
};
// ForgeBoar drives hot ore into a cross, then pries the diagonals up.
MONSTERS.forge = {
  hp: 32500, scale: 1, speed: 5.9, turn: 1.86, dmg: 4.05, biome: 'volcano', proj: null, actor: 'ForgeBoar', loot: 'parts', fx: 'fire',
  dims: { h: 2.6, bw: 1.28, bh: 1.15, hz: 1.54, headZ: 2.89, tailLen: 1.8, tailN: 3, tailW: .36,
    legX: .86, legZ: -1.43, legCoords: [[1,-1.43],[-1,-1.43]], armX: 1.65, armZ: .96, projectileY: 2.32 },
  parts: { head: 1.31, body: .95, legs: 1.03, arms: 1.18, tail: 1.25 },
  brk: { head: 2050, arms: 1580, tail: 1570, legs: 2320 },
  atks: { smelting: 5.9, bite: 1.9, stomp: 1.3, charge: 1.85 },
  atks2: { smelting: 6.7, bite: 2, stomp: 1.4, charge: 2.1 },
  atkLabel: { bite:'forge_hook', stomp:'forge_crush', charge:'forge_rush' },
};
// RimeLynx follows a hunter's actual trail, newest footprint first.
MONSTERS.rime = {
  hp: 32400, scale: 1, speed: 7.5, turn: 2.65, dmg: 4.04, biome: 'snow', proj: null, actor: 'RimeLynx', loot: 'parts', fx: 'ice',
  dims: { h: 2.08, bw: 1.06, bh: .91, hz: 1.33, headZ: 2.73, tailLen: 2.25, tailN: 3, tailW: .42,
    legX: .83, legZ: -1.12, legCoords: [[1,-1.12],[-1,-1.12]], armX: 1.32, armZ: 1.47, projectileY: 2.48 },
  parts: { head: 1.33, body: .94, legs: 1.04, arms: 1.15, tail: 1.28 },
  brk: { head: 1920, arms: 1540, tail: 1790, legs: 2310 },
  atks: { trace: 5.8, bite: 2.1, stomp: 1.1, charge: 1.45 },
  atks2: { trace: 6.5, bite: 2.3, stomp: 1.2, charge: 1.6 },
  atkLabel: { bite:'rime_fang', stomp:'rime_paw', charge:'rime_chase' },
};
// OrchidMantis: ambush amongst the lotus pads. Two cuts bracket a safe
// lane; the crown stabs that lane after the blades withdraw.
MONSTERS.orchid = {
  hp: 32300, scale: 1, speed: 6.8, turn: 2.4, dmg: 4.03, biome: 'swamp', proj: null, actor: 'OrchidMantis', loot: 'parts', fx: 'poison',
  dims: { h: 2.58, bw: .99, bh: .85, hz: 1.36, headZ: 2.05, tailLen: 1.2, tailN: 2, tailW: .76,
    legX: 1.86, legZ: 1, legCoords: [[1,.97],[-1,.97],[1,-1.96],[-1,-1.96]], armX: 2.07, armZ: 2.41, projectileY: 3.2 },
  parts: { head: 1.34, body: .94, legs: 1, arms: 1.23, tail: 1.16 },
  brk: { head: 2210, arms: 1740, tail: 1420, legs: 2380 },
  atks: { shear: 6, bite: 1.7, stomp: 1.1, charge: 1.4 },
  atks2: { shear: 7, bite: 1.8, stomp: 1.3, charge: 1.6 },
  atkLabel: { bite:'orchid_jab', stomp:'orchid_slam', charge:'orchid_dash' },
};
MONSTERS.bell = {
  hp: 32200, scale: 1, speed: 7.3, turn: 2.35, dmg: 4.02, biome: 'dune', proj: null, actor: 'BellHare', loot: 'parts', fx: 'sand',
  dims: { h: 2.55, bw: 1.14, bh: 1.15, hz: 1.36, headZ: 1.94, tailLen: .88, tailN: 2, tailW: .52,
    legX: 1.09, legZ: -.74, legCoords: [[1,-.74],[-1,-.74]], armX: 1.48, armZ: 1.62, projectileY: 1.88 },
  parts: { head: 1.31, body: .94, legs: 1.08, arms: 1.22, tail: 1.14 },
  brk: { head: 2180, arms: 1700, tail: 1360, legs: 2480 },
  atks: { chime: 6, bite: 1.6, stomp: 1, charge: 1.4 },
  atks2: { chime: 7, bite: 1.4, stomp: 1.2, charge: 2 },
  atkLabel: { bite:'bell_nip', stomp:'bell_slam', charge:'bell_dash' },
};
MONSTERS.ray = {
  hp: 32100, scale: 1.15, speed: 6.7, turn: 2.15, dmg: 4.01, biome: 'abyss', proj: null, actor: 'GlassRay', loot: 'parts', fx: 'water',
  dims: { h: 1.04, bw: 1.19, bh: .79, hz: 1.68, headZ: 1.8, tailLen: 4.2, tailN: 5, tailW: .22, legX: 2.77, legZ: -.2, armX: 2.1, armZ: 1.76,
    sweepR: 5.45, projectileY: 1.2, legCoords: [[1,-.2],[-1,-.2],[1.38,-.35],[-1.38,-.35]] },
  parts: { head: 1.28, body: .96, legs: 1, arms: 1.28, tail: 1.15 },
  brk: { head: 1900, arms: 1900, tail: 1680, legs: 2450 },
  atks: { refraction: 5, bite: 2, sweep: 1, charge: 1 },
  atks2: { refraction: 6, bite: 1, sweep: 2, charge: 1.4 },
  atkLabel: { bite:'ray_snap', sweep:'ray_spin', charge:'ray_glide' },
};
// Tide Atlas: 11.34 m includes the lighthouse; the animal itself stays reachable.
MONSTERS.atlas = {
  hp: 32000, scale: 1.8, speed: 4.8, turn: 1.05, dmg: 4, biome: 'abyss', proj: null, actor: 'TideAtlas', loot: 'parts', fx: 'water',
  dims: { h: 3.15, bw: 2.25, bh: 1.3, hz: 2.55, headZ: 3.45, tailLen: 2.02, tailN: 2, tailW: .74, legX: 1.79, legZ: -1.77, armX: 2.57, armZ: 1.86,
    sweepR: 5.55, projectileY: 3, legCoords: [[1,-1.77],[-1,-1.77]] },
  parts: { head: 1.35, body: .76, legs: 1, arms: 1.15, tail: 1.12 },
  brk: { head: 2550, arms: 2190, tail: 1830, legs: 2350 },
  atks: { highwater: 3.2, bite: 2, sweep: 1, stomp: 1 },
  atks2: { highwater: 4, bite: 2, sweep: 1.5, stomp: 1.4 },
  atkLabel: { bite:'atlas_snap', stomp:'atlas_step', sweep:'atlas_fan' },
};
MONSTERS.crane = {
  hp: 25700, scale: 1.24, speed: 7.1, turn: 2.7, dmg: 3.91, biome: 'volcano', proj: null, actor: 'EmberCrane', loot: 'parts', fx: 'fire',
  dims: { h: 2, bw: .83, bh: 1.25, hz: .95, headZ: 1.44, tailLen: 2.12, tailN: 2, tailW: .44, legX: .41, legZ: .05, armX: 1.32, armZ: -.7,
    sweepR: 4.5, projectileY: 2.9, legCoords: [[1,.05],[-1,.05]] },
  parts: { head: 1.37, body: .89, legs: .93, arms: 1.14, tail: 1.11 },
  brk: { head: 2150, arms: 1800, tail: 1560, legs: 2050 },
  atks: { twinpeck: 5, bite: 1.2, stomp: 1, sweep: 1.8, charge: 1.5 },
  atks2: { twinpeck: 6, bite: 1, stomp: 1.6, sweep: 2.1, charge: 1.8 },
  atkLabel: { bite:'crane_snap', stomp:'crane_step', sweep:'crane_fan' },
};
MONSTERS.moth = {
  hp: 25600, scale: 1.12, speed: 6.2, turn: 2.2, dmg: 3.9, biome: 'crystal', proj: 'ice', actor: 'EclipseMoth', loot: 'parts', fx: 'crystal',
  dims: { h: 2.22, bw: .91, bh: 1.35, hz: 1.4, headZ: 1.42, tailLen: 1.6, tailN: 2, tailW: .42, legX: 1.04, legZ: .95, armX: 2.25, armZ: -.04,
    sweepR: 4.6, projectileY: 2, legCoords: [[1,1],[-1,1],[1,0],[-1,0],[1,-1],[-1,-1]] },
  parts: { head: 1.35, body: .86, legs: .9, arms: 1.28, tail: 1.16 },
  brk: { head: 1750, arms: 2300, tail: 1550, legs: 2000 },
  atks: { eclipse: 2.5, shuttle: 2.2, bite: 2, sweep: 1.8, stomp: 1.4 },
  atks2: { eclipse: 3, shuttle: 3, bite: 1.5, sweep: 2, stomp: 1.4 },
  atkLabel: { bite: 'moth_fang', stomp: 'moth_slam', sweep: 'moth_veil' },
};

// Story order (2026-12-13). Chapter 1, wild beasts: the bramble boar, the frost mane and the
// ember horn have turned savage, and the trail leads to the Crystal Reaper whose cave light
// drives them. Chapter 2, the changed: once the Reaper falls, that light spills out and the
// people it touched come back as Maw, Mutant and Pumpkinhulk, each carrying a heart crystal.
// Finale: Warrok, who leads them. Ids are kept from the old list so clears and records carry
// over; the four old dusk repeats (q4–q6, q8) are retired and fold into their dawn quest.
// hp/dmg are this quest's own targets; the sim gets them as `scale` on the monster's base
// stats (break thresholds scale with hp, so breaks stay proportionate).
// Hunting-ground radius in metres for every live quest (2026-12-16: 42 to 50, so the gathering
// spots sit out past the pillars). Records without it, such as the frozen trace fixtures and
// practice, keep the sim's original 42 (R_ARENA in sim.js).
export const HUNT_ARENA = 50;
const quest = (id, mon, ch, stars, hp, dmg, spd, shards, gold, gem = false) => Object.freeze({
  id, mon, ch, stars, shards, gold, gem, arena: HUNT_ARENA,
  scale: Object.freeze({ hp: hp / MONSTERS[mon].hp, dmg: dmg / MONSTERS[mon].dmg, spd }),
});
export const QUESTS = Object.freeze([
  quest('q9', 'bramble', 1, 1, 1800, 1.0, 1, 400, 20),
  quest('q13', 'weaver', 1, 1, 2300, 1.08, 1, 650, 30),
  // The wood's guardian (2026-12-16) waits after the swamp weaver, before the frost mane.
  quest('q23', 'stag', 1, 2, 2550, 1.13, 1, 770, 35),
  quest('q10', 'legacy_frost', 1, 2, 2850, 1.19, 1, 900, 40),
  quest('q14', 'gale', 1, 2, 3500, 1.3, 1, 1250, 50),
  quest('q11', 'legacy_ember', 1, 2, 4200, 1.4, 1, 1600, 60),
  quest('q12', 'reaper', 1, 3, 5800, 1.67, 1, 2600, 90),
  quest('q1', 'boar', 2, 3, 7600, 1.98, 1.05, 3600, 110, true),
  quest('q2', 'frost', 2, 4, 8100, 2.06, 1.05, 4600, 130, true),
  quest('q3', 'ember', 2, 4, 8650, 2.15, 1.05, 5600, 150, true),
  quest('q7', 'warrok', 3, 5, 11550, 2.55, 1.1, 7000, 200, true),
  // Chapter 4, the source: the light did not start with Warrok; it rises from deeper down.
  // The dunes' gatekeeper (2026-12-16) waits before the Dune Wyrm.
  quest('q27', 'scorp', 4, 5, 12000, 2.62, 1.1, 7600, 215, true),
  quest('q15', 'wyrm', 4, 5, 12500, 2.7, 1.1, 8000, 230, true),
  quest('q16', 'crab', 4, 5, 14000, 2.85, 1.1, 9000, 260, true),
  quest('q17', 'lantern', 4, 5, 16000, 3.0, 1.15, 10000, 300, true),
  // Chapter 5, the echo: the light seeped back into the old lands and woke their apexes.
  quest('q18', 'toad', 5, 5, 17500, 3.15, 1.15, 11000, 330, true),
  quest('q19', 'pangolin', 5, 5, 19000, 3.3, 1.15, 12000, 360, true),
  quest('q20', 'mammoth', 5, 5, 20500, 3.45, 1.15, 13000, 390, true),
  quest('q21', 'hydra', 5, 5, 22000, 3.6, 1.15, 14000, 420, true),
  quest('q22', 'golem', 5, 5, 24000, 3.8, 1.15, 15500, 460, true),
  quest('q24', 'moth', 5, 5, 25600, 3.9, 1.12, 16800, 490, true),
  quest('q25', 'crane', 5, 5, 25700, 3.91, 1.12, 17100, 505, true),
  quest('q26', 'atlas', 5, 5, 32000, 4, 1.08, 19200, 570, true),
  quest('q28', 'ray', 5, 5, 32100, 4.01, 1.08, 19400, 580, true),
  quest('q29', 'bell', 5, 5, 32200, 4.02, 1.08, 19600, 590, true),
  quest('q30', 'orchid', 5, 5, 32300, 4.03, 1.08, 19800, 600, true),
  quest('q31', 'rime', 5, 5, 32400, 4.04, 1.08, 20000, 610, true),
  quest('q32', 'forge', 5, 5, 32500, 4.05, 1.08, 20200, 620, true),
  quest('q33', 'jade', 5, 5, 32600, 4.06, 1.08, 20400, 630, true),
  quest('q34', 'opal', 5, 5, 32700, 4.07, 1.08, 20600, 640, true),
  quest('q35', 'ram', 5, 5, 32800, 4.08, 1.08, 20800, 650, true),
  quest('q36', 'lotus', 5, 5, 32900, 4.09, 1.08, 21000, 660, true),
  quest('q37', 'walrus', 5, 5, 33000, 4.1, 1.08, 21200, 670, true),
  quest('q38', 'chord', 5, 5, 33100, 4.11, 1.08, 21400, 680, true),
  quest('q39', 'sickle', 5, 5, 33200, 4.12, 1.08, 21600, 690, true),
  quest('q40', 'scarab', 5, 5, 33300, 4.13, 1.08, 21800, 700, true),
  quest('q41', 'caiman', 5, 5, 33400, 4.14, 1.08, 22000, 710, true),
  quest('q42', 'mandrill', 5, 5, 33500, 4.15, 1.08, 22200, 720, true),
  quest('q43', 'shark', 5, 5, 33600, 4.16, 1.08, 22400, 730, true),
  quest('q44', 'cobra', 5, 5, 33650, 4.165, 1.08, 22600, 740, true),
  quest('q45', 'owl', 5, 5, 33700, 4.17, 1.08, 22800, 750, true),
  quest('q46', 'eater', 5, 5, 33750, 4.18, 1.08, 23000, 760, true),
  quest('q47', 'goby', 5, 5, 33800, 4.19, 1.08, 23200, 770, true),
  quest('q48', 'mole', 5, 5, 33850, 4.195, 1.08, 23400, 780, true),
  quest('q49', 'veil', 5, 5, 33900, 4.2, 1.08, 23600, 790, true),
  quest('q50', 'slag', 5, 5, 33950, 4.205, 1.08, 23800, 800, true),
  quest('q51', 'loom', 5, 5, 33960, 4.206, 1.08, 24000, 810, true),
  quest('q52', 'fennec', 5, 5, 33970, 4.207, 1.08, 24200, 820, true),
  quest('q53', 'penguin', 5, 5, 33980, 4.208, 1.08, 24400, 830, true),
  quest('q54', 'shrimp', 5, 5, 33990, 4.209, 1.08, 24600, 840, true),
  quest('q55', 'weevil', 5, 5, 34000, 4.21, 1.08, 24800, 850, true),
  quest('q56', 'newt', 5, 5, 34001, 4.2101, 1.08, 25000, 860, true),
  quest('q57', 'quill', 5, 5, 34002, 4.2102, 1.08, 25200, 870, true),
  quest('q58', 'sepia', 5, 5, 34003, 4.2103, 1.08, 25400, 880, true),
  quest('q59', 'chameleon', 5, 5, 34004, 4.2104, 1.08, 25600, 890, true),
  quest('q60', 'camel', 5, 5, 34005, 4.2105, 1.08, 25800, 900, true),
  quest('q61', 'dancer', 5, 5, 34006, 4.2106, 1.08, 26000, 910, true),
  quest('q62', 'lacquer', 5, 5, 34007, 4.2107, 1.08, 26200, 920, true),
  quest('q63', 'pelican', 5, 5, 34008, 4.2108, 1.08, 26400, 930, true),
  quest('q64', 'looper', 5, 5, 34009, 4.2109, 1.08, 26600, 940, true),
  quest('q65', 'darter', 5, 5, 34010, 4.211, 1.08, 26800, 950, true),
  quest('q66', 'yak', 5, 5, 34011, 4.2111, 1.08, 27000, 960, true),
  quest('q67', 'eel', 5, 5, 34012, 4.2112, 1.08, 27200, 970, true),
  quest('q68', 'frill', 5, 5, 34013, 4.2113, 1.08, 27300, 975, true),
  quest('q69', 'basin', 5, 5, 34014, 4.2114, 1.08, 27400, 980, true),
  quest('q70', 'glider', 5, 5, 34015, 4.2115, 1.08, 27500, 985, true),
  quest('q71', 'rhino', 5, 5, 34016, 4.2116, 1.08, 27600, 990, true),
]);
// Old dusk repeats fold into the dawn quest of the same monster.
export const RETIRED = Object.freeze({ q4: 'q1', q5: 'q2', q6: 'q3', q8: 'q7' });
// One-time save migration: merge retired clears (runs and best time) into their dawn quest.
export function migrateClears(clears) {
  let changed = false;
  for (const [old, to] of Object.entries(RETIRED)) {
    const c = clears[old]; if (!c) continue;
    const d = clears[to] || (clears[to] = { n: 0, best: 1e9 });
    d.n = (d.n || 0) + (c.n || 0); d.best = Math.min(d.best ?? 1e9, c.best ?? 1e9);
    delete clears[old]; changed = true;
  }
  return changed;
}
// A quest is open when it is first, already cleared, or no further than one past the
// furthest cleared quest, so a save from the old order never loses a quest it had.
// `keep` lists quests a save already had open before newer monsters were slotted in
// between (main.js records it once, see keptOpen), so no one loses an open quest.
function openIn(list, id, clears) {
  const i = list.findIndex((x) => x.id === id); if (i < 0) return false;
  let far = -1; list.forEach((x, j) => { if (clears[x.id] || Object.entries(RETIRED).some(([o, to]) => to === x.id && clears[o])) far = j; });
  return i <= far + 1;
}
// Every story quest listed after SIDE_GATE is a side hunt: beating the gate opens them all, so a
// new one needs no edit here. A weapon at a quest's recommended rank (questRec) opens it too
// (user 2026-12-25): owning a rank-15 weapon opens the whole story list. Pass topWeaponRank(save).
export const SIDE_GATE = 'q26';
const storyAt = (id) => QUESTS.findIndex((x) => x.id === id);
export const questRec = (q) => QUEST_REC[q.id] || ATK.length;
export function topWeaponRank(save) {
  let top = 1;
  for (const own of Object.values(save?.wo || {})) if (Array.isArray(own)) for (const id of own) top = Math.max(top, FORGE[id]?.rank || 0);
  return top;
}
export function questOpen(q, clears = {}, keep = [], rank = 0) {
  if (keep.includes(q.id)) return true;
  const i = storyAt(q.id); if (i < 0) return false;
  return rank >= questRec(q) || (i > storyAt(SIDE_GATE) && clears[SIDE_GATE]?.n > 0) || openIn(QUESTS, q.id, clears);
}
// The two ways to open a locked story quest: the hunt to win, or the weapon rank to own.
export function questGate(q) {
  const i = storyAt(q.id), g = storyAt(SIDE_GATE);
  return { quest: i > g ? QUESTS[g] : QUESTS[i - 1] || null, rank: questRec(q) };
}
// The story list as it stood before the 2026-12-13 monster additions.
export const LEGACY_ORDER = Object.freeze(['q9', 'q10', 'q11', 'q12', 'q1', 'q2', 'q3', 'q7']);
export function keptOpen(clears = {}) { const list = LEGACY_ORDER.map((id) => QUESTS.find((q) => q.id === id)); return LEGACY_ORDER.filter((id) => openIn(list, id, clears)); }
export const HR = { hp: 1.9, dmg: 1.45, spd: 1.1 };
// Monster size (2026-12-13): every hunt rolls its own. Most land between 90% and
// 110%; about one in fourteen is a mini (82–88%) and one in fourteen a king
// (116–124%). Hit circles and reach follow the size, and so do HP and damage.
export const SIZE = Object.freeze({ min: .82, max: 1.24, mini: .88, king: 1.16 });
export function rollSize(r1, r2) {
  const s = r1 < .07 ? .82 + r2 * .06 : r1 > .93 ? 1.16 + r2 * .08 : .9 + r2 * .2;
  return Math.round(s * 100) / 100;
}
export function sizeRules(size) {
  const s = Number.isFinite(size) ? Math.min(SIZE.max, Math.max(SIZE.min, size)) : 1;
  return { size: s, hp: 1 + (s - 1) * 1.2, dmg: 1 + (s - 1) * .6 };
}
export const sizeClass = (s) => !Number.isFinite(s) ? '' : s >= SIZE.king ? 'king' : s <= SIZE.mini ? 'mini' : '';
// Every monster has its own material prefix (2026-12-13): Maw, Mutant and Pumpkinhulk used to
// share the beasts' b/f/e, so a Maw dropped Bramble hide. They now drop m/u/h.
export const PREFIX = { boar: 'm', frost: 'u', ember: 'h', warrok: 'w', bramble: 'b', legacy_frost: 'f', legacy_ember: 'e', reaper: 'c', weaver: 'v', gale: 'g', wyrm: 'd', crab: 'k', lantern: 'l', toad: 'a', pangolin: 'p', mammoth: 'z', hydra: 'x', golem: 'o', stag: 'j', moth: 'y', crane: 'r', sickle: 'sd', rhino: 'lr', glider: 'ag', basin: 'bh', frill: 'af', eel: 'ge', yak: 'yk', darter: 'rd', looper: 'fl', pelican: 'kp', lacquer: 'ls', dancer: 'cd', camel: 'hc', chameleon: 'pc', sepia: 'is', quill: 'gq', newt: 'bn', weevil: 'lw', shrimp: 'ps', penguin: 'rp', fennec: 'mf', loom: 'hs', slag: 'sl', veil: 'pv', mole: 'st', goby: 'sg', eater: 'ae', owl: 'do', cobra: 'sun', shark: 'kh', mandrill: 'sm', caiman: 'vc', scarab: 'cs', chord: 'cb', walrus: 'rw', lotus: 'ml', ram: 'grm', opal: 'on', jade: 'jp', forge: 'fb', rime: 'rl', orchid: 'n', bell: 'q', ray: 'i', atlas: 't', scorp: 's' };
export const TIME_LIMIT = 600;
export const MAX_CARTS = 3;
// Coop: the third party faint leaves that hunter down to watch the others; the fourth fails the hunt.
export const COOP_FAINTS = 4;
export const POTIONS = 5;
// Potion scaling (2026-12-16, user request #34632): a potion heals a share of max HP,
// never less than the old flat 50, and the heal flows in proportionally faster so a
// tougher hunter refills the same share in the same time (45 HP/s at 100 max HP).
// The amount is fixed at the sip; a hit still cancels what has not flowed in yet.
export const POTION = Object.freeze({ min: 50, frac: .4, rate: .45 });
export const potionHeal = (maxHp) => Math.max(POTION.min, Math.round(POTION.frac * (Number(maxHp) || 0)));
export const healRate = (maxHp) => POTION.rate * Math.max(100, Number(maxHp) || 0);

export function rollLoot(q, broke, rnd = Math.random) {
  const p = PREFIX[q.mon], out = {};
  const add = (k, n = 1) => { out[k] = (out[k] || 0) + n; };
  if (q.elite) add(STONE, eliteStones(broke, q.size));
  if (MONSTERS[q.mon].loot === 'parts') return partLoot(q, broke, rnd, p, out, add);
  const rich = q.gem || q.hr;
  for (let i = 0; i < 3 + (rich ? 1 : 0); i++) add(rnd() < .55 ? p + '_hide' : p + '_fang');
  // Compatibility: former guaranteed break slots become clear slots, never stack.
  // The changed ones (Maw, Mutant, Pumpkinhulk) have no tail: their second clear slot is a
  // fang, and breaking their arms shatters the weapon they carry, which pays its blade.
  const actor = !!MONSTERS[q.mon].actor;
  if (actor || broke.head) add(p + '_horn');
  if (actor) add(p + '_fang'); else if (broke.tail) add(p + '_tail');
  if (actor && broke.head) add(p + '_horn');
  if (broke.arms) add(p + (actor ? '_blade' : '_claw'));
  if (rich) add(p + '_gem');
  return out;
}

// Newer monsters: one guaranteed horn, and every broken part pays its own material.
function partLoot(q, broke, rnd, p, out, add) {
  for (let i = 0; i < 3 + (q.gem || q.hr ? 1 : 0); i++) add(rnd() < .55 ? p + '_hide' : p + '_fang');
  add(p + '_horn');
  if (broke.head) add(p + '_horn');
  if (broke.arms) add(p + '_blade', 2);
  if (broke.tail) add(p + '_tail', 2);
  if (q.gem || q.hr) add(p + '_gem');
  return out;
}

// ---------- hub presentation helpers (read-only; never used by the sim) ----------
// Recommended weapon/armor tier per quest: the gear the previous region's materials can forge.
export const QUEST_REC = Object.freeze({ q9: 1, q13: 2, q23: 2, q10: 2, q14: 3, q11: 3, q12: 4, q1: 5, q2: 5, q3: 5, q7: 6, q27: 7, q15: 7, q16: 8, q17: 9, q18: 10, q19: 11, q20: 12, q21: 13, q22: 14, q24: 15, q25: 15, q26: 15, q28: 15, q29: 15, q30: 15, q31: 15, q32: 15, q33: 15, q34: 15, q35: 15, q36: 15, q37: 15, q38: 15, q39: 15, q40: 15, q41: 15, q42: 15, q43: 15, q44: 15, q45: 15, q46: 15, q47: 15, q48: 15, q49: 15, q50: 15, q51: 15, q52: 15, q53: 15, q54: 15, q55: 15, q56: 15, q57: 15, q58: 15, q59: 15, q60: 15, q61: 15, q62: 15, q63: 15, q64: 15, q65: 15, q66: 15, q67: 15, q68: 15, q69: 15, q70: 15, q71: 15 });
// Difficulty: the quest's own star rating, else effective HP x damage on a 1–5 log scale.
export function questStars(q) {
  if (q.stars) return q.stars;
  const d = MONSTERS[q.mon], hp = d.hp * (q.hr ? HR.hp : 1), dmg = d.dmg * (q.hr ? HR.dmg : 1);
  return Math.max(1, Math.min(5, Math.round(Math.log2(hp * dmg / (MONSTERS.boar.hp * MONSTERS.boar.dmg))) + 1));
}
// Possible drops mirroring rollLoot: cond is the i18n key of the condition, null when guaranteed.
export function lootTable(q) {
  const d = MONSTERS[q.mon], p = PREFIX[q.mon], actor = !!d.actor, out = [];
  if (q.elite) out.push({ k: STONE, cond: null }, { k: STONE, cond: 'stone_more' });
  out.push({ k: p + '_hide', cond: null }, { k: p + '_fang', cond: null });
  if (d.loot === 'parts') {
    out.push({ k: p + '_horn', cond: null }, { k: p + '_horn', cond: 'brk_head' }, { k: p + '_blade', cond: 'brk_arms' }, { k: p + '_tail', cond: 'brk_tail' });
    if (q.gem || q.hr) out.push({ k: p + '_gem', cond: null });
    return out;
  }
  out.push({ k: p + '_horn', cond: actor ? null : 'brk_head' });
  if (!actor && d.brk.tail != null) out.push({ k: p + '_tail', cond: 'brk_tail' });
  if (actor && d.brk.head != null) out.push({ k: p + '_horn', cond: 'brk_head' });
  if (d.brk.arms != null) out.push({ k: p + (actor ? '_blade' : '_claw'), cond: 'brk_arms' });
  if (q.gem || q.hr) out.push({ k: p + '_gem', cond: null });
  return out;
}

// ---------- weapon tree (2026-12-13) ----------
// Weapons no longer climb one fixed line. Each weapon type has six lines: raw and five
// elements, each fed by the monsters of that element. A node of rank r can be forged from
// ANY owned weapon of rank r-1 (same line or another), so one missing part never stalls the
// climb: there is always another line at the same rank. Rank still sets attack (ATK[r-1]);
// the line sets the element. Forged weapons are kept, so the hunter can bring the one the
// target is weak to.
export const ELEMS = Object.freeze(['raw', 'poison', 'ice', 'thunder', 'fire', 'crystal']);
export const ELEM_COL = Object.freeze({ raw: null, poison: 0x9be35a, ice: 0x8fe0ff, thunder: 0xffe25a, fire: 0xff7a3a, crystal: 0xc79bff });
// Damage factor of a weapon element against a monster. Raw (after iron) is +5%, rising to +20% over ranks 11–15;
// an element is +30% where the monster is weak, +15% on a second weakness, -20% where it
// resists, otherwise even. Iron ('none') is always 1.
export const RAW_BONUS = 1.05;
export const ELEM_WEAK = Object.freeze({
  bramble: { fire: 1.3 },
  stag: { fire: 1.3, ice: 1.15, poison: .8 },
  scorp: { ice: 1.3, thunder: 1.15, poison: .8 },
  weaver: { fire: 1.3, poison: .8 },
  legacy_frost: { fire: 1.3, ice: .8 },
  gale: { poison: 1.3, ice: 1.15, thunder: .8 },
  legacy_ember: { ice: 1.3, fire: .8 },
  reaper: { thunder: 1.3, crystal: .8 },
  // The changed ones carry heart crystals lit by the reaper's light: a crystal edge forged
  // from the reaper resonates with them.
  boar: { crystal: 1.3, fire: 1.15 },
  frost: { crystal: 1.3, fire: 1.15, ice: .8 },
  ember: { crystal: 1.3, ice: 1.15, fire: .8 },
  warrok: { crystal: 1.3, ice: 1.15, fire: .8 },
  wyrm: { ice: 1.3, thunder: .8 },
  crab: { thunder: 1.3, ice: .8 },
  lantern: { poison: 1.3, crystal: .8 },
  toad: { thunder: 1.3, fire: 1.15, poison: .8 },
  pangolin: { ice: 1.3, poison: 1.15, thunder: .8 },
  mammoth: { fire: 1.3, thunder: 1.15, ice: .8 },
  hydra: { ice: 1.3, poison: 1.15, fire: .8 },
  sickle: { fire: 1.35, thunder: 1.15, ice: .65 },
  rhino: { ice: 1.35, fire: 1.15, thunder: .55 },
  glider: { fire: 1.35, thunder: 1.15, ice: .55 },
  basin: { thunder: 1.35, fire: 1.15, ice: .55 },
  frill: { ice: 1.35, thunder: 1.15, fire: .55 },
  eel: { thunder: 1.35, ice: 1.15, fire: .55 },
  yak: { fire: 1.35, thunder: 1.15, ice: .55 },
  darter: { ice: 1.35, fire: 1.15, thunder: .55 },
  looper: { fire: 1.35, thunder: 1.15, ice: .55 },
  pelican: { ice: 1.35, thunder: 1.15, fire: .55 },
  lacquer: { fire: 1.35, ice: 1.15, poison: .55 },
  dancer: { thunder: 1.35, ice: 1.15, poison: .55 },
  camel: { ice: 1.35, poison: 1.15, fire: .55 },
  chameleon: { ice: 1.35, fire: 1.15, poison: .55 },
  sepia: { thunder: 1.35, poison: 1.15, ice: .55 },
  quill: { fire: 1.35, ice: 1.15, thunder: .55 },
  newt: { ice: 1.35, thunder: 1.15, fire: .55 },
  weevil: { fire: 1.35, ice: 1.15, poison: .55 },
  shrimp: { thunder: 1.35, ice: 1.15, poison: .55 },
  penguin: { fire: 1.35, thunder: 1.15, ice: .55 },
  fennec: { ice: 1.35, crystal: 1.15, fire: .55 },
  loom: { thunder: 1.35, crystal: 1.15, ice: .6 },
  slag: { ice: 1.35, crystal: 1.15, fire: .55 },
  veil: { ice: 1.35, poison: 1.15, fire: .65 },
  mole: { fire: 1.35, ice: 1.15, thunder: .65 },
  goby: { thunder: 1.35, ice: 1.15, fire: .65 },
  eater: { ice: 1.35, fire: 1.15, thunder: .6 },
  owl: { fire: 1.35, thunder: 1.15, ice: .55 },
  cobra: { ice: 1.35, thunder: 1.15, fire: .55 },
  shark: { ice: 1.35, poison: 1.15, fire: .55 },
  mandrill: { fire: 1.35, thunder: 1.15, ice: .65 },
  caiman: { ice: 1.35, fire: 1.15, thunder: .5 },
  scarab: { ice: 1.35, thunder: 1.15, fire: .65 },
  chord: { ice: 1.35, fire: 1.15, thunder: .65 },
  walrus: { thunder: 1.35, poison: 1.15, ice: .65 },
  lotus: { fire: 1.35, ice: 1.15, poison: .6 },
  ram: { ice: 1.35, poison: 1.15, thunder: .65 },
  opal: { poison: 1.35, thunder: 1.15, crystal: .65 },
  jade: { thunder: 1.35, fire: 1.15, crystal: .65 },
  forge: { ice: 1.35, crystal: 1.15, fire: .65 },
  rime: { fire: 1.35, thunder: 1.15, ice: .65 },
  orchid: { fire: 1.35, ice: 1.15, poison: .7 },
  bell: { thunder: 1.35, poison: 1.15, fire: .7 },
  ray: { ice: 1.35, thunder: 1.15, crystal: .7 },
  atlas: { thunder: 1.35, poison: 1.15, ice: .7 },
  crane: { ice: 1.35, thunder: 1.15, fire: .7 },
  moth: { fire: 1.35, thunder: 1.1, crystal: .75 },
  golem: { thunder: 1.3, fire: 1.15, crystal: .8 },
});
export function elemMult(mon, elem, tier = 1) {
  if (!elem || elem === 'none') return 1;
  if (elem === 'raw') return RAW_BONUS + Math.max(0, Math.min(5, tier - 10)) * .03;
  return ELEM_WEAK[mon]?.[elem] ?? 1;
}
// Element status (2026-12-14). Every hit of an element weapon builds that element on the
// monster; when the build-up passes its threshold the effect goes off and the next threshold
// grows. The weapon's rank sets the grade: low (1-5), high (6-10), top (11+). A monster weak to
// the element builds it faster, a resisting one slower. Amounts are shares of the monster's
// max HP so they scale with every monster and party size.
export const ELEM_FX = Object.freeze({ thr: .22, thunder: .27, grow: 1.6, gain: [1, 1.15, 1.3] });
// The HUD and combat share the same rounded initial and repeat thresholds.
export function elemThreshold(m,e){
  return m.et?.[e] ?? Math.max(1,Math.round(m.maxHp*(e==='thunder'?ELEM_FX.thunder:ELEM_FX.thr)));
}
export const ELEM_EFFECT = Object.freeze({
  thunder: [{ para: 2.2 }, { para: 2.8 }, { para: 3.2, bolt: .045 }],
  poison: [{ dps: .003, dur: 12 }, { dps: .004, dur: 14 }, { dps: .0055, dur: 15, cloud: 1 }],
  fire: [{ blast: .025 }, { blast: .04 }, { blast: .02, meteor: .07 }],
  ice: [{ slow: .55, dur: 8 }, { slow: .45, dur: 10 }, { slow: .45, dur: 10, freeze: 3.4 }],
  crystal: [{ brk: 1.5, dur: 10 }, { brk: 1.8, dur: 12 }, { brk: 1.8, dur: 12, spikes: .04 }],
});
export function elemGrade(rank) { return rank >= 11 ? 3 : rank >= 6 ? 2 : 1; }
export function elemEffect(elem, rank) { return ELEM_EFFECT[elem]?.[elemGrade(rank) - 1] || null; }
// Build-up factor from the monster's attitude to the element.
export function elemGain(mon, elem) { const v = ELEM_WEAK[mon]?.[elem] ?? 1; return v >= 1.3 ? 1.35 : v > 1 ? 1.15 : v < 1 ? .6 : 1; }
// The element the monster is most weak to (for the quest brief), and what it resists.
export function monsterElems(mon) {
  const e = Object.entries(ELEM_WEAK[mon] || {});
  return { weak: e.filter(([, v]) => v > 1).sort((a, b) => b[1] - a[1]).map(([k]) => k), resist: e.filter(([, v]) => v < 1).map(([k]) => k) };
}
// Recipes per line. [rank, source monster prefix (names the weapon), materials].
// Rare parts (horn, tail, blade, claw, gem) only ever appear in their own line, and every
// rank from 2 up has at least two lines with no rare part in common (see test).
const R = (rank, src, mats) => ({ rank, src, mats });
const LINES = {
  raw: [R(2, 'b', { b_hide: 2, b_fang: 2, b_horn: 1 }), R(3, 'b', { b_hide: 3, b_fang: 2, b_tail: 1 }), R(4, 'b', { b_hide: 4, b_fang: 3, b_horn: 2 }),
    R(5, 'b', { b_hide: 3, b_fang: 3, c_hide: 2, c_fang: 1 }), R(6, 'm', { m_gem: 1, m_hide: 2, m_fang: 2, m_horn: 1 }), R(7, 'm', { m_gem: 1, m_horn: 1, m_blade: 1, w_hide: 3, w_fang: 2 }),
    R(8, 'd', { d_hide: 3, d_fang: 2, d_horn: 1, d_blade: 1 }), R(9, 'd', { d_tail: 1, d_horn: 1, k_hide: 3, k_fang: 2 }), R(10, 'd', { d_blade: 1, d_tail: 1, l_hide: 3, l_fang: 2 }),
    R(11, 'd', { d_horn: 2, d_tail: 1, a_hide: 3, a_fang: 2 }), R(12, 'd', { d_blade: 1, d_tail: 2, p_hide: 3, p_fang: 2 }),
    R(13, 'd', { d_horn: 1, d_blade: 1, z_hide: 3, z_fang: 2 }), R(14, 'd', { d_tail: 1, d_blade: 1, x_hide: 3, x_fang: 2 }), R(15, 'd', { d_horn: 1, d_tail: 1, o_hide: 3, o_fang: 2 })],
  poison: [R(2, 'v', { v_hide: 2, v_fang: 2, v_horn: 1 }), R(3, 'v', { v_hide: 3, v_fang: 2, v_blade: 1 }), R(4, 'v', { v_hide: 4, v_fang: 3, v_tail: 1 }),
    R(5, 'v', { v_blade: 2, v_tail: 1, c_hide: 2, c_fang: 2 }), R(6, 'v', { v_hide: 4, v_horn: 2, c_tail: 1 }), R(7, 'v', { v_blade: 2, v_tail: 2, w_hide: 3, w_fang: 2 }),
    R(8, 'v', { v_horn: 2, v_blade: 1, d_hide: 3, d_fang: 2 }), R(9, 'v', { v_tail: 2, k_hide: 3, k_fang: 2, k_horn: 1 }), R(10, 'v', { v_blade: 2, v_horn: 2, l_hide: 3, l_fang: 2 }),
    R(11, 'a', { a_hide: 3, a_fang: 2, a_horn: 1, a_blade: 1 }), R(12, 'a', { a_horn: 1, a_tail: 1, p_hide: 3, p_fang: 2 }),
    R(13, 'a', { a_blade: 1, a_tail: 1, z_hide: 3, z_fang: 2 }), R(14, 'a', { a_horn: 1, a_blade: 1, x_hide: 3, x_fang: 2 }), R(15, 'a', { a_blade: 1, a_tail: 1, o_hide: 3, o_fang: 2 })],
  ice: [R(3, 'f', { f_hide: 2, f_fang: 2, f_horn: 1 }), R(4, 'f', { f_hide: 3, f_fang: 2, f_tail: 1 }), R(5, 'f', { f_horn: 2, f_tail: 1, c_hide: 2, c_fang: 2 }),
    R(6, 'u', { u_gem: 1, u_hide: 3, u_fang: 2 }), R(7, 'u', { u_gem: 1, u_horn: 1, u_blade: 1, w_hide: 3, w_fang: 2 }), R(8, 'f', { f_horn: 2, f_tail: 1, d_hide: 3, d_fang: 2 }),
    R(9, 'k', { k_hide: 3, k_fang: 2, k_horn: 1, k_tail: 1 }), R(10, 'k', { k_blade: 1, k_tail: 1, l_hide: 3, l_fang: 2 }), R(11, 'k', { k_horn: 1, k_blade: 1, a_hide: 3, a_fang: 2 }),
    R(12, 'k', { k_horn: 1, k_tail: 1, p_hide: 3, p_fang: 2 }), R(13, 'z', { z_hide: 3, z_fang: 2, z_horn: 1, z_blade: 1 }), R(14, 'z', { z_tail: 1, z_horn: 1, x_hide: 3, x_fang: 2 }), R(15, 'z', { z_blade: 1, z_tail: 1, o_hide: 3, o_fang: 2 })],
  thunder: [R(3, 'g', { g_hide: 2, g_fang: 2, g_horn: 1 }), R(4, 'g', { g_hide: 3, g_fang: 2, g_blade: 1 }), R(5, 'g', { g_blade: 1, g_tail: 1, c_hide: 2, c_fang: 2 }),
    R(6, 'g', { g_hide: 4, g_horn: 2, g_tail: 1, c_horn: 1 }), R(7, 'g', { g_blade: 2, g_tail: 1, w_hide: 3, w_fang: 2 }), R(8, 'g', { g_horn: 2, g_blade: 1, d_hide: 3, d_fang: 2 }),
    R(9, 'g', { g_tail: 2, g_blade: 1, k_hide: 3, k_fang: 2 }), R(10, 'g', { g_horn: 2, g_tail: 1, l_hide: 3, l_fang: 2 }), R(11, 'g', { g_blade: 2, g_tail: 1, a_hide: 3, a_fang: 2 }),
    R(12, 'p', { p_hide: 3, p_fang: 2, p_horn: 1, p_blade: 1 }), R(13, 'p', { p_horn: 1, p_tail: 1, z_hide: 3, z_fang: 2 }), R(14, 'p', { p_blade: 1, p_tail: 1, x_hide: 3, x_fang: 2 }), R(15, 'p', { p_horn: 1, p_blade: 1, o_hide: 3, o_fang: 2 })],
  fire: [R(4, 'e', { e_hide: 2, e_fang: 2, e_horn: 1 }), R(5, 'e', { e_hide: 3, e_fang: 2, e_tail: 1, c_fang: 1 }), R(6, 'h', { h_gem: 1, h_hide: 2, h_fang: 2, h_horn: 1 }),
    R(7, 'w', { w_hide: 3, w_fang: 2, w_gem: 1, h_blade: 1 }), R(8, 'w', { w_hide: 2, w_claw: 1, d_hide: 3, d_fang: 2 }), R(9, 'w', { w_gem: 1, e_tail: 1, k_hide: 3, k_fang: 2 }),
    R(10, 'w', { w_horn: 1, w_gem: 1, l_hide: 3, l_fang: 2 }), R(11, 'w', { w_claw: 1, w_gem: 1, a_hide: 3, a_fang: 2 }), R(12, 'w', { w_horn: 1, w_claw: 1, p_hide: 3, p_fang: 2 }),
    R(13, 'w', { w_gem: 1, w_horn: 1, z_hide: 3, z_fang: 2 }), R(14, 'x', { x_hide: 3, x_fang: 2, x_horn: 1, x_blade: 1 }), R(15, 'x', { x_tail: 1, x_horn: 1, o_hide: 3, o_fang: 2 })],
  crystal: [R(5, 'c', { c_hide: 3, c_fang: 2, c_blade: 1, c_horn: 1 }), R(6, 'c', { c_hide: 3, c_horn: 2, c_tail: 1 }), R(7, 'c', { c_blade: 2, c_tail: 1, w_hide: 3, w_fang: 2 }),
    R(8, 'c', { c_horn: 2, c_blade: 1, d_hide: 3, d_fang: 2 }), R(9, 'c', { c_tail: 2, c_blade: 1, k_hide: 3, k_fang: 2 }), R(10, 'l', { l_hide: 3, l_fang: 2, l_horn: 1, l_blade: 1 }),
    R(11, 'l', { l_horn: 1, l_tail: 1, a_hide: 3, a_fang: 2 }), R(12, 'l', { l_blade: 1, l_horn: 1, p_hide: 3, p_fang: 2 }),
    R(13, 'l', { l_tail: 1, l_blade: 1, z_hide: 3, z_fang: 2 }), R(14, 'l', { l_horn: 1, l_tail: 1, x_hide: 3, x_fang: 2 }), R(15, 'o', { o_hide: 3, o_fang: 2, o_horn: 1, o_blade: 1 })],
};
export const IRON = 'iron1';
// Node table: id → { id, line, elem, rank, src, mats, shards }. Shards per rank are the old
// tier costs, so a rank costs what that tier used to.
export const FORGE = (() => {
  const out = { [IRON]: Object.freeze({ id: IRON, line: 'raw', elem: 'none', rank: 1, src: null, mats: Object.freeze({}), shards: 0 }) };
  for (const [line, list] of Object.entries(LINES)) for (const r of list) {
    const id = line + r.rank;
    out[id] = Object.freeze({ id, line, elem: line, rank: r.rank, src: r.src, mats: Object.freeze(r.mats), shards: UPG[r.rank - 1].shards });
  }
  return Object.freeze(out);
})();
// The line each old tier was forged on, so an existing save keeps the weapons it made.
export const LEGACY_NODES = Object.freeze([null, 'iron1', 'raw2', 'ice3', 'fire4', 'crystal5', 'crystal6', 'fire7', 'raw8', 'ice9', 'crystal10']);
export const nodeOf = (id) => FORGE[id] || null;
export const nodesAt = (rank) => Object.values(FORGE).filter((n) => n.rank === rank);
// A node may be forged when one of its weapon type's owned nodes is one rank below it.
export function canForgeFrom(owned, id) {
  const n = FORGE[id]; if (!n || owned.includes(id)) return false;
  return owned.some((o) => FORGE[o]?.rank === n.rank - 1);
}
// Bring a save's weapon block up to the tree: wo[k] = owned node ids, we[k] = equipped id,
// w[k] = rank of the equipped node (what the sim and co-op already read as the tier).
export function migrateForge(sv, kinds) {
  sv.wo = sv.wo && typeof sv.wo === 'object' ? sv.wo : {};
  sv.we = sv.we && typeof sv.we === 'object' ? sv.we : {};
  for (const k of kinds) {
    let own = Array.isArray(sv.wo[k]) ? sv.wo[k].filter((id) => FORGE[id]) : null;
    if (!own || !own.length) {
      const tier = Math.min(LEGACY_NODES.length - 1, Math.max(1, Number.isInteger(sv.w?.[k]) ? sv.w[k] : 1));
      own = LEGACY_NODES.slice(1, tier + 1);
      sv.we[k] = LEGACY_NODES[tier];
    }
    if (!own.includes(IRON)) own.unshift(IRON);
    sv.wo[k] = [...new Set(own)];
    if (!own.includes(sv.we[k])) sv.we[k] = own.reduce((a, b) => (FORGE[b].rank > FORGE[a].rank ? b : a));
    sv.w[k] = FORGE[sv.we[k]].rank;
  }
  return sv;
}
// The equipped element for a hunt save ({ weapon, w, we }); iron and unknown ids are 'none'.
export function elemOfSave(save) {
  const n = FORGE[save?.we?.[save?.weapon]];
  return n && n.rank === save.w?.[save.weapon] ? n.elem : 'none';
}
// Weapon colour for the hunter model: element lines glow in their element, raw keeps the
// old per-tier steel.
export function weaponLook(save, k) {
  const n = FORGE[save?.we?.[k]], tier = save?.w?.[k] || 1;
  return n && ELEM_COL[n.elem] ? { tier, color: ELEM_COL[n.elem], elem: n.elem } : tier;
}

// Material split (2026-12-13): Maw, Mutant and Pumpkinhulk dropped the beasts' b/f/e parts.
// Their heart crystals could only ever come from them, so an old save's b/f/e_gem move to
// m/u/h_gem, and with each crystal a few of the beast parts the old recipe paired it with
// (up to 3 hide, 2 fang, 2 horn), so nothing a save could forge before goes out of reach.
// Runs on every load; once the gems have moved there is nothing left to move.
export const MAT_SPLIT = Object.freeze({ b: 'm', f: 'u', e: 'h' });
export function migrateMats(mats) {
  if (!mats || typeof mats !== 'object') return mats;
  const move = (from, to, n) => { const k = Math.min(n, mats[from] || 0); if (k <= 0) return; mats[from] -= k; if (!mats[from]) delete mats[from]; mats[to] = (mats[to] || 0) + k; };
  for (const [old, now] of Object.entries(MAT_SPLIT)) {
    const gems = mats[old + '_gem'] || 0; if (!gems) continue;
    move(old + '_gem', now + '_gem', gems);
    move(old + '_hide', now + '_hide', 3 * gems); move(old + '_fang', now + '_fang', 2 * gems); move(old + '_horn', now + '_horn', 2 * gems);
  }
  return mats;
}

// ---------- endgame (2026-12-14) ----------
// Plus upgrades: every weapon node (per weapon type and node) and top-tier armor climb
// +1..+10 with Luma and spare materials of the gear's own monster; rank-15 gear and armor
// also take enhancement stones (only from elite hunts). Lower ranks cost far less, so an
// easy weapon can be tried many times. +1..+5 always succeed; from +6 a try can fail. A
// failed try costs what it took but never the gear or its plus, and adds 5 points to the
// next try's chance.
export const PLUS_MAX = 10;
// Per plus: weapon attack +3% and element build-up +4%; armor defense +6 and HP +8.
// Element effects grow with the plus too (PLUS_FX), but the big one stays a rare hit:
// - every proc does the weapon's own effect (rank grade, one grade up from +6, never top);
// - each proc has a chance of the big effect instead (meteor, sky bolt, full freeze,
//   crystal spikes, venom cloud): 3/6/15% by rank grade, +2 points per plus, at most 40%;
// - plus scales effect damage (+3%) and holds (+3%) per level; from +8 the big strikes come
//   in twos, at +10 in threes (later strikes weaker);
// - a big venom cloud also starts a death countdown (POISON_DOOM).
export const PLUS = Object.freeze({ atk: .03, elem: .04, def: 6, hp: 8 });
export const PLUS_FX = Object.freeze({ step: 6, amp: .03, hold: .03, big: [.03, .06, .15], bigPer: .02, bigMax: .4, strikes: [[10, 3], [8, 2]], extra: .35 });
// Venom doom: a big poison proc dooms the monster. It drops dead after doomTime seconds (at
// most 10 minutes, shorter the stronger the poison) unless hunted first; a doom kill pays
// half the materials, so waiting it out is the slow, poor way.
export const POISON_DOOM = Object.freeze({ max: 600, per: .15, top: 1.5, min: 90, loot: .5 });
export const STONE = 'up_stone';
export const PLUS_RATE = Object.freeze([1, 1, 1, 1, 1, .7, .55, .45, .35, .25]);
export const PLUS_PITY = .05;
// Cost of going from +n to +n+1. src: the material prefix the gear is made from (none for
// iron), rank: the gear's rank (armor plus is top tier only). Luma scales with the rank:
// a rank-1 step costs a tenth of a rank-15 one. Stones only at rank 15.
export function plusCost(n, src, rank = ATK.length) {
  if (!(n >= 0 && n < PLUS_MAX) || !(rank >= 1 && rank <= ATK.length)) return null;
  const extra = Math.floor(n / 3), k = .1 + .9 * (rank - 1) / (ATK.length - 1);
  return { shards: Math.round((6000 + 2000 * n) * k / 100) * 100, stones: rank === ATK.length ? [1, 1, 2, 2, 3, 3, 4, 4, 5, 6][n] : 0,
    mats: src ? { [src + '_hide']: 2 + extra, [src + '_fang']: 1 + extra } : rank===1 && n>0 ? {b_hide:1+extra} : {} };
}
// Chance of the next try after `fails` failed tries at this step.
export function plusChance(n, fails = 0) { const r = PLUS_RATE[n] ?? 0; return r >= 1 ? 1 : Math.min(1, Math.round((r + (fails | 0) * PLUS_PITY) * 100) / 100); }
// Grade of a weapon's everyday element effect at this plus (1 or 2: the top grade is the big one).
export function plusGrade(rank, plus = 0) { return Math.min(2, elemGrade(rank) + (plus >= PLUS_FX.step ? 1 : 0)); }
// Chance that a proc is the big effect.
export function bigChance(rank, plus = 0) { return Math.min(PLUS_FX.bigMax, Math.round((PLUS_FX.big[elemGrade(rank) - 1] + PLUS_FX.bigPer * plus) * 100) / 100); }
// Seconds from a big venom proc to the doom kill.
export function doomTime(rank, plus = 0) { return Math.max(POISON_DOOM.min, Math.round(POISON_DOOM.max / ((1 + POISON_DOOM.per * plus) * (elemGrade(rank) === 3 ? POISON_DOOM.top : 1)))); }
// Loot after a doom kill: half of each material, rounded down (none of a single one).
export function doomLoot(loot) { const out = {}; for (const [k, v] of Object.entries(loot)) { const n = Math.floor(v * POISON_DOOM.loot); if (n > 0) out[k] = n; } return out; }
// Number of strikes (bolts, meteors, spike rings) per top-grade effect at this plus.
export function plusStrikes(plus = 0) { return PLUS_FX.strikes.find(([s]) => plus >= s)?.[1] ?? 1; }
const clampPlus = (v) => (Number.isInteger(v) ? Math.max(0, Math.min(PLUS_MAX, v)) : 0);
// Plus of the weapon a save carries for type k (the node it has equipped).
export function weaponPlus(save, k = save?.weapon) {
  const id = save?.we?.[k], n = FORGE[id];
  return n && save?.w?.[k] === n.rank ? clampPlus(save?.wp?.[k]?.[id]) : 0;
}
// Plus carry-over (2026-12-24, user: "15이전에도 강화를 하는게 의미있으려면 이전강화무기를 다음단계무기에도
// 쓰게해야하나?" then "계승부터 먼저 해줘"). Below rank 15 a weapon's plus is capped by its rank
// (+1 at ranks 1-3, +2 at 4-6, +3 at 7-9, +4 at 10-12, +5 at 13-14); the full +10, and with it
// every try that can fail, is rank 15's alone. Forging the next rank carries the best plus of the
// same weapon type's owned nodes one rank below (any element line) over to the new weapon, up to
// its cap and never past +5; the old weapon keeps its own plus. A save that already went past a
// cap keeps what it has (the cap only stops further tries). plusCost stays the plain price table.
export const PLUS_CARRY = 5;
export const plusCap = (rank) => (rank >= ATK.length ? PLUS_MAX : rank >= 1 ? Math.min(PLUS_CARRY, Math.ceil(rank / 3)) : 0);
// The first rank above `rank` whose cap is higher (where the next plus opens), or null at the top.
export function plusCapNext(rank) { const c = plusCap(rank); for (let r = rank + 1; r <= ATK.length; r++) if (plusCap(r) > c) return r; return null; }
// Plus a newly forged node `id` of weapon type k would start with.
export function carryPlus(save, k, id) {
  const n = FORGE[id]; if (!n) return 0;
  let best = 0;
  for (const o of save?.wo?.[k] || []) if (o !== id && FORGE[o]?.rank === n.rank - 1) best = Math.max(best, clampPlus(save?.wp?.[k]?.[o]));
  return Math.min(best, plusCap(n.rank), PLUS_CARRY);
}
export const armorPlus = (save) => (save?.armor === ARMOR.length ? clampPlus(save?.ap) : 0);
export const plusAtk = (tier, plus) => (plus ? Math.round(ATK[tier - 1] * (1 + PLUS.atk * plus)) : ATK[tier - 1]);
// A deliberate hub tap chooses within this weapon type only. Prefer actual
// weaknesses, not raw's unconditional bonus. Compare direct hits, not proc RNG.
export function huntWeapon(save, kind, mon) {
  const current = save.we[kind];
  let best = null, bestWeak = false, score = -1;
  for (const id of save.wo[kind] || []) {
    const n = FORGE[id];
    if (!n?.rank) continue;
    const weak = (ELEM_WEAK[mon]?.[n.elem] ?? 1) > 1;
    const hit = plusAtk(n.rank, clampPlus(save.wp?.[kind]?.[id])) * elemMult(mon, n.elem, n.rank);
    if ((weak && !bestWeak) || (weak === bestWeak && (hit > score || (hit === score && id === current)))) {
      best = n; bestWeak = weak; score = hit;
    }
  }
  return best || FORGE[IRON];
}

export const ARMOR_PLUS_SRC = 'o';

// Elite hunts: every monster has an elite version that opens once the story's last quest
// (ELITE_OPEN) and that monster's own quest are cleared. Elites are pitched at endgame gear,
// whatever their story place: at least ELITE.hp HP and ELITE.dmg damage, a faster stride,
// shorter wind-ups and less time between attacks. Only elites drop enhancement stones.
// Heart crystals only where the story quest pays one (old b/f/e gems migrate away on load).
export const ELITE = Object.freeze({ hp: 30000, hpMul: 1.3, dmg: 4.0, dmgMul: 1.12, spd: 1.12, spdMin: 1.15, pace: .85, think: .7, shards: 16000, reward: 1.4 });
export const ELITE_OPEN = 'q22';
export const ELITE_QUESTS = Object.freeze(QUESTS.map((q) => {
  const d = MONSTERS[q.mon], hp = Math.max(ELITE.hp, q.scale.hp * d.hp * ELITE.hpMul), dmg = Math.max(ELITE.dmg, q.scale.dmg * d.dmg * ELITE.dmgMul);
  return Object.freeze({ id: q.id + 'e', base: q.id, mon: q.mon, ch: 6, stars: 5, elite: true, gem: q.gem, arena: q.arena,
    shards: Math.max(ELITE.shards, Math.round(q.shards * ELITE.reward / 100) * 100), gold: q.gold * 2,
    scale: Object.freeze({ hp: hp / d.hp, dmg: dmg / d.dmg, spd: Math.max(ELITE.spdMin, q.scale.spd) * ELITE.spd }) });
}));
export const questById = (id) => QUESTS.find((q) => q.id === id) || ELITE_QUESTS.find((q) => q.id === id) || null;
export const eliteUnlocked = (clears = {}) => clears?.[ELITE_OPEN]?.n > 0;
export const eliteOpen = (q, clears = {}) => !!q?.elite && eliteUnlocked(clears) && clears?.[q.base]?.n > 0;
// Stones an elite pays: two, one more per broken part, one more for a king.
export function eliteStones(broke, size) {
  return 2 + ['head', 'arms', 'tail'].filter((k) => broke?.[k]).length + (Number.isFinite(size) && size >= SIZE.king ? 1 : 0);
}

// Two settled elite hunts. The route is not a quest ID and never enters saves.
export const PAIR = Object.freeze(['q20e','q21e']);
export const pairOpen = clears => PAIR.every(id => eliteOpen(questById(id), clears));
