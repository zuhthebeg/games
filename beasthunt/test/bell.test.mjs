import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
const {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen}=await import('../js/data.js');
const {Sim,MA}=await import('../js/sim.js');
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
const I=await import('../js/i18n.js');
const q=questById('q29');
function hunt(size=1,weapon='kt',elite=false){
 const s=new Sim({...questById(elite?'q29e':'q29'),size},{weapon,w:{[weapon]:15},armor:15},34971);
 Object.assign(s.m,{x:0,z:0,yaw:0});
 Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
 return s;
}
test('BellHare: Atlas opens the hunt, independent elite, localized ears and wearable craft',()=>{
 assert.equal(q.mon,'bell');assert.equal(questOpen(q,{q25:{n:1}}),false);assert.ok(questOpen(q,{q26:{n:1}}));
 assert.ok(eliteOpen(questById('q26e'),{q22:{n:1},q26:{n:1}}));assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
 for(let i=0;i<3;i++){
  I.nextLang();
  for(const k of ['mon_bell','qs_q29','a_chime','brk_head_bell','brk_arms_bell','tro_charmbell'])assert.notEqual(I.t(k),k);
  for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_q_|m_q/);
 }
 const save={mats:rollLoot(q,{head:true,tail:true},()=>.1),shards:3200,clears:{}};
 assert.equal(makeTrophy(save,'charmbell'),false);save.clears.q29={n:1};
 const bells=save.mats.q_tail;assert.ok(makeTrophy(save,'charmbell'));assert.equal(wornTrophy(save),'charmbell');assert.equal(save.mats.q_tail,bells-1);
 assert.equal(makeTrophy(save,'charmbell'),false);
});
test('BellHare: every melee opener reaches ears, forepaws and tail even on king size',()=>{
 for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
  const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
  Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
  assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
 }
});
test('BellHare: triplet order, one hit per hunter, safe recovery, replay and part effects',()=>{
 for(const elite of [false,true])for(const cut of [null,'head','arms'])for(const i of [0,1,2]){
  const s=hunt(1,'kt',elite),copy=hunt(1,'kt',elite);
  if(cut)s.breakPart(cut);
  s.m.enr=elite;s.startMonAtk('chime');
  const W=MA.chime.w*(elite?.85*ELITE.pace:1);
  let hits=0;
  for(let tick=0;tick<193;tick++){
   if(tick===74)copy.restore(s.snapshot());
   for(const v of tick>=74?[s,copy]:[s]){
    v.m.t=tick/60;
    Object.assign(v.p,{x:2.39,z:13.6-5.1*i,inv:0,state:'idle'});
    const hp=v.p.hp;v.updMonAtk(1/60,11,2,0,0);
    assert.equal(v.m.yaw,0);
    if(v===s&&v.p.hp<hp){hits++;assert.ok(s.m.t>=W+.6*i&&s.m.t<W+.6*i+.25);}
   }
  }
  assert.equal(hits,cut==='arms'||(i===2&&cut==='head')?0:1);
  assert.equal(s.bellStamp(i),null);assert.deepEqual(copy.snapshot(),s.snapshot());
 }
});
test('BellHare: roll and side exit both evade, a broken ear removes a pending stamp',()=>{
 const s=hunt();s.startMonAtk('chime');s.m.t=1.57;
 Object.assign(s.p,{z:13.6,state:'roll',t:.03});
 const hp=s.p.hp;s.updMonAtk(1/60,13,0,0,0);assert.equal(s.p.hp,hp);
 s.m.t=2.2;Object.assign(s.p,{x:3,z:8.5,state:'idle'});s.updMonAtk(1/60,8,0,0,0);
 assert.equal(s.p.hp,hp);assert.ok(s.bellStamp(2));s.m.broke.head=true;assert.equal(s.bellStamp(2),null);
});
test('BellHare: real GLB clips, timing, floor, lit ears and snapping',async()=>{
 const a=buildMonsterActor('bell',5.1);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion,lights={};
 a.root.traverse(o=>{if(o.material)lights[o.material.name]=o.material});
 for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','chime']){
  const c=w.actions[k].getClip();assert.ok(c.tracks.length>4);
  for(let i=0;i<17;i++){
   w.mixer.stopAllAction();const ac=w.actions[k];ac.reset().play();ac.paused=true;ac.time=c.duration*i/17;w.mixer.update(0);w.ground();
   const box=new T.Box3().setFromObject(a.root,true);
   assert.ok(box.min.y>-.08&&box.max.y<6,k+':'+box.min.y+'..'+box.max.y);
  }
 }
 w.current=null;
 w.sync({state:'atk',ak:'chime',atk:MA.chime,t:1.55*.85*ELITE.pace,enr:true},0,ELITE.pace);
 assert.ok(lights.Peal.emissiveIntensity>2);
 for(const k of ['head','arms','tail']){assert.ok(w.breaks.snap(k).length);assert.equal(w.breaks.snap(k).length,0)}
 a.dispose();
});
test('BellHare: each hunter gets a separate hit cap across all three beats',()=>{
 const s=hunt(),other=s.addPlayer('second',{weapon:'gs',w:{gs:15},armor:15});
 other.hp=other.maxHp=1000;s.startMonAtk('chime');
 for(let i=0;i<3;i++){
  s.m.t=1.58+i*.6;
  for(const p of s.players)Object.assign(p,{x:p===other&&!i?4:0,z:13.6-i*5.1,inv:0,state:'idle'});
  const before=s.players.map(p=>p.hp);
  s.updMonAtk(1/60,8,0,0,0);
  assert.deepEqual(s.players.map((p,j)=>p.hp<before[j]),[i===0,i===1]);
 }
});
test('Q29 carillon: planted hocks, coil, three front contacts and separate ear recoil',async()=>{
 const a=buildMonsterActor('bell',5.1);await a.ready;
 try{
  assert.equal(a.status,'ready',a.error);
  const w=a.motion,node=k=>a.root.getObjectByName(k);
  const world=k=>node(k).getWorldPosition(new T.Vector3());
  const sample=(t,rate=1,enr=false,head=false)=>{
   w.sync({state:'atk',ak:'chime',atk:MA.chime,t,enr,broke:{head}},0,rate);
   return world('FistL').y;
  };
  sample(0);
  const anchors=['HeelL','HeelR'].map(world),back=world('Hips').y;
  sample(.56);
  assert.ok(world('Hips').y<back-.18);
  for(let frame=0;frame<276;frame++){
   sample(frame/60);
   for(const [i,n] of ['L','R'].entries()){
    assert.ok(world('Heel'+n).distanceTo(anchors[i])<.012,'hock drift at '+frame);
    assert.ok(world('Fist'+n).y>.35,'submerged wrist at '+frame);
   }
  }
  for(const [rate,enr] of [[1,false],[ELITE.pace,true]]){
   const first=MA.chime.w*rate*(enr?.85:1);
   for(const offset of [0,.6,1.2]){
    const t=first+offset;
    assert.ok(sample(t-.17,rate,enr)>1.22,'missing windup '+offset);
    assert.ok(sample(t,rate,enr)<.399,'late impact '+offset);
    const ear=node('CupL').quaternion.clone();
    sample(t+.13,rate,enr);
    assert.ok(ear.angleTo(node('CupL').quaternion)>.08,'stiff bell '+offset);
   }
  }
  for(const [part,count] of [['head',2],['arms',2],['tail',1]]){
   assert.equal(w.breaks.snap(part).length,count);
   assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));
   assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
  }
  assert.ok(sample(1.55+1.02,1,false,true)<.42,'phantom third lift');
  assert.ok(sample(3.6,1,false,true)<.4);
 }finally{a.dispose();}
});
