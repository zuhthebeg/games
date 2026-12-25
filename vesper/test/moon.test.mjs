import test from 'node:test'
import assert from 'node:assert/strict'
import {world,player,spawn} from '../js/battle.mjs'
import {start,progress} from '../js/pilgrimage.mjs'
import {pack,unpack} from '../js/party.mjs'
import {paths} from '../js/vigil.mjs'
import {contains} from '../js/martyr.mjs'
import {retryCheckpoint} from '../js/cairn.mjs'
import {radius,warning} from '../js/bloodmoon.mjs'
const wire=w=>JSON.parse(JSON.stringify(pack(w,w.events,2)))
function setup(n=1,maul=false){
 const w=world()
 w.moon=true
 for(let i=0;i<n;i++){
  const p=player(w,'s'+i)
  p.maul=maul
  p.x=(i-(n-1)*.5)*1.25
 }
 start(w)
 return w
}
test('bloodmoon: footprints merge, freeze, skip the fallen & absent and cannot hit twice',()=>{
 const w=setup(4),[a,b,c,d]=w.players
 w.foes=[];spawn(w,10,10,'anvil')
 c.away=true;d.hp=0
 for(let i=0;i<45;i++)progress(w,{})
 const e=w.run.eclipse
 assert.deepEqual(e.marks,[{x:a.x,z:0}])
 assert.equal(e.at,w.tick+warning)
 assert.deepEqual(unpack(wire(w)).run,w.run)
 for(const invalid of [{at:400},{marks:[null]},{marks:[]},{marks:[{x:0,z:50}]},{marks:Array(9).fill({x:0,z:0})}]){
  const data=wire(w)
  Object.assign(data.run.eclipse,invalid)
  assert.throws(()=>unpack(data),/moon/)
 }
 for(let i=0;i<warning;i++)progress(w,{s0:{x:-1}})
 assert.equal(a.hp,120);assert.equal(b.hp,83)
 assert.equal(e.marks[0].x,-1.875)
})
test('two perfect counters break one enemy once; altar snapshots cannot retain expired seals',()=>{
 const w=setup(2)
 w.foes=[]
 const f=spawn(w,0,0,'anvil')
 f.hp=48
 w.players[0].x=-1;w.players[1].x=1
 for(let i=0;i<45;i++)progress(w,{})
 assert.equal(w.run.eclipse.marks.length,2)
 for(let i=0;i<warning;i++)progress(w,{s0:{dodge:i===warning-2},s1:{dodge:i===warning-2}})
 assert.ok(w.players.every(p=>p.hp===120&&p.charge>=25))
 assert.equal(w.events.filter(e=>e.kill).length,1)
 assert.equal(w.run.eclipse,undefined)
 assert.equal(w.run.altar,w.tick)
 for(let i=0;i<120;i++)progress(w,{})
 assert.equal(unpack(wire(w)).moon,true)
})
function act(w,p,active){
 const r=w.run
 if(r.altar)return {stage:r.stage,pick:r.stage===0?1:3}
 if(!active)return {attack:true}
 const dist=f=>Math.hypot(p.x-f.x,p.z-f.z)
 const weight=f=>dist(f)-(f.kind==='cantor'?4:f.kind==='censer'?50:0)
 const f=w.foes.slice().sort((a,b)=>weight(a)-weight(b))[0]||paths(w)[0]
 if(!f)return {}
 const d=dist(f)||.01
 const mark=r.eclipse,reflect=mark&&mark.at>=w.tick&&mark.at-w.tick<=6&&mark.marks.some(m=>dist(m)<=radius)
 const dodge=w.foes.some(e=>e.phase==='wind'&&e.wait<=6&&(e.pattern?contains(e,p):dist(e)<3))
 const walk=d>1.62||!f.kind
 return {x:walk?(f.x-p.x)/d:0,z:walk?(f.z-p.z)/d:0,attack:f.kind&&d<2.54,
  rush:f.kind&&d>3.6,toll:f.kind&&p.charge===100&&(!f.pattern||f.phase==='rest'),dodge:dodge||reflect}
}
test('bloodmoon: full 1–4 player campaign, both weapons, seals parried and hard retry persists',()=>{
 for(const maul of [false,true])for(let n=1;n<=4;n++)for(const active of [false,true]){
  const w=setup(n,maul)
  let counters=0
  while(w.tick<8000&&w.players.some(p=>p.hp)&&!(w.run.stage===4&&!w.foes.length)){
   progress(w,Object.fromEntries(w.players.map(p=>[p.id,act(w,p,active)])))
   const e=w.run.eclipse
   if(e?.at===w.tick&&e.marks.some(m=>m.reflect))counters++
   if(w.tick%49===0){
    const remote=unpack(wire(w))
    assert.deepEqual(remote.run,w.run)
    assert.equal(remote.moon,true)
   }
   if(w.run.stage>=3&&w.tick===w.run.since){
    const copy=retryCheckpoint(w)
    assert.equal(copy.moon,true)
    assert.equal(copy.run.eclipse,undefined)
   }
  }
  const won=w.run.stage===4&&!w.foes.length
  const stats=[maul,n,w.tick,w.run.stage,w.players.map(p=>p.hp),counters]
  if(active&&process.env.STATS)console.log(stats.join(':'))
  assert.equal(won,active,stats.join(':'))
  if(won)assert.ok(counters>0)
 }
})

test('four independent safe slots survive different difficulty, weapon and retry choices',async()=>{
 const {mark,recall}=await import('../js/cairn.mjs')
 const {enterGarden}=await import('../js/vigil.mjs')
 const data=new Map(),old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)
 }})
 try{
  for(let i=0;i<4;i++){
   const w=setup(1,!!(i&1))
   w.moon=i>=2;w.foes=[];w.players[0].relics=[1,3]
   enterGarden(w)
   w.run.lights=i===3?7:i
   mark(w)
  }
  assert.equal(data.size,4)
  for(let i=0;i<4;i++){
   const saved=recall(!!(i&1),i>=2)
   assert.equal(saved.moon,i>=2)
   assert.equal(saved.players[0].maul,!!(i&1))
   if(i===3)assert.equal(saved.run.stage,4)
   else assert.equal(saved.run.lights,i)
   assert.equal(retryCheckpoint(saved).moon,i>=2)
  }
 }finally{
  if(old)Object.defineProperty(globalThis,'localStorage',old)
  else delete globalThis.localStorage
 }
})

test('a simultaneous bite cannot consume the lunar counter, or grant two perfect bonuses',()=>{
 const w=setup(),p=w.players[0]
 w.foes=[]
 const f=spawn(w,0,1.3)
 Object.assign(f,{phase:'wind',wait:1,heading:Math.PI})
 w.run.eclipse={at:1,marks:[{x:0,z:0}]}
 progress(w,{s0:{dodge:true}})
 assert.equal(p.hp,120)
 assert.equal(f.hp,32)
 assert.equal(p.charge,30)
 assert.equal(w.run.eclipse.marks[0].reflect,p.id)
})
