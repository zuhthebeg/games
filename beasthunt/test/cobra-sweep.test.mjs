import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q44'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.cobraPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Sun Cobra: decides between jaws, hood, tail, sundial and rush; will not chase pets',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'stomp'],[0,-3,'stomp'],[0,8,'sundial'],[0,18,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);
    if(k==='stomp'){
      assert.equal(m.cobraPlan.rear,z<0);
      m.broke[z===0?'arms':'tail']=true;
      assert.equal(s.sunDial(),null);
    }
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.last='charge';assert.equal(s.pickAttack(18,0),false);
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
});
test('Sun Cobra: a complete sundial charges the hood for the next close attack only',()=>{
  for(const mode of ['cold','interrupted','broken','loaded','rage']){
    const s=hunt(),{m,p}=s;m.enr=mode==='rage';
    if(!['cold','rage'].includes(mode)){
      s.startMonAtk('sundial');
      if(mode==='interrupted')s.setMon('flinch',.5);
      else {
        m.broke.arms=mode==='broken';
        m.t=5.21;s.updMonAtk(1/60,12,0,0,0);assert.equal(m.state,'chase');
      }
    }
    p.z=3;
    if(mode==='loaded')assert.ok(s.pickAttack(3,0));else s.startMonAtk('stomp');
    assert.equal(m.ak,'stomp');
    assert.equal(m.cobraPlan.sweep,mode==='loaded'||mode==='rage');
    assert.ok(!m.gilded);
    m.enr=false;s.startMonAtk('stomp');assert.ok(!m.cobraPlan.sweep);
  }
});
test('Sun Cobra: ray crosses both hunters in order but cannot double hit',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  p.z=4;s.startMonAtk('stomp');
  Object.assign(other,{x:0,z:4,hp:1000,maxHp:1000,inv:0});
  p.x=4*Math.sin(1.18);p.z=4*Math.cos(1.18);
  beat(s,-.01);assert.equal(p.hp,1000);
  beat(s,.01);assert.ok(p.hp<1000);const hp=p.hp;
  Object.assign(p,{x:0,z:4,state:'idle',inv:0});
  beat(s,.5);assert.equal(other.hp,1000);beat(s,.72);beat(s,.98);
  assert.ok(other.hp<1000);assert.equal(p.hp,hp);
  beat(s,1.46);assert.equal(s.sunDial(),null);
  for(const name of ['scRise','scZenith','scFade'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});
test('Sun Cobra: inner shade, outer reach, and both edges follow the ray at every size',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const d of [2.85,2.87,8.79,8.81])for(const offset of [-.2,-.18,.18,.2]){
    const s=hunt(null,size),{m,p}=s;m.yaw=1.91;
    p.x=3*Math.sin(m.yaw+side*.62);p.z=3*Math.cos(m.yaw+side*.62);s.startMonAtk('stomp');
    const {yaw}=s.sunDial(),angle=yaw+side*.59+offset;
    p.x=d*Math.sin(angle)*size;p.z=d*Math.cos(angle)*size;
    beat(s,.36);
    assert.equal(p.hp<1000,d>2.86 && d<8.8 && Math.abs(offset)<.19);
  }
});
test('Sun Cobra: breaking the hood kills a live beam, the crown still works',()=>{
  const s=hunt(),{m,p}=s;
  p.z=3;s.startMonAtk('stomp');beat(s,.15);
  assert.ok(s.sunDial().sweep);
  m.broke.arms=true;beat(s,.72);assert.equal(p.hp,1000);assert.equal(s.sunDial(),null);
  assert.ok(!s.events.some(e=>e.name==='scZenith'));
  s.startMonAtk('stomp');assert.ok(!m.cobraPlan.sweep);
  assert.equal(s.sunDial().half,.81);m.broke.head=true;assert.equal(s.sunDial().half,.45);
});
test('Sun Cobra: the lateral hood and the rattle can be cut out of an attack',()=>{
  for(const part of ['tail','arms'])for(const side of [-1,1])for(const cut of [false,true]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,part==='tail'?{x:side,z:-3}:{x:side*3,z:-.5});
    s.startMonAtk('stomp');beat(s,-.1);
    assert.equal(m.cobraPlan.hood,part==='arms');m.broke[part]=cut;
    beat(s,.03);assert.equal(p.hp===1000,cut);
    s.setMon('flinch',.6);assert.ok(!m.cobraPlan && !s.sunDial());
  }
});
test('Sun Cobra: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.cobraPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.cobraPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Sun Cobra: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.cobraPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.cobraPlan.travel*10/m.cobraPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.cobraPlan);
  assert.ok(s.events.some(e=>e.name==='scStone'));
});
test('Sun Cobra: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=147 && !compatible({v:146,type:'state',hunt:'q44',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.cobraPlan;
    assert.deepEqual(o.m.cobraPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      assert.deepEqual(o.sunDial(),w.sunDial());
      assert.deepEqual(o.m.zones,w.m.zones);
    }
  }
});
test('Sun Cobra: crown, pleats and rattle stay damageable at their visible positions; no residual roll',async()=>{
  const actor=buildMonsterActor('cobra',5.53);await actor.ready;
  try{
    const w=actor.motion,hip=w.model.getObjectByName('Hips');
    for(const k of ['hood','rear','bite','charge','sweep','slam','topple'])for(const side of [-1,1]){
      const s=hunt(),{m,p}=s;
      Object.assign(p,{x:k==='sweep'?side:side*2,z:k==='hood'?0:k==='rear'?-3:k==='charge'?17:3});
      if(k==='topple')s.setMon('topple',4.6);
      else {m.enr=k!=='slam';s.startMonAtk(['charge','bite'].includes(k)?k:'stomp')}
      const f=m.cobraPlan;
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
test('Sun Cobra: reach the marked endpoint even between ticks',()=>{
  for(const size of [.82,1,1.24])for(const d of [6,10,15.5,20.7]){
    const s=hunt(null,size),{m,p}=s;
    p.z=d*size;s.startMonAtk('charge');
    const q=s.sunDial();
    assert.ok(q.radius*q.scale>=p.z);
    while(m.state==='atk' && m.t<6)s.step({});
    assert.ok(p.hp<p.maxHp);
  }
});

test('Sun Cobra: a greatsword hunter can escape and punish each recovery',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','drop','sweep','hood','rear','sundial']){
    const s=new Sim({...questById('q44'),size},{weapon:'gs',w:{gs:15},armor:15},18),{m,p}=s;
    Object.assign(m,{x:0,z:0,yaw:0,enr:k!=='drop',enrT:30,think:0});
    const slam=['drop','sweep','hood','rear'].includes(k);
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hood'?-.48:k==='sundial'?4.8:3.2)*size;
    p.x=side*(k==='hood'?3.2*size:k==='sundial'?5.9*size:0);
    s.startMonAtk(slam?'stomp':k);
    const f=m.cobraPlan||{wind:1.4*.85,delay:1.8};
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='sundial'){
        if(t>-1.16 && t<.17 && side*p.x<6.2*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
        if(t>.22 && t<1.31 && Math.abs(p.x)>.95*size)Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127,sprint:true});
      }else if(k==='sweep'){
        if(t>-.9 && p.z>2.4*size)Object.assign(inp,{aimYaw:Math.PI,moveZ:127});
      }else if(k==='hood'){
        if(t>-.95 && t<.18 && p.z<2.6*size)Object.assign(inp,{aimYaw:0,moveZ:127});
      }else if(t>-1.09 && t<.22 && Math.abs(p.x)<(k==='drop'?4.05:3.11)*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,sprint:true});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(m.state==='atk' && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});

test('Sun Cobra: crossing the inner rim or rolling against the light beats stopping short',()=>{
  for(const size of [.82,1.24])for(const side of [-1,1])for(const mode of ['stand','short','shade','roll','out']){
    const s=hunt(null,size),{m,p}=s;
    Object.assign(p,{x:side*.5*size,z:4.85*size});
    s.startMonAtk('stomp');
    const f=m.cobraPlan;
    for(let tick=0;tick<350 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if((mode==='shade'||mode==='short') && t>-.72 && Math.hypot(p.x,p.z)>(mode==='short'?3.55:2.48)*size)
        Object.assign(inp,{aimYaw:f.aim+Math.PI,moveZ:127});
      if(mode==='out' && t>-1.1 && p.z<9.32*size)
        Object.assign(inp,{aimYaw:f.aim,moveZ:127,sprint:true});
      if(mode==='roll' && t>.5 && t<.55)
        Object.assign(inp,{aimYaw:f.aim+side*Math.PI/2,moveZ:127,dodge:true});
      s.step({[p.id]:inp});
    }
    assert.equal(p.hp===p.maxHp,!['stand','short'].includes(mode),mode);
  }
});
