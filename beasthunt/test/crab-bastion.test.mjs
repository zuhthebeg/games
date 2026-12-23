import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,MA} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {crabChoice,inCrabLane} from '../js/crab.js';

const world={role:'world',partySize:2,localId:'p1'},owner={role:'owner',localId:'p1'};
function hunt(z=3,network,size=1,weapon='gs'){
  const s=new Sim({...questById('q16'),size},{weapon,w:{gs:8,bow:8},armor:8},18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k='shell',rage=true){
  Object.assign(s.m,{enr:rage,enrT:rage?20:0});
  s.startMonAtk(k);
  return s.m.crabPlan;
}
function finish(s){
  for(let i=0;i<340 && s.m.state==='atk';i++)s.step({});
  assert.notEqual(s.m.state,'atk');
  assert.ok(!s.m.crabPlan && !s.m.guard);
}
test('Crab reads distance and bearing, not a dice roll; pet never draws a salvo',()=>{
  const m=hunt().m,pick=(d,a=0)=>crabChoice(m,d,a,1,5);
  assert.equal(pick(3),'bite');
  assert.equal(pick(3,1.6),'sweep');
  assert.equal(pick(3,3),'shell');
  assert.equal(pick(13),'mortar');
  m.last='mortar';assert.equal(pick(13),'scuttle');
  m.last='shell';m.keepUntil=10;assert.equal(pick(3),'scuttle');assert.equal(pick(3,3),null);
  m.last='bite';assert.equal(pick(3),'stomp');
  m.petFocus='pet';assert.equal(pick(3),'bite');
  assert.equal(pick(15),null);assert.equal(pick(3,2),null);
});

test('Crab: guard covers the body and face but not the battlement, even for a host',()=>{
  for(const role of [undefined,world])for(const part of ['body','head','tail']){
    const s=hunt(3,role),o=hunt(3,role);
    cast(s);cast(o);
    for(let i=0;i<35;i++){s.step({});o.step({})}
    delete o.m.guard;
    assert.equal(s.m.guard,1);
    const strike=v=>{const old=v.m.hp;v.hitMonster(part,200,0,1,1);return old-v.m.hp};
    assert.ok(Math.abs(strike(s)/strike(o)-(part==='tail'?1:.2))<.02);
  }
});

test('Crab: an actual rear greatsword combo breaks the keep, ending both artillery and guard',()=>{
  const s=hunt(-4),m=s.m;
  cast(s);
  for(let i=0;i<320 && m.state==='atk';i++)
    s.step({[s.p.id]:{aimYaw:0,light:i%14===0}});
  assert.ok(m.broke.tail && !m.guard && !m.crabPlan);
  assert.equal(s.p.hp,s.p.maxHp);
  for(const d of [3,7,15])for(const a of [0,1.4,3])
    assert.ok(!['shell','mortar'].includes(crabChoice(m,d,a,1,60)));
});

test('Crab: unbroken claws close the front only in rage; broken claws shorten the sides',()=>{
  for(const rage of [false,true])for(const broken of [false,true]){
    const s=hunt();s.m.broke.arms=broken;
    const f=cast(s,'shell',rage);
    assert.equal(!!f.gate,rage&&!broken);
    assert.equal(inCrabLane(f.lanes[1],{x:6,z:0}),!broken);
    finish(s);assert.equal(s.p.hp<s.p.maxHp,rage&&!broken);
    const g=cast(s,'stomp');assert.equal(g.marks.length,broken?1:2);
  }
});

test('Crab: wait on centreline until the side strike, then walk through either spent lane',()=>{
  for(const size of [.78,1,1.28])for(const weapon of ['gs','bow'])for(const side of [-1,1]){
    const s=hunt(3.6*size,undefined,size,weapon),f=cast(s);
    for(let i=0;i<310 && s.m.state==='atk';i++){
      const go=s.m.t>f.wind+.17 && side*s.p.x<3.4*s.def.scale;
      s.step({[s.p.id]:{aimYaw:0,moveX:go?-side*127:0}});
    }
    assert.ok(!inCrabLane(f.gate,s.p));
    assert.equal(s.p.hp,s.p.maxHp);
  }
});

test('Crab: both flanks and gate share one hit ledger',()=>{
  const s=hunt(0);s.noRed=true;s.p.x=4;cast(s);
  while(!s.m.flag && s.m.t<3)s.step({});
  const hp=s.p.hp;assert.ok(hp<s.p.maxHp);
  Object.assign(s.p,{x:0,z:4,state:'idle',inv:0});
  finish(s);assert.equal(s.p.hp,hp);
});

test('Crab: mortar commits a crossbar, going toward the towers clears it; eye break removes both wings',()=>{
  for(const broken of [false,true])for(const motion of ['forward','across','still']){
    const s=hunt(15);s.m.broke.head=broken;
    const f=cast(s,'mortar'),before=structuredClone(f.marks);
    assert.equal(before.length,broken?1:3);
    if(motion==='forward')s.p.z-=4;
    if(motion==='across')s.p.x+=3.27*s.def.scale;
    finish(s);
    assert.deepEqual(f.marks,before);
    assert.equal(s.p.hp<s.p.maxHp,motion==='still'||motion==='across'&&!broken);
  }
});

test('Crab: one pincer sweeps the signalled side only, not a circular hitbox',()=>{
  for(const sign of [-1,1])for(const stay of [true,false]){
    const s=hunt(0);s.p.x=sign*3;
    const f=cast(s,'sweep');if(!stay)s.p.x*=-1;
    assert.equal(inCrabLane(f.lanes[0],s.p),stay);
    finish(s);assert.equal(s.p.hp<s.p.maxHp,stay);
  }
});

test('Crab: sideways ram travels the committed lane without homing, stops at a live pillar',()=>{
  for(const broken of [false,true]){
    const s=hunt(),p=pillarSpots(s.q)[0];
    if(broken)s.pd=1;
    Object.assign(s.m,{x:p.x-8,z:p.z});
    Object.assign(s.p,{x:p.x+5,z:p.z});
    const f=cast(s,'scuttle');
    assert.equal(f.pillar,broken?undefined:0);
    s.p.z+=6;finish(s);
    assert.equal(s.m.state,broken?'chase':'topple');
    assert.ok(s.pd&1);assert.ok(Math.abs(s.m.x-f.x-f.distance)<.001);
    assert.equal(s.p.hp,s.p.maxHp);
  }
});

test('Crab: late guest has a readable mark; a part break cancels the whole salvo',()=>{
  assert.equal(compatible({v:120}),false);
  const w=hunt(15,world),f=cast(w,'mortar');
  const s=hunt(4,owner);
  s.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),185);
  assert.ok(s.m.t<=f.wind-.62);assert.deepEqual(s.m.crabPlan,f);
  w.breakPart('tail');s.receiveMonsterEvent(w.events.findLast(e=>e.type==='monsterState'),0);
  assert.ok(!s.m.crabPlan && !s.m.guard);
});

test('Crab: rejoining after the broadside never replays the spent strike',()=>{
  const w=hunt(3,world),f=cast(w);
  for(let i=0;i<167;i++)w.step({});
  const s=hunt(3,owner);
  s.receiveMonsterEvent({monster:w.m,startTick:w.m.startTick},w.tick);
  assert.equal(s.m.flag,1);assert.ok(f.wind+f.delay-s.m.t>=.619);
  finish(s);assert.ok(s.p.hp<s.p.maxHp);
  assert.equal(s.events.filter(e=>e.name==='bcSalvo').length,0);
  assert.equal(s.events.filter(e=>e.name==='bcSnap').length,1);
});

test('Crab: two owners see the same shell beats, with positions deciding damage locally',()=>{
  const w=hunt(3,world),a=hunt(3,owner),b=hunt(-3,owner);
  cast(w);const e=w.events.find(e=>e.type==='monsterState');
  for(const s of [a,b])s.receiveMonsterEvent(e,0);
  for(let i=0;i<196;i++){
    w.step({});
    for(const s of [a,b]){s.step({});assert.equal(s.m.flag,w.m.flag)}
  }
  assert.ok(a.p.hp<a.p.maxHp);assert.equal(b.p.hp,b.p.maxHp);
});

test('Crab: guard snapshot preserves the gate decision and never changes global attack data',()=>{
  const s=hunt(),before={...MA.shell};cast(s);s.m.enr=false;
  for(let i=0;i<60;i++)s.step({});
  const b=hunt();b.restore(s.snapshot());finish(s);finish(b);
  assert.equal(b.p.hp,s.p.hp);assert.ok(s.p.hp<s.p.maxHp);
  assert.deepEqual(MA.shell,before);
});

test('Crab: no buried belly in guard, correct hand on each side and a planted double slam',async()=>{
  const {buildMonsterActor,T}=await import('./monster-weapon-fixture.mjs');
  const a=buildMonsterActor('crab',4.9);await a.ready;
  try{
    const w=a.motion,s=hunt(),m=s.m,hips=w.model.getObjectByName('Hips'),v=new T.Vector3();
    const low=prefix=>{
      let y=Infinity;
      w.model.traverse(o=>{
        if(o.isMesh && o.name.startsWith(prefix))for(let i=0;i<o.geometry.attributes.position.count;i++){
          o.getVertexPosition(i,v);y=Math.min(y,v.applyMatrix4(o.matrixWorld).y);
        }
      });
      return y;
    };
    const f=cast(s);
    for(const t of [.21,.4,1.33,1.89,f.wind]){
      m.t=t;w.sync(m,1/60);assert.ok(Math.abs(low('')-.015)<.002);
    }
    assert.ok(w.model.getObjectByName('PinchL').getWorldPosition(v).x>2.7);
    assert.ok(w.model.getObjectByName('PinchR').getWorldPosition(v).x< -2.7);
    m.t=cast(s,'stomp').wind;w.sync(m,1/60);
    for(const k of ['BRK_arms','leg'])assert.ok(low(k)>.001 && low(k)<.08,k);
    s.setMon('topple',4.6);w.sync(m,0);
    const rot=()=>hips.getWorldQuaternion(new T.Quaternion()),start=rot();
    for(const t of [.15,.35,.52,1.4,2.9,4.2,4.6]){
      m.t=t;w.sync(m,1/60);
      assert.ok(Math.abs(low('')-.015)<.002);
      if(t===.52)assert.ok(rot().angleTo(start)>1);
    }
    assert.ok(rot().angleTo(start)<.001);
  }finally{a.dispose()}
});
