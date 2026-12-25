import test from 'node:test'
import assert from 'node:assert/strict'
import {world,player,spawn,step,blast,fuse} from '../js/battle.mjs'
import {enterGarden,paths,roaming,tombs,crossing} from '../js/vigil.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {pack,unpack} from '../js/party.mjs'
import {cel} from '../js/choir.mjs'

function setup(n=2){
 const w=world()
 for(let i=0;i<n;i++){
  const p=player(w,'k'+i)
  p.relics=i%2?[1,2]:[1,3];p.maul=!!(i%2)
 }
 w.run={stage:2,glass:0,since:0,altar:0,deadline:0}
 return w
}
const packet=w=>JSON.parse(JSON.stringify(pack(w,w.events,1)))
test('portal respects the death sequence and ignores disconnected or fallen bodies',()=>{
 const w=setup(3)
 const [a,b,d]=w.players
 b.away=true;d.hp=0
 b.z=d.z=crossing.z
 for(let i=0;i<90;i++){
  progress(w,{})
  assert.equal(unpack(packet(w)).run.stage,2)
  assert.equal(paths(w).length,+(i>=60))
 }
 a.z=crossing.z
 progress(w,{})
 assert.equal(w.run.stage,3)
 assert.ok(w.players.every(p=>p.hp===120))
 assert.deepEqual(w.players.map(p=>[p.maul,p.relics,!!p.away]),[[false,[1,3],false],[true,[1,2],true],[false,[1,3],false]])
 assert.ok(roaming(w))
 for(let i=0;i<500;i++)progress(w,{})
 assert.equal(w.run.lights,0)
 assert.equal(paths(w).length,3)
})
test('simultaneous triggers choose one host encounter, two waves, revive and exclude revisits',()=>{
 const w=setup()
 enterGarden(w)
 w.players.forEach((p,i)=>Object.assign(p,tombs[1-i]))
 progress(w,{})
 assert.equal(w.run.site,1)
 assert.equal(paths(w).length,0)
 assert.equal(w.foes.length,9)
 for(let f of w.foes.filter(a=>a.kind==='thrall'))assert.equal(cel(f,w.tick),24)
 assert.deepEqual(unpack(packet(w)).run,w.run)
 for(let data of [{lights:1},{pulse:0},{site:0},{site:9},{lights:-1}]){
  const d=packet(w);Object.assign(d.run,data)
  assert.throws(()=>unpack(d),/grave/)
 }
 w.foes=[];progress(w,{})
 assert.equal(w.run.pulse,2)
 assert.equal(w.foes.length,7)
 w.players[0].hp=0;w.run.glass=2
 w.foes=[];progress(w,{})
 assert.equal(w.players[0].hp,42)
 assert.equal(w.run.lights,1)
 assert.equal(paths(w).length,2)
 w.players[0].x=0
 progress(w,{})
 assert.equal(w.run.site,0)
})
test('fuse stays anchored, obeys the telegraph radius, can be interrupted or dodged',()=>{
 for(const action of ['hit','interrupt','evade']){
  const w=world(),p=player(w,'p'),q=player(w,'q')
  const a=spawn(w,0,1,'wisp')
  q.z=a.z+blast+.01
  step(w)
  assert.equal(a.wait,fuse)
  for(let i=1;i<=fuse;i++){
   assert.equal(p.hp,120)
   step(w,{p:{attack:action==='interrupt',dodge:action==='evade'&&i===fuse-2}})
  }
  assert.equal(q.hp,120)
  assert.equal(p.hp,action==='hit'?90:120)
  assert.equal(w.events.some(e=>e.key==='slam'),action!=='interrupt')
  if(action==='evade')assert.equal(p.charge,25)
 }
})
test('pilgrims can clear the graveyard in any of six orders with either weapon',()=>{
 for(let n=1;n<=4;n++)for(let maul of [true,false])for(let first=0;first<3;first++)for(let stride of [1,2]){
  const w=setup(n)
  enterGarden(w)
  for(const p of w.players)p.maul=maul
  const seen=[]
  while(w.tick<6000&&w.run.lights!==7&&roaming(w)&&w.players.some(p=>p.hp)){
   const keys={}
   for(let p of w.players){
    const dist=f=>Math.hypot(p.x-f.x,p.z-f.z)
    const score=f=>dist(f)-(f.kind==='cantor'?4:0)
    const f=w.foes.slice().sort((a,b)=>score(a)-score(b))[0]||tombs[(first+seen.length*stride)%3]
    const d=dist(f)
    keys[p.id]={attack:f.kind&&d<=2.4,x:d>1.5?(f.x-p.x)/d:0,z:d>1.5?(f.z-p.z)/d:0,
     rush:f.kind&&d>3.6,toll:f.kind&&p.charge===100,dodge:w.foes.some(e=>e.phase==='wind'&&e.wait<=6&&dist(e)<3)}
   }
   progress(w,keys)
   if(w.run.site&&!seen.includes(w.run.site))seen.push(w.run.site)
   if(w.tick%53===0)assert.deepEqual(unpack(packet(w)).run,w.run)
  }
  assert.equal(w.run.lights,7,[n,maul,first,stride,w.tick].join(':'))
  assert.deepEqual(seen,[0,1,2].map(i=>(first+i*stride)%3+1))
 }
})

import {mark,recall} from '../js/cairn.mjs'
test('saves are per weapon, never mid-fight or shared; bad storage fails closed',()=>{
 const data=new Map(),old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)
 }})
 try{
  const w=setup(1),party=setup(3)
  enterGarden(party);mark(party)
  assert.equal(data.size,0)
  enterGarden(w);mark(w)
  assert.equal(recall(false).run.lights,0)
  assert.ok(!recall(true))
  const p=w.players[0]
  p.maul=true;p.hp=48;p.charge=88;w.run.lights=2
  mark(w)
  assert.equal(recall(true).run.lights,2)
  assert.equal(recall(true).players[0].hp,48)
  Object.assign(p,tombs[0])
  progress(w,{});p.hp=5;mark(w)
  assert.equal(recall(true).players[0].hp,48)
  const key=[...data.keys()].at(-1)
  for(const value of ['null','bad','{"hp":1,"charge":2,"lights":7,"relics":[1,2]}','{"hp":120,"charge":1,"lights":1,"relics":[1,1]}']){
   data.set(key,value)
   assert.ok(!recall(true))
  }
  assert.equal(recall(false).players[0].hp,120)
 }finally{
  if(old)Object.defineProperty(globalThis,'localStorage',old)
  else delete globalThis.localStorage
 }
})
test('last lantern and last keeper dying together is a valid remote defeat, not a cleared site',()=>{
 const w=setup()
 enterGarden(w)
 w.run.site=2;w.run.pulse=2;w.run.chime=0
 const [p,q]=w.players
 p.hp=23;q.hp=0
 Object.assign(spawn(w,p.x,p.z,'wisp'),{phase:'wind',wait:1})
 progress(w,{})
 const b=unpack(packet(w))
 assert.equal(b.foes.length,0)
 assert.equal(b.run.lights,0)
 assert.ok(b.players.every(a=>!a.hp))
})
