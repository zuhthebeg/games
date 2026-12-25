import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compact,Governor} from '../js/budget.mjs'
import {start} from '../js/pilgrimage.mjs'
import {pack,unpack} from '../js/party.mjs'
import {world,player} from '../js/battle.mjs'
test('unknown desktop keeps full bakes; budget applies only to sustained rendering costs',()=>{
 assert.equal(compact({}),false)
 assert.equal(compact({deviceMemory:8,connection:{saveData:true}}),true)
 assert.equal(compact({hardwareConcurrency:4,maxTouchPoints:1}),true)
 assert.equal(compact({deviceMemory:4}),true)
 assert.equal(compact({deviceMemory:8}),false)
 const g=new Governor()
 for(let i=0;i<24;i++)assert.equal(g.sample(i===0?123:10,2),false)
 assert.equal(g.cap,2)
 for(let i=0;i<24;i++)assert.equal(g.sample(21,1.25),i===23)
 assert.equal(g.cap,1)
 for(let i=0;i<48;i++)assert.equal(g.sample(35,1),false)
})
test('both weapons retain every socket; all source rectangles fit and have a clear gutter',()=>{
 const load=file=>readFileSync(new URL('../assets/'+file,import.meta.url))
 let count=0
 for(const key of ['warden','maul','choir']){
  const groups=prefix=>{
   const data=JSON.parse(load(prefix+key+'.json'))
   return key==='choir'?{enemy:{file:'choir.webp',frames:data}}:data
  }
  const full=groups(''),small=groups('pocket/')
  const occupied=new Map()
  for(const [k,a] of Object.entries(full)){
   const b=small[k]
   assert.equal(b.frames.length,a.frames.length)
   const bytes=load('pocket/'+b.file)
   assert.equal(bytes.toString('ascii',12,16),'VP8X')
   const w=bytes.readUIntLE(24,3)+1,h=bytes.readUIntLE(27,3)+1
   const boxes=occupied.get(b.file)||[]
   occupied.set(b.file,boxes)
   for(const [i,f] of a.frames.entries()){
    assert.deepEqual(b.frames[i].slice(0,-4),f)
    const [x,y,r,s]=b.frames[i].slice(-4)
    assert.ok(x>=2&&y>=2&&x+r<=w-2&&y+s<=h-2&&r>0&&s>0)
    for(const [l,t,right,bottom] of boxes)assert.ok(x>=right+2||y>=bottom+2||x+r+2<=l||y+s+2<=t)
    boxes.push([x,y,x+r,y+s])
    if(key!=='choir')assert.ok(f[2]<=224&&f[3]<=224)
    count++
   }
  }
 }
 assert.equal(count,1704)
})
test('opening scene is already populated at tick zero, stale empty frame cannot signal victory',()=>{
 const w=world()
 for(let i=0;i<4;i++)player(w,'p'+i)
 w.moon=true;start(w)
 const d=pack(w,[],1)
 assert.equal(unpack(d).foes.length,36)
 d.f=[]
 assert.throws(()=>unpack(d),/incomplete room/)
 d.t=d.run.altar=1
 assert.equal(unpack(d).run.altar,1)
 d.run.altar=0
 for(const p of d.p)p[4]=0
 assert.ok(unpack(d).players.every(p=>!p.hp))
})
