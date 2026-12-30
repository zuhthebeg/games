import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,ELITE,lootTable,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
import * as I from '../js/i18n.js';
const q=questById('q73');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q73e':'q73'),size},{weapon,w:{[weapon]:15},armor:15},34972);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Eclipse Snail: accessible after Atlas, all languages and distinct materials',()=>{
  assert.equal(q.mon,'snail');assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(questById('q73e').mon,'snail');
  assert.equal(elemMult('snail','ice'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_snail','qs_q73','a_starwheel','a_snail_bite','a_snail_stamp',
      'brk_head_snail','brk_arms_snail','brk_tail_snail'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_esn_|m_esn/);
  }
});

test('Starwheel: fixed perpendicular rays, step onto spent lane, head, tail, sails, invulnerability',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const rage of [false,true]){
    function pulse(angle,r,broke={},roll=false){
      const s=hunt(size,'gs',elite),m=s.m;
      m.enr=rage;Object.assign(m.broke,broke);s.startMonAtk('starwheel');
      const w=m.atk.w*(rage?.85:1)*(elite?ELITE.pace:1);
      const result=[];
      for(const age of [-.13,.02,.12,.6,1.4,1.53,1.72]){
        Object.assign(s.p,{x:r*Math.sin(angle)*s.def.scale,z:r*Math.cos(angle)*s.def.scale,inv:0,state:roll?'roll':'idle',t:.01});
        m.t=w+age;
        const before=s.p.hp;
        s.updMonAtk(1/60,r,angle,0,0);
        assert.ok(Math.abs(m.yaw)<1e-8);
        result.push(before-s.p.hp);
      }
      return result;
    }
    const first=pulse(0,9),right=pulse(Math.PI/2,9),diag=pulse(Math.PI/4,9);
    assert.deepEqual(first.map(Boolean),[false,true,false,false,false,false,false]);
    assert.deepEqual(right,first);
    assert.deepEqual(diag.map(Boolean),[false,false,false,false,true,false,false]);
    for(const hits of [pulse(0,16),pulse(Math.PI/8,9),pulse(Math.PI/4,8,{tail:true}),
          pulse(Math.PI/2,9,{arms:true}),pulse(0,7,{},true)])assert.ok(hits.every(x=>x===0),String(hits));
    assert.ok(pulse(0,8,{head:true})[1]<first[1]);
    assert.deepEqual(pulse(0,9,{arms:true}),first);
  }
});

test('Starwheel: live break during second charge clears the warning and its hit',()=>{
  const s=hunt();s.startMonAtk('starwheel');
  s.m.t=2.33;assert.equal(s.sunField()?.beat,2);
  s.m.broke.tail=true;assert.equal(s.sunField(),null);
  s.m.t=3.06;Object.assign(s.p,{x:6,z:6});const hp=s.p.hp;
  s.updMonAtk(1/60,8,0,0,0);assert.equal(s.p.hp,hp);
});
test('Glass Snail: approach, rig, authored breaks and ground across the attack',async()=>{
  const s=hunt();s.p.z=23;
  for(let i=0;i<600&&!s.m.last;i++)s.step({p1:{}});
  assert.equal(s.m.last,'starwheel');
  const actor=buildMonsterActor('snail',s.def.dims.h*2);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion;
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','starwheel']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<16;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/16;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.025&&box.min.y<(k==='dead'||k==='topple'?.36:1.25)&&box.max.y<7.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    const sim=hunt();sim.startMonAtk('starwheel');
    for(let tick=0;tick<=303;tick+=5){
      sim.m.t=tick/60;w.sync(sim.m,0,1);
      const parts=sim.mParts();
      for(const id of ['head','tail','arms'])for(const tip of w.breaks.parts[id].tips){
        const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
        assert.ok(parts.some(p=>p.n===id&&Math.hypot(p.x-v.x,p.z-v.z)<p.r),id+':'+tick+' '+v.toArray());
      }
    }
  }finally{actor.dispose()}
});
test('Snail: solar dial stays targetable through bite, stomp and double discharge recovery',async()=>{
  for(const [size,elite,rage] of [[.82,false,false],[1.24,true,true],[1,true,false]]){
    const s=hunt(size,'hm',elite), actor=buildMonsterActor('snail',s.def.dims.h*2*s.def.scale);
    await actor.ready;
    try{
      const w=actor.motion, m=s.m, pace=elite?ELITE.pace:1;
      m.enr=rage;
      for(const key of ['starwheel','bite','stomp']){
        s.startMonAtk(key);
        const {w:wind,a:active,r:rest}=m.atk;
        const duration=(wind+rest)*pace*(rage?.85:1)+active;
        for(let i=0;i<duration*60;i+=3){
          m.t=i/60;w.sync(m,1/60,pace);
          const parts=s.mParts();
          for(const [id,part] of Object.entries(w.breaks.parts))for(const tip of part.tips){
            const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
            assert.ok(parts.some(p=>p.n===id&&Math.hypot(p.x-v.x,p.z-v.z)<p.r),key+':'+id+' at '+m.t);
          }
        }
      }
    }finally{actor.dispose()}
  }
});
