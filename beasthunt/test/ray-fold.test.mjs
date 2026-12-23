import {compatible,VERSION} from '../js/net/protocol.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {rayChoice,rayRibbon} from '../js/ray.js';
import {pillarSpots} from '../js/pillars.js';

function hunt(role,size=1,weapon='gs'){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q28'),size},{weapon,w:{gs:15,bow:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:8,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.rayPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}
test('Glass Ray: near bite, stern hook, distant curtains and follow-up glide',()=>{
  const m=hunt().m;
  assert.equal(rayChoice(m,3,.3,1),'bite');
  assert.equal(rayChoice(m,3,Math.PI,1),'sweep');
  assert.equal(rayChoice(m,14,.6,1),'refraction');
  m.last='refraction';assert.equal(rayChoice(m,14,.6,1),'charge');
  m.broke.tail=true;assert.equal(rayChoice(m,3,Math.PI,1),null);
  m.petFocus='reaper';assert.equal(rayChoice(m,3,0,1),'bite');
  for(const a of [1.4,Math.PI])assert.equal(rayChoice(m,3,a,1),null);
  assert.equal(rayChoice(m,9,0,1),null);
  m.last='bite';assert.equal(rayChoice(m,3,0,1),null);
});
test('Glass Ray: rage focuses a stationary circle only while both lamps survive',()=>{
  for(const rage of [false,true])for(const cut of [null,'head','arms']){
    const s=hunt(),m=s.m;m.enr=rage;
    if(cut)m.broke[cut]=true;
    s.startMonAtk('refraction');
    assert.equal(!!m.rayPlan.marks.length,rage&&!cut);
    beat(s,.01);const q=s.raySheet(0);
    s.p.x=7;s.p.z=9;m.enr=false;beat(s,.01);
    assert.deepEqual(s.raySheet(0),q);
    if(rage&&!cut){
      const focus=m.rayPlan.marks[0];assert.equal(focus.x,0);assert.equal(focus.z,8);
      s.breakPart('arms');assert.ok(!m.rayPlan && !s.raySheet(0));
    }
  }
});
test('Glass Ray: leave the caustic behind blue, roll through it or disable a lamp',()=>{
  for(const size of [.82,1.24])for(const weapon of ['gs','bow'])for(const d of [7,13])
    for(const play of ['stand','move','roll','head','arms']){
      const s=hunt(null,size,weapon),{m,p}=s;
      if(play==='head'||play==='arms')m.broke[play]=true;
      p.z=d*s.def.scale;s.startMonAtk('refraction');
      const f=m.rayPlan;
      for(let j=0;j<360 && m.state==='atk';j++){
        const t=m.t-f.wind,dodge=play==='roll' && t>2.03 && t<2.1;
        const moveZ=dodge||play==='move' && t>.9 && t<1.92?127:0;
        s.step({p1:{aimYaw:-Math.PI/2,moveZ,dodge}});
      }
      assert.equal(p.hp===p.maxHp,play!=='stand',play+':'+d);
      assert.equal(m.state,'chase');assert.ok(!m.rayPlan);
    }
});
test('Glass Ray: two sheets and their intersection spend a single contact',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('refraction');
  for(const i of [0,1]){
    m.t=m.rayPlan.wind+.72*i+.21;
    const q=s.raySheet(i);
    Object.assign(p,{x:q.x+Math.sin(q.yaw)*7,z:q.z+Math.cos(q.yaw)*7,inv:0,state:'idle'});
    beat(s,.72*i+.21);
    if(!i)assert.ok(p.hp<p.maxHp);
    else assert.equal(p.hp,s.first);
    s.first=p.hp;
  }
  Object.assign(p,{x:0,z:8,inv:0,state:'idle'});beat(s,2.19);
  assert.equal(p.hp,s.first);
});
test('Glass Ray: only a live lamp can follow the jaw, not an unmarked side',()=>{
  for(const side of [-1,1])for(const cut of [false,true]){
    const s=hunt(),part=side<0?'head':'arms';
    Object.assign(s.p,{x:side,z:3});s.m.broke[part]=cut;
    s.startMonAtk('bite');const f=s.m.rayPlan;
    assert.equal(f.marks.length,cut?1:2);
    if(!cut){
      assert.equal(f.marks[1].part,part);assert.equal(f.marks[1].at,.4);
      assert.ok(side*f.marks[1].x>0);
    }
  }
});
test('Glass Ray: the lit fin travels down the warned bank; a broken lamp shrinks just that edge',()=>{
  for(const side of [-1,1])for(const broken of [false,true])for(const lane of [-1,0,1]){
    const s=hunt(),{m,p}=s;m.lowFin=-side;
    m.broke[side<0?'head':'arms']=broken;
    s.startMonAtk('charge');const f=m.rayPlan,q=rayRibbon(m);
    p.x=lane*side*2.3*f.s;
    assert.equal(Math.abs(p.x-q.x)<q.width/2,!lane||lane>0&&!broken);
    beat(s,f.delay+.001);
    assert.equal(p.hp<p.maxHp,!lane||lane>0&&!broken);
    assert.ok(Math.abs(m.z-f.run)<1e-8 && f.rest>1);
  }
});
test('Glass Ray: bait the locked glide into a pillar to ground the wings',()=>{
  const s=hunt(),pillar=pillarSpots(s.q)[0],a=Math.atan2(pillar.x,pillar.z);
  Object.assign(s.m,{x:pillar.x*.55,z:pillar.z*.55,yaw:a});
  Object.assign(s.p,{x:pillar.x*1.3,z:pillar.z*1.3});
  s.startMonAtk('charge');
  for(let j=0;j<240&&s.m.state==='atk';j++)s.step({});
  assert.ok(s.pd&1);assert.equal(s.m.state,'topple');assert.ok(!s.m.rayPlan);
  assert.ok(s.events.some(e=>e.name==='grStone'));
});
test('Glass Ray: hook crosses the yaw seam on either bank, no damage through the breast',()=>{
  for(const side of [-1,1]){
    const s=hunt(),{m,p}=s;m.lowFin=-side;p.z=-4;
    s.startMonAtk('sweep');const f=m.rayPlan;
    assert.equal(f.side,side);assert.ok(Math.abs(f.turn)<.61);
    p.z=3;
    for(const q of f.marks){
      beat(s,q.at+.00001);
      const c=s.mParts().find(a=>a.n==='tail' && Math.hypot(a.x-q.x,a.z-q.z)<.1*f.s);
      assert.ok(c);assert.equal(p.hp,p.maxHp);
    }
    s.breakPart('tail');assert.ok(!m.rayPlan);
  }
});
test('Glass Ray: world and delayed owner share the warning, locked path and recovery clock',()=>{
  assert.ok(VERSION>=131 && !compatible({v:130}));
  for(const k of ['bite','sweep','charge','refraction']){
    const w=hunt('world'),o=hunt('owner');
    w.p.x=3;o.p.x=-11;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),95);
    const f=w.m.rayPlan;
    assert.deepEqual(o.m.rayPlan,f);
    assert.ok(o.m.t<=f.wind-.62+1e-9);
    for(const t of [.01,f.delay+.001]){
      beat(w,t);beat(o,t);
      assert.equal(o.m.yaw,w.m.yaw);assert.deepEqual(o.m.rayPlan,w.m.rayPlan);
      assert.equal(o.m.x,w.m.x);assert.equal(o.m.z,w.m.z);
      assert.deepEqual(o.raySheet(0),w.raySheet(0));
    }
  }
});
test('Glass Ray: the two fin rims, folded disc and rising brace stay planted and release the rig',async()=>{
  const actor=buildMonsterActor('ray',2.392);await actor.ready;
  const w=actor.motion,hips=w.model.getObjectByName('Hips');
  try{
    for(const k of ['bite','charge','refraction','sweep','flinch','roar','topple']){
      const s=hunt(),m=s.m;
      if(['flinch','roar','topple'].includes(k))s.setMon(k,k==='topple'?4.6:1.5);
      else s.startMonAtk(k);
      const f=m.rayPlan,dur=f?f.wind+f.delay+f.rest:m.dur;
      let start;
      for(let j=0;j<=18;j++){
        m.t=dur*j/18;w.sync(m,1/60);
        if(!j)start=hips.quaternion.clone();
        const y=new T.Box3().setFromObject(actor.root,true).min.y;
        assert.ok(Math.abs(y-.015)<.002,k+': '+y);
        if(k==='topple' && j===2)assert.ok(hips.quaternion.angleTo(start)>.4);
        if(k==='topple' && j===18)assert.ok(hips.quaternion.angleTo(start)<.001);
      }
    }
  }finally{actor.dispose()}
});
