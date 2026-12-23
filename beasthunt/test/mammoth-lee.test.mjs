import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,STAMPEDE} from '../js/sim.js';
import {questById} from '../js/data.js';
import {tuskChoice} from '../js/mammoth.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

const world={role:'world',localId:'p1',partySize:2},owner={role:'owner',localId:'p1'};
const save={weapon:'gs',w:{gs:12},armor:12};
function hunt(z=13,network,size=1){
  const s=new Sim({...questById('q20'),size},save,18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k,rage=true){
  s.m.phase=rage?2:0;
  s.startMonAtk(k);
  return s.m.tuskPlan;
}
function run(s,input=()=>({})){
  for(let i=0;i<390 && s.m.state==='atk';i++)s.step({[s.p.id]:input(s)});
  assert.notEqual(s.m.state,'atk');
  return s.p.hp===s.p.maxHp;
}

test('Frost Tusk: flanks, rear and middle distance have distinct answers, never a pet storm',()=>{
  const {m}=hunt(),pick=(d,a=0)=>tuskChoice(m,d,a,1,10);
  assert.equal(pick(3,1.24),'sweep');assert.equal(pick(3,3),'blizzard');
  assert.equal(pick(5.3),'trunk');assert.equal(pick(14),'stampede');
  m.last='blizzard';assert.equal(pick(3,3),null);
  m.last='bite';m.phase=2;assert.equal(pick(3),'stampede');
  m.petFocus='pet1';assert.equal(pick(3),null);
  m.last='trunk';assert.equal(pick(3),'bite');assert.equal(pick(14),null);
});

test('Frost Tusk: three breaks suppress the sweep, triple plant and whiteout',()=>{
  const s=hunt(),m=s.m;
  for(const part of ['arms','head','tail'])s.breakPart(part);
  for(const a of [0,.7,1.5,3.1])for(const d of [2.9,4,6,13])
    assert.ok(!['blizzard','sweep'].includes(tuskChoice(m,d,a,1,100)));
  assert.equal(cast(s,'stampede').count,1);
  const bare=cast(s,'bite');
  assert.ok(bare.rest>cast(hunt(),'bite').rest);
});

test('Frost Tusk: a locked trunk leaves a real counter target on either side',()=>{
  for(const side of [-1,1])for(const size of [.82,1,1.24]){
    const s=hunt(5,undefined,size),scale=s.def.scale;
    s.p.z=4.95*scale;
    const f=cast(s,'trunk');
    let struck=false;
    assert.ok(run(s,({p,m})=>{
      const t=m.t-f.wind;
      if(p.state==='atk')struck=true;
      const aimYaw=t>-.04?Math.atan2(-p.x,4.61*scale-p.z):0;
      return {aimYaw,moveX:t>-.52 && t<0 && side*p.x<2.1?-side*127:0,light:t>-.04&&!struck};
    }));
    assert.ok(struck && s.m.brk.head>0);
  }
});

test('Frost Tusk: stand on a shoulder through the storm, then hit the tail',()=>{
  for(const side of [-1,1])for(const size of [.82,1,1.24]){
    const s=hunt(-4,undefined,size),scale=s.def.scale;
    s.p.z=-4*scale;
    const f=cast(s,'blizzard');
    let struck=false;
    assert.ok(run(s,({p,m})=>{
      const t=m.t-f.wind;
      if(p.state==='atk')struck=true;
      return {moveX:side*p.x<2.37*scale?-side*127:0,moveZ:p.z< -1.45*scale?127:0,
        aimYaw:t>2.39?Math.atan2(-p.x,-.9*scale-p.z):0,light:t>2.39&&!struck};
    }));
    assert.ok(struck && s.m.brk.tail>0);
  }
});

test('Frost Tusk: a shelter neither pulls nor burns; adjacent red ice does both',()=>{
  for(const yaw of [0,.84,-1.8])for(const side of [0,1]){
    const s=hunt();s.m.yaw=yaw;
    const f=cast(s,'blizzard'),a=f.lee[side];
    Object.assign(s.p,{x:a.x,z:a.z});
    assert.ok(run(s));assert.ok(Math.hypot(s.p.x-a.x,s.p.z-a.z)<.001);
    const b=hunt(12);cast(b,'blizzard');
    assert.ok(!run(b));assert.ok(b.p.z<12);
  }
});

test('Frost Tusk: single flank hits do not reach the other shoulder',()=>{
  for(const k of ['stomp','bite','sweep']){
    const s=hunt(3);s.p.x=2;
    const {mark}=cast(s,k);
    Object.assign(s.p,{x:-mark.x,z:-mark.z});
    assert.ok(run(s));assert.equal(s.m.tuskPlan,undefined);
  }
});

test('Frost Tusk: only the last enraged row unzips from far to near',()=>{
  for(const rage of [true,false]){
    const s=hunt(),rows=[],zone=s.zone.bind(s);
    s.zone=z=>{rows.push(Math.hypot(z.x,z.z));zone(z)};
    cast(s,'stampede',rage);run(s);
    assert.equal(rows.length,12);
    assert.ok(rows[0]<rows[3] && rows[4]<rows[7]);
    assert.equal(rows[8]>rows[11],rage);assert.equal(s.m.zones,undefined);
  }
});

test('Frost Tusk: keep moving perpendicular to the re-aimed steps, never take three stacked hits',()=>{
  for(const walk of [true,false]){
    const s=hunt(),f=cast(s,'stampede');
    let hits=0;
    s.hurt=()=>{hits++;return true};
    run(s,({m})=>({aimYaw:0,moveX:walk && m.t>f.wind-.52?-127:0}));
    assert.equal(hits,walk?0:1);
  }
});

test('Frost Tusk: the armed knee break removes live spikes without erasing unrelated hazards',()=>{
  const s=hunt();cast(s,'stampede');
  for(let i=0;i<90 && !s.m.fired;i++)s.step({});
  assert.equal(s.m.zones.length,STAMPEDE.spikes);
  s.zone({k:'rain',x:0,z:12,r:1,d:2});
  s.breakPart('arms');assert.equal(s.m.state,'flinch');
  assert.equal(s.m.tuskPlan,undefined);
  assert.deepEqual(s.m.zones.map(z=>z.k),['rain']);
});

test('Frost Tusk: all owners receive the same foot locks, shelter and strike clock',()=>{
  for(const k of ['stampede','blizzard','trunk','sweep','bite','stomp']){
    const w=hunt(13,world),a=hunt(13,owner),b=hunt(13,owner);
    w.addPlayer('p2',save);Object.assign(w.players[1],{x:7,z:12});
    const f=cast(w,k);
    if(k==='stampede')assert.ok(f.second>.5);
    const event=w.events.find(e=>e.type==='monsterState');
    a.receiveMonsterEvent(event,0);b.receiveMonsterEvent(event,0);
    a.p.x=-20;b.p.x=18;
    for(let i=0;i<360 && a.m.state==='atk';i++){
      a.step({});b.step({});
      for(const key of ['flag','fired','x','z','yaw','tuskPlan','zones'])assert.deepEqual(a.m[key],b.m[key]);
    }
    assert.equal(a.m.state,'chase');
  }
});

test('Frost Tusk: late contact leaves time to escape, rejoin keeps spent steps',()=>{
  const w=hunt(12,world),a=hunt(12,owner),f=cast(w,'stampede');
  a.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),200);
  assert.ok(a.m.t<=f.wind-.62);
  for(let i=0;i<140 && w.m.fired!==2;i++)w.step({});
  a.receiveMonsterEvent({monster:w.m,startTick:0},w.tick+5);
  assert.equal(a.m.t,w.m.t);assert.equal(a.m.fired,2);
  assert.deepEqual(a.m.zones,w.m.zones);
});

test('Frost Tusk: the trunk and tusk reach the displayed side; both falls release the hip',async()=>{
  const s=hunt(5),a=buildMonsterActor('mammoth',s.def.scale*2*s.def.dims.h);await a.ready;
  try{
    const w=a.motion,b=n=>w.model.getObjectByName(n),hips=b('Hips'),v=new T.Vector3();
    for(const side of [-1,1]){
      s.p.x=0;
      const f=cast(s,'trunk');s.m.t=f.wind;s.m.flag=2;w.sync(s.m,0);
      const tip=b('Trunk4').getWorldPosition(v),target=s.mParts().filter(c=>c.n==='head').at(-1);
      assert.ok(Math.hypot(tip.x-target.x,tip.z-target.z)<.14);
      s.p.x=side*3;
      const g=cast(s,'sweep');s.m.t=g.wind;w.sync(s.m,0);
      const point=new T.Box3().setFromObject(b('BRK_head_tip'+(side>0?'L':'R')+'0'),true).getCenter(v);
      assert.ok(side*point.x>2);
      s.m.broke.arms=side>0;s.setMon('topple',4.6);w.sync(s.m,0);
      const rest=hips.quaternion.clone();
      s.m.t=.52;w.sync(s.m,0);assert.ok(rest.angleTo(hips.quaternion)>1);
      s.m.t=4.6;w.sync(s.m,0);assert.ok(rest.angleTo(hips.quaternion)<.001);
    }
  }finally{a.dispose()}
});

test('Frost Tusk: reject pre-shelter peers',()=>{
  assert.ok(compatible({v:VERSION}));assert.equal(compatible({v:124}),false);
});
