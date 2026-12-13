import test from 'node:test';import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
const {MONSTERS,QUESTS,PREFIX,rollLoot,lootTable,questStars,UPG,TIERS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {MONSTER_SUPPORTS}=await import('../js/monster-supports.js');
const {BIOMES,ARMOR_COL,WPN_COL}=await import('../js/models.js');
const I=await import('../js/i18n.js');
const save={v:1,weapon:'gs',w:{gs:5,db:5,bow:5},armor:5,shards:0,mats:{},clears:{q8:{n:1,best:300}}};
const q12=QUESTS.find(q=>q.id==='q12');

// Crystal Reaper: original Blender-built monster (tools/crystal-reaper/build.py).
test('q12 unlocks after the Warrok hunt and hunts the reaper in the crystal cave',()=>{
 assert.deepEqual({mon:q12.mon,need:q12.need},{mon:'reaper',need:'q8'});
 const d=MONSTERS.reaper;assert.equal(d.actor,'CrystalReaper');assert.equal(d.biome,'crystal');assert.ok(BIOMES.crystal);
 assert.ok(MONSTER_SUPPORTS.CrystalReaper.length>4);assert.equal(PREFIX.reaper,'c');assert.equal(questStars(q12),4);
 assert.equal(UPG.length,TIERS.length);assert.equal(ARMOR_COL.length,TIERS.length);assert.equal(WPN_COL.length,TIERS.length);
});
test('reaper breaks crown, scythes and tail; each break pays its own material',()=>{
 const s=new Sim(q12,save,5);const names=new Set(s.mParts().map(p=>p.n));for(const n of ['head','arms','tail','legs'])assert.ok(names.has(n),n);
 const reach=s.sweepR();for(const part of ['head','arms','tail']){s.breakPart(part);assert.ok(s.drainEvents().some(e=>e.type==='break'&&e.part===part),part);}
 assert.ok(s.sweepR()<reach,'a cut tail shortens the tail sweep');
 const none=rollLoot(q12,{},()=>.1),all=rollLoot(q12,{head:true,arms:true,tail:true},()=>.1);
 assert.equal(none.c_blade,undefined);assert.equal(none.c_tail,undefined);assert.equal(all.c_blade,2);assert.equal(all.c_tail,2);assert.equal(all.c_horn,none.c_horn+1);
 const table=lootTable(q12).map(r=>r.k);assert.deepEqual(table,['c_hide','c_fang','c_horn','c_horn','c_blade','c_tail']);
 for(const k of Object.keys({...UPG[6].w,...UPG[6].a}))assert.match(k,/^c_/);
});
test('reaper names and attack labels exist in all three languages',()=>{
 const seen=new Set();for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['mon_reaper','t_crystal','m_c','p_blade','a_spit_crystal','a_swipe_scythe','a_stomp_scythe','a_sweep_tail'])assert.notEqual(I.t(k),k,lang+':'+k);seen.add(I.t('mon_reaper'));}
 assert.equal(seen.size,3);for(const label of Object.values(MONSTERS.reaper.atkLabel))assert.notEqual(I.t('a_'+label),'a_'+label);
});
test('CrystalReaper GLB: 13 clips, grounded, and authored breaks snap off once',async()=>{
 const h=MONSTERS.reaper.dims.h*2*MONSTERS.reaper.scale,a=buildMonsterActor('reaper',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','smash','spin','rush','leap','cast','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 assert.ok(w.ground()>-.05);const b=new T.Box3().setFromObject(a.root);assert.ok(Math.abs(b.max.y-b.min.y-h)<h*.15);
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.has(part));const tips=w.breaks.parts[part].tips;assert.ok(tips.length>0);
  const pieces=w.breaks.snap(part);assert.equal(pieces.length,tips.length);for(const t of tips)assert.equal(t.visible,false);
  for(const p of pieces)assert.ok(p.position.toArray().every(Number.isFinite)&&p.position.y>0);assert.deepEqual(w.breaks.snap(part),[]);}
 w.breaks.glow(true,false);w.breaks.glow(false,true);
 for(const state of ['idle','topple','dead'])w.sync({state,t:.5,dur:2},1/60);a.dispose();
});
