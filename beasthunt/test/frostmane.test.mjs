import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { questById } from '../js/data.js';
import { frostPose } from '../js/frostmane-motion.js';
import { fallPose, voicePCM } from '../js/monster-life.js';
import { T } from './monster-weapon-fixture.mjs';
const {buildMonster}=await import('../js/models.js');

function make(x,z,net){
  const s=new Sim(questById('q10'),{weapon:'gs',w:{gs:3},armor:3},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,think:0});
  Object.assign(s.p,{x,z});return s;
}
const advance=(s,n)=>{for(let i=0;i<n;i++)s.step({})};
for(const side of [-1,1])test('Frostmane: return to spent ice, not straight back '+side,()=>{
  for(const move of ['back','return','stay','roll']){
    const s=make(side*3,0),m=s.m,p=s.p;
    s.step({}); const f=m.frostMark,hp=p.hp;
    assert.equal(m.ak,'iceSeam');assert.equal(f.side,side);
    assert.ok(f.next && Math.hypot(f.x-f.next.x,f.z-f.next.z)>f.next.r);
    if(move==='return'||move==='back')Object.assign(p,{x:f.next.x,z:f.next.z});
    if(move==='roll'){advance(s,43);s.startRoll(0)}
    while(!m.flag&&m.t<1)s.step({});
    assert.equal(m.flag,1);assert.equal(hp>p.hp,move==='stay');
    const before=p.hp;
    if(move==='return')Object.assign(p,{x:f.x,z:f.z});
    if(move==='stay')Object.assign(p,{x:f.next.x,z:f.next.z,inv:0,state:'idle'});
    for(let j=0;j<90 && m.t<f.wind+f.delay;j++)s.step({});
    assert.ok(m.t>=f.wind+f.delay && m.t<f.wind+f.delay+.017);
    assert.equal(m.flag,2);assert.equal(before>p.hp,move==='back');
    assert.equal(m.state,'atk');advance(s,50);assert.equal(m.state,'atk');
    advance(s,25);assert.equal(m.frostMark,undefined);
  }
});
test('Frostmane: shared mark, delayed owner gets readable warning, no retarget',()=>{
  const w=make(0,-3,{role:'world',localId:'p1',partySize:2});
  w.startMonAtk('iceSeam');
  for(const late of [0,18,90]){
    const s=make(0,3,{role:'owner',localId:'p1'});
    s.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),late);
    assert.deepEqual(s.m.frostMark,w.m.frostMark);
    assert.ok(s.m.frostMark.wind-s.m.t>=.62-1e-6);
    advance(s,106);assert.equal(s.p.hp,s.p.maxHp);assert.equal(s.m.flag,2);
  }
});
test('Frostmane: breaks interrupt both hits, head shortens bite, rage extends fracture and recovery',()=>{
  const s=make(3,0),m=s.m;
  s.startMonAtk('iceSeam');const normal=m.frostMark;
  m.enr=true;s.startMonAtk('iceSeam');const rage=m.frostMark;
  assert.ok(rage.next.r>normal.next.r && rage.rest>normal.rest);
  s.breakPart('tail');assert.equal(m.frostMark,undefined);
  assert.equal(s.pickAttack(3,1.57),false);
  s.startMonAtk('iceFang');const initial=m.frostMark;
  s.breakPart('head');s.startMonAtk('iceFang');
  assert.ok(m.frostMark.r<initial.r);
});
test('Frostmane: post-topple movement and a pet cannot initiate an ice chain',()=>{
  const s=make(0,15);
  s.setMon('topple',4.6);s.clock+=4.7;
  assert.ok(s.pickAttack(15,0));assert.equal(s.m.ak,'spit');
  s.m.petFocus='pet';assert.equal(s.pickAttack(3,2),false);
});
test('Frostmane: can close within shortened bite reach after both breaks',()=>{
  for(const size of [.78,1,1.28])for(const z of [3.8,4.3,5,6.3]){
    const s=new Sim({...questById('q10'),size},{weapon:'gs',w:{gs:3},armor:3},18);
    Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,think:0});
    Object.assign(s.p,{x:0,z});Object.assign(s.m.broke,{tail:true,head:true});
    for(let j=0;j<200&&s.m.state==='chase';j++)s.step({});
    const f=s.m.frostMark;assert.ok(f && Math.hypot(f.x-s.p.x,f.z-s.p.z)<f.r);
  }
});
test('Frostmane: planted fall, folded knees, stand, no leftover twist',()=>{
  const s=make(3,0),g=buildMonster('legacy_frost'),d=s.def.dims,m=s.m,bounds=new T.Box3();
  s.startMonAtk('iceSeam');m.t=.69;frostPose(g,m,d,m.t);
  assert.ok(g.legs[1].rotation.z>.2);
  for(const dur of [1.2,4.6]){
    s.setMon('topple',dur);
    let roll=0,bend=0;
    for(let i=0;i<=60;i++){
      m.t=i*dur/60;frostPose(g,m,d,m.t,fallPose('legacy_frost',m.t,dur));
      bend=Math.max(bend,Math.abs(g.knees[0].rotation.x));roll=Math.max(roll,g.body.rotation.z);
      assert.ok(Math.abs(bounds.setFromObject(g.root,true).min.y-.012)<.00001);
    }
    assert.ok(bend>.7 && roll>1.4);
    assert.ok(Math.abs(g.body.rotation.z)<1e-6 && Math.abs(g.knees[0].rotation.x)<1e-6);
  }
});
test('Frostmane: bounded, distinct voice, steps, impacts, no edge clicks',()=>{
  const sizes=new Set();
  for(const kind of [true,false,'step','iceFang','iceCrack','iceBreak','flinch','breath']){
    const a=voicePCM('legacy_frost',kind);sizes.add(a.length);
    assert.ok(a.every(v=>Number.isFinite(v)&&Math.abs(v)<.9));
    assert.ok(Math.max(...a)>.05 && Math.abs(a[0])+Math.abs(a.at(-1))<.001);
  }
  assert.equal(sizes.size,8);
});
