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
  const s=new Sim({...questById('q38'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.chordPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}



test('Chord Bat: call across the cave, snap in front, catch a flank or spike behind',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'bite'],[0,-3,'stomp'],[0,14,'sonar'],[0,21,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);assert.equal(m.chordPlan.rear,z<0);
    assert.equal(m.chordPlan.hook,z===0);
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
  assert.ok(s.pickAttack(12,0));assert.equal(m.ak,'charge');
});
test('Chord Bat: locked footprint and hollow return have one contact budget per hunter',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  Object.assign(other,{x:3,z:3,hp:1000,maxHp:1000,inv:0});
  p.z=3;s.startMonAtk('stomp');
  assert.ok(!s.chordPulse().active && !s.chordLane(0));
  beat(s,.01);assert.ok(p.hp<1000);assert.equal(other.hp,1000);
  const hp=p.hp;
  Object.assign(p,{x:-3,state:'idle',inv:0});
  beat(s,.26);assert.ok(!s.chordPulse().active && s.chordPulse().rim);
  assert.equal(s.chordPulse().x,0);
  beat(s,1.1);assert.ok(other.hp<1000);assert.equal(p.hp,hp);
  beat(s,1.3);assert.equal(s.chordPulse(),null);
  for(const name of ['cbTap','cbRim'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});
test('Chord Bat: rim is hollow and limited, no contact in the gap or after recovery',()=>{
  for(const [r,t,hit] of [[0,1.13,false],[1.849,1.15,false],[1.851,1.16,true],[5.099,1.15,true],[5.101,1.2,false],[3,1.08,false],[3,1.31,false],[1.86,.03,false],[1.83,.03,true]]){
    const s=hunt();s.p.z=3;s.startMonAtk('stomp');s.p.x=r;beat(s,t);
    assert.equal(s.p.hp<1000,hit,[r,t].join(':'));
  }
});
test('Chord Bat: leave the first mark, then step back inside or clear the whole rim',()=>{
  for(const size of [.78,1.28])for(const side of [-1,1])for(const mode of ['wait','stop','back','out','roll','tail']){
    const s=hunt(null,size),{m,p}=s;
    p.z=3.1*size;p.x=side*.0001;
    if(mode==='tail')s.breakPart(mode);
    s.startMonAtk('stomp');
    assert.equal(!!s.chordPulse(),mode!=='tail');
    for(let tick=0;tick<340 && m.state==='atk';tick++){
      const t=m.t-m.chordPlan.wind,inp={};
      if(t>-.81 && mode!=='wait'){
        if(mode==='out')Object.assign(inp,{aimYaw:0,moveZ:127});
        else if(t<.22 && Math.abs(p.x)<2.84*size)Object.assign(inp,{aimYaw:side*1.57,moveZ:127});
        else if(mode==='back' && t>.26 && Math.abs(p.x)>.35)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
        if(mode==='roll' && t>.94 && t<1.01)Object.assign(inp,{aimYaw:side*1.57,moveZ:127,dodge:true});
      }
      s.step({[p.id]:inp});
    }
    assert.equal(p.hp===p.maxHp,!['wait','stop'].includes(mode),[size,side,mode].join(':'));
  }
});
test('Chord Bat: tail fracture cancels the ring on host and owner, leaving only a wing pound',()=>{
  const s=hunt('world'),o=hunt('owner'),{m,p}=s;
  p.z=3;s.startMonAtk('stomp');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  beat(s,.4);beat(o,.4);
  assert.deepEqual(s.chordPulse(),o.chordPulse());assert.ok(o.chordPulse().rim);
  s.breakPart('tail');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  for(const h of [s,o]){
    assert.equal(h.m.state,'flinch');assert.ok(!h.m.chordPlan && !h.chordPulse());
  }
  s.startMonAtk('stomp');assert.equal(s.chordLane(0).cue,'cbPalm');
  assert.equal(s.pickAttack(3,Math.PI),false);
});
test('Chord Bat: only a hunter still on the last resonant spot after recovery draws a short rush',()=>{
  for(const mode of ['stay','leave','interrupt']){
    const s=hunt(),{m,p}=s;p.z=3.16;s.startMonAtk('stomp');
    const f=m.chordPlan;
    beat(s,f.delay+f.rest-.08);assert.equal(m.state,'atk');
    if(mode==='interrupt')s.setMon('flinch',.6);
    else beat(s,f.delay+f.rest+.01);
    if(mode==='leave')p.z=4.24;
    assert.ok(s.pickAttack(p.z,0));
    assert.equal(m.ak,mode==='stay'?'charge':'sonar');
    assert.ok(!m.chordMark);
  }
});
test('Chord Bat: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.chordPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.chordPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Chord Bat: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.chordPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.chordPlan.delay*10/m.chordPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.chordPlan);
  assert.ok(s.events.some(e=>e.name==='cbRock'));
});
test('Chord Bat: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=141 && !compatible({v:140,type:'state',hunt:'q38',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','sonar']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.chordPlan;
    assert.deepEqual(o.m.chordPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<3;i++)assert.deepEqual(o.chordLane(i),w.chordLane(i));
      assert.deepEqual(o.batCall(),w.batCall());
      assert.deepEqual(o.chordPulse(),w.chordPulse());
    }
  }
});
test('Chord Bat: sidestep or roll and a greatsword punish before each recovery ends',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const k of ['bite','charge','stomp','hook','rear','sonar']){
    const s=hunt(null,size),{m,p}=s;
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hook'?0:k==='sonar'?7:3.2)*size;
    p.x=side*(k==='hook'?3*size:.0001);
    s.startMonAtk(k==='hook'?'bite':k==='rear'?'stomp':k);
    const f=m.chordPlan;
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='sonar'){
        if(t>-.16 && t<-.1 || t>.95 && t<1.02)Object.assign(inp,{aimYaw:Math.PI-side*.49,moveZ:127,dodge:true});
      }else if(k==='stomp'){
        if(t>-.81 && t<.22 && Math.abs(p.x)<2.84*size)Object.assign(inp,{aimYaw:side*1.57,moveZ:127});
        if(t>.26 && t<1.29 && Math.abs(p.x)>.35)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(k==='charge'){
        if(t>-.83 && t<.08 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(t>-.83 && t<-.15)Object.assign(inp,{aimYaw:k==='hook'?0:-side*1.57,moveZ:127});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=k==='sonar'?s.mParts().find(q=>q.n==='head'):s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(m.state==='atk' && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});

test('Chord Bat: tail strikes on the returning beat; hook and wrist contact stay together',async()=>{
  const a=buildMonsterActor('chord',5.26);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const center=n=>new T.Box3().setFromObject(node(n),true).getCenter(new T.Vector3());
    for(const sign of [-1,1]){
      const s=hunt(),{m,p}=s;
      p.x=sign*.0001;p.z=3;s.startMonAtk('stomp');
      const tip='BRK_arms_tip'+(sign>0?'R':'L');
      beat(s,.7);w.sync(m,0);
      const high=center('BRK_tail_tip').y;
      beat(s,1.1);w.sync(m,0);
      assert.ok(center('BRK_tail_tip').y<high-1.25);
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

test('Chord Bat: suspending during the rim keeps its last active ticks, not a twice-hasted end',()=>{
  const g=new GuestSession({quest:questById('q38'),save:{weapon:'gs',w:{gs:15},armor:15},
    hunt:'h',host:'a',uid:'b',transport:{sendEvent(){}}});
  g.initialized=true;
  const {sim:s}=g;
  Object.assign(s.m,{x:0,z:0,yaw:0,enr:true});
  Object.assign(s.p,{x:0,z:3});
  s.startMonAtk('stomp');
  s.m.t=s.m.chordPlan.wind+1.16;
  assert.ok(s.chordPulse().active);
  g.suspend(0);
  assert.equal(g.recovery.phase,'active');
  assert.equal(g.recovery.remaining,Math.ceil((s.m.atk.a-1.16)*60));
});
