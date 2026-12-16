import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
const {MONSTERS,QUESTS,WTYPES,questById,questOpen,eliteOpen,lootTable,ELITE}=await import('../js/data.js');
const {Sim,MA}=await import('../js/sim.js');
const I=await import('../js/i18n.js');
const q=questById('q26');
function hunt(size=1,weapon='kt'){
 const s=new Sim({...q,size},{weapon,w:{[weapon]:15},armor:15},859);
 Object.assign(s.m,{x:0,z:0,yaw:0});
 Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
 return s;
}
test('Atlas: twice previous maximum nominal height; q25 opens it without relocking old elites',()=>{
 const height=d=>d.dims.h*d.scale*2;
 assert.equal(q.mon,'atlas');
 assert.ok(Math.abs(height(MONSTERS.atlas)-2*Math.max(...QUESTS.filter(a=>a.mon!=='atlas').map(a=>height(MONSTERS[a.mon]))))<1e-6);
 assert.ok(!questOpen(q,{q24:{n:1}}));assert.ok(questOpen(q,{q25:{n:1}}));
 const clears={q22:{n:1},q25:{n:1}};
 assert.ok(eliteOpen(questById('q25e'),clears));assert.ok(!eliteOpen(questById('q26e'),clears));
 for(let i=0;i<3;i++){
  I.nextLang();
  for(const k of ['mon_atlas','qs_q26','a_highwater','a_atlas_step','brk_arms_atlas'])assert.notEqual(I.t(k),k);
  for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/m_t|undefined|n_t_/);
 }
});
test('Atlas: GLB loads, feet stay grounded, beacon charges, crest, crystal paws and rudder detach',async()=>{
 const actor=buildMonsterActor('atlas',11.34);await actor.ready;assert.equal(actor.status,'ready',actor.error);
 const w=actor.motion;
 for(const key of ['idle','walk','run','swipe','smash','spin','rush','roar','flinch','topple','dead','highwater'])assert.ok(w.actions[key].getClip().tracks.length>2,key);
 const signals=[];actor.root.traverse(o=>{if(o.material?.name==='Signal')signals.push(o.material)});
 assert.ok(signals.length);const base=signals[0].emissiveIntensity;
 for(const pace of [1,ELITE.pace])for(const enr of [false,true]){
  const atk=MA.highwater,t=atk.w*pace*(enr?.85:1);
  for(let i=0;i<=8;i++){
   w.sync({state:'atk',ak:'highwater',atk,t:t*i/8,enr,broke:{}},.016,pace);
   const box=new T.Box3().setFromObject(actor.root,true);
   assert.ok(box.min.y>-.14&&box.min.y<.26,String(box.min.y));
  }
  assert.ok(signals[0].emissiveIntensity>=base*3);
  assert.ok(Math.abs(w.current.time/w.current.getClip().duration-1.92/3.6)<.001);
 }
 w.sync({state:'idle'},.016);assert.equal(signals[0].emissiveIntensity,base);
 for(const k of ['head','arms','tail']){assert.ok(w.breaks.snap(k).length);assert.equal(w.breaks.snap(k).length,0)}
 actor.dispose();
});
test('Atlas: all melee classes reach the low beak and paws even at king size',()=>{
 for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms']){
  const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
  Object.assign(s.p,{x:c.x,z:c.z+c.r+.86,yaw:Math.PI});
  assert.ok(s.meleeHit(WTYPES[weapon].light[0]),[size,weapon,part].join(':'));
  assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
 }
});
function wave(){
 const s=hunt();s.startMonAtk('highwater');s.m.t=1.93;s.updMonAtk(.016,11,0,0,0);
 assert.equal(s.m.zones.length,1);return s;
}
test('Atlas: outbound hit once and the returning wave once; early or late crystal break suppresses only the return',()=>{
 for(const cut of [-1,0,125,150]){
  const s=wave();let hits=0;
  for(let i=0;i<260;i++){
   if(i===cut)s.breakPart('arms');
   const p=s.p,prev=p.hp;p.inv=0;p.state='idle';
   if(s.m.zones)s.updZones(1/60);
   if(prev>p.hp)hits++;
  }
  assert.equal(hits,cut===-1?2:1,'cut '+cut);assert.ok(!s.m.zones);
 }
});
test('Atlas: wave keeps impact origin and hit history across snapshot restore',()=>{
 const s=wave();for(let i=0;i<118;i++)s.updZones(1/60);
 const b=hunt();b.restore(s.snapshot());
 for(const sim of [s,b]){
  sim.m.x=28;assert.equal(sim.m.zones[0].x,0);assert.ok(sim.m.zones[0].v<0);
  for(let i=0;i<89;i++)sim.updZones(1/60);
 }
 assert.deepEqual(b.snapshot(),s.snapshot());
});
