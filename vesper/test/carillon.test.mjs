import test from 'node:test'
import assert from 'node:assert/strict'
import {player,world} from '../js/battle.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {paths,roaming} from '../js/vigil.mjs'
import {retryCheckpoint} from '../js/cairn.mjs'
import {contains,moves} from '../js/martyr.mjs'
import {pack,unpack} from '../js/party.mjs'
const wire=w=>JSON.parse(JSON.stringify(pack(w,w.events,3)))
function setup(count=1,maul=false){
 const w=world()
 for(let i=0;i<count;i++){
  const p=player(w,'p'+i)
  p.relics=[1,3];p.maul=maul
 }
 w.run={stage:3,since:0,glass:0,altar:0,deadline:0,site:0,lights:7,pulse:0}
 assert.equal(paths(w)[0].name,'심부로')
 assert.ok(roaming(w))
 progress(w,{})
 assert.equal(w.run.stage,4)
 assert.ok(!roaming(w))
 return w
}
test('three lit graves lead to the bell, failed parties re-enter with fresh timers and distinct relics',()=>{
 const w=setup(3)
 w.players[1].maul=true
 w.players[1].relics=[2,1]
 w.players[2].away=true
 for(let i=0;i<1400&&w.players.some(p=>p.hp&&!p.away);i++)progress(w,{})
 assert.ok(w.players.every(a=>!a.hp||a.away))
 const r=retryCheckpoint(w)
 assert.deepEqual(r.players.map(p=>p.relics),[[1,3],[2,1],[1,3]])
 assert.equal(r.players[1].maul,true)
 assert.ok(r.players[2].away)
 assert.equal(r.foes[0].hp,setup(2).foes[0].hp)
 assert.equal(r.tick,0)
 assert.deepEqual(unpack(wire(r)).run,r.run)
 for(const [i,val] of [[13,4],[13,11],[14,3],[10,14100]]){
  const d=wire(r);d.f[0][i]=val
  assert.throws(()=>unpack(d),/rite/)
 }
 w.run.stage=3;w.run.lights=6
 assert.equal(retryCheckpoint(w).run.lights,6)
})
test('floor-locked strikes: beam gaps, eclipse eye, parry and landing match serialized shape',()=>{
 for(let pattern=6;pattern<=10;pattern++)for(let dodge of [true,false]){
  const w=setup(),p=w.players[0],f=w.foes[0]
  Object.assign(f,{pattern,phase:'wind',wait:6,tx:0,tz:0,heading:0,open:2})
  p.x=2;p.z=0
  const peer=unpack(wire(w)).foes[0]
  assert.ok(contains(peer,p))
  assert.ok(!contains(peer,pattern===8?{x:1.75,z:0}:{x:7,z:3}))
  for(let i=0;i<5;i++)progress(w,{p0:{dodge:dodge&&i===3}})
  assert.equal(p.hp,120)
  progress(w,{})
  assert.equal(p.hp,dodge?120:120-moves[pattern].damage)
  if(dodge)assert.equal(p.charge,75)
  if(moves[pattern].leap)assert.equal(f.z,0)
 }
})
test('both weapons, one to four: idle and basic-only fail, timed counterattacks win through three phases',()=>{
 for(const maul of [false,true])for(let n=1;n<=4;n++)for(const mode of [0,1,2]){
  const w=setup(n,maul),phases=new Set()
  while(w.foes.length&&w.players.some(a=>a.hp)&&w.tick<4200){
   const f=w.foes[0],input={}
   phases.add(f.open)
   for(const p of w.players){
    const d=Math.hypot(f.x-p.x,f.z-p.z)
    input[p.id]=mode<2?{attack:mode===1}:{
     attack:d<=2.4,x:d>1.65?(f.x-p.x)/d:0,z:d>1.65?(f.z-p.z)/d:0,
     dodge:f.phase==='wind'&&f.wait<8&&contains(f,p),toll:p.charge===100&&f.phase==='rest'
    }
   }
   progress(w,input)
   if(w.tick%30===0)unpack(wire(w))
  }
  assert.equal(!w.foes.length,mode===2,[maul,n,mode,w.tick,w.foes[0]?.hp].join(':'))
  if(mode===2)assert.equal(phases.size,3)
 }
})
test('the cast locks one keeper’s footprints, skips disconnected targets, and cannot be stun-looped',()=>{
 const w=setup(4),f=w.foes[0],[a,b,c,d]=w.players
 a.away=true;b.hp=0;b.x=11
 for(let i=0;i<85;i++)progress(w,{})
 assert.equal(f.pattern,6)
 assert.deepEqual([f.tx,f.tz],[c.x,c.z])
 const x=c.x
 for(let i=0;i<65;i++)progress(w,{p2:{x:-1}})
 assert.equal(f.x,x)
 assert.equal(c.hp,120)
 assert.equal(d.hp,88)
 for(let i=0;i<260&&f.pattern!==7;i++)progress(w,{p3:{attack:true}})
 assert.equal(f.pattern,7)
 assert.equal(f.stun,0)
 assert.ok(f.hp<f.maxHP)
 const angle=f.heading
 for(let i=0;i<59;i++)progress(w,{p3:{x:1}})
 assert.equal(f.heading,angle)
 assert.equal(f.wait,1)
 assert.deepEqual(unpack(wire(w)).foes.map(a=>a.pattern),[7])
})

test('diving shell follows the same smoothstep after a snapshot; damage only on impact',async()=>{
 const {blend}=await import('../js/party.mjs')
 for(const pattern of [6,9])for(const moon of [false,true]){
  const w=setup(),p=w.players[0],f=w.foes[0]
  w.moon=moon
  Object.assign(f,{pattern,x:-10,z:11,phase:'wind',tx:p.x,tz:p.z,wait:26})
  let prev=unpack(wire(w)),audio=0
  for(let t=25;t>=0;t--){
   progress(w,{})
   audio+=w.events.filter(e=>e.key==='swoop').length
   const next=unpack(wire(w)),peer=next.foes[0],pose=blend(prev,next,.5).foes[0]
   const k=Math.max(0,Math.min(1,(t-4)/20)),r=k*k*(3-2*k)
   assert.ok(Math.abs(peer.x+10*r)<.001&&Math.abs(peer.z-(p.z+(11-p.z)*r))<.001)
   assert.equal(peer.tx,0)
   assert.equal(p.hp===120,t!==0)
   if(t===0){
    assert.equal(pose.stroke,undefined)
    assert.equal(pose.wait,Math.ceil((moon?.76:1)*moves[pattern].rest))
   }else assert.equal(pose.stroke,t+.5)
   prev=next
  }
  assert.equal(audio,1)
 }
})
test('an incoming attack does not lunge a stationary keeper into the red circle',()=>{
 const w=setup(),f=w.foes[0],p=w.players[0]
 Object.assign(f,{pattern:9,x:2.2,z:p.z,phase:'wind',tx:3.05,tz:p.z,wait:24})
 for(let i=0;i<24;i++)progress(w,{p0:{attack:true}})
 assert.equal(p.x,0)
 assert.equal(p.hp,120)
})
test('phase change and the last bronze wings are available on both sides of the wire',()=>{
 const w=setup(),f=w.foes[0]
 f.hp=1;f.wait=1;f.z=2
 progress(w,{})
 assert.equal(f.open,2)
 assert.equal(unpack(wire(w)).run.wings,w.tick)
 const d=wire(w)
 d.run.wings++
 assert.throws(()=>unpack(d),/wings/)
 for(let i=0;i<30&&w.foes.length;i++)progress(w,{p0:{attack:true}})
 const event=unpack(wire(w)).events.find(e=>e.kill)
 assert.equal(event.open,2)
})
