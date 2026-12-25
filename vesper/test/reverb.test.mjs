import test from 'node:test'
import assert from 'node:assert/strict'
import {world,spawn,player} from '../js/battle.mjs'
import {ascend} from '../js/carillon.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {pack,unpack} from '../js/party.mjs'
import {fuse,linger,reach} from '../js/reverb.mjs'
const wire=w=>JSON.parse(JSON.stringify(pack(w,w.events,1)))
function launch(n=2,pattern=6){
 const w=world()
 for(let i=0;i<n;i++)player(w,String(i)).relics=[1,3]
 ascend(w,player,spawn)
 Object.assign(w.foes[0],{x:0,z:0,tx:0,tz:0,phase:'wind',pattern,wait:1,heading:0})
 for(const [i,p] of w.players.entries())Object.assign(p,{x:i%2?-1:1,z:0})
 return w
}
function advance(w,n){
 for(let i=0;i<n;i++){
  progress(w,{})
  assert.deepEqual(unpack(wire(w)).run.scar,w.run.scar)
 }
}
test('only paired wounds on one slow stroke trigger a single seal',()=>{
 for(const mode of ['single','away','immune','dead','swift','lunar','distant','near']){
  const w=launch(mode==='single'?1:2,mode==='swift'?9:6)
  const b=w.players[1]
  if(mode==='away')b.away=true
  if(mode==='dead')b.hp=0
  if(mode==='immune')b.iframes=3
  if(mode==='distant')b.x=3.4
  if(mode==='lunar'){w.moon=true;w.run.eclipse={at:40,marks:[{x:0,z:0}]}}
  advance(w,1)
  assert.equal(!!w.run.scar,mode==='near',mode)
 }
})
test('exact rim, one blast, diminishing radial displacement and cleanup',()=>{
 const w=launch(4)
 advance(w,1)
 assert.equal(w.events.filter(e=>e.key==='stain').length,1)
 const [a,b,c,d]=w.players
 b.x=-reach;c.x=reach+.001;d.away=true
 advance(w,fuse-1)
 assert.deepEqual(w.players.map(p=>p.hp),[88,88,88,88])
 advance(w,1)
 assert.deepEqual(w.players.map(p=>p.hp),[66,66,88,88])
 assert.equal(w.run.scar.swept,3)
 const bad=wire(w)
 bad.run.scar.swept=16
 assert.throws(()=>unpack(bad),/scar/)
 advance(w,linger)
 assert.equal(w.run.scar,undefined)
 assert.equal(a.repel,undefined)
 assert.ok(Math.abs(a.x-3.886)<1e-6&&Math.abs(b.x+reach+2.886)<1e-6)
 assert.equal(c.x,reach+.001)
})
test('the echo can be rolled, but is not another unison opening',()=>{
 const w=launch()
 advance(w,fuse)
 progress(w,{0:{dodge:true}})
 assert.equal(w.players[0].hp,88)
 assert.equal(w.players[0].perfect,true)
 assert.equal(w.run.unison,undefined)
 assert.equal(w.players[1].hp,66)
})
test('partner answers on contact before the wave even on its last tick',()=>{
 for(const delay of [0,fuse-9]){
  const w=launch(3)
  progress(w,{2:{dodge:true}})
  assert.equal(w.run.unison.mask,4)
  advance(w,delay)
  progress(w,{0:{attack:true}})
  advance(w,8)
  assert.equal(w.run.scar.broken,w.tick)
  assert.equal(w.run.unison.by,0)
  advance(w,linger+fuse-delay)
  assert.deepEqual(w.players.map(p=>p.hp),[88,88,120])
 }
})
test('invalid shape, spoofed cancel and stale clock are refused; retry and kill leave no scar',()=>{
 const w=launch()
 advance(w,1)
 for(const v of [{swept:1},{at:1},{at:2+fuse},{broken:1},{x:13},{z:null}]){
  const d=wire(w);Object.assign(d.run.scar,v)
  assert.throws(()=>unpack(d),/scar/)
 }
 w.foes[0].hp=1
 progress(w,{0:{attack:true}})
 advance(w,8)
 assert.equal(w.foes.length,0)
 assert.equal(w.run.scar,undefined)
 ascend(w,player,spawn)
 assert.equal(w.run.scar,undefined)
})
test('imminent lunar footprints retain priority and the original clock',()=>{
 const w=launch()
 w.moon=true;w.run.nextMoon=5
 advance(w,5)
 assert.equal(w.run.scar,undefined)
 assert.equal(w.run.eclipse.at,62)
})
test('a lethal mirror in the detonation frame clears the effect before the victory snapshot',()=>{
 const w=launch()
 w.players[0].relics=[5,12]
 advance(w,fuse)
 w.foes[0].hp=1
 progress(w,{0:{dodge:true}})
 assert.equal(w.foes.length,0)
 assert.equal(unpack(wire(w)).run.scar,undefined)
})
test('a downed body stays in its rescue circle and a sliding victim can still cancel into a roll',()=>{
 const w=launch()
 w.players[0].hp=46
 advance(w,fuse+1)
 assert.equal(w.run.scar.swept,2)
 assert.equal(w.players[0].hp,0)
 progress(w,{1:{dodge:true,z:1}})
 assert.equal(w.players[1].action,'roll')
 advance(w,12)
 assert.equal(w.players[0].x,1)
 assert.equal(w.players[1].repel,undefined)
})
