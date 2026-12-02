import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,view,act,bot,rules} from './engine.mjs';
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)}
function seeded(seed,run){const original=Math.random;try{Math.random=rng(seed);return run()}finally{Math.random=original}}
const all=s=>[...s.deck,...s.table,...s.players.flatMap(p=>[...p.hand,...p.captured]),...(s.pending?[s.pending.card]:[])];
test('deal, private views and atomic rejection',()=>seeded(119,()=>{
  assert.ok(rules.every(x=>typeof x==='string'));for(const n of [1,5,2.5,'3'])assert.throws(()=>newGame(n));
  for(const n of [2,3,4]){const s=newGame(n),v=view(s,0);assert.deepEqual(Object.keys(v).sort(),'hand table players turn phase choices winner reason log deck'.split(' ').sort());assert.equal(v.deck,n===2?20:21);assert.equal(v.hand.length,n===2?10:7);assert.equal(v.table.length,n===2?8:6);assert.deepEqual(Object.keys(v.players[0]).sort(),['captured','count','score']);if(n===4)assert.deepEqual(view(s,3).hand,[]);
  const before=JSON.stringify(s);v.hand[0].month=19;v.table.pop();for(const [i,a] of [[1,bot(s,0)],[0,{type:'go'}],[0,{type:'play',id:'bad'}],['0',bot(s,0)],[0,null]])assert.equal(act(s,i,a),false);assert.equal(JSON.stringify(s),before)}
}));
test('seeded random games conserve 48 cards and terminate with legal actions',()=>{
  const seen=new Set();for(const n of [2,3,4])for(let seed=1;seed<=160;seed++)seeded(seed*311,()=>{const s=newGame(n);let steps=0;
  for(;;){const cards=all(s);assert.equal(cards.length,48);assert.equal(new Set(cards.map(c=>c.id)).size,48);const i=s.turn,v=view(s,i);seen.add(v.phase);if(v.phase==='end'){assert.equal(bot(s,i),null);assert.ok(v.reason);break}assert.ok(++steps<100);assert.ok(i<Math.min(n,3));assert.equal(bot(s,(i+1)%n),null);let a=bot(s,i);if(Math.random()<0.6){if(v.phase==='go')a={type:Math.random()<0.7?'go':'stop'};else {const options=v.phase==='play'?v.hand:v.choices;a={type:v.phase,id:options[Math.floor(Math.random()*options.length)].id}}}assert.equal(act(s,i,a),true)} });assert.deepEqual([...seen].sort(),['end','go','pick','play']);
});
test('declared scoring: lights, birds, ribbon trios, double junk and go bonuses',()=>seeded(990,()=>{
  const s=newGame(3),cards=all(s),p=s.players[0];
  function check(kind,months,expected){p.captured=cards.filter(c=>c.kind===kind&&months.includes(c.month));assert.equal(view(s,0).players[0].score,expected)}
  check('광',[1,3,8],3);check('광',[1,3,12],2);check('광',[1,3,8,11],4);check('광',[1,3,8,11,12],15);
  check('열',[2,4,8],5);for(const ms of [[1,2,3],[4,5,7],[6,9,10]])check('띠',ms,3);
  p.captured=[...cards.filter(c=>c.kind==='피').slice(0,8),...cards.filter(c=>c.kind==='쌍피')];assert.equal(view(s,0).players[0].score,3);
  for(const [go,total] of [[1,4],[2,5],[3,10],[4,20]]){p.gos=go;assert.equal(view(s,0).players[0].score,total)}
}));
test('same-month draw: jjok, ppeok, ttadak, accurate capture log',()=>seeded(815,()=>{
  for(const count of [0,1,2]){const s=newGame(3),cards=all(s),month=cards.filter(c=>c.month===1),other=cards.filter(c=>c.month!==1);s.table=[...month.slice(2,2+count),other[0]];s.deck=[other[1],month[1]];s.players[0].hand=[month[0],other[2]];s.players[1].captured=[cards.find(c=>c.month===10&&c.kind==='피')];
    assert.ok(act(s,0,{type:'play',id:month[0].id}));if(count===1){assert.equal(s.table.filter(c=>c.month===1).length,3);assert.equal(s.players[0].captured.length,0)}else {assert.equal(s.players[0].captured.length,count+3);assert.ok(s.log.includes(`1번 1월 ${count+2}장 획득`))}
  }
}));
