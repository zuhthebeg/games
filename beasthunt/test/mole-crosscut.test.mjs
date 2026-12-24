import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q48'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.molePlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Star Mole: decides between bite, claw, tail, furrow and rush; will not chase pets',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'stomp'],[0,-3,'stomp'],[0,8,'furrow'],[0,18,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);
    if(k==='stomp'){
      assert.equal(m.molePlan.rear,z<0);
      m.broke[z===0?'arms':'tail']=true;
      assert.equal(s.faultLines(),null);
    }
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.last='charge';assert.equal(s.pickAttack(18,0),false);
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
});
test('Star Mole: only a completed dig or rage unlocks the crosscut; crest breaks disable it',()=>{
  for(const mode of ['cold','interrupted','head','loaded','rage']){
    const s=hunt(),{m,p}=s;m.enr=mode==='rage';
    if(!['cold','rage'].includes(mode)){
      s.startMonAtk('furrow');
      if(mode==='interrupted')s.setMon('flinch',.5);
      else{
        if(mode==='head')m.broke.head=true;
        m.t=5.46;s.updMonAtk(1/60,12,0,0,0);assert.equal(m.state,'chase');
      }
    }
    p.z=7;
    if(mode==='loaded')assert.ok(s.pickAttack(7,0));else s.startMonAtk('stomp');
    assert.equal(m.ak,'stomp');
    assert.equal(m.molePlan.cross,mode==='loaded'||mode==='rage');
    assert.ok(!m.sounded);
    if(m.molePlan.cross){
      beat(s,3);p.z=3;assert.ok(s.pickAttack(3,0));assert.equal(m.ak,'bite');
    }
  }
});
test('Star Mole: the two moving banks meet once after 36 ticks; cleared rock stays safe',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  p.z=7;s.startMonAtk('stomp');
  Object.assign(other,{x:-5,z:7,hp:1000,maxHp:1000,inv:0});
  beat(s,-.01);assert.equal(p.hp,1000);
  assert.deepEqual(s.faultLines().rows.map(r=>[r.lo,r.hi]),[[0,6.6],[-6.6,-0]]);
  beat(s,.2);assert.ok(other.hp<1000);const hp=other.hp;
  Object.assign(other,{x:0,z:7,state:'idle',inv:0});
  beat(s,35/60);assert.equal(p.hp,1000);
  beat(s,.6);assert.equal(other.hp,hp);assert.ok(p.hp<1000);
  beat(s,.81);assert.equal(s.faultLines(),null);
  for(const name of ['stRift','stLock'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});
test('Star Mole: each signed strip respects the locked depth even at rotated size extremes',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const r of [-1,1])for(const offset of [-.01,.01]){
    const s=hunt(null,size),{m,p}=s;m.yaw=1.91;
    p.x=7*size*Math.sin(m.yaw+side*.34);p.z=7*size*Math.cos(m.yaw+side*.34);s.startMonAtk('stomp');
    const {yaw}=s.faultLines();
    const x=(-7+r*(1.82+offset))*size,z=side*4*size;
    p.x=x*Math.cos(yaw)+z*Math.sin(yaw);p.z=z*Math.cos(yaw)-x*Math.sin(yaw);
    beat(s,.3);assert.equal(p.hp<1000,offset<0);
    const copy=hunt(null,size);copy.restore(s.snapshot());
    assert.deepEqual(copy.faultLines(),s.faultLines());
    if(offset>0){
      p.x=7*size*Math.sin(m.molePlan.aim)+side*5*size*Math.cos(m.molePlan.aim);
      p.z=7*size*Math.cos(m.molePlan.aim)-side*5*size*Math.sin(m.molePlan.aim);
      beat(s,.61);assert.equal(p.hp,1000);
    }
  }
});
test('Star Mole: pick breaks narrow the strip; cutting the crest stops convergence and shortens the rush',()=>{
  const s=hunt(),{m,p}=s;
  p.z=6;s.startMonAtk('stomp');beat(s,.05);
  m.broke.arms=true;assert.equal(s.faultLines().rows[0].width,1.09);
  m.broke.head=true;beat(s,.6);assert.equal(p.hp,1000);assert.equal(s.faultLines(),null);
  assert.ok(!s.events.some(e=>e.name==='stLock'));
  s.startMonAtk('charge');assert.equal(s.faultLines().rows[0].width,1.17);
});
test('Star Mole: three completed close strokes refresh the dig even without the crest',()=>{
  const s=hunt(),{m,p}=s;m.broke.head=true;p.z=3;
  for(const k of ['bite','stomp','bite','furrow']){
    assert.ok(s.pickAttack(3,0));assert.equal(m.ak,k);
    if(k!=='furrow')beat(s,4);
  }
  assert.ok(!m.digDue);
});
test('Star Mole: the side rake and the tail can be cut out of an attack',()=>{
  for(const part of ['tail','arms'])for(const side of [-1,1])for(const cut of [false,true]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,part==='tail'?{x:side,z:-3}:{x:side*3,z:-.5});
    s.startMonAtk('stomp');beat(s,-.1);
    assert.equal(m.molePlan.claw,part==='arms');m.broke[part]=cut;
    beat(s,.03);assert.equal(p.hp===1000,cut);
    s.setMon('flinch',.6);assert.ok(!m.molePlan && !s.faultLines());
  }
});
test('Star Mole: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.molePlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.molePlan.delay*.97);assert.ok(p.hp<1000);
});
test('Star Mole: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.molePlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.molePlan.travel*10/m.molePlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.molePlan);
  assert.ok(s.events.some(e=>e.name==='stStone'));
});
test('Star Mole: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=152 && !compatible({v:151,type:'state',hunt:'q48',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=7;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.molePlan;
    assert.deepEqual(o.m.molePlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      assert.deepEqual(o.faultLines(),w.faultLines());
      assert.deepEqual(o.m.zones,w.m.zones);
    }
  }
});
test('Star Mole: crest, picks and bell stay damageable at their visible positions; no residual roll',async()=>{
  const actor=buildMonsterActor('mole',4.328);await actor.ready;
  try{
    const w=actor.motion,hip=w.model.getObjectByName('Hips');
    for(const k of ['claw','rear','bite','charge','cross','slam','topple'])for(const side of [-1,1]){
      const s=hunt(),{m,p}=s;
      Object.assign(p,{x:k==='cross'?side:side*2,z:k==='claw'?0:k==='rear'?-3:k==='cross'?7:k==='charge'?17:3});
      if(k==='topple')s.setMon('topple',4.6);
      else {m.enr=k!=='slam';s.startMonAtk(['charge','bite'].includes(k)?k:'stomp')}
      const f=m.molePlan;
      let start;
      for(let j=0;j<=80;j++){
        m.t=(f?f.wind+f.delay+f.rest:m.dur)*j/80;w.sync(m,1/60);
        if(!j)start=hip.quaternion.clone();
        if(k==='topple' && j===10)assert.ok(hip.quaternion.angleTo(start)>.4);
        const parts=s.mParts();
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(parts.some(p=>p.n===part && Math.hypot(v.x-p.x,v.z-p.z)<p.r),[k,side,part,j].join(':'));
        }
      }
      if(k==='topple')assert.ok(hip.quaternion.angleTo(start)<.001);
    }
  }finally{actor.dispose()}
});
test('Star Mole: reach the marked endpoint even between ticks',()=>{
  for(const size of [.82,1,1.24])for(const d of [6,10,15.5,20.7]){
    const s=hunt(null,size),{m,p}=s;
    p.z=d*size;s.startMonAtk('charge');
    const q=s.faultLines();
    assert.ok(q.rows[0].hi*q.scale>=p.z);
    while(m.state==='atk' && m.t<6)s.step({});
    assert.ok(p.hp<p.maxHp);
  }
});

test('Star Mole: a greatsword hunter can escape and punish each recovery',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','drop','cross','claw','rear','furrow']){
    const s=new Sim({...questById('q48'),size},{weapon:'gs',w:{gs:15},armor:15},18),{m,p}=s;
    Object.assign(m,{x:0,z:0,yaw:0,enr:k==='cross',enrT:30,think:0});
    const slam=['drop','cross','claw','rear'].includes(k);
    p.z=(k==='charge'?9:k==='rear'?-3:k==='claw'?-.48:k==='furrow'?4.8:k==='cross'?7.4:3.2)*size;
    p.x=side*(k==='claw'?3.2*size:0);
    s.startMonAtk(slam?'stomp':k);
    const f=m.molePlan||{wind:1.75,delay:1.65};
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='furrow'){
        if(t>.28 && t<1.65 && side*p.x<2.54*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,sprint:true});
      }else if(k==='cross'){
        if(t>-.99 && p.z>4.82*size)Object.assign(inp,{aimYaw:Math.PI,moveZ:127});
      }else if(k==='rear'){
        if(t>-.96 && t<.17 && p.z>-5.78*size)Object.assign(inp,{aimYaw:Math.PI,moveZ:127,sprint:true});
      }else if(k==='claw'){
        if(t>-.95 && t<.18 && p.z<2.38*size)Object.assign(inp,{aimYaw:0,moveZ:127});
      }else if(t>-1.09 && t<.22 && Math.abs(p.x)<(k==='drop'?4.05:2.42)*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,sprint:true});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=s.mParts().find(q=>q.n===(k==='rear'?'tail':'head'));
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(t>f.delay && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});
test('Star Mole: step toward the nose or roll through the pinch; moving along the seam is unsafe',()=>{
  for(const size of [.82,1.24])for(const side of [-1,1])for(const mode of ['wait','inward','roll','across']){
    const s=hunt(null,size),{p,m}=s;
    p.z=6*size;s.startMonAtk('stomp');
    for(let i=0;i<340 && m.state==='atk';i++){
      const t=m.t-m.molePlan.wind,inp={};
      if(mode==='inward' && t>-.8 && p.z>3*size)Object.assign(inp,{aimYaw:Math.PI,moveZ:127,sprint:true});
      if(mode==='across' && t>-.76 && Math.abs(p.x)<2.36*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
      if(mode==='roll' && t>.44 && t<.49)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,dodge:true});
      s.step({[p.id]:inp});
    }
    assert.equal(p.hp===1000,mode==='roll' || mode==='inward',mode);
  }
});
test('Star Mole: leftover sub-tick slew cannot shift the centre seam in co-op',()=>{
  const a=hunt('world'),b=hunt('owner');
  a.startMonAtk('furrow');
  b.receiveMonsterEvent(a.events.find(e=>e.type==='monsterState'),120);
  b.m.enr=false;
  for(let i=0;i<39;i++){
    a.m.t=a.m.seam.wind+1+(i+.01)/60;
    b.m.t=b.m.seam.wind+1+(i+.98)/60;
    assert.deepEqual(a.faultLines(),b.faultLines());
  }
});
