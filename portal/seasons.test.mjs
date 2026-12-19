import {test} from 'node:test'
import assert from 'node:assert/strict'
import {illustration,scenes,monthAt} from './seasons.mjs'

test('KST calendar includes year rollover; no automatic change to preview links',()=>{
  for(let i=0;i<12;i++){
    const boundary=Date.UTC(2027,i,1)-9*3600*1000
    assert.equal(monthAt(new Date(boundary-1)),i||12)
    assert.equal(monthAt(new Date(boundary)),i+1)
    assert.equal(monthAt(new Date(boundary),String(i||12)),i||12)
  }
  for(const bad of ['13','-1','4.5','NaN','0','<svg>','',null])assert.equal(monthAt(new Date('2026-12-15'),bad),12)
})
test('twelve self-contained illustrated scenes have three names and distinct palettes',()=>{
 assert.equal(scenes.length,12)
 for(let i=0;i<3;i++)assert.equal(new Set(scenes.map(s=>s[0][i])).size,12)
 assert.equal(new Set(scenes.map(s=>s[1])).size,12)
 assert.equal(new Set(scenes.map((_,i)=>illustration(i+1))).size,12)
 for(const [i,[names,...palette]] of scenes.entries()){
  assert.equal(names.length,3)
  assert.equal(palette.length,7)
  for(const c of palette)assert.match(c,/^#[0-9a-f]{6}$/i)
  const svg=illustration(i+1)
  assert.match(svg,/^<svg.*viewBox=/)
  assert.doesNotMatch(svg,/undefined|NaN|<script|href=/)
 }
})

import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
test('TV party opens shared modes without changing the solo registry',()=>{
 const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
 const src=read('index.html')
 const apps=JSON.parse(read('apps.json'))
 const definitions=src.slice(src.indexOf('const partyGames ='),src.indexOf('function freshHot('))
 const {partyGames,matchCategory}=runInNewContext(definitions+';({partyGames,matchCategory})')
 const choices=apps.filter(a=>matchCategory(a,'tv'))
 assert.equal(choices.length,6)
 assert.equal(partyGames.party21.path,'/party21/')
 assert.ok(src.includes("mc.href='/partymc/?lang='"))
 assert.match(read('partymc/index.html'),/티오의 파티룸/)
 assert.ok(choices.every(a=>matchCategory(a,'multi')))
 assert.equal(partyGames.flagtrip.path,'/flagtrip/party/')
 assert.ok(choices.some(a=>a.url.endsWith('/flagtrip/')))
 assert.equal(partyGames.pockettable.path,'/pockettable/')
 assert.ok(partyGames.songquiz.dj)
 for (const LANG of ['en','zh-TW']){
   const card=runInNewContext(definitions+';partyCard',{LANG,tt:k=>k})
   for(const [id,mode] of Object.entries({stackeye:'tower',wordheat:'heat',songquiz:'song',flagtrip:'flags',party21:'blackjack',pockettable:'poker'}))
     assert.ok(card(id,'').includes('/partymc/?game='+mode+'&lang='+LANG))
 }
 assert.equal(partyGames.stackeye.path,'/partymc/?game=tower')
 assert.equal(partyGames.wordheat.path,'/partymc/?game=heat')
 for(const game of Object.values(partyGames)){
  if(!game.path.includes('?game='))
  assert.match(read(game.path.slice(1)+'index.html'),/href="(room|table)\.html"/)
  for(const lang of ['ko','zh-TW','en'])assert.equal(game[lang].length,3)
 }
})
