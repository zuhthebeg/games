import test from 'node:test'
import assert from 'node:assert/strict'
import {world,player,spawn} from '../js/battle.mjs'
import {enterGarden,tombs} from '../js/vigil.mjs'
import {retryCheckpoint} from '../js/cairn.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {pack,unpack} from '../js/party.mjs'
import {beneath,rite,knell,wind,interval,half,arm,core,rim,sanctuary} from '../js/knell.mjs'

function setup(site,n=1){
 const w=world(),s=tombs[site-1]
 for(let i=0;i<n;i++)player(w,'p'+i).relics=[2,3]
 enterGarden(w)
 for(const p of w.players)Object.assign(p,{x:s.x,z:s.z})
 progress(w,{})
 for(const f of w.foes)f.stun=900
 return w
}
const wire=w=>JSON.parse(JSON.stringify(pack(w,w.events,1)))
test('cross outline rotates on the second bell, not the second wave',()=>{
 const w=setup(1)
 const s=tombs[0]
 const hit=(x,z)=>beneath(rite(w),s,{x:s.x+x,z:s.z+z})
 assert.ok(hit(0,arm)&&hit(arm,0)&&hit(half-.001,3))
 assert.ok(!hit(0,arm+.001)&&!hit(half+.001,3))
 assert.ok(!hit(2,2))
 w.foes.length=1
 progress(w,{})
 assert.equal(w.run.pulse,2)
 assert.equal(rite(w).left,wind-1)
 w.tick=1+interval
 assert.ok(hit(-2,-2)&&hit(-2,2)&&!hit(3,0)&&!hit(5,5))
})
test('fire reverses annulus to center, never damages during preview or afterglow',()=>{
 const w=setup(3,4),s=tombs[2]
 const dist=[0,core-.001,core+.001,rim+.001]
 for(const [i,p] of w.players.entries())p.x+=dist[i]
 for(let i=0;i<wind-1;i++)progress(w,{})
 assert.deepEqual(w.players.map(p=>p.hp),[120,120,120,120])
 progress(w,{})
 assert.deepEqual(w.players.map(p=>p.hp),[120,120,106,120])
 for(let j=0;j<85;j++)progress(w,{})
 assert.equal(rite(w).left,1)
 assert.ok(beneath(rite(w),s,w.players[0]))
 progress(w,{})
 assert.deepEqual(w.players.map(p=>p.hp),[106,106,106,120])
})
test('two simultaneous perfect dodges return one shared blow; a missed dodge still hurts',()=>{
 const w=setup(1,3),s=tombs[0]
 const victim=spawn(w,s.x+2,s.z)
 victim.stun=90
 for(let i=0;i<wind-1;i++)progress(w,{})
 progress(w,{p0:{dodge:true},p1:{dodge:true}})
 assert.equal(victim.hp,32)
 assert.deepEqual(w.players.map(p=>[p.hp,p.charge]),[[120,25],[120,25],[101,0]])
 assert.equal(w.run.answer,w.tick)
 assert.equal(unpack(wire(w)).run.answer,w.tick)
})
test('one keeper in the incense grants living allies a floor, not a stacking shield, and breaks chanting',()=>{
 const w=setup(2,4),s=tombs[1]
 const [a,b,c,d]=w.players
 a.x+=sanctuary-.001;b.x=0;c.ward=18;d.away=true
 const f=w.foes.find(e=>e.kind==='cantor')
 Object.assign(f,{phase:'wind',wait:9,stun:0})
 w.tick+=wind
 knell(w,s)
 assert.deepEqual(w.players.map(p=>p.ward||0),[12,12,18,0])
 assert.deepEqual([f.phase,f.stun,f.wait],['track',32,0])
 const snapshot=unpack(wire(w))
 assert.deepEqual(snapshot.players.map(p=>p.ward),[12,12,18,0])
 assert.equal(snapshot.events.filter(e=>e.key==='mirror').length,1)
 a.hp=c.hp=0;a.ward=c.ward=b.ward=0
 w.tick+=interval
 knell(w,s)
 assert.equal(b.ward,0)
})
test('blood moon winds between rites and rejoins see the same timing for five cycles',()=>{
 for(let site=1;site<=3;site++){
  const w=setup(site);w.moon=true
  let strikes=0,moons=0
  for(let i=0;i<5*interval;i++){
   w.players[0].iframes=100
   progress(w,{})
   const r=rite(w),moon=w.run.eclipse
   if(r?.left===0)strikes++
   if(moon?.at===w.tick)moons++
   if(r&&r.left>=0)assert.ok(!moon||moon.at<w.tick)
   if(i%23===0)assert.deepEqual(rite(unpack(wire(w))),r)
  }
  assert.equal(strikes,5)
  assert.equal(moons,5)
 }
})
test('site cleanup, retry and stale packets cannot carry a counter into another vigil',()=>{
 const w=setup(2)
 for(let i=0;i<wind;i++)progress(w,{})
 for(const fields of [{chime:-1},{chime:w.tick+1},{answer:.4},{answer:w.tick+1},{chime:undefined}]){
  const d=wire(w);Object.assign(d.run,fields)
  assert.throws(()=>unpack(d),/grave/)
 }
 assert.equal(rite(retryCheckpoint(w)),undefined)
 w.foes=[];progress(w,{})
 w.foes=[];progress(w,{})
 assert.equal(w.run.lights,2)
 assert.ok(!('answer' in w.run)&&!('chime' in w.run))
 assert.deepEqual(unpack(wire(w)).run,w.run)
})
test('clearing the entire first wave between moonrise and impact does not lose future eclipses',()=>{
 const w=setup(1);w.moon=true
 const p=w.players[0];p.iframes=600
 for(let i=0;i<85;i++)progress(w,{})
 const at=w.run.eclipse.at
 w.foes=[]
 progress(w,{})
 assert.equal(w.run.pulse,2)
 for(const f of w.foes)f.stun=500
 while(w.tick<at+interval)progress(w,{})
 assert.equal(w.run.eclipse?.at,w.tick)
})
