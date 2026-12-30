import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,ELITE,lootTable,elemMult} from '../js/data.js';
import {Sim} from '../js/sim.js';
import * as I from '../js/i18n.js';
const q=questById('q72');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q72e':'q72'),size},{weapon,w:{[weapon]:15},armor:15},34972);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Glass Medusa: accessible after Atlas, all languages and distinct materials',()=>{
  assert.equal(q.mon,'medusa');assert.ok(questOpen(q,{q26:{n:1}}));
  assert.equal(questById('q72e').mon,'medusa');
  assert.equal(elemMult('medusa','ice'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_medusa','qs_q72','a_jellypulse','a_medusa_bite','a_medusa_stamp',
      'brk_head_medusa','brk_arms_medusa','brk_tail_medusa'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_jm_|m_jm/);
  }
});
test('Glass Medusa: stay inside, outer impact then inner; breaks and roll change outcome',()=>{
  for(const size of [.82,1,1.24])for(const elite of [false,true])for(const rage of [false,true]){
    function beat(r,broke={},roll=false){
      const s=hunt(size,'gs',elite),m=s.m;
      m.enr=rage;Object.assign(m.broke,broke);s.startMonAtk('jellypulse');
      const w=m.atk.w*(rage?.85:1)*(elite?ELITE.pace:1);
      const result=[];
      for(const age of [-.15,.02,.1,.7,1.43,1.5,1.72]){
        Object.assign(s.p,{x:0,z:r*s.def.scale,inv:0,state:roll?'roll':'idle',t:.01});
        m.t=w+age;
        const before=s.p.hp;
        s.updMonAtk(1/60,r,0,0,0);
        result.push(before-s.p.hp);
      }
      return result;
    }
    const def=beat(8);
    assert.deepEqual(def.map(Boolean),[false,true,false,false,true,false,false]);
    assert.deepEqual(beat(5).map(Boolean),[false,false,false,false,true,false,false]);
    for(const hits of [beat(3),beat(14),beat(5,{tail:true}),beat(10,{arms:true}),beat(8,{},true)])
      assert.ok(hits.every(x=>x===0),String(hits));
    assert.ok(beat(8,{head:true})[1]<def[1]);
  }
});
test('Glass Medusa: approach, rig, authored breaks and ground across the attack',async()=>{
  const s=hunt();s.p.z=23;
  for(let i=0;i<600&&!s.m.last;i++)s.step({p1:{}});
  assert.equal(s.m.last,'jellypulse');
  const actor=buildMonsterActor('medusa',s.def.dims.h*2);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion;
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','jellypulse']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<16;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/16;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.025&&box.min.y<(k==='dead'||k==='topple'?.36:1.25)&&box.max.y<7.8,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    const sim=hunt();sim.startMonAtk('jellypulse');
    for(let tick=0;tick<=320;tick+=5){
      sim.m.t=tick/60;w.sync(sim.m,0,1);
      const parts=sim.mParts();
      for(const id of ['head','tail','arms'])for(const tip of w.breaks.parts[id].tips){
        const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
        assert.ok(parts.some(p=>p.n===id&&Math.hypot(p.x-v.x,p.z-v.z)<p.r),id+':'+tick+' '+v.toArray());
      }
    }
  }finally{actor.dispose()}
});
