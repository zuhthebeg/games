import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function make(x,z,network){
  const s=new Sim(questById('q1'),{weapon:'gs',w:{gs:4},armor:4},18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x,z});
  return s;
}
function strike(s,t){
  s.m.t=t;
  s.updMonAtk(1/60,3,0,0,5);
}
test('Maw: the cleaver plants where warned and the fissure only runs forward',()=>{
  for(const [x,z,hit] of [[0,12,true],[1.3,12,false],[0,16,false],[0,-2,false],[0,2,false]]){
    const s=make(0,12),{m,p}=s;s.step({});
    const f=m.chop;assert.equal(m.ak,'stomp');assert.ok(f.delay>.75);
    strike(s,.2);
    assert.deepEqual(s.events.at(-1).args.slice(0,6),['circle',f.x,f.z,0,f.r,f.r]);
    strike(s,f.wind);
    assert.equal(p.hp,p.maxHp);
    assert.deepEqual(s.events.at(-1).args.slice(0,6),['rect',f.x,f.z,f.yaw,f.width,f.length]);
    Object.assign(p,{x,z});
    strike(s,f.wind+f.delay+.001);assert.equal(p.hp<p.maxHp,hit);
    assert.equal(m.flag,2);
  }
});
test('Maw: one hit budget, long recovery and no chain of splits',()=>{
  const s=make(0,3),{m,p}=s;m.enr=true;m.enrT=20;s.step({});
  const f=m.chop;assert.ok(f.delay);
  strike(s,f.wind);const hp=p.hp;assert.ok(hp<p.maxHp);
  Object.assign(p,{x:0,z:9,state:'idle',inv:0});
  strike(s,f.wind+f.delay+.001);assert.equal(p.hp,hp);
  strike(s,f.wind+f.delay+.9);assert.equal(m.state,'atk');
  strike(s,f.wind+f.delay+1.6);assert.equal(m.state,'chase');
  assert.equal(m.chop,undefined);
  s.startMonAtk('stomp');assert.equal(m.chop.delay,0);
});
test('Maw: steel break cancels a live line, fang break prolongs recovery',()=>{
  const s=make(0,10),{m}=s;s.step({});const f=m.chop;
  strike(s,f.wind);s.breakPart('arms');
  assert.equal(m.chop,undefined);assert.equal(m.state,'flinch');
  assert.ok(s.events.some(e=>e.type==='hideTele'));
  delete m.splitUntil;m.enr=true;s.startMonAtk('stomp');
  assert.equal(m.chop.delay,0);assert.ok(m.chop.r<f.r);
  s.breakPart('head');s.startMonAtk('stomp');assert.ok(m.chop.rest>f.rest+.3);
});
test('Maw: step behind the opposite elbow instead of rolling on the spot',()=>{
  for(const side of [-1,1])for(const evade of [false,true]){
    const s=make(side*2,-2);s.step({});
    assert.equal(s.m.ak,'sweep');
    if(evade)s.p.x*=-1;
    strike(s,s.m.chop.wind);assert.equal(s.p.hp===s.p.maxHp,evade);
  }
});
test('Maw: a pet does not trigger a fissure or a second pursuit',()=>{
  const s=make(0,10),{m}=s;
  s.pets=[{id:'pet',x:0,z:3,st:'idle'}];
  m.petFocus='pet';m.enr=true;m.hunterBeats=3;
  assert.equal(s.pickAttack(10,0),false);
  assert.ok(s.pickAttack(3,0));assert.equal(m.chop.delay,0);
  s.setMon('flinch',1);assert.equal(m.petAt,undefined);assert.equal(m.hunterBeats,0);
});
test('Maw: the two owners keep the same heading even on a late start',()=>{
  const w=make(3,10,{role:'world',partySize:2,localId:'p1'});
  w.startMonAtk('stomp');const e=w.events.find(e=>e.type==='monsterState');
  for(const late of [0,90]){
    const s=make(-2,-3,{role:'owner',localId:'p1'});
    s.receiveMonsterEvent(e,e.startTick+late);
    const f=s.m.chop;assert.deepEqual(f,w.m.chop);
    assert.ok(f.wind-s.m.t>=.619);strike(s,f.wind);
    Object.assign(s.p,{x:3,z:10});
    strike(s,f.wind+f.delay+.001);assert.ok(s.p.hp<s.p.maxHp);
  }
});
test('Maw: interrupted meal does not save a stale eating pose for the next forage',()=>{
  const s=make(0,4);s.startMonAtk('forage');
  s.m.fg={at:1,heads:2,eat:3};s.setMon('topple',3);
  assert.equal(s.m.fg,undefined);
});
test('Maw: lowest metal edge reaches every mark on the authored rig; restore the hips',async()=>{
  const s=make(0,3),a=buildMonsterActor('boar',s.def.scale*3.7);
  await a.ready;
  try{
    const w=a.motion,v=new T.Vector3(),edge=w.weapon.head;
    for(const k of ['bite','sweep','stomp'])for(const x of [-2,2]){
      Object.assign(s.p,{x,z:k==='sweep'?-2:3});s.startMonAtk(k);
      const f=s.m.chop;s.m.t=f.wind;
      for(let i=0;i<3;i++)w.sync(s.m,0);
      let low=Infinity,dist;
      for(let j=0;j<edge.geometry.attributes.position.count;j++){
        edge.getVertexPosition(j,v);v.applyMatrix4(edge.matrixWorld);
        if(v.y<low){low=v.y;dist=Math.hypot(v.x-f.x,v.z-f.z)}
      }
      assert.ok(dist<.55 && low>-.01 && low<(k==='stomp'?.08:1.2),k+' '+x);
    }
    const hip=w.model.getObjectByName('mixamorigHips');
    s.setMon('topple',4.6);w.sync(s.m,0);const initial=hip.quaternion.clone();
    s.m.t=.52;w.sync(s.m,0);assert.ok(initial.angleTo(hip.quaternion)>1.6);
    s.m.t=4.6;w.sync(s.m,0);assert.ok(initial.angleTo(hip.quaternion)<.001);
  }finally{a.dispose()}
});
test('Maw: no blade teleport when entering or leaving the Mixamo excerpts at 120 Hz',async()=>{
  const s=make(0,3),a=buildMonsterActor('boar',s.def.scale*3.7);
  await a.ready;
  try{
    const w=a.motion,v=new T.Vector3(),prev=new T.Vector3();
    for(const k of ['bite','sweep','stomp'])for(const x of [-2,2]){
      Object.assign(s.p,{x,z:k==='sweep'?-2:3});s.startMonAtk(k);
      const f=s.m.chop,dur=f.wind+f.delay+f.rest+s.m.atk.a;
      for(let i=-1;i<=Math.ceil(dur*120);i++){
        s.m.t=i/120;
        w.sync(i<0||s.m.t>=dur?{state:'idle',t:0}:s.m,1/120);
        w.weapon.head.getWorldPosition(v);
        if(i>=0)assert.ok(prev.distanceTo(v)<(i===0||s.m.t>=dur?.05:.45),k+' '+x+' '+i);
        prev.copy(v);
      }
    }
  }finally{a.dispose()}
});
