import {test} from 'node:test';
import assert from 'node:assert/strict';
import {codes,deal,ticket,parseTicket,grade} from './engine.js';
test('sheet: 150 distinct countries',()=>{
 assert.equal(codes.length,150);assert.equal(new Set(codes).size,150);
});
test('10 seen · 25 choices · exactly 5 matches · no repeats between rounds',()=>{
 for(let seed=0;seed<2000;seed++){
  const rounds=deal(seed,'trip');
  assert.equal(rounds.length,3);
  assert.equal(new Set(rounds.flatMap(r=>[...r.seen,...r.board])).size,90);
  for(const r of rounds){
   assert.equal(new Set(r.seen).size,10);assert.equal(new Set(r.board).size,25);
   const hits=r.board.filter(c=>r.seen.includes(c));assert.equal(hits.length,5);
   assert.equal(grade(r,hits).score,5);
   assert.equal(grade(r,[hits[1],hits[1],...r.board.filter(c=>!hits.includes(c))]).score,1);
   assert.equal(grade(r,[]).score,0);
  }
 }
});
test('stable share links with bounded seeds',()=>{
 for(const mode of ['trip','dash'])for(const seed of [0,99,0xffffffff]){
  const obj=parseTicket(ticket(seed,mode));assert.deepEqual(obj,{mode,seed});
  assert.deepEqual(deal(obj.seed,obj.mode),deal(seed,mode));
 }
 assert.equal(deal(32,'dash').length,1);
 for(const value of ['v1-trip-zzzzzzz','<','v2-trip-123','__proto__','v1-dash--3'])assert.equal(parseTicket(value),null);
});
