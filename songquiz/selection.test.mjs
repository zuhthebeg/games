import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog,select,deck} from './topics.mjs'
import {titles,chart} from './chart.mjs'
import {recentSongs,notePlaying} from './history.mjs'
const songs=catalog(JSON.parse(readFileSync(new URL('../voicematch/catalog.json',import.meta.url))))
test('year-end ranks and album title evidence, strict even via legacy topic',()=>{
 const top=select(songs,'멜론 연간 TOP 100')
 assert(top.length>150)
 assert.deepEqual(top,select(songs,'탑100'))
 for(const s of top){
   const [year,rank,id]=chart[s.vid]
   assert(year>=1996&&year<=2025&&rank>0&&rank<=100&&id>0)
 }
 for(const label of ['타이틀곡','타이틀·싱글','걸그룹 타이틀곡']){
   const pool=select(songs,label)
   assert(pool.length>15)
   assert(pool.every(s=>titles[s.vid]?.every(n=>n>0)))
   assert.equal(new Set(deck(pool,songs).slice(0,10).map(s=>s.artist)).size,10)
 }
 assert(!select(songs,'타이틀곡').some(s=>s.title==='Chiquitita'))
})
test('cross-round recent history, no repeats for 10 rounds, then oldest first for small themes',()=>{
 const all=select(songs,'탑100'),recent=[]
 for(let i=0;i<10;i++){
   const q=deck(all,songs,recent).slice(0,10)
   assert(q.every(s=>!recent.includes(s.vid)))
   recent.push(...q.map(s=>s.vid))
 }
 const short=all.slice(0,11), ids=short.map(s=>s.vid)
 assert.deepEqual(deck(short,songs,ids.slice(0,10)).map(s=>s.vid),[ids[10],...ids.slice(0,10)])
})
test('remember actual play only; reload, alternate ids, broken storage',()=>{
 let val=null
 globalThis.localStorage={getItem:()=>val,setItem:(k,v)=>{val=v}}
 const sample=select(songs,'타이틀곡').slice(0,12)
 const vid=sample[0].vid
 notePlaying({phase:'loading',vid});assert.deepEqual(recentSongs(),[])
 notePlaying({phase:'play',vid});notePlaying({phase:'play',vid})
 assert.deepEqual(recentSongs(),[vid])
 const same={...sample[0],vid:'alt'}
 assert.equal(deck([same,...sample.slice(1)],songs,recentSongs()).at(-1).vid,'alt')
 val='not json';assert.doesNotThrow(()=>recentSongs())
 delete globalThis.localStorage
})
