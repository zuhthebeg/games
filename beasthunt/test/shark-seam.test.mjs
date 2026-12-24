import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q43'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.sharkPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Kiln Hammerhead: decides between jaws, fin, tail, press and rush; will not chase pets',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'stomp'],[0,-3,'stomp'],[0,8,'press'],[0,18,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);
    if(k==='stomp'){
      assert.equal(m.sharkPlan.rear,z<0);
      m.broke[z===0?'arms':'tail']=true;
      assert.equal(s.kilnPress(),null);
    }
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.last='charge';assert.equal(s.pickAttack(18,0),false);
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
});
test('Kiln Hammerhead: a complete press heats the wedge for the next close attack only',()=>{
  for(const mode of ['cold','interrupted','broken','loaded','rage']){
    const s=hunt(),{m,p}=s;m.enr=mode==='rage';
    if(!['cold','rage'].includes(mode)){
      s.startMonAtk('press');
      if(mode==='interrupted')s.setMon('flinch',.5);
      else {
        m.broke.arms=mode==='broken';
        m.t=4.91;s.updMonAtk(1/60,12,0,0,0);assert.equal(m.state,'chase');
      }
    }
    p.z=3;
    if(mode==='loaded')assert.ok(s.pickAttack(3,0));else s.startMonAtk('stomp');
    assert.equal(m.ak,'stomp');
    assert.equal(m.sharkPlan.split,mode==='loaded'||mode==='rage');
    assert.ok(!m.tempered);
    m.enr=false;s.startMonAtk('stomp');assert.ok(!m.sharkPlan.split);
  }
});
test('Kiln Hammerhead: one contact per player even when both pass through the seam',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  p.z=3;s.startMonAtk('stomp');
  Object.assign(other,{x:0,z:3,hp:1000,maxHp:1000,inv:0});
  p.x=2.8;beat(s,.01);assert.ok(p.hp<1000);const hp=p.hp;
  Object.assign(p,{x:0,state:'idle',inv:0});
  beat(s,.2);beat(s,.27);assert.ok(!s.kilnPress().hot && s.kilnPress().seam);
  beat(s,1.05);assert.equal(other.hp,1000);beat(s,1.07);beat(s,1.1);
  assert.ok(other.hp<1000);assert.equal(p.hp,hp);
  beat(s,1.3);assert.equal(s.kilnPress(),null);
  for(const name of ['khDrop','khSeam'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});
test('Kiln Hammerhead: both tip prints are safe on the second beat, even if turned or resized',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const d of [0,1.51,1.53,4.15,4.17])for(const seam of [false,true]){
    const s=hunt(null,size),{m,p}=s;m.yaw=1.91;
    p.x=3*Math.sin(m.yaw+side*.62);p.z=3*Math.cos(m.yaw+side*.62);s.startMonAtk('stomp');
    const {yaw}=s.kilnPress(),u=d*side;
    p.x=(3*Math.sin(yaw)+u*Math.cos(yaw))*size;
    p.z=(3*Math.cos(yaw)-u*Math.sin(yaw))*size;
    beat(s,seam?1.08:.01);
    assert.equal(p.hp<1000,seam?d<1.52:d>1.52 && d<4.16,[size,s.def.scale,side,d,seam,m.sharkPlan.aim].join(":"));
  }
});
test('Kiln Hammerhead: wedge cut vents a pending seam; the smaller blunt stamp remains available',()=>{
  const s=hunt(),{m,p}=s;
  p.z=3;s.startMonAtk('stomp');beat(s,.15);beat(s,.46);
  assert.ok(s.kilnPress().seam);
  m.broke.head=true;beat(s,1.08);assert.equal(p.hp,1000);assert.equal(s.kilnPress(),null);
  assert.ok(!s.events.some(e=>e.name==='khSeam'));
  s.startMonAtk('stomp');assert.ok(!m.sharkPlan.split);
  assert.equal(s.kilnPress().boxes[0].r,1.51);
});
test('Kiln Hammerhead: both lateral fins and the fork can be cut out of an attack',()=>{
  for(const part of ['tail','arms'])for(const side of [-1,1])for(const cut of [false,true]){
    const s=hunt(),{m,p}=s;
    Object.assign(p,part==='tail'?{x:side,z:-3}:{x:side*3,z:-.5});
    s.startMonAtk('stomp');beat(s,-.1);
    assert.equal(m.sharkPlan.fin,part==='arms');m.broke[part]=cut;
    beat(s,.03);assert.equal(p.hp===1000,cut);
    s.setMon('flinch',.6);assert.ok(!m.sharkPlan && !s.kilnPress());
  }
});
test('Kiln Hammerhead: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.sharkPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.sharkPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Kiln Hammerhead: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.sharkPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.sharkPlan.travel*10/m.sharkPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.sharkPlan);
  assert.ok(s.events.some(e=>e.name==='khRock'));
});
test('Kiln Hammerhead: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=146 && !compatible({v:145,type:'state',hunt:'q43',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.sharkPlan;
    assert.deepEqual(o.m.sharkPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      assert.deepEqual(o.kilnPress(),w.kilnPress());
      assert.deepEqual(o.m.zones,w.m.zones);
    }
  }
});
test('Kiln Hammerhead: the target fin rises alone and lands inside its mark; the hip recovers',async()=>{
  const a=buildMonsterActor('shark',4.66);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const tip=k=>new T.Box3().setFromObject(node('BRK_arms_tip'+k),true).getCenter(new T.Vector3());
    for(const sign of [-1,1]){
      const s=hunt(),{m,p}=s;
      p.x=sign*3;p.z=-.5;s.startMonAtk('stomp');
      const fin=sign>0?'R':'L',support=sign>0?'L':'R';
      beat(s,-.4);w.sync(m,0);
      const raised=tip(fin).y,ground=tip(support).y;
      beat(s,0);w.sync(m,0);
      const c=tip(fin),b=s.kilnPress().boxes[0];
      assert.ok(raised-c.y>1.6 && Math.abs(ground-tip(support).y)<.13);
      assert.ok(c.x>b.l && c.x<b.r && c.z>b.a && c.z<b.b);
      s.setMon('topple',4.6);w.sync(m,0);
      const q=node('Hips').quaternion.clone();
      m.t=.52;w.sync(m,0);assert.ok(q.angleTo(node('Hips').quaternion)>.4);
      m.t=m.dur;w.sync(m,0);assert.ok(q.angleTo(node('Hips').quaternion)<.001);
    }
  }finally{a.dispose()}
});
test('Kiln Hammerhead: reach the marked endpoint even between ticks',()=>{
  for(const size of [.82,1,1.24])for(const d of [6,10,15.5,20.7]){
    const s=hunt(null,size),{m,p}=s;
    p.z=d*size;s.startMonAtk('charge');
    const q=s.kilnPress();
    assert.ok(q.boxes[0].b*q.scale>=p.z);
    while(m.state==='atk' && m.t<6)s.step({});
    assert.ok(p.hp<p.maxHp);
  }
});

test('Kiln Hammerhead: a greatsword hunter can escape and punish each recovery',()=>{
  for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','drop','split','fin','rear','press']){
    const s=new Sim({...questById('q43'),size},{weapon:'gs',w:{gs:15},armor:15},18),{m,p}=s;
    Object.assign(m,{x:0,z:0,yaw:0,enr:k!=='drop',enrT:30,think:0});
    const slam=['drop','split','fin','rear'].includes(k);
    p.z=(k==='charge'?9:k==='rear'?-3:k==='fin'?-.48:k==='press'?7.5:3.2)*size;
    p.x=side*(k==='fin'?3.2*size:k==='press'?4.7*size:0);
    s.startMonAtk(slam?'stomp':k);
    const f=m.sharkPlan||{wind:1.4*.85,delay:1.4};
    let hit=false;
    for(let tick=0;tick<360 && m.state==='atk';tick++){
      const t=m.t-f.wind,inp={};
      if(k==='press'){
        if(t>.33 && t<1.31 && Math.abs(p.x)>.95*size)Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127,sprint:true});
      }else if(k==='split'){
        if(t>.27 && t<1.05 && side*p.x<2.58*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
      }else if(k==='fin'){
        if(t>-.95 && t<.18 && p.z<2.1*size)Object.assign(inp,{aimYaw:0,moveZ:127});
      }else if(t>-1.09 && t<.22 && Math.abs(p.x)<(k==='drop'?3.78:2.8)*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127,sprint:true});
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
