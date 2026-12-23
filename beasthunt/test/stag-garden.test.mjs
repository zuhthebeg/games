import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, MA, ROOTS, BLOOM } from '../js/sim.js';
import { questById } from '../js/data.js';
import { compatible } from '../js/net/protocol.js';

function hunt(z=12,network,size=1,weapon='gs'){
  const s=new Sim({...questById('q23'),size},{weapon,w:{gs:2,bow:2},armor:2},18,network);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,think:0});
  Object.assign(s.p,{x:0,z});
  return s;
}
function rage(s){Object.assign(s.m,{enr:true,enrT:30,last:'bite'})}
function cast(s,k='roots'){
  s.startMonAtk(k);
  s.step({});
  return s.m.grovePlan;
}

test('Stag: avoid blind spins, paw at the front and reserve the garden for hunters',()=>{
  for(const [d,angle,last,expected] of [
    [3,0,'','bite'],[3,1.45,'','sweep'],[3,Math.PI,'',null],
    [3,0,'bite','stomp'],[5,0,'stomp','bloom'],[13,0,'','roots'],
    [13,0,'roots','leap'],[24,0,'','charge']
  ]){
    const s=hunt(d);
    s.m.last=last;
    s.pickAttack(d,angle);
    assert.equal(s.m.ak,expected);
  }
  const s=hunt();s.m.petFocus='pet';
  assert.equal(s.pickAttack(12,0),false);
  assert.equal(s.pickAttack(3,1.1),false);
});

test('Stag: return to the furrow or get beyond both banks without rolling',()=>{
  for(const size of [.78,1.28])for(const weapon of ['gs','bow'])for(const side of [-1,1]){
    for(const path of ['still','bank','return','wide']){
      const s=hunt(12,undefined,size,weapon),{p,m}=s;
      rage(s);const f=cast(s);
      assert.equal(m.zones.length,3*ROOTS.n);
      const limit=(path==='wide'?5:2.8)*s.def.scale;
      let snare=false;
      for(let j=0;j<320 && m.state==='atk';j++){
        const back=path==='return' && m.t>f.wind+f.delay-.83;
        const x=back?(Math.abs(p.x)>.2?-side:0):path==='still'||Math.abs(p.x)>limit?0:side;
        s.step({[p.id]:{aimYaw:0,moveX:x*127}});
        snare ||= p.snare>0;
      }
      assert.equal(snare,path==='still');
      assert.equal(p.hp===p.maxHp,path==='return'||path==='wide',path);
      assert.equal(m.state,'chase');
      assert.ok(!m.zones && !m.grovePlan);
    }
  }
});

test('Stag: one hit budget across thorns and flowers, even after invulnerability expires',()=>{
  const s=hunt(8);rage(s);cast(s);
  const {p,m}=s;
  let hits=0;
  for(let j=0;j<300 && m.state==='atk';j++){
    const z=m.zones?.find(z=>!z.done && z.t+1/60>=z.d);
    if(z)Object.assign(p,{x:z.x,z:z.z,state:'idle',inv:0,dodgeSafe:0});
    const hp=p.hp;s.step({});if(p.hp<hp)hits++;
  }
  assert.equal(hits,1);
});

test('Stag: breaking a tine interrupts existing hazards and opens both concentric rings',()=>{
  const s=hunt();rage(s);cast(s);
  s.breakPart('head');
  assert.equal(s.m.state,'flinch');
  assert.ok(!s.m.grovePlan && !s.m.zones?.length);
  for(let j=0;j<150 && s.m.state==='flinch';j++)s.step({});
  assert.equal(s.m.state,'chase');
  s.m.phase=2;
  assert.ok(!cast(s).banks);
  assert.equal(s.m.zones.length,ROOTS.n);
  s.setMon('chase');
  s.p.z=BLOOM.R*s.def.scale;cast(s,'bloom');
  assert.equal(s.m.zones.length,2*BLOOM.broken);
  assert.ok(s.m.zones.every(z=>Math.abs(z.x)>z.r));
  for(let j=0;j<180;j++)s.step({});
  assert.equal(s.p.hp,s.p.maxHp);
});

test('Stag: broken greaves remove the leap, shorten the root bed and never strand pursuit',()=>{
  const s=hunt();
  s.m.broke.arms=true;
  assert.equal(cast(s).count,ROOTS.n-2);
  s.setMon('chase');s.m.think=0;
  for(let j=0;j<160 && s.m.state==='chase';j++)s.step({});
  assert.equal(s.m.state,'atk');
  assert.ok(!['leap','stomp'].includes(s.m.ak));
});

test('Stag: never clamp the banks back onto the safe lane at an arena boundary',()=>{
  const s=hunt();rage(s);
  s.m.x=s.p.x=s.R-2.1;
  s.m.z=-5;s.p.z=1;
  const f=cast(s);
  assert.ok(f.banks);
  const Z=s.m.zones;
  assert.ok(Z.length && Z.length<3*ROOTS.n);
  for(const z of Z){
    assert.ok(Math.hypot(z.x,z.z)<=s.R-1+1e-6);
    if(!z.root)assert.ok(Math.abs(z.x-s.m.x)>z.r);
  }
});

test('Stag: locked leap does not follow the roll; interrupted flight leaves no air state',()=>{
  for(const cancel of [false,true]){
    const s=hunt(11),f=cast(s,'leap');
    s.p.x=8;
    while(s.m.t<f.wind+.3)s.step({});
    assert.ok(s.m.air && s.m.y>3);
    if(cancel)s.setMon('topple',3);
    else while(s.m.state==='atk')s.step({});
    assert.ok(!s.m.air && !s.m.grovePlan && !s.m.y);
    if(!cancel)assert.deepEqual([s.m.x,s.m.z],[f.x,f.z]);
    assert.equal(s.p.hp,s.p.maxHp);
  }
});

test('Stag: charge holds the announced heading and still uses the shared wall stop',()=>{
  const s=hunt(20);rage(s);s.p.x=5;s.m.enrT=.23;
  const f=cast(s,'charge');
  s.p.x=-10;
  while(s.m.t<f.wind+.25 && s.m.state==='atk')s.step({});
  assert.equal(s.m.yaw,f.yaw+f.turn);
  assert.ok(s.m.x>0 && s.m.z>5);
  for(let j=0;j<220 && s.m.state==='atk';j++)s.step({});
  assert.ok(!s.m.grovePlan);
  assert.equal(s.p.hp,s.p.maxHp);
  const edge=hunt();edge.m.z=edge.R-4;edge.p.z=edge.R-1;cast(edge,'charge');
  while(edge.m.state==='atk')edge.step({});
  assert.equal(edge.m.state,'flinch');
  assert.ok(!edge.m.grovePlan);
});

test('Stag: fresh and late owners reconstruct identical stamps and cancel together',()=>{
  const w=hunt(11,{role:'world',partySize:2,localId:'p1'});
  rage(w);const f=cast(w),event=w.events.find(e=>e.type==='monsterState');
  const marks=s=>s.m.zones.map(z=>[z.x,z.z,z.r,z.d,z.root]);
  assert.equal(compatible({v:116}),false);
  const owners=[];
  for(const dt of [0,240]){
    const s=hunt(3,{role:'owner',localId:'p1'});
    s.p.x=-6;
    s.receiveMonsterEvent(event,event.startTick+dt);
    assert.ok(s.m.t<=f.wind-.62);
    s.step({});
    assert.deepEqual(marks(s),marks(w));
    s.p.x=0;s.p.z=11;
    for(let j=0;j<118;j++)s.step({});
    assert.ok(s.p.hp<s.p.maxHp);
    owners.push(s);
  }
  w.setMon('topple',3);
  for(const s of owners){
    s.receiveMonsterEvent(w.events.at(-1),0);
    assert.ok(!s.m.grovePlan && !s.m.zones?.length);
  }
});

test('Stag: reach and timing change locally, including the counter opening after a break',()=>{
  const s=hunt(3),before={...MA.bite},a=cast(s,'bite');
  s.breakPart('head');const b=cast(s,'bite');
  assert.ok(b.z<a.z && b.rest>a.rest && s.m.atk.dmg<before.dmg);
  assert.deepEqual(MA.bite,before);
});

test('Stag: antlers and forehoof arrive on cue; both falls seat the chest then recover',async()=>{
  const {buildMonsterActor,T}=await import('./monster-weapon-fixture.mjs');
  const a=buildMonsterActor('stag',4.6);await a.ready;
  try{
    const w=a.motion,s=hunt(3),m=s.m,v=new T.Vector3(),b=n=>w.model.getObjectByName(n);
    for(const k of ['bite','sweep','stomp']){
      s.startMonAtk(k);const f=m.grovePlan;m.t=f.wind;w.sync(m,1/60);
      let low=Infinity;
      w.model.traverse(o=>{
        if(!o.isMesh || !o.name.startsWith(k==='stomp'?'hoofLHand':'BRK_head_tine'))return;
        for(let i=0;i<o.geometry.attributes.position.count;i++){
          o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);
          if(Math.hypot(v.x-f.x,v.z-f.z)<f.r)low=Math.min(low,v.y);
        }
      });
      assert.ok(low<(k==='stomp'?.08:1.36),k+' '+low);
    }
    for(const arms of [false,true]){
      m.broke.arms=arms;
      s.setMon('topple',3);w.sync(m,0);
      const q=()=>b('Hips').getWorldQuaternion(new T.Quaternion()),start=q();
      m.t=.52;w.sync(m,1/60);
      assert.ok(q().angleTo(start)>1 && b('Chest').getWorldPosition(v).y<1.15);
      const leg=b('ArmBL').quaternion.clone();w.sync(m,0);
      assert.ok(leg.angleTo(b('ArmBL').quaternion)<.001);
      m.t=3;w.sync(m,1/60);
      assert.ok(q().angleTo(start)<.001);
    }
  }finally{a.dispose()}
});
