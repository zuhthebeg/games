import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,MA,STING} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible} from '../js/net/protocol.js';

function hunt(z=3,network,size=1,weapon='gs'){
  const s=new Sim({...questById('q27'),size},{weapon,w:{gs:6,bow:6},armor:6},18,network);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k='stomp',rage=true){
  Object.assign(s.m,{enr:rage,enrT:rage?20:0});
  s.startMonAtk(k);
  return s.m.scorpPlan;
}
function finish(s){
  for(let i=0;i<340 && s.m.state==='atk';i++)s.step({});
  assert.notEqual(s.m.state,'atk');
  assert.ok(!s.m.scorpPlan);
}

test('Scorp: choose the threat by range, last commitment and side; never drill on a pet',()=>{
  for(const [d,a,last,expected] of [[3,0,'','bite'],[3,0,'bite','stomp'],[3,0,'stomp','whirl'],
    [3,2.7,'','sweep'],[7,0,'','sting'],[16,0,'','whirl'],[29,0,'','charge']]){
    const s=hunt(d);s.m.last=last;assert.ok(s.pickAttack(d,a));assert.equal(s.m.ak,expected);
  }
  const s=hunt();s.m.petFocus='pet';
  assert.equal(s.pickAttack(16,0),false);
  s.m.broke.tail=true;assert.equal(s.pickAttack(3,2.7),false);
  delete s.m.petFocus;assert.equal(s.pickAttack(3,2.7),false);
});

test('Scorp: walking down the gap works until rage; move out AFTER the claws land',()=>{
  for(const size of [.78,1.28])for(const weapon of ['gs','bow'])for(const side of [-1,1]){
    for(const path of ['calm','early','stay','leave']){
      const s=hunt(3,undefined,size,weapon),{m,p}=s;
      p.z=2.52*s.def.scale;
      const f=cast(s,'stomp',path!=='calm');
      assert.equal(f.marks.length,2);
      assert.equal(!!f.line,path!=='calm');
      for(let i=0;i<260 && m.state==='atk';i++){
        const go=path==='early'||path==='leave' && m.t>f.wind+.17;
        const run=go && side*p.x<1.87*s.def.scale;
        s.step({[p.id]:{aimYaw:0,moveX:run?-side*127:0}});
      }
      assert.equal(p.hp===p.maxHp,path==='calm'||path==='leave',path);
    }
  }
});

test('Scorp: the follow-up does not knock a hunter down twice or track a dodge',()=>{
  const s=hunt(),{m,p}=s,f=cast(s);
  let hits=0;
  for(let i=0;i<260 && m.state==='atk';i++){
    const pt=m.flag?{x:0,z:3}:f.marks[0];
    Object.assign(p,{state:'idle',inv:0,dodgeSafe:0,x:pt.x,z:pt.z});
    const hp=p.hp;s.step({});if(p.hp<hp)hits++;
  }
  assert.equal(hits,1);
  assert.equal(s.events.filter(e=>e.name==='scJab').length,1);
});

test('Scorp: breaking a pincer cancels the pending needle, broken fangs recover slowly',()=>{
  const s=hunt(),{m}=s;
  cast(s);
  for(let i=0;i<75;i++)s.step({});
  assert.equal(m.flag,1);
  s.breakPart('arms');assert.ok(!m.scorpPlan);
  assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'whirl');
  s.setMon('chase');
  assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'bite');
  const f=m.scorpPlan;s.breakPart('head');
  const q=cast(s,'bite');
  assert.ok(q.rest>f.rest && q.marks[0].r<f.marks[0].r);
});

test('Scorp: cutting the sting removes the second pit, venom and the jab',()=>{
  const s=hunt(9);s.m.phase=2;
  assert.equal(cast(s,'whirl').marks.length,2);
  s.breakPart('tail');
  assert.equal(cast(s,'whirl').marks.length,1);
  assert.ok(!cast(s).line);
  const f=cast(s,'sting');
  assert.equal(f.line.length,STING.broken*s.def.scale);
  assert.equal(f.marks.length,0);
  finish(s);assert.ok(!s.m.zones);
});

test('Scorp: two pits never overlap their pull fields even near the wall',()=>{
  for(const size of [.78,1,1.28])for(let i=0;i<16;i++){
    const s=hunt(49,undefined,size);
    s.m.phase=2;s.m.x=Math.sin(i)*32;s.m.z=Math.cos(i)*32;
    const f=cast(s,'whirl'),[a,b]=f.marks;
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>2*f.pullRadius);
    assert.ok(f.marks.every(p=>Math.hypot(p.x,p.z)<s.R));
    s.p.x=17;s.p.z=0;
    for(let j=0;j<80;j++)s.step({});
    assert.deepEqual(s.m.zones.map(({x,z,r})=>({x,z,r})),f.marks);
  }
});

test('Scorp: move to the front of the locked tail and stay unharmed',()=>{
  const s=hunt(-3);const f=cast(s,'sweep');s.p.z=3;
  finish(s);assert.equal(s.p.hp,s.p.maxHp);assert.ok(f.marks[0].z< -3);
});

test('Scorp: the charge commits and still stops at a wall',()=>{
  const s=hunt(26);s.p.x=4;
  const f=cast(s,'charge');s.p.x=-16;
  for(let i=0;i<80;i++)s.step({});
  assert.equal(s.m.yaw,f.yaw+f.turn);
  finish(s);assert.equal(s.p.hp,s.p.maxHp);
  const b=hunt();b.m.z=b.R-4;b.p.z=b.R-1;cast(b,'charge');finish(b);
  assert.equal(b.m.state,'flinch');
});

test('Scorp: owners share the host mark and have time to react on late delivery',()=>{
  assert.equal(compatible({v:118}),false);
  for(const k of ['stomp','whirl','sting']){
    const w=hunt(4,{role:'world',partySize:2,localId:'p1'});
    const f=cast(w,k),event=w.events.find(e=>e.type==='monsterState');
    for(const dt of [0,240]){
      const s=hunt(3,{role:'owner',localId:'p1'});
      s.p.x=-6;s.receiveMonsterEvent(event,event.startTick+dt);
      assert.ok(s.m.t<=f.wind-.62);
      assert.deepEqual(s.m.scorpPlan,f);
      s.p.x=0;s.p.z=4;
      for(let j=0;j<172;j++)s.step({});
      assert.ok(s.p.hp<s.p.maxHp,k);
      w.setMon('topple',3);s.receiveMonsterEvent(w.events.at(-1),0);
      assert.ok(!s.m.scorpPlan);
    }
  }
});

test('Scorp: reconnecting during a pit keeps its age, never drills twice',()=>{
  const w=hunt(12,{role:'world',partySize:2,localId:'p1'});
  cast(w,'whirl');
  for(let i=0;i<109;i++)w.step({});
  const s=hunt(12,{role:'owner',localId:'p1'});
  s.receiveMonsterEvent({monster:w.m,startTick:w.m.startTick},w.tick);
  assert.ok(s.m.flag && s.m.zones.length===1);
  assert.equal(s.m.t,w.m.t);
  finish(s);assert.ok(!s.m.zones && !s.events.some(e=>e.name==='scDrill'));
});

test('Scorp: snapshot preserves the late jab even after rage expires, leaving MA unchanged',()=>{
  const s=hunt(),before={...MA.stomp};
  cast(s);s.m.enr=false;
  for(let j=0;j<90;j++)s.step({});
  const copy=hunt();copy.restore(s.snapshot());
  for(let j=0;j<50;j++){s.step({});copy.step({})}
  assert.deepEqual(copy.m.scorpPlan,s.m.scorpPlan);
  assert.equal(copy.p.hp,s.p.hp);
  assert.equal(s.m.flag,2);
  assert.deepEqual(MA.stomp,before);
});

test('Scorp: claws plant before the independent jab; drill touches sand; recovery leaves no roll',async()=>{
  const {buildMonsterActor,T}=await import('./monster-weapon-fixture.mjs');
  const a=buildMonsterActor('scorp',3.84);
  await a.ready;
  try{
    const w=a.motion,s=hunt(),m=s.m,b=n=>w.model.getObjectByName(n);
    const v=new T.Vector3(),low=prefix=>{
      let y=Infinity;
      w.model.traverse(o=>{
        if(o.isMesh && o.name.startsWith(prefix))for(let j=0;j<o.geometry.attributes.position.count;j++){
          o.getVertexPosition(j,v);y=Math.min(y,v.applyMatrix4(o.matrixWorld).y);
        }
      });
      return y;
    };
    const f=cast(s);
    m.t=f.wind;w.sync(m,1/60);
    for(const name of ['BRK_arms_tipL','BRK_arms_tipR'])assert.ok(low(name)<.08);
    assert.ok(low('BRK_tail_tip')>2);
    m.t+=f.delay;w.sync(m,1/60);assert.ok(low('BRK_tail_tip')<1.13);
    const q=b('Tail1').quaternion.clone();w.sync(m,0);
    assert.ok(q.angleTo(b('Tail1').quaternion)<.001);
    m.t=cast(s,'whirl').wind;w.sync(m,1/60);
    assert.ok(low('BRK_tail_tip')>-.01 && low('BRK_tail_tip')<.09);
    for(const arms of [false,true]){
      m.broke.arms=arms;s.setMon('topple',4.6);w.sync(m,0);
      const rot=()=>b('Hips').getWorldQuaternion(new T.Quaternion()),start=rot();
      m.t=.52;w.sync(m,1/60);assert.ok(rot().angleTo(start)>1.1);
      m.t=4.6;w.sync(m,1/60);assert.ok(rot().angleTo(start)<.001);
    }
  }finally{a.dispose()}
});

test('Scorp: the planted pincer and embedded barb open matching punish windows',()=>{
  const s=hunt(),{m}=s;
  const part=n=>s.mParts().filter(p=>p.n===n).at(-1);
  const claw=part('arms'),tail=part('tail');
  const f=cast(s);m.t=f.wind+.42;
  const p=part('arms'),q=f.marks[1];
  assert.ok(p.x>claw.x && Math.hypot(p.x-q.x,p.z-q.z)<p.r);
  m.t=cast(s,'whirl').wind+.44;
  assert.ok(part('tail').z<tail.z-.7);
  s.setMon('flinch',1.5);
  assert.deepEqual(part('arms'),claw);assert.deepEqual(part('tail'),tail);
});
