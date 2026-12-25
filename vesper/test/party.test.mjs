import {test} from 'node:test'
import assert from 'node:assert/strict'
import {world,player,spawn,step} from '../js/battle.mjs'
import {Controls,pack,unpack,blend} from '../js/party.mjs'
test('remote tap and dodge survive a burst once; stale, malformed and state fields ignored',()=>{
 const keys=new Controls()
 keys.set('a',{n:1,attack:true,dodge:true},0)
 keys.set('a',{n:3,attack:false,x:999,z:NaN,hp:999},1)
 keys.set('a',{n:2,x:-1},2)
 assert.deepEqual(keys.take('a',12),{x:1,z:0,attack:true,dodge:true})
 assert.deepEqual(keys.take('a',13),{x:1,z:0,attack:false,dodge:false})
 assert.deepEqual(keys.take('a',302),{})
})
test('rescue needs a present helper, decays when separated and gives temporary protection',()=>{
 const w=world(),a=player(w,'a'),b=player(w,'b')
 a.hp=0
 for(let i=0;i<60;i++)step(w)
 assert.equal(a.revive,60)
 b.away=true
 for(let i=0;i<10;i++)step(w)
 assert.equal(a.revive,40)
 b.away=false;b.x=2
 step(w);assert.equal(a.revive,38);b.x=0
 for(let i=0;i<34;i++)step(w)
 assert.equal(a.hp,54);assert.equal(a.iframes,100)
 assert.equal(w.events[0].key,'rekindle')
})
test('four-way input, compact snapshots and interpolation never rewrite host state',()=>{
 const w=world()
 for(let i=0;i<4;i++)player(w,'p'+i).x=i
 for(let i=0;i<30;i++)spawn(w,i%6-3,3+Math.floor(i/6))
 let before=unpack(pack(w,[],3))
 step(w,{p0:{x:-1},p1:{attack:true},p2:{dodge:true},p3:{z:1}})
 let wire=JSON.stringify(pack(w,w.events,3)),after=unpack(JSON.parse(wire))
 assert.ok(wire.length<2500)
 assert.deepEqual(after.players.map(a=>a.action),['run','slash','roll','run'])
 let half=blend(before,after,.5)
 assert.equal(half.players[0].x,-.037);assert.equal(after.players[0].x,-.074)
 assert.equal(after.events.length,2)
 assert.equal(w.foes[0].x!==after.foes[0].x,true)
})
test('invalid snapshots are rejected before entering the animation and audio loop',()=>{
 const w=world();player(w,'a');spawn(w,1,2)
 let packet=pack(w,[],1)
 packet.p[0][6]=100;assert.throws(()=>unpack(packet),/player/)
 packet=pack(w,[],1);packet.f[0][3]=null;assert.throws(()=>unpack(packet),/enemy/)
})
