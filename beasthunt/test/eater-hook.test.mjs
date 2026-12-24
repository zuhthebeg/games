import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q46'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.eaterPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Amber Eater: decides between rake, hook, tail, resin and rush; will not chase pets',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'stomp'],[0,-3,'stomp'],[0,8,'resin'],[0,18,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);
    if(k==='stomp'){
      assert.equal(m.eaterPlan.rear,z<0);
      m.broke[z===0?'arms':'tail']=true;
      assert.equal(s.resinThread(),null);
    }
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.last='charge';assert.equal(s.pickAttack(18,0),false);
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
});
test('Amber Eater: cast flank selects the wound paw; a snapped or interrupted return cannot load it',()=>{
  for(const side of [-1,1])for(const mode of ['cold','interrupted','tail','arms','loaded','rage']){
    const s=hunt(),{m,p}=s;m.enr=mode==='rage';p.x=side;
    if(!['cold','rage'].includes(mode)){
      s.startMonAtk('resin');
      if(mode==='interrupted')s.setMon('flinch',.5);
      else {
        if(mode!=='loaded')m.broke[mode]=true;
        m.t=5.21;s.updMonAtk(1/60,12,0,0,0);assert.equal(m.state,'chase');
      }
    }
    Object.assign(p,{x:-side,z:7});
    if(mode==='loaded')assert.ok(s.pickAttack(7,-side*.14));else s.startMonAtk('stomp');
    assert.equal(m.ak,'stomp');
    assert.equal(m.eaterPlan.sweep,mode==='loaded'||mode==='rage');
    assert.equal(m.eaterPlan.side,mode==='loaded'?side:-side);
    assert.ok(!m.woundSide);
    m.enr=false;s.startMonAtk('stomp');assert.ok(!m.eaterPlan.sweep);
  }
});
test('Amber Eater: one moving strand, no double hits, no damage from spent ground',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  p.z=7;s.startMonAtk('stomp');
  Object.assign(other,{x:0,z:7,hp:1000,maxHp:1000,inv:0});
  const {yaw}=s.resinThread();
  p.x=7*Math.sin(yaw);p.z=7*Math.cos(yaw);
  beat(s,-.01);assert.equal(p.hp,1000);
  beat(s,.01);assert.ok(p.hp<1000);const hp=p.hp;
  Object.assign(p,{x:0,z:7,state:'idle',inv:0});
  beat(s,.34);assert.equal(other.hp,1000);beat(s,34/60);beat(s,1.06);
  assert.ok(other.hp<1000);assert.equal(p.hp,hp);
  beat(s,1.21);assert.equal(s.resinThread(),null);
  for(const name of ['aeUnwind','aeZip'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});
test('Amber Eater: inner opening, edge and tip match the ribbon at any scale and yaw',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const x of [-.75,-.73,.73,.75])for(const z of [4.19,4.21,10.67,10.69]){
    const s=hunt(null,size),{m,p}=s;m.yaw=1.91;
    p.x=7*size*Math.sin(m.yaw+side*.34);p.z=7*size*Math.cos(m.yaw+side*.34);s.startMonAtk('stomp');
    m.t=m.eaterPlan.wind+.46;
    const {yaw}=s.resinThread();
    p.x=(Math.cos(yaw)*x+Math.sin(yaw)*z)*size;p.z=(Math.cos(yaw)*z-Math.sin(yaw)*x)*size;
    beat(s,.46);
    assert.equal(p.hp<1000,Math.abs(x)<.74 && z>4.2 && z<10.68);
  }
});
test('Amber Eater: a broken hook stops the sweep, a broken ridge narrows the charge',()=>{
  const s=hunt(),{m,p}=s;
  p.z=7;s.startMonAtk('stomp');beat(s,.15);
  assert.ok(s.resinThread().sweep);
  m.broke.arms=true;beat(s,.57);assert.equal(p.hp,1000);assert.equal(s.resinThread(),null);
  assert.ok(!s.events.some(e=>e.name==='aeZip'));
  s.startMonAtk('charge');assert.equal(s.resinThread().half,1.49);
  m.broke.head=true;assert.equal(s.resinThread().half,.92);
});
test('Amber Eater: the lateral hook and the tail can be cut out of an attack',()=>{
  for(const part of ['tail','arms'])for(const side of [-1,1])for(const cut of [false,true]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,part==='tail'?{x:side,z:-3}:{x:side*3,z:-.5});
    s.startMonAtk('stomp');beat(s,-.1);
    assert.equal(m.eaterPlan.hook,part==='arms');m.broke[part]=cut;
    beat(s,.03);assert.equal(p.hp===1000,cut);
    s.setMon('flinch',.6);assert.ok(!m.eaterPlan && !s.resinThread());
  }
});
test('Amber Eater: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.eaterPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.eaterPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Amber Eater: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.eaterPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.eaterPlan.travel*10/m.eaterPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.eaterPlan);
  assert.ok(s.events.some(e=>e.name==='aeStone'));
});
test('Amber Eater: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=150 && !compatible({v:149,type:'state',hunt:'q46',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=7;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.eaterPlan;
    assert.deepEqual(o.m.eaterPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      assert.deepEqual(o.resinThread(),w.resinThread());
      assert.deepEqual(o.m.zones,w.m.zones);
    }
  }
});
test('Amber Eater: muzzle, hooks and brush stay damageable at their visible positions; no residual roll',async()=>{
  const actor=buildMonsterActor('eater',4.572);await actor.ready;
  try{
    const w=actor.motion,hip=w.model.getObjectByName('Hips');
    for(const k of ['hook','rear','bite','charge','sweep','slam','topple'])for(const side of [-1,1]){
      const s=hunt(),{m,p}=s;
      Object.assign(p,{x:k==='sweep'?side:side*2,z:k==='hook'?0:k==='rear'?-3:k==='sweep'?7:k==='charge'?17:3});
      if(k==='topple')s.setMon('topple',4.6);
      else {m.enr=k!=='slam';s.startMonAtk(['charge','bite'].includes(k)?k:'stomp')}
      const f=m.eaterPlan;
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
test('Amber Eater: reach the marked endpoint even between ticks',()=>{
  for(const size of [.82,1,1.24])for(const d of [6,10,15.5,20.7]){
    const s=hunt(null,size),{m,p}=s;
    p.z=d*size;s.startMonAtk('charge');
    const q=s.resinThread();
    assert.ok(q.front*q.scale>=p.z);
    while(m.state==='atk' && m.t<6)s.step({});
    assert.ok(p.hp<p.maxHp);
  }
});

test('Amber Eater: a greatsword hunter can escape and punish each recovery',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','drop','sweep','hook','rear','resin']){
    const s=new Sim({...questById('q46'),size},{weapon:'gs',w:{gs:15},armor:15},18),{m,p}=s;
    Object.assign(m,{x:0,z:0,yaw:0,enr:k!=='drop',enrT:30,think:0});
    const slam=['drop','sweep','hook','rear'].includes(k);
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hook'?-.48:k==='resin'?4.8:k==='sweep'?7.4:3.2)*size;
    p.x=side*(k==='hook'?3.2*size:k==='resin'?4*size:0);
    s.startMonAtk(slam?'stomp':k);
    const f=m.eaterPlan||{wind:1.75*.85,delay:1.4};
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='resin'){
        if(t>-1.16 && t<.17 && side*p.x<4.1*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
        if(t>.26 && t<1.31 && side*p.x>-.98*size)Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127,sprint:true});
      }else if(k==='sweep'){
        if(t>-1.15 && p.z>3.18*size)Object.assign(inp,{aimYaw:Math.PI,moveZ:127});
      }else if(k==='hook'){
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
test('Amber Eater: commit inward or roll against the thread, not when the paw first lifts',()=>{
  for(const size of [.82,1.24])for(const side of [-1,1])for(const mode of ['wait','early','roll','inside']){
    const s=hunt(null,size),{p,m}=s;
    p.z=7.45*size;m.woundSide=side;s.startMonAtk('stomp');
    for(let i=0;i<340 && m.state==='atk';i++){
      const t=m.t-m.eaterPlan.wind,inp={};
      if(mode==='inside' && t>-1.18 && p.z>3.8*size)Object.assign(inp,{aimYaw:Math.PI,moveZ:127});
      if(mode==='roll' && t>.43 && t<.48 || mode==='early' && t>-.2 && t<-.15)
        Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,dodge:true});
      s.step({[p.id]:inp});
    }
    assert.equal(p.hp===1000,mode==='roll' || mode==='inside',mode);
  }
});
