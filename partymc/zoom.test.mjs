import {test} from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {Rapid,normalizeGuess} from './rapid.mjs'
import {pack} from './questions.mjs'
import {objects} from './objects.mjs'

const players=['a','b'].map(key=>({key,name:key}))
const play=(mode='zoom')=>new Rapid(players,0,mode==='zoom'?'zoom':'faces',pack(mode==='zoom'?'zoom':'faces',2,mode,'ko'))
const guess=(g,t,text,key='a',round=1)=>g.command({op:'guess',text,round},key,t)
test('zoom sources, aliases and focal coordinates',()=>{
 const seen=new Map()
 for(const q of objects){
   assert.ok(statSync(new URL('./zoom/'+q.photo+'.jpg',import.meta.url)).size>4096)
   assert.ok(q.credit[0].startsWith('https://commons.wikimedia.org/wiki/File:')&&q.credit[3])
   assert.ok(q.focus.every(v=>v>0&&v<100))
   for(const n of [...q.names,...q.extra]){
    const k=normalizeGuess(n)
    assert.ok(k&&(!seen.has(k)||seen.get(k)===q.photo))
    seen.set(k,q.photo)
   }
 }
 assert.ok(objects.some(x=>x.names[0]==='딸기'))
})
for(const t of [0,3999,4000,8000,12000,16000,19999])test('single winner, score at '+t,()=>{
 const g=play(),answer=g.questions[0].answer,expected=5-Math.floor(t/4000)
 assert.equal(g.view('a',t).value,expected)
 guess(g,t,answer)
 assert.ok(guess(g,t,answer,'b'))
 assert.equal(g.phase,'reveal')
 assert.equal(g.view(null,t).value,expected)
 assert.deepEqual(g.people.map(p=>p.score),[expected,0])
})
test('wrong attempts private, cooldown per player, no leakage',()=>{
 const g=play()
 guess(g,5,'오답')
 for(const key of ['b',null]){
  const v=g.view(key,7)
  assert.equal(v.retry,0)
  for(const k of ['aliases','answer','questions','credit','reply'])assert.equal(v[k],undefined)
 }
 assert.ok(guess(g,1504,g.questions[0].answer))
 guess(g,1000,g.questions[0].answer,'b')
 assert.equal(g.seat,1)
})
test('restore in place, no score after deadline and no stale entry',()=>{
 const g=Object.assign(Object.create(Rapid.prototype),JSON.parse(JSON.stringify(play())))
 assert.ok(guess(g,20000,g.questions[0].answer))
 assert.equal(g.view(null,20000).value,0)
 g.tick(g.due)
 assert.ok(guess(g,23001,g.questions[1].answer))
 assert.deepEqual(g.people.map(p=>p.score),[0,0])
})
test('voice race accepts language variants once and falls back to typed text',()=>{
 const g=play('voice')
 assert.ok(guess(g,1,{}))
 guess(g,1000,'이름 틀림')
 guess(g,2500,' '+g.questions[0].aliases[1].toUpperCase()+'!')
 assert.equal(g.people[0].score,1)
 assert.ok(guess(g,2501,g.questions[0].answer,'b'))
})
