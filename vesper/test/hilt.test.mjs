import {test} from 'node:test'
import assert from 'node:assert/strict'
import {world,player,spawn,step,cut,combo,timing} from '../js/battle.mjs'
import {pack,unpack} from '../js/party.mjs'

// Approach a charging thrall or roll into a cantor backed up against the
// boundary. Vary the attack press by a few frames around body contact.
for(const wall of [false,true])test('no empty first swing after crossing a body: '+(wall?'wall roll':'running approach'),()=>{
 let empty=0,count=0,overlaps=0
 for(let i=0;i<8;i++)for(let gap=-5;gap<=5;gap++){
  const w=world(),p=player(w,'a'),a=i*Math.PI/4,x=Math.sin(a),z=Math.cos(a)
  const d=wall?w.bound/Math.max(Math.abs(x),Math.abs(z)):2.5
  const f=spawn(w,d*x,d*z,wall?'cantor':'thrall')
  if(wall){
   p.x=(d-2.8-Math.max(0,gap)*.074)*x;p.z=(d-2.8-Math.max(0,gap)*.074)*z
   for(let n=0;n<24;n++)step(w,{a:{x,z,dodge:n===0}})
  }else for(let n=0;n<28+gap;n++)step(w,{a:{x,z}})
  const distance=Math.hypot(f.x-p.x,f.z-p.z)
  if(distance<.34)overlaps++
  let hits=0
  for(let n=0;n<25;n++)hits+=step(w,{a:{attack:true}}).filter(e=>e.key==='cut').length
  if(!hits)empty++
  assert.ok(hits<=1);count++
 }
 console.log({wall,count,overlaps,empty})
 assert.equal(empty,0)
})
test('grip contact follows the active frames, not a radial damage pulse',()=>{
 for(let i=0;i<16;i++)for(const [index,action] of combo.entries())for(let d of [0,.04,.15,.24,.32,.37]){
  const w=world(),p=player(w,'a'),a=i*Math.PI/8,x=Math.sin(a),z=Math.cos(a)
  Object.assign(p,{heading:a,link:6,chain:(index+2)%3})
  const target=spawn(w,x*d,z*d,'anvil')
  spawn(w,-x*.65,-z*.65,'anvil')
  const log=[]
  for(let j=0;j<timing(p)[action];j++){
   const events=step(w,{a:{attack:true}})
   if(events.length)log.push(...unpack(pack(w,events,1)).events.filter(e=>e.key==='cut'))
  }
  assert.equal(log.length,1,action+' d='+d)
  const [e]=log
  assert.equal(e.id,target.id);assert.equal(e.action,action)
  if(!d)assert.ok(Math.cos(e.a-a)>.999)
  assert.ok(e.edge>=.24*timing(p)[action])
  p.action=action
  assert.equal(cut(p,target,0,19),false)
  assert.equal(cut(p,target,49,70),false)
 }
})

import {voice} from '../js/foley.mjs'
import {contact} from '../js/tempera.mjs'
test('shoulder check leaves the next stroke room and sounds only for its owner',()=>{
 for(const d of [-.16,0,.18,.37,.38,.85]){
  const w=world(),p=player(w,'a'),f=spawn(w,d,0)
  p.heading=Math.PI/2
  const log=[]
  for(let n=0;n<25;n++){
   const es=step(w,{a:{attack:true,x:1}})
   log.push(...unpack(pack(w,es,1)).events.filter(e=>e.key==='cut'))
  }
  const [e]=log
  assert.equal(log.length,1)
  assert.equal(!!e.hilt,d<.38)
  assert.equal(voice(e,p),d<.38?'knock':'shear')
  assert.equal(voice(e,{id:'guest'}),'cut')
  assert.equal(f.hp,55);assert.equal(p.charge,5)
  assert.ok(f.x>.48,'distance '+f.x)
  if(e.hilt){
   assert.ok(Math.abs(contact(e,p).angle)<.01)
   assert.throws(()=>unpack(pack(w,[{...e,hilt:2}],1)),/hilt/)
  }
 }
})

import {Shoulders} from '../js/choir.mjs'
test('occluded thrall retains a shoulder across packets and bends through centre without moving its feet',()=>{
 const posture=new Shoulders(),p={hp:1,x:0,z:0}
 const lean=(x,t,id=1)=>posture.lean(Object.freeze({x,z:.14,id}),p,t,false)
 assert.ok(lean(0,1)>.44);assert.ok(lean(0,1,2)<-.44)
 for(let i=2;i<=10;i++)assert.ok(lean(.018*(-1)**i,i)>.42)
 assert.ok(lean(-.25,11)>0);assert.ok(lean(-.29,14)<0)
 assert.equal(lean(-.87,15),0)
 assert.equal(lean(.22,16,2)>0,true)
 p.hp=0;assert.equal(lean(.22,17,2),0)
 assert.equal(posture.sides.size,0)
})
for(const maul of [false,true])test('both hands clear the full overlap disk during each beat, including off-axis crossings '+maul,()=>{
 const misses=[]
 for(const [i,action] of combo.entries()){
  let dry=0
  for(let j=0;j<72;j++)for(const d of [0,.01,.08,.14,.19,.1999]){
   const w=world(),p=player(w,'a'),a=j*Math.PI/36
   Object.assign(p,{maul,link:3,chain:(i+2)%3})
   const f=spawn(w,d*Math.sin(a),d*Math.cos(a),'anvil')
   for(let t=0;t<timing(p)[action];t++)step(w,{a:{attack:true,z:1}})
   if(f.hp===9999)dry++
  }
  misses.push(dry)
 }
 console.log({maul,misses})
 assert.deepEqual(misses,[0,0,0])
})
