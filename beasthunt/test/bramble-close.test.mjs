import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { questById } from '../js/data.js';
import { bramblePose } from '../js/bramble-motion.js';
import { fallPose, voicePCM } from '../js/monster-life.js';
import { T } from './monster-weapon-fixture.mjs';
const {buildMonster}=await import('../js/models.js');

function make(x,z,net){
  const s=new Sim(questById('q9'),{weapon:'gs',w:{gs:3},armor:3},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,think:0});
  Object.assign(s.p,{x,z});return s;
}
const advance=(s,n)=>{for(let j=0;j<n;j++)s.step({})};
for(const [key,x,z,part] of [['tuskDig',1,3,'head'],['hindKick',3,0,'tail'],['hindKick',1,-3,'tail']]){
  test('Bramble '+key+' at '+x+','+z+': fixed tell, one blow, roll or change sides, punish',()=>{
    for(const side of [-1,1])for(const move of ['hold','roll','exit']){
      const s=make(x*side,z),m=s.m;
      advance(s,1);assert.equal(m.ak,key);
      const f=m.rooting, hp=s.p.hp, locked=m.yaw;
      assert.equal(f.side,side);
      advance(s,15);
      const e=s.events.findLast(e=>e.type==='telegraph');
      assert.deepEqual(e.args.slice(0,6),['circle',f.x,f.z,0,f.r,f.r]);
      if(move==='exit')s.p.x=-3*side;
      while(m.t<f.wind-.17)advance(s,1);
      if(move==='roll')s.startRoll(-Math.PI/2*side);
      assert.equal(s.p.hp,hp);
      advance(s,16);
      assert.equal(s.p.hp<hp,move==='hold');
      assert.equal(m.spin,0);assert.equal(m.yaw,locked);
      assert.equal(m.flag,1);
      const post=s.p.hp;
      Object.assign(s.p,{x:f.x,z:f.z,inv:0});
      advance(s,39);
      assert.equal(s.p.hp,post);
      assert.equal(m.state,'atk');
      advance(s,90);assert.equal(m.rooting===f,false);
    }
  });
  test('Bramble '+key+' at '+x+','+z+': break shortens reach, rage extends commitment; interruption cancels',()=>{
    const field=(broken,rage)=>{
      const s=make(x,z);s.m.broke[part]=broken;s.m.enr=rage;
      s.startMonAtk(key);const f=s.m.rooting;
      s.setMon('topple',3);assert.equal(s.m.rooting,undefined);return f;
    };
    const base=field(false,false),short=field(true,true),angry=field(false,true);
    assert.ok(short.r<base.r && angry.rest>base.rest);
    assert.ok(Math.hypot(angry.x,angry.z)>Math.hypot(base.x,base.z));
    assert.equal(angry.wind,base.wind);
  });
}
test('Bramble host locks one side for both owners; delayed warning retains 620ms',()=>{
  const s=make(-3,0,{role:'world',partySize:2,localId:'p1'});
  s.startMonAtk('hindKick');
  const event=s.events.find(e=>e.type==='monsterState');
  for(const x of [-3,3]){
    const o=make(x,0,{role:'owner',localId:'p1'});
    o.receiveMonsterEvent(event,225);
    assert.deepEqual(o.m.rooting,s.m.rooting);
    const hp=o.p.hp;
    advance(o,36);assert.equal(o.p.hp,hp);
    advance(o,4);assert.equal(o.p.hp<hp,x<0);
  }
});
test('Bramble never waits out of reach after losing both weapons',()=>{
  for(const [x,z] of [[0,4.52],[4.43,0],[0,-4.56],[3,3]]){
    const s=make(x,z);Object.assign(s.m.broke,{tail:true,head:true});
    s.m.last='stomp';advance(s,162);assert.ok(s.m.last!=='stomp');
  }
});
test('Bramble procedural rig plants the lowest mesh, folds knees, kicks and stands without roll',()=>{
  const s=make(3,0),g=buildMonster('bramble'),d=s.def.dims,m=s.m;
  const bounds=new T.Box3();
  for(const dur of [1.2,4.6]){
    s.setMon('topple',dur);
    let bend=0,roll=0;
    for(let i=0;i<=60;i++){
      m.t=i*dur/60;bramblePose(g,m,d,m.t,fallPose('bramble',m.t,dur));
      bend=Math.max(bend,Math.abs(g.knees[0].rotation.x));roll=Math.max(roll,g.body.rotation.z);
      assert.ok(Math.abs(bounds.setFromObject(g.root,true).min.y-.012)<.00001);
    }
    assert.ok(bend>.7 && roll>1.4);
    assert.ok(Math.abs(g.body.rotation.z)<1e-6 && Math.abs(g.knees[0].rotation.x)<1e-6);
  }
  s.startMonAtk('hindKick');m.t=m.rooting.wind;bramblePose(g,m,d,m.t);
  assert.ok(g.legs[3].rotation.z>1 && !g.legs[2].rotation.z);
  s.setMon('chase');bramblePose(g,m,d,0);assert.equal(g.legs[3].rotation.z,0);
});
test('Bramble sounds have distinct durations, bounded peaks, no edge clicks',()=>{
  const sizes=new Set();
  for(const kind of [true,false,'breath','step','boarRoot','boarKick','flinch']){
    const a=voicePCM('bramble',kind);sizes.add(a.length);
    let energy=0;
    for(const x of a){assert.ok(Math.abs(x)<.81);energy+=x*x}
    assert.ok(energy>2 && Math.abs(a[0])+Math.abs(a.at(-1))<.0001);
  }
  assert.equal(sizes.size,7);
});
test('point blank roll-shot and hit share a tick when the guest clock rounds up',()=>{
  const s=new Sim(questById('q9'),{weapon:'bow',w:{bow:5},armor:5},18,{role:'owner',localId:'p1',viewTick:1254.998});
  s.p.attackTick=1245;s.fireArrow('rollshot',.55,0);
  const arrow=s.arrows.at(-1);
  const hit=()=>s.claimHit('head',arrow.raw,0,0,arrow.mv,arrow.moveId,arrow.actionTick,arrow.y,arrow);
  hit();
  const launch=s.events.find(e=>e.type==='projectileLaunch');
  assert.equal(launch.launchTick,1255);
  assert.equal(s.events.findLast(e=>e.type==='hitClaim').hostTick,1255);
  s.network.viewTick=1257.24;hit();
  assert.equal(s.events.findLast(e=>e.type==='hitClaim').hostTick,1257.24);
});
