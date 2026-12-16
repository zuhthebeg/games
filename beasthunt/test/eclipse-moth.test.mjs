import test from 'node:test';
import assert from 'node:assert/strict';
import { T,buildMonsterActor } from './monster-weapon-fixture.mjs';
const {questById,questOpen,eliteOpen,rollLoot,MONSTERS,lootTable}=await import('../js/data.js');
const {Sim,MA}=await import('../js/sim.js');
const dye=await import('../js/dye.js'), i18n=await import('../js/i18n.js');
const q=questById('q24'),save={v:1,weapon:'gs',w:{gs:15},armor:15,shards:0,mats:{},clears:{}};
function sim(){
 const s=new Sim(q,save,517);
 s.addPlayer('p2',save); Object.assign(s.m,{x:0,z:0,yaw:0});
 s.players.forEach((p,i)=>Object.assign(p,{x:i*5,z:10,hp:10000,maxHp:10000,inv:0}));
 return s;
}
function cast(s,key){
 s.startMonAtk(key);
 for(let i=0;i<100&&!s.m.zones;i++)s.step({});
 assert.ok(s.m.zones);return s.m.zones;
}
test('moth coda preserves existing elites, grants its own elite only on victory',()=>{
 assert.equal(questById("q23").mon,"stag");assert.ok(!questOpen(q,{q23:{n:1}}));
 assert.ok(!questOpen(q,{q21:{n:1}}));assert.ok(questOpen(q,{q22:{n:1}}));
 assert.ok(eliteOpen(questById('q22e'),{q22:{n:1}}));
 assert.ok(!eliteOpen(questById('q24e'),{q22:{n:1}}));
 assert.ok(eliteOpen(questById('q24e'),{q22:{n:1},q24:{n:1}}));
 for(let i=0;i<3;i++){
  i18n.nextLang();
  for(const k of ['mon_moth','qs_q24','a_eclipse','a_shuttle','dye_eclipse','weave_moon'])assert.notEqual(i18n.t(k),k);
  for(const {k} of lootTable(q)) assert.doesNotMatch(i18n.matName(k),/m_y|p_gem|undefined/);
 }
});
test('GLB: live animation clips, no fallback, 3 pairs of real breakable ornaments',async()=>{
 const actor=buildMonsterActor('moth',4.98);await actor.ready;assert.equal(actor.status,'ready',actor.error);
 const w=actor.motion;
 for(const key of ['idle','walk','run','swipe','smash','spin','roar','flinch','topple','dead','eclipse','shuttle']){
  assert.ok(w.actions[key],key);
  assert.ok(w.actions[key].getClip().tracks.length>2);
 }
 for(const key of ['eclipse','shuttle']){
  for(let j=0;j<15;j++){
   w.sync({state:'atk',ak:key,atk:MA[key],t:j*.2,broke:{}},.2);
   assert.equal(w.current,w.actions[key]);actor.root.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(actor.root,true);
   assert.ok(box.max.x-box.min.x>3 && box.max.x-box.min.x<13);
   assert.ok(box.min.y>-.12 && box.min.y<.2, String(box.min.y));
  }
 }
 for (const part of ['arms','head','tail']) {assert.equal(w.breaks.snap(part).length,2);assert.equal(w.breaks.snap(part).length,0)}
 actor.dispose();
});
test('eclipse: safe pupil swaps with dangerous annulus, snapshot replay identical',()=>{
 const s=sim();cast(s,'eclipse');const c=sim();c.restore(s.snapshot());
 for(const world of [s,c]){
  world.updZones(1.02);assert.equal(world.players[0].hp,10000);assert.ok(world.players[1].hp<10000);
  world.updZones(.85);assert.ok(world.players[0].hp<10000);
 }
 assert.deepEqual(s.snapshot(),c.snapshot());
});
test('wing break before either pulse spares the player at the centre',()=>{
 for(const late of [true,false]){
  const s=sim();cast(s,'eclipse');if(!late)s.breakPart('arms');s.updZones(1.02);if(late)s.breakPart('arms');if(s.m.zones)s.updZones(.85);
  assert.equal(s.players[0].hp,10000);assert.equal(s.m.zones,undefined);
 }
});
test('cross stitch leaves only one strand after tail break; no duplicate centre',()=>{
 for(const cut of [false,true]){
  const s=sim();s.m.broke.tail=cut;const zs=cast(s,'shuttle');
  assert.equal(zs.length,cut?7:13);assert.equal(zs.filter(z=>z.d>1.2).length,1);
  assert.equal(s.mParts().filter(p=>p.n==='tail').length,cut?0:4);
 }
});
test('one hunt can pay for dye, never double debit',()=>{
 const inv={mats:rollLoot(q,{arms:true,tail:true},()=>.2)};
 assert.ok(dye.weaveMoon(inv));assert.equal(dye.wornDye(inv,0),'eclipse');
 const old=structuredClone(inv);assert.ok(!dye.weaveMoon(inv));assert.deepEqual(inv,old);
 assert.ok(!dye.weaveMoon({mats:rollLoot(q,{},()=>.2)}));
});
test('each co-op owner applies only its own half of the mark',()=>{
 const s=sim();cast(s,'eclipse');
 for(const localId of ['p1','p2']){
  const c=sim();c.restore(s.snapshot());c.network={localId,role:'owner'};
  c.updZones(1.02);
  assert.equal(c.players[0].hp,10000);
  assert.equal(c.players[1].hp<10000,localId==='p2');
  c.updZones(.86);
  assert.equal(c.players[0].hp<10000,localId==='p1');
 }
});
