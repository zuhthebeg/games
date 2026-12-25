import {test} from 'node:test'
import assert from 'node:assert/strict'
import {world,spawn,player,step,cooldown} from '../js/battle.mjs'
import {pack,unpack} from '../js/party.mjs'
import {start,progress,furnace,grace} from '../js/pilgrimage.mjs'

function reward(n){
 let w=world()
 for(let i=0;i<n;i++)player(w,'p'+i)
 start(w)
 w.foes=[]
 for(let i=0;i<n+1;i++)spawn(w,0,2,'cantor')
 w.players[0].charge=100
 progress(w,{p0:{toll:true}})
 while(w.foes.length&&w.tick<35)progress(w,{})
 assert.equal(w.run.glass,n+1)
 assert.equal(w.run.altar,31)
 return w
}
test('drops once, picks are personal, stage scoped, irrevocable and snapshots survive JSON',()=>{
 let w=reward(2)
 w.players[1].hp=0
 progress(w,{p0:{pick:99,stage:0},p1:{pick:2,stage:0}})
 assert.equal(w.players[0].pick,undefined)
 progress(w,{p0:{pick:3,stage:-1},p1:{pick:1,stage:0}})
 assert.equal(w.players[1].pick,2)
 assert.equal(w.run.deadline,0)
 progress(w,{p0:{pick:3,stage:0}})
 assert.equal(w.run.stage,1)
 assert.equal(w.players[1].hp,75)
 assert.equal(w.players[0].charge,0)
 assert.equal(cooldown(w.players[1]),89)
 const d=JSON.parse(JSON.stringify(pack(w,[],1))),peer=unpack(d)
 assert.deepEqual(peer.players.map(a=>a.relics),[[3],[2]])
 assert.deepEqual(peer.run,w.run)
 d.g[1][1]=0;assert.throws(()=>unpack(d),/relic/)
 d.g[1][1]=23;assert.throws(()=>unpack(d),/relic/)
})
test('host choice starts grace; disconnected and AFK players do not deadlock',()=>{
 for(const away of [false,true]){
  const w=reward(2)
  w.players[1].away=away
  progress(w,{p0:{pick:1,stage:0}})
  if(!away){
   for(let i=0;i<grace-1;i++)progress(w,{})
   assert.equal(w.run.stage,0)
   progress(w,{})
  }
  assert.equal(w.run.stage,1)
  assert.deepEqual(w.players[1].relics,[1])
  assert.equal(!!w.players[1].away,away)
 }
})
test('the locked hammer may be dodged, shield deflects frontal attacks but not backstabs',()=>{
 for(const side of [1,-1]){
  const w=world(),p=player(w,'a'),f=spawn(w,0,0,'smith')
  f.phase='wind';f.wait=64;p.z=side*1.45
  let log=[]
  for(let i=0;i<25;i++)log.push(...step(w,{a:{attack:true}}))
  assert.equal(log.find(e=>e.amount).amount,side>0?6:34)
  assert.equal(f.phase,side>0?'wind':'track')
 }
 for(const dodge of [false,true]){
  const w=world(),p=player(w,'a'),f=spawn(w,0,0,'smith')
  p.z=1.8;step(w)
  for(let i=0;i<64;i++)step(w,{a:{dodge:dodge&&i===60}})
  assert.equal(p.hp,dodge?120:88)
  assert.equal(f.phase,'rest')
 }
})
test('grates hit once, also punish shield guards, never after transition',()=>{
 let w=world(),p=player(w,'a'),f=spawn(w,0,0,'smith')
 w.run={stage:1,since:10};p.x=1.05
 for(w.tick=11;w.tick<=130;w.tick++)furnace(w)
 assert.equal(p.hp,120);assert.equal(f.hp,156);assert.equal(f.stun,24)
 w.tick=254;p.z=-3;furnace(w);assert.equal(p.hp,96)
})
test('foundry: 1–4, every blessing, active clears vs idle or held J wipe',()=>{
for(const maul of [true,false])for(let n=1;n<=4;n++)for(let pick=1;pick<=3;pick++)for(let mode of ['none','hold','active']){
 let w=world()
 for(let i=0;i<n;i++)player(w,'p'+i).x=(i-(n-1)/2)*1.25
 start(w);w.run.altar=1;w.run.glass=n+1;w.foes=[]
 progress(w,Object.fromEntries(w.players.map(p=>[p.id,{stage:0,pick}])))
  for(const p of w.players)p.maul=maul
 for(let p of w.players){p.hp=97;p.charge=10}
 for(let i=0;i<2500&&w.foes.length&&w.players.some(p=>p.hp);i++){
  let keys={}
  for(let p of w.players){
   let dist=f=>Math.hypot(p.x-f.x,p.z-f.z),weight=f=>dist(f)-(f.kind==='cantor'?6:0)
   let f=w.foes.slice().sort((a,b)=>weight(a)-weight(b))[0],d=dist(f)||1
   keys[p.id]=mode==='none'?{}:mode==='hold'?{attack:true}:{attack:d<2.4||w.foes.length>n+3,x:(f.x-p.x)/d,z:(f.z-p.z)/d,toll:p.charge>=100,rush:d>3&&!p.cool}
  }
  progress(w,keys)
 }
 assert.equal(w.foes.length===0,mode==='active',[n,pick,mode].join(':'))
}
})
test('each blessing changes combat, not just the badge',()=>{
 for(let gift=1;gift<=3;gift++){
  const w=world(),p=player(w,'p')
  p.relics=[gift];p.hp=50
  const f=spawn(w,0,1.4)
  if(gift===1)f.hp=32
  const log=[]
  for(let i=0;i<25;i++)log.push(...step(w,{p:{attack:gift!==2,rush:gift===2}}))
  assert.equal(log.find(e=>e.key==='cut').amount,[0,35,62,26][gift])
  if(gift===1)assert.equal(p.hp,54)
  if(gift===2)assert.equal(p.cool,65)
  if(gift===3){
   assert.equal(p.charge,8)
   p.charge=100
   for(let i=0;i<31;i++)step(w,{p:{toll:true}})
   assert.equal(p.hp,74)
  }
 }
})
