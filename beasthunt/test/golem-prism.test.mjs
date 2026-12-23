import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,CAGE,FIST,ORBIT} from '../js/sim.js';
import {questById} from '../js/data.js';
import {golemChoice,fistPoint} from '../js/golem.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

const world={role:'world',localId:'p1',partySize:2},owner={role:'owner',localId:'p1'};
const save={weapon:'gs',w:{gs:14},armor:14};
function hunt(z=12,network,size=1){
  const s=new Sim({...questById('q22'),size},save,18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k,rage=true){
  s.m.phase=rage?2:0;s.startMonAtk(k);
  return s.m.golemPlan;
}
function run(s,input=()=>({})){
  for(let i=0;i<390 && s.m.state==='atk';i++)s.step({[s.p.id]:input(s)});
  assert.notEqual(s.m.state,'atk');
  return s.p.hp===s.p.maxHp;
}

test('Colossus: turn the bar on a flanker, vent the crown after two impacts; never cage a pet',()=>{
  const s=hunt(3),m=s.m,pick=(d,a=0)=>golemChoice(m,d,a,1,100);
  assert.equal(pick(3,3),'sweep');assert.equal(pick(3,1.3),'sweep');
  assert.equal(pick(13),'fist');assert.equal(pick(3),'bite');
  cast(s,'bite');assert.equal(pick(3),'stomp');
  cast(s,'stomp');assert.equal(pick(3),'orbit');
  cast(s,'orbit');assert.equal(m.impacts,0);
  m.petFocus='pet';assert.equal(pick(13),null);assert.equal(pick(3),'bite');
  m.last='bite';assert.equal(pick(3),null);
});

test('Colossus: each broken emitter removes its attack; a bare chassis still hunts',()=>{
  for(const [part,attack] of [['head','orbit'],['arms','fist'],['tail','cage']]){
    const s=hunt();s.breakPart(part);
    for(const last of ['bite','stomp','cage','orbit','fist']){
      Object.assign(s.m,{last,impacts:2,phase:2});
      for(const d of [2,4,6,10,12,18])for(const a of [0,1,2,3])
        assert.notEqual(golemChoice(s.m,d,a,1,100),attack);
    }
  }
  const s=hunt(9);Object.assign(s.m.broke,{arms:true,tail:true,head:true});
  for(let j=0;j<200 && s.m.state==='chase';j++)s.step({});
  assert.ok(['stomp','bite'].includes(s.m.ak));
});

test('Colossus: the outward side is unsafe, stand between the two hammer blows',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const gap of [true,false]){
    const s=hunt(3,undefined,size);s.p.x=2*side;
    const f=cast(s,'stomp'),[l,r]=f.marks;
    Object.assign(s.p,gap?{x:(l.x+r.x)/2,z:(l.z+r.z)/2}:{x:l.x,z:l.z});
    assert.equal(run(s),gap);
  }
});

test('Colossus: flank sweep has an inner refuge and ends with the back exposed',()=>{
  for(const side of [-1,1])for(const step of [true,false]){
    const s=hunt(-2.6);s.p.x=2.3*side;
    const f=cast(s,'sweep');
    const safe=run(s,({p})=>({aimYaw:Math.atan2(-p.x,-p.z),moveZ:step&&Math.hypot(p.x,p.z)>1.68?127:0}));
    assert.equal(safe,step);assert.ok((s.m.yaw-f.aim)*side>1.6);
  }
});

test('Colossus: prison holds the marked ground, a gate at the map rim still opens',()=>{
  for(const edge of [true,false])for(const go of [true,false]){
    const s=hunt(10);
    if(edge){s.p.z=s.R-.06;s.m.z=s.p.z-2;}
    const f=cast(s,'cage'),c=f.cells[0];
    assert.ok(c);const z=s.p.z;
    const safe=run(s,({m})=>({aimYaw:c.exit,moveZ:go&&m.t>=f.wind&&m.t<f.wind+1.3?127:0}));
    assert.equal(c.z,z);assert.equal(safe,go);
  }
});
test('Colossus: close co-op hunters share one gate, not intersecting prisons',()=>{
  const s=hunt(10,world);s.addPlayer('p2',save);Object.assign(s.players[1],{x:2,z:11});
  const f=cast(s,'cage');assert.equal(f.cells.length,1);
  for(let i=0;i<70;i++)s.step({});
  assert.equal(s.m.zones.filter(z=>z.k==='pillar').length,CAGE.n-CAGE.gap);
  s.setMon('topple',4.6);assert.ok(!s.m.zones.some(z=>z.prison));
});

test('Colossus: gold return bends outwards, each launch locks before movement',()=>{
  for(const rage of [false,true])for(const walk of [true,false]){
    const s=hunt(),f=cast(s,'fist',rage);
    assert.equal(f.paths.length,rage?2:1);
    for(const path of f.paths){
      const pt=fistPoint(path,FIST.out+FIST.back/2);
      const offset=(pt.x-path.x)*Math.cos(path.yaw)-(pt.z-path.z)*Math.sin(path.yaw);
      assert.ok(offset*path.hand>FIST.r);
    }
    assert.equal(run(s,({m})=>({moveX:walk&&m.t>.43?127:0})),walk);
  }
});
test('Colossus: crown reverses at the outer rim in rage, not before',()=>{
  for(const rage of [false,true]){
    const s=hunt(2.6),f=cast(s,'orbit',rage);
    const points=[];
    assert.ok(run(s,({m})=>{
      if(m.op)points.push(m.op.slice(0,2));
      return {};
    }));
    assert.equal(f.count,rage?ORBIT.n2:ORBIT.n);
    const delta=Math.hypot(...points[50].map((v,i)=>v-points[130][i]));
    assert.equal(delta<.35,rage);
  }
});
test('Colossus: a cast cannot multi-hit even with overlapping fists',()=>{
  for(const k of ['orbit','fist','sweep','cage']){
    const s=hunt(k==='sweep'?-2.6:11);if(k==='sweep')s.p.x=2.3;
    let hits=0;s.hurt=()=>{hits++;return true;};
    cast(s,k);run(s);assert.equal(hits,1,k);
  }
});
test('Colossus: interruptions retract thrown fists, crown shards and prisons',()=>{
  for(const k of ['orbit','fist','cage']){
    const s=hunt();cast(s,k);
    for(let i=0;i<76;i++)s.step({});
    assert.ok(s.m.op?.length||s.m.fp?.length||s.m.zones?.length);
    s.setMon('flinch',1.5);
    assert.ok(!s.m.op&&!s.m.fp&&!s.m.golemPlan&&!s.m.zones?.some(z=>z.prison));
  }
});
test('Colossus: world paths and gates play identically on owners with divergent movement',()=>{
  for(const k of ['bite','stomp','sweep','cage','fist','orbit']){
    const w=hunt(12,world),a=hunt(12,owner),b=hunt(12,owner);
    w.addPlayer('p2',save);Object.assign(w.players[1],{x:10,z:12});
    cast(w,k);
    const e=w.events.find(e=>e.type==='monsterState');
    a.receiveMonsterEvent(e,0);b.receiveMonsterEvent(e,0);a.p.x=-21;b.p.x=23;
    for(let j=0;j<380 && a.m.state==='atk';j++){
      a.step({});b.step({});
      for(const key of ['flag','yaw','fp','op','golemPlan','zones'])assert.deepEqual(a.m[key],b.m[key]);
    }
    assert.equal(a.m.state,'chase');
  }
});
test('Colossus: late tell remains readable and rejoin keeps the returning arm',()=>{
  const w=hunt(12,world),a=hunt(12,owner),f=cast(w,'fist');
  a.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),200);
  assert.ok(a.m.t<=f.wind-.62);
  for(let i=0;i<105;i++)w.step({});
  a.receiveMonsterEvent({monster:w.m,startTick:0},w.tick+5);
  assert.equal(a.m.t,w.m.t);assert.ok(a.m.golemPlan.paths[0].back);assert.deepEqual(a.m.fp,w.m.fp);
});
test('Colossus: no floating hit target on a thrown fist; both scales restore after interruption',async()=>{
  const s=hunt(),a=buildMonsterActor('golem',5.405);await a.ready;
  try{
    const w=a.motion,b=n=>w.model.getObjectByName(n);
    const f=cast(s,'fist');s.m.t=f.wind+.7;w.sync(s.m,0);
    assert.equal(s.mParts().filter(c=>c.n==='arms').length,0);
    for(const n of ['HandL','HandR'])assert.ok(b(n).scale.x<.04);
    s.setMon('flinch',1.5);w.sync(s.m,0);
    for(const n of ['HandL','HandR'])assert.ok(b(n).scale.x>.99);
  }finally{a.dispose();}
});
test('Colossus: fold at both knees, catch the weight, then release the hips',async()=>{
  const s=hunt(),a=buildMonsterActor('golem',5.405);await a.ready;
  try{
    const w=a.motion,b=n=>w.model.getObjectByName(n),v=new T.Vector3();
    for(const broken of [true,false]){
      s.m.broke.arms=broken;s.setMon('topple',4.6);w.sync(s.m,0);
      const rest=b('Hips').quaternion.clone();
      s.m.t=.42;w.sync(s.m,0);
      assert.ok(b('Head').getWorldPosition(v).y<2);
      assert.ok(b('Hips').getWorldPosition(v).y<1.5);
      assert.ok(rest.angleTo(b('Hips').quaternion)>.4);
      s.m.t=4.6;w.sync(s.m,0);
      assert.ok(rest.angleTo(b('Hips').quaternion)<.001);
    }
  }finally{a.dispose();}
});
test('Colossus: reject peers without fixed gates and return paths',()=>{
  assert.ok(compatible({v:VERSION}));assert.equal(compatible({v:126}),false);
});
