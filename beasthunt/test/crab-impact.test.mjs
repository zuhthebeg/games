import test from 'node:test';import assert from 'node:assert/strict';import {clawSpread,crabImpact,recoilView} from '../js/crab.js';
import {Sim} from '../js/sim.js'; import {questById,WTYPES} from '../js/data.js';
function hunt(weapon='ln',tier=5,net,size=1){
 const s=new Sim({...questById('q16'),size},{weapon,w:{[weapon]:tier},armor:8},18,net)
 Object.assign(s.m,{x:0,z:0,yaw:0,state:'chase',think:0});s.lock=false;
 return s;
}
function land(s,x=4,z=4,idx=0,f=.75){
 const p=s.p,W=WTYPES[p.weapon],a=idx===-2?W.bat:idx===-1?W.heavy:W.light[idx];
 Object.assign(p,{x,z,yaw:Math.atan2(1.79-x,3.825-z)});
 s.startAtk(a,f,idx,p.yaw,false);p.t=a.h0;
 const hp=s.m.hp; if(s.meleeHit(a))p.hits++;
 return hp-s.m.hp;
}
test('q16: glancing thrust interrupts chain, neutral dodge raises shield immediately',()=>{
 const a=hunt(), b=hunt();
 const hard=land(a), seam=land(b,1.75,6);
 assert.ok(hard>0 && seam>2*hard);
 assert.equal(a.p.shellAt,.16); assert.equal(b.p.shellAt,undefined);
 a.p.t=.35;assert.equal(a.canLink(),false);assert.ok(recoilView(a.p).t<.05);
 a.p.buffer.roll=.2;a.updPlayer(1/60);assert.equal(a.p.state,'guard');
 land(a,1.75,6);assert.equal(a.p.shellAt,undefined);
});
test('q16: angle, tier and break override GS rebound; charged bite only on an intact claw',()=>{
 const s=hunt('gs');land(s);assert.ok(s.p.shellAt>0);
 const low=hunt('gs'),hi=hunt('gs',15);land(low,1.75,6);land(hi,1.75,6);
 assert.ok(low.p.shellAt>0 && hi.p.shellAt==null);
 const t=hunt('gs');land(t,4,4,-1);assert.equal(t.p.bite,.31);assert.equal(t.p.shellAt,undefined);
 const b=hunt('gs');b.m.brk.arms=1099;land(b,4,4,-1);
 assert.ok(b.m.broke.arms && !b.p.shellAt && !b.p.bite);
});
test('q16: braced guard takes fracture but no displacement, scale resists displacement',()=>{
 const speed=s=>Math.hypot(s.m.kb.x,s.m.kb.z);
 const small=hunt('hm',5,null,.9),big=hunt('hm',5,null,1.1);
 for(const s of [small,big]) {land(s,4,4,-2);assert.equal(s.m.pry,2.1)}
 assert.ok(speed(small)>speed(big));
 const s=hunt('hm');s.startMonAtk('shell');s.m.guard=1;
 const d=land(s,1.78,6,-2);
 assert.ok(d>0 && s.m.brk.arms>d*2 && !s.m.kb && s.m.pry>0);
 const edge=hunt('hm');land(edge,4,4,-2,.22);assert.ok(!edge.m.pry && speed(edge)<speed(big));
});
test('q16: shared world opens a timed seam and owner predicts same damage class',()=>{
 const s=hunt('hm',5,{role:'world',partySize:2,localId:'p1'});
 Object.assign(s.p,{combo:-2,frac:.8,x:1.8,z:6,yaw:Math.PI});
 s.hitMonster('arms',100,1.8,4,4,'bat');
 const arm=()=>s.hitParts().find(p=>p.n==='arms');
 const a=arm();assert.equal(s.m.pry,2.1);
 for(let i=0;i<10;i++)s.updMon(1/60);
 assert.equal(clawSpread(s.m),1);assert.ok(Math.abs(arm().x-s.m.x)>Math.abs(a.x)+1);
 const v=hunt('ln',5,{role:'owner',localId:'p1'});v.m.pry=s.m.pry;
 assert.equal(crabImpact(v.m,v.p,'arms','light:0').kind,'pierce');
 const hp=s.m.hp;Object.assign(s.p,{weapon:'ln',combo:0,x:4,z:4});
 s.hitMonster('arms',100,4,4,.52,'light:0');assert.ok(hp-s.m.hp>=124);
 s.m.pry=.01;s.updMon(1/60);assert.equal(clawSpread(s.m),0);
});
import {encodeMonster,decodeMonster,compatible} from '../js/net/protocol.js';
test('q16: a replicated deadline never replenishes pry, break overrides; reject pre-pry wire',()=>{
 const s=hunt('hm');land(s,4,4,-2);
 const wire=()=>decodeMonster(JSON.parse(JSON.stringify(encodeMonster(s,0,'demo')))).claw;
 const until=wire();assert.equal(until,126);
 for(let i=0;i<25;i++){s.tick++;s.updMon(1/60);assert.equal(wire(),until);}
 delete s.m.pry;assert.equal(wire(),0);s.m.broke.arms=true;assert.equal(wire(),-1);
 assert.equal(compatible({v:159}),false);
});
test('q16: full bat still topples; other melee weapons do not bounce',()=>{
 const s=hunt('hm');land(s,4,4,-2,1);assert.equal(s.m.state,'topple');assert.equal(clawSpread(s.m),0);
 for(const weapon of ['db','kt']){const u=hunt(weapon);assert.ok(land(u)>0);assert.equal(u.p.shellAt,undefined);}
});
import {HitClaims} from '../js/net/claims.js';
test('q16: the host checks the contacted side, not the first claw in array order',()=>{
 for(const side of [-1,1]) {
  const s=hunt('hm'),v=new HitClaims();Object.assign(s.p,{x:side*1.79,z:6,yaw:Math.PI,frac:.8});
  v.record(s);
  const hit=v.check('p1',{hostTick:0,raw:5,moveId:'light:0',part:'arms'},s.p,s);
  assert.equal(hit.ok,true,hit.reason);assert.equal(Math.sign(hit.x),side);
  assert.equal(crabImpact(s.m,s.p,'arms','bat',hit.x,hit.z).kind,'pry');
 }
});
test('q16: a new tell takes back the arms; lance shells are not thrusts',()=>{
 const s=hunt('ln');
 for(const id of ['light:3','light:4','light:5','counter','heavy'])assert.equal(crabImpact(s.m,s.p,'arms',id),null);
 s.startMonAtk('shell');s.m.pry=1.5;s.m.t=s.m.crabPlan.wind-.15;
 assert.equal(clawSpread(s.m),0);s.updMon(1/60);assert.equal(s.m.pry,undefined);
});
test('deflection moves real hunter away; immediate lance guard cancels remaining travel',()=>{
 for(const w of ['gs','ln']){
  const s=hunt(w,15),p=s.p;land(s);const x=p.x,z=p.z;
  assert.ok(p.shellKick>0);
  for(let i=0;i<10;i++)s.updPlayer(1/60);
  const dist=Math.hypot(p.x-x,p.z-z);assert.ok(dist>.46&&dist<.9);
  assert.equal(p.hp,p.maxHp);
  if(w==='ln'){p.buffer.roll=4;const stop=p.x;s.updPlayer(1/60);assert.equal(p.state,'guard');assert.equal(p.x,stop);}
 }
});
