import { transfer } from './hunter-flow.js?v=20270101bh413';
import {recoilView} from './crab.js?v=20270101bh413';
import { clearFooting, settleFooting, downView } from './hunter-footing.js?v=20270101bh413';
import { CombatFeel, evadeLeft } from './feel.js?v=20270101bh413';
import { petVoice } from './pets.js?v=20270101bh413';
import { bellDisc } from './bell.js?v=20270101bh413';
import { rayRibbon, unlit } from './ray.js?v=20270101bh413';
import { CHANNEL, TIDE_RADIUS } from './atlas.js?v=20270101bh413';
import { CAGE, FIST, ORBIT, BAR, fistPoint, sweepYaw } from './golem.js?v=20270101bh413';
import { LIGHT_ARC, LIGHT_HALF, LIGHT_INNER, LIGHT_OUTER, PULSE_INNER, PULSE_OUTER } from './lantern.js?v=20270101bh413';
import { warrokPose } from './warrok-pose.js?v=20270101bh413';
import { HALO_RATIO } from './mutant.js?v=20270101bh413';
import { forSpikes } from './reaper.js?v=20270101bh413';
import { emberPose } from './emberhorn-motion.js?v=20270101bh413';
import { frostPose } from './frostmane-motion.js?v=20270101bh413';
import { bramblePose } from './bramble-motion.js?v=20270101bh413';
import { fallPose } from './monster-life.js?v=20270101bh413';
import { clearEase, settleHunter } from './hunter-ease.js?v=20270101bh413';
import { clearLook, settleLook } from './hunter-look.js?v=20270101bh413';
import { clearWound, settleWound, woundLevel } from './hunter-wound.js?v=20270101bh413';
import { clearVictory, settleVictory } from './hunter-victory.js?v=20270101bh413';
import { clearLean, settleLean } from './hunter-lean.js?v=20270101bh413';
import { stepLandings, STEPS } from './hunter-steps.js?v=20270101bh413';
import { ComboHUD } from './combo-hud.js?v=20270101bh413';
import {ContactShadows} from './contact-shadows.js?v=20261117sh';
import {buildMonsterActor} from './monster-actor.js?v=20270101bh413';
// Presentation entry generation: 20261115vf (R17 visual candidate; acceptance gated).
// Beast Hunt — presentation and browser adapter. Combat lives in sim.js.
import * as THREE from 'three';
import { VERSION } from './net/protocol.js?v=20270101bh413';
import { WTYPES, TIME_LIMIT, MAX_CARTS, COOP_FAINTS, sizeRules, weaponLook, ELEM_EFFECT, elemThreshold, ELEM_COL, plusGrade, ELITE } from 'bh/data';
const EL_GLYPH = { poison: '☠️', ice: '❄️', thunder: '⚡', fire: '🔥', crystal: '💎' };
import { Sim, REAP, R_ARENA, BLIZZARD, STAMPEDE, FAN, LUNGE, FORGE_ARC, coralRim, GLIDE, POND, pondFront, ASH, MAW_INNER } from './sim.js?v=20270101bh413';
import { FixedClock, interpolatePose } from './fixed.js?v=20261117mt1';
import { buildHunter, buildMonster, buildArena, syncHunterGS, syncHunterBow, syncHunterDb, syncHunterHammer, syncHunterLance, disposeHunterActors } from 'bh/models';
import { hammerHead, hammerTrailPair, crossedSlam, hammerSpin, hammerMove, hammerTier } from './hammer-motion.js?v=20270101bh413';
import { hammerSwingAt } from './hammer-timing.js?v=20270101bh413';
import { lanceTipPair } from './lance-motion.js?v=20270101bh413';
import { sfx, stopSfx, stopAllGS, preloadWeapon, preloadMonster, preloadSkills, preloadActions, preloadPet, stopLanternRay, stopTuskWind, stopHydraJets, beastCue, monsterSfx, stopMonsterSfx, setBgm, setBgmDuck, preloadBgm, bgmFor } from 'bh/audio';
import { GSSoundView } from './gs-sound.js?v=20270101bh413';
import { GSTrail, trailStage } from './gs-trail.js?v=20270101bh413';
import { WeaponSoundView } from './weapon-sound.js?v=20270101bh413';
import { RibbonTrail, SlashMarks, ShockRings, ensureFxStyle, screenTint, FX_COL } from './weapon-fx.js?v=20270101bh413';
import { SPIRIT, spiritOn, spiritFull } from './spirit.js?v=20270101bh413';
import { redTop } from './recover.js?v=20270101bh413';
import { t as tr } from 'bh/i18n';
import { ElemFx } from './elem-fx.js?v=20270101bh413';
import { pickWeather, applyWeather } from './weather.js?v=20270101bh413';
import { wornDye } from './dye.js?v=20270101bh413';
import { wornTrophy } from './trophy.js?v=20270101bh413';
import { PetSoundView } from './pet-sound.js?v=20270101bh413';
import { PetView } from './pet-view.js?v=20270101bh413';
import { PillarView } from './pillar-view.js?v=20270101bh413';
import { pillarSpots } from './pillars.js?v=20270101bh413';
import { GatherView } from './gather-view.js?v=20270101bh413';
import { gatherSpots, gatherWait } from './gather.js?v=20270101bh413';
import { swarmCentres, swarmPos } from './swarm.js?v=20270101bh413';
import { SwarmView } from './swarm-view.js?v=20270101bh413';
import { VentView } from './vent-view.js?v=20270101bh413';
import { BoulderView } from './boulder-view.js?v=20270101bh413';
import { CoatView } from './coat-view.js?v=20270101bh413';
import { FinishView } from './finish-view.js?v=20270101bh413';
import { finishPart } from './finish.js?v=20270101bh413';
import { TrapView } from './trap-view.js?v=20270101bh413';
import { buildBarrel } from './bomb-view.js?v=20270101bh413';
import { FlashView } from './flash-view.js?v=20270101bh413';
import { BOULDER, boulderSpot, boulderPos, boulderReady } from './boulder.js?v=20270101bh413';
import { ventSpots, ventRest } from './vents.js?v=20270101bh413';
import { mudSpots, mudUnder } from './mud.js?v=20270101bh413';
import { podSpots, podRest } from './pod.js?v=20270101bh413';
import { PodView } from './pod-view.js?v=20270101bh413';
import { HiveView } from './hive-view.js?v=20270101bh413';
import { VineView } from './vine-view.js?v=20270101bh413';
import { vineSpot } from './vines.js?v=20270101bh413';
import { IntruderView, quarryView } from './intruder-view.js?v=20270101bh413';
import { huntable } from './intruder.js?v=20270101bh413';
import { DropsView } from './drops-view.js?v=20270101bh413';
import { StuckArrows } from './arrow-stick.js?v=20270101bh413';
import { recoilWeight, newRecoil, recoilKick, recoilStep, recoilPose } from './beast-recoil.js?v=20270101bh413';
import { MonFlash, flashKind } from './mon-flash.js?v=20270101bh413';
import { SPIRIT_FEEL, spiritGlow, spiritHitFeel } from './spirit-feel.js?v=20270101bh413';
import { settleBrace, clearBrace } from './hunter-brace.js?v=20270101bh413';
import { settleFlinch, clearFlinch } from './hunter-flinch.js?v=20270101bh413';
import { BOUNCE, bounceWeight, isDull, bounceEnv, bouncePush, settleBounce, clearBounce } from './dull-bounce.js?v=20270101bh413';
import { settleTired, clearTired } from './hunter-tired.js?v=20270101bh413';
import { BREATH, coldAir, breathTick } from './hunter-breath.js?v=20270101bh413';
import { turnStep } from './atk-turn.js?v=20270101bh413';
import { BREAK_FEEL, breakSpot } from './break-feel.js?v=20270101bh413';
import { ROLL_DUST, rollBeats, beatSpot } from './roll-dust.js?v=20270101bh413';
import { BladeTrail, bladeTrailLook, hammerTrailLook } from './blade-trail.js?v=20270101bh413';
import { FieldGoal, FIELD } from './field-goal.js?v=20270101bh413';
import { hiveSpot } from './hive.js?v=20270101bh413';
import { DIVE, diveView, diveLift } from './dive.js?v=20270101bh413';
import { ktChainFeel } from './kt-feel.js?v=20270101bh413';
import { parryClash } from './kt-parry.js?v=20270101bh413';
import { isDbRush } from './db-dance.js?v=20270101bh413';
import { recHit, recHurt } from './records.js?v=20270101bh413';
import { hmLightFeel, hmJetYaws, hmSpinFeel, hmSpinYaw } from './hm-feel.js?v=20270101bh413';
import { bowHitFeel, arrowYaw } from './bow-hit.js?v=20270101bh413';
import { BeastTracks } from './tracks.js?v=20270101bh413';
import { BirdFlocks, birdSpots } from './birds.js?v=20270101bh413';
import { rollShotYaw, crollYaw } from './bow-motion.js?v=20270101bh413';
import { HunterPrints, printOf } from './hunter-prints.js?v=20270101bh413';
import { GrassBend, grassActors } from './grass-bend.js?v=20270101bh413';
import { dbChainFeel } from './db-feel.js?v=20270101bh413';
import { looseFeel } from './bow-feel.js?v=20270101bh413';
import { DAZE, dazeStars, dazeSpin, dazeAlpha, dazeHitFeel } from './hm-daze.js?v=20270101bh413';
import { MudView } from './mud-view.js?v=20270101bh413';
import { MiniMap, mapMarks } from './minimap.js?v=20270101bh413';

import { GSImpacts, crossedImpact, isHeavy, chargeTier } from 'bh/gs-impact';
// Monster death (view): freeze, shove distance (body widths), lift (m), time in the air.
const DEATH = { stop: .26, shove: 1.1, lift: .9, air: .5 };
export { R_ARENA };
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const turn = (a, b, max) => { const d = angDiff(b, a); return a + clamp(d, -max, max); };
const ease = (k) => k * k * (3 - 2 * k);

// Elite hunts (2026-12-14), view only: a gold ring that breathes at the monster's feet, a red
// ring that keeps rolling outward, a warm light over it and sparks drifting off its body.
function eliteAura(sc) {
  const mat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const geo = new THREE.RingGeometry(.8, 1, 64); geo.rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(geo, mat(0xffc04d, .6)), wave = new THREE.Mesh(geo, mat(0xff4a2a, .5)), light = new THREE.PointLight(0xff8a3d, 2.2, 16, 1.6);
  ring.renderOrder = wave.renderOrder = 2; const g = new THREE.Group(); g.name = 'elite-aura'; g.add(ring, wave, light); sc.add(g);
  let t = 0;
  return { group: g, update(dt, m, def, hunt) {
    t += dt; const s = def.scale || 1, dm = def.dims || {}, r = Math.max(2.2, (dm.sweepR || (dm.hz || 1.2) * 2.6) * .75) * s, f = (t * .55) % 1;
    g.visible = m.state !== 'dead'; g.position.set(m.x, .07, m.z);
    ring.scale.setScalar(r * (1 + .05 * Math.sin(t * 3))); wave.scale.setScalar(r * (.7 + .6 * f)); wave.material.opacity = .55 * (1 - f);
    light.position.set(0, (dm.h || 2) * s * 1.3, 0); light.intensity = 1.8 + .7 * Math.sin(t * 4);
    if (g.visible && dt > 0 && Math.random() < (m.enr ? .5 : .25)) { const a = Math.random() * Math.PI * 2, k = Math.random() * (dm.bw || 1) * s; hunt.burst('spark', m.x + Math.sin(a) * k, (dm.h || 2) * s * (.5 + Math.random() * .7), m.z + Math.cos(a) * k, 1, 1.4, .7, -2.5); }
  } };
}
const PCOL = { starOre: 0xf982a1, bellOre: 0x71dbf4, nacre: 0xcef8fd, brine: 0x52eac4, copal: 0xffaf31, bark: 0xb97a42, leaf: 0x70bb51, breath: 0xe6eef2, spark: 0xffe27a, weak: 0xff9a2a, dust: 0xb9a888, fire: 0xff7a1e, ice: 0x9fe8ff, heal: 0x7dffa0, blood: 0xd8433a,
  web: 0xe9f2dc, poison: 0x7dff3a, sand: 0xd8b878, feather: 0xc4e4ff, prism: 0xfff0a0, water: 0x8fd8ff, just: 0x9fe8ff, counter: 0xffc43a, thunder: 0xffe25a, crystal: 0xc79bff, bubble: 0x9bff5a };
// Projectile and zone colours by sim kind (fire/ice predate the later monsters).
const PROJ_COL = { fire: 0xff8a2a, ice: 0xa8ecff, web: 0xf2f7e6, feather: 0xd2ecff, sand: 0xdcb46e, prism: 0xffe8a0, bubble: 0x9bff5a };
// Warrok's counter stance drawn on its roar clip (warrok-motion.js stays as it is).
function stancePose(m, pace) {
  const A = m.atk, W = A.w * (m.enr ? .85 : 1) * pace, hold = .8, t = Math.max(0, m.t);
  const tt = t < W ? hold * t / W : t < W + A.a ? hold + .04 * Math.sin((t - W) * 9) : hold + (1.75 - hold) * Math.min(1, (t - W - A.a) / Math.max(.1, A.r));
  return { ...m, state: 'roar', dur: 1.75, t: tt };
}
const ZONE_COL = { whirl: 0xffc060, bloom: 0xb8ff6a, pool: 0x58ff2e, bomb: 0x7fd4ff, rain: 0xffe08a, quake: 0xd8a860, ring: 0xfff2b0 };

export class Hunt {
  // Every weapon and remote effect uses the same camera feedback channels.
  get shake(){return this._shake??0;}
  set shake(value){this._shake=this.reducedMotion?0:value;}
  get fovPunch(){return this._fovPunch??0;}
  set fovPunch(value){this._fovPunch=this.reducedMotion?0:value;}
  get impactStop(){return this._impactStop??0;}
  set impactStop(value){this._impactStop=this.reducedMotion?0:value;}
  constructor(renderer, quest, save, ui, input, onEnd, session = null, practice = null) {
    this.reducedMotion = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    this.r = renderer; this.q = quest; this.save = save; this.ui = ui; this.in = input; this.onEnd = onEnd;
    // Local presentation tally for the result card; never enters sim state or the wire.
    this.stats = { damage: 0, hits: 0, weak: 0, topples: 0, elem: 0, procs: 0 };
    this.practice = practice; this.session = session;
    // quest.size is this hunt's monster size (main.js rolls one per solo hunt; coop brings the plan's); ?debug=1&size= forces one.
    const forced = /[?&]debug=1/.test(location.search) ? Number(/[?&]size=([\d.]+)/.exec(location.search)?.[1]) : NaN;
    this.sim = practice?.sim || session?.sim || new Sim(forced > 0 ? { ...quest, size: forced } : quest, save, crypto.getRandomValues(new Uint32Array(1))[0]);
    this.localId = this.sim.players[0].id; this.comboHud = new ComboHUD(globalThis.document?.getElementById?.("hud"),this.localId);
    this.gsSound = new GSSoundView(sfx,stopSfx); this.weaponSound = new WeaponSoundView(sfx); void preloadWeapon(this.p.weapon);
    void preloadMonster(quest.mon); void preloadSkills(); void preloadActions(); if (save.pet) void preloadPet(petVoice(save.pet));
    this.petSound = new PetSoundView(sfx, preloadPet);
    // Music for this hunt: the monster's own tracks if any, else the next shared ones in turn.
    this.bgm = null; if (!practice) void bgmFor(quest.mon).then(p => { this.bgm = p; void preloadBgm([p.hunt]); });
    // Compatibility aliases for the HUD and existing __bh debug consumers.
    for (const key of ['q','def','hr','m','time','carts','over','win','endT','ended','stop','slow','clock','dmgDealt','projs','arrows'])
      Object.defineProperty(this, key, { get: () => this.sim[key], set: value => { this.sim[key] = value; } });
    this.ticker = new FixedClock(); this.previous = this.sim.snapshot();
    this.restoreGeneration = session?.restoreGeneration ?? 0;
    const d = this.def;
    const sc = this.scene = new THREE.Scene(), ar = this.arena = buildArena(d.biome, this.sim.R); sc.add(ar.group);
    // Arena pillars: charge a monster into one and it goes down (sim owns which still stand).
    if (!practice) this.pillars = new PillarView(sc, d.biome, pillarSpots(this.q));
    // Gathering spots between the pillars: herb, dew flower, hard ore (the sim picks them).
    if (!practice) this.gather = new GatherView(sc, gatherSpots(this.q), /[?&]lowfx=1/.test(location.search));
    if (!practice) this.swarms = new SwarmView(sc, swarmCentres(this.q));
    // Vents between the pillars: lure the monster onto one and it bursts under it (sim wakes them).
    if (!practice) { const vs = ventSpots(this.q); if (vs.length) this.vents = new VentView(sc, d.biome, vs, /[?&]lowfx=1/.test(location.search)); }
    if (!practice) { const ms = mudSpots(this.q); if (ms.length) this.mud = new MudView(sc, d.biome, ms, /[?&]lowfx=1/.test(location.search)); }
    if (!practice && !this.sim.network) { const bs = podSpots(this.q); if (bs.length) this.pods = new PodView(sc, d.biome, bs, /[?&]lowfx=1/.test(location.search)); }
    if (!practice && !this.sim.network) { const hs = hiveSpot(this.q); if (hs) this.hiveV = new HiveView(sc, hs, /[?&]lowfx=1/.test(location.search)); const vs = typeof vineSpot === 'function' ? vineSpot(this.q) : null; if (vs) this.vineV = new VineView(sc, vs, /[?&]lowfx=1/.test(location.search)); this.dropsV = new DropsView(sc); } this.stuckA = new StuckArrows(sc); this.tracksV = new BeastTracks(sc); if (typeof HunterPrints === 'function') this.printsV = new HunterPrints(sc, d.biome); if (typeof GrassBend === 'function') { const tf = GrassBend.find(ar.group); if (tf) this.grassV = new GrassBend(tf); } if (!practice && typeof BirdFlocks === 'function') this.birdsV = new BirdFlocks(sc, d.biome, birdSpots(this.q), /[?&]lowfx=1/.test(location.search));
    // Rolling boulder near the edge (solo only): lean on it and it rolls through the middle (sim rolls it).
    if (!practice && !this.sim.network) { const bs = boulderSpot(this.q); if (bs) this.boulder = new BoulderView(sc, d.biome, bs, /[?&]lowfx=1/.test(location.search)); }
    // Minimap in the HUD: the whole ground turned to the camera (presentation only).
    if (!practice && ui?.el?.map) this.miniMap = new MiniMap(ui.el.map);
    // First three hunts: a one-line hint that the glowing spots can be picked.
    if (!practice) { let n = 0; try { n = +localStorage.getItem('bh_gat_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_gat_hint', String(n + 1)); } catch {} this.gatHintT = setTimeout(() => { if (!this.over) this.ui?.toast('gat_hint', 'good'); }, 6000); } }
    // The exercise is a visibly separate projection ring, never a story encounter.
    if(practice){const practiceArena=new THREE.Mesh(new THREE.RingGeometry(7.8,8,64),new THREE.MeshBasicMaterial({color:0x63dcff,side:THREE.DoubleSide}));practiceArena.rotation.x=-PI/2;practiceArena.position.y=.04;sc.add(practiceArena);}
    sc.background = new THREE.Color(practice ? 0x122539 : ar.B.sky); sc.fog = new THREE.Fog(ar.B.sky, ar.B.fog[0], ar.B.fog[1]);
    const hemi = this.hemi = new THREE.HemisphereLight(ar.B.amb[0], ar.B.amb[1], 1.2); sc.add(hemi);
    const sun = this.sun = new THREE.DirectionalLight(ar.B.sun, 1.9); sc.add(sun); sc.add(sun.target);
    if (renderer.shadowMap.enabled) {
      sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const c = sun.shadow.camera;
      c.left = c.bottom = -28; c.right = c.top = 28; c.near = 1; c.far = 100; sun.shadow.bias = -.002;
    }
    this.cam = new THREE.PerspectiveCamera(58, 1, .2, 420);
    this.H = buildHunter(this.wt, weaponLook(save, this.wt), save.armor, wornDye(save), wornTrophy(save)); sc.add(this.H.root);
    this.G = practice ? buildMonsterActor('practice',3.7) : buildMonster(quest.mon, sizeRules(this.sim.q.size).size); sc.add(this.G.root); this.petView = new PetView(sc);
    if (!practice && quest.elite) this.eliteAura = eliteAura(sc);
    // Mutant's ice coat (sim COAT): ice plates that shrink as the coat is chipped away.
    if (!practice && this.def.atks?.icecoat) this.coatView = new CoatView(sc);
    this.finishView = new FinishView(sc);
    if (!practice && !this.sim.network) this.trapView = new TrapView(sc);
    if (!practice && !this.sim.network) this.flashView = new FlashView(sc);
    if (d.biome === 'volcano') { const rim = new THREE.DirectionalLight(0x9ddcff, 2.4); rim.position.set(-12, 9, -8); sc.add(rim); }
    if (d.biome === 'crystal') { const rim = new THREE.DirectionalLight(0xc4a8ff, 2.2); rim.position.set(10, 8, -12); sc.add(rim); }
    const RIM = quest.mon === 'boxer' ? [0x80e5ff,1.31] : quest.mon === 'snail' ? [0xffb85c,1.32] : quest.mon === 'medusa' ? [0x6efbff,1.2] : quest.mon === 'rhino' ? [0x9ceaff, 1.78] : quest.mon === 'glider' ? [0xb4f9ff, 1.24] : quest.mon === 'basin' ? [0xffedcb, 1.97] : quest.mon === 'frill' ? [0xffdc95, 1.06] : quest.mon === 'eel' ? [0xffc372, 1.12] : quest.mon === 'yak' ? [0xffcd8f, 1.01] : quest.mon === 'darter' ? [0xffdc92, 1.12] : quest.mon === 'looper' ? [0xffd7a3, 1.24] : quest.mon === 'pelican' ? [0x92ecff, 1.12] : quest.mon === 'lacquer' ? [0xb0efff, 1.68] : quest.mon === 'dancer' ? [0x85caff, 1.26] : quest.mon === 'camel' ? [0x99eaff, 1.13] : quest.mon === 'chameleon' ? [0xffdfa7, 1.27] : quest.mon === 'quill' ? [0xffc36c, 1.59] : quest.mon === 'newt' ? [0x75daff, 1.93] : quest.mon === 'weevil' ? [0xffc65c, 1.37] : quest.mon === 'shrimp' ? [0xffc38d, 1.44] : quest.mon === 'penguin' ? [0xbfeaff, 2.14] : quest.mon === 'fennec' ? [0x82dafa, 1.32] : quest.mon === 'loom' ? [0xffc692, 1.59] : quest.mon === 'slag' ? [0xa8d4ff, 1.77] : quest.mon === 'veil' ? [0xffddb1, 1.39] : quest.mon === 'mole' ? [0xffc38e, 1.55] : quest.mon === 'goby' ? [0xffdfa2, 1.44] : quest.mon === 'eater' ? [0xffbd77, 1.62] : quest.mon === 'owl' ? [0x9eefff, 1.52] : quest.mon === 'cobra' ? [0x95ffed, 1.98] : quest.mon === 'shark' ? [0x88deff, 2.1] : quest.mon === 'mandrill' ? [0xdffff2, 2.34] : { swamp: [0xa6ff7a, 1.4], cliff: [0xffe0b0, 1.2], dune: [0xffc890, 1.2], shore: [0xb0f0ff, 1.4], abyss: [0x8fd0ff, 2.4] }[d.biome];
    if (RIM) { const rim = new THREE.DirectionalLight(RIM[0], RIM[1]); rim.position.set(-10, 8, -12); sc.add(rim); }
    // Per-hunt weather and time of day (view only). The pick hashes the quest id and the
    // rolled size, so co-op partners, who share the plan's size, get the same sky.
    if (!practice) {
      const force = /[?&]debug=1/.test(location.search) ? /[?&]wx=(\w+)/.exec(location.search)?.[1] : null;
      const wx = pickWeather(d.biome, quest.id, this.sim.q.size, force);
      this.coldAir = typeof coldAir === 'function' && coldAir(d.biome, wx);
      this.weather = applyWeather(sc, { sun, hemi }, ar.B, wx, { ground: ar.ground, reduced: this.reducedMotion, low: /[?&]lowfx=1/.test(location.search), thunder: () => { if (this.weather) sfx('thunder'); } });
    }
    this.contactShadows = new ContactShadows(sc,renderer.shadowMap.enabled);
    this.contactShadows.attach(this.G,this.m,this.def);
    this.hp0 = { headRx: 0, headZ: 0, jaw: 0, bodyY: 0, bodyRx: 0, bodyRz: 0, tailCurl: 0, tailLift: 0 };
    this.mp = Object.assign({}, this.hp0);
    this.cy = 0; this.cp = quest.mon==='boxer'?.77:quest.mon==='snail'?.79:quest.mon==='medusa'?.77:quest.mon==='rhino'?.84:quest.mon==='glider'?.795:quest.mon==='basin'?.81:quest.mon==='frill'?.76:quest.mon==='eel'?.73:quest.mon==='yak'?.69:quest.mon==='darter'?.78:quest.mon==='looper'?.75:quest.mon==='pelican'?.68:quest.mon==='lacquer'?.71:quest.mon==='dancer'?.69:quest.mon==='camel'?.58:quest.mon==='chameleon'?.56:quest.mon==='sepia'?.61:quest.mon==='quill'?.54:quest.mon==='newt'?.51:.32; this.cd = input.isTouch ? 11 : 9.5; this.ct = new THREE.Vector3(0, 1.7, -30); this.shake = 0;
    this.paused = false; this.buildFx();
    const hudRoot = this.ui.el?.hp?.closest?.('#hud');
    if (hudRoot && typeof CombatFeel === 'function') this.feel = new CombatFeel(hudRoot,this.ui.el,this.reducedMotion);
    this.syncModels(0); this.contactShadows.update(); this.updCam(0, true); this.updHud();
    ui.setMon(quest.mon, quest.elite ? 'elite' : quest.hr, practice ? null : this.sim.q.size); ui.setWeather?.(practice ? null : d.biome, this.weather?.id, quest.mon);
  }

  buildFx() {
    const sc = this.scene, flat = (g) => { g.rotateX(-PI / 2); return g; };
    const tm = () => new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const mk = (g) => { const m = new THREE.Mesh(g, tm()); m.visible = false; m.position.y = .06; m.renderOrder = 2; sc.add(m); return m; };
    const rect = new THREE.PlaneGeometry(1, 1); rect.rotateX(-PI / 2); rect.translate(0, 0, .5);
    this.tele = {
      circle: mk(flat(new THREE.CircleGeometry(1, 40))), rect: mk(rect),
      cone: mk(flat(new THREE.CircleGeometry(1, 20, -PI / 2 - .75, 1.5))), breath: mk(flat(new THREE.CircleGeometry(1, 20, -PI / 2 - .5, 1.0))),
    };
    if(this.q?.mon==='ray'){
      const circle=flat(new THREE.CircleGeometry(1,36)),ring=flat(new THREE.RingGeometry(.91,1,36));
      this.rayField={marks:Array.from({length:5},()=>mk(circle)),ring:mk(ring),ribbon:mk(rect)};
    }
    if(this.q?.mon==='atlas'){
      const circle=flat(new THREE.CircleGeometry(1,36));
      const channel=flat(new THREE.CircleGeometry(TIDE_RADIUS,20,-PI/2-CHANNEL,2*CHANNEL));
      this.atlasField={channels:[mk(channel),mk(channel)],rails:[mk(rect),mk(rect),mk(rect),mk(rect)],
        marks:[mk(circle),mk(circle),mk(circle),mk(circle)]};
    }
    if(this.q?.mon==='crane'){
      const circle=flat(new THREE.CircleGeometry(1,36));
      this.craneField={lane:mk(rect),rails:[mk(rect),mk(rect)],marks:[mk(circle),mk(circle),mk(circle),mk(circle)]};
    }
    if(this.q?.mon==='moth'){
      const circle=flat(new THREE.CircleGeometry(1,32));
      const edge=flat(new THREE.RingGeometry(.946,1,56));
      this.moonField={
        shadow:mk(flat(new THREE.RingGeometry(.4,1,80))),
        eye:mk(edge),next:mk(edge),marks:Array.from({length:13},()=>mk(circle))
      };
    }
    if(this.q?.mon==='golem'){
      const disk=flat(new THREE.CircleGeometry(1,28));
      const ring=flat(new THREE.RingGeometry(.95,1,48));
      const arrow=flat(new THREE.CircleGeometry(.73,3, -PI/2));
      this.prismField={
        marks:[mk(disk),mk(disk)],
        gates:Array.from({length:CAGE.max},()=>({rim:mk(ring),line:mk(rect),tip:mk(arrow)})),
        fists:[-1,1].map(()=>({lane:mk(rect),curve:Array.from({length:10},()=>mk(rect))})),
        eye:mk(ring),direction:mk(arrow),dots:Array.from({length:ORBIT.n2},()=>mk(disk)),
        arcs:[false,true].map(chipped=>{
          const d=chipped?BAR.short:BAR.reach,r=chipped?BAR.chipped:BAR.radius;
          return [-1,1].map(()=>mk(flat(new THREE.RingGeometry(d-r,d+r,28,1,0,BAR.angle))));
        })
      };
    }
    if(this.q?.mon==='hydra'){
      const sector=flat(new THREE.RingGeometry(FAN.inner,FAN.len,24,1,-PI/2-FAN.half,FAN.half*2));
      const arrow=flat(new THREE.CircleGeometry(.47,3));
      this.magmaJets=Array.from({length:3},()=>({fan:mk(sector),tip:mk(arrow)}));
      this.magmaRing=mk(flat(new THREE.RingGeometry(FAN.inner-.12,FAN.inner,48)));
      this.magmaLane=mk(rect);
      this.magmaMark=mk(flat(new THREE.CircleGeometry(1,32)));
    }
    if(this.q?.mon==='mammoth'){
      // Cut the safe pockets out of the red floor itself. Both rings
      // stay legible without relying on colour or moving snow.
      const field=new THREE.Shape();
      field.absarc(0,0,BLIZZARD.burst,0,2*PI,false);
      for(const side of [-1,1]){
        const hole=new THREE.Path();
        hole.absarc(side*BLIZZARD.lee,0,BLIZZARD.shelter,0,2*PI,true);
        field.holes.push(hole);
      }
      this.tuskField=mk(flat(new THREE.ShapeGeometry(field,24)));
      this.tuskHoles=[-1,1].map(()=>mk(flat(new THREE.RingGeometry(.92,1,32))));
      this.tuskLane=mk(rect);
      const disk=flat(new THREE.CircleGeometry(1,30));
      this.tuskMarks=Array.from({length:5},()=>mk(disk));
    }
    if(this.q?.mon==='pangolin'){
      this.stormLanes=Array.from({length:6},()=>mk(rect));
      const disk=flat(new THREE.CircleGeometry(1,28)),rim=flat(new THREE.RingGeometry(.93,1,28));
      this.stormMarks=Array.from({length:7},()=>({disk:mk(disk),rim:mk(rim)}));
    }
    if(this.q?.mon==='toad'){
      this.mireLane=mk(rect);
      this.mireMarks=Array.from({length:4},()=>({
        disk:mk(flat(new THREE.CircleGeometry(1,32))),
        rim:mk(flat(new THREE.RingGeometry(.92,1,32)))
      }));
      this.mirePad=mk(new THREE.SphereGeometry(1,12,8));
      this.mirePad.material.color.setHex(0xf4867a);
      this.mirePad.material.opacity=1;
    }
    if(this.q?.mon==='lantern'){
      // Prebuild the two non-overlapping sweeps. Their unlit centre is
      // safe: unlike a cone these rings never cover the fish's belly.
      const sector=(a,n)=>mk(flat(new THREE.RingGeometry(LIGHT_INNER*this.def.scale,LIGHT_OUTER,n,1,-PI/2-a,2*a)));
      this.lightFans=Array.from({length:2},()=>({field:sector(LIGHT_ARC+LIGHT_HALF,48),line:sector(LIGHT_HALF,6)}));
      this.lightMarks=Array.from({length:6},()=>{
        const shard=mk(new THREE.OctahedronGeometry(.23));
        shard.material.color.setHex(0xffefae);shard.material.opacity=.92;
        shard.scale.y=2.8;
        return {disk:mk(flat(new THREE.CircleGeometry(1,36))),
          rim:mk(flat(new THREE.RingGeometry(.944,1,40))),shard};
      });
      this.lightLane=mk(rect);
      this.lightRing=mk(flat(new THREE.RingGeometry(PULSE_INNER/PULSE_OUTER,1,64)));
      this.lightRim=mk(flat(new THREE.RingGeometry(.953,1,48)));
    }
    if(this.q?.mon==='crab'){
      this.crabMarks=Array.from({length:3},()=>{
        const ball=mk(new THREE.IcosahedronGeometry(.24));
        ball.material.color.setHex(0x6fffe7);ball.material.opacity=1;
        return {disk:mk(flat(new THREE.CircleGeometry(1,32))),
          rim:mk(flat(new THREE.RingGeometry(.948,1,36))),ball};
      });
      this.crabLanes=Array.from({length:2},()=>mk(rect));
    }
    if(this.q?.mon==='wyrm'){
      // Five successive crests, or the dive point and a hollow aftershock.
      this.duneMarks=Array.from({length:5},()=>({
        disk:mk(flat(new THREE.CircleGeometry(1,36))),
        rim:mk(flat(new THREE.RingGeometry(.947,1,40)))
      }));
      this.duneWave=mk(flat(new THREE.RingGeometry(1/1.86,1,56)));
      this.duneLanes=Array.from({length:3},()=>mk(rect));
    }
    if(this.q?.mon==='scorp'){
      this.sandMarks=Array.from({length:2},()=>({
        disk:mk(flat(new THREE.CircleGeometry(1,32))),
        rim:mk(flat(new THREE.RingGeometry(.953,1,40))),
        pull:mk(flat(new THREE.RingGeometry(.98,1,40)))
      }));
      this.barbLane=mk(rect);
    }
    if(this.q?.mon==='gale'){
      this.windLanes=Array.from({length:3},()=>{
        const band=mk(rect),edge=mk(rect);
        edge.material.color.setHex(0xfff8bd);
        edge.renderOrder=3;
        return {band,edge};
      });
    }
    if(this.q?.mon==='weaver'){
      // The warm fill is the full collision strip. A narrow white filament
      // tightens along each strip, including the two diagonal branches.
      this.silkThreads=Array.from({length:3},()=>{
        const band=mk(rect),thread=mk(rect);
        band.material.color.setHex(0xff4928);
        thread.material.color.setHex(0xfffee6);
        thread.position.y=.084;thread.renderOrder=3;
        return {band,thread};
      });
    }
    if(this.q?.mon==='warrok'){
      // The second stroke stays amber until the first cut lands.
      this.crossBar=mk(rect);
      this.crossBar.material.color.setHex(0xffbf44);
      this.crossBar.material.opacity=.24;
      this.crossBar.position.y=.074;
    }
    if(this.q?.mon==='ember'){
      // Static outlines show where the seeds will land; only the next
      // impact receives a solid fill. Reuse the two meshes all hunt.
      const rim=flat(new THREE.RingGeometry(.87,1,32));
      this.seedRims=[mk(rim),mk(rim)];
      for(const ring of this.seedRims){
        ring.material.color.setHex(0xffba4a);
        ring.material.opacity=.74;
      }
    }
    if(this.q?.mon==='frost')this.tele.halo=mk(flat(new THREE.RingGeometry(1/HALO_RATIO,1,64)));
    if(this.q?.mon==='legacy_ember')this.tele.emberRight=mk(rect);
    if(this.q?.mon==='reaper'){
      // A single draw for all the future spike footprints. Never blanket the gaps.
      const rings=new THREE.InstancedMesh(flat(new THREE.RingGeometry(.84,1,24)),tm(),REAP.lines2*REAP.spikes);
      rings.material.color.setHex(0xff704b);
      rings.frustumCulled=false;rings.visible=false;rings.renderOrder=2;
      sc.add(rings);
      this.reapFx={rings,mat:new THREE.Matrix4()};
    }
    this.voiceRings=[0,1].map(()=>{
      const o=new THREE.Mesh(new THREE.RingGeometry(.936,1,40),new THREE.MeshBasicMaterial({
        color:PCOL[this.def.fx]||0xffeac3, transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide
      }));
      o.visible=false;sc.add(o);return o;
    });
    this.pm = {}; for (const k in PCOL) this.pm[k] = new THREE.MeshBasicMaterial({ color: PCOL[k] });
    if(this.q?.mon==='legacy_ember'){
      this.pm.obsidian=new THREE.MeshBasicMaterial({color:0x431f36});
      this.pm.cinderScale=new THREE.MeshBasicMaterial({color:0xe44415});
    }
    if(this.q?.mon==='bramble'){
      this.pm.loam=new THREE.MeshBasicMaterial({color:0x95502c});
      this.pm.ivory=new THREE.MeshBasicMaterial({color:0xffe2a0});
      this.pm.bristle=new THREE.MeshBasicMaterial({color:0x53252a});
    }
    const pg = new THREE.OctahedronGeometry(.2, 0); this.parts = []; this.debris = [];
    for (let i = 0; i < 170; i++) { const m = new THREE.Mesh(pg, this.pm.spark); m.visible = false; sc.add(m); this.parts.push({ m, life: 0, max: 1, vx: 0, vy: 0, vz: 0, g: 0 }); }
    this.pi = 0; this.gsImpacts = new GSImpacts(sc, /[?&]lowfx=1/.test(location.search));
    const sg = new THREE.SphereGeometry(1, 8, 6); this.projPool = [];
    for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0xffffff })); m.visible = false; sc.add(m); this.projPool.push(m); }
    const ag = new THREE.BoxGeometry(.07, .07, 1.2); this.arrowPool = [];
    // Each arrow carries an additive streak behind it, brighter and longer
    // for charged shots and gold for counter shots (view only).
    const sg2 = new THREE.CylinderGeometry(.06, .015, 1, 6, 1, true); sg2.rotateX(Math.PI / 2); sg2.translate(0, 0, -.5);
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(ag, new THREE.MeshBasicMaterial({ color: 0xfff3c4 })), glow = new THREE.Mesh(sg2, new THREE.MeshBasicMaterial({ color: 0xffe39a, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.name = 'arrow-streak'; m.add(glow); m.visible = false; sc.add(m); this.arrowPool.push(m);
    }
    this.slashes = new SlashMarks(sc); this.rings = new ShockRings(sc); ensureFxStyle(); this.elemFx = new ElemFx(sc, this);
    // Zones of the later monsters: ground discs, expanding rings and falling globs.
    const zm = () => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const disc = flat(new THREE.CircleGeometry(1, 40)), ring = flat(new THREE.RingGeometry(.86, 1, 64)), edge = flat(new THREE.RingGeometry(.93, 1, 48));
    this.zonePool = [];
    if(this.sim.q.mon==='boxer'){
      const group=new THREE.Group();group.visible=false;sc.add(group);
      const marker=(geo,order)=>{
        const mesh=new THREE.Mesh(flat(geo),zm());mesh.renderOrder=order;mesh.position.y=.012*order;group.add(mesh);return mesh;
      };
      const ice=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),zm(),14);
      ice.frustumCulled=false;ice.renderOrder=6;group.add(ice);
      // Only the echo breaks the ice from within. Batch the branching cuts
      // into one mesh; the outer rim remains the sole damage boundary.
      const cracks=[];
      const cut=(a,b,w)=>{
        const t=Math.atan2(b[1]-a[1],b[0]-a[0]),x=w*Math.sin(t),y=-w*Math.cos(t);
        cracks.push(a[0]-x,a[1]-y,0,a[0]+x,a[1]+y,0,b[0]+x*.55,b[1]+y*.55,0,
                    a[0]-x,a[1]-y,0,b[0]+x*.55,b[1]+y*.55,0,b[0]-x*.55,b[1]-y*.55,0);
      };
      const polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
      for(let i=0;i<7;i++){
        const a=i*2*PI/7;
        const bend=polar(a+.24,.38),knee=polar(a-.03,.57);
        cut([0,0],bend,.044);cut(bend,knee,.038);
        cut(knee,polar(a+.11,.89),.026);cut(knee,polar(a-.29,.78),.021);
      }
      const shards=new THREE.BufferGeometry();
      shards.setAttribute('position',new THREE.Float32BufferAttribute(cracks,3));
      this.boundFX={group,ice,fissure:marker(shards,5),gem:new THREE.Object3D(),bed:marker(new THREE.CircleGeometry(1,64),3),
        rim:marker(new THREE.RingGeometry(.928,1,64),4),clock:marker(new THREE.RingGeometry(.88,1,64),5)};
    }
    if(this.sim.q.mon==='snail'){
      const group=new THREE.Group(),quad=flat(new THREE.PlaneGeometry(1,1));
      group.visible=false;sc.add(group);
      const bars=Array.from({length:4},(_,i)=>{
        const g=new THREE.Group();group.add(g);g.rotation.y=i*PI/2;
        const plane=order=>{const o=new THREE.Mesh(quad,zm());g.add(o);o.renderOrder=order;return o};
        const beam=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,8),zm());
        beam.rotation.x=PI/2;beam.renderOrder=7;g.add(beam);
        const sparks=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),zm(),12);
        sparks.frustumCulled=false;sparks.renderOrder=6;g.add(sparks);
        return {g,bed:plane(3),left:plane(4),right:plane(4),core:plane(5),beam,sparks};
      });
      this.orbitFX={group,bars,gem:new THREE.Object3D()};
    }
    if(this.sim.q.mon==='medusa'){
      const group=new THREE.Group();group.visible=false;sc.add(group);
      const ring=(width,order)=>{
        const o=new THREE.Mesh(flat(new THREE.RingGeometry(width,1,80)),zm());
        o.renderOrder=order;o.position.y=.006*order;group.add(o);return o;
      };
      // Keep four tiny static annuli; no per-frame geometry allocations.
      // Discharge paths lie entirely on the damaging annulus.
      const spokes=/[?&]lowfx=1/.test(location.search)?8:16;
      const points=new THREE.BufferAttribute(new Float32Array(spokes*8*6),3);
      points.setUsage(THREE.DynamicDrawUsage);
      const paths=new THREE.BufferGeometry();
      paths.setAttribute('position',points);
      const arcs=new THREE.LineSegments(paths,new THREE.LineBasicMaterial({
        color:0xc6fdff,transparent:true,opacity:.94,depthWrite:false}));
      arcs.renderOrder=7;arcs.frustumCulled=false;group.add(arcs);
      this.jellyFX={group,arcs,points,spokes,beds:[6.8,4.15].flatMap(r=>[ring(r/12.9,3),ring(r/8.7,3)]),
        inside:ring(.965,5),outside:ring(.984,5),clock:ring(.973,6)};
    }
    if(this.sim.q.mon==='rhino'){
      const group=new THREE.Group();
      group.visible=false;sc.add(group);
      const rect=flat(new THREE.PlaneGeometry(1,1)),ore=new THREE.DodecahedronGeometry(.79);
      // A two-tone lode through the facets stays legible even with low FX.
      const shade=[],pos=ore.attributes.position;
      for(let i=0;i<pos.count;i+=3){
        const k=.49+.34*pos.getY(i)+.23*pos.getX(i+1);
        for(let j=i;j<i+3;j++){
          const v=Math.abs(pos.getZ(j)-pos.getY(j)*.55)<.21?1.65:Math.max(.11,k);
          shade.push(v,v,v);
        }
      }
      ore.setAttribute('color',new THREE.Float32BufferAttribute(shade,3));
      const arrow=new THREE.BufferGeometry();
      arrow.setAttribute('position',new THREE.Float32BufferAttribute([
        -1,0,-.83, 0,0,.27, 0,0,.92, -1,0,-.83, 0,0,.92, -1,0,-.18,
         1,0,-.83, 0,0,.27, 0,0,.92,  1,0,-.83, 0,0,.92,  1,0,-.18
      ],3));
      const add=(geometry,color,order)=>{
        const o=new THREE.Mesh(geometry,zm());
        o.material.color.setHex(color);o.renderOrder=order;o.position.y=.011*order;
        group.add(o);return o;
      };
      const lanes=Array.from({length:3},()=>({
        bed:add(rect,0xec2245,1),pulse:add(arrow,0xffeac1,2),
        spot:add(disc,0xea1132,3),lip:add(edge,0xffed99,4),stone:add(ore,0x67efff,5)
      }));
      for(const l of lanes)l.stone.material.vertexColors=true;
      this.oreFX={group,lanes};
    }
    if(this.sim.q.mon==='glider'){
      const group=new THREE.Group();
      group.visible=false;sc.add(group);
      const rect=flat(new THREE.PlaneGeometry(1,1));
      const add=(geometry,color,order)=>{
        const o=new THREE.Mesh(geometry,zm());
        o.material.color.setHex(color);o.renderOrder=order;o.position.y=.009*order;
        group.add(o);return o;
      };
      const lanes=[-1,1].map(sign=>({sign,bed:add(rect,0xe41641,1),
        lip:add(rect,0xffd771,3),slice:add(rect,0xff5332,2),wind:add(new THREE.PlaneGeometry(1,1),0x22ffdd,4)}));
      this.glideFX={group,lanes,pad:add(disc,0xf72538,2),rim:add(edge,0xffc639,3),timer:add(ring,0xffefbf,4)};
    }
    if(this.sim.q.mon==='basin'){
      const group=new THREE.Group(),banks=[];
      group.visible=false;sc.add(group);
      // Shared samples on the two edges; update the existing buffer in place.
      const strip=(color,order)=>{
        const o=new THREE.Mesh(new THREE.PlaneGeometry(2,1,32,1),zm());
        o.material.color.setHex(color);o.renderOrder=order;o.frustumCulled=false;
        o.position.y=.009*order;group.add(o);return o;
      };
      for(const sign of [-1,1]){
        banks.push({sign,part:sign<0?'head':'arms',bed:strip(0xff3446,1),
          front:strip(0xff7035,2),crest:strip(0xfff393,3)});
      }
      const teeth=new THREE.InstancedMesh(new THREE.ConeGeometry(.24,1,6),
        new THREE.MeshStandardMaterial({color:0x9cfff9,emissive:0x277c93,roughness:.22}),26);
      teeth.frustumCulled=false;group.add(teeth);
      this.pondFX={group,banks,teeth,pose:new THREE.Object3D()};
    }
    if(this.sim.q.mon==='frill'){
      const group=new THREE.Group(),sectors=[],rocks=[];
      group.visible=false;sc.add(group);
      const rockMat=new THREE.MeshStandardMaterial({color:0x1c1931,roughness:.62,metalness:.28});
      for(const sign of [-1,1]){
        const a=sign*(ASH.side+ASH.mid)*.5;
        for(let i=-1;i<=1;i++){
          const h=i?1.06:1.83;
          const o=new THREE.Mesh(new THREE.CylinderGeometry(.16,i?.224:.346,h,5),rockMat);
          o.position.set(3.91*Math.sin(a)+i*.26,0,3.91*Math.cos(a));
          o.rotation.set(-.22,a,-i*.19);group.add(o);
          rocks.push({o,h});
        }
      }
      // Bake both radii; a tail cut changes sector visibility, never the
      // inner boundary. Positive local Z is forward, even on rotated casts.
      const {near,edge,side,mid}=ASH;
      for(const far of [ASH.far,ASH.cut]){
        for(const [a,b,part] of [[-edge,-side,'arms'],[-side,-mid,null],[-mid,mid,'head'],[mid,side,null],[side,edge,'arms']]){
          const layer=(l,r,lo,hi,color,order)=>{
            const o=new THREE.Mesh(flat(new THREE.RingGeometry(lo,hi,20,1,l-PI/2,r-l)),zm());
            o.material.color.setHex(color);o.renderOrder=order;o.position.y=.008*order;
            group.add(o);return o;
          };
          const bed=layer(a,b,near,far,part?0xff172c:0x13535a,1);
          const rim=layer(a,b,far-.105,far,part?0xffbe56:0x77ffe0,2);
          const rays=part?[layer(a,a+.012,near,far,0xffb14b,2),layer(b-.012,b,near,far,0xffb14b,2),
            layer(a,b,near,near+.087,0xffd976,2)]:[];
          const pulse=part?layer(a,b,far-.23,far,0xffeb95,3):null;
          sectors.push({bed,rim,rays,pulse,part,far});
        }
      }
      // A few streaks rise from the hot ground. Confine them to the
      // damaging bands, including after a mid-cast break.
      const sparks=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),zm(),36);
      sparks.material.color.setHex(0xffed8c);sparks.material.opacity=.87;
      sparks.renderOrder=4;sparks.frustumCulled=false;group.add(sparks);
      this.ashFX={group,rocks,sectors,sparks,pose:new THREE.Object3D()};
    }
    if(this.sim.q.mon==='eel'){
      const group=new THREE.Group(),sectors=[];
      group.visible=false;sc.add(group);
      const layer=(geom,color,order)=>{
        const o=new THREE.Mesh(flat(geom),zm());
        o.material.color.setHex(color);o.renderOrder=order;
        o.position.y=.009*order;group.add(o);
        return o;
      };
      // The same normalized ellipse is used by mawField and by the hit test.
      const hole=MAW_INNER;
      for(let i=0;i<4;i++){
        const arc=(a,b)=>new THREE.RingGeometry(a,b,24,1,(i-.5)*PI/2,PI/2);
        sectors.push({bed:layer(arc(hole,1),0xff153a,1),rim:layer(arc(.979,1),0xff6948,2),
          inner:layer(arc(hole,hole+.017),0xffb470,2)});
      }
      const teeth=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,6),zm(),32);
      teeth.frustumCulled=false;teeth.renderOrder=4;group.add(teeth);
      this.mawFX={group,sectors,teeth,pose:new THREE.Object3D(),
        pool:layer(new THREE.CircleGeometry(hole,96),0xff153a,1),
        rim:layer(new THREE.RingGeometry(hole-.023,hole,96),0xff7c51,2),
        pulse:layer(new THREE.RingGeometry(hole-.032,hole,96),0xffdf92,3)};
    }
    if(this.sim.q.mon==='yak'){
      const group=new THREE.Group(),quad=flat(new THREE.PlaneGeometry(1,1));
      sc.add(group);group.visible=false;
      const layer=(color,alpha,n,geo=quad)=>{
        const mat=zm();mat.color.setHex(color);mat.opacity=alpha;
        const o=new THREE.InstancedMesh(geo,mat,n);
        o.frustumCulled=false;o.renderOrder=group.children.length+1;group.add(o);
        return o;
      };
      this.gateFX={group,bed:layer(0xf61436,.35,3),edge:layer(0xff472e,.96,12),
        crest:layer(0xffbc59,.9,3),foam:layer(0xf0faff,.71,36,new THREE.IcosahedronGeometry(1,1)),
        pose:new THREE.Object3D()};
    }
    if (this.sim.q.mon === 'darter') {
      const group=new THREE.Group();sc.add(group);group.visible=false;
      const batch=(geo,color,order,opacity)=>{
        const mat=zm();mat.color.setHex(color);mat.opacity=opacity;
        const o=new THREE.InstancedMesh(geo,mat,9);
        o.frustumCulled=false;o.renderOrder=order;group.add(o);
        return o;
      };
      this.skipFX={group,bed:batch(disc,0xff1239,1,.41),rim:batch(ring,0xff332d,2,.93),
        pulse:batch(edge,0xffeb81,3,.98),spark:batch(new THREE.OctahedronGeometry(1),0xbffff5,4,1),
        pose:new THREE.Object3D()};
    }
    if (this.sim.q.mon === 'looper') {
      const group=new THREE.Group();sc.add(group);group.visible=false;
      const batch=(n,color,order)=>{
        const mat=zm();mat.color.setHex(color);
        const geo=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);
        const o=new THREE.InstancedMesh(geo,mat,n);
        o.frustumCulled=false;o.renderOrder=order;group.add(o);
        return o;
      };
      const knots=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),
        new THREE.MeshBasicMaterial({color:0xffedb6}),40);
      knots.frustumCulled=false;group.add(knots);
      this.silkFX={group,knots,bed:batch(10,0xb00836,1),edge:batch(20,0xff4234,2),
        cord:batch(10,0xffed89,3),pose:new THREE.Object3D()};
    }
    if (this.sim.q.mon === 'pelican') {
      const group=new THREE.Group();sc.add(group);group.visible=false;
      // Fixed buffers: six sectors, each with a rim and a moving front,
      // plus the cyan lee. Coordinates in the same locked frame as hits.
      const band=(color,order)=>{
        const geo=new THREE.BufferGeometry(),mat=zm();
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(32*18),3));
        mat.color.setHex(color);
        const o=new THREE.Mesh(geo,mat);o.renderOrder=order;o.frustumCulled=false;
        group.add(o);return o;
      };
      const beds=Array.from({length:6},()=>[band(0xce0926,1),band(0xffef92,2),band(0xffbe48,2)]);
      const lee=band(0x12f9ef,2);
      // The clinker cools in place. Dark basalt facets surround seams which
      // change from incandescent orange to the same cyan as the shelter.
      const shell=new THREE.DodecahedronGeometry(1),verts=shell.attributes.position;
      for(let i=0;i<verts.count;i++){
        const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
        const j=.93+.16*Math.sin(7*x+2*y-4*z);
        verts.setXYZ(i,x*j,y*j,z*j);
      }
      shell.computeVertexNormals();
      const rock=new THREE.Mesh(shell,
        new THREE.MeshStandardMaterial({color:0x344759,emissive:0xff4209,flatShading:true,roughness:.82}));
      rock.add(new THREE.LineSegments(new THREE.EdgesGeometry(shell,16),
        new THREE.LineBasicMaterial({color:0xffdd55})));
      const embers=new THREE.InstancedMesh(new THREE.ConeGeometry(.087,1,4),
        new THREE.MeshBasicMaterial({color:0xffc652}),72);
      embers.frustumCulled=false;group.add(rock,embers);
      this.kilnFX={group,beds,lee,rock,embers,pose:new THREE.Object3D()};
    }
    if (this.sim.q.mon === 'lacquer') {
      const group=new THREE.Group(),plane=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
      sc.add(group);group.visible=false;
      const beds=Array.from({length:3},()=>{
        const o=new THREE.Mesh(plane,zm());group.add(o);o.renderOrder=1;return o;
      });
      const lines=new THREE.InstancedMesh(plane,zm(),15);
      lines.material.color.setHex(0xffea8d);lines.material.opacity=.92;
      lines.renderOrder=2;lines.frustumCulled=false;
      const splinters=new THREE.InstancedMesh(new THREE.ConeGeometry(.131,1,5),
        new THREE.MeshBasicMaterial({color:0xffad47}),72);
      splinters.frustumCulled=false;group.add(lines,splinters);
      this.viseFX={group,beds,lines,splinters,pose:new THREE.Object3D()};
    }
    if (this.sim.q.mon === 'dancer') {
      const group=new THREE.Group(), steps=64;
      sc.add(group);group.visible=false;
      const strip=(color,order)=>{
        const g=new THREE.BufferGeometry(),indices=[];
        for(let i=0;i<2*steps;i+=2)indices.push(i,i+1,i+2,i+1,i+3,i+2);
        g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6*(steps+1)),3));
        g.setIndex(indices);
        const o=new THREE.Mesh(g,zm());o.frustumCulled=false;
        o.renderOrder=order;o.material.color.setHex(color);group.add(o);return o;
      };
      const petals=[0,1,-1].map(id=>({id,bed:strip(0xc10840,1),edge:strip(0xffee99,2),lace:strip(0xff7562,3)}));
      const foam=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.123),
        new THREE.MeshBasicMaterial({color:0xffebc2}),72);
      foam.frustumCulled=false;group.add(foam);
      this.coralFX={group,steps,petals,foam,pose:new THREE.Object3D()};
    }
    if (this.sim.q.mon === 'camel') {
      const group=new THREE.Group();sc.add(group);group.visible=false;
      const strip=(color,order,alpha)=>{
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3));
        g.setIndex([0,1,2,2,1,3]);
        const o=new THREE.Mesh(g,zm());o.frustumCulled=false;
        o.renderOrder=order;o.material.color.setHex(color);o.material.opacity=alpha;
        group.add(o);return o;
      };
      const fans=[1,-1].map(sign=>({sign,bed:strip(0xba1838,1,.48),left:strip(0xffd151,2,.94),
        right:strip(0xffd151,2,.94),crest:strip(0xff4829,3,.91),lip:strip(0xfff6ae,4,.97)}));
      const dust=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.112),
        new THREE.MeshBasicMaterial({color:0xffe585}),48);
      dust.frustumCulled=false;group.add(dust);
      // The hourglass is legible before damage: amber arrowheads
      // travel with the impending current, not with camera yaw.
      const chevron=new THREE.BufferGeometry();
      chevron.setAttribute('position',new THREE.Float32BufferAttribute([
        -1,0,-.56, 0,0,.19, 1,0,-.56, .93,0,-.85, 0,0,-.13, -.93,0,-.85],3));
      chevron.setIndex([0,1,4,4,5,0,1,2,3,3,4,1]);
      const arrows=new THREE.InstancedMesh(chevron,zm(),6);
      arrows.material.color.setHex(0xffeba7);arrows.material.opacity=.87;
      arrows.renderOrder=3;arrows.frustumCulled=false;group.add(arrows);
      this.dialFX={group,fans,dust,arrows,pose:new THREE.Object3D()};
    }
    if (this.sim.q.mon === 'chameleon') {
      const group=new THREE.Group();sc.add(group);group.visible=false;
      const bar=flat(new THREE.PlaneGeometry(1,1));
      const mark=(geometry,color,order)=>{
        const o=new THREE.Mesh(geometry,zm());
        o.renderOrder=order;o.material.color.setHex(color);o.material.opacity=.94;
        group.add(o);return o;
      };
      const grains=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.112),
        new THREE.MeshBasicMaterial({color:0xffda56}),32);
      grains.frustumCulled=false;group.add(grains);
      this.nectarFX={group,grains,pose:new THREE.Object3D(),
        track:mark(bar,0xe7294a,2),left:mark(bar,0xfff8ad,3),right:mark(bar,0xfff8ad,3),
        pool:mark(disc,0xff6724,1),rim:mark(edge,0xffcc4f,3),timer:mark(ring,0xfff3bb,4)};
    }
    if (this.sim.q.mon === 'sepia') {
      const group=new THREE.Group();sc.add(group);
      // Curved, indexed strips. Only the hot ribbon gets a raised crest.
      const strip=(n,color,order)=>{
        const geo=new THREE.BufferGeometry(),ix=[];
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*6),3));
        for(let j=0;j<2*n;j+=2)ix.push(j,j+1,j+2,j+2,j+1,j+3);
        geo.setIndex(ix);
        const o=new THREE.Mesh(geo,zm());
        o.frustumCulled=false;o.renderOrder=order;o.material.color.setHex(color);o.material.opacity=.95;
        group.add(o);return o;
      };
      const spray=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),
        new THREE.MeshBasicMaterial({vertexColors:false}),36);
      spray.frustumCulled=false;group.add(spray);
      for(let i=0;i<spray.count;i++)spray.setColorAt(i,new THREE.Color([0x068fa6,0x162344,0xaefffa][i%3]));
      this.inkFX={group,spray,drop:new THREE.Object3D(),path:strip(64,0xd90044,1),left:strip(64,0xffeea4,2),right:strip(64,0xffeea4,2),
        pool:strip(24,0x17082b,3),crest:strip(16,0x2dffee,4)};
    }
    if (this.sim.q.mon === 'quill') {
      const group=new THREE.Group();sc.add(group);
      // Normalised floor strips and a single batch of banded quills per row.
      const lanes=[-1,1].map(side=>{
        const path=new THREE.Mesh(flat(new THREE.PlaneGeometry(2,2)),zm());
        path.renderOrder=1;
        const rim=new THREE.Mesh(flat(new THREE.RingGeometry(.93,1,4,1,Math.PI/4)),zm());
        rim.renderOrder=2;rim.material.color.setHex(0xfff6ad);rim.material.opacity=.96;
        const geo=new THREE.BufferGeometry(),points=[],colors=[];
        for(const [y,r,color] of [[0,.008,0xfffae2],[.39,.088,0x82ffff],[.49,.103,0x003452],
                                     [.76,.13,0x006a89],[.8,.13,0xffb035],[1,.035,0xfff2b4]]){
          const tint=new THREE.Color(color);
          for(let i=0;i<6;i++){
            points.push(r*Math.sin(i*Math.PI/3),y,r*Math.cos(i*Math.PI/3));
            colors.push(tint.r,tint.g,tint.b);
          }
        }
        const index=[];
        for(let j=0;j<30;j++){
          const k=j%6===5?j-5:j+1;index.push(j,k,k+6,j,k+6,j+6);
        }
        geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(index);
        const rain=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),30);
        rain.frustumCulled=false;
        group.add(path,rim,rain);return {side,path,rim,rain};
      });
      this.harrowFX={group,lanes,pose:new THREE.Object3D()};
    }
    if (this.sim.q.mon === 'newt') {
      const group=new THREE.Group();sc.add(group);
      // Each half uses identical local coordinates to the damage test.
      // The outer corners taper toward the source, not the camera.
      const lanes=[-1,1].map(side=>{
        const make=(count,order,tint,alpha)=>{
          const geo=new THREE.BufferGeometry();
          geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3));
          const o=new THREE.Mesh(geo,zm());
          o.renderOrder=order;o.material.color.setHex(tint);o.material.opacity=alpha;
          o.frustumCulled=false;group.add(o);return o;
        };
        return {side,path:make(6,1,0xe40034,.56),rim:make(6,2,0xfff4ad,.98),
          flare:make(432,3,0xff6109,.67),core:make(432,4,0xffeb77,.97)};
      });
      this.bellowsFX={group,lanes};
    }
    if (this.sim.q.mon === 'weevil') {
      const group=new THREE.Group();sc.add(group);
      const quad=flat(new THREE.PlaneGeometry(1,1));
      const layer=(geo,order,color,alpha)=>{
        const o=new THREE.Mesh(geo,zm());o.renderOrder=order;
        o.material.color.setHex(color);o.material.opacity=alpha;
        group.add(o);return o;
      };
      // An open spiral, so the curled edges read from the side as
      // well as from above. Veins and rim share the same vertex buffer.
      const coil=new THREE.BufferGeometry(),verts=[],colors=[];
      const point=(x,j)=>{
        const a=j*PI/10+.28*Math.abs(x);
        const r=(.263+j*.0198)*(1-.26*(2*x)**6);
        return [x,r*Math.cos(a),r*Math.sin(a)];
      };
      const color=[0x4e240e,0xcc4113,0xffce56,0x8f2412,0xe34a10,0xf48e12].map(n=>new THREE.Color(n));
      for(let i=0;i<10;i++)for(let j=0;j<25;j++){
        const x=i*.1-.5,y=x+.1;
        verts.push(...point(x,j),...point(y,j),...point(y,j+1),...point(x,j),...point(y,j+1),...point(x,j+1));
        const base=color[j===24?2:j<5?0:j<10?1:3+(j%5>2?2:1)];
        for(let k=0;k<6;k++)colors.push(...((i+j)%5===0&&k<3?color[2]:base).toArray());
      }
      // Turned-out serrations and dark folds along the loose edge.
      for(let i=0;i<10;i++){
        const x=i*.1-.5,y=x+.1;
        const tip=[x+.062,-.34-(i%3)*.14,.69+.06*Math.sin(i*2.7)];
        verts.push(...point(x,25),...point(y,25),...tip,
          ...point(x,25),...point(x,23),...tip);
        for(const j of [1,5,2,3,1,5])colors.push(...color[j].toArray());
      }
      coil.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      coil.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      const arrow=new THREE.BufferGeometry();
      arrow.setAttribute('position',new THREE.Float32BufferAttribute([
        -.61,0,-.3,0,0,.44,0,0,.11,-.61,0,-.3,0,0,.11,-.61,0,-.63,
        .61,0,-.3,0,0,.44,0,0,.11,.61,0,-.3,0,0,.11,.61,0,-.63],3));
      const lanes=[0,1].map(()=>{
        const roll=layer(coil,5,0xffffff,1);
        roll.material.vertexColors=true;roll.material.transparent=false;roll.material.depthWrite=true;
        return {roll,path:layer(quad,1,0xec0035,.6),edge:layer(quad,2,0xfff1a0,.95),
          mark:layer(quad,3,0xff360d,.98),arrow:layer(arrow,4,0xfff8c7,.98)};
      });
      this.leafFX={group,lanes};
    }
    if (this.sim.q.mon === 'shrimp') {
      const group=new THREE.Group();sc.add(group);
      const quad=flat(new THREE.PlaneGeometry(1,1));
      const layer=(geo,order,color,alpha)=>{
        const o=new THREE.Mesh(geo,zm());o.renderOrder=order;
        o.material.color.setHex(color);o.material.opacity=alpha;
        group.add(o);return o;
      };
      const arrow=new THREE.BufferGeometry();
      arrow.setAttribute('position',new THREE.Float32BufferAttribute([
        -.68,0,-.26,0,0,.39,0,0,.11, -.68,0,-.26,0,0,.11,-.68,0,-.54,
        .68,0,-.26,0,0,.39,0,0,.11, .68,0,-.26,0,0,.11,.68,0,-.54],3));
      // Build both crests in one draw. The long axis runs from -1 to 1.
      const foam=new THREE.BufferGeometry(),verts=[],colors=[];
      const crest=i=>{
        const x=i/16-1,h=.61+.23*Math.sin(i*1.04)+.14*Math.sin(3.71*i);
        return [[x,0,-.44],[x,h*.55,-.24],[x,h,.09],[x,h*.9,.36],[x,0,.23]];
      };
      const shades=[0x0874bf,0x0dd5eb,0xf3ffff,0x93fffd,0x0b79bd].map(hex=>new THREE.Color(hex));
      for(let i=0;i<32;i++){
        const a=crest(i),b=crest(i+1);
        for(let j=0;j<4;j++){
          verts.push(...a[j],...b[j],...a[j+1],...a[j+1],...b[j],...b[j+1]);
          for(const k of [j,j,j+1,j+1,j,j+1])colors.push(...shades[k].toArray());
        }
      }
      foam.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      foam.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      const surge=layer(foam,5,0xffffff,.95);
      surge.material.vertexColors=true;
      this.pistolFX={group,preview:layer(quad,1,0xffae26,.48),base:layer(quad,2,0xe90a37,.6),
        rails:[-1,1].map(()=>layer(quad,3,0xffefe1,.94)),
        arrows:[-1,1].map(()=>layer(arrow,4,0xfff7c4,.97)),
        surge,
        bubble:layer(new THREE.IcosahedronGeometry(1,1),5,0x8cfaff,.56)};
    }
    if (this.sim.q.mon === 'penguin') {
      // The pale track is the swept footprint; red travels on top of it.
      // Keep the meshes pooled, including the two angled track ends.
      // Low beveled, colour-banded floes, one draw each even on mobile.
      const ice=new THREE.BufferGeometry(),points=[],pigment=[];
      const outline=[[-.49,-.27],[-.22,-.46],[.38,-.41],[.47,-.17],[.42,.33],[.11,.46],[-.32,.42],[-.46,.25]];
      function point(i,h,r,c){
        const [x,z]=outline[i%8];
        points.push(x*r,h,z*r);pigment.push(...new THREE.Color(c).toArray());
      }
      for(let i=0;i<8;i++){
        const col=[0x0084cd,0x155b9d,0x329ed3,0x15c5e4][i%4];
        point(i,0,1,col);point(i+1,0,1,col);point(i,.74,.89,0x7dfff9);
        point(i,.74,.89,0x7dfff9);point(i+1,0,1,col);point(i+1,.74,.89,0xedffff);
        point(i,.74,.89,0xd7ffff);point(i+1,.74,.89,0x8ee9fa);point(i,1,0,0xe6ffff);
      }
      ice.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      ice.setAttribute('color',new THREE.Float32BufferAttribute(pigment,3));
      const chevron=new THREE.BufferGeometry();
      chevron.setAttribute('position',new THREE.Float32BufferAttribute([
        -.41,0,-.35,0,0,.42,0,0,.08, .41,0,-.35,0,0,.42,0,0,.08],3));
      this.iceRails=[-1,1].map(side=>{
        const group=new THREE.Group();sc.add(group);
        const layer=(geo,order,color,alpha)=>{
          const o=new THREE.Mesh(geo,zm());o.renderOrder=order;
          o.material.color.setHex(color);o.material.opacity=alpha;
          group.add(o);return o;
        };
        const path=new THREE.BufferGeometry();
        path.setAttribute('position',new THREE.BufferAttribute(new Float32Array(8*3),3));
        path.setIndex([0,1,2,0,2,3,3,2,4,3,4,7,7,4,5,7,5,6]);
        const trail=layer(path,2,0xe15a0e,.34);trail.frustumCulled=false;
        const quad=flat(new THREE.PlaneGeometry(1,1));
        const crystal=layer(ice,5,0xffffff,.95);
        crystal.material.vertexColors=true;
        return {side,group,trail,crystal,base:layer(quad,3,0xcd0035,.75),edge:layer(quad,4,0xfff5af,1),
          arrow:layer(chevron,5,0xfff9ab,.98)};
      });
    }
    if (this.sim.q.mon === 'fennec') {
      this.printFX=Array.from({length:5},()=>{
        const layer=(geo,order)=>{
          const o=new THREE.Mesh(geo,zm());
          o.renderOrder=order;o.visible=false;sc.add(o);return o;
        };
        return {base:layer(disc,3),rim:layer(edge,4),pulse:layer(ring,5),
                shard:layer(new THREE.OctahedronGeometry(1),6)};
      });
    }
    if (this.sim.q.mon === 'loom') {
      this.loomFX=Array.from({length:3},()=>{
        const plane=(color,opacity,order,segments=1)=>{
          const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,segments),zm());
          o.material.opacity=opacity;o.material.color.setHex(color);
          o.rotation.order='YXZ';o.rotation.x=-Math.PI/2;
          o.renderOrder=order;o.visible=false;sc.add(o);return o;
        };
        const wave=plane(0x94fffc,.93,6,22);
        const bead=new THREE.Mesh(new THREE.OctahedronGeometry(1),zm());
        bead.material.color.setHex(0xffe592);bead.material.opacity=.99;
        bead.renderOrder=7;bead.visible=false;sc.add(bead);
        return {strip:plane(0xed1751,.64,3),wire:plane(0xfff6ad,.99,5),
          borders:[plane(0xff7322,.99,4),plane(0xff7322,.99,4)],
          wave,bead};
      });
    }
    if (this.sim.q.mon === 'slag') {
      const layer=(geo,color,opacity,order)=>{
        const o=new THREE.Mesh(geo,zm());
        o.material.opacity=opacity;o.material.color.setHex(color);
        o.renderOrder=order;o.visible=false;sc.add(o);return o;
      };
      this.slagFX=[-1,1].map(side=>{
        const disk=layer(new THREE.CircleGeometry(1,48),0xcd1044,.66,3);
        const edge=layer(new THREE.RingGeometry(.925,1,48),0xff511a,1,4);
        const clock=layer(new THREE.RingGeometry(.91,1,48),0xffefb4,1,5);
        for(const o of [disk,edge,clock])o.rotation.x=-Math.PI/2;
        // Black clinker on a tumbling orange interior, legible against lava.
        const rock=new THREE.IcosahedronGeometry(1,1),colors=[];
        for(let face=0;face<rock.attributes.position.count/3;face++){
          const c=new THREE.Color([0xffd155,0xc63b15,0x672331,0xff8821,0xffed8a,0x3e2339,0xffac26][face*13%7]);
          colors.push(c.r,c.g,c.b,c.r*.67,c.g*.43,c.b*.53,1,.29,.012);
        }
        rock.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        const core=layer(rock,0xffffff,.93,6);
        core.material.vertexColors=true;core.material.side=THREE.FrontSide;
        const trail=layer(new THREE.PlaneGeometry(1,1),0xd41145,.43,2);
        trail.rotation.order='YXZ';trail.rotation.x=-Math.PI/2;
        const arrow=new THREE.Shape();
        arrow.moveTo(-.37,-.64);arrow.lineTo(.42,0);arrow.lineTo(-.37,.64);
        arrow.lineTo(-.09,0);arrow.closePath();
        const mark=layer(new THREE.ShapeGeometry(arrow),0xffdf79,.98,5);
        mark.rotation.order='YXZ';mark.rotation.x=-Math.PI/2;
        return {side,disk,edge,clock,core,trail,mark};
      });
    }
    if (this.sim.q.mon === 'veil') {
      // Three joined strips, with a true hole in the second telegraph.
      // Reuse the buffers for the actual hit boundary and its countdown.
      const strip=(opacity,order)=>{
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(18),3));
        geo.setIndex([0,1,3,1,4,3,1,2,4,2,5,4,2,0,5,0,3,5]);
        const o=new THREE.Mesh(geo,zm());
        o.material.opacity=opacity;o.renderOrder=order;o.frustumCulled=false;
        o.visible=false;sc.add(o);return o;
      };
      this.sunFX={fill:strip(.64,3),edge:strip(1,4),hole:strip(1,4),timer:strip(.95,5),flash:strip(.54,6)};
    }
    if (this.sim.q.mon === 'mole') {
      // Build once. The unit tile is centred on the floor in the XZ plane.
      const slab=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
      const rim=new THREE.Shape();
      rim.moveTo(-.5,-.5);rim.lineTo(.5,-.5);rim.lineTo(.5,.5);rim.lineTo(-.5,.5);rim.closePath();
      const hole=new THREE.Path();
      hole.moveTo(-.465,-.486);hole.lineTo(-.465,.486);hole.lineTo(.465,.486);hole.lineTo(.465,-.486);hole.closePath();
      rim.holes.push(hole);
      const border=new THREE.ShapeGeometry(rim).rotateX(-Math.PI/2);
      // Irregular, leaning crystal blades with dark roots and hot tips.
      const teeth=[],tint=[];
      const tri=(a,b,c,p,q,r)=>{
        teeth.push(...a,...b,...c);
        for(const v of [p,q,r])tint.push(...new THREE.Color(v).toArray());
      };
      for(let i=0;i<14;i++){
        const x=.26*Math.sin(i*4),z=(i-6.5)/15;
        const h=.43+.52*(.5+.5*Math.cos(i*7));
        const top=[x*.59,h,z-.031];
        const foot=(j,k)=>{
          const t=j*Math.PI/3;
          return [x*(1-.23*k)+.112*Math.cos(t),h*.61*k,z+.061*Math.sin(t)-.015*k];
        };
        for(let j=0;j<6;j++){
          const a=foot(j,0),b=foot(j+1,0),c=foot(j,1),d=foot(j+1,1);
          const root=0x681c53,edge=j%2?0x15bfdd:0x3978bb;
          tri(a,c,b,root,edge,root);tri(c,d,b,edge,edge,root);
          tri(c,top,d,edge,0xfffdd2,edge);
        }
      }
      const ridge=new THREE.BufferGeometry();
      ridge.setAttribute('position',new THREE.Float32BufferAttribute(teeth,3));
      ridge.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
      ridge.computeVertexNormals();
      const arrows=new THREE.BufferGeometry();
      const paths=[];
      for(const z of [-.31,0,.31])for(const side of [-1,1]){
        const x=.26*side;
        paths.push(0,0,z-.075,x,0,z+.052,0,0,z-.024,
                   0,0,z-.024,x,0,z+.052,x,0,z+.103);
      }
      arrows.setAttribute('position',new THREE.Float32BufferAttribute(paths,3));
      this.seamFX=Array.from({length:2},()=>{
        const put=(geo,opacity,order,mat=zm())=>{
          mat.opacity=opacity;
          const o=new THREE.Mesh(geo,mat);
          o.visible=false;o.renderOrder=order;sc.add(o);return o;
        };
        const ore=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0x0a1a31,flatShading:true,side:THREE.DoubleSide});
        return {tile:put(slab,.61,3),rim:put(border,1,4),timer:put(slab,.97,5),ahead:put(slab,.53,3),arrows:put(arrows,.93,4),picks:put(ridge,1,6,ore)};
      });
    }
    if (this.sim.q.mon === 'goby') {
      const lane=this.skipLane=new THREE.Mesh(new THREE.PlaneGeometry(1,1),zm());
      lane.visible=false;lane.material.opacity=.28;lane.material.color.setHex(0xd31542);
      lane.renderOrder=2;sc.add(lane);
      this.roeFX=Array.from({length:3},()=>{
        const layer=(geo,opacity,order)=>{
          const mat=zm();mat.opacity=opacity;
          const o=new THREE.Mesh(geo,mat);
          o.visible=false;o.renderOrder=order;sc.add(o);return o;
        };
        const disk=layer(new THREE.CircleGeometry(1,56),.56,3);
        const rim=layer(new THREE.RingGeometry(.94,1,56),1,4);
        const clock=layer(new THREE.RingGeometry(.93,1,56),.96,5);
        for(const o of [disk,rim,clock])o.rotation.x=-Math.PI/2;
        // A bright meniscus and a small catchlight survive both low FX
        // and backlighting, without an opaque ball obscuring the hunter.
        const bubble=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.ShaderMaterial({
          transparent:true,depthWrite:false,
          vertexShader:`
            varying vec3 vNormal;
            varying vec3 vEye;
            void main(){
              vec4 pos=modelViewMatrix*vec4(position,1.);
              vNormal=normalMatrix*normal;
              vEye=-pos.xyz;
              gl_Position=projectionMatrix*pos;
            }`,
          fragmentShader:`
            varying vec3 vNormal;
            varying vec3 vEye;
            void main(){
              vec3 n=normalize(vNormal);
              float rim=pow(1.-clamp(dot(n,normalize(vEye)),0.,1.),2.);
              float shine=smoothstep(.93,.99,dot(n,normalize(vec3(-.42,.61,.68))));
              vec3 tint=mix(vec3(.025,.64,.98),vec3(.82,1.,.98),min(1.,2.2*rim+shine));
              gl_FragColor=vec4(tint,min(1.,.19+1.6*rim+shine));
            }`
        }));
        bubble.visible=false;bubble.renderOrder=6;sc.add(bubble);
        return {disk,rim,clock,bubble};
      });
    }
    if (this.sim.q.mon === 'eater') {
      // A dashed arc points away from the wound paw. The mint inner
      // edge stays clear; only the solid ribbon is dangerous.
      this.resinArc=[0xffb12d,0x79ffe0].map(color=>{
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(36*18),3));
        const mat=zm();mat.color.setHex(color);mat.opacity=.83;
        const o=new THREE.Mesh(geo,mat);
        o.frustumCulled=false;o.visible=false;o.renderOrder=2;sc.add(o);return o;
      });
      // Fill, fixed outline and tightening sap strands share the sim rows.
      this.filament=[.53,1,.95].map((opacity,j)=>{
        const geo=new THREE.BufferGeometry(),idx=[];
        for(let a=0;a<4*56;a+=4)idx.push(a,a+1,a+2,a+2,a+1,a+3);
        geo.setIndex(idx);
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(56*12),3));
        const mat=zm();mat.opacity=opacity;
        const o=new THREE.Mesh(geo,mat);
        o.visible=false;o.frustumCulled=false;o.renderOrder=3+j;sc.add(o);return o;
      });
    }
    if (this.sim.q.mon === 'owl') {
      // Hazard fill, blue wing shadow, perimeter, moving indicators.
      this.cornice=[.49,.55,.98,.93].map((opacity,j)=>{
        const geo=new THREE.BufferGeometry(),idx=[];
        for(let a=0;a<4*64;a+=4)idx.push(a,a+1,a+2,a+2,a+1,a+3);
        geo.setIndex(idx);
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(64*12),3));
        const mat=zm();mat.opacity=opacity;
        const o=new THREE.Mesh(geo,mat);
        o.visible=false;o.frustumCulled=false;o.renderOrder=3+j;sc.add(o);return o;
      });
    }
    if (this.sim.q.mon === 'cobra') {
      // Two sectors at most. Keep a shared index layout for the ground,
      // its outline and the countdown sweeping from the base to the rim.
      this.sunFans=[0,1,2].map(j=>{
        const geo=new THREE.BufferGeometry(),idx=[];
        for(let i=0;i<2*(24+2);i++){
          const a=i*4;idx.push(a,a+1,a+2,a+2,a+1,a+3);
        }
        geo.setIndex(idx);
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(idx.length*2),3));
        const mat=zm();mat.opacity=[.48,.98,.89][j];
        const o=new THREE.Mesh(geo,mat);
        o.visible=false;o.frustumCulled=false;o.renderOrder=3+j;sc.add(o);return o;
      });
    }
    if (this.sim.q.mon === 'shark') {
      // Floor, bright border and travelling ribs. All three buffers are
      // local to the cast and reused even when the walls close in.
      this.anvil=[0,1,2].map(j=>{
        const geo=new THREE.BufferGeometry(),idx=[];
        for(let i=0;i<3*[1,4,28][j];i++){
          const a=i*4;idx.push(a,a+1,a+2,a+2,a+1,a+3);
        }
        geo.setIndex(idx);
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(idx.length*2),3));
        const mat=zm();mat.opacity=[.48,.98,.89][j];
        const o=new THREE.Mesh(geo,mat);
        o.visible=false;o.frustumCulled=false;o.renderOrder=3+j;sc.add(o);return o;
      });
    }
    if (this.sim.q.mon === 'mandrill') {
      // Three batched strips: floor, both lips, and a rising fluted ridge.
      this.drums=[0,1,2].map(j=>{
        const geo=new THREE.BufferGeometry(),idx=[];
        for(let i=0;i<(j===1?6:3);i++)for(let k=0;k<64;k++){
          const a=i*130+2*k;
          idx.push(a,a+1,a+2,a+2,a+1,a+3);
        }
        geo.setIndex(idx);
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array((j===1?780:390)*3),3));
        const mat=zm();mat.opacity=[.5,.96,.83][j];
        const o=new THREE.Mesh(geo,mat);
        o.visible=false;o.frustumCulled=false;o.renderOrder=3+j;sc.add(o);return o;
      });
    }
    if (this.sim.q.mon === 'caiman') {
      // Twelve channels at most. A pair of batched strips: rounded ground
      // footprints and a zigzag filament that lifts as each branch fires.
      this.channels=[0,1].map(j=>{
        const geo=new THREE.BufferGeometry(),idx=[];
        for(let i=0;i<12;i++)for(let k=0;k<14;k++){
          const a=i*30+2*k;
          idx.push(a,a+1,a+2,a+2,a+1,a+3);
        }
        geo.setIndex(idx);
        for(const key of ['position','color'])geo.setAttribute(key,new THREE.BufferAttribute(new Float32Array(360*3),3));
        const mat=zm();mat.vertexColors=true;mat.opacity=j?.98:.54;
        const o=new THREE.Mesh(geo,mat);
        o.visible=false;o.frustumCulled=false;o.renderOrder=3+j;sc.add(o);return o;
      });
      this.voltTint=new THREE.Color();
      this.voltKinks=[0,.11,-.09,.17,-.23,.31,-.41,.13,-.21,.25,-.28,.14,-.15,.1,0];
    }
    if (this.sim.q.mon === 'sickle') {
      // Six cells per beat. Batch the fill, bevel and shattered seam.
      const rim=flat(new THREE.RingGeometry(.657,.7071,4,1,PI/4));
      const cracks=new THREE.BufferGeometry(),points=[];
      // Main split with tapering branches. Keep a straight tile outline
      // so the visual edge is also the exact edge used for damage.
      function seam(path,width){
        for(let i=1;i<path.length;i++){
          const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z);
          const dx=width*(v-z)/d,dz=width*(x-u)/d;
          points.push(x-dx,0,z-dz,x+dx,0,z+dz,u+dx*.66,0,v+dz*.66,
                      x-dx,0,z-dz,u+dx*.66,0,v+dz*.66,u-dx*.66,0,v-dz*.66);
          width*=.78;
        }
      }
      seam([[.022,0],[-.23,-.13],[-.16,-.23],[-.39,-.42]],.053);
      seam([[-.023,0],[.18,.12],[.12,.22],[.33,.45]],.058);
      seam([[0,0],[.16,-.18],[.3,-.17],[.41,-.29]],.04);
      seam([[-.03,-.01],[-.13,.18],[-.25,.21],[-.37,.4]],.039);
      seam([[-.19,-.14],[-.33,-.072],[-.46,-.12]],.023);
      seam([[.14,.108],[.32,.04],[.45,.1]],.027);
      seam([[.16,-.18],[.12,-.31],[.2,-.46]],.02);
      cracks.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      this.floes=[flat(new THREE.PlaneGeometry(1,1)),rim,cracks].map((geo,j)=>{
        const o=new THREE.InstancedMesh(geo,zm(),6);
        o.visible=false;o.frustumCulled=false;o.renderOrder=3+j;sc.add(o);return o;
      });
      const shards=new THREE.ConeGeometry(.17,1,5);
      shards.translate(0,.5,0);
      const spikes=this.iceSpikes=new THREE.InstancedMesh(shards,new THREE.MeshStandardMaterial({
        color:0xb3f7ff,emissive:0x2375a1,flatShading:true,roughness:.29
      }),24);
      spikes.visible=false;spikes.frustumCulled=false;sc.add(spikes);
      this.floeMatrix=new THREE.Matrix4();
    }
    if (this.sim.q.mon === 'chord') {
      // Separate fills keep the new safe centre transparent on the return.
      this.batPulse=[disc,flat(new THREE.RingGeometry(1.85/5.1,1,64)),edge,edge,edge].map((g,j)=>{
        const o=new THREE.Mesh(g,zm());o.visible=false;o.renderOrder=3+j;sc.add(o);return o;
      });
      // Fixed sector meshes for the two possible widths. The curved
      // bars grow away from the source, including on the reverse beat.
      this.batCones=[.62,.31].map(angle=>{
        const arc=(lo,hi)=>flat(new THREE.RingGeometry(lo,hi,48,1,-PI/2-angle,2*angle));
        const points=[];
        for(const r of [.234,.488,.74]){
          for(const a of [-angle*.64,0,angle*.64]){
            for(const [x,z] of [[-.031,r],[0,r+.048],[.031,r]]){
              points.push(x*Math.cos(a)+z*Math.sin(a),0,z*Math.cos(a)-x*Math.sin(a));
            }
          }
        }
        const arrows=new THREE.BufferGeometry();
        arrows.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
        return [arc(0,1),arc(.983,1),arc(.265,.283),arc(.517,.535),arc(.77,.788),arrows].map((g,j)=>{
          const o=new THREE.Mesh(g,zm());o.visible=false;o.renderOrder=3+j;sc.add(o);return o;
        });
      });
    }
    if (this.sim.q.mon === 'walrus') {
      // Two halves meet at the centre until the tusks break. Static
      // unit geometry: track, arrows, translucent curl, breaking foam.
      const foam=[],curl=[],tint=[],arrows=[];
      // Fold the crest back on itself. A continuous profile keeps the
      // crest readable at a grazing camera angle on low FX.
      const section=[[0,0,0x144282],[.31,.28,0x00509d],[.64,.43,0x0399cb],
        [.85,.68,0x22d2dd],[.76,.89,0x80f2ff],[.46,.65,0x0086bb],[0,1,0x0461ae]];
      function point(j,i){
        const [h,z]=section[i],swell=.88+.13*Math.sin(.71*j)+.1*Math.cos(1.47*j);
        return [j/12-1,h*swell,z];
      }
      for(let j=0;j<24;j++){
        for(let i=0;i<section.length-1;i++){
          for(const [a,b] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
            curl.push(...point(j+a,i+b));
            tint.push(...new THREE.Color(section[i+b][2]).toArray());
          }
        }
        const a=point(j,3),b=point(j+1,3),c=point(j,4),d=point(j+1,4);
        a[1]+=.025;b[1]+=.025;c[2]+=.033;d[2]+=.033;
        foam.push(...a,...b,...c,...c,...d,...b,...c,...d,c[0]+.045,c[1]-.14*(1+Math.cos(2*j)),.947);
        if(j%3){
          const x=a[0]+.04,h=a[1]+.12+.18*Math.cos(j)**2;
          foam.push(x-.018,h,.77,x,h+.071,.77,x+.02,h,.77, x-.018,h,.77,x,h-.071,.77,x+.02,h,.77);
        }
      }
      for(let i=0;i<7;i++){
        const z=(i+.52)/7;
        for(const x of [-.55,.55]){
          for(const sign of [-1,1]){
            const edge=x+sign*.23;
            arrows.push(x,0,z+.036,edge,0,z,x,0,z+.02,x,0,z+.02,edge,0,z,edge,0,z-.016);
          }
        }
      }
      const geom=points=>{
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));return g;
      };
      const lane=flat(new THREE.PlaneGeometry(2,1));lane.translate(0,0,.5);
      const layers=[lane,geom(arrows),geom(curl),geom(foam)];
      layers[2].setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
      this.breakers=[-1,1].map(()=>layers.map((g,j)=>{
        const o=new THREE.Mesh(g,zm());o.visible=false;o.renderOrder=3+j;
        o.material.vertexColors=j===2;sc.add(o);return o;
      }));
    }
    if (this.sim.q.mon === 'lotus') {
      // Eight pointed petals and a tapering vein. Reuse the same
      // warning meshes, even if two hunters plant the same ground.
      const petals=[],veins=[];
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        for(const [d,r] of [[-.27,.26],[0,1],[.27,.26]])
          petals.push(Math.sin(a+d)*r,0,Math.cos(a+d)*r);
        const z=j/8;
        veins.push(-1,0,z,0,.55,z+.12,1,0,z, 0,.55,z+.12,0,0,z+.123,1,0,z);
      }
      const geom=p=>{
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g;
      };
      const lane=flat(new THREE.PlaneGeometry(2,1));lane.translate(0,0,.5);
      const edges=geom([-1,0,0,-.92,0,0,-1,0,1, -.92,0,0,-.92,0,1,-1,0,1,
        1,0,0,.92,0,0,1,0,1, .92,0,0,.92,0,1,1,0,1]);
      const layers=[disc,edge,geom(petals),lane,edges,geom(veins)];
      this.beds=Array.from({length:4},()=>layers.map((geo,j)=>{
        const o=new THREE.Mesh(geo,zm());
        o.visible=false;o.renderOrder=3+j;sc.add(o);return o;
      }));
    }
    if (this.sim.q.mon === 'ram') {
      this.gusts=[0xd01232,0xffc15c,0xff4214,0xc6fcff].map((color,j)=>{
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(384*3),3));
        const o=new THREE.Mesh(g,zm());
        o.material.color.setHex(color); o.frustumCulled=false; o.renderOrder=3+j;
        o.visible=false; sc.add(o); return o;
      });
    }
    if (this.sim.q.mon === 'opal') {
      // Bake the warning and the moving sector into four reusable layers.
      this.prisms=[0xbe123f,0xffaf68,0xff3b16,0xfff9ad].map((color,j)=>{
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(1536*3),3));
        const o=new THREE.Mesh(geo,zm());
        o.material.color.setHex(color); o.frustumCulled=false; o.renderOrder=3+j;
        o.visible=false; sc.add(o); return o;
      });
    }
    if (this.sim.q.mon === 'jade') {
      // One instanced draw per layer, even with all five eyes intact.
      // Local z=[0,1], x=[-1,1]; the bright tips alone deal damage.
      const layers=[[],[],[],[]];
      const rect=(a,x,z,w,d)=>a.push(x,0,z,x+w,0,z,x,0,z+d,x,0,z+d,x+w,0,z,x+w,0,z+d);
      rect(layers[0],-1,0,2,1);
      for(const s of [-1,1]){
        rect(layers[1],s<0?-1:.93,0,.07,1);
        for(let i=1;i<=5;i++){
          const z=i*.19;
          layers[1].push(0,0,z,.6*s,0,z-.044,0,0,z-.02);
        }
      }
      rect(layers[2],-1,0,2,1);
      for(let i=-2;i<=2;i++){
        const x=i*.39, h=.72-.13*Math.abs(i);
        for(const s of [-1,1]) layers[3].push(x,0,1,x+s*.19,h*.45,.08,x,h,.24);
      }
      this.quills=layers.map((v,i)=>{
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
        const o=new THREE.InstancedMesh(geo,zm(),5);
        o.frustumCulled=false;o.visible=false;o.renderOrder=3+i;sc.add(o);return o;
      });
      this.quillPose=new THREE.Object3D();
    }
    if (this.sim.q.mon === 'forge') {
      // Batch all four spokes into the same five draws. Geometry in
      // unit XZ space, looking along +Z, exactly like the contact test.
      const layers = [[],[],[],[],[]];
      for (let i=0;i<4;i++) {
        const pt=(a,r,y=0)=>[r*Math.sin(a+i*Math.PI/2),y,r*Math.cos(a+i*Math.PI/2)];
        for (let j=0;j<20;j++) {
          const a=FORGE_ARC*(j/10-1), b=a+FORGE_ARC/10;
          layers[0].push(0,0,0,...pt(a,1),...pt(b,1));
          for (const l of [1,2]) {
            const r=l===1?.984:.935;
            layers[l].push(...pt(a,r),...pt(a,1),...pt(b,1),...pt(a,r),...pt(b,1),...pt(b,r));
          }
        }
        for (const side of [-1,1]) {
          const a=side*FORGE_ARC;
          layers[1].push(0,0,0,...pt(a,1),...pt(a-side*.022,1));
          for (const r of [.29,.5,.71,.92]) {
            layers[3].push(...pt(0,r),...pt(side*.21,r-.097),...pt(0,r-.045));
          }
        }
        for (let j=0;j<19;j++) {
          const r=.2+j*.042,a=.26*Math.sin(j*2.1),peak=pt(a,r,.033+.027*(j%3));
          for (const side of [-1,1]) layers[4].push(...pt(a,r-.045),...pt(a+side*.118,r+.019),...peak);
        }
      }
      this.kiln=layers.map((v,j)=>{
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
        const o=new THREE.Mesh(geo,zm());o.visible=false;o.renderOrder=3+j;sc.add(o);return o;
      });
    }
    if (this.sim.q.mon === 'rime') {
      // One paw per stamp, batched into a single flat mesh. The expanding
      // clock meets the outer edge on contact, even on overlapping tracks.
      const verts = [];
      for (const [x,z,w,h] of [[0,.12,.22,.16],[-.26,-.08,.073,.1],[-.096,-.21,.08,.11],[.096,-.21,.08,.11],[.26,-.08,.073,.1]]) {
        const point = i => [x+w*Math.cos(i*Math.PI/7),0,z+h*Math.sin(i*Math.PI/7)];
        for (let i=0;i<14;i++) verts.push(x,0,z,...point(i),...point(i+1));
      }
      const paw = new THREE.BufferGeometry();
      paw.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      // Low shards leave the hunter silhouette clear during the hit.
      const points=[],colors=[];
      for(let i=0;i<12;i++){
        const a=i*PI/6, x=Math.cos(a), z=Math.sin(a), r=i%2?.57:.79;
        const side=j=>[r*x+.117*Math.cos(j*PI/2),0,r*z+.117*Math.sin(j*PI/2)];
        for(let j=0;j<4;j++){
          points.push(...side(j),r*x*1.18,i%2?.24:.45,r*z*1.18,...side(j+1));
          colors.push(.01,.13,.46, .8,1,1, .02,.49,.76);
        }
      }
      const shards=new THREE.BufferGeometry();
      shards.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      shards.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      this.prints = Array.from({length:3},()=>[disc,edge,paw,ring,shards].map((geo,j)=>{
        const o=new THREE.Mesh(geo,zm());o.visible=false;o.renderOrder=3+j;o.material.vertexColors=j===4;sc.add(o);return o;
      }));
    }
    if(this.sim.q.mon==='mandrill'||this.sim.q.mon==='caiman'||this.sim.q.mon==='scarab'||this.sim.q.mon==='sickle'||this.sim.q.mon==='chord'||this.sim.q.mon==='walrus'||this.sim.q.mon==='lotus'||this.sim.q.mon==='ram'||this.sim.q.mon==='opal'||this.sim.q.mon==='jade'||this.sim.q.mon==='forge'||this.sim.q.mon==='orchid'){
      const strip=new THREE.BoxGeometry(1,1,1);strip.translate(0,.5,.5);
      this.lanes=Array.from({length:this.sim.q.mon==='mandrill'?1:this.sim.q.mon==='caiman'?4:this.sim.q.mon==='forge'?2:3},()=>Array.from({length:3},()=>{
        const o=new THREE.Mesh(strip,zm());o.visible=false;o.renderOrder=3;sc.add(o);return o;
      }));
    }
    if(this.sim.q.mon==='bell'){
      this.stamps=Array.from({length:5},()=>[disc,edge,edge].map(geo=>{
        const o=new THREE.Mesh(geo,zm());o.visible=false;o.renderOrder=3;sc.add(o);return o;
      }));
    }
    if (this.sim.q.mon === 'ray') {
      const sheet=new THREE.BoxGeometry(1,1,1);sheet.translate(0,.5,.5);
      this.sheets=[0x20edff,0xff477c].map(color=>{
        const wall=new THREE.Mesh(sheet,zm()),foot=new THREE.Mesh(sheet,zm());
        for(const o of [wall,foot]){o.visible=false;o.material.color.setHex(color);o.renderOrder=3;sc.add(o);}
        return {wall,foot};
      });
    }
    if (this.sim.q.mon === 'atlas' || this.sim.q.mon === 'toad') {
      const geo=this.atlasField?new THREE.RingGeometry(.5,1,56,1,0,PI-2*CHANNEL):new THREE.RingGeometry(.5,1,112);
      const wave=new THREE.Mesh(flat(geo),zm());
      if(this.atlasField){
        this.ebb=wave.clone();this.ebb.visible=false;this.ebb.frustumCulled=false;sc.add(this.ebb);
      }
      wave.visible=false;wave.frustumCulled=false;sc.add(wave);this.tide=wave;
    }
    if (this.sim.q.mon === 'moth') {
      const band = new THREE.Mesh(flat(new THREE.RingGeometry(.4,1,80)), zm());
      band.visible = false; band.renderOrder = 2; sc.add(band); this.umbra = band;
    }
    // An ice spike per zone (Frost Tusk's stomp lines): a faceted cone that bursts out of the ground.
    const spg = new THREE.ConeGeometry(.55, 1, 5); spg.translate(0, .5, 0);
    for (let i = 0; i < 64; i++) {
      const d = new THREE.Mesh(disc, zm()), e = new THREE.Mesh(edge, zm()), r = new THREE.Mesh(ring, zm()), b = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0xffffff })),
        sp = new THREE.Mesh(spg, new THREE.MeshStandardMaterial({ color: 0xbfefff, emissive: 0x2a6f9a, roughness: .15, metalness: .1, flatShading: true, transparent: true }));
      d.position.y = .05; e.position.y = .055; r.position.y = .3; for (const o of [d, e, r, b, sp]) { o.visible = false; o.renderOrder = 2; sc.add(o); } this.zonePool.push({ d, e, r, b, sp });
    }
    const bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, 0, .5); this.beams = [];
    for (let i = 0; i < 2; i++) { const core = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xfff8d8, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })), glow = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xffc85a, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })); core.visible = glow.visible = false; sc.add(core, glow); this.beams.push({ core, glow }); }
    // Mire Toad's tongue: a fleshy strip from the mouth, as long as the sim's m.tl.
    this.tongue = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ color: 0xd9566a, roughness: .35, emissive: 0x4a0f18 })); this.tongue.visible = false; sc.add(this.tongue);
    // Prism Colossus: flying crystal fists and the wheeling head shards, placed from m.fp / m.op.
    const crm = new THREE.MeshStandardMaterial({ color: 0xd6b8ff, emissive: 0x6a34c0, roughness: .2, metalness: .1, flatShading: true });
    this.fists = [0, 1].map(() => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(.9, 0), crm); o.visible = false; sc.add(o); return o; });
    this.shards = Array.from({ length: 6 }, () => { const o = new THREE.Mesh(new THREE.OctahedronGeometry(.75, 0), crm); o.scale.set(.8, 1.6, .8); o.visible = false; sc.add(o); return o; });
    this.lungeStreak = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xffa03a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })); this.lungeStreak.visible = false; sc.add(this.lungeStreak);
    // Storm Pangolin's chain: jagged bolt pieces along m.chain, faint while it aims, bright when it strikes.
    this.chainBolts = [];
    for (let i = 0; i < 18; i++) { const o = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); o.visible = false; sc.add(o); this.chainBolts.push(o); }
    // Frost Tusk's blizzard: snow streaks spiralling in toward the mammoth while it pulls.
    this.snowSwirl = []; const swg = new THREE.BoxGeometry(.12, .12, 1); swg.translate(0, 0, -.5);
    const swm = new THREE.MeshBasicMaterial({ color: 0xeaf8ff, transparent: true, opacity: .75, depthWrite: false });
    const streaks=this.reducedMotion?0:/[?&]lowfx=1/.test(location.search)?16:56;
    for (let i = 0; i < streaks; i++) { const o = new THREE.Mesh(swg, swm); o.visible = false; sc.add(o); this.snowSwirl.push(o); }
    const lg = new THREE.RingGeometry(.9, 1, 24); lg.rotateX(-PI / 2);
    this.lockRing = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0xffd35a, transparent: true, opacity: .7, depthWrite: false })); this.lockRing.position.y = .08; sc.add(this.lockRing);
    // Aim mark: the part a locked hunter's camera points at, drawn over the monster.
    const am = new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: .9, depthTest: false, depthWrite: false }), mark = this.aimMark = new THREE.Group();
    mark.add(new THREE.Mesh(new THREE.RingGeometry(.78, .9, 32), am));
    for (let i = 0; i < 4; i++) { const tick = new THREE.Mesh(new THREE.PlaneGeometry(.09, .34), am); const a = i * PI / 2; tick.position.set(Math.sin(a) * 1.05, Math.cos(a) * 1.05, 0); tick.rotation.z = -a; mark.add(tick); }
    mark.add(new THREE.Mesh(new THREE.CircleGeometry(.09, 12), am));
    mark.traverse(o => { o.renderOrder = 9; }); mark.visible = false; sc.add(mark);
  }

  burst(kind, x, y, z, n, sp, life, g = 9) {
    for (let i = 0; i < n; i++) {
      const p = this.parts[this.pi = (this.pi + 1) % this.parts.length], a = Math.random() * TAU, e = Math.random() * 1.2 - .2, s = sp * (.4 + Math.random() * .8);
      p.m.material = this.pm[kind] || this.pm.spark; p.m.visible = true; p.m.position.set(x, y, z); p.m.scale.setScalar(.6 + Math.random() * .9); p.sz = 1;
      p.vx = Math.cos(a) * Math.cos(e) * s; p.vz = Math.sin(a) * Math.cos(e) * s; p.vy = Math.sin(e) * s + sp * .3; p.life = p.max = life * (.6 + Math.random() * .6); p.g = g;
    }
  }
  jet(kind, x, y, z, yaw, sp, life, spread = .35, vy) {
    const p = this.parts[this.pi = (this.pi + 1) % this.parts.length], a = yaw + (Math.random() - .5) * spread;
    p.m.material = this.pm[kind] || this.pm.spark; p.m.visible = true; p.m.position.set(x, y, z); p.m.scale.setScalar(1 + Math.random() * 1.6); p.sz = 1;
    p.vx = Math.sin(a) * sp; p.vz = Math.cos(a) * sp; p.vy = vy !== undefined ? vy * (.7 + Math.random() * .6) : (Math.random() - .6) * 2; p.life = p.max = life; p.g = vy !== undefined ? 9 : 0;
  }

  get p() { return this.sim.players.find(p => p.id === this.localId); }
  get wt() { return this.p.weapon; }
  get W() { return WTYPES[this.wt]; }
  get lock() { return this.p.lock; }
  set lock(value) { this.p.lock = value; }
  mYaw() { return this.sim.mYaw(); }
  mPt(...args) { return this.sim.mPt(...args); }
  mParts() { return this.sim.mParts(); }
  sweepR() { return this.sim.sweepR(); }
  command(name, ...args) { this.sim.activeId = this.localId; const result = this.sim[name](...args); this.presentEvents(); return result; }
  hitMonster(...args) { return this.command('hitMonster', ...args); }
  meleeHit(...args) { return this.command('meleeHit', ...args); }
  hurt(...args) { return this.command('hurt', ...args); }
  toggleLock() { this.in.press('lock'); this.in.release('lock'); }
  presentEvents(events = this.sim.drainEvents()) {
    this.weaponSound?.begin(events);
    let pairedWeak;
    for (let index=0; index<events.length; index++) {
      const e=events[index];
      this.comboHud?.event(e);
      switch (e.type) {
        case 'sound': {
          // Bow loose: the newest arrow of the local hunter that has not had its feel yet.
          if (e.name === 'shot' && this.p?.weapon === 'bow' && typeof this.looseFx === 'function') { const a = this.sim.arrows?.findLast?.(a => a.owner === this.localId && !a.shell); if (a && a.id !== this.looseId) { this.looseId = a.id; this.looseFx({ mv: a.mv, counter: !!a.counter, x: this.p.x, z: this.p.z, yaw: a.yaw }); } }
          // Monsters with recorded voices roar with the file; the rest keep the synthesized roar.
          if((this.q?.mon==='mole' && /^st[A-Z]/.test(e.name)) || (this.q?.mon==='goby' && /^sg[A-Z]/.test(e.name)) || (this.q?.mon==='eater' && /^ae[A-Z]/.test(e.name)) || (this.q?.mon==='owl' && /^ow[A-Z]/.test(e.name)) || (this.q?.mon==='cobra' && /^sc[A-Z]/.test(e.name)) || (this.q?.mon==='shark' && /^kh[A-Z]/.test(e.name)) || (this.q?.mon==='mandrill' && /^sm[A-Z]/.test(e.name)) || (this.q?.mon==='caiman' && /^vc[A-Z]/.test(e.name)) || (this.q?.mon==='scarab' && /^cs[A-Z]/.test(e.name)) || (this.q?.mon==='sickle' && /^sd[A-Z]/.test(e.name)) || (this.q?.mon==='chord' && /^cb[A-Z]/.test(e.name)) || (this.q?.mon==='walrus' && /^rw[A-Z]/.test(e.name)) || (this.q?.mon==='lotus' && /^ml[A-Z]/.test(e.name)) || (this.q?.mon==='ram' && /^gr[A-Z]/.test(e.name)) || (this.q?.mon==='opal' && /^on[A-Z]/.test(e.name)) || (this.q?.mon==='jade' && /^jp[A-Z]/.test(e.name)) || (this.q?.mon==='forge' && /^fb[A-Z]/.test(e.name)) || (this.q?.mon==='rime' && /^rl[A-Z]/.test(e.name)) || (this.q?.mon==='orchid' && /^om[A-Z]/.test(e.name)) || (this.q?.mon==='bell' && /^bh[A-Z]/.test(e.name)) || (this.q?.mon==='ray' && /^gr[A-Z]/.test(e.name)) || (this.q?.mon==='atlas' && /^ta[A-Z]/.test(e.name)) || (this.q?.mon==='crane' && /^ec[A-Z]/.test(e.name)) || (this.q?.mon==='moth' && /^em[A-Z]/.test(e.name)) || (this.q?.mon==='golem' && /^gc[A-Z]/.test(e.name)) || (this.q?.mon==='hydra' && /^mh[A-Z]/.test(e.name)) || (this.q?.mon==='mammoth' && /^ft[A-Z]/.test(e.name)) || (this.q?.mon==='pangolin' && /^pg[A-Z]/.test(e.name)) || (this.q?.mon==='toad' && /^mt[A-Z]/.test(e.name)) || (this.q?.mon==='lantern' && /^sl[A-Z]/.test(e.name)) || (this.q?.mon==='crab' && /^bc[A-Z]/.test(e.name)) || (this.q?.mon==='wyrm' && /^dw[A-Z]/.test(e.name)) || (this.q?.mon==='scorp' && /^sc[A-Z]/.test(e.name)) || (this.q?.mon==='gale' && e.name?.startsWith('gw')) || (this.q?.mon==='stag' && e.name?.startsWith('stag')) || (this.q?.mon==='weaver' && e.name?.startsWith('wv')) || (this.q?.mon==='warrok' && e.name?.startsWith('wr')) || (this.q?.mon==='ember' && e.name?.startsWith('gourd')) || (this.q?.mon==='frost' && e.name?.startsWith('mut')) || (this.q?.mon==='boar' && e.name?.startsWith('maw')) || e.name==='glassCut'||e.name==='glassReturn'||e.name==='glassPlant'||e.name==='glassClub'||e.name==='glassBloom'||e.name==='ashFan'||e.name==='hornDrive'||e.name==='fireTongs'||e.name==='iceFang'||e.name==='iceCrack'||e.name==='iceBreak'||e.name==='boarKick'||e.name==='boarRoot'){
            if(!this.paused && !this.over && !document.hidden)beastCue(this.q.mon,e.name,!!this.m.enr);
            break;
          }
          if(e.name==='roar') { if (this.paused || this.over || document.hidden) break; if((this.q?.mon==='mole'||this.q?.mon==='goby'||this.q?.mon==='eater'||this.q?.mon==='owl'||this.q?.mon==='cobra'||this.q?.mon==='shark'||this.q?.mon==='mandrill'||this.q?.mon==='caiman'||this.q?.mon==='scarab'||this.q?.mon==='sickle'||this.q?.mon==='chord'||this.q?.mon==='walrus'||this.q?.mon==='lotus'||this.q?.mon==='ram'||this.q?.mon==='opal'||this.q?.mon==='jade'||this.q?.mon==='forge'||this.q?.mon==='rime'||this.q?.mon==='orchid'||this.q?.mon==='bell'||this.q?.mon==='ray'||this.q?.mon==='atlas'||this.q?.mon==='crane'||this.q?.mon==='moth'||this.q?.mon==='golem'||this.q?.mon==='hydra'||this.q?.mon==='mammoth'||this.q?.mon==='pangolin'||this.q?.mon==='toad'||this.q?.mon==='lantern'||this.q?.mon==='crab'||this.q?.mon==='wyrm') && beastCue(this.q.mon,false,!!this.m?.enr))break; if (monsterSfx(this.q?.mon,'roar')==='sample' || beastCue(this.q?.mon,false,!!this.m?.enr)) break; }
          // The proc -> status toast -> generic accent sequence is already voiced by ElemFx.
          // Leave actual hunter hits and unpaired generic cues alone.
          const proc=events[index-2], toast=events[index-1];
          if(this.elemFx && proc?.type==='proc' && toast?.type==='toast' &&
             toast.key==='st_'+proc.elem+(proc.grade===3?'3':'') &&
             e.name===(proc.grade===3?'hitBig':'weak'))break;
          // Only the paired hunter contact, never a monster death or scenery hit.
          if(e===pairedWeak)break;
          const actorId=this.weaponSound?.hitActors?.get(e);
          if(actorId!=null){
            const actor=this.sim.players.find(p=>p.id===actorId);
            // A paired weak marker is metadata, not a second pitched hit.
            const next=events[index+1];
            if(['gs','hm','ln','kt','db','bow'].includes(actor?.weapon))
              pairedWeak=next?.type==='sound' && next.name==='weak'?next:null;
            const intruder=e.part?.startsWith('iv_');
            const mat=intruder ? this.weaponSound?.surface?.(this.sim.m?.iv?.k,e.part.slice(3)) : this.weaponSound?.surface?.(this.q?.mon,e.part);
            if(actor && mat){
              if(!this.paused&&!this.over&&!document.hidden)this.weaponSound.impact(mat,actor,this.p,this.sim.tick,!!pairedWeak,e.name==='hitBig');
              break;
            }
            if(['gs','hm','ln'].includes(actor?.weapon)){
              if(!this.paused&&!this.over&&!document.hidden)this.gsSound.contact(actor,this.p,!!pairedWeak,e.name==='hitBig');
              break;
            }
          }
          if(this.weaponSound?.event(e,this.sim.players,this.p,this.sim.tick,this.sim.arrows,!this.paused&&!this.over&&!document.hidden))break;
          // Monster swings have no hunter identity; only remap while hunter is attacking.
          const source=this.sim.players.find(p=>p.id===e.playerId)||this.p;
          const monsterSwing=['swing','swingH'].includes(e.name)&&(source.state!=='atk'||source.t>1/60+.001);
          this.gsSound.event(e,monsterSwing?{...source,weapon:null}:source,this.p); break;
        }
        case 'guard': this.gsSound.event(e,this.sim.players.find(p=>p.id===e.playerId)||this.p,this.p); this.guardFx?.(e); break;
        case 'toast': this.ui.toast(e.key, e.kind, this.q?.mon); if (e.key === 'topple' || e.key === 'ko' || e.key === 'wall_slam') this.stats.topples++; break;
        case 'ko': case 'batKO': this.koFx?.(e); break;
        case 'flash': this.ui.flash(); if (e.playerId === this.localId) { this.recNote?.(0); this.fieldNote?.('hurt'); } break;
        case 'flashPop': { this.flashView?.popAt(e.x, e.z); if (!this.reducedMotion) this.shake = Math.max(this.shake, .35); const w = typeof document !== 'undefined' && document.getElementById?.('whiteout'); if (w?.classList) { w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); } break; }
        case 'hit': if(e.finisher)e.cls=(e.cls||'')+' finisher'; if (e.pet) { this.ui.dmg(new THREE.Vector3(e.x,e.y,e.z).project(this.cam),e.damage,e.cls); break; }
          this.feel?.contact(e,this.clock);
          this.ui.dmg(new THREE.Vector3(e.x,e.y,e.z).project(this.cam),e.damage,e.cls,
            e.playerId===this.localId && !e.cls?.startsWith('proc') && e.damage>0
              ? new THREE.Vector3(e.x,e.y-.6,e.z).project(this.cam) : null);
          { const el = / el-(\w+)/.exec(e.cls || '')?.[1]; if (el && this.pm[el]) this.burst(el, e.x, e.y - .4, e.z, 8, 5.5, .45); } this.arrowHitFx(e); if (e.playerId === this.localId && e.cls?.startsWith('proc')) this.stats.damage += e.damage; else if (e.playerId === this.localId) { this.stats.damage += e.damage; this.stats.hits++; if (e.cls?.startsWith('weak')) this.stats.weak++; if (/ el( |$)/.test(e.cls || '')) this.stats.elem++; this.recNote?.(e.damage); this.fieldNote?.('hit', e); this.weaponHitFeel(e); } break;
        case 'shake': if(e.source==='friendlyProc'&&(e.playerId!==this.localId||this.reducedMotion))break; this.shake = Math.max(this.shake,e.amount); break;
        case 'burst': this.burst(...e.args); break;
        case 'chanceBurst': if (Math.random() < e.chance) this.burst(...e.args); break;
        case 'jet': { const args = [...e.args]; args[5] = 16 + Math.random()*8; this.jet(...args); break; }
        case 'hideTele': this.hideTele(); break;
        case 'telegraph': this.showTele(...e.args); break;
        case 'respawn': if (e.playerId === this.localId) this.cy = 0; break;
        case 'just': if (e.playerId === this.localId) this.justFx(e); break;
        // Dodge pressed without the stamina for it: the stamina bar flashes red.
        case 'tired': if (e.playerId === this.localId && typeof document !== 'undefined' && typeof document.querySelector === 'function') { const b = document.querySelector('.bar.st'); if (b?.classList) { b.classList.remove('tired'); void b.offsetWidth; b.classList.add('tired'); } } break;
        case 'guts': if (e.playerId === this.localId) this.gutsFx(); break;
        case 'tech': if (e.playerId === this.localId) { this.ui.toast('tech', 'good'); } break;
        case 'spirit': if (e.playerId === this.localId) this.spiritFx(e); break;
        case 'moonLoose': {
          if(e.playerId!==this.localId)break;
          this.counterPoseDue=true;
          this.slashes?.spawn(e.x,e.y,e.z,0xb4faff,2.1,-.95,.16);
          this.rings?.spawn(e.x,e.y,e.z,0x85dcff,e.power?1.88:1.28,.24);
          break;
        }
        case 'skyShot': {
          if(e.playerId!==this.localId)break;
          this.H.skyPoint=new THREE.Vector3(e.x,e.y,e.z);
          this.rings?.spawn(e.x,e.y,e.z,0xffad4a,2.46,.29);
          this.rings?.spawn(e.x,.12,e.z,0xffdd88,3.08,.32);
          break;
        }
        case 'counterContact': {
          if(e.playerId!==this.localId)break;
          const rise=e.weapon==='gs',bash=e.weapon==='ln',flat=rise&&e.power,sky=bash&&e.power;
          if(flat&&!this.paused&&!this.over&&!document.hidden)sfx('plateGong');
          this.counterPoseDue=true;
          if((rise||bash)&&!this.reducedMotion&&!this.watch){
            this.counterShot={age:0,rise,flat,sky};
            const yaw=this.p.yaw;
            this.heavyImpulse={age:0,rise,flat,sky,yaw};
            this.impactStop=Math.max(this.impactStop||0,flat?.13:rise?.095:.082);
            this.fovPunch=Math.max(this.fovPunch||0,(rise?4.2:5.4)*(e.power?1.18:1));
          }
          if(flat){
            this.slashes?.spawn(e.x,e.y,e.z,0xffde94,5.4,.04,.19);
            this.rings?.spawn(e.x,e.y,e.z,0xffefbe,2.55,.24);
            this.burst('spark',e.x,e.y,e.z,28,7,.39,9);
          }else if(sky){
            this.burst('dust',e.x,.2,e.z,18,6,.45);
          }else if(rise||bash){
            this.rings?.spawn(e.x,e.y,e.z,rise?0xffd37b:0xa2efff,(bash?2.35:1.65)*(e.power?1.28:1),.26);
            if(rise){
              this.slashes?.spawn(e.x,e.y+.58,e.z,0xffbb52,5.6,1.06,.26);
              this.slashes?.spawn(e.x,e.y+.42,e.z,0xfff8c3,4.6,1.06,.18);
              this.burst('spark',e.x,e.y,e.z,18,3,.54,11);
            }else{
              this.rings?.spawn(e.x,.15,e.z,0x6de3ff,3.35,.35);
              for(let j=0;j<13;j++)this.jet('spark',e.x,e.y,e.z,this.p.yaw,8+j*.46,.32,.48);
              this.burst('dust',e.x,.15,e.z,12,5,.4);
            }
          }
          if(e.weapon==='hm'&&e.power)this.rings?.spawn(e.x,.14,e.z,0xffce74,3.1,.32);
          if(e.weapon==='db')this.slashes?.spawn(e.x,e.y+.2,e.z,FX_COL.dbSpin,e.power?2.86:2.3,e.hit%2?.8:-.8,.14);
          break;
        }
        case 'counter': if (e.playerId === this.localId) this.counterFx(e); break;
        case 'finisher': if (e.playerId === this.localId) this.finishFx(e); break;
        case 'mudStuck': this.mudStuck = e.i; break;
        case 'diveLand': if (e.playerId === this.localId) this.shake = Math.max(this.shake, .18); break;
        case 'finHit': if (e.playerId === this.localId && !this.reducedMotion) { this.impactStop = Math.max(this.impactStop || 0, .16); this.shake = Math.max(this.shake, .9); this.fovPunch = Math.max(this.fovPunch || 0, 2.4); } break;
        case 'petHeal': this.petView?.field(e); break;
        case 'petRevive': this.burst('heal', e.x, 1.2, e.z, 18, 4, .8, -2); break;
        case 'proc': this.feel?.charge(e,this.clock); this.elemFx?.proc(e); if (e.playerId === this.localId) this.stats.procs++; break;
        case 'break': this.breakVisual(e.part); this.breakFeel?.(e.part); this.fieldNote?.('break'); if(this.session && !['reaper','scarab','scorp'].includes(this.q?.mon) && this.q?.mon!=='mole' && this.q?.mon!=='goby' && this.q?.mon!=='eater' && this.q?.mon!=='owl' && this.q?.mon!=='lantern' && this.q?.mon!=='crab' && this.q?.mon!=='wyrm' && this.q?.mon!=='scorp' && this.q?.mon!=='gale' && this.q?.mon!=='stag' && this.q?.mon!=='warrok' && this.q?.mon!=='weaver')this.gsSound.event({type:'sound',name:'break'},this.p,this.p); break;
        case 'result': setBgm(null); sfx(e.result.win ? 'win' : 'fail'); this.onEnd(e.result); break;
      }
    }
  }
  observeAudioSocket(socket, roster) {
    if(!socket?.addEventListener)return;
    this.audioClaims=[];const seen=new Map(),weaponSeen=new Map();
    const listener=ev=>{try{
      const d=JSON.parse(ev.data),q=d.data?.bh,from=d.from,c=q?.payload;
      if(d.type!=='rt'||q?.type!=='hit'||q.v!==VERSION||q.hunt!==this.session?.hunt||from===this.localId||!['gs','db','bow','hm','ln','kt'].includes(roster[from]?.save.weapon)||!Number.isSafeInteger(q.seq)||q.seq<=(seen.get(from)??-1))return;
      if(!Number.isFinite(c?.hostTick)||!Number.isFinite(c.raw)||c.raw<=0||!Object.hasOwn(this.def.parts,c.part))return;
      seen.set(from,q.seq);if(!['gs','hm'].includes(roster[from]?.save.weapon)){const key=from+':'+c.hostTick;if(weaponSeen.has(key))return;weaponSeen.set(key,true);if(weaponSeen.size>128)weaponSeen.delete(weaponSeen.keys().next().value);}this.audioClaims.push({from,c});if(this.audioClaims.length>16)this.audioClaims.shift();
    }catch{} };
    socket.addEventListener('message',listener);this.detachAudio=()=>socket.removeEventListener('message',listener);
  }
  remoteAudioHits() {
    if(this.over||this.paused||document.hidden){if(this.audioClaims)this.audioClaims=[];return;}
    const view=this.session?.rep.clock.playTick;if(!Number.isFinite(view)||!this.audioClaims)return;
    this.audioClaims=this.audioClaims.filter(({from,c})=>{
      if(c.hostTick>view)return c.hostTick-view<60;
      if(view-c.hostTick>30)return false;
      const p=this.session.rep.hunters.get(from)?.sample(view);
      // Audible prediction only, like the local hit cue; no claims/HP/wire mutation.
      const mat=p && this.weaponSound?.remoteSurface?.(this.q?.mon,this.m,p,c);
      if(p && mat){
        this.weaponSound.impact(mat,p,this.p,c.hostTick,this.def.parts[c.part]*(this.m.state==='topple'?1.1:1)>=1.2,c.mv>1.4);
        return false;
      }
      if(p&&['db','bow','kt'].includes(p.weapon)){this.weaponSound?.hit(p,this.p,c.hostTick);return false;}
      if(['gs','hm','ln'].includes(p?.weapon)){this.gsSound.contact(p,this.p,this.def.parts[c.part]*(this.m.state==='topple'?1.1:1)>=1.2);return false;}
      if(p){this.gsSound.event({type:'sound',name:'hit'},p,this.p);if(this.def.parts[c.part]*(this.m.state==='topple'?1.1:1)>=1.2)this.gsSound.event({type:'sound',name:'weak'},p,this.p);}
      return false;
    });
  }
  // View-only greatsword connect: sparks and blood scaled by the move's power,
  // a camera punch, and a ground shock ring on combo finishers (2026-12-13).
  // Perfect dodge: cold flash at the screen edge, a ring at the feet, a call-out
  // and the counter prompt. Solo play also slows the sim for a moment (sim.js).
  // Guts (sim GUTS): a gold tag beside the potions while it is ready, struck through once spent.
  // Mega potions (mega.js): a pink count beside the potions while any are left.
  megaHud(p) {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    const g = this._megaEl ??= document.querySelector('#megaTag'); if (!g) return;
    const n = p.mega | 0; if (this._megaN === n) return; this._megaN = n;
    g.hidden = !n; g.textContent = n ? '💗 ' + tr('mega_tag').replace('{n}', n) : '';
  }
  gutsHud(p) {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    const g = this._gutsEl ??= document.querySelector('#gutsTag'); if (!g || !g.dataset) return;
    if (g.hidden === !!this.practice && g.dataset.used === String(!!p.gu)) return;
    g.hidden = !!this.practice; g.dataset.used = String(!!p.gu); g.textContent = '⛨ ' + tr('guts_tag'); g.classList.toggle('used', !!p.gu);
  }
  gutsFx() {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    const f = document.querySelector('#gutsfx'); if (f?.classList) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  }
  // Bow loose (bow-feel.js): camera kick, string snap and, on a full draw, a ring and dust at the feet.
  looseFx(e) {
    if(e.counter && this.p?.cur?.moon)return; // aerial snap comes from the actual launch
    // Which quick shot this was (1-3): the hunter is still in that shot's attack when it looses.
    const q = this.p, stage = q?.state === 'atk' && q.cur?.shot && q.combo >= 0 && q.combo <= 2 ? q.combo + 1 : 0;
    const f = looseFeel(e.mv, e.counter, stage), col = e.counter ? FX_COL.counter : f.k > .6 ? FX_COL.bowCharged : 0xffffff;
    const bx = e.x + Math.sin(e.yaw) * .55, bz = e.z + Math.cos(e.yaw) * .55;
    this.slashes?.spawn(bx, 1.35, bz, col, f.snap, Math.PI / 2, .1 + .06 * f.k);
    if (f.ring) this.rings?.spawn(e.x, .08, e.z, col, f.ring, .26);
    if (f.dust) this.burst('dust', e.x, .2, e.z, f.dust, 4, .45, 0);
    this.fovPunch = Math.max(this.fovPunch || 0, f.fov); this.shake = Math.max(this.shake, f.shake);
    if (f.stop) this.impactStop = Math.max(this.impactStop || 0, f.stop);
  }
  justFx(e) {
    const p = this.p; screenTint('just');
    this.rings?.spawn(p.x, .1, p.z, FX_COL.just, 3.2, .5); this.rings?.spawn(p.x, .1, p.z, 0xffffff, 1.8, .3);
    if(p.weapon==='bow'||p.weapon==='kt')this.burst('just',p.x,1.1,p.z,16,5,.5,2);
    else this.burst('just', p.x, 1.1, p.z, 8, 4, .32, 2);
    this.ui.dmg(new THREE.Vector3(p.x, 2.4, p.z).project(this.cam), tr(e.parry?'kt_block':'just'), 'just'); this.ui.toast(p.cur?.drawCounter?'kt_draw_reply':p.weapon==='kt'?'kt_reply':'just_hint', 'good');
    this.fovPunch = Math.max(this.fovPunch || 0, 2.2); this.shake = Math.max(this.shake, .15);
    this.counterUntil = this.clock + 2.2;
    if (e.parry && p.weapon === 'kt') this.ktParryFx?.(e);
  }
  // Dual-blade dodge counter (#61): the dash faces the run, so the local root drops the sim's whirl spin.
  // Bow dodge shot (#88): the body faces the aim while it looses, then turns into the roll.
  // #91: the dodge counter's tumble (crollYaw) faces the roll and turns to the beast for the shot;
  // the root line above used to put the local hunter back on p.yaw, so it rolled sideways.
  bowShotYaw(p) { const q = this.p; if (q?.weapon !== 'bow') return;
    if (q.state === 'atk' && q.cur?.roll && q.croll) { if (typeof crollYaw === 'function') this.H.root.rotation.y = crollYaw({ ...q, yaw: p.yaw, t: p.t ?? q.t }) + (p.spin || 0); return; }
    if (typeof rollShotYaw !== 'function' || q.state !== 'roll' || !q.rollShot || q.dv) return; this.H.root.rotation.y = rollShotYaw({ ...q, yaw: p.yaw, t: p.t ?? q.t }) + (p.spin || 0); }
  // Turn into the swing (#100, atk-turn.js): the body turns to a new attack's aim over a few frames, not one.
  atkTurnYaw(p, dt) { if (typeof turnStep !== 'function' || !this.p || !this.H?.root) return; const r = this.H.root.rotation; r.y = turnStep(this.atkTurn || (this.atkTurn = {}), this.p, r.y, dt, this.reducedMotion); }
  dbRushYaw(p) { if (typeof isDbRush === 'function' && isDbRush(this.p)) this.H.root.rotation.y -= p.spin || 0; }
  // Hunt records (#62, records.js): biggest blow and longest hit chain; a hit on you breaks the chain.
  // Field goals (field-goal.js): short goals during a solo hunt, paid on a won hunt.
  fieldNote(type, e) { if (!this.fieldGoal) return; this.fieldGoal.note(type, type === 'hit' && String(e?.cls || '').split(' ').includes('weak')); }
  fieldTick() {
    if (typeof FieldGoal !== 'function' || this.session || this.practice || !this.sim || !this.stats) return;
    const f = this.fieldGoal ??= new FieldGoal(this.p?.weapon), m = this.m, t = this.sim.time || 0;
    const active = !this.over && !this.sim.over && m && m.state !== 'dead' && !this.paused;
    const canBreak = !!this.sim.mParts?.().some((q) => q?.n && !m?.broke?.[q.n]);
    const ev = f.tick(t, { canBreak, active });
    if (ev === 'start') { this.ui?.toast('fg_start', 'good'); sfx('ui'); }
    else if (ev === 'won') { this.ui?.toast('fg_won', 'good'); sfx('goal'); }
    else if (ev === 'lost') this.ui?.toast('fg_lost', 'bad');
    this.stats.field = { done: f.done, tried: f.tried };
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    const el = this._fgEl ??= document.querySelector('#fieldGoal'); if (!el) return;
    const g = f.goal; el.hidden = !g;
    if (g) { const txt = tr('fg_' + g.kind).replace('{n}', g.need) + ` ${Math.min(g.have, g.need)}/${g.need} · ${Math.ceil(f.left(t))}s`; if (el.textContent !== txt) el.textContent = '🎯 ' + txt; }
  }
  recNote(damage) { if (typeof recHit !== 'function') return; if (damage > 0) recHit(this.stats, damage); else recHurt(this.stats); }
  // Hammer normal chain (#63, hm-feel.js): debris flies the way each blow swung.
  hmLightHit(e, p, y) {
    const f = typeof hmLightFeel === 'function' ? hmLightFeel(p.cur?.sw, p.combo, this.H?.hm?.move) : null; if (!f) return;
    const weak = e.cls?.startsWith('weak') ? 'weak' : 'spark';
    this.slashes?.spawn(e.x, y, e.z, FX_COL.hm, f.len, f.roll, .15); this.slashes?.spawn(e.x, y, e.z, 0xffffff, f.len * .7, f.roll, .1);
    for (const j of f.jets) for (const yaw of hmJetYaws(j, p.yaw)) { this.jet(weak, e.x, y, e.z, yaw, j.sp * (.7 + Math.random() * .6), .45, j.all ? .2 : .6, j.up); if (!j.all || Math.random() < .5) this.jet('dust', e.x, y, e.z, yaw, j.sp * .5, .55, .7, j.up * .5); }
    if (f.ring) this.rings?.spawn(e.x, Math.max(.1, y), e.z, 0xffffff, f.ring, .3);
    if (!this.reducedMotion) { this.impactStop = Math.max(this.impactStop || 0, f.stop); this.shake = Math.max(this.shake, f.shake); }
    this.fovPunch = Math.max(this.fovPunch || 0, f.fov);
  }
  // Hammer spin contacts (#99, hm-feel.js): grit slings off along the whirl, growing with the spin.
  hmSpinHit(e, p, y) {
    if (p.state !== 'charge' || typeof hmSpinFeel !== 'function') return;
    const W = WTYPES.hm, f = hmSpinFeel((p.t || 0) - (W.heavy.spinAt ?? 1.7), W.bat?.spinFull ?? 1.2), yaw = hmSpinYaw(p, e), weak = e.cls?.startsWith('weak') ? 'weak' : 'spark';
    this.slashes?.spawn(e.x, y, e.z, FX_COL.hm, f.len, f.roll, .13); this.slashes?.spawn(e.x, y, e.z, 0xffffff, f.len * .65, f.roll, .09);
    for (let i = 0; i < f.n; i++) { this.jet(weak, e.x, y, e.z, yaw, f.sp * (.7 + Math.random() * .6), .4, .55, f.up); if (i % 2 === 0) this.jet('dust', e.x, y, e.z, yaw, f.sp * .45, .5, .8, f.up * .5); }
    if (f.ring) this.rings?.spawn(e.x, Math.max(.1, y), e.z, 0xffffff, 1.9, .24);
    if (!this.reducedMotion) { this.impactStop = Math.max(this.impactStop || 0, f.stop); this.shake = Math.max(this.shake, f.shake); }
    this.fovPunch = Math.max(this.fovPunch || 0, f.fov);
  }
  // Bow arrow impact (#64, bow-hit.js): sparks punch out the far side along the flight, a tight ring, a short kick.
  bowArrowHit(e, p, y, charged) {
    if (typeof bowHitFeel !== 'function') return;
    const weak = e.cls?.startsWith('weak'), f = bowHitFeel(weak, charged), yaw = arrowYaw(p.x, p.z, e.x, e.z, p.yaw);
    for (let i = 0; i < f.jets; i++) this.jet(weak ? 'weak' : 'spark', e.x, y, e.z, yaw, f.sp * (.6 + Math.random() * .6), .28, .32);
    this.rings?.spawn(e.x, Math.max(.1, y), e.z, weak ? 0xffa24a : 0xffffff, f.ring, .18);
    if (!this.reducedMotion) { this.impactStop = Math.max(this.impactStop || 0, f.stop); this.shake = Math.max(this.shake, f.shake); }
    this.fovPunch = Math.max(this.fovPunch || 0, f.fov);
  }
  // Beast tracks (#65, tracks.js): footprints at the monster's leg spread, deeper when it charges.
  // Footfall dust (hunter-steps.js): a puff where each foot lands while the hunter runs.
  // Cold breath (hunter-breath.js): in cold air each breath is a puff, quicker and bigger the harder the hunter works.
  breathPuff(H, p, dt) {
    if (!this.coldAir || typeof breathTick !== 'function' || this.paused || !(dt > 0)) return;
    const hard = breathTick(H.breath || (H.breath = {}), p, dt); if (hard == null) return;
    const head = (H.gs || H.db || H.bow || H.ln)?.bones?.Head; if (!head) return;
    head.updateWorldMatrix(true, false); const v = head.getWorldPosition(this.breathV || (this.breathV = new THREE.Vector3()));
    const yaw = H.root?.rotation?.y ?? p.yaw, f = BREATH.ahead, n = this.reducedMotion ? 1 : Math.round(BREATH.n + (BREATH.nHard - BREATH.n) * hard);
    for (let i = 0; i < n; i++) this.jet('breath', v.x + Math.sin(yaw) * f, v.y - .04, v.z + Math.cos(yaw) * f, yaw, BREATH.sp + (BREATH.spHard - BREATH.sp) * hard, BREATH.life + (BREATH.lifeHard - BREATH.life) * hard, .5);
  }
  stepDust(H, p, dt) {
    if (typeof stepLandings !== 'function' || this.paused || !(dt > 0)) return;
    const fast = (p.spr || 0) > 0;
    for (const f of stepLandings(H, p, dt)) { this.burst('dust', f.x, .05, f.z, this.reducedMotion ? 1 : fast ? STEPS.nFast : STEPS.n, fast ? 1.6 : 1.1, .38, 2); if (typeof printOf === 'function') this.printsV?.add(printOf(f.x, f.z, p.yaw)); }
    this.rollDust?.(H, p);
  }
  // Roll dust (roll-dust.js): push-off, shoulder and landing puffs on every roll (not the dive).
  rollDust(H, p) {
    if (typeof rollBeats !== 'function') return;
    if (p.state !== 'roll' || p.dv) { H.rollT = -1; return; }
    const prev = (H.rollT ?? -1) > p.t ? -1 : (H.rollT ?? -1);
    for (const b of rollBeats(prev, p.t)) { const f = beatSpot(p, b); this.burst('dust', f.x, .06, f.z, this.reducedMotion ? 1 : b.n, b.sp, ROLL_DUST.life, 2); if (b.back < 0 && typeof printOf === 'function') this.printsV?.add(printOf(f.x, f.z, p.yaw, true)); }
    H.rollT = p.t;
  }
  // Turn lean (hunter-lean.js): a running hunter leans into turns.
  leanClear(H) { if (typeof clearLean === 'function') clearLean(H); }
  leanPose(H, p, dt) { if (typeof settleLean === 'function' && settleLean(H, p, dt, this.reducedMotion) > 0 && !(H.victory?.w > 0)) H.db?.fox?.(p, this.clock); }
  // Out of breath (hunter-tired.js): low stamina hunches the hunter and heaves for breath.
  tiredClear(H) { if (typeof clearTired === 'function') clearTired(H); }
  tiredPose(H, p, dt) { if (typeof settleTired === 'function' && settleTired(H, p, dt, this.reducedMotion) > 0) H.db?.fox?.(p, this.clock); }
  // Bounce off a hard part (dull-bounce.js): the local melee blade glances back.
  dullHit(e, p) {
    if (typeof isDull !== 'function' || !isDull(e) || !(bounceWeight(p.weapon) > 0)) return;
    const w = p.shellAt!=null && p.state==='atk' && this.sim?.q?.mon==='crab' ? 1.65 : bounceWeight(p.weapon); this.bounceAt = this.clock; this.bounceW = w;
    const y = Math.max(.3, e.y - .5), back = Math.atan2(p.x - e.x, p.z - e.z);
    for (let i = 0; i < BOUNCE.sparks; i++) this.jet('breath', e.x, y, e.z, back, 5 + Math.random() * 4, .28, 1.1, 1.5);
    this.rings?.spawn(e.x, y, e.z, 0xd8dde6, .7, .14);
    // #96: steel on hide, the recorded blade clink for the blades (the hammer has its own cues).
    if (p.weapon === 'db' || p.weapon === 'kt') sfx('db_clink', { volume: .25 + .6 * w });
    this.impactStop = Math.max(this.impactStop || 0, BOUNCE.stop * w); this.shake = Math.max(this.shake || 0, BOUNCE.shake * w);
  }
  bounceClear(H) { if (typeof clearBounce === 'function') clearBounce(H); }
  bouncePose(H) { if (typeof settleBounce !== 'function' || H !== this.H || this.bounceAt === undefined) return; if (settleBounce(H, this.bounceW || 0, this.clock - this.bounceAt, this.reducedMotion) > 0) H.db?.fox?.(this.p, this.clock); }
  bounceRoot() {
    if (typeof bouncePush !== 'function' || this.bounceAt === undefined || !this.H?.root) return;
    const d = bouncePush(this.bounceW || 0, this.clock - this.bounceAt, this.reducedMotion); if (!d) return;
    const R = this.H.root, y = R.rotation.y; R.position.x -= Math.sin(y) * d; R.position.z -= Math.cos(y) * d;
  }
  // Hit flinch (hunter-flinch.js): the short hit stagger throws the upper body the way the blow pushed.
  flinchClear(H) { if (typeof clearFlinch === 'function') clearFlinch(H); }
  flinchPose(H, p) { if (typeof settleFlinch === 'function' && settleFlinch(H, p, this.reducedMotion) > 0) H.db?.fox?.(p, this.clock); }
  // Roar brace (hunter-brace.js): a free hunter near a roaring beast throws an arm up and hunches.
  braceClear(H) { if (typeof clearBrace === 'function') clearBrace(H); }
  bracePose(H, p, dt) { if (typeof settleBrace === 'function' && settleBrace(H, p, this.m, dt, this.reducedMotion) > 0) H.db?.fox?.(p, this.clock); }
  // Victory pose (hunter-victory.js): after a won hunt's kill a free hunter raises the weapon.
  victoryClear(H) { if (typeof clearVictory === 'function') clearVictory(H); }
  victoryPose(H, p, dt) {
    if (typeof settleVictory !== 'function') return;
    const won = !!(this.sim?.win && this.m?.state === 'dead');
    if (won && this.victoryAt === undefined) this.victoryAt = this.clock; else if (!won) this.victoryAt = undefined;
    if (settleVictory(H, p, dt, won, won ? this.clock - this.victoryAt : 0, this.reducedMotion) > 0) H.db?.fox?.(p, this.clock);
  }
  // Beast recoil (beast-recoil.js): the local hunter's hit shoves the drawn body away on a spring.
  recoilHit(e, p) {
    if (e.iv) return; // the intruder took it
    if (this.reducedMotion || typeof recoilKick !== 'function') return;
    const m = this.m; if (!m || m.state === 'dead' || m.state === 'topple' || m.hidden || m.under) return;
    const cls = String(e.cls || '').split(' ');
    const w = recoilWeight(p.weapon, p.cur?.mv ?? p.mv ?? 1, { finisher: !!e.finisher, weak: cls.includes('weak') });
    recoilKick(this.recoil ??= newRecoil(), p.x, p.z, e.x, e.z, w, this.def?.scale || 1);
  }
  // Beast hit flash (mon-flash.js): the local hunter's hit lights the beast's skin for a blink.
  monFlashHit(e) {
    if (typeof MonFlash !== 'function') return;
    if (e.iv) { this.ivFlashV?.hit(this.intrV?.G?.root, flashKind(e.cls, !!e.finisher)); return; }
    const m = this.m; if (!m || m.state === 'dead' || m.hidden || m.under || !this.G?.root) return;
    (this.monFlashV ??= new MonFlash(THREE.Color)).hit(this.G.root, flashKind(e.cls, !!e.finisher));
  }
  // Add the tint to the beast's materials once they appear (one shader build, at hunt start).
  monFlashPrep() {
    if (typeof MonFlash !== 'function' || !this.G?.root || this.clock < (this.monFlashNext || 0)) return;
    this.monFlashNext = this.clock + 1; (this.monFlashV ??= new MonFlash(THREE.Color)).prepare(this.G.root);
  }
  // The intruder of an elite hunt (intruder.js): load it early, draw it, and say what is going on.
  intruderTick(dt, alpha = 1) {
    const s = this.sim, m = s?.m; if (!m?.ivk && !m?.iv && !this.intrV) return;
    if (!this.intrV) {
      if (m.ivd && !m.iv || this.over || this.practice || this.session && !this.session.initialized) return;
      if (!s.network) s.ivHold = true; // solo: it does not come before its model is here
      if (!m.iv && s.clock < 4) return;
      this.intrV = new IntruderView(this.scene, m.iv?.k || m.ivk); return;
    }
    const V = this.intrV;
    // A resumed or late screen may learn that another beast is coming.
    if ((m.iv?.k || m.ivk) !== V.k && !(m.ivd === V.k)) { V.dispose(); this.intrV = null; return; }
    if (V.ready && !V.warm) {
      V.warm = true; if (!s.network) s.ivHold = false; this.contactShadows?.attach(V.G, V.m, V.def); void preloadMonster(V.k);
      V.G.root.traverse((o) => { if (o.isMesh) o.castShadow = !!this.r.shadowMap?.enabled; });
      if (typeof MonFlash === 'function') (this.ivFlashV = new MonFlash(THREE.Color)).prepare(V.G.root);
      try { V.G.root.visible = true; this.r.compile?.(V.G.root, this.cam, this.scene); } catch { /* drawn uncompiled */ } V.G.root.visible = false;
    }
    if (m.ivd && !m.iv) { V.dispose(); this.intrV = null; return; }
    this.ivFlashV?.update(dt);
    const now = V.update(this.previous?.m?.iv, m.iv, this.previous?.m || m, m, alpha, dt), q = quarryView(m, this.q.mon);
    if (q && this.G.root) { this.G.root.position.x -= m.iv.dx * q.back; this.G.root.position.z -= m.iv.dz * q.back; }
    if (m.iv && !this.ivTold) { this.ivTold = true; this.ui.intruder?.('iv_warn', 'bad', m.iv.k, this.q.mon); }
    if (!now || now === 'in' || this.over) return;
    if (now === 'land') this.beastCry(V.k); else this.ui.intruder?.('iv_' + now, now === 'prov' ? 'bad' : 'good', V.k, this.q.mon);
    if (now === 'l' || now === 'prov') this.beastCry(V.k);
  }
  beastCry(k) { if (this.paused || typeof document !== 'undefined' && document.hidden) return; if (monsterSfx(k, 'roar') !== 'sample') sfx('roar', { pitch: .82 }); }
  beastRecoil(dt) {
    const r = this.recoil, R = this.G?.root; if (!r || !R || typeof recoilStep !== 'function') return;
    const m = this.m; if (!m || m.state === 'dead' || m.state === 'topple') { r.x = r.z = r.vx = r.vz = 0; R.rotation.x = R.rotation.z = 0; return; }
    recoilStep(r, this.paused ? 0 : dt); const q = recoilPose(r, R.rotation.y);
    R.rotation.order = 'YXZ'; R.position.x += q.x; R.position.z += q.z; R.position.y += q.y; R.rotation.x = q.pitch; R.rotation.z = q.roll;
  }
  // Ground birds (#86): flocks fly up when the beast roars, charges or comes close, or a hunter runs up.
  birdsTick(dt) {
    const B = this.birdsV, m = this.sim?.m; if (!B || !(dt > 0)) return;
    const last = this.birdAt || (this.birdAt = new Map()), hs = [];
    for (const p of this.sim.players || []) { if (!p || p.dead) continue; const o = last.get(p.id); hs.push({ x: p.x, z: p.z, moving: !!o && Math.hypot(p.x - o.x, p.z - o.z) / dt > 2.5 }); last.set(p.id, { x: p.x, z: p.z }); }
    const o = last.get('_m'), spd = m && o ? Math.hypot(m.x - o.x, m.z - o.z) / dt : 0; if (m) last.set('_m', { x: m.x, z: m.z });
    B.update(m ? { x: m.x, z: m.z, state: m.state, spd, dead: m.hp <= 0, hidden: (m.y || 0) < -.5 } : null, hs, this.clock || 0, dt);
  }
  trackBeast(dt) {
    const m = this.sim?.m, T = this.tracksV; if (!m || !T || !(dt > 0)) return;
    const prev = this.trackAt, spd = prev ? Math.hypot(m.x - prev.x, m.z - prev.z) / dt : 0; this.trackAt = { x: m.x, z: m.z };
    T.update(m, this.def?.dims?.legX, this.def?.scale || 1, dt, spd);
  }
  // Katana parry (#60): steel on steel in front of the hunter, not a dodge ring at the feet.
  ktParryFx(e) {
    const p = this.p, f = parryClash(e.x ?? p.x, e.z ?? p.z, e.sx, e.sz, p.yaw);
    for (const s of f.streaks) this.slashes?.spawn(f.x, f.y, f.z, s.white ? 0xffffff : 0x48edff, s.len, s.roll, .22);
    for (const y of f.jets) for (let i = 0; i < 5; i++) this.jet('spark', f.x, f.y, f.z, y, 7 * (.6 + Math.random() * .7), .28, .5);
    this.burst('spark', f.x, f.y, f.z, 10, 5, .25, 1);
    if (!this.reducedMotion) { this.impactStop = Math.max(this.impactStop || 0, f.stop); this.shake = Math.max(this.shake, f.shake); }
    this.fovPunch = Math.max(this.fovPunch || 0, f.fov);
  }
  // Hunter spirit (2026-12-16): the bar under stamina, its key hint, the touch button,
  // and the release burst. The stand's aura sparks come from the sim (spirit.js).
  // Shock trap button: shown only while a carried trap waits to be set (solo).
  trapHud(p) {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    const b = this.trapBtn ??= document.querySelector('.tb[data-act=trap]'); if (!b) return;
    const show = !!p?.trap && !this.sim.network && !this.over; if (b.hidden === show) b.hidden = !show;
  }
  // Weakness oil: the flask count, or the seconds left while the coat lasts (glowing).
  oilHud(p) {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    const b = this.oilBtn ??= document.querySelector('.tb[data-act=oil]'); if (!b || !b.dataset) return;
    const left = p?.oilT > this.sim.clock ? Math.ceil(p.oilT - this.sim.clock) : 0, show = ((p?.oil | 0) > 0 || left > 0) && !this.sim.network && !this.over;
    if (b.hidden === show) b.hidden = !show; if (!show) return;
    const n = left ? left + 's' : String(p.oil); if (b.dataset.n !== n) b.dataset.n = n; b.classList?.toggle('on', left > 0);
  }
  // Barrel bomb: how many are left, shown only while some are.
  bombHud(p) {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    const b = this.bombBtn ??= document.querySelector('.tb[data-act=bomb]'); if (!b || !b.dataset) return;
    const show = (p?.bomb | 0) > 0 && !this.sim.network && !this.over; if (b.hidden === show) b.hidden = !show; if (!show) return;
    const n = String(p.bomb); if (b.dataset.n !== n) b.dataset.n = n;
  }
  flashHud(p) {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    const b = this.flashBtn ??= document.querySelector('.tb[data-act=flash]'); if (!b) return;
    const show = (p?.flash | 0) > 0 && !this.sim.network && !this.over; if (b.hidden === show) b.hidden = !show;
    if (show && b.dataset && b.dataset.n !== String(p.flash)) b.dataset.n = String(p.flash);
  }
  spiritHud(p) {
    if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
    const bar = this.spBar ??= document.getElementById('spBar'), fill = this.spFill ??= document.getElementById('spFill');
    if (!bar?.classList || !fill?.style) return;
    const on = spiritOn(p, this.sim.clock), full = !on && spiritFull(p);
    fill.style.width = (on ? (p.spT - this.sim.clock) / SPIRIT.dur * 100 : (p.sp || 0) / SPIRIT.max * 100) + '%';
    bar.classList.toggle('on', on); bar.classList.toggle('full', full);
    if (full) { const k = this.spKey ??= document.getElementById('spKey'); if (k) k.textContent = tr(this.spTouch ??= !!globalThis.matchMedia?.('(pointer:coarse)').matches ? 'spirit_key_t' : 'spirit_key'); }
    const b = this.spBtn ??= document.querySelector?.('.tb[data-act=spirit]'); b?.classList?.toggle('ready', full);
  }
  // Spirit stand feel (spirit-feel.js): heavier blows and a gold glow while the stand runs.
  spiritHit(e, p) {
    if (typeof spiritHitFeel !== 'function' || !spiritOn(p, this.sim.clock)) return;
    const y = Math.max(.1, e.y - .5); this.rings?.spawn(e.x, y, e.z, SPIRIT_FEEL.col, SPIRIT_FEEL.ring, .22); this.slashes?.spawn(e.x, e.y - .4, e.z, SPIRIT_FEEL.col, 2.2);
    if (this.reducedMotion) return;
    this.spiritBoost = true; // applied after the weapon's own stop and shake, in spiritGlowTick
  }
  spiritGlowTick() {
    if (typeof spiritGlow !== 'function' || typeof MonFlash !== 'function' || this.session || !this.H?.root || !this.p) return;
    if (this.spiritBoost) { this.spiritBoost = false; const f = spiritHitFeel(this.impactStop || 0, this.shake || 0); this.impactStop = f.stop; this.shake = f.shake; }
    const k = spiritGlow(spiritOn(this.p, this.sim.clock), this.clock, this.reducedMotion);
    // The tint goes onto the hunter's materials early (one shader build near the hunt's start), not when the stand begins.
    const v = this.spiritV ??= new MonFlash(THREE.Color);
    if (this.clock >= (this.spiritPrepAt || 0)) { this.spiritPrepAt = this.clock + 5; v.prepare(this.H.root); v.uniforms.uHitCol.value.setHex(SPIRIT_FEEL.col); }
    v.uniforms.uHit.value = k;
  }
  spiritFx(e) {
    const p = this.p; screenTint('counter');
    this.rings?.spawn(p.x, .1, p.z, FX_COL.counter, 4.2, .6); this.rings?.spawn(p.x, .1, p.z, 0xfff3b0, 2.4, .4);
    this.ui.dmg(new THREE.Vector3(p.x, 2.8, p.z).project(this.cam), tr('spirit'), 'counter');
    this.fovPunch = Math.max(this.fovPunch || 0, 2.4); this.shake = Math.max(this.shake, .3);
  }
  // Topple finisher (finish.js): a gold flash and the word at the hunter as the blow starts.
  finishFx() {
    const p = this.p; screenTint('counter');
    this.rings?.spawn(p.x, .1, p.z, 0xffd257, 3.2, .45);
    this.ui.dmg(new THREE.Vector3(p.x, 2.8, p.z).project(this.cam), tr('fin_go'), 'counter');
    this.fovPunch = Math.max(this.fovPunch || 0, 1.8);
  }
  // Gold mark above the toppled beast's head while the local hunter can swing the finisher.
  finishSpot() {
    const s = this.sim, p = this.p; if (!s?.finishReady || !p || !s.finishReady(p)) return null;
    const c = finishPart(s.mParts()); if (!c) return null; const top = s.partBand?.(c.n)?.[1] ?? 2;
    if (!this.finHinted && !this.practice) this.finHint();
    return { x: c.x, y: top + .9, z: c.z };
  }
  finHint() { this.finHinted = true; let n = 0; try { n = +localStorage.getItem('bh_fin_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_fin_hint', String(n + 1)); } catch {} this.ui?.toast('fin_hint', 'good'); } }
  counterFx(e) {
    const p = this.p; screenTint('counter');
    this.rings?.spawn(p.x, .1, p.z, FX_COL.counter, 2.6, .4);
    if(p.weapon==='bow'||p.weapon==='kt')this.burst('counter',p.x,1.2,p.z,12,6,.45,4);
    else this.burst('counter', p.x, 1.2, p.z, 5, 4, .29, 3);
    this.ui.dmg(new THREE.Vector3(p.x, 2.6, p.z).project(this.cam), tr('counter'), 'counter');
    if(!this.reducedMotion && !['gs','ln'].includes(p.weapon))this.fovPunch = Math.max(this.fovPunch || 0, 1.6); this.counterUntil = this.clock + 2.2;
  }
  // Hammer knock-out: a heavy ring and stars at the monster's head.
  // Hammer head blows: the knockout meter grew, so mark it at the head and keep the stars up.
  dazeHit() {
    const m = this.sim.m; if (!m || !(m.koTh > 0)) return;
    const ko = m.ko || 0, prev = this.dazeKo ?? 0; this.dazeKo = ko;
    if (!(ko > prev)) return;
    const f = Math.min(1, ko / m.koTh), hd = this.sim.mParts?.().find(q => q.n === 'head'); this.dazeAt = this.clock;
    if (!hd) return;
    const y = this.sim.hitY('head'), k = dazeHitFeel(f);
    this.rings?.spawn(hd.x, y, hd.z, 0xffd84a, k.ring, .26);
    this.burst('spark', hd.x, y + .3, hd.z, 6 + Math.round(f * 8), 4, .45, 2);
    if (!this.reducedMotion) { this.impactStop = Math.max(this.impactStop || 0, k.stop); this.shake = Math.max(this.shake, k.shake); }
  }
  dazeView(dt) {
    const m = this.sim.m, hd = m && m.state !== 'dead' && this.p?.weapon === 'hm' ? this.sim.mParts?.().find(q => q.n === 'head') : null;
    if (m && !(m.ko > 0)) this.dazeKo = 0;
    const n = hd ? dazeStars(m.ko, m.koTh) : 0, a = n ? dazeAlpha(this.clock - (this.dazeAt ?? -99)) : 0;
    if (!a) { if (this.dazeG) this.dazeG.visible = false; return; }
    if (!this.dazeG) {
      const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .42 : 1, t = i / 10 * TAU; sh[i ? 'lineTo' : 'moveTo'](Math.sin(t) * r, Math.cos(t) * r); }
      const geo = new THREE.ShapeGeometry(sh); this.dazeG = new THREE.Group(); this.dazeG.renderOrder = 5;
      for (let i = 0; i < 3; i++) this.dazeG.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, depthTest: false, side: THREE.DoubleSide })));
      this.scene.add(this.dazeG);
    }
    const f = Math.min(1, m.ko / m.koTh), sc = this.def?.scale || 1, r = DAZE.r * Math.min(2.2, Math.max(.8, sc)), y = this.sim.hitY('head') + .55 * Math.min(1.6, Math.max(.8, sc));
    this.dazeG.visible = true; this.dazeSpinA = (this.dazeSpinA || 0) + dazeSpin(f) * (dt || 0);
    this.dazeG.children.forEach((s, i) => {
      s.visible = i < n; const t = this.dazeSpinA + i * TAU / 3;
      s.position.set(hd.x + Math.sin(t) * r, y + Math.sin(t * 2) * .08, hd.z + Math.cos(t) * r);
      s.quaternion.copy(this.cam.quaternion); s.scale.setScalar(DAZE.size * (1 + f * .5) * (1 + Math.sin(this.clock * 9 + i) * .12));
      s.material.opacity = a; s.material.color.setHex(f >= 2 / 3 ? 0xfff1a0 : 0xffd84a);
    });
  }
  koFx(e) {
    const d = this.def?.dims; if (!d || !this.m) return;
    const [x, z] = this.mPt(0, d.headZ + .6), y = d.h * this.def.scale * .9;
    this.rings?.spawn(x, .1, z, FX_COL.ko, 4.2, .6); this.rings?.spawn(x, .1, z, 0xffffff, 2.4, .35);
    this.burst('counter', x, y, z, 18, 5, .8, 1); this.burst('dust', x, .2, z, 14, 4, .6);
    this.shake = Math.max(this.shake, .7);
    if (e.playerId === this.localId) { this.impactStop = Math.max(this.impactStop || 0, .12); this.fovPunch = Math.max(this.fovPunch || 0, 2); }
  }
  // Lance block: sparks off the shield face; a perfect guard gets the full just-dodge flash.
  guardFx(e) {
    const p = this.sim.players.find(q => q.id === e.playerId); if (!p || p.weapon !== 'ln') return;
    const x = p.x + Math.sin(p.yaw) * .8, z = p.z + Math.cos(p.yaw) * .8;
    if (e.just && e.playerId === this.localId) { this.justFx(e); this.rings?.spawn(x, 1, z, FX_COL.ln, 1.6, .3); }
    this.burst('spark', x, 1.1, z, e.just ? 16 : 8, e.just ? 7 : 5, .35, 3);
  }
  // Per-weapon hit feel for the local hunter's own hits (sim already pauses
  // the fixed clock by move value; this adds the view: marks, sparks, camera).
  // The killing blow: hit-stop, white and gold shock rings, a burst of sparks and dust.
  deathFx() {
    const m = this.m, p = this.p, d = this.def?.dims; if (!m || !d) return;
    const sc = this.def.scale || 1, y = d.h * sc * .6, r = (d.bw || 1.2) * sc;
    let dx = m.x - (p?.x ?? m.x), dz = m.z - (p?.z ?? m.z - 1); const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    this.deathFxT = 0; this.deathShove = { x: dx * DEATH.shove * r, z: dz * DEATH.shove * r, h: DEATH.lift * Math.min(1.6, sc), landed: false,
      // Skinned bodies land when their death clip meets the floor; coded rigs after DEATH.air.
      air: this.G?.motion?.deathHit || DEATH.air };
    this.impactStop = Math.max(this.impactStop || 0, DEATH.stop); this.shake = Math.max(this.shake, 1.5); this.fovPunch = Math.max(this.fovPunch || 0, 5);
    this.rings?.spawn(m.x, y, m.z, 0xffffff, r * 3.2, .5); this.rings?.spawn(m.x, .15, m.z, FX_COL.ko, r * 4.5, .75); this.rings?.spawn(m.x, .15, m.z, FX_COL.counter, r * 6.5, 1);
    this.slashes?.spawn(m.x, y, m.z, 0xffffff, 5 * sc, Math.atan2(dz, dx) + Math.PI / 2, .3); this.slashes?.spawn(m.x, y, m.z, FX_COL.counter, 4 * sc, Math.atan2(dz, dx) + 1.1, .26);
    this.burst('counter', m.x, y, m.z, 30, 11, .9, 4); this.burst('spark', m.x, y, m.z, 26, 13, .6, 7); this.burst('dust', m.x, .5, m.z, 24, 7, .9);
  }
  // The body hits the ground.
  deathLand(x, z) {
    const d = this.def?.dims; if (!d) return; const r = (d.bw || 1.2) * (this.def.scale || 1);
    this.rings?.spawn(x, .12, z, 0xd8c49a, r * 3.6, .6); this.rings?.spawn(x, .12, z, 0xffffff, r * 2.2, .35);
    this.burst('dust', x, .3, z, 40, 9, 1.1, 5); this.burst('spark', x, .3, z, 10, 6, .4);
    this.shake = Math.max(this.shake, 1.1); this.fovPunch = Math.max(this.fovPunch || 0, 2.4); this.impactStop = Math.max(this.impactStop || 0, .06);
    this.gsSound?.emit('stomp', { x, z }, this.p); this.gsSound?.emit('gs_hit_part', { x, z }, this.p, { volume: .7 });
  }
  weaponHitFeel(e) {
    const p = this.p; if (!p || !this.parts) return;
    this.recoilHit?.(e, p);
    this.monFlashHit?.(e);
    this.spiritHit?.(e, p);
    this.dullHit?.(e, p);
    if (p.counter && p.cur?.orbit) return; // One short alternating cut per sample in counterContact.
    const weakHit = !p.cur?.bash && String(e.cls||'').split(' ').includes('weak');
    if ((weakHit || e.finisher) && this.clock >= (this.criticalFxAt || 0)) {
      this.criticalFxAt = this.clock + .10;
      this.slashes?.spawn(e.x,e.y-.35,e.z,0xffe3a0,e.finisher?3.2:2.1);
      this.rings?.spawn(e.x,Math.max(.1,e.y-.5),e.z,0xffd376,e.finisher?2.6:1.5,.22);
      if (!this.reducedMotion) { this.impactStop=Math.max(this.impactStop||0,e.finisher?.12:.055); this.shake=Math.max(this.shake,e.finisher?.45:.20); this.fovPunch=Math.max(this.fovPunch||0,e.finisher?1.5:.65); }
    }
    const counter = (this.counterUntil || 0) > this.clock && (p.counter || p.weapon === 'bow'), y = e.y - .6;
    if (counter && p.weapon==='bow') { this.slashes?.spawn(e.x, y, e.z, FX_COL.counter, 3.2); this.slashes?.spawn(e.x, y, e.z, 0xffffff, 2.4); this.burst('counter', e.x, y, e.z, 14, 9, .5, 6); this.impactStop = Math.max(this.impactStop || 0, .1); this.shake = Math.max(this.shake, .6); this.fovPunch = Math.max(this.fovPunch || 0, 1.8); this.counterUntil = 0; }
    if (p.weapon === 'gs') return this.gsHitFeel(e);
    if (p.weapon === 'hm') {
      // Blunt: no blood streaks, a flat crush ring and a hard stop on big blows.
      const mv = p.cur?.mv ?? p.mv ?? 1, bat = p.combo === -2, big = mv >= 1.5 || p.combo === -1 || bat;
      if ((bat || e.finisher) && !this.reducedMotion && wornTrophy(this.save)==='plume') {
        this.burst('feather',e.x,y+.25,e.z,14,7,.65,3);
        for(let i=0;i<3;i++)this.slashes?.spawn(e.x,y+i*.42,e.z, i===1?0xffd277:0x74eaff,3.9-i*.7,p.yaw+i*.27,.28);
      }
      // Bat: a flat streak along the swing and a long stop, the blow that sends it reeling.
      if (bat) { const ang = Math.atan2(Math.cos(p.yaw), Math.sin(p.yaw)); this.slashes?.spawn(e.x, y, e.z, FX_COL.hm, 3.4, ang + Math.PI / 2, .14); this.slashes?.spawn(e.x, y, e.z, 0xffffff, 2.4, ang + Math.PI / 2, .1); this.rings?.spawn(e.x, Math.max(.1, y), e.z, 0xffffff, 3.2, .4); this.burst('counter', e.x, y, e.z, 12, 9, .5, 4); }
      this.burst(e.cls?.startsWith('weak') ? 'weak' : 'spark', e.x, y, e.z, big ? 16 : 9, big ? 8 : 6, .4, 5);
      this.burst('dust', e.x, y, e.z, big ? 10 : 5, big ? 5 : 3, .6);
      this.rings?.spawn(e.x, Math.max(.1, y), e.z, FX_COL.hm, big ? 2.4 : 1.5, big ? .35 : .22);
      this.shake = Math.max(this.shake, .25 + mv * .18); this.fovPunch = Math.max(this.fovPunch || 0, .6 + mv * .5);
      this.impactStop = Math.max(this.impactStop || 0, bat ? .14 : big ? .07 : p.state === "charge" ? 0 : .035); if (bat) { this.shake = Math.max(this.shake, 1); this.fovPunch = Math.max(this.fovPunch || 0, 2.6); }
      this.dazeHit?.();
      this.hmLightHit?.(e, p, y);
      this.hmSpinHit?.(e, p, y);
    } else if (p.weapon === 'ln' && p.cur?.bash) {
      // A broad front from the rim of the shield, not a lance-tip streak.
      this.rings?.spawn(p.x+Math.sin(p.yaw)*.86,1.24,p.z+Math.cos(p.yaw)*.86,0xf0ffff,1.68,.18);
      if(!this.reducedMotion)this.impactStop=Math.max(this.impactStop||0,.075);
    } else if (p.weapon === 'ln') {
      // Pierce: a short streak along the thrust line and tight sparks.
      // The third (upward) thrust closes the combo: a bigger streak, a ring and a harder stop.
      const dash = p.combo === -1, hi = p.cur?.sw === 'thrustHi', ang = Math.atan2(Math.cos(p.yaw), Math.sin(p.yaw));
      this.slashes?.spawn(e.x, y, e.z, dash ? FX_COL.lnDash : FX_COL.ln, dash ? 3 : hi ? 3 : 2.4, hi ? ang + .9 : ang, .16);
      this.slashes?.spawn(e.x, y, e.z, 0xffffff, dash ? 2 : hi ? 2 : 1.5, hi ? ang + .9 : ang, .1);
      // Pierce: a tight ring at the point and sparks jetting out behind the target.
      this.rings?.spawn(e.x, Math.max(.1, y), e.z, dash ? FX_COL.lnDash : FX_COL.ln, hi ? 2.2 : dash ? 1.8 : 1.3, hi ? .32 : .2);
      if (hi) this.rings?.spawn(e.x, Math.max(.1, y), e.z, 0xffffff, 1.3, .2);
      for (let i = 0; i < (hi ? 8 : 5); i++) this.jet(e.cls?.startsWith('weak') ? 'weak' : 'spark', e.x, y, e.z, p.yaw, (hi ? 12 : 9) * (.6 + Math.random() * .6), .3, .4);
      this.burst(e.cls?.startsWith('weak') ? 'weak' : 'spark', e.x, y, e.z, dash ? 12 : hi ? 16 : 9, 8, .35, 4);
      if (!e.cls?.startsWith('weak')) this.burst('blood', e.x, y, e.z, hi ? 7 : 4, 5, .5);
      this.shake = Math.max(this.shake, dash ? .32 : hi ? .55 : .26); this.fovPunch = Math.max(this.fovPunch || 0, dash ? 1.1 : hi ? 1.8 : .7);
      this.impactStop = Math.max(this.impactStop || 0, dash ? .045 : hi ? .1 : .045);
    } else if (p.weapon === 'kt') {
      const cross=p.cur?.riposte,draw=p.cur?.draw;
      const iai=p.cur?.drawCounter,load=p.frac||0;
      const chain=!(cross||draw||iai)?ktChainFeel(e.comboStage,p.cur?.sw):null;
      // B branches (#55): the thrust streaks along the stab and sparks jet out behind; the sweep cuts a wide flat line.
      const tsuki=chain&&p.combo===3, sweep=chain&&p.combo===4;
      const size=iai?7.7+1.6*load:cross?6.3:draw?3.4+3.8*load:tsuki?3:sweep?chain.size*1.45:chain.size;
      const angle=iai||draw?-.31:cross?-.19:tsuki?Math.atan2(Math.cos(p.yaw),Math.sin(p.yaw)):sweep?.08:chain.roll;
      this.slashes?.spawn(e.x,y,e.z,iai?0xffbc54:0xcafaff,size,angle,iai ? .23 : .17);
      if(tsuki) for(let i=0;i<7;i++) this.jet('spark',e.x,y,e.z,p.yaw,9*(.6+Math.random()*.6),.3,.35);
      if(sweep) this.rings?.spawn(e.x,Math.max(.1,y),e.z,0xcafaff,2.3,.26);
      if(chain){
        // Chain cuts land harder each step; a falling cut stands its streak up with a white edge.
        if(chain.edge) this.slashes?.spawn(e.x,y,e.z,0xffffff,size*.78,angle,.11);
        if(chain.ring) this.rings?.spawn(e.x,Math.max(.1,y),e.z,0xcafaff,2.1,.26);
        this.burst('spark',e.x,y,e.z,chain.sparks-7,7,.3,3);
        this.shake=Math.max(this.shake,chain.shake); this.impactStop=Math.max(this.impactStop||0,chain.stop); this.fovPunch=Math.max(this.fovPunch||0,chain.fov);
      }
      if(cross||draw){
        this.slashes?.spawn(e.x,y,e.z,0xffffff,size*.83,angle,.1);
        if(!this.reducedMotion){
          this.shake=Math.max(this.shake,iai ? .58 : cross ? .34 : .15+.32*load);
          this.impactStop=Math.max(this.impactStop||0,iai ? .108 : cross ? .072 : .034+.059*load);
        }
      }
      this.burst('spark',e.x,y,e.z,7,6,.28,3);
    } else if (p.weapon === 'db') {
      const spin = p.cur?.sw === 'spin', col = spin ? FX_COL.dbSpin : FX_COL.db;
      // Marks follow the cut: blades take turns, the chain lands harder, a closing hit stops short (db-feel.js).
      const f = typeof dbChainFeel === 'function' ? dbChainFeel(e.comboStage, p.cur?.sw, p.hits, p.cur?.multi, p.cur?.dance ? (p.dl | 0) || 1 : 0) : null;
      // The quick-B double thrust (#54) pierces: two short streaks along the thrust and sparks jetting out behind.
      // The double rising cut (#97) that alternates with it opens a tall V of streaks instead.
      const rise = p.combo === 3 && !p.cur?.dance && this.H?.db?.dance?.move === 'dbRise';
      const thrust = p.combo === 3 && !p.cur?.dance && !rise;
      if (rise) { for (const k of [-1, 1]) this.slashes?.spawn(e.x, y, e.z, k > 0 ? 0xffffff : col, 2.6, .95 * k, .14); this.rings?.spawn(e.x, Math.max(.1, y), e.z, col, 1.6, .22); }
      if (thrust) { const ang = Math.atan2(Math.cos(p.yaw), Math.sin(p.yaw)); for (const k of [-1, 1]) this.slashes?.spawn(e.x + Math.cos(p.yaw) * .18 * k, y + .08 * k, e.z - Math.sin(p.yaw) * .18 * k, k > 0 ? 0xffffff : col, 2.4, ang, .14); this.rings?.spawn(e.x, Math.max(.1, y), e.z, col, 1.5, .22); for (let i = 0; i < 6; i++) this.jet('spark', e.x, y, e.z, p.yaw, 8 * (.6 + Math.random() * .6), .3, .35); }
      else if (f) { for (const m of f.marks) this.slashes?.spawn(e.x, y, e.z, m.white ? 0xffffff : col, m.size, m.roll, m.white ? .11 : .15); if (f.ring) this.rings?.spawn(e.x, Math.max(.1, y), e.z, col, f.ring, .26); }
      this.burst(e.cls?.startsWith('weak') ? 'weak' : 'spark', e.x, y, e.z, f ? f.sparks : 6, f?.close ? 8 : 6, .3, 6);
      this.shake = Math.max(this.shake, f ? f.shake : .12); this.fovPunch = Math.max(this.fovPunch || 0, f ? f.fov : .35);
      if (!this.reducedMotion && (f ? f.stop : !spin && .025)) this.impactStop = Math.max(this.impactStop || 0, f ? f.stop : .025);
    } else if (p.weapon === 'bow') {
      const mv = p.mv || .5, charged = mv >= 1.2;
      this.bowArrowHit?.(e, p, y, charged);
      this.burst(e.cls?.startsWith('weak') ? 'weak' : 'spark', e.x, y, e.z, charged ? 14 : 5, charged ? 8 : 4, .35, 6);
      if (charged) { this.rings?.spawn(e.x, Math.max(.1, y), e.z, FX_COL.bowCharged, 1.4 + mv * .4, .3); this.slashes?.spawn(e.x, y, e.z, FX_COL.bowCharged, 1.2 + mv * .4); this.impactStop = Math.max(this.impactStop || 0, .03 + mv * .015); this.fovPunch = Math.max(this.fovPunch || 0, .5 + mv * .3); this.shake = Math.max(this.shake, .15 + mv * .1); }
    }
  }
  gsHitFeel(e) {
    const p = this.p; if (!p || p.weapon !== 'gs' || !this.parts) return;
    const mv = p.cur?.mv || 1, big = mv >= 1.5 || p.combo === -1, y = e.y - .6;
    this.burst(e.cls?.startsWith('weak') ? 'weak' : 'spark', e.x, y, e.z, big ? 14 : 8, big ? 9 : 6, .4, 6);
    this.burst('blood', e.x, y, e.z, big ? 8 : 4, big ? 6 : 4, .55);
    this.shake = Math.max(this.shake, .3 + mv * .22);
    this.fovPunch = Math.max(this.fovPunch || 0, .7 + mv * .6);
    if (big && p.combo !== -1 && this.gsImpacts) this.gsImpacts.spawn({ ...p, frac: .4 }, { x: e.x, z: e.z });
    // A heavy steel streak across the hit (a white core inside), longer the heavier the swing.
    const roll = (p.cur?.sw === 'v' || p.cur?.sw === 'up' ? Math.PI / 2 : 0) + (Math.random() - .5) * .5;
    this.slashes?.spawn(e.x, y, e.z, big ? 0xffc46a : 0xfff0d0, 2.2 + mv * .6, roll, .22); this.slashes?.spawn(e.x, y, e.z, 0xffffff, 1.4 + mv * .4, roll, .14);
    // Cleave: a ring and dust on every blow, bigger and stopping harder on the heavy ones.
    this.rings?.spawn(e.x, Math.max(.1, y), e.z, big ? 0xffc46a : 0xfff0d0, big ? 2.4 : 1.4, big ? .34 : .22);
    if (big) this.burst('dust', e.x, y, e.z, 8, 4, .5);
    this.impactStop = Math.max(this.impactStop || 0, mv >= 2.2 ? .1 + (mv - 2.2) * .03 : big ? .075 : .045);
  }
  // Part-break moment (break-feel.js): freeze, shake, rings and shards at the broken part.
  breakFeel(part) {
    if (typeof breakSpot !== 'function' || !this.m) return;
    const d = this.def?.dims, h = (d?.h || 2) * (this.def?.scale || 1) * .6, F = BREAK_FEEL;
    const p = breakSpot(this.sim?.mParts?.(), part, this.m, h);
    this.rings?.spawn(p.x, p.y, p.z, 0xffffff, F.ring, .35); this.rings?.spawn(p.x, Math.max(.15, p.y - .4), p.z, FX_COL.counter, F.ring2, .5);
    for (let i = 0; i < F.shards; i++) this.jet(i % 3 ? 'spark' : 'dust', p.x, p.y, p.z, Math.random() * Math.PI * 2, F.sp * (.6 + Math.random() * .7), F.life, .4, 2 + Math.random() * 3);
    if (this.reducedMotion) return;
    this.impactStop = Math.max(this.impactStop || 0, F.stop); this.shake = Math.max(this.shake || 0, F.shake); this.fovPunch = Math.max(this.fovPunch || 0, F.fov);
  }
  breakVisual(part) {
    const G = this.G;
    // Biped actors (Mixamo and Warrok) burst at the broken part; no quadruped fragments.
    if (G.status || G.warrok !== undefined) {
      const w = G.motion, authored = w?.breaks?.has(part);
      if (part !== 'head' && part !== 'arms' && !authored) return; // stale/unsupported network part: safe no-op
      const d = this.def.dims, crystal = this.def.biome === 'crystal', mantis=this.q?.mon==='reaper';
      const maw=this.q?.mon==='boar',mutant=this.q?.mon==='frost',pumpkin=this.q?.mon==='ember';
      if(this.q?.mon==='warrok' && this.sim.isWarrok()){
        const head=part==='head',marker=G.warrok?.model.getObjectByName(head?'mixamorigHead':'warrok-weapon-tip');
        const pt=marker?.getWorldPosition(new THREE.Vector3()) || G.root.position;
        this.burst(head?'dust':'spark',pt.x,pt.y,pt.z,this.reducedMotion?3:9,5,.46);
        if(!this.paused && !this.over && !document.hidden)beastCue('warrok',head?'wrHorn':'wrBone');
        return;
      }
      if(pumpkin && !this.paused && !this.over && !document.hidden)
        beastCue('ember',part==='head'?'gourdRind':'gourdIron');
      if(mutant && !this.paused && !this.over && !document.hidden)
        beastCue('frost',part==='head'?'mutHorn':'mutBlade');
      const fx=pumpkin?(part==='head'?'fire':'spark'):mutant?(part==='head'?'dust':'ice'):maw?(part==='head'?'loam':'spark'):mantis?'crystal':this.def.fx;
      if(maw && !this.paused && !this.over && !document.hidden)
        beastCue('boar',part==='head'?'mawFang':'mawSteel');
      const [x, z] = this.sim?.q?.mon==='ray' && part!=='tail' ? this.mPt((part==='head'?-1:1)*d.armX,d.armZ) : part === 'head' ? this.mPt(0, d.headZ + .8) : part === 'tail' ? this.mPt(0, -d.hz - d.tailLen * .8) : this.mPt(0, d.armZ);
      const y = d.h * this.def.scale * (part === 'head' ? .95 : part === 'tail' ? .35 : .6);
      if(this.q?.mon==='mole'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('mole',part==='head'?'stCrest':part==='arms'?'stPick':'stWeight');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'starOre':part==='arms'?'crystal':'bellOre',pt.x,pt.y,pt.z,this.reducedMotion?1:4,4,.32);
        }
      }else if(this.q?.mon==='goby'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('goby',part==='head'?'sgBill':part==='arms'?'sgSpur':'sgPaddle');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'nacre':part==='arms'?'brine':'water',pt.x,pt.y,pt.z,this.reducedMotion?1:4,4,.32);
        }
      }else if(this.q?.mon==='eater'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('eater',part==='head'?'aeRidge':part==='arms'?'aeClaw':'aeTuft');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'copal':part==='arms'?'spark':'bark',pt.x,pt.y,pt.z,this.reducedMotion?1:3,4,.34);
        }
      }else if(this.q?.mon==='owl'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('owl',part==='head'?'owTuft':part==='arms'?'owShelf':'owPlume');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'crystal':part==='arms'?'ice':'feather',pt.x,pt.y,pt.z,this.reducedMotion?1:3,4,.34);
        }
      }else if(this.q?.mon==='cobra'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('cobra',part==='head'?'scDiadem':part==='arms'?'scScale':'scBell');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'crystal':part==='arms'?'spark':'sand',pt.x,pt.y,pt.z,this.reducedMotion?1:3,4,.35);
        }
      }else if(this.q?.mon==='shark'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('shark',part==='head'?'khWedge':part==='arms'?'khBlade':'khTail');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'fire':part==='arms'?'spark':'dust',pt.x,pt.y,pt.z,this.reducedMotion?1:3,4,.35);
        }
      }else if(this.q?.mon==='mandrill'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('mandrill',part==='head'?'smCrest':part==='arms'?'smCap':'smFrond');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'spark':part==='arms'?'poison':'leaf',pt.x,pt.y,pt.z,this.reducedMotion?1:3,4,.41);
        }
      }else if(this.q?.mon==='caiman'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('caiman',part==='head'?'vcHorn':part==='arms'?'vcClaw':'vcSail');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'spark':part==='arms'?'thunder':'water',pt.x,pt.y,pt.z,this.reducedMotion?1:3,4,.41);
        }
      }else if(this.q?.mon==='scarab'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('scarab',part==='head'?'csHorn':part==='arms'?'csClaw':'csBarrel');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'spark':part==='arms'?'dust':'fire',pt.x,pt.y,pt.z,this.reducedMotion?1:3,4,.41);
        }
      }else if(this.q?.mon==='sickle'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('sickle',part==='head'?'sdCrest':part==='arms'?'sdShard':'sdQuill');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'spark':part==='arms'?'ice':'feather',pt.x,pt.y,pt.z,this.reducedMotion?2:7,4,.41);
        }
      }else if(this.q?.mon==='chord'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('chord',part==='head'?'cbEar':part==='arms'?'cbTear':'cbShard');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'spark':part==='arms'?'feather':'crystal',pt.x,pt.y,pt.z,this.reducedMotion?2:7,4,.41);
        }
      }else if(this.q?.mon==='walrus'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('walrus',part==='head'?'rwIvory':part==='arms'?'rwCoral':'rwMembrane');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'spark':part==='arms'?'crystal':'water',pt.x,pt.y,pt.z,this.reducedMotion?2:7,4,.41);
        }
      }else if(this.q?.mon==='lotus'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('lotus',part==='head'?'mlPetal':part==='arms'?'mlThorn':'mlSeed');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'feather':part==='arms'?'spark':'poison',pt.x,pt.y,pt.z,this.reducedMotion?2:6,4,.45);
        }
      }else if(this.q?.mon==='ram'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('ram',part==='head'?'grHorn':part==='arms'?'grSpur':'grVane');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'spark':part==='arms'?'thunder':'feather',pt.x,pt.y,pt.z,this.reducedMotion?2:6,4,.45);
        }
      }else if(this.q?.mon==='opal'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('opal',part==='head'?'onLens':part==='arms'?'onBarb':'onGlass');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'spark':part==='arms'?'crystal':'ice',pt.x,pt.y,pt.z,this.reducedMotion?2:6,4,.45);
        }
      }else if(this.q?.mon==='jade'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('jade',part==='head'?'jpCrest':part==='arms'?'jpBarb':'jpPlume');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'crystal':part==='arms'?'spark':'feather',pt.x,pt.y,pt.z,this.reducedMotion?2:6,4,.45);
        }
      }else if(this.q?.mon==='forge'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('forge',part==='head'?'fbTusk':part==='arms'?'fbArmor':'fbCoal');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'spark':part==='arms'?'loam':'fire',pt.x,pt.y,pt.z,this.reducedMotion?2:6,4,.48);
        }
      }else if(this.q?.mon==='rime'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('rime',part==='head'?'rlFang':part==='arms'?'rlSpur':'rlBrush');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'prism':part==='arms'?'ice':'feather',pt.x,pt.y,pt.z,this.reducedMotion?2:6,4,.48);
        }
      }else if(this.q?.mon==='orchid'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('orchid',part==='head'?'omCrest':part==='arms'?'omSteel':'omSeed');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'prism':part==='arms'?'spark':'feather',pt.x,pt.y,pt.z,this.reducedMotion?2:7,4,.48);
        }
      }else if(this.q?.mon==='bell'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('bell',part==='head'?'bhCup':part==='arms'?'bhClaw':'bhBob');
        for(const o of w?.breaks.parts[part]?.tips||[]){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'prism':part==='arms'?'sand':'spark',pt.x,pt.y,pt.z,this.reducedMotion?2:7,4,.48);
        }
      }else if(this.q?.mon==='ray'){
        if(!this.paused && !this.over && !document.hidden)
          beastCue('ray',part==='head'?'grAzure':part==='arms'?'grRuby':'grFray');
        const o=w?.model.getObjectByName('BRK_'+part+'_stub');
        if(o){
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(part==='head'?'crystal':part==='arms'?'prism':'water',pt.x,pt.y,pt.z,this.reducedMotion?2:9,4,.54);
        }
      }else if(this.q?.mon==='atlas'){
        const coral=part==='head',lens=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('atlas',coral?'taCoral':lens?'taLens':'taKeel');
        for(const stub of coral || lens?['L','R']:['Base']){
          const o=w?.model.getObjectByName('BRK_'+part+'_stub'+stub);
          if(!o)continue;
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(coral?'spark':lens?'crystal':'water',pt.x,pt.y,pt.z,this.reducedMotion?2:8,4,.52);
        }
      }else if(this.q?.mon==='crane'){
        const crest=part==='head',wing=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('crane',crest?'ecCrest':wing?'ecQuill':'ecDown');
        const stubs=wing?['ElbowL_1','ElbowR_1']:[crest?'Cap':'Cloud'];
        for(const stub of stubs){
          const o=w?.model.getObjectByName('BRK_'+part+'_stub'+stub);
          if(!o)continue;
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(crest?'spark':wing?'fire':'feather',pt.x,pt.y,pt.z,this.reducedMotion?2:7,3,.43);
        }
      }else if(this.q?.mon==='moth'){
        const comb=part==='head',wing=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('moth',comb?'emComb':wing?'emEye':'emFray');
        for(const side of ['L','R']){
          const o=w?.model.getObjectByName('BRK_'+part+'_stub'+side);
          if(!o)continue;
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(comb?'spark':wing?'crystal':'feather',pt.x,pt.y,pt.z,this.reducedMotion?2:6,3,.45);
        }
      }else if(this.q?.mon==='golem'){
        const crown=part==='head',hand=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('golem',crown?'gcCrown':hand?'gcKnuckle':'gcSpine');
        for(const name of hand?['arms_stubL','arms_stubR']:[part+'_stub']){
          const o=w?.model.getObjectByName('BRK_'+name);
          if(!o)continue;
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(crown?'crystal':hand?'dust':'spark',pt.x,pt.y,pt.z,this.reducedMotion?2:7,4,.39);
        }
      }else if(this.q?.mon==='hydra'){
        const horn=part==='head',claw=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('hydra',horn?'mhGlass':claw?'mhShale':'mhCoal');
        const chips=horn?['head_stubL','head_stubC','head_stubR']:claw?['arms_stubL','arms_stubR']:['tail_stub'];
        for(const name of chips){
          const o=w?.model.getObjectByName('BRK_'+name);
          if(!o)continue;
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(horn?'crystal':claw?'dust':'fire',pt.x,pt.y,pt.z,this.reducedMotion?2:6,4,.43);
        }
      }else if(this.q?.mon==='mammoth'){
        const ivory=part==='head',knees=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('mammoth',ivory?'ftIvory':knees?'ftGreave':'ftIcicle');
        for(const name of ivory?['BRK_head_tipL0','BRK_head_tipR0']:knees?['BRK_arms_stubL','BRK_arms_stubR']:['BRK_tail_stub']){
          const o=w?.model.getObjectByName(name);
          if(!o)continue;
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(ivory?'crystal':knees?'dust':'ice',pt.x,pt.y,pt.z,this.reducedMotion?2:7,4,.43);
        }
      }else if(this.q?.mon==='pangolin'){
        const crest=part==='head',claws=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('pangolin',crest?'pgCrest':claws?'pgClaw':'pgSpine');
        for(const name of crest?['BRK_head_stub']:claws?['BRK_arms_stubL','BRK_arms_stubR']:['BRK_tail_stub']){
          const o=w?.model.getObjectByName(name);
          if(!o)continue;
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(crest?'crystal':claws?'sand':'thunder',pt.x,pt.y,pt.z,this.reducedMotion?2:8,4,.43);
        }
      }else if(this.q?.mon==='toad'){
        const brow=part==='head',claws=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('toad',brow?'mtHorn':claws?'mtClaw':'mtSac');
        for(const name of brow?['BRK_head_stub']:claws?['BRK_arms_stubL','BRK_arms_stubR']:['BRK_tail_stub']){
          const o=w?.model.getObjectByName(name);
          if(!o)continue;
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(brow?'sand':claws?'water':'poison',pt.x,pt.y,pt.z,this.reducedMotion?2:8,4,.44);
        }
      }else if(this.q?.mon==='lantern'){
        const lure=part==='head',fins=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('lantern',lure?'slGlass':fins?'slSilk':'slMirror');
        for(const name of lure?['BRK_head_stub']:fins?['BRK_arms_stubL','BRK_arms_stubR']:['BRK_tail_stub']){
          const o=w?.model.getObjectByName(name);
          if(!o)continue;
          const pt=new THREE.Box3().setFromObject(o,true).getCenter(new THREE.Vector3());
          this.burst(lure?'prism':fins?'water':'crystal',pt.x,pt.y,pt.z,this.reducedMotion?2:7,4,.48);
        }
      }else if(this.q?.mon==='crab'){
        const eye=part==='head',claw=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('crab',eye?'bcLens':claw?'bcChitin':'bcStone');
        for(const n of eye?['EyeL','EyeR']:claw?['PinchL','PinchR']:['Fort']){
          const pt=w?.model.getObjectByName(n)?.getWorldPosition(new THREE.Vector3());
          if(pt)this.burst(eye?'water':claw?'spark':'dust',pt.x,pt.y,pt.z,this.reducedMotion?2:6,3.6,.46);
        }
      }else if(this.q?.mon==='wyrm'){
        const jaw=part==='head',spade=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('wyrm',jaw?'dwEnamel':spade?'dwSlate':'dwBore');
        for(const n of jaw?['MandL','MandR','MandB']:spade?['ForeL','ForeR']:['Tail6']){
          const pt=w?.model.getObjectByName(n)?.getWorldPosition(new THREE.Vector3());
          if(pt)this.burst(jaw?'spark':spade?'sand':'loam',pt.x,pt.y,pt.z,this.reducedMotion?2:6,3.7,.43);
        }
      }else if(this.q?.mon==='scorp'){
        const fang=part==='head',claw=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('scorp',fang?'scIvory':claw?'scShell':'scSac');
        for(const n of fang?['Head']:claw?['ClawL','ClawR']:['Sting']){
          const pt=w?.model.getObjectByName(n)?.getWorldPosition(new THREE.Vector3());
          if(pt)this.burst(fang?'spark':claw?'sand':'poison',pt.x,pt.y,pt.z,this.reducedMotion?2:7,3.7,.44);
        }
      }else if(this.q?.mon==='gale'){
        const head=part==='head',wing=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('gale',head?'gwGold':wing?'gwShaft':'gwTuft');
        for(const name of head?['Head']:wing?['HandL','HandR']:['Tail5']){
          const pt=w?.model.getObjectByName(name)?.getWorldPosition(new THREE.Vector3());
          if(pt)this.burst(head?'spark':'feather',pt.x,pt.y+(head?.53:0),pt.z,this.reducedMotion?2:6,3.8,.4);
        }
      }else if(this.q?.mon==='stag'){
        const twig=part==='head',bark=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('stag',twig?'stagRack':bark?'stagBark':'stagTuft');
        for(const name of twig?['Head']:bark?['ArmBL','ArmBR']:['Tail2']){
          const pt=w?.model.getObjectByName(name)?.getWorldPosition(new THREE.Vector3());
          if(pt)this.burst(twig?'poison':bark?'loam':'dust',pt.x,pt.y+(twig?.52:0),pt.z,this.reducedMotion?2:6,3.6,.47);
        }
      }else if(this.q?.mon==='weaver'){
        const tail=part==='tail',arms=part==='arms';
        if(!this.paused && !this.over && !document.hidden)
          beastCue('weaver',tail?'wvSac':arms?'wvShell':'wvTooth');
        for(const n of tail?['Abdomen2']:arms?['Leg1CL','Leg1CR']:['FangL','FangR']){
          const pt=w?.model.getObjectByName(n)?.getWorldPosition(new THREE.Vector3());
          if(pt)this.burst(tail?'poison':arms?'loam':'web',pt.x,pt.y,pt.z,this.reducedMotion?2:6,4,.46);
        }
      }else if(!maw && !mutant && !pumpkin)this.burst(fx || (crystal ? 'ice' : part === 'head' ? 'dust' : 'blood'), x, y, z, mantis?(this.reducedMotion?3:9):crystal || fx ? 26 : 18, 6, .7);
      if(mantis && !this.paused && !this.over && !document.hidden)
        beastCue('reaper',part==='arms'?'bladeSnap':part==='tail'?'tailSnap':'crownSnap');
      // Authored GLB breaks (Crystal Reaper) snap their own tips; Mixamo actors:
      // horns snap off (head) / the weapon head shatters (arms).
      const pieces = authored ? w.breaks.snap(part) : part === 'head' ? (w?.crest?.snap() || []) : [w?.weapon?.shatter()].filter(Boolean);
      for (const piece of pieces) {
        // Long petals and tusks would stick through the soil with the
        // default pebble bounce. Wilt them over their first descent.
        if(['lotus','ram','opal','jade','forge','rime','orchid','bell','ray','atlas','crane','moth','golem','hydra','mammoth','pangolin','toad','lantern','crab','wyrm','scorp','gale','stag','weaver','reaper','lotus','walrus','chord','sickle','scarab','caiman','mandrill','shark','cobra','owl','eater','goby','mole','veil','slag','loom','fennec','penguin','shrimp','weevil','newt','quill','sepia','chameleon','camel','dancer','lacquer','pelican','looper','darter','yak','eel','frill','basin','glider','rhino','boxer','snail','medusa'].includes(this.sim?.q?.mon))piece.userData.wilt=new THREE.Box3().setFromObject(piece,true).getSize(new THREE.Vector3()).length()*.5;
        this.scene.add(piece); const a = Math.random() * TAU, s = 2 + Math.random() * 2.5;
        (this.debris ||= []).push({ m: piece, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 4 + Math.random() * 3, rx: (Math.random() - .5) * 14, rz: (Math.random() - .5) * 14, rest: false });
        this.burst(this.q?.mon==='mole'?(part==='head'?'starOre':part==='arms'?'crystal':'bellOre'):this.q?.mon==='goby'?(part==='head'?'nacre':part==='arms'?'brine':'water'):this.q?.mon==='eater'?(part==='head'?'copal':part==='arms'?'spark':'bark'):this.q?.mon==='owl'?(part==='head'?'crystal':part==='arms'?'ice':'feather'):this.q?.mon==='cobra'?(part==='head'?'crystal':part==='arms'?'spark':'sand'):this.q?.mon==='shark'?(part==='head'?'fire':part==='arms'?'spark':'dust'):this.q?.mon==='mandrill'?(part==='head'?'spark':part==='arms'?'poison':'leaf'):this.q?.mon==='caiman'?(part==='head'?'spark':part==='arms'?'thunder':'water'):this.q?.mon==='scarab'?(part==='head'?'spark':part==='arms'?'dust':'fire'):this.q?.mon==='sickle'?(part==='head'?'spark':part==='arms'?'ice':'feather'):this.q?.mon==='chord'?(part==='head'?'spark':part==='arms'?'feather':'crystal'):this.q?.mon==='walrus'?(part==='head'?'spark':part==='arms'?'crystal':'water'):this.q?.mon==='lotus'?(part==='head'?'feather':part==='arms'?'spark':'poison'):this.q?.mon==='ram'?(part==='tail'?'feather':'spark'):this.q?.mon==='opal'?'crystal':this.q?.mon==='jade'?(part==='tail'?'feather':'spark'):this.q?.mon==='forge'?(part==='tail'?'fire':'spark'):this.q?.mon==='rime'?(part==='tail'?'feather':'ice'):this.q?.mon==='orchid'?(part==='arms'?'spark':'feather'):this.q?.mon==='bell'?(part==='tail'?'feather':'spark'):this.q?.mon==='ray'?(part==='tail'?'water':'prism'):this.q?.mon==='atlas'?(part==='tail'?'water':'crystal'):this.q?.mon==='crane'?(part==='head'?'spark':'feather'):this.q?.mon==='moth'?(part==='head'?'spark':part==='arms'?'crystal':'feather'):this.q?.mon==='golem'?(part==='head'?'crystal':part==='arms'?'dust':'spark'):this.q?.mon==='hydra'?(part==='head'?'crystal':part==='arms'?'dust':'fire'):this.q?.mon==='mammoth'?(part==='head'?'crystal':part==='arms'?'dust':'ice'):this.q?.mon==='pangolin'?(part==='head'?'crystal':part==='arms'?'sand':'thunder'):this.q?.mon==='toad'?(part==='arms'?'water':part==='tail'?'poison':'sand'):this.q?.mon==='lantern'?(part==='arms'?'water':part==='tail'?'crystal':'prism'):this.q?.mon==='crab'?(part==='arms'?'spark':part==='tail'?'dust':'water'):fx || (crystal ? 'ice' : part === 'head' ? 'dust' : 'spark'), piece.position.x, piece.position.y, piece.position.z, (this.q?.mon==='mole'||this.q?.mon==='goby'||this.q?.mon==='eater'||this.q?.mon==='owl'||this.q?.mon==='cobra'||this.q?.mon==='shark'||this.q?.mon==='mandrill'||this.q?.mon==='caiman'||this.q?.mon==='scarab'||this.q?.mon==='sickle'||this.q?.mon==='chord'||this.q?.mon==='walrus'||this.q?.mon==='lotus'||this.q?.mon==='ram'||this.q?.mon==='opal'||this.q?.mon==='jade'||this.q?.mon==='forge'||this.q?.mon==='rime'||this.q?.mon==='orchid'||this.q?.mon==='bell'||this.q?.mon==='ray'||this.q?.mon==='atlas'||this.q?.mon==='crane'||this.q?.mon==='moth'||this.q?.mon==='golem'||this.q?.mon==='hydra'||this.q?.mon==='mammoth'||this.q?.mon==='pangolin'||this.q?.mon==='toad'||this.q?.mon==='lantern'||this.q?.mon==='crab'||this.q?.mon==='wyrm'||this.q?.mon==='scorp'||this.q?.mon==='gale'||pumpkin||maw||mutant||mantis)?(this.reducedMotion?1:3):10, 5, .5);
      }
      if (pieces.length && !((this.q?.mon==='mole'||this.q?.mon==='goby'||this.q?.mon==='eater'||this.q?.mon==='owl'||this.q?.mon==='cobra'||this.q?.mon==='shark'||this.q?.mon==='mandrill'||this.q?.mon==='caiman'||this.q?.mon==='scarab'||this.q?.mon==='sickle'||this.q?.mon==='chord'||this.q?.mon==='walrus'||this.q?.mon==='lotus'||this.q?.mon==='ram'||this.q?.mon==='opal'||this.q?.mon==='jade'||this.q?.mon==='forge'||this.q?.mon==='rime'||this.q?.mon==='orchid'||this.q?.mon==='bell'||this.q?.mon==='ray'||this.q?.mon==='atlas'||this.q?.mon==='crane'||this.q?.mon==='moth'||this.q?.mon==='golem'||this.q?.mon==='hydra'||this.q?.mon==='mammoth'||this.q?.mon==='pangolin'||this.q?.mon==='toad'||this.q?.mon==='lantern'||this.q?.mon==='crab'||this.q?.mon==='wyrm'||pumpkin||mantis||mutant) && this.reducedMotion)) { this.shake = Math.max(this.shake, .5); this.impactStop = Math.max(this.impactStop || 0, .08); }
      return;
    }
    if(this.q.mon==='legacy_ember'){
      const head=part==='head';
      for(const o of head?G.horns:[G.tail[1]||G.tail[0]]){
        const v=o.getWorldPosition(new THREE.Vector3());
        this.burst(head?'obsidian':'cinderScale',v.x,v.y,v.z,this.reducedMotion?4:12,head?5.6:3.8,.56);
        this.burst('fire',v.x,v.y,v.z,this.reducedMotion?1:4,2.7,.34);
      }
    }
    if(this.q.mon==='legacy_frost'){
      const head=part==='head';
      for(const o of head?G.horns:[G.tail[1]||G.tail[0]]){
        const v=o.getWorldPosition(new THREE.Vector3());
        this.burst(head?'ice':'breath',v.x,v.y,v.z,this.reducedMotion?3:11,head?5.3:3.4,.54);
      }
    }
    if(this.q.mon==='bramble'){
      const tusk=part==='head';
      const pieces=tusk?G.horns:[G.tail[1]||G.tail[0]];
      for(const o of pieces){
        const v=o.getWorldPosition(new THREE.Vector3());
        this.burst(tusk?'ivory':'bristle',v.x,v.y,v.z,this.reducedMotion?3:9,4.3,.51);
      }
    }
    if (part === 'head') {
      G.horns.forEach(h => { h.scale.set(.85,.24,.85); h.material = G.brokenHornMat; });
      const [x,z] = this.mPt(0,this.def.dims.headZ); this.burst('dust',x,2,z,16,6,.7);
    } else {
      const seg = G.tail[1] || G.tail[0]; this.scene.attach(seg); seg.position.y = .45*this.def.scale;
      seg.rotation.set(0,seg.rotation.y,.4); this.cutTail = seg; G.tail.length = 1;
      const [x,z] = this.mPt(0,-this.def.dims.hz-1); this.burst('blood',x,1.5,z,18,6,.7);
    }
  }
  syncProjectiles(alpha) {
    for (const [items,pool,old,arrow] of [[this.projs,this.projPool,this.previous.projs,false],[this.arrows,this.arrowPool,this.previous.arrows,true]]) {
      pool.forEach(mesh => { mesh.visible = false; });
      items.forEach((q,i) => {
        const mesh = pool[i], before = old.find(p => p.id === q.id) || q;
        mesh.visible = true; mesh.position.set(lerp(before.x,q.x,alpha),arrow ? lerp(before.y ?? 1.45,q.y ?? 1.45,alpha) : lerp(before.y || 1.1,q.y || 1.1,alpha),lerp(before.z,q.z,alpha));
        if (arrow) {
          const r = mesh.rotation; if (r.set) r.set(-Math.atan2(q.vy || 0, Math.hypot(q.vx, q.vz)), q.yaw, 0, 'YXZ'); else r.y = q.yaw; mesh.scale.set(q.shell?3.5:1+q.frac*1.5,q.shell?3.5:1+q.frac*1.5,q.shell?2:1+q.frac*.6);
          // Element arrows (2026-12-14) fly in their element's colour with a streak that
          // always shows, longer and brighter by grade, shedding element sparks behind.
          const lk = this.arrowLook(q.owner), ec = !q.counter && lk ? ELEM_COL[lk.elem] : null;
          const glow = mesh.children?.[0], hot = q.counter ? 1 : Math.max(q.frac || 0, ec ? .25 + lk.grade * .15 : 0);
          mesh.material.color.setHex(q.shell?0xff8b35:q.counter ? 0xffe08a : ec ?? 0xfff3c4);
          if (glow) { glow.visible = hot > .05; glow.material.color.setHex(q.counter ? FX_COL.counter : ec ?? FX_COL.bowCharged); glow.material.opacity = .25 + .45 * hot; const thin = (1 + .6 * hot) / (1 + q.frac * 1.5); glow.scale.set(thin, thin, (2.5 + 4 * hot) / (1 + q.frac * .6)); }
          if (ec && this.pm[lk.elem] && !this.paused && Math.random() < .15 + lk.grade * .15) { const n = lk.grade > 2 ? 2 : 1; this.burst(lk.elem, mesh.position.x, mesh.position.y, mesh.position.z, n, .8 + lk.grade * .4, .22 + lk.grade * .06, 0); for (let k = 0; k < n; k++) this.parts[(this.pi - k + this.parts.length) % this.parts.length].sz = .45; }
        }
        else {
          // Venom bubbles read as bubbles: see-through and wobbling; every other shot stays solid.
          const bub = q.kind === 'bubble', mt = mesh.material; mt.color.setHex(PROJ_COL[q.kind] ?? 0xa8ecff);
          if (mt.transparent !== bub) { mt.transparent = bub; mt.depthWrite = !bub; mt.needsUpdate = true; } mt.opacity = bub ? .55 : 1;
          if (bub) { const w = Math.sin(performance.now() / 1000 * 9 + i * 1.7) * .1; mesh.scale.set(q.rad * (1 + w), q.rad * (1 - w), q.rad * (1 + w)); } else mesh.scale.setScalar(q.rad);
        }
      });
    }
    this.syncZones();
  }
  // Element and grade of a hunter's arrows, from the sim's player (view only).
  arrowLook(id) {
    const p = this.sim?.players?.find(x => x.id === id), e = p?.elem;
    return e && ELEM_COL[e] ? { elem: e, grade: plusGrade(p.tier || 1, p.plus | 0) } : null;
  }
  // Element arrows burst in their colour on every hit, not only on a weakness.
  arrowHitFx(e) {
    if (!e || e.cls?.startsWith('proc')) return;
    const p = this.sim?.players?.find(x => x.id === e.playerId); if (p?.weapon !== 'bow') return;
    // The arrow stays in the beast where it struck, or glances off a hard part (#58, arrow-stick.js).
    this.stuckA?.add(e.iv ? this.intrV?.G?.root : this.G?.root, { x: p.x, y: 1.35, z: p.z }, { x: e.x, y: e.y - .6, z: e.z }, e.cls?.startsWith('dull'), e.cls?.startsWith('weak'));
    const lk = this.arrowLook(p.id); if (!lk) return;
    const y = e.y - .5, g = lk.grade;
    this.rings?.spawn(e.x, Math.max(.1, y), e.z, ELEM_COL[lk.elem], .9 + g * .45, .22 + g * .05);
    if (this.pm[lk.elem]) this.burst(lk.elem, e.x, y, e.z, 3 + g * 3, 4 + g * 1.5, .35 + g * .08, 3);
    if (g >= 3) this.slashes?.spawn(e.x, y, e.z, ELEM_COL[lk.elem], 1.6, Math.random() * Math.PI, .14);
  }
  syncGusts() {
    const f=this.sim.galeFront();
    this.gusts.forEach((o,j)=>{
      o.visible=!!f && (f.warning || f.active);
      if (!o.visible) return;
      o.position.set(f.x,.083+j*.011,f.z); o.rotation.y=f.yaw;
      o.material.opacity=j===0?.19+.16*f.charge:j===2 && f.warning?.5:.93;
      const pos=o.geometry.attributes.position;
      let n=0;
      const {near,far,gap,offset,half}=f;
      for(const s of [-1,1]){
        const point=(x,z,h=0)=>pos.setXYZ(n++,s*x,h,z);
        function strip(l,r,a,b){
          point(l,a);point(l,b);point(r,a);point(r,a);point(l,b);point(r,b);
        }
        const left=Math.max(gap,offset-half), right=offset+half;
        if(j===0)strip(gap,right,near,far);
        if(j===1){
          strip(gap,right,near,near+.106);
          strip(gap,right,far-.106,far);
          if(gap)strip(gap,gap+.104,near,far);
          // Inward arrows vanish as the fronts pass. No arrows in the safe gap.
          for(let x=gap+.19;x<left-.65;x+=1.82){
            for(let z=near+1.21;z<far-.46;z+=2.66){
              point(x,z);point(x+.54,z-.42);point(x+.54,z+.42);
            }
          }
        }
        if(j===2)strip(left,right,near,far);
        if(j===3){
          strip(right-.1,right,near,far);
          strip(left,left+.1,near,far);
          if(f.active)for(let i=0;i<16;i++){
            const z=near+(far-near)*i/16;
            const x=Math.max(.21,offset);
            const h=.45+.26*Math.sin(i+offset*2);
            point(x+.16,z);point(x,z+.32,h);point(x-.18,z+(far-near)/16);
          }
        }
      }
      pos.needsUpdate=true;
      o.geometry.setDrawRange(0,n);
    });
  }
  syncPrisms() {
    const f=this.sim.opalSweep();
    this.prisms.forEach((o,j)=>{
      o.visible=!!f && (f.warning || f.active);
      if (!o.visible) return;
      o.position.set(f.x,.08+.012*j,f.z);
      o.rotation.y=f.yaw;
      o.material.opacity=j===0?.21+.18*f.charge:j===2 && f.warning?.53:.94;
      const pos=o.geometry.attributes.position;
      let n=0;
      const point=(a,r,h=0)=>pos.setXYZ(n++,r*Math.sin(a),h,r*Math.cos(a));
      const arc=(a,b,lo,hi,steps)=>{
        for(let i=0;i<steps;i++){
          const x=a+(b-a)*i/steps,y=a+(b-a)*(i+1)/steps;
          point(x,lo);point(x,hi);point(y,lo);point(y,lo);point(x,hi);point(y,hi);
        }
      };
      for(let i=0;i<(f.rear?2:1);i++){
        const a=i*PI+f.angle, start=a-f.half, end=i*PI+f.arc+f.half;
        const {inner,outer}=f;
        if(j===0) arc(start,end,inner,outer,48);
        if(j===1){
          arc(start,end,inner,inner+.117,48);
          arc(start,end,outer-.16,outer,48);
          arc(end-.014,end,inner,outer,1);
          // Chevron tips point along the sweep. Spent ground goes dark.
          for(let k=-3;k<=3;k++){
            const x=i*PI+k*.271;
            if(x<a+f.half+.08)continue;
            for(const r of [inner+1.3,outer-1.4]){
              point(x-.056,r-.42); point(x+.046,r); point(x-.056,r+.42);
            }
          }
        }
        if(j===2)arc(start,a+f.half,inner,outer,8);
        if(j===3){
          arc(a-.026,a+.026,inner,outer,2);
          if(f.active)for(const sign of [-1,1]){
            point(a+sign*.067,inner); point(a,inner,.68); point(a,outer);
            point(a,inner,.68); point(a,outer,.21); point(a,outer);
          }
        }
      }
      o.geometry.setDrawRange(0,n); pos.needsUpdate=true;
    });
  }
  // Barrel bomb (bomb.js): the barrel (bomb-view.js) on the fuse's spot; the fuse sparks faster near the end.
  syncBomb(Z) {
    const z = Z.find(z => z.k === 'bomb' && z.t < z.d);
    if (!this.bombMesh) { if (!z || !this.scene) return;
      const g = buildBarrel();
      this.scene.add(g); this.bombMesh = g; }
    const g = this.bombMesh; g.visible = !!z; if (!z) return;
    const left = Math.max(0, z.d - z.t), beat = left < 1 ? 14 : left < 2 ? 8 : 4;
    g.position.set(z.x, 0, z.z); g.userData.fuse.visible = Math.sin(this.clock * beat * Math.PI) > -.4; g.scale.setScalar(1 + (left < .5 ? (.5 - left) * .3 : 0));
  }
  syncZones() {
    if (!this.zonePool) return;
    const m = this.m, Z = m.zones || [], now = performance.now() / 1000;
    this.syncBomb?.(Z);
    if(this.boundFX){
      const {group,ice,fissure,gem,bed,rim,clock}=this.boundFX,f=this.sim.boundField();
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.13,f.z);
        const paint=(o,r,c,alpha)=>{o.scale.setScalar(r);o.material.color.setHex(c);o.material.opacity=alpha};
        paint(bed,f.radius,f.hot?(f.beat===1?0x1b62bf:0x57229a):f.beat===1?0xc31421:0x73157f,f.hot?.87:.41+.21*f.charge);
        paint(rim,f.radius,f.beat===1?0xff9628:0xcb67ff,1);
        paint(clock,f.radius*Math.max(.04,1-f.charge),0xfff8ba,.97);
        fissure.visible=f.beat===2;
        if(fissure.visible)paint(fissure,f.radius*(.18+.82*f.charge),0xc3fbff,.95);
        ice.visible=f.hot;
        if(f.hot){
          ice.material.color.setHex(0x8cfcff);ice.material.opacity=.9;
          for(let i=0;i<14;i++){
            const a=i*PI/7;
            gem.position.set(.81*f.radius*Math.sin(a),.18,.81*f.radius*Math.cos(a));
            gem.rotation.set(.14*Math.cos(a),a,.22*Math.sin(a));
            gem.scale.set(.23,.7+.29*(i%3),.2);gem.updateMatrix();ice.setMatrixAt(i,gem.matrix);
          }
          ice.instanceMatrix.needsUpdate=true;
        }
      }
    }
    if(this.orbitFX){
      const {group,bars}=this.orbitFX,f=this.sim.sunField();
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.11,f.z);group.rotation.y=f.yaw;
        const length=f.end-f.start,mid=(f.start+f.end)*.5;
        const set=(o,x,z,w,l,c,alpha)=>{
          o.scale.set(w,1,l);o.position.set(x,.01*o.renderOrder,z);
          o.material.color.setHex(c);o.material.opacity=alpha;
        };
        for(let i=0;i<4;i++){
          const {g,bed,left,right,core,beam,sparks}=bars[i];
          g.visible=f.side||i%2===0;
          set(bed,0,mid,2*f.half,length,f.hot?0xff7b13:0xb40727,f.hot?.87:.4+.22*f.charge);
          const trim=f.beat===1?0xffcd68:0xfa92ff;
          // The beam and debris only rise on contact. Their footprint
          // stays inside the floor warning, including on mini sizes.
          beam.visible=sparks.visible=f.hot;
          if(f.hot&&g.visible){
            const gem=this.orbitFX.gem;
            beam.position.set(0,.42,mid);beam.scale.set(.21,length,.21);
            beam.material.color.setHex(f.beat===1?0xfff8bc:0xffefff);beam.material.opacity=.94;
            sparks.material.color.setHex(trim);sparks.material.opacity=.96;
            const step=this.reducedMotion?0:m.t*7;
            for(let j=0;j<12;j++){
              const phase=i*9.6+j*7.3;
              gem.position.set((j%2?1:-1)*f.half*.72,.42+.36*Math.sin(step+phase),f.start+(j+.5)*length/12);
              gem.rotation.set(.12,phase,.45*Math.sin(phase));
              gem.scale.set(.095,.24+.14*Math.cos(phase+step),.09);
              gem.updateMatrix();sparks.setMatrixAt(j,gem.matrix);
            }
            sparks.instanceMatrix.needsUpdate=true;
          }
          set(left,-f.half+.055,mid,.11,length,trim,.98);
          set(right,f.half-.055,mid,.11,length,trim,.98);
          set(core,0,f.hot?mid:f.start+.13+f.charge*(length-.26),f.hot?.57:2*f.half,f.hot?length:.26,0xfff0a2,1);
        }
      }
    }
    if(this.jellyFX){
      const {group,beds,inside,outside,clock}=this.jellyFX,f=this.sim.jellyField();
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.105,f.z);
        const selected=(f.beat-1)*2+(m.broke.arms?1:0);
        for(let i=0;i<beds.length;i++)beds[i].visible=i===selected;
        const paint=(mesh,r,color,alpha)=>{
          mesh.scale.setScalar(r);mesh.material.color.setHex(color);mesh.material.opacity=alpha;
        };
        const {arcs,points,spokes}=this.jellyFX;
        arcs.visible=f.hot;
        if(f.hot){
          arcs.material.color.setHex(f.beat===1?0xadffff:0xffd2ff);
          const seed=f.beat*2+(m.broke.arms?1:0);
          if(arcs.userData.seed!==seed||arcs.userData.outer!==f.outer){
            arcs.userData.seed=seed;arcs.userData.outer=f.outer;
            let n=0;
            for(let i=0;i<spokes;i++){
              let px=0,py=0,pz=0;
              for(let j=0;j<=8;j++){
                const r=lerp(f.inner,f.outer,j/8);
                const a=i*2*PI/spokes+.21*seed+.074*Math.sin(i*10+seed*7+j*4);
                const x=r*Math.sin(a),y=.06+.24*(j%2),z=r*Math.cos(a);
                if(j){points.setXYZ(n++,px,py,pz);points.setXYZ(n++,x,y,z);}
                px=x;py=y;pz=z;
              }
            }
            points.needsUpdate=true;
          }
        }
        paint(beds[selected],f.outer,f.hot?0xb992ff:0xff2541,f.hot?.54:.22+.11*f.charge);
        paint(inside,f.inner/.965,f.hot?0xffffff:f.beat===2?0xff87de:0xffbd5e,.95);
        paint(outside,f.outer,f.hot?0xffffff:0xff7241,.95);
        paint(clock,Math.max(f.inner/.973,lerp(f.outer,f.inner,f.charge)),0xfff8be,.85);
      }
    }
    if(this.oreFX){
      const f=this.sim.oreField(),{group,lanes}=this.oreFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.143,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        lanes.forEach(({bed,pulse,spot,lip,stone},i)=>{
          const r=f.rocks[i];
          bed.visible=pulse.visible=spot.visible=lip.visible=stone.visible=!!r;
          if(!r)return;
          const strip=(o,start,end,opacity)=>{
            const d=(start+end)/2;
            o.position.x=d*Math.sin(r.angle);o.position.z=f.origin+d*Math.cos(r.angle);
            o.rotation.y=r.angle;o.scale.set(2*f.radius,1,end-start);o.material.opacity=opacity;
          };
          // Retire the track behind the actual boulder. The pale runner
          // travels in the attack direction even before release.
          strip(bed,f.out?f.along:0,f.out?f.reach:f.along,f.hot?.29:.46);
          const lead=f.hot?f.along:f.reach*(f.out?f.fill:1-f.fill);
          pulse.position.x=lead*Math.sin(r.angle);
          pulse.position.z=f.origin+lead*Math.cos(r.angle);
          pulse.rotation.y=r.angle+(f.out?0:PI);
          pulse.scale.set(f.radius,1,.86);
          pulse.material.opacity=f.hot?0:1;
          for(const o of [spot,lip,stone]){
            o.position.x=r.x;o.position.z=r.z;o.scale.setScalar(f.radius);
          }
          spot.material.opacity=f.hot?.93:.48;lip.material.opacity=1;
          stone.position.y=f.radius*.78;stone.rotation.set(f.age*6,i+f.age*3,i);
          stone.material.color.setHex(f.out?0xffa32e:0x56e4ef);
          stone.material.opacity=.94;
        });
      }
    }
    if(this.glideFX){
      const f=this.sim.glideField(),{group,lanes,pad,rim,timer}=this.glideFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.131,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        for(const {sign,bed,lip,slice,wind} of lanes){
          bed.visible=lip.visible=slice.visible=f.rails;
          wind.visible=f.rails&&f.hot;
          if(!f.rails)continue;
          const w=GLIDE.span-f.gap,x=sign*(GLIDE.span+f.gap)/2,end=f.length+GLIDE.depth;
          const strip=(o,a,b,alpha)=>{
            o.position.x=x;o.position.z=(a+b)/2;o.scale.set(w,1,b-a);o.material.opacity=alpha;
          };
          strip(bed,f.lo,end,f.hot?.21:.33+.15*f.fill);
          strip(slice,f.lo,f.hi,f.hot?.92:.52);
          const z=f.hot?f.hi:lerp(f.lo,end,(f.fill*2)%1);
          strip(lip,Math.max(f.lo,z-.16),Math.min(end,z+.16),1);
          wind.position.set(x,.44+f.height/(2*f.scale),f.hi-.11);
          wind.scale.set(w,wind.position.y*2,1);wind.material.opacity=.39;
        }
        pad.visible=rim.visible=timer.visible=f.radius>0;
        for(const o of [pad,rim,timer]){
          o.position.z=f.length;o.scale.setScalar(f.radius);
          o.material.opacity=o===pad?(f.landing?.94:.39):.92;
        }
        timer.scale.setScalar(f.radius*(.15+.85*Math.max(0,(GLIDE.land-f.age)/(GLIDE.land+f.wind))));
      }
    }
    if(this.pondFX){
      const f=this.sim.pondField(),{group,banks,teeth,pose}=this.pondFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.129,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        let count=0;
        for(const {sign,part,bed,front,crest} of banks){
          bed.visible=front.visible=crest.visible=f[part];
          if(!f[part])continue;
          const write=(mesh,open,lo,hi,opacity)=>{
            const pos=mesh.geometry.attributes.position;
            for(let i=0;i<=32;i++){
              const x=f.half*(i/16-1),z=pondFront(x,sign,open);
              pos.setXYZ(i,x,0,lo===null?POND.mid:z+sign*lo);
              pos.setXYZ(i+33,x,0,z+sign*hi);
            }
            pos.needsUpdate=true;mesh.material.opacity=opacity;
          };
          // Faint red: still to be swept. Orange: full contact width.
          // The pale seam previews the movement before the water rises.
          write(bed,f.open,null,POND.lip,f.hot?.18:.3+.13*f.fill);
          write(front,f.open,-POND.lip,POND.lip,f.hot?.94:.62);
          write(crest,f.hot?f.open:1-((f.fill*2)%1),-.097,.097,.99);
          for(let j=-6;j<=6;j++){
            const x=f.half*j/6.4;
            const h=f.hot?1.24+.22*Math.cos(j*5+11*f.age):.19+.37*f.fill;
            pose.position.set(x,h*.44,pondFront(x,sign,f.open));
            pose.rotation.x=-sign*.29;pose.scale.set(f.half/POND.half,h,1);
            pose.updateMatrix();teeth.setMatrixAt(count++,pose.matrix);
          }
        }
        teeth.count=count;teeth.instanceMatrix.needsUpdate=true;
      }
    }
    if(this.ashFX){
      const f=this.sim.ashField(),{group,sectors,rocks}=this.ashFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.126,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        for(const {o,h} of rocks)o.position.y=h*(Math.min(1,f.fill*5)-.59);
        const {sparks,pose}=this.ashFX;
        let count=0;
        if(f.hot)for(const i of [-1,0,1]){
          if(!(i?f.arms:f.head))continue;
          for(let j=0;j<12;j++){
            const t=(f.age*1.92+j*.382)%1;
            const a=(i?i*(ASH.edge+ASH.side)*.5:0)+.148*Math.sin(j*11);
            const r=ASH.near+.42+t*(f.range-ASH.near-.75);
            pose.position.set(r*Math.sin(a),.23+.73*Math.sin(PI*t),r*Math.cos(a));
            pose.scale.set(.061,.16+.213*Math.sin(PI*t),.067);
            pose.rotation.set(.87,a,0,'YXZ');pose.updateMatrix();
            sparks.setMatrixAt(count++,pose.matrix);
          }
        }
        sparks.count=count;sparks.instanceMatrix.needsUpdate=true;
        for(const {bed,rim,rays,pulse,part,far} of sectors){
          const on=far===f.range&&(!part||f[part]);
          bed.visible=rim.visible=on;
          for(const ray of rays){ray.visible=on;ray.material.opacity=.93}
          if(pulse)pulse.visible=on;
          if(!on)continue;
          bed.material.opacity=part?(f.hot?.84:.31+.2*f.fill):.69;
          rim.material.opacity=.96;
          if(pulse){
            const t=f.hot?(f.age*2.73)%1:f.fill;
            pulse.scale.setScalar((ASH.near+.23+(far-ASH.near-.23)*t)/far);
            pulse.material.opacity=.94;
          }
        }
      }
    }
    if(this.mawFX){
      const f=this.sim.mawField(),{group,sectors,teeth,pose,pool,rim,pulse}=this.mawFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x+Math.sin(f.yaw)*f.scale*f.center,.126,f.z+Math.cos(f.yaw)*f.scale*f.center);
        group.rotation.y=f.yaw;group.scale.set(f.rx*f.scale,f.scale,f.rz*f.scale);
        pool.visible=rim.visible=pulse.visible=f.throat;
        rim.material.opacity=.96;pool.material.opacity=f.hot?.82:.31+f.fill*.21;
        pulse.material.opacity=.93;pulse.scale.setScalar(1-f.fill*.95);
        let n=0;
        for(const [i,{bed,rim,inner}] of sectors.entries()){
          bed.visible=rim.visible=inner.visible=!f.throat&&(i%2?f.head:f.arms);
          if(!bed.visible)continue;
          bed.material.opacity=f.hot?.81:.28+.202*f.fill;
          inner.material.opacity=rim.material.opacity=.97;
          for(let j=0;j<8;j++){
            const a=(i-.5+(j+.5)/8)*PI/2;
            const height=(f.hot?1.18:.16+.31*f.fill)*(j%2?.76:1);
            pose.position.set(.842*Math.cos(a),height*.48,-.842*Math.sin(a));
            pose.scale.set(.033,height,.03);pose.rotation.set(0,a,f.hot?.146:.031+.121*f.fill,'YXZ');
            pose.updateMatrix();teeth.setMatrixAt(n++,pose.matrix);
          }
        }
        teeth.count=n;teeth.instanceMatrix.needsUpdate=true;
        teeth.material.color.setHex(f.hot?0xfffaf4:0xffd47f);teeth.material.opacity=.94;
      }
    }
    if(this.gateFX){
      const f=this.sim.cloudField(),{group,bed,edge,crest,foam,pose}=this.gateFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.114,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        const set=(o,i,x,y,z,w,d,h=1)=>{
          pose.position.set(x,y,z);pose.scale.set(w,h,d);
          pose.updateMatrix();o.setMatrixAt(i,pose.matrix);
        };
        const z=(f.back+f.limit)/2,d=f.limit-f.back;
        let n=0;
        for(const [i,[l,r]] of f.spans.entries()){
          const x=(l+r)/2,w=r-l;
          set(bed,i,x,0,z,w,d);
          for(const a of [0,1]){
            set(edge,4*i+a,a?r:l,.009,z,.069,d);
            set(edge,4*i+2+a,x,.009,a?f.limit:f.back,w,.08);
          }
          const depth=(f.front-f.back)*(f.hot?1:.04+.49*(1+f.age/f.wind));
          set(crest,i,x,.021,f.back+depth/2,w,depth);
          // Scalloped rolling crest inside the same lateral span as damage.
          const count=Math.ceil(w/.89);
          for(let j=0;j<count;j++){
            const a=f.age*7+j*1.74+i,h=(f.hot?.61:.15)*(1+.32*Math.sin(a));
            const cx=l+(j+.5)*w/count;
            set(foam,n++,cx,h*.72,f.back+depth*(.51+.11*Math.cos(a)),w*.5/count,depth*.35,h);
            if(j) set(foam,n++,cx-w*.5/count,h*.42,f.back+depth*.68,w*.62/count,depth*.31,h*.77);
            set(foam,n++,cx,h*1.39,f.back+depth*(.33+.17*Math.sin(a)),w*.35/count,depth*.15,h*.54);
          }
        }
        bed.count=crest.count=f.spans.length;edge.count=bed.count*4;foam.count=n;
        for(const o of group.children)o.instanceMatrix.needsUpdate=true;
      }
    }
    if(this.skipFX){
      const f=this.sim.skipField(),{group,bed,rim,pulse,spark,pose}=this.skipFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.117,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        const set=(o,i,x,y,z,r,h=1)=>{
          pose.position.set(x,y,z);pose.scale.set(r,h,r);
          pose.updateMatrix();o.setMatrixAt(i,pose.matrix);
        };
        let n=0;
        for(const [k,{x,z,r,i,hot,fromX,fromZ}] of f.marks.entries()){
          const t=f.age-f.step*i;
          set(bed,k,x,0,z,r);set(rim,k,x,.005,z,r);
          const progress=1+Math.min(0,t)/(f.wind+f.step*i);
          const jump=hot?Math.sin(PI*t/f.contact):0;
          set(pulse,k,x,.012+jump*.23,z,r*(hot?.95-.61*jump:.09+.86*progress));
          if(i!==f.beat)continue;
          // Visual-only arc: the unmarked water below it stays safe.
          const u=clamp(1+t/(i?f.step-f.contact:.62),0,1);
          const y=.16+1.12*Math.sin(u*PI)+(i?0:2.46*(1-u));
          set(spark,n++,lerp(fromX,x,u),y+jump*.77,lerp(fromZ,z,u),.158+.14*jump,.26+.64*jump);
        }
        bed.count=rim.count=pulse.count=f.marks.length;spark.count=n;
        for(const o of group.children)o.instanceMatrix.needsUpdate=true;
      }
    }
    if(this.silkFX){
      const f=this.sim.silkField(),{group,knots,bed,edge,cord,pose}=this.silkFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.102,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        const flash=f.hot?Math.sin(PI*f.age/.45):0;
        bed.material.opacity=f.hot?.71:.36+.17*f.charge;
        edge.material.opacity=.93;cord.material.opacity=.99;
        cord.material.color.setHex(f.hot?0xf5ffff:0xffde71);
        for(const [i,{side,offset,span}] of f.threads.entries()){
          pose.rotation.y=side*PI/4;
          const set=(mesh,index,d,width,height)=>{
            const z=(offset+d)*Math.SQRT1_2;
            pose.position.set(side*z,height,z);
            pose.scale.set(2*span,1,width);
            pose.updateMatrix();mesh.setMatrixAt(index,pose.matrix);
          };
          set(bed,i,0,2*f.half,0);
          set(edge,2*i,f.half-.061,.122,.003);
          set(edge,2*i+1,.061-f.half,.122,.003);
          // Threads draw in from each pair of edges, then lift off the snow.
          set(cord,i,side*(1-f.charge)*(f.half-.13),.069+.091*f.charge+.19*flash,.009+flash*.71);
          // Knots anchor the two ends. A pair of glints travel down
          // the thread, meeting at the instant of contact.
          for(let j=0;j<4;j++){
            const pin=j<2,sign=j%2?1:-1;
            const u=sign*(span-.16)*(pin?1:f.hot?Math.min(1,f.age/.45):1-f.charge);
            const z=offset+(pin?0:side*(1-f.charge)*(f.half-.13));
            pose.position.set((side*z+u)*Math.SQRT1_2,(pin?.065:.04)+flash*.71,(z-side*u)*Math.SQRT1_2);
            pose.scale.set(pin?.18:.39,pin?.19+.34*flash:.119,pin?.18:.128);
            pose.updateMatrix();knots.setMatrixAt(i*4+j,pose.matrix);
          }
        }
        bed.count=cord.count=f.threads.length;edge.count=2*bed.count;knots.count=4*bed.count;
        for(const o of group.children)o.instanceMatrix.needsUpdate=true;
      }
    }
    if(this.kilnFX){
      const f=this.sim.kilnField(),{group,beds,lee,rock,embers,pose}=this.kilnFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.108,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        const band=(o,a,b,inner,outer,alpha)=>{
          const pos=o.geometry.attributes.position;
          let n=0;
          for(let j=0;j<32;j++){
            const u=a+(b-a)*j/32,v=a+(b-a)*(j+1)/32;
            const x=Math.sin(u),z=Math.cos(u),X=Math.sin(v),Z=Math.cos(v);
            pos.setXYZ(n++,x*inner,0,z*inner);pos.setXYZ(n++,x*outer,0,z*outer);pos.setXYZ(n++,X*outer,0,Z*outer);
            pos.setXYZ(n++,x*inner,0,z*inner);pos.setXYZ(n++,X*outer,0,Z*outer);pos.setXYZ(n++,X*inner,0,Z*inner);
          }
          pos.needsUpdate=true;o.material.opacity=alpha;
          o.position.z=f.gust?0:f.rock;
        };
        lee.visible=f.stone&&f.gust;
        if(lee.visible)band(lee,-f.shade,f.shade,f.rock,f.radius,.48+.12*f.charge);
        const fall=clamp((f.age+.42)/.42,0,1);
        rock.visible=f.stone&&(f.gust||fall>0);
        const u=f.gust?1:fall;
        rock.position.set(0,.43+2.31*(1-u*u),f.rock-.55*(1-u));
        rock.rotation.set(.46,2*u,.13);
        rock.scale.set(1.39,.84,.8).multiplyScalar(.34+.66*u);
        rock.material.emissiveIntensity=f.gust?.018:1.04*(1-clamp(f.age/.36,0,1));
        rock.children[0].material.color.setHex(f.gust?0x5cfeff:0xffdc61);
        const arcs=f.gust?f.sectors:[[0,2*PI,f.impact]];
        let k=0;
        for(const [i,[bed,rim,front]] of beds.entries()){
          bed.visible=rim.visible=front.visible=!!arcs[i];
          if(!arcs[i])continue;
          const [lo,hi,r]=arcs[i];
          bed.material.color.setHex(f.hot?0xff4a0c:0xde102b);
          band(bed,lo,hi,0,r,f.hot?.73:.4+.21*f.charge);
          band(rim,lo,hi,r-.13,r,.97);
          band(front,lo,hi,Math.max(0,r*f.charge-.16),r*f.charge,.87);
          if(!f.hot)continue;
          const count=f.gust?12:30;
          for(let j=0;j<count;j++){
            const a=lo+(hi-lo)*(j+.5)/count,u=(j*.618)%1;
            const lift=Math.sin(PI*f.age/(f.gust?.38:.36))*(.62+u);
            const d=r*(.18+.73*u);
            pose.position.set(d*Math.sin(a),lift*.47,d*Math.cos(a)+(f.gust?0:f.rock));
            pose.rotation.set(.71,a,0,'YXZ');pose.scale.set(1,lift,1);
            pose.updateMatrix();embers.setMatrixAt(k++,pose.matrix);
          }
        }
        embers.visible=k>0;embers.count=k;embers.instanceMatrix.needsUpdate=true;
      }
    }
    if(this.viseFX){
      const f=this.sim.viseField(),{group,beds,lines,splinters,pose}=this.viseFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.11,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        let n=0,k=0;
        const line=(x,z,w,d)=>{
          pose.rotation.set(0,0,0);pose.position.set(x,.018,z);pose.scale.set(w,1,d);
          pose.updateMatrix();lines.setMatrixAt(n++,pose.matrix);
        };
        for(const [i,o] of beds.entries()){
          const box=f.boxes[i];
          o.visible=!!box;
          if(!box)continue;
          const [a,b,c,d]=box,w=b-a,h=d-c,x=(a+b)/2,z=(c+d)/2;
          o.position.set(x,0,z);o.scale.set(w,1,h);
          o.material.color.setHex(f.hot?0xff4825:0xc30c27);
          o.material.opacity=f.hot?.79:.4+.22*f.charge;
          line(x,c+.065,w,.13);line(x,d-.065,w,.13);
          line(a+.065,z,.13,h);line(b-.065,z,.13,h);
          const sign=i===1?-1:1;
          if(f.jets)line(x,c+.1+(h-.2)*f.charge,w,.2);
          else line(x+sign*(w-.2)*(f.charge-.5),z,.2,h);
          if(!f.hot)continue;
          const lift=Math.sin(Math.PI*f.age/(f.jets?.4:.39));
          for(let j=0;j<24;j++){
            const u=(j+.5)/24,v=.13+.74*(j*.618%1);
            const height=(.63+v)*lift;
            pose.position.set(a+w*(f.jets?v:u),.5*height,c+h*(f.jets?u:v));
            pose.rotation.set(f.jets?.56:0,0,f.jets?0:-sign*.55);
            pose.scale.set(1,height,1);pose.updateMatrix();splinters.setMatrixAt(k++,pose.matrix);
          }
        }
        lines.count=n;lines.instanceMatrix.needsUpdate=true;
        splinters.visible=k>0;splinters.count=k;splinters.instanceMatrix.needsUpdate=true;
      }
    }
    if(this.coralFX){
      const f=this.sim.coralTide(),{group,steps,petals,foam,pose}=this.coralFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.109,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        let n=0;
        const phase=f.inverse?f.t-1.51:f.t;
        for(const {id,bed,edge,lace} of petals){
          const on=f.inverse||(id===0?f.front:f.sides);
          bed.visible=edge.visible=lace.visible=on;
          if(!on)continue;
          bed.material.color.setHex(f.hot?0xff473c:0xc10840);
          bed.material.opacity=f.hot?.78:.37+f.charge*.22;
          edge.material.opacity=.99;lace.material.opacity=f.hot?1:.76;
          lace.material.color.setHex(f.hot?0xfffce9:0xff795c);
          const base=(2*id-1)*Math.PI/3;
          for(let j=0;j<=steps;j++){
            const a=base+2*Math.PI*j/(3*steps),x=Math.sin(a),z=Math.cos(a);
            const rim=coralRim(a),lo=f.inverse?rim+f.gap:f.near,hi=f.inverse?f.far:rim;
            const band=(o,l,r)=>{
              const v=o.geometry.attributes.position,h=o.renderOrder*.013;
              v.setXYZ(2*j,l*x,h,l*z);v.setXYZ(2*j+1,r*x,h,r*z);
            };
            band(bed,lo,hi);
            if(f.inverse)band(edge,lo,Math.min(hi,lo+.17));
            else band(edge,Math.max(lo,hi-.17),hi);
            const wave=f.hot?Math.min(1,phase/.4):f.charge;
            const line=lo+(hi-lo)*(f.inverse?1-wave:wave);
            band(lace,Math.max(lo,line-.12),Math.min(hi,line+.12));
          }
          for(const o of [bed,edge,lace])o.geometry.attributes.position.needsUpdate=true;
          if(!f.hot)continue;
          for(let j=0;j<24;j++){
            const a=base+2*Math.PI*(j+.5)/72;
            const r=coralRim(a),lo=f.inverse?r+f.gap:f.near,hi=f.inverse?f.far:r;
            const dist=lo+(hi-lo)*(.18+.77*((j*.618)%1));
            const h=Math.max(0,Math.sin(Math.PI*phase/.46));
            pose.position.set(Math.sin(a)*dist,.17+1.16*h,Math.cos(a)*dist);
            pose.rotation.set(.4*Math.cos(a),a,.45*Math.sin(a));pose.scale.set(.84,1+4.7*h,.84);pose.updateMatrix();
            foam.setMatrixAt(n++,pose.matrix);
          }
        }
        foam.visible=n>0;foam.count=n;foam.instanceMatrix.needsUpdate=true;
      }
    }
    if(this.dialFX){
      const f=this.sim.sandFlow(),{group,fans,dust,arrows,pose}=this.dialFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.098,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        let n=0,marks=0;
        for(const {sign,bed,left,right,crest,lip} of fans){
          const open=sign>0?f.plus:f.minus;
          bed.visible=left.visible=right.visible=open;
          crest.visible=lip.visible=open&&f.hot;
          if(!open)continue;
          const band=(o,lo,hi,side=0)=>{
            const a=o.geometry.attributes.position;
            for(let i=0;i<4;i++){
              const r=i<2?lo:hi,w=f.slope*r;
              const x=side?side*(w-(i%2)*.122):(i%2?1:-1)*w,z=sign*r;
              a.setXYZ(i,f.out?z:x,o.renderOrder*.009,f.out?x:z);
            }
            a.needsUpdate=true;
          };
          const lo=f.out&&f.hot?f.lo:f.near,hi=!f.out&&f.hot?f.hi:f.far;
          band(bed,lo,hi);band(left,lo,hi,-1);band(right,lo,hi,1);
          bed.material.opacity=f.hot?.39:.35+f.charge*.21;
          if(!f.hot){
            for(let j=0;j<3;j++){
              const r=sign*(3.75+3.45*j+(f.out?1:-1)*(f.charge*2-1)*1.19);
              pose.position.set(f.out?r:0,.039,f.out?0:r);
              pose.rotation.set(0,f.out?sign*Math.PI/2:sign>0?Math.PI:0,0);
              pose.scale.set(.55+Math.abs(r)*.11,1,1);pose.updateMatrix();
              arrows.setMatrixAt(marks++,pose.matrix);
            }
            continue;
          }
          band(crest,f.lo,f.hi);
          band(lip,f.out?Math.max(f.lo,f.hi-.19):f.lo,f.out?f.hi:Math.min(f.hi,f.lo+.19));
          for(let j=0;j<24;j++){
            const u=(j*.618+f.t*2)%1,r=f.lo+u*(f.hi-f.lo),x=(j/12-.962)*r*f.slope,z=sign*r;
            pose.position.set(f.out?z:x,.18+.91*Math.sin(Math.PI*u),f.out?x:z);
            pose.rotation.set(j,f.t*6,j*.41);pose.scale.set(.71,1.95,.74);pose.updateMatrix();
            dust.setMatrixAt(n++,pose.matrix);
          }
        }
        arrows.visible=marks>0;arrows.count=marks;arrows.instanceMatrix.needsUpdate=true;
        dust.visible=n>0;dust.count=n;dust.instanceMatrix.needsUpdate=true;
      }
    }
    if(this.nectarFX){
      const f=this.sim.nectarTrap(),{group,track,left,right,pool,rim,timer,grains,pose}=this.nectarFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.086,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        const z=f.t<.2?f.to:f.tip;
        track.visible=left.visible=right.visible=f.t<.811;
        track.material.opacity=f.lash?.83:.31+.25*f.charge;
        track.position.set(0,.015,(f.from+z)*.5);
        track.scale.set(2*f.half,1,z-f.from);
        for(const side of [-1,1]){
          const o=side<0?left:right;
          o.position.set(side*(f.half-.05),.026,track.position.z);
          o.scale.set(.1,1,z-f.from);
        }
        pool.visible=rim.visible=timer.visible=f.radius>0;
        pool.position.set(0,0,f.center);rim.position.set(0,.021,f.center);
        pool.scale.setScalar(f.radius);rim.scale.setScalar(f.radius);
        pool.material.opacity=f.burst?.82:.15+.35*clamp(f.t,0,1);
        timer.position.set(0,.04,f.center);timer.scale.setScalar(f.radius*clamp((f.t+.18)/1.26,0,1));
        grains.visible=f.burst;
        if(f.burst){
          const t=(f.t-1.08)/.32;
          for(let i=0;i<grains.count;i++){
            const a=i*2.4,r=f.radius*(.5+.5*Math.sin(i*7)**2)*Math.sqrt(t);
            pose.position.set(r*Math.sin(a),.12+(1.25+.65*Math.cos(i))*Math.sin(t*Math.PI),f.center+r*Math.cos(a));
            pose.rotation.set(a,t*8,i);pose.scale.setScalar(1.6-t);
            pose.updateMatrix();grains.setMatrixAt(i,pose.matrix);
          }
          grains.instanceMatrix.needsUpdate=true;
        }
      }
    }
    if(this.inkFX){
      const f=this.sim.inkStroke(),{group,path,left,right,pool,crest,spray,drop}=this.inkFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.089,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        const ribbon=(mesh,start,end,x0,x1,y,peak=0)=>{
          const a=mesh.geometry.attributes.position,n=a.count/2-1;
          for(let i=0;i<=n;i++){
            const z=lerp(start,end,i/n),x=this.sim.inkX(z),h=y+peak*Math.sin(Math.PI*i/n);
            a.setXYZ(2*i,x+x0,h,z);a.setXYZ(2*i+1,x+x1,h,z);
          }
          a.needsUpdate=true;
        };
        const w=f.half;
        path.material.opacity=.39+.32*f.charge;
        ribbon(path,f.front,f.end,-w,w,0);
        ribbon(left,f.back,f.end,-w,-w+.11,.016);
        ribbon(right,f.back,f.end,w-.11,w,.016);
        pool.visible=crest.visible=spray.visible=f.hot;
        if(f.hot){
          const depth=f.front-f.back;
          ribbon(pool,f.back,f.front,-w,w,.023,.16);
          ribbon(crest,f.back+.58*depth,f.front,-w,w,.058,Math.min(.48,depth*.57));
          // Break up the crest without throwing particles onto dry ground.
          for(let i=0;i<spray.count;i++){
            const t=(m.t*3.8+i*.618)%1;
            const z=f.front-depth*(.07+.66*t),height=Math.sin(t*Math.PI);
            const r=(.058+.062*height)*Math.min(1,depth*3);
            drop.position.set(this.sim.inkX(z)+w*1.78*((i+.5)/spray.count-.5),
              .14+height*(.47+.58*Math.abs(Math.sin(i*8.3))),z);
            drop.rotation.x=t-.28;drop.scale.set(r,r*(1.2+height),r);
            drop.updateMatrix();spray.setMatrixAt(i,drop.matrix);
          }
          spray.instanceMatrix.needsUpdate=true;
        }
      }
    }
    if(this.harrowFX){
      const f=this.sim.quillRows(),{group,lanes,pose}=this.harrowFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.078,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        for(const {side,path,rim,rain} of lanes){
          path.visible=rim.visible=f.split||side===1;
          rain.visible=path.visible&&f.elapsed>-.16;
          if(!path.visible)continue;
          path.position.z=rim.position.z=f.gap*side;
          path.scale.set(f.reach,1,f.depth);
          rim.position.y=.018;rim.scale.set(Math.SQRT2*f.reach,1,Math.SQRT2*f.depth);
          path.material.color.setHex(f.hot?0xff4106:0xd50040);
          path.material.opacity=f.hot?.88:.49+.27*f.charge;
          if(!rain.visible)continue;
          const n=f.reach>3?15:6;
          rain.count=n*2;
          for(let i=0;i<rain.count;i++){
            const row=i>=n?1:-1;
            const x=((i%n+.5+.19*row)*2/n-1)*f.reach;
            const height=1.41+.35*Math.sin(i*3.88);
            pose.position.set(x,Math.max(0,-f.elapsed)*28,f.gap*side+row*f.depth*.51);
            pose.rotation.set(row*.12,0,-x*.035);
            pose.scale.set(1,height*(1-.55*clamp((f.elapsed-.21)/.11,0,1)),1);
            pose.updateMatrix();rain.setMatrixAt(i,pose.matrix);
          }
          rain.instanceMatrix.needsUpdate=true;
        }
      }
    }
    if(this.bellowsFX){
      const f=this.sim.bellowsPath(),{group,lanes}=this.bellowsFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.073,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        const far=f.outer+f.slope*(f.end-f.start);
        for(const {side,path,rim,flare,core} of lanes){
          const quad=(o,y,a,b,c,d)=>{
            const p=o.geometry.attributes.position;
            p.setXYZ(0,side*a,y,f.start);p.setXYZ(1,side*b,y,f.start);p.setXYZ(2,side*c,y,f.end);
            p.setXYZ(3,side*a,y,f.start);p.setXYZ(4,side*c,y,f.end);p.setXYZ(5,side*d,y,f.end);
            p.needsUpdate=true;
          };
          quad(path,0,f.inner,f.outer,far,f.inner);
          path.material.opacity=f.hot?.95:.46+.31*f.charge;
          path.material.color.setHex(f.hot?0xff3410:0xdf0039);
          const x=f.center?f.outer-.11:f.inner;
          quad(rim,.022,x,x+.11,x+.11,x);
          flare.visible=core.visible=f.hot;
          if(!f.hot)continue;
          // Layer short and tall tongues with moving tips above the marked floor.
          for(const o of [flare,core]){
            const p=o.geometry.attributes.position,k=o===core?.72:1;
            for(let i=0;i<24;i++){
              const phase=side*i*2.41+17*m.t;
              const z=f.start+((i%12)+.4*Math.sin(phase)+.44)/12*(f.end-f.start);
              const w=f.outer+f.slope*(z-f.start)-f.inner;
              const mid=f.inner+w*(i<12?.29:.69),r=w*(.17+.106*Math.sin(phase+1.33))*k;
              const h=k*(1.28+.51*Math.cos(phase)+.19*Math.sin(1.94*phase));
              // Bending ribbons moving down the vent. The core never
              // masks the side rails or reaches into the safe strip.
              for(let j=0;j<18;j++){
                const idx=j%6,level=(Math.floor(j/6)+(idx===2||idx>=4?1:0))/3;
                const x=mid+r*(.61*Math.sin(phase+level*5)+(idx===1||idx===2||idx===4?1:-1)*(1-level));
                p.setXYZ(18*i+j,side*x,.045+h*level,Math.min(f.end,z+level*h*.32));
              }
            }
            p.needsUpdate=true;
          }
        }
      }
    }
    if(this.leafFX){
      const f=this.sim.leafPath(),{group,lanes}=this.leafFX;
      group.visible=!!f;
      if(f){
        group.position.set(f.x,.066,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        const depth=f.end-f.v+2*f.d,mid=(f.end+f.v)/2;
        lanes.forEach(({path,edge,roll,mark,arrow},i)=>{
          const bounds=f.lanes[i];
          path.visible=edge.visible=!!bounds;roll.visible=!!bounds&&(f.hot||f.charge>.45);
          mark.visible=!!bounds&&f.hot;arrow.visible=!!bounds&&!f.hot;
          if(!bounds)return;
          const [lo,hi]=bounds,u=(lo+hi)/2,w=hi-lo;
          path.position.set(u,0,mid);path.scale.set(w,1,depth);
          path.material.opacity=f.hot?.42:.42+.28*f.charge;
          edge.position.set(i?lo+.055:hi-.055,.024,mid);edge.scale.set(.11,1,depth);
          arrow.position.set(u,.035,mid-1.25+2.5*f.charge);
          mark.position.set(u,.04,f.v);mark.scale.set(w,1,2*f.d);
          const r=.23+.77*f.charge;
          roll.position.set(u,r*f.d,f.v);roll.scale.set(w,r,r);
          roll.rotation.x=f.v/f.d+f.charge*PI;
        });
      }
    }
    if(this.pistolFX){
      const f=this.sim.snapWave();
      const {group,preview,base,rails,arrows,surge,bubble}=this.pistolFX;
      group.visible=!!f;
      if(f){
        const {jet,wave,hot,cross,charge}=f,b=cross?wave:jet;
        group.position.set(f.x,.073,f.z);group.rotation.y=f.yaw;group.scale.setScalar(f.scale);
        preview.visible=f.preview;
        preview.position.set(wave.u,0,wave.v);preview.scale.set(2*wave.w,1,2*wave.d);
        base.position.set(b.u,.01,b.v);base.scale.set(2*b.w,1,2*b.d);
        base.material.color.setHex(hot?0xff310b:0xd40032);base.material.opacity=hot?.92:.47+.26*charge;
        surge.visible=hot;
        surge.position.set(b.u,.11,b.v);surge.rotation.y=cross?0:-PI/2;
        surge.scale.set(cross?b.w:b.d,(cross?1.42:1.95)*(1-f.travel*.72),.8+f.travel*1.8);
        bubble.visible=(cross||f.preview)&&!hot;
        bubble.position.set(wave.u,.84,wave.v);
        bubble.scale.setScalar(cross?1.06-.76*charge:.48*charge);
        for(let i=0;i<2;i++){
          const sign=i*2-1,edge=rails[i],arrow=arrows[i];
          edge.position.set(b.u+(cross?0:sign*(b.w-.05)),.03,b.v+(cross?sign*(b.d-.05):0));
          edge.scale.set(cross?2*b.w:.1,1,cross?.1:2*b.d);
          arrow.visible=!hot;arrow.rotation.y=cross?sign*PI/2:0;
          arrow.position.set(b.u+(cross?sign*b.w*(.39+.32*charge):0),.04,b.v+(cross?0:sign*1.26+charge-.5));
        }
      }
    }
    if(this.iceRails){
      const f=this.sim.floeDrive();
      for(const {side,group,trail,base,edge,crystal,arrow} of this.iceRails){
        group.visible=!!f;
        if(!f)continue;
        group.position.set(f.x,.061,f.z);group.rotation.y=f.yaw;
        group.scale.set(side*f.scale,f.scale,f.scale);
        const {inner:u,z0:z,width:w,depth:d,outer:v,last:b}=f;
        const fork=Math.max(z,f.fork);
        // Sweep a rectangle first straight ahead, then diagonally.
        const p=trail.geometry.attributes.position;
        p.setXYZ(0,u,0,z-d);p.setXYZ(1,u+w,0,z-d);
        p.setXYZ(2,u+w,0,fork-d);p.setXYZ(3,u,0,fork-d);
        p.setXYZ(4,v+w,0,b-d);p.setXYZ(5,v+w,0,b+d);
        p.setXYZ(6,v,0,b+d);p.setXYZ(7,u,0,fork+d);
        p.needsUpdate=true;
        base.position.set(u+w/2,.014,z);base.scale.set(w,1,2*d);
        base.material.color.setHex(f.hot?0xff310b:0xb40039);
        edge.position.set(u+w/2,.025,z+d*(2*f.charge-1));edge.scale.set(w,1,.115);
        arrow.visible=!f.hot&&v>0;
        if(arrow.visible){
          const t=.27+.45*f.charge;
          arrow.position.set(w/2+t*v,.046,fork+t*(b-fork));
          arrow.rotation.y=Math.atan2(v,b-fork);arrow.scale.setScalar(1.67);
        }
        crystal.visible=f.hot;
        if(f.hot){
          crystal.position.set(u+w/2,.03,z);crystal.scale.set(w,.49+.08*Math.sin(this.clock*34),2*d);
        }
      }
    }
    if(this.printFX){
      const f=this.sim.miragePrint();
      this.printFX.forEach(({base,rim,pulse,shard},i)=>{
        const d=f?.prints[i];
        base.visible=rim.visible=!!d;
        pulse.visible=!!d&&d.pad===f.pad;
        shard.visible=pulse.visible&&f.hot;
        if(!d)return;
        const {x,z,r}=d,active=pulse.visible,hot=shard.visible;
        base.position.set(x,.063,z);base.scale.setScalar(r);
        rim.position.set(x,.072,z);rim.scale.setScalar(r);
        base.material.color.setHex(active?(hot?0xff4b09:0xc6003d):d.pad?0xfb9519:0x00e3da);
        base.material.opacity=active?.73:d.pad?.21:.29;
        rim.material.color.setHex(active?(hot?0xfffddb:0xff3820):d.pad?0xffb734:0x81fff8);
        rim.material.opacity=active?1:.83;
        if(active){
          pulse.position.set(x,.093,z);pulse.scale.setScalar(r*(hot?.75:f.charge));
          pulse.material.color.setHex(hot?0xffcb58:0xffedaa);pulse.material.opacity=1;
        }
        if(hot){
          const h=r*(.4+.16*Math.sin(this.clock*34+i));
          shard.position.set(x,h*.65,z);shard.scale.set(.28*r,h,.28*r);
          shard.material.color.setHex(0xffe598);shard.material.opacity=.92;
        }
      });
    }
    if(this.loomFX){
      const f=this.sim.tideStrings();
      this.loomFX.forEach(({strip,wire,borders,wave,bead},i)=>{
        const d=f?.offsets[i];
        strip.visible=wire.visible=borders[0].visible=borders[1].visible=d!=null;
        wave.visible=d!=null&&f.hot;
        bead.visible=d!=null;
        if(d==null)return;
        const {x,z,r,yaw,near,far,hot,charge,beat}=f;
        const c=Math.cos(yaw),s=Math.sin(yaw),len=far-near;
        const place=(o,u,width,length,y)=>{
          const v=near+length*.5;
          o.position.set(x+c*u+s*v,y,z-s*u+c*v);
          o.rotation.y=yaw;o.scale.set(width,length,1);
        };
        place(strip,d,2*r,len,.074);
        strip.material.color.setHex(hot?0xff500f:0xe40d45);
        borders.forEach((o,j)=>{
          place(o,d+(2*j-1)*r*.953,.094*r,len,.087);
          o.material.color.setHex(hot?0xfff3bb:0xff7336);
        });
        // The yellow stroke reaches the far end on the damage tick.
        place(wire,d,hot?.36*r:.134*r,charge*len,.096);
        const z1=near+len*charge;
        bead.position.set(x+c*d+s*z1,.21,z-s*d+c*z1);
        bead.rotation.y=yaw+this.clock*4;bead.scale.set(.22*r,.38*r,.22*r);
        if(hot){
          // A vibrating antinode stays within the edges of the hit strip.
          place(wave,d,r,len,.2);
          const a=wave.geometry.attributes.position;
          for(let j=0;j<a.count;j++){
            const u=a.getY(j)+.5;
            a.setX(j,(j%2?.077:-.077)+.61*Math.sin(Math.PI*u)*Math.sin(this.clock*39+u*9));
            a.setZ(j,.49*r*Math.sin(Math.PI*u)**2);
          }
          a.needsUpdate=true;
          wave.material.color.setHex(beat?0xff8cec:0x82faff);
        }
      });
    }
    if(this.slagFX){
      const f=this.sim.splitCinder();
      this.slagFX.forEach(({side,disk,edge,clock,core,trail,mark},i)=>{
        const d=f?.dots[i];
        disk.visible=edge.visible=!!d;
        clock.visible=!!d&&!f.hot;
        mark.visible=trail.visible=!!f?.beat&&!f.hot;
        core.visible=!!d&&(f.hot||(!f.beat&&f.charge>.63));
        if(!d)return;
        const {r,yaw,hot,charge,beat,scale}=f;
        disk.position.set(d.x,.079,d.z);edge.position.set(d.x,.095,d.z);
        disk.scale.setScalar(r);edge.scale.setScalar(r);
        disk.material.color.setHex(hot?0xff550e:0xcd1044);
        edge.material.color.setHex(hot?0xfff2a8:0xff521f);
        if(!hot){
          clock.position.set(d.x,.11,d.z);clock.scale.setScalar(r*charge);
          if(beat){
            // Arrowheads move towards the ends of the two cold tracks.
            trail.rotation.y=yaw;mark.rotation.y=yaw+(side<0?Math.PI:0);
            const dx=side*Math.cos(yaw)*f.reach,dz=-side*Math.sin(yaw)*f.reach;
            trail.position.set(f.x+dx*.5,.068,f.z+dz*.5);trail.scale.set(f.reach,2*r,1);
            mark.position.set(f.x+dx*(.38+.51*charge),.12,f.z+dz*(.38+.51*charge));
            mark.scale.setScalar(r);
          }
        }
        if(core.visible){
          const t=hot?1:(charge-.63)/.37;
          const h=beat?.48*r:(4.46*(1-t)+2.32*Math.sin(Math.PI*t)+.52)*scale;
          core.position.set(lerp(this.m.x,d.x,t),h,lerp(this.m.z,d.z,t));
          core.rotation.set(beat?0:charge*7,yaw,beat?-side*f.travel*2:charge*4);
          core.scale.setScalar(r*(beat?.61:.31));
        }
      });
    }
    if(this.sunFX){
      const f=this.sim.sunTriangle();
      const {fill,edge,hole,timer,flash}=this.sunFX;
      fill.visible=edge.visible=!!f;
      hole.visible=!!f?.inner;
      timer.visible=!!f&&!f.hot;
      flash.visible=!!f?.hot;
      if(f){
        const {x,z,yaw,scale,half,depth,center,hot,inner,outer,charge}=f;
        const cx=x+scale*center*Math.sin(yaw),cz=z+scale*center*Math.cos(yaw);
        const band=(o,a,b,y,col,lift=0)=>{
          const p=o.geometry.attributes.position;
          p.setXYZ(0,0,lift,-2*a);p.setXYZ(1,a,lift,a);p.setXYZ(2,-a,lift,a);
          p.setXYZ(3,0,0,-2*b);p.setXYZ(4,b,0,b);p.setXYZ(5,-b,0,b);
          p.needsUpdate=true;
          o.position.set(cx,y,cz);o.rotation.y=yaw;o.scale.set(half*scale,scale,depth*scale);
          o.material.color.setHex(col);
        };
        const line=hot?0xfff2a8:0xff481c;
        band(fill,inner,outer,.073,hot?0xff550e:0xe30939);
        band(edge,outer-.046,outer,.094,line);
        if(inner)band(hole,inner,inner+.046,.094,line);
        if(hot)band(flash,outer,outer,.11,0xffefa3,inner?.73:1.09);
        else{
          const r=inner+(outer-inner-.027)*charge;
          band(timer,r,r+.027,.12,0xfff5b6);
        }
      }
    }
    if(this.seamFX){
      const f=this.sim.faultLines();
      this.seamFX.forEach(({tile,rim,timer,ahead,arrows,picks},i)=>{
        const row=f?.rows[i];
        tile.visible=rim.visible=!!row;
        timer.visible=!!row&&!f.hot;
        picks.visible=!!row && f.hot && !this.reducedMotion;
        // Orient both arrows toward the meeting point. The second bank
        // uses the other half of the same signed local axis.
        const dir=row?.reverse?-1:1;
        const lo=dir<0?-row.hi:row?.lo,hi=dir<0?-row.lo:row?.hi;
        ahead.visible=!!row&&f.beat===1&&f.hot&&lo>f.stop;
        arrows.visible=!!row&&f.beat===1&&(!f.hot||lo-f.stop>1.25);
        if(!row)return;
        const {u,width}=row,{scale,yaw,hot,beat,charge}=f;
        const c=Math.cos(yaw),s=Math.sin(yaw);
        const place=(mesh,y,z,len)=>{
          z*=dir;
          mesh.position.set(f.x+scale*(c*u+s*z),y,f.z+scale*(c*z-s*u));
          mesh.rotation.y=dir<0?yaw+Math.PI:yaw;
          mesh.scale.set(2*width*scale,scale,len*scale);
        };
        place(tile,.079,(lo+hi)/2,hi-lo);
        place(rim,.093,(lo+hi)/2,hi-lo);
        tile.material.color.setHex(hot?0xff500b:0xd31542);
        rim.material.color.setHex(hot?0xffefa1:0xff4618);
        // Keep the untravelled portion visible; only the bright moving
        // slab does damage. At a crest break both stop on the same tick.
        if(ahead.visible){
          ahead.material.color.setHex(0xd31542);
          place(ahead,.08,(lo+f.stop)/2,lo-f.stop);
        }
        if(arrows.visible){
          arrows.material.color.setHex(0xffce94);
          const end=hot?lo:hi;
          place(arrows,.101,(end+f.stop)/2,end-f.stop);
        }
        if(hot)place(picks,.1,(lo+hi)/2,hi-lo);
        else{
          timer.material.color.setHex(0xfff2bc);
          place(timer,.112,lo+(hi-lo)*(beat?1-charge:charge),.124);
        }
      });
    }
    if(this.roeFX){
      const f=this.sim.foamBurst();
      const lane=this.skipLane;
      lane.visible=!!f?.end;
      if(lane.visible){
        const a=f.dots[0],b=f.end;
        lane.position.set((a.x+b.x)/2,.07,(a.z+b.z)/2);
        lane.rotation.set(-Math.PI/2,f.yaw,0,'YXZ');
        lane.scale.set(2*a.r,Math.hypot(a.x-b.x,a.z-b.z),1);
      }
      this.roeFX.forEach(({disk,rim,clock,bubble},i)=>{
        const d=f?.dots[i] || (i===1 && f?.end);
        if(this.m.gobyPlan){
          // Leave a clean wake. Amber outlines are future landings,
          // a single filled disk is counting down or making contact.
          const next=f?.tide && i>f.beat;
          const now=!!d && i===f.beat;
          rim.visible=!!d && (now || !!next || !!f.end);
          disk.visible=now || !!(d && f.end);
          clock.visible=now && !f.hot;
          bubble.visible=clock.visible && !!f.tide && !this.reducedMotion;
          if(!rim.visible)return;
          const {x,z,r}=d;
          rim.position.set(x,.093,z);rim.scale.setScalar(r);
          disk.position.set(x,.08,z);disk.scale.setScalar(r);
          rim.material.color.setHex(next?0xffc947:f.hot?0xffefa1:0xff4715);
          disk.material.color.setHex(f.hot?0xff500b:0xd31542);
          if(!clock.visible)return;
          clock.material.color.setHex(0xfff3be);
          clock.position.set(x,.11,z);clock.scale.setScalar(r*(1-.95*f.charge));
          if(!bubble.visible)return;
          const a=i?f.dots[i-1]:this.sim.mParts().find(p=>p.n==='head');
          const u=i?f.charge:clamp((f.charge-.45)/.55,0,1);
          const y=(.67+(i?1.32:1.97)*Math.sin(Math.PI*u)+(i?0:1-u))*f.scale;
          bubble.position.set(a.x+(x-a.x)*u,y,a.z+(z-a.z)*u);
          bubble.scale.setScalar(.31*r);return;
        }
        disk.visible=rim.visible=!!d;
        clock.visible=!!d&&!f.hot;bubble.visible=clock.visible&&!this.reducedMotion;
        if(!d)return;
        const {x,z,r}=d;
        disk.position.set(x,.079,z);rim.position.set(x,.092,z);
        disk.scale.setScalar(r);rim.scale.setScalar(r);
        disk.material.color.setHex(f.hot?0xff500b:0xd31542);
        rim.material.color.setHex(f.hot?0xffefa1:0xff4715);
        if(f.hot)return;
        clock.material.color.setHex(0xfff3be);
        clock.position.set(x,.11,z);clock.scale.setScalar(r*(1-.95*f.charge));
        // Only the marked landings deal damage. The new bubbles spring
        // from the first impact and finish their arcs inside the marked rims.
        const u=f.beat?f.charge:clamp((f.charge-.77)/.23,0,1);
        const start=f.beat?f:this.sim.mParts().find(p=>p.n==='head');
        const v=f.beat?.4:1.52+1.19*Math.max(0,1-Math.abs(f.charge-.6)*6);
        const a=r*(f.beat?.37:.36)*(f.beat?1:clamp((f.charge-.42)*3,0,1));
        const y=(v*(1-u)+Math.sin(u*Math.PI)*(f.beat?2.34:1.37))*f.scale+a*u;
        bubble.position.set(start.x+(x-start.x)*u,y,start.z+(z-start.z)*u);
        bubble.scale.setScalar(Math.max(.001,a));
      });
    }
    if(this.filament){
      const f=this.sim.resinThread();
      this.resinArc.forEach((o,j)=>{
        o.visible=!!f?.sweep;
        if(!o.visible)return;
        o.position.set(f.x,.078,f.z);o.rotation.y=this.m.eaterPlan.aim;o.scale.setScalar(f.scale);
        const pos=o.geometry.attributes.position;
        let n=0;
        const point=(a,r)=>pos.setXYZ(n++,Math.sin(a)*r,0,Math.cos(a)*r);
        for(let i=0;i<36;i++){
          const a=f.side*f.span*(1-i/18),b=a-f.side*f.span/18;
          if(j){
            const r=f.back-.19;
            point(a,r);point(a,r+.102);point(b,r);
            point(b,r);point(a,r+.102);point(b,r+.102);
          }else if(i%2===0){
            const r=f.front-.57;
            point(a,r-.25);point(a,r+.25);point(b,r);
          }
        }
        o.geometry.setDrawRange(0,n);pos.needsUpdate=true;
      });
      this.filament.forEach((o,j)=>{
        o.visible=!!f;
        if(!o.visible)return;
        o.position.set(f.x,.09,f.z);o.rotation.y=f.yaw;o.scale.setScalar(f.scale);
        if(!j)o.material.opacity=f.hot?.43:.22+.11*f.charge;
        o.material.color.setHex((f.hot?[0xff480c,0xffdd72,0xfff7bc]:[0xb6042a,0xff5319,0xffe8ac])[j]);
        const pos=o.geometry.attributes.position;
        let n=0;
        function strip(x,z,b,d,l,r,h=0,k=0){
          const y=.019*j;
          pos.setXYZ(n++,x+l,y+h,z);pos.setXYZ(n++,x+r,y+h,z);
          pos.setXYZ(n++,b+l,y+k,d);pos.setXYZ(n++,b+r,y+k,d);
        }
        const w=f.half,rows=f.rows,last=rows.length-1;
        for(let i=0;i<last;i++){
          const x=rows[i],b=rows[i+1],z=f.back+f.step*i,d=z+f.step;
          if(j===0)strip(x,z,b,d,-w,w);
          else if(j===1){
            strip(x,z,b,d,-w,-w+.106);strip(x,z,b,d,w-.106,w);
            if(!i)strip(x,z,x,z+.085,-w,w);
            if(i===last-1)strip(b,d-.085,b,d,-w,w);
          }else if(f.hot){
            // A taut amber thread above a thinner contact line.
            const lift=i=>this.reducedMotion?.09:.21+.28*Math.sin(Math.PI*i/last);
            strip(x,z,b,d,-.143,.143,lift(i),lift(i+1));
            strip(x,z,b,d,-.049,.049);
          }else{
            const a=w*(1-f.charge);
            if(i%4!==(f.beat?3:0)){
              strip(x,z,b,d,-a,-a+.085);strip(x,z,b,d,a-.085,a);
            }else{
              const l=f.beat?0:.43,r=.43-l;
              for(const s of [-1,1])strip(x+s*l,z,b+s*r,d,-.085,.085);
            }
          }
        }
        o.geometry.setDrawRange(0,n/4*6);pos.needsUpdate=true;
      });
    }
    if(this.cornice){
      const f=this.sim.snowEaves();
      this.cornice.forEach((o,j)=>{
        o.visible=!!f && (j!==1||!!f.shelter.length);
        if(!o.visible)return;
        o.position.set(f.x,.092,f.z);o.rotation.y=f.yaw;o.scale.setScalar(f.scale);
        if(!j)o.material.opacity=f.hot?.44:.23+.1*f.charge;
        if(f.close)o.material.color.setHex([f.hot?0xf65a12:0xb63a06,0,0xffac14,0xfff5bf][j]);
        else o.material.color.setHex((f.hot?[0xff480c,0x008ac3,0xffffdc,0xafffff]:[0xb00036,0x007ed6,0xff492b,0xfff3c0])[j]);
        const pos=o.geometry.attributes.position;
        let n=0;
        function quad(l,r,a,b,d=0){
          const y=j*.017;
          pos.setXYZ(n++,l,y,a);pos.setXYZ(n++,r,y,a+d);
          pos.setXYZ(n++,l,y,b);pos.setXYZ(n++,r,y,b+d);
        }
        const a=f.back,b=f.front;
        for(const [l,r] of j===1?f.shelter:f.lanes){
          if(j<2)quad(l,r,a,b);
          else if(j===2){
            quad(l,l+.115,a,b);quad(r-.115,r,a,b);
            quad(l,r,a,a+.115);quad(l,r,b-.115,b);
          }else{
            const m=(l+r)/2;
            if(f.local){
              if(f.close){
                // Blunt edge facing the spent snow, arrows into the closing gap.
                const dir=-Math.sign(m),tip=m+dir*(f.hot?.39:.4+1.24*f.charge);
                for(let z=.14;z<b;z+=1.65){
                  for(const side of [-1,1])quad(tip,tip-dir*.41,z-.066,z+.066,side*.34);
                  if(f.hot && !this.reducedMotion){
                    pos.setXYZ(n++,m-.16,.07,z);pos.setXYZ(n++,m+.16,.07,z);
                    pos.setXYZ(n++,m+dir*.16,.61,z+.11);pos.setXYZ(n++,m+dir*.2,.68,z+.11);
                  }
                }
              }else{
                const w=(r-l)*.48*(1-f.charge);
                for(const dir of [-1,1])quad(m+dir*w-.055,m+dir*w+.055,a,b);
              }
              continue;
            }
            // Close the timing bars and point out of the gust. When the
            // cornice falls the chevrons reverse, towards the exposed head.
            // The first hit sends wind across the ground. The second
            // drops icicles only over the marked wing shadows.
            if(!this.reducedMotion && (f.hot || (f.beat && f.charge>.58))){
              const height=f.beat?5.5*(1-f.charge):.07;
              for(let i=0;i<9;i++){
                const x=m+(i%2?-.27:.27)*(r-l),z=a+1.1+1.47*i;
                const lean=f.beat?.17:1.04,h=f.beat?1.23:.44;
                pos.setXYZ(n++,x,height,z);
                pos.setXYZ(n++,x-.17,height+h*.67,z+lean*.6);
                pos.setXYZ(n++,x+.14,height+h*.71,z+lean*.66);
                pos.setXYZ(n++,x+.18,height+h,z+lean);
              }
            }
            if(f.hot)continue;
            const w=(r-l)*.49*(1-f.charge);
            for(const sign of [-1,1]){
              const x=m+sign*w;
              quad(x-.055,x+.055,a,b);
              const dir=m===0?sign:-Math.sign(m);
              if(m!==0&&sign!==dir)continue;
              for(let z=0;z<=10;z+=2){
                const tip=m+dir*.81;
                for(const side of [-1,1])quad(tip,tip-dir*.46,z-.085,z+.085,side*.39);
              }
            }
          }
        }
        o.geometry.setDrawRange(0,n/4*6);pos.needsUpdate=true;
      });
    }
    if(this.sunFans){
      const f=this.sim.sunDial();
      this.sunFans.forEach((o,j)=>{
        o.visible=!!f;
        if(!f)return;
        o.position.set(f.x,.092,f.z);o.rotation.y=f.yaw;o.scale.setScalar(f.scale);
        o.material.opacity=j?[0,.95,.89][j]:f.hot?.43:.24+.09*f.charge;
        o.material.color.setHex((f.sweep?[f.hot?0xff5b16:0xb05103,0xffcd58,0xfff8cf]:
          f.hot?[0xff460e,0xffffc6,0xffad17]:[0xa50047,0xff7056,0xffffc6])[j]);
        const pos=o.geometry.attributes.position;
        let n=0;
        const r=f.radius,lo=f.inner||0,h=f.hot && !this.reducedMotion?.46:.09;
        if(f.width){
          const rect=(l,u,a,b)=>{
            pos.setXYZ(n++,l,j*.016,a);pos.setXYZ(n++,u,j*.016,a);
            pos.setXYZ(n++,l,j*.016,b);pos.setXYZ(n++,u,j*.016,b);
          };
          const w=f.width;
          if(!j)rect(-w,w,lo,f.hot?f.front:r);
          if(j===1){
            rect(-w,.11-w,lo,r);rect(w-.11,w,lo,r);
            rect(-w,w,r-.11,r);rect(-w,w,lo,lo+.11);
          }
          if(j===2){
            const z=f.hot?f.front:lo+.17+(r-lo-.17)*f.charge;
            rect(-w,w,z-.17,z);
          }
        }else{
          function point(a,d,y=0){pos.setXYZ(n++,Math.sin(a)*d,j*.016+y,Math.cos(a)*d)}
          function band(axis,half,a,b,y=0){
            for(let i=0;i<24;i++){
              const u=axis-half+2*half*i/24,v=u+2*half/24;
              point(u,a);point(v,a);point(u,b,y);point(v,b,y);
            }
          }
          for(const axis of f.axes){
            if(!j)band(axis,f.half,lo,r);
            if(j===1){
              band(axis,f.half,r-.13,r);
              for(const side of [-1,1]){
                const a=axis+side*f.half;
                point(a,lo);point(a-side*.047,lo);point(a,r);point(a-side*.014,r);
              }
              // A permanent inside rim outlines the safe shade across the whole arc.
              if(f.sweep)band(0,1.37,lo,lo+.11);
            }
            if(j===2){
              const end=lo+.34+(r-lo-.34)*f.charge;
              band(axis,f.half,end-.17,end,h);
              // Moving pointers on the outer rail show the direction before ignition.
              if(f.sweep && !f.hot){
                band(0,1.37,r-.09,r);
                const a=f.side*(1.18-2.36*f.charge);
                for(const d of [lo+.54,r-.47]){
                  point(a+f.side*.07,d+.31);point(a+f.side*.07,d-.31);
                  point(a-f.side*.07,d);point(a-f.side*.07,d);
                }
              }
            }
          }
        }
        o.geometry.setDrawRange(0,n/4*6);pos.needsUpdate=true;
      });
    }
    if(this.anvil){
      const f=this.sim.kilnPress();
      this.anvil.forEach((o,j)=>{
        o.visible=!!f;
        if(!f)return;
        o.position.set(f.x,.092,f.z);o.rotation.y=f.yaw;o.scale.setScalar(f.scale);
        o.material.opacity=j?[0,.94,.84][j]:f.hot?.44:.26+.1*f.charge;
        o.material.color.setHex((f.split && !f.seam?[0xe66712,0xffdb75,0xfff7c8]:f.hot?[0xff460e,0xffffc6,0xffad17]:[0xc70648,0xff958a,0xffecbd])[j]);
        const pos=o.geometry.attributes.position;
        let n=0;
        function quad(l,r,a,b,h=0){
          pos.setXYZ(n++,l,j*.016,a);pos.setXYZ(n++,r,j*.016,a);
          pos.setXYZ(n++,l,j*.016+h,b);pos.setXYZ(n++,r,j*.016+h,b);
        }
        for(const {l,r,a,b} of f.boxes){
          if(!j)quad(l,r,a,f.hot && f.front!=null?f.front:b);
          else if(j===1){
            quad(l,l+.12,a,b);quad(r-.12,r,a,b);
            quad(l,r,a,a+.12);quad(l,r,b-.12,b);
          }else if(f.closing&&a>0){
            // Show where the edge will travel, especially when the
            // starting line itself is outside a narrow portrait view.
            if(!f.hot){
              const sign=l<0?-1:1;
              for(let i=0;i<8;i++){
                const z=1.02+i*1.44,u=sign*(4.82-2.61*f.charge);
                for(const d of [-1,1]){
                  pos.setXYZ(n++,u,.062,z);
                  pos.setXYZ(n++,u+.32*sign,.062,z);
                  pos.setXYZ(n++,u+.66*sign,.062,z+d*.43);
                  pos.setXYZ(n++,u+.98*sign,.062,z+d*.43);
                }
              }
            }
            const x=l+.19+(r-l-.38)*(l<0?f.charge:1-f.charge);
            for(let i=0;i<12;i++)quad(x-.09,x+.09,lerp(a,b,i/12),lerp(a,b,(i+1)/12),f.hot && !this.reducedMotion?.62:.14);
          }else{
            // Gold inset edges warn of the delayed centreline.
            if(f.split && !f.seam){
              const x=l<0?r-.33:l+.23;
              quad(x,x+.1,a,b,.06);
            }
            const z=f.hot && f.front!=null?f.front-.1:a+.17+(b-a-.34)*(a>0?f.charge:1-f.charge);
            for(let i=0;i<12;i++)quad(lerp(l,r,i/12),lerp(l,r,(i+1)/12),z-.1,z+.1,f.hot && !this.reducedMotion?.43:.11);
          }
        }
        o.geometry.setDrawRange(0,n/4*6);pos.needsUpdate=true;
      });
    }
    if(this.drums){
      const f=this.sim.sporeDrums();
      this.drums.forEach((o,j)=>{
        o.visible=!!f;
        if(!f)return;
        const pos=o.geometry.attributes.position;
        // A second, inset lip on the loaded fist warns of the return
        // before it lands. Keep the safe ground outside the disk clear.
        const loaded=f.loaded && !f.outer;
        o.material.color.setHex((f.hot?[0xff8d14,0xfff9ba,0xfade5a]:
          loaded?[0xe20e30,0xffdd66,0xffc45b]:[0xe20e30,0xff7354,0xffd66c])[j]);
        let n=0;
        for(const {x,z,lo,hi} of f.rings){
          function band(a,b,y,h){
            for(let k=0;k<=64;k++){
              const t=k*TAU/64,u=Math.cos(t),v=Math.sin(t);
              pos.setXYZ(n++,x+u*a,y,z+v*a);
              pos.setXYZ(n++,x+u*b,y+h*(k%2?.52:1),z+v*b);
            }
          }
          if(!j)band(lo,hi,.086,0);
          else if(j===1){
            if(lo)band(lo,lo+.115,.105,0);
            if(loaded)band(hi-.36,hi-.26,.105,0);
            band(hi-.115,hi,.105,0);
          }else{
            const r=lo+.17+(hi-lo-.34)*f.charge;
            band(r-.11,r+.06,.128,f.hot && !this.reducedMotion?.44:.095);
          }
        }
        o.geometry.setDrawRange(0,n/130*384);pos.needsUpdate=true;
      });
    }
    if(this.channels){
      const f=this.sim.liveChannels();
      this.channels.forEach((o,j)=>{
        o.visible=!!f;
        if(!f)return;
        const geo=o.geometry,{position,color}=geo.attributes;
        geo.setDrawRange(0,f.lines.length*84);
        f.lines.forEach(({x,z,ex,ez,hot,charge},i)=>{
          const dx=ex-x,dz=ez-z,len=Math.hypot(dx,dz),u=dx/len,v=dz/len;
          for(let k=0;k<=14;k++){
            const t=k/14,a=(k<4?k-4:k>10?k-10:0)*PI/8;
            const along=j?t*len:Math.min(1,Math.max(0,(k-4)/6))*len+f.r*Math.sin(a);
            const kink=j?this.voltKinks[k]*f.r:0;
            const width=j?(hot?.119:.045+.05*charge):Math.cos(a)*f.r;
            const y=j?.138+(hot?.62:.063)*Math.abs(kink):.093;
            const c=this.voltTint.setHex(j?(hot?0xffffb4:t<=charge?0xffde4d:0xff7b3a):hot?0x7b23ff:charge>.78?0xff3011:0xba1426);
            for(let n=0;n<2;n++){
              const off=kink+(n?width:-width),id=i*30+k*2+n;
              position.setXYZ(id,x+along*u+off*v,y,z+along*v-off*u);
              color.setXYZ(id,c.r,c.g,c.b);
            }
          }
        });
        position.needsUpdate=color.needsUpdate=true;
      });
    }
    if(this.floes){
      const f=this.sim.drakeIce();
      const spikes=this.iceSpikes;
      spikes.visible=!!f?.active;
      if(spikes.visible){
        const mat=this.floeMatrix;
        spikes.count=4*f.cells.length;
        f.cells.forEach((c,i)=>{
          for(let j=0;j<4;j++){
            const a=f.yaw+PI*.5*j+.34,dx=Math.sin(a),dz=Math.cos(a);
            const h=(j%2?.61:.91)*(.22+.78*Math.sin(PI*f.burst));
            mat.set(1,dx*h*.49,0,c.x+dx*1.06, 0,h,0,.032, 0,dz*h*.49,1,c.z+dz*1.06, 0,0,0,1);
            spikes.setMatrixAt(4*i+j,mat);
          }
        });
        spikes.instanceMatrix.needsUpdate=true;
      }
      this.floes.forEach((o,j)=>{
        o.visible=!!f;
        if(!f)return;
        o.count=f.cells.length;
        const size=f.span*(j===2?.27+.73*f.charge:1),mat=this.floeMatrix;
        mat.makeScale(size,1,size);
        const sn=Math.sin(f.yaw)*size,cs=Math.cos(f.yaw)*size;
        mat.elements[0]=mat.elements[10]=cs;mat.elements[2]=-sn;mat.elements[8]=sn;
        f.cells.forEach((c,i)=>o.setMatrixAt(i,mat.setPosition(c.x,.095+.009*j,c.z)));
        o.instanceMatrix.needsUpdate=true;
        o.material.color.setHex(!j?(f.active?0x233776:0xdb091b):f.active?0x80faff:j===1?0xff4b13:0xffec97);
        o.material.opacity=j?.96:f.active?.74:.25+.23*f.charge;
      });
    }
    if(this.batCones){
      const pulse=this.sim.chordPulse();
      this.batPulse.forEach((o,j)=>{
        o.visible=!!pulse && (j===0?!pulse.rim:j===1||j===3?pulse.rim:j!==4||!this.reducedMotion);
        if(!o.visible)return;
        const {x,z,inner,outer,charge,rim,active}=pulse;
        o.position.set(x,.086+j*.005,z);
        o.scale.setScalar(j===3?inner/.93:j===4?outer-(outer-inner)*.9*charge:outer);
        o.material.color.setHex(j<2?(rim?0x9229bd:0xe12c20):rim?0x88ffff:0xffe784);
        o.material.opacity=j<2?(active?.59:.18+.18*charge):j===4?.49:.96;
      });
      const f=this.sim.batCall();
      this.batCones.forEach((group,i)=>group.forEach((o,j)=>{
        o.visible=!!f && i===Number(f.angle<.5);
        if(!o.visible)return;
        o.position.set(f.x,.092+j*.006,f.z);o.rotation.y=f.yaw;
        o.scale.setScalar(f.reach);
        o.material.color.setHex(j===0?(f.echo?0xb40763:0xcc1622):f.echo?0x7effff:0xffe399);
        o.material.opacity=j===0?(f.active?.67:.21+.17*f.charge):
          (j<2||j===5||f.charge>=(j-1)*.245)?.97:.24;
      }));
    }
    if(this.breakers){
      const f=this.sim.breakerFront();
      this.breakers.forEach((group,i)=>group.forEach((o,j)=>{
        o.visible=!!f && (j!==1 || !f.active);
        if(!o.visible)return;
        const shift=(i-.5)*(f.span+f.gap),sn=Math.sin(f.yaw),cs=Math.cos(f.yaw);
        o.position.set(f.x+sn*f.back+cs*shift,.09+.008*j,f.z+cs*f.back-sn*shift);
        o.rotation.y=f.yaw;
        o.scale.set((f.span-f.gap)*.5,f.active?1.33:.14+.44*f.charge,
          (j<2?f.limit:f.front)-f.back);
        o.material.color.setHex(j===0?0xc40835:j===1?0xffce76:j===2?0xffffff:0xd8ffff);
        o.material.opacity=j===0?(f.active?.18:.23+.2*f.charge):j===2?.76:.94;
      }));
    }
    if (this.beds) {
      const f=this.sim.lotusTraps();
      this.beds.forEach((bed,i)=>bed.forEach((o,j)=>{
        const mark=f?.marks[i],root=j>=3,k=j%3;
        o.visible=!!mark && root===f.root && (!root || mark.len>0);
        if(!o.visible)return;
        o.position.set(mark.x,.09+.007*k,mark.z);
        o.rotation.y=root?mark.yaw:0;
        const grow=k===2?f.charge:1;
        if(root)o.scale.set(f.half,f.active?1.85:.26,mark.len*grow);
        else o.scale.setScalar(f.r*grow);
        o.material.color.setHex(f.active?(k?0xfff9a8:0xff2d19):
          k===1?0xffdf82:k===2?0xff7230:0xcd003b);
        o.material.opacity=k===0?(f.active?.89:.28+.24*f.charge):k===1?.97:.79;
      }));
    }
    if (this.gusts) this.syncGusts();
    if (this.prisms) this.syncPrisms();
    if (this.quills) {
      const f=this.sim.jadeFlight(), pose=this.quillPose;
      this.quills.forEach((o,j)=>{
        const tip=j>=2;
        o.visible=!!f && (!tip || f.active);
        if (!o.visible) return;
        o.position.set(f.x,.08+.008*j,f.z);
        o.rotation.y=f.yaw;
        o.count=f.lanes.length;
        pose.scale.set(f.half,1,(tip?f.far:f.reach)-f.near);
        f.lanes.forEach((lane,i)=>{
          pose.position.set(lane*f.spacing,0,f.near);
          pose.updateMatrix();o.setMatrixAt(i,pose.matrix);
        });
        o.instanceMatrix.needsUpdate=true;
        o.material.color.setHex([0xb30032,0xffb269,0xff4218,0xfff7aa][j]);
        o.material.opacity=j===0?.28+.22*f.charge:.94;
      });
    }
    if (this.kiln) {
      const f=this.sim.forgeFan();
      this.kiln.forEach((o,j)=>{
        o.visible=!!f && (j!==4 || f.active);
        if (!o.visible) return;
        o.position.set(f.x,.084+.006*j,f.z);
        o.rotation.y=f.yaw;
        o.scale.setScalar(f.r*(j===2 ? .14+.86*f.charge : 1));
        o.material.color.setHex(f.active ? (j===0?0xf94a08:j===4?0xffc42e:0xffffff)
          : j===0?0xb00639:j===1?0xff6370:j===2?0xffab24:0xfff1cb);
        o.material.opacity=j===0 ? (f.active?.83:.29+.28*f.charge) : j===4?.73:.96;
      });
    }
    this.prints?.forEach((stamp,i)=>{
      const f=this.sim.rimePrint(i);
      stamp.forEach((o,j)=>{
        o.visible=!!f && (j!==4 || f.active);
        if(!o.visible)return;
        o.position.set(f.x,.08+j*.006,f.z);
        o.scale.setScalar(f.r*(j===3?.32+.68*f.charge:1));
        o.material.color.setHex(f.active?(j?0xffffff:0xd01949):
          f.follow?(j===0?0x052056:j===1?0x154bc6:j===2?0xd1ffff:0x00e9ff):
          j===0?0x7d154d:j===1?0xdf1334:j===2?0xffe2a6:0xff8d11);
        o.material.opacity=j===0?(f.active?.55:.16+.23*f.charge):.92;
      });
    });
    this.lanes?.forEach((strip,i)=>{
      const f=this.sim.q.mon==='mandrill'?this.sim.mandrillLane(i):this.sim.q.mon==='caiman'?this.sim.caimanLane(i):this.sim.q.mon==='scarab'?this.sim.scarabLane(i):this.sim.q.mon==='sickle'?this.sim.sickleLane(i):this.sim.q.mon==='chord'?this.sim.chordLane(i):this.sim.q.mon==='walrus'?this.sim.walrusLane(i):this.sim.q.mon==='lotus'?this.sim.lotusLane(i):this.sim.q.mon==='ram'?this.sim.ramLane(i):this.sim.q.mon==='opal'?this.sim.opalLane(i):this.sim.q.mon==='jade'?this.sim.jadeLane(i):this.sim.q.mon==='forge'?this.sim.forgeLane(i):this.sim.orchidLane(i);
      strip.forEach((o,j)=>{
        o.visible=!!f;
        if(!f)return;
        const side=j?(j===1?1:-1)*(f.width-.085)/2:0;
        o.position.set(f.x+side*Math.cos(f.yaw),.083,f.z-side*Math.sin(f.yaw));
        o.rotation.y=f.yaw;
        o.scale.set(j?.085:f.width,j?(f.active && !this.reducedMotion?.45:.09):.024,f.len);
        if(this.sim.q.mon==='mandrill'){
          o.material.color.setHex(f.active?0xffe88b:j?0xff9176:0xd61e35);
          o.material.opacity=j?.94:f.active?.54:.23+.19*f.charge;
          return;
        }
        if(this.sim.q.mon==='caiman'){
          o.material.color.setHex(f.active?0xfff5ae:j?(i?0x8efaff:0xffb391):(i?0x7040df:0xd8112d));
          o.material.opacity=j?(i?.55+.43*f.charge:.96):f.active?.56:i?.12+.32*f.charge:.24+.19*f.charge;
          return;
        }
        if(this.sim.q.mon==='scarab'){
          const lift=f.cue==='csLift';
          if(lift)o.position.y=.064;
          o.material.color.setHex(f.active?0xfff3ae:j?(lift?0xffda4e:0xffb391):(lift?0xee8300:0xe01133));
          o.material.opacity=j?(lift?.58+.41*f.charge:.95):f.active?.54:lift?.12+.32*f.charge:.24+.19*f.charge;
          return;
        }
        if(this.sim.q.mon==='sickle'){
          // Keep the later cut below the leading rail, then raise its edges.
          const cross=f.cue==='sdSplit';
          if(cross)o.position.y=.063;
          o.material.color.setHex(f.active?0xdefaff:j?(cross?0x77faff:0xffbc55):(cross?0x135ec2:0xd40c21));
          o.material.opacity=j?(cross?.59+.4*f.charge:.96):f.active?.59:cross?.14+.31*f.charge:.23+.22*f.charge;
          return;
        }
        if(f.cue==='rwPath'||f.cue==='rwCross'){
          const path=f.cue==='rwPath';
          o.material.color.setHex(path?0x0062ae:f.active?0xedffff:j?0x95ffff:0x0089c5);
          o.material.opacity=path?(j?.51:.14):j?.96:f.active?.69:.22+.23*f.charge;
          if(path)o.position.y=.07;
          return;
        }
        if(f.cue==='mlFence'||f.cue==='mlMaw'){
          const thorn=f.cue==='mlFence';
          o.material.color.setHex(f.active?0xffed93:j?(thorn?0xffc344:0xffa8ca):(thorn?0xd15105:0xd50054));
          o.material.opacity=j?.95:f.active?.58:.16+.26*f.charge;
          return;
        }
        if(f.cue==='grPath'||f.cue==='grWind'){
          const path=f.cue==='grPath';
          o.material.color.setHex(path?0x1581b7:f.active?0xefffff:j?0x8fffff:0x005a9e);
          o.material.opacity=path?(j?.52:.13):j?.96:f.active?.64:.18+.21*f.charge;
          if(path)o.position.y=.069;
          return;
        }
        o.material.color.setHex(f.cue==='onFocus'?(f.active?0xffffeb:j?0xb7ffff:0x0064bb):f.cue==='jpFold'?(f.active?0xeaffff:j?0x54ffff:0x007599):f.cue==='fbPour'?(f.active?0xffedbf:j?0xfff471:0xff7507):f.cue==='omHook'?(j?0x67ffff:0x027f96):f.active?0xfffee2:i===2?(j?0xffb5ef:0xb7145e):(j?0xffcb44:0xd3124b));
        o.material.opacity=j?.91:f.active?.49:.16+.23*f.charge;
      });
    });
    this.stamps?.forEach(([fill,rim,timer],i)=>{
      const f=bellDisc(this.sim.m,i);
      fill.visible=rim.visible=!!f;
      timer.visible=!!f && !f.active && f.charge>0;
      if(!f)return;
      for(const o of [fill,rim]){
        o.position.set(f.x,.08,f.z);o.scale.setScalar(f.r);
        o.material.color.setHex(f.echo?(o===rim?0xffcf58:0xe46606):o===rim?0xff6200:0xb0081c);
      }
      rim.material.opacity=.91;fill.material.opacity=f.active?.61:.13+.26*f.charge;
      if(timer.visible){
        timer.position.set(f.x,.088,f.z);timer.scale.setScalar(f.r*f.charge);
        timer.material.color.setHex(0xffedbb);timer.material.opacity=.79;
      }
    });
    this.sheets?.forEach(({wall,foot},i)=>{
      const f=this.sim.raySheet(i);
      wall.visible=foot.visible=!!f;
      if(!f)return;
      for(const o of [wall,foot]){o.position.set(f.x,.075,f.z);o.rotation.y=f.yaw;}
      foot.scale.set(f.width,.032,f.len);foot.material.opacity=f.active?.88:.22+.4*f.charge;
      wall.scale.set(.08,f.active?2.6:.2+f.charge*1.3,f.len);wall.material.opacity=f.active?.48:.22;
    });
    if (this.umbra) this.umbra.visible = false;
    if (this.tide) this.tide.visible=false;
    if(this.ebb)this.ebb.visible=false;
    this.zonePool.forEach((z, i) => {
      const q = Z[i]; z.d.visible = z.e.visible = z.r.visible = z.b.visible = z.sp.visible = false; if (!q) return;
      const col = q.c ?? ZONE_COL[q.k] ?? 0xff2a1a, k = clamp(q.t / Math.max(.01, q.d), 0, 1);
      // Leave the trail readable: no blanket of white flashes or tall
      // spikes hiding a fresh row of flowers. Rims match damage radii.
      if(q.k==='egg'){
        // The shell lands early. The rim stays fixed until its fuse burns out.
        const hit=q.t>=q.d,fade=1-clamp((q.t-q.d)/.34,0,1);
        for(const o of [z.d,z.e]){
          o.visible=true;o.position.set(q.x,o===z.d?.055:.066,q.z);
          const radius=o===z.d?q.r*(.15+.85*k):q.r;
          o.scale.set(radius,1,radius);
          o.material.color.setHex(o===z.d?0xcc1b15:0xffcf54);
          o.material.opacity=fade*(o===z.d?.11+.28*k:.93);
        }
        if(!hit){
          const a=clamp(q.t/.84,0,1);
          z.b.visible=true;
          z.b.position.set(lerp(q.sx,q.x,a),lerp(q.sy,.46,a)+Math.sin(a*PI)*(this.reducedMotion?1:4),lerp(q.sz,q.z,a));
          z.b.scale.set(.31,.46,.31);z.b.material.color.setHex(col);
        }
        return;
      }
      if(q.garden){
        const hit=q.t>=q.d,fade=Math.max(0,1-(q.t-q.d)/.31);
        if(hit && !fade)return;
        z.e.visible=z.d.visible=true;
        z.e.position.set(q.x,.059,q.z);z.e.scale.set(q.r,1,q.r);
        z.d.position.set(q.x,.053,q.z);
        const r=q.r*(hit?1:.18+.82*k);
        z.d.scale.set(r,1,r);
        z.e.material.color.setHex(col);z.e.material.opacity=hit?.7*fade:.89;
        z.d.material.color.setHex(q.root?0xd3461a:0xd37328);
        z.d.material.opacity=hit?.44*fade:.09+.38*k*k;
        if(hit && q.root){
          z.sp.visible=true;z.sp.position.set(q.x,0,q.z);z.sp.rotation.set(-.18,m.yaw,0);
          z.sp.scale.set(.65*q.r,(this.reducedMotion?.38:1.31)*fade,.65*q.r);
          z.sp.material.color.setHex(q.sc);z.sp.material.emissive.setHex(q.se);z.sp.material.opacity=.87*fade;
        }
        return;
      }
      if(q.k==='silk'){
        const hit=q.t>=q.d,fade=1-clamp((q.t-q.d)/.24,0,1);
        for(const o of [z.e,z.d]){
          o.visible=true;o.position.set(q.x,o===z.e?.071:.061,q.z);
          o.scale.set(q.r,1,q.r);o.material.color.setHex(o===z.e?col:0xe94228);
          o.material.opacity=hit?.4*fade:o===z.e?.8:.12+.32*k*k;
        }
        return;
      }
      if (q.k === 'umbra' && this.umbra) {
        const band = this.umbra;
        band.visible=true; band.position.set(q.x,.065,q.z); band.scale.set(q.r,1,q.r);
        band.material.color.setHex(0xff471b); band.material.opacity=.22+.47*k;
        for (const [mesh,r,tint] of [[z.e,q.r,col],[z.r,q.inner,0x65ffdd]]) {
          mesh.visible=true; mesh.position.set(q.x,.082,q.z); mesh.scale.set(r,1,r);
          mesh.material.color.setHex(tint); mesh.material.opacity=.89;
        }
        return;
      }
      if (q.k === 'pupil' && m.broke.arms) return;
      if((q.tide||q.mire) && this.tide){
        // Keep both foam edges exactly 0.9 m from the damaging centreline.
        const wave=this.tide, pos=wave.geometry.attributes.position, uv=wave.geometry.attributes.uv;
        const r=q.r+Math.max(0,q.t-q.d)*q.v;
        for(let j=0;j<pos.count;j++){
          const x=uv.getX(j)-.5,y=uv.getY(j)-.5,len=Math.hypot(x,y);
          const f=(r+(len<.375?-.9:.9))/len;
          pos.setXYZ(j,x*f,0,-y*f);
        }
        pos.needsUpdate=true;wave.position.set(q.x,.29,q.z);wave.visible=true;
        if(q.tide && this.ebb){
          wave.rotation.y=q.gap+q.half-PI/2;
          this.ebb.position.copy(wave.position);this.ebb.rotation.y=wave.rotation.y+PI;
          this.ebb.visible=true;
        }
        wave.material.color.setHex(col);wave.material.opacity=q.t<q.d?.38:.79;
        return;
      }
      // Sand-tail Scorpion whirlpool: the outer ring always matches the pull radius.
      if (q.k === 'whirl' && q.t < q.d) { const pr = q.pr; z.r.visible = true; z.r.position.set(q.x, .28, q.z); z.r.rotation.y = now * 3 + i; z.r.scale.set(pr, 1, pr); z.r.material.color.setHex(0xf0d090); z.r.material.opacity = .45 + .25 * Math.sin(now * 9 + i); }
      if (q.k === 'ring') {
        if (q.t < q.d) return; const r = q.r + (q.t - q.d) * q.v;
        z.r.visible = true; z.r.position.set(q.x, .3, q.z); z.r.scale.set(r, 1, r); z.r.material.color.setHex(col); z.r.material.opacity = .85 * (1 - r / q.rmax * .6); return;
      }
      if (q.k === 'pool' && q.t >= q.d) {
        const left = q.d + q.life - q.t; z.d.visible = true; z.d.position.set(q.x, .05, q.z); z.d.scale.set(q.r, 1, q.r);
        // A thin murky film with a bright rim reads as a puddle, not a painted disc.
        const fade = Math.min(1, left * 2); z.e.visible = true; z.e.position.set(q.x, .055, q.z); z.e.scale.set(q.r, 1, q.r); z.e.material.color.setHex(col); z.e.material.opacity = (.55 + Math.sin(now * 5 + i) * .15) * fade;
        z.d.material.color.setHex(0x4fae1c); z.d.material.opacity = (.2 + Math.sin(now * 6 + i) * .04) * fade; return;
      }
      // Prism Colossus pillar: a violet crystal column that shoots up, stands, and sinks away.
      if (q.k === 'pillar' && q.t >= q.d) { const u = q.t - q.d, h = (this.reducedMotion?1.25:2.55) * Math.min(1, u * 8) * Math.min(1, (q.d + q.life - q.t) * 4);
        z.sp.visible = true; z.sp.position.set(q.x, 0, q.z); z.sp.rotation.set(Math.sin(i * 7.1) * .08, i * 1.3, Math.sin(i * 3.3) * .08); z.sp.scale.set(q.r * .85, Math.max(.01, h), q.r * .85);
        z.sp.material.opacity = .59; z.sp.material.color.setHex(0xd6b8ff); z.sp.material.emissive.setHex(0x5a2aa0);
        z.e.visible = true; z.e.position.set(q.x, .055, q.z); z.e.scale.set(q.r, 1, q.r); z.e.material.color.setHex(col); z.e.material.opacity = .5; return; }
      // Warning disc fills toward detonation; the edge ring marks the full radius.
      const boom = q.t >= q.d, fade = boom ? 1 - (q.t - q.d) / (q.k === 'spike' || q.k === 'vent' ? .8 : .35) : 1;
      z.d.visible = z.e.visible = true; z.d.position.set(q.x, .05, q.z); z.e.position.set(q.x, .055, q.z);
      const rr = boom ? q.r : q.r * (.25 + .75 * k); z.d.scale.set(rr, 1, rr); z.e.scale.set(q.r, 1, q.r);
      z.d.material.color.setHex(boom ? q.storm || q.prison || q.magma ? col : 0xffffff : 0xff3a22); z.d.material.opacity = boom ? (q.storm||q.prison||q.magma?.28:.55) * fade : .14 + .32 * k; z.e.material.color.setHex(col); z.e.material.opacity = boom ? .6 * fade : .7;
      if (boom && (q.k === 'spike' || q.k === 'vent')) { const u = (q.t - q.d) / .8, h = q.r * 2.6 * Math.min(1, u * 4); z.sp.visible = true; z.sp.position.set(q.x, 0, q.z); z.sp.rotation.set(Math.sin(i * 7.1) * .25, i * 1.3, Math.sin(i * 3.3) * .25); z.sp.scale.set(q.r, q.prison?h*.19:q.magma?h*(this.reducedMotion?.25:.58):h, q.r); z.sp.material.opacity = Math.min(q.prison?.42:q.magma?.52:1, (1 - u) * 3); z.sp.material.color.setHex(q.sc ?? 0xbfefff); z.sp.material.emissive.setHex(q.se ?? 0x2a6f9a);
        // A zone's own sc/se colour wins (Bramble's thorns are brown-green); otherwise ice spikes stay pale blue; a lava geyser (Magma Hydra) is a glowing orange column.
        const lava = q.fx === 'fire', cry = q.fx === 'crystal'; if (q.sc === undefined) z.sp.material.color.setHex(lava ? 0xff7a2a : cry ? 0xd6b8ff : 0xbfefff); if (q.se === undefined) z.sp.material.emissive.setHex(lava ? 0xc03a08 : cry ? 0x5a2aa0 : 0x2a6f9a); }
      if (boom) return;
      // Something falls onto the zone: an arcing glob/bubble from its source, or a shard from the sky.
      if (q.sx !== undefined) { const y0 = this.def.dims.h * this.def.scale; z.b.visible = true; z.b.position.set(lerp(q.sx, q.x, k), y0 * (1 - k) + Math.sin(k * PI) * 7, lerp(q.sz, q.z, k)); z.b.scale.setScalar(q.k === 'pool' ? .6 : .5); z.b.material.color.setHex(q.k === 'pool' ? 0x7dff3a : col); }
      else if (q.k === 'rain' && !(q.storm && this.reducedMotion) && q.d - q.t < .45) { const f = 1 - (q.d - q.t) / .45; z.b.visible = true; z.b.position.set(q.x, 18 * (1 - f), q.z); z.b.scale.set(.35, 1.1, .35); z.b.material.color.setHex(col); }
    });
    const A = m.atk, er = m.enr ? .85 : 1, on = m.state === 'atk' && m.ak === 'beam' && A && m.t >= A.w * er && m.t < A.w * er + A.a;
    this.beams.forEach((b, i) => {
      if(this.lightFans){
        const f=m.state==='atk' && m.lanternPlan;
        const lit=!!(f?.dir && m.flag===1 && (!i||f.rear));
        b.core.visible=b.glow.visible=lit;
        if(!lit)return;
        const yaw=m.yaw+i*PI,off=(i?2.36:LIGHT_INNER)*this.def.scale,y=(i?2.19:2.81)*this.def.scale;
        const length=f.outer-off;
        for(const o of [b.core,b.glow]){
          o.position.set(m.x+Math.sin(yaw)*off,y,m.z+Math.cos(yaw)*off);
          o.rotation.set(Math.atan2(y-.35,length),yaw,0,'YXZ');
          const width=o===b.core?.38:.95;
          o.scale.set(width,width*.65,Math.hypot(length,y-.35));
        }
        return;
      }
      const show = on && (i === 0 || m.phase); b.core.visible = b.glow.visible = show; if (!show) return;
      const d = this.def.dims, sc0 = this.def.scale, yaw = m.yaw + i * PI, w = .7 + Math.sin(now * 40 + i) * .08;
      // dims.beamY/beamZ (optional): where the front beam leaves the body, e.g. the Source Lantern's lure.
      const y = d.beamY ? d.beamY * sc0 : d.h * sc0 * 1.15 * .55, f = i === 0 && d.beamZ ? d.beamZ * sc0 : 0, bx = m.x + Math.sin(yaw) * f, bz = m.z + Math.cos(yaw) * f;
      for (const [o, sc] of [[b.core, w], [b.glow, w * 2.6]]) { o.position.set(bx, y, bz); o.rotation.set(Math.atan2(y - .4, 27), yaw, 0, 'YXZ'); o.scale.set(sc, sc * .6, 27); }
    });
    const ch = m.state === 'atk' && m.ak === 'chain' && A && m.t < A.w+.19 ? m.chain : null, hot = ch && m.t >= A.w; let ci = 0;
    if (ch) for (let s = 0; s + 3 < ch.length && ci < this.chainBolts.length - 2; s += 2) {
      const x0 = ch[s], z0 = ch[s + 1], x1 = ch[s + 2], z1 = ch[s + 3], y0 = s ? 1.1 : 1.6, n = 3;
      let px = x0, pz = z0, py = y0;
      for (let j = 1; j <= n; j++) {
        const f = j / n, jit = !this.reducedMotion && j < n ? (hot ? .5 : .2) : 0, sd = Math.floor(now * (hot ? 30 : 8)) + s * 7 + j * 13,
          nx = x0 + (x1 - x0) * f + Math.sin(sd * 12.9898) * jit, nz = z0 + (z1 - z0) * f + Math.sin(sd * 78.233) * jit, ny = y0 + (1.1 - y0) * f + Math.sin(sd * 3.7) * jit * .6;
        const o = this.chainBolts[ci++], dx = nx - px, dy = ny - py, dz = nz - pz, len = Math.hypot(dx, dy, dz), w = hot ? .22 : .07;
        o.visible = true; o.position.set(px, py, pz); o.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0, 'YXZ'); o.scale.set(w, w, len);
        o.material.opacity = hot ? .95 : .25 + .2 * clamp(m.t / A.w, 0, 1); px = nx; py = ny; pz = nz;
      }
    }
    for (; ci < this.chainBolts.length; ci++) this.chainBolts[ci].visible = false;
    const pull = m.state === 'atk' && m.ak === 'blizzard' && m.flag===1 && !this.reducedMotion;
    this.snowSwirl.forEach((o, i) => {
      o.visible = !!pull; if (!o.visible) return;
      const f = 1 - ((now * .45 + i * .618) % 1), r = 2.5 + f * (BLIZZARD.range - 2.5), ang = i * 2.399 + now * 1.4 + (1 - f) * 2.2,
        x = m.x + Math.sin(ang) * r, z = m.z + Math.cos(ang) * r, y = .3 + (i % 6) * .45 + f * .8;
      if(m.tuskPlan?.lee.some(a=>Math.hypot(x-a.x,z-a.z)<a.r+.65)){o.visible=false;return;}
      // Each streak points along its inward spiral path, longer at the rim.
      o.position.set(x, y, z); o.rotation.set(0, ang + PI / 2 + .55, 0, 'YXZ'); o.scale.set(1, 1, 1.2 + f * 2.4);
    });
    const fp = m.state === 'atk' && m.ak === 'fist' ? m.fp || [] : [], fy = (this.def.dims.armZ ? 2.2 : 2) * this.def.scale, tnow = performance.now() / 1000;
    this.fists.forEach((o, i) => { o.visible = i * 2 < fp.length; if (o.visible) { o.position.set(fp[i * 2], fy, fp[i * 2 + 1]); o.rotation.set(this.reducedMotion?0:tnow * 4, this.reducedMotion?i:tnow * 3 + i, 0); } });
    const op = m.state === 'atk' && m.ak === 'orbit' ? m.op || [] : [];
    this.shards.forEach((o, i) => { o.visible = i * 2 < op.length; if (o.visible) { o.position.set(op[i * 2], 2.2 + Math.sin(tnow * 4 + i) * .25, op[i * 2 + 1]); o.rotation.set(.3, this.reducedMotion?i:tnow * 4 + i, 0); } });
    // Magma Hydra's strike: a faint line while a head takes aim, a burning streak as it lands.
    const lg = m.state === 'atk' && m.ak === 'lunge' && A ? m.lg : null, ls = this.lungeStreak; ls.visible = !!lg;
    if (lg) { const since = m.t - lg[4], hot = since >= 0 && since < .22, dx = lg[2] - lg[0], dz = lg[3] - lg[1], L = Math.hypot(dx, dz), w = hot ? .9 : .12;
      ls.visible = since < .22; ls.position.set(lg[0], hot ? 1.4 : .15, lg[1]); ls.rotation.set(0, Math.atan2(dx, dz), 0, 'YXZ'); ls.scale.set(w, hot ? .7 : .05, L * (hot ? Math.min(1, since / .06 + .2) : 1));
      ls.material.opacity = hot && !this.reducedMotion ? .74 : .41; ls.material.color.setHex(hot ? 0xffa03a : 0xff3a22); }
    const tg = this.tongue, tl = m.state === 'atk' && m.ak === 'tongue' ? m.tl || 0 : 0; tg.visible = tl > .2;
    if (tg.visible) { const d = this.def.dims, sc0 = this.def.scale, f = (d.headZ + .2) * sc0, y = (d.mouthY || d.h * .5) * sc0;
      tg.position.set(m.x + Math.sin(m.yaw) * f, y, m.z + Math.cos(m.yaw) * f); const drop=y-(m.toadPlan ? .55 : 1.1);
      tg.rotation.set(Math.atan2(drop,tl),m.yaw,0,'YXZ');tg.scale.set(.42*sc0,.2*sc0,Math.hypot(tl,drop)); }
  }
  hideTele() { for (const k in this.tele) this.tele[k].visible = false; }
  showTele(kind, x, z, yaw, sx, sz, k) { const t = this.tele[kind]; t.visible = true; t.position.x = x; t.position.z = z; t.rotation.y = yaw; t.scale.set(sx, 1, sz); t.material.opacity = .12 + .38 * clamp(k, 0, 1); }


  // Hunt music: this hunt's track while hunting, its rage track while enraged, silence once over.
  musicCue() { if (this.practice || (this.G.status && this.G.status !== 'ready')) return; const over = this.over || this.ended || this.m?.state === 'dead'; setBgm(over || !this.bgm ? null : this.m?.enr ? this.bgm.rage : this.bgm.hunt); setBgmDuck(!!this.paused && !over); }
  frame(rdt) {
    if(this.G.status && this.G.status!=='ready'){this.in.clear();this.sim.clearInputs();this.ticker.reset();if(!this.skipRender)this.r.render(this.scene,this.cam);return;}
    if (this.paused && !this.session) { this.ticker.reset(); if (!this.skipRender) this.r.render(this.scene,this.cam); return; }
    if (this.in.take('pause')) { this.ui.pause(); if (!this.session) { this.ticker.reset(); return; } }
    // Camera input belongs to presentation, and only its yaw enters tick commands.
    this.updCam(rdt);
    if(this.session){
      const recovering=this.session.service(performance.now(),document.hidden);
      if(recovering){this.in.clear();this.sim.clearInputs();}
      if(this.session.recovery?.phase==='buffer')this.previous=this.sim.snapshot();
    }
    // A hard restore starts a new presentation history, including owner and
    // projectile poses. Show the authoritative snapshot once before ticking;
    // neither a stale interpolation pair nor accumulated time crosses epochs.
    const restored = this.session && (this.session.restoreGeneration ?? 0) !== (this.restoreGeneration ?? 0);
    if (restored) {
      this.restoreGeneration = this.session.restoreGeneration;
      this.previous = this.sim.snapshot(); this.ticker.reset();
    }
    this.fixedSteps=0;
    this.ticker.advance(restored ? 0 : this.session?.recovery?.phase==='active'?Math.min(rdt,1/60):rdt, () => {
      this.fixedSteps++;
      this.previous = this.sim.snapshot();
      if (this.session) this.presentEvents(this.session.tick(this.in.sample(this.cy, this.cp), performance.now()));
      else { this.sim.step({ [this.localId]: this.in.sample(this.cy, this.cp) }); this.presentEvents(); }
    });
    // Wall-time view pause only: fixed ticks and input above always continue.
    // Publish the new contact pose before holding the view, never freeze the windup.
    if (!this.counterPoseDue && (this.impactStop || 0) > 0) { this.impactStop = Math.max(0,this.impactStop-rdt); this.updHud(); return; }
    this.counterPoseDue=false;
    this.remoteAudioHits?.();
    if(this.session){const ids=new Set([this.localId,...this.session.rep.hunters.keys()]);this.gsSound?.prune(ids);this.weaponSound?.prune(ids);}
    this.gsImpacts?.update(rdt); this.slashes?.update(rdt, this.cam); this.rings?.update(rdt);
    const dt = this.stop > 0 ? 0 : this.slow > 0 ? rdt*.28 : rdt;
    this.dazeView?.(dt); // hammer knockout stars (hm-daze.js)
    // Hammer bat: the beast's feet plough dust while it slides.
    // A spent beast (sim EXHAUST) pants: pale puffs from the mouth, faster while it stands panting.
    { const m = this.sim.m, c = this.sim.clock; if (m && m.tired > c && m.state !== 'dead' && dt > 0 && Math.random() < dt * (m.pant > c ? 5 : 2.2)) { const hd = this.sim.mParts?.().find(q => q.n === 'head'); if (hd) { const y = this.sim.hitY('head'); for (let i = 0; i < 2; i++) this.jet('breath', hd.x + Math.sin(m.yaw) * .3, y, hd.z + Math.cos(m.yaw) * .3, m.yaw, 1.4 + Math.random() * 1.4, .8, 1.1); } } }
    { const kb = this.sim.m?.kb; if (kb && dt > 0 && Math.random() < .7) { const v = Math.hypot(kb.x, kb.z), w = (this.def?.dims?.bw || 1.2) * (this.def?.scale || 1); this.burst('dust', this.sim.m.x + (Math.random() - .5) * w, .15, this.sim.m.z + (Math.random() - .5) * w, 2, 2 + v * .2, .55); } }
    for (const b of this.debris || []) if (!b.rest) { b.vy -= 18 * dt; const o = b.m.position; o.x += b.vx * dt; o.y += b.vy * dt; o.z += b.vz * dt; b.m.rotation.x += b.rx * dt; b.m.rotation.z += b.rz * dt;
      if (b.m.userData?.wilt && b.vy<0) {
        b.m.scale.setScalar(clamp(o.y/b.m.userData.wilt,0,1));
        if(o.y<.06){b.m.visible=false;b.rest=true;}
        continue;
      }
      if (o.y < .12) { o.y = .12; if (b.vy < -2.5) { b.vy *= -.28; b.vx *= .5; b.vz *= .5; b.rx *= .4; b.rz *= .4; } else b.rest = true; } }
    for (const q of this.parts) if (q.life > 0) { q.life -= dt; q.vy -= q.g * dt; const o = q.m.position; o.x += q.vx * dt; o.y += q.vy * dt; o.z += q.vz * dt; if (o.y < .05) { o.y = .05; q.vy *= -.3; } const k = q.life / q.max; q.m.scale.setScalar(Math.max(.01, k) * 1.2 * (q.sz || 1)); q.m.rotation.x += dt * 9; if (q.life <= 0) q.m.visible = false; }
    this.elemFx?.update(dt); this.arena.update(dt,this.clock); this.weather?.update(dt, this.cam.position); this.pillars?.update(this.sim.pd, dt); this.gather?.update(this.p, this.sim.clock, dt); this.swarms?.update(this.p, this.sim.clock, dt); this.vents?.update(this.m.vr, this.m.zones, this.sim.clock, dt); this.pods?.update(this.sim.bl, this.m.zones, this.sim.clock, dt); this.hiveV?.update(this.sim.hv, this.m, this.m?.bees > this.sim.clock ? this.lookTarget?.() : null, this.sim.clock, dt); this.vineV?.update(this.sim.vn, this.m, this.sim.clock, dt); this.dropsV?.update(this.sim.drops, this.sim.clock, dt); this.stuckA?.update(dt); this.trackBeast?.(dt); this.fieldTick?.(); this.birdsTick?.(dt); this.printsV?.update(dt); if (this.grassV && typeof grassActors === 'function') this.grassV.update(grassActors(this.sim.players, this.sim.m, this.def?.scale), dt); if (!this.paused && !this.over && !document.hidden) this.weaponSound?.tick?.(this.sim.players, this.p); if ((this.sim.pickN || 0) > (this.pickSeen || 0)) { this.pickSeen = this.sim.pickN; this.ui?.toast('mat_pick', 'good'); sfx('goal'); } this.mud?.update(this.sim.ms, this.sim.clock, dt, this.mudStuck ?? -1); this.mudStuck = -1; this.boulder?.update(this.sim.bd, this.sim.clock, (this.p?.bp || 0) / BOULDER.push, dt); this.updMap?.(dt); this.syncModels(dt); this.petView?.update(this.session ? this.session.rep?.world?.pets : this.sim.pets, dt, !!this.session); this.comboHud?.update(this.p,this.paused?0:dt); this.petSound?.update(this.session ? this.session.rep?.world?.pets : this.sim.pets, dt, this.p, !this.paused && !this.over && !document.hidden); this.eliteAura?.update(dt, this.m, this.def, this); this.coatView?.update(this.m, this.def, dt); this.finishView?.update(this.finishSpot?.(), dt); this.trapView?.update(this.sim.tr, this.m, this.def, this.sim.clock, dt); if (this.flashView) this.flashView.update(this.sim.fb, this.m, this.m?.hold === 'flash' ? this.sim.mParts().find(q => q.n === 'head') : null, this.def, this.sim.clock, dt);
    const alpha = this.ticker.alpha;
    const p0 = this.previous.players.find(p => p.id === this.localId) || this.p;
    const p = interpolatePose(p0,this.p,alpha), m = interpolatePose(this.previous.m,this.m,alpha);
    // The hammer's spin turns the whole body on top of the facing (camera stays put).
    this.H.root.position.set(p.x,0,p.z); this.H.root.rotation.y = p.yaw + p.spin + (this.p.weapon === 'hm' ? this.H.yawExtra || 0 : 0); this.dbRushYaw?.(p); this.bowShotYaw?.(p); this.atkTurnYaw?.(p, dt);
    if (this.p.state==='roll' && this.H.transfer?.rollYaw!=null) this.H.root.rotation.y=this.H.transfer.rollYaw;
    if (this.H.ease && this.p.state === 'idle' && !this.p.spin) this.H.root.rotation.y = this.H.ease.yaw;
    this.bounceRoot?.();
    // A coop spectator has no hunter in the field.
    if (this.session?.spectator) this.H.root.visible = false;
    this.G.root.position.set(m.x,m.y,m.z); this.G.root.rotation.y = m.yaw + m.spin;
    // Monster death: a finishing freeze and blast, then the body is thrown up and back
    // and lands with a second, heavier thud (view only; the sim is untouched).
    { const dead = this.m?.state === 'dead'; if (dead && !this.wasDead) this.deathFx(); this.wasDead = dead; }
    if (this.deathFxT !== undefined) {
      const k = this.deathFxT, D = this.deathShove; this.deathFxT += dt;
      const lift = k < D.air ? Math.sin(Math.PI * k / D.air) * D.h : k < D.air + .22 ? Math.sin(Math.PI * (k - D.air) / .22) * D.h * .18 : 0, out = 1 - Math.pow(1 - Math.min(1, k / (D.air + .2)), 3);
      this.G.root.position.x += D.x * out; this.G.root.position.z += D.z * out; this.G.root.position.y += lift;
      if (!D.landed && k >= D.air) { D.landed = true; this.deathLand(this.G.root.position.x, this.G.root.position.z); }
    }
    this.beastRecoil?.(dt);
    this.monFlashPrep?.(); this.monFlashV?.update(dt);
    this.spiritGlowTick?.();
    // Recovery is an explicit re-entry boundary, not a visible monster seek.
    this.syncProjectiles(alpha);
    // View-space follow-through only: do not drag the collision volumes out
    // from under a partner. Resolve from this frame's base transform.
    if(this.heavyImpulse){
      const k=this.heavyImpulse,R=this.G.root;
      k.age+=this.paused?0:rdt;
      const u=clamp(k.age/(k.rise?.49:.37),0,1);
      if(u>=1||m.state==='dead'||m.state==='topple'||this.reducedMotion)this.heavyImpulse=null;
      else {
        const wave=Math.sin(Math.PI*Math.sqrt(u))**2;
        const yaw=k.yaw;
        if(k.flat){
          R.rotation.y-=.32*wave;
          R.position.x-=Math.cos(yaw)*.54*wave;R.position.z+=Math.sin(yaw)*.54*wave;
        }else if(k.sky)R.position.y-=.23*wave;
        const tilt=(k.rise?.235:.18)*wave, shove=(k.sky?.08:k.rise?.24:.68)*wave;
        R.position.x+=Math.sin(yaw)*shove;R.position.z+=Math.cos(yaw)*shove;
        if(!k.sky)R.position.y+=(k.flat?.1:k.rise?.58:.11)*wave;
        R.rotation.x+=Math.cos(yaw-R.rotation.y)*tilt;
        R.rotation.z-=Math.sin(yaw-R.rotation.y)*tilt;
      }
    }

    if(this.session){const covered=this.session.recovery && this.session.recovery.phase!=='active' || this.session.spectator && !this.session.initialized;this.G.root.visible=!covered;if(covered)for(const q of [...this.projPool,...this.arrowPool])q.visible=false;}
    this.intruderTick?.(dt, alpha);
    this.updHud(); this.session?.render?.(this, rdt);
    this.contactShadows?.update();
    if (!this.skipRender) this.r.render(this.scene,this.cam);
  }

  // ---------- presentation ----------
  beastReaction(m,d,dt) {
    if(!this.voiceRings)return;
    const s=this.def.scale, id=this.q.mon;
    const fall=m.state==='topple'?fallPose(id,m.t,m.dur):null;
    const last=this.reactionState===m.state?this.reactionT:-1;
    this.reactionState=m.state;this.reactionT=m.t;
    const roar=m.state==='roar', fx=id==='reaper'?'crystal':id==='warrok'||id==='ember'||id==='legacy_ember'?'fire':id==='legacy_frost'||id==='frost'?'ice':this.def.fx||'breath';
    const x=Math.sin(m.yaw),z=Math.cos(m.yaw), y=m.y+s*(id==='atlas'?2.61:id==='crane'?3.12:id==='moth'?1.92:id==='golem'?3.46:id==='wyrm'?2.94:id==='warrok'?4.18:id==='ember'?3.7:id==='frost'?3.05:id==='legacy_ember'?d.h+2.5:d.h*1.12);
    for(let i=0;i<2;i++){
      const o=this.voiceRings[i], f=(m.t-.5-i*.16)/.58;
      o.visible=roar && !this.reducedMotion && f>=0 && f<1;
      if(!o.visible)continue;
      const off=s*(d.headZ+f*2.25);
      o.position.set(m.x+x*off,y+.55*f,m.z+z*off);
      o.rotation.set(-.22,m.yaw,0,'YXZ');
      o.scale.setScalar(s*(.35+f*2.55));o.material.opacity=.51*(1-f)**2;
    }
    if(!(dt>0)||this.paused||this.over||document.hidden)return fall;
    if(id==='mole'||id==='goby'||id==='eater'||id==='owl'||id==='cobra'||id==='shark'||id==='mandrill'||id==='caiman'||id==='scarab'||id==='sickle'||id==='chord'||id==='walrus'||id==='lotus'||id==='ram'||id==='opal'||id==='jade'||id==='forge'||id==='rime'||id==='orchid'||id==='bell'||id==='ray'||id==='atlas'||id==='crane'||id==='moth'||id==='golem'||id==='hydra'||id==='mammoth'||id==='pangolin'||id==='toad'||id==='lantern'||id==='crab'||id==='wyrm'||id==='scorp'||id==='gale'||id==='stag'||id==='weaver'||id==='warrok'||id==='ember'||id==='frost'||id==='boar'||id==='reaper'||id==='bramble'||id==='legacy_frost'||id==='legacy_ember'){
      const step=Math.floor(m.walk*(id==='legacy_frost'?1.95:m.moving===2?.86:1.7)/Math.PI);
      if(m.moving && step!==this.hoofBeat && this.clock>=(this.nextHoof||0)){
        beastCue(id,'step',m.enr);
        this.nextHoof=this.clock+.16;
      }
      this.hoofBeat=step;
      if(m.state==='flinch' && last<0)beastCue(id,'flinch');
      const field=m.state==='atk' && (m.seam||m.roe||m.sap||m.drift||m.furnace||m.grove||m.drainage);
      const wind=field?m.atk.w*(field.rage?.85:1)*(this.q.elite?ELITE.pace:1):(m.molePlan||m.gobyPlan||m.eaterPlan||m.owlPlan||m.cobraPlan||m.sharkPlan||m.mandrillPlan||m.caimanPlan||m.scarabPlan||m.sicklePlan||m.chordPlan||m.walrusPlan||m.lotusPlan||m.ramPlan||m.opalPlan||m.jadePlan||m.forgePlan||m.rimePlan||m.orchidPlan||m.bellPlan||m.rayPlan||m.atlasPlan||m.cranePlan||m.mothPlan||m.golemPlan||m.hydraPlan||m.tuskPlan||m.pangoPlan||m.toadPlan||m.lanternPlan||m.crabPlan||m.wyrmPlan||m.scorpPlan||m.wingPlan||m.grovePlan||m.snarePlan||m.cleave||m.seeds||m.freeze||m.chop||m.cut||m.emberPlan||m.frostMark||m.rooting)?.wind;
      const draw=roar?.12:wind?(id==='wyrm'?Math.min(wind*.32,.31):wind*.32):id==='legacy_ember'&&m.state==='atk'?m.atk.w*.27:0;
      if(draw && last<draw && m.t>=draw && m.t<draw+.16){
        beastCue(id,'breath');
        if(!this.reducedMotion){
          const [bx,bz]=this.mPt((m.rooting?.side||0)*.45,d.headZ+.68);
          for(let i=0;i<4;i++)this.jet(id==='lantern'?'prism':id==='warrok'||id==='ember'||id==='legacy_ember'?'fire':'breath',bx,(id==='mole'?1.48:id==='goby'?1.62:id==='eater'?1.38:id==='owl'?3.57:id==='cobra'?3.95:id==='shark'?1.48:id==='mandrill'?2.59:id==='caiman'?1.61:id==='scarab'?2.34:id==='sickle'?3.32:id==='chord'?2.3:id==='walrus'?2.93:id==='lotus'?3.34:id==='ram'?3.08:id==='opal'?1.65:id==='jade'?3.37:id==='forge'?2.22:id==='rime'?2.56:id==='orchid'?2.93:id==='bell'?1.75:id==='atlas'?1.43:id==='crane'?3.17:id==='moth'?1.84:id==='golem'?3.4:id==='lantern'?1.95:id==='warrok'?4.18:id==='ember'?3.7:id==='frost'?3.05:id==='boar'?2.47:id==='gale'?3.42:id==='stag'?2.46:id==='weaver'?1.57:id==='reaper'?2.4:id==='legacy_ember'?4.27:id==='legacy_frost'?2.76:.96)*s,bz,m.yaw,2.6*s,.22,.52);
        }
      }
    }
    if(roar && last<.5 && m.t>=.5 && m.t<.86) {
      for(let i=0;i<(this.reducedMotion?3:13);i++)this.jet(fx,m.x+x*d.headZ*s,y,m.z+z*d.headZ*s,m.yaw,5*s,.43,.5);
    }
    if(fall && last<fall.hit && m.t>=fall.hit && m.t<fall.hit+.36) {
      const side=(id==='lantern'||id==='crab'||m.broke?.arms?1:-1)*d.bw*s*.7;
      this.burst(id==='mole'?'crystal':id==='goby'?'water':id==='eater'?'dust':id==='owl'?'feather':id==='cobra'?'sand':id==='shark'?'dust':id==='mandrill'?'poison':id==='caiman'?'water':id==='scarab'?'spark':id==='sickle'?'ice':id==='chord'?'crystal':id==='walrus'||id==='lotus'?'water':id==='ram'?'dust':id==='opal'?'crystal':id==='jade'||id==='crane'||id==='moth'?'feather':id==='golem'?'crystal':id==='pangolin'?'spark':id==='toad'||id==='lantern'?'water':id==='gale'?'feather':id==='reaper'?'crystal':id==='stag'||id==='bramble'||id==='boar'?'loam':['water','sand','ice'].includes(fx)?fx:'dust',m.x+z*side,.19,m.z-x*side,this.reducedMotion?5:23,5.4*s,.57);
      if(!this.reducedMotion)this.shake=Math.max(this.shake,.38);
      beastCue(id,true);
    }
    return fall;
  }
  syncModels(dt) {
    const p = this.p, H = this.H, m = this.m, G = this.G, d = this.def.dims, t = this.clock, kf = dt > 0 ? 1 - Math.exp(-16 * dt) : 1;
    this.syncHunter(p, H, dt);
    this.contactShadows?.attach(G,m,this.def);
    const fall=this.beastReaction(m,d,dt);
    // A resumed client may jump straight to a chase anchor without an end event.
    if(this.rayField){
      const {marks,ring,ribbon}=this.rayField,f=m.state==='atk' && m.rayPlan;
      ring.visible=false;
      marks.forEach((o,i)=>{
        const q=f && f.marks[i];
        o.visible=!!q && !q.done && !unlit(m,q);
        if(!o.visible)return;
        const pair=q.part==='pair',left=f.wind+q.at-m.t;
        o.position.set(q.x,.077,q.z);o.scale.setScalar(q.r);
        o.material.color.setHex(pair?0xc650ff:q.part==='head'?0x20edff:q.part==='arms'?0xff477c:0xff4114);
        o.material.opacity=.15+.32*clamp(1-left/f.wind,0,1);
        if(pair){
          ring.visible=true;ring.position.copy(o.position);ring.position.y=.083;
          ring.scale.setScalar(q.r*clamp(left,0,1));
          ring.material.color.setHex(0xffceff);ring.material.opacity=.85;
        }
      });
      ribbon.visible=!!f && m.ak==='charge' && m.flag!==2;
      if(ribbon.visible){
        const q=rayRibbon(m);
        ribbon.position.set(q.x,.075,q.z);ribbon.rotation.y=q.yaw;
        ribbon.scale.set(q.width,1,q.len);
        ribbon.material.color.setHex(f.side<0?0x20edff:0xff477c);
        ribbon.material.opacity=m.flag?.52:.18+.24*m.t/f.wind;
      }
    }
    if(this.atlasField){
      const {channels,rails,marks}=this.atlasField;
      const f=m.state==='atk' && m.atlasPlan;
      // Once released, the foam and both cuts stay in world space,
      // even if a stagger knocks the lighthouse away.
      const source=m.zones?.find(q=>q.tide) || (f && !m.flag && m.ak==='highwater'?f:null);
      channels.forEach((o,i)=>{
        o.visible=!!source;
        if(!source)return;
        o.position.set(source.x,.074,source.z);o.rotation.y=source.gap+i*PI;
        o.material.color.setHex(0x62ffd5);o.material.opacity=.16;
      });
      rails.forEach((o,i)=>{
        o.visible=!!source;
        if(!source)return;
        o.position.set(source.x,.08,source.z);
        o.rotation.y=source.gap+(i>=2?PI:0)+(i%2?1:-1)*source.half;
        o.scale.set(.105,1,TIDE_RADIUS);o.material.color.setHex(0x73ffda);o.material.opacity=.86;
      });
      marks.forEach((o,i)=>{
        const q=f && f.marks[i];
        o.visible=!!q && !q.done && !m.broke[q.part];
        if(!o.visible)return;
        o.position.set(q.x,.075,q.z);o.scale.setScalar(q.r);
        o.material.color.setHex(q.at>.15?0xff9a31:0xff3722);
        o.material.opacity=.14+.34*clamp((m.t-q.at)/f.wind,0,1);
      });
    }
    if(this.craneField){
      const {lane,rails,marks}=this.craneField;
      const f=m.state==='atk' && m.cranePlan,age=f?m.t-f.wind:0;
      const stripe=(o,yaw,x,w,len,color,opacity)=>{
        o.visible=true;o.rotation.y=yaw;
        o.position.set(f.x+x*Math.cos(yaw),.079,f.z-x*Math.sin(yaw));
        o.scale.set(w,1,len);o.material.color.setHex(color);o.material.opacity=opacity;
      };
      lane.visible=rails[0].visible=rails[1].visible=false;
      if(f && m.ak==='twinpeck' && m.flag!==2){
        const second=m.fired===1;
        if(!second || !m.broke.head)stripe(lane,f.aim+(second?f.cross:0),0,2.4*f.s,5.3*f.s,
          second?0xff982a:0xff3723,.16+.26*clamp(second?age/.6:m.t/f.wind,0,1));
        // Outline (not a second filled plane) keeps the overlap readable.
        if(!m.broke.head)rails.forEach((o,i)=>stripe(o,f.aim+f.cross,(i?1:-1)*1.16*f.s,
          .08*f.s,5.3*f.s,0xffc554,.82));
      }else if(f?.flight && age<f.flight){
        const d=f.length*clamp(age/f.flight,0,1);
        stripe(lane,f.aim,0,2.02*f.s,f.length+2.39*f.s-d,0xff4124,.15+.23*clamp(m.t/f.wind,0,1));
        lane.position.x=m.x;lane.position.z=m.z;
      }
      marks.forEach((o,i)=>{
        const q=f?.marks?.[i];
        o.visible=!!q && !q.done && !m.broke[q.part];
        if(!o.visible)return;
        o.position.set(q.x,.075,q.z);o.scale.setScalar(q.r);
        o.material.color.setHex(q.at>.2?0xffa024:0xff3821);
        o.material.opacity=.14+.34*clamp(1+(age-q.at)/f.wind,0,1);
      });
    }
    if(this.moonField){
      const {shadow,eye,next,marks}=this.moonField;
      const f=m.state==='atk' && m.mothPlan,age=f?m.t-f.wind:0;
      const put=(o,q,r,color,opacity)=>{
        o.visible=true;o.position.set(q.x,.074,q.z);o.scale.setScalar(r);
        o.material.color.setHex(color);o.material.opacity=opacity;
      };
      shadow.visible=eye.visible=next.visible=false;
      if(f?.pupil && age<0){
        put(shadow,f.center,8,0xff481c,.14+.09*m.t/f.wind);
        put(eye,f.center,3.2,0x6affde,.84);
      }
      // A thin amber rim foretells the displaced pupil. Keep it
      // through the outer flash, even if a flinch ends the pose.
      const moon=age<0 && f?.pupil?f:m.zones?.find(z=>z.k==='umbra');
      if(moon && !m.broke.arms){
        const c=moon.center||moon;
        if(c.x!==moon.pupil.x||c.z!==moon.pupil.z)put(next,moon.pupil,3.2,0xffb131,.87);
      }
      marks.forEach((o,i)=>{
        o.visible=false;
        const q=f?.marks?.[i]||f?.knots?.[i];
        if(!q || q.done || f.knots && age>=0)return;
        const later=q.at>.39||q.cross;
        const progress=1-clamp(((q.at||0)-age)/f.wind,0,1);
        put(o,q,q.r,later?0xffa022:0xff3c25,.16+.31*progress);
      });
    }
    if(this.prismField){
      const {marks,gates,fists,eye,direction,dots,arcs}=this.prismField;
      const f=m.state==='atk' && m.golemPlan,t=f?m.t-f.wind:0;
      const put=(o,x,z,color,opacity)=>{
        o.visible=true;o.position.set(x,.071,z);
        o.material.color.setHex(color);o.material.opacity=opacity;
      };
      const red=0xff3925,mint=0x3affc0,amber=0xffaa24;
      marks.forEach((o,i)=>{
        const a=f?.marks?.[i];
        o.visible=!!a && t<0;
        if(o.visible){put(o,a.x,a.z,red,.16+.3*m.t/f.wind);o.scale.setScalar(a.r);}
      });
      gates.forEach(({rim,line,tip},i)=>{
        const c=f?.cells?.[i];
        rim.visible=line.visible=tip.visible=false;
        if(!c || t>=CAGE.boom)return;
        const {x,z,exit}=c;
        if(t<0){put(rim,x,z,red,.72);rim.scale.setScalar(CAGE.R);}
        put(line,x,z,mint,.72);line.rotation.y=exit;line.scale.set(.27,1,CAGE.R);
        put(tip,x+CAGE.R*Math.sin(exit),z+CAGE.R*Math.cos(exit),mint,.97);
        tip.rotation.y=exit;
      });
      // Two straight launches and their curved returns. Remove each
      // segment the moment the fist passes it, including on late peers.
      fists.forEach(({lane,curve},i)=>{
        const path=f?.paths?.[i],age=t-i*FIST.lag;
        lane.visible=false;
        if(path && age<FIST.out){
          const a=fistPoint(path,age),b=fistPoint(path,FIST.out);
          put(lane,a.x,a.z,red,.24);lane.rotation.y=path.yaw;
          lane.scale.set(FIST.r*2,1,Math.hypot(b.x-a.x,b.z-a.z));
        }
        curve.forEach((o,j)=>{
          const end=FIST.out+FIST.back*(j+1)/curve.length;
          o.visible=false;
          if(!path || age>=end)return;
          const a=fistPoint(path,Math.max(age,end-FIST.back/curve.length)),b=fistPoint(path,end);
          put(o,a.x,a.z,amber,age<FIST.out?.44:.82);
          o.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);o.scale.set(.23,1,Math.hypot(b.x-a.x,b.z-a.z)+.02);
        });
      });
      eye.visible=!!f?.count && t<f.delay;
      direction.visible=eye.visible;
      if(eye.visible){
        put(eye,f.x,f.z,mint,.88);eye.scale.setScalar(ORBIT.r0-ORBIT.r);
        // Point along the orbit; flip just before the reverse chime.
        const reverse=f.rage && t>=f.delay/2-.28;
        const a=f.aim,side=reverse?-f.side:f.side;
        put(direction,f.x+3.56*Math.sin(a),f.z+3.56*Math.cos(a),amber,.85);
        direction.rotation.y=a+side*PI/2;
      }
      dots.forEach((o,i)=>{
        o.visible=false;
        if(!f || m.flag===2)return;
        if(f.count && i<f.count){
          const a=f.angle+i*TAU/f.count;
          const x=m.op?.[2*i]??f.x+Math.sin(a)*ORBIT.r0,z=m.op?.[2*i+1]??f.z+Math.cos(a)*ORBIT.r0;
          put(o,x,z,red,.37);o.scale.setScalar(ORBIT.r);
        }else if(f.paths && 2*i<m.fp?.length){
          put(o,m.fp[2*i],m.fp[2*i+1],red,.44);o.scale.setScalar(FIST.r);
        }else if(f.reach && i<2){
          const a=sweepYaw(f,t)+(i?PI/2:-PI/2);
          put(o,f.x+Math.sin(a)*f.reach*f.s,f.z+Math.cos(a)*f.reach*f.s,red,.43);
          o.scale.setScalar(f.radius*f.s);
        }
      });
      arcs.forEach((pair,j)=>pair.forEach((o,i)=>{
        o.visible=false;
        if(!f?.reach || m.flag===2 || j!==Number(f.reach===BAR.short))return;
        const start=sweepYaw(f,t),end=sweepYaw(f,f.delay);
        const width=BAR.angle-Math.abs(start-f.aim);
        if(width<.001)return;
        put(o,f.x,f.z,red,.17);
        o.rotation.y=Math.min(start,end)+(i?PI:0);
        o.scale.setScalar(f.s);
        o.geometry.setDrawRange(0,6*Math.ceil(28*width/BAR.angle));
      }));
    }
    if(this.magmaJets){
      const f=m.state==='atk' && m.hydraPlan;
      const {magmaMark:mark,magmaLane:lane,magmaRing:ring}=this;
      const a=f?.mark && (m.fired?f.second:f.mark);
      mark.visible=!!a && m.flag!==2;
      if(mark.visible){
        mark.position.set(a.x,.067,a.z);mark.scale.setScalar(a.r);
        mark.material.opacity=.16+.28*clamp(m.fired?(m.t-f.wind)/f.delay:m.t/f.wind,0,1);
      }
      lane.visible=!!(f?.locked && m.lg);
      if(lane.visible){
        const [x,z,ex,ez,due]=m.lg;
        lane.position.set(x,.067,z);lane.rotation.y=Math.atan2(ex-x,ez-z);
        lane.scale.set(LUNGE.w*2,1,Math.hypot(ex-x,ez-z));
        lane.material.opacity=.2+.27*clamp(1-(due-m.t)/LUNGE.lock,0,1);
      }
      if(this.jetLit && !(f?.jets && m.flag===1))stopHydraJets();
      this.jetLit=!!f?.jets && m.flag===1;
      ring.visible=!!f?.jets && m.flag!==2;
      if(ring.visible){
        ring.position.set(f.x,.072,f.z);ring.scale.setScalar(f.s);
        ring.material.color.setHex(0x25ffca);ring.material.opacity=.91;
      }
      // Exactly the same annular sectors as the damage check. The
      // triangles indicate sweep direction even without sound or motion.
      this.magmaJets.forEach(({fan,tip},i)=>{
        fan.visible=tip.visible=ring.visible && i<f.jets.length;
        if(!fan.visible)return;
        const yaw=m.yaw+f.jets[i]*FAN.spread,r=5.16*f.s;
        fan.position.set(f.x,.067,f.z);fan.rotation.y=yaw;fan.scale.setScalar(f.s);
        fan.material.opacity=m.flag?.39:.14+.21*clamp(m.t/f.wind,0,1);
        tip.position.set(f.x+r*Math.sin(yaw),.075,f.z+r*Math.cos(yaw));
        tip.rotation.y=yaw+(f.side<0?PI:0);
        tip.material.color.setHex(0xffce65);tip.material.opacity=.94;
      });
    }
    if(this.tuskField){
      const f=m.state==='atk' && m.tuskPlan, t=f?m.t-f.wind:0;
      const {tuskLane:lane,tuskField:field}=this;
      if(this.tuskWind && !(f?.lee && m.flag===1))stopTuskWind();
      this.tuskWind=!!f?.lee && m.flag===1;
      lane.visible=!!f?.lane && t<0;
      if(lane.visible){
        const {start,end,n,c,w}=f.lane;
        lane.position.set(f.x+n*start,.068,f.z+c*start);lane.rotation.y=f.aim;
        lane.scale.set(2*w,1,end-start);lane.material.opacity=.16+.23*m.t/f.wind;
      }
      field.visible=!!f?.lee && t<f.delay;
      if(field.visible){
        field.position.set(f.x,.061,f.z);field.rotation.y=f.aim;field.scale.setScalar(f.s);
        field.material.opacity=.13+.24*clamp(1+(t-f.delay)/.93,0,1);
      }
      this.tuskHoles.forEach((ring,i)=>{
        ring.visible=field.visible;
        if(!ring.visible)return;
        const a=f.lee[i];
        ring.position.set(a.x,.073,a.z);ring.scale.setScalar(a.r);
        ring.material.color.setHex(0x00e4bf);ring.material.opacity=.96;
      });
      // Dotted route until the actual spikes take over. Match the
      // arena clamp in Sim.zone, including a cast against the rim.
      this.tuskMarks.forEach((o,i)=>{
        const a=f?.mark;
        o.visible=!!a && !f.lee && !!(f.count||(!i && t<0));
        if(!o.visible)return;
        const j=f.reverse && m.fired===2?STAMPEDE.spikes-i:i-1;
        const d=i?STAMPEDE.offset+(j+1)*STAMPEDE.gap:0;
        const x=a.x+(i?Math.sin(a.yaw)*d:0),z=a.z+(i?Math.cos(a.yaw)*d:0);
        const scale=i?Math.min(1,(this.sim.R-1)/(Math.hypot(x,z)||1)):1;
        o.position.set(x*scale,.063,z*scale);o.scale.setScalar(i?STAMPEDE.r:a.r);
        const progress=m.fired?1-(m.fired*STAMPEDE.every-t)/.64:m.t/f.wind;
        o.material.opacity=i?.12+.18*(1-j/4):.16+.24*clamp(progress,0,1);
      });
    }
    if(this.stormMarks){
      const f=m.state==='atk' && m.pangoPlan,t=f?m.t-f.wind:0;
      const leg=f?.legs?.find(l=>t<=l.end);
      const lines=leg?.lines || (t<0 && f.lines);
      const progress=leg && leg.start>0?1+(t-leg.start)/f.brake:f?m.t/f.wind:0;
      let disks=0;
      const mark=(x,z,r,amount)=>{
        const slot=this.stormMarks[disks++];
        if(!slot)return;
        const {disk,rim}=slot;
        rim.visible=disk.visible=true;
        disk.position.set(x,.067,z);rim.position.set(x,.082,z);
        disk.scale.setScalar(r);rim.scale.setScalar(r);
        rim.material.color.setHex(0xffe276);rim.material.opacity=.85;
        disk.material.opacity=.11+.18*clamp(amount,0,1);
      };
      // Rounded endpoints are part of the hit. The yellow end cap
      // behind a wall reflection is visible before the first run starts.
      for(let i=0;i<this.stormLanes.length;i++){
        const strip=this.stormLanes[i],l=lines && lines[i];
        // Clear the spent section as the shell passes. On a bounce
        // only the reflected segment is still a threat.
        const passed=leg?.bounced && !i;
        strip.visible=!!l && !passed;
        if(!strip.visible)continue;
        const moving=leg && t>=leg.start && (leg.bounced?i===1:!i);
        const x=moving?m.x:l.x,z=moving?m.z:l.z;
        strip.position.set(x,.064,z);strip.rotation.y=l.yaw;
        strip.scale.set(2*l.r,1,Math.max(0,l.length-Math.hypot(x-l.x,z-l.z)));
        strip.material.opacity=.13+.22*clamp(progress,0,1);
        if(!i||moving)mark(x,z,l.r,progress);
        mark(l.x+l.dx*l.length,l.z+l.dz*l.length,l.r,progress);
      }
      if(t<0)for(const a of f.marks)mark(a.x,a.z,a.r,progress);
      if(f?.returnMark && t>=0 && t<f.delay){
        const a=f.returnMark;
        mark(a.x,a.z,a.r,t/f.delay);
      }
      for(let i=disks;i<this.stormMarks.length;i++){
        const {disk,rim}=this.stormMarks[i];disk.visible=rim.visible=false;
      }
    }
    if(this.mireMarks){
      const f=m.state==='atk' && m.toadPlan,first=f && !m.flag,second=f && m.flag===1;
      const t=f?m.t-f.wind:0;
      // The strip hurts on extension only. A coral pad replaces the
      // danger colour while stuck; the two cheeks telegraph separately.
      const lane=this.mireLane,pad=this.mirePad;
      lane.visible=!!(f?.lane && t<=.29);
      pad.visible=!!(second && f.lane && m.tl>.2);
      if(lane.visible){
        lane.position.set(f.x+Math.sin(f.aim)*f.lane.start,.07,f.z+Math.cos(f.aim)*f.lane.start);
        lane.rotation.y=f.aim;lane.scale.set(f.lane.width,1,f.lane.end-f.lane.start);
        lane.material.opacity=.19+.29*clamp(m.t/f.wind,0,1);
      }
      if(pad.visible){
        const end=f.lane.start+m.tl;
        pad.position.set(f.x+Math.sin(f.aim)*end,.55,f.z+Math.cos(f.aim)*end);
        pad.scale.set(.81*this.def.scale,.34,.81*this.def.scale);
      }
      const guard=second && t>.29 && f.guard;
      const points=guard || (first||second && (m.ak==='flop'||f.mouth)) && f.marks;
      const progress=guard?(t-.29)/(f.delay-.29):f?m.t/(f.wind+(m.ak==='flop'?f.delay:0)):0;
      for(let i=0;i<this.mireMarks.length;i++){
        const {disk,rim}=this.mireMarks[i],pt=points && points[i];
        disk.visible=rim.visible=!!pt;
        if(!pt)continue;
        rim.position.set(pt.x,.082,pt.z);disk.position.set(pt.x,.065,pt.z);
        rim.scale.setScalar(pt.r);disk.scale.setScalar(pt.r);
        rim.material.color.setHex(f.mouth?0xb4fc61:0xffcf77);
        rim.material.opacity=.87;disk.material.opacity=.12+.24*clamp(progress,0,1);
      }
    }
    if(this.lightMarks){
      if(this.rayLit && !(m.lanternPlan?.dir && m.flag===1))stopLanternRay();
      this.rayLit=!!(m.lanternPlan?.dir && m.flag===1);
      const f=m.state==='atk' && m.lanternPlan,first=f && !m.flag,second=f && m.flag===1;
      const u=first?m.t/f.wind:second && f.delay?(m.t-f.wind)/f.delay:0;
      for(let i=0;i<2;i++){
        const {field,line}=this.lightFans[i];
        field.visible=!!(f?.dir && (first||second) && (!i||f.rear));
        line.visible=field.visible;
        if(!field.visible)continue;
        field.position.set(f.x,.064,f.z);field.rotation.y=f.aim+i*PI;
        field.material.opacity=first?.1+.13*u:.08;
        line.position.set(f.x,.082,f.z);line.rotation.y=(first?f.yaw+f.turn:m.yaw)+i*PI;
        line.material.color.setHex(first?0xff972a:0xffde80);
        line.material.opacity=first?.38+.36*u:.71;
      }
      for(let i=0;i<this.lightMarks.length;i++){
        const {disk,rim,shard}=this.lightMarks[i];
        const pt=first?f.marks[i]:second && !i && f.eye;
        disk.visible=rim.visible=!!pt;
        shard.visible=!!pt && m.ak==='rain' && u>.56 && !this.reducedMotion;
        if(!pt)continue;
        disk.position.set(pt.x,.066,pt.z);rim.position.set(pt.x,.072,pt.z);
        disk.scale.setScalar(pt.r);rim.scale.setScalar(pt.r);
        disk.material.opacity=.15+.2*u;rim.material.opacity=.82;
        rim.material.color.setHex(0xffdd86);
        if(shard.visible)shard.position.set(pt.x,15*(1-u)+.4,pt.z);
      }
      const lane=this.lightLane,ring=this.lightRing,rim=this.lightRim;
      lane.visible=!!(first && f.lane);
      if(lane.visible){
        lane.position.set(f.x,.07,f.z);lane.rotation.y=f.aim;
        lane.scale.set(f.lane.width,1,f.lane.length);lane.material.opacity=.2+.19*u;
      }
      ring.visible=rim.visible=!!(second && f.ring);
      if(ring.visible){
        ring.position.set(f.x,.067,f.z);rim.position.set(f.x,.075,f.z);
        ring.scale.setScalar(f.ring.outer);rim.scale.setScalar(f.ring.inner);
        ring.material.opacity=.18+.24*u;
        rim.material.color.setHex(0xffdc83);rim.material.opacity=.87;
      }
    }
    if(this.crabMarks){
      const f=m.state==='atk' && m.crabPlan;
      const u=f?Math.min(1,m.t/f.wind):0;
      for(let i=0;i<3;i++){
        const {disk,rim,ball}=this.crabMarks[i],pt=f && !m.flag && f.marks[i];
        disk.visible=rim.visible=!!pt;
        ball.visible=!!(pt && f.launch && m.t>=f.launch);
        if(!pt)continue;
        disk.position.set(pt.x,.067,pt.z);rim.position.set(pt.x,.08,pt.z);
        disk.scale.setScalar(pt.r);rim.scale.setScalar(pt.r);
        rim.material.color.setHex(0xffedaf);rim.material.opacity=.85;
        disk.material.opacity=.19+.22*u;
        if(ball.visible){
          const a=(m.t-f.launch)/(f.wind-f.launch);
          const [x,z]=this.mPt(i===0?0:i===1?-.92:.92,.56);
          ball.position.set(x+(pt.x-x)*a,(1-a)*(3.28*this.def.scale+13*a),z+(pt.z-z)*a);
        }
      }
      for(let i=0;i<2;i++){
        const o=this.crabLanes[i];
        const gate=f?.gate && m.flag===1;
        const l=f && (!m.flag?f.lanes[i]:gate && !i?f.gate:null);
        o.visible=!!l;
        if(!l)continue;
        o.position.set(l.x,.07,l.z);o.rotation.y=l.yaw;
        o.scale.set(l.width,1,l.length);
        o.material.opacity=.2+.24*(gate?(m.t-f.wind)/f.delay:u);
      }
    }
    if(this.duneMarks){
      const f=m.state==='atk' && m.wyrmPlan, wave=this.duneWave;
      if(!f?.speed)this.tele.rect.visible=false;
      const u=f?Math.min(1,m.t/f.wind):0;
      for(let i=0;i<this.duneMarks.length;i++){
        const {disk,rim}=this.duneMarks[i];
        const q=f && (m.ak==='quake'?i>=m.fired:!m.flag) && f.marks[i];
        disk.visible=rim.visible=!!q;
        if(!q)continue;
        disk.position.set(q.x,.067,q.z);rim.position.set(q.x,.08,q.z);
        disk.scale.setScalar(q.r);rim.scale.setScalar(q.r);
        disk.material.opacity=(.2+.23*u)/(1+.34*(i-m.fired));
        rim.material.color.setHex(i===m.fired?0xfff1ae:0xff8940);
        rim.material.opacity=.85;
      }
      // Never fill the safe centre. A thin edge remains at the exact
      // original crater radius while the outer band gains colour.
      wave.visible=!!f?.ring && m.flag===1;
      if(wave.visible){
        const {x,z,outer}=f.ring,rim=this.duneMarks[0].rim;
        wave.position.set(x,.067,z);wave.scale.setScalar(outer);
        wave.material.opacity=.28+.21*(m.t-f.wind)/f.delay;
        rim.visible=true;rim.position.set(x,.08,z);rim.scale.setScalar(f.ring.inner);
        rim.material.color.setHex(0xfff1ae);rim.material.opacity=.94;
      }
      for(let i=0;i<this.duneLanes.length;i++){
        const o=this.duneLanes[i],l=f && !m.flag && (f.shots?.[i] || !i && f.lane);
        o.visible=!!l;
        if(!l)continue;
        o.position.set(l.x,.07,l.z);o.rotation.y=l.yaw;
        o.scale.set(l.width,1,l.length);o.material.opacity=.18+.21*u;
      }
    }
    if(this.sandMarks){
      const f=m.state==='atk' && m.scorpPlan,venom=m.ak==='sting';
      if(!f?.speed)this.tele.rect.visible=false;
      // The two solid rims are the landing zones. Only a thin, separate
      // outer ring denotes pull, so the escape corridor stays legible.
      for(let i=0;i<this.sandMarks.length;i++){
        const {disk,rim,pull}=this.sandMarks[i],q=f && !m.flag && f.marks[i];
        disk.visible=rim.visible=!!q;
        pull.visible=!!(q && f.pullRadius);
        if(!q)continue;
        disk.position.set(q.x,.067,q.z);rim.position.set(q.x,.08,q.z);
        disk.scale.setScalar(q.r);rim.scale.setScalar(q.r);
        disk.material.color.setHex(venom?0x8ddb29:0xff391c);
        disk.material.opacity=.19+.22*m.t/f.wind;
        rim.material.color.setHex(venom?0xd9ff64:0xffefbc);
        rim.material.opacity=.86;
        if(pull.visible){
          pull.scale.setScalar(f.pullRadius);pull.position.set(q.x,.075,q.z);
          pull.material.color.setHex(0xffc060);pull.material.opacity=.72;
        }
      }
      const bar=this.barbLane,l=f && f.line;
      bar.visible=!!l && m.flag<2 && (venom || m.flag===1);
      if(bar.visible){
        bar.position.set(l.x,.074,l.z);bar.rotation.y=l.yaw;
        bar.scale.set(l.width,1,l.length);
        bar.material.opacity=.25+.25*(venom?m.t/f.wind:(m.t-f.wind)/f.delay);
      }
    }
    if(this.windLanes){
      const f=m.state==='atk' && m.wingPlan,fan=m.ak==='feathers';
      if(!f || f.lines)this.tele.circle.visible=this.tele.rect.visible=false;
      for(let i=0;i<this.windLanes.length;i++){
        const {band,edge}=this.windLanes[i],l=f && f.lines?.[i];
        const next=!fan && i>m.flag;
        band.visible=!!l && (fan?m.flag<2:i>=m.flag);
        edge.visible=band.visible && !next;
        if(!band.visible)continue;
        // Full width = damage. A solid leading bar distinguishes the
        // active wing from the faint return even without colour.
        const t=m.t-f.wind,at=fan?0:i*f.delay;
        const u=fan && t>=0?Math.min(1,t/f.delay):0;
        const fill=Math.min(1,m.t/(f.wind+at)),z=l.length*u;
        const x=Math.sin(l.yaw),c=Math.cos(l.yaw);
        band.position.set(l.x+x*z,.067,l.z+c*z);
        band.rotation.y=edge.rotation.y=l.yaw;
        band.scale.set(l.width,1,l.length-z);
        band.material.color.setHex(next?0xffba40:0xff4824);
        band.material.opacity=next?.16:.23+.21*fill;
        const len=fan && t>=0?Math.min(z,.85):.19;
        const lead=fan?Math.max(0,z-len):(l.length-len)*(this.reducedMotion?1:fill);
        edge.position.set(l.x+x*lead,.082,l.z+c*lead);
        edge.scale.set(l.width,1,len);
        edge.material.opacity=.87;
      }
    }
    if(this.silkThreads){
      const f=m.state==='atk' && m.snarePlan;
      if(!f)this.tele.circle.visible=false;
      for(let i=0;i<this.silkThreads.length;i++){
        const {band,thread}=this.silkThreads[i],l=f && !m.flag && f.lines?.[i];
        band.visible=thread.visible=!!l;
        if(!l)continue;
        const u=Math.min(1,m.t/f.wind);
        band.position.set(l.x,.075,l.z);thread.position.set(l.x,.084,l.z);
        band.rotation.y=thread.rotation.y=l.yaw;
        band.scale.set(l.width,1,l.length);
        thread.scale.set(.115,1,l.length*(this.reducedMotion?1:i?Math.max(0,2*u-1):Math.min(1,2*u)));
        band.material.opacity=.24+.26*u;thread.material.opacity=.93;
      }
    }
    if(this.seedRims){
      const f=m.state==='atk' && m.seeds;
      if(m.state!=='atk')this.tele.circle.visible=false;
      for(let i=0;i<this.seedRims.length;i++){
        const ring=this.seedRims[i],p=f && f.points[m.flag+i+1];
        ring.visible=!!p;
        if(p){ring.position.set(p.x,.075,p.z);ring.scale.set(p.r,1,p.r)}
      }
    }
    if(this.tele?.halo){
      if(!m.freeze || m.state!=='atk' || m.flag!==1)this.tele.halo.visible=false;
      if(m.state!=='atk' && this.tele.circle)this.tele.circle.visible=false;
    }
    if(this.reapFx){
      const {rings,mat}=this.reapFx,f=m.cut;
      rings.visible=!!(f?.lines && m.state==='atk' && !m.flag);
      if(rings.visible){
        if(this.reapFx.plan!==f){
          this.reapFx.plan=f;
          rings.count=0;
          forSpikes(this.sim,f,REAP,pt=>{
            mat.makeScale(pt.r,1,pt.r).setPosition(pt.x,.083,pt.z);
            rings.setMatrixAt(rings.count++,mat);
          });
          rings.instanceMatrix.needsUpdate=true;
        }
        rings.material.opacity=.54+.27*Math.min(1,m.t/f.wind);
      }
    }
    // monster
    if (G.status) {G.root.position.set(m.x,m.y,m.z);G.root.rotation.y=m.yaw+m.spin;G.motion?.sync(m.iv&&this.quarryNow?.(m)||m,dt,this.sim.q.elite?ELITE.pace:1);if(G.motion?.breaks&&m.enr&&m.state!=='dead'&&dt>0&&Math.random()<.35){const [x,z]=this.mPt(0,d.headZ);this.burst(this.def.fx||'ice',x,d.h*this.def.scale*.9,z,1,1.4,.6,-2);}this.lockRing.visible=this.lock&&m.state!=='dead';this.lockRing.position.set(m.x,.08,m.z);this.lockRing.scale.setScalar(d.bw*this.def.scale*1.7);return;}
    if (G.warrok !== undefined) {
      G.root.position.set(m.x, m.y, m.z); G.root.rotation.y = m.yaw + m.spin;
      if(this.crossBar){
        const line=m.state==='atk' && !m.flag && m.cleave?.lines[1];
        this.crossBar.visible=!!line;
        if(line){
          this.crossBar.position.x=line.x;this.crossBar.position.z=line.z;
          this.crossBar.rotation.y=line.yaw;
          this.crossBar.scale.set(line.width,1,line.length);
        }
        if(m.state!=='atk')this.tele.rect.visible=false;
      }
      if(G.warrok && this.sim.isWarrok())warrokPose(G,m.iv&&this.quarryNow?.(m)||m,dt,this.sim.q.elite?ELITE.pace:1);
      else if (G.warrok) G.warrok.sync(m.state === 'atk' && m.ak === 'stance' && m.atk ? stancePose(m, this.sim.q.elite ? ELITE.pace : 1) : m, dt, m.enr);
      this.lockRing.visible = this.lock && m.state !== 'dead'; this.lockRing.position.x = m.x; this.lockRing.position.z = m.z; this.lockRing.scale.setScalar(d.hz * this.def.scale * 2.4); this.lockRing.rotation.y = t * .8;
      if (!this.reducedMotion && m.enr && dt > 0 && Math.random() < .3) { const [x, z] = this.mPt(0, d.headZ + .8); this.burst(this.def.proj === 'ice' ? 'ice' : 'fire', x, d.h * this.def.scale, z, 1, 1.2, .5, -3); }
      return;
    }
    if(this.q.mon==='legacy_ember'){
      emberPose(G,m.iv&&this.quarryNow?.(m)||m,d,t,fall,this.sim.q.elite?ELITE.pace:1);
    }else if(this.q.mon==='legacy_frost'){
      frostPose(G,m.iv&&this.quarryNow?.(m)||m,d,t,fall,this.sim.q.elite?ELITE.pace:1);
    }else if(this.q.mon==='bramble'){
      bramblePose(G,m.iv&&this.quarryNow?.(m)||m,d,t,fall,this.sim.q.elite?ELITE.pace:1);
    }else{
      const T = Object.assign({}, this.hp0), A = m.atk, er = (m.enr ? .85 : 1) * (this.sim.q.elite ? ELITE.pace : 1); let legAmp = m.moving ? .55 : 0, legF = 1.7, flail = 0, tailWag = .12;
      if (m.state === 'idle') { T.headRx = .32 + Math.sin(t * 1.3) * .08; }
      else if (m.state === 'roar') { const k = m.t > .35 && m.t < 1.45; T.bodyRx = -.22; T.headRx = k ? -.75 : -.2; T.jaw = k ? .9 : .1; T.tailLift = .3; }
      else if (m.state === 'flinch') { T.headRx = -.45 + Math.sin(t * 26) * .12; T.bodyRz = Math.sin(t * 22) * .08; T.jaw = .4; }
      else if (fall) {
        T.bodyRz=1.82*fall.roll; T.bodyY=-(d.h-d.bw*.85)*fall.down-.18*fall.load;
        T.bodyRx=fall.pitch; T.headRx=.3*fall.down+.28*fall.kick-.32*fall.brace;
        T.jaw=.32*fall.down;flail=fall.down*(.2+Math.abs(fall.kick));tailWag=.12+.24*fall.down;
      }
      else if (m.state === 'dead') { T.bodyRz=1.3;T.bodyY=-(d.h-d.bw*.85);T.headRx=.2;T.jaw=.5;tailWag=0; }
      else if (m.state === 'atk' && A) {
        const W = A.w * er, wind = m.t < W, act = !wind && m.t < W + A.a, k = m.ak;
        if (k === 'bite') { if (wind) { T.headZ = -.55; T.headRx = -.3; T.jaw = .7; } else if (act) { T.headZ = 1.2; T.headRx = .2; } }
        else if (k === 'sweep') { if (wind) { T.bodyY = -.25; T.tailCurl = .32; T.headRx = .2; } else if (act) { T.tailCurl = -.12; T.tailLift = .08; } }
        else if (k === 'stomp') { if (wind) { T.bodyRx = -.55; T.bodyY = .55; T.headRx = -.2; } else { T.bodyRx = .14; T.bodyY = -.22; } }
        else if (k === 'charge') { T.headRx = .5; T.bodyY = -.18; if (wind) {
          G.legs[0].rotation.x = Math.sin(t * 15) * .55;
        } else if (act) { legAmp = .9; legF = 1.2; } }
        else if (k === 'leap') { if (wind) { T.bodyY = -.5; T.bodyRx = .14; } else if (act) { T.bodyRx = lerp(-.4, .35, (m.t - W) / A.a); legAmp = 0; flail = .4; } else { T.bodyY = -.35; } }
        else if (k === 'spit' || k === 'fireball') { if (wind) { T.headRx = -.6; T.jaw = .7; T.headZ = -.3; } else if (act) { T.headRx = .12; T.jaw = .95; T.headZ = .4; } }
        else if (k === 'breath') { if (wind) { T.headRx = -.5; T.jaw = .5; } else if (act) { T.headRx = .1 + Math.sin(t * 9) * .05; T.jaw = 1.0; } }
      }
      const mp = this.mp, mk = dt > 0 ? 1 - Math.exp(-13 * dt) : 1; for (const k in T) mp[k] = lerp(mp[k], T[k], mk);
      G.root.position.set(m.x, m.y, m.z); G.root.rotation.y = m.yaw + m.spin;
      const bob = m.moving ? Math.abs(Math.sin(m.walk * legF)) * .12 : Math.sin(t * 1.6) * .03;
      G.body.position.y = d.h + mp.bodyY + bob; G.body.rotation.set(mp.bodyRx, 0, mp.bodyRz);
      G.head.position.z = d.headZ - .7 + mp.headZ; G.head.rotation.x = mp.headRx; G.jaw.rotation.x = mp.jaw;
      G.legs.forEach((l, i) => { if (m.state === 'atk' && m.ak === 'charge' && m.t < m.atk.w * er && i === 0) return; const ph = G.legs.length === 2 ? i * PI : (i === 0 || i === 3) ? 0 : PI; l.rotation.x = flail ? Math.sin(t * 13 + i * 1.7) * .5 * flail : Math.sin(m.walk * legF + ph) * legAmp; });
      G.knees.forEach((k,i)=>{k.rotation.x = Math.max(0,Math.sin(m.walk*legF + (i%2)*PI)) * legAmp*.65 + (m.state === 'atk' && m.ak === 'leap' ? .4 : 0);});
      G.tail.forEach((sg, i) => { sg.rotation.y = Math.sin(t * 1.6 + i * .6) * tailWag + mp.tailCurl; sg.rotation.x = mp.tailLift + (i === 0 ? .05 : .03); });
      G.wings.forEach((w, i) => { w.rotation.x = Math.sin(t * 2) * .08 + (m.state === 'roar' ? -.4 : m.state === 'atk' ? -.2 : .05); w.rotation.z = (i ? -1 : 1) * (m.moving ? Math.sin(m.walk*legF)*.12 : .04); });
    }
    G.eyeMat.emissive.setHex(m.enr ? 0xff2200 : G.eyeCol); G.eyeMat.emissiveIntensity = m.state === 'dead' ? 0 : m.enr ? 2.4 : 1.2;
    if (this.q.mon!=='bramble' && this.q.mon!=='legacy_ember' && m.enr && dt > 0 && Math.random() < .3) { const [x, z] = this.mPt(0, d.headZ + .8); this.burst(this.def.proj === 'ice' ? 'ice' : 'fire', x, d.h * this.def.scale, z, 1, 1.2, .5, -3); }
    this.lockRing.visible = this.lock && m.state !== 'dead'; this.lockRing.position.x = m.x; this.lockRing.position.z = m.z; this.lockRing.scale.setScalar(d.hz * this.def.scale * 1.15); this.lockRing.rotation.y = t * .8;
  }
  quarryNow(m) { return quarryView(m, this.q.mon); }
  // The monster's head, where a free hunter looks (hunter-look.js); worked out once per clock tick.
  lookTarget() {
    const m = this.sim.m; if (!m || m.state === 'dead' || m.hidden || m.under) return null;
    if (this.lookAt?.c === this.clock) return this.lookAt.t;
    const hd = this.sim.mParts?.().find(q => q.n === 'head');
    const t = hd ? { x: hd.x, y: this.sim.hitY?.('head') ?? 2, z: hd.z } : { x: m.x, y: 2, z: m.z };
    this.lookAt = { c: this.clock, t }; return t;
  }
  // Wounded (#59): the screen edge pulses red, stronger and faster the lower the health.
  woundHud(p) {
    const el = this.woundEl ??= document.querySelector?.('#woundfx'); if (!el?.style || !el.classList) return;
    const w = this.over ? 0 : woundLevel(p);
    if (Math.abs((this.woundShown ?? -1) - w) < .02) return; this.woundShown = w;
    el.style.setProperty('--w', w.toFixed(2)); el.style.setProperty('--hz', (1.4 - .6 * w).toFixed(2) + 's'); el.classList.toggle('on', w > 0);
  }
  syncHunter(p, H, dt, cache = this) {
    this.contactShadows?.attach(H,p);
    if (p.snare > 0 && dt > 0 && Math.random() < .5) this.burst('web', p.x + (Math.random() - .5) * .8, .3 + Math.random() * 1.2, p.z + (Math.random() - .5) * .8, 1, .6, .5, -1);
    if(!this.over && !this.paused && !document.hidden){this.gsSound?.update(p,this.p,p.id!==this.localId);this.weaponSound?.update(p,this.p,p.id!==this.localId);}
    this.tiredClear?.(H); this.bounceClear?.(H); this.flinchClear?.(H); this.braceClear?.(H); this.leanClear?.(H); this.victoryClear?.(H); clearWound(H); clearLook(H); clearEase(H); clearFooting(H);
    // A dive plays as roll-then-get-up (dive.js); the rest of syncHunter sees the real hunter.
    let skinned; const real = p; { const p = downView(diveView(recoilView(real)));
    skinned=p.weapon==='hm' ? !!(H.gs && syncHunterHammer(p,H,dt,this.clock,WTYPES.hm)) : p.weapon==='ln' ? !!(H.ln && syncHunterLance(p,H,dt,this.clock,WTYPES.ln.heavy.charge)) : p.weapon==='gs' ? !!(H.gs && syncHunterGS(p,H,dt,this.clock)) : p.weapon==='bow' ? !!(H.bow && syncHunterBow(p,H,dt,this.clock)) : (p.weapon==='db'||p.weapon==='kt') ? !!(H.db && syncHunterDb(p,H,dt,this.clock)) : false;
    if (skinned) { settleFooting(H,p,dt,this.restoreGeneration,this.reducedMotion); settleHunter(H,p,dt,this.restoreGeneration,this.reducedMotion);
      if(typeof transfer==="function")transfer(H,p,dt,this.restoreGeneration,this.reducedMotion);
      const m = this.sim.m; settleLook(H,p,this.lookTarget?.(),dt,this.reducedMotion,m?.state==='atk'); settleWound(H,p,dt,this.reducedMotion,this.clock); this.leanPose?.(H,p,dt); this.victoryPose?.(H,p,dt); this.stepDust?.(H,p,dt); this.bracePose?.(H,p,dt); this.flinchPose?.(H,p); this.bouncePose?.(H); this.tiredPose?.(H,p,dt); this.breathPuff?.(H,p,dt); } }
    const lift=diveLift(p); if (lift) H.root.position.y += lift;
    if (p.state==='charge') H.chargeLevel=Math.min(2,Math.floor(p.clv||0));
    if (crossedImpact(p,H)) {
      const visual=p.id===this.localId?p:{...p,frac:((H.chargeLevel||0)+.1)/3};
      const blade=H.gs?.sword.getObjectByName('hunter-blade');
      H.root.updateWorldMatrix(true,true);
      const point=blade?.localToWorld(new THREE.Vector3(0,0,2.12));
      const f=this.gsImpacts.spawn(visual,point);
      this.gsSound?.slam(p,this.p,f.tier);
      if (!this.gsImpacts.low) this.burst('dust',f.x,.15,f.z,6+f.tier*3,2.5+f.tier,.55);
      if (p.id === this.localId) { this.impactStop=[.06,.09,.12][f.tier]; this.shake=Math.max(this.shake,.55+f.tier*.25); this.fovPunch=1.2+f.tier*.8; this.cam.fov=58-this.fovPunch; this.cam.updateProjectionMatrix(); }
    }
    const hmContact = p.weapon === 'hm' && !!H.gs && crossedSlam(p,H);
    const hmLow = hmContact ? hammerTier(p) : -1;
    if (hmContact && hmLow >= 0 && hmLow < 2) {
      // Charged release below full (#57): the side swing and the rising strike hit in the air, so a
      // ring at the hammer head and sparks (bigger for the rising strike), no floor crack.
      const head=hammerHead(H,new THREE.Vector3()),up=hmLow===1;
      this.rings?.spawn(head.x,Math.max(.4,head.y),head.z,FX_COL.hm,up?2.6:2.0,.28);
      this.burst('spark',head.x,head.y,head.z,up?12:8,up?7:5,.35,up?4:1.5);
      this.gsSound?.slam(p,this.p,hmLow);
      if (p.id === this.localId) { this.impactStop=Math.max(this.impactStop||0,up?.09:.07); this.shake=Math.max(this.shake,up?.55:.42); this.fovPunch=up?1.8:1.3; this.cam.fov=58-this.fovPunch; this.cam.updateProjectionMatrix(); }
    } else if (hmContact && (p.cur?.sw === 'bat' || hammerMove(p) === 'golf')) {
      // Bat swing and the rising finisher (#51): a flat shock ring at waist height around the hunter, no floor crack.
      const head=hammerHead(H,new THREE.Vector3()),f=p.frac||0;
      this.rings?.spawn(p.x,1.0,p.z,FX_COL.hm,3.4+f*1.6,.32);this.rings?.spawn(head.x,Math.max(.4,head.y),head.z,0xffffff,1.8,.22);
      this.burst('spark',head.x,head.y,head.z,14,8,.4,3);if(!this.gsImpacts.low)this.burst('dust',p.x,.15,p.z,10,4,.6);
      this.gsSound?.slam(p,this.p,2);
      if (p.id === this.localId) { this.shake=Math.max(this.shake,.8+f*.4); this.fovPunch=2+f; this.cam.fov=58-this.fovPunch; this.cam.updateProjectionMatrix(); }
    } else if (hmContact) {
      const head=hammerHead(H,new THREE.Vector3()),charged=p.combo===-1;
      const visual=charged?(p.id===this.localId?p:{...p,frac:((H.chargeLevel||0)+.1)/3}):{...p,frac:.34};
      const f=this.gsImpacts.spawn(visual,head);
      this.gsSound?.slam(p,this.p,f.tier);
      this.rings?.spawn(f.x,.1,f.z,FX_COL.hm,2.2+f.tier*1.1,.45);
      if (!this.gsImpacts.low) this.burst('dust',f.x,.15,f.z,8+f.tier*4,3+f.tier,.6);
      if (p.id === this.localId) { this.impactStop=Math.max(this.impactStop||0,[.07,.1,.14][f.tier]); this.shake=Math.max(this.shake,.6+f.tier*.3); this.fovPunch=1.3+f.tier*.9; this.cam.fov=58-this.fovPunch; this.cam.updateProjectionMatrix(); }
    }
    if (p.weapon === 'hm' && H.gs && this.scene) {
      H.hmTrail ||= typeof BladeTrail === 'function' ? new BladeTrail(this.scene) : new RibbonTrail(this.scene, 12); H.hmPair ||= { base: new THREE.Vector3(), tip: new THREE.Vector3() };
      const a = p.cur, spin = p.state === 'charge' && (p.t || 0) >= WTYPES.hm.heavy.spinAt, active = spin || p.state === 'atk' && !!a && p.t >= hammerSwingAt(a) - .02 && p.t <= a.h1 + .05;
      const u = spin ? p.t - WTYPES.hm.heavy.spinAt : -1, full = u >= WTYPES.hm.bat.spinFull;
      const hmLook = typeof hammerTrailLook === 'function' ? hammerTrailLook(p, hammerTier(p)) : null;
      H.hmTrail.update(dt, active ? hammerTrailPair(H, H.hmPair) : null, active, p.counter ? FX_COL.counter : full ? 0xffe2a0 : FX_COL.hm, hmLook);
      // Big blows: the feet dig in as the downswing starts.
      const at = a && p.state === 'atk' ? hammerSwingAt(a) : -1, big = a && (a.slam || a.sw === 'bat');
      if (at >= 0 && p.t >= at && H.hmSwing !== a) { H.hmSwing = a; if (big && p.t < at + .1) { this.burst('dust', p.x, .1, p.z, 7, 2.4, .45); if (p.id === this.localId) this.shake = Math.max(this.shake, .12); } }
      if (p.state !== 'atk' || p.t < at) H.hmSwing = null;
      // Spin: a whoosh each turn; a gold flash once the swing is at full power.
      if (spin) {
        const turn = Math.floor(hammerSpin(u, WTYPES.hm.bat.spinFull) / (2 * Math.PI) + .25);
        if (turn !== H.hmTurn) { H.hmTurn = turn; this.gsSound?.emit('hm_air', p, this.p, {pitch:full?1.12:1}); }
        if (full && !H.hmFull) { H.hmFull = true; this.rings?.spawn(p.x, .1, p.z, 0xffe2a0, 2.6, .4); this.burst('counter', p.x, 1.2, p.z, 10, 4, .5, 1); this.gsSound?.emit('gs_charge_3', p, this.p); if (p.id === this.localId) this.shake = Math.max(this.shake, .25); }
      } else { H.hmTurn = undefined; H.hmFull = false; }
    }
    if (p.weapon === 'ln' && H.ln && this.scene) {
      H.lnTrail ||= new RibbonTrail(this.scene, 7); H.lnPair ||= { base: new THREE.Vector3(), tip: new THREE.Vector3() };
      const a = p.cur, active = p.state === 'atk' && !!a && !a.bash && p.t >= a.h0 - .05 && p.t <= a.h1 + .04;
      H.lnTrail.update(dt, active ? lanceTipPair(H, H.lnPair) : null, active, p.counter ? FX_COL.counter : p.combo === -1 ? FX_COL.lnDash : FX_COL.ln);
    }
    // Each rig owns one reusable flash. Partners reconstruct the shot from
    // the replicated attack clock, not from a second damage event.
    if(H.skyBeam)H.skyBeam.visible=false;
    if(p.state==='atk'&&p.cur?.sky&&H.ln?.lance){
      const age=p.t-p.cur.h0;
      if(age<0)H.skyPoint=null;
      if(age>=0&&age<.125){
        if(!H.skyBeam){
          const geo=new THREE.CylinderGeometry(.065,.22,1,9);
          H.skyBeam=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffe2a2,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
          H.root.add(H.skyBeam);
        }
        const beam=H.skyBeam,src=H.root.worldToLocal(H.ln.lance.localToWorld(new THREE.Vector3(0,-2.62,0)));
        const end=H.skyPoint?H.root.worldToLocal(H.skyPoint.clone()):new THREE.Vector3(0,.1,p.cur.drop);
        const ray=src.clone().sub(end);
        beam.visible=true;beam.position.lerpVectors(src,end,.5);
        beam.scale.y=ray.length();beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),ray.normalize());
        beam.material.opacity=1-age/.125;
      }
    }
    if (p.weapon === 'gs' && H.gs && this.scene) {
      H.trail ||= new GSTrail(this.scene, !!this.gsImpacts?.low);
      const a = p.cur, active = p.state === 'atk' && !!a && p.t >= (a.flatSpin?.18:a.h0-.06) && p.t <= a.h1 + .05;
      H.trail.update(dt, H.gs.sword.getObjectByName('hunter-blade'), active, trailStage(p));
    }
    if ((p.weapon === 'db'||p.weapon==='kt') && H.db?.dance && this.scene) {
      H.dbTrails ||= typeof BladeTrail === 'function' ? [new BladeTrail(this.scene), new BladeTrail(this.scene)] : [new RibbonTrail(this.scene), new RibbonTrail(this.scene)];
      const a = p.cur, active = p.state === 'atk' && !!a && p.t >= a.h0 - (a.draw||a.drawCounter ? .085 : .05) && p.t <= a.h1 + .06, tips = H.db.dance.tips;
      const col = a?.drawCounter ? 0xffc668 : p.counter || a?.riposte || a?.draw ? FX_COL.counter : a?.sw === 'spin' ? FX_COL.dbSpin : FX_COL.db;
      const look = typeof bladeTrailLook === 'function' ? bladeTrailLook(p) : null;
      H.dbTrails[0].update(dt, tips.R, active, col, look); H.dbTrails[1].update(dt, tips.L, active && p.weapon!=='kt', col, look);
    }
    if (skinned) return;
    const t = this.clock, kf = dt > 0 ? 1 - Math.exp(-16 * dt) : 1;
    // hunter
    const P = { arx: -.25, alx: 0, ty: 0, tx: 0, ll: 0, lr: 0, hy: .92, hrx: 0 }; let direct = false;
    if (p.state === 'idle' && p.moving) { const s = Math.sin(p.walk * 2.4); P.ll = s * .8; P.lr = -s * .8; P.alx = -s * .6; P.arx = -.35 + s * .2; P.tx = .12 * p.moving; }
    else if (p.state === 'atk') {
      const a = p.cur, w = clamp(p.t / a.h0, 0, 1), b = clamp((p.t - a.h0) / (a.h1 - a.h0 + .07), 0, 1); direct = true;
      if (a.sw === 'v') { P.arx = p.t < a.h0 ? lerp(-.3, -2.9, w) : lerp(-2.9, .5, ease(b)); P.tx = p.t < a.h0 ? lerp(0, -.25, w) : lerp(-.25, .45, ease(b)); if (p.weapon === 'db') P.alx = P.arx; P.ll = .4; P.lr = -.3; }
      else if (a.sw === 'h' || a.sw === 'h2') { const sg = a.sw === 'h' ? 1 : -1; P.arx = -1.5; if (p.weapon === 'db') P.alx = -1.5; P.ty = sg * (p.t < a.h0 ? lerp(0, -1.2, w) : lerp(-1.2, 1.3, ease(b))); P.ll = .35; P.lr = -.35; }
      else if (a.sw === 'spin') { P.arx = -1.5; P.alx = -1.5; P.tx = .2; }
      else { P.alx = -1.55; P.arx = p.t < a.h0 ? -1.2 : -1.5; P.ty = -.35; }
    } else if (p.state === 'charge') {
      if (p.weapon === 'bow') { P.alx = -1.55; P.arx = -1.15; P.ty = -.35; } else { P.arx = -2.9 + Math.sin(t * 40) * .03 * p.clv; P.tx = -.28; }
      P.ll = .3; P.lr = -.3; P.hy = .86;
    } else if (p.state === 'roll' && p.dv) { const k = clamp(p.t / DIVE.air, 0, 1); P.hrx = p.t < DIVE.air ? lerp(.3, 1.45, k) : lerp(1.45, 0, clamp((p.t - DIVE.slide) / (DIVE.dur - DIVE.slide), 0, 1)); P.hy = p.t < DIVE.air ? .7 : lerp(.25, .92, clamp((p.t - DIVE.slide) / (DIVE.dur - DIVE.slide), 0, 1)); P.arx = P.alx = -2.9; P.ll = P.lr = .2; direct = true; }
    else if (p.state === 'roll') { P.hrx = p.t / .62 * TAU; P.hy = .55; P.arx = -1; P.alx = -1; P.ll = -1.2; P.lr = -1.2; direct = true; }
    else if (p.state === 'drink') { P.alx = -2.5; P.tx = -.2; }
    else if (p.state === 'hit') { P.tx = -.5; P.arx = .4; P.alx = .4; }
    else if (p.state === 'stun') { P.arx = -2.7; P.alx = -2.7; P.tx = .25; P.ty = Math.sin(t * 30) * .1; }
    else if (p.state === 'down' || p.state === 'dead') { const up = p.state === 'down' ? clamp((p.t - .8) / .35, 0, 1) : 0; P.hrx = -PI / 2 * (1 - up); P.hy = lerp(.3, .92, up); P.arx = -.6; P.alx = -.6; }
    const hp = cache.hpose || (cache.hpose = Object.assign({}, P)), kk = direct ? 1 : kf;
    for (const k in P) hp[k] = k === 'hrx' && (p.state === 'roll' || !direct && Math.abs(hp[k]) > 3) ? P[k] : lerp(hp[k], P[k], kk);
    H.root.position.set(p.x, 0, p.z); H.root.rotation.y = p.yaw + p.spin;
    H.hips.position.y = hp.hy; H.hips.rotation.x = hp.hrx; H.torso.rotation.set(hp.tx, hp.ty, 0);
    H.armR.rotation.x = hp.arx; H.armL.rotation.x = hp.alx; H.legL.rotation.x = hp.ll; H.legR.rotation.x = hp.lr;
    H.elbows.forEach((e,i)=>{e.rotation.x = p.state === 'charge' ? -.45 : -.12-Math.abs(i ? hp.alx : hp.arx)*.14;}); H.knees.forEach((k,i)=>{k.rotation.x = Math.max(0,-(i ? hp.lr : hp.ll))*.65;});
    H.root.visible = true;
  }
  updCam(dt, snap) {
    // Spectating (coop): follow the watched hunter; lock-on does not steer the view.
    const watch = this.watch, p = watch || this.p, m = this.m, lk = this.in.takeLook(), view = this.view || {}, sens = (this.in.isTouch ? .0052 : .0026) * (view.sens ?? 1);
    this.cy -= lk.x * sens; this.cp = clamp(this.cp + lk.y * sens * (view.invertY ? -1 : 1), .06, 1.15);
    const reef=this.sim?.q?.mon==='atlas';
    const ray=this.sim?.q?.mon==='ray';
    let dist = this.cd;
    // Keep both lamps in view on portrait screens without moving the aim point.
    const wideArms=['chord','sickle','scarab','caiman','mandrill','shark','cobra','owl','eater','goby','mole','veil','slag','loom','fennec','penguin','shrimp','weevil','newt','quill','sepia','chameleon','camel','dancer','lacquer','pelican','looper','darter','yak','eel','frill','basin','glider','rhino','boxer','snail','medusa'].includes(this.sim?.q?.mon);
    if(this.boundFX){
      const k=this.boundZoom=lerp(this.boundZoom||0,this.sim.boundField()?1:0,snap?1:1-Math.exp(-6*dt));
      dist=Math.max(dist,Math.min(33,(8.25+5.6*k)/this.cam.aspect)*this.def.scale,11+6*k);
    }
    if(this.orbitFX){
      const k=this.sunZoom=lerp(this.sunZoom||0,this.sim.sunField()?1:0,snap?1:1-Math.exp(-5*dt));
      dist=Math.max(dist,Math.min(34,(8.7+5*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.jellyFX){
      const k=this.jellyZoom=lerp(this.jellyZoom||0,this.sim.jellyField()?1:0,snap?1:1-Math.exp(-5*dt));
      dist=Math.max(dist,Math.min(34,(8+6*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='rhino'){
      const open=!!this.sim.oreField();
      const k=this.oreZoom=lerp(this.oreZoom||0,open?1:0,snap?1:1-Math.exp(-(open?7:3)*dt));
      dist=Math.max(dist,Math.min(40,(8.3+10.6*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='glider'){
      const open=!!this.sim.glideField();
      const k=this.glideZoom=lerp(this.glideZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(38,(8.1+7.72*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='basin'){
      const open=!!this.sim.pondField();
      const k=this.pondZoom=lerp(this.pondZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(36,(8.7+4.85*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='frill'){
      const open=!!this.sim.ashField();
      const k=this.ashZoom=lerp(this.ashZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(36,(8.43+8.94*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='eel'){
      const open=!!this.sim.mawField();
      const k=this.mawZoom=lerp(this.mawZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(29,(7.92+4.97*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='yak'){
      const open=!!this.sim.cloudField();
      const k=this.gateZoom=lerp(this.gateZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(32,(7.26+8.19*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='darter'){
      const open=!!this.sim.skipField();
      const k=this.skipZoom=lerp(this.skipZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(29,(10.36+4.17*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='looper'){
      const open=!!this.sim.silkField();
      const k=this.silkZoom=lerp(this.silkZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(24,(7.42+2.57*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='pelican'){
      const open=!!this.sim.kilnField();
      const k=this.kilnZoom=lerp(this.kilnZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(24,(7.38+3.73*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='lacquer'){
      const open=!!this.sim.viseField();
      const k=this.viseZoom=lerp(this.viseZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(25,(7.45+4.92*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='dancer'){
      const open=!!this.sim.coralTide();
      const k=this.coralZoom=lerp(this.coralZoom||0,open?1:0,snap?1:1-Math.exp(-(open?6:3)*dt));
      dist=Math.max(dist,Math.min(25,(7.85+4.56*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='camel'){
      const flowing=!!this.sim.sandFlow();
      const k=this.sandZoom=lerp(this.sandZoom||0,flowing?1:0,snap?1:1-Math.exp(-(flowing?6:3)*dt));
      dist=Math.max(dist,Math.min(25,(7.56+4.19*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='chameleon'){
      const aiming=!!this.sim.nectarTrap();
      const k=this.budZoom=lerp(this.budZoom||0,aiming?1:0,snap?1:1-Math.exp(-(aiming?6:3)*dt));
      dist=Math.max(dist,Math.min(24,(7.6+3.5*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='sepia'){
      const painting=!!this.sim.inkStroke();
      const k=this.inkZoom=lerp(this.inkZoom||0,painting?1:0,snap?1:1-Math.exp(-(painting?6:3)*dt));
      dist=Math.max(dist,Math.min(25,(7.86+4.8*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='quill'){
      const active=!!this.sim.quillRows();
      const k=this.quillZoom=lerp(this.quillZoom||0,active?1:0,snap?1:1-Math.exp(-(active?6:3)*dt));
      dist=Math.max(dist,Math.min(24,(7.25+4.57*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='newt'){
      const path=!!this.sim.bellowsPath();
      const k=this.ventZoom=lerp(this.ventZoom||0,path?1:0,snap?1:1-Math.exp(-(path?5:3)*dt));
      dist=Math.max(dist,Math.min(24,(7.64+4.2*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='weevil'){
      // Hold the full width through the roll, ease back for the low head.
      const path=m.ak==='leafroll'&&m.state==='atk'&&!!this.sim.leafPath();
      const k=this.leafZoom=lerp(this.leafZoom||0,path?1:0,snap?1:1-Math.exp(-(path?5:3)*dt));
      dist=Math.max(dist,Math.min(24,(8.2+3.69*k)/this.cam.aspect)*this.def.scale);
    }
    if(this.sim?.q?.mon==='shrimp')dist=Math.max(dist,Math.min(24,11.89/this.cam.aspect)*this.def.scale);
    if(this.sim?.q?.mon==='penguin')dist=Math.max(dist,Math.min(24,11.33/this.cam.aspect)*this.def.scale);
    if(this.sim?.q?.mon==='fennec')dist=Math.max(dist,Math.min(22.5,10.32/this.cam.aspect)*this.def.scale);
    if(this.sim?.q?.mon==='loom')dist=Math.max(dist,Math.min(24.2,10.97/this.cam.aspect)*this.def.scale);
    if(this.sim?.q?.mon==='slag')dist=Math.max(dist,Math.min(25.9,11.98/this.cam.aspect)*this.def.scale);
    if(this.sim?.q?.mon==='veil')dist=Math.max(dist,Math.min(23.8,10.87/this.cam.aspect)*this.def.scale);
    if(this.sim?.q?.mon==='mole')dist=Math.max(dist,Math.min(22,9.98/this.cam.aspect)*this.def.scale);
    else if(this.sim?.q?.mon==='goby')dist=Math.max(dist,Math.min(20,8.48/this.cam.aspect)*this.def.scale);
    else if(this.sim?.q?.mon==='eater')dist=Math.max(dist,Math.min(20,8.52/this.cam.aspect)*this.def.scale);
    else if(wideArms)dist=Math.max(dist,Math.min(19,7.26/this.cam.aspect)*this.def.scale);
    if(ray)dist=Math.max(dist,Math.min(17,8/this.cam.aspect)*this.def.scale/1.15);
    if(reef){
      const fit=clamp(1/this.cam.aspect,1,2.7);
      dist+=Math.max(0,(9.8+5*fit)*this.def.scale/1.8-dist);
    }
    // Reframe a completed vault from the new side. Do not fight manual look.
    const vaulting=!watch && !snap && !this.reducedMotion && p.state==='atk' &&
      p.cur?.moon && p.moon?.cross && m.state!=='dead';
    if(!vaulting)this.vaultLook=null;
    else {
      const v=this.vaultLook??={from:this.cy,manual:false};
      if(lk.x||lk.y)v.manual=true;
      if(!v.manual){
        const u=clamp((p.t-.09)/.8,0,1), target=p.moon.yaw-Math.PI;
        let sweep=Math.atan2(Math.sin(target-v.from),Math.cos(target-v.from));
        if(sweep>2.65)sweep-=Math.PI*2;
        this.cy=v.from+sweep*u*u*(3-2*u);
      }
    }
    if (!vaulting && this.lock && !watch && m.state !== 'dead') { const dm = m.iv ? this.sim.aimDist(p) : Math.hypot(m.x - p.x, m.z - p.z), c = this.sim.aimPart(p, this.cy, this.cp) || m; if (dm > 2.5) this.cy = turn(this.cy, Math.atan2(c.x - p.x, c.z - p.z), 3.2 * dt * (Math.abs(lk.x) > 0 ? 0 : 1)); dist += clamp(dm * .12, 0, 3.5); }
    // In portrait a locked sidestep turns the camera across the wall.
    // Slide the framing, never the aim direction or the bow sight.
    let tx=p.x,tz=p.z;
    // At point-blank range the aim may remain on an electrode while
    // the bell leaves a portrait viewport. Track laterally, not in yaw.
    if((this.jellyFX||this.orbitFX||this.boundFX)&&this.lock&&!watch&&p.weapon!=='bow'&&this.cam.aspect<1&&m.state!=='dead'){
      const dx=m.x-p.x,dz=m.z-p.z;
      const side=clamp(dx*Math.cos(this.cy)-dz*Math.sin(this.cy),-4.6,4.6);
      const follow=clamp((1-this.cam.aspect)*1.36,0,.68)*clamp((12-Math.hypot(dx,dz))/4,0,1);
      tx+=Math.cos(this.cy)*side*follow;tz-=Math.sin(this.cy)*side*follow;
    }
    if(this.gateFX&&this.lock&&!watch&&p.weapon!=='bow'&&this.cam.aspect<1){
      const f=this.sim.cloudField();
      if(f){
        const dx=f.x-p.x+Math.sin(f.yaw)*f.limit*f.scale;
        const dz=f.z-p.z+Math.cos(f.yaw)*f.limit*f.scale;
        const side=clamp(dx*Math.cos(this.cy)-dz*Math.sin(this.cy),-5,5)*.74*this.gateZoom;
        tx+=Math.cos(this.cy)*side;tz-=Math.sin(this.cy)*side;
      }
    }
    const tk = snap ? 1 : 1 - Math.exp(-11 * dt); this.ct.x = lerp(this.ct.x, tx, tk); this.ct.z = lerp(this.ct.z, tz, tk);
    const fx = Math.sin(this.cy), fz = Math.cos(this.cy), ch = Math.cos(this.cp), sh = this.reducedMotion && (this.q?.mon==='frost'||this.q?.mon==='ember') ? 0 : this.shake * (view.shake ?? 1); this.shake = Math.max(0, this.shake - (this.impactStop>0?0:dt) * 2.4);
    this.cam.position.set(this.ct.x - fx * dist * ch + (Math.random() - .5) * sh * .5, 1.7 + dist * Math.sin(this.cp) + (Math.random() - .5) * sh * .5, this.ct.z - fz * dist * ch);
    this.fovPunch=Math.max(0,(this.fovPunch||0)-(this.impactStop>0?0:dt)*15);
    const fov=(reef||ray||wideArms?64:58)-this.fovPunch;if(this.cam.fov!==fov){this.cam.fov=fov;this.cam.updateProjectionMatrix();}
    // Extra optical offsets do not modify aim.
    let focusLift=0;
    const orbitView=!watch && !this.reducedMotion && p.state==='atk' && p.cur?.orbit
      ? Math.sin(Math.PI*clamp(p.t/p.cur.dur,0,1))**2 : 0;
    this.orbitLift=snap||watch||this.reducedMotion?0:Math.max(orbitView,(this.orbitLift||0)-dt*5);
    this.cam.position.y+=this.orbitLift*3.6;
    focusLift+=this.orbitLift*.64;
    // Frame the head of the raised hammer as well as the landing point.
    const flight=!snap && !watch && !this.reducedMotion && p.state==='atk' && p.cur?.vault
      ? Math.sin(Math.PI*clamp(p.t/(p.cur.h0+.045),0,1))**2 : 0;
    this.vaultFrame=snap||watch||this.reducedMotion?0:Math.max(flight,(this.vaultFrame||0)-dt*6);
    this.cam.position.y+=1.65*this.vaultFrame;
    this.cam.position.x-=fx*.96*this.vaultFrame;
    this.cam.position.z-=fz*.96*this.vaultFrame;
    focusLift+=1.78*this.vaultFrame;
    const moon=p.state==='atk' && p.cur?.moon && !watch;
    const arc=moon?Math.sin(Math.PI*clamp((p.t-.04)/(p.cur.land-.04),0,1))**2:0;
    this.moonView=snap||watch?0:Math.max(arc,(this.moonView||0)-dt*5);
    let moonX=0,moonZ=0;
    if(this.moonView){
      const k=this.moonView, crossing=p.moon?.cross && !this.reducedMotion;
      const side=(this.reducedMotion||crossing?0:3.6)*k;
      const forward=(crossing?.75:.7)*k;
      this.cam.position.x+=fz*side+fx*forward;
      this.cam.position.z+=-fx*side+fz*forward;
      this.cam.position.y+=k*(this.reducedMotion?3.8:4.65);
      focusLift+=k*2.42;
      // Look across the shell, not through it. Maintain the input axis.
      moonX=(p.x-this.ct.x-fx*2.5)*k;
      moonZ=(p.z-this.ct.z-fz*2.5)*k;
    }
    if(!snap&&!watch&&p.state==='atk'&&p.cur?.sky){
      const lift=Math.sin(Math.PI*clamp((p.t-.08)/(p.cur.land-.08),0,1))**2;
      const side=this.reducedMotion?0:4.85*lift;
      this.cam.position.x+=fz*side-fx*1.6*lift;this.cam.position.z-=fx*side+fz*1.6*lift;
      this.cam.position.y+=lift*3.45;focusLift+=lift*2.43;
    }
    if(!snap&&!watch&&!this.reducedMotion&&p.state==='atk'&&p.cur?.flatSpin){
      const k=Math.sin(Math.PI*clamp((p.t-.05)/1.08,0,1))**2;
      this.cam.position.x+=fz*3.1*k-fx*.55*k;
      this.cam.position.z-=fx*3.1*k+fz*.55*k;
      this.cam.position.y+=2.05*k;
    }
    const shot=this.counterShot;
    if(shot){
      if(snap||watch||this.reducedMotion||p.state!=='atk'||!p.cur?.dodge)this.counterShot=null;
      else {
        shot.age+=dt;
        const u=clamp(shot.age/(shot.rise?.55:.43),0,1);
        const pulse=Math.sin(Math.PI*Math.pow(u,.72))**2;
        const side=(shot.flat?.32:shot.sky?.55:shot.rise?2.55:-2.35)*pulse, push=(shot.flat?1.4:shot.sky?1.05:shot.rise?1.55:2.38)*pulse;
        this.cam.position.x+=fz*side+fx*push;
        this.cam.position.z+=-fx*side+fz*push;
        this.cam.position.y+=pulse*(shot.flat?-.45:shot.sky?.55:shot.rise?-1.52:-.65);
        focusLift+=shot.rise&&!shot.flat?1.05*pulse:.08*pulse;
        if(u>=1)this.counterShot=null;
      }
    }
    this.cam.lookAt(this.ct.x + fx * 2.5+moonX, (reef?3.8:1.9)+focusLift, this.ct.z + fz * 2.5+moonZ);
    this.sun.target.position.set(p.x, 0, p.z); this.sun.position.set(p.x + 16, 30, p.z + 10);
    this.updAimMark?.();
  }
  // Locked: a mark on the part the camera points at (where the next blow goes).
  updAimMark() {
    const mk = this.aimMark; if (!mk) return;
    const p = this.p, m = this.m, c = this.lock && !this.watch && m.state !== 'dead' && !m.under && !this.over ? this.sim.aimPart(p, this.cy, this.cp) : null;
    mk.visible = !!c; if (!c) return;
    const [y0, y1] = this.sim.partBand(c.n), y = (y0 + Math.min(y1, y0 + 2.4)) / 2, k = this.aimK = lerp(this.aimK ?? 1, this.aimLast === c.n ? 1 : 1.6, .25);
    this.aimLast = c.n;
    mk.position.set(c.x, y, c.z); mk.quaternion.copy(this.cam.quaternion);
    // Same size on screen near or far, so it never hides the part it marks.
    const cd = this.cam.position.distanceTo?.(mk.position) ?? 10; mk.scale.setScalar(clamp(cd * ((this.sim.q.mon==='rhino'||this.sim.q.mon==='glider'||this.sim.q.mon==='basin'||this.sim.q.mon==='frill'||this.sim.q.mon==='eel'||this.sim.q.mon==='yak'||this.sim.q.mon==='darter'||this.sim.q.mon==='looper'||this.sim.q.mon==='pelican'||this.sim.q.mon==='lacquer'||this.sim.q.mon==='dancer'||this.sim.q.mon==='camel'||this.sim.q.mon==='chameleon'||this.sim.q.mon==='sepia'||this.sim.q.mon==='quill'||this.sim.q.mon==='newt'||this.sim.q.mon==='weevil'||this.sim.q.mon==='shrimp'||this.sim.q.mon==='penguin'||this.sim.q.mon==='fennec') ? .015 :['caiman','mandrill','shark','cobra','owl','eater','goby','mole','veil','slag','loom'].includes(this.sim.q.mon)?.024:.042), .3, 1.3) * k * (1 + Math.sin(this.clock * 6) * .05));
  }
  // Minimap: none in practice; hidden when switched off in settings or once the hunt is over.
  updMap(dt) {
    const mm = this.miniMap, cv = this.ui?.el?.map; if (!mm || !cv) return;
    const on = this.view?.minimap !== false && !this.over; if (cv.hidden === on) cv.hidden = !on; if (!on) return;
    mm.update(dt, () => {
      const q = this.q, clock = this.sim.clock, me = this.watch || this.p, m = this.m, pd = this.sim.pd | 0, vr = m.vr;
      return mapMarks({ R: this.sim.R, cy: this.cy,
        pillars: pillarSpots(q).map((o, i) => ({ x: o.x, z: o.z, up: !(pd >> i & 1) })),
        gather: gatherSpots(q).map((o, i) => ({ x: o.x, z: o.z, k: o.k, ready: gatherWait(this.p, i, clock) <= 0 })),
        vents: ventSpots(q).map((o, i) => ({ x: o.x, z: o.z, ready: ventRest(vr, i, clock) <= 0 })),
        mud: this.mud ? mudSpots(q) : [],
        swarms: this.swarms ? swarmCentres(q).filter((o, i) => (this.p?.sw?.[i] ?? 0) <= clock).map(o => ({ ...swarmPos(o, clock), k: o.k })) : [],
        pods: this.pods ? podSpots(q).map((o, i) => ({ x: o.x, z: o.z, ready: podRest(this.sim.bl, i, clock) <= 0 })) : [],
        boulder: this.boulder ? (() => { const b = boulderPos(boulderSpot(q), this.sim.bd, clock); return b && { x: b.x, z: b.z, ready: true }; })() : null,
        hunters: (this.sim.players || []).map((o) => ({ x: o.x, z: o.z, yaw: o.yaw, me: o === me, down: o.state === 'dead' })),
        intruder: m.iv && this.intrV?.last && this.intrV.G.root.visible ? { x: this.intrV.last.x, z: this.intrV.last.z, yaw: this.intrV.m.yaw } : null,
        mon: { x: m.x, z: m.z, yaw: m.yaw + (m.spin || 0), hidden: !!m.under, dead: m.state === 'dead' } });
    });
  }
  // Recoverable health: the first three hunts that take a blow say what the red strip is.
  redHint() { this.redHinted = true; let n = 0; try { n = +localStorage.getItem('bh_red_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_red_hint', String(n + 1)); } catch {} this.ui?.toast('red_hint', 'good'); } }
  // Rolling boulder: the first three hunts that bring the hunter near it say how to roll it.
  bdHint() { const sp = this.boulder?.sp, p = this.p; if (!sp || !p || !boulderReady(this.sim.bd, this.sim.clock) || Math.hypot(p.x - sp.x, p.z - sp.z) > 9) return; this.bdHinted = true; let n = 0; try { n = +localStorage.getItem('bh_bd_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_bd_hint', String(n + 1)); } catch {} this.ui?.toast('bd_hint', 'good'); } }
  // Mud pools: the first three hunts that bring the hunter into one say what they are for.
  // First three hunts where the hunter sprints: say that dodging now dives.
  diveHint() { this.diveHinted = true; let n = 0; try { n = +localStorage.getItem('bh_dive_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_dive_hint', String(n + 1)); } catch {} this.ui?.toast('dive_hint', 'good'); } }
  // Blast pods: the first three hunts that bring the hunter near a ready pod say how it works.
  // Glow moths: the first three hunts that bring the hunter near a ready swarm say how it works.
  swarmHint() { const p = this.p, clock = this.sim.clock; if (!p || !swarmCentres(this.q).some((c, i) => (p.sw?.[i] ?? 0) <= clock && (() => { const s = swarmPos(c, clock); return Math.hypot(p.x - s.x, p.z - s.z) < 6; })())) return; this.swHinted = true; let n = 0; try { n = +localStorage.getItem('bh_sw_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_sw_hint', String(n + 1)); } catch {} this.ui?.toast('sw_hint', 'good'); } }
  vineHint() { const p = this.p, sp = typeof vineSpot === 'function' ? vineSpot(this.q) : null; if (!p || !sp || Math.hypot(p.x - sp.x, p.z - sp.z) > 8) return; this.vineHinted = true; let n = 0; try { n = +localStorage.getItem('bh_vine_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_vine_hint', String(n + 1)); } catch {} this.ui?.toast('vine_hint', 'good'); } }
  hiveHint() { const p = this.p, sp = hiveSpot(this.q); if (!p || !sp || Math.hypot(p.x - sp.x, p.z - sp.z) > 9) return; this.hiveHinted = true; let n = 0; try { n = +localStorage.getItem('bh_hive_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_hive_hint', String(n + 1)); } catch {} this.ui?.toast('hive_hint', 'good'); } }
  // Break drops: the first three hunts that drop a piece say to go pick it up.
  dropHint() { this.dropHinted = true; let n = 0; try { n = +localStorage.getItem('bh_drop_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_drop_hint', String(n + 1)); } catch {} setTimeout(() => this.ui?.toast('brk_drop_hint', 'good'), 1200); } }
  podHint() { const p = this.p, sp = podSpots(this.q); if (!p || !sp.some((o, i) => podRest(this.sim.bl, i, this.sim.clock) <= 0 && Math.hypot(p.x - o.x, p.z - o.z) < 6)) return; this.podHinted = true; let n = 0; try { n = +localStorage.getItem('bh_pod_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_pod_hint', String(n + 1)); } catch {} this.ui?.toast('pod_hint', 'good'); } }
  mudHint() { const p = this.p; if (!p || mudUnder(mudSpots(this.q), p.x, p.z, 3) < 0) return; this.mudHinted = true; let n = 0; try { n = +localStorage.getItem('bh_mud_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_mud_hint', String(n + 1)); } catch {} this.ui?.toast('mud_hint', 'good'); } }
  // Tech roll: the first three hunts with a knockdown say that a dodge press rolls you out.
  techHint() { this.techHinted = true; let n = 0; try { n = +localStorage.getItem('bh_tech_hint') || 0; } catch {} if (n < 3) { try { localStorage.setItem('bh_tech_hint', String(n + 1)); } catch {} this.ui?.toast('tech_hint', 'good'); } }
  updHud() {
    const p = this.p, m = this.m, e = this.ui.el, left = Math.max(0, this.practice ? 180 - this.practice.elapsed : TIME_LIMIT - this.time);
    if (this.feel) {
      const f=this.feel, now=this.clock;
      f.bar(0,p.hp/p.maxHp,now);
      f.bar(1,(this.session?.displayHp ?? m.hp)/m.maxHp,now);
      f.bar(2,m.iv && huntable(m.iv) && this.intrV?.ready ? m.iv.hp/m.iv.mhp : NaN,now);
      f.tick(now);
      e.hp.classList.toggle('wounded-bar', !this.over && woundLevel(p)>0);
      e.timer.classList.toggle('last-seconds', !this.over && left>0 && left<=30);
      const visible=!this.over && !this.session?.spectator && evadeLeft(p)>0;
      f.roll(visible?p:null,visible?new THREE.Vector3(p.x,.32,p.z).project(this.cam):null);
    }
    e.hp.style.width = (p.hp / p.maxHp * 100) + '%'; e.hpHeal.style.width = (Math.min(p.maxHp, p.hp + p.healLeft) / p.maxHp * 100) + '%';
    if (e.hpRed) { e.hpRed.style.width = (redTop(p) * 100) + '%'; e.hpRed.classList.toggle('flow', p.rh > 0 && this.sim.clock >= p.rhT); if (p.rh > 0 && !this.redHinted && !this.practice) this.redHint(); }
    if (p.state === 'down' && !this.techHinted && !this.practice) this.techHint?.(); if (this.boulder && !this.bdHinted) this.bdHint?.(); if (this.mud && !this.mudHinted) this.mudHint?.(); if (this.pods && !this.podHinted) this.podHint?.(); if (this.sim.drops?.length && !this.dropHinted) this.dropHint?.(); if (this.hiveV && !this.hiveHinted) this.hiveHint?.(); if (this.vineV && !this.vineHinted) this.vineHint?.(); if (this.swarms && !this.swHinted) this.swarmHint?.();
    e.st.style.width = p.st + '%'; this.spiritHud(p); this.trapHud?.(p); this.flashHud?.(p); this.oilHud?.(p); this.bombHud?.(p); this.woundHud?.(p); e.mon.style.width = ((this.session?.displayHp ?? m.hp) / m.maxHp * 100) + '%';
    // The intruder's own bar, while a weapon can reach it.
    if (e.iv) { const iv = m.iv, on = !!iv && !this.over && huntable(iv) && !!this.intrV?.ready; if (e.iv.hidden === on) e.iv.hidden = !on; if (on) { this.ui.ivBar?.(iv.k); e.ivFill.style.width = (iv.hp / iv.mhp * 100) + '%'; e.iv.classList.toggle('on', !!iv.act); } }
    e.timer.textContent = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0');
    this.gutsHud(p);
    this.megaHud?.(p);
    e.potions.textContent = p.potions; e.carts.textContent = Math.max(0, (this.session ? COOP_FAINTS : MAX_CARTS) - this.carts);
    e.rage.hidden = !m.enr; e.lock.classList.toggle('on', this.lock);
    // Venom doom countdown beside the monster's name.
    if (e.doom) { const dl = m.state === 'dead' ? null : this.sim.doomLeft?.(); e.doom.hidden = dl == null; if (dl != null) { e.doom.textContent = '☠ ' + Math.floor(dl / 60) + ':' + String(Math.floor(dl % 60)).padStart(2, '0'); e.doom.classList.toggle('near', dl < 30); } }
    // Element build-up toward the next proc (the guest's copy of the monster has none).
    if (e.elb) { const el = p.elem, on = !!ELEM_EFFECT[el] && this.sim.network?.role !== 'owner' && m.state !== 'dead';
      e.elb.hidden = !on; if (on) { const thr = elemThreshold(m,el), k = clamp((m.eb?.[el] || 0) / thr, 0, 1);
        e.elFill.style.width = (k * 100) + '%'; if (e.elb.dataset.el !== el) { e.elb.dataset.el = el; e.elIco.textContent = EL_GLYPH[el]; e.elb.style.setProperty('--elc', '#' + ELEM_COL[el].toString(16).padStart(6, '0')); } e.elb.classList.toggle('full', k > .85); } }
    const ch = p.state === 'charge'; e.charge.hidden = !ch; if (ch) { const sa = this.W.heavy.spinAt, spinning = sa && p.t >= sa, fr = spinning ? clamp((p.t - sa) / this.W.bat.spinFull, 0, 1) : clamp(p.t / (this.W.dance?.charge||this.W.heavy.charge), 0, 1); e.chargeFill.style.width = fr * 100 + '%'; e.chargeFill.className = spinning ? 'lv3' : 'lv' + Math.floor(fr * 3 + .001); }
  }
  stopAudio() { this.petSound?.suspend(); this.weaponSound?.suspend(); stopAllGS(); stopMonsterSfx(); }
  resize(w, h) { this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  dispose() { this.intrV?.dispose(); this.intrV = null; this.vineV?.dispose(); this.vineV = null; this.reapFx?.rings.dispose(); this.pondFX?.teeth.dispose(); this.ashFX?.sparks.dispose(); this.mawFX?.teeth.dispose(); if(this.gateFX)for(const o of this.gateFX.group.children)o.dispose(); if(this.skipFX)for(const o of this.skipFX.group.children)o.dispose(); if(this.silkFX)for(const o of this.silkFX.group.children)o.dispose(); this.kilnFX?.embers.dispose(); this.viseFX?.lines.dispose(); this.viseFX?.splinters.dispose(); this.coralFX?.foam.dispose(); this.dialFX?.arrows.dispose(); this.dialFX?.dust.dispose(); this.nectarFX?.grains.dispose(); this.inkFX?.spray.dispose(); this.harrowFX?.lanes.forEach(l=>l.rain.dispose()); this.floes?.forEach(o=>o.dispose()); this.iceSpikes?.dispose(); clearTimeout(this.gatHintT); this.feel?.dispose(); this.printsV?.dispose(); this.weather?.dispose(); this.weather = null; this.quills?.forEach(o=>o.dispose()); this.petView?.dispose(); this.petSound?.dispose(); this.comboHud?.dispose(); this.contactShadows?.dispose(); disposeHunterActors(this.scene); this.debug?.dispose(); this.G.dispose?.(); this.detachAudio?.(); this.gsSound?.dispose(); this.weaponSound?.dispose(); stopAllGS(); stopMonsterSfx(); setBgm(null); setBgmDuck(false); this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((x) => x.dispose()); } }); }
}
