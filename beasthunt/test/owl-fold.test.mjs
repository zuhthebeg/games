import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q45'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.owlPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Drift Owl: decides between peck, wing, tail, eaves and rush; will not chase pets',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'stomp'],[0,-3,'stomp'],[0,8,'eaves'],[0,18,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);
    if(k==='stomp'){
      assert.equal(m.owlPlan.rear,z<0);
      m.broke[z===0?'arms':'tail']=true;
      assert.equal(s.snowEaves(),null);
    }
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.last='charge';assert.equal(s.pickAttack(18,0),false);
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
});
test('Drift Owl: a complete blizzard loads the wings for the next close attack only',()=>{
  for(const mode of ['cold','interrupted','broken','loaded','rage']){
    const s=hunt(),{m,p}=s;m.enr=mode==='rage';
    if(!['cold','rage'].includes(mode)){
      s.startMonAtk('eaves');
      if(mode==='interrupted')s.setMon('flinch',.5);
      else {
        m.broke.arms=mode==='broken';
        m.t=5.21;s.updMonAtk(1/60,12,0,0,0);assert.equal(m.state,'chase');
      }
    }
    p.z=3;
    if(mode==='loaded')assert.ok(s.pickAttack(3,0));else s.startMonAtk('stomp');
    assert.equal(m.ak,'stomp');
    assert.equal(m.owlPlan.close,mode==='loaded'||mode==='rage');
    assert.ok(!m.shelved);
    m.enr=false;s.startMonAtk('stomp');assert.ok(!m.owlPlan.close);
  }
});
test('Drift Owl: the two walls close on the centre, one contact per hunter',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  p.z=4;s.startMonAtk('stomp');
  Object.assign(other,{x:0,z:4,hp:1000,maxHp:1000,inv:0});
  p.x=-5.8;
  beat(s,-.01);assert.equal(p.hp,1000);
  beat(s,.01);assert.ok(p.hp<1000);const hp=p.hp;
  Object.assign(p,{x:0,z:4,state:'idle',inv:0});
  beat(s,1.11);assert.equal(other.hp,1000);beat(s,1.14);beat(s,1.29);
  assert.ok(other.hp<1000);assert.equal(p.hp,hp);
  beat(s,1.37);assert.equal(s.snowEaves(),null);
  for(const name of ['owFold','owClap'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});
test('Drift Owl: moving fronts and spent snow match the rotated warning at every size',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const d of [2.35,2.37,3.47,3.49])for(const z of [-.86,-.84,7.74,7.76]){
    const s=hunt(null,size),{m,p}=s;m.yaw=1.91;
    p.x=3*Math.sin(m.yaw+side*.62);p.z=3*Math.cos(m.yaw+side*.62);s.startMonAtk('stomp');
    const {yaw}=s.snowEaves(),x=d*side;
    p.x=(Math.cos(yaw)*x+Math.sin(yaw)*z)*size;p.z=(Math.cos(yaw)*z-Math.sin(yaw)*x)*size;
    beat(s,.62);
    assert.equal(p.hp<1000,d>2.36 && d<3.48 && z>-.85 && z<7.75);
  }
});
test('Drift Owl: breaking a shelf arrests the collapse and leaves the head in play',()=>{
  const s=hunt(),{m,p}=s;
  p.z=3;s.startMonAtk('stomp');beat(s,.15);
  assert.ok(s.snowEaves().close);
  m.broke.arms=true;beat(s,1.25);assert.equal(p.hp,1000);assert.equal(s.snowEaves(),null);
  assert.ok(!s.events.some(e=>e.name==='owClap'));
  s.startMonAtk('stomp');assert.ok(!m.owlPlan.close);
  assert.equal(s.snowEaves().lanes[0][1],2.19);m.broke.head=true;assert.equal(s.snowEaves().lanes[0][1],1.4);
});
test('Drift Owl: the lateral wing and the tail can be cut out of an attack',()=>{
  for(const part of ['tail','arms'])for(const side of [-1,1])for(const cut of [false,true]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,part==='tail'?{x:side,z:-3}:{x:side*3,z:-.5});
    s.startMonAtk('stomp');beat(s,-.1);
    assert.equal(m.owlPlan.wing,part==='arms');m.broke[part]=cut;
    beat(s,.03);assert.equal(p.hp===1000,cut);
    s.setMon('flinch',.6);assert.ok(!m.owlPlan && !s.snowEaves());
  }
});
test('Drift Owl: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.owlPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.owlPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Drift Owl: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.owlPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.owlPlan.travel*10/m.owlPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.owlPlan);
  assert.ok(s.events.some(e=>e.name==='owStone'));
});
test('Drift Owl: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=149 && !compatible({v:148,type:'state',hunt:'q45',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.owlPlan;
    assert.deepEqual(o.m.owlPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      assert.deepEqual(o.snowEaves(),w.snowEaves());
      assert.deepEqual(o.m.zones,w.m.zones);
    }
  }
});
test('Drift Owl: brow, wings and fan stay damageable at their visible positions; no residual roll',async()=>{
  const actor=buildMonsterActor('owl',5.53);await actor.ready;
  try{
    const w=actor.motion,hip=w.model.getObjectByName('Hips');
    for(const k of ['wing','rear','bite','charge','close','slam','topple'])for(const side of [-1,1]){
      const s=hunt(),{m,p}=s;
      Object.assign(p,{x:k==='close'?side:side*2,z:k==='wing'?0:k==='rear'?-3:k==='charge'?17:3});
      if(k==='topple')s.setMon('topple',4.6);
      else {m.enr=k!=='slam';s.startMonAtk(['charge','bite'].includes(k)?k:'stomp')}
      const f=m.owlPlan;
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
test('Drift Owl: reach the marked endpoint even between ticks',()=>{
  for(const size of [.82,1,1.24])for(const d of [6,10,15.5,20.7]){
    const s=hunt(null,size),{m,p}=s;
    p.z=d*size;s.startMonAtk('charge');
    const q=s.snowEaves();
    assert.ok(q.front*q.scale>=p.z);
    while(m.state==='atk' && m.t<6)s.step({});
    assert.ok(p.hp<p.maxHp);
  }
});

test('Drift Owl: a greatsword hunter can escape and punish each recovery',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','drop','close','wing','rear','eaves']){
    const s=new Sim({...questById('q45'),size},{weapon:'gs',w:{gs:15},armor:15},18),{m,p}=s;
    Object.assign(m,{x:0,z:0,yaw:0,enr:k!=='drop',enrT:30,think:0});
    const slam=['drop','close','wing','rear'].includes(k);
    p.z=(k==='charge'?9:k==='rear'?-3:k==='wing'?-.48:k==='eaves'?4.8:3.2)*size;
    p.x=side*(k==='wing'?3.2*size:k==='eaves'?4*size:0);
    s.startMonAtk(slam?'stomp':k);
    const f=m.owlPlan||{wind:1.75*.85,delay:1.4};
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='eaves'){
        if(t>-1.16 && t<.17 && side*p.x<4.1*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
        if(t>.25 && t<1.31 && Math.abs(p.x)>.95*size)Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127,sprint:true});
      }else if(k==='close'){
        if(t>.96 && t<1.02)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,dodge:true});
      }else if(k==='wing'){
        if(t>-.95 && t<.18 && p.z<2.6*size)Object.assign(inp,{aimYaw:0,moveZ:127});
      }else if(t>-1.09 && t<.22 && Math.abs(p.x)<(k==='drop'?4.05:3.11)*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,sprint:true});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(t>f.delay && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});
test('Drift Owl: do not linger in the centre; roll outward or leave before the wings meet',()=>{
  for(const size of [.82,1.24])for(const side of [-1,1])for(const mode of ['wait','half','roll','leave']){
    const s=hunt(null,size),{p,m}=s;
    p.z=4.85*size;s.startMonAtk('stomp');
    for(let i=0;i<340 && m.state==='atk';i++){
      const t=m.t-m.owlPlan.wind,inp={};
      if(mode==='half' && t>-.8 && Math.abs(p.x)<3*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
      if(mode==='roll' && t>.96 && t<1.02)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,dodge:true});
      if(mode==='leave' && t>-1.1 && p.z<8.5*size)Object.assign(inp,{aimYaw:0,moveZ:127,sprint:true});
      s.step({[p.id]:inp});
    }
    assert.equal(p.hp===1000,mode==='roll' || mode==='leave',mode);
  }
});

test('Drift Owl: network windup corrections never move a wall within the same collision tick',()=>{
  const left=hunt('owner'),right=hunt('owner');
  for(const s of [left,right]){s.p.z=3;s.startMonAtk('stomp')}
  for(let tick=0;tick<81;tick++){
    beat(left,(tick+.01)/60);beat(right,(tick+.99)/60);
    assert.deepEqual(left.snowEaves(),right.snowEaves());
    assert.equal(left.p.hp,right.p.hp);
    assert.equal(left.m.fired,right.m.fired);
  }
});

test('Drift Owl: clipped wings need three completed strokes before another point-blank blizzard',()=>{
  const s=hunt(),{m,p}=s;
  m.broke.arms=true;m.enr=false;p.z=3;
  s.startMonAtk('eaves');m.t=5.21;s.updMonAtk(1/60,3,0,0,0);
  assert.equal(m.snowDebt,3);
  s.startMonAtk('bite');s.setMon('flinch',.4);assert.equal(m.snowDebt,3);
  m.last='eaves';
  for(const k of ['bite','stomp','bite','eaves']){
    assert.ok(s.pickAttack(3,0));assert.equal(m.ak,k);
    if(k!=='eaves')beat(s,m.owlPlan.delay+m.owlPlan.rest+.01);
  }
});
