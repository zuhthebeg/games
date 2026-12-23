import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {toadChoice} from '../js/toad.js';
import {compatible} from '../js/net/protocol.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

const world={role:'world',localId:'p1',partySize:2},owner={role:'owner',localId:'p1'};
function hunt(z=12,network,size=1){
  const s=new Sim({...questById('q18'),size},{weapon:'gs',w:{gs:10},armor:10},18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k,phase=2){
  s.m.phase=phase;
  s.startMonAtk(k);
  return s.m.toadPlan;
}
function finish(s,input=()=>({})){
  for(let i=0;i<360 && s.m.state==='atk';i++)s.step({[s.p.id]:input(s)});
  assert.notEqual(s.m.state,'atk');
  return s.p.hp===s.p.maxHp;
}

test('Mire: read the range, do not jump or lash at pets',()=>{
  const {m}=hunt(),pick=(d,a=0)=>toadChoice(m,d,a,1,10);
  assert.equal(pick(12),'tongue');
  assert.equal(pick(3,2),'sweep');
  m.last='tongue';assert.equal(pick(12),'bubbles');
  m.last='bite';assert.equal(pick(3),'stomp');
  m.last='stomp';assert.equal(pick(3),'flop');
  m.broke.arms=true;m.last='bite';assert.notEqual(pick(3),'stomp');
  m.broke.head=true;assert.notEqual(pick(12),'tongue');
  m.broke.tail=true;assert.equal(pick(12),'flop');
  m.petFocus='pet';assert.equal(pick(3),'bite');
  assert.equal(pick(12),null);assert.equal(pick(3,-2),null);
});

test('Mire: rear kick commits to one side, hands leave an open seam',()=>{
  for(const side of [-1,1])for(const stay of [true,false]){
    const s=hunt(-1);s.p.x=side*3;cast(s,'sweep');
    if(!stay)s.p.x*=-1;
    assert.equal(finish(s),!stay);
    const h=hunt(3.7);cast(h,'stomp');
    if(stay)h.p.x=side*2.4;
    assert.equal(finish(h),!stay);
  }
});

test('Mire: after a sidestep a real sword swing on the stuck pad damages the brow',()=>{
  for(const side of [-1,1]){
    const s=hunt(14),f=cast(s,'tongue');
    assert.ok(finish(s,({p,m})=>{
      const t=m.t-f.wind,attack=t>.17;
      return {aimYaw:attack?Math.atan2(-p.x,f.lane.end-p.z):0,
        moveX:!attack&&t>-.6&&p.x*side<2.25?-side*127:0,moveZ:attack?127:0,light:attack};
    }));
    assert.ok(s.m.brk.head>0);
    assert.ok(!s.mParts().some(c=>c.z>10));
    assert.equal(s.m.tl,undefined);
  }
});

test('Mire: broken brows shorten the lash, broken claws remove the rage clap',()=>{
  const s=hunt(17);
  assert.equal(cast(s,'tongue',0).guard,undefined);
  s.m.enr=true;assert.equal(cast(s,'tongue',0).guard.length,2);
  Object.assign(s.m.broke,{arms:true,head:true});
  const f=cast(s,'tongue');
  assert.ok(!f.guard);assert.equal(f.lane.end,8);assert.ok(finish(s));
});

test('Mire: the cheeks close after the lash, never hit the dragged hunter twice',()=>{
  for(const side of [0,-1,1]){
    const s=hunt(12),f=cast(s,'tongue');
    let hits=0;
    const hurt=s.hurt.bind(s);
    s.hurt=(...args)=>{const ok=hurt(...args);if(ok)hits++;return ok};
    if(side)Object.assign(s.p,{x:side*2.4,z:3.5});
    assert.equal(finish(s),false);assert.equal(hits,1);
    assert.ok(f.guard);
  }
});

test('Mire: leave the landing, cross back before the shock ring expands',()=>{
  for(const size of [.78,1,1.28])for(const back of [true,false]){
    const s=hunt(12,undefined,size),f=cast(s,'flop');
    assert.equal(finish(s,({p,m})=>{
      const t=m.t-f.wind;
      return {moveX:back&&t>=1.06&&p.x>2?127:t>-.66&&t<1.06&&p.x<f.marks[0].r+2.2?-127:0};
    }),back);
  }
});

test('Mire: breaking the poison gland removes bubbles and the delayed ring',()=>{
  const s=hunt();s.m.broke.tail=true;s.m.last='tongue';
  assert.notEqual(toadChoice(s.m,12,0,1,10),'bubbles');
  assert.equal(cast(s,'flop').venom,false);
  while(s.m.flag!==2)s.step({});
  assert.ok(!s.m.zones?.some(z=>z.k==='ring'));
});

test('Mire: fold the bubbles around the old position, walk forward between the banks',()=>{
  for(const move of [false,true])for(const size of [.78,1.28]){
    const s=hunt(10,undefined,size),f=cast(s,'bubbles');
    assert.equal(finish(s,({m,p})=>({moveZ:move&&m.t>f.wind-.3&&p.z>4?-127:0})),move);
    assert.equal(s.m.fired,3);
  }
});

test('Mire: paired venom puffs share a single hit budget per hunter',()=>{
  const s=hunt(10);cast(s,'bubbles');
  let hits=0;
  s.hurt=()=>{hits++;return true};
  finish(s);assert.equal(hits,1);
});

test('Mire: a stagger cancels the pad and the pending claw hit',()=>{
  const s=hunt();cast(s,'tongue');s.p.x=3;
  while(!s.m.toadPlan.stuck)s.step({});
  assert.ok(s.mParts().some(c=>c.z>10));
  s.setMon('flinch',2);
  assert.equal(s.m.tl,undefined);assert.equal(s.m.toadPlan,undefined);
  for(let i=0;i<100;i++)s.step({});
  assert.equal(s.p.hp,s.p.maxHp);
});

test('Mire: owner snapshots retain targets, arcs and release ticks across local movement',()=>{
  for(const k of ['tongue','flop','bubbles']){
    const w=hunt(14,world),a=hunt(14,owner),b=hunt(14,owner);
    cast(w,k);
    const event=w.events.find(e=>e.type==='monsterState');
    a.receiveMonsterEvent(event,0);b.receiveMonsterEvent(event,0);
    a.p.x=-19;b.p.x=21;
    for(let i=0;i<200;i++){
      a.step({});b.step({});
      assert.deepEqual(a.m.toadPlan,b.m.toadPlan);
      assert.deepEqual([a.m.flag,a.m.tl,a.m.y,a.m.x,a.m.z],[b.m.flag,b.m.tl,b.m.y,b.m.x,b.m.z]);
      assert.deepEqual(a.projs,b.projs);
    }
  }
});

test('Mire: late entry keeps a warning, in-flight resync never rewinds to windup',()=>{
  const w=hunt(14,world),a=hunt(14,owner),f=cast(w,'flop');
  a.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),200);
  assert.ok(a.m.t<=f.wind-.62);
  for(let i=0;i<80;i++)w.step({});
  assert.equal(w.m.flag,1);
  a.receiveMonsterEvent({monster:w.m,startTick:0},89);
  assert.equal(a.m.t,w.m.t);assert.equal(a.m.y,w.m.y);
});

test('Mire: posed foot follows the kick mark, recovery restores idle without accumulating rotations',async()=>{
  const s=hunt(-1),a=buildMonsterActor('toad',s.def.scale*2*s.def.dims.h);await a.ready;
  try{
    const w=a.motion,hips=w.model.getObjectByName('Hips');
    for(const side of [-1,1]){
      s.p.x=3*side;const f=cast(s,'sweep');s.m.t=f.wind;w.sync(s.m,0);
      const foot=w.model.getObjectByName(side>0?'FootL':'FootR'),v=foot.getWorldPosition(new T.Vector3());
      assert.ok(Math.hypot(v.x-side*1.72*s.def.scale,v.z+2.22*s.def.scale)<.12);
      const q=foot.quaternion.clone();w.sync(s.m,0);
      assert.ok(q.angleTo(foot.quaternion)<.001);
    }
    s.setMon('topple',4.6);w.sync(s.m,0);
    const rest=hips.quaternion.clone();s.m.t=.51;w.sync(s.m,0);
    assert.ok(rest.angleTo(hips.quaternion)>2.5);
    s.m.t=4.6;w.sync(s.m,0);assert.ok(rest.angleTo(hips.quaternion)<.001);
  }finally{a.dispose()}
});

test('Mire: old clients without the fixed tongue and bubble paths cannot join',()=>{
  assert.equal(compatible({v:122}),false);
});
