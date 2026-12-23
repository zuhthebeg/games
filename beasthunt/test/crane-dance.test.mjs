import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {craneChoice} from '../js/crane.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

const world={role:'world',localId:'p1',partySize:2},owner={role:'owner',localId:'p1'};
const save={weapon:'gs',w:{gs:15},armor:15};
function hunt(z=12,network,size=1){
  const s=new Sim({...questById('q25'),size},save,18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0,phase:2,enr:true,enrT:30});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k){
  s.startMonAtk(k);
  return s.m.cranePlan;
}
function run(s,input=()=>({})){
  const f=s.m.cranePlan;
  for(let i=0;i<390 && s.m.state==='atk';i++)s.step({[s.p.id]:input(s.m.t-f.wind)});
  assert.notEqual(s.m.state,'atk');
  return s.p.hp===s.p.maxHp;
}
import {pillarSpots} from '../js/pillars.js';

test('Crane: rear train, lifted foot, planted bill and distant glide have distinct ranges',()=>{
  const m=hunt().m,pick=(d,a=0)=>craneChoice(m,d,a,1,20);
  assert.equal(pick(3,2.6),'sweep');
  assert.equal(pick(3,1),'stomp');
  assert.equal(pick(4),'twinpeck');
  assert.equal(pick(13),'charge');
  m.broke.tail=true;assert.equal(pick(3,2.6),null);
  m.last='charge';assert.equal(pick(13),null);
  m.preen=2;assert.equal(pick(3),'stomp');
});
test('Crane: no glide or second bill while looking at a pet',()=>{
  const m=hunt().m;m.petFocus='pet';
  assert.equal(craneChoice(m,10,0,1,2),null);
  assert.equal(craneChoice(m,3,0,1,2),'bite');
  m.last='bite';assert.equal(craneChoice(m,3,0,1,7),null);
});
test('Crane: alternate support leg on centre; no swivel after the warning',()=>{
  const s=hunt(4);
  const f=cast(s,'twinpeck');s.p.x=-9;
  assert.ok(run(s));assert.equal(s.m.yaw,f.aim+f.cross);
  s.p.x=0;s.m.yaw=0;
  assert.equal(cast(s,'twinpeck').cross,-f.cross);
});
test('Crane: the second spear catches only the marked sidestep in rage',()=>{
  for(const side of [-1,1])for(const toward of [false,true])for(const rage of [false,true]){
    const s=hunt(4.75);
    Object.assign(s.m,{perch:-side,phase:0,enr:rage});
    const f=cast(s,'twinpeck');
    assert.equal(f.side,side);
    assert.equal(run(s,t=>({moveX:t>-.61&&Math.abs(s.p.x)<2.55?(toward?-side:side)*127:0})),!toward||!rage);
  }
});
test('Crane: crest loss cancels the crossing point and exposes the head',()=>{
  const s=hunt(4),f=cast(s,'twinpeck');
  s.p.x=3;
  while(!s.m.fired)s.step({});
  s.m.broke.head=true;
  s.step({});
  assert.equal(f.delay,0);
  assert.ok(s.mParts().some(p=>p.n==='head' && p.z>3.6));
  assert.ok(run(s));assert.equal(s.m.fired,1);
});
test('Crane: stationary hunter cannot be pushed ahead of a charge, opposite bank stays safe',()=>{
  for(const side of [-1,1])for(const lane of [-1,0,1])for(const broken of [false,true]){
    const s=hunt();s.m.perch=-side;s.m.broke.arms=broken;
    const f=cast(s,'charge');
    assert.equal(f.marks.length,broken?0:3);
    const safe=run(s,t=>({moveX:t>-.64&&Math.abs(s.p.x)<2.48?-side*lane*127:0}));
    assert.equal(safe,lane<0 || (broken && lane>0));
    assert.ok(Math.abs(s.m.z-f.length)<1e-5);
  }
});
test('Crane: leading the low wing into stone interrupts the whole pass',()=>{
  const s=hunt(),q=pillarSpots(s.q)[0];
  Object.assign(s.p,q);s.m.yaw=Math.atan2(q.x,q.z);
  cast(s,'charge');run(s);
  assert.equal(s.m.state,'topple');assert.equal(s.pd&1,1);assert.ok(!s.m.cranePlan);
  assert.ok(s.events.some(e=>e.name==='ecStone'));
});
test('Crane: a grazing lane ends at the arena rim without sliding along it',()=>{
  const s=hunt(15);s.m.x=s.p.x=s.R-2.35;
  const f=cast(s,'charge');
  assert.ok(Math.abs(Math.hypot(f.x,f.length)-(s.R-2))<.001);
  assert.ok(run(s));assert.ok(Math.abs(s.m.x-f.x)<1e-9);
});
test('Crane: toe, ash and blossom extinguished past the toe on wing break',()=>{
  for(const broken of [true,false]){
    const s=hunt(5.5);s.m.broke.arms=broken;
    const f=cast(s,'stomp');
    assert.equal(f.marks.length,broken?1:3);
    assert.equal(run(s),broken);
  }
});
test('Crane: follow the train in, and remove the flank follow-up with a wing break',()=>{
  for(const side of [-1,1])for(const enter of [true,false]){
    const s=hunt(-3);s.p.x=side*1.61;
    cast(s,'sweep');
    assert.equal(run(s,t=>({moveZ:enter && t>-.82 && t<.43?127:0})),enter);
    s.m.broke.arms=true;assert.equal(cast(s,'sweep').marks.length,2);
    s.breakPart('tail');
    assert.ok(!s.m.cranePlan && !s.mParts().some(q=>q.n==='tail'));
  }
});
test('Crane: three breaks still leave a close attack and a reachable hunter',()=>{
  const s=hunt(7);Object.assign(s.m.broke,{arms:true,tail:true,head:true});
  for(let j=0;j<200 && s.m.state==='chase';j++)s.step({});
  assert.equal(s.m.state,'atk');assert.equal(s.m.cranePlan.delay,0);
});
test('Crane: both owners keep the same position and fire times despite divergent inputs',()=>{
  for(const k of ['bite','stomp','sweep','charge','twinpeck']){
    const w=hunt(12,world),a=hunt(12,owner),b=hunt(12,owner);
    w.addPlayer('p2',save);Object.assign(w.players[1],{x:10,z:12});
    cast(w,k);
    const e=w.events.find(e=>e.type==='monsterState');
    a.receiveMonsterEvent(e,0);b.receiveMonsterEvent(e,0);a.p.x=-21;b.p.x=23;
    for(let j=0;j<380 && a.m.state==='atk';j++){
      a.step({});b.step({});
      for(const key of ['flag','yaw','x','z','cranePlan','fired'])assert.deepEqual(a.m[key],b.m[key]);
    }
    assert.equal(a.m.state,'chase');
  }
});
test('Crane: a late opener allows a dodge, rejoin never replays a spent bill',()=>{
  const w=hunt(5,world),a=hunt(5,owner),f=cast(w,'twinpeck');
  a.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),200);
  assert.ok(a.m.t<=f.wind-.62);
  for(let i=0;i<91;i++)w.step({});
  a.receiveMonsterEvent({monster:w.m,startTick:0},w.tick+5);
  assert.equal(a.m.t,w.m.t);assert.equal(a.m.fired,1);
  assert.ok(run(a));assert.equal(a.m.fired,2);
});
test('Crane: right elbow down on impact, free stilt kicks, then no residual roll',async()=>{
  const s=hunt(),a=buildMonsterActor('crane',4.96);await a.ready;
  try{
    const w=a.motion,b=n=>w.model.getObjectByName(n),v=new T.Vector3();
    s.setMon('topple',4.6);w.sync(s.m,0);
    const rest=['Hips','WingR','ShinL','FootR','Bill'].map(n=>[b(n),b(n).quaternion.clone()]);
    s.m.t=.39;w.sync(s.m,0);
    assert.ok(b('Hips').getWorldPosition(v).y<1.49);
    assert.ok(rest[0][1].angleTo(b('Hips').quaternion)>1);
    const knee=b('ShinL').quaternion.clone();
    s.m.t=.56;w.sync(s.m,0);assert.ok(knee.angleTo(b('ShinL').quaternion)>.13);
    s.m.t=4.6;w.sync(s.m,0);
    for(const [o,q] of rest)assert.ok(q.angleTo(o.quaternion)<.002,o.name);
  }finally{a.dispose();}
});
test('Crane: old owners cannot join a room with banked glides',()=>{
  assert.ok(compatible({v:VERSION}));assert.equal(compatible({v:128}),false);
});
