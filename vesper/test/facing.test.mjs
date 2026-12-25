import {test} from 'node:test'
import assert from 'node:assert/strict'
import {world,spawn,player,step,previewStep} from '../js/battle.mjs'
import {pack,unpack} from '../js/party.mjs'

for(const maul of [false,true])test('walk attack faces the indicated flank despite a closer pursuer, including locally predicted swings '+maul,()=>{
 let hits=0,wrong=0
 for(let i=0;i<16;i++){
  const w=world(),p=player(w,'me'),a=i*Math.PI/8,x=Math.sin(a),z=Math.cos(a)
  p.maul=maul
  const back=spawn(w,-.96*x,-.96*z,'anvil')
  const front=spawn(w,1.89*x,1.89*z,'anvil')
  const copy=unpack(pack(w,[],1)),q=copy.players[0]
  const input={attack:true,x,z}
  previewStep(copy,q,input)
  step(w,{me:input})
  assert.ok(Math.cos(q.heading-p.heading)>.999)
  for(let n=1;n<23;n++)step(w,{me:input})
  hits+=front.hp<9999;wrong+=back.hp<9999
 }
 assert.deepEqual({hits,wrong},{hits:16,wrong:0})
})
test('neutral, stick drift and an empty facing cone still assist; swings cannot turn mid-cut',()=>{
 for(const z of [0,.11,1]){
  const w=world(),p=player(w,'a')
  spawn(w,0,-1.1,'anvil')
  if(z<1)spawn(w,0,1.5,'anvil')
  step(w,{a:{attack:true,z}})
  assert.ok(Math.cos(p.heading)<-.99)
  spawn(w,0,.95,'anvil')
  for(let n=0;n<16;n++){
   step(w,{a:{attack:true,z:1}})
   assert.ok(Math.cos(p.heading)<-.99)
  }
 }
})
for(const maul of [false,true])test('walk through empty recovery while chasing; stop on release or in melee '+maul,()=>{
 const w=world(),p=player(w,'a')
 p.maul=maul
 const k={x:1,attack:true}
 const a=spawn(w,6,0,'anvil')
 for(let i=0;i<180;i++)step(w,{a:k})
 console.log({maul,x:p.x,damage:9999-a.hp})
 assert.ok(a.hp<9999&&p.x>3.8&&p.x<5.5)
 // Clear the path and release the stick, retaining the attack.
 w.foes.length=0
 const stop=p.x
 for(let n=0;n<48;n++)step(w,{a:{attack:true}})
 assert.equal(p.x,stop)
})
test('all three directed beats reach from normal body contact to the edge of the focus cone',()=>{
 for(const maul of [false,true])for(let chain=0;chain<3;chain++)for(const d of [.38,.8,1.45,2.48]){
  const w=world(),p=player(w,'a')
  Object.assign(p,{maul,link:16,chain:(chain+2)%3})
  spawn(w,0,-.95,'anvil')
  const goal=spawn(w,0,d,'anvil')
  const log=[]
  for(let i=0;i<24;i++)log.push(...step(w,{a:{z:1,attack:true}}))
  assert.ok(log.some(e=>e.key==='cut'&&e.id===goal.id&&e.action===['slash','backhand','cleave'][chain]))
 }
})
