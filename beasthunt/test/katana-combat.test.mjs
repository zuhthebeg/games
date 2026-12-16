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
test('katana frontal parry earns one A riposte then steps sideways',()=>{
 const s=solo('kt');step(s,B);wait(s,8);
 assert.equal(s.p.state,'guard');const hp=s.p.hp;
 assert.equal(strike(s),false);assert.equal(s.p.hp,hp);assert.ok(s.p.just>0);
 step(s,{light:true});assert.ok(s.p.counter);assert.equal(moveIdOf(s.p),'heavy');
 assert.equal(s.p.just,undefined);wait(s,23);const x=s.p.x,z=s.p.z;wait(s,14);
 assert.ok(Math.hypot(s.p.x-x,s.p.z-z)>1.4);
});
test('katana whiff, too early, late, rear and chip never earn a counter',()=>{
 for(const [t,d,c] of [[0,1],[18,1],[9,-1],[9,1,'poison']]){
  const s=solo('kt');step(s,B);wait(s,t);const hp=s.p.hp;strike(s,d,c);assert.ok(s.p.hp<hp);assert.ok(!s.p.just);
 }
 const s=solo('kt');step(s,B);wait(s,28,{heavyHeld:true});assert.equal(s.p.state,'guard');wait(s,18);assert.equal(s.p.state,'idle');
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
for(const w of ['kt','db'])test(w+' native guest to host verifies special contacts and damage',()=>{
 const f=pair(w);
 for(const s of [f.g.sim,f.h.sim]){s.p.x=0;s.p.z=7;s.p.yaw=0;s.p.lock=true;}
 const hp=f.h.sim.m.hp;
 f.tick(B);for(let i=0;i<(w==='db'?58:9);i++)f.tick({heavyHeld:true});
 if(w==='kt'){strike(f.g.sim);f.tick();f.tick({light:true});}else f.tick();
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
