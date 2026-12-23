import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {pangoChoice,ROLL} from '../js/pangolin.js';
import {pillarSpots} from '../js/pillars.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

const world={role:'world',localId:'p1',partySize:2},owner={role:'owner',localId:'p1'};
const save={weapon:'gs',w:{gs:11},armor:11};
function hunt(z=13,network,size=1){
  const s=new Sim({...questById('q19'),size},save,18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k,rage=true){
  s.m.phase=rage?2:0;
  s.startMonAtk(k);
  return s.m.pangoPlan;
}
function run(s,input=()=>({})){
  for(let i=0;i<390 && s.m.state==='atk';i++)s.step({[s.p.id]:input(s)});
  assert.notEqual(s.m.state,'atk');
  return s.p.hp===s.p.maxHp;
}
test('Stormscale: do not chase pets, repeat a storm, or fire without the relevant part',()=>{
  const {m}=hunt(),pick=(d,a=0)=>pangoChoice(m,d,a,1,5);
  assert.equal(pick(3,2.8),'sweep');
  assert.equal(pick(13),'roll');
  m.last='roll';assert.equal(pick(13),'bolts');
  m.last='bolts';m.wheelUntil=8;assert.equal(pick(13),'chain');
  m.broke.tail=true;assert.equal(pick(13),null);
  assert.notEqual(pick(3,2.8),'sweep');
  m.last='roll';m.broke.head=true;assert.equal(pick(13),null);
  m.petFocus='pet1';assert.equal(pick(13),null);assert.equal(pick(3),'bite');
  m.last='bite';assert.equal(pick(3),null);
});

test('Stormscale: claws buy a reversal, intact tail adds the rage leg',()=>{
  for(const [rage,arms,tail,count] of [[false,false,false,2],[true,false,false,3],[true,true,false,1],[true,false,true,2]]){
    const s=hunt();Object.assign(s.m.broke,{arms,tail});
    const f=cast(s,'roll',rage);
    assert.equal(f.legs.length,count);
    for(let i=1;i<count;i++){
      const prev=f.legs[i-1],l=prev.lines.at(-1),a=f.legs[i].lines[0];
      assert.ok(Math.abs(f.legs[i].start-prev.end-ROLL.brake)<1e-6);
      assert.ok(Math.hypot(l.x+l.dx*l.length-a.x,l.z+l.dz*l.length-a.z)<.001);
    }
    if(arms)assert.ok(f.rest>1.6);
  }
});

test('Stormscale: the wall reflection is part of the warning, not another homing shot',()=>{
  const s=hunt();s.m.z=s.R-12;s.p.z=s.R-6;
  const f=cast(s,'roll'),[a,b]=f.legs[0].lines;
  assert.ok(a.dz>.98 && b.dz<-.98);
  s.p.x=12;
  while(s.m.t<f.wind+.71)s.step({});
  assert.equal(s.m.ryaw,b.yaw);
  assert.ok(Math.abs(s.m.x)<.001);
});

test('Stormscale: lure into stone to cancel every remaining run',()=>{
  const s=hunt(),p=pillarSpots(s.q)[0];
  Object.assign(s.m,{x:p.x,z:p.z-9});
  Object.assign(s.p,{x:p.x,z:p.z+4});
  cast(s,'roll');assert.ok(run(s));
  assert.equal(s.m.state,'topple');assert.ok(s.pd&1);
  assert.equal(s.m.pangoPlan,undefined);assert.equal(s.m.leg,undefined);
});

test('Stormscale: hold the sidestep rather than walking back onto the return line',()=>{
  for(const back of [true,false]){
    const s=hunt(),f=cast(s,'roll');
    const safe=run(s,({p,m})=>{
      const t=m.t-f.wind;
      return {aimYaw:0,moveX:back && t>.91?p.x>.22?127:0:t>-.65 && p.x<3.1?-127:0};
    });
    assert.equal(safe,!back);
  }
});

test('Stormscale: actual greatsword input during the braking turn trips the shell',()=>{
  const s=hunt(15),f=cast(s,'roll'),end=f.legs[0].end;
  let struck=false;
  assert.ok(run(s,({m,p})=>{
    const t=m.t-f.wind,advance=t>end-.21 && p.z<17.9;
    if(p.state==='atk')struck=true;
    return {moveX:t>-.6 && p.x<3.4?-127:0,moveZ:advance?127:0,
      aimYaw:advance?0:Math.atan2(m.x-p.x,m.z-p.z),light:t>end-.03&&!struck};
  }));
  assert.ok(struck);assert.equal(s.m.state,'topple');
  assert.equal(s.m.dur,2.6);assert.ok(s.m.hp<s.m.maxHp);
});

test('Stormscale: storm steps outward, never follows a hunter running in',()=>{
  const s=hunt(15),f=cast(s,'bolts'),marks=[],zone=s.zone.bind(s);
  s.zone=z=>{marks.push(z);zone(z)};
  assert.ok(run(s,({p,m})=>({aimYaw:0,moveZ:m.t>f.wind-.2 && p.z>10?-127:0})));
  assert.equal(marks.length,3);
  assert.ok(marks[0].z<marks[1].z && marks[1].z<marks[2].z);
});

test('Stormscale: crest break cancels pending strikes without removing unrelated zones',()=>{
  const s=hunt();cast(s,'bolts');
  while(!s.m.fired)s.step({});
  assert.ok(s.m.zones.some(a=>a.storm));
  s.zone({k:'pool',x:-20,z:0,d:2,r:1,life:1});s.breakPart('head');
  assert.deepEqual(s.m.zones.map(a=>a.k),['pool']);
  assert.equal(s.m.pangoPlan,undefined);
});

test('Stormscale: a chain locks both endpoints immediately, a sidestep is enough',()=>{
  const s=hunt(9);s.addPlayer('p2',save);Object.assign(s.players[1],{x:4,z:9});
  const f=cast(s,'chain');
  assert.equal(f.lines.length,2);
  assert.ok(run(s,({p})=>({aimYaw:0,moveX:p.x>-3?127:0})));
  assert.equal(s.m.chain,undefined);
});

test('Stormscale: reverse tail only with rage and both claws; only one hit per hunter',()=>{
  for(const arms of [true,false]){
    const s=hunt(-3);s.m.broke.arms=arms;
    const f=cast(s,'sweep');let hits=0;
    assert.equal(!!f.returnMark,!arms);
    s.hurt=()=>{hits++;return true};
    while(s.m.state==='atk'){
      const a=s.m.flag && f.returnMark||f.marks[0];
      Object.assign(s.p,{x:a.x,z:a.z});s.step({});
    }
    assert.equal(hits,1);
  }
});

test('Stormscale: two owners agree on routes, link order, strikes and attack phases',()=>{
  for(const k of ['roll','chain','bolts','sweep','bite','stomp']){
    const w=hunt(13,world),a=hunt(13,owner),b=hunt(13,owner);
    w.addPlayer('p2',save);Object.assign(w.players[1],{x:6,z:12});
    cast(w,k);
    const event=w.events.find(e=>e.type==='monsterState');
    a.receiveMonsterEvent(event,0);b.receiveMonsterEvent(event,0);
    a.p.x=-20;b.p.x=18;
    for(let i=0;i<360;i++){
      a.step({});b.step({});
      for(const key of ['flag','leg','x','z','yaw','chain','pangoPlan','zones'])assert.deepEqual(a.m[key],b.m[key]);
      if(a.m.state!=='atk')break;
    }
    assert.equal(a.m.state,'chase');
  }
});

test('Stormscale: late joins keep the warning and never replay a spent leg',()=>{
  const w=hunt(12,world),a=hunt(12,owner),f=cast(w,'roll');
  a.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),200);
  assert.ok(a.m.t<=f.wind-.62);
  while(w.m.leg!==1)w.step({});
  a.receiveMonsterEvent({monster:w.m,startTick:0},w.tick+5);
  assert.equal(a.m.t,w.m.t);assert.equal(a.m.leg,1);
  assert.equal(a.m.z,w.m.z);
});

test('Stormscale: both tail contacts, grounded shell and return to rest',async()=>{
  const s=hunt(-2),a=buildMonsterActor('pangolin',s.def.scale*2*s.def.dims.h);await a.ready;
  try{
    const w=a.motion,tail=w.model.getObjectByName('BRK_tail_stub'),hips=w.model.getObjectByName('Hips');
    for(const side of [-1,1]){
      s.p.x=side*3;const f=cast(s,'sweep');
      for(const time of [0,f.delay]){
        s.m.t=f.wind+time;w.sync(s.m,0);
        const pt=new T.Box3().setFromObject(tail,true).getCenter(new T.Vector3());
        const part=s.mParts().filter(q=>q.n==='tail').at(-1);
        assert.ok(Math.hypot(pt.x-part.x,pt.z-part.z)<.16);
      }
    }
    s.setMon('topple',4.6);s.m.t=0;w.sync(s.m,0);
    const start=hips.quaternion.clone();s.m.t=.5;w.sync(s.m,0);
    assert.ok(start.angleTo(hips.quaternion)>2.7);
    s.m.t=4.6;w.sync(s.m,0);assert.ok(start.angleTo(hips.quaternion)<.001);
  }finally{a.dispose()}
});

test('Stormscale: reject peers without locked circuits',()=>{
  assert.ok(compatible({v:VERSION}));assert.equal(compatible({v:123}),false);
});
