import {compatible,VERSION} from '../js/net/protocol.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {atlasChoice,inShadow} from '../js/atlas.js';

function hunt(role,size=1,weapon='gs'){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q26'),size},{weapon,w:{gs:15,bow:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:8,hp:1000,maxHp:1000,inv:0});
  return s;
}
function cast(s){
  s.startMonAtk('highwater');
  s.m.t=1.93;s.updMonAtk(1/60,8,0,0,0);
  return s.m.zones[0];
}

test('Reef: front, shoulder, stern and long range cannot all start with a tide',()=>{
  const s=hunt(),m=s.m;
  const pick=(d,a)=>atlasChoice(m,d,a,s.def.scale,0);
  assert.deepEqual([pick(6,0),pick(6,1.57),pick(8,-3),pick(16,0)],['bite','stomp','sweep','highwater']);
  m.broke.tail=true;assert.equal(pick(8,3),null);
  m.reefBeats=2;assert.equal(pick(6,0),'highwater');
  m.ebbUntil=10;assert.equal(pick(6,0),'bite');
  m.petFocus='pup';m.ebbUntil=0;
  assert.equal(pick(16,0),null);assert.equal(pick(6,0),'bite');
  m.last='bite';assert.equal(pick(6,0),null);
});
test('Reef: opposite passages stay open across the yaw seam, outside both edges is wet',()=>{
  for(const yaw of [-3.14,0,3.14]){
    const s=hunt();s.m.yaw=yaw;
    const z=cast(s);
    for(const base of [z.gap,z.gap+Math.PI])for(const side of [-1,1]){
      for(const eps of [-.001,.001]){
        const a=base+side*(z.half+eps);
        assert.equal(inShadow(z,{x:8*Math.sin(a),z:8*Math.cos(a)}),eps<0);
      }
    }
  }
});
test('Reef: both banks rotate on enraged ebb only; broken horn locks them before the turn',()=>{
  for(const bank of [-1,1])for(const enr of [true,false])for(const cut of [true,false]){
    const s=hunt();Object.assign(s.m,{bank,enr});
    const z=cast(s),gap=z.gap;
    if(cut)s.breakPart('head');
    for(let j=0;j<106;j++)s.updZones(1/60);
    assert.equal(z.v,-13);assert.equal(z.gap,enr&&!cut?gap-bank*.51:gap);
    if(!cut)s.breakPart('head');
    const locked=z.gap;s.updZones(1/60);assert.equal(z.gap,locked);
  }
});
test('Reef: lens break in the pause removes the returning front immediately',()=>{
  const s=hunt(),z=cast(s);
  for(let i=0;i<101;i++)s.updZones(1/60);
  assert.ok(z.v<0 && z.t<z.d);
  s.breakPart('arms');s.updZones(1/60);assert.ok(!s.m.zones);
});
test('Reef: walk the two channels with real inputs; camping the first one fails',()=>{
  for(const size of [.82,1.24])for(const weapon of ['gs','bow'])for(const side of [-1,1])for(const follow of [false,true]){
    const s=hunt(null,size,weapon),{m,p}=s;
    m.bank=-side;p.z=weapon==='gs'?8:16;
    const radius=p.z;
    s.startMonAtk('highwater');
    const f=m.atlasPlan;
    for(let j=0;j<460 && m.state==='atk';j++){
      const a=(follow&&m.zones?.[0]?.gap)||f.gap;
      const dx=Math.sin(a)*radius-p.x,dz=Math.cos(a)*radius-p.z;
      s.step({p1:{aimYaw:Math.atan2(dx,dz),moveZ:j>10&&Math.hypot(dx,dz)>.15?127:0}});
    }
    assert.equal(p.hp===p.maxHp,follow);
    assert.equal(m.state,'chase');assert.ok(!m.atlasPlan&&!m.zones);
  }
});
test('Reef: a single snap, an unarmed stamp and a spent fan leave no phantom secondary marks',()=>{
  for(const [k,part,n] of [['bite','head',2],['stomp','arms',3],['sweep','tail',4]]){
    const s=hunt(),m=s.m;
    s.startMonAtk(k);assert.equal(m.atlasPlan.marks.length,n);
    s.breakPart(part);assert.ok(!m.atlasPlan);
    if(part==='tail')continue;
    s.startMonAtk(k);assert.equal(m.atlasPlan.marks.length,1);
    assert.equal(m.atlasPlan.delay,0);
  }
});
test('Reef: the marked trailing claw and fan cannot hit the same hunter twice',()=>{
  for(const k of ['bite','stomp','sweep']){
    const s=hunt(),m=s.m;
    s.startMonAtk(k);const f=m.atlasPlan;
    let contacts=0;
    for(const q of f.marks){
      Object.assign(s.p,{x:q.x,z:q.z,inv:0,state:'idle'});
      const hp=s.p.hp;m.t=f.wind+q.at+.001;s.updMonAtk(1/60,0,0,0,0);
      contacts+=+(s.p.hp<hp);
    }
    assert.equal(contacts,1);assert.ok(f.marks.every(q=>q.done));assert.ok(f.rest>1);
  }
});
test('Reef: owner gets the same locked aim even with a different position and late packet',()=>{
  assert.ok(VERSION>=130 && !compatible({v:129}));
  for(const k of ['bite','stomp','sweep','highwater']){
    const w=hunt('world'),o=hunt('owner');
    w.p.x=3;o.p.x=-11;w.startMonAtk(k);
    const event=w.events.find(e=>e.type==='monsterState');
    o.receiveMonsterEvent(event,95);
    const f=w.m.atlasPlan;
    assert.deepEqual(o.m.atlasPlan,f);
    assert.ok(o.m.t<=f.wind-.62+1e-9);
    for(const s of [w,o]){s.m.t=f.wind+.01;s.updMonAtk(1/60,1,1,1,1)}
    assert.equal(o.m.yaw,w.m.yaw);assert.deepEqual(o.m.atlasPlan,w.m.atlasPlan);
    assert.deepEqual(o.m.zones,w.m.zones);
  }
});
test('Reef: a host flinch anchor preserves a local wave contact, not the next pass',()=>{
  const w=hunt('world'),o=hunt('owner');
  const z=cast(w);
  o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),0);
  o.m.t=1.93;o.updMonAtk(1/60,8,0,0,0);
  for(let j=0;j<25;j++)for(const s of [w,o])s.updZones(1/60);
  assert.ok(o.m.zones[0].hit.p1);assert.ok(!z.hit.p1);
  w.setMon('flinch',1.5);
  o.receiveMonsterEvent(w.events.filter(e=>e.type==='monsterState').at(-1),25);
  assert.ok(o.m.zones[0].hit.p1);
  for(let i=0;i<80;i++)o.updZones(1/60);
  assert.ok(o.m.zones[0].v<0 && !o.m.zones[0].hit.p1);
});
test('Reef: the moving fan target is on the visible half of the shell, resets on recovery',()=>{
  for(const side of [-1,1]){
    const s=hunt();s.m.bank=-side;s.p.z=-8;
    s.startMonAtk('sweep');const f=s.m.atlasPlan;
    for(const q of f.marks){
      s.m.t=f.wind+q.at+.0001;s.updMonAtk(1/60,0,0,0,0);
      const tip=s.mParts().findLast(c=>c.n==='tail');
      assert.ok(Math.hypot(q.x-tip.x,q.z-tip.z)<.26*f.s);
    }
    s.m.t=f.wind+f.delay+f.rest+.01;s.updMonAtk(1/60,0,0,0,0);
    assert.ok(!s.m.atlasPlan);
  }
});
test('Reef: planted stamps, jaw, keel and knockdown stay grounded and release the rig',async()=>{
  const actor=buildMonsterActor('atlas',11.34);await actor.ready;
  const w=actor.motion,hips=w.model.getObjectByName('Hips');
  try{
    for(const k of ['bite','stomp','highwater','sweep','flinch','roar','topple']){
      const s=hunt(),m=s.m;
      if(['flinch','roar','topple'].includes(k))s.setMon(k,k==='topple'?4.6:1.5);
      else s.startMonAtk(k);
      const f=m.atlasPlan,dur=f?f.wind+f.delay+f.rest:m.dur;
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
