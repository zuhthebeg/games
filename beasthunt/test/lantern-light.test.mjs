import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim, MA} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {lanternChoice, LIGHT_ARC} from '../js/lantern.js';

const world={role:'world',partySize:2,localId:'p1'},owner={role:'owner',localId:'p1'};
function hunt(z=12,network,size=1,weapon='gs'){
  const s=new Sim({...questById('q17'),size},{weapon,w:{gs:9,bow:9},armor:9},18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k,phase=2){
  s.m.phase=phase;
  s.startMonAtk(k);
  return s.m.lanternPlan;
}
function finish(s,input=()=>({})){
  for(let i=0;i<360 && s.m.state==='atk';i++)s.step({[s.p.id]:input(s)});
  assert.notEqual(s.m.state,'atk');
  assert.ok(!s.m.lanternPlan);
  return s.p.hp===s.p.maxHp;
}

test('Lantern: flanks and rear get the fan, a pet can draw only a close bite',()=>{
  const m=hunt().m,pick=(d,a=0)=>lanternChoice(m,d,a,1,10);
  assert.equal(pick(12),'beam');
  assert.equal(pick(3),'bite');
  assert.equal(pick(3,1.6),'sweep');
  assert.equal(pick(3,-3),'sweep');
  m.broke.tail=true;assert.equal(pick(3,3),null);
  m.last='bite';assert.equal(pick(3),'nova');
  m.last='nova';assert.equal(pick(3),'rain');
  m.broke.head=true;assert.equal(pick(12),'rain');
  m.petFocus='pet';assert.equal(pick(3),'bite');
  assert.equal(pick(12),null);assert.equal(pick(3,2),null);
});

test('Lantern: light travels across both banks without skipping a hunter between ticks',()=>{
  for(const sign of [-1,1])for(let i=-9;i<=9;i++){
    const s=hunt(18);s.p.x=sign*2;
    const f=cast(s,'beam'),a=f.aim+i*.1;
    assert.equal(f.dir,sign);
    Object.assign(s.p,{x:22*Math.sin(a),z:22*Math.cos(a)});
    assert.equal(finish(s),false);
    assert.ok(Math.abs(s.m.yaw-f.aim-sign*LIGHT_ARC)<1e-6);
  }
});

test('Lantern: the rear reflector needs both the second phase and an intact fan',()=>{
  for(const phase of [0,2])for(const broken of [false,true]){
    const s=hunt();s.m.broke.tail=broken;
    cast(s,'beam',phase);s.p.z=-12;
    assert.equal(finish(s),phase===0||broken);
  }
});

test('Lantern: shelter under the bulb or roll across the moving beam, never two hits',()=>{
  for(const size of [.78,1,1.28])for(const mode of ['wait','in','roll']){
    const s=hunt(9,undefined,size);
    const f=cast(s,'beam');
    let hits=0;
    const original=s.hurt.bind(s);
    s.hurt=(...args)=>{const hit=original(...args);if(hit)hits++;return hit};
    const clean=finish(s,({m})=>{
      const t=m.t-f.wind,roll=mode==='roll' && Math.abs(t-1.08)<.009;
      return {aimYaw:0,moveZ:mode==='in' && t>-.5?-127:0,moveX:roll?127:0,dodge:roll};
    });
    assert.equal(clean,mode!=='wait');
    assert.equal(hits,mode==='wait'?1:0);
  }
});

test('Lantern: hold the eye until the petals land, then cross a spent mark',()=>{
  for(const weapon of ['gs','bow'])for(const move of [false,true]){
    const s=hunt(12,undefined,1,weapon),f=cast(s,'rain');
    assert.equal(f.marks.length,6);
    assert.equal(f.eye.z,12);
    assert.equal(finish(s,({m})=>({aimYaw:0,moveX:move&&m.t>f.wind+.08?127:0})),move);
    assert.equal(s.events.filter(e=>e.name==='slDrop').length,1);
  }
});

test('Lantern: leave the core and step back through the hollow second pulse',()=>{
  for(const size of [.78,1,1.28])for(const back of [false,true]){
    const s=hunt(3,undefined,size),f=cast(s,'nova'),scale=s.def.scale;
    assert.equal(f.ring.inner,f.marks[0].r);
    assert.equal(finish(s,({m,p})=>{
      const t=m.t-f.wind;
      return {aimYaw:0,moveZ:t>.1&&back?-127:t>-.77&&p.z<4.75*scale?127:0};
    }),back);
  }
});

test('Lantern: no outer pulse when calm; broken fins remove the echo and six petals',()=>{
  const s=hunt();
  assert.ok(!cast(s,'nova',0).ring);
  s.m.enr=true;assert.ok(cast(s,'nova',0).ring);
  s.m.broke.arms=true;
  assert.ok(!cast(s,'nova').ring);
  const f=cast(s,'rain');
  assert.ok(!f.eye);assert.equal(f.marks.length,1);
});

test('Lantern: whipping the right flank leaves the opposite side safe and the fan target travels',()=>{
  for(const x of [-3,3]){
    const s=hunt(-1);s.p.x=3;const f=cast(s,'sweep');s.p.x=x;
    while(s.m.t<f.wind)s.step({});
    assert.ok(s.mParts().some(c=>c.n==='tail' && c.x>2.6));
    assert.equal(finish(s),x<0);
  }
});

test('Lantern: commit the dive before the dodge, stop at an intact pillar',()=>{
  const s=hunt(),p=pillarSpots(s.q)[0];
  Object.assign(s.m,{x:p.x,z:p.z-10});
  Object.assign(s.p,{x:p.x,z:p.z+4});
  const f=cast(s,'charge');
  assert.equal(f.pillar,0);assert.ok(f.lane.travel<10);
  assert.ok(finish(s));assert.equal(s.m.state,'topple');assert.equal(s.pd&1,1);
  const o=hunt();cast(o,'charge');o.p.x=7;assert.ok(finish(o));assert.equal(o.m.x,0);
});

test('Lantern: two owners share the exact searchlight clock, but not damage',()=>{
  const w=hunt(12,world),a=hunt(12,owner),b=hunt(3,owner);
  cast(w,'beam');const e=w.events.find(e=>e.type==='monsterState');
  for(const s of [a,b])s.receiveMonsterEvent(e,0);
  for(let i=0;i<250;i++){
    w.step({});
    for(const s of [a,b]){s.step({});assert.equal(s.m.flag,w.m.flag);assert.equal(s.m.yaw,w.m.yaw)}
  }
  assert.ok(a.p.hp<a.p.maxHp);assert.equal(b.p.hp,b.p.maxHp);
});

test('Lantern: a late tell is readable and breaking the lure cancels a locked beam',()=>{
  const w=hunt(12,world),s=hunt(12,owner),f=cast(w,'beam');
  s.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),180);
  assert.ok(s.m.t<=f.wind-.62);assert.deepEqual(s.m.lanternPlan,f);
  w.breakPart('head');
  s.receiveMonsterEvent(w.events.findLast(e=>e.type==='monsterState'),0);
  assert.ok(!s.m.lanternPlan);assert.equal(s.m.state,'flinch');
  assert.equal(compatible({v:121}),false);
});

test('Lantern: rejoin never repeats the six falling shards or rewinds the travelling ray',()=>{
  for(const k of ['rain','beam','charge']){
    const w=hunt(12,world),s=hunt(12,owner),f=cast(w,k);
    while(w.m.t<f.wind+f.delay*.72)w.step({});
    s.receiveMonsterEvent({monster:w.m,startTick:w.m.startTick},w.tick);
    assert.equal(s.m.flag,1);
    if(k!=='rain')assert.equal(s.m.t,w.m.t);
    else assert.ok(f.wind+f.delay-s.m.t>=.619);
    finish(s);assert.ok(!s.events.some(e=>['slShards','slRay','slDive'].includes(e.name)));
  }
});

test('Lantern: snapshot holds phase and telegraph; globals remain pristine',()=>{
  for(const k of ['beam','charge','bite','rain','nova','sweep']){
    const s=hunt(),before={...MA[k]};cast(s,k);
    for(let i=0;i<37;i++)s.step({});
    const b=hunt();b.restore(s.snapshot());
    assert.deepEqual(b.m.lanternPlan,s.m.lanternPlan);
    finish(s);finish(b);
    assert.equal(b.p.hp,s.p.hp);assert.deepEqual(MA[k],before);
  }
});

test('Lantern: emitter meets the dipped bulb, fins fold to the floor and the hips recover',async()=>{
  const {buildMonsterActor,T}=await import('./monster-weapon-fixture.mjs');
  const a=buildMonsterActor('lantern',5.148);await a.ready;
  try{
    const w=a.motion,s=hunt(),m=s.m,hips=w.model.getObjectByName('Hips'),v=new T.Vector3();
    const low=()=>{
      let y=Infinity;
      w.model.traverse(o=>{
        if(o.isMesh)for(let i=0;i<o.geometry.attributes.position.count;i++){
          o.getVertexPosition(i,v);y=Math.min(y,v.applyMatrix4(o.matrixWorld).y);
        }
      });
      return y;
    };
    const f=cast(s,'beam');
    for(const t of [f.wind,f.wind+1,f.wind+f.delay]){
      m.t=t;w.sync(m,1/60);
      const pt=new T.Box3().setFromObject(w.model.getObjectByName('BRK_head_stub'),true).getCenter(v);
      assert.ok(Math.abs(pt.z-f.inner)<.06);assert.ok(Math.abs(pt.y-2.81*s.def.scale)<.05);
    }
    s.setMon('topple',4.6);w.sync(m,0);
    const rot=()=>hips.getWorldQuaternion(new T.Quaternion()),start=rot();
    for(const t of [.15,.42,.52,1.4,2.9,4.2,4.6]){
      m.t=t;w.sync(m,1/60);
      assert.ok(low()>.009);
      if(t===.52){assert.ok(rot().angleTo(start)>1);assert.ok(low()<.018)}
    }
    assert.ok(rot().angleTo(start)<.001);
  }finally{a.dispose()}
});
