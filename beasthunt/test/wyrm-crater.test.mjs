import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,MA} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {wyrmChoice} from '../js/wyrm.js';

function hunt(z=12,network,size=1,weapon='gs'){
  const s=new Sim({...questById('q15'),size},{weapon,w:{gs:7,bow:7},armor:7},18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k='burrow',rage=true){
  Object.assign(s.m,{enr:rage,enrT:rage?20:0});
  s.startMonAtk(k);
  return s.m.wyrmPlan;
}
function finish(s){
  for(let i=0;i<320 && s.m.state==='atk';i++)s.step({});
  assert.notEqual(s.m.state,'atk');
  assert.ok(!s.m.wyrmPlan && !s.m.under && !s.m.y);
}

test('Wyrm: commit by distance and flank; never dive on a pet or spam the dive',()=>{
  const m=hunt().m,pick=(d,a=0)=>wyrmChoice(m,d,a,1,5);
  assert.equal(pick(3),'bite');
  assert.equal(pick(5,2.2),'sweep');
  assert.equal(pick(13),'burrow');
  m.digUntil=11;
  assert.equal(pick(15),'spit');
  m.last='spit';assert.equal(pick(15),'charge');
  m.last='bite';assert.equal(pick(3),'quake');
  m.petFocus='pet';assert.equal(pick(3),'bite');
  assert.equal(pick(15),null);assert.equal(pick(3,2),null);
});

test('Wyrm: the first circle is a locked destination and not an invisible homing hit',()=>{
  const s=hunt(),f=cast(s);
  s.p.x=10;
  for(let i=0;i<90;i++)s.step({});
  assert.ok(s.m.under && s.m.y< -4 && s.m.z>0 && s.m.z<12);
  assert.equal(s.meleeHit({}),false);
  finish(s);
  assert.equal(s.p.hp,s.p.maxHp);
  assert.equal(s.m.z,f.marks[0].z);assert.equal(s.m.x,0);
});

test('Wyrm: step out, then back into the crater or beyond the rim when enraged',()=>{
  for(const size of [.78,1.28])for(const weapon of ['bow','gs'])for(const side of [-1,1]){
    for(const plan of ['still','calm','wait','return','wide']){
      const s=hunt(14,undefined,size,weapon),p=s.p,m=s.m,f=cast(s,'burrow',plan!=='calm');
      assert.equal(!!f.ring,plan!=='calm');
      for(let i=0;i<320 && m.state==='atk';i++){
        const back=plan==='return' && m.t>f.wind+.21;
        const stop=side*p.x>(plan==='wide'?7:4.28)*s.def.scale;
        const move=m.t<.7||plan==='still'?0:back?(side*p.x<2*s.def.scale?0:-1):stop?0:1;
        s.step({[p.id]:{aimYaw:0,moveX:-side*127*move}});
      }
      assert.equal(p.hp===p.maxHp,['return','wide','calm'].includes(plan),plan);
      assert.ok(!m.under && m.state!=='atk');
    }
  }
});

test('Wyrm: one knockdown per cast, no hidden second hit during the opening',()=>{
  const s=hunt(),m=s.m,f=cast(s);
  for(let i=0;i<150 && !m.flag;i++)s.step({});
  const hp=s.p.hp;assert.ok(hp<s.p.maxHp);
  Object.assign(s.p,{x:f.ring.inner+.5,z:f.ring.z,state:'idle',inv:0});
  for(let i=0;i<80 && m.flag===1;i++)s.step({});
  assert.equal(m.flag,2);
  assert.equal(s.p.hp,hp);
  assert.ok(!m.under && m.state==='atk' && f.rest>1.4);
  finish(s);
});

test('Wyrm: a broken drill interrupts the echo and removes the next tail threat',()=>{
  const s=hunt();cast(s);s.p.x=5.3;
  for(let j=0;j<140;j++)s.step({});
  assert.ok(s.m.flag===1 && s.m.wyrmPlan.ring);
  s.breakPart('tail');
  assert.ok(!s.m.wyrmPlan);
  assert.notEqual(wyrmChoice(s.m,3,2,1,99),'sweep');
  assert.ok(!cast(s).ring);
  finish(s);assert.ok(!s.events.some(e=>e.name==='dwEcho'));
});

test('Wyrm: clipped spades cut the shock short and stop dives; jaw damage prevents the sand fan',()=>{
  const s=hunt(15),m=s.m;
  s.breakPart('arms');m.last='bite';
  assert.equal(wyrmChoice(m,15,0,1,20),'spit');
  s.breakPart('head');assert.equal(wyrmChoice(m,15,0,1,20),'charge');
  const f=cast(s,'quake');
  assert.equal(f.marks.length,2);finish(s);assert.equal(s.p.hp,s.p.maxHp);
  const whole=hunt(15);cast(whole,'quake');
  for(let i=0;i<70;i++)whole.step({});
  assert.equal(whole.m.fired,1);assert.equal(whole.p.hp,whole.p.maxHp);
  finish(whole);assert.ok(whole.p.hp<whole.p.maxHp);
});

test('Wyrm: expose the flanks during the committed drill lash',()=>{
  for(const front of [false,true]){
    const s=hunt(-4),f=cast(s,'sweep');if(front)s.p.z=4;
    assert.ok(f.lane.length>6 && f.lane.width<3);finish(s);
    assert.equal(s.p.hp===s.p.maxHp,front);
  }
});

test('Wyrm: the straight charge uses the shared wall stop; a sidestep is not tracked',()=>{
  const s=hunt(23),f=cast(s,'charge');s.p.x=-10;
  finish(s);assert.equal(s.m.yaw,f.yaw+f.turn);assert.equal(s.p.hp,s.p.maxHp);
  const wall=hunt();wall.m.z=wall.R-5;wall.p.z=wall.R-1;
  cast(wall,'charge');finish(wall);assert.equal(wall.m.state,'flinch');
});

test('Wyrm: the crater and drill stay concentric at pillars and at the arena edge',()=>{
  for(const p of [...pillarSpots(questById('q15')),{x:0,z:50}]){
    const s=hunt(12,undefined,1.28);Object.assign(s.p,{x:p.x+2.7,z:p.z});
    const f=cast(s),b=f.marks[0];
    assert.ok(Math.hypot(b.x,b.z)<=s.R-2.44);
    assert.equal(f.ring.x,b.x);assert.equal(f.ring.z,b.z);
    s.p.x=0;s.p.z=0;finish(s);
    assert.ok(Math.hypot(s.m.x-b.x,s.m.z-b.z)<.001);
  }
});

test('Wyrm: delayed owners receive the same crater, a readable warning and an interrupt',()=>{
  assert.equal(compatible({v:119}),false);
  const w=hunt(12,{role:'world',partySize:2,localId:'p1'}),f=cast(w);
  const e=w.events.find(e=>e.type==='monsterState');
  for(const late of [0,210]){
    const s=hunt(5,{role:'owner',localId:'p1'});
    s.receiveMonsterEvent(e,e.startTick+late);
    assert.ok(s.m.t<=f.wind-.62);assert.deepEqual(s.m.wyrmPlan,f);
    s.p.z=12;
    for(let j=0;j<150 && !s.m.flag;j++)s.step({});
    assert.ok(s.p.hp<s.p.maxHp);
    w.setMon('topple',3);s.receiveMonsterEvent(w.events.at(-1),0);
    assert.ok(!s.m.wyrmPlan && !s.m.under);
  }
});

test('Wyrm: reconnect after the eruption preserves the follow-up without a second eruption',()=>{
  const w=hunt(12,{role:'world',partySize:2,localId:'p1'}),f=cast(w);
  for(let j=0;j<182;j++)w.step({});
  const s=hunt(12,{role:'owner',localId:'p1'});
  s.p.x=5;
  s.receiveMonsterEvent({monster:w.m,startTick:w.m.startTick},w.tick);
  assert.equal(s.m.flag,1);assert.ok(f.wind+f.delay-s.m.t>=.619);
  finish(s);
  assert.equal(s.events.filter(e=>e.name==='dwRise').length,0);
  assert.equal(s.events.filter(e=>e.name==='dwEcho').length,1);
  assert.ok(s.p.hp<s.p.maxHp);
});

test('Wyrm: a save during the dive retains its enrage decision and never mutates MA',()=>{
  const s=hunt(),before={...MA.burrow};cast(s);s.m.enr=false;s.p.x=5;
  for(let j=0;j<80;j++)s.step({});
  const b=hunt();b.restore(s.snapshot());finish(s);finish(b);
  assert.equal(b.p.hp,s.p.hp);assert.ok(s.p.hp<s.p.maxHp);
  assert.deepEqual(MA.burrow,before);
});

test('Wyrm: spades and jaw meet sand on the quake; folded claw does not lever up the spine',async()=>{
  const {buildMonsterActor,T}=await import('./monster-weapon-fixture.mjs');
  const a=buildMonsterActor('wyrm',5.04);await a.ready;
  try{
    const w=a.motion,s=hunt(),m=s.m,hips=w.model.getObjectByName('Hips'),v=new T.Vector3();
    const low=prefix=>{
      let y=Infinity;
      w.model.traverse(o=>{
        if(o.isMesh && o.name.startsWith(prefix))for(let i=0;i<o.geometry.attributes.position.count;i++){
          o.getVertexPosition(i,v);y=Math.min(y,v.applyMatrix4(o.matrixWorld).y);
        }
      });
      return y;
    };
    m.t=cast(s,'quake').wind;w.sync(m,1/60);
    for(const k of ['BRK_arms','BRK_head','BRK_tail'])assert.ok(low(k)>.001 && low(k)<.08,k);
    s.setMon('topple',4.6);w.sync(m,0);
    const rot=()=>hips.getWorldQuaternion(new T.Quaternion()),start=rot();
    for(const t of [.15,.38,.52,.87,1.4,2.9,4.2,4.6]){
      m.t=t;w.sync(m,1/60);
      assert.ok(Math.abs(low('')-.015)<.002);
      assert.ok(hips.getWorldPosition(v).y<1.82);
      if(t===.52)assert.ok(rot().angleTo(start)>1);
    }
    assert.ok(rot().angleTo(start)<.001);
  }finally{a.dispose()}
});

test('Wyrm: locked sand lanes match the actual projectile origin, heading and width',()=>{
  const s=hunt(22),f=cast(s,'spit');
  s.p.x=12;
  for(let i=0;i<90 && !s.projs.length;i++)s.updMon(1/60);
  assert.equal(s.projs.length,3);
  f.shots.forEach((l,i)=>{
    const q=s.projs[i];
    assert.equal(q.kind,'sand');
    assert.equal(q.x,l.x);assert.equal(q.z,l.z);
    assert.equal(2*(q.rad+.55),l.width);
    assert.ok(Math.abs(Math.atan2(q.vx,q.vz)-l.yaw)<.001);
  });
});

test('Wyrm: two owners replay one authority mark and get different results only by footwork',()=>{
  const w=hunt(12,{role:'world',partySize:2,localId:'p1'}),f=cast(w);
  const event=w.events.find(e=>e.type==='monsterState');
  const [a,b]=[1,2].map(i=>{
    const s=hunt(12,{role:'owner',localId:'p'+i});
    s.players[0].id=s.activeId=s.network.localId;
    s.receiveMonsterEvent(event,event.startTick);s.p.x=f.ring.inner+.9;
    return s;
  });
  for(let i=0;i<250;i++){
    w.step({});a.step({});
    b.step({[b.p.id]:{aimYaw:0,moveX:b.m.flag===1 && b.p.x>2.3?127:0}});
    for(const s of [a,b]){
      assert.equal(s.m.flag,w.m.flag);
      assert.equal(s.m.under,w.m.under);
      assert.equal(s.m.z,w.m.z);
    }
  }
  assert.ok(a.p.hp<a.p.maxHp);assert.equal(b.p.hp,b.p.maxHp);
});
