import test from 'node:test';
import assert from 'node:assert/strict';
import {compatible,VERSION} from '../js/net/protocol.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {orchidChoice} from '../js/orchid.js';
import {pillarSpots} from '../js/pillars.js';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q30'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:8.5,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.orchidPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Orchid: commit a near sickle, protect the bud, no repeated pet jab or long dash',()=>{
  const {m}=hunt();
  assert.equal(orchidChoice(m,3,.25,1),'bite');
  assert.equal(orchidChoice(m,3,1,1),'stomp');
  assert.equal(orchidChoice(m,11,0,1),'shear');
  m.last='shear';assert.equal(orchidChoice(m,11,0,1),'charge');
  m.last='charge';assert.equal(orchidChoice(m,18,0,1),null);
  assert.equal(orchidChoice(m,3,3,1),'stomp');
  m.broke.tail=true;assert.equal(orchidChoice(m,3,3,1),null);
  m.petFocus='friend';
  assert.equal(orchidChoice(m,12,0,1),null);
  assert.equal(orchidChoice(m,3,.3,1),'bite');
  m.last='bite';assert.equal(orchidChoice(m,3,0,1),null);
});
test('Orchid: the bud reels back one blade, leaving the far bank open after rage expires',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1]){
    const s=hunt(null,size),{m,p}=s;
    p.x=side;s.startMonAtk('shear');m.enr=false;
    const i=side>0?1:0;
    p.x=0;beat(s,.01);assert.equal(p.hp,1000);
    beat(s,.23);const q=s.orchidLane(i);
    assert.ok(q.x*side>0 && !q.active && q.cue==='omHook');
    assert.equal(s.orchidLane(1-i),null);
    p.x=-q.x;beat(s,.96);assert.equal(p.hp,1000);
    p.x=q.x;beat(s,.99);assert.ok(p.hp<1000);
    assert.deepEqual(s.events.filter(e=>e.name?.startsWith('om')).map(e=>e.name),
      ['omSlice','omRatchet','omHook','omThorn']);
    beat(s,1.21);assert.equal(m.flag,2);assert.equal(s.orchidLane(i),null);
  }
});
test('Orchid: cancel the pending recut independently of the centre; never invent one on rage onset',()=>{
  for(const cut of ['arms','tail','head',null]){
    const s=hunt(),{m}=s;
    if(!cut)m.enr=false;
    s.startMonAtk('shear');m.enr=true;
    beat(s,.25);
    if(cut)m.broke[cut]=true;
    s.p.x=-3.6;beat(s,.97);
    assert.equal(!!s.orchidLane(0),cut==='head');
    assert.equal(s.p.hp<1000,cut==='head');
    assert.equal(!!s.orchidLane(2),cut!=='head');
    s.setMon('topple',3);assert.ok(!m.orchidPlan && !s.orchidLane(0));
  }
});
test('Orchid: crossing the two beats cannot spend the same hunter twice',()=>{
  const s=hunt(),{p}=s;p.x=3.4;
  s.startMonAtk('shear');beat(s,.01);assert.ok(p.hp<1000);
  const hp=p.hp;
  Object.assign(p,{x:3.6,z:6,state:'idle',inv:0});beat(s,.98);
  assert.equal(p.hp,hp);
});
test('Orchid: rear bud does not turn through the hunter or hit the front',()=>{
  for(const x of [-.01,.01]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,{x,z:-3});s.startMonAtk('stomp');
    assert.ok(m.orchidPlan.rear && Math.abs(m.orchidPlan.turn)<.01);
    p.z=3;beat(s,.01);assert.equal(p.hp,1000);
    p.z=-3;beat(s,.05);assert.ok(p.hp<1000);
    m.broke.tail=true;assert.equal(s.orchidLane(0),null);
  }
});
test('Orchid: glide hits only under the travelling edge and stops at a pillar',()=>{
  const s=hunt(),{m,p}=s;
  p.z=13;s.startMonAtk('charge');
  const f=m.orchidPlan,q=s.orchidLane(0);
  assert.ok(q.len>13);beat(s,.02);
  assert.equal(p.hp,1000);assert.ok(s.orchidLane(0).len<3);
  beat(s,f.delay*.96);assert.ok(p.hp<1000);
  m.x=0;m.z=s.R-3;m.yaw=0;p.z=s.R;s.startMonAtk('charge');
  beat(s,m.orchidPlan.delay);assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});
  Object.assign(p,{x:a.x+1.34,z:a.z+2.27});
  s.startMonAtk('charge');beat(s,m.orchidPlan.delay);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.orchidPlan);
  assert.ok(s.events.some(e=>e.name==='omStone'));
});
test('Orchid: delayed owner shares the locked cuts, including the extra rage blade',()=>{
  assert.ok(VERSION>=133 && !compatible({v:132}));
  for(const k of ['bite','stomp','charge','shear']){
    const w=hunt('world'),o=hunt('owner');
    w.p.x=3;o.p.x=-11;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),95);
    const f=w.m.orchidPlan;
    assert.deepEqual(o.m.orchidPlan,f);
    assert.ok(o.m.t<=f.wind-.62+1e-9);
    for(const t of [.01,.27,.55,.61,.96,1.21]){
      if(t>f.delay+.02)break;
      beat(w,t);beat(o,t);
      for(const n of ['x','z','yaw','fired','flag'])assert.equal(o.m[n],w.m[n]);
      for(let i=0;i<3;i++)assert.deepEqual(o.orchidLane(i),w.orchidLane(i));
    }
  }
});
test('Orchid: a walking escape and a greatsword punish fit before each recovery ends',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','stomp','rear','shear']){
    const s=hunt(null,size),{m,p}=s;m.hookSide=-side;
    p.z=(k==='charge'?9:k==='rear'?-3:3.2)*s.def.scale;
    s.startMonAtk(k==='rear'?'stomp':k);
    const f=m.orchidPlan;
    const [from,to]=k==='charge'?[-.83,-.15]:k==='shear'?[.24,.90]:[-.82,-.06];
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(t>from && t<to)Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127});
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
test('Orchid: lowered hook and bud, winding wing and shoulder roll reset cleanly',async()=>{
  const a=buildMonsterActor('orchid',5.16);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const pos=n=>node(n).getWorldPosition(new T.Vector3());
    const s=hunt(),{m,p}=s;
    for(const z of [3,-3]){
      Object.assign(p,{x:2,z});
      s.startMonAtk('stomp');m.t=m.orchidPlan.wind;w.sync(m,0);
      if(z<0)assert.ok(pos('Sepal').y<1.25);
      else assert.ok(pos('BladeR').y<1.8 && pos('BladeL').y>2.5);
    }
    p.z=10;s.startMonAtk('shear');
    m.t=m.orchidPlan.wind+.59;w.sync(m,0);
    const wing=node('WingR').quaternion.clone();
    m.broke.tail=true;w.sync(m,0);
    assert.ok(wing.angleTo(node('WingR').quaternion)>.75);
    s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
    m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.6);
    m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
  }finally{a.dispose();}
});
