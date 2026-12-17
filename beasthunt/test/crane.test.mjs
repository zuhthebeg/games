import test from 'node:test';
import assert from 'node:assert/strict';
import { T, buildMonsterActor } from './monster-weapon-fixture.mjs';
const { questById, questOpen, eliteOpen, lootTable, ELITE }=await import('../js/data.js');
const { Sim, MA }=await import('../js/sim.js');
const I=await import('../js/i18n.js');
const q=questById('q25');
test('crane follows the moth, never relocks the existing elite and has translated loot',()=>{
 assert.equal(q.mon,'crane');
 assert.ok(!questOpen(q,{q22:{n:1}}));
 assert.ok(questOpen(q,{q24:{n:1}}));
 const clears={q22:{n:1},q24:{n:1}};
 assert.ok(eliteOpen(questById('q24e'),clears));
 assert.ok(!eliteOpen(questById('q25e'),clears));
 assert.ok(eliteOpen(questById('q25e'),{...clears,q25:{n:1}}));
 for(let i=0;i<3;i++){
  I.nextLang();
  for(const key of ['a_twinpeck','mon_crane','qs_q25','a_crane_step','a_crane_snap','a_crane_fan'])assert.notEqual(I.t(key),key);
  for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/m_r|undefined|n_r_/);
 }
});
test('authored crane: animated skeleton, grounded feet, separate crest, wing and tail breaks',async()=>{
 const actor=buildMonsterActor('crane',4.96);await actor.ready;assert.equal(actor.status,'ready',actor.error);
 const w=actor.motion,atk=MA.twinpeck;
 for(const key of ['idle','walk','run','swipe','smash','spin','rush','roar','flinch','topple','dead','twinpeck'])assert.ok(w.actions[key].getClip().tracks.length>2,key);
 for(const pace of [1,ELITE.pace])for(const enr of [true,false]){
  for(const beat of [0,.6]){
   const t=atk.w*pace*(enr?.85:1)+beat;
   const m={state:'atk',ak:'twinpeck',atk,t,enr,broke:{}};
   w.sync(m,.016,pace);assert.equal(w.current,w.actions.twinpeck);
   const time=()=>w.current.time/w.current.getClip().duration*3.2;
   assert.ok(Math.abs(time()-atk.w-beat)<.001);
   const box=new T.Box3().setFromObject(actor.root,true);
   assert.ok(box.min.y>-.12 && box.min.y<.24,String(box.min.y));
   m.broke.head=true;w.sync(m,.016,pace);
   if(beat)assert.ok(time()<atk.w+.31);
  }
 }
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.snap(part).length);assert.equal(w.breaks.snap(part).length,0)}
 actor.dispose();
});
function hunt(){
 const s=new Sim(q,{weapon:'kt',w:{kt:15},armor:15},523);
 Object.assign(s.m,{x:0,z:0,yaw:0});Object.assign(s.p,{x:0,z:3,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
 s.startMonAtk('twinpeck');return s;
}
function beat(s,t){
 s.m.t=MA.twinpeck.w+t;s.updMonAtk(1/60,3,0,0,1);
}
test('two separate hits; flanking, early and mid-attack crest breaks',()=>{
 for(const mode of ['normal','early','late','side','behind']){
  const s=hunt(),p=s.p;
  if(mode==='early')s.m.broke.head=true;
  if(mode==='side')p.x=2;
  if(mode==='behind')p.z=-2;
  beat(s,-.1);assert.equal(p.hp,1000);
  beat(s,.001);const hp=p.hp;
  assert.equal(hp<1000,!['side','behind'].includes(mode));
  if(mode==='late')s.m.broke.head=true;
  p.inv=0;beat(s,.59);assert.equal(p.hp,hp);
  beat(s,.61);assert.equal(p.hp<hp,mode==='normal');
  assert.equal(s.m.fired,['early','late'].includes(mode)?1:2);
 }
});
test('front parry covers the second beak hit in local and co-op owner simulations; no unlimited hold',()=>{
 for(const owner of [false,true])for(const t of [.04,.05,.16,.27,.28]){
  const s=hunt(),p=s.p;
  if(owner)s.network={role:'owner',localId:p.id};
  Object.assign(p,{state:'guard',t});beat(s,.001);
  if(t<.05||t>.27){assert.ok(p.hp<1000);continue}
  assert.equal(p.hp,1000);assert.ok(p.counter && p.cur.riposte);
  p.dodgeSafe-=.61;beat(s,.61);assert.equal(p.hp,1000);
 }
});
