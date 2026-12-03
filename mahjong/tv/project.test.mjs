import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publicFrame,settled} from './project.mjs';
import {valid} from './schema.mjs';
const make = () => ({ phase:'claim',currentPlayer:2,round:{dealer:0,windIdx:0,honba:0,secret:'PRIVATE'},
  wall:['s9','m9'],claimInfo:{tile:'PRIVATE',opts:['ron']},lastDraw:'PRIVATE',balance:99999, profile:{id:'PRIVATE'},
  discards:[['m1'],[],['z3'],[]],players:Array.from({length:4},(_,i)=>({seatWind:i,score:500000,
    flowers:i===1?['f3']:[],melds:i===2?[{type:'ankan',tiles:['m4','m4','m4','m4'],from:i,private:'PRIVATE'}]:[],
    hand:['PRIVATE'],id:'PRIVATE',name:'PRIVATE',_tpDone:true})) });
test('projection strictly selects public seats, remaining count, shown kong faces; no source aliases',()=>{
  const g=make(), f=publicFrame(g,1,'ko',null);
  assert.deepEqual(f,{dealer:0,wind:0,honba:0,handNo:1,lang:'ko',remain:2,turn:2,result:null,seats:[
    {wind:0,score:500000,discards:['m1'],flowers:[],melds:[]},
    {wind:1,score:500000,discards:[],flowers:['f3'],melds:[]},
    {wind:2,score:500000,discards:['z3'],flowers:[],melds:[{kind:'ankan',from:null,tiles:['m4',null,'m4',null]}]},
    {wind:3,score:500000,discards:[],flowers:[],melds:[]}]});
  g.discards[0].push('z1');g.players[2].melds[0].tiles[0]='m9';assert.equal(f.seats[0].discards.length,1);assert.equal(f.seats[2].melds[0].tiles[0],'m4');
  assert.doesNotMatch(JSON.stringify(f), /PRIVATE|s9|m9|claimInfo|lastDraw|balance/);
});
test('settled results only; no win hand or award/account metadata',()=>{
  const g=make(), r=settled(2,1,3,[{name:'멘젠츠모',tai:3,secret:'PRIVATE'},{name:'PRIVATE',tai:1}],100000,[0,-160000,160000,0]);
  assert.equal(publicFrame(g,1,'en',r).result,null);
  g.phase='roundEnd';assert.equal(publicFrame(g,1,'en',null),null);
  const f=publicFrame(g,1,'en',{...r,winningHand:['PRIVATE']});assert.equal(f.turn,null);
  assert.deepEqual(f.result,{kind:'ron',winner:2,from:1,tai:3,bet:100000,delta:[0,-160000,160000,0],yaku:[['멘젠츠모',3]]});
});
for(const bet of [100,1000,10000,100000]){
  test(`projects a ${bet}G winning settlement`,()=>{
    const g=make();g.phase='roundEnd';
    const r=settled(2,-1,3,[{name:'멘젠츠모',tai:3}],bet,[-bet,-bet,3*bet,-bet]);
    const f=publicFrame(g,1,'ko',r);
    assert.ok(f,`${bet}G settlement was dropped`);
    assert.deepEqual(f.result,r);
  });
}
test('validation rejects private extra keys, free text, bad shapes and unmasked kong positions',()=>{
  for(const mutate of [f=>f.pending=['x'],f=>f.seats[0].hand=['m1'],f=>f.seats[0].discards=['m1\n'],
    f=>f.seats[2].melds[0].tiles[1]='m4',f=>f.seats[2].melds[0].extra=1,f=>f.seats.pop(),f=>f.remain=['s9'],f=>f.lang='secret']){
    const f=publicFrame(make(),1,'ko',null);mutate(f);assert.equal(valid(f),false);
  }
});
test('winning settlement rejects unsupported stakes and private extra keys',()=>{
  const g=make();g.phase='roundEnd';
  const r=settled(2,-1,3,[{name:'멘젠츠모',tai:3}],1000,[-1000,-1000,3000,-1000]);
  const f=publicFrame(g,1,'ko',r);
  for(const bet of [0,99,101,500,100001,'100'])assert.equal(valid({...f,result:{...r,bet}}),false);
  assert.equal(valid({...f,result:{...r,winningHand:['m1']}}),false);
});
