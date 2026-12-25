import {slot} from '../js/lanterns.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {world,player,step,wound,spawn,previewStep} from '../js/battle.mjs'
import {pack,unpack} from '../js/party.mjs'
const wire=w=>unpack(JSON.parse(JSON.stringify(pack(w,w.events,1))))
for(const key of ['dodge','toll','rush'])test('first '+key+' never cancels or extends rescue protection',()=>{
 const w=world(),a=player(w,'a'),b=player(w,'b')
 a.hp=0;a.charge=100
 for(let i=0;i<72;i++)step(w)
 assert.equal(wire(w).players[0].grace,100)
 step(w,{a:{[key]:true}})
 assert.equal(a.action,key==='dodge'?'roll':key)
 for(let i=0;i<98;i++)step(w)
 assert.equal(wire(w).players[0].grace,1)
 wound(w,b,a,11);assert.equal(a.hp,54)
 step(w);assert.equal(wire(w).players[0].grace,0)
 wound(w,b,a,11);assert.equal(a.hp,43)
})
test('last helper leaving, interrupted link, simultaneous aid and rejoining downed',()=>{
 const w=world(),a=player(w,'a'),b=player(w,'b'),c=player(w,'c'),d=player(w,'d')
 a.hp=b.hp=0;c.x=1.64999;d.z=1.65
 for(let i=0;i<42;i++)step(w)
 assert.equal(wire(w).players[0].aid,4)
 d.z=0;step(w)
 assert.equal(wire(w).players[1].aid,12)
 assert.equal(b.revive,43)
 c.away=d.away=a.away=true;step(w)
 assert.equal(wire(w).players[1].aid,0)
 assert.equal(b.revive,41)
 assert.equal(a.revive,0)
 c.away=a.away=false;step(w)
 assert.equal(a.revive,1)
 assert.equal(wire(w).players[0].aid,4)
})
test('two freshly revived by one rescuer; no same-tick relay chain by seat order',()=>{
 for(const reverse of [false,true]){
  const w=world(),a=player(w,'a'),b=player(w,'b'),c=player(w,'c'),d=player(w,'d')
  if(reverse)w.players.reverse()
  a.hp=b.hp=c.hp=0;a.x=1.1;b.x=2.4;c.x=-.91
  for(let i=0;i<72;i++)step(w)
  assert.equal(w.events.filter(e=>e.key==='rekindle').length,2)
  assert.equal(b.revive,0)
  step(w);assert.equal(b.revive,1)
 }
})
test('reject invalid seat links, distance, progress and grace',()=>{
 const w=world(),a=player(w,'a'),b=player(w,'b'),c=player(w,'c')
 c.x=3;a.hp=0;step(w)
 for(const aid of [[-1,0,0],[-4,0,0],[-8,0,0],[0,101,0],[1,0,0],[0,-1,0],[0,.5,0],[]]){
  assert.throws(()=>unpack({...pack(w,[],1),aid}),/aid/)
 }
 for(const n of [-1,72,1.5]){
  const d=pack(w,[],1);d.p[0][11]=n
  assert.throws(()=>unpack(d),/aid/)
 }
})
test('three downed seals in one direction clear each other, feet, roster and touch keys',()=>{
 for(const [W,H] of [[320,568],[390,844],[844,390],[1366,768],[568,320]]){
  for(const boss of [true,false])for(let i=0;i<36;i++){
   const top=boss&&W<=740?143:85,bottom=(boss&&W<=740?137:103)+71
   const used=[{x:W/2,y:H/2}]
   for(let j=0;j<3;j++){
    const {x,y}=slot(used,Math.cos(i*.175)*1300,Math.sin(i*.175)*1300,W,H,top,bottom)
    const tag=[W,H,boss,i,j,x,y].join('/')
    assert.ok(y>=top&&y<=H-30&&x>=29&&x<=W-29,tag)
    assert.ok(x>=W*.05+89||y>=bottom,tag)
    assert.ok(x<=W*.95-166||y<=H-(H<=450?186:205),tag)
    assert.ok(used.slice(0,-1).every(a=>Math.hypot(a.x-x,a.y-y)>=38),tag)
   }
  }
 }
})
test('protect the fallen with neutral strikes; directed follow-through remains free',()=>{
 for(const maul of [false,true])for(const directed of [false,true]){
  const w=world(),a=player(w,'a'),b=player(w,'b')
  a.hp=0;b.x=1.58;b.maul=maul
  spawn(w,3.4,0,'anvil')
  for(let i=0;i<72;i++){
   const pose={...b},input={attack:true,x:+directed}
   previewStep(w,pose,input)
   step(w,{b:input})
   assert.equal(b.x,pose.x)
  }
  assert.equal(a.hp,directed?0:54)
  assert.ok(directed?b.x>1.65:b.x<1.65)
 }
})
