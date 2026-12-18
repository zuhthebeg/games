import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q36');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q36e':'q36'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Lotus: Atlas alone unlocks all nine side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'lotus');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q36e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q36e'),{q22:{n:1},q36:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('lotus','fire'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_lotus','qs_q36','a_germinate','a_lotus_trap','a_lotus_slam','a_lotus_dash',
      'brk_head_lotus','brk_arms_lotus','brk_tail_lotus','tro_dawnseed'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_ml_|m_ml/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'dawnseed'),false);save.clears.q36={n:1};
  assert.equal(save.mats.ml_blade,2);assert.ok(makeTrophy(save,'dawnseed'));assert.equal(wornTrophy(save),'dawnseed');
  assert.deepEqual([save.shards,save.mats.ml_horn,save.mats.ml_blade,save.mats.ml_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'dawnseed'),false);
});
test('Lotus: all melee openers reach the flower, thorns and pod at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the thorn from the flank.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('Lotus: the host plants every live hunter once, including on a late enraged elite packet',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;
  Object.assign(s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}}),{x:7,z:-10});
  s.addPlayer('dead',{weapon:'kt',armor:15,w:{kt:15}}).state='dead';
  s.startMonAtk('germinate');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};o.p.x=-10;
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.4*.85*ELITE.pace-.799);
  assert.deepEqual(o.m.buds,[[0,11],[7,-10]]);
  o.m.enr=false;o.m.x+=1;
  for(let tick=0;tick<184;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.lotusTraps(),s.lotusTraps());
  }
  s.m.t=2.35;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.lotusTraps(),s.lotusTraps());
  copy.breakPart('tail');assert.equal(copy.lotusTraps(),null);
  copy.startMonAtk('germinate');assert.ok(copy.lotusTraps());
  copy.m.t=1.88;assert.equal(copy.lotusTraps(),null);
});
test('Lotus: bounded roots, no double hit in a crowd, and narrower traps on all sizes',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      if(part)s.breakPart(part);
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      Object.assign(ally,{x:0,z:11,inv:0,hp:1000,maxHp:1000});
      s.m.enr=elite;s.startMonAtk('germinate');
      const w=1.4*(elite?.85*ELITE.pace:1);
      const hits=[];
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
    assert.equal(run(0,11),0);
    assert.equal(run(2.47,11),0);assert.equal(run(2.49,11),-1);
    assert.equal(run(2,11,'head'),-1);
    assert.equal(run(0,5,'tail'),-1);
    assert.equal(run(0,-.02),-1);assert.equal(run(1.35,5),-1);
    assert.equal(run(1.33,5),72);
    assert.equal(run(.69,5,'arms'),-1);assert.equal(run(.67,5,'arms'),72);
  }
});
test('Lotus: one real lateral roll evades both beats, standing in the bloom is punished',()=>{
  for(const dir of [-1,0,1]){
    const s=hunt(1,'gs');s.p.z=8;s.startMonAtk('germinate');
    let rolled=false;
    for(let tick=1;tick<=214;tick++){
      s.step({p1:{moveX:tick===73?dir*127:0,dodge:tick===73&&dir!==0}});
      if(s.p.justRoll)rolled=true;
    }
    assert.equal(rolled,dir!==0);
    assert.equal(s.p.hp===1000,dir!==0);
    assert.equal(s.m.state,'atk');assert.equal(s.lotusTraps(),null);
    if(dir)assert.ok(Math.abs(s.p.x)>4);
  }
});
test('Lotus: loaded contact centres, grounded roots, closing trap, pulsing stamens and snapped pod',async()=>{
  const actor=buildMonsterActor('lotus',6.14*.92);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    let pollen;
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Pollen')pollen=o.material});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','germinate','sterile']){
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
      sim.m.enr=enr;sim.startMonAtk('germinate');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const names=Array.from({length:6},(_,j)=>'Digit'+j),feet=names.map(pos);
      for(let tick=0;tick<=(wind+1.35+2.05*r)*60;tick+=3){
        sample(tick/60);
        names.forEach((k,i)=>assert.ok(pos(k).distanceTo(feet[i])<.01));
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      sample(.73*r);const low=pos('Maw').y;
      sample(wind);assert.ok(pollen.emissiveIntensity>3&&pos('Maw').y>low+.7);
      sample(wind+.74);const lifted=pos('Pod').y;
      sim.m.broke.tail=true;sample(wind+.74);
      assert.equal(w.current.getClip().name,'sterile');assert.ok(pos('Pod').y<lifted-.25);
    }
    for(const [part,count] of [['head',3],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
