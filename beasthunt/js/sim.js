import { moleChoice, molePlan, moleField, runMole } from './mole.js?v=20270103bh414';
import { gobyChoice, gobyPlan, gobyField, runGoby } from './goby.js?v=20270103bh414';
import { eaterChoice, eaterPlan, eaterField, runEater } from './eater.js?v=20270103bh414';
import { owlChoice, owlPlan, owlField, runOwl } from './owl.js?v=20270103bh414';
import { cobraChoice, cobraPlan, cobraField, runCobra } from './cobra.js?v=20270103bh414';
import { sharkChoice, sharkPlan, hammerField, runShark } from './shark.js?v=20270103bh414';
import { mandrillChoice, mandrillPlan, mandrillLane, bracketDrum, runMandrill } from './mandrill.js?v=20270103bh414';
import { caimanChoice, caimanPlan, caimanLane, runCaiman } from './caiman.js?v=20270103bh414';
import { scarabChoice, scarabPlan, scarabLane, clutchPoint, runScarab } from './scarab.js?v=20270103bh414';
import { sickleChoice, sicklePlan, sickleLane, runSickle } from './sickle.js?v=20270103bh414';
import { chordChoice, chordPlan, chordLane, chordPulse, runChord } from './chord.js?v=20270103bh414';
import { walrusChoice, walrusPlan, walrusLane, runWalrus } from './walrus.js?v=20270103bh414';
import { lotusChoice, lotusPlan, lotusLane, runLotus } from './lotus.js?v=20270103bh414';
import { ramChoice, ramPlan, ramLane, runRam } from './ram.js?v=20270103bh414';
import { opalChoice, opalPlan, opalLane, runOpal } from './opal.js?v=20270103bh414';
import { jadeChoice, jadePlan, jadeLane, runJade } from './jade.js?v=20270103bh414';
import { forgeChoice, forgePlan, forgeLane, runForge } from './forge.js?v=20270103bh414';
import { rimeChoice, rimePlan, rimeHunt, runRime } from './rime.js?v=20270103bh414';
import { orchidChoice, orchidPlan, orchidLane, runOrchid } from './orchid.js?v=20270103bh414';
import { bellChoice, bellPlan, bellDisc, runBell } from './bell.js?v=20270103bh414';
import { rayChoice, rayPlan, runRay } from './ray.js?v=20270103bh414';
import { atlasChoice, atlasPlan, inShadow, runAtlas } from './atlas.js?v=20270103bh414';
import { craneChoice, cranePlan, craneReach, runCrane } from './crane.js?v=20270103bh414';
import { mothChoice, mothPlan, mothParts, runMoth } from './moth.js?v=20270103bh414';
import { golemChoice, golemPlan, golemParts, runGolem, CAGE, FIST, ORBIT } from './golem.js?v=20270103bh414';
import { hydraChoice, hydraPlan, runHydra, hydraHeads, tailArc, FAN, LUNGE, GEYSER } from './hydra.js?v=20270103bh414';
import { tuskChoice, tuskPlan, runTusk, TRUNK, STAMPEDE, BLIZZARD } from './mammoth.js?v=20270103bh414';
import { pangoChoice, pangoPlan, runPango, ROLL, BOLT, CHAIN } from './pangolin.js?v=20270103bh414';
import { toadChoice, toadPlan, runToad, foldBubble, TONGUE } from './toad.js?v=20270103bh414';
import { lanternChoice, lanternPlan, runLantern } from './lantern.js?v=20270103bh414';
import { PRY_TIME, clawSpread, crabImpact, crabSlide, crabChoice, crabPlan, runCrab } from './crab.js?v=20270103bh414';
import { wyrmChoice, wyrmPlan, runWyrm } from './wyrm.js?v=20270103bh414';
import { scorpChoice, scorpPlan, runScorp } from './scorp.js?v=20270103bh414';
import { galeChoice, wingPlan, runWing } from './gale.js?v=20270103bh414';
import { stagChoice, stagPlan, runStag } from './stag.js?v=20270103bh414';
import { weaverChoice, snarePlan, runSnare } from './weaver.js?v=20270103bh414';
import { warrokChoice, cleavePlan, runCleave } from './warrok.js?v=20270103bh414';
import { pumpkinChoice, seedPlan, runSeeds } from './pumpkin.js?v=20270103bh414';
import { mutantChoice, freezePlan, runFreeze } from './mutant.js?v=20270103bh414';
import { mawChoice, mawChop, runChop } from './maw.js?v=20270103bh414';
import { reaperChoice, makeCut, runCut } from './reaper.js?v=20270103bh414';
import { EMBER_MOVES, emberChoice, emberPlan, runEmber } from './emberhorn.js?v=20270103bh414';
import { FROST_MOVES, frostChoice, frostMark } from './frostmane.js?v=20270103bh414';
import { BRAMBLE_MELEE, brambleMove, brambleChoice } from './bramble.js?v=20270103bh414';
// Pure 60Hz combat rules. No renderer, clock, platform input or browser globals.
import { PILLAR, pillarSpots, pillarAt, pushOut } from './pillars.js?v=20270103bh414';
import { VENT, ventSpots, ventUnder, ventCatches, ventLook } from './vents.js?v=20270103bh414';
import { POD, podSpots, podNear, podLook } from './pod.js?v=20270103bh414';
import { HIVE, hiveSpot, hiveReady } from './hive.js?v=20270103bh414';
import { VINE, vineSpot, vineReady, vineCaught } from './vines.js?v=20270103bh414';
import { INTRUDE, BEATS, BLOWS, pickIntruder, intrudeReady, startIntrude, lockIntrude, clashAt, brawling, brawlLeft, leaveIntrude, intruderGone, intruderPose, clashSpot, intruderLoot, HUNTED, huntable, intruderParts, isIvPart, ivBand, ivMult, provoke, flinchIntruder, fellIntruder, nextAct, actOver, actMark, actHits, girth } from './intruder.js?v=20270103bh414';
import { DROP, dropMat, dropSpot, withPicked } from './drops.js?v=20270103bh414';
import { GATHER, gatherSpots, gatherAt, dewRegen } from './gather.js?v=20270103bh414';
import { SWARM, swarmCentres, swarmAt, swarmSpeed, swarmRegen } from './swarm.js?v=20270103bh414';
import { CHARM, charmOfSave, charmBrk, charmStamina, charmIframe, charmPotion, charmHp } from './charms.js?v=20270103bh414';
import { RECOVER, addRed, tickRed } from './recover.js?v=20270103bh414';
import { mealOfSave, mealHp, mealRegen, mealRed, mealWait, mealCut } from './meals.js?v=20270103bh414';
import { SPIRIT, spiritGain, spiritOn, spiritStamina, addSpirit, canRelease, flurryGoes } from './spirit.js?v=20270103bh414';
import { PETS, PET, petDown, petOf, petMv, ctlEvery, ctlPara, healEvery, healAmt } from './pets.js?v=20270103bh414';
import { BOULDER, boulderSpot, boulderReady, boulderRolling, boulderNear } from './boulder.js?v=20270103bh414';
import { FINISH, finishPart, finishNear } from './finish.js?v=20270103bh414';
import { TRAP, trapOfSave, trapCaught } from './trap.js?v=20270103bh414';
import { FLASH, flashOfSave, flashBlind, flashSeen } from './flash.js?v=20270103bh414';
import { OIL, oilOfSave, oilElem } from './oil.js?v=20270103bh414';
import { BOMB, bombOfSave, bombCut } from './bomb.js?v=20270103bh414';
import { CAPTURE, tranqOfSave, canCapture } from './capture.js?v=20270103bh414';
import { MEGA, megaOfSave, canDrink, spendDrink } from './mega.js?v=20270103bh414';
import { resistCut } from './armor-res.js?v=20270103bh414';
import { bowRangeMul, arrowFlown } from './bow-range.js?v=20270103bh414';
import { MUD, mudSpots, mudUnder, mudSticks, mudLook } from './mud.js?v=20270103bh414';
import { DIVE, diveSpeed } from './dive.js?v=20270103bh414';
import { MONSTERS, PREFIX, WTYPES, BOW_ROLL_MV, ATK, ARMOR, DMG_SCALE, HR, TIME_LIMIT, MAX_CARTS, POTIONS, potionHeal, healRate, rollLoot, COOP_HP_SCALE, ROLL_HIT_MULT, LANCE_GUARD, LANCE_SHOT, LANCE_BLAST, LANCE_BASH, shellCapacity, moveIdOf, GS_BITE, sizeRules, elemOfSave, elemMult, ELEM_FX, elemThreshold, elemGain, PLUS, PLUS_FX, ELITE, weaponPlus, armorPlus, plusAtk, plusGrade, plusStrikes, bigChance, doomTime, doomLoot, ELEM_EFFECT, ELEM_WEAK } from './data.js?v=20270103bh414';
export const FIXED_DT = 1 / 60;
// moveX/moveZ are camera-local signed 8-bit axes (-127..127); aimYaw is radians.
// light/heavy/dodge/potion/lock are one-tick press edges; held flags are levels.
// Optional attackHeld is the sampled attack level (absent on legacy input = false).
// Keep it optional in neutralInput so unchanged db/bow and idle replays stay exact.
// Optional edgeAgeMs maps combat edge names to age at sampling (default 0).
// This plain replay input preserves the original total 260ms press deadline.
export const neutralInput = () => ({ moveX: 0, moveZ: 0, aimYaw: 0, light: false, heavy: false, dodge: false, potion: false, lock: false, heavyHeld: false, sprint: false });
// Monster focus in a party (2026-12-13, evened out 2026-12-25 after "공격이 궁수한테 너무 몰린다").
// With one hunter it is always that hunter. Otherwise each hunter is scored by
//   threat share  - damage dealt, halving every THREAT_HALF seconds, over the party total
//                   (plus a small floor, so the first few hits of a hunt do not decide it);
//                   a blow landed from farther than FAR_R m away counts FAR_THREAT of itself
//   + closeness   - up to NEAR_W for a hunter at the monster, nothing past NEAR_R
//   + neglect     - grows the longer the monster has not looked at that hunter, so a
//                   bow at the back is turned on every so often even while a blade tanks
//   + keep        - a small bonus for the current target while near, so it does not flicker.
// A new target is held FOCUS_HOLD seconds, or FAR_HOLD when it stands far away (m.tgtLock):
// chasing a bow pulls the beast off the blades, whose damage then drops, and without this
// that alone kept it on the bow. Before anyone has dealt damage the nearest hunter wins.
// Everything is a function of the world's own state and tick, so every co-op screen agrees.
export const THREAT_HALF = 8, THREAT_FLOOR = .02, NEAR_W = .35, NEAR_R = 30, NEGLECT_W = .03, NEGLECT_MAX = .45, NEGLECT_SLOW = .006, NEGLECT_TOP = .75, KEEP_W = .1, FOCUS_HOLD = 6;
export const FAR_R = 8, FAR_THREAT = .5, FAR_HOLD = 5, FIGHTING = 20;
export function threatOf(p, tick) { return p.threat ? p.threat * Math.pow(.5, (tick - p.threatTick) / (THREAT_HALF * 60)) : 0; }
export function addThreat(p, dmg, tick, far = false) { p.threat = threatOf(p, tick) + dmg * (far ? FAR_THREAT : 1); p.threatTick = tick; }
// Neglect after t seconds unseen: quick to NEGLECT_MAX (15 s), then slowly on to NEGLECT_TOP, so even a perfect tank loses the beast to the back now and then.
export const neglectOf = (t) => Math.min(NEGLECT_MAX, NEGLECT_W * t) + Math.min(NEGLECT_TOP - NEGLECT_MAX, NEGLECT_SLOW * Math.max(0, t - NEGLECT_MAX / NEGLECT_W));
export const farFrom = (p, x, z, r = FAR_R) => Math.hypot(p.x - x, p.z - z) > r;
// farR: how far from the monster's centre a hunter counts as far (a big beast's own length on top).
export function selectTarget(players, monster, tick, farR = FAR_R) {
  const alive = players.filter((p) => p.state !== 'dead');
  if (alive.length <= 1) return alive[0] ?? null;
  const cur = alive.find((p) => p.id === monster.targetId);
  if (cur && monster.tgtLock > tick) return cur;
  const th = alive.map((p) => threatOf(p, tick)), sum = th.reduce((a, b) => a + b, 0), total = sum + (monster.maxHp || 0) * THREAT_FLOOR;
  let best = null, score = -Infinity;
  alive.forEach((p, i) => {
    const d = Math.hypot(p.x - monster.x, p.z - monster.z);
    let v = NEAR_W * Math.max(0, 1 - d / NEAR_R) + (p === cur && d <= farR ? KEEP_W : 0);
    // Neglect only counts for a hunter who is fighting (landed a hit in the last FIGHTING seconds), so an idle one is left alone.
    if (sum > 0) v += th[i] / total + (tick - (p.lastDamageTick ?? -Infinity) <= FIGHTING * 60 ? neglectOf(Math.max(0, tick - (p.seenTick ?? tick)) / 60) : 0);
    if (v > score + 1e-9) { best = p; score = v; }
  });
  return best;
}
export const R_ARENA = 42;
// Tech roll (2026-12-17): once a knocked-down hunter hits the ground (min s into the
// knockdown), a dodge press rolls straight out instead of lying there until 1.15 s;
// with no stick it rolls away from the monster. It costs a normal roll's stamina.
export const TECH = Object.freeze({ min: .3 });
// Hunter's guts (2026-12-20): once per life, a blow that would knock you out from 40% HP or more
// leaves you on 1 HP, knocked down, with a short freeze-frame. Venom and other chip damage do not
// count. Comes back when you get up from a faint. player.gu appears only once it has been used.
export const GUTS = Object.freeze({ need: .4, stop: .22 });
const PI = Math.PI, TAU = PI * 2;
const newPet = (id, pet) => ({ id, k: pet.kind, lv: pet.lv, x: null, z: null, yaw: 0, st: 'idle', t: 0, cd: 1, sk: 8, sk2: 30, n: 0, hc: 4, hit: 0 });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const turn = (a, b, max) => { const d = angDiff(b, a); return a + clamp(d, -max, max); };
const ease = (k) => k * k * (3 - 2 * k);
// Distance from (px,pz) to the segment a-b.
const segDist = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L)) : 0; return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
// Perfect dodge (2026-12-13): a hit that lands inside a roll's own i-frames
// opens a short counter span. Attack or heavy during it (cancelling the rest
// of the roll, or right after it) launches the weapon's heavy for free:
// greatsword a near-full charged slam, bow a full-charge shot, dual blades
// the whirlwind. Moves stay the existing 'heavy' wire move.
const ROLL_IFRAME = .38, JUST_SAFE = .6, JUST_WINDOW = 1, JUST_STAMINA = 20, JUST_SLOW = .45, COUNTER_FRAC = { gs: .8, bow: 1, db: 0, hm: 1, ln: 1 };
// Hammer knock-out: head damage per KO, as a share of max HP, and the growth of
// that threshold after each KO.
const KO_SHARE = .1, KO_GROW = 1.45, KO_TIME = 3.8;
// Hammer bat knock-back: slide speed (m/s, before the beast's scale), sideways share,
// decay rate, the full-power threshold, its knock-down time and per-beast cooldown.
const BAT = { v0: 10, v1: 16, side: .55, decay: 5, full: .95, down: 2.4, cd: 20, flinch: .55 };

// Monster attack timings: w=windup, a=active, r=recover; min/max = usable distance; ang = max |angle| to target.
export const MA = {
  ...BRAMBLE_MELEE,
  ...FROST_MOVES,
  ...EMBER_MOVES,
  bite: { w: .55, a: .22, r: .75, min: 0, max: 6.2, ang: 1.1, dmg: 20, melee: 1 },
  sweep: { w: .8, a: .55, r: .9, min: 0, max: 7.5, ang: 9, dmg: 24, melee: 1 },
  stomp: { w: .9, a: .15, r: .95, min: 0, max: 8, ang: 1.6, dmg: 30, heavy: 1, melee: 1 },
  charge: { w: 1.0, a: 1.25, r: 1.0, min: 9, max: 36, ang: 9, dmg: 32, heavy: 1 },
  leap: { w: .75, a: .7, r: 1.0, min: 8, max: 28, ang: 9, dmg: 34, heavy: 1 },
  spit: { w: .7, a: .2, r: .85, min: 8, max: 38, ang: 9, dmg: 18 },
  fireball: { w: .8, a: .95, r: .9, min: 9, max: 42, ang: 9, dmg: 28, heavy: 1 },
  breath: { w: 1.0, a: 1.7, r: 1.0, min: 0, max: 13, ang: 1.0, dmg: 9, melee: 1 },
  // Patterns of the five later monsters (2026-12-13); no older monster lists them, so
  // their timelines and replays are untouched. Zones (delayed bombs, venom pools,
  // expanding rings) live lazily in m.zones; air/under/guard/snare flags are lazy too.
  web: { w: .7, a: .3, r: .8, min: 5, max: 30, ang: 9, dmg: 10 },
  pool: { w: .8, a: .5, r: .9, min: 6, max: 30, ang: 9, dmg: 9 },
  hop: { w: .65, a: .6, r: .9, min: 5, max: 24, ang: 9, dmg: 28, heavy: 1 },
  gust: { w: .8, a: .5, r: .8, min: 0, max: 14, ang: 1.2, dmg: 16, heavy: 1 },
  skydive: { w: .9, a: 1.6, r: 1.5, min: 6, max: 36, ang: 9, dmg: 36, heavy: 1 },
  feathers: { w: .7, a: 1.1, r: .9, min: 7, max: 36, ang: 9, dmg: 14 },
  burrow: { w: 1.0, a: 2.6, r: 1.1, min: 0, max: 40, ang: 9, dmg: 34, heavy: 1 },
  quake: { w: .9, a: 1.4, r: .9, min: 4, max: 30, ang: 1.2, dmg: 26, heavy: 1 },
  shell: { w: .4, a: 2.6, r: .7, min: 0, max: 12, ang: 9, dmg: 26, heavy: 1 },
  mortar: { w: .8, a: 1.0, r: .9, min: 6, max: 36, ang: 9, dmg: 24, heavy: 1 },
  scuttle: { w: .5, a: 1.0, r: .8, min: 3, max: 20, ang: 9, dmg: 26, heavy: 1 },
  beam: { w: 1.0, a: 2.4, r: 1.0, min: 0, max: 30, ang: 9, dmg: 10 },
  rain: { w: .9, a: 1.2, r: .9, min: 0, max: 40, ang: 9, dmg: 22, heavy: 1 },
  nova: { w: .9, a: 1.2, r: 1.0, min: 0, max: 22, ang: 9, dmg: 24, heavy: 1 },
  // Chapter 5 (2026-12-13). Mire Toad: a tongue that drags a hit hunter to its mouth, a high
  // belly flop with a venom shock ring and paired bubbles that fold in at the marked prey.
  tongue: { w: .8, a: .5, r: 1.0, min: 4, max: 23, ang: 9, dmg: 18, heavy: 1 },
  flop: { w: .7, a: 1.0, r: 1.1, min: 5, max: 26, ang: 9, dmg: 34, heavy: 1 },
  bubbles: { w: .9, a: 1.0, r: .8, min: 0, max: 34, ang: 9, dmg: 16 },
  // Storm Pangolin: a curled-up roll that ricochets off the arena edge and re-aims each leg,
  // lightning called down on hunters (three strikes for anyone keeping their distance), and
  // a chain of lightning that jumps from one hunter to the next one standing near them.
  roll: { w: .9, a: 2.4, r: 1.0, min: 4, max: 34, ang: 9, dmg: 30, heavy: 1 },
  bolts: { w: 1.0, a: 1.6, r: .9, min: 0, max: 40, ang: 9, dmg: 24, heavy: 1 },
  chain: { w: 1.0, a: .35, r: 1.0, min: 0, max: 26, ang: 9, dmg: 22, heavy: 1 },
  // Frost Tusk: the trunk grabs a hunter in front and flings them far to the side, three
  // rearing stomps that each send a line of ice spikes racing toward the hunter, and a
  // blizzard that drags every hunter in toward the mammoth before it bursts.
  trunk: { w: 1.0, a: .5, r: 1.1, min: 0, max: 10, ang: 1.0, dmg: 26, heavy: 1 },
  stampede: { w: 1.1, a: 1.5, r: 1.0, min: 0, max: 24, ang: 9, dmg: 28, heavy: 1 },
  blizzard: { w: .9, a: 2.4, r: 1.1, min: 0, max: 30, ang: 9, dmg: 30, heavy: 1 },
  // Magma Hydra: three heads breathe fire in three directions while the body wheels round
  // (gaps between the jets to stand in), three long-range strikes one head after another
  // (each locks onto a hunter a moment before it lands), and rings of lava geysers bursting
  // outward, each ring's geysers where the last ring had gaps.
  fan: { w: 1.0, a: 2.4, r: 1.0, min: 0, max: 16, ang: 9, dmg: 14 },
  lunge: { w: .9, a: 1.2, r: 1.0, min: 0, max: 18, ang: 1.4, dmg: 30, heavy: 1 },
  geyser: { w: 1.0, a: 2.0, r: 1.1, min: 0, max: 26, ang: 9, dmg: 32, heavy: 1 },
  // Prism Colossus: a ring of crystal pillars round each hunter with one way out before the
  // inside bursts, a fist that flies out at a hunter and curves back to its arm, and its head
  // shards wheeling round it, swinging out wide and back in close.
  cage: { w: .9, a: 1.9, r: 1.0, min: 0, max: 30, ang: 9, dmg: 34, heavy: 1 },
  fist: { w: .8, a: 1.6, r: .9, min: 4, max: 26, ang: 1.0, dmg: 30, heavy: 1 },
  icebound: {w:1.25,a:2.13,r:1.43,min:5.8,max:17,ang:2.85,dmg:35,heavy:1,melee:1},
  starwheel: {w:1.68,a:1.76,r:1.64,min:2.2,max:15.8,ang:1.35,dmg:34,heavy:1,melee:1},
  jellypulse: { w:1.8, a:1.8, r:1.8, min:3.3, max:13, ang:3.2, dmg:32, heavy:1, melee:1 },
  polarity: { w: 2, a: 2.1, r: 1.9, min: 6.3, max: 15.8, ang: .29, dmg: 38, heavy: 1, melee: 1 },
  skyrail: { w: 2, a: 1.6, r: 2, min: 6.7, max: 15, ang: .31, dmg: 39, heavy: 1, melee: 1 },
  floodjaw: { w: 2, a: 1.1, r: 2, min: 4.6, max: 11.65, ang: .32, dmg: 41, heavy: 1, melee: 1 },
  sunshade: { w: 2, a: 1.1, r: 2, min: 4, max: 12.2, ang: .67, dmg: 39, heavy: 1, melee: 1 },
  undertow: { w: 1.9, a: 1.5, r: 2.1, min: 3.4, max: 11.8, ang: .61, dmg: 41, heavy: 1, melee: 1 },
  cloudgate: { w: 1.9, a: 1.55, r: 2.05, min: 2.6, max: 11.2, ang: .84, dmg: 39, heavy: 1 },
  skimmer: { w: 1.8, a: 1.24, r: 1.96, min: 1.5, max: 10.8, ang: 1.09, dmg: 37, heavy: 1 },
  diamond: { w: 2.25, a: .45, r: 2.3, min: 0, max: 10.6, ang: 3.15, dmg: 42, heavy: 1 },
  kilnwind: { w: 1.8, a: 1.91, r: 2.29, min: 0, max: 10.7, ang: .71, dmg: 34, heavy: 1 },
  vise: { w: 1.8, a: 1.91, r: 2.29, min: 0, max: 10.7, ang: .78, dmg: 34, heavy: 1 },
  petalturn: { w: 1.8, a: 1.95, r: 2.25, min: 0, max: 10.4, ang: 1.18, dmg: 35, heavy: 1 },
  hourglass: { w: 1.7, a: 2.1, r: 2.2, min: 0, max: 12, ang: .94, dmg: 34, heavy: 1 },
  nectar: { w: 1.6, a: 1.4, r: 2.6, min: 0, max: 13.4, ang: .85, dmg: 35, heavy: 1 },
  inkwash: { w: 1.7, a: 1.86, r: 2.24, min: 0, max: 14, ang: 1.16, dmg: 34, heavy: 1 },
  harrow: { w: 1.7, a: 1.54, r: 2.16, min: 0, max: 14, ang: 2, dmg: 35, heavy: 1 },
  bellows: { w: 1.7, a: 1.54, r: 2.16, min: 0, max: 11.5, ang: .4, dmg: 35, heavy: 1 },
  leafroll: { w: 1.7, a: 1.4, r: 2.3, min: 0, max: 11.5, ang: .42, dmg: 34, heavy: 1 },
  pistol: { w: 1.7, a: 1.4, r: 2.3, min: 0, max: 11, ang: .41, dmg: 32, heavy: 1 },
  calving: { w: 1.65, a: 1.55, r: 2.2, min: 0, max: 13, ang: .48, dmg: 31, heavy: 1 },
  spoor: { w: 1.65, a: 1.3, r: 2.45, min: 0, max: 10.5, ang: .48, dmg: 30, heavy: 1 },
  arpeggio: { w: 1.75, a: 1.15, r: 2.55, min: 0, max: 10, ang: .39, dmg: 30, heavy: 1 },
  caldera: { w: 1.75, a: 1.62, r: 2.08, min: 0, max: 10.5, ang: .52, dmg: 30, heavy: 1 },
  prism: { w: 1.75, a: 1.37, r: 2.33, min: 0, max: 9.3, ang: .49, dmg: 31, heavy: 1 },
  furrow: { w: 1.75, a: 1.65, r: 2.05, min: 0, max: 10.65, ang: .58, dmg: 30, heavy: 1 },
  spawnfoam: { w: 1.75, a: 1.4, r: 2.05, min: 0, max: 12, ang: .69, dmg: 29, heavy: 1 },
  resin: { w: 1.75, a: 1.4, r: 2.05, min: 0, max: 12, ang: .6, dmg: 29, heavy: 1 },
  eaves: { w: 1.75, a: 1.4, r: 2.05, min: 0, max: 11, ang: .76, dmg: 27, heavy: 1 },
  sundial: { w: 1.4, a: 1.8, r: 2, min: 0, max: 12, ang: .74, dmg: 27, heavy: 1 },
  press: { w: 1.4, a: 1.4, r: 2, min: 0, max: 12, ang: .74, dmg: 28, heavy: 1 },
  drum: { w: 1.4, a: 1.4, r: 2, min: 0, max: 12, ang: .74, dmg: 28, heavy: 1 },
  fork: { w: 1.4, a: 1.4, r: 2, min: 0, max: 16, ang: .67, dmg: 29, heavy: 1 },
  floe: { w: 1.4, a: 1.4, r: 2, min: 0, max: 16, ang: .61, dmg: 27, heavy: 1 },
  sonar: { w: 1.4, a: 1.4, r: 2, min: 0, max: 15, ang: .92, dmg: 26, heavy: 1 },
  breaker: { w: 1.4, a: 1.4, r: 2, min: 0, max: 17, ang: 1.16, dmg: 26, heavy: 1 },
  germinate: { w: 1.4, a: 1.35, r: 2.05, min: 0, max: 17, ang: 9, dmg: 25, heavy: 1 },
  crosswind: { w: 1.4, a: 1.35, r: 2.05, min: 0, max: 15, ang: .67, dmg: 30, heavy: 1, melee: 1 },
  helix: { w: 1.4, a: 1.5, r: 1.9, min: 0, max: 17, ang: .9, dmg: 30, heavy: 1, melee: 1 },
  plumage: { w: 1.4, a: 1.5, r: 1.9, min: 0, max: 18, ang: .84, dmg: 29, heavy: 1, melee: 1 },
  smelting: { w: 1.4, a: 1.5, r: 1.9, min: 0, max: 15, ang: 1.3, dmg: 25, heavy: 1, melee: 1 },
  trace: { w: 1.4, a: 1.6, r: 1.8, min: 0, max: 20, ang: 1.2, dmg: 23, heavy: 1 },
  shear: { w: 1.5, a: 1.2, r: 1.8, min: 0, max: 15, ang: .72, dmg: 23, heavy: 1 },
  chime: { w: 1.55, a: 1.45, r: 1.6, min: 0, max: 16, ang: 1, dmg: 23, heavy: 1 },
  refraction: { w: 1.6, a: 1.6, r: 1.4, min: 0, max: 17, ang: 1.25, dmg: 22, heavy: 1 },
  highwater: { w: 1.92, a: .32, r: 1.36, min: 0, max: 22, ang: 9, dmg: 24, heavy: 1 },
  twinpeck: { w: 1.35, a: .88, r: .97, min: 0, max: 6.4, ang: 1.35, dmg: 22 },
  eclipse: { w: 1.15, a: 1.85, r: .90, min: 0, max: 32, ang: 9, dmg: 25, heavy: 1 },
  shuttle: { w: .95, a: 1.35, r: .8, min: 3, max: 28, ang: 1.4, dmg: 21, heavy: 1 },
  orbit: { w: 1.0, a: 3.0, r: 1.0, min: 0, max: 16, ang: 9, dmg: 22, heavy: 1 },
  // The stag commits these attacks to the host's furrow in stag.js.
  roots: { w: .9, a: 1.4, r: .9, min: 0, max: 22, ang: 9, dmg: 20 },
  bloom: { w: 1.0, a: .5, r: 1.1, min: 0, max: 14, ang: 9, dmg: 24, heavy: 1 },
  // Sand-tail Scorpion: the sting stabs far forward over its head and leaves a venom puddle,
  // and the tail drills into the sand to open a whirlpool that drags hunters to its centre.
  sting: { w: .85, a: .3, r: .9, min: 0, max: 10, ang: .9, dmg: 30, heavy: 1 },
  whirl: { w: 1.0, a: .4, r: 1.0, min: 0, max: 26, ang: 9, dmg: 28, heavy: 1 },
  brood: { w: 1.2, a: .5, r: 1.2, min: 0, max: 24, ang: 9, dmg: 26, heavy: 1 },
  // Crystal Reaper (2026-12-17): both scythes slam down and crystal spikes run out along three
  // lines in a fan (five when enraged, one once the scythes are broken). Stand between lines.
  reap: { w: 1.05, a: .6, r: 1.0, min: 0, max: 18, ang: 1.2, dmg: 24, heavy: 1 },
  // Bramble (2026-12-17): a charge that sheds thorns along its path; they burst a moment later,
  // so chasing straight down its track is a mistake. Closer and slower than the plain charge.
  thorn: { w: 1.1, a: 1.05, r: 1.0, min: 6, max: 30, ang: 9, dmg: 26, heavy: 1 },
  // Mutant (2026-12-18): roars and freezes itself into an ice coat; the burst knocks back anyone close.
  iceHalo: { w: 1.26, a: .24, r: 1.2, min: 0, max: 19, ang: 9, dmg: 18 },
  icecoat: { w: 1.25, a: .5, r: .9, min: 0, max: 40, ang: 9, dmg: 18, heavy: 1 },
  stance: { w: .55, a: 2.6, r: .7, min: 0, max: 16, ang: 9, dmg: 30, heavy: 1 },
  // Maw (2026-12-18): sniffs, runs to a gathering spot and eats there (sim.js FORAGE). No contact damage.
  forage: { w: 1.1, a: 10, r: .6, min: 0, max: 99, ang: 9, dmg: 0 },
};
const TRACK = { bite: 1.6, sweep: 0, stomp: 1.2, charge: 4, leap: 3.5, spit: 4, fireball: 4, breath: 1.6,
  web: 4, pool: 4, hop: 3, gust: 2, skydive: 2.5, feathers: 3, burrow: 1, quake: 2.5, shell: 0, mortar: 2, scuttle: 2, beam: 1.5, rain: 0, nova: 0,
  tongue: 2.5, flop: 3, bubbles: 2, roll: 2, bolts: 0, chain: 2.5, trunk: 2.5, stampede: 3, blizzard: 0, fan: 0, lunge: 2.5, geyser: 0, cage: 0, fist: 2, orbit: 0, eclipse: 0, shuttle: 1.7, sting: 1.4, forage: 0, whirl: 0, brood: 0, roots: 2, bloom: 0, reap: 2, thorn: 3.5, icecoat: 0, stance: 0 };
const NEW_ATK = new Set(['forage', 'stance', 'brood', 'icecoat', 'thorn', 'reap', 'icebound', 'starwheel', 'jellypulse', 'polarity', 'skyrail', 'floodjaw', 'sunshade', 'undertow', 'cloudgate', 'skimmer', 'diamond', 'kilnwind', 'vise', 'petalturn', 'hourglass', 'nectar', 'inkwash', 'harrow', 'bellows', 'leafroll', 'pistol', 'calving', 'spoor', 'arpeggio', 'caldera', 'prism', 'furrow', 'spawnfoam', 'resin', 'eaves', 'sundial', 'press', 'drum', 'fork', 'floe', 'sonar', 'breaker', 'germinate', 'crosswind', 'helix', 'plumage', 'smelting', 'trace', 'shear', 'chime', 'refraction', 'highwater', 'twinpeck', 'sting', 'whirl', 'roots', 'bloom', 'web', 'pool', 'hop', 'gust', 'skydive', 'feathers', 'burrow', 'quake', 'shell', 'mortar', 'scuttle', 'beam', 'rain', 'nova', 'tongue', 'flop', 'bubbles', 'roll', 'bolts', 'chain', 'trunk', 'stampede', 'blizzard', 'fan', 'lunge', 'geyser', 'cage', 'fist', 'orbit', 'eclipse', 'shuttle']);
// Beam / sweep angle of the Source Lantern's light (radians from its start yaw).
export const BEAM_ARC = 1.05;
// Mire Toad: tongue reach (m, before phase 2's extra), its width, how far in front of the mouth
// a dragged hunter ends up, and the bubbles' drift (speed m/s, turn rad/s, life s).
export { TONGUE };
export const BUBBLE = { v: 6.5, turn: 1.3, life: 4.5, rad: .9 };
export { ROLL, BOLT, CHAIN };
export { TRUNK, STAMPEDE, BLIZZARD };
// Half-angle slightly over 22.5°: a hunter must actually switch gaps.
export const FORGE_ARC = .43;
export { FAN, LUNGE, GEYSER };
export { CAGE, FIST, ORBIT };
// Mossback: intervals are measured from the first stamped hoof.
export const ROOTS = { n: 7, gap: 2.4, step: .17, r: 1.35, hold: 1.6 };
export const BLOOM = { n: 8, broken: 6, R: 5.8, R2: 10.2, r: 2.0, gap2: .45 };
// Sand-tail Scorpion: the sting reaches `reach` m (`reach2` in phase 2, `broken` once the barb
// breaks) in a strip `w` m either side; an unbroken barb leaves a venom puddle of radius `pool`
// for `life` s that deals `tick` of the strike every .6 s. The whirlpool pulls hunters within
// `pr` m toward its centre at `pull` m/s for `d` s, then bursts within `r` m of the centre;
// in phase 2 a second one opens `gap2` s later (on another hunter, or clear of the first pull field).
// Crystal Reaper's reap: `lines` spike lines (`lines2` enraged, 1 with broken scythes) spread
// `spread` rad apart, `spikes` spikes `gap` m apart from `lead` m ahead, each `step` s after the last.
export const REAP = { lines: 3, lines2: 5, spread: .42, spikes: 5, gap: 2.6, lead: 2.2, r: 1.3, delay: .2, step: .09, slam: 2.6 };
// Bramble's thorn charge: runs at `v` m/s (`v2` enraged) and drops a thorn every `gap` m (`gap2`
// enraged, `gapHead` once the head is broken) behind its hips; each bursts `d` s later in radius `r`.
// Mutant's ice coat: while it lasts (dur s) the Mutant takes `cut` of the damage; the coat holds
// `hp` of its max health (counted before the cut). Break it and the Mutant topples for `down` s;
// otherwise it melts. It will not coat again for `cd` s from the roar. `burst`: knock-back radius.
// Warrok's own move (2026-12-20): a counter stance below 70% HP. Hit it anywhere but the head and it
// answers with a fire slam and a spreading ring; enough head damage breaks the guard and it topples;
// leave it alone and it is left open. Broken arms hold it shorter and lose the ring.
export const STANCE = { hp: .7, cd: 40, head: .025, headBroken: .0125, down: 3.4, open: 2.2, short: 1.6, slam: 5, delay: .3, ring: 16, rv: 15, ringDmg: .6 };
export const COAT = { hp: .07, cut: .5, dur: 24, cd: 42, down: 3.6, burst: 4.2 };
// Maw's forage (2026-12-18): once below `hp` of its health it may sniff the air and run (at `run`
// times its pace) to the nearest gathering spot, then eat there for `eat` s, healing `heal` of its
// max health. Hit its lowered head `heads` times while it eats (or deal `cut` of its max health)
// and it chokes and topples for `down` s. Eaten in full, the spot is gone for the hunters too
// (solo). It gives up a run that takes longer than `give` s. Only on live hunting grounds (which
// have gathering spots); not again for `cd` s after it starts.
// Exhaustion (round 2026-12-21): when a rage runs out on a live hunting ground the beast is
// spent for EXHAUST.dur s. It first stands panting for EXHAUST.pant s (if it is free), then
// moves at EXHAUST.spd of its speed and waits EXHAUST.think s longer between attacks.
// A new rage wakes it up at once. Host/solo sim only; guests just see the slower beast.
export const EXHAUST = { dur: 14, pant: 2.2, spd: .62, think: 1.1 };
export const FORAGE = { hp: .8, cd: 70, run: 1.45, give: 6, near: 1.3, eat: 4.5, heal: .025, heads: 3, cut: .045, down: 3.4, ring: 2.2 };
export const THORN = { v: 19, v2: 21, gap: 2.4, gap2: 1.7, gapHead: 3.6, r: 1.35, d: .55, len: 22, dmg: .6 };
export const STING = { reach: 8.5, reach2: 10, broken: 6, w: 1.1, pool: 2.6, life: 4.5, tick: .25 };
export const WHIRL = { pr: 5.5, pull: 3.2, d: 1.6, r: 2.4, gap2: .6, side: 7 };
// Cannon Scarab's brood volley (2026-12-19): eggs lobbed from the rear cannon onto the hunters,
// bursting one after another; a back blast behind it as it fires. Tail break: one egg fewer and
// no back blast. Head break: every fuse burns .45 s longer.
export const BROOD = { n: 3, n2: 5, aim: 2, near: 3, spread: 3.5, r: 2.6, d: 1.5, gap: .3, slow: .45, back: 5, ang: .75, blast: .7 };
// Directional hits (2026-12-13). Every hit circle has a height band (fractions
// of dims.h, before scale; bipeds stand 2h tall) and every swing reaches a band
// of heights. Where the hunter aims picks the column, the swing picks the height:
// overheads and rising thrusts reach heads, sweeps and spins take legs and bellies.
// The lighthouse adds height to the silhouette, not to melee targets.
const REEF_BAND = { head:[.15,.85], body:[.14,1.03], arms:[.06,.69], legs:[0,.43], tail:[.1,.5] };
// Low slung jaws and wrists: the sail, not the head, accounts for most of the height.
export const MAW_INNER = .59;
const ORE_BAND={head:[.32,1.87],body:[.28,1.86],arms:[.69,1.63],legs:[.01,.69],tail:[.17,.71]};

// Fly above the centre lane. Contact stays under the two extended wrists;
// the separate landing stamp is fixed before the first warning frame.
export const GLIDE=Object.freeze({span:5.08, gap:1.42, wide:2.91, depth:.91, radius:3.36, land:1.4});
const GLIDE_BAND={head:[.31,1.58],body:[.2,1.01],arms:[.17,.64],legs:[.01,.48],tail:[.34,1.97]};

// The two advancing banks share an axis. Only the leading water is live.
// Keep the same arc for broken tails: never redirect an existing wave.
export const POND = Object.freeze({ mid:7.6, half:4.34, cut:2.43, lip:.65, snap:.92 });
export function pondFront(x,sign,open) {
  return POND.mid+sign*open*(4.19-.126*x*x);
}
const POND_BAND = { head:[.25,1.54], body:[.22,1.51], arms:[.61,1.54], legs:[.01,.59], tail:[.41,1.04] };

// Clockwise from forward. Two empty intervals are real cover, not a dodge check.
export const ASH = Object.freeze({near:2.6, mid:.215, side:.506, edge:.897, far:12.2, cut:7.1});
const ASH_BAND = { head:[.49,1.46], body:[.21,1.13], arms:[.44,2.01], legs:[.01,.49], tail:[.38,1.19] };
const EEL_BAND = { head:[.39,1.84], body:[.21,1.57], arms:[.61,1.62], legs:[.01,.55], tail:[.56,1.63] };
const YAK_BAND = { head:[.49,1.61], body:[.41,1.84], arms:[.72,1.94], legs:[.01,.65], tail:[.31,1.19] };
const REED_BAND = { head:[.45,1.55], body:[.47,1.48], arms:[.57,1.83], legs:[.01,.68], tail:[.54,1.41] };
const SILK_BAND = { head:[.43,1.32], body:[.52,1.69], arms:[.49,1.2], legs:[.01,.595], tail:[.58,1.54] };
const PELICAN_BAND = { head:[.58,1.5], body:[.34,1.14], arms:[.33,1.12], legs:[.01,.48], tail:[.56,1.17] };
const STAG_BAND = { head:[.41,2.17], body:[.28,1.59], arms:[.38,2.34], legs:[.01,1.07], tail:[.58,1.53] };
// Local bounds [left,right,near,far]. Removed teeth never widen another hit.
const VISE_TEETH = [[-7.2,1.22,1.6,4.7],[-1.22,7.2,4.7,7.8],[-7.2,1.22,7.8,10.9]];
const VISE_JETS = [[-7.2,-1.5,-7.5,10.9],[1.5,7.2,-7.5,10.9]];
const CORAL_BAND = { head:[.39,2.09], body:[.17,1.06], arms:[.48,1.62], legs:[.01,.54], tail:[.49,2.08] };
// The second tide floods only the channels between the three petals.
// Leave a small margin along the spent rim; a break never adds damage.
export function coralRim(angle) { return 6.28 + 4.12 * Math.cos(3*angle); }
const SALT_BAND = { head:[.42,2.13], body:[.36,1.85], arms:[.51,1.48], legs:[.01,.81], tail:[.17,1.19] };
const BUD_BAND = { head:[.36,2.35], body:[.21,1.74], arms:[.64,1.72], legs:[.01,.77], tail:[.14,1.46] };
const INK_BAND = { head:[.17,1.04], body:[.22,1.63], arms:[.51,1.89], legs:[.01,.53], tail:[.49,1.98] };
const QUILL_BAND = { head:[.17,1.14], body:[.18,1.98], arms:[.62,1.82], legs:[.01,.63], tail:[.14,1.03] };
const NEWT_BAND = { head:[.24,1.25], body:[.1,1.12], arms:[.59,1.95], legs:[.01,.68], tail:[.2,1.33] };
const WEEVIL_BAND = { head:[.46,1.78], body:[.31,1.23], arms:[.18,1.25], legs:[.01,.64], tail:[.31,.94] };
const SHRIMP_BAND = { head:[.63,1.86], body:[.34,1.54], arms:[.18,1.68], legs:[.01,.72], tail:[.16,1.15] };
const PENGUIN_BAND = { head:[.37,1.74], body:[.18,1.29], arms:[.19,1.28], legs:[.01,.49], tail:[.18,.88] };
const FENNEC_BAND = { head:[.34,1.92], body:[.25,1.27], arms:[.06,.83], legs:[.01,.79], tail:[.34,1.45] };
const LOOM_BAND = { head:[.32,1.83], body:[.14,1.47], arms:[.23,1.69], legs:[.04,.8], tail:[0,.8] };
const SLAG_BAND = { head:[.17,1.34], body:[.17,1.94], arms:[.22,1.22], legs:[0,.91], tail:[.13,1.22] };
const VEIL_BAND = { head:[.27,1.89], body:[.19,1.37], arms:[0,1.18], legs:[0,.74], tail:[.19,1.31] };
const MOLE_BAND = { head:[.12,1.66], body:[.12,1.63], arms:[0,.95], legs:[0,.59], tail:[.08,1.08] };
const GOBY_BAND = { head:[.18,1.41], body:[.14,1.36], arms:[0,.55], legs:[0,.56], tail:[.09,1.15] };
const EATER_BAND = { head:[.24,1.6], body:[.37,1.46], arms:[0,1.14], legs:[0,.81], tail:[.14,1.78] };
const OWL_BAND = { head:[.49,2.08], body:[.28,1.23], arms:[.27,1.94], legs:[0,.64], tail:[.18,1.04] };
const SUN_BAND = { head:[.49,2], body:[.03,1.22], arms:[.44,1.92], legs:[0,.62], tail:[.11,1.12] };
const PRESS_BAND = { head:[.46,1.32], body:[.12,1.2], arms:[.02,.97], legs:[0,.76], tail:[.15,1.56] };
const DRUM_BAND = { head:[.74,1.83], body:[.39,1.6], arms:[.04,1.35], legs:[0,.76], tail:[.34,1.39] };
const CAIMAN_BAND = { head:[.25,1.08], body:[.21,1.22], arms:[.05,.64], legs:[0,.64], tail:[.18,.92] };
const PART_BAND = {
  quad: { head: [.55, 1.45], body: [.45, 1.55], legs: [0, .75], tail: [.25, 1.15], arms: [.3, 1.3] },
  biped: { head: [1.55, 2.1], body: [.95, 1.75], arms: [.85, 1.8], legs: [0, 1.05], tail: [.2, 1.1] },
};
export const SWING_BAND = { v: [0, 4.5], up: [0, 4.2], h: [.5, 2.3], h2: [.5, 2.3], spin: [.3, 2.2], other: [.4, 2.8], thrust: [.9, 2.4], thrust2: [.9, 2.4], thrustHi: [1.5, 4.8], dash: [.7, 2.5], heavy: [0, 4.4] };
const SWING_ANY = [.3, 3.0];
// A downed monster lies low; a flinch bends it down a little.
const POSE_LOW = { topple: .45, flinch: .85 };
// Arrows: muzzle height, speed and spread (radians) by draw.
// Camera pitch range mapped top-to-bottom of the monster, and how much height counts against bearing.
export const AIM_PITCH = [.08, .7, .9];
export const ARROW = { y: 1.45, speed: 70, spread: .065, full: .02, counter: .01 };

// Recovery footwork. Only the world chooses a lane, and only between attacks.
const orbiters = new Set('legacy_frost gale weaver stag scorp moth crane bell orchid rime jade chord sickle veil fennec weevil quill chameleon lacquer darter glider looper'.split(' '));
const skirmishers = new Set('lantern ray opal lotus scarab cobra owl goby loom shrimp sepia dancer pelican eel'.split(' '));
const chargers = new Set('bramble mammoth atlas forge ram walrus mandrill slag camel yak basin rhino'.split(' '));

export class Sim {
  constructor(quest, save, seed = 1, network = null) {
    // Opt-in only: solo snapshots and execution remain byte-identical to R3.
    if (network) this.network = { ...network };
    this.q = { ...quest }; this.applyRules();
    const d = this.def, aplus = armorPlus(save), charm = charmOfSave(save), meal = mealOfSave(save), maxHp = 100 + ARMOR[save.armor - 1].hp + aplus * PLUS.hp + charmHp(charm) + mealHp(meal);
    const player = { x: 0, z: -30, yaw: 0, hp: maxHp, maxHp, st: 100, stDelay: 0, state: 'idle', t: 0, inv: 0, walk: 0, moving: 0, potions: POTIONS, cur: null, hits: 0, combo: 0, mv: 1, kbx: 0, kbz: 0, clv: 0, healLeft: 0, spin: 0 };
    Object.assign(player, { id: 'p1', weapon: save.weapon, tier: save.w[save.weapon], armor: save.armor, lock: true, input: neutralInput(), buffer: {}, lastDamageTick: -100000, contribution: 0 });
    // Weapon element (tree, 2026-12-13): only stored when the hunter carries one, so iron
    // hunts keep their snapshots byte-identical.
    { const elem = elemOfSave(save); if (elem !== 'none') player.elem = elem; }
    // Plus upgrades (2026-12-14): stored only when present, like the element.
    { const wp = weaponPlus(save); if (wp) player.plus = wp; if (aplus) player.aplus = aplus; }
    // Element resistance (2026-12-25): this monster's cut, stored only when the armor has some.
    { const cut = resistCut(save, this.q.mon); if (cut) player.rcut = cut; }
    // Hunt charm (2026-12-16): stored only when one is worn, like the element.
    if (charm) player.charm = charm;
    // Pre-hunt meal (2026-12-17): stored only when one was eaten, like the charm.
    if (meal) player.meal = meal;
    // Shock trap (2026-12-18): one carried trap, stored only when bought, like the meal.
    if (trapOfSave(save)) player.trap = 1;
    // Flash orbs (2026-12-18): up to two, stored only when bought.
    if (flashOfSave(save)) player.flash = flashOfSave(save);
    // Weakness oil (2026-12-20): up to two flasks, stored only when bought.
    if (oilOfSave(save)) player.oil = oilOfSave(save);
    // Barrel bombs (2026-12-21): up to two, stored only when bought.
    if (bombOfSave(save)) player.bomb = bombOfSave(save);
    // Capture tranquilliser (2026-12-21): one dose, stored only when bought.
    if (tranqOfSave(save)) player.tranq = 1;
    // Mega potions (2026-12-23): up to two, stored only when bought; they share the potion button.
    if (megaOfSave(save)) player.mega = megaOfSave(save);
    if(player.weapon==='ln'){player.shellAmmo=shellCapacity(player);player.shellReloadAt=0;}
    this.players = [player]; this.activeId = player.id;
    // Hunting companion (2026-12-15), only when the save brings one, so pet-less hunts keep
    // their snapshots byte-identical. A co-op owner keeps just its own pet's support state
    // (healing field, revive); the world moves every pet and lands their blows.
    { const pet = petOf(save); if (pet) {
      if (this.network?.role === 'owner') this.petOwn = { k: pet.kind, lv: pet.lv, hc: 4 };
      else this.pets = [newPet(player.id, pet)];
    } }
    const mhp = Math.round(d.hp * this.hr.hp);
    const brkParts = { head: 0, legs: 0 };
    if (d.brk.tail != null) brkParts.tail = 0;
    if (d.brk.arms != null) brkParts.arms = 0;
    const broke = { head: false };
    if (brkParts.tail != null) broke.tail = false;
    if (brkParts.arms != null) broke.arms = false;
    this.m = { x: 0, z: 12, y: 0, yaw: PI, spin: 0, hp: mhp, maxHp: mhp, state: 'idle', t: 0, dur: 0, atk: null, ak: null, last: '', think: 1, enr: false, enrT: 0, enrStage: 0, rageQ: false, walk: 0, moving: 0, stag: 0, brk: brkParts, broke, legTh: (d.brk.legs ?? 0) * this.hr.hp, flag: 0, hitP: false, fired: 0, tick: 0, fx: 0, fz: 0, tx: 0, tz: 0, roared: false };

    // Elite hunts: which beast may break in half-way (intruder.js). A co-op owner learns it from the host.
    if (this.network?.role !== 'owner') { const k = pickIntruder(this.q, d.biome, seed); if (k) this.m.ivk = k; }

    if (this.network?.role === 'world') {
      const count = this.network.partySize ?? 1;
      if (!Number.isInteger(count) || count < 1 || count > 4) throw new Error('Party size must be 1..4');
      const scale = COOP_HP_SCALE[count-1];
      this.m.hp = this.m.maxHp = Math.round(this.m.maxHp*scale); this.m.legTh *= scale;
    }
    this.rng = seed >>> 0; this.tick = 0; this.nextEntity = 1; this.events = [];
    this.time = 0; this.carts = 0; this.over = false; this.win = false; this.endT = 0; this.ended = false;
    this.stop = 0; this.slow = 0; this.clock = 0; this.dmgDealt = 0; this.projs = []; this.arrows = []; this.cachedResult = null;
  }
  // Monster definition and rate scales for this hunt. q.size (default 1) is the
  // hunt's own monster size: hit circles, reach and HP/damage follow it.
  applyRules() {
    const q = this.q, base = MONSTERS[q.mon], hr = q.scale || (q.hr ? HR : { hp: 1, dmg: 1, spd: 1 }), r = sizeRules(q.size);
    // Hunting-ground radius: live quests carry it (data.js HUNT_ARENA), older records keep R_ARENA.
    this.R = Number.isFinite(q.arena) && q.arena >= R_ARENA ? q.arena : R_ARENA;
    this.def = r.size === 1 ? base : { ...base, scale: base.scale * r.size };
    this.hr = r.size === 1 ? hr : { ...hr, hp: hr.hp * r.hp, dmg: hr.dmg * r.dmg };
  }
  get p() { return this.players.find(p => p.id === this.activeId); }
  get wt() { return this.p.weapon; }
  get W() { return WTYPES[this.wt]; }
  get atk() { return plusAtk(this.p.tier, this.p.plus); }
  get arm() { const a = ARMOR[this.p.armor - 1]; return this.p.aplus ? { ...a, def: a.def + PLUS.def * this.p.aplus } : a; }
  get lock() { return this.p.lock; }
  set lock(value) { this.p.lock = value; }
  addPlayer(id, save) {
    if (this.players.some(p => p.id === id)) throw new Error('Duplicate player id');
    const sim = new Sim(this.q, save, this.rng), other = sim.players[0]; other.id = id;
    this.players.push(other);
    if (sim.pets) (this.pets ||= []).push({ ...sim.pets[0], id });
    return other;
  }
  random() { this.rng = (Math.imul(this.rng, 1664525) + 1013904223) >>> 0; return this.rng / 4294967296; }
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  // Special collision sounds already have their own material (shell recoil,
  // blade face, cannon and shield). Do not layer an ordinary impact on those.
  contactSound(mv,part,move,shell){
    const p=this.p;
    const special=shell && shell.kind!=='pierce' ||
      (move==='powerCounter' && (p.weapon==='gs'||p.weapon==='ln')) ||
      (p.weapon==='ln' && (move==='counter'||p.cur?.shell||p.cur?.bash));
    this.sound(mv>1.4?'hitBig':'hit',special?undefined:part);
  }
  sound(name, part) {
    this.emit('sound', { name });
    // Local mixing hint only. Never serialize this into replay or network events.
    if (part) Object.defineProperty(this.events.at(-1),'part',{value:part});
  }
  toast(key, kind) { this.emit('toast', { key, kind }); }
  burst(...args) { this.emit('burst', { args }); }
  jet(...args) { this.emit('jet', { args }); }
  take(action) { const n = this.p.buffer[action]; if (n > 0) { this.p.buffer[action] = 0; return true; } return false; }
  // Pause/lifecycle boundary: an explicit authoritative mutation, included in snapshots.
  clearInputs() {
    for (const p of this.players) { p.input = neutralInput(); p.buffer = {}; delete p.bPending; delete p.guardArm; delete p.heavyPressAt; delete p.heavyReleasedAfter; delete p.guardRelease; delete p.comboNext; delete p.comboGrace; delete p.comboWeapon; delete p.rollShot; }
  }
  // Drain once per step; events are transient presentation output, not replay state.
  drainEvents() { const events = this.events; this.events = []; return events; }
  step(inputs = {}) {
    this.tick++; this.clock += FIXED_DT;
    for (const p of this.players) {
      if (this.network && (this.network.role === 'world' || p.id !== this.network.localId)) continue;
      this.activeId = p.id;
      for (const k in p.buffer) p.buffer[k] = Math.max(0, p.buffer[k] - 1);
      p.input = { ...neutralInput(), ...inputs[p.id] };
      p.input.moveX = Math.round(clamp(p.input.moveX, -127, 127)); p.input.moveZ = Math.round(clamp(p.input.moveZ, -127, 127));
      // Preserve platform edge age. Remaining lifetime is measured in fixed ticks
      // (fractional at the boundary), never a second fresh 16-tick lifetime.
      for (const [edge, action] of [['light','attack'],['heavy','heavy'],['dodge','roll'],['potion','potion']]) if (p.input[edge]) {
        const age = Math.max(0, p.input.edgeAgeMs?.[edge] || 0);
        p.buffer[action] = Math.max(0, (260 - age) / (FIXED_DT * 1000));
      }
      if(p.weapon==='gs'||p.weapon==='kt'){
        // Buffer wait is not part of the physical hold duration. Remember an
        // early release until the normal 70% link threshold consumes the edge.
        if(p.input.heavy && !p.comboNext){p.heavyPressAt=this.clock-Math.max(0,p.input.edgeAgeMs?.heavy||0)/1000;delete p.heavyReleasedAfter;}
        if(p.heavyPressAt!==undefined && !p.input.heavyHeld && p.heavyReleasedAfter===undefined) p.heavyReleasedAfter=Number.isFinite(p.input.heavyHoldMs) ? Math.max(0,p.input.heavyHoldMs)/1000 : Math.max(0,this.clock-p.heavyPressAt);
        if(!p.buffer.heavy && !p.bPending && !p.comboNext){delete p.heavyPressAt;delete p.heavyReleasedAfter;}
      }
      if (p.input.lock) this.toggleLock();
      if (p.input.spirit) this.releaseSpirit();
      if (p.input.trap) this.placeTrap();
      if (p.input.flash) this.throwFlash();
      if (p.input.oil) this.coatOil();
      if (p.input.bomb) this.placeBomb();
      if (p.oilT !== undefined) { if (p.oilT <= this.clock) { delete p.oilT; delete p.oilE; this.toast('oil_off', ''); } else if (this.tick % 20 === 0) this.burst(p.oilE, p.x, 1.1, p.z, 2, 1.4, .4, 1); }
      if (p.spT !== undefined) { if (!spiritOn(p, this.clock)) delete p.spT; else if (this.tick % SPIRIT.pulse === 0) this.burst('counter', p.x, 1, p.z, 3, 1.6, .45, 2); }
    }
    let dt = FIXED_DT;
    if (this.network?.role === 'world') { this.stop = 0; this.slow = 0; }
    else if (this.stop > 0) { this.stop -= FIXED_DT; dt = 0; }
    else if (this.slow > 0) { this.slow -= FIXED_DT; dt *= .28; }
    if (dt > 0) {
      if (!this.over && this.network?.role !== 'owner') { this.time += dt; if (this.time >= TIME_LIMIT) { this.toast('timeout','bad'); this.finish(false,2); } }
      for (const p of this.players) {
        if (this.network && (this.network.role === 'world' || p.id !== this.network.localId)) continue;
        this.activeId = p.id; this.updPlayer(dt);
      }
      if (this.pets && this.network?.role !== 'owner') this.updPets(dt);
      if (this.petOwn && this.network?.role === 'owner') { const lp = this.players.find(h => h.id === this.network.localId); if (lp) this.petHeal(lp, this.petOwn, dt); }
      if (this.network?.role !== 'owner') { this.updMon(dt); this.updProjs(dt); }
    }
    // Local hitstop never pauses the network monster timeline. The host does not
    // run on the attacker's presentation clock. Solo keeps its original path.
    if (this.network?.role === 'owner') { this.updMon(FIXED_DT); this.updProjs(FIXED_DT); }
    if (this.over && !this.ended) { this.endT -= FIXED_DT; if (this.endT <= 0) { this.ended = true; this.emit('result', { result: this.result() }); } }
    return this.events;
  }
  // JSON copy includes PRNG, input buffers, ownership and pending result timing.
  // Restore at a tick boundary; previously delivered effects are not re-emitted.
  snapshot() {
    const out = {};
    for (const key of ['q','players','activeId','m','rng','tick','nextEntity','time','carts','over','win','endT','ended','stop','slow','clock','dmgDealt','projs','arrows','cachedResult','pets','petOwn']) out[key] = this[key];
    if (this.network) out.network = this.network;
    if (this.pd) out.pd = this.pd;
    if (this.bd) out.bd = this.bd;
    if (this.tr) out.tr = this.tr;
    if (this.fb) out.fb = this.fb;
    if (this.fl) out.fl = this.fl;
    if (this.bl) out.bl = this.bl;
    if (this.ms) out.ms = this.ms;
    if (this.mp) out.mp = this.mp;
    return JSON.parse(JSON.stringify(out));
  }
  restore(snapshot) {
    if (!Object.hasOwn(snapshot,'network')) delete this.network;
    if (!Object.hasOwn(snapshot,'pd')) delete this.pd;
    if (!Object.hasOwn(snapshot,'bd')) delete this.bd;
    if (!Object.hasOwn(snapshot,'tr')) delete this.tr;
    if (!Object.hasOwn(snapshot,'fb')) delete this.fb;
    if (!Object.hasOwn(snapshot,'fl')) delete this.fl;
    if (!Object.hasOwn(snapshot,'bl')) delete this.bl;
    if (!Object.hasOwn(snapshot,'ms')) delete this.ms;
    if (!Object.hasOwn(snapshot,'mp')) delete this.mp;
    Object.assign(this, JSON.parse(JSON.stringify(snapshot))); this.applyRules(); this.events = [];
    // The queue is owner-local snapshot state, never a count or a second input
    // lifetime. Reject malformed/stale fields instead of replaying a command.
    for (const p of this.players) {
      if(p.weapon==='ln'){const cap=shellCapacity(p);p.shellAmmo=Number.isInteger(p.shellAmmo)?Math.max(0,Math.min(cap,p.shellAmmo)):cap;p.shellReloadAt=Number.isFinite(p.shellReloadAt)&&p.shellReloadAt>0?p.shellReloadAt:p.shellAmmo<cap?this.clock+3:0;}
      if(p.state!=='roll')delete p.rollShot;
      const W=WTYPES[p.weapon], normal=Number.isInteger(p.combo)&&p.combo>=0&&(W?.light[p.combo]||W?.combo?.moves[p.combo]);
      if(this.over || p.comboWeapon!==p.weapon || !normal || !['atk','idle'].includes(p.state) ||
        p.state==='atk'&&(!p.cur||['dur','h0','h1','mv','multi','shot'].some(k=>p.cur[k]!==normal[k])) ||
        p.state==='idle'&&p.comboGrace===undefined ||
        p.comboNext!==undefined&&!(p.comboNext===true || p.comboNext && [0,1].includes(p.comboNext.button)) || p.comboNext&&p.state!=='atk' ||
        p.comboGrace!==undefined&&(!Number.isFinite(p.comboGrace)||p.comboGrace<=0||p.comboGrace>.15||p.state!=='idle')) {
        delete p.comboNext;delete p.comboGrace;delete p.comboWeapon;
      }
    }
    return this;
  }
  // ---------- geometry helpers ----------
  mYaw() { return this.m.yaw + this.m.spin; }
  mPt(lx, lz) { const m = this.m, s = this.def.scale, y = this.mYaw(), c = Math.cos(y), n = Math.sin(y); return [m.x + (lx * c + lz * n) * s, m.z + (-lx * n + lz * c) * s]; }
  mParts() {
    const d = this.def.dims, s = this.def.scale, out = [];
    // The foot skirt stays planted while the shell, head and hooks swivel.
    const coil = this.m.ak === 'helix' ? this.opalSweep() : null;
    // Follow the hinge in the same authored seconds as the press clip.
    let lift=0, spread=0, close=0;
    if(this.m.ak==='press' && this.m.furnace){
      const m=this.m,rate=(m.furnace.rage?.85:1)*(this.q.elite?ELITE.pace:1);
      const t=m.t-m.atk.w*rate;
      const u=t<0?m.t/rate:1.4+Math.min(t,1.4)+Math.max(0,t-1.4)/rate;
      const pulse=(c,l,r)=>ease(clamp(1-(u<c?(c-u)/l:(u-c)/r),0,1));
      lift=pulse(1.11,.62,.27);
      if(!m.broke.arms){
        spread=pulse(1.98,.47,.47);
        close=pulse(2.58,.55,.54);
      }
    }
    // Match the crown and the two pleats to the serpent's bow, even
    // when enrage shortens only the wind-up and recovery.
    let crown=0,hood=0,fold=0,neck=0,pleat=0,leanX=0,rattle=0,coilDrop=0;
    if(this.q.mon==='cobra'){
      const m=this.m,f=m.cobraPlan;
      if(f){
        const t=m.t-f.wind;
        const pulse=(at,before,after)=>ease(clamp(1-Math.abs(t-at)/(t<at?before:after),0,1));
        if(f.sweep && !m.broke.arms){
          const open=clamp(Math.min(1+t/.95,1+(f.delay-t)/.8),0,1);
          const ray=f.side*open*(1-2*clamp(t/f.delay,0,1));
          neck=1.77*ray;crown=-.92*ray*ray;pleat=-1.03*ray;hood=.23*open;
        }else if(f.rear){
          rattle=.94*pulse(-.43,.42,.38)-.75*pulse(0,.24,.3);
        }else if(f.hood){
          const sway=f.side*(.62*pulse(0,.26,.29)-.49*pulse(-.43,.43,.43));
          leanX=sway;neck=1.8*sway;
        }else if(!f.sweep){
          const dash=m.ak==='charge',load=pulse(-.47,.51,.31);
          const snap=dash?clamp(1+t/.32,0,1)*clamp(1+(f.delay-t)/.37,0,1):
            pulse(.02,.36,m.ak==='bite'?.79:1.36);
          crown=(dash?.85:1.86)*snap-1.02*load;
          hood=(dash?.72:1.85)*snap-.8*load;fold=.32*load;
        }
      }else if(m.state==='topple'){
        coilDrop=ease(clamp(Math.min(m.t/.38,(m.dur-m.t-.43)/.47),0,1));
        // The right pleat stays under the neck until the coil pushes upright.
        const tuck=ease(clamp(1-Math.abs(m.t-.24)/.15,0,1));
        const rise=ease(clamp(1-Math.abs(m.dur-m.t-.44)/.4,0,1));
        neck=.51*coilDrop-.86*tuck;crown=2*coilDrop-.46*tuck;
        hood=1.59*coilDrop-1.02*tuck-.76*rise;
        pleat=-.39*rise;
        leanX=-1.05*coilDrop-.59*rise;fold=.84*coilDrop+.62*rise;
      }
    }
    if(this.m.ak==='sundial' && this.m.sun){
      const m=this.m,rate=(m.sun.rage?.85:1)*(this.q.elite?ELITE.pace:1);
      const t=m.t-m.atk.w*rate;
      const u=t<0?m.t/rate:1.4+Math.min(t,1.8)+Math.max(0,t-1.8)/rate;
      const pulse=(c,l,r)=>ease(clamp(1-(u<c?(c-u)/l:(u-c)/r),0,1));
      const dip=pulse(.48,.45,.51),rise=pulse(1.12,.65,.29),strike=pulse(1.42,.24,.48);
      const flare=m.broke.arms?0:pulse(2.22,.64,.56),rest=pulse(3.67,.55,1.47);
      crown=1.12*dip-.62*rise+1.83*strike-.37*flare+1.17*rest;
      hood=.38*dip+1.2*strike+.29*flare+.45*rest;
      fold=.48*dip-.12*flare;
    }
    // Follow the raised wrists, then the owl's bow during recovery.
    let brow=0,reach=0,liftWing=0,look=0,wingSide=0;
    if(this.q.mon==='owl'){
      const m=this.m,f=m.owlPlan;
      if(f){
        const t=m.t-f.wind;
        const pulse=(at,l,r)=>ease(clamp(1-Math.abs(t-at)/(t<at?l:r),0,1));
        if(f.close && !m.broke.arms){
          const open=clamp(Math.min(1+t/1.1,1+(f.delay-t)/1.15),0,1);
          const fold=clamp(t*60/74,0,1);
          liftWing=open*(3.04+1.19*fold);
          reach=.52*open-1.48*fold*open**3;
          brow=(-.4+1.1*fold)*open;
        }else if(f.wing || f.rear){
          look=f.side*(f.wing?.98*pulse(0,.31,.33):1.1*pulse(-.4,.4,.41));
          if(f.rear)brow=-.52*pulse(-.4,.4,.4);
          if(f.wing){wingSide=f.side;liftWing=1.26*pulse(0,.3,.32)}
        }else if(m.ak==='charge'){
          const u=t<0?.34*m.t/f.wind:t<f.delay?.34+.32*t/f.delay:.66+.34*(t-f.delay)/f.rest;
          const fly=ease(clamp(Math.min((u-.197)/.142,(.896-u)/.24),0,1));
          liftWing=fly*(2.27+1.07*Math.sin(u*10*PI));
          brow=.87*fly;reach=.5*fly;
        }else if(!f.close){
          const slam=m.ak==='stomp',wind=pulse(-.42,.55,.36);
          const hit=pulse(.04,.39,slam?1.32:.81);
          brow=(slam?1.39:1.08)*hit-.88*wind;
          liftWing=(slam?2.27:.44)*hit+.24*wind;reach=.6*hit;
        }
      }else if(m.state==='topple'){
        const flat=ease(clamp(Math.min(m.t/.42,(m.dur-m.t-.37)/.48),0,1));
        brow=1.14*flat;liftWing=1.04*flat+.72*ease(clamp(1-Math.abs(m.dur-m.t-.46)/.33,0,1));
      }
    }
    if(this.m.ak==='eaves' && this.m.drift){
      const m=this.m,rate=(m.drift.rage?.85:1)*(this.q.elite?ELITE.pace:1);
      const t=m.t-m.atk.w*rate;
      const u=t<0?m.t/rate:1.75+Math.min(t,1.4)+Math.max(0,t-1.4)/rate;
      const pulse=(c,l,r)=>ease(clamp(1-(u<c?(c-u)/l:(u-c)/r),0,1));
      const load=pulse(.55,.51,.59),raise=pulse(1.33,.77,.42),gust=pulse(1.8,.31,.68);
      const fan=pulse(2.55,.71,.3),fall=pulse(2.9,.25,.66),low=pulse(3.6,.65,1.54);
      brow=.28*load-.61*raise+.69*gust-.28*fan+.77*fall+.79*low;
      reach=-.44*load+.43*raise+.49*gust+.55*fan;
      liftWing=-.21*load+1.82*raise+1.42*gust+1.28*fan+.24*fall+.11*low;
    }
    // Match the brush's counter-swing and the nose at both contacts.
    let brush=0, muzzle=0, paw=0,grip=0,draw=0,claw=0;
    if(this.q.mon==='eater'){
      const m=this.m,f=m.eaterPlan;
      if(f){
        const t=m.t-f.wind,beat=(v,w)=>Math.cos(PI*.5*Math.min(1,Math.abs(v)/w))**2;
        if(f.sweep && !m.broke.arms){
          const pull=clamp(Math.min(1+t/1.1,1+(1.2-t)/.64),0,1);
          const arc=f.side*pull*(1-2*clamp(t*60/68,0,1));
          claw=f.side;grip=1.94*arc;draw=pull*(1.04-.63*arc*arc);
          muzzle=.72*arc;brush=-.49*arc;
        }else if(f.hook && !m.broke.arms){
          const hit=beat(t,.31);
          claw=f.side;grip=2*f.side*hit;draw=beat(t+.42,.42)-.29*hit;
          muzzle=.72*f.side*hit;brush=-.45*f.side*hit;
        }else if(f.rear){
          brush=f.side*(.55*beat(t,.31)-.7*beat(t+.42,.42));
          muzzle=f.side*.78*beat(t+.42,.42);
        }else if(m.ak==='bite'){
          brush=-.52*beat(t,.45);
        }
      }else if(m.state==='topple'){
        grip=.39*ease(clamp(Math.min(m.t/.34,(m.dur-m.t)/.46),0,1));
      }
    }
    if(this.m.ak==='resin'&&this.m.sap){
      const m=this.m,rate=(m.sap.rage?.85:1)*(this.q.elite?ELITE.pace:1);
      const t=m.t-m.atk.w*rate;
      const u=t<0?m.t/rate:1.75+Math.min(t,1.4)+Math.max(0,t-1.4)/rate;
      const pulse=(c,l,r)=>ease(clamp(1-(u<c?(c-u)/l:(u-c)/r),0,1));
      const pull=pulse(2.55,.66,.32),snap=pulse(2.92,.31,.6),side=m.broke.tail?0:m.sap.side;
      brush=side*(-.51*pulse(.6,.55,.66)+.68*pulse(1.37,.84,.37)+.32*pulse(1.8,.34,.6)+1.25*pull-.83*snap);
      muzzle=side*(-.29*pull+.67*snap);
      paw=.29*pulse(1.8,.34,.6)+.39*snap;
    }
    // Counter-steer with the two tail joints as the dorsal sail rises.
    let rudder=0,fanFold=0,scull=0;
    if(this.m.gobyPlan){
      const m=this.m,f=m.gobyPlan,t=m.t-f.wind;
      const pulse=(t,w)=>Math.cos(PI*.5*Math.min(1,Math.abs(t)/w))**2;
      if(f.fin)scull=pulse(t,.32);
      if(f.rear || f.tide){
        const slap=pulse(t,.32)+(f.tide?.83*pulse(t-.6,.31)+.62*pulse(t-1.2,.31):0);
        rudder=-.75*slap;
        fanFold=.59*pulse(t+.44,.44);
      }else if(m.ak==='charge'){
        // Phase of the rowing tail in the rush clip.
        const u=t<0?.339*m.t/f.wind:t<f.delay?.339+.317*t/f.delay:.656+.344*(t-f.delay)/f.rest;
        rudder=-.71*Math.sin(8*PI*u-1.23)*ease(clamp(Math.min((u-.197)/.142,(.896-u)/.24),0,1));
      }
    }
    if(this.m.ak==='spawnfoam' && this.m.roe){
      const m=this.m,rate=(m.roe.rage?.85:1)*(this.q.elite?ELITE.pace:1);
      const t=m.t-m.atk.w*rate;
      const u=t<0?m.t/rate:1.75+Math.min(t,1.4)+Math.max(0,t-1.4)/rate;
      const pulse=(c,l,r)=>ease(clamp(1-(u<c?(c-u)/l:(u-c)/r),0,1));
      rudder=.42*pulse(.51,.45,.58)-.73*pulse(1.091,.58,.39)+.33*pulse(1.48,.35,.66)
              -1.39*pulse(2.77,.83,.376)+.46*pulse(3.54,.55,1.64);
    }
    const add = (n, lx, lz, r) => {
      if(this.q.mon==='mole' && n==='arms'){
        // The outside pick rakes back to the elbow. During a crosscut
        // both shovels meet in front of the nose instead.
        const m=this.m,f=m.molePlan,side=Math.sign(lx);
        if(f){
          const t=m.t-f.wind;
          const pulse=(v,w)=>Math.cos(PI*.5*Math.min(1,Math.abs(v)/w))**2;
          if(f.claw && side===f.side){
            const rake=pulse(t,.32);
            lx+=side*rake;lz-=1.92*rake+.34*pulse(t+.49,.49);
          }else if(f.cross){
            const load=pulse(t+.49,.49);
            lx+=side*(.38*load-.91*pulse(t-.6,.45));lz-=.64*load;
          }
        }else if(m.state==='topple'){
          lz-=.85*ease(clamp(Math.min(m.t/.47,(m.dur-m.t)/.87),0,1));
        }
      }
      if(scull && n==='arms' && Math.sign(lx)===this.m.gobyPlan.side)lz-=scull;
      const circuit=this.m.pangoPlan;
      if(circuit?.legs){
        // Tucked head, hooks and spines are not phantom long-range
        // parry targets during the turn. Unfold them on the skid.
        const tuck=clamp(this.m.t/.72,0,1)*clamp(1-(this.m.t-circuit.wind-circuit.delay)/.86,0,1);
        if(n==='tail'||n==='head'||n==='arms')lz*=1-.84*tuck;
      }
      if(n==='arms'&&this.q.mon==='newt'&&this.m.ventPose&& !this.m.broke.arms){
        // Both fans tuck against the neck for the second breath.
        const m=this.m,rate=(m.ventPose.rage?.85:1)*(this.q.elite?ELITE.pace:1);
        const t=m.t-m.atk.w*rate,u=t<0?m.t/rate:1.7+t;
        const fold=ease(clamp(1-(u<2.69?(2.69-u)/.55:(u-2.69)/.34),0,1));
        const bow=ease(clamp(1-Math.abs(u-.62)/.55,0,1));
        lx-=Math.sign(lx)*(.79*fold+.63*bow);
        lz-=.96*fold;
      }
      if(n==='arms' && this.m.sicklePlan){
        const f=this.m.sicklePlan,t=this.m.t-f.wind,side=Math.sign(lx);
        // The gripping hand pivots around the shoulder; a linear path
        // would leave a gap at the outside of the arc.
        if(f.hook && side===f.side){
          const a=1.12*Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/.33))**2;
          lx=side*(.75+1.9*Math.cos(a)+2.16*Math.sin(a));
          lz=.81+2.16*Math.cos(a)-1.9*Math.sin(a);
        }else if(f.notch && side!==f.side){
          const reach=Math.cos(Math.PI*.5*Math.min(1,Math.abs(t-1.07)/.34))**2;
          lx-=side*2.1*reach;lz+=.45*reach;
        }
      }
      if(n==='arms' && this.m.chordPlan?.hook && Math.sign(lx)===this.m.chordPlan.side){
        const t=this.m.t-this.m.chordPlan.wind;
        const reach=Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/.31))**2;
        lx+=Math.sign(lx)*2.12*reach;lz-=1.11*reach;
      }
      if(n==='arms' && this.m.walrusPlan?.hook && Math.sign(lx)===this.m.walrusPlan.side){
        const t=this.m.t-this.m.walrusPlan.wind;
        lz-=1.43*Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/.31))**2;
      }
      if(n==='arms' && this.m.lotusPlan && !this.m.broke.arms){
        // Let the hunter punish the extended thorn itself, not its old socket.
        const f=this.m.lotusPlan,sign=Math.sign(lx);
        if(f.close || (f.hook && sign===f.side)){
          const reach=Math.cos(Math.PI*.5*Math.min(1,Math.abs(this.m.t-f.wind)/.32))**2;
          lx+=sign*(f.hook?.85:.46)*reach;
          lz-=(f.hook?1.55:.73)*reach;
        }
      }
      if(this.q.mon==='eater'){
        if(n==='tail')lx+=brush;
        if(n==='head')lx+=muzzle;
        if(n==='arms' && (!claw || Math.sign(lx)===claw)){lx+=grip;lz+=paw+draw;}
      }
      if(this.q.mon==='owl'){
        if(n==='head'){lz+=brow; lx+=look;}
        if(n==='arms' && (!wingSide || wingSide===Math.sign(lx)) && (!this.m.broke.arms || !this.m.drift)){lx+=Math.sign(lx)*reach;lz+=liftWing;}
      }
      if(this.q.mon==='cobra'){
        if(n==='head'){lz+=crown;lx+=neck;}
        if(n==='arms'){
          const side=Math.sign(lx);
          lx+=leanX-side*fold;lz+=hood+side*pleat;
        }
        if(n==='tail'){lx-=1.12*coilDrop;lz+=rattle;}
      }
      if(this.q.mon==='shark'){
        if(n==='arms'){
          lx-=Math.sign(lx)*(.45*spread+.28*lift);
          lz+=1.79*close-.75*spread-.36*lift;
        }
        if(n==='head')lz-=lift;
      }
      if (coil && n !== 'legs') {
        const { twist, spread } = coil;
        if (n === 'arms') {
          lx += Math.sign(lx)*.27*spread;
          lz -= .72*spread;
        }
        const c = Math.cos(twist), u = Math.sin(twist);
        [lx,lz] = [lx*c+lz*u, lz*c-lx*u];
      }
      const [x, z] = this.mPt(lx, lz); out.push({ n, x, z, r: r * s });
    };
    // Paired cephalic lamps: keep the existing head/arms loot and network slots.
    if (this.q.mon === 'ray') {
      add('head', -d.armX, d.armZ, .86); add('arms', d.armX, d.armZ, .86);
      add('body', 0, d.headZ, .81);
    } else if(this.q.mon==='eel'&&this.m.ak==='undertow'&&this.m.mawPose){
      // Follow the upper jaw partway back, leaving the lower lip reachable.
      const m=this.m,rate=(m.mawPose.rage?.85:1)*(this.q.elite?ELITE.pace:1);
      const age=m.t-m.atk.w*rate,t=age<0?m.t/rate:m.atk.w+age;
      const lift=(c,a,b)=>ease(clamp(1-(t<c?(c-t)/a:(t-c)/b),0,1));
      add('head',0,d.headZ-.71*lift(1.624,1.477,.321)-(m.broke.tail?0:.55*lift(2.85,.663,.322)),1.15);
    } else if(this.q.mon==='golem'){
      golemParts(this.m,add);
    } else if(this.q.mon==='hydra'){
      hydraHeads(this.m,add);
    } else if(this.q.mon==='crane'){
      const reach=craneReach(this.m);
      add('head',0,1.34+.74*reach,1.12);
      if(reach>.25)add('head',0,1.62+1.48*reach,.74);
    } else if(this.q.mon==='scarab'){
      add('head',0,d.headZ,1.15);
      if(!this.m.broke.head)add('head',0,3.31,1.01);
    } else add('head', 0, d.headZ, this.q.mon==='dancer'?1.24:1.15);
    // The extended trunk is a head target after the throw, not
    // another body wall. The hunter can step back onto the spent lane.
    const tusk=this.m.tuskPlan;
    if(tusk?.lane && this.m.flag && this.m.t<tusk.wind+.68)add('head',0,4.61,.83);
    if(tusk && this.m.ak==='sweep' && !this.m.broke.head){
      const t=this.m.t-tusk.wind;
      const swing=tusk.side*(clamp(1+t/.22,0,1)*clamp(1-t/.83,0,1)-.86*Math.sin(PI*clamp(this.m.t/tusk.wind,0,1)));
      add('head',2.48*swing,4.1-1.18*Math.abs(swing),.84);
    }
    // Striking the adhered tongue pulls on the brow. It is a soft
    // target, never a wall or a second hit during the same swing.
    const pad=this.m.toadPlan;
    if(pad?.stuck && this.m.t-pad.wind<1.13)add('head',0,pad.lane.end/s,.81);
    // The lowered bulb is a punishable target, not a new body wall.
    if(this.m.lanternPlan?.dir && !this.m.broke.head && this.m.flag===1)
      add('head',0,this.m.lanternPlan.inner/s,.73);
    if (this.q.mon === 'fennec' && !this.m.broke.head) {
      for(const side of [-1,1])add('head',side*1.12,1.55,.85);
    }
    if (this.q.mon === 'shark') {
      for(const side of [-1,1])add('head',side*1.92,2.93,.94);
    }
    if (this.q.mon === 'chord' && !this.m.broke.head) {
      for(const side of [-1,1])add('head',side*1.15,1.58,.83);
    }
    if (this.q.mon === 'walrus' && !this.m.broke.head) {
      for(const side of [-1,1])add('head',side*1.12,3.08,.77);
    }
    if (this.q.mon === 'lotus' && !this.m.broke.head) {
      // The two upper side petals swing back as the trap opens.
      let z=2.08;
      const m=this.m;
      if(m.state==='atk' && m.ak==='germinate'){
        const rate=(m.budEnr?.85:1)*(this.q.elite?ELITE.pace:1);
        const t=m.t-1.4*rate;
        const q=t<0?m.t/rate:1.4+Math.min(t,1.35)+Math.max(0,t-1.35)/rate;
        const pulse=(c,l,r)=>ease(clamp(1-(q<c?(c-q)/l:(q-c)/r),0,1));
        z+=.66*pulse(.76,.69,.61)-1.15*pulse(1.43,.42,.52)+.66*pulse(m.broke.tail?2.9:3.41,1,1.36);
      }
      for(const side of [-1,1])add('head',side*.84,z,.82);
    }
    if (this.q.mon === 'ram' && !this.m.broke.head) {
      // Follow the curl forward on the two downward beats.
      const load = this.galeFront()?.bow || 0;
      for (const sign of [-1,1]) add('head',sign*1.72,1.53+load,.81);
    }
    if(this.q.mon==='basin'&&!this.m.broke.head){
      for(const side of [-1,1])add('head',side*1.54,3.45,.82);
    }
    if (this.q.mon === 'forge' && !this.m.broke.head) {
      for (const side of [-1,1]) add('head', side * 1.72, 2.94, .69);
    }
    add('body', 0, d.hz * .45, d.bw * 1.02); add('body', 0, -d.hz * .45, d.bw * 1.02);
    const legCoords = d.legCoords || ((this.def.archetype || this.q.mon) === 'ember' ? [[1, -1], [-1, -1]] : [[1, d.legZ], [-1, d.legZ], [1, -d.legZ], [-1, -d.legZ]]);
    for (const [sx, lz] of legCoords) add('legs', sx * d.legX * 1.05, lz, .78);
    const flight=this.q.mon==='glider'?this.glideField():null;
    const fan=flight?ease(clamp((flight.age+.29)/.46,0,1))*ease(clamp((1.43-flight.age)/.38,0,1)):0;
    if(this.q.mon==='boxer'||this.q.mon==='snail'||this.q.mon==='rhino'||this.q.mon==='medusa'){
      if(!this.m.broke.arms)for(const side of [-1,1])add('arms',side*d.armX,d.armZ,.91);
    } else if(this.q.mon==='glider'){
      if(!this.m.broke.head)for(const side of [-1,1])add('head',side*1.13,1.51-.77*fan,.86);
      if(!this.m.broke.arms){
        for(const side of [-1,1])add('arms',side*(d.armX+2.21*fan),d.armZ+.57*fan,.84);
      }
    } else if(this.q.mon==='basin'){
      if(!this.m.broke.arms)for(const side of [-1,1])add('arms',side*d.armX,d.armZ,.97);
    } else if(this.q.mon==='frill'){
      // The web takes another 0.55 clip seconds to fold after the heat stops.
      const m=this.m;
      let flare=0;
      if(m.state==='atk'&&m.ak==='sunshade'&&m.ashPose){
        const rate=(m.ashPose.rage?.85:1)*(this.q.elite?ELITE.pace:1);
        const dt=m.t-m.atk.w*rate;
        flare=ease(clamp(dt<0?(dt/rate+.49)/.47:1-Math.max(0,dt-m.atk.a)/(.55*rate),0,1));
      }
      if(!m.broke.arms)for(const side of [-1,1])add('arms',side*(d.armX+.54*flare),d.armZ+1.28*flare,.97);
    } else if(this.q.mon==='eel'){
      if(!this.m.broke.arms)for(const side of [-1,1])add('arms',side*d.armX,d.armZ,.98);
    } else if(this.q.mon==='yak'){
      if(!this.m.broke.arms)for(const side of [-1,1])add('arms',side*d.armX,d.armZ,1);
    } else if(this.q.mon==='darter'){
      // The rear pair remains when the forewings are severed.
      for(const s of [-1,1]){
        if(this.m.broke.arms)add('body',s*2.72,-1.52,.84);
        else add('arms',s*d.armX,d.armZ,.96);
      }
    } else if(this.q.mon==='pelican'){
      // Wing centre follows abduction and the wrist folding on the downstroke.
      const m=this.m;
      let x=d.armX,z=d.armZ;
      if(m.ak==='kilnwind'&&m.kilnPose){
        const rate=(m.kilnPose.rage?.85:1)*(this.q.elite?ELITE.pace:1);
        const t=m.t-m.atk.w*rate;
        const u=t<0?m.t/rate:1.8+Math.min(t,1.91)+Math.max(0,t-1.91)/rate;
        const pulse=(c,l,r)=>ease(clamp(1-(u<c?(c-u)/l:(u-c)/r),0,1));
        const lift=pulse(1.221,.763,.375),drop=pulse(1.716,.429,.738);
        const fan=pulse(3.022,1.049,.386),snap=pulse(3.425,.327,.809);
        x+=.27*lift+.36*drop+fan+1.21*snap+.19*pulse(4.42,.765,1.568);
        z+=.25*drop+1.96*fan+1.07*snap;
      }
      if(m.broke.arms){x*=.79;z*=.46;}
      for(const side of [-1,1])add('arms',side*x,z,.89);
    } else if(this.q.mon==='lacquer'){
      // Follow the jaw hinge, including the shorter windup on elite hunts.
      const m=this.m;
      let x=d.armX,z=d.armZ;
      if(m.broke.arms){x=1.03;z=2.57;}
      else if(m.ak==='vise'&&m.clampPose){
        const rate=(m.clampPose.rage?.85:1)*(this.q.elite?ELITE.pace:1);
        const t=m.t-m.atk.w*rate;
        const u=t<0?m.t/rate:1.8+Math.min(t,1.91)+Math.max(0,t-1.91)/rate;
        const pulse=(c,l,r)=>ease(clamp(1-(u<c?(c-u)/l:(u-c)/r),0,1));
        const spread=pulse(1.498,1.009,.302)+.54*pulse(3.044,.826,.31);
        const shut=pulse(1.865,.278,.777)+.52*pulse(3.378,.267,.66);
        x+=.71*spread-.49*shut;
        z-=.15+.61*spread-.25*shut;
      }
      for(const side of [-1,1])add('arms',side*x,z,.85);
    } else if (this.q.mon==='weevil') {
      // The shears separate and draw back with the leaf.
      const m=this.m;
      const u=m.ak==='leafroll'&&m.state==='atk' ? m.t/((m.scroll?.rage?.85:1)*(this.q.elite?ELITE.pace:1)):0;
      const grip=ease(clamp((u-.52)/.76,0,1))*(1-ease(clamp((u-1.497)/.203,0,1)));
      add('arms',-d.armX-.81*grip,d.armZ-.63*grip,.85);
      add('arms',d.armX+.94*Math.sqrt(grip),d.armZ-1.52*grip,.85);
    } else if (this.q.mon==='shrimp') {
      // Only the large claw has a piston. The smaller feeding limb
      // still takes body damage, but can't disable the crosswave.
      add('arms',d.armX,d.armZ,.9);add('body',-d.armX,d.armZ,.71);
    } else if(this.q.mon==='toad'){
      for(const side of [-1,1])add('arms',side*1.42,2.46,.91);
    } else if (this.q.mon==='lantern') {
      const m=this.m,f=m.lanternPlan;
      const fold=f && m.ak==='charge'?clamp(m.t/f.wind,0,1)*clamp((f.wind+f.delay+f.rest-m.t)/f.rest,0,1):0;
      for(const side of [-1,1])add('arms',side*(2.14-.89*fold),.63-.5*fold,.93);
    } else if (this.q.mon==='crab') {
      const m=this.m,f=m.crabPlan;
      // The large finger crosses the centre on a jab; only the
      // leading shoulder reaches out during a one-sided sweep.
      const t=f?m.t-f.wind:0,k=f && m.ak;
      const wide=clamp(1+t/.2,0,1)*clamp(1-(t-.38)/.58,0,1);
      const gate=f?.gate?clamp(1+(t-f.delay)/.27,0,1)*clamp(1-(t-f.delay-.22)/.85,0,1):0;
      for(const sign of [-1,1]){
        const side=k==='shell'||k==='sweep' && sign===f.side;
        const open=side?wide*(1-gate):k==='scuttle'?clamp(1+t/.36,0,1)*clamp(1-(t-f.delay)/.36,0,1):0;
        const jab=k==='bite' && sign===1?clamp(1+t/.14,0,1)*clamp(1-(t-.25)/.51,0,1):0;
        const spread=Math.max(open,clawSpread(m));
        add('arms',sign*((m.guard?.52:1.43)+1.61*spread-.88*gate-1.89*jab),3.06-1.88*spread,.91);
      }
    } else if (this.q.mon==='wyrm') {
      // Spades extend ahead of the shoulders. The tip, not the leg
      // underneath, should take the blade while the jaw is planted.
      for(const side of [-1,1])add('arms',side*d.armX,2.47,.85);
    } else if (this.q.mon==='scorp' && this.m.ak==='stomp' && this.m.scorpPlan && !this.m.broke.arms) {
      // The fingers stay planted throughout the needle follow-up.
      const f=this.m.scorpPlan,t=this.m.t-f.wind;
      const spread=clamp(1+t/.68,0,1)*clamp(1-(t-f.delay)/.87,0,1);
      for(const side of [-1,1])add('arms',side*(d.armX+.64*spread),d.armZ+.78*spread,.85);
    } else if(this.q.mon==='crane'){
      if(!this.m.broke.arms)for(const i of [-1,1]){
        const f=this.m.cranePlan,low=f && i===f.side && (f.flight || this.m.ak==='sweep');
        add('arms',i*(low?2.14:1.49),low?-.28:-.79,.86);
      }
    } else if(this.q.mon==='moth'){
      mothParts(this.m,add);
    } else if(this.q.mon==='scarab'){
      // Follow each tibia and tip around the shoulder on a lateral rake.
      const m=this.m,f=m.scarabPlan;
      for(const side of [-1,1]){
        const a=f?.hook && side===f.side?1.49*Math.cos(Math.PI*.5*Math.min(1,Math.abs(m.t-f.wind)/.33))**2:0;
        const c=Math.cos(a),sn=Math.sin(a);
        add('arms',side*(.74+1.02*c+1.15*sn),1.29+1.15*c-1.02*sn,.89);
        if(!m.broke.arms)add('arms',side*(.74+1.03*c+2.37*sn),1.29+2.37*c-1.03*sn,.89);
      }
    } else if(this.q.mon==='caiman' && this.m.caimanPlan?.hook){
      const f=this.m.caimanPlan;
      const reach=Math.cos(Math.PI*.5*Math.min(1,Math.abs(this.m.t-f.wind)/.34))**2;
      for(const side of [-1,1])add('arms',side*d.armX,d.armZ-(side===f.side?.98*reach:0),.85);
    } else if (d.armX && this.q.mon !== 'ray' && this.q.mon!=='golem') for (const sx of [-1, 1]) add('arms', sx * d.armX, d.armZ, .85);
    if (this.q.mon === 'walrus' && !this.m.broke.tail) {
      for(const side of [-1,1])add('tail',side*.93,-3.71,.92);
    } else if (this.q.mon === 'rime' && !this.m.broke.tail) {
      // The brush bends out to the right: its fan lies off the spine.
      add('tail', -.17, -2.58, .81);
      add('tail', .03, -3.59, .85);
      add('tail', 1.43, -3.53, .86);
    } else if (this.q.mon === 'boxer') {
      if(!this.m.broke.tail)add('tail',0,-3.04,.97);
    } else if (this.q.mon === 'snail') {
      if(!this.m.broke.tail)add('tail',0,-3.08,.95);
    } else if (this.q.mon === 'medusa') {
      // Include the trailing bulb at full spread and its stem on recoil.
      if(!this.m.broke.tail)add('tail',0,-3.00,.93);
    } else if (this.q.mon === 'rhino') {
      if(!this.m.broke.tail)add('tail',0,-3.19,.93);
    } else if (this.q.mon === 'glider') {
      // During recovery the brush rolls off the centreline, clearing
      // the rear hunter's view. Follow its base rather than the white tip.
      const m=this.m;
      const rate=(m.glidePose?.rage?.85:1)*(this.q.elite?ELITE.pace:1);
      const t=m.glidePose&&m.state==='atk'?(m.t-m.atk.w*rate-m.atk.a)/rate:-1;
      const lean=ease(clamp((t+.1)/.54,0,1))*ease(clamp((2-t)/1.56,0,1));
      if(!m.broke.tail)add('tail',1.1*lean,-2.48-2.39*fan+.24*lean,1.29);
      else add('body',.76*lean,-3.17,1.08);
    } else if (this.q.mon === 'basin') {
      add('body',0,-2.43,.71);
      if(!this.m.broke.tail)add('tail',0,-4.01,1.01);
    } else if (this.q.mon === 'frill') {
      add('body',.2,-2.57,.69);
      if(!this.m.broke.tail)add('tail',.86,-4.11,.96);
    } else if (this.q.mon === 'eel') {
      add('body',.24,-2.57,.69);
      if(!this.m.broke.tail)add('tail',-1.02,-4.21,1);
    } else if (this.q.mon === 'yak') {
      if(!this.m.broke.tail)add('tail',0,-3.12,1);
    } else if (this.q.mon === 'darter') {
      add('body',0,-2.33,.66);add('body',0,-3.38,.61);
      if(!this.m.broke.tail)add('tail',0,-4.59,1.01);
    } else if (this.q.mon === 'looper' && !this.m.broke.tail) {
      // The last prolegs advance under the arch as the shuttle lifts.
      let z=-3.04;
      if(this.m.ak==='diamond'&&this.m.silkPose){
        const m=this.m,rate=(m.silkPose.rage?.85:1)*(this.q.elite?ELITE.pace:1);
        const dt=m.t-m.atk.w*rate;
        const t=dt<0?m.t/rate:2.25+Math.min(dt,.45)+Math.max(0,dt-.45)/rate;
        const pulse=(c,l,r)=>ease(clamp(1-(t<c?(c-t)/l:(t-c)/r),0,1));
        z+=.95*pulse(1.921,1.29,.42)-.39*pulse(2.351,.32,.725);
      }
      add('tail',0,z,1.04);
    } else if (this.q.mon === 'pelican' && !this.m.broke.tail) {
      add('tail',0,-2.96,1.06);
    } else if (this.q.mon === 'lacquer' && !this.m.broke.tail) {
      add('tail',0,-3.35,1.02);
    } else if (this.q.mon === 'dancer' && !this.m.broke.tail) {
      add('tail',0,-2.57,1.51);
    } else if (this.q.mon === 'camel' && !this.m.broke.tail) {
      add('tail',0,-3.04,1.12);
    } else if (this.q.mon === 'chameleon' && !this.m.broke.tail) {
      add('tail',0,-3.62,1.21);
    } else if (this.q.mon === 'sepia' && !this.m.broke.tail) {
      add('tail',0,-3.47,1.06);
    } else if (this.q.mon === 'quill' && !this.m.broke.tail) {
      add('tail',0,-3.31,.94);
    } else if (this.q.mon === 'newt' && !this.m.broke.tail) {
      add('tail',0,-3.72,.99);
    } else if (this.q.mon === 'weevil' && !this.m.broke.tail) {
      add('tail',0,-3.32,.92);
    } else if (this.q.mon === 'shrimp' && !this.m.broke.tail) {
      add('tail',0,-3.29,1.06);
    } else if (this.q.mon === 'penguin' && !this.m.broke.tail) {
      add('tail',0,-2.42,.89);
    } else if (this.q.mon === 'fennec' && !this.m.broke.tail) {
      add('tail',0,-2.43,.81);
      add('tail',.59,-3.48,.95);
    } else if (this.q.mon === 'loom' && !this.m.broke.tail) {
      add('tail',0,-3.04,.91);
    } else if (this.q.mon === 'slag' && !this.m.broke.tail) {
      add('tail',0,-5.36,1.12);
    } else if (this.q.mon === 'veil' && !this.m.broke.tail) {
      // Swing the lens out past the shoulder at the second flash.
      const m=this.m;
      let swing=0;
      if(m.state==='atk'&&m.ak==='prism'&&m.sunspot){
        const rate=(m.sunspot.rage?.85:1)*(this.q.elite?ELITE.pace:1);
        const t=m.t-m.atk.w*rate;
        const u=m.atk.w+Math.min(t,m.atk.a)+Math.max(0,t-m.atk.a)/rate;
        swing=ease(clamp(1-(u<2.54?(2.54-u)/.742:(u-2.54)/.912),0,1));
      }
      add('tail',2.19*swing,-3.71+.28*swing,.97);
    } else if (this.q.mon === 'mole' && !this.m.broke.tail) {
      add('tail',-.26,-4.11,.88);
    } else if (this.q.mon === 'goby' && !this.m.broke.tail) {
      add('tail',1.11+rudder,-3.81+rudder*.27+fanFold,.91);
    } else if (this.q.mon==='scorp' && this.m.ak==='whirl' && this.m.scorpPlan && !this.m.broke.tail) {
      // Punish the exposed drill from behind until the last pit drains.
      const f=this.m.scorpPlan,t=this.m.t-f.wind;
      const dig=clamp(1+t/.33,0,1)*clamp((f.rest-t)/.83,0,1);
      add('tail',0,-1.725,.85);
      add('tail',0,-2.375-.79*dig,.85);
    } else if(this.q.mon==='hydra' && !this.m.broke.tail){
      const m=this.m,f=m.hydraPlan,t=f?m.t-f.wind:0;
      const swing=f && m.ak==='sweep'?tailArc(f,t):0;
      add('tail',.64*swing,-1.53,.83);
      add('tail',1.36*swing,-2.72+.42*Math.abs(swing),.92);
    } else if(this.q.mon==='mammoth' && !this.m.broke.tail){
      // Short, hanging tail. It lifts and sways as the trunk draws air.
      const m=this.m,f=m.tuskPlan,t=f?m.t-f.wind:0;
      const lift=f?.lee?clamp(m.t/f.wind,0,1)*clamp((f.delay-t)/.21,0,1):0;
      add('tail',.36*Math.sin(12*t)*lift,-.89-.35*lift,.86);
    } else if(this.q.mon==='pangolin' && !this.m.broke.tail){
      const m=this.m,f=m.pangoPlan,t=f?m.t-f.wind:0;
      // Trace the plated tip through both sweeps. The same two
      // contacts are used by solo melee, aim assist and host history.
      const swing=f && m.ak==='sweep'?f.side*(
        clamp(1+t/.21,0,1)*clamp(1-t/.49,0,1)-.65*Math.sin(PI*clamp(m.t/f.wind,0,1))-
        (f.returnMark?clamp((t-.22)/.68,0,1)*clamp(1-(t-.9)/.62,0,1):0)):0;
      const lift=f && (m.ak==='chain'||m.ak==='bolts')?
        clamp(m.t/f.wind,0,1)*clamp(1-(t-f.delay)/.95,0,1):0;
      const reach=2.5-.45*Math.abs(swing)-(m.ak==='chain'?1.68:.73)*lift;
      add('tail',.69*swing,-.59*reach,.8);
      add('tail',1.43*swing,-reach,.83);
    } else if(this.q.mon==='toad' && !this.m.broke.tail){
      for(const side of [-1,1])add('tail',side*.67,-.89,.86);
    } else if (this.q.mon==='lantern' && !this.m.broke.tail) {
      const m=this.m,f=m.lanternPlan,t=f?m.t-f.wind:0;
      const swing=f && m.ak==='sweep'?f.hook*.48*clamp(1+t/.21,0,1)*clamp(1-t/.43,0,1):0;
      for(const d of [2.19,3.11])add('tail',-Math.sin(swing)*d,-Math.cos(swing)*d,.85);
    } else if(this.q.mon==='ray' && !this.m.broke.tail){
      const m=this.m,f=m.rayPlan,t=f?m.t-f.wind:0;
      const a=f && m.ak==='sweep'?f.side*1.588*clamp(t/.56,0,1)*clamp((f.delay+f.rest-t)/1.04,0,1):0;
      for(const l of [1.2,2.4,3.6,4.85])add('tail',l*Math.sin(a),-1-l*Math.cos(a),.74);
    } else if(this.q.mon==='atlas' && !this.m.broke.tail){
      const m=this.m,f=m.atlasPlan,t=f?m.t-f.wind:0;
      const angle=f && m.ak==='sweep'?f.side*1.38*clamp(t/.48,0,1)*clamp((f.delay+f.rest-t)/1.16,0,1):0;
      for(const l of [1.61,2.81])add('tail',l*Math.sin(angle),-1.66-l*Math.cos(angle),.93);
    } else if(this.q.mon==='crane' && !this.m.broke.tail){
      const m=this.m,f=m.cranePlan,t=f?m.t-f.wind:0;
      const fan=f && m.ak==='sweep'?f.side*(.13+.84*clamp(t/.24,0,1))*
        clamp(1+t/.28,0,1)*clamp(1-(t-f.delay-.25)/.72,0,1):0;
      for(const r of [1.21,2.36])add('tail',Math.sin(fan)*r,-.57-Math.cos(fan)*r,.83);
    } else if(this.q.mon==='caiman' && !this.m.broke.tail && this.m.caimanPlan){
      add('tail',0,-3.06,.85);
      // The paddle fans from side to side when the jaws snap shut.
      add('tail',0,-4.38,this.m.ak==='bite'?1.38:1.09);
    } else if (d.tailLen > 0 && this.q.mon!=='moth') {
      if (this.m.broke.tail) add('body', 0, -d.hz - .5, .7);
      else { const n = Math.max(2, Math.round(d.tailLen / 1.3)); for (let i = 0; i < n; i++) add('tail', 0, -d.hz - .5 - (i + .5) * (d.tailLen / n), .85); }
    }
    return out;
  }
  sweepR() {
    if(this.q.mon==='ray' && this.m.broke.tail)return 4.2*this.def.scale;
    const d = this.def.dims; return (d.sweepR ?? (d.hz + (this.m.broke.tail ? 1.4 : d.tailLen) + .6)) * this.def.scale; }
  // Height band of a part right now (metres, world).
  partBand(n) {
    if (isIvPart(n)) return ivBand(n, MONSTERS[this.m.iv?.k] || this.def);
    const d = this.def, H = d.dims.h * d.scale, f = (this.q.mon==='atlas' ? REEF_BAND : this.q.mon==='rhino' ? ORE_BAND : this.q.mon==='glider' ? GLIDE_BAND : this.q.mon==='basin' ? POND_BAND : this.q.mon==='frill' ? ASH_BAND : this.q.mon==='eel' ? EEL_BAND : this.q.mon==='yak' ? YAK_BAND : this.q.mon==='darter' ? REED_BAND : this.q.mon==='looper' ? SILK_BAND : this.q.mon==='pelican' ? PELICAN_BAND : this.q.mon==='lacquer' ? STAG_BAND : this.q.mon==='dancer' ? CORAL_BAND : this.q.mon==='camel' ? SALT_BAND : this.q.mon==='chameleon' ? BUD_BAND : this.q.mon==='sepia' ? INK_BAND : this.q.mon==='quill' ? QUILL_BAND : this.q.mon==='newt' ? NEWT_BAND : this.q.mon==='weevil' ? WEEVIL_BAND : this.q.mon==='shrimp' ? SHRIMP_BAND : this.q.mon==='penguin' ? PENGUIN_BAND : this.q.mon==='fennec' ? FENNEC_BAND : this.q.mon==='loom' ? LOOM_BAND : this.q.mon==='slag' ? SLAG_BAND : this.q.mon==='veil' ? VEIL_BAND : this.q.mon==='mole' ? MOLE_BAND : this.q.mon==='goby' ? GOBY_BAND : this.q.mon==='eater' ? EATER_BAND : this.q.mon==='owl' ? OWL_BAND : this.q.mon==='cobra' ? SUN_BAND : this.q.mon==='shark' ? PRESS_BAND : this.q.mon==='mandrill' ? DRUM_BAND : this.q.mon==='caiman' ? CAIMAN_BAND : d.biped ? PART_BAND.biped : PART_BAND.quad)[n] || [.3, 1.3], k = POSE_LOW[this.m.state] || 1, lift = this.m.y || 0;
    return [f[0] * H * k + lift, f[1] * H * k + lift];
  }
  swingBand(a) {
    const b = SWING_BAND[a.sw] || SWING_ANY, up = a.mv1 !== undefined ? clamp(this.p.frac || 0, 0, 1) * .5 : 0;
    return [b[0], b[1] + up];
  }
  // The part the hunter's camera points at: least angle off the aim ray beyond
  // part of its own apparent width, nearer first on ties (face-on: head before
  // body). An aim that points well off the monster falls back to its centre.
  aimPart(p = this.p, yaw = p.input?.aimYaw ?? p.yaw, pitch = p.input?.aimPitch) {
    const m = this.m; if (m.state === 'dead') return null;
    const own = this.aimAt(m, this.mParts(), p, yaw, pitch), iv = this.ivParts(); if (!iv.length) return own?.c ?? null;
    // Two beasts: the one the camera points at.
    const b = this.aimAt(iv[1], iv, p, yaw, pitch); return (b && (!own || b.s < own.s) ? b : own)?.c ?? null;
  }
  aimAt(m, parts, p, yaw, pitch) {
    const toM = Math.atan2(m.x - p.x, m.z - p.z); let best = null, bs = 1e9, span = 0, top = 0;
    for (const c of parts) top = Math.max(top, this.partBand(c.n)[1]);
    // Camera pitch picks a height: level aims high (head), looking down aims low (legs).
    const ty = Number.isFinite(pitch) ? top * (1 - clamp((pitch - AIM_PITCH[0]) / (AIM_PITCH[1] - AIM_PITCH[0]), 0, 1)) : null;
    for (const c of parts) {
      const dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz) || 1e-3, b = Math.atan2(dx, dz), half = Math.asin(Math.min(1, c.r / Math.max(d, c.r)));
      span = Math.max(span, Math.abs(angDiff(b, toM)) + half);
      let s = Math.max(0, Math.abs(angDiff(b, yaw)) - half * .6) + d * .004;
      if (ty !== null) { const [y0, y1] = this.partBand(c.n); s += Math.max(0, y0 - ty, ty - y1) / Math.max(top, 1) * AIM_PITCH[2]; }
      if (s < bs) { bs = s; best = c; }
    }
    return best && Math.abs(angDiff(yaw, toM)) <= span + .35 ? { c: best, s: bs } : null;
  }
  // The intruder's hit circles (intruder.js), beside the quarry's own; [] when it is out of reach.
  ivParts() { const iv = this.m.iv; return iv && !this.over ? intruderParts(iv, this.m, MONSTERS[iv.k]) : []; }
  hitParts() { const iv = this.ivParts(); return iv.length ? [...this.mParts(), ...iv] : this.mParts(); }
  // Metres to the nearer beast.
  aimDist(p = this.p) { const m = this.m; let d = Math.hypot(m.x - p.x, m.z - p.z); for (const c of this.ivParts()) d = Math.min(d, Math.hypot(c.x - p.x, c.z - p.z)); return d; }
  // Yaw a locked hunter turns to: the aimed part, else the monster centre.
  aimYawAt(p = this.p) { const m = this.m, c = this.aimPart(p) || m; return Math.atan2(c.x - p.x, c.z - p.z); }
  clampArena(o, R) { const r = Math.hypot(o.x, o.z); if (r > R) { o.x *= R / r; o.z *= R / r; return true; } return false; }

  // ---------- player ----------
  clearCombo() { const p=this.p;delete p.comboNext;delete p.comboGrace;delete p.comboWeapon;if('attack' in p.buffer)p.buffer.attack=0; }
  // A normal link cannot truncate the authored active interval (notably GS B
  // spin). A hit/miss is resolved first by the real contact loop below.
  // Topple finisher (finish.js): ready while the beast is toppled, once per hunter per topple.
  finishReady(p = this.p) {
    const m = this.m; if (!p || !(m.state === 'topple' || m.hold === 'trap') || m.hp <= 0 || this.over || p.finUsed) return false;
    if (this.network && p.weapon === 'kt') return false;
    return finishNear(p, finishPart(this.mParts()), !!WTYPES[p.weapon]?.heavy?.shot);
  }
  startFinish() {
    const p = this.p, part = finishPart(this.mParts());
    delete p.just; delete p.bPending; delete p.heavyPressAt; delete p.heavyReleasedAfter;
    this.startAtk(this.W.heavy, 1, -1, p.yaw, false);
    if (part) p.yaw = Math.atan2(part.x - p.x, part.z - p.z);
    p.finUsed = true; p.fin = true; if (this.W.heavy.shot) p.counter = true;
    this.emit('finisher', { playerId: p.id, x: p.x, z: p.z }); this.sound('counter'); this.burst('counter', p.x, 1.2, p.z, 14, 6, .45, 3);
  }
  // Shock trap (trap.js): set at the feet while free to act; solo only.
  placeTrap() {
    const p = this.p; if (this.network || !p?.trap || this.tr || this.over || p.state !== 'idle') return false;
    delete p.trap; this.tr = { x: p.x, z: p.z, at: this.clock + TRAP.arm };
    this.emit('trapSet', { playerId: p.id, x: p.x, z: p.z }); this.sound('potion'); this.toast('trap_set', 'good'); this.burst('spark', p.x, .3, p.z, 8, 2, .4, 0);
    return true;
  }
  updTrap() {
    const tr = this.tr, m = this.m;
    if (!tr || m.state === 'dead' || m.state === 'topple' || m.air || m.under || m.hold || !trapCaught(tr, this.mParts(), this.clock)) return;
    delete this.tr; m.stag = 0; this.setMon('flinch', TRAP.hold, 'trap_hit', 'trap');
    this.emit('trapHit', { x: tr.x, z: tr.z }); this.burst('spark', tr.x, .6, tr.z, 22, 6, .6, 2);
    // Capture (capture.js): a weak beast pinned in the trap takes the dose and falls asleep.
    const p = this.p; if (p?.tranq && canCapture(m.hp, m.maxHp)) { delete p.tranq; m.cap = this.clock + CAPTURE.sleep; this.toast('cap_go', 'good'); }
  }
  // The dose takes hold while the beast is still held; letting it go free (or killing it) cancels.
  updCapture() {
    const m = this.m, p = this.p;
    // Once the beast is weak enough, remind a hunter who still carries the dose and a trap.
    if (!m.capHint && p?.tranq && (p.trap || this.tr) && m.state !== 'dead' && canCapture(m.hp, m.maxHp)) { m.capHint = 1; this.toast('cap_hint', 'good'); }
    if (m.cap === undefined) return;
    if (m.state === 'dead' || this.over || m.hold !== 'trap') { delete m.cap; return; }
    if (this.clock < m.cap) return;
    delete m.cap; m.captured = true; this.emit('death'); m.hp = Math.max(1, m.hp); this.setMon('dead', 0); this.slow = 1.3; this.toast('captured', 'good'); this.sound('trap'); this.projs.length = 0; delete m.zones; this.finish(true, 4.2);
  }
  // Weakness oil (oil.js): coat the weapon with the beast's weakest element; solo only.
  coatOil() {
    const p = this.p; if (this.network || !(p?.oil > 0) || this.over || p.state === 'dead') return false;
    const e = oilElem(ELEM_WEAK[this.q.mon]); if (!e) { this.toast('oil_none', 'bad'); return false; }
    if (--p.oil <= 0) delete p.oil; p.oilE = e; p.oilT = +(this.clock + OIL.dur).toFixed(3);
    this.toast('oil_on_' + e, 'good'); this.sound('potion'); this.burst(e, p.x, 1.1, p.z, 14, 3, .6, 1); this.emit('oilOn', { playerId: p.id, elem: e });
    return true;
  }
  // Barrel bomb (bomb.js): set one down just ahead; it blows after BOMB.fuse s. Solo only.
  placeBomb() {
    const p = this.p, m = this.m; if (this.network || !(p?.bomb > 0) || this.over || !['idle'].includes(p.state)) return false;
    if ((m.zones || []).some(z => z.k === 'bomb')) { this.toast('bomb_wait', 'bad'); return false; }
    if (--p.bomb <= 0) delete p.bomb;
    this.zone({ k: 'bomb', x: p.x + Math.sin(p.yaw) * BOMB.ahead, z: p.z + Math.cos(p.yaw) * BOMB.ahead, r: BOMB.r, d: BOMB.fuse, dmg: BOMB.hurt, heavy: true, fx: 'fire', c: 0xff5a2a });
    this.toast('bomb_set', 'good'); this.sound('trap'); return true;
  }
  bombBurst(z) {
    const m = this.m;
    this.hurtPlayers(q => q.state !== 'dead' && Math.hypot(q.x - z.x, q.z - z.z) < z.r, z.dmg, z.x, z.z, true);
    this.burst('fire', z.x, .8, z.z, 48, 15, 1.1); this.burst('dust', z.x, .4, z.z, 24, 9, .9); this.sound('break'); this.emit('shake', { amount: 1 }); this.emit('podPop', { x: z.x, z: z.z });
    if (m.state === 'dead' || m.air || m.under || Math.hypot(m.x - z.x, m.z - z.z) >= z.r + this.def.dims.bw * this.def.scale * .5) { this.toast('bomb_miss', ''); return; }
    const held = m.state === 'topple' || (m.hold && m.dur - m.t > .2), cut = Math.round(m.maxHp * bombCut(held));
    if (m.hp > 1) m.hp = Math.max(1, m.hp - cut);
    this.stop = Math.max(this.stop, .1);
    if (!held) this.setMon('flinch', BOMB.stag, 'bomb_hit'); else this.toast('bomb_big', 'good');
  }
  oilBoost(p) { return p?.oilT > this.clock ? elemMult(this.q.mon, p.oilE) : 0; }
  // Flash orb (flash.js): thrown ahead (no farther than the beast) while free to act; solo only.
  throwFlash() {
    const p = this.p, m = this.m; if (this.network || !(p?.flash > 0) || this.fb || this.over || p.state !== 'idle') return false;
    const yaw = this.lock ? Math.atan2(m.x - p.x, m.z - p.z) : p.yaw, d = Math.max(2, Math.min(FLASH.throw, Math.hypot(m.x - p.x, m.z - p.z)));
    if (--p.flash <= 0) delete p.flash; p.yaw = yaw;
    this.fb = { x0: p.x, z0: p.z, x: p.x + Math.sin(yaw) * d, z: p.z + Math.cos(yaw) * d, t0: this.clock, at: this.clock + FLASH.fuse };
    this.emit('flashThrow', { playerId: p.id, x: p.x, z: p.z }); this.sound('swingH');
    return true;
  }
  updFlash() {
    const fb = this.fb, m = this.m; if (!fb || this.clock < fb.at) return;
    delete this.fb; this.emit('flashPop', { x: fb.x, z: fb.z }); this.sound('just'); this.burst('spark', fb.x, 1.2, fb.z, 26, 9, .5, 1);
    const head = this.mParts().find((c) => c.n === 'head') || m, alive = m.state !== 'dead' && m.hp > 0 && !m.under;
    if (!alive || !flashSeen(head.x, head.z, m.yaw, fb.x, fb.z)) { this.toast('flash_miss', 'bad'); return; }
    this.fl = (this.fl | 0) + 1; m.stag = 0;
    if (m.air || m.y > 1.2) { this.setMon('topple', FLASH.down, 'flash_down'); this.burst('dust', m.x, .4, m.z, 18, 7, .7); this.emit('shake', { amount: .6 }); return; }
    if (m.state === 'topple' && m.dur - m.t > 1) { this.toast('flash_hit', 'good'); return; }
    this.setMon('flinch', flashBlind(this.fl), 'flash_hit', 'flash');
  }
  finishHit() { const p = this.p; delete p.fin; this.slow = Math.max(this.slow || 0, FINISH.slow); this.emit('finHit', { playerId: p.id }); this.toast('fin_hit', 'good'); }
  canLink() { const p=this.p,a=p.cur;return p.state==='atk'&&p.shellAt==null&&a&&p.hits>=(a.multi||1)&&p.t+1e-9>=Math.max(a.dur*.7,a.h1); }
  startAtk(move, frac, comboIdx, myaw, hasMv) {
    const p = this.p, m = this.m;
    delete p.shellAt;delete p.shellKick;this.clearCombo();if(comboIdx>=0)p.comboWeapon=this.wt;
    delete p.guardArm; delete p.guardRelease; delete p.bPending; delete p.rollShot;
    if (this.network) p.attackTick = Math.round(this.network.viewTick ?? this.tick);
    delete p.counter; delete p.fin; delete p.bite; delete p.dl; delete p.dlStop; p.state = 'atk'; p.t = 0; p.cur = move; p.hits = 0; p.combo = comboIdx; p.spin = 0;
    p.comboStage = this.wt==='gs'&&comboIdx===6?1:this.wt==='db'&&comboIdx===6?4:comboIdx<0?0:comboIdx===5?4:comboIdx>=3?comboIdx-1:comboIdx+1;
    this.emit('comboStage',{playerId:p.id,stage:p.comboStage,branch:move.branch||'normal',finisher:!!move.finisher});
    p.mv = move.mv !== undefined ? move.mv : move.mv0 + (move.mv1 - move.mv0) * Math.pow(frac, 1.3); p.frac = frac; if(this.wt==='hm'&&comboIdx===-2)p.mv=Math.max(0,p.mv-(p.spinRawSpent||0));
    const dm = m.iv ? this.aimDist(p) : Math.hypot(m.x - p.x, m.z - p.z), toM = Math.atan2(m.x - p.x, m.z - p.z);
    if (this.lock && m.state !== 'dead' && (move.shot || dm < 10)) p.yaw = this.aimYawAt(p); else if (hasMv) p.yaw = myaw;
    // The lance blast spends its shell on the press (the coop ledger counts it here too).
    if (this.wt === 'ln' && move.blast) { p.shellAmmo = Math.max(0, (p.shellAmmo || 0) - 1); if (!p.shellReloadAt) p.shellReloadAt = this.clock + 3; }
    if (!move.shot && !move.riposte && !move.blast) this.sound(p.mv > 1.5 || this.wt === 'gs' ? 'swingH' : 'swing');
  }
  // Lance blast (user 2026-12-21): goes off just past the tip; a finisher's second blast is bigger.
  // One downward hitscan, not a forward thrust. Aim at the closest exposed
  // surface under the muzzle. A miss still discharges, never a delayed hit.
  skySalvo(a) {
    const p=this.p,m=this.m;
    const x=p.x+Math.sin(p.yaw)*a.drop,z=p.z+Math.cos(p.yaw)*a.drop;
    let top=null,score=Infinity;
    for(const part of this.hitParts()){
      if(!isIvPart(part.n)&&(m.state==='dead'||m.under||m.air))continue;
      const [lo,hi]=this.partBand(part.n);
      const d=Math.hypot(x-part.x,z-part.z);
      if(lo>4.45 || d>part.r+a.radius || d-part.r>=score)continue;
      score=d-part.r;
      const k=Math.min(1,part.r/Math.max(.001,d));
      top={part:part.n,x:part.x+(x-part.x)*k,z:part.z+(z-part.z)*k,y:Math.min(hi,3.1)};
    }
    const target=top||{x,y:.08,z};
    this.emit('skyShot',{playerId:p.id,...target});
    this.sound('cannon');
    this.burst('fire',target.x,target.y,target.z,27,8,.46);
    this.burst('spark',target.x,target.y,target.z,19,9,.34,0);
    if(!top)return;
    if(!isIvPart(top.part))this.emit('counterContact',{playerId:p.id,weapon:'ln',power:true,...top,hit:0});
    this.hitMonster(top.part,this.atk*p.mv*DMG_SCALE,top.x,top.z,p.mv,moveIdOf(p),undefined,top.y);
  }
  lanceBlast(a, i, n) {
    const p = this.p, big = a.finisher && i === n - 1, x = p.x + Math.sin(p.yaw) * LANCE_BLAST.at, z = p.z + Math.cos(p.yaw) * LANCE_BLAST.at;
    this.burst('fire', x, 1.1, z, big ? 56 : 36, big ? 13 : 9, big ? .85 : .6);
    this.burst('spark', x, 1.1, z, big ? 22 : 14, big ? 11 : 9, .3, 0);
    this.burst('dust', x, .3, z, big ? 18 : 10, big ? 7 : 5, .75, 0);
    this.emit('shake', { amount: big ? .42 : a.finisher ? .3 : .26, source: 'friendlyProc', playerId: p.id });
    this.sound('cannon');
  }
  updPlayer(dt, {recovery = false} = {}) {
    const p = this.p, W = this.W, inp = p.input;
    if(p.weapon==='ln' && p.shellReloadAt>0 && this.clock+1e-9>=p.shellReloadAt){p.shellAmmo=Math.min(shellCapacity(p),(p.shellAmmo||0)+1);p.shellReloadAt=p.shellAmmo<shellCapacity(p)?p.shellReloadAt+3:0;}
    if(p.state!=='roll')delete p.rollShot;
    if(p.cross && (p.state!=='atk'||!p.cur?.riposte))delete p.cross;
    if(p.comboStage!==undefined&&['hit','down','stun','dead'].includes(p.state))p.comboStage=0;
    if(recovery || this.over || p.comboWeapon && (p.comboWeapon!==this.wt || !['idle','atk'].includes(p.state))) this.clearCombo();
    if(p.comboGrace!==undefined){p.comboGrace-=dt;if(p.comboGrace<=1e-9){delete p.comboGrace;delete p.comboWeapon;}}
    if (p.finUsed && this.m.state !== 'topple' && this.m.hold !== 'trap') delete p.finUsed;
    if (!recovery && !this.over && (p.state === 'idle' || this.canLink()) && this.finishReady(p)) {
      const queued = p.state === 'atk' && p.comboNext && p.comboNext !== true && p.comboNext.button === 1;
      if (queued || this.take('heavy')) { delete p.comboNext; this.startFinish(); }
    }
    // Collapse repeated normal press edges to ONE successor, retained only for
    // this action. An edge arriving at/after its original 260ms deadline is not
    // admitted by step(), including while local hitstop pauses this updater.
    if(!recovery && !this.over && p.state==='atk' && p.combo>=0 && p.comboWeapon===this.wt){
      const a=this.take('attack'),b=this.take('heavy');
      if(!p.comboNext && (a||b))p.comboNext=a?true:{button:1};
    }
    if (p.bite > 0) { p.t += p.state === 'atk' ? dt * GS_BITE.rate : dt; p.bite = Math.max(0, p.bite - dt); } else p.t += dt; p.inv = Math.max(0, p.inv - dt); p.stDelay -= dt;
    // The dodged attack's remaining active frames cannot catch the roll's tail.
    if (p.dodgeSafe !== undefined) { p.dodgeSafe -= dt; if (p.dodgeSafe <= 1e-9) delete p.dodgeSafe; }
    if (p.snare !== undefined) { p.snare -= dt; if (p.snare <= 0) delete p.snare; }
    const fx = Math.sin(inp.aimYaw), fz = Math.cos(inp.aimYaw);
    let wx = fx * inp.moveZ / 127 - fz * inp.moveX / 127, wz = fz * inp.moveZ / 127 + fx * inp.moveX / 127; const ml = Math.hypot(wx, wz), hasMv = ml > .15, myaw = hasMv ? Math.atan2(wx, wz) : p.yaw;
    if (hasMv) { wx /= ml; wz /= ml; }
    const wade = mudUnder(mudSpots(this.q), p.x, p.z) >= 0 ? MUD.hunt : 1;
    const walk = (sp) => { if (!hasMv) { p.moving = 0; return; } p.yaw = turn(p.yaw, myaw, 14 * dt); const v = sp * (p.snare > 0 ? .45 : 1) * wade * Math.min(1, ml) * dt; if (wade < 1 && this.tick % 14 === 0) this.burst(mudLook(this.def.biome).fx, p.x, .2, p.z, 3, 1.5, .4, 0); p.x += wx * v; p.z += wz * v; p.walk += v; p.moving = sp / W.speed; };
    if (!recovery && p.healLeft > 0) { const h = Math.min(p.healLeft, healRate(p.maxHp) * dt); p.healLeft -= h; p.hp = Math.min(p.maxHp, p.hp + h); }
    if (!recovery && p.rh !== undefined) tickRed(p, dt, this.clock, mealRed(p));
    // B decision is local-owner simulation state, bounded to one pending press.
    // No speculative attack: tap fires on release; charge begins after 180ms.
    if ((this.wt === 'gs' || this.wt === 'kt') && !recovery) {
      if (p.bPending) {
        const canLink=p.state==='idle'||this.canLink();
        // Preserve existing defensive priority before resolving a delayed B.
        if(canLink && p.buffer.roll>0 && !hasMv && this.wt==='ln'){this.take('roll');this.raiseLanceGuard();}
        else if(canLink && p.buffer.roll>0 && p.st>=W.rollCost){this.take('roll');this.startRoll(myaw);}
        else if(p.state==='idle' && p.buffer.potion>0 && canDrink(p)){
          this.take('potion');this.clearCombo();delete p.bPending;if(spendDrink(p))p.megaDrink=1;else delete p.megaDrink;p.state='drink';p.t=0;this.sound('potion');
        }
      }
      if (p.bPending) {
        p.bPending.time += dt;
        if (!inp.heavyHeld || p.bPending.time > .18 + 1e-9) {
          const b = p.bPending; delete p.bPending;
          if (p.state === 'idle' || this.canLink()) {
            if (!inp.heavyHeld && (Number.isFinite(inp.heavyHoldMs)?inp.heavyHoldMs/1000:b.time) <= .18 + 1e-9) {
              const node=b.toNode??(p.state==='atk'&&p.combo>=0?W.combo.next[p.combo][1]:3);
              this.startAtk(W.light[node]||W.combo.moves[node],0,node,myaw,hasMv);
            } else this.beginCharge(myaw,hasMv);
          }
        }
      }
    }
    if (p.dv && p.state !== 'roll') { delete p.dv; delete p.dv2; }
    if (p.spr !== undefined && p.state !== 'idle') delete p.spr;
    if (p.just !== undefined) {
      if (recovery || !(p.state === 'roll' || p.state === 'idle' || p.state === 'guard' && this.wt === 'ln')) delete p.just;
      else if (p.buffer.attack > 0 || (this.wt!=='kt' && p.buffer.heavy > 0)) {
        const power = p.buffer.heavy > 0;
        this.take('attack'); this.take('heavy'); this.startCounter(myaw, hasMv, power);
      }
      else { p.just -= dt; if (p.just <= 1e-9) delete p.just; }
    }
    switch (p.state) {
      case 'idle': {
        const sprint = inp.sprint && hasMv && p.st > 1; if (sprint) { p.st -= 11 * dt * charmStamina(p) * spiritStamina(p, this.clock); p.stDelay = .5; p.spr = (p.spr || 0) + dt; } else if (p.spr !== undefined) delete p.spr;
        walk(W.speed * (sprint ? 1.45 : 1) * swarmSpeed(p, this.clock));
        if (this.wt === 'ln' && !hasMv && this.take('roll')) { this.raiseLanceGuard(); break; }
        if (this.take('roll')) { if (p.st >= W.rollCost) { // The sprint dive (dive.js) is off (user 2026-12-21: it read as falling over mid-roll); a sprint dodge is a plain roll.
          this.startRoll(myaw); break; } this.emit('tired', { playerId: p.id }); }
        if (this.take('potion') && canDrink(p)) { this.clearCombo();delete p.bPending; if (spendDrink(p)) p.megaDrink = 1; else delete p.megaDrink; p.state = 'drink'; p.t = 0; this.sound('potion'); break; }
        if (this.take('attack')) { this.startCombo(0, myaw, hasMv); if(this.wt==='gs' && inp.attackHeld) p.guardArm=true; break; }
        if (this.take('heavy')) this.startHeavy(myaw, hasMv);
        break;
      }
      case 'guard': {
        if(recovery){p.state='idle';delete p.guardRelease;break;}
        if(W.parry){
          if(p.t>=W.parry.recovery){p.state='idle';p.t=0;}
          break;
        }
        walk(W.speed*.35);
        if(this.lock && this.m.state!=='dead') p.yaw=turn(p.yaw,Math.atan2(this.m.x-p.x,this.m.z-p.z),8*dt);
        if((this.wt!=='ln'||hasMv) && this.take('roll') && p.st>=W.rollCost){delete p.guardRelease;this.startRoll(myaw);break;}
        // Lance: heavy from the guard braces straight into the charge (shield stays up).
        if(this.wt==='ln' && p.just===undefined && this.take('heavy')){delete p.guardRelease;this.beginCharge(myaw,hasMv);p.t=LANCE_GUARD.just+1e-3;break;}
        // Lance (user 2026-12-22): only the dodge held in place keeps the shield up; attack no longer guards.
        if(this.wt==='ln' ? inp.dodgeHeld : inp.attackHeld) delete p.guardRelease;
        else {p.guardRelease=(p.guardRelease||0)+dt;if(p.guardRelease>=.12-1e-9){p.state='idle';p.t=0;delete p.guardRelease;}}
        p.x+=p.kbx*dt;p.z+=p.kbz*dt;p.kbx*=.7;p.kbz*=.7;
        break;
      }
      case 'charge': {
        if (recovery) { p.state = 'idle'; p.spin = 0; break; }
        // Hammer held past spinAt: the spin (stamina drains), released into the bat swing.
        const spinning = W.bat && p.t >= W.heavy.spinAt - 1e-9;
        if(this.wt==='kt')p.moving=0;else walk(W.speed * (spinning ? W.spinMove : W.chargeMove ?? .35)); const m = this.m; if (this.lock && m.state !== 'dead') p.yaw = turn(p.yaw, this.aimYawAt(p), 8 * dt);
        const fr = clamp(p.t / (W.dance?.charge || W.heavy.charge), 0, 1), lv = spinning ? 4 : Math.floor(fr * 3 + .001); if (lv > p.clv) { p.clv = lv; this.sound('charge'); this.burst('spark', p.x, 1.4, p.z, spinning ? 10 : 5, spinning ? 5 : 3, .3, 0); }
        if (this.take('roll') && p.st >= W.rollCost) { this.startRoll(myaw); break; }
        if (spinning) { p.st = Math.max(0, p.st - W.heavy.spinCost * dt * spiritStamina(p, this.clock)); p.stDelay = .8;
          if((p.spinSpent||0)<.2-1e-9 && p.t >= (p.spinNext??1.7)){p.spinNext=p.t+.35;const f=clamp((p.t-W.heavy.spinAt)/W.bat.spinFull,0,1),mv=lerp(W.bat.mv0,W.bat.mv1,Math.pow(f,1.3))*.05,old=p.mv;p.mv=mv;p.spinContact=true;const hit=this.meleeHit(W.spinHit);delete p.spinContact;p.mv=old;if(hit){p.spinSpent=Math.min(.2,(p.spinSpent||0)+.05);p.spinRawSpent=(p.spinRawSpent||0)+mv;}}
        }
        if (spinning && (!inp.heavyHeld || p.st <= 1e-9)) this.startAtk(W.bat, clamp((p.t - W.heavy.spinAt) / W.bat.spinFull, 0, 1), -2, myaw, false);
        else if (W.dance && !inp.heavyHeld) this.releaseDual(fr,myaw,false);
        else if (!inp.heavyHeld) {
          // Lance (2026-12-21): a tap fires a shell from the opened muzzle (or a
          // plain thrust when empty); a real hold releases the armoured dash.
          if (this.wt === 'ln' && p.t <= LANCE_SHOT.tap + 1e-9) { const node = p.shellAmmo > 0 ? 3 : 7; this.startAtk(W.combo.moves[node], 0, node, myaw, false); }
          else this.startAtk(W.heavyFull && fr >= 1 - 1e-9 ? W.heavyFull : W.heavy, fr, -1, myaw, false);
        }
        break;
      }
      case 'atk': {
        // Recovery consumes no offensive command, hit or arrow, including a
        // previously started action. Mark it spent so resume cannot replay it.
        if (recovery) { p.hits = p.cur?.multi || 1; if (p.t >= (p.cur?.dur ?? 0)) { p.state = 'idle'; p.spin = 0; } break; }
        if(p.shellAt!=null){
          this.clearCombo();
          if(this.wt==='ln' && this.take('roll')) { delete p.shellKick;delete p.shellAt;this.raiseLanceGuard(); break; }
          // Recoil is actual hunter travel, bounded by the common body,
          // obstacle and arena constraints below. No stun or forced damage.
          if(p.shellKick>0){
            const travel=p.shellKick*dt;
            p.x-=Math.sin(p.yaw)*travel;p.z-=Math.cos(p.yaw)*travel;
            p.shellKick*=Math.exp(-13*dt);
          }
          if(p.t>=p.cur.dur){p.state='idle';p.spin=0;delete p.shellAt;delete p.shellKick;delete p.fin;}
          break;
        }
        if(p.guardArm){
          if(!inp.attackHeld) delete p.guardArm;
          else if(p.t>=(this.wt==='ln'?LANCE_GUARD.arm:.20)-1e-9){this.clearCombo();delete p.guardArm;p.state='guard';p.t=0;p.spin=0;p.kbx=p.kbz=0;break;}
        }
        const a = p.cur, n = a.multi || 1;
        if (a.orbit) this.orbitCut(a,dt);
        else if (a.sw === 'spin') { if (p.t > a.h0 && p.t < a.h1) this.advance(a.lunge / (a.h1 - a.h0) * dt); p.spin = clamp((p.t - a.h0) / (a.h1 - a.h0), 0, 1) * TAU * 2; }
        else if (a.dash) { if (p.t < a.h1) this.advance(lerp(a.dash[0], a.dash[1], p.frac) / a.h1 * dt); }
        else if (this.wt==='gs' && p.combo>=3 && a.lunge && p.t-dt<a.h0) {
          // Brace, then transfer weight with the cut. Integrate across contact.
          const step=t=>{const u=clamp((t/a.h0-.42)/.58,0,1);return u*u*(3-2*u);};
          this.advance(a.lunge*(step(p.t)-step(p.t-dt)));
        }
        else if(a.draw && p.t-dt<a.h0){
          // Plant at contact, including a fractional last step.
          const step=t=>{const u=clamp(t/a.h0,0,1);return u*u*(3-2*u);};
          this.advance(lerp(a.lunge,a.fullStep,p.frac)*(step(p.t)-step(p.t-dt)));
        }
        else if (a.lunge && p.t < a.h0) this.advance(a.lunge / a.h0 * dt);
        if(a.riposte)this.crossCutStep(a,dt);
        if(a.moon)this.moonStep(a,dt);
        while (p.hits < n) {
          const ht = n > 1 ? a.h0 + (a.h1 - a.h0) * p.hits / (n - 1) : a.h0; if (p.t < ht) break;
          if(a.sky){ this.skySalvo(a); p.hits++; }
          else if (a.blast) { this.lanceBlast(a, p.hits, n); this.meleeHit(a); p.hits++; }
          else if (a.shot) { this.fireArrow(); p.hits++; }
          else if (n > 1) { this.meleeHit(a); p.hits++; }
          else if (this.meleeHit(a) || p.t > a.h1) p.hits++; else break;
        }
        if (a.dance) {
          // Flurry: after the first round (paid on release) stamina drains while it runs.
          if ((p.dl | 0) > 1) { p.st = Math.max(0, p.st - W.dance.drain * dt * charmStamina(p) * spiritStamina(p, this.clock)); p.stDelay = .8; }
          if (this.take('heavy')) p.dlStop = 1;
          if ((p.dl | 0) > 1 && this.take('roll') && p.st >= W.rollCost) { this.startRoll(myaw); break; }
          if (p.t >= a.dur && this.m.state !== 'dead' && !this.over && flurryGoes(p, this.clock)) { const n = (p.dl | 0) + 1; this.startAtk(W.dance, 1, -3, p.yaw, false); p.dl = n; break; }
        }
        if (this.canLink()) {
          if (this.wt === 'ln' && !hasMv && this.take('roll')) { this.raiseLanceGuard(); break; }
          if (this.take('roll')) { if (p.st >= W.rollCost) { this.startRoll(myaw); break; } this.emit('tired', { playerId: p.id }); }
          if (p.combo>=0 && p.comboNext) { const button=p.comboNext===true?0:p.comboNext.button; if(button===1)this.startHeavy(myaw,hasMv);else this.startCombo(0,myaw,hasMv);break; }
          if (a.shot && this.take('attack')) { this.startCombo(0, myaw, hasMv); break; }
          if (this.take('heavy')) { this.startHeavy(myaw, hasMv); break; }
        }
        if (p.t >= a.dur) { p.state = 'idle'; p.spin = 0; delete p.counter; delete p.fin; delete p.dl; delete p.dlStop; if(p.combo>=0 && p.comboWeapon===this.wt && !this.over)p.comboGrace=.15; }
        break;
      }
      case 'roll': {
        if(p.rollShot&&!p.rollShot.done&&p.t>=p.rollShot.at&&!recovery){p.rollShot.done=true;this.fireArrow('rollshot',p.rollShot.mv,p.rollShot.yaw);}
        if (p.dv) { const v = diveSpeed(p.t) * dt; p.x += Math.sin(p.yaw) * v; p.z += Math.cos(p.yaw) * v; if (!p.dv2 && p.t >= DIVE.air) { p.dv2 = 1; this.emit('diveLand', { playerId: p.id, x: p.x, z: p.z }); this.burst('dust', p.x, .2, p.z, 10, 4, .5, 0); } if (p.t >= DIVE.dur) { p.state = 'idle'; delete p.dv; delete p.dv2; } break; }
        const k = p.t / .62, v = 12.5 * (1 - k * .65) * dt; p.x += Math.sin(p.yaw) * v; p.z += Math.cos(p.yaw) * v;
        if (p.t >= .62) {p.state = 'idle';delete p.rollShot;}
        break;
      }
      case 'drink': if (recovery) { p.state = 'idle'; p.drank = false; break; } if (p.t > .55 && !p.drank) { p.drank = true; p.healLeft += potionHeal(p.maxHp) * charmPotion(p) * (p.megaDrink ? MEGA.heal : 1); this.burst('heal', p.x, 1.2, p.z, 10, 2, .7, -2); if (p.megaDrink) { p.st = 100; this.burst('heal', p.x, 1.6, p.z, 16, 3.5, .9, -3); this.toast('mega_drink', 'good'); } } if (p.t >= 1.25) { p.state = 'idle'; p.drank = false; delete p.megaDrink; } break;
      case 'hit': p.x += p.kbx * dt; p.z += p.kbz * dt; p.kbx *= .9; p.kbz *= .9; if (p.t >= .42) p.state = 'idle'; break;
      case 'down': p.x += p.kbx * dt; p.z += p.kbz * dt; p.kbx *= .92; p.kbz *= .92;
        if (p.t >= TECH.min && !this.over && p.st >= W.rollCost && this.take('roll')) { const m = this.m, away = m ? Math.atan2(p.x - m.x, p.z - m.z) : p.yaw; p.kbx = p.kbz = 0; this.startRoll(hasMv ? myaw : away, true); this.emit('tech', { playerId: p.id, x: p.x, z: p.z }); this.burst('dust', p.x, .3, p.z, 8, 3, .4, 1); break; }
        if (p.t >= 1.15 * (p.charm === 'antler' ? CHARM.getUp : 1)) { p.state = 'idle'; p.inv = .7; } break;
      case 'stun': if (p.t >= 1.25) {p.state = 'idle';delete p.guardBroken;} break;
      case 'dead': if (!recovery && p.t >= 2.3 && !this.over && !p.out) { p.state = 'idle'; delete p.gu; p.hp = p.maxHp; p.st = 100; p.potions = POTIONS; p.x = 0; p.z = -34; p.yaw = 0; p.inv = 2.5; this.emit('respawn', { playerId: p.id }); } break;
    }
    if (!recovery) { this.updGather(p, dt); this.updSwarm(p); if (!this.network) this.updPush(p, dt); }
    if (p.stDelay <= 0 && p.state !== 'roll' && p.state !== 'charge' && p.state !== 'guard') p.st = Math.min(100, p.st + 26 * dt * dewRegen(p, this.clock) * mealRegen(p) * swarmRegen(p, this.clock));
    p.st = Math.max(0, p.st);
    // body collision with the monster
    const m = this.m;
    const crossing=p.state==='atk' && (p.cur?.riposte || (p.cur?.moon && p.moon?.cross && p.t>.07)) && p.t<p.cur.land;
    if (!crossing && m.y < 1.2 && !m.under && p.state !== 'dead') for (const c of this.mParts()) {
      // Let hunters step between the spades and under the raised jaw
      // to get back inside the rim, without walking through the trunk.
      if ((this.q.mon==='lantern'||this.q.mon==='crab') && c.n==='arms') continue; // duck beneath the gate
      // Duck under the throats; a turning jaw must not push the hunter into a jet.
      if(this.q.mon==='rime' && (c.n==='arms'||m.rimePlan && c.n==='head'))continue;
      if((this.q.mon==='mole'||this.q.mon==='goby'||this.q.mon==='eater'||this.q.mon==='owl'||this.q.mon==='cobra'||this.q.mon==='shark'||this.q.mon==='mandrill'||this.q.mon==='caiman'||this.q.mon==='scarab'||this.q.mon==='sickle'||this.q.mon==='chord'||this.q.mon==='walrus'||this.q.mon==='lotus'||this.q.mon==='ram'||this.q.mon==='opal'||this.q.mon==='jade'||this.q.mon==='forge'||this.q.mon==='orchid'||this.q.mon==='bell'||this.q.mon==='ray') && (c.n==='head'||c.n==='arms'||c.n==='tail'))continue;
      if(this.q.mon==='atlas' && (c.n==='arms'||c.n==='head'))continue;
      if(this.q.mon==='crane' && (c.n==='arms'||c.n==='head'))continue;
      if(this.q.mon==='moth' && (c.n==='arms'||c.n==='tail'))continue;
      if(this.q.mon==='golem' && (c.n==='head'||c.n==='arms'))continue;
      if(this.q.mon==='hydra' && (c.n==='head' || c.n==='arms' && m.hydraPlan?.jets))continue;
      if(this.q.mon==='mammoth' && c.n==='head' && c.r<this.def.scale)continue;
      // While curled the snout and claws are inside the rolling shell.
      if(this.q.mon==='pangolin' && (c.n==='arms'||(m.pangoPlan?.legs||m.pangoPlan?.lines) && c.n==='head'))continue;
      if (this.q.mon==='toad' && (c.n==='arms'||c.n==='head' && c.r<this.def.scale))continue;
      if (m.lanternPlan?.dir && c.n==='head' && c.r<.8*this.def.scale)continue;
      if (this.q.mon==='wyrm' && (c.n==='arms' || c.n==='head' && m.wyrmPlan?.ring)) continue;
      // Exposed fingers are targets, not walls trapping the hunter in the jab.
      if (c.n==='arms' && m.scorpPlan && m.ak==='stomp') continue;
      if (c.n === 'legs' || c.n === 'tail') continue; const dx = p.x - c.x, dz = p.z - c.z, dd = Math.hypot(dx, dz), rr = c.r * .82 + .35;
      if (dd < rr && dd > .001) { p.x = c.x + dx / dd * rr; p.z = c.z + dz / dd * rr; }
    }
    pushOut(p, pillarSpots(this.q), this.pd, .6);
    this.clampArena(p, this.R);
  }
  // Arena gathering spots (gather.js): stand on a ready one for GATHER.need s while free to act.
  updGather(p, dt) {
    if (p.dew !== undefined && p.dew <= this.clock) delete p.dew;
    if (p.ore !== undefined && p.ore <= this.clock) delete p.ore;
    const sp = gatherSpots(this.q), i = sp.length && !this.over && p.state === 'idle' ? gatherAt(sp, p, this.clock) : -1;
    if (i < 0) { delete p.gp; return; }
    if (!p.gp || p.gp.i !== i) p.gp = { i, t: 0 };
    p.gp.t += dt; if (p.gp.t < GATHER.need - 1e-9) return;
    delete p.gp; (p.gat ||= {})[i] = this.clock + GATHER.back;
    const k = sp[i].k;
    if (k === 'herb') { p.healLeft += GATHER.heal; this.burst('heal', p.x, 1.2, p.z, 10, 2, .7, -2); }
    else if (k === 'dew') { p.st = 100; p.dew = this.clock + GATHER.dew; this.burst('spark', p.x, 1.2, p.z, 10, 3, .5, -1); }
    else { p.ore = this.clock + GATHER.ore; this.burst('dust', p.x, 1, p.z, 10, 3, .5, 0); }
    this.emit('gather', { playerId: p.id, i, k }); this.sound('potion'); this.toast('gat_' + k, 'good');
  }
  // Glow moth swarms (swarm.js): run or roll through one to catch it.
  updSwarm(p) {
    if (p.swT !== undefined && p.swT <= this.clock) delete p.swT;
    if (p.vgT !== undefined && p.vgT <= this.clock) delete p.vgT;
    if (this.over || p.state === 'dead' || p.state === 'down') return;
    const cs = swarmCentres(this.q); if (!cs.length) return;
    const i = swarmAt(cs, p.sw, p.x, p.z, this.clock); if (i < 0) return;
    (p.sw ||= {})[i] = +(this.clock + SWARM.back).toFixed(3);
    const k = cs[i].k;
    if (k === 'heal') p.healLeft += SWARM.heal;
    else if (k === 'swift') p.swT = +(this.clock + SWARM.dur).toFixed(3);
    else p.vgT = +(this.clock + SWARM.dur).toFixed(3);
    this.burst(k === 'heal' ? 'heal' : k === 'swift' ? 'just' : 'poison', p.x, 1.3, p.z, 12, 3, .6, -1);
    this.emit('swarm', { playerId: p.id, i, k }); this.sound('potion'); this.toast('sw_' + k, 'good');
  }
  advance(v) { const p = this.p; p.x += Math.sin(p.yaw) * v; p.z += Math.cos(p.yaw) * v; }
  // Lance (user 2026-12-21): dodge pressed with no direction raises the shield instead of
  // rolling, held while the dodge button stays down (attack-hold still raises it too).
  raiseLanceGuard() {
    const p = this.p; this.clearCombo(); delete p.guardArm; delete p.bPending; delete p.guardRelease;
    p.state = 'guard'; p.t = 0; p.spin = 0; p.kbx = p.kbz = 0;
  }
  startRoll(yaw, tech = false) {
    const p=this.p;
    if(!tech && this.wt==='kt' && Math.hypot(p.input.moveX,p.input.moveZ)<=127*.15){
      this.clearCombo();delete p.just;delete p.counter;delete p.bPending;
      p.st-=this.W.rollCost*charmStamina(p)*spiritStamina(p,this.clock);p.stDelay=.85;
      p.state='guard';p.t=0;p.spin=p.moving=p.kbx=p.kbz=p.clv=0;
      if(this.lock)p.yaw=this.aimYawAt(p);
      return;
    }
    const shot=this.wt==='bow'&&p.state==='atk'&&p.combo>=0&&p.combo<3&&p.cur?.shot&&p.hits>0&&this.canLink()&&!(p.rollShotCD>this.clock)?{mv:BOW_ROLL_MV[p.combo],yaw:p.input?.aimYaw??p.yaw,stage:p.combo+1}:null; this.clearCombo();delete p.rollShot;if(shot){p.rollShot={...shot,at:.16,done:false};p.rollShotCD=this.clock+.8;p.attackTick=Math.round(this.network?.viewTick??this.tick);p.comboStage=shot.stage===3?4:shot.stage+1;this.emit('comboStage',{playerId:p.id,stage:p.comboStage,branch:'dodge-shot',finisher:shot.stage===3});} delete p.justRoll; delete p.counter; delete p.guardArm; delete p.guardRelease; delete p.bPending; delete p.dv; delete p.dv2; p.state = 'roll'; p.t = 0; p.yaw = yaw; p.st -= this.W.rollCost * charmStamina(p) * spiritStamina(p, this.clock); p.stDelay = .7; p.inv = Math.max(p.inv, .38); p.spin = 0; p.clv = 0; this.sound('roll'); this.burst('dust', p.x, .2, p.z, 4, 2, .4, 0); }
  // Sprint dive (dive.js): a longer roll with longer i-frames that ends lying flat.
  startDive(yaw) {
    const p = this.p; this.clearCombo(); delete p.rollShot; delete p.justRoll; delete p.counter; delete p.guardArm; delete p.guardRelease; delete p.bPending; delete p.spr; delete p.dv2;
    p.state = 'roll'; p.dv = 1; p.t = 0; p.yaw = yaw; p.st -= this.W.rollCost * DIVE.cost * charmStamina(p) * spiritStamina(p, this.clock); p.stDelay = 1.1; p.inv = Math.max(p.inv, DIVE.iframe); p.spin = 0; p.clv = 0;
    this.emit('dive', { playerId: p.id, x: p.x, z: p.z }); this.sound('roll'); this.burst('dust', p.x, .2, p.z, 7, 3, .45, 0);
  }
  // Hunter spirit (2026-12-16): spirit.js. Releasing never touches state or timing, it
  // only starts the stand; a light stagger is shrugged off on the spot.
  gainSpirit(n) { const p = this.p; if (addSpirit(p, n, this.clock)) { this.emit('spiritFull', { playerId: p.id }); this.toast('spirit_full', 'good'); } }
  releaseSpirit() {
    const p = this.p; if (!canRelease(p, this.clock)) return false;
    p.sp = 0; p.spT = this.clock + SPIRIT.dur; if (p.state === 'hit') { p.state = 'idle'; p.t = 0; } p.inv = Math.max(p.inv, .3);
    this.emit('spirit', { playerId: p.id, x: p.x, z: p.z }); this.sound('counter'); this.burst('counter', p.x, 1.1, p.z, 18, 6, .5, 3);
    return true;
  }
  perfectDodge(sx, sz) {
    const p = this.p; this.gainSpirit(SPIRIT.just); p.justRoll = true; p.just = JUST_WINDOW; p.dodgeSafe = JUST_SAFE; // a dodge always costs its stamina (user 2026-12-21): no refund here
    // Solo only: a coop owner never bends its own fixed clock.
    if (!this.network) this.slow = Math.max(this.slow, JUST_SLOW);
    this.emit('just', { playerId: p.id, x: p.x, z: p.z, sx, sz }); this.sound('just');
  }
  startCrossCut(draw=false) {
    const p=this.p,m=this.m;
    const dx=m.x-p.x,dz=m.z-p.z,dist=Math.hypot(dx,dz);
    const yaw=dist>.01?Math.atan2(dx,dz):p.yaw;
    this.startAtk(draw?this.W.drawCounter:this.W.riposte,draw?p.frac:1,-1,yaw,false);
    delete p.just;p.counter=true;p.yaw=yaw;
    // Freeze the cut line at impact, not the monster: no homing past a miss.
    const clearance=clamp(this.def.dims.bw*this.def.scale+1.55,2.6,4.1);
    const travel=Math.min(dist+clearance,14);
    p.cross={x:p.x,z:p.z,yaw,dx:Math.sin(yaw)*travel,dz:Math.cos(yaw)*travel};
  }
  crossCutStep(a,dt) {
    const p=this.p,c=p.cross;if(!c)return;
    const ease=u=>u*u*(3-2*u);
    if(p.t-dt<a.land){
      const f=ease(clamp(p.t/a.land,0,1));
      p.x=c.x+c.dx*f;p.z=c.z+c.dz*f;
    }
    const turnTo=Math.atan2(this.m.x-p.x,this.m.z-p.z);
    if(p.t>=a.land && p.t<=a.h0+dt){
      // Unwrap around the previous target so crossing the ±π seam never flips the turn.
      c.turn??=angDiff(turnTo,c.yaw);
      c.turn+=angDiff(turnTo,c.yaw+c.turn);
      p.yaw=c.yaw+c.turn*ease(clamp((p.t-a.land)/(a.h0-a.land),0,1));
    }
    if(p.t>=a.land && p.t-dt<a.land)this.burst('dust',p.x,.1,p.z,7,3,.25,0);
    if(p.t>=a.h0 && p.t-dt<a.h0){
      this.emit('counter',{playerId:p.id,weapon:'kt',x:p.x,z:p.z});
      this.sound('counter');
    }
  }
  // Use only the current replicated target and a bounded tangential step.
  // No warp, added iframe or direct damage: the five original melee samples
  // can miss. The normal part, obstacle and arena solvers run after this.
  orbitCut(a,dt) {
    const p=this.p,m=this.m,t=p.t;
    const phase=clamp((t-a.h0)/(a.h1-a.h0),0,1);
    p.spin=TAU*2*phase;
    if(t>a.h1||m.state==='dead'||m.under)return;
    const dx=m.x-p.x,dz=m.z-p.z,r=Math.hypot(dx,dz),near=Math.max(1.65,Math.min(5.5,(this.def.scale||1)*2.3));
    if(r<.001||r>near+4.2||m.air){
      if(t<a.h0)this.advance(dt*7);
      return;
    }
    const nx=dx/r,nz=dz/r;
    const forward=clamp((r-near)*12,-3, t<a.h0?14:5);
    const speed=Math.min(12,r*4.9)*Math.sin(PI*phase);
    p.x+=dt*(nx*forward+nz*speed);
    p.z+=dt*(nz*forward-nx*speed);
    if(phase>0)p.yaw=Math.atan2(m.x-p.x,m.z-p.z);
  }
  startCounter(myaw, hasMv, power=false) {
    const p = this.p, m = this.m, W = this.W; delete p.just; delete p.bPending; delete p.heavyPressAt; delete p.heavyReleasedAfter;
    this.startAtk((power && W.powerCounter) || W.dodgeCounter || W.heavy, COUNTER_FRAC[this.wt] ?? 1, -1, myaw, hasMv); p.counter = true;
    if (m.state !== 'dead' && (W.heavy.shot || Math.hypot(m.x - p.x, m.z - p.z) < 14)) p.yaw = this.aimYawAt(p);
    if (p.cur?.moon) this.moonStart(myaw,hasMv);
    this.emit('counter', { playerId: p.id, weapon: this.wt, x: p.x, z: p.z }); this.sound('counter');
  }
  // A forward input near the monster clears its back; otherwise open distance.
  moonStart(myaw,hasMv) {
    const p=this.p,m=this.m,dx=m.x-p.x,dz=m.z-p.z,r=Math.hypot(dx,dz);
    const yaw=r>.01?Math.atan2(dx,dz):p.yaw,nx=Math.sin(yaw),nz=Math.cos(yaw);
    const reach=clamp((this.def.dims?.bw||1.4)*this.def.scale+2.25,3.6,5.3);
    const behind=Math.hypot(m.x+nx*reach,m.z+nz*reach);
    const cross=hasMv && Math.cos(myaw-yaw)>.45 && r>.1 && r<=6 &&
      !m.air && !m.under && m.state!=='dead' && behind<this.R-.5;
    const length=cross?r+reach:-4.8;
    p.moon={cross,yaw,dx:nx*length,dz:nz*length};
  }
  moonStep(a,dt) {
    const p=this.p,c=p.moon;if(!c)return;
    // Travel early enough to shoot back at the rear. Integrate deltas so walls
    // can stop the hunter; never snap to an absolute landing coordinate.
    const ease=t=>{const u=clamp((t-.04)/(a.land-.04),0,1);
      return c.cross ? 1-(1-u)**5*(1+5*u) : u*u*(3-2*u);};
    const delta=ease(p.t)-ease(p.t-dt);
    p.x+=c.dx*delta;p.z+=c.dz*delta;
    const u=clamp((p.t-.08)/.37,0,1);
    if(p.t<a.h0)p.yaw=c.yaw+(c.cross?PI*u*u*(3-2*u):0);
  }
  startCombo(button,myaw,hasMv) {
    const p=this.p,W=this.W,linked=p.combo>=0&&(p.state==='atk'||p.comboGrace>0);
    let node=W.combo ? (linked?W.combo.next[p.combo][button]:button===0?0:3) : linked?(p.combo+1)%W.light.length:0;
    if(this.wt==='ln' && button===1 && !(p.shellAmmo>0))node=7;
    this.startAtk(W.light[node] || W.combo?.moves[node],0,node,myaw,hasMv);
  }
  beginCharge(myaw,hasMv){const p=this.p;if(this.wt==='hm'){p.spinSpent=0;p.spinRawSpent=0;p.spinNext=1.7;p.spinActionTick=Math.round(this.network?.viewTick??this.tick);}this.clearCombo();delete p.rollShot;p.state='charge';p.t=0;p.clv=0;if(hasMv)p.yaw=myaw;}
  releaseDual(fr,myaw,hasMv){
    const p=this.p,W=this.W,full=fr>=1-1e-8 && p.st>=W.dance.cost;
    const move=full?W.dance:W.heavy;
    if(p.st<move.cost){p.state='idle';p.t=0;return;}
    p.st-=move.cost*charmStamina(p) * spiritStamina(p, this.clock);p.stDelay=.8;
    this.startAtk(move,full?1:0,full?-3:-1,myaw,hasMv);
    if(full)p.dl=1;
  }
  startHeavy(myaw, hasMv) {
    if(this.wt==='kt'){
      const p=this.p, linked=p.combo>=0 && p.combo<3 && (p.state==='atk'||p.comboGrace>0);
      const age=p.heavyPressAt===undefined?0:Math.max(0,this.clock-p.heavyPressAt);
      const released=p.heavyReleasedAfter;
      delete p.heavyPressAt;delete p.heavyReleasedAfter;
      if(linked && released!==undefined && released<=.18+1e-9)return this.startCombo(1,myaw,hasMv);
      if(linked && released===undefined && age<=.18+1e-9){
        const toNode=this.W.combo.next[p.combo][1];
        this.clearCombo();p.bPending={time:age,toNode};return;
      }
      this.beginCharge(myaw,hasMv);p.moving=0;return;
    }
    if(this.wt!=='gs' && !(this.wt==='hm'&&this.p.combo>=3) && this.W.combo && this.p.combo>=0 && (this.p.state==='atk'||this.p.comboGrace>0))return this.startCombo(1,myaw,hasMv);
    const branchNode=this.p.combo>=0&&(this.p.state==='atk'||this.p.comboGrace>0)?this.W.combo?.next[this.p.combo]?.[1]:3;
    this.clearCombo();
    if(this.wt==='gs'){
      const p=this.p,age=p.heavyPressAt===undefined?0:Math.max(0,this.clock-p.heavyPressAt),released=p.heavyReleasedAfter;
      delete p.heavyPressAt;delete p.heavyReleasedAfter;
      if(released!==undefined){if(released<=.18+1e-9)this.startAtk(this.W.light[branchNode]||this.W.combo.moves[branchNode],0,branchNode,myaw,hasMv);else this.beginCharge(myaw,hasMv);}
      else if(age>.18+1e-9)this.beginCharge(myaw,hasMv);
      else if(!p.bPending)p.bPending={time:age,toNode:branchNode};
      return;
    }
    const p = this.p, h = this.W.heavy;
    if(this.W.dance){
      if(p.st<h.cost){p.state='idle';p.t=0;return;}
      if(p.input?.heavyHeld)this.beginCharge(myaw,hasMv);
      else this.releaseDual(0,myaw,hasMv);
      return;
    }
    if (h.charge > 0) this.beginCharge(myaw,hasMv);
    else if (p.st >= h.cost) { p.st -= h.cost * charmStamina(p) * spiritStamina(p, this.clock); p.stDelay = .8; this.startAtk(h, 0, -1, myaw, hasMv); }
  }
  meleeHit(a) {
    if (!(a?.reach>0 && a.arc>0))return false;
    const p = this.p, away = this.m.under || (this.m.air && this.m.ak !== 'skydive'); if (this.m.state === 'dead' || away && !this.m.iv) return false;
    const [lo, hi] = this.swingBand(a), aim = this.lock ? this.aimPart(p)?.n : null; let best = null, bd = 1e9, by = 0;
    for (const c of away ? this.ivParts() : this.hitParts()) {
      const dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz); if (d > a.reach + c.r) continue;
      const ad = Math.abs(angDiff(Math.atan2(dx, dz), p.yaw)), slack = Math.asin(Math.min(1, c.r / Math.max(d, c.r)));
      if (ad > a.arc / 2 + slack) continue;
      // Out of this swing's reach in height (a sweep under a raised head, an overhead over a low tail).
      const [y0, y1] = this.partBand(c.n); if (y1 < lo || y0 > hi) continue;
      const sd = d - c.r + ad * .6 - (c.n === aim ? 1.5 : 0); if (sd < bd) { bd = sd; best = c; by = (Math.max(y0, lo) + Math.min(y1, hi)) / 2; }
    }
    if (!best) return false;
    // A lock on the body cannot reach through an intact pincer.
    // Sweep only the actual strike corridor, not the entire aiming cone.
    if(this.q.mon==='crab' && !this.m.broke.arms && !clawSpread(this.m) &&
       this.m.state!=='topple' && best.n!=='arms' && !isIvPart(best.n) &&
       (this.wt==='gs'||this.wt==='ln'&&p.combo>=0&&p.combo<=2)){
      const ux=Math.sin(p.yaw),uz=Math.cos(p.yaw),width=this.wt==='gs'?.54:.16;
      let first=Math.min(a.reach,Math.hypot(best.x-p.x,best.z-p.z)-best.r*.55);
      for (const c of this.mParts()){
        if(c.n!=='arms')continue;
        const dx=c.x-p.x,dz=c.z-p.z,along=dx*ux+dz*uz,side=dx*uz-dz*ux;
        const rr=c.r+width;
        if(along<0||side*side>=rr*rr)continue;
        const contact=Math.max(0,along-Math.sqrt(rr*rr-side*side));
        if(contact>=first || Math.hypot(dx,dz)>a.reach+c.r)continue;
        const [y0,y1]=this.partBand('arms');if(y1<lo||y0>hi)continue;
        first=contact;best=c;by=(Math.max(y0,lo)+Math.min(y1,hi))/2;
      }
    }
    const dx = best.x - p.x, dz = best.z - p.z, d = Math.hypot(dx, dz) || 1, k = Math.max(0, d - best.r * .7) / d;
    const x=p.x+dx*k,z=p.z+dz*k;
    const move=p.spinContact?'spin':a.dodge&&p.counter?moveIdOf(p):this.q.mon==='crab'?moveIdOf(p):undefined;
    const shell=this.q.mon==='crab' && crabImpact(this.m,p,best.n,move,x,z);
    if(a.dodge&&p.counter&&!p.spinContact&&!isIvPart(best.n)&&['gs','ln','hm','db'].includes(this.wt)){
      this.emit('counterContact',{playerId:p.id,power:!!a.power,weapon:this.wt,x,y:by,z,hit:p.hits});
    }
    this.hitMonster(best.n, this.atk * p.mv * DMG_SCALE, x, z, p.mv, move, p.spinContact?p.spinActionTick:undefined, by);
    if(shell && !this.m.broke.arms && this.m.state!=='dead'){
      if(shell.kind==='bounce'){
        this.clearCombo(); delete p.guardArm; delete p.bPending;
        p.shellAt=p.t;p.shellKick=this.wt==='ln'?7.5:10;
        this.sound(this.wt==='ln'?'ln_block':'db_clink');
        p.hits=(a.multi||1)-1; p.spin=0;
        return true;
      }
      if(shell.kind==='stick') p.bite=.31;
    }
    if (this.wt === 'gs' && p.combo >= 0 && p.combo <= 2) p.bite = GS_BITE.dur;
    if (p.fin) this.finishHit();
    return true;
  }
  fireArrow(overrideId,overrideMv,overrideYaw) {
    const p = this.p, m = this.m; let yaw = overrideYaw??p.yaw, ty = ARROW.y, dist = 20;
    const moon=!overrideId && p.state==='atk' && p.cur?.moon && p.counter;
    const launchY=moon?p.cur.moon+.66:ARROW.y;
    let aim=this.aimPart(p);
    if(moon && m.state!=='dead' && !m.under){
      const parts=this.mParts(),wanted=p.moon?.cross?'tail':'head';
      const ahead=c=>Math.cos(angDiff(Math.atan2(c.x-p.x,c.z-p.z),yaw))>.52;
      aim=parts.find(c=>c.n===wanted && !m.broke?.[wanted] && ahead(c)) ||
          parts.find(c=>c.n==='body' && ahead(c)) || parts.find(ahead);
      if(aim)yaw=p.yaw=Math.atan2(aim.x-p.x,aim.z-p.z);
    }
    if (!moon && overrideYaw===undefined && this.lock && m.state !== 'dead') yaw = p.yaw = this.aimYawAt(p);
    // Arrows rise or dip toward the aimed part's height when the bow points at it.
    if (aim && Math.abs(angDiff(Math.atan2(aim.x - p.x, aim.z - p.z), yaw)) < .5) { const [y0, y1] = this.partBand(aim.n); ty = (y0 + y1) / 2; dist = Math.max(2, Math.hypot(aim.x - p.x, aim.z - p.z)); }
    if (this.arrows.length >= 12) return;
    const projectileId=this.nextEntity++;
    if(p.cur?.shell && overrideId===undefined){if(!(p.shellAmmo>0))return;p.shellAmmo--;if(!p.shellReloadAt)p.shellReloadAt=this.clock+3;const mx=p.x+Math.sin(yaw)*2.9,mz=p.z+Math.cos(yaw)*2.9;this.burst('fire',mx,1.2,mz,20,6,.35);this.burst('spark',mx,1.2,mz,8,7,.2,0);this.emit('shake',{amount:.22,source:'friendlyProc',playerId:p.id});}
    // Spread: a quick shot wanders, a full draw flies true, a counter shot is exact.
    const S = p.counter ? ARROW.counter : lerp(ARROW.spread, ARROW.full, clamp(p.frac || 0, 0, 1));
    yaw += (this.random() - .5) * 2 * S;
    if(moon && aim)dist=Math.max(.12,Math.hypot(aim.x-p.x,aim.z-p.z)-.24);
    const pitch = Math.atan2(ty - launchY, dist) + (this.random() - .5) * 1.6 * S, h = Math.cos(pitch) * ARROW.speed;
    const fin = !overrideId && !!p.fin; delete p.fin;
    this.arrows.push({ ...(fin ? { fin: true } : {}), ...(this.network ? { moveId: overrideId??moveIdOf(p), actionTick: p.attackTick } : {}), id: projectileId, projectileId, owner: p.id, comboStage:p.comboStage,finisher:overrideId==='rollshot'?p.rollShot?.stage===3:!!p.cur?.finisher,...(p.cur?.shell?{shell:true}:{}),frac: p.frac, ...(p.counter ? { counter: true } : {}), yaw, x: p.x + Math.sin(yaw) * (moon ? .24 : .8), z: p.z + Math.cos(yaw) * (moon ? .24 : .8), y: launchY, vx: Math.sin(yaw) * h, vz: Math.cos(yaw) * h, vy: Math.sin(pitch) * ARROW.speed, life: .75, raw: this.atk * (overrideMv??p.mv) * DMG_SCALE, mv: overrideMv??p.mv });
    if(moon){
      this.arrows.at(-1).moveId=moveIdOf(p);
      this.emit('moonLoose',{playerId:p.id,power:!!p.cur.power,x:p.x,y:launchY,z:p.z});
      if(!this.network)this.slow=Math.max(this.slow,.11);
    }
    if(this.network && (p.cur?.shell || overrideId==='rollshot')){
      const launchTick=Math.round(this.network.viewTick??this.tick);
      this.arrows.at(-1).launchTick=launchTick;
      this.emit('projectileLaunch',{id:p.id,moveId:overrideId??moveIdOf(p),actionTick:p.attackTick,launchTick,projectileId});
    }
    this.sound(p.cur?.shell && overrideId===undefined?'cannon':'shot');
  }
  hurtPlayers(predicate, dmg, sx, sz, heavy, once = false, chip) {
    const active = this.activeId, hits = this.m.hitPlayers || (this.m.hitPlayers = {});
    for (const player of this.players) if ((!once || !hits[player.id]) && predicate(player)) {
      this.activeId = player.id;
      if (this.hurt(dmg,sx,sz,heavy,chip) && once) { hits[player.id] = true; this.m.hitP = true; }
    }
    this.activeId = active;
    // A pet is hit only by a blow the beast aimed at it.
    if (this.pets && this.m.petFocus && this.network?.role !== 'owner') { const q = this.pets.find(q => q.id === this.m.petFocus); if (q && q.st !== 'down' && !(q.inv > 0) && predicate(q)) this.petDown(q, sx, sz); }
  }
  // chip (a particle kind): lingering damage such as venom; no stagger, guard or knockback.
  hurt(dmg, sx, sz, heavy, chip) {
    if (this.network?.role === 'world' || (this.network && this.activeId !== this.network.localId)) return false;
    const p = this.p;
    if (!chip && !this.over && p.state === 'roll' && p.t <= (p.dv ? DIVE.iframe : ROLL_IFRAME) + charmIframe(p) + 1e-9) { if (!p.justRoll && this.wt!=='kt') this.perfectDodge(sx, sz); return false; }
    if (p.inv > 0 || p.dodgeSafe > 0 || p.state === 'dead' || p.state === 'down' || this.over) return false;
    const rolling=p.state==='roll';
    const keepBreak=this.wt==='gs' && p.state==='stun' && p.guardBroken, breakT=p.t;
    dmg = Math.max(1, Math.round(dmg * this.def.dmg * this.hr.dmg * (this.m.enr ? 1.2 : 1) * 80 / (80 + this.arm.def)));
    if (p.rcut) dmg = Math.max(1, Math.round(dmg * (1 - p.rcut)));
    if(rolling)dmg=Math.max(1,Math.round(dmg*ROLL_HIT_MULT));
    if (p.charm === 'web' && (chip === 'poison' || this.psnHit)) dmg = Math.max(1, Math.round(dmg * CHARM.poison));
    if (p.petGuard > this.clock) dmg = Math.max(1, Math.round(dmg * (1 - PET.heal.guard.cut)));
    if (p.ore > this.clock) dmg = Math.max(1, Math.round(dmg * GATHER.oreCut));
    const stand = spiritOn(p, this.clock); if (stand) dmg = Math.max(1, Math.round(dmg * SPIRIT.cut));
    if (p.meal === 'jerky') dmg = Math.max(1, Math.round(dmg * mealCut(p)));
    let guarded=false,broken=false;
    if(chip){
      p.hp -= dmg; this.burst(chip, p.x, 1.1, p.z, 5, 2, .45, -1); this.emit('flash', { playerId: p.id });
      if (p.hp <= 0 && this.petRevive(p)) return true;
      if (p.hp <= 0) { delete p.guardBroken; delete p.rollShot; p.hp = 0; p.state = 'dead'; p.t = 0; this.carts++; this.emit('cart', { playerId: p.id, carts: this.carts }); this.sound('faint'); this.toast('faint', 'bad');
        if (this.carts >= MAX_CARTS && this.network?.role !== 'owner') this.finish(false, 2.2); }
      return true;
    }
    const parry=this.W.parry;
    // Only the unspent release can intercept. Holding B has no passive guard.
    const intercept=parry && p.state==='atk' && p.cur?.draw && !p.hits && p.t<p.cur.h0;
    const deflect=parry && p.state==='guard' && p.t>=parry.open-1e-9 && p.t<=parry.close+1e-9;
    if((intercept||deflect) &&
        Math.abs(angDiff(Math.atan2(sx-p.x,sz-p.z),p.yaw))<=parry.arc){
      this.startCrossCut(intercept);
      p.dodgeSafe=this.m.ak==='twinpeck'&&this.m.state==='atk'&&this.m.fired===1 ? .71 : .56;
      p.buffer.attack=0;p.buffer.heavy=0;
      this.emit('just',{playerId:p.id,x:p.x,z:p.z,sx,sz,parry:true});this.sound('just');
      this.burst('spark',p.x,1.35,p.z,9,5,.24,0);
      return false;
    }
    if(this.wt==='ln' && (p.state==='charge' || p.state==='guard' && !p.guardRelease) && Math.abs(angDiff(Math.atan2(sx-p.x,sz-p.z),p.yaw))<=LANCE_GUARD.arc+1e-9) return this.lanceGuard(dmg,sx,sz,heavy);
    if(this.wt==='gs' && p.state==='guard' && !p.guardRelease && Math.abs(angDiff(Math.atan2(sx-p.x,sz-p.z),p.yaw))<=70*PI/180+1e-9){
      guarded=true;const cost=dmg*.9;broken=p.st<cost;p.st=Math.max(0,p.st-cost);p.stDelay=2;
      dmg=Math.max(1,Math.round(dmg*(broken?.6:.15)));heavy=false;
      this.emit('guard',{playerId:p.id,broken,damage:dmg,cost});
    }
    // Lance charged dash (2026-12-21): super armour. Damage lands, the dash goes on.
    const armor=this.wt==='ln' && p.state==='atk' && p.combo===-1 && !!p.cur?.dash && p.t<p.cur.h1;
    if(!armor){this.clearCombo();delete p.guardArm;delete p.bPending;delete p.rollShot;}
    const before = p.hp;
    p.hp -= dmg; if (!this.noRed) addRed(p, dmg, guarded ? RECOVER.guard : RECOVER.hit, this.clock, mealWait(p)); p.healLeft = 0; p.drank = false; p.spin = 0; this.emit('shake', { amount: guarded ? .12 : heavy ? .7 : .4 }); this.sound('hurt');
    let dx = p.x - sx, dz = p.z - sz; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    this.burst('blood', p.x, 1.2, p.z, 6, 3, .4); this.emit('flash', { playerId: p.id });
    const guts = p.hp <= 0 && !p.gu && before >= p.maxHp * GUTS.need;
    if (guts) { p.hp = 1; p.gu = 1; this.stop = Math.max(this.stop || 0, GUTS.stop); this.emit('guts', { playerId: p.id, x: p.x, z: p.z }); this.toast('guts', 'good'); this.burst('spark', p.x, 1.3, p.z, 16, 6, .5, 0); }
    if (p.hp <= 0 && this.petRevive(p)) return true;
    if (p.hp <= 0) {
      delete p.guardBroken; delete p.rollShot; p.hp = 0; p.state = 'dead'; p.t = 0; this.carts++; this.emit('cart', { playerId: p.id, carts: this.carts }); this.sound('faint'); this.toast('faint', 'bad');
      if (this.carts >= MAX_CARTS && this.network?.role !== 'owner') this.finish(false, 2.2);
    } else if(armor) {
      p.inv=Math.max(p.inv,LANCE_SHOT.armorGrace);
      this.burst('spark',p.x,1.3,p.z,10,5,.3,0);
    } else if(rolling) {
      // A glancing contact must not turn the remaining dodge into hit/down.
      // Reuse the existing 250ms light-hit grace, without restarting roll time.
      p.inv=Math.max(p.inv,.25);
    } else { const knock = heavy && !stand; p.state = broken ? 'stun' : guarded ? 'guard' : knock ? 'down' : 'hit'; p.t = 0; const s = guarded ? 2 : knock ? 13 : 6; p.kbx = dx * s; p.kbz = dz * s; if (broken || !knock && !guarded) p.inv = .25;
      if(broken)p.guardBroken=true;
      else if(keepBreak){p.state='stun';p.t=breakT;} }
    if (guts) { delete p.guardBroken; p.state = 'down'; p.t = 0; p.kbx = dx * 13; p.kbz = dz * 13; }
    return true;
  }

  // Lance shield block while the heavy is held (dmg already armor-scaled). Stays in
  // charge; a block in the hold's opening span is a perfect guard (no damage, full charge).
  lanceGuard(dmg, sx, sz, heavy) {
    const p = this.p, G = LANCE_GUARD, W = this.W;
    let dx = p.x - sx, dz = p.z - sz; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    const guard = p.state === 'guard';
    this.clearCombo();
    if (p.t <= G.just + 1e-9) {
      // Charge: the hold jumps to full. Guard: the next attack or heavy is a free full dash.
      if (guard) p.just = JUST_WINDOW; else { p.t = Math.max(p.t, W.heavy.charge); p.clv = 3; }
      p.st = Math.min(100, p.st + JUST_STAMINA); this.gainSpirit(SPIRIT.just);
      if (!this.network) this.slow = Math.max(this.slow, JUST_SLOW * .7);
      this.emit('guard', { playerId: p.id, broken: false, damage: 0, cost: 0, just: true }); this.emit('shake', { amount: .2 }); this.sound('just');
      this.burst('spark', p.x + Math.sin(p.yaw) * .9, 1.3, p.z + Math.cos(p.yaw) * .9, 14, 6, .35);
      p.x += dx * .25; p.z += dz * .25; return false;
    }
    const cost = dmg * G.cost, broken = p.st < cost; p.st = Math.max(0, p.st - cost); p.stDelay = 1.5;
    const chip = Math.max(1, Math.round(dmg * (broken ? .6 : G.chip))); p.hp -= chip; if (!this.noRed) addRed(p, chip, RECOVER.guard, this.clock, mealWait(p)); p.healLeft = 0;
    this.emit('guard', { playerId: p.id, broken, damage: chip, cost }); this.emit('shake', { amount: broken ? .5 : heavy ? .3 : .15 }); this.sound('hurt');
    this.burst('spark', p.x + Math.sin(p.yaw) * .9, 1.3, p.z + Math.cos(p.yaw) * .9, 8, 4, .3);
    if (p.hp <= 0 && this.petRevive(p)) return true;
    if (p.hp <= 0) { p.hp = 0; p.state = 'dead'; p.t = 0; this.carts++; this.emit('cart', { playerId: p.id, carts: this.carts }); this.sound('faint'); this.toast('faint', 'bad');
      if (this.carts >= MAX_CARTS && this.network?.role !== 'owner') this.finish(false, 2.2); return true; }
    if (broken) { p.state = 'stun'; p.t = 0; p.spin = 0; p.inv = .25; p.kbx = dx * 4; p.kbz = dz * 4; return true; }
    // Shield push-back, and the block feeds the charge ("guard charge").
    const push = heavy ? 1.1 : .5; p.x += dx * push; p.z += dz * push;
    if (!guard) p.t = Math.min(W.heavy.charge, p.t + W.heavy.charge * G.bump);
    return true;
  }
  // Network roles are opt-in; the shared attack updater below is the ONLY
  // monster motion/contact timeline on both world and owner simulations.
  emitMonsterState() {
    if (this.network?.role !== 'world') return;
    this.m.startTick = this.tick;
    this.emit('monsterState', { startTick: this.tick, monster: JSON.parse(JSON.stringify(this.m)) });
  }
  receiveMonsterEvent(event, viewTick) {
    if (this.network?.role !== 'owner') throw new Error('Owner role required');
    // Vents are woken on each screen from the monster it sees: keep this screen's own and drop the host's.
    const own = this.m?.zones?.filter(z => z.k === 'vent'), vr = this.m?.vr;
    if(this.m?.molePlan||this.m?.gobyPlan||this.m?.eaterPlan||this.m?.owlPlan||this.m?.cobraPlan||this.m?.sharkPlan||this.m?.mandrillPlan||this.m?.caimanPlan||this.m?.scarabPlan||this.m?.sicklePlan||this.m?.chordPlan||this.m?.walrusPlan||this.m?.lotusPlan||this.m?.ramPlan||this.m?.opalPlan||this.m?.jadePlan||this.m?.forgePlan||this.m?.rimePlan||this.m?.orchidPlan||this.m?.bellPlan||this.m?.rayPlan||this.m?.atlasPlan||this.m?.cranePlan||this.m?.mothPlan||this.m?.golemPlan||this.m?.hydraPlan||this.m?.tuskPlan||this.m?.pangoPlan||this.m?.toadPlan||this.m?.lanternPlan||this.m?.crabPlan||this.m?.wyrmPlan||this.m?.scorpPlan||this.m?.wingPlan||this.m?.grovePlan||this.m?.snarePlan||this.m?.cleave||this.m?.seeds||this.m?.freeze||this.m?.chop||this.m?.cut||this.m?.emberPlan)this.hideTele(); // a host interrupt cancels all locked tells
    const ownWave=this.q.mon==='atlas' && this.m?.zones?.find(z=>z.tide);
    const ownIv=this.m?.iv;
    const lostShell=this.isMutant() && this.m?.coat && !event.monster.coat && event.monster.state==='topple' && event.monster.dur===COAT.down;
    this.m = JSON.parse(JSON.stringify(event.monster)); this.keepVents(own, vr);
    // Same visit, same clock: never replay a blow of the intruder this screen has already shown.
    this.keepIntruder(ownIv);
    // The authority never deals local damage. A part break/stagger
    // event must not clear this owner's spent contact on the same pass.
    if(ownWave){
      const wave=this.m.zones?.find(z=>z.tide && z.cast===ownWave.cast && z.v===ownWave.v);
      if(wave)Object.assign(wave.hit,ownWave.hit);
    }
    // Coat HP is spent on the authority, so the owners only see its shatter here.
    if(lostShell)this.shatterFx();
    const late = Math.max(0, (viewTick-event.startTick)/60);
    const wind = this.m.state === 'atk' ? this.m.atk.w*(this.m.enr ? .85 : 1) : this.m.state === 'roar' ? .5 : 0;
    // The counter is a response to a hit on the authority. Import its
    // zones at the guard release, never wind the stance up a second time.
    if(this.isWarrok() && this.m.state==='atk' && this.m.ak==='stance' && this.m.flag && !this.m.st){
      this.hideTele();this.sound('wrCounter');this.toast('stance_counter','bad');
      return {late,compressed:this.m.t,active:0};
    }
    // Rejoining an active trap is not a new cast. Keep the elapsed
    // pit times and never replay a spent slam or rewind a running charge.
    if(this.m.state==='atk' && this.m.scorpPlan && this.m.flag){
      const m=this.m,f=m.scorpPlan;
      if(m.ak==='stomp' && m.flag===1 && f.delay)m.t=Math.min(m.t,f.wind+f.delay-.62);
      return {late,compressed:m.t,active:m.atk.a};
    }
    if(this.m.state==='atk' && this.m.wyrmPlan && this.m.flag){
      const m=this.m,f=m.wyrmPlan;
      if(f.ring && m.flag===1)m.t=Math.min(m.t,f.wind+f.delay-.62);
      return {late,compressed:m.t,active:m.atk.a};
    }
    if(this.m.state==='atk' && this.m.lanternPlan && this.m.flag){
      // Do not rewind a moving ray/run or replay the first pulse on a rejoin.
      const m=this.m,f=m.lanternPlan;
      if((f.eye||f.ring) && m.flag===1)m.t=Math.min(m.t,f.wind+f.delay-.62);
      return {late,compressed:m.t,active:m.atk.a};
    }
    if(this.m.state==='atk' && this.m.crabPlan && this.m.flag){
      const m=this.m,f=m.crabPlan;
      if(f.gate && m.flag===1)m.t=Math.min(m.t,f.wind+f.delay-.62);
      return {late,compressed:m.t,active:m.atk.a};
    }
    // Keep moving shells, leaps and spent bursts on the authority clock.
    if(this.m.state==='atk' && (this.m.molePlan||this.m.gobyPlan||this.m.eaterPlan||this.m.owlPlan||this.m.cobraPlan||this.m.sharkPlan||this.m.mandrillPlan||this.m.caimanPlan||this.m.scarabPlan||this.m.sicklePlan||this.m.chordPlan||this.m.walrusPlan||this.m.lotusPlan||this.m.ramPlan||this.m.opalPlan||this.m.jadePlan||this.m.forgePlan||this.m.rimePlan||this.m.orchidPlan||this.m.bellPlan||this.m.rayPlan||this.m.atlasPlan||this.m.cranePlan||this.m.mothPlan||this.m.golemPlan||this.m.hydraPlan||this.m.tuskPlan||this.m.pangoPlan||this.m.toadPlan) && this.m.flag)
      return {late,compressed:this.m.t,active:this.m.atk.a};
    const locked=this.m.molePlan||this.m.gobyPlan||this.m.eaterPlan||this.m.owlPlan||this.m.cobraPlan||this.m.sharkPlan||this.m.mandrillPlan||this.m.caimanPlan||this.m.scarabPlan||this.m.sicklePlan||this.m.chordPlan||this.m.walrusPlan||this.m.lotusPlan||this.m.ramPlan||this.m.opalPlan||this.m.jadePlan||this.m.forgePlan||this.m.rimePlan||this.m.orchidPlan||this.m.bellPlan||this.m.rayPlan||this.m.atlasPlan||this.m.cranePlan||this.m.mothPlan||this.m.golemPlan||this.m.hydraPlan||this.m.tuskPlan||this.m.pangoPlan||this.m.toadPlan||this.m.lanternPlan||this.m.crabPlan||this.m.wyrmPlan||this.m.scorpPlan||this.m.wingPlan||this.m.grovePlan||this.m.snarePlan||this.m.cleave||this.m.seeds||this.m.freeze||this.m.chop||this.m.cut||this.m.emberPlan||this.m.rooting||this.m.frostMark;
    if(this.m.state==='atk' && locked) {
      // Never compress the short, directional warning into a last-frame hit.
      this.m.t=Math.min(late,Math.max(0,locked.wind-(this.m.molePlan || this.m.gobyPlan || this.m.eaterPlan || this.m.owlPlan || this.m.cobraPlan || this.m.sharkPlan || this.m.mandrillPlan || this.m.caimanPlan || this.m.scarabPlan || this.m.sicklePlan || this.m.chordPlan || this.m.walrusPlan || this.m.lotusPlan || this.m.ramPlan || this.m.opalPlan || this.m.jadePlan || this.m.forgePlan || this.m.rimePlan ? .8 : .62)));
      this.m.hitPlayers={}; this.m.hitP=false;
      return {late,compressed:this.m.t,active:this.m.atk.a};
    }
    // Leave a readable warning even on a delayed, locked attack.
    if (this.m.state === 'atk' && (this.m.ak === 'polarity' || this.m.ak === 'skyrail' || this.m.ak === 'floodjaw' || this.m.ak === 'sunshade' || this.m.ak === 'undertow' || this.m.ak === 'cloudgate' || this.m.ak === 'skimmer' || this.m.ak === 'diamond' || this.m.ak === 'kilnwind' || this.m.ak === 'vise' || this.m.ak === 'petalturn' || this.m.ak === 'hourglass' || this.m.ak === 'nectar' || this.m.ak === 'inkwash' || this.m.ak === 'harrow' || this.m.ak === 'bellows' || this.m.ak === 'leafroll' || this.m.ak === 'pistol' || this.m.ak === 'calving' || this.m.ak === 'spoor' || this.m.ak === 'arpeggio' || this.m.ak === 'caldera' || this.m.ak === 'prism' || this.m.ak === 'furrow' || this.m.ak === 'spawnfoam' || this.m.ak === 'resin' || this.m.ak === 'eaves' || this.m.ak === 'sundial' || this.m.ak === 'press' || this.m.ak === 'drum' || this.m.ak === 'fork' || this.m.ak === 'floe' || this.m.ak === 'sonar' || this.m.ak === 'breaker' || this.m.ak === 'germinate' || this.m.ak === 'crosswind' || this.m.ak === 'helix' || this.m.ak === 'plumage' || this.m.ak === 'trace' || this.m.ak === 'smelting')) {
      const rage = this.m.ak === 'icebound' ? this.m.boundPose?.rage : this.m.ak === 'polarity' ? this.m.orePose?.rage : this.m.ak === 'skyrail' ? this.m.glidePose?.rage : this.m.ak === 'floodjaw' ? this.m.pondPose?.rage : this.m.ak === 'sunshade' ? this.m.ashPose?.rage : this.m.ak === 'undertow' ? this.m.mawPose?.rage : this.m.ak === 'cloudgate' ? this.m.gatePose?.rage : this.m.ak === 'skimmer' ? this.m.skipPose?.rage : this.m.ak === 'diamond' ? this.m.silkPose?.rage : this.m.ak === 'kilnwind' ? this.m.kilnPose?.rage : this.m.ak === 'vise' ? this.m.clampPose?.rage : this.m.ak === 'petalturn' ? this.m.coral?.rage : this.m.ak === 'hourglass' ? this.m.sandDial?.rage : this.m.ak === 'nectar' ? this.m.nectar?.rage : this.m.ak === 'inkwash' ? this.m.ink?.rage : this.m.ak === 'harrow' ? this.m.scoreLine?.rage : this.m.ak === 'bellows' ? this.m.ventPose?.rage : this.m.ak === 'leafroll' ? this.m.scroll?.rage : this.m.ak === 'pistol' ? this.m.jet?.rage : this.m.ak === 'calving' ? this.m.shelf?.rage : this.m.ak === 'spoor' ? this.m.paw?.rage : this.m.ak === 'arpeggio' ? this.m.strings?.rage : this.m.ak === 'caldera' ? this.m.cinder?.rage : this.m.ak === 'prism' ? this.m.sunspot?.rage : this.m.ak === 'furrow' ? this.m.seam?.rage : this.m.ak === 'spawnfoam' ? this.m.roe?.rage : this.m.ak === 'resin' ? this.m.sap?.rage : this.m.ak === 'eaves' ? this.m.drift?.rage : this.m.ak === 'sundial' ? this.m.sun?.rage : this.m.ak === 'press' ? this.m.furnace?.rage : this.m.ak === 'drum' ? this.m.grove?.rage : this.m.ak === 'fork' ? this.m.drainage?.rage : this.m.ak === 'floe' ? this.m.iceGrid?.rage : this.m.ak === 'sonar' ? this.m.note?.rage : this.m.ak === 'breaker' ? this.m.surf?.rage : this.m.ak === 'germinate' ? this.m.budEnr : this.m.ak === 'crosswind' ? this.m.galeEnr : this.m.ak === 'helix' ? this.m.coilEnr : this.m.ak === 'plumage' ? this.m.fanEnr : this.m.ak === 'trace' ? this.m.traceEnr : this.m.kilnEnr;
      const lead = this.m.atk.w * (rage ? .85 : 1) * (this.q.elite ? ELITE.pace : 1);
      this.m.t = Math.min(late, Math.max(0, lead - .8));
      this.m.hitPlayers = {}; this.m.hitP = false;
      return { late, compressed: this.m.t, active: this.m.atk.a };
    }
    // Consume only windup. Active time always runs in full on the local screen.
    this.m.t = wind ? Math.min(late,Math.max(0,wind-.1)) : late;
    this.m.hitPlayers = {}; this.m.hitP = false;
    return { late, compressed: this.m.t, active: this.m.atk?.a ?? 0 };
  }
  keepVents(own, vr) {
    const m = this.m; if (m.zones) { m.zones = m.zones.filter(z => z.k !== 'vent'); if (!m.zones.length) delete m.zones; }
    if (own?.length) (m.zones ||= []).push(...own);
    if (vr) m.vr = vr; else delete m.vr;
  }
  claimHit(part,raw,x,z,mv,moveId,actionTick,hy,meta) {
    const m=this.m,p=this.p,iv=isIvPart(part)?MONSTERS[m.iv?.k]:null;
    if(m.state==='dead' || isIvPart(part)&&!iv) return;
    const shell=this.q.mon==='crab'?crabImpact(m,p,part,moveId,x,z):null;
    const mult=iv?ivMult(part,iv):this.def.parts[part]*(m.state==='topple'?1.1:1)*contactScale(m,part,shell)*(m.coat?COAT.cut:1),em=iv?elemMult(m.iv.k,p.elem,p.tier):this.elemFactor(p);
    const damage=Math.max(1,Math.round(raw*mult*em*(.95+this.random()*.1)));
    const y=hy??this.hitY(part),weak=mult>=1.2;
    this.emit('hit',{x,y:y+.6,z,damage,cls:(weak?'weak':mult<.9?'dull':'')+this.elemCls(p,em),playerId:p.id,comboStage:meta?.comboStage??p.comboStage,finisher:meta?.finisher??!!p.cur?.finisher,...(iv?{iv:true}:{})});
    this.burst(weak?'weak':'spark',x,y,z,mv>1.4?12:6,mv>1.4?7:4.5,.35);
    this.contactSound(mv,part,moveId,shell);if(weak)this.sound('weak');
    this.stop=Math.max(this.stop,mv>1.4?.11:mv>.6?.06:.025);this.emit('shake',{amount:mv>1.4?.45:.12});
    // A close roll-shot can hit on its launch tick. Its rounded launch
    // stamp is the earliest possible impact, even on a fractional view clock.
    const viewTick=this.network.viewTick??this.tick;
    const hostTick=meta?.launchTick>viewTick?meta.launchTick:viewTick;
    this.emit('hitClaim',{hostTick,part,raw,
      actionTick:Math.round(actionTick??p.attackTick??this.network.viewTick??this.tick),
      ...(meta?.projectileId!==undefined?{projectileId:meta.projectileId}:{}),
      moveId:moveId??moveIdOf(p)});
  }

  // Weapon element against this monster (weapon tree, 2026-12-13). Iron is 'none' (1).
  elemFactor(p) { return Math.max(elemMult(this.q.mon, p?.elem, p?.tier), this.oilBoost(p)); }
  // Damage-number class for an element hit: el-<elem> when it bites, el-res when resisted.
  elemCls(p, em) { const e = this.oilBoost(p) > elemMult(this.q.mon, p?.elem, p?.tier) ? p.oilE : p?.elem; return !e || e === 'none' || e === 'raw' ? '' : em > 1 ? ' el el-' + e : em < 1 ? ' el-res' : ''; }

  // ---------- element status (2026-12-14) ----------
  // Part-break boost while crystal resonance is on the monster.
  cryBoost() { const c = this.m.cry; return c && c.end > this.clock ? c.f : 1; }
  // Shared gauge for hunters and companions. No banking a second disable
  // while the monster cannot move. Damage itself is never capped here.
  buildStatus(e,dmg,g,gain){
    const m=this.m;
    if((m.hold==='para'||m.hold==='freeze') && (e==='thunder'||e==='ice'))return false;
    const threshold=elemThreshold(m,e);
    const amount=dmg*elemGain(this.q.mon,e)*ELEM_FX.gain[g-1]*gain;
    m.eb??={};m.et??={};
    m.eb[e]=(m.eb[e]||0)+Math.min(amount,threshold*(e==='thunder' ? .25 : .4));
    if(m.eb[e]<threshold)return false;
    m.eb[e]=0;m.et[e]=Math.round(threshold*ELEM_FX.grow);
    return true;
  }
  // Every element hit builds that element; past the threshold the effect goes off.
  elemBuild(p, dmg) {
    const e = p?.elem; if (!e || e === 'none' || e === 'raw') return;
    // Everyday grade from rank (+1 from plus 6); the big top-grade effect is a roll per proc.
    const m = this.m, P = p.plus | 0, g = plusGrade(p.tier, P); if (!ELEM_EFFECT[e] || m.state === 'dead') return;
    if(!this.buildStatus(e,dmg,g,1 + PLUS.elem * P))return;
    const big = this.random() < bigChance(p.tier, P), G = big ? 3 : g;
    this.elemProc(p, e, G, ELEM_EFFECT[e][G - 1]);
  }
  // Seconds left on a venom doom (host/solo from the clock, a guest from the world stream).
  doomLeft() { const m = this.m; if (this.network?.role === 'owner') return m.doomLeft ?? null; return m.doom != null ? Math.max(0, m.doom - this.clock) : null; }
  // Monster body point for effects.
  elemY() { return (this.def.dims.h || 2) * (this.def.scale || 1) * .6; }
  elemDmg(n, pid, e) {
    const m = this.m; n = Math.max(1, Math.round(n)); m.hp -= n; this.dmgDealt += n;
    const who = this.players.find((h) => h.id === pid); if (who) who.contribution += n;
    this.emit('hit', { x: m.x, y: this.elemY() + .8, z: m.z, damage: n, cls: 'proc el-' + e, playerId: pid });
  }
  // Holding effects (paralysis, freeze) stop the monster where it stands; a monster already
  // down stays down.
  elemHold(dur, kind) { const m = this.m; if (m.state === 'dead' || m.state === 'topple') return; if (m.hold && m.dur - m.t > dur) return; m.stag = 0; this.setMon('flinch', dur, null, kind); }
  elemProc(p, e, g, fx) {
    // Plus: amp scales damage, hold scales paralysis/freeze, n strikes (later ones weaker).
    const P = p.plus | 0, amp = 1 + PLUS_FX.amp * P, hold = 1 + PLUS_FX.hold * P, n = plusStrikes(P);
    const m = this.m, H = m.maxHp, y = this.elemY(), at = (s) => { for (let i = 0; i < n; i++) (m.pend ??= []).push({ at: this.clock + s + i * .5, e, g, pid: p.id, k: amp * (i ? PLUS_FX.extra : 1) }); };
    let dur = 0, delay = 0;
    if (e === 'thunder') { dur = fx.para * hold; this.elemHold(dur, 'para'); if (fx.bolt) { delay = .35; at(delay); } }
    else if (e === 'poison') {
      dur = fx.dur; m.psn = { dps: fx.dps * H * amp, end: this.clock + fx.dur, pid: p.id, acc: 0, tk: 0 };
      // The big venom cloud dooms the beast; a stronger doom brings the end closer.
      if (g === 3) { const at = this.clock + doomTime(p.tier, P); if (!(m.doom <= at)) { m.doom = at; m.doomPid = p.id; this.toast('doom_on', 'good'); } }
    }
    else if (e === 'fire') { if (fx.blast) this.elemDmg(fx.blast * H * amp, p.id, e); if (fx.meteor) { delay = .7; at(delay); } }
    else if (e === 'ice') { dur = fx.dur; m.slw = { f: fx.slow, end: this.clock + fx.dur }; if (fx.freeze) { dur = fx.freeze * hold; this.elemHold(dur, 'freeze'); } }
    else if (e === 'crystal') { dur = fx.dur; m.cry = { f: fx.brk, end: this.clock + fx.dur }; if (fx.spikes) { delay = .3; at(delay); } }
    this.emit('proc', { elem: e, grade: g, x: m.x, y, z: m.z, delay, dur, playerId: p.id, ...(n > 1 && g === 3 ? { n } : {}) });
    this.toast('st_' + e + (g === 3 ? '3' : ''), 'good'); this.sound(g === 3 ? 'hitBig' : 'weak'); this.emit('shake', { amount: g === 3 ? .7 : .3 });
  }
  // Timed parts of element effects: poison ticks, delayed strikes, expiry. True when the
  // monster died here.
  elemTick(dt) {
    const m = this.m, H = m.maxHp;
    if (m.psn) {
      const P = m.psn; P.acc += P.dps * dt; P.tk += dt;
      if (P.tk >= 1 || this.clock >= P.end) { P.tk = 0; const n = Math.floor(P.acc); if (n > 0) { P.acc -= n; this.elemDmg(n, P.pid, 'poison'); } }
      if (this.clock >= P.end) delete m.psn;
    }
    if (m.pend) {
      for (const s of m.pend.filter((s) => s.at <= this.clock)) {
        const fx = ELEM_EFFECT[s.e][s.g - 1], k = s.k || 1;
        if (s.e === 'thunder') this.elemDmg(fx.bolt * H * k, s.pid, s.e);
        else if (s.e === 'fire') { this.elemDmg(fx.meteor * H * k, s.pid, s.e); if (!m.hold && m.state !== 'topple' && m.hp > 0) this.setMon('flinch', 1.1); }
        else if (s.e === 'crystal') {
          this.elemDmg(fx.spikes * H * k, s.pid, s.e);
          for (const b in m.brk) if (b !== 'legs' && !m.broke[b] && this.def.brk[b] != null) { m.brk[b] += fx.spikes * H * 1.5 * k; if (m.brk[b] >= this.def.brk[b] * this.hr.hp * (this.network?.role === 'world' ? COOP_HP_SCALE[(this.network.partySize ?? 1)-1] : 1) && m.hp > 0) this.breakPart(b); }
        }
        this.emit('shake', { amount: .8 }); this.sound('hitBig');
      }
      m.pend = m.pend.filter((s) => s.at > this.clock); if (!m.pend.length) delete m.pend;
    }
    if (m.slw && m.slw.end <= this.clock) delete m.slw;
    if (m.cry && m.cry.end <= this.clock) delete m.cry;
    // Venom doom: the countdown ran out, the beast falls (half the materials).
    if (m.doom != null && this.clock >= m.doom && m.hp > 0) { this.doomed = true; this.elemDmg(m.hp, m.doomPid, 'poison'); this.toast('doom_kill', 'good'); }
    if (m.hp <= 0 && m.state !== 'dead') { this.monDie(); return true; }
    return false;
  }

  // ---------- pets (2026-12-15) ----------
  // A baby of a beaten monster hunts beside its owner. Attack and disrupt pets go for the
  // beast; the heal pet stays close and lays a healing field when the owner runs low.
  updPets(dt) { for (const q of this.pets) { const o = this.players.find((h) => h.id === q.id); if (o) this.petStep(q, o, dt); } }
  petSet(q, st, mv) { q.st = st; q.t = 0; if (mv) q.mv = mv; else delete q.mv; q.hit = 0; }
  // Nearest edge of the beast's body, and the part it belongs to.
  petAim(q) {
    let best = null, bd = 1e9;
    for (const c of this.mParts()) { const ex = q.x - c.x, ez = q.z - c.z, e = Math.hypot(ex, ez) || 1, d = e - c.r; if (d < bd) { bd = d; best = { n: c.n, cx: c.x, cz: c.z, x: c.x + ex / e * (c.r + .6), z: c.z + ez / e * (c.r + .6) }; } }
    return best;
  }
  petStep(q, o, dt) {
    const m = this.m, role = PETS[q.k].role;
    if (q.x == null) { const a = o.yaw + PI * PET.side; q.x = o.x + Math.sin(a) * PET.follow; q.z = o.z + Math.cos(a) * PET.follow; q.yaw = o.yaw; }
    q.cd -= dt; q.sk -= dt; q.sk2 -= dt; if (q.inv > 0) q.inv = Math.max(0, q.inv - dt);
    if (role === 'heal') this.petHeal(o, q, dt, this.network?.role !== 'world');
    q.t += dt;
    if (q.st === 'down') { if (q.t >= petDown(q.lv)) { this.petSet(q, 'idle'); q.inv = PET.inv; } return; }
    if (q.st === 'atk' || q.st === 'cast') { this.petAct(q, o); return; }
    const fight = role !== 'heal' && m.state !== 'dead' && m.state !== 'idle' && !m.air && !m.under && o.state !== 'dead' && Math.hypot(o.x - m.x, o.z - m.z) < PET.leash;
    let tx, tz, reach = .5, aim = null;
    if (fight) { aim = this.petAim(q); tx = aim.x; tz = aim.z; reach = role === 'ctl' ? PET.ctl.reach : PET.reach; }
    else { const a = o.yaw + PI * PET.side; tx = o.x + Math.sin(a) * PET.follow; tz = o.z + Math.cos(a) * PET.follow; }
    const dx = tx - q.x, dz = tz - q.z, d = Math.hypot(dx, dz);
    if (aim && d <= reach + .3) {
      if (q.st !== 'idle') this.petSet(q, 'idle');
      q.yaw = turn(q.yaw, Math.atan2(aim.cx - q.x, aim.cz - q.z), 10 * dt);
      this.petStart(q, aim);
    } else if (d > reach) {
      const v = Math.min(d - reach, PET.speed * (d > 8 ? 1.5 : 1) * dt); q.x += dx / d * v; q.z += dz / d * v;
      q.yaw = turn(q.yaw, Math.atan2(dx, dz), 10 * dt); if (q.st !== 'move') this.petSet(q, 'move');
    } else if (q.st !== 'idle') this.petSet(q, 'idle');
    if (m.state !== 'dead' && m.y < 1.2 && !m.under) for (const c of this.mParts()) { const ex = q.x - c.x, ez = q.z - c.z, e = Math.hypot(ex, ez), r = c.r + .45; if (e < r && e > 1e-6) { q.x = c.x + ex / e * r; q.z = c.z + ez / e * r; } }
    this.clampArena(q, this.R);
  }
  petStart(q, aim) {
    const role = PETS[q.k].role, A = PET[role];
    q.part = aim.n;
    if (role === 'atk') {
      if (q.lv >= A.burst.lv && q.sk2 <= 0) { q.sk2 = PETS[q.k].burst ?? A.burst.every; return this.petSet(q, 'cast', 'burst'); }
      if (q.cd > 0) return;
      if (q.lv >= A.combo.lv && q.sk <= 0) { q.sk = PETS[q.k].combo ?? A.combo.every; q.cd = A.every; return this.petSet(q, 'atk', 'combo'); }
      q.cd = A.every; return this.petSet(q, 'atk', 'bite');
    }
    if (role === 'ctl') {
      if (q.sk <= 0) { q.sk = ctlEvery(q.lv,q.k); return this.petSet(q, 'cast', 'skill'); }
      if (q.cd <= 0) { q.cd = A.every; this.petSet(q, 'atk', 'zap'); }
    }
  }
  petAct(q, o) {
    const m = this.m, alive = m.state !== 'dead', mv = q.mv, A = PET[PETS[q.k].role];
    const once = (at) => { if (q.hit < 1 && q.t >= at) { q.hit = 1; return alive; } return false; };
    let dur = .6;
    if (mv === 'bite') { dur = A.dur; if (once(A.hit)) this.petHit(q, o, petMv('atk', q.lv)); }
    else if (mv === 'combo') { dur = A.combo.dur; const k = Math.floor((q.t - .2) / ((dur - .3) / A.combo.hits)) + 1; while (alive && q.t >= .2 && q.hit < Math.min(k, A.combo.hits)) { q.hit++; this.petHit(q, o, A.combo.mv + petMv('atk', q.lv) - A.mv0); } }
    else if (mv === 'burst') {
      dur = 1.1;
      if (once(.55)) { const P = { id: q.id, plus: 0 }; this.elemProc(P, 'crystal', 3, { brk: 1.8, dur: 12 }); (m.pend ??= []).push({ at: this.clock + .3, e: 'crystal', g: 3, pid: q.id, k: A.burst.k }); this.emit('petSkill', { playerId: q.id, kind: q.k, x: q.x, z: q.z }); }
    }
    else if (mv === 'zap') { dur = A.dur; if (once(A.hit)) this.petHit(q, o, petMv('ctl', q.lv)); }
    else if (mv === 'skill') {
      dur = A.skill.dur;
      if (once(A.skill.hit)) {
        q.n = (q.n | 0) + 1; const P = { id: q.id, plus: 0 };
        if (q.lv >= A.topple.lv && q.n % 2 === 0 && m.state !== 'topple' && !m.air && !m.under) this.setMon('topple', A.topple.dur, 'topple');
        else this.elemProc(P, 'thunder', 1, { para: ctlPara(q.lv,q.k) });
        if (q.lv >= A.chain.lv) (m.pend ??= []).push({ at: this.clock + .35, e: 'thunder', g: 3, pid: q.id, k: A.chain.k });
        this.emit('petSkill', { playerId: q.id, kind: q.k, x: q.x, z: q.z });
      }
    }
    else if (mv === 'heal') dur = PET.heal.dur;
    if (q.t >= dur) this.petSet(q, 'idle');
  }
  // A pet's blow: the part multiplier and the pet's element, without any weapon tricks.
  petHit(q, o, mv) {
    const m = this.m, d = this.def; if (m.state === 'dead') return;
    const part = q.part && d.parts[q.part] != null ? q.part : 'body', e = PETS[q.k].elem;
    const c = this.mParts().find((c) => c.n === part) || { x: m.x, z: m.z, r: 1 };
    const mult = d.parts[part] * (m.state === 'topple' ? 1.1 : 1) * guardScale(m,part) * (m.coat ? COAT.cut : 1), em = elemMult(this.q.mon, e);
    const dmg = Math.max(1, Math.round(plusAtk(o.tier, o.plus) * mv * DMG_SCALE * mult * em * (.95 + this.random() * .1)));
    m.hp -= dmg; if (m.coat) m.coat.hp -= dmg / COAT.cut; if (m.fg) this.forageHit(part, dmg); if (m.st && (!this.isWarrok() || part==='head')) this.stanceHit(part, dmg); this.dmgDealt += dmg; o.contribution += dmg; m.stag += dmg;
    const y = this.hitY(part), x = (q.x + c.x) / 2, z = (q.z + c.z) / 2;
    this.emit('hit', { x, y: y + .6, z, damage: dmg, cls: 'pet' + (em > 1 ? ' el el-' + e : em < 1 ? ' el-res' : ''), playerId: o.id, pet: 1 });
    this.burst('spark', x, y, z, 4, 3.5, .3); this.sound('hit');
    if (m.state === 'idle') this.monRoar(false);
    this.petElem(q, e, dmg);
    const hrk = this.hr.hp * (this.network?.role === 'world' ? COOP_HP_SCALE[(this.network.partySize ?? 1) - 1] : 1);
    if (part !== 'legs' && d.brk[part] != null) { if (!m.broke[part]) { m.brk[part] += dmg * this.cryBoost(); if (m.brk[part] >= d.brk[part] * hrk) { this.breakPart(part); if (m.hp <= 0) this.monDie(); return; } } }
    else if (part === 'legs' && d.brk.legs != null && m.hp > 0) { m.brk.legs += dmg * this.cryBoost(); if (m.brk.legs >= m.legTh && m.state !== 'topple') { m.brk.legs = 0; m.legTh *= 1.35; return this.setMon('topple', 4.6, 'topple'); } }
    if (m.hp <= 0) return this.monDie();
    if (d.atks2 && !m.phase && m.hp / m.maxHp < .5) { m.phase = 2; m.rageQ = true; }
    if (!m.guard && !m.hold && m.stag >= m.maxHp * .13 && m.state !== 'topple' && m.state !== 'roar' && m.state !== 'atk') { m.stag = 0; this.setMon('flinch', .95); }
    const st = [.7, .35][m.enrStage]; if (st && m.hp / m.maxHp < st) { m.enrStage++; m.rageQ = true; }
  }
  // Pet blows build their element like a weapon's; the grade grows at level 5.
  petElem(q, e, dmg) {
    const m = this.m; if (!e || !ELEM_EFFECT[e] || m.state === 'dead') return;
    const g = q.lv >= 5 ? 2 : 1, gain = PETS[q.k].role === 'atk' ? 2 : 1;
    if(!this.buildStatus(e,dmg,g,gain))return;
    this.elemProc({ id: q.id, plus: 0 }, e, g, ELEM_EFFECT[e][g - 1]);
  }
  // Now and then (one roll every few seconds) the beast picks a pet near it instead.
  // A companion can draw one nearby swipe, not a pursuit or a signature attack.
  petAggro() {
    const m = this.m;
    if ((m.hunterBeats || 0) < 3 || m.petNext > this.clock || m.enr) return null;
    m.petNext = this.clock + PET.aggroEvery;
    const near = this.pets.filter(q => q.x != null && q.st !== 'down' && !(q.inv > 0)
      && Math.hypot(q.x-m.x,q.z-m.z) < PET.aggroR*this.def.scale
      && (Math.abs(angDiff(Math.atan2(q.x-m.x,q.z-m.z),m.yaw)) < 1.55 ||
          this.q.mon==='legacy_ember'));
    if (!near.length || this.random() >= PET.aggro) return null;
    const q = near[Math.floor(this.random() * near.length)];
    m.petFocus = q.id;
    return q;
  }
  petDown(q, sx, sz) {
    const dx = q.x - sx, dz = q.z - sz, d = Math.hypot(dx, dz) || 1; q.x += dx / d * 2.5; q.z += dz / d * 2.5; this.clampArena(q, this.R);
    this.petSet(q, 'down'); const m = this.m; delete m.petFocus; delete m.petFocusT;
    this.burst('dust', q.x, .3, q.z, 10, 4, .5); this.toast('pet_down', 'bad'); this.emit('petDown', { playerId: q.id });
  }
  // Heal pet support. h is the pet (solo/world) or petOwn (co-op owner). apply=false is the
  // world's copy: it only times the pet's casting pose.
  petHeal(o, h, dt, apply = true) {
    const H = PET.heal, down = h.st ? h.st === 'down' : h.down;
    h.hc -= dt;
    if (h.hz) {
      h.hz.t -= dt;
      if (apply && o.state !== 'dead' && Math.hypot(o.x - h.hz.x, o.z - h.hz.z) < H.r) o.hp = Math.min(o.maxHp, o.hp + h.hz.rate * dt);
      if (h.hz.t <= 0) delete h.hz;
      return;
    }
    if (h.hc > 0 || down || o.state === 'dead' || this.over || o.hp >= o.maxHp * (PETS[h.k].below ?? H.below)) return;
    const amt = healAmt(h.lv,h.k) * o.maxHp; h.hz = { x: o.x, z: o.z, t: H.time, rate: amt / H.time }; h.hc = healEvery(h.lv);
    if (h.st && h.st !== 'atk') this.petSet(h, 'cast', 'heal');
    if (!apply) return;
    if (h.lv >= H.guard.lv) o.petGuard = this.clock + H.guard.time;
    this.emit('petHeal', { playerId: o.id, x: o.x, z: o.z, r: H.r, time: H.time, guard: h.lv >= H.guard.lv ? H.guard.time : 0 });
    this.toast('pet_heal', 'good'); this.sound('potion');
  }
  healPet(p) {
    if (this.network?.role === 'owner') { const h = this.petOwn; return h && p.id === this.network.localId && PETS[h.k]?.role === 'heal' ? h : null; }
    return this.pets?.find((q) => q.id === p.id && PETS[q.k].role === 'heal') || null;
  }
  // Heal pet level 10: picks its owner up once per hunt instead of a faint.
  petRevive(p) {
    const h = this.healPet(p), R = PET.heal.revive;
    if (!h || h.lv < R.lv || h.rv || (h.st ? h.st === 'down' : h.down)) return false;
    h.rv = 1; p.hp = Math.round(p.maxHp * R.hp); p.inv = Math.max(p.inv, R.inv);
    this.emit('petRevive', { playerId: p.id, x: p.x, z: p.z }); this.toast('pet_revive', 'good'); this.sound('potion'); this.emit('flash', { playerId: p.id });
    return true;
  }

  // ---------- monster ----------
  // Hit height for effects: the middle of the part's band, unless the blow says.
  hitY(part) { const [y0, y1] = this.partBand(part); return (y0 + Math.min(y1, y0 + 2.4)) / 2; }
  hitMonster(part, raw, x, z, mv, moveId, actionTick, hy, meta) {
    if (this.network?.role !== 'world' && this.m.state !== 'dead') this.gainSpirit(spiritGain(mv));
    if (this.network?.role === 'owner') return this.claimHit(part,raw,x,z,mv,moveId,actionTick,hy,meta);
    if (isIvPart(part)) return this.hitIntruder(part, raw, x, z, mv, moveId, hy, meta);
    const m = this.m, d = this.def; if (m.state === 'dead') return;
    const dive = m.state === 'atk' && m.ak === 'skydive' && m.flag < 2 && m.y > .1;
    const rolling = m.state === 'atk' && m.ak === 'roll' && m.flag === 1;
    const counter = this.wt !== 'bow' && (rolling || dive && m.y <= 5.3);
    const shell=this.q.mon==='crab'?crabImpact(m,this.p,part,moveId,x,z):null;
    const mult = d.parts[part] * (m.state === 'topple' ? 1.1 : 1) * contactScale(m,part,shell) * (m.coat ? COAT.cut : 1), em = this.elemFactor(this.p), dmg = Math.max(1, Math.round(raw * mult * em * (m.hold === 'brawl' ? INTRUDE.bonus : 1) * (.95 + this.random() * .1)));
    m.hp -= dmg; if (m.coat) m.coat.hp -= dmg / COAT.cut; if (m.fg) this.forageHit(part, dmg); if (m.st) this.stanceHit(part, dmg); this.dmgDealt += dmg; this.p.lastDamageTick = this.tick; this.p.contribution += dmg; if (this.players.length > 1) addThreat(this.p, dmg, this.tick, this.wt === 'bow' && farFrom(this.p, x, z)); m.stag += dmg; const y = hy ?? this.hitY(part), weak = mult >= 1.2;
    this.emit('hit', { x, y: y + .6, z, damage: dmg, cls: (weak ? 'weak' : mult < .9 ? 'dull' : '') + this.elemCls(this.p, em), playerId: this.p.id,comboStage:meta?.comboStage??this.p.comboStage,finisher:meta?.finisher??!!this.p.cur?.finisher });
    this.burst(weak ? 'weak' : 'spark', x, y, z, mv > 1.4 ? 12 : 6, mv > 1.4 ? 7 : 4.5, .35);
    this.contactSound(mv,part,moveId,shell); if (weak) this.sound('weak');
    this.stop = Math.max(this.stop, mv > 1.4 ? .11 : mv > .6 ? .06 : .025); this.emit('shake', { amount: mv > 1.4 ? .45 : .12 });
    if (m.state === 'idle') this.monRoar(false);
    const spinHit=moveId==='spin'||this.p.spinContact;
    if(!spinHit)this.elemBuild(this.p, dmg);
    if(spinHit){if(m.hp<=0)this.monDie();else if(counter)this.trip(dive);return;}
    const hrk = this.hr.hp * (this.network?.role === 'world' ? COOP_HP_SCALE[(this.network.partySize ?? 1)-1] : 1); let newlyBroken = false;
    const fracture=(moveId==='counter'||moveId==='powerCounter') && this.wt==='bow' && weak ? 2 : 1;
    if (part !== 'legs' && d.brk[part] != null) {
      if (!m.broke[part]) { m.brk[part] += dmg * fracture * this.cryBoost() * charmBrk(this.p) * (shell?.fracture??1); if (m.brk[part] >= d.brk[part] * hrk) { this.breakPart(part); newlyBroken = true; } }
    } else if (part === 'legs' && d.brk.legs != null && m.hp > 0) { m.brk.legs += dmg * fracture * this.cryBoost(); if (m.brk.legs >= m.legTh && m.state !== 'topple') { m.brk.legs = 0; m.legTh *= 1.35; return this.setMon('topple', 4.6, 'topple'); } }
    if (m.hp <= 0) return this.monDie();
    if (d.atks2 && !m.phase && m.hp / m.maxHp < .5) { m.phase = 2; m.rageQ = true; }
    if (counter && m.state !== 'topple') return this.trip(dive);
    if (shell?.kind==='pry' && !newlyBroken && m.state!=='topple') {
      m.pry=PRY_TIME;
      this.burst('spark',x,hy??this.hitY(part),z,16,6,.4);
    }
    // Shared exhaustion: alternating weapons cannot hold a boss forever.
    if ((moveId==='counter'||moveId==='powerCounter') && this.p.weapon==='gs' && !m.guard && !m.air && !m.under && m.state!=='topple' && !(m.bashCD>this.clock)) {
      m.bashCD=this.clock+LANCE_BASH.cd;
      this.burst('counter',x,hy??this.hitY(part),z,15,4,1,4);
      return this.setMon('flinch',LANCE_BASH.stun,'rise_stun');
    }
    // Lance shield-bash counter (user 2026-12-21): a landed bash stuns the beast, at most once per LANCE_BASH.cd.
    // A guest's bash arrives on the host as the 'counter' wire move.
    if ((this.p.cur?.bash || (moveId==='counter'||moveId==='powerCounter') && this.p.weapon === 'ln') && !m.guard && !m.air && !m.under && m.state !== 'topple') {
      this.burst('dust', m.x, .4, m.z, 14, 6, .6); this.emit('shake', { amount: .55 });
      if (!(m.bashCD > this.clock)) { m.bashCD = this.clock + LANCE_BASH.cd; this.burst('counter', m.x, (d.dims?.h || 2) * (d.scale || 1) * .9, m.z, 12, 3, .9, 2); return this.setMon('flinch', LANCE_BASH.stun, 'bash_stun'); }
      if(m.state==='flinch' && m.dur-m.t>.6)return;
      return this.setMon('flinch', .6);
    }
    // Hammer bat (released spin): the blow sends the beast sliding away to the swing's
    // side and staggers it; a full-power bat knocks it over, at most once per BAT.cd.
    if (this.wt === 'hm' && this.p.combo === -2 && !m.guard && !m.air && !m.under && m.state !== 'topple') {
      const f = clamp(this.p.frac || 0, 0, 1), yaw = this.p.yaw, sc = d.scale || 1;
      let kx = Math.sin(yaw) + Math.cos(yaw) * BAT.side, kz = Math.cos(yaw) - Math.sin(yaw) * BAT.side; const kl = Math.hypot(kx, kz) || 1;
      const v = (BAT.v0 + BAT.v1 * f) / sc * (this.q.mon==='crab'?crabSlide(m,sc,shell):1); m.kb = { x: kx / kl * v, z: kz / kl * v };
      this.burst('dust', m.x, .4, m.z, 16, 7, .7); this.emit('shake', { amount: .5 + .4 * f }); m.stag = 0;
      const est = [.7, .35][m.enrStage]; if (est && m.hp / m.maxHp < est) { m.enrStage++; m.rageQ = true; }
      if (f >= BAT.full && shell?.kind!=='graze' && !(m.batCD > this.clock)) { m.batCD = this.clock + BAT.cd; this.emit('batKO', { playerId: this.p.id }); return this.setMon('topple', BAT.down, 'topple'); }
      return this.setMon('flinch', BAT.flinch + BAT.flinch * f);
    }
    if (this.wt === 'hm' && part === 'head' && m.state !== 'topple' && m.state !== 'dead') {
      m.ko = (m.ko || 0) + dmg; m.koTh ??= m.maxHp * KO_SHARE;
      if (m.ko >= m.koTh) { m.ko = 0; m.koTh *= KO_GROW; m.stag = 0; this.emit('ko', { playerId: this.p.id }); return this.setMon('topple', KO_TIME, 'ko'); }
    }
    if (newlyBroken) return;
    if (!m.guard && !m.hold && m.stag >= m.maxHp * .13 && m.state !== 'topple' && m.state !== 'roar') { m.stag = 0; this.setMon('flinch', .95); }
    const st = [.7, .35][m.enrStage]; if (st && m.hp / m.maxHp < st) { m.enrStage++; m.rageQ = true; }
  }
  breakPart(part) {
    this.m.broke[part] = true; if(this.q.mon!=='mole' && this.q.mon!=='goby' && this.q.mon!=='eater' && this.q.mon!=='owl' && this.q.mon!=='cobra' && this.q.mon!=='shark' && this.q.mon!=='mandrill' && this.q.mon!=='caiman' && this.q.mon!=='scarab' && this.q.mon!=='sickle' && this.q.mon!=='chord' && this.q.mon!=='walrus' && this.q.mon!=='lotus' && this.q.mon!=='ram' && this.q.mon!=='opal' && this.q.mon!=='jade' && this.q.mon!=='forge' && this.q.mon!=='rime' && this.q.mon!=='orchid' && this.q.mon!=='bell' && this.q.mon!=='ray' && this.q.mon!=='atlas' && this.q.mon!=='crane' && this.q.mon!=='moth' && this.q.mon!=='golem' && this.q.mon!=='hydra' && this.q.mon!=='mammoth' && this.q.mon!=='pangolin' && this.q.mon!=='toad' && this.q.mon!=='lantern' && this.q.mon!=='crab' && this.q.mon!=='wyrm' && this.q.mon!=='scorp' && this.q.mon!=='gale' && this.q.mon!=='stag' && this.q.mon!=='weaver' && this.q.mon!=='reaper' && !this.isMaw() && !this.isMutant() && !this.isWarrok() && !this.isPumpkin())this.sound('break'); this.emit('shake', { amount: .6 }); this.stop = .14;
    this.emit('break', { part });
    this.toast('brk_' + part, 'good'); if (!(this.m.hold && this.m.dur - this.m.t > 1.5)) this.setMon('flinch', 1.5);
    if (!this.network) this.dropPart(part);
  }
  // Break drops (drops.js, solo only): the broken part leaves a glowing piece to pick up.
  dropPart(part) {
    const k = dropMat(PREFIX[this.q.mon], part, !!(MONSTERS[this.q.mon].actor || MONSTERS[this.q.mon].loot === 'parts')); if (!k) return;
    const pt = this.mParts().find((q) => q.n === part) || this.m, p = this.p, at = dropSpot(pt.x, pt.z, p.x, p.z);
    this.clampArena(at, this.R - 1);
    (this.drops ||= []).push({ k, part, x: at.x, z: at.z, end: this.clock + DROP.life });
  }
  updDrops() {
    if (!this.drops?.length || this.over) return;
    this.drops = this.drops.filter((d) => {
      if (this.clock >= d.end) return false;
      for (const p of this.players) if (p.state !== 'dead' && Math.hypot(p.x - d.x, p.z - d.z) < DROP.r) {
        (this.picked ||= {})[d.k] = (this.picked[d.k] || 0) + 1; this.pickN = (this.pickN || 0) + 1; return false; // no emit: the view toasts (R20 golden digests)
      }
      return true;
    });
  }
  // A charge into a standing pillar: it shatters, the monster takes a knock and goes down.
  slamPillar(i) {
    const m = this.m, sp = pillarSpots(this.q)[i]; this.pd = (this.pd | 0) | (1 << i);
    this.burst('dust', sp.x, 2, sp.z, 34, 11, 1.1); this.burst('dust', m.x, 1, m.z, 18, 7, .8);
    this.sound(m.molePlan?'stStone':m.gobyPlan?'sgStone':m.eaterPlan?'aeStone':m.owlPlan?'owStone':m.cobraPlan?'scStone':m.sharkPlan?'khRock':m.mandrillPlan?'smRock':m.caimanPlan?'vcRock':m.scarabPlan?'csRock':m.sicklePlan?'sdRock':m.chordPlan?'cbRock':m.walrusPlan?'rwRock':m.lotusPlan?'mlRock':m.ramPlan?'grRock':m.opalPlan?'onRock':m.jadePlan?'jpRock':m.forgePlan?'fbRock':m.rimePlan?'rlRock':m.orchidPlan?'omStone':m.bellPlan?'bhStone':m.rayPlan?'grStone':m.cranePlan?'ecStone':m.pangoPlan?'pgRim':m.lanternPlan?'slWake':m.crabPlan?'bcStone':'stomp'); this.emit('shake', { amount: 1.2 });
    if (m.hp > 1) m.hp = Math.max(1, m.hp - Math.round(m.maxHp * PILLAR.dmg));
    this.setMon('topple', PILLAR.down, 'wall_slam');
  }
  trip(dive) {
    const m=this.m;
    m.stag=0; m.moving=0;
    this.burst(dive?'feather':'dust',m.x,.5,m.z,18,6,.65,2);
    this.setMon('topple',dive?3.2:2.6,'topple');
  }
  diveTarget(x,z) {
    const m=this.m, dx=x-m.x, dz=z-m.z;
    const t=m.broke.arms?Math.min(1,10/(Math.hypot(dx,dz)||1)):1;
    m.tx=m.x+t*dx; m.tz=m.z+t*dz;
  }
  setMon(state, dur, toast, hold) {
    const m=this.m;
    if(m.grovePlan){
      delete m.grovePlan;
      if(m.zones)m.zones=m.zones.filter(z=>!z.garden);
    }
    delete m.molePlan; delete m.sounded; delete m.crossed;
    delete m.gobyPlan; delete m.tideReady; delete m.spentTide;
    delete m.eaterPlan; delete m.woundSide;
    delete m.owlPlan; delete m.shelved;
    delete m.cobraPlan; delete m.gilded;
    delete m.sharkPlan; delete m.tempered;
    delete m.mandrillPlan; delete m.bloom;
    delete m.caimanPlan; delete m.wetBank;
    delete m.scarabPlan; delete m.recoilReady;
    delete m.sicklePlan; delete m.lastIce;
    delete m.chordPlan; delete m.chordMark;
    delete m.walrusPlan;
    delete m.lotusPlan;
    delete m.ramPlan;
    delete m.opalPlan;
    delete m.jadePlan;
    delete m.forgePlan;
    delete m.rimePlan;
    delete m.orchidPlan;
    delete m.bellPlan;
    delete m.rayPlan;
    delete m.atlasPlan;
    delete m.cranePlan;
    delete m.mothPlan;
    if(m.golemPlan){
      delete m.golemPlan;delete m.fp;delete m.op;
      if(m.zones)m.zones=m.zones.filter(z=>!z.prison);
    }
    if(m.hydraPlan){
      delete m.hydraPlan;delete m.lg;delete m.bd;
      if(m.zones)m.zones=m.zones.filter(z=>!z.magma);
    }
    if(m.tuskPlan){
      delete m.tuskPlan;
      if(m.zones)m.zones=m.zones.filter(z=>!z.seam);
    }
    if(m.pangoPlan){
      delete m.pangoPlan;delete m.chain;
      if(m.zones)m.zones=m.zones.filter(z=>!z.storm);
    }
    if(m.toadPlan){delete m.tl;delete m.toadPlan}
    delete m.lanternPlan; delete m.crabPlan; delete m.wyrmPlan; delete m.scorpPlan; delete m.wingPlan; delete m.snarePlan; delete m.cleave; delete m.seeds; delete m.freeze; delete m.chop; delete m.cut; delete m.emberPlan; delete m.frostMark; delete m.rooting; delete m.petAt; delete m.petFocus; delete m.petFocusT;
    if(state==='topple' && this.q.mon==='legacy_frost')m.limpUntil=this.clock+dur+4;
    if(m.ak==='forage') delete m.fg;
    if(m.ak==='stance') delete m.st;
    if(m.ak==='icebound'){delete m.boundPose;delete m.air;m.y=0}
    if(m.ak==='polarity') delete m.orePose;
    if(m.ak==='skyrail') delete m.glidePose;
    if(m.ak==='floodjaw') delete m.pondPose;
    if(m.ak==='sunshade') delete m.ashPose;
    if(m.ak==='undertow') delete m.mawPose;
    if(m.ak==='cloudgate') delete m.gatePose;
    if(m.ak==='skimmer') delete m.skipPose;
    if(m.ak==='diamond') delete m.silkPose;
    if(m.ak==='kilnwind') delete m.kilnPose;
    if(m.ak==='vise') delete m.clampPose;
    if(m.ak==='petalturn') delete m.coral;
    if(m.ak==='hourglass') delete m.sandDial;
    if(m.ak==='nectar') delete m.nectar;
    if(m.ak==='inkwash') delete m.ink;
    if(m.ak==='harrow') delete m.scoreLine;
    if(m.ak==='bellows') delete m.ventPose;
    if(m.ak==='leafroll') delete m.scroll;
    if(m.ak==='pistol') delete m.jet;
    if(m.ak==='calving') delete m.shelf;
    if(m.ak==='spoor') delete m.paw;
    if(m.ak==='arpeggio') delete m.strings;
    if(m.ak==='caldera') delete m.cinder;
    if(m.ak==='prism') delete m.sunspot;
    if(m.ak==='furrow') delete m.seam;
    if(m.ak==='spawnfoam') delete m.roe;
    if(m.ak==='resin') delete m.sap;
    if(m.ak==='eaves') delete m.drift;
    if(m.ak==='sundial') delete m.sun;
    if(m.ak==='press') delete m.furnace;
    if(m.ak==='drum') delete m.grove;
    if(m.ak==='fork') delete m.drainage;
    if(m.ak==='floe') delete m.iceGrid;
    if(m.ak==='sonar') delete m.note;
    if(m.ak==='breaker') delete m.surf;
    if(m.ak==='germinate') { delete m.buds; delete m.bulb; delete m.budEnr; }
    if(m.ak==='crosswind') delete m.galeEnr;
    if(m.ak==='helix') delete m.coilEnr;
    if(m.ak==='plumage') delete m.fanEnr;
    if(m.ak==='smelting') delete m.kilnEnr;
    if(m.ak==='trace'){delete m.prints;delete m.traceEnr;}
    if(m.ak==='roll'){delete m.leg;delete m.ryaw;delete m.aims;}
    m.state = state; m.t = 0; m.dur = dur || 0; m.spin = 0; m.y = 0; m.atk = null; delete m.air; delete m.under; delete m.guard; if (hold) m.hold = hold; else delete m.hold; this.hideTele(); if (toast) { this.toast(toast, 'good'); if(this.q.mon!=='mole' && this.q.mon!=='goby' && this.q.mon!=='eater' && this.q.mon!=='owl' && this.q.mon!=='cobra' && this.q.mon!=='shark' && this.q.mon!=='mandrill' && this.q.mon!=='caiman' && this.q.mon!=='scarab' && this.q.mon!=='sickle' && this.q.mon!=='chord' && this.q.mon!=='walrus' && this.q.mon!=='lotus' && this.q.mon!=='ram' && this.q.mon!=='opal' && this.q.mon!=='jade' && this.q.mon!=='forge' && this.q.mon!=='rime' && this.q.mon!=='orchid' && this.q.mon!=='bell' && this.q.mon!=='ray' && this.q.mon!=='atlas' && this.q.mon!=='crane' && this.q.mon!=='moth' && this.q.mon!=='golem' && this.q.mon!=='hydra' && this.q.mon!=='mammoth' && this.q.mon!=='pangolin' && this.q.mon!=='toad' && this.q.mon!=='lantern' && this.q.mon!=='crab' && this.q.mon!=='wyrm' && this.q.mon!=='scorp' && this.q.mon!=='gale' && this.q.mon!=='stag' && this.q.mon!=='weaver' && (toast!=='coat_brk' || !this.isMutant()))this.sound('stomp'); } this.emitMonsterState(); }
  // EXHAUST: a spent rage leaves the beast tired on a live hunting ground.
  monTire() {
    const m = this.m; if (!Number.isFinite(this.q.arena) || this.over || m.state === 'dead' || m.hp <= 0) return;
    m.tired = this.clock + EXHAUST.dur; this.toast('beast_tired', 'good');
    if (m.state === 'chase' || m.state === 'idle') { this.setMon('flinch', EXHAUST.pant); m.pant = this.clock + EXHAUST.pant; }
  }
  monRoar(rage) { this.emit('roar', { rage }); const m = this.m; this.setMon('roar', 1.75); m.roared = false; if (rage) { delete m.tired; delete m.pant; m.enr = true; m.enrT = 40; m.rageQ = false; this.toast('enrage', 'bad'); } this.emitMonsterState(); }
  monDie() { this.emit('death'); const m = this.m; m.hp = 0; this.setMon('dead', 0); this.slow = 1.3; this.toast('slain', 'good'); this.sound('hitBig'); this.projs.length = 0; delete m.zones; this.finish(true, 4.2); }
  hideTele() { this.emit('hideTele'); }
  showTele(...args) { this.emit('telegraph', { args }); }

  // As with foraging, historic hunts without an arena retain their old rules.
  isWarrok(){return this.q.mon==='warrok' && Number.isFinite(this.q.arena)}
  isMaw(){return this.q.mon==='boar' && Number.isFinite(this.q.arena)}
  isPumpkin(){return this.q.mon==='ember' && Number.isFinite(this.q.arena)}
  isMutant(){return this.q.mon==='frost' && Number.isFinite(this.q.arena)}
  pickAttack(dist, ad) {
    const m = this.m, d = this.def, s = d.scale, c = []; let tot = 0;
    if(this.q.mon==='mole'){
      const k=moleChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='goby'){
      const k=gobyChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='eater'){
      const k=eaterChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='owl'){
      const k=owlChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='cobra'){
      const k=cobraChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='shark'){
      const k=sharkChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='mandrill'){
      const k=mandrillChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='caiman'){
      const k=caimanChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='scarab'){
      const k=scarabChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='sickle'){
      const k=sickleChoice(m,dist,ad,s,this.p);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='chord'){
      const k=chordChoice(m,dist,ad,s,this.p);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='walrus'){
      const k=walrusChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='lotus'){
      const k=lotusChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='ram'){
      const k=ramChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='opal'){
      const k=opalChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='jade'){
      const k=jadeChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='forge'){
      const k=forgeChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='rime'){
      const k=rimeChoice(m,dist,ad,s,this.p);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='orchid'){
      const k=orchidChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='bell'){
      const k=bellChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='ray'){
      const k=rayChoice(m,dist,ad,s);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='atlas'){
      const k=atlasChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='crane'){
      const k=craneChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='moth'){
      const k=mothChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='golem'){
      const k=golemChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='hydra'){
      const k=hydraChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='mammoth'){
      const k=tuskChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='pangolin'){
      const k=pangoChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='toad'){
      const k=toadChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='lantern'){
      const k=lanternChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='crab'){
      const k=crabChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='wyrm'){
      const k=wyrmChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='scorp'){
      const k=scorpChoice(m,dist,ad,s,this.clock);
      if(!k || !((m.phase && d.atks2)||d.atks)[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='gale' && !(m.phase && d.atks2)){
      const k=galeChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='stag'){
      const k=stagChoice(m,dist,ad,s,this.clock,ROOTS);
      if(!k || !((m.phase && d.atks2)||d.atks)[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='weaver' && !(m.phase && d.atks2)){
      const k=weaverChoice(m,dist,ad,s,this.clock);
      if(!k || !d.atks[k])return false;
      this.startMonAtk(k);return true;
    }
    if(this.isWarrok()){
      const k=warrokChoice(m,dist,ad,s,this.clock,STANCE);
      if(!k)return false;
      this.startMonAtk(k);return true;
    }
    if(this.isPumpkin()){
      const k=pumpkinChoice(m,dist,ad,s,this.clock);
      if(!k)return false;
      this.startMonAtk(k);return true;
    }
    if(this.isMutant()){
      const k=mutantChoice(m,dist,ad,s,this.clock);
      if(!k)return false;
      this.startMonAtk(k);return true;
    }
    if(this.isMaw()){
      const k=mawChoice(m,dist,ad,s,this.clock,this.canForage());
      if(!k)return false;
      this.startMonAtk(k);return true;
    }
    const mantis=this.q.mon==='reaper';
    if(mantis){
      const move=reaperChoice(m,dist,ad,s,this.clock);
      if(move){this.startMonAtk(move);return true}
      if(m.petFocus || dist<=4.65*s)return false;
    }
    const drake=this.q.mon==='legacy_ember';
    if(drake){
      const move=emberChoice(m,dist,ad,s,this.clock);
      if(move){this.startMonAtk(move);return true}
      if(m.petFocus || dist<=5.5*s)return false;
    }
    const wolf=this.q.mon==='legacy_frost';
    if(wolf && dist<=5.3*s){
      const k=frostChoice(m,dist,ad,s,this.p.state==='atk');
      if(!k)return false;
      this.startMonAtk(k);return true;
    }
    if(this.q.mon==='bramble' && dist<6 && dist<=6*s) {
      const target=m.petFocus?this.pets?.find(q=>q.id===m.petFocus):this.p;
      const k=target && brambleChoice(m,target,s);
      if(!k)return false;
      this.startMonAtk(k);return true;
    }
    // Keep the original humanoid opening scripts; their authored attack sequences
    // have separate weapon timing. Companion fights use the new decisions throughout.
    const tactical = this.pets || !['boar','frost','ember','warrok'].includes(this.q.mon);
    const atks = (m.phase && d.atks2) || d.atks;
    for (const k in atks) {
      if(mantis && (['bite','sweep','stomp','reap'].includes(k) || k==='spit' && m.broke.head || k===m.last))continue;
      if(drake){
        if(k==='bite'||k==='sweep'||Math.abs(ad)>.78)continue;
        if(k==='breath' && (m.broke.head || dist>13))continue;
        if(k==='charge' && (m.broke.head || dist<16))continue;
        if(k==='leap' && dist<11)continue;
      }
      if(wolf){
        if(k==='bite'||k==='sweep'||m.petFocus)continue;
        if(k==='leap'&&(m.limpUntil>this.clock||m.last==='leap'))continue;
        if(k==='charge'&&(m.limpUntil>this.clock||dist<14||Math.abs(ad)>.52))continue;
      }
      if(this.q.mon==='bramble' && (k==='bite'||k==='sweep'))continue;
      if (m.petFocus && !['bite','sweep','stomp'].includes(k)) continue;
      const A = MA[k], f = A.melee ? s : 1; if (dist < A.min * f || dist > A.max * f || Math.abs(ad) > A.ang) continue;
      // Approach on foot first. Otherwise a 36 m charge always wins before
      // the glide is in range, stranding both hunters in the bite loop.
      if(k==='charge'&&(this.q.mon==='glider'||this.q.mon==='rhino')&&!m.last)continue;
      if(k==='starwheel' && dist/s>15.8)continue;
      if(k==='jellypulse' && (dist/s<(m.broke.tail?6.8:4.15)||dist/s>(m.broke.arms?8.7:12.9)))continue;
      if(k==='skyrail'){
        const x=Math.abs(Math.sin(ad)*dist/s),z=Math.cos(ad)*dist/s;
        if(this.glideLength(dist)<6.2||(m.broke.head&&(m.broke.arms||x<(m.broke.tail?GLIDE.wide:GLIDE.gap)))||
           (m.broke.arms&&Math.hypot(x,z-this.glideLength(dist))>GLIDE.radius))continue;
      }
      if(k==='floodjaw'){
        const x=Math.abs(Math.sin(ad)*dist/s),z=Math.cos(ad)*dist/s;
        const side=z<POND.mid?-1:1;
        if((m.broke.head&&m.broke.arms)||x>(m.broke.tail?POND.cut:POND.half)||
           Math.abs(z-POND.mid)>Math.abs(pondFront(x,side,1)-POND.mid)+POND.lip||
           (m.broke.head&&z<POND.mid-POND.lip)||(m.broke.arms&&z>POND.mid+POND.lip))continue;
      }
      if (k === 'sunshade' && ((m.broke.head && m.broke.arms) || (m.broke.tail && dist>ASH.cut*s))) continue;
      if (k === 'undertow' && m.broke.head && m.broke.arms && m.broke.tail) continue;
      if (k === 'cloudgate' && ((m.broke.head && m.broke.arms) || (m.broke.tail && dist>7.28*s))) continue;
      if (k === 'skimmer' && m.broke.head && m.broke.arms) continue;
      if (k === 'diamond' && m.broke.head && m.broke.arms && m.broke.tail) continue;
      if (k === 'refraction' && m.broke.head && m.broke.arms) continue;
      if (k === 'icecoat' && (m.coat || (m.coatCd ?? 0) > this.clock)) continue;
      if (k === 'forage' && !this.canForage()) continue;
      if (k === 'stance' && (m.hp >= m.maxHp * STANCE.hp || (m.stCd ?? 0) > this.clock)) continue;
      let w = atks[k];
      if(wolf && !m.petFocus){
        if(k==='leap')w*=this.p.moving?2.2:.42;
        if(k==='spit' && m.broke.head)w*=.4;
      }
      if (k === m.last) w *= .3; if (k === 'sweep') w *= Math.abs(ad) > 1.6 ? 3 : dist > 4.5 * s ? .35 : 1; if (!A.melee && dist < 12) w *= .6;
      // Read the hunter only at decision time. No tracking changes after the tell.
      if (!m.petFocus && m.last && tactical) {
        const flank = Math.abs(ad) > .91, close = dist < 5.7*s;
        if (flank && close && k==='sweep' && !m.broke.tail) w *= 3;
        if (close && !flank && k==='stomp' && this.p.state==='atk') w *= 2;
        if (k==='charge' && (m.broke.head || Math.abs(ad)>1.35)) w *= .24;
        if (k==='leap' && this.p.moving && dist>10) w *= 2;
        if (m.enr && !['charge','bite','sweep','stomp','leap'].includes(k)) w *= 1.55;
      }
      c.push([k, w]); tot += w;
    }
    if (!c.length) return false;
    if (m.last && !m.petFocus && tactical) {
      const i = c.findIndex(v=>v[0]===m.last);
      if (i>=0 && c.length>1) {
        // With three options, rotate. With just two, keep the last one possible.
        if (c.length>2) { tot -= c[i][1]; c.splice(i,1); }
        else { tot -= c[i][1]*.55; c[i][1] *= .45; }
      }
    }
    let r = this.random() * tot;
    for (const [k, w] of c) { r -= w; if (r <= 0) { this.startMonAtk(k); return true; } }
    this.startMonAtk(c[0][0]); return true;
  }
  // Mutant's ice coat: broken (its hp spent) it shatters and the Mutant topples; out of time it melts.
  shatterFx() {
    const m=this.m;
    this.burst('ice',m.x,(this.def.dims.h || 2)*this.def.scale*.6,m.z,23,9,.74);
    this.sound(this.isMutant()?'mutShatter':'break');
  }
  updCoat() {
    const m = this.m, c = m.coat, s = this.def.scale, h = (this.def.dims.h || 2) * s;
    if (c.hp <= 0) { delete m.coat; this.shatterFx(); this.emit('shake', { amount: 1 }); this.stop = Math.max(this.stop, .12);
      if (m.state !== 'dead' && !m.air && !m.under) this.setMon('topple', COAT.down, 'coat_brk'); else this.toast('coat_brk', 'good'); }
    else if (c.until <= this.clock) { delete m.coat; this.burst('water', m.x, h * .5, m.z, 16, 4, .7); this.toast('coat_off', ''); }
  }
  // Maw's forage (FORAGE): only on a live hunting ground, hurt enough, off cooldown.
  canForage() {
    const m = this.m; return !m.iv && Number.isFinite(this.q.arena) && gatherSpots(this.q).length > 0 && m.hp < m.maxHp * FORAGE.hp && (m.fgCd ?? 0) <= this.clock;
  }
  forageWind(wk, dt) {
    const m = this.m;
    if (!m.fg) { const sp = gatherSpots(this.q); let i = 0, best = Infinity;
      sp.forEach((o, j) => { const d = Math.hypot(o.x - m.x, o.z - m.z); if (d < best) { best = d; i = j; } });
      m.fg = { i, x: sp[i].x, z: sp[i].z, eat: 0, heads: 0, dmg: 0 }; m.fgCd = +(this.clock + FORAGE.cd).toFixed(3);
      this.sound('roar'); this.toast('fg_go', 'bad'); }
    m.yaw = turn(m.yaw, Math.atan2(m.fg.x - m.x, m.fg.z - m.z), 3 * dt);
    this.showTele('circle', m.fg.x, m.fg.z, 0, FORAGE.ring, FORAGE.ring, wk);
  }
  forageAct(tA, dt) {
    const m = this.m, d = this.def, s = d.scale, f = m.fg, A = m.atk, W = m.t - tA;
    if (!f) { m.t = W + A.a; return; }
    if (!f.at) {
      const [hx, hz] = this.mPt(0, d.dims.headZ * .8), dx = f.x - m.x, dz = f.z - m.z;
      if (Math.hypot(hx - f.x, hz - f.z) < FORAGE.near || Math.hypot(dx, dz) < FORAGE.near) { f.at = 1; m.moving = 0; this.hideTele(); this.sound('mawGnaw'); this.burst('dust', hx, .3, hz, 12, 4, .6); return; }
      if (tA > FORAGE.give) { delete m.fg; m.t = W + A.a; return; }
      m.yaw = turn(m.yaw, Math.atan2(dx, dz), 4 * dt);
      const v = d.speed * this.hr.spd * (m.enr ? 1.25 : 1) * (m.mud ? MUD.mon : 1) * FORAGE.run * dt;
      m.x += Math.sin(m.yaw) * v; m.z += Math.cos(m.yaw) * v; m.walk += v; m.moving = 2;
      this.showTele('circle', f.x, f.z, 0, FORAGE.ring, FORAGE.ring, 1);
      return;
    }
    m.moving = 0; f.eat += dt;
    m.hp = Math.min(m.maxHp, m.hp + m.maxHp * FORAGE.heal * dt / FORAGE.eat);
    const [hx, hz] = this.mPt(0, d.dims.headZ * .8);
    this.emit('chanceBurst', { chance: .35, args: ['heal', hx, .5 * s, hz, 2, 2, .6, -1] });
    if (f.eat >= FORAGE.eat - 1e-9) {
      if (!this.network) for (const q of this.players) (q.gat ||= {})[f.i] = this.clock + GATHER.back;
      this.burst('heal', m.x, 1.4 * s, m.z, 18, 3, .8, -2); this.sound('roar'); this.toast('fg_done', 'bad'); delete m.fg; m.t = W + A.a;
    }
  }
  // Warrok's counter stance: hold the guard, watch for blows (stanceHit), open up if left alone.
  stanceAct(tA, dt, first) {
    const m = this.m, s = this.def.scale, h = (this.def.dims.h || 2) * s, A = m.atk;
    if (first) { m.flag = 1; m.st = { head: 0 }; m.stCd = +(this.clock + STANCE.cd).toFixed(3); this.sound(this.isWarrok()?'wrGuard':'roar'); this.toast('stance_on', 'bad'); this.emit('shake', { amount: .35 }); }
    if (!m.st) return;
    this.showTele('circle', m.x, m.z, 0, STANCE.slam * s, STANCE.slam * s, 1);
    this.emit('chanceBurst', { chance: .45, args: ['fire', m.x, h * .7, m.z, 1, 2.2, .5, 0] });
    if (tA + dt >= (m.broke.arms ? STANCE.short : A.a) - 1e-9) {
      // Nobody took the bait: the guard drops and it is left open.
      delete m.st; this.hideTele(); this.setMon('flinch', STANCE.open, 'stance_open');
    }
  }
  stanceHit(part, dmg) {
    const m = this.m, st = m.st; if (!st || m.state !== 'atk' || m.ak !== 'stance') return;
    const s = this.def.scale, A = m.atk;
    if (part === 'head') {
      st.head += dmg;
      if (st.head < m.maxHp * (m.broke.head ? STANCE.headBroken : STANCE.head)) return;
      delete m.st; this.hideTele(); this.burst('fire', m.x, 2 * s, m.z, 26, 8, .8); this.emit('shake', { amount: .8 }); this.stop = Math.max(this.stop, .12);
      if (m.hp > 0) this.setMon('topple', STANCE.down, 'stance_brk'); else this.toast('stance_brk', 'good');
      return;
    }
    // Counter: a fire slam round its feet, then (arms intact) a ring that rolls out across the ground.
    delete m.st; this.hideTele(); this.sound(this.isWarrok()?'wrCounter':'roar'); this.toast('stance_counter', 'bad');
    this.zone({ k: 'quake', x: m.x, z: m.z, r: STANCE.slam * s, d: STANCE.delay, dmg: A.dmg, heavy: true, fx: 'fire', c: 0xff5a1a });
    if (!m.broke.arms) this.zone({ k: 'ring', x: m.x, z: m.z, r: STANCE.slam * s, v: STANCE.rv, rmax: STANCE.ring * s, d: STANCE.delay, dmg: A.dmg * STANCE.ringDmg, heavy: true, hit: {}, fx: 'fire', c: 0xff7a2a });
    const er = (m.enr ? .85 : 1) * (this.q.elite ? ELITE.pace : 1); m.t = Math.max(m.t, A.w * er + A.a);
    if(this.isWarrok())this.emitMonsterState();
  }
  // A blow landed on the Maw while it eats: three to the head (or enough damage) and it chokes.
  forageHit(part, dmg) {
    const m = this.m, f = m.fg; if (!f?.at || m.state !== 'atk' || m.ak !== 'forage') return;
    if (part === 'head') f.heads++; f.dmg += dmg;
    if (f.heads < FORAGE.heads && f.dmg < m.maxHp * FORAGE.cut) return;
    delete m.fg; const s = this.def.scale; this.burst('dust', m.x, 1, m.z, 24, 7, .8); this.emit('shake', { amount: .8 }); this.stop = Math.max(this.stop, .1);
    if (m.hp > 0) this.setMon('topple', FORAGE.down, 'fg_choke'); else this.toast('fg_choke', 'good');
  }
  thornGap() { const m = this.m; return m.broke.head ? THORN.gapHead : m.enr ? THORN.gap2 : THORN.gap; }
  reapLines() { const m = this.m; return m.broke.arms ? 1 : m.enr ? REAP.lines2 : REAP.lines; }
  startMonAtk(k) { const m = this.m; m.state = 'atk'; m.t = 0; m.ak = k; m.atk = MA[k]; m.last = k; m.flag = 0; m.hitP = false; m.hitPlayers = {}; m.fired = 0; m.tick = 0; m.spin = 0;
    const pf = m.petFocus && this.pets?.find(q => q.id === m.petFocus && q.st !== 'down');
    if (pf) { m.petAt = { x: pf.x, z: pf.z }; m.hunterBeats = 0; }
    else {
      delete m.petAt; delete m.petFocus;
      if (this.pets) m.hunterBeats = Math.min(3,(m.hunterBeats || 0)+1);
    }
    if (this.network?.role === 'world') m.netTarget = pf ? { x: pf.x, z: pf.z } : { x: this.p.x, z: this.p.z };
    if(this.q.mon==='mole'){
      if(k!=='furrow' && this.def.atks[k]){
        const f=m.molePlan=molePlan(this,pf||this.p);
        m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      }else delete m.molePlan;
      if(k==='furrow'){delete m.digDue;delete m.strokes}
      delete m.sounded; delete m.crossed;
    }
    if(this.q.mon==='goby'){
      if(k!=='spawnfoam' && this.def.atks[k]){
        const f=m.gobyPlan=gobyPlan(this,pf||this.p);
        m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      }else delete m.gobyPlan;
      delete m.tideReady; delete m.spentTide;
    }
    if(this.q.mon==='eater'){
      if(k!=='resin' && this.def.atks[k]){
        const f=m.eaterPlan=eaterPlan(this,pf||this.p);
        m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      }else delete m.eaterPlan;
      delete m.woundSide;
    }
    if(this.q.mon==='owl'){
      if(k!=='eaves' && this.def.atks[k]){
        const f=m.owlPlan=owlPlan(this,pf||this.p);
        m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      }else delete m.owlPlan;
      delete m.shelved;
    }
    if(this.q.mon==='cobra'){
      if(k!=='sundial' && this.def.atks[k]){
        const f=m.cobraPlan=cobraPlan(this,pf||this.p);
        m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      }else delete m.cobraPlan;
      delete m.gilded;
    }
    if(this.q.mon==='shark'){
      if(k!=='press' && this.def.atks[k]){
        const f=m.sharkPlan=sharkPlan(this,pf||this.p);
        m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      }else delete m.sharkPlan;
      delete m.tempered;
    }
    if(this.q.mon==='mandrill'){
      if(k!=='drum' && this.def.atks[k]){
        const f=m.mandrillPlan=mandrillPlan(this,pf||this.p);
        m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      }else delete m.mandrillPlan;
      delete m.bloom;
    }
    if(this.q.mon==='caiman'){
      if(k!=='fork' && this.def.atks[k]){
        const f=m.caimanPlan=caimanPlan(this,pf||this.p,m.wetBank);
        m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      }else delete m.caimanPlan;
      delete m.wetBank;
    }
    if(this.q.mon==='scarab' && this.def.atks[k]){
      const f=m.scarabPlan=scarabPlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      delete m.recoilReady;
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.scarabPlan;
    if(this.q.mon==='sickle' && this.def.atks[k]){
      const f=m.sicklePlan=sicklePlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      delete m.lastIce;
      if(k!=='floe')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.sicklePlan;
    if(this.q.mon==='chord' && this.def.atks[k]){
      delete m.chordMark;
      const f=m.chordPlan=chordPlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='sonar')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.chordPlan;
    if(this.q.mon==='walrus' && this.def.atks[k]){
      const f=m.walrusPlan=walrusPlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='breaker')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.walrusPlan;
    if(this.q.mon==='lotus' && this.def.atks[k]){
      const f=m.lotusPlan=lotusPlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='germinate')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.lotusPlan;
    if(this.q.mon==='ram' && this.def.atks[k]){
      const f=m.ramPlan=ramPlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='crosswind')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.ramPlan;
    if(this.q.mon==='opal' && this.def.atks[k]){
      const f=m.opalPlan=opalPlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='helix')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.opalPlan;
    if(this.q.mon==='jade' && this.def.atks[k]){
      const f=m.jadePlan=jadePlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='plumage')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.jadePlan;
    if(this.q.mon==='forge' && this.def.atks[k]){
      const f=m.forgePlan=forgePlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='smelting')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.forgePlan;
    if(this.q.mon==='rime' && this.def.atks[k]){
      const f=m.rimePlan=rimePlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='trace')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.rimePlan;
    if(this.q.mon==='orchid' && this.def.atks[k]){
      const f=m.orchidPlan=orchidPlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='shear')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.orchidPlan;
    if(this.q.mon==='bell' && this.def.atks[k]){
      const f=m.bellPlan=bellPlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      if(k!=='chime')m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.bellPlan;
    if(this.q.mon==='ray' && this.def.atks[k]){
      const f=m.rayPlan=rayPlan(this,pf||this.p,(m.enr?.85:1)*(this.q.elite?ELITE.pace:1));
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.rayPlan;
    if(this.q.mon==='atlas' && this.def.atks[k]){
      const f=m.atlasPlan=atlasPlan(this,pf||this.p);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.atlasPlan;
    if(this.q.mon==='crane' && this.def.atks[k]){
      const f=m.cranePlan=cranePlan(this,pf||this.p);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.cranePlan;
    if(this.q.mon==='moth' && this.def.atks[k]){
      const f=m.mothPlan=mothPlan(this,pf||this.p);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
    }else delete m.mothPlan;
    if(this.q.mon==='golem' && this.def.atks[k]){
      const f=m.golemPlan=golemPlan(this,pf||this.p,pillarSpots(this.q),PILLAR.rad);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      if(k==='cage')m.cellUntil=this.clock+13;
      if(k==='fist')m.fistUntil=this.clock+7;
      if(k==='orbit')m.orbitUntil=this.clock+11;
    }else delete m.golemPlan;
    if(this.q.mon==='hydra' && this.def.atks[k]){
      const f=m.hydraPlan=hydraPlan(this,pf||this.p);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      if(k==='geyser')m.magmaUntil=this.clock+11;
      if(k==='fan')m.jetUntil=this.clock+10;
      if(k==='lunge')m.fangUntil=this.clock+7;
    }else delete m.hydraPlan;
    if(this.q.mon==='mammoth' && this.def.atks[k]){
      const f=m.tuskPlan=tuskPlan(this,pf||this.p);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      if(k==='blizzard')m.whiteout=this.clock+13;
      if(k==='stampede')m.iceWalk=this.clock+8;
      if(k==='trunk')m.grabUntil=this.clock+6;
    }else delete m.tuskPlan;
    if(this.q.mon==='pangolin' && this.def.atks[k]){
      const f=m.pangoPlan=pangoPlan(this,pf||this.p);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      if(k==='roll')m.wheelUntil=this.clock+10;
      if(k==='bolts')m.stormUntil=this.clock+9;
      if(k==='chain')m.linkUntil=this.clock+6;
    }else delete m.pangoPlan;
    if(this.q.mon==='toad' && ['tongue','bubbles','flop','bite','sweep','stomp'].includes(k)){
      const f=m.toadPlan=toadPlan(this,pf||this.p);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      if(k==='tongue')m.lashUntil=this.clock+7;
      if(k==='bubbles')m.puffUntil=this.clock+9;
      if(k==='flop'){
        pushOut(f.marks[0],pillarSpots(this.q),this.pd,this.def.dims.bw*this.def.scale*.55);
        m.flopUntil=this.clock+8;
      }
    }else delete m.toadPlan;
    if(this.q.mon==='lantern' && this.def.atks[k]){
      const f=m.lanternPlan=lanternPlan(this,pf||this.p,pillarSpots(this.q),PILLAR.rad);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      if(k==='beam')m.lightUntil=this.clock+9;
      if(k==='rain')m.bloomUntil=this.clock+7;
      if(k==='nova')m.pulseUntil=this.clock+7;
    }else delete m.lanternPlan;
    if(this.q.mon==='crab' && this.def.atks[k]){
      const f=m.crabPlan=crabPlan(this,pf||this.p,this.q.elite?ELITE.pace:1,pillarSpots(this.q),PILLAR.rad);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60};
      if(k==='shell')m.keepUntil=this.clock+10;
      if(k==='mortar')m.salvoUntil=this.clock+7;
    }else delete m.crabPlan;
    if(this.q.mon==='wyrm' && this.def.atks[k]){
      const f=m.wyrmPlan=wyrmPlan(this,pf||this.p,this.q.elite?ELITE.pace:1);
      const frame=f.speed?0:1/60;
      m.atk={...m.atk,w:f.wind,a:f.delay+frame,r:f.rest-frame};
      if(k==='burrow'){
        pushOut(f.marks[0],pillarSpots(this.q),this.pd,this.def.dims.bw*this.def.scale*.55);
        if(f.ring){f.ring.x=f.marks[0].x;f.ring.z=f.marks[0].z;}
        m.digUntil=this.clock+11;
      }
    }else delete m.wyrmPlan;
    if(this.q.mon==='scorp' && ['bite','sweep','stomp','charge','sting','whirl'].includes(k)){
      const f=m.scorpPlan=scorpPlan(this,pf||this.p,this.q.elite?ELITE.pace:1,STING,WHIRL);
      const frame=f.speed?0:1/60;
      m.atk={...m.atk,w:f.wind,a:f.delay+frame,r:f.rest-frame};
      if(k==='whirl')m.sinkUntil=this.clock+10;
    }else delete m.scorpPlan;
    if(this.q.mon==='gale' && ['bite','sweep','charge','skydive','gust','feathers'].includes(k)){
      const f=m.wingPlan=wingPlan(this,pf||this.p,this.q.elite?ELITE.pace:1);
      const frame=f.speed?0:1/60;
      m.atk={...m.atk,w:f.wind,a:f.delay+frame,r:f.rest-frame};
      if(k==='gust')m.wingSide=f.side;
      if(k==='feathers')m.quillUntil=this.clock+7;
      if(k==='skydive')m.diveUntil=this.clock+8;
    }else delete m.wingPlan;
    if(this.q.mon==='stag' && ['bite','sweep','stomp','roots','bloom','leap','charge'].includes(k)){
      const f=m.grovePlan=stagPlan(this,pf||this.p,this.q.elite?ELITE.pace:1,ROOTS,BLOOM);
      const frame=k==='charge'?0:1/60;
      m.atk={...m.atk,w:f.wind,a:f.delay+frame,r:f.rest-frame,
        dmg:k==='stomp'?22:k==='bite' && m.broke.head?13:m.atk.dmg};
      if(f.count || f.rings)m.gardenUntil=this.clock+f.wind+f.delay+f.rest+2.6;
    }else delete m.grovePlan;
    if(this.q.mon==='weaver' && ['bite','stomp','web','pool','hop'].includes(k)){
      const f=m.snarePlan=snarePlan(this,pf||this.p,this.q.elite?ELITE.pace:1);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60,
        dmg:k==='stomp'?22:k==='bite' && m.broke.head?13:m.atk.dmg};
      if(k==='web')m.silkUntil=this.clock+7.5;
      if(k==='pool')m.venomUntil=this.clock+7;
      if(f.flight)m.jumpUntil=this.clock+6;
    }else delete m.snarePlan;
    if(this.isWarrok() && ['bite','stomp','sweep','spit'].includes(k)){
      const f=m.cleave=cleavePlan(this,pf||this.p,this.q.elite?ELITE.pace:1);
      m.atk={...m.atk,w:f.wind,a:f.delay+1/60,r:f.rest-1/60,dmg:k==='stomp'?16:m.atk.dmg};
      if(f.delay)m.crossUntil=this.clock+(m.enr?5.5:8);
    }else delete m.cleave;
    if(this.isPumpkin() && (k==='stomp'||k==='breath'||k==='bite'||k==='sweep')){
      m.seeds=seedPlan(this,pf||this.p,this.q.elite?ELITE.pace:1);
      // Suspension drains all committed impacts, not the generic bite's
      // short contact. Never modify the shared attack (or the legacy beast).
      m.atk={...m.atk,w:m.seeds.wind,a:m.seeds.delay+1/60,r:m.seeds.rest-1/60,
        dmg:k==='stomp'?16:m.atk.dmg};
      if(m.seeds.delay)m.seedUntil=this.clock+(m.enr?5.8:8);
    }else delete m.seeds;
    if(k==='iceHalo' || (this.isMutant() && (k==='bite'||k==='sweep'))){
      m.freeze=freezePlan(this,pf||this.p,this.q.elite?ELITE.pace:1);
      if(k==='iceHalo')m.haloUntil=this.clock+(m.enr?6.5:9);
    }else delete m.freeze;
    if(this.isMaw() && ['bite','stomp','sweep'].includes(k)){
      m.chop=mawChop(this,pf||this.p,this.q.elite?ELITE.pace:1);
      if(m.chop.delay)m.splitUntil=this.clock+(m.enr?5:8);
    }else delete m.chop;
    if(this.q.mon==='reaper' && ['bite','sweep','stomp','reap'].includes(k)){
      m.cut=makeCut(this,pf||this.p,this.q.elite?ELITE.pace:1,REAP);
      if(k==='reap')m.fanUntil=this.clock+(m.enr?6:9);
    }else delete m.cut;
    if(EMBER_MOVES[k]){
      m.emberPlan=emberPlan(m,pf||this.p,this.def.scale,k,this.q.elite?ELITE.pace:1);
      if(k==='fireTongs')m.bellowsUntil=this.clock+(m.enr?7:10);
    }
    else delete m.emberPlan;
    if(FROST_MOVES[k])m.frostMark=frostMark(m,pf||this.p,this.def.scale,k,this.q.elite?ELITE.pace:1);
    else delete m.frostMark;
    if(k==='tuskDig'||k==='hindKick'){
      m.rooting=brambleMove(m,pf||this.p,this.def.scale,k,this.q.elite?ELITE.pace:1);
    }else delete m.rooting;
    if (k === 'trace') {
      // Lock all marks in the same monster event. Never re-target from
      // an owner's own (different) camera or local movement history.
      const target = pf || this.p, trail = target.trail || [];
      m.prints = [[target.x, target.z], ...[3, 7].map(i => trail[i] || trail.at(-1) || [target.x, target.z])];
      m.traceEnr = !!m.enr;
    }
    if (k === 'skimmer') {
      m.skipPose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('reedBuzz');
    }
    if (k === 'diamond') {
      m.silkPose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('silkDraw');
    }
    if (k === 'kilnwind') {
      m.kilnPose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('gularCall');
    }
    if (k === 'vise') {
      m.clampPose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('sawWind');
    }
    if (k === 'petalturn') {
      m.coral={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('reefCall');
    }
    if (k === 'hourglass') {
      m.sandDial={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('saltChime');
    }
    if (k === 'nectar') {
      m.nectar={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('budFocus');
    }
    if (k === 'inkwash') {
      m.ink={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('inkDraw');
    }
    if (k === 'harrow') {
      // One world-space score, not separate traps on the two owners.
      const target=pf||this.p;
      m.scoreLine={x:target.x,z:target.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    }
    if (k === 'bellows') {
      m.ventPose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    }
    if (k === 'leafroll') {
      m.scroll={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    }
    if (k === 'pistol') {
      m.jet={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    }
    if (k === 'calving') {
      m.shelf={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    }
    if (k === 'spoor') {
      // One footprint for the whole party, never one per overlapping hunter.
      const target=pf||this.p,scale=this.def.scale;
      const dx=(target.x-m.x)/scale,dz=(target.z-m.z)/scale;
      const c=Math.cos(m.yaw),s=Math.sin(m.yaw);
      const [x,z]=this.mPt(clamp(c*dx-s*dz,-1.75,1.75),clamp(s*dx+c*dz,4.2,7.2));
      m.paw={x,z,yaw:m.yaw,rage:!!m.enr,scale};
    }
    if (k === 'arpeggio') {
      m.strings={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    }
    if (k === 'caldera') {
      // Commit once, including pet aggro. No following the hunter mid-flight.
      const target=pf||this.p,scale=this.def.scale;
      const dx=(target.x-m.x)/scale,dz=(target.z-m.z)/scale;
      const c=Math.cos(m.yaw),s=Math.sin(m.yaw);
      const [x,z]=this.mPt(clamp(c*dx-s*dz,-1.3,1.3),clamp(s*dx+c*dz,4.3,9.1));
      m.cinder={x,z,yaw:m.yaw,rage:!!m.enr,scale};
    }
    if (k === 'prism') {
      m.sunspot={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    }
    if (k === 'furrow') {
      // The ground stays fixed even if the target changes or a peer
      // corrects the monster's position partway through the attack.
      const wind=m.atk.w*(m.enr?.85:1)*(this.q.elite?ELITE.pace:1);
      m.seam={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale,wind};
    }
    if (k === 'spawnfoam') {
      // Capture the original landing spot, not the owner's local hunter.
      const target=pf||this.p,scale=this.def.scale;
      const dx=(target.x-m.x)/scale,dz=(target.z-m.z)/scale;
      const c=Math.cos(m.yaw),s=Math.sin(m.yaw);
      const side=clamp(c*dx-s*dz,-2,2),ahead=clamp(s*dx+c*dz,4.2,9.5);
      const [x,z]=this.mPt(side,ahead);
      m.roe={x,z,yaw:m.yaw,rage:!!m.enr,scale};
    }
    if (k === 'resin') {
      // The return bends towards the hunter's starting flank, not the
      // position of a client after it has already dodged.
      const target=pf||this.p;
      const lateral=(target.x-m.x)*Math.cos(m.yaw)-(target.z-m.z)*Math.sin(m.yaw);
      m.sap={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale,side:lateral<0?-1:1};
    }
    if (k === 'eaves') m.drift={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    if (k === 'sundial') m.sun={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    if (k === 'press') m.furnace={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    if (k === 'drum') m.grove={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    if (k === 'fork') m.drainage={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
    if (k === 'floe') {
      const [x,z]=this.mPt(0,1.36);
      m.iceGrid={x,z,yaw:m.yaw,rage:!!m.enr};
    }
    if (k === 'sonar') {
      const [x,z]=this.mPt(0,1.35);
      m.note={x,z,yaw:m.yaw,rage:!!m.enr};
    }
    if (k === 'breaker') m.surf={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr};
    if (k === 'germinate') {
      // Lock the whole party in the world event. Never resample an owner's
      // position for either the footprint or its returning root.
      m.buds = this.players.filter(q=>q.state!=='dead' && q.state!=='down').map(q=>[q.x,q.z]);
      m.bulb = [m.x,m.z];
      m.budEnr = !!m.enr;
    }
    if (k === 'crosswind') m.galeEnr = !!m.enr;
    if (k === 'helix') m.coilEnr = !!m.enr;
    if (k === 'plumage') m.fanEnr = !!m.enr;
    if (k === 'smelting') m.kilnEnr = !!m.enr;
    // Later patterns draw their random choices from a seed carried in the monster state,
    // so every co-op screen sweeps the same way and drops the same bombs.
    if(k==='polarity'){
      m.orePose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('orePull');
    }
    if(k==='skyrail'){
      const target=pf||this.p;
      m.glidePose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale,
        length:this.glideLength(Math.hypot(target.x-m.x,target.z-m.z))};
      this.sound('gliderWhistle');
    }
    if(k==='floodjaw'){
      m.pondPose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('basinDraw');
    }
    if(k==='sunshade'){
      m.ashPose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('frillSet');
    }
    if(k==='undertow'){
      m.mawPose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale};
      this.sound('eelDraw');
    }
    if(k==='cloudgate'){
      m.gatePose={x:m.x,z:m.z,yaw:m.yaw,rage:!!m.enr,scale:this.def.scale,side:this.random()<.5?-1:1};
      this.sound('hoofScrape');
    }
    if(k==='icebound'){
      const target=(this.network&&m.netTarget)||m.petAt||this.p;
      const spot={x:target.x,z:target.z};
      this.clampArena(spot,this.R-3.2*this.def.scale);
      m.boundPose={x:m.x,z:m.z,tx:spot.x,tz:spot.z,rage:!!m.enr};
      m.yaw=Math.atan2(spot.x-m.x,spot.z-m.z);
      this.sound('skill_ice_cast');
    }
    if (NEW_ATK.has(k)) m.seed = Math.floor(this.random() * 4294967296);
    this.emitMonsterState();
  }

  // The intruder of an elite hunt (intruder.js). Every role runs this: the host (or solo) starts and
  // ends the visit, holds the quarry and takes its health; each screen hurts its own hunter.
  updIntruder(dt) {
    const m = this.m, own = this.network?.role === 'owner', R = this.R;
    if (!m.iv) {
      if (own || !m.ivk || this.over || this.ivHold || !intrudeReady(m)) return;
      m.iv = startIntrude(m.ivk, m, this.p, R); m.iv.hp = m.iv.mhp = Math.round(m.maxHp * HUNTED.hp); m.iv.lh = 0; if (this.network) m.iv.t0 = this.tick;
      this.emitMonsterState(); return;
    }
    const iv = m.iv; iv.t = this.network ? Math.max(0, ((own ? this.network.viewTick ?? this.tick : this.tick) - iv.t0) / 60) : iv.t + dt;
    if (iv.t >= INTRUDE.leap && !iv.ld) { iv.ld = 1; this.burst('dust', iv.lx, .4, iv.lz, 26, 9, .9); this.sound('stomp'); this.emit('shake', { amount: .7 }); }
    if (iv.e != null || iv.dead) { if (intruderGone(iv)) { m.ivd = iv.k; if (iv.c != null || iv.pvd) m.ivl = iv.dead ? 2 : 1; delete m.iv; return; } if (iv.dead) this.updHunted(dt); return; }
    if (m.state === 'dead' || this.over) { leaveIntrude(iv, m, 'x', R); return; }
    if (this.network?.role !== 'world' && huntable(iv) && !(iv.c != null && !iv.act && clashAt(iv) < 0)) this.ivBody(iv);
    if (iv.act) { this.updHunted(dt); return; }
    if (iv.c == null) {
      if (own || iv.t < INTRUDE.ready || m.state !== 'chase' || m.captured) return;
      const a = this.def, b = MONSTERS[iv.k], reach = (o) => Math.max(o.dims.headZ, 1.9) * o.scale;
      lockIntrude(iv, m, (reach(a) + reach(b)) * 1.04); iv.d0 = this.dmgDealt; m.moving = 0;
      this.setMon('flinch', brawlLeft(iv) + .4, null, 'brawl'); return;
    }
    const c = clashAt(iv);
    // Whatever interrupted the fight, the quarry turns back to it once it is free again.
    if (!own) {
      if (m.state === 'chase') this.setMon('flinch', brawlLeft(iv) + .4, null, 'brawl');
      if (m.state === 'topple') iv.fl = 1;
      if (m.hold === 'brawl') m.yaw = turn(m.yaw, Math.atan2(iv.dx, iv.dz), 5 * dt);
    }
    const at = intruderPose(iv, m), wide = MONSTERS[iv.k].dims.bw * MONSTERS[iv.k].scale;
    if (c < 0) {
      if (at.fast && !iv.rh && this.network?.role !== 'world') this.players.forEach((h) => { if (iv.rh || h.state === 'dead' || Math.hypot(h.x - at.x, h.z - at.z) >= wide * .9 + .7) return;
        iv.rh = 1; this.hurtPlayers((q) => q === h, INTRUDE.lane, at.x + iv.dx * 2, at.z + iv.dz * 2, true); });
      return;
    }
    if (!own && !iv.f && c >= BEATS.at(-1) - INTRUDE.decide) {
      iv.f = iv.fl || this.dmgDealt - iv.d0 >= m.maxHp * INTRUDE.push ? 'l' : 'w';
      if (m.state !== 'atk' && m.state !== 'roar') this.emitMonsterState();
    }
    while (iv.b < BEATS.length && c >= BEATS[iv.b]) this.intruderBlow(iv, iv.b++, at);
    if (iv.b >= BEATS.length) {
      const f = iv.f || 'w'; leaveIntrude(iv, m, f, R); if (own) return;
      if (f === 'l') { if (m.state !== 'topple' || m.dur - m.t < INTRUDE.down) this.setMon('topple', INTRUDE.down); return; }
      m.enr = false; m.enrT = 0;
      if (m.hold === 'brawl') { delete m.hold; m.state = 'chase'; m.t = 0; m.think = .5; }
      this.monTire();
    }
  }
  // Each hunter keeps out of the intruder's body, as with the quarry's.
  ivBody(iv) {
    const at = intruderPose(iv, this.m), rr = MONSTERS[iv.k].dims.bw * MONSTERS[iv.k].scale * .75 + .35;
    for (const h of this.players) { const dx = h.x - at.x, dz = h.z - at.z, d = Math.hypot(dx, dz); if (h.state !== 'dead' && d < rr && d > .001) { h.x = at.x + dx / d * rr; h.z = at.z + dz / d * rr; } }
  }
  // A hunter's blow on the intruder (host or solo). Enough of them turn it on that hunter; it has
  // a small health of its own, staggers now and then, and falls.
  hitIntruder(part, raw, x, z, mv, moveId, hy, meta) {
    const m = this.m, iv = m.iv, p = this.p, H = HUNTED; if (this.over || !huntable(iv)) return;
    const d = MONSTERS[iv.k], mult = ivMult(part, d), em = elemMult(iv.k, p.elem, p.tier), dmg = Math.max(1, Math.round(raw * mult * em * (.95 + this.random() * .1)));
    iv.hp = Math.max(0, iv.hp - dmg); iv.lh = iv.t; p.contribution += dmg;
    // Its own aggro, by the party's rules (addThreat, selectTarget) but apart from the quarry's.
    if (this.players.length > 1) { const w = (iv.th ??= {})[p.id] ??= { seenTick: this.tick }; addThreat(w, dmg, this.tick, this.wt === 'bow' && farFrom(p, x, z)); w.lastDamageTick = this.tick; }
    const y = hy ?? this.hitY(part), weak = mult >= 1.2;
    this.emit('hit', { iv: true, x, y: y + .6, z, damage: dmg, cls: (weak ? 'weak' : '') + this.elemCls(p, em), playerId: p.id, comboStage: meta?.comboStage ?? p.comboStage, finisher: meta?.finisher ?? !!p.cur?.finisher });
    this.burst(weak ? 'weak' : 'spark', x, y, z, mv > 1.4 ? 12 : 6, mv > 1.4 ? 7 : 4.5, .35); this.contactSound(mv,part,moveId,null); if (weak) this.sound('weak');
    this.stop = Math.max(this.stop, mv > 1.4 ? .11 : mv > .6 ? .06 : .025); this.emit('shake', { amount: mv > 1.4 ? .45 : .12 });
    if (iv.hp <= 0) {
      this.freeQuarry(); fellIntruder(iv, m); iv.fq = 1;
      this.sound('hitBig'); this.emit('shake', { amount: .8 }); this.stop = Math.max(this.stop, .16); this.burst('dust', iv.act.x, .4, iv.act.z, 26, 8, .9); this.emitIntruder(); return;
    }
    if (!iv.act || iv.e != null) {
      iv.pv = (iv.pv || 0) + dmg; if (iv.pv < iv.mhp * H.prov) return;
      this.freeQuarry(); provoke(iv, m, p); this.emitIntruder(); return;
    }
    iv.sg = (iv.sg || 0) + dmg;
    const heavy = moveId === 'bat' || this.wt === 'hm' && p.combo === -2 || p.cur?.bash || (moveId==='counter'||moveId==='powerCounter') && this.wt === 'ln';
    if (iv.act.k !== 'flinch' && (heavy || iv.sg >= iv.mhp * H.stag)) { flinchIntruder(iv, m, p); this.emitIntruder(); }
    else if (!(this.tick - (iv.et ?? -99) < 15)) this.emitIntruder();
  }
  // The intruder has turned away: the quarry is let go, spent.
  freeQuarry() {
    const m = this.m; if (m.iv.pvd || m.state === 'dead') return;
    if (m.hold === 'brawl') { delete m.hold; m.state = 'chase'; m.t = 0; m.think = .5; }
    this.monTire();
  }
  emitIntruder() {
    const iv = this.m.iv; if (this.network?.role !== 'world' || !iv) return; iv.et = this.tick;
    this.emit('intruderState', { startTick: this.tick, iv: JSON.parse(JSON.stringify(iv)) });
  }
  // A guest hears of the intruder's next move. What this screen has already played is not replayed.
  receiveIntruder(event) {
    const m = this.m, own = m.iv; if (m.state === 'dead' || !event?.iv) return;
    m.iv = JSON.parse(JSON.stringify(event.iv)); this.keepIntruder(own); delete m.ivd;
  }
  keepIntruder(own) {
    const iv = this.m.iv; if (!own || !iv || own.t0 !== iv.t0) return;
    iv.b = Math.max(iv.b, own.b); if (own.rh) iv.rh = 1; if (own.ld) iv.ld = 1; if (own.hn) iv.hn = own.hn; if (own.sn) iv.sn = own.sn;
  }
  // A provoked intruder's turn: the host picks its moves, each screen judges its own hunter.
  updHunted(dt) {
    const m = this.m, iv = m.iv, d = MONSTERS[iv.k], own = this.network?.role === 'owner', world = this.network?.role === 'world';
    if (iv.dead) { if (!own && iv.fq && m.state === 'chase') { delete iv.fq; this.setMon('topple', HUNTED.down); } return; }
    const M = actMark(iv, d);
    if (!world) {
      for (const h of this.players) {
        if (h.state === 'dead') continue;
        const hit = iv.hn !== iv.act.n && actHits(iv, d, h);
        if (hit) { const was = this.activeId; this.activeId = h.id; if (this.hurt(hit.dmg, hit.x, hit.z, !!hit.heavy)) iv.hn = iv.act.n; this.activeId = was; }
      }
      if (M?.on && iv.sn !== iv.act.n) { iv.sn = iv.act.n; this.sound('stomp'); if (!M.lane) this.burst('dust', M.x, .4, M.z, 14, 7, .6); this.emit('shake', { amount: .35 }); }
    }
    if (own) return;
    const at = intruderPose(iv, m), pad = d.dims.bw * d.scale, gap = girth(d) + girth(this.def);
    // Two bodies, not one: a quarry on foot is eased off the intruder.
    if (m.state === 'chase' && !m.air && !m.under) { const dx = m.x - at.x, dz = m.z - at.z, q = Math.hypot(dx, dz); if (q < gap) { const k = Math.min(gap - q, 5 * dt), a = q > .05 ? Math.atan2(dx, dz) : m.yaw + PI / 2; m.x += Math.sin(a) * k; m.z += Math.cos(a) * k; } }
    if (!actOver(iv)) return;
    let h = null;
    if (iv.th) { // a party: those who have hit it, weighed as the quarry weighs them
      const farR = FAR_R + d.dims.headZ * d.scale, q = selectTarget(this.players.filter((p) => iv.th[p.id]).map((p) => ({ ...iv.th[p.id], id: p.id, x: p.x, z: p.z, state: p.state })), { x: at.x, z: at.z, targetId: iv.tg, tgtLock: iv.tl, maxHp: iv.mhp }, this.tick, farR);
      if (q) { if (q.id !== iv.tg) { iv.tg = q.id; iv.tl = this.tick + (farFrom(q, at.x, at.z, farR) ? FAR_HOLD : FOCUS_HOLD) * 60; } iv.th[q.id].seenTick = this.tick; }
    }
    h = this.players.find((q) => q.id === iv.tg && q.state !== 'dead') || null;
    if (!h) { for (const q of this.players) if (q.state !== 'dead' && (!h || Math.hypot(q.x - at.x, q.z - at.z) < Math.hypot(h.x - at.x, h.z - at.z))) h = q; }
    // Nobody hits it any more (or its hunter is down): it has had enough.
    if (!h || iv.t - iv.lh > HUNTED.bored) { leaveIntrude(iv, m, 'x', this.R); delete iv.act; this.emitIntruder(); return; }
    nextAct(iv, m, h, d, m.state === 'atk' || m.state === 'roar', (x, z) => {
      const o = { x, z }, dx = x - m.x, dz = z - m.z, q = Math.hypot(dx, dz); if (q < gap && q > .01) { o.x = m.x + dx / q * gap; o.z = m.z + dz / q * gap; }
      pushOut(o, pillarSpots(this.q), this.pd, pad * .7); this.clampArena(o, this.R - 2); return o;
    }, gap);
    this.emitIntruder();
  }
  intruderBlow(iv, i, at) {
    const m = this.m, last = i === BEATS.length - 1, by = BLOWS[i] === 'f' ? (iv.f === 'l' ? 'i' : 'm') : BLOWS[i], sp = clashSpot(iv, m), hit = by === 'i' ? m : at, d = by === 'i' ? this.def : MONSTERS[iv.k], y = d.dims.h * d.scale;
    this.hurtPlayers((q) => q.state !== 'dead' && Math.hypot(q.x - sp.x, q.z - sp.z) < INTRUDE.ring, INTRUDE.hurt, sp.x, sp.z, true);
    this.burst('weak', (sp.x + hit.x) / 2, y, (sp.z + hit.z) / 2, last ? 26 : 16, 8, .5); this.burst('dust', sp.x, .4, sp.z, last ? 24 : 12, 7, .7);
    this.sound(last || !i ? 'hitBig' : 'hit'); this.sound('stomp'); this.emit('shake', { amount: last ? .8 : .45 }); this.stop = Math.max(this.stop, last ? .1 : .05);
    const n = Math.round(m.maxHp * (last ? INTRUDE.last : i ? INTRUDE.blow : INTRUDE.ram));
    this.emit('hit', { pet: true, x: hit.x, y: y + 1, z: hit.z, damage: n, cls: 'pet' });
    if (by === 'i' && this.network?.role !== 'owner' && m.state !== 'dead') m.hp = Math.max(1, m.hp - n);
  }
  updMon(dt) {
    if (this.m.iv || this.m.ivk && !this.m.ivd) this.updIntruder(dt);
    if (this.m.bees > this.clock && this.m.state !== 'dead') this.m.hp = Math.max(1, this.m.hp - this.m.maxHp * HIVE.dot * dt);
    if (this.network?.role === 'owner') this.activeId = this.network.localId;
    else { const farR = FAR_R + Math.max(this.def.dims.headZ, 1.9) * this.def.scale, target=selectTarget(this.players, this.m, this.tick, farR);
      if(this.network?.role==='world' && !target && !['atk','roar','dead'].includes(this.m.state)){this.m.targetId=null;this.m.moving=0;return;}
      // A switch commits the monster for a while; the one it looks at is no longer neglected.
      if (target && this.players.length > 1) { if (target.id !== this.m.targetId) this.m.tgtLock = this.tick + (farFrom(target, this.m.x, this.m.z, farR) ? FAR_HOLD : FOCUS_HOLD) * 60; for (const h of this.players) if (h === target || h.seenTick === undefined) h.seenTick = this.tick; }
      this.activeId = target?.id ?? this.activeId; this.m.targetId = this.activeId; }
    const m = this.m, d = this.def, p = this.p, s = d.scale; if (m.state === 'dead') { m.t += dt; return; }
    if (m.pry>0) {
      m.pry-=dt;
      if (m.pry<=0 || m.broke.arms || m.state==='topple' ||
          (m.state==='atk' && m.crabPlan && m.t>=m.crabPlan.wind-.18)) delete m.pry;
    }
    if (this.q.mon === 'rime' && this.network?.role !== 'owner' && this.tick % 10 === 0) {
      for (const hunter of this.players) {
        if (hunter.state === 'dead') { delete hunter.trail; continue; }
        const trail = (hunter.trail ||= []);
        trail.unshift([hunter.x, hunter.z]);
        if (trail.length > 8) trail.pop();
      }
    }
    // Chase always belongs to a hunter. A pet aim exists only inside its committed swing.
    const T = p;
    const slw = m.slw && m.slw.end > this.clock ? m.slw.f : 1, spd = d.speed * this.hr.spd * (m.enr ? 1.25 : 1) * slw * (m.mud ? MUD.mon : 1) * (m.tired > this.clock ? EXHAUST.spd : 1) * (m.bees > this.clock ? HIVE.spd : 1), dx = T.x - m.x, dz = T.z - m.z, dist = Math.hypot(dx, dz), toP = Math.atan2(dx, dz), ad = angDiff(toP, m.yaw);
    m.t += dt; m.moving = 0; if (m.enr) { m.enrT -= dt; if (m.enrT <= 0) { m.enr = false; this.monTire(); } }
    if ((m.psn || m.pend || m.slw || m.cry || m.doom) && this.network?.role !== 'owner' && this.elemTick(dt)) return;
    const alive = p.state !== 'dead';
    switch (m.state) {
      case 'idle': if (this.network?.role !== 'owner' && dist < 24) this.monRoar(false); break;
      case 'roar':
        if (!m.roared && m.t > .5) { m.roared = true; this.sound('roar'); this.emit('shake', { amount: .8 }); for (const hunter of this.players) if ((!this.network || (this.network.role === 'owner' && hunter.id === this.network.localId)) && Math.hypot(hunter.x-m.x,hunter.z-m.z) < 15 && hunter.inv <= 0 && ['idle','charge','drink'].includes(hunter.state) && !(hunter.weapon === 'ln' && hunter.state === 'charge')) { hunter.state = 'stun'; hunter.t = 0; } }
        if (m.t > m.dur) { m.state = 'chase'; m.think = .2; } break;
      case 'chase': {
        if (this.network?.role === 'owner') break;
        if (m.rageQ) { this.monRoar(true); break; }
        m.yaw = turn(m.yaw, toP, d.turn * (m.enr ? 1.25 : 1) * slw * dt);
        // Do not shortcut a knockdown, steer a telegraph, or move through an arena wall.
        const free = ['hornDrive','iceFang','iceSeam','tuskDig','hindKick','bite','sweep','stomp','charge','leap','hop'].includes(m.last) && !m.atk && m.think>.11 && !m.enr && !m.hold &&
          !(m.tired>this.clock) && Math.abs(ad)<1.16 && Math.hypot(m.x,m.z)<this.R-3*s;
        const skid=free && this.q.mon==='sickle' && m.broke.arms && m.last==='stomp' && dist<4.8*s;
        const orbit = free && !skid && !((this.q.mon==='stag'||this.q.mon==='scorp') && m.last==='stomp') && !(this.q.mon==='legacy_frost' && m.limpUntil>this.clock) && orbiters.has(this.q.mon) && dist>2*s && dist<7*s;
        const backfill=this.q.mon==='mole' && m.digDue && dist<6.85*s &&
          Math.abs(ad)<.64 && m.think>.09 && Math.hypot(m.x,m.z)<this.R-3*s;
        const retreat = skid || backfill || free && (this.q.mon==='scorp' && m.last==='stomp' && dist<4.85*s ||
          this.q.mon==='stag' && m.last==='stomp' && dist<3.8*s ||
          this.isPumpkin() && m.last==='stomp' && dist<2.65*s ||
          this.q.mon==='reaper' && m.last==='stomp' && dist<4.6*s ||
          skirmishers.has(this.q.mon) && dist<5.4*s ||
          this.q.mon==='legacy_ember' && m.last==='hornDrive' && dist<3.65*s);
        const press = free && (chargers.has(this.q.mon) && dist>3.5*s && dist<=4.6*s ||
          this.isWarrok() && m.last==='bite' && dist>3.2*s && dist<=7*s);
        if (orbit || retreat || press) {
          const way=orbit ? (m.broke.arms || m.last==='sweep' ? -1 : 1)*PI*.47 : retreat ? PI : 0;
          const v=spd*dt*(orbit?.61:retreat?.48:.33);
          m.x+=Math.sin(m.yaw+way)*v; m.z+=Math.cos(m.yaw+way)*v; m.walk+=v; m.moving=1;
        } else if (dist > (this.q.mon==='mole'?(m.sounded?9.63:3.4):this.q.mon==='goby'?(m.tideReady?9.4:3.32):this.q.mon==='eater'?(m.woundSide?9.5:3.64):this.q.mon==='owl'?3.28:this.q.mon==='cobra'?3.42:this.q.mon==='shark'?3.55:this.q.mon==='mandrill'?3.31:this.q.mon==='caiman'?3.62:this.q.mon==='scarab'?3.42:this.q.mon==='sickle'?3.28:this.q.mon==='chord'?3.23:this.q.mon==='walrus'?3.36:this.q.mon==='lotus'?3.17:this.q.mon==='ram'?3.52:this.q.mon==='opal'?3.18:this.q.mon==='jade'?3.29:this.q.mon==='forge'?3.53:this.q.mon==='rime'?3.15:this.q.mon==='orchid'?3.16:this.q.mon==='bell'?3.12:this.q.mon==='ray'?2.97:this.q.mon==='atlas'?3.9:this.q.mon==='crane'?3.16:this.q.mon==='moth'?2.93:this.q.mon==='golem'?3.17:this.q.mon==='hydra'?3.48:this.q.mon==='mammoth'?3.64:this.q.mon==='pangolin'?3.25:this.q.mon==='lantern'?3.42:this.q.mon==='crab'?3.48:this.q.mon==='wyrm'?3.58:this.q.mon==='scorp'?3.27:this.q.mon==='gale'?3.26:this.q.mon==='stag'?3.18:this.q.mon==='weaver'?3.38:this.isWarrok()?(m.broke.arms?3.42:6.8):this.isPumpkin()?(m.broke.arms?2.78:4.37):this.isMutant()?(m.broke.arms?3.1:4.21):this.isMaw()?(m.broke.arms?3.15:4.07):this.q.mon==='reaper'?(m.broke.arms?3.08:3.82):this.q.mon==='bramble'?4.14:this.q.mon==='legacy_frost' && m.broke.head?4.45:4.6) * s && Math.abs(ad) < 1.1) { const v = spd * dt; m.x += Math.sin(m.yaw) * v; m.z += Math.cos(m.yaw) * v; m.walk += v; m.moving = 1; }
        m.think -= dt; if (alive && m.think <= 0) {
          if (this.pets) {
            const q = this.petAggro();
            if (q) {
              const x=q.x-m.x, z=q.z-m.z;
              if (this.pickAttack(Math.hypot(x,z),angDiff(Math.atan2(x,z),m.yaw))) break;
              delete m.petFocus;
            }
          }
          // Follow a distant charge on foot briefly instead of ping-ponging across the arena.
          if (m.last==='charge' && dist>9 && dist<22 && Math.abs(ad)<1.05 &&
              (this.pets || d.loot==='parts') && m.t < 1.05) { m.think=.14; break; }
          if (!this.pickAttack(dist, ad)) m.think = .25; }
        break;
      }
      case 'atk': {
        const target = (this.network && m.netTarget) || m.petAt;
        const yaw = target ? Math.atan2(target.x-m.x,target.z-m.z) : toP;
        this.updMonAtk(dt, target ? Math.hypot(target.x-m.x,target.z-m.z) : dist, yaw, target ? angDiff(yaw,m.yaw) : ad, spd); break;
      }
      case 'flinch': case 'topple': if (m.t > m.dur) { delete m.hold; m.think = m.state === 'topple' ? .5 : .3; m.state = 'chase'; } break;
    }
    if (m.kb) { m.x += m.kb.x * dt; m.z += m.kb.z * dt; const k = Math.exp(-BAT.decay * dt); m.kb.x *= k; m.kb.z *= k; if (Math.hypot(m.kb.x, m.kb.z) < .4) delete m.kb; }
    if (m.coat) this.updCoat();
    if (m.zones) this.updZones(dt);
    this.updVents();
    this.updMud(dt);
    if (!this.network) { this.updBoulder(dt); this.updTrap(); this.updCapture(); this.updFlash(); this.updPods(); this.updHive(dt); this.updVine(); this.updDrops(); }
    if (!m.air && !m.under && m.y < 1.5) pushOut(m, pillarSpots(this.q), this.pd, this.def.dims.bw * this.def.scale * .55);
    this.clampArena(m, this.R - 2);
  }
  updMonAtk(dt, dist, toP, ad, spd) {
    const m = this.m, d = this.def, s = d.scale, p = (this.network && m.netTarget) || m.petAt || this.p, A = m.atk, k = m.ak, dm = d.dims, er = ((k === 'icebound' ? m.boundPose?.rage : k === 'polarity' ? m.orePose?.rage : k === 'skyrail' ? m.glidePose?.rage : k === 'floodjaw' ? m.pondPose?.rage : k === 'sunshade' ? m.ashPose?.rage : k === 'undertow' ? m.mawPose?.rage : k === 'cloudgate' ? m.gatePose?.rage : k === 'skimmer' ? m.skipPose?.rage : k === 'diamond' ? m.silkPose?.rage : k === 'kilnwind' ? m.kilnPose?.rage : k === 'vise' ? m.clampPose?.rage : k === 'petalturn' ? m.coral?.rage : k === 'hourglass' ? m.sandDial?.rage : k === 'nectar' ? m.nectar?.rage : k === 'inkwash' ? m.ink?.rage : k === 'harrow' ? m.scoreLine?.rage : k === 'bellows' ? m.ventPose?.rage : k === 'leafroll' ? m.scroll?.rage : k === 'pistol' ? m.jet?.rage : k === 'calving' ? m.shelf?.rage : k === 'spoor' ? m.paw?.rage : k === 'arpeggio' ? m.strings?.rage : k === 'caldera' ? m.cinder?.rage : k === 'prism' ? m.sunspot?.rage : k === 'furrow' ? m.seam?.rage : k === 'spawnfoam' ? m.roe?.rage : k === 'resin' ? m.sap?.rage : k === 'eaves' ? m.drift?.rage : k === 'sundial' ? m.sun?.rage : k === 'press' ? m.furnace?.rage : k === 'drum' ? m.grove?.rage : k === 'fork' ? m.drainage?.rage : k === 'floe' ? m.iceGrid?.rage : k === 'sonar' ? m.note?.rage : k === 'breaker' ? m.surf?.rage : k === 'germinate' ? m.budEnr : k === 'crosswind' ? m.galeEnr : k === 'helix' ? m.coilEnr : k === 'plumage' ? m.fanEnr : k === 'trace' ? m.traceEnr : k === 'smelting' ? m.kilnEnr : m.enr) ? .85 : 1) * (this.q.elite ? ELITE.pace : 1), W = m.wyrmPlan?.wind ?? m.scorpPlan?.wind ?? m.wingPlan?.wind ?? m.grovePlan?.wind ?? A.w * er;
    const run=m.wyrmPlan?.speed?m.wyrmPlan:m.scorpPlan?.speed?m.scorpPlan:m.wingPlan?.speed?m.wingPlan:m.grovePlan?.speed?m.grovePlan:null;
    if(m.atlasPlan)return runAtlas(this);
    if(m.molePlan)return runMole(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.gobyPlan)return runGoby(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.eaterPlan)return runEater(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.owlPlan)return runOwl(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.cobraPlan)return runCobra(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.sharkPlan)return runShark(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.mandrillPlan)return runMandrill(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.caimanPlan)return runCaiman(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.scarabPlan)return runScarab(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.sicklePlan)return runSickle(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.chordPlan)return runChord(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.walrusPlan)return runWalrus(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.lotusPlan)return runLotus(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.ramPlan)return runRam(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.opalPlan)return runOpal(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.jadePlan)return runJade(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.forgePlan)return runForge(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.rimePlan)return runRime(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.orchidPlan)return runOrchid(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.bellPlan)return runBell(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.rayPlan)return runRay(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.cranePlan)return runCrane(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.mothPlan)return runMoth(this);
    if(m.golemPlan)return runGolem(this);
    if(m.hydraPlan)return runHydra(this);
    if(m.tuskPlan)return runTusk(this,dt);
    if(m.pangoPlan)return runPango(this,()=>{
      const pi=pillarAt(pillarSpots(this.q),this.pd,m.x,m.z,dm.bw*1.15*s);
      if(pi<0)return false;
      this.slamPillar(pi);return true;
    });
    if(m.toadPlan)return runToad(this);
    if(m.lanternPlan)return runLantern(this,dt);
    if(m.crabPlan)return runCrab(this,dt);
    if(m.wyrmPlan && !run)return runWyrm(this,dt);
    if(m.scorpPlan && !run)return runScorp(this,STING,WHIRL);
    if(m.wingPlan && !run)return runWing(this,dt);
    if(m.grovePlan && !run)return runStag(this,dt,ROOTS,BLOOM);
    if(m.snarePlan)return runSnare(this);
    if(m.cleave)return runCleave(this);
    if(m.seeds)return runSeeds(this);
    if(m.freeze)return runFreeze(this);
    if(m.chop)return runChop(this);
    if(m.cut)return runCut(this,REAP);
    if(m.emberPlan)return runEmber(this);
    if(m.frostMark){
      const f=m.frostMark, seam=k==='iceSeam';
      const strike=(pos,sound)=>{
        this.hideTele();
        // Both cracks share the hit ledger; no second knockdown in the same cast.
        this.hurtPlayers(q=>Math.hypot(q.x-pos.x,q.z-pos.z)<pos.r,A.dmg,m.x,m.z,false,true);
        this.sound(sound);
        this.burst('ice',pos.x,.18,pos.z,12,5,.46);
      };
      if(m.t<f.wind)return this.showTele('circle',f.x,f.z,0,f.r,f.r,m.t/f.wind);
      if(!m.flag){m.flag=1;strike(f,seam?'iceCrack':'iceFang')}
      if(f.next && m.flag===1){
        const b=f.next,u=(m.t-f.wind)/f.delay;
        if(u<1)return this.showTele('circle',b.x,b.z,0,b.r,b.r,u);
        m.flag=2;strike(b,'iceBreak');
      }
      if(m.t<f.wind+A.a+f.rest)return;
      delete m.frostMark;
      return this.finishMonAttack(k);
    }
    if(m.rooting){
      const f=m.rooting;
      if(m.t<f.wind){
        this.showTele('circle',f.x,f.z,0,f.r,f.r,m.t/f.wind);
        return;
      }
      if(!m.flag){
        m.flag=1;
        this.hideTele();
        this.hurtPlayers(q=>Math.hypot(q.x-f.x,q.z-f.z)<f.r,A.dmg,m.x,m.z,false,true);
        this.sound(k==='tuskDig'?'boarRoot':'boarKick');
        this.burst('loam',f.x,.2,f.z,9,4.2,.39);
      }
      if(m.t<f.wind+A.a+f.rest)return;
      delete m.rooting;
      return this.finishMonAttack(k);
    }
    const coop = this.network?.role === 'world' || this.network?.role === 'owner';
    const fwd = (v) => { m.x += Math.sin(m.yaw) * v; m.z += Math.cos(m.yaw) * v; };
    const wind = m.t < W, act = !wind && m.t < W + A.a, wk = m.t / W, tA = m.t - W;
    const [hx, hz] = this.mPt(0, dm.headZ + .6);
    if (wind) {
      const track = k==='icebound' || k==='starwheel' || k==='polarity' || k==='skyrail' || k==='floodjaw' || k==='sunshade' || k==='undertow' || k==='cloudgate' || k==='skimmer' || k==='diamond' || k==='kilnwind' || k==='vise' || k==='petalturn' || k==='hourglass' || k==='nectar' || k==='inkwash' || k==='harrow' || k==='bellows' || k==='leafroll' || k==='pistol' || k==='calving' || k==='spoor' || k==='arpeggio' || k==='caldera' || k==='prism' || k==='furrow' || k==='spawnfoam' || k==='resin' || k==='eaves' || k==='sundial' || k==='press' || k==='drum' || k==='fork' || k==='floe' || k==='sonar' || k==='breaker' || k==='germinate' || k==='crosswind' || k==='helix' || k==='plumage' || k==='smelting' || k==='trace' || k==='shear' || k==='chime' || (k==='refraction' && wk>=.25) || (k === 'bite' || k === 'breath') && wk >= .7 || k === 'charge' && wk >= (this.q.mon==='bramble'?.68:.85) ? 0 : TRACK[k] ?? 2;
      if(run){
        m.yaw=run.yaw+run.turn*ease(Math.min(1,wk/.36));
        this.showTele('rect',m.x,m.z,run.yaw+run.turn,2*run.r,run.length,wk);
        if(wk>=.58 && m.t-dt<.58*W)this.sound(m.wyrmPlan?'dwWhip':m.scorpPlan?'scRake':m.wingPlan?'gwFan':'stagPaw');
        return;
      }
      m.yaw = turn(m.yaw, toP, track * dt);
      if(k==='charge' && this.q.mon==='bramble'){
        for(const beat of [.26,.68]) if(m.t-dt<beat*W && m.t>=beat*W){
          this.sound('hoofScrape');
          const [x,z]=this.mPt(-dm.bw*.62,dm.headZ*.55);
          this.burst('dust',x,.14,z,beat>.5?9:5,3.6,.37);
        }
      }
      if (k === 'bite') this.showTele('cone', hx - Math.sin(m.yaw) * 1.2 * s, hz - Math.cos(m.yaw) * 1.2 * s, m.yaw, 4.2 * s, 4.2 * s, wk);
      else if (k === 'sweep') this.showTele('circle', m.x, m.z, 0, this.sweepR(), this.sweepR(), wk);
      else if (k === 'stomp') { const [x, z] = this.mPt(0, dm.headZ * .7); this.showTele('circle', x, z, 0, 5.2 * s, 5.2 * s, wk); }
      else if (k === 'charge') this.showTele('rect', m.x, m.z, m.yaw, dm.bw * 2.4 * s, 30, wk);
      else if (k === 'leap') { m.tx = p.x; m.tz = p.z; this.showTele('circle', m.tx, m.tz, 0, 4.8 * s, 4.8 * s, wk); }
      else if (k === 'breath') this.showTele('breath', hx, hz, m.yaw, 13, 13, wk);
      else if (NEW_ATK.has(k)) this.newWind(k, wk, W, dt, p, hx, hz);
      return;
    }
    if (act) {
      if (NEW_ATK.has(k)) return this.newAct(k, tA, dt, p, hx, hz, toP);
      if (!m.flag) {
        m.flag = 1; m.fx = m.x; m.fz = m.z;
        if (k === 'bite' && !coop) { fwd(1.4 * s); const [bx, bz] = this.mPt(0, dm.headZ + 1.2); this.hurtPlayers(p => Math.hypot(p.x - bx,p.z - bz) < 2.5*s, A.dmg,m.x,m.z,false); this.sound('swing'); this.hideTele(); }
        if (k === 'bite' && coop) { m.biteTicks = 0; this.sound('swing'); this.hideTele(); }
        if (k === 'stomp') { const [x, z] = this.mPt(0, dm.headZ * .7); this.hurtPlayers(p => Math.hypot(p.x-x,p.z-z) < 5.2*s,A.dmg,x,z,true); this.burst('dust', x, .3, z, 26, 9, .7); this.sound('stomp'); this.emit('shake', { amount: .9 }); this.hideTele(); }
        if (k === 'spit') { for (const o of [-.28, 0, .28]) this.spawnProj(hx, hz, toP + o, 24, .7, A.dmg, false); this.sound(this.def.proj === 'ice' ? 'ice' : 'fire'); }
        if (k === 'leap') { const t = { x: m.tx, z: m.tz }; this.clampArena(t, this.R - 3); m.tx = t.x; m.tz = t.z; m.yaw = Math.atan2(m.tx - m.x, m.tz - m.z); }
        if (k === 'sweep') this.sound('swingH');
        if (k === 'charge') { this.sound(m.wyrmPlan?'dwRush':m.scorpPlan?'scRush':m.wingPlan?'gwStoop':'roar'); this.hideTele(); }
      }
      // Coop owner/world share physical motion and contact, not a render-only
      // seek. Preserve the full active duration; bite contacts once on tick three.
      if (k === 'bite' && coop && m.biteTicks < 3) {
        fwd(1.4 * s / 3); m.biteTicks++;
        this.clampArena(m, this.R - 2);
        if (m.biteTicks === 3) {
          const [bx, bz] = this.mPt(0, dm.headZ + 1.2);
          this.hurtPlayers(p => Math.hypot(p.x - bx,p.z - bz) < 2.5*s, A.dmg,m.x,m.z,false);
        }
      }
      const ak = tA / A.a;
      if (k === 'sweep') { m.spin = ease(ak) * TAU; if (ak > .1) this.hurtPlayers(p => Math.hypot(p.x-m.x,p.z-m.z) < this.sweepR(),A.dmg,m.x,m.z,false,true); this.hideTele(); }
      else if (k === 'charge') {
        if(run)m.yaw=run.yaw+run.turn;
        else if(this.q.mon!=='bramble')m.yaw = turn(m.yaw, toP, .55 * dt);
        const v = (run?.speed ?? 23 * (m.enr ? 1.15 : 1)) * dt; fwd(v); m.walk += v * 1.5; m.moving = 2;
        this.hurtPlayers(p => this.mParts().some(c => c.n !== 'tail' && c.n !== 'legs' && Math.hypot(p.x-c.x,p.z-c.z) < c.r+.7),A.dmg,m.x,m.z,true,true);
        this.emit('chanceBurst', { chance: .5, args: ['dust', m.x, .2, m.z, 1, 3, .5, 0] });
        { const sp = pillarSpots(this.q), [hx2, hz2] = this.mPt(0, dm.headZ * .5), pi = pillarAt(sp, this.pd, hx2, hz2, dm.bw * s * .6); if (pi >= 0) return this.slamPillar(pi); }
        if (Math.hypot(m.x, m.z) > this.R - 2.4) { this.burst('dust', m.x, 1, m.z, 22, 8, .8); this.sound('stomp'); this.emit('shake', { amount: .7 }); this.setMon('flinch', 1.7); return; }
      } else if (k === 'leap') {
        m.x = lerp(m.fx, m.tx, ak); m.z = lerp(m.fz, m.tz, ak); m.y = Math.sin(ak * PI) * 6.5; this.showTele('circle', m.tx, m.tz, 0, 4.8 * s, 4.8 * s, .6 + ak * .4);
      } else if (k === 'fireball') {
        m.yaw = turn(m.yaw, toP, 3 * dt); const n = (m.enr || this.q.hr) ? 3 : 1;
        if (m.fired < n && tA >= m.fired * .4) { m.fired++; this.spawnProj(hx, hz, Math.atan2(p.x - hx, p.z - hz), 31, 1.25, A.dmg, true); this.sound(this.q.mon==='legacy_ember'?'fireTongs':'fire'); }
      } else if (k === 'breath') {
        m.yaw = turn(m.yaw, toP, .6 * dt); this.showTele('breath', hx, hz, m.yaw, 13, 13, 1);
        for (let i = 0; i < 3; i++) this.jet('fire', hx, dm.h * s * .9, hz, m.yaw, 20, .6, 1.0);
        m.tick -= dt; if (m.tick <= 0) { m.tick = .22; this.sound('fire'); this.hurtPlayers(p => Math.hypot(p.x-hx,p.z-hz) < 13 && Math.abs(angDiff(Math.atan2(p.x-hx,p.z-hz),m.yaw)) < .52,A.dmg,hx,hz,false); }
      }
      return;
    }
    if (m.flag < 2) {
      m.flag = 2; m.spin = 0; this.hideTele();
      if (k === 'leap') { m.y = 0; m.x = m.tx; m.z = m.tz; this.hurtPlayers(p => Math.hypot(p.x-m.x,p.z-m.z) < 4.8*s,A.dmg,m.x,m.z,true); this.burst('dust', m.x, .3, m.z, 30, 10, .8); this.sound('stomp'); this.emit('shake', { amount: 1 }); }
      if (NEW_ATK.has(k)) this.newEnd(k);
    }
    if (k === 'feathers' && m.y > 0) m.y = Math.max(0, m.y - 5 * dt);
    if (m.t >= W + A.a + (run?run.rest:A.r*er)) {
      if(run){delete m.wyrmPlan;delete m.scorpPlan;delete m.grovePlan;delete m.wingPlan}
      if (k==='icebound'){delete m.boundPose;delete m.air;m.y=0}
      if (k === 'polarity') delete m.orePose;
      if (k === 'skyrail') delete m.glidePose;
      if (k === 'floodjaw') delete m.pondPose;
      if (k === 'sunshade') delete m.ashPose;
      if (k === 'undertow') delete m.mawPose;
      if (k === 'cloudgate') delete m.gatePose;
      if (k === 'skimmer') delete m.skipPose;
      if (k === 'diamond') delete m.silkPose;
      if (k === 'kilnwind') delete m.kilnPose;
      if (k === 'vise') delete m.clampPose;
      if (k === 'petalturn') delete m.coral;
      if (k === 'hourglass') delete m.sandDial;
      if (k === 'nectar') delete m.nectar;
      if (k === 'inkwash') delete m.ink;
      if (k === 'harrow') delete m.scoreLine;
      if (k === 'bellows') delete m.ventPose;
      if (k === 'leafroll') delete m.scroll;
      if (k === 'pistol') delete m.jet;
      if (k === 'calving') delete m.shelf;
      if (k === 'spoor') delete m.paw;
      if (k === 'arpeggio') delete m.strings;
      if (k === 'caldera') delete m.cinder;
      if (k === 'prism') delete m.sunspot;
      if (k === 'furrow') { m.sounded=!m.broke.head; delete m.seam; }
      if (k === 'spawnfoam') { m.tideReady=!m.broke.tail; delete m.roe; }
      if (k === 'resin') { m.woundSide=m.broke.tail || m.broke.arms?0:m.sap.side; delete m.sap; }
      if (k === 'eaves') { delete m.drift; m.shelved=!m.broke.arms; m.snowDebt=3; }
      if (k === 'sundial') { delete m.sun; m.gilded=!m.broke.arms; }
      if (k === 'press') { delete m.furnace; m.tempered=!m.broke.head && !m.broke.arms; }
      if (k === 'drum') { delete m.grove; m.bloom=!m.broke.arms; }
      if (k === 'fork') { delete m.drainage; m.wetBank=true; }
      if (k === 'floe') delete m.iceGrid;
      if (k === 'sonar') delete m.note;
      if (k === 'breaker') delete m.surf;
      if (k === 'germinate') { delete m.buds; delete m.bulb; delete m.budEnr; }
      if (k === 'crosswind') delete m.galeEnr;
      if (k === 'helix') delete m.coilEnr;
      if (k === 'plumage') delete m.fanEnr;
      if (k === 'smelting') delete m.kilnEnr;
      if (k === 'trace') { delete m.prints; delete m.traceEnr; }
      this.finishMonAttack(k);
    }
  }
  finishMonAttack(k){
    const m=this.m,d=this.def;
    delete m.petFocus; delete m.petFocusT; delete m.petAt;
    if (m.last==='charge' && (this.pets || d.loot==='parts')) m.t=0;
    m.state = 'chase'; m.atk = null;
    m.think = (.35 + this.random() * .6) * (m.enr ? .6 : 1) * (this.q.elite ? ELITE.think : 1) + (m.tired > this.clock ? EXHAUST.think : 0) + (m.bees > this.clock ? HIVE.think : 0);
    if (NEW_ATK.has(k)) { m.y = 0; delete m.air; delete m.under; delete m.guard; delete m.tl; delete m.leg; delete m.ryaw; delete m.aims; delete m.chain; delete m.lg; delete m.li; delete m.b0; delete m.fs; delete m.fp; delete m.fh; delete m.op; delete m.oh; }
  }
  spawnProj(x, z, yaw, sp, rad, dmg, heavy, kind, o) {
    if (this.projs.length >= 8) return; const fire = this.def.proj === 'fire';
    const q = { id: this.nextEntity++, x, z, vx: Math.sin(yaw) * sp, vz: Math.cos(yaw) * sp, life: o?.life ?? 1.9, rad, dmg, heavy, kind: kind || (this.def.proj === 'sand' ? 'sand' : fire ? 'fire' : 'ice') };
    if (o?.home !== undefined) q.home = o.home;
    this.projs.push(q);
  }

  // ---------- later monsters' patterns (web … nova) ----------
  arand(i) { let h = (this.m.seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  stingReach() { const m = this.m; return m.broke.tail ? STING.broken : m.phase ? STING.reach2 : STING.reach; }
  // Egg positions come from the authority's locked firing solution.
  broodFire() {
    const m=this.m,f=m.scarabPlan,s=f.s,dm=this.def.dims,A=m.atk;
    this.hideTele(); this.sound('csFire');
    const [mx, mz] = this.mPt(0, m.broke.tail?-1.42:-1.86);
    const sy=(m.broke.tail?3.1:4.32)*s;
    this.burst('fire', mx, sy, mz, 8, 5, .36);
    const n = (f.rage ? BROOD.n2 : BROOD.n) - (m.broke.tail ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const at=clutchPoint(f,i);
      this.zone({ k: 'egg', x: at.x, z: at.z, sx: mx, sy, sz: mz, r: BROOD.r * s, d: BROOD.d + i * BROOD.gap + (m.broke.head ? BROOD.slow : 0), dmg: A.dmg, heavy: true, fx: 'fire', c: 0xff7a1a });
    }
    if (m.broke.tail) return;
    const [rx, rz] = this.mPt(0, -dm.hz);
    this.hurtPlayers(q => Math.hypot(q.x - rx, q.z - rz) < BROOD.back * s && Math.abs(angDiff(Math.atan2(q.x - rx, q.z - rz), m.yaw + PI)) < BROOD.ang, A.dmg * BROOD.blast, rx, rz, true);
    this.burst('fire', rx, .6, rz, 7, 6, .38);
  }
  zone(z) { const t = { x: z.x, z: z.z }; this.clampArena(t, this.R - 1); (this.m.zones ||= []).push({ t: 0, d: 0, ...z, x: t.x, z: t.z }); }
  // Three fixed spokes draw in ore. After a harmless pause the two
  // bisectors light up instead. Damage is confined to the moving discs.
  oreField(){
    const m=this.m,f=m.orePose;
    if(m.state!=='atk'||m.ak!=='polarity'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),age=m.t-wind;
    const out=age>=.88;
    if(age>=m.atk.a||(out&&m.broke.head))return null;
    const hot=out?age>=1.43:age>=0,reach=13;
    const along=reach*clamp(out?(age-1.43)/.67:1-age/.88,0,1);
    const angles=out?[-.25,.25]:m.broke.arms?[0]:[0,-.5,.5];
    const origin=3.1, radius=m.broke.tail?.58:1.06;
    const rocks=angles.map(angle=>({angle,x:Math.sin(angle)*along,z:origin+Math.cos(angle)*along}));
    return {...f,age,wind,out,hot,rocks,reach,origin,radius,along,
      fill:clamp(out?(age-.88)/.55:m.t/wind,0,1)};
  }

  glideLength(dist){
    // Clip the ray, not the endpoint, so a wall can never rotate the lanes.
    const {x,z,yaw}=this.m,s=this.def.scale,b=x*Math.sin(yaw)+z*Math.cos(yaw);
    const limit=Math.sqrt(Math.max(0,b*b+(this.R-2)**2-x*x-z*z))-b;
    return Math.max(0,Math.min(limit/s,clamp(dist/s,8,15)));
  }
  glideField(){
    const m=this.m,f=m.glidePose;
    if(m.state!=='atk'||m.ak!=='skyrail'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),age=m.t-wind;
    if(age>=m.atk.a)return null;
    const u=clamp(age/GLIDE.land,0,1),along=u*f.length;
    const lead=Math.min(f.length,along+1.3);
    return {...f,wind,age,along,fill:Math.min(1,m.t/wind),landing:age>=GLIDE.land,
      height:3.42*f.scale*Math.sin(Math.PI*u),hot:age>=0,
      radius:m.broke.head?0:GLIDE.radius,rails:!m.broke.arms&&age<GLIDE.land,
      gap:m.broke.tail?GLIDE.wide:GLIDE.gap,lo:lead-GLIDE.depth,hi:lead+GLIDE.depth};
  }

  pondField() {
    const m=this.m,f=m.pondPose;
    if(m.state!=='atk'||m.ak!=='floodjaw'||!f||(m.broke.head&&m.broke.arms))return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),age=m.t-wind;
    if(age>=m.atk.a)return null;
    return {...f,wind,age,hot:age>=0,fill:Math.min(1,m.t/wind),head:!m.broke.head,arms:!m.broke.arms,
      open:1-ease(clamp(age/POND.snap,0,1)),half:m.broke.tail?POND.cut:POND.half};
  }

  ashField() {
    const m=this.m,f=m.ashPose;
    if(m.state!=='atk'||m.ak!=='sunshade'||!f||(m.broke.head&&m.broke.arms))return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),age=m.t-wind;
    if(age>=m.atk.a)return null;
    return {...f,wind,age,hot:age>=0,fill:Math.min(1,m.t/wind),head:!m.broke.head,arms:!m.broke.arms,
      range:m.broke.tail?ASH.cut:ASH.far};
  }

  // Fixed ellipse in cast space. The teeth have to clear before the
  // throat can arm. Disable a sector immediately; never move the others.
  mawField() {
    const m=this.m,f=m.mawPose;
    if(m.state!=='atk'||m.ak!=='undertow'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),age=m.t-wind;
    if(age>=m.atk.a)return null;
    const throat=age>=.29,head=!m.broke.head,arms=!m.broke.arms;
    if(throat?m.broke.tail:!head&&!arms)return null;
    const hot=age>=(throat?1.21:0);
    const fill=hot?1:throat?(age-.29)/.92:1+age/wind;
    return {...f,wind,age,throat,hot,fill,head,arms,rx:4.68,rz:5.36,center:7.16,inner:MAW_INNER};
  }

  // A single translating wall. A cut can only subtract area, never
  // reverse the bank onto someone who already passed through the gate.
  cloudField() {
    const m=this.m,f=m.gatePose;
    if(m.state!=='atk'||m.ak!=='cloudgate'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),age=m.t-wind;
    const start=2.41,limit=m.broke.tail?7.28:13.84;
    const back=start+Math.max(0,age)*7.4,front=Math.min(limit,back+1.58);
    if(age>=m.atk.a||back>=limit)return null;
    const spans=[];
    if(!m.broke.head)spans.push([-1.34,1.34]);
    if(!m.broke.arms){
      for(const d of [-1,1]){
        const inner=d===f.side?4.16:1.34;
        spans.push(d<0?[-5.65,-inner]:[inner,5.65]);
      }
    }
    if(!spans.length)return null;
    return {...f,spans,age,wind,back,front,limit,hot:age>=0};
  }

  // Only the landings can hurt. Each skip retires its marks before the
  // next impact, so following the first splash in is always a safe punish.
  skipField() {
    const m=this.m,f=m.skipPose;
    if(m.state!=='atk'||m.ak!=='skimmer'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),age=m.t-wind;
    if(age>=m.atk.a)return null;
    const marks=[],step=.49,contact=.26;
    const sides=[3.14,4.45,5.39];
    for(let i=0;i<(m.broke.tail?2:3);i++){
      const dt=age-i*step;
      if(dt>=contact)continue;
      const r=1.51+i*.065,hot=dt>=0;
      if(!m.broke.head)marks.push({x:0,z:3.5+3*i,fromX:0,fromZ:i?3.5+3*(i-1):2.35,r,i,hot});
      if(!m.broke.arms)for(const side of [-1,1]){
        marks.push({x:side*sides[i],z:2.64+2.88*i,r,i,hot,
          fromX:side*(i?sides[i-1]:1.04),fromZ:i?2.64+2.88*(i-1):.83});
      }
    }
    if(!marks.length)return null;
    return {...f,marks,age,wind,step,contact,beat:marks[0].i,hot:marks[0].hot};
  }

  // A single contact even at a crossing. Work in the loom's two
  // orthogonal axes so the warning and damage share the same rectangles.
  silkField() {
    const m=this.m,f=m.silkPose;
    if(m.state!=='atk'||m.ak!=='diamond'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),age=m.t-wind;
    if(age>=m.atk.a)return null;
    const threads=[];
    for(let i=-2;i<=2;i++){
      if(m.broke[i<0?'tail':i>0?'head':'arms'])continue;
      const offset=4.2*i,span=Math.sqrt(10.7**2-offset**2);
      for(const side of [-1,1])threads.push({side,offset,span});
    }
    if(!threads.length)return null;
    return {...f,threads,half:.84,charge:Math.min(1,m.t/wind),hot:age>=0,age};
  }

  // One locked frame for both beats. The lee of the rock is safe only
  // *after* impact. Sectors [start,end,radius] run from +Z towards +X.
  kilnField() {
    const m=this.m,f=m.kilnPose;
    if(m.state!=='atk'||m.ak!=='kilnwind'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),t=m.t-wind;
    const gust=t>=.36,rock=4.55,shade=.37,radius=10.9;
    if(t>=m.atk.a || (!gust && m.broke.head))return null;
    const age=gust?t-1.53:t;
    const sectors=[];
    if(gust){
      if(!m.broke.head)sectors.push([-shade,shade,rock],[-1.04,-shade,radius],[shade,1.04,radius]);
      if(!m.broke.arms)sectors.push([-2.21,-1.04,radius],[1.04,2.21,radius]);
      if(!m.broke.tail)sectors.push([2.21,2*Math.PI-2.21,radius]);
      if(!sectors.length)return null;
    }
    return {...f,age,gust,rock,shade,radius,sectors,impact:2.42,stone:!m.broke.head,
      hot:age>=0,charge:clamp(1+age/(gust?1.17:wind),0,1)};
  }
  viseField() {
    const m=this.m,f=m.clampPose;
    if(m.state!=='atk'||m.ak!=='vise'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),t=m.t-wind;
    const jets=t>=.39;
    if(t>=m.atk.a || (jets ? m.broke.tail : m.broke.head && m.broke.arms))return null;
    const age=jets?t-1.51:t;
    const boxes=jets?VISE_JETS:VISE_TEETH.map((box,i)=>m.broke[i===1?'head':'arms']?null:box);
    return {...f,age,jets,boxes,hot:age>=0,charge:clamp(1+age/(jets?1.12:wind),0,1)};
  }
  coralTide() {
    const m=this.m,f=m.coral;
    if(m.state!=='atk'||m.ak!=='petalturn'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),t=m.t-wind;
    const inverse=t>=.46;
    if(t>=m.atk.a || (inverse ? m.broke.tail : m.broke.head && m.broke.arms))return null;
    const u=inverse?t-1.51:t;
    return {...f,t,inverse,front:!m.broke.head,sides:!m.broke.arms,hot:u>=0,
      near:1.38,far:10.72,gap:.32,charge:clamp(1+u/(inverse?1.05:wind),0,1)};
  }
  // Two opposed wedges drain into the humps. Only the moving band
  // hurts. The diagonal dry seams remain safe through the reversal.
  sandFlow() {
    const m=this.m,f=m.sandDial;
    if(m.state!=='atk'||m.ak!=='hourglass'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),t=m.t-wind;
    if(t>=m.atk.a)return null;
    const out=t>=.84, u=out?t-1.32:t;
    const pos=clamp(u/(out?.78:.84),0,1)*13;
    const lo=out?Math.max(1.4,pos-1):Math.max(1.4,12-pos);
    const hi=out?Math.min(12,pos+1.4):Math.min(12,14.4-pos);
    const plus=out?!m.broke.arms:!m.broke.head,minus=out?!m.broke.arms:!m.broke.tail;
    if(!plus&&!minus)return null;
    return {...f,t,lo,hi,out,plus,minus,hot:u>=0,far:12,near:1.4,slope:.62,
      charge:clamp(1+u/(out?.48:wind),0,1)};
  }
  // The pad follows the same cubic timing as the tongue bone. Once
  // withdrawn, only the pollen at the mouth can hurt. Breaks only subtract.
  nectarTrap() {
    const m=this.m,f=m.nectar;
    if(m.state!=='atk'||m.ak!=='nectar'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),t=m.t-wind;
    if(t>=m.atk.a || (m.broke.head&&t>=.811))return null;
    const extend=ease(clamp(t/.2,0,1))*(1-ease(clamp((t-.376)/.435,0,1)));
    const radius=m.broke.head?0:m.broke.tail?1.83:3.64;
    return {...f,t,half:m.broke.arms?.57:1.14,from:3.32,to:13.552,tip:3.32+10.232*extend,
      center:4.28,radius,lash:t>=0&&t<.811,burst:radius>0&&t>=1.08,charge:clamp(m.t/wind,0,1)};
  }
  // The brush moves along a fixed S. The red wash marks what is
  // still to come; only the moving crest [back, front] can hit.
  inkX(z) { return 1.86*Math.sin((z-2.8)*Math.PI/6); }
  inkStroke() {
    const m=this.m,f=m.ink;
    if(m.state!=='atk'||m.ak!=='inkwash'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,end=m.broke.tail?8.8:14.8;
    // Subtract paint at the trailing edge. A break must never speed
    // the crest up, or move the second bend across a dry bank.
    const tip=2.8+Math.max(0,t)*14.4/m.atk.a;
    const back=Math.max(2.8,tip-(m.broke.head?1.12:2.4));
    if(back>=end||t>=m.atk.a)return null;
    return {...f,back,front:Math.min(tip,end),end,half:m.broke.arms?.97:2.23,
      hot:t>=0,charge:clamp(m.t/wind,0,1)};
  }
  // The first row goes cold before the other two are marked. Never
  // compress the 880ms crossing interval, even during an elite roar.
  quillRows() {
    const m=this.m,f=m.scoreLine;
    if(m.state!=='atk'||m.ak!=='harrow'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),t=m.t-wind;
    const split=t>=.32;
    if(t>=m.atk.a||(split&&m.broke.tail))return null;
    const reach=m.broke.arms?2.16:5.36,depth=m.broke.head?.63:1.23;
    const gap=split?2.48:0,elapsed=split?t-1.2:t;
    return {...f,split,gap,reach,depth,hot:elapsed>=0,elapsed,
      charge:clamp(1+elapsed/(split?.88:wind),0,1)};
  }
  // Gill fans vent first. Leave a full 880 ms to walk across the
  // painted border before the throat fires, even in an elite rage.
  bellowsPath() {
    const m=this.m,f=m.ventPose;
    if(m.state!=='atk'||m.ak!=='bellows'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1),t=m.t-wind;
    if(t>=m.atk.a)return null;
    const center=!!m.broke.arms||t>=.32;
    const start=center?2.84:1.75,end=m.broke.tail?7.23:11.65;
    const inner=center?0:1.32,outer=center?(m.broke.head?.72:1.56):2.71;
    const slope=center?0:.218;
    const hot=center?t>=1.2:t>=0;
    const charge=center?(t-(m.broke.arms?-wind:.32))/(m.broke.arms?wind+1.2:.88):m.t/wind;
    return {...f,center,hot,start,end,inner,outer,slope,charge:clamp(charge,0,1)};
  }
  // The short roll sits beyond the raised shear. Breaking a part can
  // only subtract from the locked path, never shift it under a hunter.
  leafPath() {
    const m=this.m,f=m.scroll;
    if(m.state!=='atk'||m.ak!=='leafroll'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,start=3.61,end=m.broke.tail?7.44:11.31,d=.78;
    const v=start+Math.max(0,t)*5.5;
    if(t>=m.atk.a||v>end)return null;
    const lanes=[[-4.85,m.broke.head?-.61:.48]];
    if(!m.broke.arms)lanes.push([2.82,4.85]);
    return {...f,hot:t>=0,v,d,end,lanes,charge:clamp(m.t/wind,0,1)};
  }
  // The off-centre jet ends in a cavitation bubble. The second beat
  // travels perpendicular to the jet, never back toward the claw.
  snapWave() {
    const m=this.m,f=m.jet;
    if(m.state!=='atk'||m.ak!=='pistol'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,cross=t>=.26;
    if(t>=m.atk.a||(cross&&m.broke.arms))return null;
    const start=2.96,end=9.35,span=m.broke.tail?2.85:4.17;
    const jet={u:1.42,v:(start+end)/2,w:m.broke.head?1.12:1.95,d:(end-start)/2};
    const wave={u:jet.u,v:end,w:span,d:1.76};
    return {...f,cross,jet,wave,travel:clamp(cross?(t-1.09)/.31:t/.26,0,1),preview:!cross&&!m.broke.arms,
      hot:t>=(cross?1.09:0),charge:clamp(cross?(t-.26)/.83:m.t/wind,0,1)};
  }
  // Two rectangular floes share a seam until the oars sweep apart.
  // All measurements in cast space. A break can only subtract coverage.
  floeDrive() {
    const m=this.m,f=m.shelf;
    if(m.state!=='atk'||m.ak!=='calving'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,split=.36,end=m.broke.arms?split:m.broke.tail?1:m.atk.a;
    if(t>=end)return null;
    const front=u=>3.6+6*u,gap=u=>Math.max(0,u-split)*3.6;
    return {...f,hot:t>=0,open:t>=split,charge:clamp(m.t/wind,0,1),
      z0:front(Math.max(0,t)),inner:gap(t),width:m.broke.head?1.82:2.94,depth:1.31,
      fork:front(split),last:front(end),outer:gap(end)};
  }
  // The amber pad is a preview, turquoise toes are safe. Only red
  // discs can arm. A cut may subtract discs but never move a boundary out.
  miragePrint() {
    const m=this.m,f=m.paw;
    if(m.state!=='atk'||m.ak!=='spoor'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,pad=t>=.25;
    if(t>=m.atk.a||(pad&&m.broke.tail))return null;
    const {x,z,yaw,scale}=f,c=Math.cos(yaw),s=Math.sin(yaw),prints=[];
    const toe=m.broke.head?1:1.44;
    for(const sign of [-1,1]){
      const mark=(a,b)=>prints.push({x:x+scale*(c*sign*a+s*b),z:z+scale*(c*b-s*sign*a),r:toe*scale,pad:false});
      mark(1.34,3.98);
      if(!m.broke.arms)mark(3.55,1.97);
    }
    if(!m.broke.tail)prints.push({x,z,r:(m.broke.head?1.89:2.65)*scale,pad:true});
    return {...f,prints,pad,hot:t>=(pad?1:0),charge:clamp(pad?(t-.25)/.75:m.t/wind,0,1)};
  }
  // Rectangular strings, fixed in the launch frame. The two reply
  // lanes occupy the centres of the first gaps; never retarget on roll.
  tideStrings() {
    const m=this.m,f=m.strings;
    if(m.state!=='atk'||m.ak!=='arpeggio'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,reply=t>=.23;
    if(t>=m.atk.a||(reply&&m.broke.arms))return null;
    const r=f.scale*(m.broke.head?.51:.91),near=1.5*f.scale,far=f.scale*(m.broke.tail?7:11.5);
    const offsets=(reply?[-1.65,1.65]:[-3.3,0,3.3]).map(d=>d*f.scale);
    return {...f,offsets,r,near,far,beat:reply?1:0,hot:t>=(reply?.85:0),
      charge:clamp(reply?(t-.23)/.62:m.t/wind,0,1)};
  }
  // The initial bomb and the two rolling fragments share one hit
  // ledger. Only the discs deal damage, never their preview tracks.
  splitCinder() {
    const m=this.m,f=m.cinder;
    if(m.state!=='atk'||m.ak!=='caldera'||!f)return null;
    const wind=m.atk.w*(f.rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,split=t>=.27;
    if(t>=m.atk.a||(split&&m.broke.tail))return null;
    const reach=4.45*f.scale,travel=clamp((t-.85)/.77,0,1)*reach;
    const r=f.scale*(split?(m.broke.arms?.69:1.16):(m.broke.head?1.54:2.32));
    const dots=split?[-1,1].map(side=>({
      x:f.x+side*Math.cos(f.yaw)*travel,z:f.z-side*Math.sin(f.yaw)*travel
    })):[{x:f.x,z:f.z}];
    return {...f,dots,r,reach,travel,beat:split?1:0,hot:t>=(split?.85:0),
      charge:clamp(split?(t-.27)/.58:m.t/wind,0,1)};
  }
  // Two homothetic triangles, in the same locked frame for both beats.
  // Breaking any part can only remove danger, never move it to safe ground.
  sunTriangle() {
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='prism'||!m.sunspot)return null;
    const wind=m.atk.w*(m.sunspot.rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind;
    if(t>=m.atk.a)return null;
    const rim=t>=.29;
    if(rim&&m.broke.tail)return null;
    return {...m.sunspot,beat:rim?1:0,hot:t>=(rim?1:0),
      charge:clamp(rim?(t-.29)/.71:m.t/wind,0,1),
      center:7.1,depth:2.2,half:3.47,
      inner:rim?1:0,outer:rim?(m.broke.arms?1.16:1.38):(m.broke.head?.69:1)};
  }
  // Local bounds in the stamped frame, shared with the ground mesh.
  // A broken crest clips the same travelling wave, never retimes it.
  faultLines() {
    if(this.m.molePlan)return moleField(this.m);
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='furrow'||!m.seam)return null;
    const wind=m.seam.wind;
    const t=m.t-wind;
    if(t>=m.atk.a)return null;
    if(t<.26){
      const width=m.broke.arms?.78:1.37;
      return {...m.seam,beat:0,hot:t>=0,charge:clamp(m.t/wind,0,1),
        rows:[-3,3].map(u=>({u,width,lo:2.26,hi:10.65}))};
    }
    if(m.broke.tail)return null;
    const stop=m.broke.head?6.85:3.14;
    // A late peer can enter impact with a fractional tick of windup
    // left over. Sample the same 39 front positions on either peer.
    const hot=t>=1,step=Math.floor((t-1)*60+1e-7);
    const front=10.65-9.61*clamp(step/39,0,1);
    const hi=Math.min(10.65,front+2.1);
    if(hi<=stop)return null;
    return {...m.seam,beat:1,hot,stop,charge:clamp((t-.26)/.74,0,1),
      rows:[{u:0,width:1.63,lo:hot?Math.max(stop,front):stop,hi}]};
  }
  // In world units; used for the rings, airborne foam and damage alike.
  // Always leave the original centre clear on the second beat.
  foamBurst() {
    if(this.m.gobyPlan)return gobyField(this.m);
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='spawnfoam'||!m.roe)return null;
    const {x,z,yaw,rage,scale}=m.roe;
    const wind=m.atk.w*(rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,beat=t<.24?0:1;
    if(t>=m.atk.a)return null;
    const age=beat?t-1.12:t;
    const c=Math.cos(yaw),s=Math.sin(yaw),dots=[];
    const dot=(u,v,r)=>dots.push({x:x+scale*(c*u+s*v),z:z+scale*(c*v-s*u),r:r*scale});
    if(!beat)dot(0,0,m.broke.head?1.42:2.95);
    else{
      if(!m.broke.arms){dot(-3.24,-.64,1.97);dot(3.24,-.64,1.97)}
      if(!m.broke.tail)dot(0,3.52,2.07);
    }
    if(!dots.length)return null;
    return {x,z,yaw,scale,beat,dots,hot:age>=0,charge:clamp(1+age/(beat?.88:wind),0,1)};
  }
  // Shared piecewise-linear ribbon: each row spans half a metre.
  // Cuts only remove area. The same hit ledger covers both passes.
  resinThread() {
    if(this.m.eaterPlan)return eaterField(this.m);
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='resin'||!m.sap)return null;
    const {x,z,yaw,rage,scale,side}=m.sap;
    const wind=m.atk.w*(rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,beat=t<.24?0:1;
    if(t>=m.atk.a || (beat && m.broke.tail))return null;
    const age=beat?t-1.12:t;
    const half=beat?(m.broke.arms?.66:1.32):(m.broke.head?.85:1.9);
    const rows=[];
    for(let i=0;i<=24;i++){
      const u=i/24;
      rows.push(beat?side*13.2*u*(1-u):0);
    }
    return {x,z,yaw,side,scale,beat,half,rows,back:1,step:.5,
      hot:age>=0,charge:clamp(1+age/(beat?.88:wind),0,1)};
  }
  // The wing shadows are fixed shelter during the gust, then the only
  // lanes hit by the collapsing snow. Cuts never add a dangerous cell.
  snowEaves() {
    if(this.m.owlPlan)return owlField(this.m);
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='eaves'||!m.drift)return null;
    const {x,z,yaw,rage,scale}=m.drift;
    const wind=m.atk.w*(rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,beat=t<.24?0:1;
    if(t>=1.4 || (beat && m.broke.tail))return null;
    const age=beat?t-1.12:t,half=m.broke.head?1.05:2.4;
    const shade=[[-6.4,-2.4],[2.4,6.4]];
    const lanes=beat?shade:[[-half,half]];
    if(!beat&&!m.broke.arms)lanes.push([-11,-6.4],[6.4,11]);
    return {x,z,yaw,scale,beat,lanes,shelter:beat?[]:shade,back:-2,front:12,
      hot:age>=0,charge:clamp(1+age/(beat?.88:wind),0,1)};
  }
  // Crown, hood, rattle. The cast cannot pivot after the first warning.
  // A broken reflector leaves its whole time slot free for a counter.
  sunDial() {
    if(this.m.cobraPlan)return cobraField(this.m);
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='sundial'||!m.sun)return null;
    const {x,z,yaw,rage,scale}=m.sun;
    const wind=m.atk.w*(rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind;
    if(t>=1.8)return null;
    const beat=t<.2?0:t<1?1:2;
    if((beat===1&&m.broke.arms)||(beat===2&&m.broke.tail))return null;
    const age=t-beat*.8,half=beat===0 && m.broke.head ? .38 : Math.PI/4;
    const axes=beat===0?[0]:beat===1?[-Math.PI/2,Math.PI/2]:[Math.PI];
    return {x,z,yaw,scale,beat,axes,half,radius:12.5,hot:age>=0,charge:clamp(1+age/(beat ? .6 : wind),0,1)};
  }
  // The transverse strike cools before the inward-running presses ignite.
  // Both owners and the renderer use these same shark-local rectangles.
  kilnPress() {
    if(this.m.sharkPlan)return hammerField(this.m);
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='press'||!m.furnace)return null;
    const {x,z,yaw,rage,scale}=m.furnace;
    const wind=m.atk.w*(rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind;
    if(t>=1.36)return null;
    const closing=t>=.24,age=closing?t-.88:t,hot=age>=0;
    const slide=clamp((age-.02)/.44,0,1),boxes=[];
    if(!closing){
      const span=m.broke.head?3.6:7.6;
      boxes.push({l:-span,r:span,a:1.62,b:6.52});
    }else{
      if(!m.broke.arms){
        const u=6.5-4*slide;
        for(const s of [-1,1])boxes.push({l:s*u-1.1,r:s*u+1.1,a:.31,b:12});
      }
      if(!m.broke.tail)boxes.push({l:-2.1,r:2.1,a:-10,b:-2.8});
    }
    return boxes.length?{x,z,yaw,scale,boxes,closing,hot,charge:clamp(1+age/(closing?.64:wind),0,1)}:null;
  }
  // The two bracket rims sound together. Only when they fade do the
  // hollow centres seal, leaving .64s to step onto the spent rim.
  sporeDrums() {
    if(this.m.mandrillPlan)return bracketDrum(this.m);
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='drum'||!m.grove)return null;
    const {x,z,yaw,rage,scale}=m.grove;
    const wind=m.atk.w*(rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind;
    if(t>=1.3)return null;
    const inner=t>=.32, age=inner?t-.96:t, hot=age>=0;
    const cs=Math.cos(yaw)*scale,sn=Math.sin(yaw)*scale;
    const rings=[];
    const ring=(u,v,lo,hi)=>rings.push({x:x+cs*u+sn*v,z:z-sn*u+cs*v,lo:lo*scale,hi:hi*scale});
    if(!inner||!m.broke.arms){
      for(const side of [-1,1])ring(side*4.7,5.3,inner?0:2.9,inner?2.9:m.broke.head?4.19:5.65);
    }
    if(inner&&!m.broke.tail)ring(0,-5.2,0,3.55);
    return rings.length?{x,z,yaw,rings,inner,hot,charge:clamp(1+age/(inner?.64:wind),0,1)}:null;
  }
  // A fixed drainage tree. Each branch fades before the next one conducts.
  // Render and contact use exactly these capsules, including their end caps.
  liveChannels() {
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='fork'||!m.drainage)return null;
    const {x,z,yaw,rage,scale}=m.drainage;
    const wind=m.atk.w*(rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind, sn=Math.sin(yaw)*scale,cs=Math.cos(yaw)*scale;
    const lines=[],r=1.18*scale;
    let beat=-1;
    function line(i,u,v,a,b){
      const age=t-i*.48;
      if(age>=.32)return;
      const hot=age>=0;
      if(hot)beat=i;
      lines.push({x:x+cs*u+sn*v,z:z-sn*u+cs*v,ex:x+cs*a+sn*b,ez:z-sn*a+cs*b,
        i,hot,charge:clamp(1+age/(wind+i*.48),0,1)});
    }
    line(0,0,2.84,0,7);
    if(!m.broke.head)line(1,0,7,0,16);
    for(const side of [-1,1]){
      if(!m.broke.arms)line(0,side*2,1.68,side*8,3.6);
      line(1,0,7,side*5,10);
      line(2,side*5,10,side*7,16);
      line(2,side*5,10,side*12,9);
      if(!m.broke.tail)line(2,0,-3.6,side*7,-7);
    }
    return lines.length?{x,z,yaw,lines,r,beat}:null;
  }
  // The first set cools completely before the complementary tiles light.
  // A broken part only deletes cells, never renumbers or moves them.
  drakeIce() {
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='floe'||!m.iceGrid)return null;
    const {x,z,yaw,rage}=m.iceGrid;
    const wind=m.atk.w*(rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind, flip=t>=.24;
    if(t>=1.37 || (flip&&m.broke.arms))return null;
    const start=flip?1.13:0, span=4, sn=Math.sin(yaw),cs=Math.cos(yaw),cells=[];
    for(let row=m.broke.tail?1:0;row<(m.broke.head?3:4);row++){
      for(let col=-1;col<=1;col++){
        if(((row+col)&1)!==Number(flip))continue;
        const u=span*col,v=span*(row+.5);
        cells.push({x:x+cs*u+sn*v,z:z-sn*u+cs*v});
      }
    }
    return {x,z,yaw,span,cells,flip,active:t>=start,burst:clamp((t-start)/.24,0,1),charge:clamp(1+(t-start)/(flip?.89:wind),0,1)};
  }
  // Both cones use one fixed axis from the world event. A tail break
  // never relocates the return source into a previously safe lane.
  batCall() {
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='sonar'||!m.note)return null;
    const {x,z,yaw,rage}=m.note;
    const wind=m.atk.w*(rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind, echo=t>=.24;
    if(t>=1.35 || (echo&&m.broke.head))return null;
    const start=echo?1.11:0, offset=echo?14:0;
    return {x:x+offset*Math.sin(yaw),z:z+offset*Math.cos(yaw),yaw:yaw+(echo?PI:0),
      reach:!echo&&m.broke.tail?8:14, angle:m.broke.arms?.31:.62, echo,
      active:t>=start, charge:clamp(1+(t-start)/(echo?.87:wind),0,1)};
  }
  breakerFront() {
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='breaker'||!m.surf)return null;
    const {x,z,yaw,rage}=m.surf,s=this.def.scale;
    const rate=(rage?.85:1)*(this.q.elite?ELITE.pace:1), t=m.t-m.atk.w*rate;
    // Tail loss shortens the run, never rewinds a wave onto a hunter.
    const near=2.04*s, limit=m.broke.tail?10:19, depth=1.42;
    const back=near+Math.max(0,t)*(19-near)/m.atk.a;
    if(back>=limit)return null;
    return {x,z,yaw,back,front:Math.min(limit,back+depth),limit,
      span:(m.broke.arms?3.63:6.5)*s,gap:m.broke.head?1.71*s:0,
      active:t>=0,charge:clamp(m.t/(m.atk.w*rate),0,1)};
  }
  mandrillLane(i) { return mandrillLane(this.m,i); }
  caimanLane(i) { return caimanLane(this.m,i); }
  scarabLane(i) { return scarabLane(this.m,i); }
  sickleLane(i) { return sickleLane(this.m,i); }
  chordPulse() { return chordPulse(this.m); }
  chordLane(i) { return chordLane(this.m,i); }
  walrusLane(i) { return walrusLane(this.m,i); }
  lotusLane(i) { return lotusLane(this.m,i); }
  // A circle opens on each footprint. Only the dry stem between the
  // footprint and the bulb erupts on beat two, not an infinite ray.
  lotusTraps() {
    const m=this.m;
    if(m.state!=='atk' || m.ak!=='germinate' || !m.buds)return null;
    const w=m.atk.w*(m.budEnr?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-w, root=t>=.15, s=this.def.scale;
    if(t>=m.atk.a || (root && m.broke.tail))return null;
    const marks=m.buds.map(([x,z])=>{
      const dx=m.bulb[0]-x,dz=m.bulb[1]-z,len=Math.hypot(dx,dz);
      return {x,z,len,yaw:Math.atan2(dx,dz)};
    });
    return {root,marks,r:(m.broke.head?1.56:2.48)*s,half:(m.broke.arms?.68:1.34)*s,
      active:root?t>=1.2-1e-9:t>=0,charge:clamp(root?(t-.15)/1.05:m.t/w,0,1)};
  }
  ramLane(i) { return ramLane(this.m,i); }
  // Fixed corridor in the facing captured at wind-up. Spent floor
  // is safe immediately. Broken horns cut travel, never slow the roll cue.
  galeFront() {
    const m=this.m;
    if (m.state!=='atk' || m.ak!=='crosswind') return null;
    const rate=(m.galeEnr?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-m.atk.w*rate, s=this.def.scale;
    const offset=6.6*s*(1-clamp(t/1.2,0,1)), gap=m.broke.head?2*s:0;
    const half=.83*s, live=t<m.atk.a && (!gap || offset>=gap+half);
    const q=t<0?m.t/rate:1.4+Math.min(t,1.35)+Math.max(0,t-1.35)/rate;
    const beat=(c,l,r)=>ease(clamp(1-(q<c?(c-q)/l:(q-c)/r),0,1));
    const bow=.48*beat(.63,.614,.473)-.66*beat(1.078,.397,.325)+beat(1.4,.31,.39)+(gap?0:beat(2.6,.266,.396))+.42*beat(3.43,.706,1.34);
    return {x:m.x,z:m.z,yaw:m.yaw,offset,half,gap,bow,near:.1*s,far:(m.broke.tail?9:15)*s,
      warning:t<0,active:t>=0 && live,charge:clamp(m.t/(m.atk.w*rate),0,1)};
  }
  // OpalNautilus: two opposing sectors outside a safe inner radius.
  // The lenses follow the 54° wind, linear pass and easing return of helix.
  opalLane(i) { return opalLane(this.m,i); }
  opalSweep() {
    const m = this.m;
    if (m.state !== 'atk' || m.ak !== 'helix') return null;
    const rate = (m.coilEnr ? .85 : 1) * (this.q.elite ? ELITE.pace : 1);
    const t = m.t - m.atk.w * rate, s = this.def.scale;
    const arc = PI * .3, elapsed = Math.min(1, Math.max(0,t / m.atk.a));
    const angle = arc * (2*elapsed-1);
    const twist = t < 0 ? -arc * ease(clamp((m.t/rate-.25)/1.15,0,1)) :
      t < m.atk.a ? angle : arc * (1-ease(clamp((t-m.atk.a)/(.95*rate),0,1)));
    // Follow the arm sockets into the crouch and back out on release.
    // Pose time has a fixed-speed sweep even in elite/enrage.
    const q = t < 0 ? m.t/rate : 1.4 + Math.min(1.5,t) + Math.max(0,t-1.5)/rate;
    const ramp = (a,b) => ease(clamp((q-a)/(b-a),0,1));
    const spread = -ramp(0,.51) + 1.86*ramp(.51,1.21) - 2.18*ramp(2.91,3.6) + 1.32*ramp(3.6,4.8);
    return { x:m.x, z:m.z, yaw:m.yaw, angle, arc, twist, spread, half:.125,
      inner:5*s, outer:(m.broke.arms?10:17)*s, rear:!m.broke.tail,
      warning:t<0, active:t>=0 && t<m.atk.a, charge:Math.min(1,m.t/(m.atk.w*rate)) };
  }
  // In local XZ the feather tips travel away from the bird. Warning,
  // contact and both co-op screens use exactly the same surviving lanes.
  jadeLane(i) { return jadeLane(this.m,i); }
  jadeFlight() {
    const m = this.m;
    if (m.state !== 'atk' || m.ak !== 'plumage') return null;
    const wind = m.atk.w * (m.fanEnr ? .85 : 1) * (this.q.elite ? ELITE.pace : 1);
    const t = m.t - wind, s = this.def.scale;
    if (t >= m.atk.a) return null;
    const lanes = m.broke.arms ? [-1,1] : [-1,1,-2,2];
    if (!m.broke.tail) lanes.push(0);
    const reach = 18*s, front = Math.max(0,t) / m.atk.a * (reach + 1.8*s);
    return { x:m.x, z:m.z, yaw:m.yaw, lanes, spacing:4.3*s, half:1.28*s,
      near: Math.max(0, front - 1.8*s), far: Math.min(reach, front), reach,
      active:t>=0, charge:Math.min(1, m.t/wind) };
  }
  // One fixed heading per cast. The second warning opens only once
  // the cross is cold, so the safe gap never has two conflicting cues.
  forgeLane(i) { return forgeLane(this.m,i); }
  forgeFan() {
    const m = this.m;
    if (m.state !== 'atk' || m.ak !== 'smelting') return null;
    const wind = m.atk.w * (m.kilnEnr ? .85 : 1) * (this.q.elite ? ELITE.pace : 1);
    const t = m.t - wind, diagonal = t >= .18;
    if (t >= 1.38 || (diagonal && m.broke.head)) return null;
    const remaining = (diagonal ? 1.2 : 0) - t;
    return { x:m.x, z:m.z, yaw:m.yaw + (diagonal ? Math.PI / 4 : 0), diagonal,
      r:(m.broke.arms ? 9 : 15) * this.def.scale, active:remaining <= 0,
      charge:1 - Math.max(0,remaining) / (diagonal ? 1.02 : wind) };
  }
  // The rim, charge animation and damage all use these frozen coordinates.
  rimePrint(i) {
    const m = this.m;
    if(m.ak!=='trace')return rimeHunt(m,i);
    if (m.state !== 'atk' || !m.prints?.[i] || (i && m.broke.tail)) return null;
    const wind = m.atk.w * (m.traceEnr ? .85 : 1) * (this.q.elite ? ELITE.pace : 1);
    const elapsed = m.t - .7 * i;
    if (elapsed < 0 || elapsed >= wind + .19) return null;
    const [x,z] = m.prints[i];
    return { x, z, r: (m.broke.arms ? 1.82 : 3.05) * this.def.scale,
      charge: Math.min(1, elapsed / wind), active: elapsed >= wind };
  }
  orchidLane(i) {
    return orchidLane(this.m,i);
  }
  bellStamp(i) {
    return this.m.ak==='chime'?bellDisc(this.m,i):null;
  }
  // One oriented rectangle per sheet for both contact and drawing. Attack time
  // (not wall time) drives the stagger, so resync never restarts the second fold.
  raySheet(i) {
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='refraction'||m.broke[i?'arms':'head'])return null;
    const f=m.rayPlan;
    if(!f)return null;
    const t=m.t-f.wind-i*.72,side=i?1:-1;
    if(t< -f.wind || t>=.88)return null;
    const u=Math.sin(f.aim),v=Math.cos(f.aim);
    const offset=side*f.s*(6.8-4.55*Math.max(0,t/.88));
    return {x:f.x+offset*v+.8*f.s*u,z:f.z-offset*u+.8*f.s*v,
      yaw:f.aim-side*.082,len:17*f.s,width:1.52*f.s,active:t>=0,charge:Math.min(1,1+t/f.wind)};
  }
  newWind(k, wk, W, dt, p, hx, hz) {
    const m = this.m, s = this.def.scale, dm = this.def.dims;
    if (k === 'forage') return this.forageWind(wk, dt);
    if (k === 'brood') {
      if (!m.broodSeen) { m.broodSeen = 1; this.toast('brood_hint', 'bad'); }
      const [mx, mz] = this.mPt(0, m.broke.tail?-1.42:-1.86);
      this.emit('chanceBurst', { chance: .4, args: ['fire', mx, (m.broke.tail?3.1:4.32)*s, mz, 1, 3, .4, 0] });
      if (!m.broke.tail) { const [rx, rz] = this.mPt(0, -dm.hz); this.showTele('cone', rx, rz, m.yaw + PI, BROOD.back * s, BROOD.back * s, wk); }
      return;
    }
    if (k === 'web') this.showTele('rect', hx, hz, m.yaw, 3.5, 24, wk);
    else if (k === 'pool') { m.tx = p.x; m.tz = p.z; this.showTele('circle', m.tx, m.tz, 0, 3.2 * s, 3.2 * s, wk); }
    else if (k === 'hop') { m.x -= Math.sin(m.yaw) * 3 * s * dt / W; m.z -= Math.cos(m.yaw) * 3 * s * dt / W; m.tx = p.x; m.tz = p.z; this.showTele('circle', m.tx, m.tz, 0, 3.6 * s, 3.6 * s, wk); }
    else if (k === 'gust') this.showTele('breath', hx, hz, m.yaw, 12, 12, wk);
    else if (k === 'skydive') { const H = m.broke.arms ? 3 : 8; m.y = ease(wk) * H; if (!m.broke.arms && wk > .4) m.air = 1; this.diveTarget(p.x,p.z); this.showTele('circle', m.tx, m.tz, 0, (m.broke.arms ? 3 : 4.5) * s, (m.broke.arms ? 3 : 4.5) * s, wk * .5); }
    else if (k === 'feathers') m.y = ease(wk) * 3.2;
    else if (k === 'burrow') { m.y = -ease(wk) * dm.h * s * 2.2; if (wk > .55) m.under = 1; }
    else if (k === 'quake') this.showTele('rect', m.x, m.z, m.yaw, 4.6 * s, 22, wk);
    else if (k === 'scuttle') { if (m.sd === undefined || wk < .1) m.sd = Math.sin(angDiff(Math.atan2(p.x - m.x, p.z - m.z), m.yaw)) >= 0 ? 1 : -1; this.showTele('rect', m.x, m.z, m.yaw + m.sd * PI / 2, dm.bw * 2.2 * s, 16, wk); }
    else if (k === 'beam') { if (wk < .1 || m.bd === undefined) m.bd = this.arand(0) < .5 ? 1 : -1; m.b0 = m.yaw; this.showTele('rect', m.x, m.z, m.yaw - BEAM_ARC * m.bd, 1.6, 26, wk); }
    else if (k === 'nova') this.showTele('circle', m.x, m.z, 0, 3.4 * s, 3.4 * s, wk);
    else if (k === 'icecoat') { this.showTele('circle', m.x, m.z, 0, COAT.burst * s, COAT.burst * s, wk); if (wk > .4) this.emit('chanceBurst', { chance: .5, args: ['ice', m.x, 1.4 * s, m.z, 1, 2.5, .5, 0] }); }
    else if (k === 'thorn') { this.showTele('rect', m.x, m.z, m.yaw, dm.bw * 2.2 * s, THORN.len, wk); if (wk > .5) this.emit('chanceBurst', { chance: .35, args: ['poison', m.x, 1.2 * s, m.z, 1, 2, .4, 0] }); }
  }
  // The chain's path: the monster, its target, then each next hunter close to the last one.
  chainPath(p) {
    const m = this.m, out = [m.x, m.z], left = this.players.filter((q) => q !== p && q.state !== 'dead'), J = m.phase ? CHAIN.jump2 : CHAIN.jump;
    for (let cur = p; cur;) {
      out.push(cur.x, cur.z); let best = null, bd = J;
      for (const q of left) { const d = Math.hypot(q.x - cur.x, q.z - cur.z); if (d < bd) { bd = d; best = q; } }
      if (best) left.splice(left.indexOf(best), 1); cur = best;
    }
    return out;
  }
  // Same field for the world, player owners and warning mesh. One contact per beat.
  // One plan per leap: a hunter can actually escape the locked destination.
  // Do not derive either centre from the interpolated monster or a local player.
  boundField(){
    const m=this.m,b=m.boundPose;
    if(!b||m.state!=='atk'||m.ak!=='icebound')return null;
    const wind=m.atk.w*(b.rage?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,echo=t>=.97;
    if(t>=1.93||(echo&&m.broke.tail))return null;
    const age=t-(echo?1.71:.75);
    return {beat:echo?2:1,x:echo?b.x:b.tx,z:echo?b.z:b.tz,
      radius:(echo?4.35:m.broke.arms?2.71:4.07)*this.def.scale,
      hot:age>=0,charge:clamp(1+age/(echo?.74:wind+.75),0,1)};
  }
  sunField(){
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='starwheel')return null;
    const wind=m.atk.w*(m.enr?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind,second=t>=.22;
    if(t>=1.59||(second&&m.broke.tail))return null;
    const age=t-(second?1.37:0),s=this.def.scale;
    return {x:m.x,z:m.z,yaw:m.yaw+(second?Math.PI/4:0),beat:second?2:1,
      hot:age>=0,charge:clamp(1+age/(second?1.15:wind),0,1),
      start:1.48*s,end:15.8*s,half:(second?1.16:1.32)*s,side:!m.broke.arms};
  }
  jellyField() {
    const m=this.m;
    if(m.state!=='atk'||m.ak!=='jellypulse')return null;
    const wind=m.atk.w*(m.enr?.85:1)*(this.q.elite?ELITE.pace:1);
    const t=m.t-wind, second=t>=.20;
    if(t>=1.60||(second&&m.broke.tail))return null;
    const age=t-(second?1.4:0), s=this.def.scale;
    return {x:m.x,z:m.z,beat:second?2:1,hot:age>=0,
      charge:clamp(1+age/(second?1.2:wind),0,1),
      inner:(second?4.15:6.8)*s,outer:(m.broke.arms?8.7:12.9)*s};
  }
  newAct(k, tA, dt, p, hx, hz, toP) {
    const m = this.m, d = this.def, s = d.scale, dm = d.dims, A = m.atk, ak = tA / A.a, first = !m.flag;
    if(k==='icebound'){
      const b=m.boundPose;if(!b)return;
      if(tA<.75){
        const u=clamp(tA/.75,0,1);
        m.air=1;m.y=3.84*s*4*u*(1-u);
        m.x=lerp(b.x,b.tx,u);m.z=lerp(b.z,b.tz,u);
        return;
      }
      if(m.air){delete m.air;m.y=0;m.x=b.tx;m.z=b.tz}
      const f=this.boundField();if(!f?.hot)return;
      if(m.flag!==f.beat){
        m.flag=f.beat;m.hitPlayers={};m.hitP=false;
        this.sound(f.beat===1?'stomp':'skill_ice_break');
        this.burst('prism',f.x,.25,f.z,16,5,.58);
      }
      this.hurtPlayers(p=>Math.hypot(p.x-f.x,p.z-f.z)<=f.radius,
        A.dmg*(f.beat===2?.79:m.broke.head?.64:1),f.x,f.z,true,true);
      return;
    }
    if(k==='starwheel'){
      const f=this.sunField();if(!f?.hot)return;
      if(m.flag!==f.beat){
        m.flag=f.beat;m.hitPlayers={};m.hitP=false;
        this.sound('skill_meteor_impact');
      }
      const sn=Math.sin(f.yaw),cs=Math.cos(f.yaw);
      const inRay=(along,across)=>along>=f.start&&along<=f.end&&across<=f.half;
      this.hurtPlayers(p=>{
        const x=p.x-f.x,z=p.z-f.z;
        const u=Math.abs(x*sn+z*cs),v=Math.abs(x*cs-z*sn);
        return inRay(u,v)||(f.side&&inRay(v,u));
      },A.dmg*(m.broke.head?.62:1),f.x,f.z,true,true);
      return;
    }
    if(k==='jellypulse'){
      const f=this.jellyField();
      if(!f?.hot)return;
      if(m.flag!==f.beat){
        m.flag=f.beat;
        m.hitPlayers={};m.hitP=false;
        this.sound('skill_lightning_impact');
      }
      this.hurtPlayers(p=>{
        const r=Math.hypot(p.x-f.x,p.z-f.z);
        return r>=f.inner&&r<=f.outer;
      },A.dmg*(m.broke.head?.65:1),f.x,f.z,true,true);
      return;
    }
    if (k === 'forage') return this.forageAct(tA, dt);
    if (k === 'stance') return this.stanceAct(tA, dt, first);
    if(k==='polarity'){
      const f=this.oreField();
      if(!f)return;
      if(f.out&&!m.flag){m.flag=1;this.sound('oreCast')}
      if(!f.hot)return;
      const c=Math.cos(f.yaw),sn=Math.sin(f.yaw);
      this.hurtPlayers(p=>{
        const dx=(p.x-f.x)/f.scale,dz=(p.z-f.z)/f.scale;
        const x=c*dx-sn*dz,z=sn*dx+c*dz;
        return f.rocks.some(r=>Math.hypot(r.x-x,r.z-z)<=f.radius);
      },A.dmg,m.x,m.z,true,true);
      return;
    }
    if(k==='skyrail'){
      const f=this.glideField();
      if(!f?.hot)return;
      if(!m.fired){m.fired=1;this.sound('gliderSail')}
      const c=Math.cos(f.yaw),sn=Math.sin(f.yaw);
      m.x=f.x+sn*f.along*f.scale;m.z=f.z+c*f.along*f.scale;m.y=f.height;
      if(f.landing){
        delete m.air;m.y=0;
        if(!m.flag){
          m.flag=1;this.burst('ice',m.x,.23,m.z,22,7,.52);
          this.emit('shake',{amount:f.radius?.39:.1});this.sound('stomp');
        }
      } else m.air=1;
      this.hurtPlayers(p=>{
        const dx=(p.x-f.x)/f.scale,dz=(p.z-f.z)/f.scale;
        const x=Math.abs(c*dx-sn*dz),z=sn*dx+c*dz;
        if(f.landing)return f.radius>0&&Math.hypot(x,z-f.length)<=f.radius;
        return f.rails&&x>=f.gap&&x<=GLIDE.span&&z>=f.lo&&z<=f.hi;
      },A.dmg,m.x,m.z,true,true);
      return;
    }
    if(k==='floodjaw'){
      const f=this.pondField();
      if(!f?.hot)return;
      if(!m.fired){m.fired=true;this.sound('basinClose')}
      if(!m.flag&&f.age>=POND.snap){m.flag=1;this.emit('shake',{amount:.21})}
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      this.hurtPlayers(p=>{
        const dx=(p.x-f.x)/f.scale,dz=(p.z-f.z)/f.scale;
        const x=c*dx-s*dz,z=s*dx+c*dz;
        if(Math.abs(x)>f.half)return false;
        return (f.head&&Math.abs(z-pondFront(x,-1,f.open))<=POND.lip)||
               (f.arms&&Math.abs(z-pondFront(x,1,f.open))<=POND.lip);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if(k==='sunshade'){
      const f=this.ashField();
      if(!f?.hot)return;
      if(!m.fired){
        m.fired=true;this.sound('frillBurn');this.emit('shake',{amount:.15});
      }
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      this.hurtPlayers(p=>{
        const x=(p.x-f.x)/f.scale,z=(p.z-f.z)/f.scale;
        const r=Math.hypot(x,z);
        if(r<ASH.near||r>f.range)return false;
        const a=Math.abs(Math.atan2(c*x-s*z,s*x+c*z));
        return (f.head&&a<=ASH.mid)||(f.arms&&a>=ASH.side&&a<=ASH.edge);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if(k==='undertow'){
      const f=this.mawField();
      if(!f?.hot)return;
      const beat=f.throat?2:1;
      if(m.fired!==beat){
        m.fired=beat;this.sound(f.throat?'eelGulp':'eelBite');
        this.emit('shake',{amount:f.throat?.17:.22});
      }
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      // One hit budget per hunter across both beats, including late joins.
      this.hurtPlayers(p=>{
        const dx=(p.x-f.x)/f.scale,dz=(p.z-f.z)/f.scale;
        const x=(c*dx-s*dz)/f.rx,z=(s*dx+c*dz-f.center)/f.rz;
        const d=x*x+z*z;
        if(f.throat)return d<f.inner*f.inner;
        return d>=f.inner*f.inner&&d<=1&&(Math.abs(x)>Math.abs(z)?f.arms:f.head);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if(k==='cloudgate'){
      const f=this.cloudField();
      if(!f?.hot)return;
      if(!m.fired){
        m.fired=1;this.sound('cloudRush');
        this.emit('shake',{amount:.23});
      }
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      this.hurtPlayers(p=>{
        const dx=(p.x-f.x)/f.scale,dz=(p.z-f.z)/f.scale;
        const x=c*dx-s*dz,z=s*dx+c*dz;
        return z>=f.back&&z<=f.front&&f.spans.some(([l,r])=>x>=l&&x<=r);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'skimmer') {
      const f=this.skipField();
      if(!f?.hot)return;
      if(m.fired!==f.beat+1){
        m.fired=f.beat+1;this.sound('reedPop');
        this.emit('shake',{amount:.117});
      }
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      this.hurtPlayers(p=>{
        const dx=(p.x-f.x)/f.scale,dz=(p.z-f.z)/f.scale;
        const x=c*dx-s*dz,z=s*dx+c*dz;
        return f.marks.some(a=>a.hot&&Math.hypot(x-a.x,z-a.z)<=a.r);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'diamond') {
      const f=this.silkField();
      if(!f?.hot)return;
      if(!m.fired){
        m.fired=true;this.sound('silkSnap');
        this.emit('shake',{amount:.19});
      }
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      this.hurtPlayers(p=>{
        const dx=(p.x-f.x)/f.scale,dz=(p.z-f.z)/f.scale;
        const x=(c*dx-s*dz)*Math.SQRT1_2,z=(s*dx+c*dz)*Math.SQRT1_2;
        return f.threads.some(({side,offset,span})=>
          Math.abs(z+side*x-offset)<=f.half && Math.abs(x-side*z)<=span);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'kilnwind') {
      const f=this.kilnField();
      if(!f?.hot)return;
      const stage=f.gust?2:1;
      if(m.fired!==stage){
        m.fired=stage;this.sound(f.gust?'ashGust':'clinkerFall');
        this.emit('shake',{amount:f.gust?.13:.22});
      }
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const x=c*dx-s*dz,z=s*dx+c*dz;
        if(!f.gust)return Math.hypot(x,z-f.rock)<=f.impact;
        const r=Math.hypot(x,z),angle=Math.atan2(x,z);
        const a=angle+2*Math.PI;
        return f.sectors.some(([lo,hi,reach])=>r<=reach && ((angle>=lo && angle<=hi) || (a>=lo && a<=hi)));
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'vise') {
      const f=this.viseField();
      if(!f?.hot)return;
      const stage=f.jets?2:1;
      if(m.fired!==stage){
        m.fired=stage;this.sound(f.jets?'sapJets':'sawBite');
        this.emit('shake',{amount:f.jets?.15:.23});
      }
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const x=c*dx-s*dz,z=s*dx+c*dz;
        return f.boxes.some(b=>b&&x>=b[0]&&x<=b[1]&&z>=b[2]&&z<=b[3]);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'petalturn') {
      const f=this.coralTide();
      if(!f?.hot)return;
      const stage=f.inverse?2:1;
      if(m.fired!==stage){
        m.fired=stage;this.sound(f.inverse?'reefFall':'reefLift');
        this.emit('shake',{amount:f.inverse?.24:.18});
      }
      this.hurtPlayers(q=>{
        const x=q.x-f.x,z=q.z-f.z,r=Math.hypot(x,z)/f.scale;
        const a=Math.atan2(x,z)-f.yaw;
        if(f.inverse)return r>=coralRim(a)+f.gap && r<=f.far;
        return (Math.cos(a)>.5?f.front:f.sides) && r>=f.near && r<=coralRim(a);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'hourglass') {
      const f=this.sandFlow();
      if(!f?.hot)return;
      const stage=f.out?2:1,c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      if(m.fired!==stage){
        m.fired=stage;this.sound(f.out?'duneCast':'duneDraw');
        this.emit('shake',{amount:f.out?.32:.14});
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const x=c*dx-s*dz,z=s*dx+c*dz,v=f.out?x:z,r=Math.abs(v);
        return (v>0?f.plus:f.minus)&&r>=f.lo&&r<=f.hi&&Math.abs(f.out?z:x)<=r*f.slope;
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'nectar') {
      const f=this.nectarTrap();
      if(!f||(!f.lash&&!f.burst))return;
      const stage=f.lash?1:2,c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      if(m.fired!==stage){
        m.fired=stage;this.sound(f.lash?'tongueCast':'pollenPop');
        this.emit('shake',{amount:f.lash?.17:.33});
      }
      // One hit budget per hunter for the entire cast, even in the overlap.
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const x=c*dx-s*dz,z=s*dx+c*dz;
        return f.lash ? z>=f.from&&z<=f.tip&&Math.abs(x)<=f.half :
          Math.hypot(x,z-f.center)<=f.radius;
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'inkwash') {
      const f=this.inkStroke();
      if(!f?.hot)return;
      if(!m.fired){
        m.fired=1;this.sound('inkJet');this.emit('shake',{amount:.28});
      }
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const z=s*dx+c*dz;
        return z>=f.back&&z<=f.front&&Math.abs(c*dx-s*dz-this.inkX(z))<=f.half;
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'harrow') {
      const f=this.quillRows();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw),stage=f.split?2:1;
      if(m.fired!==stage){
        m.fired=stage;this.sound(f.split?'reedSplit':'reedFall');
        this.emit('shake',{amount:f.split?.31:.22});
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        return Math.abs(c*dx-s*dz)<=f.reach&&Math.abs(Math.abs(s*dx+c*dz)-f.gap)<=f.depth;
      },A.dmg,m.x,m.z,true,true);
      return;
    }
    if (k === 'bellows') {
      const f=this.bellowsPath();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw),stage=f.center?2:1;
      if(m.fired!==stage){
        m.fired=stage;this.sound(f.center?'forgeBreath':'gillVent');
        this.emit('shake',{amount:f.center?.41:.24});
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const u=Math.abs(c*dx-s*dz),v=s*dx+c*dz;
        return v>=f.start&&v<=f.end&&u>=f.inner&&u<=f.outer+f.slope*(v-f.start);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'leafroll') {
      const f=this.leafPath();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      if(!m.fired){
        m.fired=1;this.sound('leafRip');this.emit('shake',{amount:.31});
      }else if(m.fired===1&&tA>.22){
        m.fired=2;this.sound('leafRustle');
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const u=c*dx-s*dz;
        return Math.abs(s*dx+c*dz-f.v)<=f.d && f.lanes.some(([lo,hi])=>u>=lo&&u<=hi);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'pistol') {
      const f=this.snapWave();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw),beat=f.cross?2:1;
      const box=f.cross?f.wave:f.jet;
      if(m.fired<beat){
        m.fired=beat;
        this.sound(f.cross?'bubbleShear':'clawSnap');
        this.emit('shake',{amount:f.cross?.28:.48});
        for(const j of [-1,0,1]){
          const u=(box.u+(f.cross?j*box.w*.8:0))*f.scale;
          const v=(box.v+(f.cross?0:j*box.d*.8))*f.scale;
          this.burst('water',f.x+c*u+s*v,.31,f.z+c*v-s*u,10,6,.43);
        }
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        return Math.abs(c*dx-s*dz-box.u)<=box.w && Math.abs(s*dx+c*dz-box.v)<=box.d;
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'calving') {
      const f=this.floeDrive();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw),beat=f.open?2:1;
      if(m.fired<beat){
        m.fired=beat;
        this.sound(f.open?'iceRow':'shelfCrack');
        this.emit('shake',{amount:f.open?.2:.51});
        for(const sign of [-1,1]){
          const u=sign*f.width*.5*f.scale,v=f.z0*f.scale;
          this.burst('ice',f.x+c*u+s*v,.18,f.z+c*v-s*u,14,6,.48);
        }
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const u=Math.abs(c*dx-s*dz),v=s*dx+c*dz;
        return u>=f.inner && u<=f.inner+f.width && Math.abs(v-f.z0)<=f.depth;
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'spoor') {
      const f=this.miragePrint();
      if(!f?.hot)return;
      const marks=f.prints.filter(d=>d.pad===f.pad),beat=f.pad?2:1;
      if(m.fired<beat){
        m.fired=beat;
        this.sound(f.pad?'duneHeel':'duneScratch');
        this.emit('shake',{amount:f.pad?.48:.25});
        for(const d of marks)this.burst('dust',d.x,.22,d.z,d.pad?24:8,5,.55);
      }
      this.hurtPlayers(q=>marks.some(d=>Math.hypot(q.x-d.x,q.z-d.z)<=d.r),A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'arpeggio') {
      const f=this.tideStrings();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      if(m.fired<=f.beat){
        m.fired=f.beat+1;
        this.sound(f.beat?'harpReply':'harpCall');
        this.emit('shake',{amount:.31});
        for(const x of f.offsets)this.burst('water',f.x+x*c+f.near*s,.21,f.z-x*s+f.near*c,9,4,.43);
      }
      this.hurtPlayers(q=>{
        const dx=q.x-f.x,dz=q.z-f.z,z=s*dx+c*dz;
        return z>=f.near&&z<=f.far&&f.offsets.some(d=>Math.abs(c*dx-s*dz-d)<=f.r);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'caldera') {
      const f=this.splitCinder();
      if(!f?.hot)return;
      if(m.fired<=f.beat){
        m.fired=f.beat+1;
        this.sound(f.beat?'swingH':'stomp');
        this.emit('shake',{amount:f.beat?.31:.43});
        this.burst('fire',f.x,.21,f.z,23,6,.46);
      }
      this.hurtPlayers(q=>f.dots.some(d=>(q.x-d.x)**2+(q.z-d.z)**2<=f.r*f.r),
        A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'prism') {
      const f=this.sunTriangle();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      if(m.fired<=f.beat){
        m.fired=f.beat+1;
        this.sound(f.beat?'swingH':'stomp');this.emit('shake',{amount:f.beat?.31:.45});
        for(const u of [-1,0,1]){
          const x=f.half*u*f.outer,z=f.center+(u?1:-2)*f.depth*f.outer;
          this.burst('prism',f.x+f.scale*(c*x+s*z),.18,f.z+f.scale*(c*z-s*x),15,6,.51);
        }
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const x=Math.abs(c*dx-s*dz)/f.half,z=(s*dx+c*dz-f.center)/f.depth;
        // Max of the three signed edge distances in unit-triangle space.
        const radius=Math.max(z,(3*x-z)/2);
        return radius>=f.inner&&radius<=f.outer;
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'furrow') {
      const f=this.faultLines();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      if(m.fired<=f.beat){
        m.fired=f.beat+1;
        this.sound(f.beat?'stEcho':'stSplit');this.emit('shake',{amount:f.beat?.14:.18});
        for(const {u,lo,hi} of f.rows){
          const v=(lo+hi)/2;
          this.burst('crystal',f.x+f.scale*(c*u+s*v),.3,f.z+f.scale*(c*v-s*u),9,5,.41);
        }
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const x=c*dx-s*dz,z=s*dx+c*dz;
        return f.rows.some(row=>Math.abs(x-row.u)<=row.width&&z>=row.lo&&z<=row.hi);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'spawnfoam') {
      const f=this.foamBurst();
      if(!f?.hot)return;
      if(m.fired<=f.beat){
        m.fired=f.beat+1;
        this.sound(f.beat?'sgSplit':'sgBubble');this.emit('shake',{amount:f.beat?.13:.17});
        for(const d of f.dots)this.burst('water',d.x,.33,d.z,f.beat?6:12,6,.44);
      }
      this.hurtPlayers(q=>f.dots.some(d=>Math.hypot(q.x-d.x,q.z-d.z)<=d.r),A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'resin') {
      const f=this.resinThread();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      if(m.fired<=f.beat){
        m.fired=f.beat+1;
        this.sound(f.beat?'aeReel':'aeCast');this.emit('shake',{amount:f.beat?.16:.1});
        for(let i=2;i<f.rows.length;i+=3){
          const x=f.rows[i]*f.scale,z=(f.back+i*f.step)*f.scale;
          this.burst('copal',f.x+c*x+s*z,.26,f.z-s*x+c*z,1,4,.32);
        }
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const x=c*dx-s*dz,v=(s*dx+c*dz-f.back)/f.step;
        if(v<0||v>f.rows.length-1)return false;
        const i=Math.min(f.rows.length-2,Math.floor(v));
        return Math.abs(x-(f.rows[i]+(f.rows[i+1]-f.rows[i])*(v-i)))<=f.half;
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'eaves') {
      const f=this.snowEaves();
      if(!f?.hot)return;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      if(m.fired<=f.beat){
        m.fired=f.beat+1;
        this.sound(f.beat?'owDrop':'owSnow');this.emit('shake',{amount:f.beat?.2:.12});
        for(const [l,r] of f.lanes)for(let i=0;i<6;i++){
          const x=(l+r)*.5*f.scale,z=(i*2+.5)*f.scale;
          this.burst('ice',f.x+c*x+s*z,.23,f.z-s*x+c*z,1,4,.32);
        }
      }
      this.hurtPlayers(q=>{
        const dx=(q.x-f.x)/f.scale,dz=(q.z-f.z)/f.scale;
        const x=c*dx-s*dz,z=s*dx+c*dz;
        return z>=f.back&&z<=f.front&&f.lanes.some(([l,r])=>x>=l&&x<=r);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'sundial') {
      const f=this.sunDial();
      if(!f?.hot)return;
      if(m.fired<=f.beat){
        m.fired=f.beat+1;
        this.sound(['scCrown','scSides','scBack'][f.beat]);this.emit('shake',{amount:.19});
        for(const axis of f.axes)for(let i=0;i<=8;i++){
          const a=axis+f.yaw+lerp(-f.half,f.half,i/8);
          const r=(i%2?4:8)*f.scale;
          this.burst('sand',f.x+Math.sin(a)*r,.24,f.z+Math.cos(a)*r,1,3,.31);
        }
      }
      this.hurtPlayers(q=>{
        const dx=q.x-f.x,dz=q.z-f.z,d=Math.hypot(dx,dz);
        return d<=f.radius*f.scale&&f.axes.some(axis=>
          dx*Math.sin(axis+f.yaw)+dz*Math.cos(axis+f.yaw)>=d*Math.cos(f.half));
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'press') {
      const f=this.kilnPress();
      if(!f?.hot)return;
      const cs=Math.cos(f.yaw),sn=Math.sin(f.yaw);
      const beat=f.closing?2:1;
      if(m.fired<beat){
        m.fired=beat;
        this.sound(!f.closing?'khAnvil':m.broke.arms?'khFork':'khWalls');this.emit('shake',{amount:f.closing?.12:.23});
        for(const {l,r,a,b} of f.boxes)for(let i=0;i<9;i++){
          const u=lerp(l,r,i/8)*f.scale,v=lerp(a,b,i/8)*f.scale;
          this.burst('fire',f.x+cs*u+sn*v,.2,f.z-sn*u+cs*v,1,3,.29);
        }
      }
      this.hurtPlayers(q=>{
        const dx=q.x-f.x,dz=q.z-f.z;
        const u=(cs*dx-sn*dz)/f.scale,v=(sn*dx+cs*dz)/f.scale;
        return f.boxes.some(c=>u>=c.l&&u<=c.r&&v>=c.a&&v<=c.b);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'drum') {
      const f=this.sporeDrums();
      if(!f?.hot)return;
      const beat=f.inner?2:1;
      if(m.fired<beat){
        m.fired=beat;
        this.sound(!f.inner?'smRim':m.broke.arms?'smFern':'smCore');this.emit('shake',{amount:f.inner?.14:.22});
        for(const c of f.rings)for(let i=0;i<8;i++){
          const a=i*TAU/8,r=(c.lo+c.hi)*.5;
          this.burst('poison',c.x+r*Math.cos(a),.2,c.z+r*Math.sin(a),1,3,.29);
        }
      }
      this.hurtPlayers(q=>f.rings.some(c=>{
        const dist=Math.hypot(q.x-c.x,q.z-c.z);
        return dist>=c.lo&&dist<=c.hi;
      }),A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'fork') {
      const f=this.liveChannels();
      if(!f||f.beat<0)return;
      if(m.fired<=f.beat){
        m.fired=f.beat+1;
        this.sound(['vcSplit','vcBranch','vcFork'][f.beat]);
        if(!f.beat)this.emit('shake',{amount:.22});
        for(const c of f.lines)if(c.hot)this.burst('thunder',c.ex,.32,c.ez,4,5,.31);
      }
      this.hurtPlayers(q=>f.lines.some(c=>c.hot && segDist(q.x,q.z,c.x,c.z,c.ex,c.ez)<=f.r),
        A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'floe') {
      const f=this.drakeIce();
      if(!f?.active)return;
      if(m.fired<(f.flip?2:1)){
        m.fired=f.flip?2:1;
        this.sound(f.flip?'sdThaw':'sdFreeze');
        for(const c of f.cells)this.burst('ice',c.x,.24,c.z,9,6,.37);
      }
      const sn=Math.sin(f.yaw),cs=Math.cos(f.yaw),half=f.span*.5;
      this.hurtPlayers(q=>f.cells.some(c=>{
        const dx=q.x-c.x,dz=q.z-c.z;
        return Math.abs(dx*cs-dz*sn)<=half && Math.abs(dx*sn+dz*cs)<=half;
      }),A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'sonar') {
      const f=this.batCall();
      if(!f?.active)return;
      if(m.fired<(f.echo?2:1)){
        m.fired=f.echo?2:1;
        this.sound(f.echo?'cbEcho':'cbCry');this.emit('shake',{amount:.43});
        for(let i=-3;i<=3;i++){
          const a=f.yaw+f.angle*i/3;
          this.burst('crystal',f.x+Math.sin(a)*f.reach,.33,f.z+Math.cos(a)*f.reach,4,4,.33);
        }
      }
      // One damage budget for the pair, including per-owner and roll checks.
      this.hurtPlayers(q=>{
        const dx=q.x-f.x,dz=q.z-f.z,r=Math.hypot(dx,dz);
        return r<=f.reach && dx*Math.sin(f.yaw)+dz*Math.cos(f.yaw)>=r*Math.cos(f.angle);
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'breaker') {
      const f=this.breakerFront();
      if(!f?.active)return;
      const sn=Math.sin(f.yaw),cs=Math.cos(f.yaw);
      if(!m.fired){
        m.fired=1;this.sound('rwSurf');this.emit('shake',{amount:.46});
        for(const side of [-1,1]){
          const a=side*(f.gap+1.13*s);
          this.burst('water',f.x+sn*f.front+cs*a,.27,f.z+cs*f.front-sn*a,15,7,.51);
        }
      }
      this.hurtPlayers(q=>{
        const dx=q.x-f.x,dz=q.z-f.z;
        const lateral=Math.abs(dx*cs-dz*sn),forward=dx*sn+dz*cs;
        return lateral>=f.gap && lateral<=f.span && forward>=f.back && forward<=f.front;
      },A.dmg,f.x,f.z,true,true);
      return;
    }
    if (k === 'germinate') {
      const f=this.lotusTraps();
      if(!f?.active)return;
      const beat=f.root?2:1;
      if(m.fired!==beat){
        m.fired=beat;
        this.sound(f.root?'mlRoot':'mlBloom');
        for(const mark of f.marks)this.burst('poison',mark.x,.28,mark.z,12,5,.48);
      }
      // A union, not stacked hits in a crowded party. A hunter hit in
      // the first pulse cannot be chained out of their stagger.
      this.hurtPlayers(q=>f.marks.some(({x,z,yaw,len})=>{
        const dx=q.x-x,dz=q.z-z;
        if(!f.root)return Math.hypot(dx,dz)<f.r;
        const sn=Math.sin(yaw),cs=Math.cos(yaw),d=dx*sn+dz*cs;
        return len>0 && d>=0 && d<=len && Math.abs(dx*cs-dz*sn)<=f.half;
      }),A.dmg,m.x,m.z,true,true);
      return;
    }
    if (k === 'crosswind') {
      const f=this.galeFront();
      if (!f?.active) return;
      const sn=Math.sin(f.yaw), cs=Math.cos(f.yaw);
      if (!m.fired) {
        m.fired=1;
        this.sound('grVise');
        for (const sign of [-1,1]) this.burst('thunder',f.x+sign*cs*f.offset,.4,f.z-sign*sn*f.offset,10,6,.36);
      }
      this.hurtPlayers(q=>{
        const dx=q.x-f.x, dz=q.z-f.z;
        const x=Math.abs(dx*cs-dz*sn), z=dx*sn+dz*cs;
        return z>=f.near && z<=f.far && Math.abs(x-f.offset)<=f.half;
      }, m.broke.arms?18:A.dmg, f.x, f.z, true, true);
      return;
    }
    if (k === 'helix') {
      const f = this.opalSweep();
      if (!f?.active) return;
      if (!m.fired) {
        m.fired = 1;
        this.sound('onSweep');
        this.burst('crystal', f.x, 3*s, f.z, 17, 6, .44);
      }
      this.hurtPlayers(q => {
        const dx=q.x-f.x, dz=q.z-f.z, r=Math.hypot(dx,dz);
        if (r < f.inner || r > f.outer) return false;
        const delta=Math.abs(angDiff(Math.atan2(dx,dz),f.yaw+f.angle));
        return delta<=f.half || (f.rear && PI-delta<=f.half);
      }, m.broke.head ? 18 : A.dmg, f.x, f.z, true, true);
      return;
    }
    if (k === 'plumage') {
      const f = this.jadeFlight();
      if (!f?.active) return;
      const sn = Math.sin(f.yaw), cs = Math.cos(f.yaw);
      if (!m.fired) {
        m.fired = 1;
        this.sound('jpRain');
        for (const lane of f.lanes) {
          const x = lane * f.spacing;
          this.burst('feather', f.x + x*cs, .77, f.z - x*sn, 7, 5, .36);
        }
      }
      this.hurtPlayers(q => {
        const dx=q.x-f.x, dz=q.z-f.z;
        const x=dx*cs-dz*sn, z=dx*sn+dz*cs;
        return z>=f.near && z<=f.far && f.lanes.some(i=>Math.abs(x-i*f.spacing)<=f.half);
      }, m.broke.head ? 18 : A.dmg, f.x, f.z, true, true);
      return;
    }
    if (k === 'smelting') {
      const f = this.forgeFan();
      if (!f?.active) return;
      const bit = f.diagonal ? 2 : 1;
      if (!(m.fired & bit)) {
        m.fired |= bit;
        this.sound(f.diagonal?'fbHeave':'fbAnvil');
        for (let i = 0; i < 4; i++) {
          const a = f.yaw + i * Math.PI / 2;
          this.burst('fire', f.x + Math.sin(a)*4*s, .16, f.z + Math.cos(a)*4*s, 9, 6, .34);
        }
      }
      this.hurtPlayers(q => {
        const x=q.x-f.x, z=q.z-f.z, a=Math.atan2(x,z)-f.yaw;
        const nearest=a-Math.round(a/(Math.PI/2))*(Math.PI/2);
        return x*x+z*z <= f.r*f.r && Math.abs(nearest) <= FORGE_ARC;
      }, m.broke.tail ? 16 : A.dmg, f.x, f.z, true, true);
      return;
    }
    const fwd = (v, yaw = m.yaw) => { m.x += Math.sin(yaw) * v; m.z += Math.cos(yaw) * v; };
    if (first) {
      m.flag = 1; m.fx = m.x; m.fz = m.z;
      if (k === 'web') { for (const o of [-.24, 0, .24]) this.spawnProj(hx, hz, toP + o, 22, .8, A.dmg, false, 'web'); this.sound('swing'); this.hideTele(); }
      else if (k === 'pool') { this.zone({ k: 'pool', x: m.tx, z: m.tz, sx: hx, sz: hz, r: 3.2 * s, d: A.a, life: 5, dmg: A.dmg, tick: 0, fx: 'poison' }); this.sound('swing'); this.hideTele(); }
      else if (k === 'hop') { const t = { x: m.tx, z: m.tz }; this.clampArena(t, this.R - 3); m.tx = t.x; m.tz = t.z; m.yaw = Math.atan2(m.tx - m.x, m.tz - m.z); this.sound('swingH'); }
      else if (k === 'gust') { this.hurtPlayers(q => Math.hypot(q.x - hx, q.z - hz) < 12 && Math.abs(angDiff(Math.atan2(q.x - hx, q.z - hz), m.yaw)) < .55, A.dmg, hx, hz, true); for (let i = 0; i < 6; i++) this.jet('feather', hx, dm.h * s * .7, hz, m.yaw, 18, .7, 1.0); this.sound('swingH'); this.emit('shake', { amount: .5 }); this.hideTele(); }
      else if (k === 'skydive') { this.diveTarget(p.x,p.z); this.sound('roar'); }
      else if (k === 'quake') { this.burst('sand', m.x, .3, m.z, 20, 7, .6); this.sound('stomp'); this.emit('shake', { amount: .6 }); this.hideTele();
        for (let i = 0; i < 5; i++) this.zone({ k: 'quake', x: m.x + Math.sin(m.yaw) * (3.6 + i * 3.8), z: m.z + Math.cos(m.yaw) * (3.6 + i * 3.8), r: 2.6 * s, d: .12 + i * .2, dmg: A.dmg, heavy: true, fx: 'sand' }); }
      else if (k === 'shell') { m.guard = 1; this.sound('stomp'); }
      else if (k === 'mortar') { this.sound('fire'); for (let i = 0; i < 5; i++) { const a = this.arand(i * 2) * TAU, r = i ? 3 + this.arand(i * 2 + 1) * 5 : 0;
          this.zone({ k: 'bomb', x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r, sx: m.x, sz: m.z, r: 2.5 * s, d: .9 + i * .16, dmg: A.dmg, heavy: true, fx: 'water' }); } }
      else if (k === 'scuttle') { this.sound('swingH'); this.hideTele(); }
      else if (k === 'beam') { this.sound('fire'); this.hideTele(); }
      else if (k === 'rain') { this.sound('ice'); for (let i = 0; i < 8; i++) { const pl = this.players[i % this.players.length], a = this.arand(i * 2) * TAU, r = i < this.players.length ? 0 : 4 + this.arand(i * 2 + 1) * 14, cx = i < this.players.length ? pl.x : m.x, cz = i < this.players.length ? pl.z : m.z;
          this.zone({ k: 'rain', x: cx + Math.sin(a) * r, z: cz + Math.cos(a) * r, r: 2.4 * s, d: .55 + i * .11, dmg: A.dmg, heavy: true, fx: 'prism' }); } }
      else if (k === 'nova') { this.sound('ice'); this.emit('shake', { amount: .5 }); this.hideTele();
        for (let i = 0; i < (m.phase ? 2 : 1); i++) this.zone({ k: 'ring', x: m.x, z: m.z, r: 1.5, v: 17, rmax: 24, d: i * .65, dmg: A.dmg, heavy: true, hit: {}, fx: 'prism' }); }

    }
    if (k === 'hop') { m.x = lerp(m.fx, m.tx, ak); m.z = lerp(m.fz, m.tz, ak); m.y = Math.sin(ak * PI) * 3.2; this.showTele('circle', m.tx, m.tz, 0, 3.6 * s, 3.6 * s, .6 + ak * .4); }
    else if (k === 'skydive') {
      const H = m.broke.arms ? 3 : 8, hover = .85;
      if (tA < hover) { m.tx = lerp(m.tx, p.x, Math.min(1, 2.5 * dt)); m.tz = lerp(m.tz, p.z, Math.min(1, 2.5 * dt)); this.diveTarget(m.tx,m.tz); m.yaw = turn(m.yaw, Math.atan2(m.tx - m.x, m.tz - m.z), 4 * dt); this.showTele('circle', m.tx, m.tz, 0, (m.broke.arms ? 3 : 4.5) * s, (m.broke.arms ? 3 : 4.5) * s, .5 + tA / hover * .5); }
      else { const f = ease(Math.min(1, (tA - hover) / (A.a - hover))); if (f > .5) delete m.air; m.x = lerp(m.fx, m.tx, f); m.z = lerp(m.fz, m.tz, f); m.y = H * (1 - f); }
    }
    else if (k === 'feathers') {
      m.yaw = turn(m.yaw, toP, 3 * dt);
      if (m.fired < 2 && tA >= m.fired * .5) { m.fired++; for (const o of [-.42, -.14, .14, .42]) this.spawnProj(hx, hz, Math.atan2(p.x - hx, p.z - hz) + o, 26, .55, A.dmg, false, 'feather'); this.sound('swing'); }
    }
    else if (k === 'burrow') {
      const rise = A.a - .9;
      if (tA < rise) { m.yaw = turn(m.yaw, Math.atan2(p.x - m.x, p.z - m.z), 5 * dt); fwd(15 * dt); this.emit('chanceBurst', { chance: .8, args: ['sand', m.x, .2, m.z, 2, 3, .6, 6] }); }
      else this.showTele('circle', m.x, m.z, 0, 4.2 * s, 4.2 * s, (tA - rise) / .9);
    }
    else if (k === 'shell') {
      const cnt = A.a - .6;
      if (tA >= cnt) { delete m.guard; const ck = (tA - cnt) / .6; m.spin = ease(ck) * TAU; if (ck > .1) this.hurtPlayers(q => Math.hypot(q.x - m.x, q.z - m.z) < this.sweepR(), A.dmg, m.x, m.z, true, true); if (!m.fired) { m.fired = 1; this.sound('swingH'); } }
      else if (tA > cnt - .5) this.showTele('circle', m.x, m.z, 0, this.sweepR(), this.sweepR(), (tA - cnt + .5) / .5);
    }
    else if (k === 'scuttle') {
      const dir = m.yaw + m.sd * PI / 2; fwd(18 * dt, dir); m.moving = 2; m.walk += 18 * dt;
      this.hurtPlayers(q => this.mParts().some(c => c.n !== 'tail' && c.n !== 'legs' && Math.hypot(q.x - c.x, q.z - c.z) < c.r + .7), A.dmg, m.x, m.z, true, true);
      this.emit('chanceBurst', { chance: .5, args: ['water', m.x, .2, m.z, 1, 3, .5, 0] });
    }
    else if (k === 'icecoat') {
      if (!m.fired) { m.fired = 1; this.hideTele();
        const hp = Math.max(1, Math.round(m.maxHp * COAT.hp)); m.coat = { hp, max: hp, until: +(this.clock + COAT.dur).toFixed(3) }; m.coatCd = +(this.clock + COAT.cd).toFixed(3);
        this.hurtPlayers(q => Math.hypot(q.x - m.x, q.z - m.z) < COAT.burst * s, A.dmg, m.x, m.z, true);
        this.burst('ice', m.x, 1.2 * s, m.z, 22, 8, .68); this.sound(this.isMutant()?'mutShell':'roar'); this.emit('shake', { amount: .7 }); this.toast('coat_on', 'bad'); }
    }
    else if (k === 'thorn') {
      if (!m.fired) { m.fired = 1; m.td = 0; this.hideTele(); this.sound('roar'); }
      const v = (m.enr ? THORN.v2 : THORN.v) * dt; m.yaw = turn(m.yaw, toP, .35 * dt);
      m.x += Math.sin(m.yaw) * v; m.z += Math.cos(m.yaw) * v; m.walk += v * 1.5; m.moving = 2; m.td += v;
      this.hurtPlayers(q => this.mParts().some(c => c.n !== 'tail' && c.n !== 'legs' && Math.hypot(q.x - c.x, q.z - c.z) < c.r + .7), A.dmg, m.x, m.z, true, true);
      const gap = this.thornGap();
      while (m.td >= gap) { m.td -= gap; const [tx, tz] = this.mPt(0, -dm.hz * .6);
        this.zone({ k: 'spike', x: tx, z: tz, r: THORN.r * s, d: THORN.d, dmg: A.dmg * THORN.dmg, heavy: false, fx: 'poison', c: 0x9ccf4a, sc: 0x6b4a2a, se: 0x2f5a10 }); }
      this.emit('chanceBurst', { chance: .5, args: ['dust', m.x, .2, m.z, 1, 3, .5, 0] });
      { const sp = pillarSpots(this.q), [hx2, hz2] = this.mPt(0, dm.headZ * .5), pi = pillarAt(sp, this.pd, hx2, hz2, dm.bw * s * .6); if (pi >= 0) return this.slamPillar(pi); }
      if (Math.hypot(m.x, m.z) > this.R - 2.4) { this.burst('dust', m.x, 1, m.z, 22, 8, .8); this.sound('stomp'); this.emit('shake', { amount: .7 }); this.setMon('flinch', 1.7); return; }
    }
    else if (k === 'beam') {
      m.yaw = m.b0 + (-BEAM_ARC + 2 * BEAM_ARC * ease(ak)) * m.bd;
      m.tick -= dt;
      if (m.tick <= 0) { m.tick = .2; for (const off of m.phase ? [0, PI] : [0]) { const y = m.yaw + off, c = Math.cos(y), n = Math.sin(y);
        this.hurtPlayers(q => { const dx = q.x - m.x, dz = q.z - m.z, along = dx * n + dz * c; return along > 0 && along < 27 && Math.abs(dx * c - dz * n) < 1.2; }, A.dmg, m.x, m.z, false); } }
    }
  }
  newEnd(k) {
    const m = this.m, s = this.def.scale, A = m.atk; this.hideTele();
    if(k==='skyrail'){delete m.air;m.y=0}
    if (k === 'hop') { m.y = 0; m.x = m.tx; m.z = m.tz; this.hurtPlayers(q => Math.hypot(q.x - m.x, q.z - m.z) < 3.6 * s, A.dmg, m.x, m.z, true); this.burst('water', m.x, .3, m.z, 22, 8, .7); this.sound('stomp'); this.emit('shake', { amount: .7 }); }
    else if (k === 'skydive') { delete m.air; m.y = 0; m.x = m.tx; m.z = m.tz; this.hurtPlayers(q => Math.hypot(q.x - m.x, q.z - m.z) < (m.broke.arms ? 3 : 4.5) * s, A.dmg, m.x, m.z, true); this.burst('dust', m.x, .3, m.z, 34, 11, .8); this.burst('feather', m.x, 1.5, m.z, 14, 6, 1.1, 2); this.sound('stomp'); this.emit('shake', { amount: 1 }); }
    else if (k === 'burrow') { delete m.under; m.y = 0; this.hurtPlayers(q => Math.hypot(q.x - m.x, q.z - m.z) < 4.2 * s, A.dmg, m.x, m.z, true); this.burst('sand', m.x, .4, m.z, 44, 12, .9); this.sound('stomp'); this.emit('shake', { amount: 1 }); }
    else if (k === 'shell') { delete m.guard; m.spin = 0; }

  }
  // Arena vents (vents.js): the monster standing on a ready one wakes it; it bursts VENT.warn s later.
  // Mud pools (mud.js): the beast wades at MUD.mon of its speed; running into a ready pool at
  // full tilt sinks it for MUD.stick s. this.ms holds when each pool settles again, this.mp the
  // beast's place a step ago (to tell its speed). Host or solo only: updMon runs nowhere else.
  updMud(dt) {
    const m = this.m, sp = mudSpots(this.q), prev = this.mp;
    if (!sp.length) return;
    this.mp = { x: m.x, z: m.z };
    const i = m.air || m.under || m.state === 'dead' || m.y > 1 ? -1 : mudUnder(sp, m.x, m.z, this.def.dims.bw * this.def.scale);
    if (i < 0) { delete m.mud; return; }
    m.mud = 1;
    const v = prev && dt > 0 ? Math.hypot(m.x - prev.x, m.z - prev.z) / dt : 0;
    if (this.over || m.kb || m.state === 'topple' || !mudSticks(m.state, v, this.ms, i, this.clock)) return;
    (this.ms ||= {})[i] = this.clock + MUD.cd;
    this.setMon('flinch', MUD.stick, 'mud_stuck');
    const fx = mudLook(this.def.biome).fx; this.burst(fx, m.x, .4, m.z, 26, 7, .8); this.burst('dust', m.x, .3, m.z, 16, 5, .7);
    this.emit('shake', { amount: .5 }); this.emit('mudStuck', { i, x: m.x, z: m.z });
  }
  updVents() {
    const m = this.m; if (m.air || m.under || m.state === 'dead' || this.over) return;
    const sp = ventSpots(this.q); if (!sp.length) return;
    const i = ventUnder(sp, m.vr, m.x, m.z, this.clock); if (i < 0) return;
    (m.vr ||= {})[i] = +(this.clock + VENT.warn + VENT.cd).toFixed(3);
    const L = ventLook(this.def.biome);
    this.zone({ k: 'vent', vi: i, x: sp[i].x, z: sp[i].z, r: VENT.r, d: VENT.warn, dmg: VENT.hurt, heavy: false, fx: L.fx, c: L.c, sc: L.sc, se: L.se });
    this.sound('stomp'); this.emit('shake', { amount: .2 });
    if (!this.ventTold) { this.ventTold = 1; this.toast('vent_wake', 'good'); }
  }
  // Rolling boulder (boulder.js, solo only): lean on the resting one to set it rolling.
  updPush(p, dt) {
    const sp = this.network ? null : boulderSpot(this.q); if (!sp) return;
    if (boulderReady(this.bd, this.clock)) {
      // It is solid while it rests: walk around it, or lean on it.
      const dx = p.x - sp.x, dz = p.z - sp.z, d = Math.hypot(dx, dz), min = BOULDER.r + .6;
      if (d < min && d > 1e-6) { p.x = sp.x + dx / d * min; p.z = sp.z + dz / d * min; }
    }
    if (this.over || p.state !== 'idle' || !boulderReady(this.bd, this.clock) || !boulderNear(sp, p.x, p.z)) { delete p.bp; return; }
    p.bp = (p.bp || 0) + dt; if (p.bp < BOULDER.push - 1e-9) return;
    delete p.bp; this.bd = { s: 0, hit: {} };
    this.burst('dust', sp.x, .4, sp.z, 22, 7, .8); this.sound('stomp'); this.emit('shake', { amount: .4 });
    this.emit('boulder', { playerId: p.id }); this.toast('bd_roll', 'good');
  }
  // The rolling boulder: knocks down whoever is in its way once, and breaks at the end.
  updBoulder(dt) {
    const bd = this.bd; if (!boulderRolling(bd)) { if (bd && bd.at <= this.clock) delete this.bd; return; }
    const sp = boulderSpot(this.q), m = this.m; if (!sp) { delete this.bd; return; }
    bd.s = Math.min(BOULDER.len, bd.s + BOULDER.v * dt);
    const x = sp.x + sp.dx * bd.s, z = sp.z + sp.dz * bd.s, hit = bd.hit ||= {};
    if (this.tick % 6 === 0) this.burst('dust', x, .3, z, 4, 3, .5);
    for (const q of this.players) if (!hit[q.id] && q.state !== 'dead' && Math.hypot(q.x - x, q.z - z) < BOULDER.r + .5) {
      hit[q.id] = 1; const a = this.activeId; this.activeId = q.id; this.hurt(BOULDER.hurt, x - sp.dx, z - sp.dz, true); this.activeId = a;
    }
    if (!hit.mon && m.state !== 'dead' && !m.air && !m.under && Math.hypot(m.x - x, m.z - z) < BOULDER.r + this.def.dims.bw * this.def.scale * .5) {
      hit.mon = 1; if (m.hp > 1) m.hp = Math.max(1, m.hp - Math.round(m.maxHp * BOULDER.dmg));
      this.burst('dust', m.x, 1, m.z, 30, 10, 1); this.sound('stomp'); this.emit('shake', { amount: 1.1 }); this.stop = Math.max(this.stop, .1);
      if (m.state !== 'topple' && !(m.hold && m.dur - m.t > 1.5)) this.setMon('topple', BOULDER.down, 'bd_hit'); else this.toast('bd_hit', 'good');
    }
    if (bd.s >= BOULDER.len) { this.bd = { at: +(this.clock + BOULDER.back).toFixed(3) }; this.burst('dust', x, 1, z, 30, 9, 1); this.sound('break'); this.emit('boulder_end', { x, z }); }
  }
  // Wild hive (hive.js, solo only): knock it down, and the swarm it lets out goes for the beast.
  updHive(dt) {
    const sp = hiveSpot(this.q), m = this.m; if (!sp || this.over) return;
    const h = this.hv || (this.hv = { rest: 0 });
    if (h.fall != null) { h.fall -= dt; if (h.fall <= 0) { h.fall = null; h.swarm = { x: sp.x, z: sp.z, t: 0 }; this.burst('dust', sp.x, .3, sp.z, 14, 4, .5); this.sound('break'); } }
    if (h.swarm) {
      const w = h.swarm, dx = m.x - w.x, dz = m.z - w.z, d = Math.hypot(dx, dz), reach = this.def.dims.bw * this.def.scale * .5 + 1.2;
      w.t += dt;
      if (m.state === 'dead' || w.t > HIVE.life) h.swarm = null;
      else if (d <= reach && !m.air && !m.under) { h.swarm = null; this.beesOn(); }
      else if (d <= HIVE.seek || w.chase) { w.chase = 1; const v = Math.min(d, HIVE.fly * dt); w.x += dx / d * v; w.z += dz / d * v; }
    }
    if (!hiveReady(h, this.clock)) return;
    let hit = false;
    for (const p of this.players) if (p.state === 'atk' && p.t < .5 && Math.hypot(p.x - sp.x, p.z - sp.z) < HIVE.reach) hit = true;
    for (const a of this.arrows) if (Math.hypot(a.x - sp.x, a.z - sp.z) < HIVE.arrow) { hit = true; a.life = 0; }
    if (hit) { h.fall = HIVE.fall; h.rest = this.clock + HIVE.back; this.toast('hive_drop', 'good'); }
  }
  // Thorn snare (vines.js, solo only): the beast that steps in is held for VINE.hold s; the patch then regrows.
  updVine() {
    const sp = vineSpot(this.q), m = this.m; if (!sp || this.over) return;
    const v = this.vn || (this.vn = { rest: 0 });
    if (!vineReady(v, this.clock) || m.state === 'dead' || m.state === 'topple' || m.air || m.under || m.hold || !vineCaught(sp, this.mParts())) return;
    v.rest = this.clock + VINE.back; v.at = this.clock; m.stag = 0; this.setMon('flinch', VINE.hold, 'vine_snare', 'trap');
    this.burst('leaf', sp.x, .5, sp.z, 18, 5, .6, 2); this.sound('break');
  }
  beesOn() {
    const m = this.m; m.bees = this.clock + HIVE.stag + HIVE.dur;
    if (m.state !== 'topple' && m.state !== 'dead' && !(m.hold && m.dur - m.t > 1.5)) this.setMon('flinch', HIVE.stag, 'hive_bees'); else this.toast('hive_bees', 'good');
  }
  // Blast blooms (pod.js, solo only): an attack close by or an arrow lights a ready pod; the
  // beast lights one by charging into it. A lit pod is a zone of kind 'pod' until it bursts.
  updPods() {
    const sp = podSpots(this.q), m = this.m; if (!sp.length || this.over) return;
    const lit = {}; for (const z of m.zones || []) if (z.k === 'pod') lit[z.bi] = 1;
    const light = (i, fuse, mon) => {
      const L = podLook(this.def.biome); lit[i] = 1;
      this.zone({ k: 'pod', bi: i, x: sp[i].x, z: sp[i].z, r: POD.r, d: fuse, dmg: POD.hurt, heavy: true, fx: L.fx, c: L.g, ...(mon ? { mon: 1 } : {}) });
      this.burst('spark', sp[i].x, 1, sp[i].z, 10, 4, .5, 1); this.sound('potion');
      if (!mon && !this.blTold) { this.blTold = 1; this.toast('pod_lit', 'good'); }
    };
    for (const p of this.players) if (p.state === 'atk' && p.t < .5) { const i = podNear(sp, this.bl, lit, p.x, p.z, POD.reach, this.clock); if (i >= 0) light(i, POD.fuse); }
    for (const a of this.arrows) { const i = podNear(sp, this.bl, lit, a.x, a.z, POD.arrow, this.clock); if (i >= 0) { light(i, POD.fuse); a.life = 0; } }
    if (m.state === 'atk' && !m.air && !m.under && m.y < 1) { const i = podNear(sp, this.bl, lit, m.x, m.z, POD.rad + this.def.dims.bw * this.def.scale * .5, this.clock); if (i >= 0) light(i, POD.mfuse, true); }
  }
  // The burst: everyone in it is knocked back; the beast is hurt and staggers, or goes down if
  // it charged the pod itself. The pod grows back after POD.back s.
  podBurst(z) {
    const m = this.m; (this.bl ||= {})[z.bi] = +(this.clock + POD.back).toFixed(3);
    this.hurtPlayers(q => q.state !== 'dead' && Math.hypot(q.x - z.x, q.z - z.z) < z.r, z.dmg, z.x, z.z, true);
    this.burst(z.fx, z.x, .8, z.z, 40, 14, 1.1); this.burst('dust', z.x, .4, z.z, 20, 9, .9); this.sound('break'); this.emit('shake', { amount: .8 }); this.emit('podPop', { x: z.x, z: z.z });
    if (m.state === 'dead' || m.air || m.under || Math.hypot(m.x - z.x, m.z - z.z) >= z.r + this.def.dims.bw * this.def.scale * .5) return;
    if (m.hp > 1) m.hp = Math.max(1, m.hp - Math.round(m.maxHp * POD.dmg));
    this.stop = Math.max(this.stop, .08);
    if (z.mon && m.state !== 'topple') this.setMon('topple', POD.down, 'pod_down');
    else if (m.state !== 'topple' && !(m.hold && m.dur - m.t > 1.5)) this.setMon('flinch', POD.stag, 'pod_hit'); else this.toast('pod_hit', 'good');
  }
  // The burst: hunters in it take a light hit; the host (or solo) hurts and staggers the monster.
  ventBurst(z) {
    const m = this.m;
    this.hurtPlayers(q => ventCatches(z, q.x, q.z), z.dmg, z.x, z.z, false);
    this.burst(z.fx, z.x, .4, z.z, 30, 12, 1); this.burst('dust', z.x, .3, z.z, 14, 7, .7); this.sound('stomp'); this.emit('shake', { amount: .5 });
    if (this.network?.role === 'owner' || m.state === 'dead' || m.air || m.under || !ventCatches(z, m.x, m.z, this.def.dims.bw * this.def.scale * .5)) return;
    if (m.hp > 1) m.hp = Math.max(1, m.hp - Math.round(m.maxHp * VENT.dmg));
    if (m.state !== 'topple' && !(m.hold && m.dur - m.t > 1.5)) this.setMon('flinch', VENT.stag, 'vent_hit'); else this.toast('vent_hit', 'good');
  }
  updZones(dt) {
    const m = this.m, Z = m.zones, active = this.activeId;
    for (let i = Z.length - 1; i >= 0; i--) {
      const z = Z[i]; z.t += dt;
      if(z.tide && z.v<0 && m.broke.arms){Z.splice(i,1);continue;}
      if(z.k==='silk' && z.cross && m.broke.tail){Z.splice(i,1);continue;}
      if (z.k === 'whirl' && z.t < z.d) {
        // The sand drains toward the centre: hunters inside slide in, never past the middle.
        for (const q of this.players) { if (q.state === 'dead') continue; const dx = z.x - q.x, dz = z.z - q.z, d = Math.hypot(dx, dz);
          if (d > z.pr || d < .3) continue; const v = Math.min(d - .3, z.pull * dt); q.x += dx / d * v; q.z += dz / d * v; }
        this.emit('chanceBurst', { chance: .5, args: ['sand', z.x, .2, z.z, 2, 5, .5, 0] });
        continue;
      }
      if (z.t < z.d) continue;
      if (z.fx === 'poison') this.psnHit = true; else delete this.psnHit;
      if (z.k === 'umbra' || z.k === 'pupil') {
        const outer = z.k === 'umbra';
        if (outer || !m.broke.arms) {
          this.hurtPlayers(q => {
            const dist = Math.hypot(q.x-z.x,q.z-z.z);
            return dist < z.r && (!outer || dist >= z.inner);
          }, z.dmg,z.x,z.z,true);
          this.sound(outer?'emRing':'emClose');
          for (let i=0;i<12;i++) {
            const a=TAU*i/12, r=outer?5.6:1.6;
            this.burst('crystal',z.x+Math.cos(a)*r,.18,z.z+Math.sin(a)*r,2,4,.41);
          }
        }
        Z.splice(i,1);
        if (outer && !m.broke.arms) this.zone({k:'pupil',...z.pupil,r:z.inner,d:.83,dmg:z.dmg,heavy:true,fx:'crystal',c:0xff7256});
      } else if (z.k === 'pool') {
        if (!z.done) { z.done = 1; this.burst('poison', z.x, .3, z.z, 16, 5, .6); }
        z.tick -= dt; if (z.tick <= 0) { z.tick = .6; this.hurtPlayers(q => Math.hypot(q.x - z.x, q.z - z.z) < z.r, z.dmg, z.x, z.z, false, false, 'poison'); }
        if (z.t >= z.d + z.life) Z.splice(i, 1);
      } else if (z.k === 'pillar') {
        // A crystal pillar: hurts whoever it rises under, then stands solid and pushes hunters out.
        if (!z.done) { z.done = 1; this.hurtPlayers(q => Math.hypot(q.x - z.x, q.z - z.z) < z.r, z.dmg, z.x, z.z, z.heavy, !!z.prison); this.burst(z.fx, z.x, .5, z.z, z.prison?3:8, 5, .5); }
        // Pushed straight in or out along the line from the cage's centre, never round the pillar,
        // so nobody slips through the seam between two pillars.
        for (const q of this.players) { if (q.state === 'dead') continue; const dx = q.x - z.x, dz = q.z - z.z; if (dx * dx + dz * dz >= z.r * z.r) continue;
          const ux = q.x - z.cx, uz = q.z - z.cz, rc = Math.hypot(ux, uz) || 1e-4, ex = ux / rc, ez = uz / rc, px = z.x - z.cx, pz = z.z - z.cz,
            pr = px * ex + pz * ez, h = Math.sqrt(Math.max(0, z.r * z.r - Math.max(0, px * px + pz * pz - pr * pr))), t = rc < pr ? pr - h : pr + h;
          q.x = z.cx + ex * t; q.z = z.cz + ez * t; }
        if (z.t >= z.d + z.life) Z.splice(i, 1);
      } else if (z.k === 'ring') {
        const r = z.r + (z.t - z.d) * z.v;
        for (const q of this.players) { if (z.hit[q.id] || z.tide && inShadow(z,q)) continue; if (Math.abs(Math.hypot(q.x - z.x, q.z - z.z) - r) < .9) { this.activeId = q.id; if (this.hurt(z.dmg, z.x, z.z, z.heavy)) z.hit[q.id] = 1; } }
        this.activeId = active;
        if(z.tide && z.v<0){
          if(r<=2.6)Z.splice(i,1);
        }else if(r>=z.rmax){
          if(z.tide && !m.broke.arms){
            if(!m.broke.head)z.gap+=z.drift;
            this.sound('taEbb');
            Object.assign(z,{r:z.rmax,v:-13,t:0,d:.48,c:0xffa440,hit:{},heavy:false});
          }else Z.splice(i,1);
        }
      } else if (z.k === 'vent') {
        if (!z.done) { z.done = 1; this.ventBurst(z); }
        if (z.t >= z.d + VENT.life) Z.splice(i, 1);
      } else if (z.k === 'bomb') {
        if (!z.done) { z.done = 1; this.bombBurst(z); }
        if (z.t >= z.d + .35) Z.splice(i, 1);
      } else if (z.k === 'pod') {
        if (!z.done) { z.done = 1; this.podBurst(z); }
        if (z.t >= z.d + .35) Z.splice(i, 1);
      } else {
        if (!z.done) { z.done = 1;
          if(z.garden && z.root){
            for(const q of this.players){
              if(m.hitPlayers[q.id] || Math.hypot(q.x-z.x,q.z-z.z)>=z.r)continue;
              this.activeId=q.id;
              if(this.hurt(z.dmg,z.x,z.z,false)){
                m.hitP=m.hitPlayers[q.id]=true;
                q.snare=z.root*(q.charm==='antler'?CHARM.snare:1);
              }
            }
            this.activeId=active;
          }else this.hurtPlayers(q=>Math.hypot(q.x-z.x,q.z-z.z)<z.r,z.dmg,z.x,z.z,z.heavy,!!(z.k==='silk'||z.garden||z.seam||z.magma||z.prison));
          if(z.k==='silk'){
            this.burst('feather',z.x,.28,z.z,3,3,.33);
            if(z.chime)this.sound(!z.beat?'emKnot':z.cross?'emWeft':'emWarp');
          }else if(z.prison){
            this.burst('crystal',z.x,.37,z.z,7,4,.49);
            if(z.chime)this.sound('gcCrush');
          }else if(z.magma){
            this.burst('fire',z.x,.31,z.z,3,4,.41);
            if(z.chime)this.sound('mhVent');
          }else if(z.k==='egg'){
            this.sound('csBurst');
            this.burst('fire',z.x,.27,z.z,7,5,.34);
          }else if(z.seam){
            this.burst('ice',z.x,.3,z.z,5,4,.38);
            if(z.chime)this.sound('ftSeam');
          }else if(z.storm){
            this.burst('thunder',z.x,.25,z.z,8,4,.37);
            if(z.chime)this.sound('pgBolt');
          }else if(z.garden){
            this.burst(z.fx,z.x,.26,z.z,3,3,.33);
            if(z.chime)this.sound(z.root?'stagRoot':'stagFlower');
          }else if(this.q.mon==='scorp' && z.k==='whirl'){
            this.sound('scBurst');
            this.burst('sand',z.x,.3,z.z,11,6,.42);
          }else if (this.q.mon==='reaper' && z.k==='spike'){
            // A whole fan is one rising chord, not 25 layered stomps and shakes.
            this.burst('crystal',z.x,.4,z.z,3,4,.38);
            if(z.chime)this.sound('glassBloom');
          }else{
            this.burst(z.fx, z.x, .4, z.z, 16, 7, .6); this.sound('stomp'); this.emit('shake', { amount: .35 });
          }
        }
        if (z.t >= z.d + (z.k === 'spike' ? .8 : .35)) Z.splice(i, 1);
      }
    }
    delete this.psnHit;
    if (!Z.length) delete m.zones;
  }

  updProjs(dt) {
    const y = (this.def.dims.projectileY ?? this.def.dims.h * .75) * this.def.scale;
    for (let i = this.projs.length - 1; i >= 0; i--) {
      const q = this.projs[i];
      if(q.fold && dt>0)foldBubble(q,dt);
      // A homing bubble bends toward its hunter while that hunter is alive.
      if (q.home !== undefined) { const h = this.players.find((p) => p.id === q.home); if (h && h.state !== 'dead') { const sp = Math.hypot(q.vx, q.vz), a = Math.atan2(q.vx, q.vz), want = Math.atan2(h.x - q.x, h.z - q.z), na = a + Math.max(-BUBBLE.turn * dt, Math.min(BUBBLE.turn * dt, angDiff(want, a))); q.vx = Math.sin(na) * sp; q.vz = Math.cos(na) * sp; } }
      q.x += q.vx * dt; q.z += q.vz * dt; q.life -= dt; q.y = Math.max(1.1, y * Math.min(1, q.life));
      this.emit('chanceBurst', { chance: .7, args: [q.kind, q.x, q.y, q.z, 1, 1.5, .35, 0] });
      let dead = q.life <= 0 || Math.hypot(q.x, q.z) > this.R + 4;
      for (const player of this.players) {
        if(dead || q.spent?.[player.id] || Math.hypot(player.x-q.x,player.z-q.z)>=q.rad+.55)continue;
        this.activeId=player.id;
        if(!this.hurt(q.dmg,q.x-q.vx,q.z-q.vz,q.heavy))continue;
        dead=true;
        // Paired bubbles from one breath can only hurt a hunter once.
        if(q.fold && this.m.toadPlan?.mouth && this.m.seed===q.fold.cast)this.m.hitPlayers[player.id]=true;
        if(q.fold)for(const other of this.projs)if(other.fold?.cast===q.fold.cast)
          (other.spent ||= {})[player.id]=true;
        if (q.kind === 'web') player.snare = 2.4;
      }
      if (dead) { this.burst(q.kind, q.x, 1, q.z, 10, 5, .5); this.projs.splice(i, 1); }
    }
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i]; let hit = null;
      for (let sN = 0; sN < 3 && !hit; sN++) {
        a.x += a.vx * dt / 3; a.z += a.vz * dt / 3; a.y = (a.y ?? ARROW.y) + (a.vy || 0) * dt / 3;
        if (a.y < 0) { a.life = 0; break; }
        // An arrow passes over or under a part outside its height band.
        if (this.m.state !== 'dead' && (!this.m.under || this.m.iv)) { let bd = 1e9; for (const c of this.m.under ? this.ivParts() : this.hitParts()) { const dd = Math.hypot(a.x - c.x, a.z - c.z) - c.r, [y0, y1] = this.partBand(c.n); if (dd < .3 && dd < bd && a.y > y0 - .35 && a.y < y1 + .35) { bd = dd; hit = c; } } }
      }
      a.life -= dt;
      // Bow damage falls off with range (bow-range.js); lance shells keep theirs.
      if (hit) { this.activeId = a.owner; this.hitMonster(hit.n, a.shell ? a.raw : a.raw * bowRangeMul(arrowFlown(a)), a.x, a.z, a.mv, a.moveId, a.actionTick, a.y,a); if (a.fin && this.p && this.network?.role !== 'world') this.finishHit(); }
      if (hit || a.life <= 0) { this.arrows.splice(i, 1); }
    }
  }

  // ---------- flow ----------
  finish(win, delay) { if (this.over) return; for(const p of this.players){delete p.comboNext;delete p.comboGrace;delete p.comboWeapon;delete p.rollShot;if('attack' in p.buffer)p.buffer.attack=0;} this.over = true; this.win = win; this.endT = delay; }
  result() {
    if (this.cachedResult) return JSON.parse(JSON.stringify(this.cachedResult));
    let loot = this.win ? rollLoot(this.q, this.m.broke, () => this.random()) : {};
    if (this.win && this.doomed) loot = doomLoot(loot);
    if (this.win && this.picked) loot = withPicked(loot, this.picked);
    // An intruder that was driven off (or won its fight and left) sheds some of its own material.
    const shed = this.win && (this.m.ivl || this.m.iv?.c != null || this.m.iv?.pvd) ? intruderLoot(PREFIX[this.m.ivk ?? this.m.iv?.k ?? this.m.ivd], this.m.ivl === 2 || this.m.iv?.dead ? 2 : 1) : null;
    if (shed) loot = withPicked(loot, shed);
    this.cachedResult = { win: this.win, time: this.time, loot, broke: { ...this.m.broke }, carts: this.carts, quest: this.q, timeout: this.time >= TIME_LIMIT, ...(this.doomed ? { doom: true } : {}), ...(this.win && this.m.captured ? { captured: true } : {}), ...(this.picked ? { picked: { ...this.picked } } : {}), ...(shed ? { shed, intruder: this.m.ivk ?? this.m.iv?.k ?? this.m.ivd, ...(this.m.ivl === 2 || this.m.iv?.dead ? { felled: true } : {}) } : {}) };
    return JSON.parse(JSON.stringify(this.cachedResult));
  }
  toggleLock() { this.lock = !this.lock; this.sound('ui'); }

}

// The exposed battlement takes full damage for player, pet and host.
function contactScale(m,part,shell){
  return (shell?.factor??1)*(shell?.kind==='pierce'?1:guardScale(m,part));
}
function guardScale(m,part){
  return !m.guard || (m.crabPlan && part==='tail') ? 1 : m.broke.tail ? .6 : .2;
}
