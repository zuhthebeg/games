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
  const s=new Sim({...questById('q40'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.scarabPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Cannon Scarab: distance, lateral shovel, intact rear barrel and pet limits',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'bite'],[0,-3,'brood'],[0,14,'brood'],[0,5,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);assert.equal(m.scarabPlan.hook,z===0);
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
  assert.ok(s.pickAttack(14,0));assert.equal(m.ak,'charge');
});
test('Cannon Scarab: vent after firing, then scoop only in rage or from recoil',()=>{
  for(const mode of ['first','rage','volley','broken']){
    const s=hunt(),{m,p}=s;m.enr=mode==='rage';
    if(mode==='broken')m.broke.head=true;
    if(mode==='volley'||mode==='broken'){
      s.startMonAtk('brood');beat(s,.01);
      const f=m.scarabPlan;
      assert.ok(m.zones.every(z=>z.d<f.delay+f.rest));
      beat(s,f.delay+f.rest-.02);assert.equal(m.state,'atk');
      beat(s,f.delay+f.rest+.01);assert.equal(m.state,'chase');
    }
    p.z=3;
    if(mode==='first')s.startMonAtk('stomp');
    else assert.ok(s.pickAttack(3,0));
    assert.ok(m.scarabPlan.fork);
    assert.equal(!!s.scarabLane(2),mode==='rage'||mode==='volley');
  }
});
test('Cannon Scarab: interrupted fire cannot wind the horn, broken claws force a narrow elbow drop',()=>{
  const s=hunt(),{m,p}=s;m.enr=false;
  s.startMonAtk('brood');s.setMon('flinch',.6);p.z=3;
  s.startMonAtk('stomp');assert.equal(s.scarabLane(2),null);
  s.breakPart('arms');m.last='bite';
  assert.ok(s.pickAttack(3,0));
  assert.equal(s.scarabLane(0).cue,'csStump');
  assert.equal(s.scarabLane(1),null);
  assert.equal(s.scarabLane(2),null);
});
test('Cannon Scarab: the first two eggs target distinct locked hunters even on an owner missing the other player',()=>{
  const s=hunt('world'),o=hunt('owner');
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  Object.assign(other,{x:9,z:6,state:'idle'});s.activeId='p1';
  s.startMonAtk('brood');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),10);
  other.x=14;o.p.x=-9;
  for(const h of [s,o]){
    beat(h,.01);beat(h,.1);
    assert.deepEqual(h.m.zones.slice(0,2).map(z=>[z.x,z.z]),[[0,12],[9,6]]);
    assert.equal(h.m.zones.length,5);
    assert.equal(h.events.filter(e=>e.name==='csFire').length,1);
  }
  assert.deepEqual(o.m.zones,s.m.zones);
});
test('Cannon Scarab: two claws share one hit with the delayed horn, each beat sounds once',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  p.z=3;s.startMonAtk('stomp');
  Object.assign(other,{x:0,z:3,hp:1000,maxHp:1000,inv:0});
  p.x=2;beat(s,.01);assert.ok(p.hp<1000);assert.equal(other.hp,1000);
  const hp=p.hp;
  Object.assign(p,{x:0,z:3,state:'idle',inv:0});
  beat(s,.27);assert.ok(!s.scarabLane(2).active && !s.scarabLane(0) && !s.scarabLane(1));
  beat(s,1.06);assert.equal(other.hp,1000);
  beat(s,1.09);assert.ok(other.hp<1000);assert.equal(p.hp,hp);
  beat(s,1.28);assert.equal(s.scarabLane(2),null);
  for(const name of ['csDig','csLift'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});
test('Cannon Scarab: each claw and the later scoop hit exactly the marked strip after turning',()=>{
  for(const i of [0,1,2])for(const side of [-1,1])for(const e of [-.01,.01])for(const far of [false,true])for(const outside of [false,true]){
    const s=hunt(),{m,p}=s;m.yaw=1.91;
    p.x=3*Math.sin(m.yaw+side*.2);p.z=3*Math.cos(m.yaw+side*.2);s.startMonAtk('stomp');
    const q=s.scarabLane(i),sn=Math.sin(q.yaw),cs=Math.cos(q.yaw);
    const u=far?q.len-e:e,v=side*(q.width/2+(outside?.01:-.01));
    p.x=q.x+u*sn+v*cs;p.z=q.z+u*cs-v*sn;
    beat(s,i===2?1.11:.01);
    assert.equal(s.scarabLane(i).yaw,q.yaw);
    assert.equal(p.hp<1000,e>0 && !outside);
  }
});
test('Cannon Scarab: breaking the horn while planted cancels both peers’ follow-up',()=>{
  const s=hunt('world'),o=hunt('owner'),{m,p}=s;
  p.z=3;s.startMonAtk('stomp');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  beat(s,.4);beat(o,.4);
  assert.deepEqual(s.scarabLane(2),o.scarabLane(2));assert.ok(o.scarabLane(2));
  s.breakPart('head');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  for(const h of [s,o]){
    assert.equal(h.m.state,'flinch');assert.ok(!h.m.scarabPlan && !h.scarabLane(2));
  }
  s.startMonAtk('stomp');assert.ok(s.scarabLane(0));assert.ok(!s.scarabLane(2));
});
test('Cannon Scarab: wait in the gap then step, roll or back off; close in through the egg pattern',()=>{
for(const size of [.78,1.28])for(const weapon of ['gs','bow'])for(const elite of [false,true])for(const side of [-1,1])for(const mode of ['wait','early','step','out','roll','broken','close','back','linger']){
 const s=new Sim({...questById(elite?'q40e':'q40'),size},{weapon,w:{gs:15,bow:15},armor:15},18);
 const p=s.p,m=s.m;Object.assign(m,{x:0,z:0,state:'chase',yaw:0,enr:true,phase:2,enrT:30,think:0});
 const volley=['close','back','linger'].includes(mode);
 Object.assign(p,{x:side*.0001,z:(volley?12:3.15)*size});
 if(mode==='broken')s.breakPart('head');
 s.startMonAtk(volley?'brood':'stomp');const f=m.scarabPlan;
 for(let tick=0;tick<410 && m.state==='atk';tick++){
  const t=m.t-f.wind,inp={};
  if(mode==='early' && t>-.55 && t<.19 && side*p.x<1.9*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
  if(t>.22 && t<1.28){
   if(mode==='step' && side*p.x<1.9*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
   if(mode==='out')Object.assign(inp,{moveZ:127,aimYaw:0});
   if(mode==='roll' && t>.92)Object.assign(inp,{moveZ:127,aimYaw:side*Math.PI/2,dodge:true});
  }
  if(t>0 && Math.abs(p.z-12*size)<4.6*size && (mode==='close'||mode==='back'))Object.assign(inp,{moveZ:127,aimYaw:mode==='close'?Math.PI:0});
  s.step({[p.id]:inp});
 }
 assert.equal(p.hp===p.maxHp,!['wait','early','back','linger'].includes(mode),[size,weapon,mode].join(':'));
}
});
test('Cannon Scarab: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.scarabPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.scarabPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Cannon Scarab: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.scarabPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.scarabPlan.delay*10/m.scarabPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.scarabPlan);
  assert.ok(s.events.some(e=>e.name==='csRock'));
});
test('Cannon Scarab: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=143 && !compatible({v:142,type:'state',hunt:'q40',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','brood']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.scarabPlan;
    assert.deepEqual(o.m.scarabPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<3;i++)assert.deepEqual(o.scarabLane(i),w.scarabLane(i));
      assert.deepEqual(o.m.zones,w.m.zones);
    }
  }
});
test('Cannon Scarab: sidestep or roll and a greatsword punish before each recovery ends',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const k of ['bite','charge','stomp','hook','rear','brood']){
    const s=hunt(null,size),{m,p}=s;
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hook'?0:k==='brood'?7:3.2)*size;
    p.x=side*(k==='hook'?3*size:.0001);
    s.startMonAtk(k==='hook'?'bite':k==='rear'?'brood':k);
    const f=m.scarabPlan;
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='brood'){
        if(t>-.49 && p.z>3.2*size)Object.assign(inp,{aimYaw:Math.PI,moveZ:127});
      }else if(k==='rear'){
        if(t>-.92 && Math.abs(p.x)<3.14*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
        if(t>-.32 && p.z<1.5*size)Object.assign(inp,{aimYaw:0,moveZ:127});
      }else if(k==='stomp'){
        if(t>.24 && t<1.27 && Math.abs(p.x)<1.92*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
      }else if(k==='charge'){
        if(t>-.83 && t<.08 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(t>-.83 && t<-.15)Object.assign(inp,{aimYaw:k==='hook'?0:-side*1.57,moveZ:127});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=k==='brood'||k==='charge'||k==='hook'||k==='stomp'?s.mParts().find(q=>q.n==='head'):s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(m.state==='atk' && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});

test('Cannon Scarab: grounded shovels, delayed horn, sideways contact and full rise',async()=>{
  const a=buildMonsterActor('scarab',4.6);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const center=n=>new T.Box3().setFromObject(node(n),true).getCenter(new T.Vector3());
    for(const sign of [-1,1]){
      const s=hunt(),{m,p}=s;
      p.x=sign*.0001;p.z=3;s.startMonAtk('stomp');
      const tip='BRK_arms_tip'+(sign>0?'L':'R')+'C';
      beat(s,-.4);w.sync(m,0);
      const high=center(tip).y;
      beat(s,0);w.sync(m,0);
      assert.ok(center(tip).y<high-1.4);
      assert.ok(new T.Box3().setFromObject(node(tip),true).min.y<.035);
      beat(s,.74);w.sync(m,0);
      const low=center('BRK_head_tipHorn').y;
      beat(s,1.2);w.sync(m,0);
      assert.ok(center('BRK_head_tipHorn').y>low+1);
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

test('Cannon Scarab: suspending during the scoop keeps its last active ticks, not a twice-hasted end',()=>{
  const g=new GuestSession({quest:questById('q40'),save:{weapon:'gs',w:{gs:15},armor:15},
    hunt:'h',host:'a',uid:'b',transport:{sendEvent(){}}});
  g.initialized=true;
  const {sim:s}=g;
  Object.assign(s.m,{x:0,z:0,yaw:0,enr:true});
  Object.assign(s.p,{x:0,z:3});
  s.startMonAtk('stomp');
  s.m.t=s.m.scarabPlan.wind+1.16;
  assert.ok(s.scarabLane(2).active);
  g.suspend(0);
  assert.equal(g.recovery.phase,'active');
  assert.equal(g.recovery.remaining,Math.ceil((s.m.atk.a-1.16)*60));
});
