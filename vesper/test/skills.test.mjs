import {test} from 'node:test'
import assert from 'node:assert/strict'
import {player,spawn,world,step,rushCooldown} from '../js/battle.mjs'
import {Controls,pack,unpack} from '../js/party.mjs'
import {populate} from '../js/encounter.mjs'
test('cantor warns 57 ticks and never moves the mark; lateral escape and perfect dodge',()=>{
 for(const mode of ['stay','run','roll']){
  const w=world(),a=player(w,'a'),c=spawn(w,0,5,'cantor')
  a.x=.5;step(w)
  assert.equal(c.wait,57);assert.equal(c.tx,.5)
  let log=[]
  for(let t=1;t<=57;t++){
   assert.equal(a.hp,120)
   log.push(...step(w,{a:{x:mode==='run'?1:0,dodge:t===54&&mode==='roll'}}))
  }
  assert.equal(log.find(e=>e.key==='impale').x,.5)
  assert.equal(a.hp,mode==='stay'?99:120)
  assert.equal(a.charge,mode==='roll'?25:0)
 }
})
test('plunge locks the distant caster, hits intermediate mobs once, lifts and interrupts',()=>{
 const w=world(),a=player(w,'a')
 const b=spawn(w,1.75,0),c=spawn(w,5,0,'cantor')
 spawn(w,-4,0)
 step(w);assert.equal(c.phase,'wind')
 let events=[]
 for(let i=0;i<22;i++){
  events.push(...step(w,{a:{rush:true}}))
  const snap=unpack(JSON.parse(JSON.stringify(pack(w,w.events,1))))
  assert.equal(snap.players[0].cool,rushCooldown-i)
  assert.ok(Math.abs(snap.foes[1].lift-(c.lift||0))<.001)
 }
 assert.equal(events.filter(e=>e.key==='cut').length,2)
 assert.equal(c.phase,'track')
 assert.equal(c.hp,33);assert.equal(b.hp,42)
 assert.equal(a.x,4);assert.equal(a.charge,10)
 for(let i=0;i<30;i++)step(w)
 assert.equal(c.lift,0);assert.equal(a.hp,120)
})
test('charge cannot go negative, draw interrupts and one peal knocks out only in-range enemies',()=>{
 const w=world(),a=player(w,'a'),f=spawn(w,0,5,'cantor'),far=spawn(w,0,-10)
 a.charge=99;step(w,{a:{toll:true}});assert.equal(a.action,'idle')
 a.charge=100;let events=[]
 for(let i=0;i<30;i++){
  events.push(...step(w,{a:{toll:true,dodge:true,rush:true}}))
  assert.equal(f.hp,72);assert.equal(a.charge,0)
 }
 assert.ok(f.z<1.5);assert.ok(f.lift>0);assert.equal(f.phase,'track')
 for(let i=0;i<21;i++)events.push(...step(w,{a:{toll:true}}))
 assert.equal(events.filter(e=>e.key==='peal').length,1)
 assert.equal(f.hp,0);assert.equal(far.hp,81);assert.equal(a.charge,0)
})
test('skill taps latch for exactly one host frame; invalid ritual marks rejected',()=>{
 let ctrl=new Controls()
 ctrl.set('a',{n:1,toll:true,rush:true},0);ctrl.set('a',{n:2},1)
 assert.ok(ctrl.take('a',10).toll);assert.ok(!ctrl.take('a',11).rush)
 let w=world();player(w,'a');spawn(w,0,0,'cantor');step(w)
 let d=pack(w,w.events,1);d.f[0][11]=null
 assert.throws(()=>unpack(d),/enemy/)
})
test('mixed nave: no free clear by holding J; focus casters + toll wins at all party sizes',()=>{
for(const maul of [true,false]) for(let n=1;n<=4;n++)for(let focus of [false,true]){
  let w=world()
  for(let i=0;i<n;i++)player(w,'p'+i).x=(i-(n-1)/2)*1.25
  for(const p of w.players)p.maul=maul
  populate(w)
  for(let i=0;i<1500&&w.foes.length&&w.players.some(p=>p.hp);i++){
   let inp={}
   for(let p of w.players){
    let f=focus&&w.foes.find(f=>f.kind==='cantor'),d=f?Math.hypot(p.x-f.x,p.z-f.z):0
    inp[p.id]={attack:!d||d<2.5||w.foes.length>n+2,x:d?(f.x-p.x)/d:0,z:d?(f.z-p.z)/d:0,toll:focus&&p.charge>=100}
   }
   step(w,inp)
  }
  assert.equal(w.foes.length===0,focus,'team of '+n)
 }
})
