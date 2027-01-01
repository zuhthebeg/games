import {banksFor,impactWeapons,surfaces} from './weapon-sound.js?v=20270101bh413';
import { voicePCM } from './monster-life.js?v=20270101bh413';
// Synthesized defaults plus lazy weapon/monster samples and hunt music. No network at module evaluation.
// Graph: effects -> master (effects on/volume) -> out (mute-all) <- music (music on/volume) <- duck.
let ctx = null, master = null, out = null, music = null, duck = null, muted = false, sfxOn = true;
let musicOn = true, musicVolume = .6, audioHidden = false;
let pitch = 1, gain = 1, capture = null;
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume().catch(()=>{}); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = sfxGain(); master.connect(out);
    duck = ctx.createGain(); duck.gain.value = 1; duck.connect(out);
    music = ctx.createGain(); music.gain.value = musicGain(); music.connect(duck);
  } catch (_) { ctx = null; }
}
const sfxGain = () => sfxOn ? masterVolume : 0;
// Music sits under effects: full slider is about 40% of the effects level.
const MUSIC_BASE = .4, musicGain = () => musicOn ? musicVolume * MUSIC_BASE : 0;
export function setMuted(m) { muted = !!m; if (out) out.gain.value = muted ? 0 : 1; if (muted) { stopAllGS(); stopMonsterSfx(); } syncBgm(); }
export function isMuted() { return muted; }
export function setSfxOn(on) { sfxOn = on !== false; if (master) master.gain.value = sfxGain(); if (!sfxOn) { stopAllGS(); stopMonsterSfx(); } }
export function setMusic(on, volume = musicVolume) {
  musicOn = on !== false; musicVolume = Math.max(0, Math.min(1, Number(volume) || 0));
  if (music) music.gain.value = musicGain(); syncBgm();
}
function tone(type, f0, f1, dur, vol, delay = 0) {
  f0 *= pitch; f1 *= pitch; vol *= gain;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(master); capture?.push(o); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol, freq, q = 1, delay = 0, type = 'bandpass') {
  freq *= pitch; vol *= gain;
  const t = ctx.currentTime + delay, n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); capture?.push(s); s.start(t);
}
const S = {
  orePull() {
    noise(1.66,.16,672,.87,.04);
    for(const d of [0,.29,.53])tone('triangle',85+40*d,431,1.34-d,.17,d);
  },
  oreCast() {
    noise(.46,.39,1092,.78);
    tone('triangle',461,58,.56,.24);
    tone('sine',130,41,.72,.32);
  },
  gliderWhistle() {
    noise(1.41,.145,1692,.72,.06);
    for(const d of [.05,.26,1.18])tone('sine',411+37*d,848+213*d,.22,.14,d);
  },
  gliderSail() {
    noise(1.26,.32,922,.65);
    tone('triangle',793,117,1.17,.13);
    tone('sine',392,56,1.24,.25);
  },
  basinDraw() {
    noise(1.34,.18,484,.73,.06);
    for(const d of [.05,.53,1.02])tone('sine',59,188+95*d,.31,.34,d);
  },
  basinClose() {
    noise(.89,.39,967,.53);
    tone('triangle',217,48,.89,.28);
    tone('sine',87,31,.23,.5,.89);
    noise(.21,.44,523,.65,.89);
  },
  frillSet() {
    for(const d of [.04,.24]){
      noise(.16,.33,806,.81,d);
      tone('triangle',107,34,.22,.34,d);
    }
    tone('sine',93,267,1.46,.14,.39);
  },
  frillBurn() {
    noise(.93,.36,657,.64);
    tone('sawtooth',127,39,.73,.077);
    tone('sine',67,38,1.01,.29);
  },
  eelDraw() {
    for(const d of [0,.31])tone('sine',311-d*160,106,.42,.17,d);
    noise(.85,.176,566,.93);
    tone('triangle',49,124,1.16,.15,.45);
  },
  eelBite() {
    noise(.17,.43,1492,.68);
    tone('triangle',112,41,.29,.35);
    for(const d of [0,.04,.1])tone('sawtooth',324-d*630,74,.09,.064,d);
  },
  eelGulp() {
    noise(.36,.24,388,.71);
    tone('sine',163,37,.39,.48);
    tone('triangle',69,146,.25,.25,.144);
  },
  hoofScrape() {
    for(const d of [0,.27])tone('triangle',94,37,.24,.25,d);
    noise(.64,.195,350,.83);
    tone('sawtooth',40,79,.83,.077,.32);
  },
  cloudRush() {
    noise(1.24,.37,612,.73);
    tone('sine',121,36,.43,.41);
    for(const d of [0,.11,.23])tone('triangle',207+d*172,78,.63,.13,d);
  },
  reedBuzz() {
    noise(.45,.085,1600,.61);
    for(const d of [0,.16,.31])tone('sawtooth',63+d*301,140+d*400,.32,.049,d);
  },
  reedPop() {
    noise(.091,.39,3460,.67);
    tone('sine',331,89,.21,.36);
    for(const d of [0,.03,.063])tone('triangle',823+d*3354,2233,.092,.127,d);
  },
  silkDraw() {
    for(const d of [0,.19,.34]){
      noise(.17,.076,2400,.53,d);
      tone('triangle',370+d*600,736+d*840,.37,.114,d);
    }
  },
  silkSnap() {
    noise(.21,.51,1780,.8);
    tone('sine',266,57,.34,.43);
    for(const d of [0,.052,.087])tone('triangle',1620-d*4120,660,.24,.123,d);
  },
  gularCall() {
    for(let i=0;i<2;i++){
      noise(.38,.13,820,.5,.35*i);
      tone('sine',177+70*i,66,.36,.23,.35*i);
      tone('triangle',250+51*i,109,.26,.15,.35*i+.09);
    }
  },
  clinkerFall() {
    noise(.24,.53,610,.55);
    tone('sine',112,36,.42,.59);
    tone('triangle',1100,480,.18,.08,.06);
  },
  ashGust() {
    for(const d of [0,.119]){
      noise(.35,.39,1413,.77,d);
      tone('triangle',314,76,.4,.13,d);
    }
  },
  sawWind() {
    for(let i=0;i<5;i++){
      noise(.105,.2,720+376*i,.7,.14*i);
      tone('triangle',144+42*i,90,.14,.15,.14*i);
    }
  },
  sawBite() {
    tone('sine',208,38,.26,.48);
    noise(.23,.51,2670,.6);
    tone('triangle',749,231,.19,.14,.053);
  },
  sapJets() {
    noise(.61,.38,1510,.71);
    tone('sine',84,323,.34,.24);
    tone('triangle',142,47,.36,.18,.087);
  },
  reefCall() {
    tone('sine',342,615,.31,.21);
    tone('sine',526,917,.49,.18,.21);
    noise(.53,.16,1470,.48);
  },
  reefLift() {
    noise(.36,.46,2610,.43);
    tone('sine',195,49,.24,.34);
    tone('triangle',433,925,.29,.13,.065);
  },
  reefFall() {
    tone('triangle',715,144,.39,.15);
    noise(.44,.47,1690,.76);
    tone('sine',119,33,.51,.41,.031);
  },
  saltChime() {
    tone('sine',583,629,.51,.17);
    tone('sine',876,932,.61,.14,.165);
    noise(.85,.138,2800,.59);
  },
  duneDraw() {
    noise(.81,.33,1680,.81);
    tone('triangle',96,273,.74,.23);
    tone('sine',142,311,.32,.17,.41);
  },
  duneCast() {
    tone('triangle',188,56,.29,.28);
    tone('sine',119,29,.46,.37,.057);
    noise(.76,.45,2540,.64);
  },
  budFocus() {
    tone('sine',370,620,.17,.2);
    tone('triangle',490,923,.26,.14,.21);
    noise(.4,.12,3180,.62);
  },
  tongueCast() {
    noise(.16,.39,2870,.57);
    tone('sine',162,844,.111,.31);
    tone('triangle',914,145,.26,.18,.091);
  },
  pollenPop() {
    noise(.52,.41,1640,.76);
    tone('sine',335,59,.36,.35);
    tone('sine',911,549,.48,.12,.057);
  },
  inkDraw() {
    noise(.38,.19,1470,.58);
    tone('sine',144,535,.38,.21);
    tone('sine',207,689,.32,.14,.14);
  },
  inkJet() {
    noise(.57,.47,2110,.69);
    for(const [i,hz] of [610,313,189].entries())
      tone('triangle',hz,hz*.29,.36,.24,i*.073);
  },
  reedFall() {
    tone('sine',1217,249,.22,.27);
    tone('triangle',677,72,.26,.35,.04);
    noise(.19,.39,2900,.68,.065);
  },
  reedSplit() {
    for(const [i,hz] of [740,987,1480].entries()){
      tone('sine',hz,hz*.53,.27,.19,i*.041);
      noise(.14,.22,3140,.59,i*.041);
    }
  },
  gillVent() {
    for(const delay of [0,.051]){
      noise(.32,.43,2310,.67,delay);
      tone('triangle',441,76,.26,.37,delay);
    }
  },
  forgeBreath() {
    noise(.45,.61,824,.83);
    tone('sine',131,41,.38,.69);
    tone('triangle',277,63,.31,.29,.03);
    tone('sine',94,32,.24,.47,.08);
  },
  leafRip() {
    noise(.26,.45,3650,.61);
    tone('triangle',981,173,.083,.28);
    tone('triangle',733,94,.11,.27,.047);
    tone('sine',122,36,.39,.72,.037);
  },
  leafRustle() {
    for(let i=0;i<4;i++) {
      noise(.14,.22,1640+310*i,.58,i*.11);
      tone('sine',102-i*6,42,.17,.32,i*.11);
    }
  },
  clawSnap() {
    noise(.078,.62,6210,.4);
    tone('square',1493,184,.075,.28);
    tone('sine',321,44,.29,.87);
    tone('triangle',844,262,.17,.13,.039);
    tone('sine',106,35,.54,.31,.062);
  },
  bubbleShear() {
    noise(.51,.48,1740,.86);
    tone('sine',67,518,.18,.35);tone('sine',420,58,.37,.31,.081);
  },
  shelfCrack() {
    tone('sine',217,37,.48,.67);
    for(let i=0;i<3;i++)tone('triangle',1491+i*382,710+i*188,.24,.14,.03*i);
    noise(.31,.41,3300,.65);
  },
  iceRow() {
    tone('triangle',317,67,.51,.28);tone('sine',873,291,.63,.15,.091);
    noise(.68,.34,1450,.84);
  },
  duneScratch() {
    for(let i=0;i<4;i++)tone('triangle',990-i*111,175,.17,.12,.026*i);
    noise(.33,.39,2200,.67);
  },
  duneHeel() {
    tone('sine',182,35,.53,.6);tone('triangle',394,62,.26,.22,.04);
    noise(.47,.48,390,.79);
  },
  harpCall() {
    [293.66,440,587.33].forEach((f,i)=>tone('triangle',f*1.016,f,.46,.19,i*.045));
    tone('sine',146.83,73.42,.31,.28);
  },
  harpReply() {
    [880,659.25].forEach((f,i)=>tone('triangle',f*1.01,f,.56,.21,i*.065));
    tone('sine',220,110,.32,.26);
  },
  swing() { noise(.16, .25, 1400, .8); },
  swingH() { noise(.3, .35, 700, .7); },
  hit() { noise(.1, .5, 2400, 1.5); tone('square', 220, 80, .09, .18); },
  hitBig() { noise(.22, .7, 1200, 1); tone('sawtooth', 160, 40, .25, .3); },
  weak() { tone('triangle', 880, 1320, .08, .18, .02); },
  shot() { noise(.08, .25, 3200, 2); tone('triangle', 700, 300, .1, .12); },
  // Lance shell: a sharp crack over a low thump and a short rumble.
  plateGong() {
    // Hard mallet transient, short steel ring and a lower resonating plate.
    noise(.036,.36,3600,1.1);
    tone('sine',185,82,.19,.42);
    for(const [hz,vol,life] of [[648,.36,.46],[1017,.23,.35],[1839,.16,.26],[3162,.09,.14]])
      tone('sine',hz*1.012,hz,life,vol,.004);
  },
  hideThud() { noise(.11,.32,450,.58); tone('sine',181,85,.14,.33); },
  cannon() { noise(.05, .5, 3800, 1.2); tone('sine', 140, 38, .42, .7); noise(.34, .45, 520, .6, .02, 'lowpass'); },
  roll() { noise(.2, .18, 500, .6); },
  hurt() { tone('sawtooth', 300, 90, .25, .3); noise(.15, .4, 600, .8); },
  roar() { tone('sawtooth', 110, 55, 1.2, .5); tone('sawtooth', 163, 70, 1.1, .3, .04); noise(1.2, .4, 320, .5); },
  stomp() { tone('sine', 90, 30, .4, .7); noise(.3, .4, 200, .5); },
  fire() { noise(.4, .35, 500, .4, 0, 'lowpass'); },
  ice() { tone('triangle', 1600, 500, .2, .2); noise(.1, .2, 4000, 2); },
  break() { noise(.3, .6, 900, .6); tone('square', 520, 780, .12, .2, .05); tone('square', 780, 1040, .18, .2, .16); },
  potion() { tone('sine', 500, 900, .25, .2); tone('sine', 700, 1200, .25, .15, .15); },
  charge() { tone('triangle', 500, 1000, .1, .14); },
  faint() { tone('sawtooth', 300, 60, .9, .3); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .32, .25, i * .14)); },
  fail() { [392, 330, 262].forEach((f, i) => tone('triangle', f, f * .97, .4, .25, i * .22)); },
  ui() { tone('triangle', 660, 880, .06, .12); },
  // Weather: a distant rolling thunder after a lightning flash.
  thunder() { noise(2.6, .5, 140, .5, 0, 'lowpass'); noise(.6, .3, 420, .7, .05); tone('sine', 55, 28, 1.8, .35, .05); },
  // Hunt challenges: a short rising chime per new goal, a fuller one for the medal.
  goal() { [784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, .22, .18, i * .08)); },
  medal() { [523, 784, 1047, 1568].forEach((f, i) => tone('triangle', f, f, .45, .2, i * .1)); tone('sine', 2093, 2093, .6, .08, .42); },
  // Hub shell: a soft hover tick, the title "start" chord and the fade whoosh.
  tick() { tone('sine', 1500, 1200, .035, .045); },
  start() { tone('sine', 110, 55, .6, .35); noise(.5, .25, 900, .6); [392, 523, 784].forEach((f, i) => tone('triangle', f, f, .45, .12, .05 + i * .07)); },
  whoosh() { noise(.32, .3, 700, .5); tone('sine', 180, 70, .3, .18); },
  // Perfect dodge: an airy whoosh under a bright glassy ping. Counter: a low
  // thump with a rising steel ring.
  just() { noise(.22, .3, 2600, .7); tone('sine', 1760, 2640, .16, .16); tone('triangle', 2640, 3520, .28, .1, .06); },
  counter() { tone('sine', 120, 60, .25, .45); noise(.16, .45, 1600, 1); tone('square', 660, 1320, .14, .14, .04); tone('triangle', 990, 1980, .22, .12, .09); },
  forge() { tone('square', 900, 400, .07, .25); noise(.12, .4, 3000, 3); tone('triangle', 1320, 1320, .35, .15, .1); },
  // Enhancement show (forge-show.js). anvil: a hammer blow, body thump under bell-like partials that
  // ring on. plusTick: the held breath, a heartbeat with a thin shimmer. plusWin / plusMax: the
  // outcome over the last blow. plusFail: a dull crack, a sinking tone and the hiss of the heat dying.
  anvil() {
    noise(.05, .55, 3600, .9); tone('sine', 150, 62, .2, .5);
    for (const [f, d, v] of [[1046, .95, .15], [1571, .7, .11], [2822, .55, .085], [4310, .32, .05]]) tone(f < 1100 ? 'triangle' : 'sine', f, f * .996, d, v);
  },
  plusTick() { tone('sine', 78, 44, .24, .55); tone('sine', 1244, 1318, .16, .035, .02); },
  plusWin() {
    noise(.7, .3, 5200, .5, .02); tone('sine', 98, 49, .8, .42);
    [523, 659, 784, 1047].forEach((f, i) => { tone('triangle', f, f, .5 + i * .14, .2, .06 + i * .075); tone('sine', f * 2, f * 2, .4, .05, .06 + i * .075); });
    [1568, 2093, 2637].forEach((f, i) => tone('sine', f, f, .8, .055, .42 + i * .09));
  },
  plusMax() {
    noise(1.3, .36, 4600, .4, .02); tone('sine', 82, 36, 1.3, .5); tone('sawtooth', 131, 131, 1.1, .07, .05);
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, .7, .19, .05 + i * .08));
    [523, 784, 1047, 1319, 1568].forEach((f) => tone('triangle', f, f, 1.7, .1, .62));
    [2093, 2637, 3136, 4186].forEach((f, i) => tone('sine', f, f, 1.1, .05, .75 + i * .11));
  },
  plusFail() {
    noise(.16, .6, 420, .7); tone('square', 190, 62, .16, .2); tone('sine', 92, 40, .5, .5);
    tone('triangle', 311, 294, .4, .17, .16); tone('triangle', 233, 147, .85, .17, .44);
    noise(1.5, .16, 3400, .5, .1);
  },
};
function synth(name, options = {}) {
  if (!ctx || muted || audioHidden || !sfxOn || !S[name]) return;
  pitch = options.pitch ?? 1; gain = options.volume ?? 1;
  try { S[name](); } catch (_) { /* ignore */ } finally { pitch = gain = 1; }
}

const masterDefault = .5;
let masterVolume = masterDefault;
export function setVolume(v) { masterVolume = Math.max(0, Math.min(1, Number(v) || 0)); if (master) master.gain.value = sfxGain(); }
export const GS_SAMPLES = Object.freeze(Object.fromEntries([
  'gs_swing_light','gs_swing_b','gs_swing_spin','gs_hit','gs_hit_part','gs_hit_weak',
  'gs_charge_1','gs_charge_2','gs_charge_3','gs_charge_loop','gs_charge_release',
  'gs_slam','gs_guard_block','gs_guard_break','gs_roll',
].map(name => [name, [1,2].map(i => new URL('../assets/audio/'+name+'-'+i+'.ogg?v=20261115sx', import.meta.url).href)])));
const fallback = {gs_swing_light:'swingH',gs_swing_b:'swingH',gs_swing_spin:'swingH',gs_hit:'hit',gs_hit_part:'break',gs_hit_weak:'weak',gs_charge_1:'charge',gs_charge_2:'charge',gs_charge_3:'charge',gs_charge_loop:'charge',gs_charge_release:'swingH',gs_slam:'hitBig',gs_guard_block:'forge',gs_guard_break:'break',gs_roll:'roll'};
// Independent approved recordings only. GS manifest/URL generation is unchanged.
export const ORIGINAL_WEAPON_SAMPLES = Object.freeze(Object.fromEntries(Object.entries({
  db_swing:[3,4,5], db_hit:[1], db_clink:[1,2,3],
  bow_release:[1], bow_flight:[3], bow_hit:[1],
}).map(([name,ids])=>[name,Object.freeze(ids.map(i=>new URL('../assets/audio/weapons/'+name+'-'+i+'.ogg?v=20261115s19',import.meta.url).href))])));
// Keep the archived R19 manifest for asset verification. Only the selected set loads.
const bank=(folder,files)=>Object.freeze(Object.fromEntries(Object.entries(files).map(([name,ids])=>
  [name,Object.freeze(ids.map(id=>new URL('../assets/audio/'+folder+'/'+id+'.ogg?v='+(folder==='agile'?'20261231impact':'20261230b'),import.meta.url).href))])));
// Original dual-blade takes; normalized GS edits and two longer katana cuts.
const cuts = name => Object.freeze([1,2].map(i=>new URL('../assets/audio/cuts/'+name+i+'.ogg?v=20270101cuts1',import.meta.url).href));
export const WEAPON_SAMPLES=Object.freeze({
  ...bank('agile',{
    db_hit:['db_hit'],
    kt_hit:['kt_hit'],
    bow_release:['bow_release'],bow_flight:['bow_flight'],bow_hit:['bow_hit'],
  }),
  db_swing:ORIGINAL_WEAPON_SAMPLES.db_swing, kt_swing:cuts('katana'),
  db_clink:ORIGINAL_WEAPON_SAMPLES.db_clink,
});
export const SKILL_SAMPLES=bank('elements',Object.fromEntries([
  'meteor_cast','meteor_impact','lightning_cast','lightning_impact','ice_cast',
  'ice_break','fire_cast','poison_cast','crystal_cast','crystal_impact',
].map(id=>['skill_'+id,[id]])));
export const ACTION_SAMPLES = Object.freeze({
 action_charge_1: [new URL('../assets/audio/charge/stage-1.ogg?v=20261215pa1',import.meta.url).href],
 action_charge_2: [new URL('../assets/audio/charge/stage-2.ogg?v=20261215pa1',import.meta.url).href],
 action_charge_3: [new URL('../assets/audio/charge/full-1.ogg?v=20261215pa1',import.meta.url).href],
 action_roll: [new URL('../assets/audio/movement/evade-1.ogg?v=20261215pa1',import.meta.url).href,new URL('../assets/audio/movement/roll-1.ogg?v=20261215pa1',import.meta.url).href],
 action_just: [new URL('../assets/audio/movement/perfect-dodge-1.ogg?v=20261215pa1',import.meta.url).href],
});
export const PET_SAMPLES = Object.freeze(Object.fromEntries([['reaper','수정낫'],['lantern','근원등불'],['pangolin','번개비늘']].map(([id,ko])=>['pet_'+id,Object.freeze([1,2].map(i=>new URL('../assets/audio/pets/'+ko+'/call-'+i+'.ogg?v=20261215pa1',import.meta.url).href))])));
// Sound one-shots (2026-12-30). The standalone lab retains the original bank.
const steelUrl = file => new URL('../assets/audio/steel/'+file+'.ogg?v=20261231impact',import.meta.url).href;
const steel = {blade_light:cuts('light'),blade_b:cuts('b'),blade_spin:cuts('spin'),blade_hit:[steelUrl('bite')],blade_weak:[steelUrl('clash')]};
const shellUrl = steelUrl('shell');
const shellCues = {crab:'bcChitin',scorp:'scShell',reaper:'bladeSnap',scarab:'csClaw'};
Object.assign(fallback,{blade_light:'swingH',blade_b:'swingH',blade_spin:'swingH',blade_hit:'hit',blade_weak:'weak'});
async function preloadBlade(){
  if (!ctx) return;
  for (const pool of Object.values(steel)) for (const url of pool) await request(url);
}
// One-shots selected per weapon. No request on module evaluation.
const heavy = Object.fromEntries(Object.entries({
  hm_air:'sweep', hm_hit:'pound', hm_crush:'crush', ln_air:'thrust', ln_hit:'pierce', ln_block:'brace',
}).map(([cue,file])=>[cue,[new URL('../assets/audio/heavy/'+file+'.ogg?v=20261231impact',import.meta.url).href]]));
Object.assign(fallback,{hm_air:'swingH',hm_hit:'hitBig',hm_crush:'hitBig',ln_air:'swing',ln_hit:'hit',ln_block:'forge'});
async function preloadHeavy(weapon){
  if(!ctx)return;
  for(const [name,[url]] of Object.entries(heavy))if(name.startsWith(weapon+'_'))await request(url);
}
// One bank per surface. Each weapon occupies five 500 ms slots:
// three dry contacts and two deeper weak-point hits. No extra voice per hit.
const impacts={}, slotBase=new Map();
const bankUrl=mat=>new URL('../assets/audio/impact/'+mat+'.ogg?v=20270101mat1',import.meta.url).href;
for(const mat of surfaces)for(const [i,w] of impactWeapons.entries()){
  const k=mat+'_'+w;
  impacts[k]=[bankUrl(mat)];slotBase.set(k,5*i);fallback[k]='hideThud';
}
function impactOffset(name,weak){
  const key=name+(weak?':weak':':normal'),n=weak?2:3;
  let v=Math.floor(Math.random()*n);
  if(v===last.get(key))v=(v+1)%n;
  last.set(key,v);
  return (slotBase.get(name)+(weak?3:0)+v)*.5;
}
const samples = {...impacts,...heavy,...steel,...GS_SAMPLES,...WEAPON_SAMPLES,...SKILL_SAMPLES,...ACTION_SAMPLES,...PET_SAMPLES};
Object.assign(fallback,{action_charge_1:'charge',action_charge_2:'charge',action_charge_3:'charge',action_roll:'roll',action_just:'just'});
export async function preloadActions() { if (!ctx) return; for (const pool of Object.values(ACTION_SAMPLES)) for (const url of pool) await request(url); }
export async function preloadPet(kind) { if (!ctx) return; for (const url of PET_SAMPLES['pet_'+kind] || []) await request(url); }

Object.assign(fallback,{skill_meteor_cast:'fire',skill_meteor_impact:'stomp',skill_lightning_cast:'ice',skill_lightning_impact:'thunder',skill_ice_cast:'ice',skill_ice_break:'break',skill_poison_cast:'ice',skill_crystal_cast:'forge',skill_crystal_impact:'break',skill_fire_cast:'fire'});
export async function preloadSkills() { if (!ctx) return; for (const pool of Object.values(SKILL_SAMPLES)) for (const url of pool) await request(url); }
Object.assign(fallback,{kt_swing:'swingH',kt_hit:'hitBig',db_swing:'swing',db_hit:'hit',db_clink:'forge',bow_release:'shot',bow_flight:'swing',bow_hit:'hit'});
const cache = new Map(), last = new Map(), voices = new Set(), loops = new Map();
export function loadSample(url) {
  if (!ctx) return Promise.resolve(null);
  if (!cache.has(url)) cache.set(url, (async () => {
    try { const r = await fetch(url, {priority:'low'}); if (!r.ok) throw Error('audio '+r.status); return await ctx.decodeAudioData(await r.arrayBuffer()); }
    catch { return null; } // Cache failure: no retry storm, no unhandled rejection.
  })());
  return cache.get(url);
}
const ready = new Map();
function request(url) { return loadSample(url).then(b => { if (b) ready.set(url,b); return b; }); }
// Explicit user GS selection/start only. Serial low-priority fetching avoids bursts.
export async function preloadGS(lab=true) {
  if(!ctx)return;
  for(const [name,pool] of Object.entries(GS_SAMPLES)){
    if(!lab && name.startsWith('gs_swing_'))continue;
    for(const url of pool)await request(url);
  }
}
// Selection/start only, never module evaluation or ordinary boot.
// Untriggered DB clinks remain available, not speculatively preloaded.
export async function preloadWeapon(weapon) {
  if(weapon==='gs')return Promise.all([preloadBlade(),preloadGS(false)]);
  if(weapon==='hm'||weapon==='ln')return Promise.all([preloadHeavy(weapon),preloadGS(false)]);
  if(!ctx || !['db','kt','bow'].includes(weapon))return;
  for(const [name,pool] of Object.entries(WEAPON_SAMPLES))
    if(name.startsWith(weapon+'_')&&name!=='db_clink')for(const url of pool)await request(url);
}
function choose(name, options) {
  const pool=samples[name]; let i=Number.isInteger(options.variant)?Math.max(0,Math.min(pool.length-1,options.variant)):Math.floor(Math.random()*pool.length);
  if (!Number.isInteger(options.variant) && i===last.get(name)) i=(i+1)%pool.length;
  last.set(name,i);return pool[i];
}
function admit() { // Shared four-voice cap includes unloaded/failed synthetic GS cues.
  for (const v of voices) if (v.until<=ctx.currentTime) { v.stop(); voices.delete(v); }
  if (voices.size>=4) { const v=[...voices].find(v=>!v.loop); if (!v) return false; v.stop(); voices.delete(v); }
  return true;
}
export function stopSfx(key) { const v=loops.get(key); if(v){v.stop();voices.delete(v);loops.delete(key);} }
export function stopAllGS() { for(const v of voices)v.stop();voices.clear();loops.clear(); }
function playSample(name,url,options) {
  const b=ready.get(url); if(!b)return false;
  const source=ctx.createBufferSource(), g=ctx.createGain();source.buffer=b;
  source.playbackRate.value=(options.pitch??1)*(1+(Math.random()*2-1)*.04);
  source.loop=!!options.loop;g.gain.value=(options.volume??1)*.71*(.96+Math.random()*.08)*(source.loop?.12:1);
  source.connect(g);g.connect(master);
  const slice=slotBase.has(name);
  const v={g,loop:source.loop,until:source.loop?Infinity:ctx.currentTime+(slice ? .45 : b.duration)/source.playbackRate.value,
    stop(){try{source.stop();}catch{} source.disconnect();g.disconnect();}};
  voices.add(v);if(options.key)loops.set(options.key,v);
  source.onended=()=>{voices.delete(v);if(options.key&&loops.get(options.key)===v)loops.delete(options.key);source.disconnect();g.disconnect();};
  if(slice)source.start(0,impactOffset(name,options.weak),.45);
  else source.start();
  return true;
}
export function sfx(name, options = {}) {
  // Replace the old cue, never layer it. Original GS files stay for the standalone lab.
  if (/^gs_charge_[123]$/.test(name)) name = 'action_charge_'+name.at(-1);
  else if (name === 'charge') name = 'action_charge_'+Math.max(1,Math.min(3,Math.floor(options.stage || 1)));
  else if (name === 'roll' || name === 'gs_roll') name = 'action_roll';
  else if (name === 'just') name = 'action_just';
  if (options.blade && name.startsWith('gs_swing_')) name='blade_'+name.slice('gs_swing_'.length);
  if (!samples[name]) { synth(name,options); return 'synth'; }
  if (!ctx || muted || audioHidden || !sfxOn || (options.volume??1)<=0 || ((impacts[name]||SKILL_SAMPLES[name]||heavy[name]||steel[name]||WEAPON_SAMPLES[name]||ACTION_SAMPLES[name]||PET_SAMPLES[name])&&masterVolume<=0)) return 'inactive';
  if(options.loop && options.key && loops.has(options.key)){loops.get(options.key).g.gain.value=(options.volume??1)*.71*.12;return 'looping';}
  if (!admit())return 'limited';
  const url=choose(name,options);void request(url);
  if(playSample(name,url,options))return 'sample';
  const nodes=[];capture=nodes;
  synth(fallback[name],{...options,pitch:(options.pitch??1)*(1+(Math.random()*2-1)*.04),volume:(options.volume??1)*.71*(options.loop?.12:1)});
  capture=null;
  const v={loop:false,until:ctx.currentTime+(options.loop?.2:1.05),stop(){for(const n of nodes){try{n.stop();}catch{} n.disconnect();}}};voices.add(v);
  // A bounded synthesized pulse until loaded; caller refreshes only while charging.
  return 'fallback';
}

// Korean names are the ones used for audio file and folder names.
export const MON_KO = Object.freeze({ snail: '일식달팽이', boxer: '빙권캥거루', medusa: '유리해파리', bramble: '가시엄니', legacy_frost: '서리갈기', legacy_ember: '잿불뿔', reaper: '수정낫', weaver: '독그물', gale: '폭풍날개',
  boar: '모우', frost: '뮤턴트', ember: '펌킨헐크', warrok: '워록', wyrm: '모래굴뱀', crab: '성채게', lantern: '근원등불',
  toad: '수렁두꺼비', pangolin: '번개비늘', mammoth: '서리상아', hydra: '삼두 용암뱀', golem: '수정 거상', moth: '월식나방', stag: '이끼뿔 사슴', crane: '홍련학', rhino: '자철코뿔소', glider: '극광날다람쥐', basin: '연못등하마', frill: '잿깃도마뱀', eel: '등롱장어', yak: '구름들소', darter: '비단왕잠자리', looper: '서리자벌레', pelican: '노을사다새', lacquer: '옻칠사슴벌레', dancer: '꽃물결민숭이', camel: '모래시계낙타', chameleon: '꽃눈카멜레온', sepia: '묵필갑오징어', quill: '풍금호저', newt: '풀무도롱뇽', weevil: '단풍거위벌레', shrimp: '뇌관새우', penguin: '쇄빙황제', fennec: '신루여우', loom: '파현해마', slag: '화로검룡', veil: '삼광카멜레온', mole: '별코굴착수', goby: '물돛망둑', eater: '호박핥개', owl: '눈처마부엉이', cobra: '사금코브라', shark: '잿귀상어', mandrill: '북채원', caiman: '뇌전악어', sickle: '설겸룡', scarab: '화포 풍뎅이', chord: '종유익', walrus: '암초수염', lotus: '늪아귀꽃', ram: '벼랑산군', opal: '나선패', jade: '비취공작', forge: '쇳불멧돼지', rime: '설흔표', orchid: '홍련사마귀', bell: '종울토', ray: '유리너울', atlas: '해루귀', scorp: '모래꼬리 전갈' });

// ---------- monster voices (user-made recordings, 2026-12-15) ----------
// Folder names are the Korean monster names the files were delivered under; a monster
// without a folder (or a kind without a file) keeps its synthesized sound.
export const MONSTER_SAMPLES = Object.freeze(Object.fromEntries(Object.entries({
  ember: { roar: [1] }, reaper: { roar: [1] }, crab: { roar: [1] }, lantern: { roar: [1] }, mammoth: { roar: [1] },
  wyrm: { roar: [1, 2] }, toad: { roar: [1] }, pangolin: { roar: [1] }, hydra: { roar: [1] },
}).map(([mon, kinds]) => [mon, Object.freeze(Object.fromEntries(Object.entries(kinds).map(([kind, ids]) =>
  [kind, Object.freeze(ids.map(i => new URL('../assets/audio/monsters/' + MON_KO[mon] + '/' + kind + '-' + i + '.ogg?v=20261215m1', import.meta.url).href))]))) ])));
const monVoices = new Set();
// Hunt start / quest pick only. Serial low-priority fetches, like the weapon packs.
export async function preloadMonster(mon) {
  if (!ctx) return;
  await Promise.all(banksFor(mon).map(mat=>request(bankUrl(mat))));
  if (Object.hasOwn(shellCues,mon)) await request(shellUrl);
  if (!MONSTER_SAMPLES[mon]) return;
  for (const pool of Object.values(MONSTER_SAMPLES[mon])) for (const url of pool) await request(url);
}
// 'sample' when a recording played; otherwise the caller plays the synthesized sound.
export function monsterSfx(mon, kind, options = {}) {
  const pool = MONSTER_SAMPLES[mon]?.[kind]; if (!pool) return 'none';
  if (!ctx || muted || audioHidden || !sfxOn || masterVolume <= 0 || (options.volume ?? 1) <= 0) return 'inactive';
  const key = mon + ':' + kind; let i = Math.floor(Math.random() * pool.length);
  if (pool.length > 1 && i === last.get(key)) i = (i + 1) % pool.length;
  const url = pool[i], b = ready.get(url); void request(url);
  if (!b) return 'none';
  last.set(key, i);
  return playMonsterBuffer(b,options);
}
function playMonsterBuffer(b, options, delay=0) {
  if (monVoices.size >= 2) { const v = monVoices.values().next().value; v.stop(); monVoices.delete(v); }
  const source = ctx.createBufferSource(), g = ctx.createGain(); source.buffer = b;
  source.playbackRate.value = (options.pitch ?? 1) * (1 + (Math.random() * 2 - 1) * .03);
  g.gain.value = (options.volume ?? 1) * .85; source.connect(g); g.connect(master);
  const v = { stop() { try { source.stop(); } catch {} source.disconnect(); g.disconnect(); } };
  monVoices.add(v); source.onended = () => { monVoices.delete(v); source.disconnect(); g.disconnect(); };
  source.start(ctx.currentTime+delay); return 'sample';
}
export function stopHydraJets() {
  for(const voice of monVoices)if(voice.magma){voice.stop();monVoices.delete(voice)}
}
export function stopTuskWind() {
  for(const voice of monVoices)if(voice.snow){voice.stop();monVoices.delete(voice)}
}
export function stopLanternRay() {
  for(const voice of monVoices)if(voice.ray){voice.stop();monVoices.delete(voice)}
}
export function stopMonsterSfx() { for (const v of monVoices) v.stop(); monVoices.clear(); }

// ---------- hunt music ----------
// Tracks come from assets/audio/bgm/manifest.json (tools/audio/bgm_manifest.py writes it from the
// files in that folder; rules in assets/audio/README.md). Long tracks preserve the intro and
// crossfade between measured near-start / near-end points; similarity is not a listening verdict.
// a = loop start, b = loop end (s), lead = where the very first play starts, gain evens loudness.
const BGM_DIR = new URL('../assets/audio/bgm/', import.meta.url).href, BGM_STAMP = '?v=20261215m3';
export const BGM = {};
let manifest = null;
export function loadBgmManifest(fetcher = (u) => fetch(u, { priority: 'low' })) {
  return manifest ||= (async () => {
    try {
      const r = await fetcher(BGM_DIR + 'manifest.json' + BGM_STAMP); if (!r.ok) throw Error('bgm manifest ' + r.status);
      const j = await r.json();
      for (const t of j.tracks || []) {
        const id = t.file.replace(/\.ogg$/, '');
        if (!/^(hub|hunt|rage)(?:-|$)/.test(id) || !['hub','hunt','rage'].includes(t.kind) || !Number.isFinite(+t.a) || !Number.isFinite(+t.b) || !(t.b > t.a + 1)) continue;
        BGM[id] = Object.freeze({ url: BGM_DIR + t.file + BGM_STAMP, kind: t.kind, mon: t.mon || null, a: +t.a, b: +t.b, lead: +t.lead || 0, gain: +t.gain || 1 });
      }
    } catch { /* no music this session; effects are unaffected */ }
    return BGM;
  })();
}
// One pick per hunt: the monster's own track if it has one, otherwise the next shared
// track in turn (never the one the last hunt played). Same for the rage track.
const BGM_LAST = 'beasthunt_bgm_last';
export function pickBgm(mon, storage = globalThis.localStorage) {
  let last = {}; try { last = JSON.parse(storage?.getItem(BGM_LAST) || '{}') || {}; } catch {}
  const choose = (kind) => {
    const ids = Object.keys(BGM).filter(id => BGM[id].kind === kind);
    const own = ids.filter(id => BGM[id].mon === mon); if (own.length) return own[Math.floor(Math.random() * own.length)];
    const pool = ids.filter(id => !BGM[id].mon).sort(); if (!pool.length) return null;
    const i = pool.indexOf(last[kind]); const id = pool[(i + 1) % pool.length];
    last[kind] = id; return id;
  };
  const pick = { hunt: choose('hunt'), rage: choose('rage') };
  pick.rage ||= pick.hunt;
  try { storage?.setItem(BGM_LAST, JSON.stringify(last)); } catch {}
  return pick;
}
export async function bgmFor(mon) { await loadBgmManifest(); return pickBgm(mon); }
const XF = .6, SWITCH = 1.5, LEAD = 3;
let bgmWant = null, bgmName = null;
const bgmVoices = new Set();
const bgmActive = () => !!ctx && !muted && !audioHidden && musicOn && musicVolume > 0;
function bgmVoice(name, at, offset, fadeIn) {
  const t = BGM[name], b = ready.get(t.url); if (!b) return null;
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; g.gain.value = 0; src.connect(g); g.connect(music);
  g.gain.setValueAtTime(fadeIn ? 0 : t.gain, at); if (fadeIn) g.gain.linearRampToValueAtTime(t.gain, at + fadeIn);
  src.start(at, offset);
  const end = at + (t.b - offset); // this copy hands over to the next one here
  const v = { name, src, g, timer: 0, stop(when = ctx.currentTime) { clearTimeout(v.timer); try { src.stop(when); } catch {} } };
  src.onended = () => { bgmVoices.delete(v); clearTimeout(v.timer); src.disconnect(); g.disconnect();
    if (bgmWant !== name && ![...bgmVoices].some(other => other.name === name)) { ready.delete(t.url); cache.delete(t.url); }
  };
  g.gain.setValueAtTime(t.gain, end); g.gain.linearRampToValueAtTime(0, end + XF); src.stop(end + XF + .05);
  // Queue the follow-up a few seconds early; a late timer (background tab) starts it at once.
  v.timer = setTimeout(() => {
    if (!bgmVoices.has(v) || bgmName !== name) return;
    const now = ctx.currentTime;
    bgmVoice(name, Math.max(end, now + .02), t.a, XF);
  }, Math.max(0, (end - ctx.currentTime - LEAD) * 1000));
  bgmVoices.add(v); return v;
}
function fadeAllBgm(dur) {
  const now = ctx.currentTime;
  for (const v of bgmVoices) {
    clearTimeout(v.timer); const value = v.g.gain.value;
    v.g.gain.cancelScheduledValues(now); v.g.gain.setValueAtTime(value, now); v.g.gain.linearRampToValueAtTime(0, now + dur);
    try { v.src.stop(now + dur + .05); } catch {}
  }
}
function syncBgm() {
  if (!ctx) return;
  const want = bgmActive() ? bgmWant : null;
  if (want === bgmName) return;
  const from = bgmName;
  if (!want) { fadeAllBgm(muted || !musicOn ? .15 : 1.2); bgmName = null; return; }
  const t = BGM[want];
  if (!ready.get(t.url)) { void request(t.url).then(b => { if (b) syncBgm(); }); return; } // keep the old track until the new one is in
  fadeAllBgm(from ? SWITCH : .15); bgmName = want;
  // A fresh hunt plays the intro; a switch (hunt <-> rage) drops in at the loop start.
  bgmVoice(want, ctx.currentTime + .03, from ? (t.kind === 'rage' ? t.lead : t.a) : t.lead, from ? SWITCH : .4);
}
// Call freely (every frame): null stops, a BGM key plays/crossfades. Loads lazily on first want.
export function setBgm(name) {
  name = BGM[name] ? name : null;
  if (name === bgmWant) return;
  bgmWant = name; syncBgm();
}
export async function preloadBgm(names) { if (!ctx || !musicOn || musicVolume <= 0) return; for (const n of names) if (BGM[n]) await request(BGM[n].url); }
// Pause menu: music steps back without stopping.
export function setBgmDuck(on) { if (duck) { const now = ctx.currentTime; duck.gain.cancelScheduledValues(now); duck.gain.setTargetAtTime(on ? .35 : 1, now, .12); } }
let hubWant = false;
export async function setHubBgm(on) {
  on = !!on; if (on === hubWant) return; hubWant = on;
  if (!on) { if (bgmWant === 'hub') setBgm(null); return; }
  if (!ctx) { hubWant = false; return; }
  await loadBgmManifest(); if (hubWant) setBgm('hub');
}
export function setAudioHidden(on) { audioHidden = !!on; if (audioHidden) { stopAllGS(); stopMonsterSfx(); } syncBgm(); }
export const bgmDebug = () => ({ want: bgmWant, playing: bgmName, voices: bgmVoices.size, musicOn, musicVolume, muted });

// Re-edit the existing mammoth and golem banks: short paw scuffs
// before the pick rings, and a heavy dry stop on closing the rift.
// [tusk clip, quartz clip, delay ms, tusk share, gain]
const moleMix={
  roar:['roar','gcReverse',238,.74,.41],land:['ftCrush','land',72,.62,.54],
  step:['step','gcCatch',26,.79,.16],breath:['ftInhale','breath',117,.69,.18],
  flinch:['flinch','gcRecall',63,.67,.27],
  stNip:['ftGore','gcHook',85,.67,.32],stClaw:['ftScythe','gcKnuckle',57,.36,.31],
  stBell:['ftIcicle','gcSpine',83,.48,.32],stHeave:['ftThrow','gcSlam',124,.76,.34],
  stDrill:['ftPlant','gcDraw',86,.47,.29],stSplit:['ftGreave','gcCrush',71,.64,.33],
  stEcho:['ftSeam','gcReverse',95,.52,.3],stRift:['ftSeam','gcBar',21,.46,.26],
  stLock:['ftCrush','gcCatch',54,.8,.32],stStone:['ftBurst','land',163,.54,.36],
  stCrest:['ftIvory','gcCrown',52,.45,.3],stPick:['ftGreave','gcKnuckle',96,.61,.32],
  stWeight:['ftIcicle','gcFree',136,.38,.31]
};
const moleGain=Object.fromEntries(Object.entries(moleMix).map(([k,v])=>[k,v[4]]));
function molePCM(key){
  const [paw,ore,ms,share]=moleMix[key],offset=24*ms;
  const a=tuskPCM(paw),b=quartzPCM(ore);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Keep generated cues only for the current species; share the monster voice stop path.
// Maw: the buried heart answers the first throat pulse. The cleaver
// rings in two inharmonic modes, while a broken haft has no metal tail.
// [seconds, fundamental, ring, air, gain]
const mawTone={
  roar:[1.34,73,426,.30,.43],land:[.63,51,97,.37,.52],
  step:[.19,76,129,.30,.16],breath:[.39,94,242,.73,.24],flinch:[.34,127,487,.26,.28],
  mawGnaw:[.48,121,861,.46,.28],mawPlant:[.56,64,831,.35,.44],
  mawHook:[.32,145,1173,.61,.33],mawSlice:[.25,178,1623,.55,.32],
  mawSplit:[.66,57,1347,.69,.39],mawHaft:[.26,97,178,.36,.34],
  mawFang:[.31,236,1506,.52,.31],mawSteel:[.58,182,2149,.36,.33]
};
const mawGain=Object.fromEntries(Object.entries(mawTone).map(([k,v])=>[k,v[4]]));
function mawPCM(key){
  const [length,hz,harm,air]=mawTone[key],out=new Float32Array(Math.round(24000*length));
  const roar=key==='roar',voice=roar || key==='flinch',breath=key==='breath';
  let seed=harm,phase=0,low=0;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/length,theta=t*2*Math.PI;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low+=.22*(noise-low);
    phase+=2*Math.PI*hz*(1.35-.63*u+.07*Math.sin(31*t))/24000;
    const pulse=voice?.66+.34*Math.sin(phase*.5):1;
    const env=voice?Math.sin(Math.PI*u)**.65:breath?Math.sin(Math.PI*u):
      Math.min(1,t*350)*(1-u)**2;
    const core=breath?.06:voice?.34:.42;
    const body=core*(Math.sin(phase)+.38*Math.sin(2*phase));
    const ring=(breath?.02:.17)*(Math.sin(harm*theta)+.52*Math.sin(1.61*harm*theta));
    const grit=air*(1.6*low+.24*noise);
    const beat=roar?.54+.46*Math.cos(12*t)**2:key==='mawGnaw'?.16+.84*Math.cos(21*t)**6:1;
    out[i]=env*beat*Math.tanh((body+ring+grit)*pulse);
  }
  return out;
}
// Bastion Crab: a flooded stone resonator and two hard shell edges.
// Length, cavity tone, edge, water mix, double strike interval, level.
// Abyssal angler: descending swim-bladder resonance, small air releases
// and beating glass partials. Keep the high notes of the lure out of the wake.
// duration, bladder Hz, crystal Hz, water, pitch sweep, output gain
// Edit the existing throat and tidal banks. A soft gulp followed
// by the surf; the three return impacts get progressively lower.
// [throat clip, shore clip, offset ms, throat share, gain]
const gobyMix={
  roar:['roar','roar',127,.58,.41],land:['mtBelly','land',62,.51,.54],
  step:['step','step',22,.63,.15],breath:['mtGulp','breath',87,.42,.19],
  flinch:['flinch','taSnap',83,.55,.29],
  sgSnap:['mtClaw','taSnap',124,.39,.3],sgFin:['mtPalm','taShelf',67,.42,.31],
  sgFan:['mtKick','taWake',94,.54,.3],sgMud:['mtBelly','taStamp',53,.63,.32],
  sgSkip:['mtLeap','taBreach',128,.42,.29],sgBubble:['mtSac','taSpout',86,.59,.31],
  sgSplit:['mtPuff','taWake',173,.64,.3],
  sgFar:['mtStick','taSnap',69,.72,.25],sgMid:['mtPuff','taSnap',99,.58,.28],
  sgNear:['mtGulp','taStamp',105,.6,.32],sgStone:['land','taAnchor',164,.49,.36],
  sgBill:['mtHorn','taCoral',41,.49,.32],sgSpur:['mtClaw','taShelf',81,.63,.31],
  sgPaddle:['mtSac','taKeel',66,.58,.3]
};
const gobyGain=Object.fromEntries(Object.entries(gobyMix).map(([k,v])=>[k,v[4]]));
function gobyPCM(key){
  const [throat,shore,ms,share]=gobyMix[key],offset=24*ms;
  const a=toadPCM(throat),b=buoyPCM(shore);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Recut the wet toad attacks and the dry click of pangolin claws.
// Offset the second transient: sap stretches before snapping off the hook.
// Wet cue, dry cue, delay in ms, wet fraction, playback level.
const eaterMix={
  roar:['roar','roar',176,.58,.41],land:['mtBelly','land',46,.36,.54],
  step:['step','pgClaw',27,.54,.15],breath:['breath','breath',143,.63,.18],
  flinch:['flinch','flinch',59,.41,.28],
  aeRake:['mtClaw','pgRake',67,.32,.32],aeHook:['mtStick','pgClaw',139,.48,.31],
  aeBrush:['mtSac','pgWhip',182,.54,.31],aeDig:['mtPalm','pgPlate',112,.35,.32],
  aeRoot:['mtLeap','pgRoll',127,.34,.28],aeCast:['mtCast','pgWhip',61,.74,.3],
  aeReel:['mtGulp','pgRake',154,.63,.31],aeUnwind:['mtStick','pgRoll',82,.57,.27],
  aeZip:['mtCast','pgSpine',76,.32,.32],aeStone:['mtBelly','pgBrake',211,.3,.34],
  aeRidge:['mtHorn','pgCrest',49,.27,.3],aeClaw:['mtClaw','pgClaw',131,.42,.32],
  aeTuft:['mtSac','pgRake',216,.79,.3]
};
const eaterGain=Object.fromEntries(Object.entries(eaterMix).map(([k,v])=>[k,v[4]]));
function eaterPCM(key){
  const [sap,claw,ms,share]=eaterMix[key],offset=24*ms;
  const a=toadPCM(sap),b=pangoPCM(claw);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Frost-laden flight feathers: edit the existing crane and mammoth cuts.
// Feather, snow, offset in ms, feather share, level.
const owlMix={
  roar:['roar','roar',214,.39,.41],land:['land','ftCrush',89,.35,.54],
  step:['step','step',42,.34,.16],breath:['breath','ftInhale',98,.57,.17],
  flinch:['flinch','flinch',44,.47,.27],
  owBeak:['ecSnap','ftSeam',47,.74,.3],owSail:['ecRush','breath',160,.84,.26],
  owWing:['ecFan','ftThrow',73,.63,.31],owFan:['ecTrain','ftScythe',109,.75,.29],
  owHeel:['ecClaw','ftPlant',91,.38,.32],owFold:['ecSkim','ftInhale',131,.65,.28],
  owClap:['ecBrake','ftBurst',34,.31,.33],owSnow:['ecBloom','ftWind',74,.37,.31],
  owDrop:['ecAsh','ftIcicle',62,.28,.33],owStone:['ecStone','ftCrush',93,.37,.34],
  owTuft:['ecCrest','ftIvory',67,.67,.3],owShelf:['ecQuill','ftGreave',163,.61,.31],
  owPlume:['ecDown','ftIcicle',142,.72,.29]
};
const owlGain=Object.fromEntries(Object.entries(owlMix).map(([k,v])=>[k,v[4]]));
function owlPCM(key){
  const [feather,snow,ms,share]=owlMix[key],offset=24*ms;
  const a=reedPCM(feather),b=tuskPCM(snow);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Sand under the coil, with a short glass reflection from the gilded scales.
// Edit the existing wyrm and quartz effects: delay (ms), dry share, gain.
const cobraMix={
  roar:['roar','gcDraw',153,.73,.41],land:['land','gcSlam',138,.62,.54],
  step:['step','step',39,.82,.15],breath:['breath','gcBar',77,.76,.18],
  flinch:['flinch','gcHook',52,.66,.27],
  scFang:['dwBite','gcCatch',43,.65,.32],scGlide:['dwRush','gcFree',119,.78,.29],
  scHood:['dwSlate','gcLaunch',81,.62,.31],scRattle:['dwWhip','gcRecall',67,.57,.31],
  scSlam:['dwRise','gcKnuckle',114,.74,.35],scRise:['dwSpit','gcBar',51,.36,.28],
  scZenith:['dwEnamel','gcWall',69,.27,.29],scFade:['dwWhip','gcReverse',52,.3,.25],
  scCrown:['dwQuake','gcCrown',96,.55,.36],scSides:['dwSpit','gcFree',86,.49,.31],
  scBack:['dwBore','gcSpine',73,.57,.3],scStone:['dwEcho','gcCrush',71,.76,.36],
  scDiadem:['dwEnamel','gcCrown',92,.38,.32],scScale:['dwSlate','gcDraw',89,.63,.31],
  scBell:['dwBore','gcRecall',127,.52,.33]
};
const cobraGain=Object.fromEntries(Object.entries(cobraMix).map(([k,v])=>[k,v[4]]));
function cobraPCM(key){
  const [sand,glass,ms,share]=cobraMix[key],offset=24*ms;
  const a=wyrmPCM(sand),b=quartzPCM(glass);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Ash skid against a furnace. Reuse the dune and magma effect banks;
// put the sand first on physical hits and let the vent trail the impact.
// [dune, magma, offset ms, dune share, gain]
const sharkMix={
  roar:['roar','roar',137,.55,.41],land:['land','mhFault',86,.71,.54],
  step:['step','step',54,.78,.15],breath:['breath','mhVent',121,.62,.18],
  flinch:['flinch','flinch',75,.64,.29],
  khSaw:['dwBite','mhSnap',62,.69,.34],khSlide:['dwRush','mhDraw',131,.71,.32],
  khFin:['dwSlate','mhClaw',57,.46,.32],khFork:['dwWhip','mhFault',88,.69,.34],
  khDrop:['dwRise','mhShale',89,.61,.37],khSeam:['dwSpit','mhVent',98,.24,.32],
  khAnvil:['dwQuake','mhCore',102,.55,.38],khWalls:['dwDive','mhJet',94,.28,.32],
  khRock:['dwEcho','mhShale',91,.6,.36],khWedge:['dwSlate','mhGlass',71,.36,.34],
  khBlade:['dwEnamel','mhRattle',86,.7,.32],khTail:['dwBore','mhCoal',65,.6,.33]
};
const sharkGain=Object.fromEntries(Object.entries(sharkMix).map(([k,v])=>[k,v[4]]));
function sharkPCM(key){
  const [sand,heat,ms,share]=sharkMix[key],offset=24*ms;
  const a=wyrmPCM(sand),b=magmaPCM(heat);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Mandrill: layer existing hollow rind hits with forest calls and
// leaf rustles. The rim has a woody attack; the return is mostly air.
// [rind, forest, offset ms, rind share, gain]
const mandrillMix={
  roar:['roar','roar',186,.38,.41],land:['land','stagHoof',98,.75,.54],
  step:['step','stagPaw',39,.64,.15],breath:['breath','breath',106,.36,.19],
  flinch:['flinch','flinch',62,.38,.28],
  smBite:['gourdHook','stagJab',96,.45,.32],smRush:['step','stagHoof',115,.58,.34],
  smFist:['gourdHammer','stagPaw',74,.7,.36],smFern:['gourdSpit','stagTuft',51,.33,.29],
  smBloom:['gourdPop','stagFlower',95,.28,.31],smRim:['gourdStub','stagBark',135,.68,.38],
  smCore:['gourdPop','stagBud',77,.41,.32],smRock:['land','stagRack',61,.43,.37],
  smCrest:['gourdRind','stagRack',52,.39,.33],smCap:['gourdRind','stagBark',113,.71,.36],
  smFrond:['gourdHook','stagTuft',137,.29,.3]
};
const mandrillGain=Object.fromEntries(Object.entries(mandrillMix).map(([k,v])=>[k,v[4]]));
function mandrillPCM(key){
  const [rind,forest,ms,share]=mandrillMix[key],offset=24*ms;
  const a=gourdPCM(rind),b=stagPCM(forest);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Caiman: edit swamp impacts under the existing scale discharges.
// [wet cut, scale cut, offset ms, wet share, gain]
const caimanMix={
  roar:['roar','roar',238,.41,.43],land:['mtBelly','land',83,.53,.45],
  step:['step','step',48,.7,.16],breath:['breath','breath',92,.44,.17],
  flinch:['flinch','pgRake',68,.59,.27],
  vcSnap:['mtGulp','pgPlate',47,.49,.35],vcSlam:['mtBelly','pgBrake',107,.58,.35],
  vcRake:['mtPalm','pgRake',52,.51,.31],vcPaddle:['mtKick','pgWhip',94,.63,.33],
  vcRush:['mtLeap','pgRoll',133,.45,.32],
  vcRoot:['mtPalm','pgBolt',57,.39,.32],vcRun:['mtCast','pgArc',39,.24,.24],
  vcTip:['mtStick','pgSpark',55,.32,.23],
  vcSplit:['mtGulp','pgBolt',82,.26,.34],vcBranch:['mtCast','pgWhip',61,.3,.26],
  vcFork:['mtPuff','pgSpark',71,.27,.25],
  vcHorn:['mtHorn','pgCrest',63,.41,.33],vcClaw:['mtClaw','pgArc',83,.52,.31],
  vcSail:['mtSac','pgSpine',106,.6,.32],vcRock:['land','pgPlate',123,.38,.36]
};
const caimanGain=Object.fromEntries(Object.entries(caimanMix).map(([k,v])=>[k,v[4]]));
function caimanPCM(key){
  const [wet,scale,ms,share]=caimanMix[key],offset=24*ms;
  const a=toadPCM(wet),b=pangoPCM(scale);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Edit the existing crab shell and hydra furnace effects together.
// [shell cut, furnace cut, offset ms, shell share, level]
const scarabMix={
  roar:['roar','roar',182,.62,.41],land:['land','mhShale',99,.71,.5],
  step:['step','step',54,.77,.15],breath:['breath','mhVent',102,.41,.16],
  flinch:['flinch','mhRattle',48,.65,.28],
  csGore:['bcSnap','mhCore',46,.63,.32],csRake:['bcSlash','mhClaw',73,.72,.31],
  csDig:['bcSlam','mhShale',112,.72,.33],csLift:['bcLaunch','mhReturn',57,.39,.33],
  csRam:['bcRun','mhFault',112,.71,.32],csStump:['bcBrake','mhShale',72,.53,.3],
  csPrime:['bcPrime','mhDraw',137,.57,.22],csFire:['bcSalvo','mhJet',69,.39,.36],
  csBurst:['bcChitin','mhCore',37,.32,.24],
  csHorn:['bcLens','mhGlass',75,.27,.31],csClaw:['bcChitin','mhRattle',88,.78,.31],
  csBarrel:['bcLock','mhCoal',119,.4,.34],csRock:['bcStone','mhFault',129,.51,.34]
};
const scarabGain=Object.fromEntries(Object.entries(scarabMix).map(([k,v])=>[k,v[4]]));
function scarabPCM(key){
  const [shell,heat,ms,share]=scarabMix[key],offset=24*ms;
  const a=crabPCM(shell),b=magmaPCM(heat);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Sickle Drake edits: existing crane quills over snow and ice effects.
// [crane cut, lynx cut, ice offset ms, plumage share, level]
const sickleMix={
  roar:['roar','rlChirp',296,.75,.41],land:['land','rlRock',68,.43,.54],
  step:['step','step',32,.29,.16],breath:['breath','breath',82,.62,.17],
  flinch:['flinch','rlSpur',59,.73,.28],
  sdFang:['ecSnap','rlBite',38,.48,.33],sdHook:['ecFan','rlClaw',73,.61,.3],
  sdPlume:['ecTrain','rlBrush',97,.75,.31],sdSkate:['ecRush','rlPounce',38,.64,.32],
  sdScore:['ecPierce','rlIce',54,.38,.33],sdSplit:['ecSkim','rlShatter',76,.33,.34],
  sdHeel:['ecBrake','rlRock',59,.47,.31],
  sdFreeze:['ecClaw','rlCrack',88,.38,.32],sdThaw:['ecBloom','rlFang',126,.42,.31],
  sdCrest:['ecCrest','rlSnap',71,.67,.3],sdShard:['ecQuill','rlShatter',118,.29,.31],
  sdQuill:['ecDown','rlWhip',94,.79,.32],sdRock:['ecStone','rlRock',111,.37,.36]
};
const sickleGain=Object.fromEntries(Object.entries(sickleMix).map(([k,v])=>[k,v[4]]));
function sicklePCM(key){
  const [feather,ice,ms,share]=sickleMix[key],offset=24*ms;
  const a=reedPCM(feather),b=rimePCM(ice);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=share*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-share)*b[i];
  return mix;
}

// Cut the existing moth wing and quartz impact effects together.
// [moth, quartz, offset ms, wing share, gain]. The second pulse answers
// with a longer glass decay instead of replaying the outgoing cry.
const chordMix={
  roar:['roar','gcReverse',228,.77,.41],land:['land','gcSlam',98,.56,.54],
  step:['step','gcCatch',38,.71,.14],breath:['breath','gcDraw',124,.79,.17],
  flinch:['flinch','gcHook',85,.72,.28],
  cbFang:['emJaw','gcCatch',26,.72,.32],cbHook:['emWhip','gcHook',79,.55,.31],
  cbSpike:['emKnot','gcSpine',83,.34,.35],cbRush:['emVeil','gcLaunch',64,.74,.29],
  cbPalm:['emDust','gcSlam',99,.46,.33],cbTap:['emWarp','gcKnuckle',53,.57,.34],
  cbRim:['emAnswer','gcReverse',96,.42,.32],cbCry:['emRing','gcBar',149,.79,.34],
  cbEcho:['emEye','gcRecall',192,.58,.27],
  cbEar:['emComb','gcCrown',67,.55,.29],cbTear:['emFray','gcCatch',117,.71,.32],
  cbShard:['emWeft','gcSpine',49,.27,.32],cbRock:['emDust','gcCrush',147,.43,.38]
};
const chordGain=Object.fromEntries(Object.entries(chordMix).map(([k,v])=>[k,v[4]]));
function chordPCM(key){
  const [wing,stone,ms,balance]=chordMix[key],offset=24*ms;
  const a=lunarPCM(wing),b=quartzPCM(stone);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=balance*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-balance)*b[i];
  return mix;
}

// Reef Walrus: edit the existing mammoth and shore crab cues together.
// The paddle's short crack precedes the lateral wash, not the tusk surf.
// [mammoth, shore, offset in ms, mammoth balance, gain]
const walrusMix={
  roar:['roar','roar',356,.71,.41],land:['land','bcSplash',169,.62,.54],
  step:['step','bcBrake',52,.58,.15],breath:['breath','breath',186,.68,.18],
  flinch:['flinch','bcLock',73,.65,.27],
  rwHook:['ftScythe','bcSlash',27,.37,.32],rwTusk:['ftGore','bcSnap',161,.68,.34],
  rwFan:['ftThrow','bcSplash',69,.39,.31],rwSlide:['ftWind','bcRun',87,.54,.28],
  rwBelly:['ftCrush','bcSlam',94,.59,.38],rwPlant:['ftPlant','bcLock',63,.63,.32],
  rwCross:['ftInhale','bcSplash',44,.25,.33],rwSurf:['ftBurst','bcSplash',164,.32,.37],
  rwIvory:['ftIvory','bcSnap',56,.73,.31],rwCoral:['ftIcicle','bcChitin',104,.43,.31],
  rwMembrane:['ftThrow','bcBrake',167,.5,.32],rwRock:['ftCrush','bcStone',139,.46,.39]
};
const walrusGain=Object.fromEntries(Object.entries(walrusMix).map(([k,v])=>[k,v[4]]));
function walrusPCM(key){
  const [low,shore,ms,balance]=walrusMix[key],offset=24*ms;
  const a=tuskPCM(low),b=crabPCM(shore);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=balance*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-balance)*b[i];
  return mix;
}

// Mire Lotus remixes the existing wet suction and forest impact banks.
// Delay the dry layer so the twin thorn contact reads as a double clack.
// [wet clip, dry clip, dry offset in ms, wet balance, cue gain]
const lotusMix={
  roar:['roar','stagFlower',312,.72,.41],land:['mtBelly','stagRoot',75,.66,.54],
  step:['step','stagTuft',44,.55,.15],breath:['breath','stagBud',127,.77,.18],
  flinch:['flinch','stagBark',25,.62,.27],
  mlBite:['mtGulp','stagJab',58,.55,.34],mlHook:['mtClaw','stagRake',32,.38,.32],
  mlPod:['mtSac','stagHoof',37,.56,.32],mlRun:['mtLeap','stagPaw',112,.48,.31],
  mlFence:['mtClaw','stagRack',86,.48,.31],mlMaw:['mtPalm','stagRoot',69,.64,.38],
  mlBloom:['mtPuff','stagFlower',45,.43,.29],mlRoot:['mtStick','stagRoot',46,.49,.32],
  mlPetal:['mtHorn','stagTuft',38,.43,.3],mlThorn:['mtClaw','stagBark',18,.52,.32],
  mlSeed:['mtSac','stagBud',153,.61,.31],mlRock:['land','stagRack',51,.42,.37]
};
const lotusGain=Object.fromEntries(Object.entries(lotusMix).map(([k,v])=>[k,v[4]]));
function lotusPCM(key){
  const [wet,dry,ms,balance]=lotusMix[key],offset=24*ms;
  const a=toadPCM(wet),b=stagPCM(dry);
  const mix=new Float32Array(Math.max(a.length,offset+b.length));
  for(let i=0;i<a.length;i++)mix[i]=balance*a[i];
  for(let i=0;i<b.length;i++)mix[i+offset]+=(1-balance)*b[i];
  return mix;
}

// The ram bleats through a pinched throat. Its split hooves strike
// stone twice, while wind through the hollow spur glides up in pitch.
const ramCalls={
  roar:[1.54,151,'bleat'],breath:[.58,203,'snort'],flinch:[.34,272,'bleat'],
  step:[.23,179,'clop'],land:[.87,71,'fall'],grRock:[.71,103,'fall'],
  grHook:[.39,326,'horn'],grToss:[.42,258,'horn'],grKick:[.31,164,'clop'],
  grDash:[.69,147,'gallop'],grStamp:[.52,112,'clop'],grWind:[.86,477,'vent'],
  grVise:[1.35,312,'wall'],grHorn:[.64,423,'split'],grSpur:[.37,891,'split'],
  grVane:[.48,652,'rip']
};
const ramGain=Object.fromEntries(Object.keys(ramCalls).map(k=>[k,k==='step'||k==='breath'?.16:.31]));
function ramPCM(key){
  const [len,hz,kind]=ramCalls[key],rate=24000,tau=Math.PI*2;
  const out=new Float32Array(Math.round(len*rate));
  let seed=hz,phase=0,bass=0,mid=0;
  for(let i=0;i<out.length;i++){
    const t=i/rate,u=t/len,a=tau*hz*t;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    bass+=.05*(noise-bass);mid+=.4*(noise-mid);
    const air=mid-bass,edge=noise-mid,swell=Math.sin(Math.PI*u);
    const trill=Math.sin(34*t+1.5*Math.sin(8*t));
    phase+=tau*hz*(.89+.45*swell+.093*trill-.29*u)/rate;
    const bone=Math.sin(a)+.45*Math.sin(2.36*a)+.28*Math.sin(3.47*a);
    let v;
    if(kind==='bleat'){
      const throat=Math.sin(phase+.81*Math.sin(phase*2))+.47*Math.sin(phase*4.02);
      v=swell**.52*((.45+.17*trill)*throat+.31*Math.sin(.5*phase)+.49*air+.68*bass);
    }else if(kind==='snort')v=swell**.54*(2.35*bass+1.2*air+.12*Math.sin(phase))*(.66+.34*trill);
    else if(kind==='wall'||kind==='vent'){
      const pipe=kind==='vent'?Math.sin(a*(.55+.38*u)):
        .57*(Math.sin(a*(.7+.15*u))+Math.sin(a*(1.26-.13*u)));
      v=swell**.51*(1.28*air+1.51*bass+.3*pipe);
    }else if(kind==='rip')v=swell*(edge+.84*air)*(.63+.37*Math.sin(113*t));
    else if(kind==='split')v=Math.exp(-4*u)*(.56*bone+1.24*edge)+Math.exp(-6*(u*6%1))*(1-u)*air;
    else if(kind==='horn')v=.49*bone*Math.exp(-6*u)+swell*(1.14*air+.23*Math.sin(phase));
    else {
      const fall=kind==='fall',step=kind==='gallop'?t%.19:t;
      const toe=Math.exp(-step*39),heel=Math.exp(-Math.abs(step-(fall?.116:.044))*54);
      v=(toe+.7*heel)*(.44*bone+1.1*edge+air)+
        Math.exp(-step*(fall?6:18))*(.56*Math.sin(phase)+2.13*bass);
    }
    out[i]=Math.min(1,t/.003,(len-t)/.032)*Math.tanh(v);
  }
  return out;
}

// Opal: air across a hollow shell, a wet pad releasing, two converging
// glass resonances. The focusing tone lasts exactly the second warning.
const opalCalls={
  roar:[1.49,128,'conch'],breath:[.56,226,'pump'],flinch:[.33,293,'conch'],
  step:[.21,117,'pad'],land:[.82,79,'shell'],onRock:[.73,113,'shell'],
  onPinch:[.26,516,'snap'],onHook:[.46,341,'snap'],onRear:[.57,606,'ring'],
  onJet:[.68,157,'pump'],onFork:[.48,427,'snap'],onGather:[1.06,534,'tune'],
  onFocus:[.43,1068,'ring'],onSweep:[1.5,381,'sweep'],
  onLens:[.51,1247,'chip'],onBarb:[.38,764,'chip'],onGlass:[.65,927,'chip']
};
const opalGain=Object.fromEntries(Object.keys(opalCalls).map(k=>[k,k==='step'||k==='breath'?.17:.31]));
function opalPCM(key){
  const [len,hz,kind]=opalCalls[key],rate=24000,tau=Math.PI*2;
  const out=new Float32Array(Math.round(len*rate));
  let seed=hz,phase=0,bass=0,mid=0;
  for(let i=0;i<out.length;i++){
    const t=i/rate,u=t/len,a=tau*hz*t;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    bass+=.042*(noise-bass);mid+=.38*(noise-mid);
    const air=mid-bass,edge=noise-mid,swell=Math.sin(Math.PI*u);
    phase+=tau*hz*(.83+.45*swell+.022*Math.sin(31*t)-.31*u)/rate;
    const bell=Math.sin(a)+.42*Math.sin(1.61*a)+.26*Math.sin(2.73*a);
    const tap=Math.exp(-8*u);
    let v;
    if(kind==='conch'){
      const throat=Math.sin(phase+.82*Math.sin(phase*2))+.45*Math.sin(phase*3.03);
      v=swell**.58*(.49*throat+.26*Math.sin(.5*phase)+.53*air+.74*bass);
    }else if(kind==='pump')v=swell**.58*(2.2*bass+1.27*air+.19*Math.sin(phase))*(.68+.32*Math.sin(41*t));
    else if(kind==='tune')v=(.14+.24*u)*(Math.sin(a*(.59+.2*u))+Math.sin(a*(1.41-.2*u)))+.43*air*swell;
    else if(kind==='sweep')v=(.13+.21*swell)*(Math.sin(phase)+Math.sin(phase*1.51)+1.3*air);
    else if(kind==='ring')v=.56*bell*Math.exp(-3*u)+tap*(air+edge);
    else if(kind==='chip')v=.45*bell*Math.exp(-4*u)+Math.exp(-4*((u*7)%1))*(edge+.4*air)*(1-u);
    else if(kind==='snap')v=tap*(1.3*air+.61*edge)+.4*bell*Math.exp(-5*u)+.32*Math.sin(phase*.25)*tap;
    else {
      const echo=Math.exp(-Math.abs(t-(kind==='pad'?.067:.119))*39);
      v=tap*(.79*Math.sin(phase)+3.3*bass+air)+echo*(kind==='pad'?.8*air+.27*Math.sin(a*3.7):.46*bell+air);
    }
    out[i]=Math.min(1,t/.003,(len-t)/.034)*Math.tanh(v);
  }
  return out;
}

// Jade peacock: a paired nasal call, dry claw taps, a rattling train
// and two whistles sweeping apart before the short snap of the spurs.
const jadeCalls={
  roar:[1.54,517,'cry'],breath:[.52,357,'air'],flinch:[.32,744,'cry'],
  step:[.19,161,'toe'],land:[.83,78,'fall'],jpRock:[.74,103,'fall'],
  jpPeck:[.27,433,'toe'],jpSpur:[.45,514,'blade'],jpFan:[.51,299,'train'],
  jpDash:[.66,209,'air'],jpDraw:[.97,587,'draw'],jpFold:[.41,825,'blade'],
  jpRain:[.72,683,'train'],jpCrest:[.47,1161,'glass'],jpBarb:[.39,692,'glass'],
  jpPlume:[.64,187,'train']
};
const jadeGain=Object.fromEntries(Object.keys(jadeCalls).map(k=>[k,k==='step'||k==='breath'?.16:.31]));
function jadePCM(key){
  const [len,hz,kind]=jadeCalls[key],rate=24000;
  const samples=new Float32Array(Math.round(len*rate));
  let seed=hz,phase=0,low=0,mid=0;
  for(let i=0;i<samples.length;i++){
    const t=i/rate,u=t/len;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1;
    low+=.057*(n-low);mid+=.41*(n-mid);
    const hiss=n-mid,air=mid-low,swell=Math.sin(Math.PI*u);
    const call=key==='roar'?(u*2)%1:u;
    phase+=2*Math.PI*hz*(.94+.43*Math.sin(Math.PI*call)-.29*call+.044*Math.sin(t*71))/rate;
    const a=2*Math.PI*hz*t,ring=Math.sin(a)+.5*Math.sin(2.35*a)+.33*Math.sin(3.57*a);
    const click=Math.exp(-9*((u*(key==='jpRain'?12:6)+4*u*u)%1));
    let v;
    if(kind==='cry'){
      const throat=Math.sin(phase+1.33*Math.sin(phase*2))+.49*Math.sin(3.02*phase);
      v=Math.sin(Math.PI*call)**.66*(.49*throat+.33*Math.sin(.5*phase)+.39*air);
    }else if(kind==='draw')v=swell*(.29*Math.sin(a*(.77+.39*u))+.24*Math.sin(a*(1.52-.32*u))+.61*air);
    else if(kind==='train')v=(1-u)**.63*(.87*air+click*(1.36*hiss+.44*ring)+.29*Math.sin(phase));
    else if(kind==='blade')v=Math.exp(-3.1*u)*(.54*ring+1.52*air+.4*hiss);
    else if(kind==='glass')v=Math.exp(-3.7*u)*(.67*ring+.51*hiss+click*air);
    else if(kind==='air')v=swell*(.28*Math.sin(phase)+1.52*air+1.91*low)*(.66+.34*Math.cos(28*t));
    else {
      const tap=kind==='toe'&&t>.048?.43*Math.exp(-8*(t-.048)/len):0;
      v=(Math.exp(-5*u)+tap)*(.65*Math.sin(phase)+3.1*low+air+click*hiss);
    }
    samples[i]=Math.min(1,t/.002,(len-t)/.024)*Math.tanh(v);
  }
  return samples;
}

// Forge boar: split hoof, nasal grunt, iron resonances and cooling slag.
// Only the live trench whistles upward before the second impact.
const forgeCalls={
  roar:[1.52,84,'grunt'],breath:[.58,103,'snort'],flinch:[.34,171,'grunt'],
  step:[.21,78,'hoof'],land:[.86,57,'rock'],fbRake:[.39,137,'scrape'],
  fbDrive:[.55,91,'hoof'],fbHiss:[.96,537,'steam'],fbPour:[.65,108,'slag'],
  fbHook:[.33,372,'iron'],fbPlate:[.47,143,'iron'],fbTail:[.42,114,'rock'],
  fbAnvil:[.62,217,'iron'],fbHeave:[.71,189,'slag'],fbRock:[.77,89,'rock'],
  fbTusk:[.51,631,'iron'],fbArmor:[.44,321,'scrape'],fbCoal:[.68,252,'slag']
};
const forgeGain=Object.fromEntries(Object.keys(forgeCalls).map(k=>[k,k==='step'||k==='breath'?.17:.32]));
function forgePCM(key){
  const [len,hz,kind]=forgeCalls[key],rate=24000;
  const samples=new Float32Array(Math.round(len*rate));
  let seed=hz,phase=0,low=0,mid=0;
  for(let i=0;i<samples.length;i++){
    const t=i/rate,u=t/len;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1;
    low+=.041*(n-low);mid+=.38*(n-mid);
    const grit=n-mid,air=mid-low,swell=Math.sin(Math.PI*u);
    phase+=2*Math.PI*hz*(1.17-.54*u+.49*swell+.055*Math.sin(44*t))/rate;
    const clang=2*Math.PI*hz*t;
    const bell=Math.sin(clang)+.63*Math.sin(2.71*clang)+.32*Math.sin(4.26*clang);
    const thud=Math.sin(phase)+.37*Math.sin(phase*1.93);
    const crack=Math.exp(-11*((u*6.4+u*u*3)%1));
    let v;
    if(kind==='grunt'){
      const nose=Math.sin(3*phase+1.26*Math.sin(phase*.5))+.32*Math.sin(7*phase);
      v=swell**.55*(.56*thud+.43*nose+.8*air)*(.7+.3*Math.sin(.36*phase));
    }else if(kind==='steam')v=swell*(1.29*air+.48*grit+.28*Math.sin(clang*(.69+.59*u)));
    else if(kind==='snort')v=swell*(4*low+1.26*air+.17*thud)*(.67+.33*Math.cos(40*t));
    else if(kind==='iron')v=Math.exp(-3*u)*(.58*bell+1.3*air+crack*.71*grit);
    else if(kind==='scrape')v=swell*(.23*bell+.88*grit+1.27*air)*(.54+crack);
    else if(kind==='slag')v=(1-u)*(.39*thud+3.2*low+crack*(1.2*grit+.42*bell));
    else {
      const echo=kind==='hoof' && t>.061?.67*Math.exp(-6*(t-.061)/len):0;
      v=(Math.exp(-4.8*u)+echo)*(.74*thud+3.8*low+air+crack*.49*grit);
    }
    samples[i]=Math.min(1,t/.003,(len-t)/.031)*Math.tanh(v);
  }
  return samples;
}

// Lynx: a rasping two-register yowl and soft snow compression. The
// short rising double chirp belongs only to the second landing warning.
const rimeCalls={
  roar:[1.64,136,'cry'],breath:[.59,213,'air'],flinch:[.31,318,'cry'],
  step:[.18,94,'snow'],land:[.81,64,'snow'],rlPounce:[.51,87,'snow'],
  rlChirp:[.56,592,'warn'],rlSnap:[.42,179,'crush'],rlWhip:[.49,430,'air'],
  rlBite:[.29,253,'crush'],rlClaw:[.38,144,'crush'],rlRock:[.66,70,'crush'],
  rlIce:[.43,1031,'ice'],rlCrack:[.47,812,'ice'],rlShatter:[.55,624,'ice'],
  rlFang:[.58,1503,'ice'],rlSpur:[.32,546,'crush'],rlBrush:[.69,434,'ice']
};
const rimeGain=Object.fromEntries(Object.keys(rimeCalls).map(k=>[k,k==='step'||k==='breath'?.17:.31]));
function rimePCM(key){
  const [len,hz,type]=rimeCalls[key],rate=24000;
  const samples=new Float32Array(Math.round(len*rate));
  let seed=hz,phase=0,wool=0,crust=0;
  for(let i=0;i<samples.length;i++){
    const t=i/rate,u=t/len;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    wool+=.04*(noise-wool);crust+=.41*(noise-crust);
    const hiss=crust-wool,grain=noise-crust;
    const swell=Math.sin(Math.PI*u),call=(2*u)%1;
    const bend=type==='cry'?1.26-.62*u+.45*swell+.05*Math.sin(48*t):
      type==='warn'?.78+.56*call+.29*u:type==='ice'?1-.08*u:1.21-.75*u;
    phase+=2*Math.PI*hz*bend/rate;
    const tone=Math.sin(phase);
    const crack=Math.exp(-13*((u*4.6)%1));
    const chink=.48*tone+.35*Math.sin(1.76*phase)+.19*Math.sin(3.16*phase);
    const paw=.61*tone+3*wool+.62*hiss;
    let v;
    if(type==='cry'){
      const throat=Math.sin(phase*2+.65*Math.sin(phase*.5))+.47*Math.sin(phase*4);
      v=swell**.62*(.44*tone+.55*throat+.75*hiss)*(.84+.16*Math.cos(phase/6));
    }else if(type==='warn')v=Math.sin(Math.PI*call)**2*(.72*tone+.24*Math.sin(2*phase)+.53*hiss);
    else if(type==='air')v=swell*(2.76*wool+1.18*hiss+.18*grain+.09*tone);
    else if(type==='ice')v=Math.exp(-2.6*u)*(chink+crack*(grain+1.4*hiss));
    else v=Math.exp(-3.55*u)*(paw+(type==='crush'?crack*(1.4*grain+chink):.6*hiss));
    samples[i]=Math.min(1,t/.003,(len-t)/.035)*Math.tanh(v);
  }
  return samples;
}

// Orchid: a rasp of wing teeth, a wet reed and a hollow chitin click.
// Three winding clicks warn of the recut; the thrust whistles above it.
const orchidCalls={
  roar:[1.57,268,28],breath:[.61,467,15],step:[.19,131,2],land:[.77,79,4],flinch:[.37,341,6],
  omSlice:[.43,564,2],omRatchet:[.55,817,3],omHook:[.46,392,1],omThorn:[.51,1162,1],
  omJaw:[.27,182,2],omBud:[.64,104,3],omChop:[.49,247,1],omGlide:[.76,377,18],
  omStone:[.72,92,4],omCrest:[.53,1493,5],omSteel:[.57,702,2],omSeed:[.59,216,4]
};
const orchidGain=Object.fromEntries(Object.keys(orchidCalls).map(k=>[k,k==='step'||k==='breath'?.17:k==='omHook'?.24:.32]));
function orchidPCM(key){
  const [length,hz,teeth]=orchidCalls[key],rate=24000;
  const samples=new Float32Array(Math.round(length*rate));
  const wing=teeth>=6,wet=hz<150||key==='omSeed',blade=teeth<=2 && hz>200;
  let seed=hz,phase=0,low=0,mid=0;
  for(let i=0;i<samples.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const u=i/samples.length,t=i/rate,noise=seed/2147483648-1;
    low+=.058*(noise-low);mid+=.52*(noise-mid);
    const scrape=mid-low+.28*(noise-mid);
    const tooth=((.71*u+.29*u*u)*teeth)%1;
    const tick=Math.exp(-tooth*(wing?5:13));
    const swell=Math.sin(Math.PI*u);
    const bend=wing?.81+.62*swell+.06*Math.sin(62*t):key==='omRatchet'?.67+.7*u:1.16-(blade?.67:.37)*u;
    phase+=2*Math.PI*hz*bend/rate;
    const shell=Math.sin(phase)+.39*Math.sin(2.38*phase)+.23*Math.sin(4.71*phase);
    const buzz=(.37+.63*tick)*(.51*shell+1.42*scrape);
    const bead=wet?2.4*low+.6*Math.sin(phase*.64):.51*shell;
    const snap=tick*(1.27*scrape+bead)+.25*bead+(blade?.78*scrape:0);
    const env=Math.min(1,t/.002,16*(1-u))*(wing?swell**.62:Math.exp(-(key==='omRatchet'?1:3)*u));
    samples[i]=env*Math.tanh(wing?buzz:snap);
  }
  return samples;
}

// Bell Hare. Descending brass bowls over dry sand; the small tail
// clapper answers an octave above the middle note.
const hareCalls={
  roar:[1.49,224,.39],land:[.82,82,.84],breath:[.58,321,.97],
  step:[.23,166,.89],flinch:[.36,295,.47],
  bhFar:[.74,659,.23],bhMid:[.78,494,.25],bhNear:[.91,330,.27],bhEcho:[.46,988,.11],
  bhKick:[.45,106,.79],bhPaw:[.62,247,.51],bhNip:[.21,188,.63],
  bhSpring:[.34,132,.96],bhSkip:[.43,277,.61],bhPlant:[.66,196,.72],bhStone:[.71,90,.66],
  bhCup:[.56,1175,.32],bhClaw:[.51,415,.54],bhBob:[.59,740,.45]
};
const hareGain=Object.fromEntries(Object.keys(hareCalls).map(k=>[k,k==='step'||k==='breath'?.16:k==='bhEcho'?.2:.32]));
function harePCM(key){
  const [length,hz,air]=hareCalls[key],rate=24000,w=2*Math.PI/rate;
  const out=new Float32Array(Math.round(length*rate));
  const cry=key==='roar'||key==='flinch',brush=key==='breath'||key==='bhSpring';
  const broken=['bhCup','bhClaw','bhBob'].includes(key);
  let seed=hz,low=0,mid=0,b=0;
  for(let i=0;i<out.length;i++){
    const u=i/out.length,t=i/rate,a=w*hz*i;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low+=.046*(noise-low);mid+=.48*(noise-mid);
    const sand=3.1*low+.93*(mid-low)+.12*noise;
    const tap=Math.exp(-58*t)+.57*Math.exp(-78*Math.abs(t-(broken?.113:.041)));
    const bowl=.61*Math.sin(a)+.36*Math.sin(1.009*a)+Math.exp(-6*t)*
      (.45*Math.sin(2.69*a)+.31*Math.sin(4.13*a));
    b+=w*hz*(.81+.54*Math.sin(Math.PI*u)+.09*Math.sin(41*t));
    const bark=(Math.sin(b)+.41*Math.sin(2*b)+.27*Math.sin(.5*b))*(.7+.3*Math.cos(55*t));
    const kick=Math.sin(385*t+4.8*(1-Math.exp(-69*t)))*Math.exp(-14*t);
    const env=Math.min(1,t/(brush||cry?.04:.002),13*(1-u));
    const tone=cry?bark:broken?bowl*Math.cos(77*t):bowl;
    const shape=brush||cry?Math.sin(Math.PI*u)**.7:Math.exp(-3.24*u);
    out[i]=env*Math.tanh(shape*((1-air)*tone+air*sand)+(brush||cry?0:tap*.6*noise+air*kick));
  }
  return out;
}

// Glass Ray. Bowed glass over the intake of water through gill slits.
// The two moving sheets sing a fifth apart. Only the caustic combines
// their voices; the short double click cues the secondary lamp strike.
const rayCalls={
  roar:[1.67,137,.15,.29],land:[.81,84,-.57,.85],
  step:[.31,188,-.42,.97],breath:[.68,252,.2,.93],flinch:[.43,258,-.38,.52],
  grBlue:[.84,392,.09,.24],grRose:[.83,588,-.09,.22],
  grChord:[.96,392,0,.11],grFocus:[.69,784,-.37,.37],
  grSnap:[.24,172,-.64,.58],grCold:[.33,392,-.23,.4],grWarm:[.34,588,-.22,.38],
  grSilk:[.52,227,.86,.88],grCurl:[.48,360,-.66,.75],
  grGlide:[.91,134,.41,.89],grSettle:[.57,112,-.46,.82],grStone:[.73,87,-.49,.51],
  grAzure:[.47,932,-.14,.34],grRuby:[.53,1175,-.17,.31],grFray:[.62,295,-.55,.83]
};
const rayGain=Object.fromEntries(Object.keys(rayCalls).map(k=>[k,k==='step'||k==='breath'?.19:.32]));
function rayPCM(key){
  const [seconds,hz,bend,air]=rayCalls[key],rate=24000,tau=Math.PI*2;
  const out=new Float32Array(Math.round(seconds*rate));
  const voice=key==='roar'||key==='flinch',chord=key==='grChord';
  const wash=['breath','step','grSilk','grGlide','grBlue','grRose'].includes(key);
  const shard=key==='grAzure'||key==='grRuby';
  let seed=hz,phase=0,wake=0,fizz=0;
  for(let i=0;i<out.length;i++){
    const u=i/out.length,t=i/rate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const w=seed/2147483648-1;
    wake+=.083*(w-wake);fizz+=.43*(w-fizz);
    phase+=tau*hz*(1+bend*u+(voice?.14*Math.sin(9*t):.009*Math.sin(33*t)))/rate;
    const bow=Math.sin(phase)+.41*Math.sin(phase*2.09)+.19*Math.sin(phase*3.74);
    const note=chord?bow+.88*Math.sin(phase*1.5):voice?
      bow*(.66+.27*Math.cos(47*t))+.57*Math.sin(phase*.5):bow;
    const spray=2.74*wake+1.48*(fizz-wake)*(.49+.49*Math.sin(26*t+4*u*u));
    const shape=chord?.24+.68*u:wash||voice?.23+.77*Math.sin(Math.PI*u):Math.exp(-3.42*u);
    const tick=wash||voice||chord?0:Math.exp(-66*t)+.58*Math.exp(-75*Math.abs(t-.064));
    const glass=shard?.39*Math.sin(phase*2.77)*Math.sin(71*t):0;
    const env=Math.min(1,t/(wash||voice||chord?.032:.002),15*(1-u));
    out[i]=env*Math.tanh(shape*((1-air)*note+air*spray+glass)+tick*(.79*w+.3*note));
  }
  return out;
}

// Tide Atlas: a beating pair of foghorn pipes over a low, surging wash.
// The reef resonates in non-integer partials. The outgoing bell and
// incoming undertone bend in opposite directions, even off camera.
const buoyCalls={
  roar:[1.81,73,-.29,.21,.42],land:[.85,82,-.63,.79,.52],
  step:[.35,118,-.56,.72,.2],breath:[.67,107,.22,.95,.2],
  flinch:[.41,146,-.37,.36,.28],taBell:[1.09,328,.14,.17,.29],
  taFlood:[.91,99,.27,.89,.42],taEbb:[.99,187,-.56,.72,.41],
  taSnap:[.26,214,-.41,.33,.35],taSpout:[.48,312,.47,.87,.31],
  taStamp:[.54,94,-.54,.65,.4],taShelf:[.36,424,-.12,.44,.29],
  taBreach:[.58,277,-.24,.79,.33],taAnchor:[.55,116,-.39,.48,.39],
  taWake:[.61,142,.33,.94,.29],taCoral:[.46,487,-.23,.39,.36],
  taLens:[.64,662,-.12,.47,.34],taKeel:[.77,159,-.46,.87,.38]
};
const buoyGain=Object.fromEntries(Object.entries(buoyCalls).map(([k,v])=>[k,v[4]]));
function buoyPCM(key){
  const [seconds,hz,bend,air]=buoyCalls[key],rate=24000,tau=Math.PI*2;
  const out=new Float32Array(Math.round(seconds*rate));
  const horn=key==='roar'||key==='flinch';
  const glass=['taBell','taCoral','taShelf','taLens'].includes(key);
  const swell=['breath','taEbb','taFlood','taWake','taSpout'].includes(key);
  let seed=hz,phase=0,low=0,rush=0;
  for(let i=0;i<out.length;i++){
    const u=i/out.length,t=i/rate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const w=seed/2147483648-1;
    low+=.036*(w-low);rush+=.33*(w-rush);
    phase+=tau*hz*(1+bend*u+(horn?.024*Math.sin(21*t):0))/rate;
    const pipe=Math.sin(phase)+.66*Math.sin(phase*1.49+12*t)+.44*Math.sin(phase*3);
    const chime=Math.sin(phase)+.52*Math.sin(2.73*phase)+.33*Math.sin(4.21*phase);
    const foam=3.6*low+1.56*(rush-low)*(.58+.42*Math.cos(33*t-12*u*u));
    const shape=horn||swell?.33+.67*Math.sin(Math.PI*u):Math.exp(-(glass?2.66:4)*u);
    const strike=horn||swell?0:Math.exp(-70*t)*(.61*w+.57*Math.sin(phase*3.57));
    const env=Math.min(1,t/(horn||swell?.036:.002),13*(1-u));
    out[i]=env*Math.tanh(shape*((1-.83*air)*(glass?chime:pipe)+air*foam)+strike);
  }
  return out;
}

// Ember Crane: a two-note bugle driven through a long windpipe.
// The hollow bill clicks twice, while a feather pass combs the noise.
// Seconds, pitch, bend, air, level.
const reedCalls={
  roar:[1.49,368,.48,.24,.41],land:[.69,97,-.57,.81,.54],
  step:[.21,266,-.58,.74,.18],breath:[.57,421,.12,.95,.19],
  flinch:[.38,646,-.45,.33,.28],ecSnap:[.22,317,-.37,.47,.31],
  ecBill:[.34,278,-.47,.53,.39],ecPierce:[.46,489,-.65,.42,.41],
  ecClaw:[.39,135,-.4,.69,.37],ecAsh:[.27,174,.23,.78,.28],
  ecBloom:[.51,119,.45,.87,.33],ecTrain:[.48,218,.53,.89,.34],
  ecFan:[.52,329,-.44,.84,.35],ecRush:[.78,233,.62,.92,.37],
  ecSkim:[.61,537,-.36,.85,.28],ecBrake:[.43,127,-.37,.89,.32],
  ecStone:[.71,168,-.43,.64,.43],ecCrest:[.36,712,-.39,.4,.33],
  ecQuill:[.55,381,.17,.86,.34],ecDown:[.64,191,-.38,.97,.32]
};
const reedGain=Object.fromEntries(Object.entries(reedCalls).map(([k,v])=>[k,v[4]]));
function reedPCM(key){
  const [duration,hz,bend,air]=reedCalls[key],rate=24000,tau=Math.PI*2;
  const out=new Float32Array(Math.round(duration*rate));
  const voice=key==='roar'||key==='flinch',reed=key==='breath'||voice;
  const clack=['ecBill','ecPierce','ecSnap','step','ecCrest','ecStone'].includes(key);
  const wing=['ecTrain','ecFan','ecRush','ecSkim','ecQuill','ecDown'].includes(key);
  let seed=hz,phase=0,bass=0,mid=0;
  for(let i=0;i<out.length;i++){
    const t=i/rate,u=i/out.length;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const w=seed/2147483648-1;
    bass+=.049*(w-bass);mid+=.38*(w-mid);
    const glide=key==='roar'?Math.sin(Math.PI*u)+.38*Math.tanh((u-.4)*30):u;
    const freq=hz*(1+bend*glide+(reed?.035*Math.sin(38*t):0));
    phase+=tau*freq/rate;
    const bell=Math.sin(phase)+.52*Math.sin(2*phase+.52*Math.sin(phase))+.25*Math.sin(3*phase);
    const knock=clack?Math.exp(-112*Math.abs(t-.034))+.74*Math.exp(-58*t):0;
    const comb=wing?.38+.62*Math.cos(33*t-9*t*t)**2:1;
    const airJet=(mid-bass)*2.2+.23*(w-mid);
    const swell=reed||wing?.32+.68*Math.sin(Math.PI*u):Math.exp(-3.3*u);
    const call=key==='roar'?1-.91*Math.exp(-76*(u-.38)**2):1;
    const env=Math.min(1,t/(reed?.031:.002),14*(1-u));
    out[i]=env*Math.tanh(swell*call*((1-.88*air)*bell+air*airJet*comb)+
      knock*(.71*Math.sin(3.63*phase)+.66*w));
  }
  return out;
}

// A dry flutter gates the air jet. Two membrane tones diverge on
// opening and nearly coincide when the two eyes close. Silk plucks
// alternate registers, ending on a muted knot.
// Seconds, fundamental, glide, wingbeat, air, gain.
const lunarCalls={
  roar:[1.58,244,.81,13,.62,.41],land:[.76,84,-.48,8,.92,.54],
  step:[.24,192,-.48,23,.93,.21],breath:[.53,291,.23,18,.96,.2],
  flinch:[.39,409,-.46,27,.57,.29],emJaw:[.31,153,-.36,32,.68,.36],
  emDust:[.64,93,-.45,11,.85,.42],emWhip:[.45,276,.77,8,.8,.33],
  emAnswer:[.48,392,-.61,9,.75,.34],emVeil:[.84,312,.37,12,.54,.3],
  emRing:[.72,473,.36,7,.24,.33],emClose:[.56,342,-.54,17,.43,.4],
  emLoom:[.51,237,.68,16,.65,.31],emWarp:[.21,470,.12,5,.22,.27],
  emWeft:[.19,627,-.09,7,.24,.27],emKnot:[.37,177,-.24,17,.4,.36],
  emComb:[.36,564,-.4,31,.51,.31],emEye:[.67,698,-.51,19,.4,.32],
  emFray:[.59,303,-.32,29,.94,.32]
};
const lunarGain=Object.fromEntries(Object.entries(lunarCalls).map(([k,v])=>[k,v[5]]));
function lunarPCM(key){
  const [length,hz,bend,wing,air]=lunarCalls[key],rate=24000,tau=2*Math.PI;
  const out=new Float32Array(Math.round(length*rate));
  const held=['roar','breath','emVeil','emWhip','emAnswer','emLoom'].includes(key);
  const string=['emWarp','emWeft','emKnot'].includes(key);
  let seed=hz,low=0,mid=0,a=0,b=0;
  for(let i=0;i<out.length;i++){
    const u=i/out.length,t=i/rate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const w=seed/2147483648-1;
    low+=.044*(w-low);mid+=.39*(w-mid);
    const pulse=.5+.5*Math.cos(tau*wing*t*(1-.19*u));
    const slope=key==='roar'?Math.sin(Math.PI*u):u;
    const freq=hz*(1+bend*slope+.023*pulse);
    a+=tau*freq/rate;b+=tau*freq*(1+(key==='emClose'?1-u:u)*.074+.008)/rate;
    const hum=.61*Math.sin(a)+.42*Math.sin(b)+.27*Math.sin(2*a+.23*Math.sin(3*a));
    const silk=string?.45*Math.sin(3.07*a)*Math.exp(-6*u):0;
    const airJet=2.4*(mid-low)+.41*(w-mid)*pulse;
    const env=Math.min(1,t/(held?.037:.0026),(1-u)*13);
    const beat=string?1:.27+.73*pulse*pulse;
    out[i]=env*Math.tanh((held?.18+.76*Math.sin(Math.PI*u):Math.exp(-3.64*u))*
      ((1-air*.8)*hum*(.61+.39*beat)+air*airJet*beat+silk));
  }
  return out;
}

// The Colossus is a bank of struck quartz plates on a granite base.
// The two closest modes beat against one another. Casts bow the edges;
// catches stop the note with a second, much lower knock.
// Length, bed frequency, sweep, ring, grit, gain.
const quartzCalls={
  roar:[1.65,68,.49,.72,.38,.41],land:[.81,51,-.51,.34,.94,.54],
  step:[.26,73,-.55,.24,.7,.22],breath:[.49,116,.34,.51,.64,.19],
  flinch:[.38,127,-.43,.69,.47,.31],gcHook:[.33,91,-.31,.46,.68,.36],
  gcSlam:[.57,53,-.62,.54,.87,.42],gcBar:[.61,101,.58,.41,.82,.32],
  gcWall:[.62,168,.72,.78,.45,.31],gcCrush:[.71,89,-.66,.72,.95,.4],
  gcLaunch:[.36,129,.88,.37,.89,.35],gcRecall:[.44,231,-.62,.96,.24,.3],
  gcCatch:[.34,83,-.41,.51,.51,.34],gcFree:[.75,182,.32,.87,.39,.31],
  gcDraw:[.69,209,-.36,.66,.24,.29],gcReverse:[.77,257,-.56,1,.14,.33],
  gcCrown:[.68,341,-.19,1,.61,.32],gcKnuckle:[.47,106,-.32,.65,1,.36],
  gcSpine:[.74,156,-.58,.88,.72,.37]
};
const quartzGain=Object.fromEntries(Object.entries(quartzCalls).map(([k,v])=>[k,v[5]]));
function quartzPCM(key){
  const [length,hz,bend,ring,grit]=quartzCalls[key],rate=24000;
  const out=new Float32Array(Math.round(length*rate));
  const bowed=['roar','breath','gcBar','gcRecall','gcDraw','gcReverse'].includes(key);
  const shatter=['gcCrown','gcKnuckle','gcSpine','gcCrush'].includes(key);
  let seed=hz,bass=0,dust=0,phase=0;
  for(let i=0;i<out.length;i++){
    const u=i/out.length,t=i/rate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const white=seed/2147483648-1;
    bass+=.055*(white-bass);dust+=.42*(white-dust);
    const arc=key==='gcReverse'?Math.abs(2*u-1):key==='roar'?Math.sin(Math.PI*u):u;
    phase+=Math.PI*2*hz*(1+bend*arc)/rate;
    const block=.81*Math.sin(phase)+.22*Math.sin(phase*1.53)+1.52*bass;
    const chime=.42*Math.sin(phase*3.74)+.34*Math.sin(phase*3.74+t*34)
      +.24*Math.sin(phase*6.83)*Math.exp(-2*u);
    const strike=Math.exp(-24*t)+.52*Math.exp(-56*Math.abs(t-.108));
    const sand=grit*((dust-bass)*1.25+(white-dust)*(bowed?.16:strike));
    const cracks=shatter?(.5*white+.32*Math.sin(phase*8.47))*Math.pow(Math.cos(79*t+4*Math.sin(23*t)),8):0;
    const env=Math.min(1,t/(bowed?.046:.003),(1-u)*12);
    out[i]=env*Math.tanh((bowed?.31+.65*Math.sin(Math.PI*u):Math.exp(-4*u))*
      (block*(key==='breath'?.17:.73)+sand+cracks)+ring*chime*(bowed?.74:Math.exp(-2.9*u)));
  }
  return out;
}

// Magma Hydra: three staggered glottal pulses over a low furnace.
// The same intervals identify the right, middle and left shots.
// Seconds, pitch, bend, pressure, brittle transients, mix gain.
const magmaCalls={
  roar:[1.59,87,.38,.62,.06,.41],land:[.79,56,-.52,.55,.53,.54],
  step:[.23,73,-.58,.36,.29,.22],breath:[.39,133,.36,1,.05,.22],
  flinch:[.35,164,-.47,.66,.18,.34],mhSnap:[.32,169,-.73,.39,.63,.36],
  mhClaw:[.51,64,-.53,.44,.61,.39],mhRattle:[.48,142,.37,.51,.72,.34],
  mhDraw:[.41,195,.88,.73,.09,.24],mhRight:[.43,134,-.49,.66,.17,.35],
  mhCore:[.46,93,-.42,.76,.23,.37],mhLeft:[.44,179,-.53,.62,.21,.35],
  mhJet:[.84,81,.17,1,.11,.31],mhFault:[.34,61,-.49,.57,.27,.36],
  mhVent:[.52,118,-.35,.89,.31,.29],mhReturn:[.58,168,.76,.46,.64,.35],
  mhGlass:[.61,293,-.14,.17,.96,.31],mhShale:[.42,107,-.37,.38,.91,.33],
  mhCoal:[.67,97,.32,.85,.62,.35]
};
const magmaGain=Object.fromEntries(Object.entries(magmaCalls).map(([k,v])=>[k,v[5]]));
function magmaPCM(key){
  const [len,hz,bend,air,glass]=magmaCalls[key],call=key==='roar'||key==='flinch';
  const hiss=key==='mhJet'||key==='breath'||key==='mhDraw'||key==='mhVent';
  const samples=new Float32Array(Math.round(24000*len));
  let seed=hz,rumble=0,mid=0,p=0;
  for(let i=0;i<samples.length;i++){
    const u=i/samples.length,t=i/24000,bell=Math.sin(Math.PI*u);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    rumble+=.047*(noise-rumble);mid+=.37*(noise-mid);
    p+=Math.PI/12000*hz*(1+bend*(call?bell:u)+.073*Math.sin(48*t));
    const furnace=(2.4*rumble+.71*(mid-rumble))*(1+.22*Math.sin(58*t))+.13*(noise-mid);
    const throat=Math.sin(p+1.2*Math.sin(2*p))+.43*Math.sin(p*1.44)*Math.min(1,t*7)
      +.34*Math.sin(p*1.92)*Math.max(0,Math.min(1,(t-.17)*9));
    const crack=(.7*noise+.54*Math.sin(p*5.71)+.38*Math.sin(p*9.54))*Math.exp(-10*t)
      +.48*noise*Math.exp(-37*Math.abs(t-.124));
    const env=Math.min(1,t/(call||hiss?.041:.004),(1-u)*10)*
      (call?.41+.59*bell:hiss?.36+.64*bell:Math.exp(-3.5*u));
    samples[i]=env*Math.tanh((call?.71*throat:(hiss?.2:.79)*Math.sin(p))+
      air*furnace+glass*crack);
  }
  return samples;
}

// Frost Tusk: two air columns for the trumpet, a padded footfall
// under the snow and short inharmonic cracks from the ice armour.
// Duration, root pitch, bell bend, air, ice resonance, level.
const tuskCalls={
  roar:[1.62,109,1.27,.17,.04,.41],land:[.81,49,-.46,.45,.26,.54],
  breath:[.47,93,.28,.94,0,.19],step:[.26,77,-.59,.44,.11,.21],
  flinch:[.36,178,-.62,.28,.14,.33],ftGore:[.38,115,.47,.36,.22,.36],
  ftScythe:[.48,163,-.32,.75,.38,.31],ftCrush:[.65,57,-.55,.52,.24,.43],
  ftThrow:[.51,198,-.64,.59,0,.35],ftPlant:[.53,68,-.47,.45,.3,.4],
  ftSeam:[.43,346,.38,.13,.84,.26],ftWind:[1.59,83,.59,.96,.05,.25],
  ftInhale:[.64,171,1.1,.73,.21,.29],ftBurst:[.89,61,-.52,.85,.67,.44],
  ftIvory:[.58,277,-.08,.2,.95,.33],ftGreave:[.41,98,-.49,.48,.76,.37],
  ftIcicle:[.54,496,.29,.12,1,.29]
};
const tuskGain=Object.fromEntries(Object.entries(tuskCalls).map(([k,v])=>[k,v[5]]));
function tuskPCM(key){
  const [len,hz,bend,air,ice]=tuskCalls[key];
  const out=new Float32Array(Math.round(24000*len));
  const horn=key==='roar'||key==='flinch',wind=key==='ftWind'||key==='breath'||key==='ftInhale';
  let seed=hz,low=0,mid=0,phase=0;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/len,bell=Math.sin(Math.PI*u);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low+=.058*(noise-low);mid+=.32*(noise-mid);
    phase+=Math.PI/12000*hz*(1+bend*(horn?bell:u)+.054*Math.sin(41*t));
    const call=Math.sin(phase+1.12*Math.sin(2*phase))+.48*Math.sin(phase*1.011)+.28*Math.sin(phase*3.01);
    const rush=(1.7*low+.65*(mid-low))*(1+.36*Math.cos(17*t));
    const crunch=Math.exp(-t*12)*noise+.53*Math.sin(phase*5.31)+.24*Math.sin(phase*8.24);
    const env=Math.min(1,t/(horn||wind?.038:.004),(1-u)*12)*
      (horn?.39+.61*bell:wind?.37+.63*bell:Math.exp(-3.6*u));
    out[i]=env*Math.tanh((horn?.71*call:wind?.14*Math.sin(phase):.83*Math.sin(phase)+.34*low)
      +air*rush+ice*crunch);
  }
  return out;
}

// Pangolin: low throat under an accelerating train of scale clicks.
// Duration, fundamental, pitch slope, plate rate, arc noise and gain.
const pangoCalls={
  roar:[1.41,68,.47,19,.21,.41], land:[.73,48,-.61,13,.17,.54],
  step:[.19,103,-.56,22,.07,.17], breath:[.42,159,.26,12,.36,.19],
  flinch:[.33,126,-.53,23,.12,.31], pgPlate:[.57,61,-.49,19,.11,.43],
  pgWhip:[.37,174,-.74,32,.38,.36], pgRake:[.32,221,-.63,16,.14,.33],
  pgRoll:[.68,78,.47,21,.18,.33], pgRim:[.44,133,-.51,26,.27,.42],
  pgBrake:[.55,84,-.68,15,.11,.36], pgSpark:[.24,409,1.31,29,.62,.25],
  pgBolt:[.46,99,-.53,34,.74,.37], pgArc:[.39,273,-.71,38,.72,.35],
  pgCrest:[.51,593,-.06,18,.18,.33], pgClaw:[.28,326,-.51,14,.09,.32],
  pgSpine:[.49,354,-.74,23,.54,.33]
};
const pangoGain=Object.fromEntries(Object.entries(pangoCalls).map(([k,v])=>[k,v[5]]));
function pangoPCM(key){
  const [duration,hz,slope,rate,charge]=pangoCalls[key];
  const out=new Float32Array(Math.round(24000*duration));
  const voice=key==='roar',breath=key==='breath',wheel=key==='pgRoll';
  let seed=hz,low=0,phase=0;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/duration;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low+=.19*(noise-low);
    const rise=Math.sin(Math.PI*u);
    phase+=Math.PI/12000*hz*(1+slope*(voice?rise:u)+.045*Math.sin(t*137));
    const cycle=(rate*t*(1+(wheel?.48:key==='pgBrake'?-.43:.04)*u))%1;
    const tooth=Math.exp(-8*cycle);
    const scale=tooth*(.69*Math.sin(phase*4.37)+.28*Math.sin(phase*7.62)+.61*noise);
    const throat=Math.sin(phase+.9*Math.sin(phase*2.02))+.42*Math.sin(phase*1.51);
    const arc=(noise-low)*charge*(.22+.94*Math.sin(phase*.65)**6);
    const env=Math.min(1,t/(voice||breath?.043:.004),(1-u)*10)*
      (voice?.32+.68*rise**2:wheel||breath?.46+.54*rise:Math.exp(-3*u));
    out[i]=env*Math.tanh(breath?2.17*low+.14*scale:
      throat*(voice?.81+.19*Math.sin(76*t):.69)+scale+arc+.66*low);
  }
  return out;
}

// A pair of throat pulses, rubbery suction and the short, pitched
// splash of webbed feet. Frequency, pitch slide, wetness and gain.
const toadCalls={
  roar:[1.32,82,.32,.24,.41],land:[.65,52,-.56,.75,.54],
  step:[.21,123,-.37,.81,.18],breath:[.39,168,.43,.91,.21],
  flinch:[.33,147,-.54,.24,.32],mtGulp:[.34,106,-.69,.42,.39],
  mtPalm:[.51,73,-.55,.83,.44],mtKick:[.37,107,-.67,.86,.36],
  mtCast:[.28,229,1.53,.69,.35],mtStick:[.31,296,-.78,.44,.37],
  mtLeap:[.48,76,1.06,.55,.36],mtBelly:[.74,53,-.48,.78,.49],
  mtPuff:[.29,182,1.08,.51,.32],mtHorn:[.43,345,-.25,.28,.34],
  mtClaw:[.35,476,-.43,.37,.32],mtSac:[.52,212,-.75,.81,.38]
};
const toadGain=Object.fromEntries(Object.entries(toadCalls).map(([k,v])=>[k,v[4]]));
function toadPCM(key){
  const [duration,hz,slide,wet]=toadCalls[key],out=new Float32Array(Math.round(24000*duration));
  const call=key==='roar',inhale=key==='breath',crack=key==='mtHorn'||key==='mtClaw';
  let seed=hz,air=0,phase=0,bubble=0;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/duration;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    air+=.23*(noise-air);
    const sac=Math.sin(Math.PI*(u<.42?u/.42:(u-.42)/.58))**2;
    const rasp=Math.sin(t*142+2*Math.sin(32*t));
    phase+=Math.PI/12000*hz*(1+slide*(call?sac:u)+(call?.12:.025)*rasp);
    bubble+=Math.PI/12000*(356+1160*(t*19%1)**3);
    const reed=Math.sin(phase+.62*Math.sin(phase*2))+.45*Math.sin(phase*3);
    const croak=reed*(call?.63+.37*rasp:.69);
    const drops=.42*Math.sin(bubble)*Math.exp(-4*(t*19%1));
    const shell=crack?.42*Math.sin(phase*3.71)+.36*(noise-air):0;
    const env=Math.min(1,t/(call||inhale?.043:.005),(1-u)*9)*
      (call?.23+.77*sac:inhale?.44+.55*u:Math.exp(-3.2*u));
    out[i]=env*Math.tanh((inhale?.12:.87)*croak+shell+wet*(1.93*air+drops));
  }
  return out;
}
const lanternCalls={
  roar:[1.36,98,572,.23,-.49,.41],land:[.61,67,430,.68,-.71,.54],
  step:[.23,156,514,.78,-.29,.12],breath:[.42,201,836,.72,.26,.17],
  flinch:[.36,153,1226,.42,-.42,.29],slPing:[.38,322,1328,.08,.54,.24],
  slRay:[2.4,123,744,.19,.62,.29],slShards:[.51,257,1573,.27,-.44,.35],
  slDrop:[.46,142,981,.41,-.68,.38],slPulse:[.69,81,562,.32,.45,.43],
  slHalo:[.78,108,867,.2,-.38,.35],slBite:[.27,109,1524,.32,-.71,.41],
  slDive:[.53,107,648,.83,.37,.33],slWake:[.57,82,427,.87,-.57,.37],
  slFan:[.35,172,954,.76,-.62,.34],slGlass:[.63,361,2055,.18,-.37,.31],
  slSilk:[.33,219,982,.83,-.35,.29],slMirror:[.56,265,1734,.33,-.6,.34]
};
const lanternGain=Object.fromEntries(Object.entries(lanternCalls).map(([key,v])=>[key,v[5]]));
function lanternPCM(key){
  const [duration,hz,note,water,sweep]=lanternCalls[key];
  const out=new Float32Array(Math.round(24000*duration));
  const call=key==='roar'||key==='breath',ray=key==='slRay';
  const glass=key==='slGlass'||key==='slShards'||key==='slMirror';
  let seed=note,low=0,body=0,high=0;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/duration;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    low+=.15*(seed/2147483648-1-low);
    const wobble=Math.sin((ray?12:28)*t+2*u*u);
    body+=Math.PI/12000*hz*(1+sweep*u+(call?.15:.026)*wobble);
    high+=Math.PI/12000*note*(1+.18*sweep*u+.012*wobble);
    const voice=Math.sin(body+.68*Math.sin(body*.51))+.38*Math.sin(body*2.01);
    const bell=Math.sin(high)+.46*Math.sin(high*1.489)+.24*Math.sin(high*2.703);
    const swell=ray?.76+.19*wobble:call?.72+.28*Math.sin(15*t):Math.exp(-3.4*u);
    const air=water*low*(1+.6*Math.sin(39*t+3*wobble));
    const ring=glass?.74*(.55+.45*Math.cos(74*t)):call?.17:ray?.24:.49*(1-water);
    const env=Math.min(1,t/(call?.055:.007),(1-u)*8);
    out[i]=env*Math.tanh(swell*(.48*voice+ring*bell+1.82*air));
  }
  return out;
}
const crabCalls={
  roar:[1.16,83,428,.37,.154,.41],land:[.72,51,278,.44,.089,.54],
  step:[.21,145,958,.35,.056,.17],breath:[.35,217,665,.84,.135,.23],
  flinch:[.31,129,731,.29,.073,.31],bcLock:[.38,94,562,.19,.109,.38],
  bcPrime:[.36,287,1549,.16,.076,.29],bcSalvo:[.61,74,409,.74,.053,.45],
  bcSnap:[.24,183,1890,.14,.037,.38],bcSlam:[.59,63,376,.4,.061,.44],
  bcLaunch:[.47,98,512,.39,.072,.41],bcSplash:[.68,68,305,.92,.049,.46],
  bcRun:[.46,126,881,.61,.083,.32],bcBrake:[.39,82,640,.77,.08,.35],
  bcSlash:[.43,153,961,.69,.101,.37],bcLens:[.32,381,2356,.41,.062,.32],
  bcChitin:[.42,215,1474,.16,.044,.38],bcStone:[.56,92,498,.26,.097,.41]
};
const crabGain=Object.fromEntries(Object.entries(crabCalls).map(([key,v])=>[key,v[5]]));
function crabPCM(key){
  const [len,hz,edge,wet,span]=crabCalls[key],out=new Float32Array(Math.round(24000*len));
  const bellow=key==='roar'||key==='breath',rattle=key==='bcRun'||key==='bcPrime'||key==='bcStone';
  let seed=edge,lo=0,body=0;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/len;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const white=seed/2147483648-1;
    lo+=.22*(white-lo);
    const count=Math.min(Math.floor(t/span),rattle?4:bellow?7:1),v=t-count*span;
    const click=Math.exp(-v*65)*(.91**count);
    const swell=bellow?Math.sin(Math.PI*u)**.68:Math.exp(-3.6*u);
    body+=Math.PI*2*hz/24000*(1+.43*click+.13*Math.sin(37*t)-.18*u);
    const throat=Math.sin(body)+.46*Math.sin(body*1.48)+.22*Math.sin(3*body);
    const ring=Math.sin(6.283185*edge*v)+.38*Math.sin(10.34*edge*v);
    const foam=lo*(.74+.26*Math.sin(77*t))+white*.14;
    const env=Math.min(1,t*500,(len-t)*62);
    out[i]=env*(swell*(throat*(.36-.23*wet)+foam*wet)+
      click*Math.min(1,v*850)*(.24*ring+.23*white));
  }
  return out;
}

// Dune Wyrm: air through three flaring reeds, sand rolling under the
// plates and a descending hollow resonance in the floor after the dive.
const wyrmCalls={
  roar:[1.41,84,910,.4],breath:[.47,184,2480,.17],flinch:[.31,243,1250,.26],
  step:[.24,116,1710,.14],land:[.69,69,358,.4],dwDive:[.91,102,690,.31],
  dwRise:[.57,78,560,.39],dwEcho:[.63,64,402,.37],dwBite:[.22,214,1870,.31],
  dwQuake:[.82,74,740,.37],dwWhip:[.34,167,2030,.31],dwRush:[.72,111,1150,.25],
  dwSpit:[.38,235,2630,.28],dwEnamel:[.39,521,3350,.31],
  dwSlate:[.42,262,1530,.32],dwBore:[.54,161,846,.31]
};
const wyrmGain=Object.fromEntries(Object.entries(wyrmCalls).map(([key,v])=>[key,v[3]]));
function wyrmPCM(key){
  const [len,hz,band]=wyrmCalls[key],pcm=new Float32Array(Math.round(len*24000));
  const hiss=key==='roar'||key==='flinch'||key==='breath';
  const grit=key==='dwDive'||key==='dwRush'||key==='step'||key==='dwSpit'||key==='dwWhip';
  const impact=key==='dwRise'||key==='dwEcho'||key==='dwQuake'||key==='land';
  let seed=band,bass=0,high=0,phase=0;
  for(let i=0;i<pcm.length;i++){
    const u=i/pcm.length,t=i/24000,tau=Math.PI*2,a=t*tau;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1;
    bass+=.048*(n-bass);high+=.49*(n-high);
    const air=high-bass,env=Math.sin(Math.PI*u);
    phase+=tau*hz*(hiss?.83+.65*env+.072*Math.sin(a*12):1.48-.91*u)/24000;
    let v;
    if(hiss){
      const reeds=Math.sin(phase)+.48*Math.sin(phase*1.53)+.29*Math.sin(phase*3.04);
      v=env**.63*((key==='breath'?.07:.36)*reeds+air*(.56+.29*Math.sin(a*9))+.12*env*Math.sin(a*band+5*air));
    }else if(grit){
      const scrape=.61+.38*Math.sin(a*(key==='dwDive'?19-8*u:9+8*u));
      v=env**.55*(scrape*air+.45*bass+.21*Math.sin(phase+2.7*air));
    }else if(impact){
      const crest=key==='dwQuake'?Math.cos(a/.42)**14:Math.exp(-4*u);
      v=(.46*Math.sin(phase)+.54*bass)*Math.exp(-2.8*u)+crest*(.58*air+.18*Math.sin(phase*2.1));
    }else{
      const rattle=Math.exp(-60*t)+.71*Math.exp(-87*Math.abs(t-.032))+.54*Math.exp(-88*Math.abs(t-.081));
      v=rattle*(.74*air+.26*Math.sin(a*band))+.33*Math.sin(phase)*Math.exp(-5*u)+
        .21*Math.sin(a*band*1.38)*Math.exp(-9*u);
    }
    pcm[i]=Math.tanh(v)*Math.min(1,t*680,(len-t)*128);
  }
  return pcm;
}

// Dune Scorpion: serrated plates rasp together, then a short hollow knock.
// Two asynchronous click trains distinguish the small feet from the jaws.
const scorpCalls={
  roar:[1.29,105,1690,.4],breath:[.39,146,1150,.17],flinch:[.32,246,2140,.27],
  step:[.18,291,2800,.16],land:[.66,62,440,.4],scClamp:[.43,87,624,.39],
  scSnap:[.21,214,1520,.33],scJab:[.34,445,2600,.3],scDrill:[.83,122,880,.31],
  scRake:[.38,162,1613,.27],scRush:[.59,90,782,.28],scBurst:[.52,74,342,.36],
  scIvory:[.36,660,2415,.3],scShell:[.45,312,1264,.32],scSac:[.49,175,840,.3]
};
const scorpGain=Object.fromEntries(Object.entries(scorpCalls).map(([key,v])=>[key,v[3]]));
function scorpPCM(key){
  const [len,hz,ring]=scorpCalls[key],pcm=new Float32Array(Math.round(len*24000));
  const cry=key==='roar'||key==='flinch', drill=key==='scDrill'||key==='scRush';
  const hiss=key==='breath'||key==='scRake'||key==='scSac'||key==='scJab';
  let seed=ring,low=0,mid=0,phase=0;
  for(let i=0;i<pcm.length;i++){
    const t=i/24000,u=i/pcm.length,tau=2*Math.PI,a=t*tau;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1;
    low+=.075*(n-low);mid+=.58*(n-mid);
    const air=mid-low,env=Math.sin(Math.PI*u),rate=drill?12+14*u:22-9*u;
    const tooth=Math.cos(a*rate*.5)**12;
    phase+=tau*hz*(cry?.74+env*.85:1.47-.82*u)/24000;
    let v;
    if(cry||drill){
      const throat=Math.sin(phase+.73*Math.sin(phase*2.04));
      v=(env**.58)*(.27*throat+.18*Math.sin(phase*.5)+.37*air+
        tooth*(.21*Math.sin(a*ring)+.51*air));
    }else if(hiss){
      const spray=key==='scSac'?Math.cos(a*11)**4:key==='scJab'?1-u:.45*tooth;
      v=env**.7*((.5+spray)*air+.28*low+.21*spray*Math.sin(phase));
    }else{
      const double=key==='step'?.039:key==='scClamp'?.026:.077;
      const clicks=Math.exp(-63*t)+.75*Math.exp(-79*Math.abs(t-double))+
        .4*Math.exp(-85*Math.abs(t-double*2.41));
      v=(.54*Math.sin(phase)+.43*low)*Math.exp(-5*u)+
        clicks*(.48*air+.29*Math.sin(ring*a)+.21*Math.sin(1.63*ring*a));
    }
    pcm[i]=Math.tanh(v)*Math.min(1,t*750,(len-t)*122);
  }
  return pcm;
}

// Gale Wing: a two-register falcon call above turbulent air. The return
// stroke whistles upwards; the talons scrape twice before the body lands.
const galeCalls={
  roar:[1.38,312,1460,.41],flinch:[.33,419,1820,.25],breath:[.47,218,993,.19],
  step:[.19,112,2380,.15],land:[.69,67,590,.4],gwSlice:[.48,178,650,.32],
  gwBack:[.41,266,910,.32],gwFan:[.31,142,1230,.29],gwBeak:[.23,323,1832,.3],
  gwQuill:[.56,595,2740,.31],gwStoop:[.73,452,1213,.26],gwCrash:[.61,81,307,.38],
  gwGold:[.53,819,1901,.31],gwShaft:[.37,275,1520,.32],gwTuft:[.29,188,2307,.26]
};
const galeGain=Object.fromEntries(Object.entries(galeCalls).map(([k,v])=>[k,v[3]]));
function galePCM(key){
  const [len,hz,ring]=galeCalls[key],pcm=new Float32Array(Math.round(len*24000));
  const cry=key==='roar'||key==='flinch',soft=key==='breath'||key==='gwTuft';
  const wing=key==='gwSlice'||key==='gwBack'||key==='gwFan'||key==='gwQuill'||key==='gwStoop';
  let seed=ring,phase=0,slow=0,fast=0;
  for(let i=0;i<pcm.length;i++){
    const u=i/pcm.length,t=i/24000,a=t*2*Math.PI;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    slow+=.11*(noise-slow);fast+=.53*(noise-fast);
    const air=fast-slow,env=Math.sin(Math.PI*u);
    const pitch=key==='roar'?.94+1.12*env+.085*Math.sin(a*9):
      key==='gwBack'?.74+1.4*u:1.6-1.13*u;
    phase+=2*Math.PI*hz*pitch/24000;
    let v;
    if(cry){
      const split=Math.sin(phase+.58*Math.sin(phase*2))+.52*Math.sin(phase*2.021);
      v=env**.58*(.48*split+.26*Math.sin(phase*.5)+.27*air)*(.81+.19*Math.cos(a*3));
    }else if(soft||wing){
      const flap=key==='gwQuill'?Math.cos(a*4)**4:key==='gwFan'?Math.cos(a*13)**2:1;
      const whistle=soft?0:.21*Math.sin(phase)+.09*Math.sin(phase*ring/hz);
      v=env**.65*(whistle+1.33*slow+.59*air)*(.57+.43*flap);
    }else{
      const scrape=Math.exp(-16*u)+(t>.047?.54*Math.exp(-69*(t-.047)):0);
      const chime=key==='gwGold',heavy=key==='land'||key==='gwCrash';
      v=scrape*(.57*air+.27*Math.sin(a*ring))+
        Math.exp(-3.9*u)*(chime?.44*Math.sin(a*hz)+.35*Math.sin(a*ring):
        .6*Math.sin(phase)+(heavy?1.46*slow:.36*noise));
    }
    pcm[i]=Math.min(1,t*230,(1-u)*30)*Math.tanh(v);
  }
  return pcm;
}
// Mutant: two detuned sheets of ice beat against the strained voice.
// Fractures travel upward in pitch; a snapped axe leaves a dry grip.
// Warrok: paired bone resonances, a rasping subharmonic and the short
// dry scrape of the haft. The cross cut answers at a higher pitch.
// Mossback: a rising bugle, split-hoof doublets on loam, and the
// two different resonators of the rack and the flowering wood.
const stagCalls={
  roar:[1.51,116,980,.41],breath:[.52,108,1380,.21],flinch:[.34,224,1570,.27],
  land:[.68,61,156,.44],step:[.22,103,516,.15],stagPaw:[.32,158,737,.26],
  stagHoof:[.46,81,387,.37],stagJab:[.28,236,1023,.32],stagRake:[.43,163,808,.31],
  stagRoot:[.29,94,433,.26],stagBud:[.40,392,587,.23],stagFlower:[.62,523,784,.29],
  stagRack:[.49,327,1714,.35],stagBark:[.38,138,603,.34],stagTuft:[.26,264,1823,.24]
};
const stagGain=Object.fromEntries(Object.entries(stagCalls).map(([k,v])=>[k,v[3]]));
function stagPCM(key){
  const [length,hz,ring]=stagCalls[key],data=new Float32Array(Math.round(length*24000));
  const cry=key==='roar',voice=cry||key==='flinch',air=key==='breath'||key==='stagTuft';
  const bud=key==='stagBud'||key==='stagFlower',rack=key==='stagJab'||key==='stagRack';
  const split=key==='step'||key==='stagHoof'||key==='land';
  let seed=ring,low=0,phase=0;
  for(let i=0;i<data.length;i++){
    const u=i/data.length,t=i/24000,a=t*2*Math.PI;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low+=.21*(noise-low);
    const pitch=cry?1+1.3*Math.sin(Math.PI*u**.72)+.054*Math.sin(a*7):voice?1.4-.81*u:
      bud?1:1.17-.53*u;
    phase+=2*Math.PI*hz*pitch/24000;
    let v;
    if(voice){
      const throat=Math.sin(phase+.36*Math.sin(phase*2))+.28*Math.sin(phase*4);
      v=Math.sin(Math.PI*u)**.63*(.52*throat+.16*Math.sin(phase*3)+.29*low);
    }else if(air){
      v=Math.sin(Math.PI*u)*(.89*low+.21*(noise-low)+.11*Math.sin(a*ring));
    }else if(bud){
      v=(.38*Math.sin(phase)+.26*Math.sin(a*ring)+.17*Math.sin(a*hz*2.008))*Math.exp(-3.4*u);
    }else{
      const second=split?.068:rack?.031:.108;
      const tap=Math.exp(-8*u)+(t>second?.74*Math.exp(-(t-second)*42):0);
      const wood=.31*Math.sin(a*ring)+.14*Math.sin(1.71*a*ring);
      v=tap*(.51*Math.sin(phase)+wood+.54*low);
      if(!split)v+=(rack?.36*noise:.59*low)*Math.exp(-3*u)*(.75+.25*Math.cos(a*38));
    }
    data[i]=Math.tanh(v)*Math.min(1,t*160,(1-u)*21);
  }
  return data;
}

// Weaver: a stridulating pair of mouthparts above a hollow shell.
// Stagger the feet; pitch slides up on stretched silk, down on impact.
const weaverTone={
  // seconds, cavity, scrape, pulses/second, wet mix, volume
  roar:[1.19,132,1980,26,.49,.41],land:[.63,65,615,12,.45,.54],
  step:[.17,251,1740,30,.46,.18],breath:[.37,214,1240,17,.88,.26],
  flinch:[.29,310,2460,42,.44,.3],wvPluck:[.48,387,1540,11,.07,.33],
  wvSpring:[.32,149,985,24,.42,.31],wvDrop:[.51,79,611,14,.54,.39],
  wvFang:[.24,321,2211,21,.19,.32],wvHook:[.39,109,945,18,.34,.39],
  wvSpill:[.55,126,533,31,.67,.32],wvSac:[.47,197,858,51,.65,.36],
  wvShell:[.44,211,1683,35,.51,.35],wvTooth:[.31,424,2394,27,.24,.33]
};
const weaverGain=Object.fromEntries(Object.entries(weaverTone).map(([k,v])=>[k,v[5]]));
function weaverPCM(key){
  const [len,hz,ring,rate,wet]=weaverTone[key],data=new Float32Array(Math.round(len*24000));
  const silk=key==='wvPluck',voice=key==='roar'||key==='breath'||key==='flinch';
  const liquid=key==='wvSac'||key==='wvSpill',rise=key==='wvSpring'||silk;
  let seed=hz,phase=0,noise=0;
  for(let i=0;i<data.length;i++){
    const t=i/24000,u=t/len;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const white=seed/2147483648-1;
    noise+=.32*(white-noise);
    const cycle=t*rate*(1-.22*u),a=cycle%1;
    const ratchet=Math.exp(-a*(voice?4:8));
    const pitch=rise?.68+.71*u:voice?.93+.28*Math.sin(7*u):1.19-.52*u;
    phase+=2*Math.PI*hz/24000*(pitch+(liquid?.54*Math.sin(8*cycle):.07*ratchet));
    const shell=Math.sin(phase)+.38*Math.sin(phase*(silk?1.503:2.07));
    const rasp=Math.sin(2*Math.PI*ring*t+.86*Math.sin(phase));
    const env=Math.min(1,t*(voice?46:610))*(1-u)**(voice?1.1:2.25);
    const click=(1-wet)*rasp+wet*(noise*1.7+.36*white);
    data[i]=env*(.38*shell*(1-wet*.74)+(.24+.48*ratchet)*click);
  }
  return data;
}

const warrokTone={
  roar:[1.54,47,337,.46,.41],land:[.74,46,183,.69,.54],
  step:[.26,59,155,.43,.23],breath:[.48,87,449,.95,.27],flinch:[.38,97,526,.44,.36],
  wrChop:[.54,77,827,.72,.41],wrHook:[.43,114,692,.78,.35],wrHaft:[.27,88,276,.48,.37],
  wrRift:[.61,69,532,.59,.41],wrSplit:[.51,139,1064,.77,.37],
  wrGuard:[.69,157,1301,.24,.33],wrCounter:[.56,65,321,.66,.42],
  wrBone:[.46,173,1631,.83,.4],wrHorn:[.42,139,711,.78,.41]
};
const warrokGain=Object.fromEntries(Object.entries(warrokTone).map(([k,v])=>[k,v[4]]));
function warrokPCM(key){
  const [len,hz,ring,air]=warrokTone[key],out=new Float32Array(Math.round(24000*len));
  const voice=key==='roar'||key==='flinch',breath=key==='breath',crack=key==='wrBone'||key==='wrHorn';
  let seed=ring,phase=0,low=0,mid=0,peak=.001;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/len,angle=t*2*Math.PI,decay=Math.exp(-6*u);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    low+=.12*(seed/2147483648-1-low);mid+=.57*(low-mid);
    const hiss=air*(low*1.6+(low-mid)*4);
    phase+=hz*2*Math.PI/24000*(voice?1.28-.58*u+.07*Math.sin(angle*8):1+.8*decay);
    const bow=Math.sin(Math.PI*u),grit=Math.sin(phase)+.44*Math.sin(phase*.5);
    const bone=Math.sin(angle*ring)+.45*Math.sin(angle*ring*1.58);
    const click=crack?Math.abs(Math.sin(angle*17))**8:1;
    const x=breath?hiss*bow:voice?
      (Math.tanh(2.2*grit)*.48+(.28*bone+hiss)*(.5+.5*Math.sin(phase)))*bow**.55:
      (.48*grit+.21*bone+hiss)*click*Math.exp(-3.9*u);
    out[i]=x*Math.min(1,i/120,(out.length-i-1)/430);
    peak=Math.max(peak,Math.abs(out[i]));
  }
  for(let i=0;i<out.length;i++)out[i]*=.76/peak;
  return out;
}

// Pumpkinhulk: hollow rind resonance and loose seeds rattling inside it.
// The returning trail climbs in pitch; a snapped haft loses its iron overtone.
// [seconds, body Hz, shell Hz, grit, gain]
const gourdTone={
  roar:[1.51,62,183,.46,.41],land:[.71,47,126,.61,.54],
  breath:[.44,85,211,.84,.22],step:[.23,61,155,.32,.17],flinch:[.39,106,287,.44,.28],
  gourdHammer:[.65,55,742,.39,.47],gourdHook:[.36,97,853,.74,.34],gourdStub:[.29,82,201,.23,.37],
  gourdSpit:[.43,117,392,.71,.31],gourdPop:[.32,162,516,.64,.32],gourdCoal:[.41,219,690,.72,.31],
  gourdRind:[.47,133,429,.86,.39],gourdIron:[.78,158,1793,.39,.4]
};
const gourdGain=Object.fromEntries(Object.entries(gourdTone).map(([k,v])=>[k,v[4]]));
function gourdPCM(key){
  const [len,hz,shell,grit]=gourdTone[key],out=new Float32Array(Math.round(24000*len));
  const howl=key==='roar'||key==='flinch',air=key==='breath';
  const metal=shell>700,crack=key==='gourdRind';
  let seed=shell,low=0,phase=0;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/len,w=2*Math.PI*t;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1;
    low+=.16*(n-low);
    phase+=2*Math.PI*hz*(1.52-.94*u+.11*Math.sin(w*6))/24000;
    const hollow=Math.sin(phase)+.54*Math.sin(phase*2.08)+.35*Math.sin(phase*3);
    const ring=Math.sin(shell*w)+.43*Math.sin(shell*w*1.47);
    const rattle=Math.max(0,Math.sin(w*31+2*Math.sin(w*7)))**6;
    const env=howl||air?Math.sin(Math.PI*u)**.74:Math.min(1,420*t)*(1-u)**1.7;
    const beat=howl?.65+.35*Math.sin(w*2.3):crack?.32+.68*rattle:1;
    const hiss=grit*(low*1.75+n*(.13+.6*rattle));
    out[i]=env*beat*Math.tanh(hiss+(air?.04:.42)*hollow+(metal?.31:air?.02:.13)*ring);
  }
  return out;
}
const mutantTone={
  roar:[1.42,81,657,.37,.41],land:[.68,55,313,.62,.54],
  step:[.18,99,972,.56,.17],breath:[.45,122,721,.91,.21],flinch:[.36,165,556,.3,.31],
  mutAxe:[.32,117,1389,.45,.35],mutHook:[.28,158,1641,.52,.33],mutGrip:[.24,90,213,.56,.32],
  mutCore:[.53,131,1108,.26,.37],mutRim:[.72,96,1864,.58,.39],
  mutShell:[.81,87,924,.47,.36],mutShatter:[.74,104,1966,.67,.43],
  mutHorn:[.37,182,675,.6,.35],mutBlade:[.61,143,2210,.47,.36]
};
const mutantGain=Object.fromEntries(Object.entries(mutantTone).map(([k,v])=>[k,v[4]]));
function mutantPCM(key){
  const [seconds,hz,bell,air]=mutantTone[key];
  const out=new Float32Array(Math.round(seconds*24000));
  const voice=key==='roar'||key==='flinch', hiss=key==='breath';
  const shards=['mutBlade','mutShatter','mutRim','mutShell'].includes(key);
  let seed=bell,low=0,phase=0;
  for(let i=0;i<out.length;i++){
    const t=i/24000,u=t/seconds;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1;
    low+=.16*(n-low);
    phase+=2*Math.PI*hz*(1.46-.76*u+.12*Math.sin(25*t))/24000;
    const tone=2*Math.PI*bell*t*(1+(shards?.24:.012)*u);
    const edge=(Math.sin(tone)+.69*Math.sin(tone*1.009)+.47*Math.sin(tone*1.73));
    const body=Math.sin(phase)+.51*Math.sin(phase*2.018)+.27*Math.sin(.5*phase);
    const cracks=shards?.38+.62*Math.cos(27*t+19*t*t)**8:1;
    const env=hiss||voice?Math.sin(Math.PI*u)**.67:Math.min(1,t*320)*(1-u)**1.65;
    const grit=air*(.38*(n-low)+low);
    const pulse=voice?.69+.31*Math.sin(phase*.42):1;
    out[i]=env*Math.tanh((hiss?0:voice?.51:.34)*body*pulse+cracks*(grit+(hiss?.018:voice?.068:.21)*edge));
  }
  return out;
}
const reaperGain={step:.15,breath:.21,flinch:.23,glassCut:.36,glassReturn:.35,glassClub:.4,
  glassPlant:.42,glassBloom:.34,bladeSnap:.34,crownSnap:.33,tailSnap:.36};
const emberGain={step:.16,breath:.22,flinch:.26,hornDrive:.39,ashFan:.42,fireTongs:.43};
const frostGain={step:.14,breath:.22,flinch:.26,iceFang:.36,iceCrack:.4,iceBreak:.42};
const boarGain={step:.135,breath:.25,flinch:.27,boarRoot:.44,boarKick:.4};
let cueSpecies;
const calls = new Map();
export function beastCue(mon,impact=false,rage=false) {
  if (!mon || !ctx || muted || audioHidden || !sfxOn || masterVolume<=0 || !ctx.createBuffer) return false;
  // The break message, not a generic hit or scenery destruction, owns this sound.
  if (typeof impact==='string' && shellCues[mon]===impact && ready.has(shellUrl)) {
    playMonsterBuffer(ready.get(shellUrl), {volume:1.08}, .09);
    return true;
  }
  const detail=typeof impact==='string';
  const gain=mon==='mole'?moleGain:mon==='goby'?gobyGain:mon==='eater'?eaterGain:mon==='owl'?owlGain:mon==='cobra'?cobraGain:mon==='shark'?sharkGain:mon==='mandrill'?mandrillGain:mon==='caiman'?caimanGain:mon==='scarab'?scarabGain:mon==='sickle'?sickleGain:mon==='chord'?chordGain:mon==='walrus'?walrusGain:mon==='lotus'?lotusGain:mon==='ram'?ramGain:mon==='opal'?opalGain:mon==='jade'?jadeGain:mon==='forge'?forgeGain:mon==='rime'?rimeGain:mon==='orchid'?orchidGain:mon==='bell'?hareGain:mon==='ray'?rayGain:mon==='atlas'?buoyGain:mon==='crane'?reedGain:mon==='moth'?lunarGain:mon==='golem'?quartzGain:mon==='hydra'?magmaGain:mon==='mammoth'?tuskGain:mon==='pangolin'?pangoGain:mon==='toad'?toadGain:mon==='lantern'?lanternGain:mon==='crab'?crabGain:mon==='wyrm'?wyrmGain:mon==='scorp'?scorpGain:mon==='gale'?galeGain:mon==='stag'?stagGain:mon==='weaver'?weaverGain:mon==='warrok'?warrokGain:mon==='ember'?gourdGain:mon==='frost'?mutantGain:mon==='boar'?mawGain:mon==='reaper'?reaperGain:mon==='legacy_ember'?emberGain:mon==='legacy_frost'?frostGain:mon==='bramble'?boarGain:null;
  if(detail && (!gain||!Object.hasOwn(gain,impact)))return false;
  if(detail && monVoices.size>=2 && (impact==='step'||impact==='breath'))return false;
  if(mon!==cueSpecies){calls.clear();cueSpecies=mon}
  const key=mon+':'+impact;
  if (!calls.has(key)) {
    const synth=mon==='mole'?molePCM:mon==='goby'?gobyPCM:mon==='eater'?eaterPCM:mon==='owl'?owlPCM:mon==='cobra'?cobraPCM:mon==='shark'?sharkPCM:mon==='mandrill'?mandrillPCM:mon==='caiman'?caimanPCM:mon==='scarab'?scarabPCM:mon==='sickle'?sicklePCM:mon==='chord'?chordPCM:mon==='walrus'?walrusPCM:mon==='lotus'?lotusPCM:mon==='ram'?ramPCM:mon==='opal'?opalPCM:mon==='jade'?jadePCM:mon==='forge'?forgePCM:mon==='rime'?rimePCM:mon==='orchid'?orchidPCM:mon==='bell'?harePCM:mon==='ray'?rayPCM:mon==='atlas'?buoyPCM:mon==='crane'?reedPCM:mon==='moth'?lunarPCM:mon==='golem'?quartzPCM:mon==='hydra'?magmaPCM:mon==='mammoth'?tuskPCM:mon==='pangolin'?pangoPCM:mon==='toad'?toadPCM:mon==='lantern'?lanternPCM:mon==='crab'?crabPCM:mon==='wyrm'?wyrmPCM:mon==='scorp'?scorpPCM:mon==='gale'?galePCM:mon==='stag'?stagPCM:mon==='weaver'?weaverPCM:mon==='warrok'?warrokPCM:mon==='ember'?gourdPCM:mon==='frost'?mutantPCM:mon==='boar'?mawPCM:null;
    const data=synth?synth(detail?impact:impact?'land':'roar'):voicePCM(mon,impact), buf=ctx.createBuffer(1,data.length,24000);
    buf.getChannelData(0).set(data);
    calls.set(key,buf);
  }
  const source=ctx.createBufferSource(), volume=ctx.createGain();
  const ray=mon==='lantern' && impact==='slRay';
  source.buffer=calls.get(key); source.playbackRate.value=ray?1:(rage?1.095:1)*(.967+.066*Math.random());
  volume.gain.value=detail?gain[impact]:impact?.54:rage?.49:.41;
  source.connect(volume);volume.connect(master);
  if(monVoices.size>=2){const old=monVoices.values().next().value;old.stop();monVoices.delete(old);}
  const v={ray,magma:mon==='hydra' && impact==='mhJet',snow:mon==='mammoth' && (impact==='ftWind'||impact==='ftInhale'),stop(){try{source.stop()}catch{} source.disconnect(); volume.disconnect()}};
  monVoices.add(v);source.onended=()=>{monVoices.delete(v);source.disconnect();volume.disconnect()};
  source.start();return true;
}
