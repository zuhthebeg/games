import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q47');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q47e':'q47'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('SailGoby: Atlas alone unlocks all twenty side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'goby');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45','q46','q47'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q47e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q47e'),{q22:{n:1},q47:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('goby','thunder'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_goby','qs_q47','a_spawnfoam','a_goby_snap','a_goby_slap','a_goby_skip',
      'brk_head_goby','brk_arms_goby','brk_tail_goby','tro_tidefin'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_sg_|m_sg/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'tidefin'),false);save.clears.q47={n:1};
  assert.equal(save.mats.sg_blade,2);assert.ok(makeTrophy(save,'tidefin'));assert.equal(wornTrophy(save),'tidefin');
  assert.deepEqual([save.shards,save.mats.sg_horn,save.mats.sg_blade,save.mats.sg_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'tidefin'),false);
});
test('SailGoby: all melee openers reach bill, spurs, pelvic fins and tail at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm']){
    for(const lock of [true,false])for(const part of ['head','arms','tail','legs']){
      const h=hunt(size,weapon);
      for(const c of h.mParts().filter(c=>c.n===part)){
        const s=hunt(size,weapon);
        const a=c.x?-Math.sign(c.x)*Math.PI/2:part==='tail'?0:Math.PI;
        s.p.lock=lock;
        // The lock ray is the camera input, independent of the hunter's yaw.
        s.p.input.aimYaw=a;
        Object.assign(s.p,{x:c.x-Math.sin(a)*(c.r+.86),z:c.z-Math.cos(a)*(c.r+.86),yaw:a});
        const label=[size,weapon,part,c.x,lock].join(':');
        if(lock)assert.equal(s.aimPart().n,part,label);
        assert.ok(s.meleeHit(WTYPES[weapon].light[0]),label);
        assert.ok(s.m.brk[part]>0,label);
      }
    }
  }
});

test('SailGoby: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('spawnfoam');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.75*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<198;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.foamBurst(),s.foamBurst());
  }
  s.m.t=1.75*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.foamBurst(),s.foamBurst());
  copy.m.t=1.75*.85*ELITE.pace+.82;
  assert.equal(copy.foamBurst().dots.length,3);
  copy.m.broke.arms=true;assert.equal(copy.foamBurst().dots.length,1);
  copy.m.broke.tail=true;assert.equal(copy.foamBurst(),null);
});
test('SailGoby: leave the pool and return; cuts remove specific hazards for both hunters',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      s.p.z=6*size;
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('spawnfoam');
      const w=1.75*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<111;tick++){
        s.m.t=w+tick/60+.000001;
        for(const p of [s.p,ally])Object.assign(p,{x:x*size,z:z*size,inv:0,state:'idle',hp:1000});
        const f=s.foamBurst();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.hot);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    assert.equal(run(0,3.051),0);assert.equal(run(0,3.049),-1);
    assert.equal(run(0,4.581,'head'),0);assert.equal(run(0,4.579,'head'),-1);
    for(const side of [-1,1]){
      assert.equal(run(side*5.209,5.36),68);assert.equal(run(side*5.211,5.36),-1);
      assert.equal(run(side*3.24,5.36,'arms'),-1);
      assert.equal(run(side*3.24,5.36,'tail'),68);
    }
    assert.equal(run(0,11.589),68);assert.equal(run(0,11.591),-1);
    assert.equal(run(0,9.52,'tail'),-1);assert.equal(run(0,9.52,'arms'),68);
  }
});
test('SailGoby: mark the initial target, not a dodge; single damage ledger',()=>{
  for(const sign of [-1,1])for(const dodge of [true,false]){
    const s=hunt();s.p.x=sign;s.p.z=6;s.startMonAtk('spawnfoam');
    for(const [t,x,hit] of [[1.76,0,true],[2.89,sign*3.24,false]]){
      Object.assign(s.p,{x:sign+(dodge?sign*3.24-x:x),z:6,inv:0,state:'idle',hp:1000});s.m.t=t;
      assert.equal(s.foamBurst().x,sign);
      s.updMonAtk(.01,10,0,0,0);assert.equal(s.p.hp<1000,!dodge&&hit);
    }
  }
});
test('SailGoby: rotated landing respects invulnerability, locked yaw and in-flight cuts',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('spawnfoam');
  const a=s.foamBurst();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  const at={x:a.x,z:a.z};
  Object.assign(s.p,at,{inv:0});Object.assign(ally,at,{inv:1,hp:1000});
  s.m.t=1.78;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
  s.m.t=1.9;assert.equal(s.foamBurst().beat,0);
  s.m.broke.head=true;assert.equal(s.foamBurst().dots[0].r,1.42);
  s.m.t=2.92;assert.equal(s.foamBurst().beat,1);
  s.m.broke.arms=true;const [far]=s.foamBurst().dots;
  assert.ok(Math.abs(far.x-a.x-Math.sin(a.yaw)*3.52)<1e-6);
  assert.ok(Math.abs(far.z-a.z-Math.cos(a.yaw)*3.52)<1e-6);
  s.m.broke.tail=true;assert.equal(s.foamBurst(),null);
});
test('SailGoby: pelvic contact, rowing fins and moving break targets',async()=>{
  const actor=buildMonsterActor('goby',5.162);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Brine')glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','stillwater','topple','flinch','swipe','rush','smash','spawnfoam']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.3,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.75*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('spawnfoam');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.4+2.05*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      sample(1.04*r);const high=pos('Skull').y,raised=pos('PalmR').y;
      sample(1.37*r);assert.ok(glow.some(m=>m.emissiveIntensity>4));
      sample(wind);
      assert.ok(high-pos('Skull').y>.3);
      assert.ok(raised-pos('PalmR').y>.48);
      sample(wind+.82);assert.equal(glow.filter(m=>m.emissiveIntensity>4).length,2);
      assert.equal(w.current.getClip().name,'spawnfoam');
      sim.m.broke.tail=true;sample(wind+.82);
      assert.equal(w.current.getClip().name,'spawnfoam');
      sim.m.broke.arms=true;sample(wind+.82);
      assert.equal(w.current.getClip().name,'stillwater');
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
