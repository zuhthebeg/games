import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q30');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q30e':'q30'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Orchid: Atlas alone unlocks all three side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'orchid');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q30e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q30e'),{q22:{n:1},q30:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('orchid','fire'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_orchid','qs_q30','a_shear','a_orchid_jab','a_orchid_slam','a_orchid_dash',
      'brk_head_orchid','brk_arms_orchid','brk_tail_orchid','tro_lotus'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_n_|m_n/);
  }
  const save={mats:rollLoot(q,{arms:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'lotus'),false);save.clears.q30={n:1};
  assert.equal(save.mats.n_blade,2);assert.ok(makeTrophy(save,'lotus'));assert.equal(wornTrophy(save),'lotus');
  assert.deepEqual([save.shards,save.mats.n_horn,save.mats.n_blade,save.mats.n_tail],[0,0,0,1]);
  assert.equal(makeTrophy(save,'lotus'),false);
});
test('Orchid: all melee openers reach the crest, blades and bud at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});
test('Orchid: each break changes the corresponding lane, including on elite replay',()=>{
  for(const elite of [false,true])for(const part of [null,'head','arms','tail'])for(const i of [0,1,2]){
    const s=hunt(1,'kt',elite),copy=hunt(1,'kt',elite);
    if(part)s.breakPart(part);
    s.m.enr=elite;s.m.yaw=.65;s.startMonAtk('shear');
    const wind=MA.shear.w*(elite?.85*ELITE.pace:1);
    const [x,z]=s.mPt([-1.93,1.93,0][i],10);
    let hits=0;
    for(let tick=0;tick<202;tick++){
      if(tick===70)copy.restore(s.snapshot());
      for(const v of tick>=70?[s,copy]:[s]){
        v.m.t=tick/60;
        Object.assign(v.p,{x,z,inv:0,state:'idle'});
        const hp=v.p.hp;
        v.updMonAtk(1/60,10,2,0,0);
        assert.equal(v.m.yaw,.65);
        if(v===s&&v.p.hp<hp){
          hits++;const t=s.m.t-wind-(i===2?.95:0);
          assert.ok(t>=0&&t<.22);assert.ok(v.orchidLane(i).active);
        }
      }
    }
    assert.equal(hits,(i===2?part==='head'||part==='tail':part==='arms')?0:1);
    assert.equal(s.orchidLane(i),null);assert.deepEqual(copy.snapshot(),s.snapshot());
  }
});
test('Orchid: step out, roll, cut the pending thrust or stay close to a clipped bud',()=>{
  const s=hunt();s.startMonAtk('shear');
  const hp=s.p.hp;
  for(const [t,x] of [[1.54,0],[2.46,-3.4]]){
    s.m.t=t;s.p.x=x;s.updMonAtk(1/60,11,0,0,0);assert.equal(s.p.hp,hp);
  }
  Object.assign(s.p,{x:0,state:'roll',t:.03});
  s.updMonAtk(1/60,11,0,0,0);assert.equal(s.p.hp,hp);
  assert.ok(s.orchidLane(2));s.m.broke.head=true;assert.equal(s.orchidLane(2),null);
  const other=hunt();other.breakPart('tail');other.startMonAtk('shear');
  other.m.t=2.46;other.p.z=4;other.updMonAtk(1/60,4,0,0,0);assert.ok(other.p.hp<hp);
});
test('Orchid: one contact per player, even when crossing from a flank into the second blow',()=>{
  const s=hunt(),other=s.addPlayer('second',{weapon:'gs',w:{gs:15},armor:15});
  other.hp=other.maxHp=1000;s.startMonAtk('shear');
  for(const t of [1.52,2.46,2.6]){
    s.m.t=t;
    for(const p of s.players)Object.assign(p,{x:p!==other&&t<2?3.4:0,z:7,inv:0,state:'idle'});
    const before=s.players.map(p=>p.hp);
    s.updMonAtk(1/60,7,0,0,0);
    assert.deepEqual(s.players.map((p,j)=>p.hp<before[j]),[t===1.52,t===2.46]);
  }
});
test('Orchid: GLB actions stay grounded, plant four feet, light and retract on both clocks',async()=>{
  const actor=buildMonsterActor('orchid',5.16);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,lights={},pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    actor.root.traverse(o=>{if(o.isMesh)lights[o.material.name]=o.material});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','shear']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<23;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/23;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.012&&box.min.y<.05&&box.max.y<6,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,wind=1.5*(enr?.85:1)*rate;
      const sample=(t,head=false)=>w.sync({state:'atk',ak:'shear',atk:MA.shear,t,enr,broke:{head}},0,rate);
      sample(0);
      const names=['PadFL','PadFR','PadHL','PadHR'],feet=names.map(pos);
      for(let tick=0;tick<230;tick++){
        sample(tick/60);
        names.forEach((k,i)=>assert.ok(pos(k).distanceTo(feet[i])<.009,k+' drift at '+tick));
      }
      sample(.39*wind);assert.ok(pos('Hips').y<1);
      sample(.86*wind);assert.ok(pos('BladeL').y>3.6);
      sample(wind);assert.ok(lights.Pollen.emissiveIntensity>2&&pos('BladeL').y<2);
      sample(wind+.95);assert.ok(lights.Nectar.emissiveIntensity>2&&pos('Mask').y<2.4);
      for(let i=0;i<55;i++){
        sample(wind+.65+i/60,true);assert.ok(pos('Mask').y>2.7&&lights.Nectar.emissiveIntensity<1);
      }
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
