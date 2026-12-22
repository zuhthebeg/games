import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
import {Sim,MA,STANCE} from '../js/sim.js';
import {questById} from '../js/data.js';
import {inStroke} from '../js/warrok.js';
import {compatible} from '../js/net/protocol.js';

const world={role:'world',partySize:2,localId:'p1'},owner={role:'owner',localId:'p1'};
function make(x,z,network,size=1,weapon='gs'){
  const s=new Sim({...questById('q7'),size},{weapon,w:{gs:4,bow:4},armor:4},18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x,z});return s;
}
function at(s,t){
  s.m.t=t;
  s.updMonAtk(1/60,3,0,0,5);
}
test('Warrok: locks both rectangular warnings to the original target, with recovery and cooldown',()=>{
  const s=make(0,14),{m,p}=s;
  s.step({});const f=m.cleave;
  assert.equal(m.ak,'spit');assert.equal(f.lines.length,2);
  assert.ok(f.wind>1 && f.delay>=.8);
  assert.equal(f.lines[1].z,14);assert.equal(f.lines[1].yaw,Math.PI/2);
  p.x=3;p.z=11;
  for(const [i,l] of f.lines.entries()){
    const t=f.wind+i*f.delay;at(s,t-.2);
    assert.deepEqual(s.events.at(-1).args.slice(0,6),['rect',l.x,l.z,l.yaw,l.width,l.length]);
    at(s,t+.001);assert.equal(m.flag,i+1);
  }
  assert.equal(p.hp,p.maxHp);
  at(s,f.wind+f.delay+1);assert.equal(m.state,'atk');
  at(s,f.wind+f.delay+1.2);assert.equal(m.state,'chase');assert.ok(!m.cleave);
  s.pickAttack(14,0);assert.notEqual(m.ak,'spit');
});
test('Warrok: both edges of each stroke match the actual hurt test',()=>{
  for(const i of [0,1])for(const side of [-1,1])for(const inside of [true,false]){
    const s=make(0,14),{m,p}=s;s.step({});const f=m.cleave,l=f.lines[i];
    p.x=7;
    if(i)at(s,f.wind+.001);
    const depth=l.length*.77,offset=side*l.width*(inside?.499:.501);
    p.x=l.x+Math.sin(l.yaw)*depth+Math.cos(l.yaw)*offset;
    p.z=l.z+Math.cos(l.yaw)*depth-Math.sin(l.yaw)*offset;
    at(s,f.wind+i*f.delay+.001);
    assert.equal(p.hp<p.maxHp,inside);
  }
});
test('Warrok: sidestep then close in without a roll, not just sideways or backwards',()=>{
  for(const size of [.78,.98,1.1,1.28])for(const weapon of ['gs','bow'])for(const side of [-1,1])for(const close of [false,true]){
    const s=make(0,14,undefined,size,weapon),{p,m}=s;s.step({});
    for(let i=0;i<160&&m.flag!==2;i++)s.step({[p.id]:{
      aimYaw:0,moveX:Math.abs(p.x)<2.4*s.def.scale?side*127:0,moveZ:close&&m.flag?-127:0
    }});
    assert.equal(m.flag,2);assert.equal(p.hp===p.maxHp,close);
  }
});
test('Warrok: no repeated damage at the intersection, even if invulnerability expires',()=>{
  const s=make(0,14),{m,p}=s;s.step({});const f=m.cleave;
  at(s,f.wind+.001);const hp=p.hp;assert.ok(hp<p.maxHp);
  Object.assign(p,{x:0,z:14,state:'idle',inv:0});
  at(s,f.wind+f.delay+.001);assert.equal(p.hp,hp);
});
test('Warrok: outside flank can punish a backhand, rage adds a cross, arm break cancels both',()=>{
  const s=make(-3,-2),{m}=s;s.step({});
  assert.equal(m.ak,'sweep');
  const l=m.cleave.lines[0];assert.ok(inStroke(s.p,l));assert.ok(!inStroke({x:3,z:2},l));
  s.setMon('chase');m.enr=true;m.enrT=10;
  Object.assign(s.p,{x:0,z:4});s.pickAttack(4,0);
  assert.equal(m.ak,'bite');assert.ok(m.cleave.delay);
  s.breakPart('arms');assert.equal(m.cleave,undefined);
  s.setMon('chase');s.pickAttack(3,0);assert.equal(m.ak,'stomp');
  assert.equal(m.cleave.lines.length,1);assert.ok(m.cleave.rest>1.2);
  assert.equal(MA.stomp.dmg,30);
});
test('Warrok: world locks both lines, late owner gets warning, host interrupt clears the tell',()=>{
  const w=make(0,14,world),o=make(11,-9,owner);
  w.startMonAtk('spit');
  const start=w.drainEvents().find(e=>e.type==='monsterState');
  o.receiveMonsterEvent(start,99);
  assert.deepEqual(o.m.cleave,w.m.cleave);
  assert.ok(o.m.cleave.wind-o.m.t>=.6199);
  at(o,o.m.cleave.wind+.001);o.drainEvents();
  w.setMon('flinch',1.5);o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),100);
  assert.equal(o.m.cleave,undefined);assert.ok(o.events.some(e=>e.type==='hideTele'));
  assert.equal(compatible({v:114}),false);
});
test('Warrok: counter reaches the owner as slam and ring, without re-entering the guard',()=>{
  const w=make(0,3,world),o=make(0,3,owner);
  w.startMonAtk('stance');at(w,MA.stance.w+.01);w.drainEvents();
  w.stanceHit('legs',15);
  o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),22);
  assert.deepEqual(o.m.zones,w.m.zones);assert.equal(o.m.t,w.m.t);
  assert.equal(o.m.st,undefined);
  for(let j=0;j<60*STANCE.delay+2;j++)o.step({});
  assert.ok(o.p.hp<o.p.maxHp);assert.equal(o.m.st,undefined);
});
test('Warrok: pet cannot trip the body counter or draw a cross',()=>{
  const s=make(0,3),{m}=s;
  s.startMonAtk('stance');at(s,MA.stance.w+.02);
  s.petHit({k:'reaper',lv:0,id:'pet',part:'body',x:0,z:2},s.p,.01);
  assert.ok(m.st);assert.equal(m.zones,undefined);
  s.setMon('chase');m.petFocus='pet';m.enr=true;
  s.pets=[{id:'pet',x:0,z:3}];
  assert.equal(s.pickAttack(15,0),false);s.pickAttack(3,0);
  assert.equal(m.ak,'bite');assert.equal(m.cleave.lines.length,1);
});
test('Warrok: frozen hunt retains its original sweep and timings',()=>{
  const s=make(3,0);delete s.q.arena;
  s.startMonAtk('sweep');assert.equal(s.m.atk,MA.sweep);assert.equal(s.m.cleave,undefined);
});

register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:2048,height:2048});
globalThis.location={search:''};
const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=async function(url){
  if(!String(url).includes('warrok.glb'))return null;
  const b=fs.readFileSync(new URL('../assets/warrok.glb',import.meta.url));
  return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
};
const {buildWarrok}=await import('../js/models.js');
const {warrokPose}=await import('../js/warrok-pose.js');
test('Warrok: live skin and blade stay grounded; a knockdown returns to the standing hips',async()=>{
  const g=buildWarrok();await g.ready;
  const s=make(0,4),m=s.m,w=g.warrok,v=new T.Vector3();
  const bone=n=>w.model.getObjectByName(n);
  const hips=bone('mixamorigHips'),head=bone('mixamorigHead');
  const skin=bone('Warrok'),blade=bone('warrok-cleaver-blade');
  for(const k of ['bite','sweep','topple']){
    if(k==='topple')s.setMon(k,4.6);
    else {s.p.z=k==='sweep'?-4:4;s.startMonAtk(k)}
    let start,minHead=Infinity;
    for(let j=0;j<=50;j++){
      m.t=(m.cleave?m.cleave.wind+m.cleave.rest:m.dur)*j/50;
      warrokPose(g,m,j?1/30:.3,1);g.root.updateMatrixWorld(true);
      if(!j)start=hips.quaternion.clone();
      minHead=Math.min(minHead,head.getWorldPosition(v).y);
      let min=Infinity;
      for(const o of [skin,blade])for(let i=0;i<o.geometry.attributes.position.count;i++){
        o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);
        min=Math.min(min,v.y);
      }
      assert.ok(min>-.01&&min<.04,k+' '+j+' floor '+min);
    }
    if(k==='topple'){
      assert.ok(minHead<2.3);assert.ok(start.angleTo(hips.quaternion)<.001);
      assert.ok(Math.abs(w.model.rotation.y)<.001);
    }else{
      m.t=m.cleave.wind;warrokPose(g,m,.3,1);
      const tip=bone('warrok-weapon-tip').getWorldPosition(v);
      assert.ok(inStroke(tip,m.cleave.lines[0]));assert.ok(tip.y<1);
      const before=tip.clone();warrokPose(g,m,0,1);
      assert.ok(before.distanceTo(bone('warrok-weapon-tip').getWorldPosition(v))<1e-6);
    }
  }
  g.dispose();
});
