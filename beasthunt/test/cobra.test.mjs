import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q44');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q44e':'q44'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('SunCobra: Atlas alone unlocks all seventeen side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'cobra');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q44e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q44e'),{q22:{n:1},q44:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('cobra','ice'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_cobra','qs_q44','a_sundial','a_cobra_fang','a_cobra_slam','a_cobra_glide',
      'brk_head_cobra','brk_arms_cobra','brk_tail_cobra','tro_suneye'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_sun_|m_sun/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'suneye'),false);save.clears.q44={n:1};
  assert.equal(save.mats.sun_blade,2);assert.ok(makeTrophy(save,'suneye'));assert.equal(wornTrophy(save),'suneye');
  assert.deepEqual([save.shards,save.mats.sun_horn,save.mats.sun_blade,save.mats.sun_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'suneye'),false);
});
test('SunCobra: all melee openers reach crown, hood, coil and tail at every size extreme',()=>{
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

test('SunCobra: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('sundial');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.4*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<198;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.sunDial(),s.sunDial());
  }
  s.m.t=2.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.sunDial(),s.sunDial());
  copy.m.t=1.4*.85*ELITE.pace+.82;
  assert.equal(copy.sunDial().axes.length,2);
  copy.m.broke.arms=true;assert.equal(copy.sunDial(),null);
});
test('SunCobra: three bearings, one hit per hunter per cast; each cut changes a distinct beat',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('sundial');
      const w=1.4*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<111;tick++){
        s.m.t=w+tick/60+.000001;
        for(const p of [s.p,ally])Object.assign(p,{x:x*size,z:z*size,inv:0,state:'idle',hp:1000});
        const f=s.sunDial();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.hot);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    assert.equal(run(0,12.49),0);assert.equal(run(0,12.51),-1);
    assert.equal(run(0,-5.2),96);assert.equal(run(0,-5.2,'tail'),-1);
    for(const side of [-1,1]){
      assert.equal(run(side*5,5.3),0);assert.equal(run(side*5,5.3,'head'),-1);
      assert.equal(run(side*6.5,1),48);assert.equal(run(side*6.5,1,'arms'),-1);
      assert.equal(run(side*2,6,'head'),0);
    }
  }
});
test('SunCobra: one damage budget even if a hunter moves into all three flares',()=>{
  const s=hunt();s.startMonAtk('sundial');
  for(const [t,x,z,hit] of [[1.41,0,5,true],[2.21,-5,0,false],[3.01,0,-5,false]]){
    Object.assign(s.p,{x,z,inv:0,state:'idle',hp:1000});s.m.t=t;
    s.updMonAtk(.01,10,0,0,0);assert.equal(s.p.hp<1000,hit);
  }
});
test('SunCobra: rotated overlap respects invulnerability, locked yaw and in-flight cuts',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('sundial');
  const a=s.sunDial();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  const at={x:Math.sin(a.yaw)*5.3,z:Math.cos(a.yaw)*5.3};
  Object.assign(s.p,at,{inv:0});Object.assign(ally,at,{inv:1,hp:1000});
  s.m.t=1.42;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
  s.m.t=1.9;assert.equal(s.sunDial().beat,1);
  s.m.broke.arms=true;assert.equal(s.sunDial(),null);
  s.m.t=2.92;assert.equal(s.sunDial().beat,2);
  s.m.broke.tail=true;assert.equal(s.sunDial(),null);
});
test('SunCobra: planted coil, flaring hood, matched crown and moving rattle',async()=>{
  const actor=buildMonsterActor('cobra',5.53);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    const glow=[];
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Sunfire')glow.push(o.material)});
    for(const k of ['idle','walk','run','roar','dead','shaded','topple','flinch','swipe','rush','smash','sundial']){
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
      sim.m.enr=enr;sim.startMonAtk('sundial');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.8+2*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      sample(1.08*r);const high=pos('Skull').y;
      sample(wind);assert.ok(glow.some(m=>m.emissiveIntensity>4));
      assert.ok(high-pos('Skull').y>.4);
      sample(wind+.82);assert.ok(glow.filter(m=>m.emissiveIntensity>4).length===2);
      assert.equal(w.current.getClip().name,'sundial');
      sim.m.broke.arms=true;sample(wind+.82);
      assert.equal(w.current.getClip().name,'shaded');
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
