import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q37'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.walrusPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}


test('Reef Walrus: read the bearing, avoid consecutive pet pursuits and empty surf',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'bite'],[0,-3,'stomp'],[0,14,'breaker'],[0,21,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);assert.equal(m.walrusPlan.rear,z<0);
    assert.equal(m.walrusPlan.hook,z===0);
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
  }
  const s=hunt(),{m}=s;
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
  m.broke.head=true;assert.ok(s.pickAttack(10,0));assert.equal(m.ak,'charge');
  m.last='stomp';assert.ok(s.pickAttack(4,0));assert.equal(m.ak,'bite');
});
test('Reef Walrus: coral plant and crosswave spend one contact per hunter, no wake damage',()=>{
  for(const side of [-1,1]){
    const s=hunt(),{m,p}=s;
    const ally=s.addPlayer('other',{weapon:'gs',armor:15,w:{gs:15}});
    Object.assign(ally,{x:0,z:3.1,hp:1000,maxHp:1000,inv:0});
    p.z=3.1;p.x=side*.0001;s.startMonAtk('stomp');
    assert.ok(!s.walrusLane(0).active && !s.walrusLane(1).active);
    p.x=side*3;beat(s,.01);assert.ok(p.hp<1000);assert.equal(ally.hp,1000);
    const hp=p.hp;
    beat(s,.25);assert.equal(s.walrusLane(0),null);assert.ok(s.walrusLane(1).active);
    Object.assign(p,{inv:0,state:'idle',x:0,z:3.1});
    let x=Infinity;
    for(let i=16;i<74;i++){
      beat(s,i/60);const q=s.walrusLane(1);
      assert.ok(q.x*side<x);x=q.x*side;
      assert.ok(!s.walrusLane(2)?.active);
    }
    assert.ok(ally.hp<1000);assert.equal(p.hp,hp);
    beat(s,1.25);assert.equal(s.walrusLane(1),null);
    for(const name of ['rwPlant','rwCross'])assert.equal(s.events.filter(e=>e.name===name).length,1);
  }
});
test('Reef Walrus: standing still or stepping into the plant fails; roll against the wave or retreat',()=>{
  for(const size of [.78,1.28])for(const side of [-1,1])for(const mode of ['early','wait','out','roll','arms']){
    const s=hunt(null,size),{m,p}=s;
    p.z=3.1*size;p.x=side*.0001;
    if(mode==='arms')s.breakPart(mode);
    s.startMonAtk('stomp');
    assert.equal(!!s.walrusLane(1),mode!=='arms');
    for(let tick=0;tick<340 && m.state==='atk';tick++){
      const t=m.t-m.walrusPlan.wind,inp={};
      if(['early','out','arms'].includes(mode) && t>-.86 && Math.abs(p.x)<2.8*size)
        Object.assign(inp,{aimYaw:mode==='out'?0:side*Math.PI/2,moveZ:127});
      if(mode==='roll' && t>.38 && t<.45)
        Object.assign(inp,{dodge:true,aimYaw:side*Math.PI/2,moveZ:127});
      s.step({[p.id]:inp});
    }
    assert.equal(p.hp===p.maxHp,!['early','wait'].includes(mode),[size,side,mode].join(':'));
  }
});
test('Reef Walrus: a broken blade clears the surge immediately; no fan after tail loss',()=>{
  const s=hunt(),{m,p}=s;
  p.z=3;s.startMonAtk('stomp');beat(s,.24);
  s.breakPart('arms');
  assert.equal(m.state,'flinch');assert.ok(!m.walrusPlan && !s.walrusLane(1));
  s.startMonAtk('stomp');assert.equal(s.walrusLane(0).cue,'rwBelly');
  p.z=-3;s.startMonAtk('stomp');assert.ok(m.walrusPlan.rear);
  assert.ok(Math.cos(s.walrusLane(0).yaw)<-.9);
  s.breakPart('tail');assert.ok(!m.walrusPlan && !s.pickAttack(3,Math.PI));
});
test('Reef Walrus: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.walrusPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.walrusPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Reef Walrus: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.walrusPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.walrusPlan.delay*10/m.walrusPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.walrusPlan);
  assert.ok(s.events.some(e=>e.name==='rwRock'));
});
test('Reef Walrus: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=140 && !compatible({v:139,type:'state',hunt:'q37',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge','breaker']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.walrusPlan;
    assert.deepEqual(o.m.walrusPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      for(let i=0;i<3;i++)assert.deepEqual(o.walrusLane(i),w.walrusLane(i));
      assert.deepEqual(o.breakerFront(),w.breakerFront());
    }
  }
});
test('Reef Walrus: sidestep or roll and a greatsword punish before each recovery ends',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const k of ['bite','charge','stomp','hook','rear','breaker']){
    const s=hunt(null,size),{m,p}=s;
    p.z=(k==='charge'?9:k==='rear'?-3:k==='hook'?0:k==='breaker'?7:3.2)*size;
    p.x=side*(k==='hook'?3*size:.0001);
    s.startMonAtk(k==='hook'?'bite':k==='rear'?'stomp':k);
    const f=m.walrusPlan;
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='breaker'){
        if(t>.085 && t<.15)Object.assign(inp,{aimYaw:Math.PI,moveZ:127,dodge:true});
      }else if(k==='stomp'){
        if(t>.38 && t<.45)Object.assign(inp,{aimYaw:side*1.57,moveZ:127,dodge:true});
      }else if(k==='charge'){
        if(t>-.83 && t<.08 && Math.abs(p.x)<3.1*size)Object.assign(inp,{aimYaw:-side*1.57,moveZ:127});
      }else if(t>-.83 && t<-.15)Object.assign(inp,{aimYaw:k==='hook'?0:-side*1.57,moveZ:127});
      if(t>f.delay){
        const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
        const target=k==='breaker'?s.mParts().find(q=>q.n==='head'):s.mParts().filter(q=>['arms','head','tail'].includes(q.n)).sort((a,b)=>d(a)-d(b))[0];
        Object.assign(inp,{aimYaw:Math.atan2(target.x-p.x,target.z-p.z),moveZ:d(target)>1.85?127:0,light:d(target)<2.75});
      }
      const before=m.hp;
      s.step({[p.id]:inp});
      // A rising counter can interrupt recovery on the exact frame it connects.
      if((m.state==='atk' && m.hp<m.maxHp) ||
         (m.state==='flinch' && p.cur?.rise && m.bashCD>s.clock && m.hp<before))hit=true;
    }
    assert.ok(hit && p.hp===p.maxHp,[k,size,side,p.hp,m.hp].join(':'));
  }
});

test('Reef Walrus: coral lift matches the plant side; fan falls and hips recover',async()=>{
  const a=buildMonsterActor('walrus',5.26);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const center=n=>new T.Box3().setFromObject(node(n),true).getCenter(new T.Vector3());
    for(const sign of [-1,1]){
      const s=hunt(),{m,p}=s;
      p.x=sign*.0001;p.z=3;s.startMonAtk('stomp');
      const tip='BRK_arms_tip'+(sign>0?'R':'L');
      beat(s,-.39);w.sync(m,0);
      const high=center(tip).y;
      beat(s,.01);w.sync(m,0);
      const pt=center(tip),q=s.walrusLane(0);
      assert.ok(pt.y<high-1 && Math.abs(pt.x-q.x)<q.width/2 && pt.z>q.z && pt.z<q.z+q.len);
      p.z=-3;s.startMonAtk('stomp');beat(s,-.39);w.sync(m,0);
      const lifted=center('BRK_tail_tipL').y;
      beat(s,0);w.sync(m,0);assert.ok(center('BRK_tail_tipL').y<lifted-1);
      Object.assign(p,{x:3*sign,z:0});m.yaw=0;s.startMonAtk('bite');
      for(let tick=-24;tick<21;tick++){
        beat(s,tick/60);w.sync(m,0);
        const pt=center(tip),sn=Math.sin(m.yaw),cs=Math.cos(m.yaw);
        assert.ok(s.mParts().some(c=>c.n==='arms' && Math.hypot(c.x-pt.x*cs-pt.z*sn,c.z-pt.z*cs+pt.x*sn)<c.r),sign+':'+tick);
      }
      s.setMon('topple',4.6);w.sync(m,0);const hip=node('Hips').quaternion.clone();
      m.t=.52;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)>.5);
      m.t=4.6;w.sync(m,0);assert.ok(hip.angleTo(node('Hips').quaternion)<.001);
    }
  }finally{a.dispose();}
});
