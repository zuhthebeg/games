import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, MA } from '../js/sim.js';
import { questById } from '../js/data.js';
import { onSilk, weaverChoice } from '../js/weaver.js';
import { compatible } from '../js/net/protocol.js';

function hunt(z=14,network,size=1,weapon='gs'){
  const s=new Sim({...questById('q13'),size},{weapon,w:{gs:2,bow:2},armor:2},18,network);
  Object.assign(s.m,{state:'chase',think:0,x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function at(s,t){
  s.m.t=t;
  s.updMonAtk(1/60,0,0,0,0);
}
function rage(s){
  Object.assign(s.m,{enr:true,enrT:30,last:'bite'});
  s.startMonAtk('web');
  return s.m.snarePlan;
}

test('Weaver: the side gets a planted hook, the rear risks a venom sac, and the shorter gap gets a pounce',()=>{
  const s=hunt(),m=s.m,move=(d,a=0)=>weaverChoice(m,d,a,1,s.clock);
  assert.equal(move(3),'bite');
  assert.equal(move(3,-1.52),'stomp');
  assert.equal(move(3,3),'pool');
  assert.equal(move(7),'hop');
  assert.equal(move(14),'web');
  m.broke.tail=true;assert.equal(move(3,3),null);
  m.broke.arms=true;assert.notEqual(move(7),'hop');assert.notEqual(move(3,1.52),'stomp');
  m.petFocus='pet';assert.equal(move(3),'bite');assert.equal(move(14),null);
});

test('Weaver: edges of all three highlighted strands match actual damage and slow',()=>{
  for(const i of [0,1,2])for(const sign of [-1,1])for(const inside of [false,true]){
    const s=hunt(),{p,m}=s;
    s.startMonAtk('web');const f=m.snarePlan,l=f.lines[i];
    const dx=Math.sin(l.yaw),dz=Math.cos(l.yaw),a=l.length*.71,b=l.width*sign*(inside?.499:.501);
    p.x=l.x+dx*a+dz*b;p.z=l.z+dz*a-dx*b;
    at(s,f.wind-.001);assert.equal(p.hp,p.maxHp);
    at(s,f.wind+.001);assert.equal(p.hp<p.maxHp,inside);assert.equal(!!p.snare,inside);
    assert.equal(s.projs.length,0);
  }
});

test('Weaver: walk sideways beyond the knot, not backwards along its diagonal',()=>{
  for(const size of [.78,.98,1.1,1.28])for(const weapon of ['gs','bow'])for(const side of [-1,1])for(const close of [false,true]){
    const s=hunt(14,undefined,size,weapon),{p,m}=s;
    if(close)p.z=3.2*s.def.scale;
    Object.assign(m,{last:'bite',enr:true,enrT:30});
    s.step({});const f=m.snarePlan;assert.ok(f.delay>1);
    for(let i=0;i<220&&m.flag!==2;i++)s.step({[p.id]:{aimYaw:0,moveX:Math.abs(p.x)<3.4*s.def.scale?side*127:0}});
    assert.equal(m.flag,2);assert.equal(p.hp,p.maxHp);
    assert.ok(Math.hypot(m.x-f.x,m.z-f.z)<1e-6);
    assert.equal(m.y,0);assert.ok(!m.air);
    assert.ok(onSilk({x:f.x+side*3*s.def.scale,z:f.z+2.2*s.def.scale},f.lines));
  }
});

test('Weaver: one ledger from the silk hit through the jump, with a punish window',()=>{
  const s=hunt(),{m,p}=s,f=rage(s);
  at(s,f.wind+.001);const hp=p.hp;
  assert.ok(p.snare>0 && hp<p.maxHp);
  p.inv=0;p.state='idle';
  at(s,f.wind+f.delay-.3);assert.ok(m.y>3 && m.air);
  at(s,f.wind+f.delay+.001);assert.equal(p.hp,hp);
  at(s,f.wind+f.delay+1);assert.equal(m.state,'atk');
  at(s,f.wind+f.delay+f.rest+.01);assert.equal(m.state,'chase');
  assert.equal(m.snarePlan,undefined);
  assert.notEqual(weaverChoice(m,14,0,1,s.clock),'web');
});

test('Weaver: stopping just past the silk takes only the telegraphed landing',()=>{
  const s=hunt(),{p,m}=s,f=rage(s);p.x=1.8;
  at(s,f.wind+.001);assert.ok(!p.snare);assert.equal(p.hp,p.maxHp);
  assert.deepEqual(s.events.at(-1).args.slice(0,6),['circle',0,14,0,f.r,f.r]);
  at(s,f.wind+f.delay+.001);assert.ok(p.hp<p.maxHp && !p.snare);assert.equal(m.flag,2);
});

test('Weaver: snapping a hook cancels the cast, removes the fork and the rage jump',()=>{
  const s=hunt(),{m}=s,f=rage(s);at(s,f.wind+.12);s.breakPart('arms');
  assert.equal(m.state,'flinch');assert.ok(!m.snarePlan);
  const next=rage(s);assert.equal(next.lines.length,1);assert.equal(next.flight,0);
  assert.equal(next.delay,0);assert.equal(MA.web.w,.7);
});

test('Weaver: broken fangs shorten contact and lengthen recovery without touching shared attacks',()=>{
  const s=hunt(3),m=s.m;s.startMonAtk('bite');const first=m.snarePlan;
  m.broke.head=true;s.startMonAtk('bite');const weak=m.snarePlan;
  assert.ok(weak.r<first.r && weak.rest>first.rest && m.atk.dmg<MA.bite.dmg);
  assert.equal(MA.bite.dmg,20);
});

test('Weaver: circles are frozen, including the rear lob and both flanks',()=>{
  for(const [k,x,z] of [['bite',0,3],['stomp',3,0],['stomp',-3,0],['pool',0,-3],['hop',0,7]]){
    const s=hunt(z),{m,p}=s;p.x=x;s.startMonAtk(k);const f=m.snarePlan;
    p.x=9;p.z=-7;at(s,f.wind-.05);
    assert.deepEqual(s.events.findLast(e=>e.type==='telegraph').args.slice(0,6),['circle',f.x,f.z,0,f.r,f.r]);
    at(s,f.wind+.01);assert.equal(p.hp,p.maxHp);
    if(k==='pool')assert.deepEqual([m.zones[0].x,m.zones[0].z,m.zones[0].r],[x,z,f.r]);
    if(k==='stomp')assert.ok(Math.abs(m.yaw-Math.sign(x)*Math.PI/2)<.001);
  }
});

test('Weaver: world and late owners agree on lines, knot, landing and interrupt',()=>{
  const w=hunt(14,{role:'world',partySize:2,localId:'p1'}),f=rage(w);
  const e=w.events.find(e=>e.type==='monsterState');
  assert.ok(!compatible({v:115}));
  for(const dt of [0,180]){
    const s=hunt(8,{role:'owner',localId:'p1'});
    s.receiveMonsterEvent(e,e.startTick+dt);
    assert.deepEqual(s.m.snarePlan,f);assert.ok(s.m.t<=f.wind-.62);
    at(s,f.wind+.001);assert.equal(s.p.snare,1.85);
    at(s,f.wind+f.delay+.001);assert.deepEqual([s.m.x,s.m.z],[f.x,f.z]);
    w.setMon('topple',3);s.receiveMonsterEvent(w.events.at(-1),0);
    assert.ok(!s.m.snarePlan && !s.m.air && s.m.y===0);
  }
});

test('Weaver: contact and collapse use the authored rig, recover and do not accumulate on a paused frame',async()=>{
  const {buildMonsterActor,T}=await import('./monster-weapon-fixture.mjs');
  const a=buildMonsterActor('weaver',3.66);await a.ready;
  try{
    const w=a.motion,s=hunt(3),m=s.m,v=new T.Vector3();
    const hips=w.model.getObjectByName('Hips');
    for(const k of ['bite','stomp']){
      s.startMonAtk(k);const f=m.snarePlan;m.t=f.wind;w.sync(m,1/60);
      let nearest=Infinity;
      w.model.traverse(o=>{
        if(!o.isMesh || !o.name.startsWith(k==='bite'?'BRK_head_tip':'BRK_arms_tip'))return;
        for(let j=0;j<o.geometry.attributes.position.count;j++){
          o.getVertexPosition(j,v);v.applyMatrix4(o.matrixWorld);
          nearest=Math.min(nearest,Math.hypot(v.x,v.z-f.z,v.y));
        }
      });
      assert.ok(nearest<.85,k+' '+nearest);
    }
    s.setMon('topple',3);w.sync(m,0);
    const start=hips.quaternion.clone(),leg=w.model.getObjectByName('Leg1AL');
    m.t=.35;w.sync(m,.35);assert.ok(hips.quaternion.angleTo(start)>.29);
    const atImpact=leg.quaternion.clone();w.sync(m,0);assert.ok(leg.quaternion.angleTo(atImpact)<.001);
    m.t=3;w.sync(m,.1);assert.ok(hips.quaternion.angleTo(start)<.001);
  }finally{a.dispose()}
});
