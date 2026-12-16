import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
const {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen}=await import('../js/data.js');
const {Sim,MA}=await import('../js/sim.js');
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
const I=await import('../js/i18n.js');
const q=questById('q28');
function hunt(size=1,weapon='kt',elite=false){
 const s=new Sim({...questById(elite?'q28e':'q28'),size},{weapon,w:{[weapon]:15},armor:15},34971);
 Object.assign(s.m,{x:0,z:0,yaw:0});
 Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
 return s;
}
test('GlassRay: Atlas opens the hunt, independent elite, localized lamps and wearable craft',()=>{
 assert.equal(q.mon,'ray');assert.equal(questOpen(q,{q25:{n:1}}),false);assert.ok(questOpen(q,{q26:{n:1}}));
 assert.ok(eliteOpen(questById('q26e'),{q22:{n:1},q26:{n:1}}));assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
 for(let i=0;i<3;i++){
  I.nextLang();
  for(const k of ['mon_ray','qs_q28','a_refraction','brk_head_ray','brk_arms_ray','tro_halo'])assert.notEqual(I.t(k),k);
  for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_i_|m_i/);
 }
 const save={mats:rollLoot(q,{head:true,arms:true},()=>.1),shards:3200,clears:{}};
 assert.equal(makeTrophy(save,'halo'),false);save.clears.q28={n:1};
 const lenses=save.mats.i_blade;assert.ok(makeTrophy(save,'halo'));assert.equal(wornTrophy(save),'halo');assert.equal(save.mats.i_blade,lenses-1);
 assert.equal(makeTrophy(save,'halo'),false);
});
test('GlassRay: every melee opener reaches either lamp even on king size',()=>{
 for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms']){
  const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
  Object.assign(s.p,{x:c.x,z:c.z+c.r+.86,yaw:Math.PI});
  assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
 }
});
test('GlassRay: lamp-specific lanes, no wind damage, one hit cap, safe recovery and snapshot replay',()=>{
 for(const elite of [false,true])for(const cut of [null,'head','arms'])for(const x of [-4,4]){
  const s=hunt(1,'kt',elite);
  if(cut)s.breakPart(cut);
  s.p.x=x;s.m.enr=elite;s.startMonAtk('refraction');
  const W=MA.refraction.w*(elite?.85*ELITE.pace:1);
  let hits=0;
  const copy=hunt(1,'kt',elite);
  for(let i=0;i<=108;i++){
   s.m.t=W+i/60-.1;
   if(i===48)copy.restore(s.snapshot());
   for(const v of i>=48?[s,copy]:[s]){
    v.m.t=s.m.t;Object.assign(v.p,{x,z:11,inv:0,state:'idle'});
    const hp=v.p.hp;v.updMonAtk(1/60,11,0,0,0);
    if(v===s&&v.p.hp<hp){hits++;assert.ok(s.m.t>=W+(x>0?.72:0));}
   }
  }
  assert.equal(hits,cut===(x<0?'head':'arms')?0:1);
  assert.equal(s.raySheet(1),null);assert.deepEqual(copy.snapshot(),s.snapshot());
 }
});
test('GlassRay: real GLB clips, timing, floor, independent lit organs and snapping',async()=>{
 const a=buildMonsterActor('ray',2.392);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion,lights={};
 a.root.traverse(o=>{if(o.material)lights[o.material.name]=o.material});
 for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','spin','rush','smash','refraction']){
  const c=w.actions[k].getClip();assert.ok(c.tracks.length>4);
  for(let i=0;i<17;i++){
   w.mixer.stopAllAction();const ac=w.actions[k];ac.reset().play();ac.paused=true;ac.time=c.duration*i/17;w.mixer.update(0);w.ground();
   const box=new T.Box3().setFromObject(a.root,true);
   assert.ok(box.min.y>-.08&&box.max.y<6,k+':'+box.min.y+'..'+box.max.y);
  }
 }
 w.current=null;
 w.sync({state:'atk',ak:'refraction',atk:MA.refraction,t:.55,enr:true},0,ELITE.pace);
 assert.ok(lights.Azure.emissiveIntensity>lights.Rose.emissiveIntensity);
 for(const k of ['head','arms','tail']){assert.ok(w.breaks.snap(k).length);assert.equal(w.breaks.snap(k).length,0)}
 a.dispose();
});
test('GlassRay: a roll beats contact, tail cut reduces sweep and dual break removes folds',()=>{
 const s=hunt();s.startMonAtk('refraction');s.m.t=1.93;
 const f=s.raySheet(0);
 Object.assign(s.p,{x:f.x+Math.sin(f.yaw)*8,z:f.z+Math.cos(f.yaw)*8,state:'roll',t:.03});
 const hp=s.p.hp;s.updMonAtk(1/60,8,0,0,0);assert.equal(s.p.hp,hp);
 const r=s.sweepR();s.breakPart('tail');assert.ok(s.sweepR()<r);
 s.breakPart('arms');s.breakPart('head');
 for(let i=0;i<30;i++){assert.ok(s.pickAttack(10,0));assert.notEqual(s.m.ak,'refraction');}
});
