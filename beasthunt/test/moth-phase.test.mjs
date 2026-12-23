import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {mothChoice} from '../js/moth.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

const world={role:'world',localId:'p1',partySize:2},owner={role:'owner',localId:'p1'};
const save={weapon:'gs',w:{gs:15},armor:15};
function hunt(z=12,network,size=1){
  const s=new Sim({...questById('q24'),size},save,18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0,phase:2,enr:true,enrT:30});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k){
  s.startMonAtk(k);
  return s.m.mothPlan;
}
function run(s,input=()=>({})){
  const f=s.m.mothPlan;
  for(let i=0;i<390 && s.m.state==='atk';i++)s.step({[s.p.id]:input(s.m.t-f.wind)});
  assert.notEqual(s.m.state,'atk');
  return s.p.hp===s.p.maxHp;
}

test('Moth: head on, flank and rear, then alternate the two casts after close engagements',()=>{
  const s=hunt(3),m=s.m,pick=(d,a=0)=>mothChoice(m,d,a,1,100);
  assert.equal(pick(3,3),'sweep');assert.equal(pick(3,1.3),'stomp');
  assert.equal(pick(13),'eclipse');assert.equal(pick(3),'bite');
  cast(s,'bite');assert.equal(pick(3),'stomp');
  cast(s,'stomp');assert.equal(pick(3),'eclipse');
  cast(s,'eclipse');assert.equal(m.folds,0);
  cast(s,'bite');cast(s,'stomp');assert.equal(pick(3),'shuttle');
  m.petFocus='pet';assert.equal(pick(13),null);assert.equal(pick(3),'bite');
  m.last='bite';assert.equal(pick(3),null);
});
test('Moth: unarmed moth still closes on the hunter',()=>{
  const s=hunt(11);Object.assign(s.m.broke,{arms:true,tail:true,head:true});
  for(let j=0;j<200 && s.m.state==='chase';j++)s.step({});
  assert.ok(['stomp','bite'].includes(s.m.ak));
});
test('Moth: combs pull the second moon away, so move toward the moth after the first flash',()=>{
  for(const broken of [true,false])for(const dir of [-1,0,1]){
    const s=hunt();s.m.broke.head=broken;
    const f=cast(s,'eclipse');
    assert.ok(Math.abs(f.pupil.z-f.center.z-(broken?0:1.65))<1e-8);
    const safe=run(s,t=>({moveZ:t>1&&t<1.64?dir*127:0}));
    assert.equal(safe,dir<0 || broken && dir>0);
  }
});
test('Moth: even an arena-edge moon cannot slide beyond the wall',()=>{
  const s=hunt();s.p.z=s.R-.1;
  const f=cast(s,'eclipse');
  assert.ok(f.pupil.z<=s.R-1 && f.center.z<=s.R-1);
  assert.ok(run(s,t=>({moveZ:t>1?-127:0})));
});
test('Moth: the two eyes touch down on either side of an open centreline',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const gap of [true,false]){
    const s=hunt(2.4,undefined,size);
    s.p.z*=s.def.scale;
    if(!gap)s.p.x=side*2*s.def.scale;
    const f=cast(s,'stomp');
    assert.ok(f.marks.every(q=>Math.hypot(q.x-s.p.x,q.z-s.p.z)>=q.r)===gap);
    assert.equal(run(s),gap);
  }
});
test('Moth: the second train answers only in rage; cross toward the front to punish',()=>{
  for(const side of [-1,1])for(const rage of [true,false])for(const move of [true,false]){
    const s=hunt(),m=s.m,p=s.p;
    Object.assign(m,{phase:rage?2:0,enr:rage,enrT:rage?30:0});
    p.x=side*2*s.def.scale;p.z=-2.27*s.def.scale;
    const f=cast(s,'sweep');
    assert.equal(f.marks.length,rage?6:3);
    let counter=false;
    const safe=run(s,t=>{
      const light=t>f.delay+.03 && !counter;
      counter||=light;
      const h=s.mParts().find(a=>a.n==='head');
      return {aimYaw:t>f.delay?Math.atan2(h.x-p.x,h.z-p.z):0,moveZ:move&&t>-.79&&t<.61?127:0,light};
    });
    assert.equal(safe,move);
    if(move)assert.ok(m.brk.head>0);
  }
});
test('Moth: catching the streamer removes the return and its moving target',()=>{
  const s=hunt(-3);s.p.x=2;
  const f=cast(s,'sweep');
  while(s.m.t<f.wind+.38)s.updMon(1/60);
  const tip=s.mParts().filter(q=>q.n==='tail');
  assert.equal(tip.length,4);
  assert.ok(tip.some(q=>Math.hypot(q.x-f.marks[2].x,q.z-f.marks[2].z)<.35));
  s.breakPart('tail');
  assert.ok(!s.m.mothPlan && !s.mParts().some(q=>q.n==='tail'));
  assert.notEqual(mothChoice(s.m,3,2,1,100),'sweep');
});
test('Moth: severing silk in midair drops just the second diagonal',()=>{
  const s=hunt(),f=cast(s,'shuttle');
  for(let i=0;i<63;i++)s.step({});
  assert.equal(s.m.zones.length,13);
  assert.equal(f.knots.find(q=>q.cross).d,f.knots[0].d+.14);
  s.breakPart('tail');s.updZones(.01);
  assert.equal(s.m.zones.length,7);assert.ok(s.m.zones.every(q=>!q.cross));
});
test('Moth: the weave is previewed from its first frame and a lateral step misses all knots',()=>{
  for(const dir of [-1,0,1]){
    const s=hunt(),f=cast(s,'shuttle');
    assert.equal(f.knots.filter(q=>q.beat===0).length,1);
    assert.equal(run(s,t=>({moveX:t>-.57 && t<.57?dir*127:0})),dir!==0);
  }
});
test('Moth: the comb cannot swing to a new target after the windup starts',()=>{
  const s=hunt(3);s.p.x=3;s.m.broke.head=true;
  const f=cast(s,'bite');
  assert.equal(f.turn,.36);
  s.p.x=-3;
  assert.ok(run(s));assert.equal(s.m.yaw,f.aim);
});
test('Moth: both owners receive the same plan despite divergent movement',()=>{
  for(const k of ['bite','stomp','sweep','eclipse','shuttle']){
    const w=hunt(12,world),a=hunt(12,owner),b=hunt(12,owner);
    w.addPlayer('p2',save);Object.assign(w.players[1],{x:10,z:12});
    cast(w,k);
    const e=w.events.find(e=>e.type==='monsterState');
    a.receiveMonsterEvent(e,0);b.receiveMonsterEvent(e,0);a.p.x=-21;b.p.x=23;
    for(let j=0;j<380 && a.m.state==='atk';j++){
      a.step({});b.step({});
      for(const key of ['flag','yaw','mothPlan','zones'])assert.deepEqual(a.m[key],b.m[key]);
    }
    assert.equal(a.m.state,'chase');
  }
});
test('Moth: late warnings and mid-eclipse rejoin',()=>{
  const w=hunt(12,world),a=hunt(12,owner),f=cast(w,'eclipse');
  a.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),200);
  assert.ok(a.m.t<=f.wind-.62);
  for(let i=0;i<142;i++)w.step({});
  a.receiveMonsterEvent({monster:w.m,startTick:0},w.tick+5);
  assert.equal(a.m.t,w.m.t);assert.equal(a.m.zones[0].k,'pupil');
  assert.equal(a.m.zones[0].z,f.pupil.z);
});
test('Moth: six legs fold, mask lands and neither hips nor wings retain a tilt',async()=>{
  const s=hunt(),a=buildMonsterActor('moth',4.98);await a.ready;
  try{
    const w=a.motion,b=n=>w.model.getObjectByName(n),v=new T.Vector3();
    s.setMon('topple',4.6);w.sync(s.m,0);
    const rest=['Hips','SailL','CoxaR0','KiteR'].map(n=>[b(n),b(n).quaternion.clone()]);
    s.m.t=.42;w.sync(s.m,0);
    assert.ok(b('Mask').getWorldPosition(v).y<1.3);
    assert.ok(b('Hips').getWorldPosition(v).y<1);
    assert.ok(rest[0][1].angleTo(b('Hips').quaternion)>.4);
    s.m.t=4.6;w.sync(s.m,0);
    for(const [o,q] of rest)assert.ok(q.angleTo(o.quaternion)<.002,o.name);
  }finally{a.dispose();}
});
test('Moth: no mixed wire with pre-telegraph clients',()=>{
  assert.ok(compatible({v:VERSION}));assert.equal(compatible({v:127}),false);
});
