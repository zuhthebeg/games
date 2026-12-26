import test from 'node:test'
import assert from 'node:assert/strict'
import { Cup } from './cup.mjs'
import { intent } from './mc.mjs'

function setup(n=2) {
  const c = new Cup()
  c.command({op:'create',end:900000},null,0)
  for(let i=0;i<n;i++){
    c.command({op:'join',name:'P'+i},'seat'+i,1)
    c.command({op:'ready',ready:true},'seat'+i,1)
  }
  c.command({op:'start',type:'pairs'},null,5)
  return c
}
const flip=(c,index,t,rev=c.game.rev,i=c.game.turn)=>c.command({op:'flip',match:c.match,rev,index},'seat'+i,t)
test('pairs: deck has eight pairs, unrevealed faces and keys never sent to displays or players',()=>{
  let c=setup(8),g=c.game
  assert.deepEqual([...g.deck].sort(),Array.from({length:16},(_,i)=>i>>1))
  for(const k of [null,...c.players.map(p=>p.key)]){
    const v=c.view(k,6)
    assert(!JSON.stringify(v).includes('seat'))
    assert(!('deck' in v.game))
    assert.equal(v.game.cards.filter(x=>x.face===null).length,16)
  }
  assert.equal(c.view('stranger',6).game,undefined)
  assert.equal(intent('카드 짝 맞추기 시작해'),'pairs')
  assert.equal(intent('play memory pairs'),'pairs')
  assert.equal(intent('開始記憶翻牌'),'pairs')
})
test('pairs: reject wrong seat, stale taps, replay, forged indices and repeated tile',()=>{
  let c=setup(),g=c.game
  assert(flip(c,0,6,1,1-g.turn))
  for(const i of [-1,16,'2',1.5,null,{},false])assert(flip(c,i,7))
  assert.equal(flip(c,0,8),undefined)
  assert(flip(c,0,9))
  assert(flip(c,1,10,1))
  assert.deepEqual(g.open,[0])
  assert.equal(c.view(null,11).game.cards.filter(x=>x.face!==null).length,1)
})
test('pairs: reconnect with one card up; miss locks input then hides both, timeout rotates',()=>{
  let c=setup(8),first=c.game.turn
  flip(c,0,6)
  c=Object.assign(new Cup(),JSON.parse(JSON.stringify(c)))
  c.tick(7)
  const g=c.game
  assert.deepEqual(g.open,[0])
  flip(c,g.deck.findIndex(v=>v!==g.deck[0]),8)
  assert.equal(g.phase,'miss')
  assert(flip(c,2,1333))
  c.tick(1608)
  assert.equal(g.turn,(first+1)%8)
  assert(c.view(null,1608).game.cards.every(x=>x.face===null))
  flip(c,4,1700)
  assert(flip(c,5,21608))
  assert.deepEqual(g.open,[])
  assert.equal(g.turn,(first+2)%8)
})
for(const n of [1,2,8])test('pairs: bonus turns, once-only settlement and lobby reset '+n,()=>{
  let c=setup(n),g=c.game,w=g.turn,t=10
  for(let i=0;i<8;i++){
    assert.equal(g.turn,w)
    assert.equal(flip(c,g.deck.indexOf(i),t++),undefined)
    assert.equal(flip(c,g.deck.lastIndexOf(i),t++),undefined)
    assert(flip(c,0,t++))
    c.tick(t+=1000)
    assert(flip(c,g.deck.indexOf(i),t++))
  }
  c.tick(t+=6000);c.tick(t+=6000)
  assert.equal(c.stage,'final')
  assert.equal(c.log.length,1)
  assert.equal(c.log[0].raw[w],8)
  assert.equal(c.log[0].delta[w],n===1?8:n-1)
  c.command({op:'back'},null,t)
  assert.equal(c.log.length,n===1?0:1)
})
test('pairs: four each share first place, replay after settlement cannot score',()=>{
  const c=setup(), g=c.game
  let t=10
  for(let i=0;i<8;i++){
    if(i===4){
      flip(c,g.deck.indexOf(4),t++)
      flip(c,g.deck.indexOf(5),t++)
      c.tick(t+=1700)
    }
    flip(c,g.deck.indexOf(i),t++)
    flip(c,g.deck.lastIndexOf(i),t++)
    c.tick(t+=1000)
  }
  c.tick(t+=6000)
  assert.deepEqual(c.log[0].raw,[4,4])
  assert.deepEqual(c.log[0].delta,[.5,.5])
  assert(flip(c,0,t++))
  assert.equal(c.log.length,1)
})
