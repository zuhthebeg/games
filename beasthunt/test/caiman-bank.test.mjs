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
  const s=new Sim({...questById('q41'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.caimanPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Volt Caiman: exposed bank, flank, paddle, hunter preference and cuts',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'stomp'],[0,-3,'stomp'],[0,14,'fork'],[0,18,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);
    if(k==='stomp'){
      assert.equal(m.caimanPlan.hook,z===0);
      assert.equal(m.caimanPlan.rear,z<0);
      m.broke[z===0?'arms':'tail']=true;
      assert.equal(s.caimanLane(0),null);
    }
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
  m.broke.head=true;assert.ok(s.pickAttack(14,0));assert.equal(m.ak,'charge');
});
test('Volt Caiman: after a snap, punish a retreat differently from a hunter under the chin',()=>{
  for(const [z,k] of [[3,'stomp'],[4.6,'charge']]){
    const s=hunt(),{m,p}=s;
    m.last='bite';p.z=z;assert.ok(s.pickAttack(z,0));assert.equal(m.ak,k);
    if(k==='stomp'){
      beat(s,2);assert.equal(m.state,'chase');
      assert.ok(s.pickAttack(z,0));assert.equal(m.ak,'fork');
    }
  }
});
test('Volt Caiman: only a completed fork primes the next bite outside rage',()=>{
  for(const mode of ['dry','interrupted','wet','broken','rage']){
    const s=hunt(),{m,p}=s;m.enr=mode==='rage';
    if(mode==='broken')m.broke.arms=true;
    if(mode!=='dry' && mode!=='rage'){
      s.startMonAtk('fork');
      if(mode==='interrupted')s.setMon('flinch',.5);
      else {m.t=4.91;s.updMonAtk(1/60,12,0,0,0);assert.equal(m.state,'chase')}
    }
    p.z=3;s.startMonAtk('bite');
    assert.equal(m.caimanPlan.flow,mode==='wet'||mode==='rage');
    assert.ok(!m.wetBank);
    m.enr=false;s.startMonAtk('bite');assert.ok(!m.caimanPlan.flow);
  }
});
test('Volt Caiman: snap and travelling shock spend one contact per hunter, not one per cell',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  p.z=3;s.startMonAtk('bite');
  Object.assign(other,{x:4,z:3,hp:1000,maxHp:1000,inv:0});
  beat(s,.01);assert.ok(p.hp<1000);const hp=p.hp;
  Object.assign(p,{x:2,z:3,state:'idle',inv:0});
  beat(s,.27);assert.ok(!s.caimanLane(1).active && !s.caimanLane(0));
  beat(s,.85);assert.equal(other.hp,1000);assert.equal(p.hp,hp);
  beat(s,1.18);assert.ok(other.hp<1000);
  beat(s,1.51);beat(s,1.52);assert.equal(s.caimanLane(2),null);
  beat(s,1.73);assert.equal(s.caimanLane(3),null);
  for(const name of ['vcSnap','vcRoot','vcRun','vcTip'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});
test('Volt Caiman: the bite and all three conductive cells hit exactly the marked strip after turning',()=>{
  for(const i of [0,1,2,3])for(const side of [-1,1])for(const e of [-.01,.01])for(const far of [false,true])for(const outside of [false,true]){
    const s=hunt(),{m,p}=s;m.yaw=1.91;
    p.x=3*Math.sin(m.yaw+side*.2);p.z=3*Math.cos(m.yaw+side*.2);s.startMonAtk('bite');
    const q=s.caimanLane(i),sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
    const u=far?q.len-e:e,v=side*(q.width/2+(outside?.01:-.01));
    p.x=q.x+u*sn+v*cs;p.z=q.z+u*cs-v*sn;
    beat(s,i?.85+(i-1)*.33:.01);
    assert.equal(s.caimanLane(i).yaw,q.yaw);
    assert.equal(p.hp<1000,e>0 && !outside);
  }
});
test('Volt Caiman: breaking the electrode while planted cancels both peers’ follow-up',()=>{
  const s=hunt('world'),o=hunt('owner'),{m,p}=s;
  p.z=3;s.startMonAtk('bite');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  beat(s,.4);beat(o,.4);
  assert.deepEqual(s.caimanLane(2),o.caimanLane(2));assert.ok(o.caimanLane(2));
  s.breakPart('arms');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  for(const h of [s,o]){
    assert.equal(h.m.state,'flinch');assert.ok(!h.m.caimanPlan && !h.caimanLane(2));
  }
  s.startMonAtk('bite');assert.ok(s.caimanLane(0));assert.ok(!s.caimanLane(2));
});
test('Volt Caiman: retreating along the shock loses; step back into the spent bite or cross the wave',()=>{
for(const size of [.78,.98,1.1,1.28])for(const weapon of ['gs','bow'])for(const elite of [false,true])for(const side of [-1,1])for(const mode of ['wait','step','far','dry','return','roll','broken']){
 const s=new Sim({...questById(elite?'q41e':'q41'),size},{weapon,w:{gs:15,bow:15},armor:15},18);
 const p=s.p,m=s.m;Object.assign(m,{x:0,z:0,state:'chase',yaw:0,enr:true,phase:2,enrT:30,think:0});
 Object.assign(p,{x:side*.0001,z:3.15*size});
 if(mode==='broken')s.breakPart('arms');
 s.startMonAtk('bite');const f=m.caimanPlan;
 for(let tick=0;tick<360 && m.state==='atk';tick++){
  const t=m.t-f.wind,inp={};
  if(mode!=='wait' && t>-.61 && t<.19 && Math.abs(p.x)<(mode==='far'?4.15:2.15)*size)
   Object.assign(inp,{aimYaw:(mode==='dry'?-side:side)*Math.PI/2,moveZ:127});
  if(t>.25 && t<1.1 && side*p.x>.16*size && mode==='return')Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127});
  if(t>.68 && t<.75 && mode==='roll')Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127,dodge:true});
  s.step({[p.id]:inp});
 }
 assert.equal(p.hp===p.maxHp,!['wait','step','far'].includes(mode),[size,weapon,mode].join(':'));
}
});
test('Volt Caiman: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.caimanPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.caimanPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Volt Caiman: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.caimanPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.caimanPlan.delay*10/m.caimanPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.caimanPlan);
  assert.ok(s.events.some(e=>e.name==='vcRock'));
});
test('Volt Caiman: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=144 && !compatible({v:143,type:'state',hunt:'q41',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.caimanPlan;
    assert.deepEqual(o.m.caimanPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<4;i++)assert.deepEqual(o.caimanLane(i),w.caimanLane(i));
      assert.deepEqual(o.m.zones,w.m.zones);
    }
  }
});
test('Volt Caiman: sidestep or roll and a greatsword punish before each recovery ends',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const k of ['bite','charge','stomp','hook','rear','fork']){
    const s=hunt(null,size),{m,p}=s;
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hook'?0:k==='fork'?7:3.2)*size;
    p.x=side*(k==='hook'?3*size:.0001);
    s.startMonAtk(k==='hook'||k==='rear'?'stomp':k);
    const f=m.caimanPlan||{wind:1.4*.85,delay:1.4};
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='fork'){
        if(t>-.62 && t<.5 && Math.abs(p.x)<2.55*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
      }else if(k==='rear'){
        if(t>-.92 && Math.abs(p.x)<3.14*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
        if(t>-.32 && p.z<1.5*size)Object.assign(inp,{aimYaw:0,moveZ:127});
      }else if(k==='stomp'){
        if(t>-.72 && t<.24 && Math.abs(p.x)<1.92*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
      }else if(k==='charge'){
        if(t>-.83 && t<.08 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(t>-.83 && t<-.15)Object.assign(inp,{aimYaw:k==='hook'?0:-side*1.57,moveZ:127});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=k==='fork'||k==='charge'||k==='hook'||k==='stomp'?s.mParts().find(q=>q.n==='head'):s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(m.state==='atk' && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});

test('Volt Caiman: wrist follows side rake, sail and planting claw signal the live bank, hips recover',async()=>{
  const a=buildMonsterActor('caiman',4.6);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const center=n=>new T.Box3().setFromObject(node(n),true).getCenter(new T.Vector3());
    for(const sign of [-1,1]){
      const s=hunt(),{m,p}=s;
      p.x=sign*.0001;p.z=3;s.startMonAtk('bite');
      const tip='BRK_arms_tip'+(sign>0?'R':'L');
      const show=t=>{beat(s,t);w.sync(m,0)};
      show(-.41);const sail=node('Sail').getWorldQuaternion(new T.Quaternion());
      show(.49);const high=center(tip).y;
      show(.84);assert.ok(center(tip).y<high-.48);
      assert.ok(sail.angleTo(node('Sail').getWorldQuaternion(new T.Quaternion()))>.32);
      Object.assign(p,{x:3*sign,z:0});m.yaw=0;s.startMonAtk('stomp');
      for(let tick=-24;tick<21;tick++){
        show(tick/60);
        const pt=center(tip),sn=Math.sin(m.yaw),cs=Math.cos(m.yaw);
        assert.ok(s.mParts().some(c=>c.n==='arms' && Math.hypot(c.x-pt.x*cs-pt.z*sn,c.z-pt.z*cs+pt.x*sn)<c.r),sign+':'+tick);
      }
      s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
      m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.5);
      m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
    }
  }finally{a.dispose();}
});

test('Volt Caiman: suspending during the current keeps its last active ticks, not a twice-hasted end',()=>{
  const g=new GuestSession({quest:questById('q41'),save:{weapon:'gs',w:{gs:15},armor:15},
    hunt:'h',host:'a',uid:'b',transport:{sendEvent(){}}});
  g.initialized=true;
  const {sim:s}=g;
  Object.assign(s.m,{x:0,z:0,yaw:0,enr:true});
  Object.assign(s.p,{x:0,z:3});
  s.startMonAtk('bite');
  s.m.t=s.m.caimanPlan.wind+1.56;
  assert.ok(s.caimanLane(3).active);
  g.suspend(0);
  assert.equal(g.recovery.phase,'active');
  assert.equal(g.recovery.remaining,Math.ceil((s.m.atk.a-1.56)*60));
});
