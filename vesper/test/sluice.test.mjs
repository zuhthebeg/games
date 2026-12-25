import test from 'node:test'
import assert from 'node:assert/strict'
import {player,world,spawn} from '../js/battle.mjs'
import {progress,furnace} from '../js/pilgrimage.mjs'
import {pack,unpack} from '../js/party.mjs'
import {sockets,cooled,plating} from '../js/sluice.mjs'

const packet=w=>JSON.parse(JSON.stringify(pack(w,w.events,1)))
const place=(p,i)=>{[p.x,p.z]=sockets[i]}
function setup(){
 const w=world()
 w.run={stage:1,since:8,glass:0,altar:0,deadline:0}
 w.tick=10
 const a=player(w,'a'),b=player(w,'b')
 a.relics=[1];b.relics=[4]
 const f=spawn(w,1.9,0,'smith')
 return {w,a,b,f,r:w.run}
}
test('last valid frame switches heat to ice, doubles damage, never hurts a distant ally',()=>{
 for(const t of [104,105]){
  const {w,a,b,f,r}=setup()
  place(b,1)
  const g=spawn(w,0,5,'smith'),edge=spawn(w,2.19,0)
  w.tick=t+r.since
  furnace(w,{b:{x:1}})
  if(t===104){w.tick++;furnace(w)}
  const cold=t===104
  assert.equal(cooled(r,w.tick),cold)
  assert.equal(a.hp,cold?120:96)
  assert.equal(g.hp,cold?114:156)
  assert.equal(f.hp,cold?114:198)
  assert.equal(edge.hp,81)
  assert.equal(r.glass,+cold)
  assert.deepEqual(unpack(packet(w)).run,r)
 }
})
test('standing reserve, spent valve and party tie break give at most three shards and 18 ward',()=>{
 const {w,a,b,r}=setup()
 place(a,0);place(b,1)
 a.z+=.21
 furnace(w,{a:{x:1},b:{z:1}})
 assert.equal(r.socket,1)
 assert.equal(w.events.filter(e=>e.key==='quench').length,1)
 for(w.tick++;w.tick<=r.since+138;w.tick++)furnace(w)
 assert.equal(r.glass,1)
 furnace(w)
 assert.equal(r.socket,0)
 assert.equal(r.glass,2)
 w.tick=r.since+278
 furnace(w,{b:{x:1}})
 assert.equal(r.glass,2)
 place(b,2);furnace(w,{b:{z:-1}})
 assert.equal(r.glass,3)
 assert.equal(plating(r),18)
 w.foes=[];r.altar=w.tick
 for(let i=0;i<180;i++)progress(w,{})
 assert.deepEqual(unpack(packet(w)).run,r)
 progress(w,{a:{stage:1,pick:11},b:{stage:1,pick:2}})
 assert.equal(w.run.stage,2)
 assert.deepEqual(unpack(packet(w)).players.map(p=>p.ward),[18,18])
 assert.equal(plating(w.run),0)
})
test('preserve launch stun, interrupt local casts, do not erase remote attacks or reward automatic lunges',()=>{
 const {w,b,r}=setup()
 place(b,1)
 const caster=spawn(w,3.7,4,'cantor'),other=spawn(w,-3.7,4,'cantor')
 const high=spawn(w,3.8,4)
 high.stun=34
 for(const f of [caster,other]){f.phase='wind';f.wait=4}
 for(const state of [{away:true},{away:false,hp:0},{hp:120,action:'slash'}]){
  Object.assign(b,state)
  furnace(w,b.hp&&!b.away?{}:{b:{x:1}})
  assert.equal(r.glass,0)
 }
 b.action='roll'
 furnace(w)
 assert.equal(r.glass,1)
 assert.equal(caster.phase,'track');assert.equal(caster.stun,22)
 assert.equal(other.wait,4);assert.equal(high.stun,34)
})
test('reject impossible, future, cross-room or repeated discharges on the wire',()=>{
 const {w,a}=setup()
 place(a,2);furnace(w,{a:{x:1}})
 const d=packet(w)
 unpack(d)
 for(const patch of [{socket:3},{socket:1},{valves:7,glass:3},{vent:11},{vent:7},{vent:113},{glass:0},{stage:0},{valves:8},{socket:null}]){
  assert.throws(()=>unpack({...d,run:{...d.run,...patch}}),/sluice/)
 }
})
test('ice burst has distinct fragments and cannot steal the local hit stop',async()=>{
 const {Strikes}=await import('../js/burst.mjs')
 const {w,a,b,r}=setup()
 place(b,1);b.action='run'
 furnace(w)
 w.tick=r.since+105;furnace(w)
 const fx=new Strikes(a.id)
 for(const e of w.events)fx.event(e,a)
 assert.equal(fx.stop,0);assert.equal(fx.shake,0)
 assert.ok(fx.bits.some(p=>p.col==='#65f5ff'))
})
