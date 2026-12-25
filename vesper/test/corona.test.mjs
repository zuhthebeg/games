import test from 'node:test'
import assert from 'node:assert/strict'
import {player,world,spawn,step,previewStep} from '../js/battle.mjs'
import {pack,unpack} from '../js/party.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {enterGarden} from '../js/vigil.mjs'
import {mark,recall,retryCheckpoint} from '../js/cairn.mjs'
import {family} from '../js/corona.mjs'
const packet=w=>JSON.parse(JSON.stringify(pack(w,w.events,1)))
test('forge consumes the second choice, never the first, validates family, glass and replicated pick',()=>{
 for(let i=1;i<=6;i++){
  const w=world();player(w,'a');player(w,'b')
  w.tick=4;w.run={stage:0,since:0,altar:4,glass:5,deadline:0}
  const pick=family(i)
  progress(w,{a:{stage:0,pick}})
  assert.equal(w.players[0].pick,undefined)
  progress(w,{a:{stage:0,pick:i},b:{stage:0,pick:1}})
  w.foes=[];w.run.altar=w.tick;w.run.glass=2
  const choose={a:{stage:1,pick}}
  progress(w,choose)
  assert.equal(w.players[0].pick,undefined)
  w.run.glass++
  for(const id of [family(i+1),i,10,14,'11',NaN]){
   progress(w,{a:{stage:1,pick:id}})
   assert.equal(w.players[0].pick,undefined)
  }
  progress(w,choose)
  const d=packet(w)
  assert.equal(unpack(d).players[0].pick,pick)
  d.run.glass=0;assert.throws(()=>unpack(d),/relic/)
  progress(w,{b:{stage:1,pick:2}})
  assert.deepEqual(unpack(packet(w)).players.map(a=>a.relics),[[i,pick],[1,2]])
  const bad=packet(w);bad.g[0][2]=family(i+1)
  assert.throws(()=>unpack(bad),/relic/)
  enterGarden(w)
  assert.deepEqual(retryCheckpoint(w).players[0].relics,[i,pick])
 }
})
test('all six crown builds restore and mismatched families are not loadable',()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 let data
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  setItem:(k,v)=>data=JSON.parse(v),getItem:()=>JSON.stringify(data)
 }})
 try{
  for(let i=1;i<=6;i++){
   const w=world();player(w,'a').relics=[i,family(i)]
   enterGarden(w);mark(w)
   assert.deepEqual(recall(false).players[0].relics,[i,family(i)])
   data.relics[0]=i%6+1
   assert.equal(recall(false),undefined)
  }
 }finally{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage}
})
test('finisher shoots even on a missed swing, exactly once and with no free charge or recursive chain',()=>{
 for(const maul of [true,false]){
  const w=world(),p=player(w,'a')
  Object.assign(p,{maul,relics:[4,11],heading:0,link:20,chain:1})
  for(const [x,z] of [[0,5],[.95,6.8],[0,8.4],[1.5,6],[0,-4]])spawn(w,x,z,'anvil')
  const log=[]
  for(let n=0;n<53;n++){
   log.push(...step(w,{a:{attack:n===0}}))
   if(w.events.some(e=>e.key==='thorn')){
    const d=packet(w);unpack(d);d.e.find(e=>e.key==='thorn').sx=null
    assert.throws(()=>unpack(d),/crown/)
   }
  }
  assert.deepEqual(w.foes.map(f=>9999-f.hp),[46,46,0,0,0])
  assert.equal(log.filter(e=>e.key==='thorn').length,1)
  assert.equal(p.charge,0)
 }
})
test('the return slash requires finishing the rush, follows actual movement and has no feather bonus',()=>{
 for(const cancel of [true,false]){
  const w=world(),p=player(w,'a')
  Object.assign(p,{relics:[2,12],z:9})
  spawn(w,0,10.8,'anvil')
  const log=[]
  for(let i=0;i<22;i++)log.push(...step(w,{a:{rush:!i,dodge:cancel&&i===14}}))
  assert.deepEqual(log.filter(e=>e.key==='cut').map(e=>e.amount),cancel?[62]:[62,72])
  assert.equal(p.charge,5)
  if(!cancel)assert.deepEqual(log.filter(e=>e.key==='returning').map(e=>[Math.round(e.z*1000),e.sz]),[[11300,9]])
  previewStep(w,{...p,action:'rush',origin:null,age:17},{})
 }
})
test('second peal heals living allies including distant ones, cannot resurrect or refill charge',()=>{
 const w=world(),[a,b,c,d]=['a','b','c','d'].map(k=>player(w,k))
 Object.assign(a,{relics:[3,13],charge:100,hp:60})
 b.z=-11;b.hp=85;c.hp=0;c.x=8;d.away=true;d.hp=50
 spawn(w,0,3,'anvil');spawn(w,0,7,'anvil')
 for(let i=0;i<43;i++)step(w,{a:{toll:true}})
 assert.equal(a.hp,84);assert.equal(b.hp,85)
 previewStep(w,{...a},{})
 assert.equal(b.hp,85)
 step(w)
 assert.deepEqual(w.players.map(p=>p.hp),[98,99,0,50])
 assert.deepEqual(w.foes.map(f=>9999-f.hp),[144,0])
 assert.equal(a.charge,0)
 assert.equal(unpack(packet(w)).events.filter(e=>e.key==='chalice').length,1)
})
test('chorus heals once in a stroke, stacks damage only, advertises actual recovery',()=>{
 const w=world()
 for(const id of ['a','b','c','d'])Object.assign(player(w,id),{relics:[6,13],hp:id==='a'?119:40,action:'toll',age:43})
 spawn(w,1,1,'anvil')
 step(w)
 assert.equal(w.foes[0].hp,9999-48*4)
 assert.deepEqual(w.players.map(p=>p.hp),[120,54,54,54])
 const d=packet(w)
 assert.deepEqual(unpack(d).events.filter(e=>e.key==='mercy').map(e=>e.heal),[1,14,14,14])
 d.e.find(e=>e.key==='mercy').heal=28
 assert.throws(()=>unpack(d),/heal/)
 w.tick+=47;w.players[0].age=43;step(w)
 assert.equal(w.players[1].hp,68)
})
