import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,ELITE,lootTable,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
import * as I from '../js/i18n.js';
const q=questById('q74');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q74e':'q74'),size},{weapon,w:{[weapon]:15},armor:15},34972);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Rime Boxer: accessible after Atlas, all languages and distinct materials',()=>{
  assert.equal(q.mon,'boxer');assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(questById('q74e').mon,'boxer');
  assert.equal(elemMult('boxer','fire'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_boxer','qs_q74','a_icebound','a_boxer_bite','a_boxer_stamp',
      'brk_head_boxer','brk_arms_boxer','brk_tail_boxer'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_rbx_|m_rbx/);
  }
});
test('Rime Boxer: approach, rig, authored breaks and ground across the attack',async()=>{
  const s=hunt();s.p.z=23;
  for(let i=0;i<600&&!s.m.last;i++)s.step({p1:{}});
  assert.equal(s.m.last,'icebound');
  const actor=buildMonsterActor('boxer',s.def.dims.h*2);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion;
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','icebound']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<16;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/16;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.025&&box.min.y<(k==='dead'||k==='topple'?.36:1.25)&&box.max.y<7.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    const sim=hunt();sim.startMonAtk('icebound');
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
test('Boxer: gauntlet stays targetable through bite, stomp and leap recovery',async()=>{
  for(const [size,elite,rage] of [[.82,false,false],[1.24,true,true],[1,true,false]]){
    const s=hunt(size,'hm',elite), actor=buildMonsterActor('boxer',s.def.dims.h*2*s.def.scale);
    await actor.ready;
    try{
      const w=actor.motion, m=s.m, pace=elite?ELITE.pace:1;
      m.enr=rage;
      for(const key of ['icebound','bite','stomp']){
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

test('Rime Boxer locks its takeoff and landing; two independent contacts, no ghost echo',()=>{
 for(const size of [.82,1,1.24])for(const elite of [false,true])for(const enr of [false,true]){
  const run=(dest,side,broken={},roll=false)=>{
   const s=hunt(size,'gs',elite),m=s.m;
   m.enr=enr;Object.assign(m.broke,broken);
   s.startMonAtk('icebound');
   const w=m.atk.w*(enr?.85:1)*(elite?ELITE.pace:1);
   assert.equal(s.boundField().z,11);
   const t=[];
   for(const a of [-.14,.01,.38,.76,.88,1,1.72,1.85,1.95]){
    Object.assign(s.p,{x:side*s.def.scale,z:dest,inv:0,state:roll?'roll':'idle',t:.01});
    const hp=s.p.hp;
    m.t=w+a;s.updMonAtk(1/60,9,1.1,0,0);
    if(a===.38){assert.ok(m.air&&m.y>3*s.def.scale);assert.equal(s.boundField().z,11)}
    if(a===.76){assert.equal(m.y,0);assert.equal(m.z,11);assert.ok(!m.air)}
    if(a===1)assert.equal(s.boundField()?.z,broken.tail?undefined:0);
    t.push(hp-s.p.hp);
   }
   return t;
  };
  const hit=run(11,0);
  assert.deepEqual(hit.map(Boolean),[false,false,false,true,false,false,false,false,false]);
  assert.deepEqual(run(0,0).map(Boolean),[false,false,false,false,false,false,true,false,false]);
  assert.ok(run(11,0,{head:true})[3]<hit[3]);
  assert.ok(run(11,3.4)[3]>0);
  for(const v of [run(0,0,{tail:true}),run(11,3.4,{arms:true}),run(11,0,{},true),run(11,4.3)])
   assert.ok(v.every(h=>!h));
 }
});
test('Rime Boxer flash knockdown clears the leap and frozen takeoff site',()=>{
 const s=hunt(),m=s.m;
 s.startMonAtk('icebound');m.t=m.atk.w+.38;s.updMonAtk(1/60,11,0,0,0);
 assert.ok(m.air);
 s.fb={x:m.x,z:m.z+4,at:s.clock};s.updFlash();
 assert.equal(m.state,'topple');assert.equal(m.y,0);assert.ok(!m.air&&!m.boundPose);
 assert.equal(s.boundField(),null);
});

test('Rime Boxer: both toes rise, then hit the ground on the damaging stomp tick',async()=>{
 const actor=buildMonsterActor('boxer',5.62);
 await actor.ready;
 try{
  const feet=['FootL','FootR'].map(name=>actor.root.getObjectByName(name));
  for(const elite of [false,true])for(const enr of [false,true]){
   const s=hunt(1,'gs',elite),m=s.m;
   Object.assign(s.p,{x:0,z:3.6,inv:0});
   m.enr=enr;s.startMonAtk('stomp');
   const pace=elite?ELITE.pace:1;
   const wind=m.atk.w*pace*(enr?.85:1);
   const pts=[];
   for(let j=0;j<80;j++){
    m.t=j/60;
    const hp=s.p.hp;
    s.updMonAtk(1/60,3.6,0,0,0);
    actor.motion.sync(m,1/60,pace);
    pts.push(feet.map(f=>f.localToWorld(new T.Vector3(0,1.95,0)).y));
    if(s.p.hp<hp)break;
   }
   assert.equal(pts.length-1,Math.ceil(wind*60-1e-8));
   for(let i=0;i<2;i++){
    assert.ok(Math.max(...pts.map(p=>p[i]))>1.24);
    assert.ok(pts.at(-1)[i]<.35);
   }
  }
 }finally{actor.dispose()}
});
