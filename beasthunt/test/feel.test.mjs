import test from 'node:test';
import assert from 'node:assert/strict';
import {damageTrail, evadeLeft, improvedTime, CombatFeel} from '../js/feel.js';

test('instant HP, the recent total stays behind then clears on heal and rewind',()=>{
  let p = damageTrail(null,1,0);
  p=damageTrail(p,.8,1);
  assert.deepEqual([p.hp,p.top],[.8,1]);
  p=damageTrail(p,.4,1.16);
  assert.deepEqual([p.hp,p.top],[.4,1]);
  const fading=damageTrail(p,.4,1.5);
  assert.ok(fading.top>.4 && fading.top<1);
  assert.equal(damageTrail(fading,.5,1.52).top,.5);
  assert.equal(damageTrail(fading,.4,1.69).top,.4);
  assert.equal(damageTrail(fading,.4,0).top,.4);
});
test('evade is not whole roll, hit recovery or respawn; perfect protection may outlast roll',()=>{
  assert.equal(evadeLeft({state:'roll',inv:.18}),.18);
  assert.equal(evadeLeft({state:'roll',inv:0}),0);
  assert.equal(evadeLeft({state:'idle',inv:.7}),0);
  assert.equal(evadeLeft({state:'idle',dodgeSafe:.2}),.2);
  assert.equal(evadeLeft({state:'down',dodgeSafe:.2}),0);
});
test('lightning follows confirmed damage by source not a visual timer',()=>{
  const f=Object.create(CombatFeel.prototype);
  f.volley={};f.strikes=new Map();
  const e={elem:'thunder',playerId:'p1',grade:3,n:3,delay:.35};
  f.charge({...e,grade:2},0); assert.equal(f.strikes.size,0);
  f.charge(e,0);const hit={playerId:'p1',damage:33,cls:'proc el-thunder'};
  for(const x of [{damage:0},{playerId:'p2'},{cls:'weak el-thunder'},{cls:'proc el-fire'}])f.contact({...hit,...x},.35);
  assert.equal(f.current.hit,0);
  for(const at of [.35,.85,1.35,1.4]) f.contact(hit,at);
  assert.equal(f.current.hit,3);f.tick(1.7);assert.ok(f.volley.hidden);
  f.charge(e,2);f.tick(6);assert.ok(f.volley.hidden);
});
test('time stamp excludes unplayed, ties, slower and invalid runs',()=>{
  for(const v of [1e9,undefined,NaN,10,9]) assert.equal(improvedTime(v,10),'');
  assert.equal(improvedTime(15.52,12.4),'−3.12s');
});
