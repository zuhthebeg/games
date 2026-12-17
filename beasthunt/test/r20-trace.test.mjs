import {LEGACY_QUESTS} from './legacy-quests.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';import {Sim} from '../js/sim.js';import {QUESTS as _liveQuests} from '../js/data.js';import {frozenSim} from './frozen-source.mjs';import {WeaponSoundView} from '../js/weapon-sound.js';
const historic=JSON.parse(fs.readFileSync(new URL('./r20-traces.json',import.meta.url))),current=JSON.parse(fs.readFileSync(new URL('./main-training-traces.json',import.meta.url)));
function trace(Type,weapon,seed,combat,audio=false){const save={weapon,w:{gs:1,db:1,bow:1},armor:1},s=new Type(LEGACY_QUESTS[0],save,seed),h=createHash('sha256'),v=audio?new WeaponSoundView(()=>{}):null;for(let i=0;i<1200;i++){s.step({p1:{aimYaw:0,moveZ:i<250?127:0,...(combat?{light:i%50===0,heavy:i%300===0,heavyHeld:i%300<110,attackHeld:false,roll:i%200===150}:{})}});const es=s.drainEvents();h.update(JSON.stringify([s.snapshot(),es]));if(v){v.begin(es);for(const e of es)if(e.type==='sound')v.event(e,s.players,s.p,s.tick,s.arrows);v.update(s.p,s.p,false);}}v?.dispose();return {sha256:h.digest('hex'),hp:s.p.hp,monsterHP:s.m.hp};}
// The simultaneous A+B replay now queues B: GS charges at step 33, bow
// at 21 and DB links to quick at 15. Noncombat and historic data stay frozen.
const comboCombat=JSON.parse(fs.readFileSync(new URL('./combo-v2-combat.json',import.meta.url)));
test('R20 production anatomy explicit HP/full snapshot-event digests: 10800 ticks; audio observational',()=>{for(const w of ['gs','db','bow'])for(const seed of [1,42,999]){const expected=comboCombat[w+':'+seed];assert.deepEqual(trace(Sim,w,seed,true),expected);assert.deepEqual(trace(Sim,w,seed,true,true),expected);}});
test('R20 production anatomy noncombat 10800 ticks: explicit HP/full snapshot-event digests',()=>{for(const w of ['gs','db','bow'])for(const seed of [1,42,999])assert.deepEqual(trace(Sim,w,seed,false),current.noncombat[w+':'+seed]);});
// Additional historic combat isolation guard, never substituted into the
// production anatomy gates above. Preserve every original golden byte too.
const {Sim:Baseline}=await frozenSim('cb8087b9');
// Recoverable health (2026-12-17) is newer than every frozen source: the historic guards replay without it.
class LegacyAnatomySim extends Sim {constructor(q,save,seed){super(q,save,seed);this.noRed=true;const old=new Baseline(q,save,seed);this.def=old.def;this.m=old.m;}}
test('historic R20 anatomy: all original HP and 10800-tick snapshot/event golden assertions retained',()=>{for(const w of ['gs','db','bow'])for(const seed of [1,42,999]){const expected=historic.traces[w+':'+seed];assert.deepEqual(trace(LegacyAnatomySim,w,seed,true),expected);assert.deepEqual(trace(LegacyAnatomySim,w,seed,true,true),expected);}});
test('historic R20 anatomy noncombat 10800 ticks remain exact frozen R19 source/data',async()=>{const {Sim:Old}=await frozenSim('2b8f8e32');for(const w of ['gs','db','bow'])for(const seed of [1,42,999])assert.deepEqual(trace(LegacyAnatomySim,w,seed,false),trace(Old,w,seed,false));});
