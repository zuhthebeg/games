import test from 'node:test';
import assert from 'node:assert/strict';
import {compatible,VERSION} from '../js/net/protocol.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {bellChoice,bellDisc} from '../js/bell.js';
import {pillarSpots} from '../js/pillars.js';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q29'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:8.5,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.bellPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Bell Hare: range, flank, close pressure, spacing reset and companion restraint',()=>{
  const {m}=hunt();
  assert.equal(bellChoice(m,3,.25,1),'bite');
  assert.equal(bellChoice(m,3,2,1),'stomp');
  assert.equal(bellChoice(m,11,0,1),'chime');
  m.last='chime';assert.equal(bellChoice(m,11,0,1),'charge');
  m.last='bite';assert.equal(bellChoice(m,3,0,1),'stomp');
  m.last='stomp';assert.equal(bellChoice(m,3,0,1),'chime');
  m.broke.head=m.broke.tail=true;
  assert.equal(bellChoice(m,3,0,1),'charge');
  m.petFocus='friend';
  assert.equal(bellChoice(m,12,0,1),null);
  assert.equal(bellChoice(m,3,.3,1),'bite');
  m.last='bite';assert.equal(bellChoice(m,3,0,1),null);
});
test('Bell Hare: echoes alternate banks, target movement and rage expiry cannot drag them',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1]){
    const s=hunt(null,size),{m,p}=s;
    m.pendulum=-side;s.startMonAtk('chime');
    const q=s.bellStamp(3),r=s.bellStamp(4);
    assert.ok(q.x*side>0 && r.x*side<0 && q.z>r.z);
    assert.ok(!q.active && !r.active);
    m.enr=false;Object.assign(p,{x:q.x,z:q.z});
    beat(s,.599);assert.equal(p.hp,1000);
    beat(s,.601);assert.ok(p.hp<1000);
    assert.equal(s.bellStamp(3).x,q.x);
    const hp=p.hp;
    Object.assign(p,{x:r.x,z:r.z,inv:0,state:'idle'});
    beat(s,1.21);assert.ok(s.bellStamp(4).active);assert.equal(p.hp,hp);
    assert.deepEqual(s.events.filter(e=>e.name==='bhEcho').map(e=>e.name),['bhEcho','bhEcho']);
    beat(s,1.46);assert.ok(!s.bellStamp(4) && m.flag===2);
  }
});
test('Bell Hare: cancel pending notes independently, drop warnings and flight on interruption',()=>{
  for(const cut of ['head','tail','arms']){
    const s=hunt(),{m}=s;
    s.startMonAtk('chime');
    const q=s.bellStamp(0);
    m.broke[cut]=true;
    assert.equal(!!s.bellStamp(2),cut!=='head');
    assert.equal(!!s.bellStamp(3),cut!=='tail');
    assert.equal(!!s.bellStamp(4),cut==='arms');
    assert.equal(s.bellStamp(0).r<q.r,cut==='arms');
    s.setMon('chase');s.startMonAtk('charge');beat(s,.27);
    assert.ok(m.air && m.y>1.5);
    s.breakPart(cut==='head'?'tail':'head');
    assert.ok(!bellDisc(m,0) && !m.air && !m.bellPlan && m.y===0);
  }
  const s=hunt();s.m.enr=false;s.startMonAtk('chime');
  assert.equal(s.m.bellPlan.marks.length,3);
});
test('Bell Hare: face a rear kick across the yaw seam without spinning; protect the front',()=>{
  for(const side of [-1,1])for(const x of [-.02,.02]){
    const s=hunt(),{m,p}=s;
    m.pendulum=-side;Object.assign(p,{x,z:-3});
    s.startMonAtk('stomp');
    assert.ok(m.bellPlan.rear && Math.abs(m.bellPlan.turn)<.68);
    const q=bellDisc(m,0);
    assert.ok(q.z<0);p.z=3;beat(s,.01);assert.equal(p.hp,p.maxHp);
    p.z=-3;beat(s,.05);assert.ok(p.hp<p.maxHp);
  }
});
test('Bell Hare: two real landings; no damage on ascent, no retarget, no repeat hit',()=>{
  for(const d of [3,11,19])for(const i of [0,1]){
    const s=hunt(),{m,p}=s;p.z=d;
    s.startMonAtk('charge');
    const q=m.bellPlan.marks[i];
    Object.assign(p,{x:q.x,z:q.z});
    beat(s,q.at-.2);
    assert.ok(m.air && m.y>1 && p.hp===1000);
    beat(s,q.at+.001);
    assert.ok(!m.air && !m.y && p.hp<1000);
    assert.ok(Math.hypot(m.x-q.root.x,m.z-q.root.z)<1e-10);
    const hp=p.hp,r=m.bellPlan.marks[1];
    Object.assign(p,{x:r.x,z:r.z,state:'idle',inv:0});
    beat(s,1.34);assert.equal(p.hp,hp);
    beat(s,1.46);assert.equal(m.flag,2);
  }
});
test('Bell Hare: clip both roots to the arena; a pillar landing cancels the rest',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-3;p.z=s.R;
  s.startMonAtk('charge');
  for(const {root} of m.bellPlan.marks)assert.ok(Math.hypot(root.x,root.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});
  Object.assign(p,{x:a.x,z:a.z+1.97});
  s.startMonAtk('charge');beat(s,1.321);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.bellPlan);
  assert.ok(s.events.some(e=>e.name==='bhStone'));
});
test('Bell Hare: delayed co-op owner shares the marked feet, flight and spent notes',()=>{
  assert.ok(VERSION>=132 && !compatible({v:131}));
  for(const k of ['bite','stomp','charge','chime']){
    const w=hunt('world'),o=hunt('owner');
    w.p.x=3;o.p.x=-11;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),95);
    const f=w.m.bellPlan;
    assert.deepEqual(o.m.bellPlan,f);
    assert.ok(o.m.t<=f.wind-.62+1e-9);
    for(const t of [.01,.27,.55,.61,1,1.21,1.33,1.46]){
      if(t>f.delay+.02)break;
      beat(w,t);beat(o,t);
      for(const n of ['x','z','y','yaw','fired','flag'])assert.equal(o.m[n],w.m[n]);
      for(let i=0;i<5;i++)assert.deepEqual(bellDisc(o.m,i),bellDisc(w.m,i));
    }
  }
});
test('Bell Hare: a walking escape and a greatsword punish fit before each recovery ends',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','stomp','rear','chime']){
    const s=hunt(null,size),{m,p}=s;m.pendulum=-side;
    p.z=(k==='charge'?9:k==='rear'?-3:3.2)*s.def.scale;
    s.startMonAtk(k==='rear'?'stomp':k);
    const f=m.bellPlan;
    const [from,to]=k==='charge'?[.42,1.2]:k==='chime'?[.31,1.16]:[-.82,-.06];
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(t>from && t<to)Object.assign(inp,{aimYaw:side*(k==='chime'?1:-1)*Math.PI/2,moveZ:127});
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
test('Bell Hare: loaded paw, high heel, tail swing and shoulder collapse release cleanly',async()=>{
  const a=buildMonsterActor('bell',5.1);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const pos=n=>node(n).getWorldPosition(new T.Vector3());
    const s=hunt(),{m,p}=s;
    for(const z of [3,-3]){
      Object.assign(p,{x:2,z});
      s.startMonAtk('stomp');m.t=m.bellPlan.wind;w.sync(m,0);
      if(z<0)assert.ok(pos('HeelR').y>1.1 && pos('HeelL').y<.4);
      else assert.ok(pos('FistR').y<.4 && pos('FistL').y>.98);
    }
    s.startMonAtk('chime');
    m.t=m.bellPlan.wind+.56;w.sync(m,0);const x=pos('Bell').x;
    m.t+=.6;w.sync(m,0);assert.ok(x*pos('Bell').x<0);
    s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
    m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.57);
    m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
  }finally{a.dispose();}
});
