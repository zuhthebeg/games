import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,REAP} from '../js/sim.js';
import {questById} from '../js/data.js';
import {voicePCM} from '../js/monster-life.js';
import {forSpikes} from '../js/reaper.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function make(x,z,network){
  const s=new Sim(questById('q12'),{weapon:'gs',w:{gs:4},armor:4},18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x,z});
  return s;
}
const step=(s,n)=>{for(let j=0;j<n;j++)s.step({})};
const place=(p,q)=>Object.assign(p,{x:q.x,z:q.z});

for(const side of [-1,1]){
  test('Q12: cross back to spent blade or risk the return '+side,()=>{
    for(const mode of ['cross','stay','both']){
      const s=make(side*1.7,3),{m,p}=s;
      m.enr=true;m.enrT=30;s.step({});
      const f=m.cut;
      assert.equal(m.ak,'bite');assert.equal(f.side,side);
      assert.ok(f.delay>.85 && f.rest>1);
      place(p,mode==='both'?f.first:f.second);
      step(s,45);
      assert.equal(m.flag,1);assert.equal(p.hp<p.maxHp,mode==='both');
      const hp=p.hp;
      if(mode==='cross')place(p,f.first);
      if(mode==='both'){Object.assign(p,{state:'idle',inv:0});place(p,f.second)}
      step(s,56);
      assert.equal(m.flag,2);assert.equal(p.hp<hp,mode==='stay');
      step(s,45);assert.equal(m.state,'atk');
      step(s,44);assert.equal(m.cut,undefined);
    }
  });
  test('Q12: club on one flank, no spinning hitbox '+side,()=>{
    for(const dodge of [true,false]){
      const s=make(side*3,0);s.step({});assert.equal(s.m.ak,'sweep');
      const before=s.m.cut.first;
      if(dodge)s.p.x*=-1;
      step(s,51);assert.equal(s.p.hp<s.p.maxHp,!dodge);
      s.m.broke.tail=true;s.startMonAtk('sweep');
      assert.ok(s.m.cut.first.r<before.r);
    }
  });
}
test('Q12: arms interrupt the backswing; crown costs the next recovery',()=>{
  const s=make(1,3),m=s.m;m.enr=true;m.enrT=30;
  s.startMonAtk('bite');assert.ok(m.cut.second);
  const rest=m.cut.rest;
  s.breakPart('arms');assert.equal(m.cut,undefined);
  m.broke.head=true;s.startMonAtk('bite');assert.equal(m.cut.second,null);
  assert.ok(m.cut.rest<rest);
  s.m.broke.head=false;const before=m.cut.rest;
  s.startMonAtk('bite');assert.ok(m.cut.rest<before);
  s.startMonAtk('reap');assert.equal(m.cut.lines,1);
});
test('Q12: same wall-clipped spike marks on a late owner, no burst of 25 stomps',()=>{
  const s=make(0,15,{role:'world',localId:'p1',partySize:2});
  s.m.enr=true;s.m.enrT=30;s.m.z=s.R-6;s.startMonAtk('reap');
  const e=s.events.find(e=>e.type==='monsterState');
  const o=make(-4,2,{role:'owner',localId:'p1'});
  o.receiveMonsterEvent(e,e.startTick+80);
  assert.deepEqual(o.m.cut,s.m.cut);
  assert.ok(o.m.cut.wind-o.m.t>=.619);
  const pts=[];forSpikes(s,s.m.cut,REAP,p=>pts.push([p.x,p.z,p.r,p.d]));
  assert.equal(pts.length,25);
  for(const q of [s,o]){
    const m=q.m;
    m.t=m.cut.wind;q.updMonAtk(1/60,4,0,0,6);
    assert.deepEqual(m.zones.map(z=>[z.x,z.z,z.r,z.d]),pts);
    for(let i=0;i<39;i++)q.updZones(1/60);
    assert.equal(q.events.filter(e=>e.name==='glassBloom').length,1);
    assert.equal(q.events.filter(e=>e.name==='stomp').length,0);
  }
});
test('Q12: the pet gets one blade, not a return or fan',()=>{
  const s=make(0,15);s.pets=[{id:'pet',x:-1,z:3,st:'idle'}];
  s.m.enr=true;s.m.petFocus='pet';s.pickAttack(3,-.3);
  assert.equal(s.m.ak,'bite');assert.equal(s.m.cut.side,-1);
  assert.equal(s.m.cut.second,null);
});
test('Q12: glass, club, feet, fractured parts and fallback call use distinct bounded voices',()=>{
  const lengths=new Set();
  for(const id of [false,true,'breath','step','flinch','glassCut','glassReturn','glassPlant','glassClub','glassBloom','bladeSnap','tailSnap','crownSnap']){
    const data=voicePCM('reaper',id);
    lengths.add(data.length);
    assert.ok(data.every(x=>Math.abs(x)<.95) && data.some(x=>Math.abs(x)>.08));
  }
  assert.equal(lengths.size,13);
});
test('Q12: grounded blade, tail and shoulder with full recovery and no accumulated rotation',async()=>{
  const a=buildMonsterActor('reaper',5);await a.ready;
  const w=a.motion,s=make(1,3),m=s.m,v=new T.Vector3(),meshes=[];
  w.model.traverse(o=>{if(o.isMesh)meshes.push(o)});
  for(const [k,x] of [['bite',1],['bite',-1],['sweep',-3],['sweep',3],['reap',0],['leap',0],['topple',0]]){
    m.enr=true;s.p.x=x;
    if(k==='topple')s.setMon(k,3);else s.startMonAtk(k);
    const f=m.cut,d=f?f.wind+f.delay+m.atk.a+f.rest:k==='leap'?2.2:3;
    const hips=w.model.getObjectByName('Hips');
    let start;
    for(let i=0;i<=40;i++){
      m.t=d*i/40;w.sync(m,1/60);
      if(!i)start=hips.quaternion.clone();
      let lo=Infinity;
      for(const o of meshes)for(let j=0;j<o.geometry.attributes.position.count;j++){
        o.getVertexPosition(j,v);lo=Math.min(lo,v.applyMatrix4(o.matrixWorld).y);
      }
      assert.ok(lo>0 && lo<.03,k+' '+i+': '+lo);
      if(k==='topple' && i===7)assert.ok(start.angleTo(hips.quaternion)>1.25);
    }
    if(k==='topple')assert.ok(start.angleTo(hips.quaternion)<.002);
  }
  a.dispose();
});
