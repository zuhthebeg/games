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
 g.deck=[7,5,12,5,0,6,4]
 g.command({op:'bet',amount:30,round:1},'k0',8)
 assert.equal(g.view('k1',9).people[0].bet,null)
 assert.ok(g.command({op:'bet',amount:20,round:1},'k0',9))
 g.tick(g.due)
 while(g.phase==='deal'&&g.step<6)g.tick(g.due)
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
 const g=room(1);g.deck=[1,1,1,1,1,1];g.tick(g.due)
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
