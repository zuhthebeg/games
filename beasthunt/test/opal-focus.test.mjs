import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q34'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.opalPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Nautilus: choose by bearing, avoid dead-zone beams and never focus on a pet',()=>{
  for(const [x,z,key] of [[1,3,'bite'],[3,0,'stomp'],[0,-3,'stomp'],[0,12,'helix'],[0,20,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,key);assert.equal(m.opalPlan.rear,z<0);
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    assert.equal(s.pickAttack(3,3),false);
  }
  const s=hunt();s.p.z=3;
  assert.ok(s.pickAttack(3,0));assert.ok(s.m.opalPlan.focus);
  s.breakPart('arms');assert.ok(s.pickAttack(3,0));assert.equal(s.m.ak,'bite');
  s.m.petFocus='pet';assert.equal(s.pickAttack(3,0),false);
});
test('Nautilus: open center reverses only after both hooks have lifted and the blue warning has elapsed',()=>{
  for(const side of [-1,1])for(const size of [.82,1,1.24]){
    const s=hunt(null,size),{p,m}=s;
    p.z=3*size;s.startMonAtk('stomp');m.enr=false;
    const f=m.opalPlan;
    assert.ok(!s.opalLane(0).active && !s.opalLane(1).active && !s.opalLane(2));
    beat(s,.01);assert.equal(p.hp,1000);
    assert.ok(s.opalLane(0).active && s.opalLane(1).active);
    beat(s,.19);const q=s.opalLane(2);
    assert.ok(!s.opalLane(0) && !s.opalLane(1) && !q.active);
    beat(s,f.flash-.01);assert.equal(p.hp,1000);
    p.x=side*(q.width/2+.01);beat(s,f.flash+.01);assert.equal(p.hp,1000);
    p.x=side*(q.width/2-.01);beat(s,f.flash+.07);assert.ok(p.hp<1000);
    assert.deepEqual(s.events.filter(e=>e.name?.startsWith('on')).map(e=>e.name),
      ['onFork','onGather','onFocus']);
    beat(s,f.delay+.01);assert.equal(m.flag,2);assert.equal(s.opalLane(2),null);
  }
});
test('Nautilus: two partners, one hit per hunter across hooks and focus',()=>{
  const s=hunt(),{p,m}=s;
  const other=s.addPlayer('p2',{weapon:'gs',w:{gs:15},armor:15});
  Object.assign(other,{x:2.1,z:3,inv:0,hp:1000,maxHp:1000});
  p.z=3;s.startMonAtk('stomp');
  beat(s,.01);assert.equal(p.hp,1000);assert.ok(other.hp<1000);
  const hp=other.hp;Object.assign(other,{x:0,z:3,state:'idle',inv:0});
  beat(s,m.opalPlan.flash+.04);assert.equal(other.hp,hp);assert.ok(p.hp<1000);
});
test('Nautilus: broken mirrors suppress the second beat; a broken lens shortens it; interruptions cancel both tells',()=>{
  for(const part of ['head','tail','arms']){
    const s=hunt(),{p,m}=s;p.z=3;
    s.startMonAtk('stomp');beat(s,.21);assert.ok(s.opalLane(2));
    s.breakPart(part);assert.ok(!m.opalPlan && !s.opalLane(2));
    if(part==='arms')continue;
    s.startMonAtk('stomp');beat(s,.21);
    if(part==='head')assert.equal(s.opalLane(2).len,3.65);
    else assert.equal(s.opalLane(2),null);
    p.z=6;beat(s,1.25);assert.equal(p.hp,1000);
  }
  const s=hunt();s.p.z=3;s.m.enr=false;s.startMonAtk('stomp');
  s.m.enr=true;beat(s,.3);assert.ok(!s.opalLane(2));
});
test('Nautilus: one hook and the mirror only punish the threatened side',()=>{
  for(const side of [-1,1]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,{x:.01*side,z:-3});s.startMonAtk('stomp');
    assert.ok(m.opalPlan.rear && Math.abs(m.opalPlan.turn)<.01);
    p.z=3;beat(s,.01);assert.equal(p.hp,1000);
    p.z=-3;beat(s,.05);assert.ok(p.hp<1000);
    s.breakPart('tail');assert.equal(s.opalLane(0),null);
    const a=hunt();Object.assign(a.p,{x:3*side,z:0});a.startMonAtk('stomp');
    a.p.x*=-1;beat(a,.01);assert.equal(a.p.hp,1000);
    a.p.x*=-1;beat(a,.08);assert.ok(a.p.hp<1000);
    a.startMonAtk('bite');const len=a.opalLane(0).len;
    a.breakPart('arms');a.startMonAtk('bite');assert.ok(a.opalLane(0).len<len);
  }
});
test('Nautilus: disarmed jet exposes the mirror, until it is broken',()=>{
  const s=hunt(),{p,m}=s;
  s.breakPart('arms');s.startMonAtk('charge');
  beat(s,m.opalPlan.delay*.8);assert.ok(s.opalLane(0).z>6);
  beat(s,m.opalPlan.delay+2);
  p.z=m.z+3;
  assert.ok(s.pickAttack(3,0));assert.ok(m.opalPlan.pivot);
  const q=s.opalLane(0);assert.ok(Math.cos(q.yaw)>.99);
  beat(s,.02);assert.ok(Math.cos(m.yaw)<-.99 && p.hp<1000);
  s.breakPart('tail');m.last='charge';m.yaw=0;
  assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'bite');
});
test('Nautilus: arena bounds and pillar interrupts end the jet',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.opalPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.opalPlan.delay*10/m.opalPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.opalPlan);
  assert.ok(s.events.some(e=>e.name==='onRock'));
});
test('Nautilus: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=137 && !compatible({v:136,type:'state',hunt:'q34',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','helix']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.opalPlan;
    assert.deepEqual(o.m.opalPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<3;i++)assert.deepEqual(o.opalLane(i),w.opalLane(i));
      assert.deepEqual(o.opalSweep(),w.opalSweep());
    }
  }
});
test('Nautilus: walking escape and a greatsword punish before each recovery ends',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const k of ['bite','charge','stomp','hook','rear','pivot','helix']){
    const s=hunt(null,size),{m,p}=s;m.opalSide=-side;
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hook'?0:k==='helix'?7:3.2)*size;
    if(k==='pivot'){m.broke.arms=true;p.x=.01*side;}
    if(k==='hook')p.x=side*3*size;
    s.startMonAtk(k==='pivot'||k==='hook'||k==='rear'?'stomp':k);
    const f=m.opalPlan;
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='helix'){
        if(t>-.91 && p.z>3.6*size)Object.assign(inp,{aimYaw:Math.PI,moveZ:127});
      }else if(k==='stomp'){
        if(t>.25 && Math.abs(p.x)<2.2*size)Object.assign(inp,{aimYaw:side*1.57,moveZ:127});
      }else if(k==='charge'){
        if(t>-.83 && t<.08 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(t>-.83 && t<-.15)Object.assign(inp,{aimYaw:k==='hook'?0:-side*1.57,moveZ:127});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=k==='helix'?s.mParts().find(q=>q.n==='head'):s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(m.state==='atk' && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});
test('Nautilus: both hook tips land inside the marked strips; spire and hips recover',async()=>{
  const a=buildMonsterActor('opal',5.4);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const s=hunt(),{m,p}=s;
    p.z=3;s.startMonAtk('stomp');beat(s,.01);w.sync(m,0);
    for(const [i,side] of ['L','R'].entries()){
      const q=s.opalLane(i);
      const tip=new T.Box3().setFromObject(node('BRK_arms_tip'+side),true).getCenter(new T.Vector3());
      assert.ok(Math.abs(tip.x-q.x)<q.width/2 && tip.z>q.z && tip.z<q.z+q.len && tip.y<.8);
    }
    beat(s,.61);w.sync(m,0);const head=node('Skull').quaternion.clone();
    beat(s,m.opalPlan.flash);w.sync(m,0);assert.ok(head.angleTo(node('Skull').quaternion)>.23);
    s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
    m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.55);
    m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
  }finally{a.dispose();}
});
