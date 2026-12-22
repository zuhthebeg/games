import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { questById } from '../js/data.js';
import { emberPose } from '../js/emberhorn-motion.js';
import { inEmberLine } from '../js/emberhorn.js';
import { fallPose, voicePCM } from '../js/monster-life.js';
import { T } from './monster-weapon-fixture.mjs';
const {buildMonster}=await import('../js/models.js');

function make(x=0,z=13,network){
  const s=new Sim(questById('q11'),{weapon:'gs',w:{gs:3},armor:3},18,network);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,think:0});
  Object.assign(s.p,{x,z});return s;
}
const step=(s,n)=>{for(let i=0;i<n;i++)s.step({})};
for(const sign of [-1,1])test('Emberhorn: wait between wings then cross to spent lane '+sign,()=>{
  for(const mode of ['correct','early','stay','roll','behind']){
    const s=make(),{m,p}=s;
    s.step({});assert.equal(m.ak,'fireTongs');
    const f=m.emberPlan;
    if(mode==='early')p.x=sign*3;
    step(s,71);
    assert.equal(p.hp<p.maxHp,mode==='early');
    const hp=p.hp;
    if(mode==='early')Object.assign(p,{state:'idle',inv:0,x:0,z:13});
    if(mode==='correct')p.x=sign*3;
    if(mode==='behind')Object.assign(p,{x:0,z:-3});
    if(mode==='roll'){step(s,41);s.startRoll(0)}
    step(s,55);
    assert.equal(m.flag,2);
    assert.equal(p.hp<hp,mode==='stay',mode);
    assert.ok(f.delay>.8);
    step(s,50);assert.equal(m.state,'atk'); // still recovering
    step(s,40);assert.equal(m.emberPlan,undefined);
  }
});
test('Emberhorn: tells match both boundaries in a rotated world, including rage',()=>{
  for(const enr of [false,true]){
    const s=make(8,11);s.m.enr=enr;s.m.enrT=10;s.startMonAtk('fireTongs');
    const f=s.m.emberPlan;step(s,1);
    const tells=s.events.filter(e=>e.type==='telegraph').map(e=>e.args);
    for(const [i,l] of f.first.entries()){
      assert.deepEqual(tells[i].slice(0,6),[i?'emberRight':'rect',l.x,l.z,l.yaw,l.width,l.length]);
      assert.equal(l.width,enr?3.95:3.12);
      const c=Math.cos(l.yaw),a=Math.sin(l.yaw);
      for(const [x,z,hit] of [[0,-.01,false],[0,.01,true],[l.width/2-.01,3,true],[-l.width/2-.01,3,false],[0,l.length+.01,false]]){
        assert.equal(inEmberLine({x:l.x+c*x+a*z,z:l.z-a*x+c*z},l),hit);
      }
    }
    assert.equal(f.last.width,3.28);
    assert.ok(f.rest>=(enr?1.6:1.28));
  }
});
test('Emberhorn: a stagger between beats cancels the jet, broken horns cannot reignite it',()=>{
  const s=make();s.startMonAtk('fireTongs');step(s,74);s.setMon('topple',4.6);
  assert.equal(s.m.emberPlan,undefined);step(s,72);assert.equal(s.p.hp,s.p.maxHp);
  s.breakPart('head');s.startMonAtk('fireTongs');
  assert.equal(s.m.emberPlan.last,null);step(s,125);assert.equal(s.p.hp,s.p.maxHp);
});
test('Emberhorn: truncating the tail narrows the backwash; horn tips spread the jab',()=>{
  for(const [x,z,k,part] of [[0,-4,'ashFan','tail'],[0,4,'hornDrive','head']]){
    const s=make(x,z);s.step({});assert.equal(s.m.ak,k);
    const full=s.m.emberPlan.first[0];
    s.breakPart(part);s.startMonAtk(k);assert.ok(s.m.emberPlan.first[0].width<full.width);
  }
});
test('Emberhorn: sidestep either near move without a roll, not through its length',()=>{
  for(const [x,z,k] of [[3,0,'ashFan'],[0,3,'hornDrive']])for(const away of [true,false]){
    const s=make(x,z);s.step({});assert.equal(s.m.ak,k);
    Object.assign(s.p,away?{x:z,z:x}:{x:2*x,z:2*z});step(s,60);
    assert.equal(s.p.hp===s.p.maxHp,away);
  }
});
test('Emberhorn: pet focus cannot request a ranged chain or a shot at stale coordinates',()=>{
  const s=make();s.m.petFocus='pet';
  assert.equal(s.pickAttack(13,0),false);delete s.m.petFocus;
  s.step({});assert.equal(s.m.ak,'fireTongs');
  s.setMon('chase');s.pickAttack(13,0);assert.notEqual(s.m.ak,'fireTongs');
});
test('Emberhorn: owner timing is bounded, both owners see the exact world lanes',()=>{
  const w=make(0,14,{role:'world',partySize:2,localId:'p1'});
  w.startMonAtk('fireTongs');
  for(const late of [0,24,120]){
    const s=make(3,14,{role:'owner',localId:'p1'});
    s.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),late);
    assert.deepEqual(s.m.emberPlan,w.m.emberPlan);
    assert.ok(s.m.emberPlan.wind-s.m.t>=.62-1e-6);
    step(s,75);assert.ok(s.p.hp<s.p.maxHp);
  }
});
test('Emberhorn: folds the low wing and plants both short and long falls without residual roll',()=>{
  const s=make(),g=buildMonster('legacy_ember'),m=s.m,bounds=new T.Box3();
  for(const dur of [1.2,4.6]){
    s.setMon('topple',dur);
    let knee=0,wing=0,roll=0;
    for(let i=0;i<=60;i++){
      m.t=dur*i/60;emberPose(g,m,s.def.dims,m.t,fallPose('legacy_ember',m.t,dur));
      knee=Math.max(knee,g.knees[0].rotation.x);wing=Math.max(wing,-g.wings[0].rotation.y);
      roll=Math.max(roll,g.body.rotation.z);
      assert.ok(Math.abs(bounds.setFromObject(g.root,true).min.y-.012)<1e-5);
    }
    assert.ok(knee>1 && wing>1.35 && roll>1.4);
    assert.ok(Math.abs(g.body.rotation.z)<1e-6 && Math.abs(g.wings[0].rotation.y+.27)<1e-6);
  }
});
test('Emberhorn: eight finite cues with distinct lengths, no edge clicks',()=>{
  const lengths=new Set();
  for(const kind of [false,true,'step','breath','flinch','hornDrive','ashFan','fireTongs']){
    const a=voicePCM('legacy_ember',kind);
    assert.ok(a.every(x=>Number.isFinite(x)&&Math.abs(x)<.88));
    assert.ok(Math.max(...a)>.1 && Math.abs(a[0])+Math.abs(a.at(-1))<.001);
    lengths.add(a.length);
  }
  assert.equal(lengths.size,8);
});
test('Emberhorn: a world knockdown clears a delayed owner’s wing warning immediately',()=>{
  const w=make(0,14,{role:'world',partySize:2,localId:'p1'});
  const s=make(0,14,{role:'owner',localId:'p1'});
  w.startMonAtk('fireTongs');
  s.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),0);
  step(s,30);s.events=[];w.setMon('topple',4.6);
  s.receiveMonsterEvent(w.events.filter(e=>e.type==='monsterState').at(-1),31);
  assert.ok(s.events.some(e=>e.type==='hideTele'));
  assert.equal(s.m.emberPlan,undefined);
});
test('Emberhorn: same aim leaves room beside a severed tail; a fresh jab steps back',()=>{
  for(const broken of [true,false]){
    const s=make(0,-4);
    s.m.broke.tail=broken;s.step({});s.p.x=1.55*s.def.scale;
    step(s,60);assert.equal(s.p.hp===s.p.maxHp,broken);
  }
  const s=make(0,3);Object.assign(s.m,{last:'hornDrive',think:.41});
  step(s,10);assert.ok(s.m.z<0);
});
