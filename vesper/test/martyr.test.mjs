import {test} from 'node:test'
import assert from 'node:assert/strict'
import {player,world,spawn,step} from '../js/battle.mjs'
import {enthrone,contains} from '../js/martyr.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {pack,unpack} from '../js/party.mjs'

function setup(count){
 const w=world()
 for(let i=0;i<count;i++)player(w,'p'+i).relics=[1,3]
 w.run={stage:2,since:0,altar:0,deadline:0,glass:0}
 enthrone(w,spawn,count)
 return w
}
test('second selection must differ; duplicated or stale clicks cannot launch',()=>{
 const w=world()
 w.tick=500;w.run={stage:1,since:300,altar:450,deadline:0,glass:3}
 const p=player(w,'p');p.relics=[2]
 for(const [pick,stage] of [[2,1],[3,0]])progress(w,{p:{stage,pick}})
 assert.equal(w.run.stage,1)
 progress(w,{p:{stage:1,pick:3}})
 assert.equal(w.run.stage,2)
 assert.deepEqual(w.players[0].relics,[2,3])
 assert.equal(w.foes.length,3)
})
test('censers cannot be dragged, raised, stunned; body rejects damage until both die',()=>{
 const w=setup(1),p=w.players[0],f=w.foes[0]
 p.charge=100
 for(let i=0;i<34;i++)step(w,{p0:{toll:true}})
 assert.equal(f.hp,f.maxHP)
 assert.equal(w.foes[1].x,-3.2);assert.equal(w.foes[1].stun,0)
 assert.equal(w.foes[1].phase,'wind')
 assert.equal(w.foes[1].hp,262)
 w.foes[1].hp=0;step(w);assert.ok(!f.open)
 w.foes[1].hp=0;step(w);assert.equal(f.open,1);assert.equal(f.wait,116)
 p.action='idle';p.z=.6
 for(let i=0;i<18;i++)step(w,{p0:{attack:true}})
 assert.equal(f.hp,f.maxHP-53);assert.equal(f.wait,98)
})
test('warnings use snapshot geometry; damage only on impact and roll can parry',()=>{
 for(let pattern=1;pattern<=5;pattern++)for(let dodge of [true,false]){
  const w=setup(1),p=w.players[0],f=w.foes[0]
  Object.assign(f,{phase:'wind',pattern,wait:8,heading:Math.PI/4,tx:0,tz:0})
  p.x=p.z=pattern===3?2:pattern===1?1:4
  const peer=unpack(JSON.parse(JSON.stringify(pack(w,[],3))))
  assert.equal(contains(peer.foes[0],p),true)
  assert.equal(contains(peer.foes[0],{x:pattern===4?0:6,z:0}),false)
  for(let i=0;i<7;i++)step(w,{p0:{dodge:dodge&&i===5}})
  assert.equal(p.hp,120)
  step(w)
  assert.equal(p.hp,dodge?120:86)
  if(dodge)assert.equal(p.charge,25)
 }
})
test('1–4 keepers: dormant squad wipes, deliberate seal breaks and timed evasion win',()=>{
for(const maul of [true,false]) for(let count=1;count<=4;count++)for(const active of [false,true]){
  const w=setup(count)
  for(const p of w.players)p.maul=maul
  const patterns=new Set()
  while(w.foes.length&&w.players.some(p=>p.hp)&&w.tick<4000){
   const keys={}
   for(const f of w.foes)if(f.pattern)patterns.add(f.pattern)
   if(active)for(const p of w.players){
    const f=w.foes[1]||w.foes[0]
    const d=Math.hypot(p.x-f.x,p.z-f.z)
    const dodge=w.foes.some(a=>a.phase==='wind'&&a.wait<=6&&contains(a,p))
    keys[p.id]={attack:d<=2.35,x:d>2?(f.x-p.x)/d:0,z:d>2?(f.z-p.z)/d:0,dodge,toll:p.charge>=100}
   }
   progress(w,keys)
  }
  assert.equal(!w.foes.length,active,[count,active,w.tick,JSON.stringify(w.foes)].join(':'))
  if(active)assert.ok(patterns.has(3))
 }
})
test('real frames round trip throughout the entire rite; malformed timing rejected',()=>{
 const w=setup(2)
 for(let p of w.players)p.iframes=1000
 for(let tick=1;tick<=900;tick++){
  if(tick===225)w.foes.length=1
  step(w)
  let packet=JSON.parse(JSON.stringify(pack(w,w.events,1)))
  let peer=unpack(packet)
  assert.deepEqual(peer.foes.map(a=>[a.pattern,a.wait,a.phase,a.maxHP]),w.foes.map(a=>[a.pattern,a.wait,a.phase,a.maxHP]))
  if(tick%100===0){
   packet.f[0][6]=-1
   assert.throws(()=>unpack(packet),/enemy rite/)
  }
 }
})
