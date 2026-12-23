import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,FAN,LUNGE,GEYSER} from '../js/sim.js';
import {questById} from '../js/data.js';
import {hydraChoice} from '../js/hydra.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

const world={role:'world',localId:'p1',partySize:2},owner={role:'owner',localId:'p1'};
const save={weapon:'gs',w:{gs:13},armor:13};
function hunt(z=12,network,size=1){
  const s=new Sim({...questById('q21'),size},save,18,network);
  Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function cast(s,k,rage=true){
  s.m.phase=rage?2:0;s.startMonAtk(k);
  return s.m.hydraPlan;
}
function run(s,input=()=>({})){
  for(let i=0;i<390 && s.m.state==='atk';i++)s.step({[s.p.id]:input(s)});
  assert.notEqual(s.m.state,'atk');
  return s.p.hp===s.p.maxHp;
}

test('Hydra: rear lash, flanking claw, close heat and distant volley are distinct',()=>{
  const s=hunt(3),m=s.m,pick=(d,a=0)=>hydraChoice(m,d,a,1,100);
  assert.equal(pick(3,1.36),'stomp');assert.equal(pick(3,3),'sweep');
  assert.equal(pick(12),'lunge');assert.equal(pick(3),'bite');
  cast(s,'bite');assert.equal(pick(3),'stomp');
  cast(s,'stomp');assert.equal(pick(3),'fan');
  cast(s,'fan');assert.equal(m.heat,0);assert.notEqual(pick(5),'fan');
  m.petFocus='p';assert.equal(pick(12),null);assert.equal(pick(3),'bite');
  m.last='bite';assert.equal(pick(3),null);
});

test('Hydra: each break actually takes away an attack or head',()=>{
  const s=hunt(),m=s.m;
  s.breakPart('head');
  assert.deepEqual(cast(s,'fan').jets,[-1,1]);
  assert.deepEqual(cast(s,'lunge').order,[1,-1]);
  s.p.x=3;s.p.z=3;assert.equal(cast(s,'bite').second,undefined);
  s.breakPart('tail');assert.equal(cast(s,'geyser').waves,3);
  s.breakPart('arms');
  for(const d of [2,3.7,6,13])for(const a of [0,1.7,3])
    assert.ok(!['sweep','geyser'].includes(hydraChoice(m,d,a,1,100)));
});

test('Hydra: a flank bite commits first, the central head follows only in rage',()=>{
  for(const side of [-1,1])for(const rage of [true,false]){
    const s=hunt(3);s.p.x=2*side;
    const f=cast(s,'bite',rage);
    assert.equal(f.neck,side);assert.equal(!!f.second,rage);
    const marks=[];
    run(s,({m})=>{if(m.fired>marks.length)marks.push(m.t-f.wind);return {}});
    assert.equal(marks.length,rage?2:1);
    if(rage)assert.ok(marks[1]-marks[0]>.8);
  }
});

test('Hydra: short strikes never hit the opposite shoulder',()=>{
  for(const k of ['stomp','bite','sweep']){
    const s=hunt(3);s.p.x=2;
    const {mark}=cast(s,k,false);
    Object.assign(s.p,{x:-mark.x,z:-mark.z});
    assert.ok(run(s));
  }
});

test('Hydra: long lines commit in alternating order; keep walking, not just one roll',()=>{
  for(const side of [-1,1])for(const walk of [true,false]){
    const s=hunt();s.p.x=.1*side;
    const f=cast(s,'lunge'),locks=new Map();
    assert.deepEqual(f.order,[side,0,-side]);
    const safe=run(s,({m})=>{
      if(f.locked){
        if(!locks.has(m.fired)){
          assert.ok(m.lg[4]-m.t>LUNGE.lock-.02);
          locks.set(m.fired,m.lg.slice());
        }
        assert.deepEqual(m.lg,locks.get(m.fired));
      }
      const t=m.t-f.wind;
      return {aimYaw:0,moveX:walk && t>-.57?-127*side:0,dodge:!walk&&Math.abs(t+.15)<.008};
    });
    assert.equal(safe,walk);assert.equal(locks.size,3);
    assert.equal(s.m.lg,undefined);
  }
});

test('Hydra: slipping under a volley gives the greatsword a real low-head counter',()=>{
  for(const side of [-1,1])for(const size of [.78,1,1.28]){
    const s=hunt(6,undefined,size),scale=s.def.scale;
    Object.assign(s.p,{x:-side*.1,z:6*scale});
    const f=cast(s,'lunge');
    let struck=false;
    assert.ok(run(s,({p,m})=>{
      if(p.state==='atk')struck=true;
      const attack=m.t>f.wind+f.delay+.03;
      const head=s.mParts().find(q=>q.n==='head' && q.x*side>scale);
      return {aimYaw:attack?Math.atan2(head.x-p.x,head.z-p.z):0,
        moveZ:!attack && p.z>2.24*scale?-127:0,light:attack&&!struck};
    }));
    assert.ok(struck && s.m.brk.head>0);
  }
});

test('Hydra: duck beneath rotating flames at all sizes; the same line outside burns',()=>{
  for(const size of [.78,1,1.28])for(const move of [true,false]){
    const s=hunt(6,undefined,size);
    s.p.z=6.4*s.def.scale;
    const f=cast(s,'fan');
    assert.equal(run(s,({p})=>({aimYaw:0,moveZ:move && p.z>2.34*f.s?-127:0,run:true})),move);
    if(move)assert.ok(Math.hypot(s.p.x,s.p.z)<FAN.inner*f.s);
  }
});

test('Hydra: the middle jet vanishes at horn break; one cast hits at most once',()=>{
  for(const broken of [true,false]){
    const s=hunt(6);s.m.broke.head=broken;cast(s,'fan');
    let hits=0;s.hurt=()=>{hits++;return true};
    for(let i=0;i<80;i++)s.step({});
    assert.equal(hits,broken?0:1);
    run(s);assert.equal(hits,1);
  }
});

test('Hydra: the tail sends lava back through the original gaps, not another outer ring',()=>{
  const s=hunt(),f=cast(s,'geyser'),zones=[],add=s.zone.bind(s);
  s.zone=z=>{zones.push(z);return add(z)};
  run(s);
  const last=zones.slice(-GEYSER.n0);
  assert.equal(zones.filter(z=>z.chime).length,4);
  for(const a of last){
    assert.ok(Math.abs(Math.hypot(a.x,a.z)-GEYSER.r0*f.s)<1e-6);
    assert.ok(zones.slice(0,GEYSER.n0).every(z=>Math.hypot(z.x-a.x,z.z-a.z)>a.r));
  }
});

test('Hydra: interrupting a lock or lava wave preserves unrelated hazards',()=>{
  for(const k of ['geyser','lunge']){
    const s=hunt();cast(s,k);
    for(let i=0;i<63;i++)s.step({});
    if(k==='geyser')assert.equal(s.m.zones.length,6);else assert.ok(s.m.lg);
    s.zone({k:'rain',x:3,z:12,r:1,d:2});
    s.breakPart('arms');
    assert.equal(s.m.hydraPlan,undefined);assert.equal(s.m.lg,undefined);
    assert.deepEqual(s.m.zones.map(z=>z.k),['rain']);
  }
});

test('Hydra: different local player positions cannot steer another owner’s lanes',()=>{
  for(const k of ['bite','stomp','sweep','lunge','geyser','fan']){
    const w=hunt(12,world),a=hunt(12,owner),b=hunt(12,owner);
    w.addPlayer('p2',save);Object.assign(w.players[1],{x:7,z:12});
    const f=cast(w,k);
    if(k==='lunge')assert.deepEqual(f.targets,[[0,12],[7,12]]);
    const event=w.events.find(e=>e.type==='monsterState');
    a.receiveMonsterEvent(event,0);b.receiveMonsterEvent(event,0);
    a.p.x=-20;b.p.x=18;
    for(let i=0;i<370 && a.m.state==='atk';i++){
      a.step({});b.step({});
      for(const key of ['flag','fired','lg','yaw','hydraPlan','zones'])assert.deepEqual(a.m[key],b.m[key]);
    }
    assert.equal(a.m.state,'chase');
  }
});

test('Hydra: late arrivals get a warning, rejoin never replays a spent shot',()=>{
  const w=hunt(12,world),a=hunt(12,owner),f=cast(w,'lunge');
  a.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),200);
  assert.ok(a.m.t<=f.wind-.62);
  for(let i=0;i<140 && w.m.fired!==2;i++)w.step({});
  a.receiveMonsterEvent({monster:w.m,startTick:0},w.tick+5);
  assert.equal(a.m.t,w.m.t);assert.equal(a.m.fired,2);assert.deepEqual(a.m.lg,w.m.lg);
});

test('Hydra: each attacking jaw meets its target, both falls release the hips',async()=>{
  const s=hunt(3),a=buildMonsterActor('hydra',s.def.scale*2*s.def.dims.h);await a.ready;
  try{
    const w=a.motion,b=n=>w.model.getObjectByName(n),hips=b('Hips'),v=new T.Vector3();
    for(const side of [-1,1]){
      s.p.x=side*2;
      const f=cast(s,'bite');
      for(const [name,t] of [[side>0?'L':'R',0],['C',f.delay]]){
        s.m.t=f.wind+t;w.sync(s.m,0);
        const pt=b('Head'+name).getWorldPosition(v);
        assert.ok(pt.y<1.65*s.def.scale);
        assert.ok(s.mParts().some(c=>c.n==='head' && Math.hypot(pt.x-c.x,pt.z-c.z)<.58));
      }
      s.m.broke.arms=side>0;s.setMon('topple',4.6);w.sync(s.m,0);
      const rest=hips.quaternion.clone();
      s.m.t=.52;w.sync(s.m,0);assert.ok(rest.angleTo(hips.quaternion)>1);
      s.m.t=4.6;w.sync(s.m,0);assert.ok(rest.angleTo(hips.quaternion)<.001);
    }
  }finally{a.dispose()}
});

test('Hydra: reject pre-volley peers',()=>{
  assert.ok(compatible({v:VERSION}));assert.equal(compatible({v:125}),false);
});
