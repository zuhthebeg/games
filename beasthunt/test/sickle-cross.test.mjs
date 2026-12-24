import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {GuestSession} from '../js/net/guest.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q39'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.sicklePlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Sickle Drake: fang, hook, plume, grid and skating depend on distance, flank and intact parts',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'bite'],[0,-3,'stomp'],[0,14,'floe'],[0,21,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);assert.equal(m.sicklePlan.rear,z<0);
    assert.equal(m.sicklePlan.hook,z===0);
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
  m.broke.head=true;assert.ok(s.pickAttack(14,0));assert.equal(m.ak,'charge');
});

test('Sickle Drake: the near spent tile can draw a crosscut, not after a plume break or interruption',()=>{
  for(const mode of ['linger','leave','tail','flinch']){
    const s=hunt(),{m,p}=s;m.enr=false;
    if(mode==='tail')m.broke.tail=true;
    s.startMonAtk('floe');
    const f=m.sicklePlan;
    beat(s,f.delay+f.rest-.02);assert.equal(m.state,'atk');
    if(mode==='flinch')s.setMon('flinch',.6);
    else beat(s,f.delay+f.rest+.01);
    p.z=3;p.x=mode==='leave'?2.1:0;
    assert.ok(s.pickAttack(Math.hypot(p.x,p.z),Math.atan2(p.x,p.z)));
    assert.equal(!!m.sicklePlan.notch,mode==='linger');
    assert.ok(!m.lastIce);
  }
});

test('Sickle Drake: intersecting cuts share one hit per hunter and two distinct audio cues',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  p.z=3;s.startMonAtk('stomp');
  const q=s.sickleLane(1),at=u=>({x:q.x+Math.sin(q.yaw)*u,z:q.z+Math.cos(q.yaw)*u});
  assert.ok(!q.active && !s.sickleLane(0).active);
  Object.assign(other,at(2),{hp:1000,maxHp:1000,inv:0});
  beat(s,.01);assert.ok(p.hp<1000);assert.equal(other.hp,1000);
  const hp=p.hp;
  Object.assign(p,at(3),{state:'idle',inv:0});
  beat(s,.27);assert.ok(!s.sickleLane(1).active && !s.sickleLane(0));
  beat(s,1.06);assert.equal(other.hp,1000);
  beat(s,1.08);assert.ok(other.hp<1000);assert.equal(p.hp,hp);
  beat(s,1.28);assert.equal(s.sickleLane(1),null);
  for(const name of ['sdScore','sdSplit'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});

test('Sickle Drake: the blue cut stays on the notch, with a clear edge on each side',()=>{
  for(const side of [-1,1])for(const u of [-.01,.01,9.69,9.71])for(const v of [-1.22,-1.2,1.2,1.22]){
    const s=hunt(),{m,p}=s;m.yaw=1.91;
    p.x=3*Math.sin(m.yaw+side*.2);p.z=3*Math.cos(m.yaw+side*.2);s.startMonAtk('stomp');
    const q=s.sickleLane(1),sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
    p.x=q.x+u*sn+v*cs;p.z=q.z+u*cs-v*sn;
    beat(s,1.11);
    assert.equal(s.sickleLane(1).yaw,q.yaw);
    assert.equal(p.hp<1000,u>=0 && u<=q.len && Math.abs(v)<q.width/2);
  }
});

test('Sickle Drake: sickle break between strokes cancels the second lane for both peers',()=>{
  const s=hunt('world'),o=hunt('owner'),{m,p}=s;
  p.z=3;s.startMonAtk('stomp');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  beat(s,.4);beat(o,.4);
  assert.deepEqual(s.sickleLane(1),o.sickleLane(1));assert.ok(o.sickleLane(1));
  s.breakPart('arms');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  for(const h of [s,o]){
    assert.equal(h.m.state,'flinch');assert.ok(!h.m.sicklePlan && !h.sickleLane(1));
  }
  s.startMonAtk('stomp');assert.equal(s.sickleLane(0).cue,'sdHeel');
  assert.ok(!s.sickleLane(1));
});

test('Sickle Drake: stepping aside alone fails; close in, retreat or roll the crosscut',()=>{
  for(const size of [.78,1.28])for(const side of [-1,1])for(const mode of ['wait','step','in','out','roll','broken']){
    const s=hunt(null,size),{m,p}=s;
    Object.assign(p,{x:side*.0001,z:3.15*size});
    if(mode==='broken')s.breakPart('arms');
    s.startMonAtk('stomp');const f=m.sicklePlan;
    for(let tick=0;tick<340 && m.state==='atk';tick++){
      const t=m.t-f.wind,u=p.x*Math.cos(f.aim)-p.z*Math.sin(f.aim),inp={};
      if(mode!=='wait' && t>-.81 && t<.21 && side*u<(f.offset+2)*size)
        Object.assign(inp,{aimYaw:f.aim+side*Math.PI/2,moveZ:127});
      if(t>.24 && t<1.27){
        if(mode==='out')Object.assign(inp,{moveZ:127,aimYaw:f.aim});
        if(mode==='in')Object.assign(inp,{moveZ:127,aimYaw:f.aim+Math.PI});
        if(mode==='roll' && t>.91)Object.assign(inp,{moveZ:127,aimYaw:f.aim,dodge:true});
      }
      s.step({[p.id]:inp});
    }
    assert.equal(p.hp===p.maxHp,!['wait','step'].includes(mode),[size,side,mode].join(':'));
  }
});
test('Sickle Drake: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.sicklePlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.sicklePlan.delay*.97);assert.ok(p.hp<1000);
});
test('Sickle Drake: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.sicklePlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.sicklePlan.delay*10/m.sicklePlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.sicklePlan);
  assert.ok(s.events.some(e=>e.name==='sdRock'));
});
test('Sickle Drake: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=142 && !compatible({v:141,type:'state',hunt:'q39',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','floe']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.sicklePlan;
    assert.deepEqual(o.m.sicklePlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<3;i++)assert.deepEqual(o.sickleLane(i),w.sickleLane(i));
      assert.deepEqual(o.drakeIce(),w.drakeIce());
    }
  }
});
test('Sickle Drake: sidestep or roll and a greatsword punish before each recovery ends',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const k of ['bite','charge','stomp','hook','rear','floe']){
    const s=hunt(null,size),{m,p}=s;
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hook'?0:k==='floe'?7:3.2)*size;
    p.x=side*(k==='hook'?3*size:.0001);
    s.startMonAtk(k==='hook'?'bite':k==='rear'?'stomp':k);
    const f=m.sicklePlan;
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='floe'){
        if(t>-.16 && t<-.1 || t>.95 && t<1.02)Object.assign(inp,{aimYaw:Math.PI-side*.49,moveZ:127,dodge:true});
      }else if(k==='stomp'){
        if(t>-.81 && t<.21 && side*(p.x*Math.cos(f.aim)-p.z*Math.sin(f.aim))>(f.offset-2)*size)Object.assign(inp,{aimYaw:f.aim-side*Math.PI/2,moveZ:127});
        if(t>.24 && t<1.27 && p.x*Math.sin(f.aim)+p.z*Math.cos(f.aim)>(f.notch-1.6)*size)Object.assign(inp,{aimYaw:f.aim+Math.PI,moveZ:127});
      }else if(k==='charge'){
        if(t>-.83 && t<.08 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(t>-.83 && t<-.15)Object.assign(inp,{aimYaw:k==='hook'?0:-side*1.57,moveZ:127});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=k==='floe'||k==='charge'||k==='hook'||k==='stomp'?s.mParts().find(q=>q.n==='head'):s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(m.state==='atk' && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});

test('Sickle Drake: opposite knife strikes on the second beat; hook and wrist stay together',async()=>{
  const a=buildMonsterActor('sickle',4.92);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const center=n=>new T.Box3().setFromObject(node(n),true).getCenter(new T.Vector3());
    for(const sign of [-1,1]){
      const s=hunt(),{m,p}=s;
      p.x=sign*.0001;p.z=3;s.startMonAtk('stomp');
      const tip='BRK_arms_tip'+(sign>0?'R':'L');
      const second='BRK_arms_tip'+(sign>0?'L':'R');
      beat(s,-.4);w.sync(m,0);
      const high=center(tip).y;
      beat(s,0);w.sync(m,0);
      assert.ok(center(tip).y<high-1.4);
      assert.ok(new T.Box3().setFromObject(node(tip),true).min.y<.035);
      beat(s,.65);w.sync(m,0);
      const raised=center(second).y;
      beat(s,1.07);w.sync(m,0);
      assert.ok(center(second).y<raised-1.4);
      assert.ok(new T.Box3().setFromObject(node(second),true).min.y<.035);
      for(let tick=-24;tick<86;tick++){
        beat(s,tick/60);w.sync(m,0);
        for(const n of [tip,second]){
          const pt=center(n),sn=Math.sin(m.yaw),cs=Math.cos(m.yaw);
          assert.ok(s.mParts().some(c=>c.n==='arms' && Math.hypot(c.x-pt.x*cs-pt.z*sn,c.z-pt.z*cs+pt.x*sn)<c.r),n+':'+tick);
        }
      }
      m.yaw=0;
      p.z=-3;s.startMonAtk('stomp');beat(s,-.39);w.sync(m,0);
      const lifted=center('BRK_tail_tip').y;
      beat(s,0);w.sync(m,0);assert.ok(center('BRK_tail_tip').y<lifted-1);
      Object.assign(p,{x:3*sign,z:0});m.yaw=0;s.startMonAtk('bite');
      for(let tick=-24;tick<21;tick++){
        beat(s,tick/60);w.sync(m,0);
        const pt=center(tip),sn=Math.sin(m.yaw),cs=Math.cos(m.yaw);
        assert.ok(s.mParts().some(c=>c.n==='arms' && Math.hypot(c.x-pt.x*cs-pt.z*sn,c.z-pt.z*cs+pt.x*sn)<c.r),sign+':'+tick);
      }
      s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
      m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.5);
      m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
    }
  }finally{a.dispose();}
});

test('Sickle Drake: suspending during the crosscut keeps its last active ticks, not a twice-hasted end',()=>{
  const g=new GuestSession({quest:questById('q39'),save:{weapon:'gs',w:{gs:15},armor:15},
    hunt:'h',host:'a',uid:'b',transport:{sendEvent(){}}});
  g.initialized=true;
  const {sim:s}=g;
  Object.assign(s.m,{x:0,z:0,yaw:0,enr:true});
  Object.assign(s.p,{x:0,z:3});
  s.startMonAtk('stomp');
  s.m.t=s.m.sicklePlan.wind+1.16;
  assert.ok(s.sickleLane(1).active);
  g.suspend(0);
  assert.equal(g.recovery.phase,'active');
  assert.equal(g.recovery.remaining,Math.ceil((s.m.atk.a-1.16)*60));
});
