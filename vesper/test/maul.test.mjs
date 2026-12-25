import {test} from 'node:test'
import assert from 'node:assert/strict'
import {world,player,spawn,step,shockRadius} from '../js/battle.mjs'
import {pack,unpack} from '../js/party.mjs'
import {progress,start} from '../js/pilgrimage.mjs'
import {Strikes} from '../js/burst.mjs'

function setup(){
 const w=world(),p=player(w,'p')
 p.maul=true
 return {w,p}
}
test('slow combo: head and haft, one shock even in a crowd, no repeated slam damage',()=>{
 const {w,p}=setup(),events=[]
 spawn(w,0,1.7,'anvil')
 for(let i=0;i<91;i++)events.push(...step(w,{p:{attack:true}}))
 const near=spawn(w,shockRadius,2+p.z,'anvil'),far=spawn(w,-shockRadius-.5,2+p.z,'anvil')
 for(let i=0;i<29;i++)events.push(...step(w,{p:{attack:true}}))
 assert.deepEqual(events.filter(e=>e.key==='motion').map(e=>e.t),[1,36,70])
 assert.deepEqual(events.filter(e=>e.key==='cut').map(e=>e.amount),[37,39,90,90])
 assert.equal(near.hp,9909);assert.equal(far.hp,9999)
 const effects=new Strikes()
 for(const e of events)effects.event(e)
 assert.deepEqual(effects.waves.map(w=>w.key),['quake'])
 assert.equal(effects.waves[0].t,0)
})
test('backhand loft rises and lands, snapshots transmit height not control',()=>{
 const {w,p}=setup(),f=spawn(w,0,1.5)
 p.chain=0;p.link=10
 const samples=[]
 for(let i=0;i<72;i++){
  step(w,{p:{attack:i===0}})
  const peer=unpack(JSON.parse(JSON.stringify(pack(w,w.events,1))))
  samples.push(peer.foes[0].lift)
 }
 const air=samples.filter(n=>n>0)
 assert.equal(air.length,51)
 assert.ok(air[0]<air[5]&&air[5]<air[12]&&air[25]>1.2&&air[25]>air[45])
 assert.equal(f.lift,0)
})
test('quake breaks a raised shield; cancelling it before contact does not',()=>{
 for(const cancel of [false,true]){
  const {w,p}=setup(),f=spawn(w,0,1.6,'smith')
  f.heading=Math.PI;p.link=3;p.chain=1
  for(let i=0;i<33;i++)step(w,{p:{attack:i===0,dodge:cancel&&i===21}})
  assert.equal(f.hp,cancel?198:81)
  assert.equal(f.phase,cancel?'wind':'track')
 }
})
test('weapons follow the player across altars and cannot be changed by combat inputs',()=>{
 const {w,p}=setup();player(w,'b')
 start(w);w.foes=[];progress(w,{})
 progress(w,{p:{pick:2,stage:0,maul:false},b:{pick:1,stage:0,maul:true}})
 assert.equal(w.run.stage,1)
 const msg=pack(w,w.events,1)
 assert.deepEqual(unpack(msg).players.map(p=>p.maul),[true,false])
 msg.p[0][14]=2;assert.throws(()=>unpack(msg),/player/)
})
test('a standard thrall survives the launcher, stays aloft until the finisher',()=>{
 const {w,p}=setup(),f=spawn(w,0,1.7)
 for(let i=0;i<91;i++)step(w,{p:{attack:true}})
 assert.equal(f.hp,5);assert.ok(f.lift>0)
 step(w,{p:{attack:true}})
 assert.equal(f.hp,0);assert.equal(f.lift,0)
 assert.equal(w.events.find(e=>e.key==='cut').amount,118)
})
test('a followup from a sword cannot wake a suspended target in mid-air',()=>{
 const {w,p}=setup(),f=spawn(w,0,1.45)
 f.hp=400;p.link=2
 const b=player(w,'b')
 for(let n=0;n<48;n++){
  step(w,{p:{attack:n===0},b:{attack:n===14}})
  if(n>29)assert.ok(f.stun>0&&f.lift>0)
 }
 assert.equal(f.hp,335)
})
test('hammer head follows the baked arc at all eight headings; no clipped sheet rects',async()=>{
 const {readFile}=await import('node:fs/promises')
 const {default:blows}=await import('../js/maul-arcs.mjs')
 const {depth,tilt,unit}=await import('../js/sprites.mjs')
 const sheets=JSON.parse(await readFile(new URL('../assets/maul.json',import.meta.url)))
 for(const [name,{frames}] of Object.entries(sheets)){
  const count=frames.length/8
  for(let i=0;i<frames.length;i++){
   const [sx,sy,w,h,,,ax,ay,bx,by]=frames[i]
   assert.ok(sx>0&&sy>0&&w>0&&h>0&&sx+w<2048&&sy+h<4096)
   if(!blows[name])continue
   const t=(i%count)/(count-1)*320,lo=Math.floor(t),hi=Math.ceil(t)
   const a=Math.floor(i/count)*Math.PI/4,s=Math.sin(a),c=Math.cos(a)
   const xy=blows[name][lo].map((v,k)=>v+(blows[name][hi][k]-v)*(t-lo))
   for(const [j,x,y] of [[0,ax,ay],[3,bx,by]]){
    const u=(xy[j]*c+xy[j+2]*s)*unit/1000
    const v=((xy[j+2]*c-xy[j]*s)*depth-xy[j+1]*Math.cos(tilt))*unit/1000
    assert.ok(Math.hypot(x-u,y-v)<2,name+':'+i+' delta '+Math.hypot(x-u,y-v))
   }
  }
 }
})
