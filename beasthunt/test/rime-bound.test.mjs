import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q31'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0,trail:Array(8).fill([-4,12])});
  return s;
}
function beat(s,t){
  s.m.t=s.m.rimePlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Lynx: hunt a crossing runner but never predict a pet or chain leaps',()=>{
  const s=hunt(),{m,p}=s;
  assert.ok(s.pickAttack(7,0));assert.equal(m.ak,'charge');
  assert.ok(m.rimePlan.next);
  assert.ok(s.pickAttack(15,0));assert.equal(m.ak,'trace');
  p.trail=[];assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'bite');
  m.petFocus='friend';assert.equal(s.pickAttack(3,0),false);
  m.last='trace';assert.equal(s.pickAttack(9,0),false);
  delete m.petFocus;
  m.broke.tail=true;assert.equal(s.pickAttack(3,3),false);
});
test('Lynx: airborne crossing is safe, then warn on the original continuation, not a new heading',()=>{
  for(const side of [-1,1])for(const size of [.82,1,1.24]){
    const s=hunt(null,size),{p,m}=s;p.trail=Array(8).fill([-4*side,12]);
    s.startMonAtk('charge');m.enr=false;
    const f=m.rimePlan;
    p.z=5;p.trail=[];beat(s,-f.flight/2);
    assert.ok(m.air && m.y>1.6 && !s.rimePrint(0).active);
    assert.equal(s.rimePrint(1),null);
    beat(s,.01);assert.equal(p.hp,1000);assert.equal(m.y,0);
    beat(s,.17);const follow=s.rimePrint(1);
    assert.ok(follow.follow && follow.x*side>4 && !follow.active);
    assert.equal(s.rimePrint(0),null);
    p.x=-follow.x;p.z=follow.z;beat(s,1.22);
    assert.equal(p.hp,1000);p.x=follow.x;beat(s,1.25);
    assert.ok(p.hp<1000 && s.rimePrint(1).active);
    assert.deepEqual(s.events.filter(e=>e.name?.startsWith('rl')).map(e=>e.name),
      ['rlPounce','rlChirp','rlSnap']);
    beat(s,1.4);assert.equal(m.flag,2);assert.equal(s.rimePrint(1),null);
  }
});
test('Lynx: a severed brush, stationary trail or late rage never add a second leap',()=>{
  for(const part of ['tail','still','calm']){
    const s=hunt(),{m,p}=s;
    if(part==='still')p.trail=Array(8).fill([p.x,p.z]);
    else if(part==='calm')m.enr=false;
    else s.breakPart(part);
    s.startMonAtk('charge');m.enr=true;
    assert.ok(!m.rimePlan.next);
    beat(s,.17);assert.equal(s.rimePrint(1),null);
  }
  const hurt=hunt();hurt.breakPart('arms');hurt.breakPart('head');hurt.startMonAtk('charge');
  assert.equal(hurt.rimePrint(0).r,1.58);
  beat(hurt,.3);assert.equal(hurt.rimePrint(1).r,1.32);
  const next=hurt.m.rimePlan.next;
  beat(hurt,.98);assert.ok(hurt.m.air && hurt.m.y>1);
  beat(hurt,1.22);assert.equal(hurt.m.x,next.x);assert.equal(hurt.m.z,next.z);
  assert.ok(hurt.events.some(e=>e.name==='rlChirp'));
  const s=hunt();s.startMonAtk('charge');beat(s,.88);
  assert.ok(s.m.air);s.breakPart('arms');
  assert.ok(!s.m.air && !s.m.rimePlan && !s.m.y && !s.rimePrint(1));
});
test('Lynx: both leaps together spend at most one contact per hunter',()=>{
  const s=hunt(),{p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',w:{gs:15},armor:15});
  Object.assign(other,{x:5.4,z:12,inv:0,hp:1000,maxHp:1000});
  s.startMonAtk('charge');beat(s,.01);
  assert.ok(p.hp<1000);assert.equal(other.hp,1000);
  const hp=p.hp;Object.assign(p,{x:5.4,z:12,state:'idle',inv:0});
  beat(s,1.22);assert.equal(p.hp,hp);assert.ok(other.hp<1000);
});
test('Lynx: never rotate through the back or hit across the shoulder',()=>{
  for(const side of [-1,1]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,{x:.01*side,z:-3});s.startMonAtk('stomp');
    assert.ok(m.rimePlan.rear && Math.abs(m.rimePlan.turn)<.01);
    p.z=3;beat(s,.01);assert.equal(p.hp,1000);
    p.z=-3;beat(s,.05);assert.ok(p.hp<1000);
    m.broke.tail=true;assert.equal(s.rimePrint(0),null);
    Object.assign(p,{x:3*side,z:0});s.startMonAtk('stomp');
    const q=s.rimePrint(0);assert.ok(q.x*side>2 && !m.rimePlan.rear);
    assert.ok(Math.hypot(q.x+3*side,q.z)>q.r);
  }
});
test('Lynx: clip the leap to the arena, a pillar blocks both impacts',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2.05});
  s.startMonAtk('charge');beat(s,.01);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.rimePlan);
  assert.ok(s.events.some(e=>e.name==='rlRock'));
});
test('Lynx: delayed owner replays both arcs and exact mark windows from the world event',()=>{
  assert.ok(VERSION>=134 && !compatible({v:133,type:'state',hunt:'q31',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','trace']){
    const w=hunt('world'),o=hunt('owner');
    o.p.trail=[];o.p.x=-17;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.rimePlan;
    assert.deepEqual(o.m.rimePlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<105;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','y','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<3;i++)assert.deepEqual(o.rimePrint(i),w.rimePrint(i));
    }
  }
});
test('Lynx: a walking escape and a greatsword punish fit before each recovery ends',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','stomp','rear','trace']){
    const s=hunt(null,size),{m,p}=s;m.pawSide=-side;
    p.z=(k==='charge'?9:k==='rear'?-3:3.2)*s.def.scale;
    p.trail=Array(8).fill([-side*3.6*size,p.z]);
    s.startMonAtk(k==='rear'?'stomp':k);
    const f=m.rimePlan;
    const [from,to]=k==='charge'?[-.83,-.15]:k==='trace'?[-.89,-.04]:[-.82,-.06];
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(t>from && t<to)Object.assign(inp,{aimYaw:(k==='trace'?side:-side)*Math.PI/2,moveZ:127});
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
test('Lynx: load one wrist, crouch for a second leap, roll and release the hips',async()=>{
  const a=buildMonsterActor('rime',4.16);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const pos=n=>node(n).getWorldPosition(new T.Vector3());
    const s=hunt(),{m,p}=s;
    Object.assign(p,{x:3,z:0});s.startMonAtk('stomp');
    m.t=m.rimePlan.wind;w.sync(m,0);
    assert.ok(pos('PadFR').x>1.4 && pos('PadFL').x> -1.2);
    Object.assign(p,{x:0,z:12});s.startMonAtk('charge');
    beat(s,.58);w.sync(m,0);const leg=node('ThighR').quaternion.clone();
    beat(s,.98);w.sync(m,0);assert.ok(leg.angleTo(node('ThighR').quaternion)>.5);
    s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
    m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.6);
    m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
  }finally{a.dispose();}
});
