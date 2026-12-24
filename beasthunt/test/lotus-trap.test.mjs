import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q36'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.lotusPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Mire Lotus: the hunter position and remaining organs decide the opening',()=>{
  for(const [x,z,k] of [[1,3,'bite'],[3,0,'bite'],[0,-3,'stomp'],[0,10,'germinate'],[0,18,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);assert.equal(m.lotusPlan.pod,z<0);
    assert.equal(m.lotusPlan.hook,z===0);
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
  }
  const s=hunt(),{m}=s;
  m.broke.arms=true;assert.ok(s.pickAttack(3,1.5));assert.equal(m.ak,'germinate');
  m.broke.tail=true;m.last=null;
  assert.equal(s.pickAttack(3,Math.PI),false);
  assert.ok(s.pickAttack(10,0));assert.equal(m.ak,'charge');
});
test('Mire Lotus: two outside thorns then one delayed mouth, no chained damage',()=>{
  for(const side of [-1,1]){
    const s=hunt(),{m,p}=s;p.z=3.1;s.startMonAtk('stomp');
    const i=side===1?1:2;
    assert.ok(!s.lotusLane(i).active);assert.equal(s.lotusLane(0),null);
    p.x=side*2.6;beat(s,.01);assert.ok(p.hp<1000);
    assert.ok(s.lotusLane(i).active);
    const hp=p.hp;
    beat(s,.2);assert.equal(s.lotusLane(i),null);assert.ok(!s.lotusLane(0).active);
    Object.assign(p,{inv:0,state:'idle',x:0,z:3.1});
    beat(s,1.05);assert.ok(s.lotusLane(0).active);assert.equal(p.hp,hp);
    beat(s,1.23);assert.equal(s.lotusLane(0),null);
    for(const name of ['mlFence','mlMaw'])assert.equal(s.events.filter(e=>e.name===name).length,1);
  }
});
test('Mire Lotus: wait between the thorns, step after the release, or dismantle the trap',()=>{
  for(const size of [.78,1.28])for(const side of [-1,1])for(const mode of ['early','wait','late','roll','arms']){
    const s=hunt(null,size),{m,p}=s;
    p.z=3.1*s.def.scale;
    if(mode==='arms')s.breakPart(mode);
    s.startMonAtk('stomp');
    assert.equal(!!s.lotusLane(1),mode!=='arms');
    for(let tick=0;tick<340 && m.state==='atk';tick++){
      const t=m.t-m.lotusPlan.wind,inp={};
      if(['early','late','arms'].includes(mode) && t>(mode==='late'?.24:-.86) && Math.abs(p.x)<2.8*s.def.scale)
        Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
      if(mode==='roll' && t>.84 && t<.91)
        Object.assign(inp,{dodge:true,aimYaw:side*Math.PI/2,moveZ:127});
      s.step({[p.id]:inp});
    }
    assert.equal(p.hp===p.maxHp,!['early','wait'].includes(mode),[size,side,mode].join(':'));
  }
});
test('Mire Lotus: an interrupted trap is cleared, a lost petal shrinks the mouth',()=>{
  const s=hunt(),{m,p}=s;
  p.z=3;s.startMonAtk('stomp');beat(s,.24);
  const width=s.lotusLane(0).width;s.breakPart('arms');
  assert.equal(m.state,'flinch');assert.ok(!m.lotusPlan && !s.lotusLane(0));
  s.breakPart('head');s.startMonAtk('stomp');
  assert.ok(!s.lotusLane(1) && s.lotusLane(0).width<width);
  p.z=-3;s.startMonAtk('stomp');assert.ok(m.lotusPlan.pod);
  assert.ok(Math.cos(s.lotusLane(0).yaw)<-.9);
  s.breakPart('tail');assert.ok(!m.lotusPlan);
});
test('Mire Lotus: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.lotusPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.lotusPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Mire Lotus: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.lotusPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.lotusPlan.delay*10/m.lotusPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.lotusPlan);
  assert.ok(s.events.some(e=>e.name==='mlRock'));
});
test('Mire Lotus: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=139 && !compatible({v:138,type:'state',hunt:'q36',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','germinate']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.lotusPlan;
    assert.deepEqual(o.m.lotusPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<3;i++)assert.deepEqual(o.lotusLane(i),w.lotusLane(i));
      assert.deepEqual(o.lotusTraps(),w.lotusTraps());
    }
  }
});
test('Mire Lotus: sidestep or roll and a greatsword punish before each recovery ends',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const k of ['bite','charge','stomp','hook','rear','germinate']){
    const s=hunt(null,size),{m,p}=s;
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hook'?0:k==='germinate'?7:3.2)*size;
    if(k==='hook')p.x=side*3*size;
    s.startMonAtk(k==='hook'?'bite':k==='rear'?'stomp':k);
    const f=m.lotusPlan;
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='germinate'){
        if(t>-.22 && t<-.16)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,dodge:true});
      }else if(k==='stomp'){
        if(t>.24 && t<.96 && Math.abs(p.x)<2.6*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(k==='charge'){
        if(t>-.83 && t<.08 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(t>-.83 && t<-.15)Object.assign(inp,{aimYaw:k==='hook'?0:-side*1.57,moveZ:127});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=k==='germinate'?s.mParts().find(q=>q.n==='head'):s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      s.step({[p.id]:inp});
      if(m.state==='atk' && m.hp<m.maxHp)hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});
test('Mire Lotus: both thorns land inside their strips before the jaw drops, pod and hips recover',async()=>{
  const a=buildMonsterActor('lotus',6.14*.92);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n),at=n=>node(n).getWorldPosition(new T.Vector3());
    const s=hunt(),{m,p}=s;
    p.z=3;s.startMonAtk('stomp');
    beat(s,-.38);w.sync(m,0);
    const high=at('Digit0').y;
    beat(s,0);w.sync(m,0);
    assert.ok(at('Digit0').y<high-.15);
    for(const [i,n] of [[1,'BRK_arms_tip0'],[2,'BRK_arms_tip5']]){
      const pt=new T.Box3().setFromObject(node(n),true).getCenter(new T.Vector3()),q=s.lotusLane(i);
      assert.ok(Math.abs(pt.x-q.x)<q.width/2 && pt.z>q.z && pt.z<q.z+q.len);
    }
    const head=at('Maw').y;beat(s,m.lotusPlan.close);w.sync(m,0);
    assert.ok(at('Maw').y<head-1);
    p.z=-3;s.startMonAtk('stomp');beat(s,-.38);w.sync(m,0);const lifted=at('Pod').y;
    beat(s,0);w.sync(m,0);assert.ok(at('Pod').z< -2 && at('Pod').y<lifted-1);
    for(const sign of [-1,1]){
      Object.assign(p,{x:3*sign,z:0});m.yaw=0;s.startMonAtk('bite');
      for(let tick=-24;tick<21;tick++){
        beat(s,tick/60);w.sync(m,0);
        const tip=node(sign>0?'BRK_arms_tip0':'BRK_arms_tip5');
        const pt=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
        const sn=Math.sin(m.yaw),cs=Math.cos(m.yaw);
        assert.ok(s.mParts().some(c=>c.n==='arms' && Math.hypot(c.x-pt.x*cs-pt.z*sn,c.z-pt.z*cs+pt.x*sn)<c.r),sign+':'+tick);
      }
    }
    s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
    m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.5);
    m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
  }finally{a.dispose();}
});
