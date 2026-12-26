import test from 'node:test'
import assert from 'node:assert/strict'
import {Cup} from './cup.mjs'
const cmd=(c,op,key,t,props={})=>c.command({op,match:c.match,rev:c.game.rev,round:c.game.round,...props},key,t)
function setup(rounds=2){
 const c=new Cup()
 c.command({op:'create',end:900000},null,0)
 for(let i=0;i<8;i++){
   c.command({op:'join',name:'P'+i},'secret'+i,1)
   c.command({op:'ready',ready:true},'secret'+i,1)
 }
 c.command({op:'start',type:'chorus',rounds},null,4)
 return c
}
test('chorus: one seat, no handset grading, no leaked files or keys, restore, once-only score',()=>{
 let c=setup()
 assert(cmd(c,'buzz','secret0',5))
 cmd(c,'cut',null,6)
 let r=c.game.rev
 assert.equal(cmd(c,'buzz','secret3',7),undefined)
 for(let i=0;i<8;i++){
   assert(cmd(c,'buzz','secret'+i,7,{rev:r}))
   const v=c.view('secret'+i,8).game
   assert.equal(v.seat,3)
   assert(!/secret|file|url/.test(JSON.stringify(v)))
 }
 c=Object.assign(new Cup(),JSON.parse(JSON.stringify(c)))
 c.tick(5006);assert.equal(c.game.phase,'sing')
 c.tick(5007);assert.equal(c.game.phase,'judge')
 assert(cmd(c,'grade','secret3',5008,{correct:true}))
 assert.equal(cmd(c,'grade',null,5008,{correct:true}),undefined)
 assert(cmd(c,'grade',null,5009,{correct:true}))
 cmd(c,'advance',null,5010)
 cmd(c,'cut',null,5011)
 assert(cmd(c,'buzz','secret3',5012,{round:1}))
 assert(cmd(c,'buzz','secret1',15011))
 assert(cmd(c,'grade',null,15012,{correct:true}))
 cmd(c,'grade',null,15013,{correct:false})
 cmd(c,'advance',null,15014)
 c.tick(15015);c.tick(21200);c.tick(22000)
 assert.deepEqual(c.log.map(e=>e.raw),[[0,0,0,1,0,0,0,0]])
})
test('chorus: invalid lengths and stale host command',()=>{
 for(const n of [0,11,1.2,'5'])assert.equal(setup(n).stage,'lobby')
 const c=setup(1)
 assert.notEqual(cmd(c,'cut',null,7,{match:0}),undefined)
 assert.equal(c.game.phase,'listen')
})
