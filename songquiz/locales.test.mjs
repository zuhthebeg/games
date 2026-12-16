import test from 'node:test'
import assert from 'node:assert/strict'
import {language} from './lang.mjs'
import {Room} from './game.mjs'
import {shelves} from './topics.mjs'
import {initBreak} from './break.mjs'
test('three languages select the same 41 canonical themes',()=>{
 const topics=new Set(Object.values(shelves).flat())
 assert.equal(topics.size,41)
 for(const locale of ['ko','en','zh-TW']){
  const {t,canonical}=language(locale)
  for(const k of [...topics,...Object.keys(shelves)]){
   assert.equal(canonical(t(k)),k)
   if(locale!=='ko')assert.doesNotMatch(t(k),/[가-힣]/)
  }
 }
})
test('DJ phone can trigger halftime, but only display can resume and only once',()=>{
 const r=new Room()
 r.command({op:'join',name:'A'},'a',1)
 r.command({op:'assign',name:'A'},null,2)
 r.command({op:'start',topic:'댄스',halftime:true,queue:Array.from({length:7},()=>({answer:0,vid:'example',choices:[1,2,3,4]}))},null,3)
 for(let i=1;i<=5;i++){
  const t=4000+i*10
  r.command({op:'playing',id:i},null,t)
  r.command({op:'guess',id:i,pick:0},'a',t+1)
  r.command({op:'next',id:i},'a',t+2)
 }
 assert.equal(r.phase,'break')
 assert.equal(r.view('a',5000).answer,undefined)
 assert.equal(r.view(null,5000).vid,undefined)
 assert.ok(r.command({op:'resume',id:5},'a',5000))
 r.command({op:'next'},null,5001)
 assert.equal(r.phase,'break')
 r.command({op:'resume',id:5},null,6000)
 r.command({op:'resume',id:5},null,6001)
 assert.equal(r.id,6)
 assert.equal(r.phase,'loading')
 assert.equal(r.people[0].score,5)
})
test('blocked SDK, no fill, double callback and SDK exceptions all advance once',()=>{
 globalThis.window={}
 globalThis.document={createElement:()=>({dataset:{}}),head:{append(){}}}
 try{
  const request=initBreak(),q=window.adsbygoogle
  let n=0
  request(()=>n++);assert.equal(n,1)
  q[0].onReady()
  request(()=>n++);q[1].adBreakDone();assert.equal(n,2)
  request(()=>n++);q[2].beforeAd();assert.equal(n,2)
  q[2].afterAd();q[2].adBreakDone();assert.equal(n,3)
  q.push=()=>{throw Error('unavailable')}
  request(()=>n++);assert.equal(n,4)
 }finally{delete globalThis.window;delete globalThis.document}
})
