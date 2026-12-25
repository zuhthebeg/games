import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Echo} from '../js/echo.mjs'
import {world,player,spawn,step,previewStep,dt} from '../js/battle.mjs'
import {Controls,Party,pack,unpack} from '../js/party.mjs'
const ms=dt*1000
function fixture(){
 const w=world(),p=player(w,'a')
 spawn(w,0,1.4,'anvil')
 const fake={ctrl:new Controls(),queue:[],round:1,sent:-120,send(d){this.packet=d;return true}}
 function sample(){
  Party.prototype.transmit.call(fake,w,w.events,fake.sent+100,false)
  return unpack(fake.packet)
 }
 return {w,p,fake,sample}
}
test('motion preview shares targeting and cancel rules without host effects',()=>{
 for(let maul of [true,false]){
  const {p,w}=fixture()
  p.maul=maul;p.charge=100
  const b=structuredClone(w),q=b.players[0]
  for(let i=0;i<270;i++){
   let keys={attack:true,dodge:i===133,rush:i===160,toll:i===193}
   step(w,{a:keys})
   previewStep(b,q,keys)
   for(const field of ['x','z','age','action','heading','step','link','chain','travel'])
    assert.equal(q[field],p[field],field+' at '+i)
  }
  assert.equal(b.foes[0].hp,9999);assert.deepEqual(b.events,[])
  assert.ok(w.foes[0].hp<9999)
 }
})
test('ack reports consumption rather than socket arrival, resend does not reset it',()=>{
 const {w,sample,fake}=fixture()
 fake.ctrl.set('a',{n:7,rush:true},10)
 assert.equal(sample().sync[0][0],0)
 for(let t=1;t<=4;t++)step(w,{a:fake.ctrl.take('a',10+t,t)})
 fake.ctrl.set('a',{n:8},20)
 assert.deepEqual(sample().sync[0].slice(0,3),[7,1,2300])
 step(w,{a:fake.ctrl.take('a',21,5)})
 assert.deepEqual(sample().sync[0].slice(0,2),[8,5])
 for(const bad of [[8,6,0,0,0,0],[9,1,0,0,3,0],[8,4,5201,0,0,0]]){
  assert.throws(()=>unpack({...pack(w,[],1),sync:[bad]}),/sync/)
 }
})
test('release, dodge and sound edges survive jitter once; no extrapolation on stale frame or death',()=>{
 const {w,sample,fake}=fixture(),echo=new Echo(),sounds=[]
 const draw=(b,keys,n,t,arrival=t)=>echo.draw(b,'a',keys,n,t,arrival,e=>sounds.push(e))
 let b=sample()
 const snapshot=structuredClone(b)
 for(let i=1;i<=8;i++)assert.equal(draw(b,{x:1},i,i*ms).action,'run')
 assert.equal(draw(b,{x:0},9,9*ms).action,'idle')
 assert.deepEqual(snapshot,b)
 fake.ctrl.set('a',{n:8,x:1},1)
 for(let i=1;i<=5;i++)step(w,{a:fake.ctrl.take('a',i,i)})
 b=sample()
 for(let i=10;i<18;i++){
  let pose=draw(b,{dodge:i===10},i,i*ms)
  assert.equal(pose.action,'roll');assert.equal(pose.recover,0)
 }
 assert.equal(sounds.length,1)
 assert.ok(echo.confirmed(sounds[0],400));assert.ok(!echo.confirmed(sounds[0],401))
 assert.equal(draw(b,{x:1},18,650,300),b.players[0])
 assert.equal(echo.inputs.length,0)
 b.players[0].hp=0
 assert.equal(draw(b,{x:1},19,660),b.players[0])
})
test('tap previews the wind-up but cannot fabricate hits, cooldown or charge',()=>{
 const {sample}=fixture(),b=sample(),echo=new Echo()
 const snapshot=structuredClone(b)
 for(let i=1;i<=15;i++){
  let pose=echo.draw(b,'a',{attack:i===1},i,i*ms,0,()=>{})
  assert.equal(pose.action,'slash')
  assert.ok(pose.age<=5);assert.equal(pose.charge,0)
 }
 assert.deepEqual(b,snapshot)
})
test('backpressure retains pending events until one successful transmission',()=>{
 const {w,fake}=fixture()
 let sent=[]
 fake.send=d=>{sent.push(d);return sent.length>1}
 const event={key:'warn',x:0,z:0}
 for(let i=0;i<3;i++)Party.prototype.transmit.call(fake,w,i?[]:[event],i*80,false)
 assert.deepEqual(sent.map(d=>d.e.length),[1,1,0])
})
import {badge} from '../js/seals.mjs'
test('three overlapping health bars preserve the local chevron even near corners',()=>{
 for(const x of [12,160,308])for(const y of [17,280,490]){
  const boxes=[{x,y,r:10}]
  for(let side of [1,1,-1]){
   const before=boxes.slice(),b=badge(boxes,x,y,side,320,568)
   assert.ok(b.x>=29&&b.x<=291&&b.y>=17)
   assert.ok(before.every(a=>Math.abs(a.x-b.x)>=a.r+b.r||Math.abs(a.y-b.y)>=17))
  }
 }
})
test('older taps do not fire on the first fresh packet after a stall',()=>{
 const ctrl=new Controls()
 ctrl.set('p',{n:1,dodge:true,rush:true,toll:true,attack:true},0)
 ctrl.set('p',{n:2,x:-1},310)
 assert.deepEqual(ctrl.take('p',315,8),{x:-1,z:0,dodge:false,attack:false})
})
test('walking on 30–144 Hz panels under 175 ms lag does not rewind or outrun the host',()=>{
 for(const hz of [30,60,90,120,144]){
  const w=world(),echo=new Echo(),history=[]
  player(w,'a')
  let n=0,b,next=0,x=0
  for(let frame=0;frame<2*hz;frame++){
   const time=frame*1000/hz
   const send=frame%Math.round(hz*.05)===0?++n:undefined
   if(send)history.push({time,n})
   if(time>=next){
    const tick=Math.max(0,Math.floor((time-175)/ms))
    const ack=history.findLast(h=>h.time<=tick*ms)
    while(w.tick<tick)step(w,{a:{x:1}})
    b=structuredClone(w)
    b.sync=[[ack?.n||0,ack?Math.round(ack.time/ms):0,0,0,0,0]]
    next+=50
   }
   const p=echo.draw(b,'a',{x:1},send,time,time,()=>{})
   assert.ok(p.x>=x-.001&&p.x-x<=.16)
   x=p.x
  }
  assert.ok(Math.abs(x-8.88)<.19)
  assert.ok(echo.inputs.length<hz*.6)
 }
})
test('195ms+ lag: the next predicted combo does not steal the confirmed contact, but a roll does',()=>{
 const w=world(),a=player(w,'guest')
 spawn(w,0,1.5,'anvil')
 for(let i=0;i<10;i++)step(w,{guest:{attack:true}})
 assert.equal(a.action,'slash')
 const b=unpack(pack(w,w.events,1))
 b.sync=[[1,10,0,0,0,7]]
 const echo=new Echo(),sounds=[]
 echo.draw(b,'guest',{attack:true},1,0,0,e=>sounds.push(e.action))
 const hit=echo.draw(b,'guest',{attack:true},2,275,275,e=>sounds.push(e.action))
 assert.equal(hit.action,'slash')
 assert.ok(hit.age>=10&&hit.age<14)
 assert.deepEqual(sounds,[])
 const roll=echo.draw(b,'guest',{dodge:true},3,292,275,e=>sounds.push(e.action))
 assert.equal(roll.action,'roll')
 assert.deepEqual(sounds,['roll'])
})
