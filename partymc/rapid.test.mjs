import {test} from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {Cup} from './cup.mjs'
import {pack,groups} from './questions.mjs'
import {portraits} from './portraits.mjs'
import {twoLetters} from './rapid.mjs'

function play(mode,n=2){
 const c=new Cup(),type=mode==='word'?'relayword':'faces'
 c.command({op:'create',end:900000},null,0)
 for(let i=0;i<n;i++){
   c.command({op:'join',name:'P'+i},'secret'+i,1)
   c.command({op:'ready',ready:true},'secret'+i,1)
 }
 assert.equal(c.command({op:'start',type,quiz:pack(type,n,mode,'ko')},null,5),undefined)
 return c
}
const cmd=(c,op,i,t,props={})=>c.command({op,match:c.match,rev:c.game.rev,round:c.game.round,...props},i===null?null:'secret'+i,t)
test('Korean speech transcript or keyboard',()=>{
 assert.equal(twoLetters(' 딸기 우유!','딸기'),'우유')
 assert.equal(twoLetters('우 유','딸기'),'우유')
 for(const x of ['커피우유','사','우유마','abc',null])assert.equal(twoLetters(x,'딸기'),'')
 assert.ok(Object.keys(groups).length>=150)
})
test('photo credits and playable assets',()=>{
 for(const p of portraits){
  assert.ok(statSync(new URL('./faces/'+p.photo+'.jpg',import.meta.url)).size>1000)
  assert.ok(p.credit[0].startsWith('https://commons.wikimedia.org/wiki/File:')&&p.credit[1]&&p.credit[3])
 }
 for(let i=0;i<3;i++)assert.equal(new Set(portraits.map(p=>p.names[i])).size,portraits.length)
})
test('one turn at a time, restore, time out, credit alternative once',()=>{
 const c=play('word')
 const g=c.game,seat=g.seat,t=g.questions[0].tails[0]
 assert.ok(cmd(c,'tail',1-seat,6,{text:t}))
 assert.ok(cmd(c,'tail',seat,7,{text:'김'}))
 assert.equal(c.view(null,7).game.answer,undefined)
 cmd(c,'tail',seat,8,{text:'가가'})
 assert.ok(cmd(c,'accept',seat,9))
 cmd(c,'accept',null,10)
 assert.ok(cmd(c,'accept',null,11))
 assert.equal(g.people[seat].score,1)
 const d=Object.assign(new Cup(),JSON.parse(JSON.stringify(c)))
 d.tick(g.due)
 assert.equal(d.game.seat,1-seat)
 assert.ok(cmd(d,'tail',1-seat,g.due+1,{round:1,text:t}))
 d.tick(d.game.due)
 assert.equal(d.game.phase,'reveal')
 assert.equal(d.game.people[1-seat].score,0)
})
for(let n=1;n<=8;n++)test('equal turns, no repeats and settlement for '+n,()=>{
 const c=play('word',n),g=c.game
 assert.equal(new Set(g.questions.map(q=>q.prefix)).size,g.questions.length)
 let t=5
 for(const q of g.questions){
  assert.equal(cmd(c,'tail',g.seat,++t,{text:q.tails[0]}),undefined)
  t=g.due;c.tick(t)
 }
 c.tick(t+5500)
 assert.deepEqual(c.log.at(-1).raw,Array(n).fill(Math.ceil(8/n)))
})
test('only first buzz accepted, grade once, no buzz auto-advance',()=>{
 const c=play('buzz')
 cmd(c,'buzz',0,6)
 assert.ok(cmd(c,'buzz',1,6))
 assert.ok(cmd(c,'grade',1,7,{correct:true}))
 assert.equal(c.view('secret1',7).game.credit,undefined)
 c.tick(5006)
 assert.equal(c.game.phase,'judge')
 cmd(c,'grade',null,5007,{correct:true})
 assert.ok(cmd(c,'grade',null,5008,{correct:true}))
 c.tick(c.game.due);c.tick(c.game.due)
 assert.equal(c.game.phase,'reveal')
 assert.equal(c.game.people[0].score,1)
})
test('picture choices stay on TV; index, source and other votes do not leak',()=>{
 const c=play('pick'),i=c.game.questions[0].index
 cmd(c,'pick',0,6,{i})
 assert.ok(cmd(c,'pick',0,7,{i}))
 for(const k of [null,'secret1']){
  const v=c.view(k,8).game
  assert.equal(new Set(v.options).size,4)
  assert.equal(v.mine,null)
  for(const field of ['credit','answer','index','questions','votes'])assert.equal(v[field],undefined)
 }
 assert.equal(c.view('secret0',8).game.mine,i)
 cmd(c,'pick',1,9,{i:(i+1)%4})
 assert.equal(c.view(null,9).game.index,i)
 assert.deepEqual(c.game.people.map(p=>p.score),[1,0])
})
