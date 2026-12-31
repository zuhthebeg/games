import test from 'node:test';
import assert from 'node:assert/strict';
import { storyRows, dailyRows } from '../js/quest-board.js';
import { QUESTS, questOpen, questStars } from '../js/data.js';

const ids = rows => rows.map(q=>q.id);
const clears = Object.fromEntries(QUESTS.slice(0,10).filter((_,i)=>i!==2).map(q=>[q.id,{n:1}]));
const open = QUESTS.filter(q=>questOpen(q,clears));
test('board: newest available first, older gaps remain, no cleared cards mixed in',()=>{
 assert.deepEqual(ids(storyRows('recent',open,clears,questStars)),[QUESTS[10].id,QUESTS[2].id]);
 assert.deepEqual(ids(storyRows('farm',open,clears,questStars)),Object.keys(clears).reverse());
});
test('board: chapter and rank show only matching open quests, including replays',()=>{
 for(const q of open) for(const [mode,fn] of [['ch',x=>x.ch],['rank',questStars]]){
  const found=storyRows(mode+fn(q),open,clears,questStars);
  assert.deepEqual(ids(found).sort(),ids(open.filter(x=>fn(x)===fn(q))).sort());
 }
});
test('board: first hunt, all cleared, and locked filters',()=>{
 assert.equal(storyRows('recent',QUESTS.slice(0,1),{},questStars)[0],QUESTS[0]);
 const all=Object.fromEntries(QUESTS.map(q=>[q.id,{n:1}]));
 assert.equal(storyRows('recent',QUESTS,all,questStars)[0],QUESTS.at(-1));
 assert.equal(storyRows('ch5',QUESTS.slice(0,1),{},questStars).length,0);
});
test('board: repeated daily monster retains distinct slot and paid bit',()=>{
 const list=[0,1,2].map(i=>({q:QUESTS[0],i}));
 assert.deepEqual(dailyRows(list,5).map(b=>b.i),[1,0,2]);
 assert.deepEqual(list.map(b=>b.i),[0,1,2]);
});
test('unhunted: no recent fallback, one clear at either difficulty excludes species',()=>{
 const rows=QUESTS.slice(0,4),[a,b,c,d]=rows;
 const log={[a.id]:{n:1},[b.id+'e']:{n:1},[c.id]:{n:0}};
 assert.deepEqual(storyRows('unhunted',rows,log),[c,d]);
 assert.deepEqual(storyRows('unhunted',rows.slice(0,2),log),[]);
 assert.deepEqual(storyRows('unhunted',rows,{}),rows);
});
