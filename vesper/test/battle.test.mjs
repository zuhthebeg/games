import {test} from 'node:test'
import assert from 'node:assert/strict'
import {world,player,spawn,step,combo} from '../js/battle.mjs'
test('three cuts on eight headings use blade pose, once per victim',()=>{
 for(let j=0;j<8;j++){
 const w=world(),p=player(w,'a'),a=j*Math.PI/4
 const main=spawn(w,Math.sin(a)*1.83,Math.cos(a)*1.83,'anvil')
 const back=spawn(w,-Math.sin(a)*1.92,-Math.cos(a)*1.92,'anvil')
 const log=[]
 for(let k=0;k<87;k++)log.push(...step(w,{a:{attack:true}}))
 assert.deepEqual(log.filter(e=>e.key==='cut'&&e.id===main.id).map(e=>e.action),combo)
 assert.equal(back.hp,9999)
 }
})
test('mob sweep hits multiple enemies without double hits',()=>{
 const w=world(),p=player(w,'a')
 for(let i=-2;i<=2;i++)spawn(w,i*.64,1.32,'anvil')
 let n=0;for(let i=0;i<25;i++)n+=step(w,{a:{attack:true}}).filter(e=>e.key==='cut').length
 assert.equal(n,5)
})
test('dodge cancels, perfect evasion rewards once, idle gets hit',()=>{
 for(let dodge of [false,true]){
 const w=world(),p=player(w,'a');spawn(w,0,1);let n=0
 for(let i=0;i<42;i++)n+=step(w,{a:{dodge:dodge&&i===32}}).filter(e=>e.key==='perfect').length
 assert.equal(p.hp,dodge?120:107);assert.equal(n,dodge?1:0)
 }
})
test('identical player inputs repeat identically despite snapshot transfer',()=>{
 let w=world()
 for(let i=0;i<4;i++)player(w,'p'+i)
 for(let j=0;j<24;j++)spawn(w,Math.sin(j)*5,Math.cos(j)*5)
 let b=structuredClone(w)
 for(let i=0;i<540;i++){
  let cmd={p0:{attack:i%2===0},p1:{x:1,z:-.4,dodge:i%47===0},p2:{attack:true},p3:{attack:true,dodge:i%91===0}}
  step(w,cmd);step(b,cmd);if(i%30===0)b=JSON.parse(JSON.stringify(b))
 }
 assert.equal(JSON.stringify(w),JSON.stringify(b))
})
