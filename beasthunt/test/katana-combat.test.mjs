import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim,neutralInput} from '../js/sim.js';
import {WTYPES,QUESTS,moveIdOf} from '../js/data.js';
import {HostSession} from '../js/net/host.js';
const save=(weapon,tier=1)=>({weapon,w:{gs:tier,db:tier,bow:tier,hm:tier,ln:tier,kt:tier},armor:1});
function solo(w){const s=new Sim(QUESTS[0],save(w),123);s.m.think=1000;return s;}
function step(s,input={}){s.stop=s.slow=0;s.step({[s.p.id]:{...neutralInput(),...input}});return s.drainEvents();}
import {GuestSession} from '../js/net/guest.js';
function pair(w,tier=1){
 const incoming=[],outgoing=[],results=[];
 const h=new HostSession({quest:QUESTS[0],roster:{a:{save:save(w,tier)},b:{save:save('gs')}},hunt:'pair',host:'b',seed:123,transport:{sendState:p=>outgoing.push(p),sendEvent:p=>outgoing.push(p)}});
 const g=new GuestSession({quest:QUESTS[0],save:save(w,tier),hunt:'pair',host:'b',uid:'a',seed:123,transport:{sendState:p=>incoming.push(p),sendEvent:p=>incoming.push(p)}});
 h.initial();for(const p of outgoing.splice(0))g.receive('b',p,0);
 for(const s of [h.sim,g.sim]){s.m.state='flinch';s.m.dur=10000;s.m.think=10000;}
 let now=0;
 return {h,g,results,tick(input={}){h.tick();now+=1000/60;for(const p of outgoing.splice(0))g.receive('b',p,now);g.tick({...neutralInput(),...input},now);for(const p of incoming.splice(0))results.push({p,ok:h.receive('a',p,now)});return results;}};
}
const B={heavy:true,heavyHeld:true};
function wait(s,n,input={}){for(let i=0;i<n;i++)step(s,input);}
function strike(s,dir=1,chip=false){
 const p=s.p;return s.hurt(25,p.x+dir*Math.sin(p.yaw),p.z+dir*Math.cos(p.yaw),false,chip);
}
const neutral={dodge:true};
function near(s){
 Object.assign(s.p,{x:0,z:s.m.z-4,yaw:0,lock:true});
 Object.assign(s.m,{state:'flinch',dur:1000,think:1000});
}
test('katana: neutral evade automatically crosses, plants, turns then deals one cut',()=>{
 const s=solo('kt');near(s);step(s,neutral);wait(s,8);
 assert.equal(s.p.state,'guard');const hp=s.p.hp;
 assert.equal(strike(s),false);assert.equal(s.p.hp,hp);assert.ok(s.p.counter);
 assert.equal(moveIdOf(s.p),'riposte');assert.equal(s.p.just,undefined);
 const contacts=[];
 for(let i=0;i<70;i++){
  for(const e of step(s))if(e.type==='hit')contacts.push({t:s.p.t,z:s.p.z,yaw:s.p.yaw});
  if(i===15){assert.ok(s.p.z>s.m.z);assert.equal(contacts.length,0);}
 }
 assert.equal(contacts.length,1);
 const c=contacts[0];assert.ok(c.t>=WTYPES.kt.riposte.h0 && c.z>s.m.z && Math.cos(c.yaw)<-.8);
 assert.equal(s.p.state,'idle');
});
test('katana whiff, too early, late, rear and chip never earn a counter',()=>{
 for(const [t,d,c] of [[0,1],[18,1],[9,-1],[9,1,'poison']]){
  const s=solo('kt');step(s,neutral);wait(s,t);const hp=s.p.hp;strike(s,d,c);assert.ok(s.p.hp<hp);assert.ok(!s.p.counter);
 }
 const s=solo('kt');step(s,neutral);wait(s,28,{moveX:127});assert.equal(s.p.state,'guard');wait(s,18);assert.equal(s.p.state,'idle');
});
test('katana: direction + dodge rolls, not guard or manual counter',()=>{
 const s=solo('kt');step(s,{...neutral,moveX:127});assert.equal(s.p.state,'roll');
 strike(s);step(s,{light:true});assert.equal(s.p.state,'roll');assert.ok(!s.p.just && !s.p.counter);
});
for(const n of [0,1,2,3])for(const hold of [true,false])test('katana '+n+' A then '+(hold?'hold':'tap'),()=>{
 const s=solo('kt');
 for(let i=0;i<n;i++){step(s,{light:true});for(let j=0;j<60&&s.p.combo!==i;j++)step(s);assert.equal(s.p.combo,i);}
 step(s,B);
 if(!hold && n){
  step(s,{heavyHoldMs:60});for(let j=0;j<60&&s.p.combo!==n+2;j++)step(s);
  assert.equal(s.p.combo,n+2);return;
 }
 if(hold){
  wait(s,48,{heavyHeld:true});assert.equal(s.p.state,'charge');
  const {x,z}=s.p;wait(s,75,{heavyHeld:true,moveX:127});assert.equal(s.p.x,x);assert.equal(s.p.z,z);
 }
 step(s);assert.ok(s.p.cur.draw);assert.equal(moveIdOf(s.p),'heavy');
 assert.ok(hold?s.p.mv>3:s.p.mv<1);
 let hits=0;s.meleeHit=()=>{hits++;return true;};wait(s,80);assert.equal(hits,1);
});
test('hammer solo and B after quick finisher pay full windup, no B loop',()=>{
 for(const linked of [false,true]){
  const s=solo('hm');
  if(linked){step(s,{light:true});step(s,B);wait(s,30);assert.equal(s.p.combo,3);step(s,B);wait(s,35);}
  else {step(s,B);step(s);}
  assert.deepEqual(s.p.cur,WTYPES.hm.heavy);assert.ok(s.p.cur.h0>=.6);assert.ok(s.p.mv<1.02);
 }
});
test('dual tap, full, low stamina and dodge cancel',()=>{
 for(const [held,st,expected] of [[0,100,5],[50,100,8],[50,25,5]]){
  const s=solo('db');s.p.st=st;step(s,B);wait(s,held,{heavyHeld:true});step(s);
  assert.equal(s.p.cur.multi,expected);assert.equal(s.p.st,st-(expected===8?32:22));
 }
 const s=solo('db');step(s,B);wait(s,30,{heavyHeld:true});step(s,{dodge:true});assert.equal(s.p.state,'roll');
});
for(const mode of ['kt','db','riposte'])test(mode+' native guest to host verifies special contacts and damage',()=>{
 const w=mode==='riposte'?'kt':mode;
 const f=pair(w);
 for(const s of [f.g.sim,f.h.sim]){s.p.x=0;s.p.z=7;s.p.yaw=0;s.p.lock=true;}
 const hp=f.h.sim.m.hp;
 if(mode==='riposte'){
  f.tick(neutral);for(let i=0;i<8;i++)f.tick();
  const sim=f.g.sim,real=sim.step.bind(sim);
  sim.step=input=>{real(input);strike(sim);sim.step=real;};f.tick();
 }else{
  f.tick(B);for(let i=0;i<(w==='db'?58:78);i++)f.tick({heavyHeld:true});f.tick();
 }
 for(let i=0;i<130;i++)f.tick();
 const hits=f.results.filter(x=>x.p.type==='hit');
 const details=JSON.stringify([f.results.filter(x=>x.p.type==='hunterAction'||x.p.type==='hit').map(x=>[x.p.payload.moveId,x.p.payload.hostTick,x.ok]),f.h.claims?.reasons]);
 assert.equal(hits.length,w==='kt'?1:8,details);assert.ok(hits.every(x=>x.ok),details);assert.ok(f.h.sim.m.hp<hp);
});
test('hammer first contact is frame 38 or later from release; no premature damage',()=>{
 const s=solo('hm');let hitAt=0;
 s.meleeHit=()=>{hitAt=s.p.t;return true;};
 step(s,B);step(s);wait(s,37);assert.equal(hitAt,0);step(s);
 assert.ok(hitAt>=.62&&hitAt<.64);
});
