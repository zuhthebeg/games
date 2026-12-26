import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog,select,deck,priority,shelves,resolveTheme,surprise} from './topics.mjs'
import {Room} from './game.mjs'
const songs=catalog(JSON.parse(readFileSync(new URL('../voicematch/catalog.json',import.meta.url))))
test('themes intersect, not catalog ingestion year or artist gender',()=>{
 const girls=select(songs,'걸그룹 노래')
 assert.ok(girls.length>120)
 for(const query of ['2010년대 걸그룹','2020년대 걸그룹']){
  const list=select(songs,query)
  assert.ok(list.length>25&&list.every(s=>girls.includes(s)))
 }
 assert.ok(!girls.some(s=>['akmu','abba'].includes(s.slug)))
 const old=select(songs,'2000년대 노래')
 assert.ok(old.length>=62)
 const original='ORHR-ZA4RyM YhMFInv1Clc LPNbBsoPlF8 Ev7m870Xwng uoGn6D8C5vU uNgg_uBYZkw uD3Onv4N828 aq4_0vH2728 _2zMo-Rhk54 OpTKLNjUdwQ sHqLlyBlmQI qdr0fZbuffY K057AvbW0PM IJRo4GJqTfE JQTX7qDniZg SgmJ5Yk89-0 uoMn9LjFvhE SXW6dworjAE KpH6fdTIBZU m4LGuu5b57c G5hbOrbfSRY UyEkTQ0OVXw I1OzfxybATE 12OHeq-qYwI RZwxxqmhA7c Cy-S58Q0SiY 9r1lvcI-D6k hrc0KWEkifE _GhqtSit0Vk LuqRkCDTMBY'.split(' ')
 assert.equal(original.length,30)
 assert.ok(original.every(v=>old.some(s=>s.vid===v)))
 const both=select(songs,'2000년대 걸그룹 노래 틀어줘')
 assert.ok(both.length>=10&&both.every(s=>girls.includes(s)&&old.includes(s)))
 assert.ok(select(songs,'2000년대 발라드').length>=4)
 assert.ok(select(songs,'소녀시대 노래').length>=4)
 assert.deepEqual(select(songs,'2510년대 노래'),[])
 assert.deepEqual(deck(girls.slice(0,3)),[])
 const queue=deck(old)
 assert.equal(new Set(queue.map(s=>s.vid)).size,queue.length)
 for(const q of queue){
  assert.equal(new Set(q.choices).size,4)
  assert.equal(q.choices[q.answer],old.find(s=>s.vid===q.vid).title)
 }
})
function start(){
 const r=new Room()
 for(const key of ['a','b'])r.command({op:'join',name:key},key,1)
 r.command({op:'start',topic:'2000년대',queue:deck(select(songs,'2000년대'))},null,5)
 assert.equal(r.phase,'loading')
 return r
}
test('no phone receives DJ state, other guesses, or unrevealed answer',()=>{
 const r=start()
 assert.ok(r.command({op:'playing',id:1},'a',10))
 r.command({op:'playing',id:1},null,10)
 const {answer}=r.current
 r.command({op:'guess',id:1,pick:(answer+1)%4},'a',20)
 assert.ok(r.command({op:'guess',id:1,pick:answer},'a',21))
 const view=r.view('b',22)
 for(const k of ['queue','answer','vid','artist','current'])assert.ok(!(k in view))
 assert.equal(view.pick,null)
 assert.ok(view.people.every(p=>!('key' in p)&&!('pick' in p)))
 assert.equal(view.choices.length,4)
 const restored=Object.assign(new Room(),JSON.parse(JSON.stringify(r)))
 restored.command({op:'guess',id:1,pick:answer},'b',23)
 assert.equal(restored.phase,'result')
 assert.equal(restored.winner,'b')
 assert.equal(restored.people[1].score,1)
 assert.ok(restored.command({op:'guess',id:1,pick:answer},'b',24))
 assert.equal(restored.people[1].score,1)
})
test('timer starts on PLAYING, first answer wins, exact deadline is closed',()=>{
 for(const delta of [29999,30000,32000]){
  const r=start()
  r.command({op:'playing',id:1},null,15000)
  r.command({op:'guess',pick:r.current.answer,id:1},'a',15000+delta)
  assert.equal(r.phase,'result')
  assert.equal(r.people[0].score,delta<30000?1:0)
 }
})
test('blocked track excluded, stale guess rejected, ten scored tracks end game',()=>{
 const r=start()
 r.tick(45006)
 assert.equal(r.phase,'skip')
 assert.equal(r.done,0)
 for(let i=0;i<10;i++){
  r.command({op:'next'},null,50000+i)
  r.command({op:'playing',id:r.id},null,50000+i)
  assert.ok(r.command({op:'guess',id:1,pick:0},'b',50000+i))
  r.command({op:'guess',id:r.id,pick:r.current.answer},'a',50000+i)
 }
 assert.equal(r.view(null,51000).over,true)
 assert.equal(r.people[0].score,10)
 assert.ok(r.command({op:'next'},null,51001))
})
test('DJ plays on an ordinary phone, can only advance the settled track, and reconnects',()=>{
 const r=new Room()
 const cmd=(op,key,arg={},t=1)=>r.command({op,...arg},key,t)
 for(const name of ['a','b'])cmd('join',name,{name})
 assert.ok(cmd('assign','b',{name:'b'}))
 cmd('assign',null,{name:'a'})
 assert.equal(r.view('a',1).remote,true)
 assert.equal(r.view('b',1).remote,false)
 cmd('start',null,{topic:'2000년대',queue:deck(select(songs,'2000년대'))},10)
 assert.equal(r.phase,'count')
 assert.equal(r.view(null,10).vid,undefined)
 r.tick(3009)
 assert.equal(r.phase,'count')
 r.tick(3010)
 assert.equal(r.phase,'loading')
 cmd('playing',null,{id:1},3100)
 for(const op of ['skip','next','reset','ended','assign','start'])assert.ok(cmd(op,'a',{id:1},3110))
 const mine=r.view('a',3110)
 for(const field of ['answer','artist','current','vid','queue'])assert.ok(!(field in mine))
 assert.equal(mine.choices.length,4)
 cmd('guess','a',{id:1,pick:r.current.answer},3120)
 assert.equal(r.winner,'a')
 const resumed=Object.assign(new Room(),JSON.parse(JSON.stringify(r)))
 assert.ok(resumed.command({op:'next',id:1},'b',3130))
 assert.equal(resumed.view('a',3131).remote,true)
 resumed.command({op:'next',id:1},'a',3132)
 assert.equal(resumed.id,2)
 assert.equal(resumed.phase,'loading')
 resumed.command({op:'skip',id:2},null,3200)
 assert.ok(resumed.command({op:'next',id:1},'a',3201))
 assert.equal(resumed.id,2)
 resumed.command({op:'next',id:2},'a',3202)
 assert.equal(resumed.id,3)
})
test('all answers stay on theme, all choices unique across entire session including replacements',()=>{
 for(const topic of new Set(Object.values(shelves).flat())){
  const pool=select(songs,topic)
  assert.ok(pool.length>=4,topic)
  const queue=deck(pool,songs)
  assert.equal(queue.length,Math.min(pool.length,40),topic)
  assert.equal(new Set(queue.map(q=>q.vid)).size,queue.length,topic)
  const all=queue.flatMap(q=>q.choices.map(t=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')))
  assert.equal(new Set(all).size,all.length,topic)
  const byID=new Map(pool.map(s=>[s.vid,s.title]))
  const labels=new Set(byID.values())
  for(const q of queue){
   assert.equal(q.choices.length,4)
   assert.equal(new Set(q.choices).size,4)
   if(pool.length>=4*queue.length)assert.ok(q.choices.every(t=>labels.has(t)),topic)
   assert.equal(q.choices[q.answer],byID.get(q.vid))
  }
  const priorities=queue.slice(0,10).map(q=>priority(pool.find(s=>s.vid===q.vid)))
  const lead=pool.filter(s=>priority(s)===2)
  if(lead.length>=8)assert.ok(priorities.filter(v=>v===2).length>=8,topic)
  if(pool.filter(s=>priority(s)>0).length>=10)assert.ok(priorities.every(Boolean),topic)
 }
})
test('legacy singles query uses only selected singles and first ten are ten different artists',()=>{
 const leads=select(songs,'싱글')
 assert.ok(leads.length>=190&&leads.every(s=>priority(s)===2))
 for(let i=0;i<100;i++){
  const first=deck(leads).slice(0,10)
  assert.equal(new Set(first.map(s=>s.artist)).size,10)
 }
 assert.ok(select(songs,'걸그룹 타이틀곡').every(s=>priority(s)===2))
 assert.ok(select(songs,'아이유 노래').length>=4)
 assert.ok(select(songs,'2000년대 걸그룹').length>=10)
 assert.deepEqual(select(songs,'달나라 음악'),[])
})

test('surprise selects a single ten-song theme and handles short artist lists',()=>{
 for(let i=0;i<40;i++){
  const topic=resolveTheme(songs,surprise)
  assert.ok(!topic.includes('랜덤')&&Object.values(shelves).flat().includes(topic))
  assert.ok(select(songs,topic).length>=10)
 }
 const q=deck(select(songs,'아이유'),songs)
 assert.ok(q.length>=4)
 assert.equal(new Set(q.flatMap(x=>x.choices)).size,q.length*4)
})
