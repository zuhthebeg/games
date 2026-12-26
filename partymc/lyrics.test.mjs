import test from 'node:test'
import assert from 'node:assert/strict'
import { Cup } from './cup.mjs'
import { parseLyrics } from './lyrics.mjs'
import { folk } from './folk.mjs'
import { lyricsScreen } from './lyricboard.mjs'
const one='비가 [온다] | 간다 | 안 와 | 그친다'
function lobby(n=2) {
  const c=new Cup()
  c.command({op:'create',end:900000},null,0)
  for (let i=0;i<n;i++) {
    c.command({op:'join',name:'player'+i},'key'+i,1)
    c.command({op:'ready',ready:true},'key'+i,1)
  }
  return c
}
const vote=(c,i,choice,t=20,round=c.game.round)=>c.command({op:'lyric',choice,match:c.match,round},'key'+i,t)
test('five by five: center is inert, 24 cards, restore and finish all twelve pairs',()=>{
  let c=lobby()
  assert(c.command({op:'start',type:'pairs',size:6},null,5))
  c.command({op:'start',type:'pairs',size:5},null,6)
  assert.equal(c.game.deck.length,25)
  assert.equal(c.view(null,7).game.cards[12].owner,-2)
  const k='key'+c.game.turn
  const flip=(index,t)=>c.command({op:'flip',index,match:c.match,rev:c.game.rev},k,t)
  assert(flip(12,8))
  c=Object.assign(new Cup(),JSON.parse(JSON.stringify(c)))
  c.tick(9)
  for(let i=0;i<12;i++){
    const t=10+i*1100
    assert.equal(flip(c.game.deck.indexOf(i),t),undefined)
    assert.equal(flip(c.game.deck.lastIndexOf(i),t+1),undefined)
    c.tick(t+951)
  }
  c.tick(19000)
  assert.equal(c.log.length,1)
  assert.equal(Math.max(...c.log[0].raw),12)
})
test('lyrics: locale packs and direct input validation',()=>{
  for(const lang of ['ko','en','zh-TW'])for(let i=0;i<20;i++)assert.equal(parseLyrics(folk(lang)).length,5)
  for(const v of ['',undefined,'x [y]|a|b','x [y]|a|b|Y','[a]|b|c|d','a [b][c]|d|e|f',Array(11).fill(one).join('\n')]){
    assert.equal(parseLyrics(v),null)
    const c=lobby()
    assert(c.command({op:'start',type:'lyrics',verses:v},null,5))
    assert.equal(c.stage,'lobby')
  }
})
test('lyrics: no answer or future prompts before reveal; repeated or stale votes rejected',()=>{
  let c=lobby()
  c.command({op:'start',type:'lyrics',verses:one+'\n또 [하나]|둘|셋|넷'},null,5)
  const ans=c.game.questions[0].answer
  for (const i of [-1,4,'0',null,0.2])assert(vote(c,0,i))
  assert.equal(vote(c,0,ans),undefined)
  assert(vote(c,0,ans))
  assert(vote(c,1,ans,21,2))
  c=Object.assign(new Cup(),JSON.parse(JSON.stringify(c)))
  c.tick(22)
  assert.equal(c.view('key0',23).game.mine,ans)
  for(const k of [null,'key1']){
    const g=c.view(k,23).game
    for(const f of ['answer','votes','questions'])assert(!(f in g))
    assert(!('correct' in g.people[0]))
    assert.equal(g.mine,null)
    assert.equal(g.people[0].score,0)
  }
  vote(c,1,(ans+1)%4,24)
  assert.equal(c.view(null,25).game.answer,ans)
  c.tick(3524)
  assert(vote(c,0,0,3525,1))
  assert(vote(c,1,c.game.questions[1].answer,18524))
  c.tick(18525);c.tick(24000);c.tick(26000)
  assert.deepEqual(c.log.map(x=>x.raw),[[1,0]])
})
for(const n of [1,8])test('lyrics: simultaneous correct answers, including tied winners '+n,()=>{
  const c=lobby(n)
  c.command({op:'start',type:'lyrics',verses:'<img> [ok]|a|b|c'},null,5)
  const html=lyricsScreen(c.view('key0',9),v=>v.replaceAll('<','&lt;'))
  assert(!html.includes('<img>'))
  for(let i=0;i<n;i++)assert.equal(vote(c,i,c.game.questions[0].answer),undefined)
  assert.equal(c.game.phase,'result')
  c.tick(21);c.tick(6000)
  assert.deepEqual(c.log[0].raw,Array(n).fill(1))
})
