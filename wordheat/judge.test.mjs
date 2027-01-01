import test from 'node:test'
import assert from 'node:assert/strict'
import { rate } from './judge.mjs'
import { Heat } from '../partymc/heat.mjs'
test('exact local; pending coalesced by language, answer and words; no invented score', async t=>{
 let calls=0
 t.mock.method(globalThis,'fetch',async (url,opts)=>{
   calls++
   const {answer}=JSON.parse(opts.body)
   if(answer==='무효')return new Response('',{status:400})
   return Response.json({scores:[72]})
 })
 assert.deepEqual(await rate('강',['강']),[100])
 assert.equal(calls,0)
 const a=rate('독수리',['수리'])
 assert.equal(a,rate('독수리',['수리']))
 assert.deepEqual(await a,[72])
 assert.equal(calls,1)
 await assert.rejects(rate('무효',['수리']))
})
test('pending party survives host restore, keeps scores private until result', async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({scores:[82,100]}))
 const g=Object.assign(Object.create(Heat.prototype),{language:'ko',luna:true,phase:'judging',due:1,answers:['시계'],pending:['시간','시계'],turn:1,solved:[false],rev:3,history:[],people:[{score:0},{score:0}]})
 g.tick(2)
 assert.equal(g.history.length,0)
 await new Promise(r=>setTimeout(r,10))
 g.tick(50)
 assert.equal(g.phase,'result')
 assert.deepEqual(g.history.map(x=>x.s[0]),[82,100])
 assert.deepEqual(g.people.map(p=>p.score),[2,5])
})
