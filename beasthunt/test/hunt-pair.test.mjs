import test from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {PAIR,pairOpen,questById,elemMult,ATK,PLUS_MAX} from '../js/data.js';

function attack(id,weapon='gs',height=1){
 const sim=new Sim(questById(id),{weapon,w:{[weapon]:1},armor:1});
 const m=sim.m;
 sim.startMonAtk(id==='q19'?'roll':'skydive');
 Object.assign(m,{flag:1,y:height,hp:m.maxHp});
 if(id==='q19')Object.assign(m,{leg:1,ryaw:1,aims:[1,2]});
 else m.air=1;
 Object.assign(sim.p,{x:m.x,z:m.z-2,yaw:0});
 return sim;
}
test('low dive is reachable, full altitude is not; no second impact',()=>{
 const s=attack('q14'),a={sw:'v',reach:6,arc:4,mv:1};
 assert.ok(s.meleeHit(a));assert.equal(s.m.state,'topple');assert.equal(s.m.y,0);assert.ok(!s.m.air);
 const high=attack('q14','gs',8);
 assert.equal(high.meleeHit(a),false);assert.equal(high.m.state,'atk');
});
test('rolling counter cleans steering; an arrow gets neither special counter',()=>{
 for(const id of ['q14','q19']){
  const bow=attack(id,'bow');bow.hitMonster('body',1,0,0,1);assert.equal(bow.m.state,'atk');
  const s=attack(id);s.hitMonster('body',1,0,0,1);assert.equal(s.m.state,'topple');
  assert.equal(s.m.leg,undefined);assert.equal(s.m.aims,undefined);
  s.m.t=.5;s.hitMonster('body',1,0,0,1);assert.equal(s.m.t,.5);
 }
});
test('clipped wings shorten tracking to ten metres',()=>{
 const s=attack('q14');s.diveTarget(30,s.m.z);assert.equal(s.m.tx,30);
 s.m.broke.arms=true;s.diveTarget(30,s.m.z);assert.equal(s.m.tx,10);
});
test('linked elite route requires both hunts and finale; no new power ceiling',()=>{
 assert.deepEqual(PAIR,['q20e','q21e']);const c={q22:{n:1},q20:{n:1}};
 assert.ok(!pairOpen(c));c.q21={n:1};assert.ok(pairOpen(c));
 assert.equal(ATK.length,15);assert.equal(PLUS_MAX,10);
 assert.equal(elemMult('gale','raw',10),1.05);assert.equal(elemMult('gale','raw',15),1.2);
});
