import assert from 'node:assert/strict'
import {run} from './balance.mjs'
import {encode,decode} from '../wire.mjs'
import {create,step,DT} from '../sim.mjs'
for(const n of [1,2,3,4]){
 let bytes=0,max=0,count=0,ticks=0
 const parts=new Set()
 const r=run(n,1094,0,s=>{
  if(s.stage===3&&s.boss)parts.add(s.part)
  if(++ticks%3)return
  const chunk=encode(s,s.events),remote=decode(chunk,n)
  assert.equal(remote.score,s.score)
  assert(Math.abs(remote.time-s.time)<=.0051)
  assert.equal(remote.players.length,s.players.length)
  assert(remote.players.every((p,i)=>Math.abs(p.x-s.players[i].x)<.006))
  max=Math.max(max,chunk.length);count++;bytes+=chunk.length
 })
 console.log(r,'avg',Math.round(bytes/count),'peak',max)
 assert.equal(parts.size,3);assert.equal(r[3],1);assert(r[4]>=280&&r[4]<540);assert(max<4096)
 assert.equal(run(n,90,-1)[3],-1)
}
for(const bytes of ['','abc','!!!!','A'.repeat(20000)])assert.throws(()=>decode(bytes,1))
const s=create(2);s.time=0;s.players[0].hp=0
for(let i=0;i<72;i++)step(s)
assert(s.players[0].hp>0&&s.players[1].saves===1)
for(const p of s.players)p.hp=0
step(s);assert(!s.reserve&&s.players.every(p=>p.hp))
for(const p of s.players)p.hp=0
step(s);assert.equal(s.over,-1)
const dash=create(1)
dash.time=0;dash.zones.push({x:0,z:6,bx:0,bz:6,r:4,t:DT,d:20})
step(dash,[{x:1,dash:true}]);assert.equal(dash.players[0].hp,100)
console.log('revive, last stand, i-frames, wire and full runs PASS')
assert(dash.events.some(e=>e.k===10)&&dash.score===125)
const arc=create(2);arc.time=0
arc.players.forEach((p,i)=>{p.x=i?3:-3;p.fire=4})
arc.enemies.push({x:0,z:6,hp:35,kind:0,id:40,aim:0,wait:2,flash:1})
for(let i=0;i<17;i++)step(arc)
assert.deepEqual(arc.links,[[0,1]])
assert.equal(arc.enemies.length,0)
arc.players[1].x=13;step(arc)
assert.equal(arc.links.length,0)
arc.players[1].off=1;step(arc)
assert.deepEqual(arc.links,[[0,-1]])
const mods=create(3);mods.time=0;mods.draft=10
step(mods,[{pick:1},{pick:2},{pick:3}])
assert.deepEqual(mods.players.map(p=>[p.power,p.armor,p.amp,p.max]),[[1,0,0,85],[0,1,0,130],[0,0,1,100]])
const timeout=create(1);timeout.time=300;timeout.stage=4;timeout.age=54.99
step(timeout);assert.equal(timeout.over,-1)
console.log('arc kills, link range, fallback drone, upgrades, perfect dodge, extraction timeout PASS')
