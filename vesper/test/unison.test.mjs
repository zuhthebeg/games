import test from 'node:test'
import assert from 'node:assert/strict'
import {world,player,spawn,lunarRiposte} from '../js/battle.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {ascend} from '../js/carillon.mjs'
import {enthrone} from '../js/martyr.mjs'
import {partner} from '../js/unison.mjs'
import {pack,unpack} from '../js/party.mjs'
import {retryCheckpoint} from '../js/cairn.mjs'
const packet=w=>JSON.parse(JSON.stringify(pack(w,w.events,1)))
function tower(n=2,mask=1,lead=5,pattern=6){
 const w=world()
 for(let i=0;i<n;i++)player(w,'p'+i).relics=[1,3]
 ascend(w,player,spawn)
 const f=w.foes[0]
 Object.assign(f,{x:0,z:0,tx:0,tz:0,phase:'wind',wait:lead,pattern})
 const keys={}
 for(const [i,p] of w.players.entries()){
  p.x=0;p.z=1.35
  if(mask&1<<i)keys[p.id]={dodge:true}
 }
 for(let t=0;t<lead;t++)progress(w,t?{}:keys)
 return w
}
function strike(w,seat,action='slash'){
 const p=w.players[seat]
 Object.assign(p,{x:0,z:1.65,heading:Math.PI,action,age:action==='rush'?3:6,travel:3,victims:[]})
}
test('one partner cashes one opening; all clients see the same seats and remaining ticks',()=>{
 const w=tower(4,5)
 assert.deepEqual(w.run.unison,{mask:5,at:5})
 const b=unpack(packet(w))
 assert.deepEqual(b.players.map(p=>partner(b,p)),[2,0,0,0])
 for(const i of [1,3])strike(w,i)
 let log=[]
 for(let i=0;i<15;i++)log.push(...progress(w,{}))
 assert.deepEqual(log.filter(e=>e.key==='unison').map(e=>e.amount),[88])
 assert.deepEqual(log.filter(e=>e.key==='cut').map(e=>e.amount),[147,59])
 const u=w.run.unison
 assert.equal(u.from,0);assert.equal(u.by,1)
 assert.deepEqual(unpack(packet(w)).run.unison,u)
 assert.equal(retryCheckpoint(w).run.unison,undefined)
 while(w.tick<u.hit+28)progress(w,{})
 assert.equal(w.run.unison,undefined)
})
test('only an ally can follow unless alone; another living seat cannot be bypassed',()=>{
 for(const state of ['solo','down','away','active']){
  const w=tower(state==='solo'?1:2)
  if(state==='down')w.players[1].hp=0
  if(state==='away')w.players[1].away=true
  for(let i=0;i<20;i++)progress(w,{})
  strike(w,0,'rush')
  const u=progress(w,{}).find(e=>e.key==='unison')
  assert.equal(u?.amount,state==='active'?undefined:37,state)
 }
})
test('early rolls, protected hearts, new chants and expired openings never grant a link',()=>{
 assert.equal(tower(2,1,10).run.unison,undefined)
 for(const pattern of [6,9]){
  const w=tower(2,1,9,pattern)
  assert.equal(w.run.unison.mask,1)
  for(let i=0;i<(pattern===6?54:44);i++)progress(w,{})
  assert.equal(w.run.unison,undefined)
 }
 const w=tower()
 delete w.run.unison;w.run.stage=2;w.foes=[]
 enthrone(w,spawn,2)
 Object.assign(w.foes[0],{phase:'wind',pattern:2,wait:1})
 progress(w,{})
 assert.equal(w.run.unison,undefined)
 w.foes.length=1
 Object.assign(w.foes[0],{open:1,phase:'wind',pattern:5,wait:1})
 progress(w,{})
 assert.equal(w.run.unison.mask,1)
})
test('moon reflection, spell and toll do not steal the answer, even on a killing blow',()=>{
 const w=tower()
 const f=w.foes[0],p=w.players[1]
 strike(w,1)
 lunarRiposte(w,p,f)
 assert.equal(w.run.unison.hit,undefined)
 p.action='toll';p.age=30
 progress(w,{})
 assert.equal(w.run.unison.hit,undefined)
 f.hp=1
 lunarRiposte(w,p,f)
 w.foes=[]
 assert.equal(w.run.unison,undefined)
 assert.equal(unpack(packet(w)).foes.length,0)
})
test('reject impossible seats, stages, sources and stale or future credits',()=>{
 const w=tower()
 function reject(change){
  const a=packet(w);Object.assign(a.run.unison,change)
  assert.throws(()=>unpack(a),/unison/)
 }
 for(const mask of [0,4,-1,1.2])reject({mask})
 reject({at:w.tick+1});reject({by:2})
 strike(w,1,'rush');progress(w,{})
 assert.ok(w.run.unison.hit)
 for(const change of [{from:1},{by:2},{hit:5},{hit:7},{from:-1}])reject(change)
 const d=packet(w);d.t+=28
 assert.throws(()=>unpack(d),/unison/)
})
