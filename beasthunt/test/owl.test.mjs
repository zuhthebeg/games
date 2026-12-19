import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q45');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q45e':'q45'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('DriftOwl: Atlas alone unlocks all eighteen side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'owl');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44','q45'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q45e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q45e'),{q22:{n:1},q45:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('owl','fire'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_owl','qs_q45','a_eaves','a_owl_peck','a_owl_slam','a_owl_glide',
      'brk_head_owl','brk_arms_owl','brk_tail_owl','tro_snowtuft'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_do_|m_do/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'snowtuft'),false);save.clears.q45={n:1};
  assert.equal(save.mats.do_blade,2);assert.ok(makeTrophy(save,'snowtuft'));assert.equal(wornTrophy(save),'snowtuft');
  assert.deepEqual([save.shards,save.mats.do_horn,save.mats.do_blade,save.mats.do_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'snowtuft'),false);
});
test('DriftOwl: all melee openers reach brow, wings, feet and tail at every size extreme',()=>{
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

test('DriftOwl: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('eaves');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.75*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<198;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.snowEaves(),s.snowEaves());
  }
  s.m.t=1.75*.85*ELITE.pace+.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.snowEaves(),s.snowEaves());
  copy.m.t=1.75*.85*ELITE.pace+.82;
  assert.equal(copy.snowEaves().lanes.length,2);
  copy.m.broke.tail=true;assert.equal(copy.snowEaves(),null);
});
test('DriftOwl: take shelter, then leave; each cut removes a hazard for both hunters',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('eaves');
      const w=1.75*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<111;tick++){
        s.m.t=w+tick/60+.000001;
        for(const p of [s.p,ally])Object.assign(p,{x:x*size,z:z*size,inv:0,state:'idle',hp:1000});
        const f=s.snowEaves();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.hot);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    assert.equal(run(0,11.99),0);assert.equal(run(0,12.01),-1);
    assert.equal(run(0,-1.99),0);assert.equal(run(0,-2.01),-1);
    for(const side of [-1,1]){
      assert.equal(run(side*2.39,5.3),0);assert.equal(run(side*2.39,5.3,'head'),-1);
      assert.equal(run(side*6.41,1),0);assert.equal(run(side*6.41,1,'arms'),-1);
      assert.equal(run(side*10.99,6,'head'),0);assert.equal(run(side*11.01,1),-1);
      assert.equal(run(side*2.41,5),68);assert.equal(run(side*6.39,5),68);
      assert.equal(run(side*4,5,'tail'),-1);
    }
  }
});
test('DriftOwl: both shelters work and damage cannot stack on a hunter who misses both beats',()=>{
  for(const sign of [-1,1])for(const dodge of [true,false]){
    const s=hunt();s.startMonAtk('eaves');
    for(const [t,x,hit] of [[1.76,0,true],[2.89,sign*4,false]]){
      Object.assign(s.p,{x:dodge?sign*4-x:x,z:5,inv:0,state:'idle',hp:1000});s.m.t=t;
      s.updMonAtk(.01,10,0,0,0);assert.equal(s.p.hp<1000,!dodge&&hit);
    }
  }
});
test('DriftOwl: rotated overlap respects invulnerability, locked yaw and in-flight cuts',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('eaves');
  const a=s.snowEaves();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  const at={x:Math.sin(a.yaw)*5.3,z:Math.cos(a.yaw)*5.3};
  Object.assign(s.p,at,{inv:0});Object.assign(ally,at,{inv:1,hp:1000});
  s.m.t=1.78;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
  s.m.t=1.9;assert.equal(s.snowEaves().beat,0);
  s.m.broke.arms=true;assert.equal(s.snowEaves().lanes.length,1);
  s.m.t=2.92;assert.equal(s.snowEaves().beat,1);
  s.m.broke.tail=true;assert.equal(s.snowEaves(),null);
});
test('DriftOwl: planted feet, extending wings and moving break targets',async()=>{
  const actor=buildMonsterActor('owl',5.53);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Hoarfrost')glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','clipped','topple','flinch','swipe','rush','smash','eaves']){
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
      sim.m.enr=enr;sim.startMonAtk('eaves');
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
      sample(1.325*r);const high=pos('Skull').y,raised=pos('WristR').y;
      sample(wind);assert.ok(glow.some(m=>m.emissiveIntensity>4));
      assert.ok(high-pos('Skull').y>.4);
      assert.ok(raised-pos('WristR').y>.48);
      sample(wind+1.12);assert.equal(glow.filter(m=>m.emissiveIntensity>4).length,1);
      assert.equal(w.current.getClip().name,'eaves');
      sim.m.broke.arms=true;sample(wind+.82);
      assert.equal(w.current.getClip().name,'clipped');
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
