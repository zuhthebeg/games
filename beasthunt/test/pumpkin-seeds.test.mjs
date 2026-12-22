import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';
import {compatible} from '../js/net/protocol.js';

function make(x,z,network){
  const s=new Sim(questById('q3'),{weapon:'gs',w:{gs:4},armor:4},18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x,z});
  return s;
}
function at(s,t){
  s.m.t=t;
  s.updMonAtk(1/60,3,0,0,5);
}

test('Pumpkinhulk: the outer seed is fixed at the hunter; the others come home',()=>{
  const s=make(0,15),{m,p}=s;s.step({});
  const f=m.seeds;
  assert.equal(m.ak,'breath');assert.equal(f.points.length,3);
  assert.equal(f.points[0].z,15);assert.ok(f.wind>=1);
  p.x=6;
  for(const [i,q] of f.points.entries()){
    if(i)assert.ok(q.z<f.points[i-1].z);
    const t=f.wind+i*f.beat;
    at(s,t-.2);
    assert.deepEqual(s.events.at(-1).args.slice(0,6),['circle',q.x,q.z,0,q.r,q.r]);
    at(s,t+.001);assert.equal(m.flag,i+1);
  }
  assert.equal(p.hp,p.maxHp);
  at(s,f.wind+f.delay+1);assert.equal(m.state,'atk');
  at(s,f.wind+f.delay+1.2);assert.equal(m.state,'chase');assert.ok(!m.seeds);
  s.pickAttack(15,0);assert.notEqual(m.ak,'breath');
});
test('Pumpkinhulk: each disc boundary matches its tell, not a filled corridor',()=>{
  for(const index of [0,1,2])for(const inside of [false,true]){
    const s=make(0,14),{p,m}=s;s.step({});
    const f=m.seeds;
    p.x=8;
    for(let i=0;i<index;i++)at(s,f.wind+i*f.beat+.001);
    const q=f.points[index];p.z=q.z;p.x=q.r*(inside?.999:1);
    at(s,f.wind+index*f.beat+.001);
    assert.equal(p.hp<p.maxHp,inside);
  }
});
test('Pumpkinhulk: enraged maul drives the trail outward; one hit, even across overlapping seeds',()=>{
  const s=make(0,3),{m,p}=s;m.enr=true;s.pickAttack(3,0);
  const f=m.seeds;
  assert.equal(m.ak,'bite');assert.equal(f.points.length,3);
  assert.ok(m.atk.a>f.delay);
  let hp;
  for(const [i,q] of f.points.entries()){
    if(i)assert.ok(q.z>f.points[i-1].z);
    Object.assign(p,{x:q.x,z:q.z,inv:0,state:'idle'});
    at(s,f.wind+f.beat*i+.001);
    if(!i)hp=p.hp;
    assert.ok(hp<p.maxHp);assert.equal(p.hp,hp);
  }
  s.pickAttack(4,0);assert.equal(m.seeds.points.length,1);
});
test('Pumpkinhulk: sidestep behind the other shoulder, no 360-degree sweep',()=>{
  for(const sign of [-1,1])for(const evade of [false,true]){
    const s=make(sign*3,0);s.step({});
    assert.equal(s.m.ak,'sweep');
    if(evade)s.p.x*=-1;
    at(s,s.m.seeds.wind+.001);
    assert.equal(s.p.hp===s.p.maxHp,evade);
  }
});
test('Pumpkinhulk: duck inside the hammer, then leave the short butt check',()=>{
  const s=make(0,1.7),{m,p}=s;s.pickAttack(1.7,0);
  const f=m.seeds;
  assert.equal(m.ak,'bite');at(s,f.wind);assert.equal(p.hp,p.maxHp);
  at(s,f.wind+f.rest+.01);s.pickAttack(1.7,0);
  assert.equal(m.ak,'stomp');assert.ok(m.seeds.wind>=.8);
  assert.ok(m.seeds.points[0].z<f.points[0].z/2);
  p.z=5;at(s,m.seeds.wind);assert.equal(p.hp,p.maxHp);
});
test('Pumpkinhulk: break the horn to stop recall; shatter the maul to stop its outward seeds',()=>{
  const s=make(0,12),{m}=s;s.step({});at(s,m.seeds.wind);
  s.breakPart('head');assert.equal(m.state,'flinch');assert.ok(!m.seeds);
  delete m.seedUntil;delete m.last;s.pickAttack(12,0);assert.notEqual(m.ak,'breath');
  m.enr=true;s.p.z=3;s.pickAttack(3,0);assert.equal(m.seeds.points.length,3);
  s.breakPart('arms');assert.ok(!m.seeds);
  delete m.seedUntil;s.pickAttack(3,0);
  assert.equal(m.ak,'stomp');assert.equal(m.seeds.points.length,1);assert.ok(m.seeds.rest>1.2);
});
test('Pumpkinhulk: a pet can draw one blow, never the full line or a long chase',()=>{
  const s=make(0,12),{m}=s;
  s.pets=[{id:'pet',x:0,z:3,st:'idle'}];
  Object.assign(m,{enr:true,petFocus:'pet',hunterBeats:3});
  assert.equal(s.pickAttack(12,0),false);
  assert.ok(s.pickAttack(3,0));assert.equal(m.seeds.points.length,1);
  assert.deepEqual(m.petAt,{x:0,z:3});
  s.setMon('topple',3);assert.equal(m.hunterBeats,0);assert.ok(!m.petAt);
  assert.equal(s.petAggro(),null);
});
test('Pumpkinhulk: owners share marks, minimum notice and interruption, but not HP',()=>{
  assert.equal(compatible({v:113}),false);
  const host=make(0,12,{role:'world',partySize:2,localId:'p1'});
  host.startMonAtk('breath');
  const e=host.drainEvents().find(e=>e.type==='monsterState');
  host.setMon('topple',3);
  const down=host.drainEvents().find(e=>e.type==='monsterState');
  for(const late of [0,118]){
    const s=make(late?5:0,12,{role:'owner',localId:'p1'});
    s.receiveMonsterEvent(e,e.startTick+late);
    const f=s.m.seeds;
    assert.deepEqual(f,e.monster.seeds);assert.ok(f.wind-s.m.t>=.619);
    at(s,f.wind);assert.equal(s.p.hp===s.p.maxHp,!!late);
    s.drainEvents();s.receiveMonsterEvent(down,down.startTick);
    assert.equal(s.m.state,'topple');assert.ok(!s.m.seeds);
    assert.ok(s.events.some(e=>e.type==='hideTele'));
  }
});
test('Pumpkinhulk: actual hammer and butt meet their marks, hips reset after the fall',async()=>{
  const s=make(0,3),a=buildMonsterActor('ember',s.def.scale*4.2);
  await a.ready;
  try{
    const w=a.motion,v=new T.Vector3();
    for(const k of ['bite','sweep','stomp'])for(const x of [-2,2]){
      Object.assign(s.p,{x,z:k==='sweep'?-2:3});s.startMonAtk(k);
      const f=s.m.seeds,q=f.points[0];s.m.t=f.wind;
      w.sync(s.m,0);
      (k==='stomp'?w.weapon.pommel:w.weapon.head).getWorldPosition(v);
      assert.ok(Math.hypot(v.x-q.x,v.z-q.z)<.07,k+' '+x);
      assert.ok(v.y<1.7 && w.weapon.minY>0);
    }
    const hip=w.model.getObjectByName('mixamorigHips');
    s.setMon('topple',4.6);w.sync(s.m,0);const initial=hip.quaternion.clone();
    s.m.t=.52;w.sync(s.m,0);assert.ok(initial.angleTo(hip.quaternion)>1.6);
    s.m.t=4.6;w.sync(s.m,0);assert.ok(initial.angleTo(hip.quaternion)<.001);
  }finally{a.dispose()}
});
test('Pumpkinhulk: no snap entering or releasing a partial clip at 120 Hz',async()=>{
  const s=make(0,3),a=buildMonsterActor('ember',s.def.scale*4.2);
  await a.ready;
  try{
    const w=a.motion,v=new T.Vector3(),prev=new T.Vector3();
    for(const k of ['bite','sweep','stomp','breath'])for(const x of [-2,2]){
      Object.assign(s.p,{x,z:k==='sweep'?-2:3});s.startMonAtk(k);
      const f=s.m.seeds,dur=f.wind+f.delay+f.rest;
      for(let i=-1;i<=Math.ceil(dur*120);i++){
        s.m.t=i/120;
        w.sync(i<0||s.m.t>=dur?{state:'idle',t:0}:s.m,1/120);
        w.weapon.head.getWorldPosition(v);
        if(i>=0)assert.ok(prev.distanceTo(v)<(i===0||s.m.t>=dur?.075:.52),k+' '+x+' '+i);
        prev.copy(v);
      }
    }
  }finally{a.dispose()}
});
test('Pumpkinhulk: both lines can be walked out of without an iframe at either size extreme',()=>{
  for(const size of [.78,1.28])for(const weapon of ['gs','bow'])for(const enr of [false,true])for(const dir of [-1,0,1]){
    const s=new Sim({...questById('q3'),size},{weapon,w:{gs:4,bow:4},armor:4},18);
    const {p,m}=s;
    Object.assign(m,{x:0,z:0,state:'chase',yaw:0,enr,enrT:enr?30:0,think:0});
    Object.assign(p,{x:0,z:enr?3.64*s.def.scale:14});
    s.step({});assert.equal(m.seeds.points.length,3);
    for(let i=0;i<210 && m.flag<3;i++)s.step({[p.id]:{aimYaw:0,moveX:dir*127}});
    assert.equal(m.flag,3);assert.equal(p.hp===p.maxHp,!!dir);
  }
});
test('Pumpkinhulk: after a hammer at mid reach, the last seed lands where the hunter stood',()=>{
  const s=make(0,4.5),{p,m}=s;s.step({});
  const swing=m.seeds;
  p.x=7;at(s,swing.wind);at(s,swing.wind+swing.rest+.01);
  p.x=0;s.clock+=3;s.pickAttack(4.5,0);
  const f=m.seeds;assert.equal(m.ak,'breath');
  assert.ok(f.points[0].z>p.z+5);
  assert.ok(Math.abs(f.points[2].z-p.z)<.001);
  p.z=1.3;
  for(let i=0;i<3;i++)at(s,f.wind+i*f.beat+.001);
  assert.equal(p.hp,p.maxHp);
});
