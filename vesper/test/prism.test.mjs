import test from 'node:test'
import assert from 'node:assert/strict'
import {world,spawn,player,wound,step,previewStep} from '../js/battle.mjs'
import {pack,unpack} from '../js/party.mjs'
import {progress,gifts} from '../js/pilgrimage.mjs'
import {enterGarden} from '../js/vigil.mjs'
import {mark,recall} from '../js/cairn.mjs'
const wire=w=>JSON.parse(JSON.stringify(pack(w,w.events,1)))
test('all fifteen pairs equip in either order, survive the wire and cannot stack',()=>{
 assert.equal(gifts.length,6)
 for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){
  const w=world();player(w,'p')
  w.tick=1;w.run={stage:0,since:0,altar:1,glass:2,deadline:0}
  progress(w,{p:{stage:0,pick:a}})
  w.foes=[];w.run.altar=w.tick
  progress(w,{p:{stage:1,pick:b}})
  const remote=unpack(wire(w))
  assert.deepEqual(remote.players[0].relics,a===b?[a]:[a,b])
  if(a!==b){
   const data=wire(w)
   data.g[0][2]=a
   assert.throws(()=>unpack(data),/relic/)
  }
 }
})
test('a sweep discharges once across up to four targets, never the distant fifth, no extra bell charge',()=>{
 for(const maul of [false,true]){
  const w=world(),p=player(w,'p')
  Object.assign(p,{maul,chain:1,link:22,relics:[4]})
  for(const x of [0,3,6,9,-6])spawn(w,x,1.5,'anvil')
  const log=[]
  for(let i=0;i<52;i++)log.push(...step(w,{p:{attack:i===0}}))
  const hits=log.filter(e=>e.key==='arc')
  assert.deepEqual(hits.map(e=>e.id),[1,2,3,4])
  assert.equal(w.foes[4].hp,9999)
  assert.equal(p.charge,5)
  assert.equal(w.foes[1].hp,9999-34)
  assert.equal(w.foes[0].hp,9999-34-(maul?90:58))
 }
})
test('mirror parries once per roll, restores dash and can kill the last cantor during a grate',()=>{
 const w=world(),p=player(w,'p')
 p.relics=[5];p.cool=137
 for(let x of [-.4,.4])Object.assign(spawn(w,x,1.25),{phase:'wind',wait:1,heading:Math.PI})
 step(w,{p:{dodge:true}})
 assert.equal(p.cool,0)
 assert.equal(p.charge,25)
 assert.equal(w.events.filter(e=>e.key==='mirror').length,1)
 assert.deepEqual(w.foes.map(f=>f.hp).sort((a,b)=>a-b),[13,81])
 const d=wire(w)
 unpack(d)
 d.e.find(e=>e.key==='mirror').sx=null
 assert.throws(()=>unpack(d),/beam/)
 w.tick=104;w.foes=[]
 w.run={stage:1,altar:0,glass:0,since:0,deadline:0}
 p.action='idle';p.recover=0
 spawn(w,0,4,'cantor').hp=62
 progress(w,{p:{dodge:true}})
 assert.equal(w.run.altar,105);assert.equal(w.run.glass,1)
 assert.equal(unpack(wire(w)).foes.length,0)
})
test('sun shield is shared but never stacks, respects authority and reduces damage after moon scaling',()=>{
 const w=world(),[p,b,c,d]=['p','b','c','d'].map(k=>player(w,k))
 w.moon=true
 for(const a of [p,b])Object.assign(a,{charge:100,relics:[6]})
 c.away=true;d.hp=0
 const ghost={...p,action:'toll',age:30}
 previewStep(w,ghost,{})
 assert.equal(b.ward,undefined)
 for(let i=0;i<31;i++)step(w,{p:{toll:true},b:{toll:true}})
 assert.equal(w.events.filter(e=>e.key==='aegis').length,2)
 assert.deepEqual(unpack(wire(w)).players.map(a=>a.ward),[18,18,0,0])
 const data=wire(w)
 for(const bad of [[18],[19,0,0,0],[0,0,0,1],[.5,0,0,0],null]){
  data.ward=bad;assert.throws(()=>unpack(data),/ward/)
 }
 p.iframes=0;wound(w,{id:1},p,13)
 assert.equal(p.ward,2);assert.equal(p.hp,120)
 wound(w,{id:1},p,32)
 assert.equal(p.ward,2)
 p.iframes=0;wound(w,{id:1},p,32)
 assert.equal(p.hp,82);assert.equal(p.ward,0)
})
test('only an unblocked smith kill drops the shield, never downgrading an existing ward',()=>{
 for(const heading of [0,Math.PI])for(const ward of [0,18]){
  const w=world(),p=player(w,'p')
  p.ward=ward
  Object.assign(spawn(w,0,1.4,'smith'),{hp:1,heading})
  for(let i=0;i<21&&w.foes.length;i++)step(w,{p:{attack:true}})
  assert.equal(w.foes.length,0)
  assert.equal(p.ward,ward||(heading===0?10:0))
 }
})
test('prism and current shield survive a safe save; reject forged values',()=>{
 let data
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:()=>JSON.stringify(data),setItem:(k,v)=>data=JSON.parse(v)
 }})
 try{
  const w=world();player(w,'p').relics=[4,6]
  enterGarden(w);w.players[0].ward=14;mark(w)
  assert.equal(recall(false).players[0].ward,14)
  assert.deepEqual(recall(false).players[0].relics,[4,6])
  data.ward=-1;assert.equal(recall(false),undefined)
  delete data.ward;assert.equal(recall(false).players[0].ward,0)
  data.relics=[4,7];assert.equal(recall(false),undefined)
 }finally{
  if(old)Object.defineProperty(globalThis,'localStorage',old)
  else delete globalThis.localStorage
 }
})
test('four-player vigil shares recovery but a near-death survivor never trails the revived',()=>{
 for(const moon of [false,true]){
  const w=world();w.moon=moon
  for(let i=0;i<4;i++)player(w,'p'+i).relics=[4,5]
  enterGarden(w)
  Object.assign(w.run,{site:1,pulse:2,glass:2})
  w.players.forEach((p,i)=>p.hp=[0,1,60,118][i])
  progress(w,{})
  assert.deepEqual(w.players.map(p=>p.hp),moon?[21,21,71,120]:[42,42,81,120])
 }
})
