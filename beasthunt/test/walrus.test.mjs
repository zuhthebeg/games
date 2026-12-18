import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q37');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q37e':'q37'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Walrus: Atlas alone unlocks all ten side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'walrus');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q37e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q37e'),{q22:{n:1},q37:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('walrus','thunder'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_walrus','qs_q37','a_breaker','a_walrus_hook','a_walrus_slam','a_walrus_slide',
      'brk_head_walrus','brk_arms_walrus','brk_tail_walrus','tro_reefcrown'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_rw_|m_rw/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'reefcrown'),false);save.clears.q37={n:1};
  assert.equal(save.mats.rw_blade,2);assert.ok(makeTrophy(save,'reefcrown'));assert.equal(wornTrophy(save),'reefcrown');
  assert.deepEqual([save.shards,save.mats.rw_horn,save.mats.rw_blade,save.mats.rw_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'reefcrown'),false);
});
test('Walrus: all melee openers reach the tusks, coral blades and fan at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the blade from the flank.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('Walrus: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('breaker');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.4*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<184;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.breakerFront(),s.breakerFront());
  }
  s.m.t=2.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.breakerFront(),s.breakerFront());
  copy.breakPart('tail');assert.equal(copy.breakerFront(),null);
});
test('Walrus: the wave cannot stack, turn back, or hit behind it or in the gap',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      if(part)s.breakPart(part);
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('breaker');
      const w=1.4*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<86;tick++){
        s.m.t=w+tick/60;
        for(const p of [s.p,ally])Object.assign(p,{x:x*s.def.scale,z,inv:0,state:'idle',hp:1000});
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000)hits.push(tick);
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    assert.ok(run(0,11)>run(0,5)&&run(0,5)>0);
    assert.ok(run(6.49,11)>0);assert.equal(run(-6.51,11),-1);
    assert.equal(run(1.7,11,'head'),-1);assert.ok(run(-1.72,11,'head')>0);
    assert.equal(run(0,10.01,'tail'),-1);assert.ok(run(0,9.99,'tail')>0);
    assert.equal(run(0,1),-1);assert.equal(run(0,19.01),-1);
    assert.equal(run(-3.64,5,'arms'),-1);assert.ok(run(3.62,5,'arms')>0);
  }
});
test('Walrus: roll through the crest and counter, do not stand still',()=>{
  for(const dodge of [false,true]){
    const s=hunt(1,'gs');s.p.z=8;s.startMonAtk('breaker');
    let rolled=false;
    for(let tick=1;tick<=198;tick++){
      s.step({p1:{moveZ:tick===98&&dodge?-127:0,dodge:tick===98&&dodge}});
      if(s.p.justRoll)rolled=true;
    }
    assert.equal(rolled,dodge);
    assert.equal(s.p.hp===1000,dodge);
    assert.equal(s.m.state,'atk');assert.equal(s.breakerFront(),null);
    if(dodge)assert.ok(s.p.z<4);
  }
});
test('Walrus: loaded contact centres, grounded belly, heave, glowing siphons, split tusks',async()=>{
  const actor=buildMonsterActor('walrus',5.26);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    let surf;
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Surf')surf=o.material});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','breaker']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.3,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.4*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('breaker');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.4+2*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(pos('Hips').distanceTo(hip)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      const tip=()=>new T.Box3().setFromObject(w.breaks.parts.head.tips[0],true).min.y;
      sample(1.08*r);assert.ok(tip()>1.4);
      sample(wind);assert.ok(surf.emissiveIntensity>3&&tip()<.1);
    }
    for(const [part,count] of [['head',2],['arms',2],['tail',2]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
