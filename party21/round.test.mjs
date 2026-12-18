import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Party21,total,profit} from './round.mjs'
function room(n=2){
 const g=new Party21()
 for(let i=0;i<n;i++){
   g.command({op:'join',name:'손님'+i},'k'+i,1)
   g.command({op:'ready',ready:true},'k'+i,2)
 }
 assert.ok(g.command({op:'start'},'k0',3))
 assert.equal(g.command({op:'start'},null,3),undefined)
 return g
}
test('aces, pictures, bust, push and natural precedence',()=>{
 assert.equal(total([0,13,8]),21)
 assert.equal(total([0,13,8,10]),21)
 assert.equal(profit([0,12],[6,6,6],10),15)
 assert.equal(profit([0,12],[0,9],20),0)
 assert.equal(profit([6,6,6],[0,9],20),-20)
 assert.equal(profit([10,11,5],[12,12,3],20),-20)
 assert.equal(profit([9,7],[8,8],20),0)
})
test('private choices, hidden card, double, rejected replay and soft 17',()=>{
 const g=room()
 g.people[0].hand=[4,5];g.people[1].hand=[6,12];g.dealer=[0,5];g.deck=[7]
 g.command({op:'bet',amount:30,round:1},'k0',8)
 assert.equal(g.view('k1',9).people[0].bet,null)
 assert.ok(g.command({op:'bet',amount:20,round:1},'k0',9))
 g.tick(g.due)
 assert.equal(g.phase,'deal')
 const s=g.view('k0',99)
 assert.deepEqual(s.dealer,[0,null])
 assert(!('deck'in s)&&!('key'in s.people[1]))
 g.tick(g.due)
 const c={op:'double',rev:g.rev,round:1}
 assert.ok(g.command(c,'k1',g.due-1))
 assert.equal(g.command(c,'k0',g.due-1),undefined)
 assert.ok(g.command(c,'k0',g.due-1))
 assert.equal(g.people[0].bet,60)
 g.tick(g.due)
 assert.equal(g.phase,'dealer')
 g.tick(g.due)
 assert.equal(g.phase,'result')
 assert.equal(g.dealer.length,2)
 assert.equal(g.people[0].chips,360)
})
test('late action and repeated hit cannot draw, no double after hit',()=>{
 const g=room(1);g.people[0].hand=[1,1];g.deck=[1,1,1,1,1,1];g.tick(g.due)
 while(g.phase==='deal')g.tick(g.due)
 const hit={op:'hit',rev:g.rev,round:1}
 g.command(hit,'k0',g.due-1)
 assert.ok(g.command(hit,'k0',g.due-1))
 assert.ok(g.command({...hit,op:'double',rev:g.rev},'k0',g.due-1))
 assert.equal(g.people[0].hand.length,3)
 g.tick(g.due)
 assert.ok(g.command({...hit,rev:g.rev},'k0',g.due))
})
test('eight seats max, disconnect, access control',()=>{
 const g=new Party21()
 for(let i=0;i<8;i++)assert.equal(g.command({op:'join',name:'p'+i},'k'+i,1),undefined)
 assert.ok(g.command({op:'join',name:'x'},'x',2))
 assert.ok(g.command({op:'remove',i:1,rev:g.rev},'k0',3))
 assert.ok(g.command({op:'reset'},'k0',4))
 assert.equal(g.view(null,9000).people[1].online,false)
})
test('1–8 players, five hands with snapshot restore, no stuck states or negative chips',()=>{
 for(let i=0;i<160;i++){
  let g=room(1+i%8)
  for(let r=1;r<=5;r++){
   let n=0
   while(g.phase!=='result'){
     assert(++n<110)
     if(n===5)g=Object.assign(new Party21(),JSON.parse(JSON.stringify(g)))
     if(g.phase==='play'&&i%3){
       const p=g.people[g.turn]
       const op=i%3===1?'double':total(p.hand)<17?'hit':'stand'
       assert.equal(g.command({op,round:r,rev:g.rev},p.key,g.due-1),undefined)
     }else g.tick(g.due)
   }
   assert(g.people.every(p=>Number.isInteger(p.chips)&&p.chips>=0))
   assert.equal(g.deck.length+g.dealer.length+g.people.reduce((v,p)=>v+p.hand.length,0),208)
   assert.equal(!!g.command({op:'next'},null,100000*r),r===5)
  }
  g.command({op:'reset'},null,1)
  assert(g.people.every(p=>p.chips===300&&!p.ready))
 }
})
test('five or more beats dealer natural, ordinary 21 still loses',()=>{
 assert.equal(profit([1,2,3,4,6],[0,9],300),300)
 assert.equal(profit([0,1,2,3,4,5],[0,9],20),20)
 assert.equal(profit([1,2,3,4,7],[0,9],30),-30)
 assert.equal(profit([6,6,6],[0,9],30),-30)
 const g=room(1)
 g.people[0].hand=[1,2];g.dealer=[0,9];g.deck=[6,4,3]
 assert.equal(g.command({op:'bet',round:1,amount:300},'k0',10),undefined)
 while(g.phase==='deal')g.tick(g.due)
 assert.equal(g.phase,'play')
 assert.ok(g.command({op:'double',round:1,rev:g.rev},'k0',g.due-1))
 for(let i=0;i<3;i++)assert.equal(g.command({op:'hit',round:1,rev:g.rev},'k0',g.due-1),undefined)
 assert.equal(g.phase,'dealer')
 assert.deepEqual(g.view(null,10).dealer,[0,null])
 assert.deepEqual(g.view(null,10).people[0].hand,[1,null,3,4,6])
 g.tick(g.due)
 assert.equal(g.people[0].chips,600)
 assert.deepEqual(g.view(null,10).people[0].hand,[1,2,3,4,6])
})
test('one up before bets, hole only to owner after lock, no balance overdraft',()=>{
 const g=room()
 for(const key of [null,'k0','k1'])for(const p of g.view(key,3).people)assert.deepEqual(p.hand.slice(1),[null])
 g.people[0].hand=[0,10];g.people[1].hand=[2,3]
 assert.ok(g.command({op:'bet',amount:301,round:1},'k0',5))
 for(const [i,amount] of [150,300].entries()) assert.equal(g.command({op:'bet',amount,round:1},'k'+i,6),undefined)
 while(g.phase==='deal')g.tick(g.due)
 assert.equal(g.view('k1',10).people[0].note,'')
 assert.deepEqual(g.view('k0',10).people[0].hand,[0,10])
 assert.deepEqual(g.view('k0',10).people[1].hand,[2,null])
 assert.ok(g.command({op:'double',round:1,rev:g.rev},'k1',g.due-1))
})
test('broke seats skip, entire table broke ends early',()=>{
 const g=room(2)
 g.people[0].chips=0;g.begin(10)
 assert.equal(g.people[0].hand.length,0)
 g.people[1].hand=[8,8];g.dealer=[9,9]
 assert.equal(g.command({op:'bet',amount:300,round:2},'k1',15),undefined)
 while(g.phase!=='result')g.tick(g.due)
 assert.equal(g.view(null,100).over,true)
 assert.ok(g.command({op:'next'},null,100))
})

import {calls} from './calls.mjs'
test('call both wagers, not the concealed natural, then reveal exactly once',()=>{
 const g=room(),v=()=>g.view(null,5)
 g.dealer=[0,9];g.people[0].hand=[0,9];g.people[1].hand=[1,4]
 let last=v()
 for(const [i,amount] of [150,300].entries())g.command({op:'bet',amount,round:1},'k'+i,6)
 assert.deepEqual(calls(last,v()),['all','half'])
 last=v();g.tick(g.due)
 assert.deepEqual(calls(last,v()),['turn'])
 last=v();g.command({op:'stand',rev:g.rev,round:1},'k1',g.due-1)
 assert.deepEqual(calls(last,v()),['stand'])
 last=v();g.tick(g.due)
 assert.deepEqual(calls(last,v()),['blackjack','mixed'])
 assert.deepEqual(calls(v(),v()),[])
})

function splitRoom(cards,shoe,bet=30,dealer=[9,7]){
 const g=room(1)
 g.people[0].hand=cards
 g.dealer=dealer;g.deck=shoe.slice().reverse()
 g.command({op:'bet',amount:bet,round:1},'k0',10);g.tick(g.due)
 return g
}
const play=(g,op)=>g.command({op,rev:g.rev,round:g.round},'k0',g.due-1)
test('split requires identical rank, spare stake and no previous split',()=>{
 for(const g of [splitRoom([10,11],[2,3]),splitRoom([7,20],[2,3],300)]){
  assert.ok(play(g,'split'));assert.equal(g.deck.length,2)
 }
 const g=splitRoom([7,20],[7,3],150)
 const before=g.view(null,0)
 assert.equal(play(g,'split'),undefined)
 assert.deepEqual(calls(before,g.view(null,0)),['split'])
 assert.ok(play(g,'split'));assert.ok(play(g,'double'))
 g.tick(g.due)
 assert.equal(g.people[0].side,2)
 assert.ok(play(g,'double'))
 g.tick(g.due);g.tick(g.due)
 assert.equal(g.people[0].chips,0)
 assert.equal(g.over,true)
})
test('split hole cards, restore, independent doubles, one settlement and next round clears both',()=>{
 let g=splitRoom([7,20],[2,3,9,10])
 play(g,'split')
 for(const key of [null,'other']){
   const v=g.view(key,10).people[0]
   assert.deepEqual(v.hand,[7,null]);assert.deepEqual(v.other.hand,[3,null])
 }
 play(g,'double')
 g=Object.assign(new Party21(),JSON.parse(JSON.stringify(g)))
 assert.equal(g.view('k0',100).people[0].side,2)
 assert.equal(play(g,'double'),undefined)
 assert.equal(g.phase,'dealer')
 g.tick(g.due);g.tick(999999)
 const v=g.view(null,0).people[0]
 assert.deepEqual([v.firstChange,v.other.change,v.change,v.chips],[60,-60,0,300])
 assert.deepEqual(v.other.hand,[3,20,10])
 g.command({op:'next'},null,1000000)
 assert.equal(g.view('k0',0).people[0].other,undefined)
})
test('split aces are ordinary 21; five-card 21 still beats natural',()=>{
 const g=splitRoom([0,13],[9,12])
 play(g,'split');g.tick(g.due)
 assert.equal(g.people[0].chips,360)
 const a=splitRoom([1,14],[2,2,3,4,6],30,[0,9])
 play(a,'split')
 for(let i=0;i<3;i++)play(a,'hit')
 play(a,'stand');a.tick(a.due)
 assert.equal(a.people[0].firstChange,30)
 assert.equal(a.people[0].other.change,-30)
})
