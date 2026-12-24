import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q35'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.ramPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Ridge: range, flanks, spent attacks and a broken crown change the response',()=>{
  for(const [x,z,k] of [[1,3,'bite'],[3,0,'bite'],[0,-3,'stomp'],[0,10,'crosswind'],[0,18,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);assert.equal(m.ramPlan.rear,z<0);
    assert.equal(m.ramPlan.hook,z===0);
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
  }
  const s=hunt(),{m}=s;
  m.broke.head=true;assert.equal(s.pickAttack(3,1.5),false);
  assert.ok(s.pickAttack(12,0));assert.equal(m.ak,'charge');
  s.p.x=4;assert.ok(s.pickAttack(12.65,.32));assert.equal(m.ak,'crosswind');
  m.broke.tail=true;m.last=null;
  assert.ok(s.pickAttack(12.65,.32));assert.equal(m.ak,'charge');
});
test('Ridge: a raised spur announces a moving crest; the wash and spent side cannot hit',()=>{
  for(const side of [-1,1]){
    const s=hunt(),{m,p}=s;m.ramSide=-side;p.z=3.2;
    s.startMonAtk('stomp');
    const f=m.ramPlan;assert.equal(f.side,side);
    assert.ok(f.vent && !s.ramLane(1).active && !s.ramLane(2).active);
    p.x=side*4;
    beat(s,.01);assert.equal(p.hp,1000);
    beat(s,.28);assert.equal(s.ramLane(0),null);
    beat(s,.66);assert.equal(p.hp,1000);
    assert.ok(s.ramLane(1).active && !s.ramLane(2).active);
    p.x=side*1.42;beat(s,.96);assert.equal(p.hp,1000);
    p.x=side*4;beat(s,1.07);assert.ok(p.hp<1000);
    const hp=p.hp;
    Object.assign(p,{inv:0,state:'idle',x:side*4,z:3.2});
    beat(s,1.11);assert.equal(p.hp,hp);
    beat(s,f.delay+.001);assert.equal(s.ramLane(1),null);
    for(const name of ['grStamp','grWind'])assert.equal(s.events.filter(e=>e.name===name).length,1);
  }
});
test('Ridge: actual footwork through the crest, short vanes and broken spurs',()=>{
  for(const size of [.78,1.28])for(const side of [-1,1])for(const mode of ['into','away','roll','arms','tail','long']){
    const s=hunt(null,size),{m,p}=s;
    m.ramSide=-side;p.z=(mode==='tail'||mode==='long'?5.5:3.1)*size;
    if(mode==='arms'||mode==='tail')s.breakPart(mode);
    s.startMonAtk('stomp');
    assert.equal(!!s.ramLane(1),mode!=='arms');
    for(let tick=0;tick<340 && m.state==='atk';tick++){
      const t=m.t-m.ramPlan.wind,inp={};
      if(t>-.86 && t<0 && Math.abs(p.x)<3.1*size)
        Object.assign(inp,{aimYaw:(mode==='away'?-side:side)*Math.PI/2,moveZ:127});
      if(mode==='roll'&&t>.69&&t<.73)
        Object.assign(inp,{dodge:true,aimYaw:-side*Math.PI/2,moveZ:127});
      s.step({[p.id]:inp});
    }
    assert.equal(p.hp===p.maxHp,!['into','long'].includes(mode),[size,side,mode].join(':'));
  }
});
test('Ridge: normal slam, interruption and mirrored rear kicks leave no side gust',()=>{
  const s=hunt(),{m,p}=s;
  m.enr=false;p.z=3;s.startMonAtk('stomp');assert.equal(s.ramLane(1),null);
  m.enr=true;s.startMonAtk('stomp');beat(s,.24);s.breakPart('arms');
  assert.equal(m.state,'flinch');assert.ok(!m.ramPlan && !s.ramLane(2));
  for(const x of [-1,1]){
    Object.assign(p,{x,z:-3});m.yaw=0;
    s.startMonAtk('stomp');assert.ok(m.ramPlan.rear && !s.ramLane(1));
    assert.ok(Math.cos(s.ramLane(0).yaw)<-.9);
  }
  const length=s.ramLane(0).len;s.breakPart('tail');s.startMonAtk('stomp');
  assert.ok(s.ramLane(0).len<length);
});
test('Ridge: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.ramPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.ramPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Ridge: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.ramPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.ramPlan.delay*10/m.ramPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.ramPlan);
  assert.ok(s.events.some(e=>e.name==='grRock'));
});
test('Ridge: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=138 && !compatible({v:137,type:'state',hunt:'q35',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','crosswind']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.ramPlan;
    assert.deepEqual(o.m.ramPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<3;i++)assert.deepEqual(o.ramLane(i),w.ramLane(i));
      assert.deepEqual(o.galeFront(),w.galeFront());
    }
  }
});
test('Ridge: sidestep or roll and a greatsword punish before each recovery ends',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const k of ['bite','charge','stomp','hook','rear','crosswind']){
    const s=hunt(null,size),{m,p}=s;m.ramSide=-side;
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hook'?0:k==='crosswind'?7:3.2)*size;
    if(k==='hook')p.x=side*3*size;
    s.startMonAtk(k==='hook'?'bite':k==='rear'?'stomp':k);
    const f=m.ramPlan;
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='crosswind'){
        if(t>.62 && t<.66)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,dodge:true});
      }else if(k==='stomp'){
        if(t>-.86 && t<0 && Math.abs(p.x)<2.6*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(k==='charge'){
        if(t>-.83 && t<.08 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(t>-.83 && t<-.15)Object.assign(inp,{aimYaw:k==='hook'?0:-side*1.57,moveZ:127});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=k==='crosswind'?s.mParts().find(q=>q.n==='head'):s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(m.state==='atk' && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});
test('Ridge: the marked hoof lifts, both plant on cue, a hind kick reaches the rear strip and hips recover',async()=>{
  const a=buildMonsterActor('ram',5.52);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n),at=n=>node(n).getWorldPosition(new T.Vector3());
    for(const side of [-1,1]){
      const s=hunt(),{m,p}=s;
      m.ramSide=-side;p.z=3;s.startMonAtk('stomp');
      beat(s,-.4);w.sync(m,0);
      assert.ok(side*(at('PadFR').x+at('PadFL').x)>.14);
      beat(s,0);w.sync(m,0);
      const q=s.ramLane(0);
      for(const n of ['PadFL','PadFR']){
        const pt=at(n);assert.ok(Math.abs(pt.x-q.x)<q.width/2 && pt.z>q.z && pt.z<q.z+q.len && pt.y<1.1);
      }
      const head=node('Skull').quaternion.clone();
      beat(s,m.ramPlan.vent);w.sync(m,0);
      assert.ok(head.angleTo(node('Skull').quaternion)>.3);
      p.z=-3;s.startMonAtk('stomp');beat(s,0);w.sync(m,0);
      for(const n of ['PadHL','PadHR'])assert.ok(at(n).z< -2.8 && at(n).y>1.6);
      s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
      m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.9);
      m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
    }
  }finally{a.dispose();}
});
