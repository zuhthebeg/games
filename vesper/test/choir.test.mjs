import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cel} from '../js/choir.mjs'
import {world,spawn,player,step} from '../js/battle.mjs'
import {Strikes} from '../js/burst.mjs'
const asset=name=>JSON.parse(readFileSync(new URL('../assets/'+name+'.json',import.meta.url)))
test('strike lands on the first fully extended bill; no damage during raised weapon',()=>{
 const w=world(),a=player(w,'self'),f=spawn(w,0,1)
 let c=[]
 for(let i=0;i<36;i++){
  const blows=step(w).filter(e=>e.key==='hurt').length
  assert.equal(blows,+(i===35));c.push(cel(f,w.tick))
 }
 assert.deepEqual(c.slice(-6),[15,16,16,17,17,18])
 assert.equal(a.hp,107)
})
test('all packed frames fit the atlas and the flash tile',()=>{
 let frames=asset('choir')
 assert.equal(frames.length,8*35)
 for(const [x,y,w,h] of frames)assert.ok(x>0&&y>0&&x+w<=3072&&y+h<=2432&&w<=336&&h<=336)
})
test('dense swing bridges stop at baked tips, leave no recovery trail; debris, corpses and echoes expire',()=>{
 const fx=new Strikes(),w=world(),p=player(w,'self'),frames=asset('warden').slash.frames
 for(let age=1;age<=12;age++){
  let f=frames[Math.round(17*age/25)]
  fx.stamp({...p,action:'slash',age},{f,intervals:17},age/60)
  if(age>=6)assert.ok(Math.abs(fx.trails.get(p.id).at(-1).u*54-f[8])<.001)
 }
 assert.ok(fx.trails.get(p.id).length>8)
 fx.stamp({...p,action:'roll',age:1},{},.22)
 fx.event({key:'cut',action:'cleave',kill:true,x:0,z:0,a:0})
 assert.deepEqual([fx.trails.get(p.id).length,fx.echoes.length,fx.fallen.length],[0,1,1])
 for(let i=0;i<40;i++)fx.tick(1/60)
 assert.deepEqual([fx.echoes.length,fx.fallen.length,fx.bits.length,fx.waves.length],[0,0,0,0])
})

test('hook ribbons stay on the baked hand and tip through every downswing',async()=>{
 const {sockets,sweep}=await import('../js/choir-rig.mjs')
 for(const [d,arc] of sweep.entries()){
  assert.equal(arc.length,25)
  for(let i=0;i<arc.length;i++){
   const {tip:[x,y],grip:[a,b]}=arc[i]
   assert.ok(Math.abs(Math.hypot(x-a,y-b)-49)<1e-8)
   if(i%8)continue
   const frame=15+i/8
   assert.deepEqual([x,y],sockets[d][frame].tip)
   const [,,w,h,X,Y]=asset('choir')[d*35+frame]
   assert.ok(x*1.5>=X&&x*1.5<=X+w&&y*1.5>=Y&&y*1.5<=Y+h)
  }
 }
})
