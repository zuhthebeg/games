import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q34');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q34e':'q34'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Opal: Atlas alone unlocks all seven side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'opal');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q34e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q34e'),{q22:{n:1},q34:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('opal','poison'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_opal','qs_q34','a_helix','a_opal_pinch','a_opal_slam','a_opal_jet',
      'brk_head_opal','brk_arms_opal','brk_tail_opal','tro_whorl'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_on_|m_on/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'whorl'),false);save.clears.q34={n:1};
  assert.equal(save.mats.on_blade,2);assert.ok(makeTrophy(save,'whorl'));assert.equal(wornTrophy(save),'whorl');
  assert.deepEqual([save.shards,save.mats.on_horn,save.mats.on_blade,save.mats.on_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'whorl'),false);
});
test('Opal: all melee openers reach the lens, hooks and mirror at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the hook from outside the mantle.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('Opal: world heading, rage clock and late warning are independent of local movement',()=>{
  const s=hunt(1,'kt',true),owner=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=2.96;
  s.startMonAtk('helix');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  owner.network={role:'owner',localId:owner.p.id};
  owner.p.x=-14;
  const result=owner.receiveMonsterEvent(e,e.startTick+150);
  assert.ok(result.compressed<=1.4*.85*ELITE.pace-.799);
  assert.ok(!owner.opalSweep().active);
  owner.m.enr=false;
  for(let tick=0;tick<184;tick++){
    s.m.t=owner.m.t=tick/60;
    assert.deepEqual(owner.opalSweep(),s.opalSweep());
    if(tick<50)owner.updMonAtk(1/60,12,-1,0,0);
  }
  s.m.t=2.3;const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.opalSweep(),s.opalSweep());
  copy.breakPart('tail');assert.equal(copy.opalSweep(),null);
  copy.startMonAtk('helix');assert.equal(copy.opalSweep().rear,false);
});
test('Opal: forward and reflected light sweep only the warned annulus',()=>{
  for(const elite of [false,true])for(const size of [.82,1.24]){
    function run(angle,r,part,roll=false){
      const s=hunt(size,'kt',elite);
      if(part)s.breakPart(part);
      s.m.enr=elite;s.m.yaw=2.933;s.startMonAtk('helix');
      const wind=MA.helix.w*(elite?.85*ELITE.pace:1);
      s.m.enr=false;
      const [x,z]=s.mPt(r*Math.sin(angle),r*Math.cos(angle));
      Object.assign(s.p,{x,z,state:roll?'roll':'idle',t:.04});
      const hp=s.p.hp;
      let hits=0;
      for(let tick=-9;tick<=91;tick++){
        s.m.t=wind+tick/60;
        const before=s.p.hp;
        s.updMonAtk(1/60,9,0,0,0);
        if(s.p.hp<before){
          hits++;assert.ok(tick>=0&&tick<90);
          assert.ok(Math.abs(Math.sin(angle-(tick/45-1)*Math.PI*.3))<=Math.sin(.125)+1e-6);
          assert.ok(s.opalSweep().active);
        }
      }
      assert.equal(s.opalSweep().active,false);
      assert.ok(hits<=1);return hp-s.p.hp;
    }
    for(const a of [-1.04,-.43,0,.5,1.04]){
      assert.ok(run(a,5.01)>0);
      assert.equal(run(a,4.99),0);
      assert.ok(run(a,16.99)>0);
      assert.equal(run(a,17.01),0);
      assert.ok(run(a+Math.PI,8)>0);
      assert.equal(run(a+Math.PI,8,'tail'),0);
      assert.ok(run(a,8,'tail')>0);
      assert.ok(run(a,9.99,'arms')>0);
      assert.equal(run(a,10.01,'arms'),0);
      assert.equal(run(a,6,null,true),0);
    }
    assert.equal(run(1.08,9),0);assert.equal(run(-1.08,9),0);
    const weaker=run(0,8,'head');
    assert.ok(run(0,8)>weaker&&weaker>0);
  }
});
test('Opal: both hunters take one contact on opposite sides, not another hit during recovery',()=>{
  const s=hunt(),other=s.addPlayer('second',{weapon:'gs',w:{gs:15},armor:15});
  other.hp=other.maxHp=1000;s.startMonAtk('helix');
  for(const t of [1.45,2.13,2.16,2.24,2.86,3.52]){
    s.m.t=t;
    for(const p of s.players)Object.assign(p,{x:0,z:p===other?-12:7,inv:0,state:'idle'});
    const before=s.players.map(p=>p.hp);
    s.updMonAtk(1/60,7,0,0,0);
    assert.deepEqual(s.players.map((p,j)=>p.hp<before[j]),[t===2.13,t===2.13]);
  }
});
test('Opal: GLB actions stay grounded, plant four feet, light and retract on both clocks',async()=>{
  const actor=buildMonsterActor('opal',5.4);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,lights={},pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    actor.root.traverse(o=>{if(o.isMesh)lights[o.material.name]=o.material});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','helix','dimcoil']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<23;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/23;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.012&&box.min.y<.05&&box.max.y<5.86,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,wind=1.4*(enr?.85:1)*rate;
      const sample=(t,tail=false)=>w.sync({state:'atk',ak:'helix',atk:MA.helix,t,enr,coilEnr:enr,broke:{tail}},0,rate);
      sample(0);
      const names=['FootFL','FootFR','FootAL','FootAR'],feet=names.map(pos);
      for(let tick=0;tick<230;tick++){
        sample(tick/60);
        names.forEach((k,i)=>assert.ok(pos(k).distanceTo(feet[i])<.009,k+' drift at '+tick));
      }

      sample(.35*wind);assert.ok(pos('Skull').y<1.76);
      sample(wind);assert.ok(lights.Beam.emissiveIntensity>3);
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('helix');
      for(let tick=0;tick<=(wind+1.5+1.9*(enr?.85:1)*rate)*60;tick+=3){
        sim.m.t=tick/60;sample(sim.m.t);
        const arms=sim.mParts().filter(p=>p.n==='arms');
        for(const side of ['L','R']){
          const tip=actor.root.getObjectByName('BRK_arms_tip'+side);
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(arms.some(p=>Math.hypot(v.x-p.x,v.z-p.z)<p.r),side+': '+tick);
        }
        const head=sim.mParts().find(p=>p.n==='head');
        const v=new T.Box3().setFromObject(actor.root.getObjectByName('BRK_head_tip'),true).getCenter(new T.Vector3());
        assert.ok(Math.hypot(v.x-head.x,v.z-head.z)<head.r);
        const mirror=sim.mParts().filter(p=>p.n==='tail');
        const b=new T.Box3().setFromObject(actor.root.getObjectByName('BRK_tail_tip'),true).getCenter(new T.Vector3());
        assert.ok(mirror.some(p=>Math.hypot(b.x-p.x,b.z-p.z)<p.r));
      }
      sample(wind,true);assert.equal(w.current.getClip().name,'dimcoil');
      sample(wind+1.5+.71*rate*(enr?.85:1));assert.ok(pos('Skull').y<1.81);
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
