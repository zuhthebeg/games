import test from 'node:test'
import assert from 'node:assert/strict'
import {world,spawn,player,step} from '../js/battle.mjs'
import {pack,unpack} from '../js/party.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {instinct} from '../js/instinct.mjs'
import {Echo} from '../js/echo.mjs'
import {tombs} from '../js/vigil.mjs'

function lock(w,kind,wait=1){
 return Object.assign(spawn(w,0,0,kind),{phase:'wind',wait,tx:0,tz:0})
}
for(const kind of ['thrall','smith','cantor','wisp','censer','verena','azrael']){
 test(kind+' personal tell agrees with actual damage over a grid, including guest snapshots',()=>{
  let warned=0,safe=0
  for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){
   const w=world(),p=player(w,'a'),f=lock(w,kind)
   p.x=x*.78;p.z=z*.78
   if(kind==='verena')Object.assign(f,{pattern:2,open:1,maxHP:f.hp})
   if(kind==='censer')Object.assign(f,{pattern:1,maxHP:f.hp})
   if(kind==='azrael'){
    Object.assign(f,{pattern:6,maxHP:f.hp})
    p.relics=[1,2];w.run={stage:4,since:0,altar:0,deadline:0,glass:0}
   }
   const tell=instinct(w,p),guest=unpack(pack(w,[],1))
   assert.deepEqual(instinct(guest,guest.players[0]),tell)
   step(w)
   assert.equal(p.hp<120,!!tell,[kind,x,z].join('/'))
   if(tell)warned++;else safe++
  }
  assert.ok(warned&&safe)
 })
}
test('competing locks switch on interrupt, walking out, and the exact authority strike',()=>{
 const w=world(),p=player(w,'a'),a=lock(w,'smith',24),b=lock(w,'cantor',12)
 assert.equal(instinct(w,p).kind,'cantor')
 b.stun=5
 assert.equal(instinct(w,p).kind,'smith')
 b.stun=0;b.tx=2
 assert.equal(instinct(w,p).kind,'smith')
 w.run={stage:0,eclipse:{marks:[{x:0,z:0}],at:7}}
 assert.equal(instinct(w,p).kind,'moon')
 w.tick=7
 assert.equal(instinct(w,p).kind,'smith')
 a.phase='rest';assert.equal(instinct(w,p),undefined)
})
test('only harmful environmental beats reserve the foot dial',()=>{
 const w=world(),p=player(w,'a')
 spawn(w,11,11,'anvil')
 w.run={stage:1,since:0}
 w.tick=33;assert.equal(instinct(w,p),undefined)
 w.tick=104;assert.equal(instinct(w,p).kind,'forge')
 w.run.vent=66;assert.equal(instinct(w,p),undefined)
 delete w.run.vent
 progress(w,{});assert.ok(p.hp<120)
 w.run={stage:3,site:1,chime:44,pulse:1}
 Object.assign(p,tombs[0]);p.iframes=0
 assert.equal(instinct(w,p).kind,'tomb')
 progress(w,{});assert.equal(p.hp,77)
 w.run={stage:3,site:2,chime:45}
 Object.assign(p,tombs[1]);assert.equal(instinct(w,p),undefined)
 w.run={stage:4,scar:{x:p.x,z:p.z,at:109}}
 assert.equal(instinct(w,p).kind,'scar')
 w.run.scar.broken=106;assert.equal(instinct(w,p),undefined)
})
test('roll cue opens for nine ticks, not during lockouts or a stale frame',()=>{
 const w=world(),p=player(w,'a'),f=lock(w,'cantor',26)
 for(const [wait,cue] of [[26,''],[25,'wind'],[10,'wind'],[9,'parry'],[1,'parry']]){
  f.wait=wait
  assert.equal(instinct(w,p).cue,cue)
 }
 f.wait=17
 assert.equal(instinct(w,p,8).cue,'parry')
 assert.equal(instinct(w,p,17).cue,'')
 p.action='toll';assert.equal(instinct(w,p,8).cue,'')
 p.action='roll';assert.equal(instinct(w,p,8).cue,'')
 p.action='idle';p.recover=4;assert.equal(instinct(w,p,8).cue,'')
 w.pause=1;assert.equal(instinct(w,p),undefined)
 w.pause=0;p.hp=0;assert.equal(instinct(w,p),undefined)
})
test('ack lead changes only the guest input cue and resets across a lost signal',()=>{
 const w=world(),a=player(w,'a'),f=lock(w,'cantor',16),echo=new Echo()
 w.sync=[[1,0,0,0,0,0]]
 echo.draw(w,a.id,{},1,0,0,()=>{})
 echo.draw(w,a.id,{},2,150,150,()=>{})
 assert.equal(echo.lead,8)
 const beat=instinct(w,a,echo.lead)
 assert.equal(beat.wait,16);assert.equal(beat.cue,'parry')
 assert.equal(f.wait,16)
 echo.draw(w,a.id,{},3,501,150,()=>{})
 assert.equal(echo.lead,0)
})

import {voice} from '../js/foley.mjs'
import {Strikes} from '../js/burst.mjs'
test('only the dodger gets the silver cel and glass timbre; never on a shrine heal',()=>{
 const w=world(),p=player(w,'a'),q=player(w,'b')
 q.x=5
 lock(w,'cantor')
 const events=step(w,{a:{dodge:true,x:1}})
 const d=pack(w,events,1),e=unpack(d).events.find(e=>e.key==='perfect')
 assert.equal(e.evade,true)
 assert.equal(e.a,1.571)
 for(const who of [p,q]){
  const fx=new Strikes(who.id,true)
  const heal={key:'perfect',x:0,z:0,id:who.id}
  fx.event(heal,who);assert.ok(!fx.glint)
  assert.equal(voice(heal,who),'perfect')
  fx.event(e,who)
  assert.equal(!!fx.glint,who===p)
  assert.equal(voice(e,who),who===p?'glass':'perfect')
  fx.tick(.47);assert.ok(!fx.glint)
 }
 for(const bad of [{key:'guard'},{id:'ghost'},{x:13},{a:null},{evade:1}]){
  assert.throws(()=>unpack({...d,e:[{...e,...bad}]}),/evade/)
 }
})
test('a second confirmed roll can chain after shortened recovery, before the first pose ends',()=>{
 const w=world(),p=player(w,'a')
 lock(w,'cantor')
 step(w,{a:{dodge:true}})
 for(let i=0;i<10;i++)step(w)
 assert.equal(p.action,'roll')
 assert.equal(p.recover,0)
 const next=lock(w,'cantor');next.tz=p.z
 assert.equal(instinct(w,p).cue,'parry')
 step(w,{a:{dodge:true}})
 assert.equal(p.charge,50)
})
