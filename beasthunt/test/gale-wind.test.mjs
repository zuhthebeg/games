import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,MA} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible} from '../js/net/protocol.js';

function hunt(z=7,network,size=1,weapon='gs'){
  const s=new Sim({...questById('q14'),size},{weapon,w:{gs:2,bow:2},armor:2},18,network);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k='gust',rage=true){
  Object.assign(s.m,{enr:rage,enrT:rage?20:0});
  s.startMonAtk(k);
  return s.m.wingPlan;
}
function finish(s){
  for(let i=0;i<350 && s.m.state==='atk';i++)s.step({});
  assert.notEqual(s.m.state,'atk');
  assert.ok(!s.m.wingPlan && !s.m.air && !s.m.y);
}

test('Gale: react to distance, attack history, rear angle and broken fan',()=>{
  for(const [z,angle,last,tail,expected] of [
    [3,0,'',false,'bite'],[3,0,'bite',false,'gust'],
    [3,2.7,'',false,'sweep'],[3,2.7,'',true,null],
    [15,0,'',false,'feathers'],[19,0,'feathers',false,'skydive'],
    [20,0,'skydive',false,'feathers'],[3,0,'gust',false,'skydive']
  ]){
    const s=hunt(z);
    s.m.last=last;s.m.broke.tail=tail;s.m.enr=last==='gust';
    s.pickAttack(z,angle);
    assert.equal(s.m.ak,expected);
  }
  const s=hunt();s.m.petFocus='pet';
  assert.equal(s.pickAttack(12,0),false);
  assert.equal(s.pickAttack(3,1.3),false);
});

test('Gale: cross to the spent wing on foot, not before the first snap',()=>{
  for(const size of [.78,1.28])for(const weapon of ['gs','bow'])for(const side of [-1,1]){
    for(const path of ['still','wait','cross']){
      const s=hunt(7,undefined,size,weapon),{m,p}=s;
      m.wingSide=-side;
      const f=cast(s);
      assert.equal(f.side,side);
      assert.equal(f.lines.length,2);
      for(let j=0;j<260 && m.state==='atk';j++){
        const way=path==='cross' && m.t>f.wind+.13?side:-side;
        const stop=path==='still' || way*p.x>1.72*s.def.scale;
        s.step({[p.id]:{aimYaw:0,moveX:stop?0:-way*127}});
      }
      assert.equal(m.state,'chase');
      assert.equal(p.hp===p.maxHp,path==='cross',path);
    }
  }
});

test('Gale: same hunter cannot take both gusts after hitstun',()=>{
  const s=hunt(),{m,p}=s;
  const f=cast(s);
  let hits=0;
  for(let j=0;j<240 && m.state==='atk';j++){
    Object.assign(p,{state:'idle',inv:0,dodgeSafe:0,x:0,z:6});
    const hp=p.hp;s.step({});if(p.hp<hp)hits++;
  }
  assert.equal(f.lines.length,2);
  assert.equal(hits,1);
  assert.equal(s.events.filter(e=>e.name==='gwBack').length,1);
});

test('Gale: clip the primaries to cancel the return and force a low, punishable dive',()=>{
  const s=hunt(8),{m}=s;
  const f=cast(s);
  for(let j=0;j<70;j++)s.step({});
  assert.equal(m.flag,1);
  s.breakPart('arms');
  assert.ok(!m.wingPlan);
  const low=cast(s);
  assert.equal(low.lines.length,1);
  assert.ok(low.lines[0].length<f.lines[0].length && low.rest>f.rest);
  const d=cast(s,'skydive');
  assert.ok(d.height<3 && d.rest>1.5);
  for(let j=0;j<60;j++){s.step({});assert.ok(!m.air)}
  assert.ok(m.y>1);
  s.hitMonster('body',1,0,0,1);
  assert.equal(m.state,'topple');
  assert.ok(!m.y && !m.wingPlan);
});

test('Gale: gold crest steers only the outer rays; the middle feather travels, never homes',()=>{
  for(const head of [false,true]){
    const s=hunt(16),{p,m}=s;m.broke.head=head;
    const f=cast(s,'feathers');
    assert.equal(f.lines.length,head?1:3);
    p.x=16*Math.tan(.32);
    for(let i=0;i<75;i++)s.step({});
    assert.equal(p.hp,p.maxHp);
    finish(s);
    assert.equal(p.hp===p.maxHp,head);
  }
  const s=hunt(20);cast(s,'feathers');finish(s);
  assert.ok(s.p.hp<s.p.maxHp);
});

test('Gale: fixed dive shadow, no airborne residue after landing or interruption',()=>{
  for(const cancel of [false,true]){
    const s=hunt(12),f=cast(s,'skydive');
    s.p.x=8;
    for(let i=0;i<68;i++)s.step({});
    assert.ok(s.m.air && s.m.y>7);
    if(cancel)s.setMon('flinch',1);
    finish(s);
    if(!cancel)assert.deepEqual([s.m.x,s.m.z],[f.x,f.z]);
    assert.equal(s.p.hp,s.p.maxHp);
  }
});

test('Gale: tail leaves the front clear, even after locking on a flanker',()=>{
  const s=hunt(0),{m,p}=s;p.x=3;
  const f=cast(s,'sweep');
  assert.ok(f.x>3 && Math.abs(f.z)<.01 && f.r<2.2);
  p.x=0;p.z=3;
  finish(s);
  assert.equal(p.hp,p.maxHp);
  assert.ok(Math.abs(m.yaw+Math.PI/2)<.001);
});

test('Gale: charge cannot retarget after the call and still stops at the cliff',()=>{
  const s=hunt(25);s.p.x=4;
  const f=cast(s,'charge');
  s.p.x=-12;
  for(let i=0;i<90;i++)s.step({});
  assert.equal(s.m.yaw,f.yaw+f.turn);
  finish(s);
  assert.equal(s.p.hp,s.p.maxHp);
  const b=hunt();b.m.z=b.R-4;b.p.z=b.R-1;cast(b,'charge');finish(b);
  assert.equal(b.m.state,'flinch');
});

test('Gale: fresh and late owners share warning geometry, hits, cancellation and wire version',()=>{
  assert.equal(compatible({v:117}),false);
  for(const k of ['gust','feathers','skydive']){
    const w=hunt(9,{role:'world',partySize:2,localId:'p1'});
    const f=cast(w,k),event=w.events.find(e=>e.type==='monsterState');
    for(const dt of [0,240]){
      const s=hunt(3,{role:'owner',localId:'p1'});
      s.p.x=-6;s.receiveMonsterEvent(event,event.startTick+dt);
      assert.ok(s.m.t<=f.wind-.62);
      assert.deepEqual(s.m.wingPlan,f);
      s.p.x=0;s.p.z=9;
      for(let j=0;j<140;j++)s.step({});
      assert.ok(s.p.hp<s.p.maxHp,k);
      w.setMon('topple',3);
      s.receiveMonsterEvent(w.events.at(-1),0);
      assert.ok(!s.m.wingPlan && !s.m.air);
    }
  }
});

test('Gale: the host locks a cast, but no timing leaks to other species or later attacks',()=>{
  const s=hunt(),before={...MA.gust};
  const f=cast(s);
  s.m.enr=false;
  assert.equal(s.m.atk.w,f.wind);
  assert.ok(s.m.atk.a>1);
  const copy=hunt();copy.restore(s.snapshot());
  for(let j=0;j<150;j++){s.step({});copy.step({})}
  assert.deepEqual(copy.m.wingPlan,s.m.wingPlan);
  assert.equal(s.m.flag,2);
  assert.equal(cast(s,'gust',false).lines.length,1);
  assert.deepEqual(MA.gust,before);
});

test('Gale: separate downstrokes seat both feet; the pinned wrist recovers without drift',async()=>{
  const {buildMonsterActor,T}=await import('./monster-weapon-fixture.mjs');
  const a=buildMonsterActor('gale',4.84);
  await a.ready;
  try{
    const w=a.motion,s=hunt(),m=s.m,b=n=>w.model.getObjectByName(n);
    const y=n=>b(n).getWorldPosition(new T.Vector3()).y;
    const f=cast(s);
    for(const at of [0,f.delay]){
      m.t=f.wind+at;w.sync(m,1/60);
      const dy=y('HandL')-y('HandR');
      assert.ok(at?dy>1:dy< -1);
      assert.ok(Math.min(y('ToeR'),y('ToeL'))<.31);
      const q=b('UpperArmL').quaternion.clone();
      w.sync(m,0);assert.ok(q.angleTo(b('UpperArmL').quaternion)<.001);
    }
    for(const arms of [false,true]){
      m.broke.arms=arms;s.setMon('topple',3);w.sync(m,0);
      const q=()=>b('Hips').getWorldQuaternion(new T.Quaternion()),start=q();
      m.t=.52;w.sync(m,1/60);
      assert.ok(q().angleTo(start)>1.1 && y('UpperArmL')<1);
      m.t=3;w.sync(m,1/60);
      assert.ok(q().angleTo(start)<.001);
    }
  }finally{a.dispose()}
});
