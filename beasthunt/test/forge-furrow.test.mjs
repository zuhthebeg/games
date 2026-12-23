import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q32'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.forgePlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Furnace: smelting primes a single close drive after the hook, never at a pet',()=>{
  const s=hunt(),{m,p}=s;
  p.z=3;
  s.startMonAtk('smelting');beat(s,.01);
  assert.ok(m.forgeHeat);
  assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'bite');
  m.petFocus='pet';assert.equal(s.pickAttack(3,0),false);
  assert.equal(s.pickAttack(12,0),false);delete m.petFocus;
  assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'charge');
  assert.ok(!m.forgeHeat && m.forgePlan.ignite);
  m.last='bite';assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'stomp');
  m.broke.tail=true;assert.equal(s.pickAttack(3,3),false);
});
test('Furnace: the wider amber warning follows the actual run, not the wandering hunter',()=>{
  for(const side of [-1,1])for(const size of [.82,1,1.24]){
    const s=hunt(null,size),{p,m}=s;
    s.startMonAtk('charge');m.enr=false;
    const f=m.forgePlan,lane=s.forgeLane(0);
    assert.ok(!lane.active && !s.forgeLane(1));
    p.x=side*2.24*size;
    beat(s,f.span*.75);assert.equal(p.hp,1000);
    beat(s,f.span+.01);
    const q=s.forgeLane(1);
    assert.ok(!s.forgeLane(0) && !q.active && q.width>lane.width);
    assert.equal(q.len,m.z);assert.equal(q.yaw,0);
    beat(s,f.span+1.10);assert.equal(p.hp,1000);
    p.x=side*(q.width/2+.01);beat(s,f.span+1.12);assert.equal(p.hp,1000);
    p.x=side*(q.width/2-.01);beat(s,f.span+1.15);assert.ok(p.hp<1000);
    assert.deepEqual(s.events.filter(e=>e.name?.startsWith('fb')).map(e=>e.name),
      ['fbRake','fbDrive','fbHiss','fbPour']);
    beat(s,f.delay+.01);assert.equal(m.flag,2);assert.equal(s.forgeLane(1),null);
  }
});
test('Furnace: one hit per hunter across tusks and ignition, no instantaneous full-lane damage',()=>{
  const s=hunt(),{p,m}=s;
  const other=s.addPlayer('p2',{weapon:'gs',w:{gs:15},armor:15});
  Object.assign(other,{x:2.48,z:11,inv:0,hp:1000,maxHp:1000});
  s.startMonAtk('charge');const {span}=m.forgePlan;
  beat(s,.01);assert.equal(p.hp,1000);
  beat(s,span*.8);assert.ok(p.hp<1000);assert.equal(other.hp,1000);
  const hp=p.hp;Object.assign(p,{x:0,z:11,state:'idle',inv:0});
  beat(s,span+1.14);assert.equal(p.hp,hp);assert.ok(other.hp<1000);
});
test('Furnace: head narrows the plough, tail quells the trench, rage cannot relight it mid-drive',()=>{
  for(const part of ['head','tail','calm']){
    const s=hunt(),{m}=s;
    if(part==='calm')m.enr=false;else s.breakPart(part);
    s.startMonAtk('charge');m.enr=true;
    assert.equal(s.forgeLane(0).width,part==='head'?2.78:3.86);
    beat(s,m.forgePlan.span+.1);
    assert.equal(!!s.forgeLane(1),part==='head');
    s.breakPart('tail');assert.equal(s.forgeLane(1),null);
  }
});
test('Furnace: the back lash never spins the body, a dropped plate leaves the other side open',()=>{
  for(const side of [-1,1]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,{x:.01*side,z:-3});s.startMonAtk('stomp');
    assert.ok(m.forgePlan.rear && Math.abs(m.forgePlan.turn)<.01);
    p.z=3;beat(s,.01);assert.equal(p.hp,1000);
    p.z=-3;beat(s,.05);assert.ok(p.hp<1000);
    const a=hunt();Object.assign(a.p,{x:3*side,z:0});a.startMonAtk('stomp');
    a.p.x*=-1;beat(a,.01);assert.equal(a.p.hp,1000);
    const width=a.forgeLane(0).width;
    a.m.broke.arms=true;assert.ok(a.forgeLane(0).width<width);
    a.p.x*=-1;beat(a,.08);assert.ok(a.p.hp<1000);
  }
});
test('Furnace: arena bounds and pillar interrupts terminate the seam',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.forgePlan.span+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.forgePlan.span*10/m.forgePlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.forgePlan);
  assert.ok(s.events.some(e=>e.name==='fbRock'));
});
test('Furnace: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=135 && !compatible({v:134,type:'state',hunt:'q32',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','smelting']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.forgePlan;
    assert.deepEqual(o.m.forgePlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<2;i++)assert.deepEqual(o.forgeLane(i),w.forgeLane(i));
      assert.deepEqual(o.forgeFan(),w.forgeFan());
    }
  }
});
test('Furnace: walking escape and greatsword punish before each recovery ends',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','stomp','rear','smelting']){
    const s=hunt(null,size),{m,p}=s;m.ironSide=-side;
    p.z=(k==='charge'?9:k==='rear'?-3:3.2)*s.def.scale;
    s.startMonAtk(k==='rear'?'stomp':k);
    const f=m.forgePlan;
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='smelting'){
        if(t>-.8 && t<-.15 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
        if(t>.22 && t<1.1 && p.x*side<0)Object.assign(inp,{aimYaw:side*1.57,moveZ:127});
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
test('Furnace: shoulder asymmetry, tail drag, hip roll and clean recovery',async()=>{
  const a=buildMonsterActor('forge',5.2);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const pos=n=>node(n).getWorldPosition(new T.Vector3());
    const s=hunt(),{m,p}=s;
    Object.assign(p,{x:3,z:0});s.startMonAtk('stomp');
    m.t=m.forgePlan.wind;w.sync(m,0);
    assert.ok(pos('PadFR').x>1.4 && pos('PadFL').x> -1.2);
    Object.assign(p,{x:0,z:12});s.startMonAtk('charge');
    beat(s,m.forgePlan.span*.54);w.sync(m,0);const tip=pos('Tail2');
    beat(s,m.forgePlan.span+.98);w.sync(m,0);assert.ok(pos('Tail2').y>tip.y+.5);
    s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
    m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.6);
    m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
  }finally{a.dispose();}
});
