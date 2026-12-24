import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {questById} from '../js/data.js';
import {compatible,VERSION} from '../js/net/protocol.js';
import {pillarSpots} from '../js/pillars.js';
import {buildMonsterActor,T} from './monster-weapon-fixture.mjs';

function hunt(role,size=1){
  const net=role?{role,partySize:2,localId:'p1'}:undefined;
  const s=new Sim({...questById('q42'),size},{weapon:'gs',w:{gs:15},armor:15},18,net);
  Object.assign(s.m,{state:'chase',x:0,z:0,yaw:0,enr:true,enrT:30,think:0});
  Object.assign(s.p,{x:0,z:12,hp:1000,maxHp:1000,inv:0});
  return s;
}
function beat(s,t){
  s.m.t=s.m.mandrillPlan.wind+t;
  s.updMonAtk(1/60,1,1,1,1);
}

test('Spore Mandrill: decides between jaws, single hand, fern, drums and rush; will not chase pets',()=>{
  for(const [x,z,k] of [[0,3,'bite'],[3,0,'stomp'],[0,-3,'stomp'],[0,8,'drum'],[0,18,'charge']]){
    const s=hunt(),{m,p}=s;m.enr=false;
    Object.assign(p,{x,z});
    assert.ok(s.pickAttack(Math.hypot(x,z),Math.atan2(x,z)));
    assert.equal(m.ak,k);
    if(k==='stomp'){
      assert.equal(m.mandrillPlan.rear,z<0);
      m.broke[z===0?'arms':'tail']=true;
      assert.equal(s.sporeDrums(),null);
    }
    m.petFocus='pet';assert.equal(s.pickAttack(12,0),false);
    m.last='bite';assert.equal(s.pickAttack(3,0),false);
  }
  const s=hunt(),{m}=s;
  m.last='charge';assert.equal(s.pickAttack(18,0),false);
  m.broke.arms=true;assert.equal(s.pickAttack(3,1.5),false);
  m.broke.tail=true;assert.equal(s.pickAttack(3,Math.PI),false);
});
test('Spore Mandrill: only a completed double drum loads a single reverse ring outside rage',()=>{
  for(const mode of ['dry','interrupted','loaded','rage']){
    const s=hunt(),{m,p}=s;m.enr=mode==='rage';
    if(mode!=='dry' && mode!=='rage'){
      s.startMonAtk('drum');
      if(mode==='interrupted')s.setMon('flinch',.5);
      else {m.t=4.91;s.updMonAtk(1/60,12,0,0,0);assert.equal(m.state,'chase')}
    }
    p.z=3;
    if(mode==='loaded')assert.ok(s.pickAttack(3,0));else s.startMonAtk('stomp');
    assert.equal(m.ak,'stomp');
    assert.equal(m.mandrillPlan.echo,mode==='loaded'||mode==='rage');
    assert.ok(!m.bloom);
    m.enr=false;s.startMonAtk('stomp');assert.ok(!m.mandrillPlan.echo);
  }
});
test('Spore Mandrill: only one hit per hunter and cue per phase, even when both cross the boundary',()=>{
  const s=hunt(),{m,p}=s;
  const other=s.addPlayer('p2',{weapon:'gs',armor:15,w:{gs:15}});
  Object.assign(p,{x:2.78,z:2.06});s.startMonAtk('stomp');
  Object.assign(other,{x:6,z:2.06,hp:1000,maxHp:1000,inv:0});
  beat(s,.01);assert.ok(p.hp<1000);const hp=p.hp;
  Object.assign(p,{x:6,z:2.06,state:'idle',inv:0});
  beat(s,.20);beat(s,.27);assert.ok(!s.sporeDrums().hot && s.sporeDrums().outer);
  beat(s,.95);assert.equal(other.hp,1000);beat(s,.97);beat(s,.99);
  assert.ok(other.hp<1000);assert.equal(p.hp,hp);
  beat(s,1.22);assert.equal(s.sporeDrums(),null);
  for(const name of ['smFist','smBloom'])assert.equal(s.events.filter(e=>e.name===name).length,1);
});
test('Spore Mandrill: tilted punch and return use the same ground mark across sizes',()=>{
  for(const size of [.78,1,1.28])for(const side of [-1,1])for(const d of [0,2.06,2.08,4.45,4.47])for(const outer of [false,true]){
    const s=hunt(null,size),{m,p}=s;m.yaw=1.91;
    p.x=3*Math.sin(m.yaw+side*.62);p.z=3*Math.cos(m.yaw+side*.62);s.startMonAtk('stomp');
    const q=s.sporeDrums().rings[0];
    p.x=q.x+s.def.scale*d;p.z=q.z;
    beat(s,outer?.97:.02);
    const r=s.sporeDrums().rings[0];
    assert.equal(r.x,q.x);assert.equal(r.z,q.z);
    assert.equal(p.hp<1000,outer?d>2.07 && d<4.46:d<2.07);
  }
});
test('Spore Mandrill: breaking the planted bracket removes the return on both peers',()=>{
  const s=hunt('world'),o=hunt('owner'),{m,p}=s;
  p.z=3;s.startMonAtk('stomp');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  beat(s,.4);beat(o,.4);
  assert.deepEqual(s.sporeDrums(),o.sporeDrums());assert.ok(o.sporeDrums().outer);
  s.breakPart('arms');
  o.receiveMonsterEvent(s.drainEvents().find(e=>e.type==='monsterState'),0);
  for(const h of [s,o]){
    assert.equal(h.m.state,'flinch');assert.ok(!h.m.mandrillPlan && !h.sporeDrums());
  }
});
test('Spore Mandrill: half retreat loses, full retreat or stepping back onto the knuckle wins',()=>{
for(const size of [.78,.98,1.1,1.28])for(const weapon of ['gs','bow'])for(const elite of [false,true])for(const side of [-1,1])for(const mode of ['wait','step','escape','return','roll','crest','plain']){
 const s=new Sim({...questById(elite?'q42e':'q42'),size},{weapon,w:{gs:15,bow:15},armor:15},18);
 const p=s.p,m=s.m;Object.assign(m,{x:0,z:0,state:'chase',yaw:0,enr:mode!=='plain',phase:2,enrT:30,think:0});
 Object.assign(p,{x:side*2.78*size,z:2.06*size});
 if(mode==='crest')m.broke.head=true;
 s.startMonAtk('stomp');const f=m.mandrillPlan;
 const c=s.sporeDrums().rings[0];
 for(let tick=0;tick<360 && m.state==='atk';tick++){
  const t=m.t-f.wind,inp={};
  if(mode!=='wait' && t>-1 && t<.25 && side*(p.x-c.x)<(mode==='escape'?4.74:mode==='crest'?3.51:2.49)*size)
   Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
  if(t>.25 && t<1.1 && side*(p.x-c.x)>.16*size && mode==='return')Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127});
  if(t>.72 && t<.78 && mode==='roll')Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127,dodge:true});
  s.step({[p.id]:inp});
 }
 assert.equal(p.hp===p.maxHp,!['wait','step'].includes(mode),[size,weapon,mode].join(':'));
}
});
test('Spore Mandrill: the running head is dangerous, not the whole warning or the spent trail',()=>{
  const s=hunt(),{m,p}=s;s.startMonAtk('charge');
  beat(s,.04);assert.equal(p.hp,1000);
  p.z=2;beat(s,m.mandrillPlan.delay*.7);assert.equal(p.hp,1000);
  p.z=11.7;beat(s,m.mandrillPlan.delay*.97);assert.ok(p.hp<1000);
});
test('Spore Mandrill: arena bounds and pillar interrupts end the dash',()=>{
  const s=hunt(),{m,p}=s;
  m.z=s.R-12;p.z=s.R;s.startMonAtk('charge');beat(s,m.mandrillPlan.delay+.01);
  assert.ok(Math.hypot(m.x,m.z)<=s.R-2+1e-9);
  const a=pillarSpots(s.q)[0];
  Object.assign(m,{x:a.x,z:a.z-10,yaw:0});Object.assign(p,{x:a.x,z:a.z+2});
  s.startMonAtk('charge');beat(s,m.mandrillPlan.delay*10/m.mandrillPlan.run);
  assert.ok(s.pd&1);assert.equal(m.state,'topple');assert.ok(!m.mandrillPlan);
  assert.ok(s.events.some(e=>e.name==='smRock'));
});
test('Spore Mandrill: delayed owner sees the same locked contacts, warning time and endpoint',()=>{
  assert.ok(VERSION>=145 && !compatible({v:144,type:'state',hunt:'q42',seq:0,payload:{}}));
  for(const k of ['bite','stomp','charge']){
    const w=hunt('world'),o=hunt('owner');
    o.p.x=-17;if(k==='stomp')w.p.z=3;w.startMonAtk(k);
    o.receiveMonsterEvent(w.events.find(e=>e.type==='monsterState'),140);
    const f=w.m.mandrillPlan;
    assert.deepEqual(o.m.mandrillPlan,f);assert.ok(o.m.t<=f.wind-.8+1e-9);
    for(let n=-30;n<180;n++){
      const t=n/60;if(t>f.delay+.1)break;
      beat(w,t);beat(o,t);
      for(const name of ['x','z','yaw','fired','flag'])assert.equal(o.m[name],w.m[name]);
      assert.deepEqual(o.mandrillLane(0),w.mandrillLane(0));
      assert.deepEqual(o.sporeDrums(),w.sporeDrums());
      assert.deepEqual(o.m.zones,w.m.zones);
    }
  }
});
test('Spore Mandrill: each arm lifts alone, the fist meets its mark, the hip rolls and recovers',async()=>{
  const a=buildMonsterActor('mandrill',4.44);await a.ready;
  try{
    const w=a.motion,node=n=>w.model.getObjectByName(n);
    const pos=n=>node(n).getWorldPosition(new T.Vector3());
    for(const sign of [-1,1]){
      const s=hunt(),{m,p}=s;
      p.x=sign*2.78;p.z=2.06;s.startMonAtk('stomp');
      const hand=sign>0?'R':'L',support=sign>0?'L':'R';
      beat(s,-.42);w.sync(m,0);
      const raised=pos('Fore'+hand+'Foot').y,ground=pos('Fore'+support+'Foot').y;
      beat(s,0);w.sync(m,0);
      assert.ok(raised-pos('Fore'+hand+'Foot').y>1.8);
      assert.ok(Math.abs(ground-pos('Fore'+support+'Foot').y)<.05);
      const c=new T.Box3().setFromObject(node('BRK_arms_tip'+hand),true).getCenter(new T.Vector3()),r=s.sporeDrums().rings[0];
      assert.ok(Math.hypot(c.x-r.x,c.z-r.z)<.25);
      s.setMon('topple',4.6);w.sync(m,0);
      const q=node('Hips').quaternion.clone();
      m.t=.52;w.sync(m,0);assert.ok(q.angleTo(node('Hips').quaternion)>.81);
      m.t=m.dur;w.sync(m,0);assert.ok(q.angleTo(node('Hips').quaternion)<.001);
    }
  }finally{a.dispose()}
});
test('Spore Mandrill: reach the marked endpoint even between ticks',()=>{
  for(const size of [.82,1,1.24])for(const d of [6,10,15.5,20.7]){
    const s=hunt(null,size),{m,p}=s;
    p.z=d*size;s.startMonAtk('charge');
    const q=s.mandrillLane(0);
    assert.ok(q.len+q.z>=p.z);
    while(m.state==='atk' && m.t<6)s.step({});
    assert.ok(p.hp<p.maxHp);
  }
});

test('Spore Mandrill: a greatsword hunter can escape and punish each recovery',()=>{
for(const size of [.82,1,1.24])for(const side of [-1,1])for(const k of ['bite','charge','fist','echo','rear','drum']){
  const s=new Sim({...questById('q42'),size},{weapon:'gs',w:{gs:15},armor:15},18),{m,p}=s;
  Object.assign(m,{x:0,z:0,yaw:0,enr:k!=='fist',enrT:30,think:0});
  const hand=k==='echo'||k==='fist';
  p.z=(k==='charge'?9:k==='rear'?-3:hand?2.06:k==='drum'?5.3:3.2)*size;
  p.x=side*(hand?2.78*size:k==='drum'?4.7*size:.0001);
  s.startMonAtk(hand||k==='rear'?'stomp':k);
  const f=m.mandrillPlan||{wind:1.4*.85,delay:1.4};
  let hit=false;
  for(let tick=0;tick<360 && m.state==='atk';tick++){
    const t=m.t-f.wind,inp={};
    if(k==='drum'){
      if(t>.33 && t<1.31 && Math.abs(p.x)>1.46*size)Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127,sprint:true});
    }else if(hand){
      if(t>-1 && t<.25 && side*p.x<5.25*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
      if(t>.25 && t<1.1 && side*p.x>2.91*size)Object.assign(inp,{aimYaw:-side*Math.PI/2,moveZ:127});
    }else if(t>-.9 && t<.14 && Math.abs(p.x)<2.75*size)Object.assign(inp,{aimYaw:side*Math.PI/2,moveZ:127});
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
