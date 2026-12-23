import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q33'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.jadePlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Peacock: different openings at the beak, wing, tail and flying range; no pet volleys',()=>{
  for(const [x,z,key] of [[1,3,'bite'],[3,0,'stomp'],[0,-3,'stomp'],[0,12,'plumage'],[0,20,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,key);assert.equal(m.jadePlan.rear,z<0);
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    assert.equal(s.pickAttack(3,3),false);
  }
  const s=hunt(),{m,p}=s;p.z=3;
  s.startMonAtk('plumage');beat(s,.01);
  assert.ok(m.jadeShow && s.pickAttack(3,0));assert.equal(m.ak,'bite');
  m.petFocus='pet';assert.equal(s.pickAttack(3,0),false);delete m.petFocus;
  assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'charge');
  assert.ok(!m.jadeShow && m.jadePlan.fold);
});
test('Peacock: retreat to the original spine or step past the outside edge; both wing tips flash once',()=>{
  for(const side of [-1,1])for(const size of [.82,1,1.24]){
    const s=hunt(null,size),{p,m}=s;
    s.startMonAtk('charge');m.enr=false;
    const f=m.jadePlan;
    assert.ok(!s.jadeLane(0).active && !s.jadeLane(1));
    beat(s,.01);assert.equal(p.hp,1000);
    beat(s,f.span+.01);
    const q=s.jadeLane(side<0?1:2);
    assert.ok(!s.jadeLane(0) && !q.active && q.x*side>q.width/2);
    assert.ok(Math.abs(q.len*Math.cos(q.yaw)-m.z)<1e-6);
    const move=d=>Object.assign(p,{
      x:q.x+q.len*.6*Math.sin(q.yaw)+side*d*Math.cos(q.yaw),
      z:q.z+q.len*.6*Math.cos(q.yaw)-side*d*Math.sin(q.yaw)
    });
    move(0);beat(s,f.span+1.03);assert.equal(p.hp,1000);
    p.x=0;beat(s,f.span+1.05);assert.equal(p.hp,1000);
    move(q.width/2+.01);beat(s,f.span+1.08);assert.equal(p.hp,1000);
    move(q.width/2-.01);beat(s,f.span+1.12);assert.ok(p.hp<1000);
    assert.deepEqual(s.events.filter(e=>e.name?.startsWith('jp')).map(e=>e.name),
      ['jpDash','jpDraw','jpFold']);
    beat(s,f.delay+.01);assert.equal(m.flag,2);assert.equal(s.jadeLane(1),null);
  }
});
test('Peacock: each hunter takes at most one contact across the rush and both returns',()=>{
  const s=hunt(),{p,m}=s;
  const other=s.addPlayer('p2',{weapon:'gs',w:{gs:15},armor:15});
  Object.assign(other,{x:3,z:11,inv:0,hp:1000,maxHp:1000});
  s.startMonAtk('charge');const {span}=m.jadePlan;
  beat(s,.01);assert.equal(p.hp,1000);
  beat(s,span*.8);assert.ok(p.hp<1000);assert.equal(other.hp,1000);
  const hp=p.hp;Object.assign(p,{x:-3,z:11,state:'idle',inv:0});
  beat(s,span+1.14);assert.equal(p.hp,hp);assert.ok(other.hp<1000);
});
test('Peacock: snapped spurs cancel a pending V, calm rush never gains a surprise return',()=>{
  for(const phase of ['before','during','after','calm']){
    const s=hunt(),{m}=s;
    if(phase==='calm')m.enr=false;
    if(phase==='before')s.breakPart('arms');
    s.startMonAtk('charge');m.enr=true;
    assert.equal(s.jadeLane(0).width,phase==='before'?2.19:3.72);
    const {span}=m.jadePlan;
    if(phase==='during'){s.breakPart('arms');assert.ok(!m.jadePlan);assert.equal(s.jadeLane(1),null);continue;}
    beat(s,span+.1);
    assert.equal(!!s.jadeLane(1),phase==='after');
    if(phase==='after'){s.breakPart('arms');assert.equal(m.state,'flinch');}
    assert.ok(!s.jadeLane(1) && !s.jadeLane(2));
    if(m.jadePlan)beat(s,span+1.12);
    assert.ok(!s.events.some(e=>e.name==='jpFold'));
  }
});
test('Peacock: train, spur and beak have distinct blind sides and break consequences',()=>{
  for(const side of [-1,1]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,{x:.01*side,z:-3});s.startMonAtk('stomp');
    assert.ok(m.jadePlan.rear && Math.abs(m.jadePlan.turn)<.01);
    p.z=3;beat(s,.01);assert.equal(p.hp,1000);
    p.z=-3;beat(s,.05);assert.ok(p.hp<1000);
    s.breakPart('tail');assert.equal(s.jadeLane(0),null);
    const a=hunt();Object.assign(a.p,{x:3*side,z:0});a.startMonAtk('stomp');
    a.p.x*=-1;beat(a,.01);assert.equal(a.p.hp,1000);
    a.p.x*=-1;beat(a,.08);assert.ok(a.p.hp<1000);
    a.breakPart('arms');assert.equal(a.jadeLane(0),null);
    a.startMonAtk('bite');const len=a.jadeLane(0).len;
    a.breakPart('head');a.startMonAtk('bite');assert.ok(a.jadeLane(0).len<len);
  }
});
test('Peacock: arena bounds and pillar interrupts cancel the return',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.jadePlan.span+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.jadePlan.span*10/m.jadePlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.jadePlan);
  assert.ok(s.events.some(e=>e.name==='jpRock'));
});
test('Peacock: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=136 && !compatible({v:135,type:'state',hunt:'q33',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','plumage']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.jadePlan;
    assert.deepEqual(o.m.jadePlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<3;i++)assert.deepEqual(o.jadeLane(i),w.jadeLane(i));
      assert.deepEqual(o.jadeFlight(),w.jadeFlight());
    }
  }
});
test('Peacock: walking escape and greatsword punish before each recovery ends',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','stomp','rear','plumage']){
    const s=hunt(null,size),{m,p}=s;m.jadeSide=-side;
    p.z=(k==='charge'?9:k==='rear'?-3:3.2)*s.def.scale;
    s.startMonAtk(k==='rear'?'stomp':k);
    const f=m.jadePlan;
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='plumage'){
        if(t>-.8 && t<-.15 && Math.abs(p.x)<2.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
        if(t>.58 && t<1.1 && p.x*side<0)Object.assign(inp,{aimYaw:side*1.57,moveZ:127});
      }else if(k==='charge'){
        if(t>-.83 && t<.08 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
        if(t>f.span+.09 && t<f.span+1 && Math.abs(p.x)>.22*size)Object.assign(inp,{aimYaw:side*1.57,moveZ:127});
      }else if(t>-.83 && t<-.15)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(m.state==='atk' && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});
test('Peacock: the striking spur leads, the wings fold and the hips fully recover',async()=>{
  const a=buildMonsterActor('jade',5.66);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const pos=n=>node(n).getWorldPosition(new T.Vector3());
    const s=hunt(),{m,p}=s;
    for(const side of [-1,1]){
      Object.assign(p,{x:3*side,z:0});s.startMonAtk('stomp');
      m.t=m.jadePlan.wind;w.sync(m,0);
      assert.ok((pos('FlightR').z-pos('FlightL').z)*side>.47);
    }
    Object.assign(p,{x:0,z:12});s.startMonAtk('charge');
    beat(s,m.jadePlan.span+.74);w.sync(m,0);const tip=pos('FlightR');
    beat(s,m.jadePlan.span+1.04);w.sync(m,0);
    assert.ok(tip.distanceTo(pos('FlightR'))>.55);
    s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
    m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.55);
    m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
  }finally{a.dispose();}
});
