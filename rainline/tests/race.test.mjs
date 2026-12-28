import test from 'node:test'
import assert from 'node:assert/strict'
import {Race} from '../race.js'
import {L,path,point,laps,limit,gates} from '../course.js'
import {run,driver} from './drive.js'

const dt=1/120
function advance(r,frames,input={}){
  for(let i=0;i<frames;i++)r.step(input,dt)
}
test('closed, metre-spaced track has room for both carriageway edges',()=>{
  assert.deepEqual(point(L),point(0))
  for(const [i,p] of path.entries()){
    const next=point(i+1)
    assert(Math.abs(Math.hypot(p.x-next.x,p.z-next.z)-1)<.01)
    assert(Math.abs(p.k)*8<.6)
    for(let j=i+25;j<Math.min(i+L-24,L);j++){
      const q=path[j]
      assert((p.x-q.x)**2+(p.z-q.z)**2>16**2)
    }
  }
})
test('a digital driver can win both ways, with genuine passes and no wall contacts',()=>{
  for(const inside of [true,false]){
    const r=run(r=>driver(r,inside))
    assert.equal(r.rank,1)
    assert.equal(r.hits,0)
    assert(r.passes>0)
    assert.deepEqual(r.routes,Array(laps*gates.length).fill(inside?'inside':'outside'))
    assert.equal(r.turbos,inside?0:6)
    assert.equal(r.lapTimes.length,laps)
    assert.equal(r.me.finish,r.time)
    assert(r.time>90&&r.time<115)
    assert.equal(r.lapTimes.reduce((a,b)=>a+b),r.time)
    const result=structuredClone(r)
    advance(r,120)
    assert.deepEqual(structuredClone(r),result)
  }
})
test('unattended throttle assist and held gas both lose, without a stuck race',()=>{
  for(const gas of [false,true]){
    const r=run(()=>({gas}))
    assert.equal(r.rank,5)
    assert(r.hits>10)
    assert(r.me.finish>120&&r.me.finish<180)
  }
})
test('inside geometry shortens the path, outside charge scales with line taken',()=>{
  function line(d,start){
    const r=new Race()
    Object.assign(r.me,{s:gates[0].s-start,v:25,d})
    while(r.me.s<gates[0].s+8)r.step(driver(r,d<0),dt)
    return r
  }
  const inside=line(-4.55,21),outside=line(4.6,21),late=line(4.6,1)
  assert(inside.time<outside.time)
  assert.equal(inside.me.boost,0)
  assert(outside.me.boost>late.me.boost&&late.me.boost>0)
})
test('barrier penalty breaks turbo and pushes back into the usable lane',()=>{
  const r=new Race()
  Object.assign(r.me,{s:200,d:limit-.004,heading:.2,v:30,boost:1})
  r.step({},dt)
  assert.equal(r.hits,1)
  assert.equal(r.me.boost,0)
  assert(r.me.v<16)
  advance(r,180)
  assert(r.me.d<limit&&r.me.v>24)
  const g=new Race()
  Object.assign(g.me,{s:gates[0].s-1.02,d:0,v:25})
  advance(g,110)
  assert.equal(g.hits,1)
  assert.deepEqual(g.routes,['hit'])
  assert.equal(g.me.boost,0)
})
test('braking alone stops, and auto throttle returns when released',()=>{
  const r=new Race()
  advance(r,300);advance(r,240,{brake:true})
  assert.equal(r.me.v,0)
  assert.equal(r.drift,0)
  advance(r,360)
  assert(r.me.v>24)
})
test('sliding with countersteer charges, release windows differ, overheating loses boost',()=>{
  for(const [target,boost] of [[.31,0],[.57,1.1],[.8,2.25],[1,0]]){
    const r=new Race()
    // Isolated straight so another driver's bumper cannot interrupt the drift.
    r.cars=[r.me]
    r.me.v=26
    advance(r,42,{brake:true,steer:1})
    assert(r.me.slip>.18)
    for(let n=0;n<450&&r.charge<target;n++){
      r.step({brake:true,steer:n%9===0?-1:0},dt)
    }
    assert(r.charge>=target)
    assert(r.me.slip<.21)
    r.step({},dt)
    assert.equal(r.me.boost,boost)
    assert.equal(r.charge,0)
    if(boost){advance(r,80);assert(r.me.v>30)}
  }
})
test('long stress run stays finite and bounded across repeat wall hits',()=>{
  const r=new Race()
  for(let i=0;i<120*210;i++){
    r.step({brake:i%570<55,steer:Math.sign(Math.sin(i*.013)),gas:true},dt)
    for(const c of r.cars){
      assert(Math.abs(c.d)<=limit&&c.v>=0&&c.v<=38)
      assert(Number.isFinite(c.s+c.heading+c.slip+c.roll))
    }
  }
  assert(r.me.finish>0)
})
test('expert rewards timed slides, punishes overheating and allows either line',()=>{
  for(const inside of [true,false]){
    function attempt(aim){
      let last=0
      return run(r=>{
        r.pro=true
        const c=r.me,s=c.s%L,a=driver(r,inside)
        if(!aim)return a
        if(r.drift){
          a.brake=r.charge<aim
          if(!a.brake)last=r.time
        }else if(c.v>25&&r.time-last>3&&point(s+6).k*a.steer>.012&&gates.every(g=>Math.abs(g.s-s)>65))a.brake=true
        return a
      })
    }
    const plain=attempt(0),skill=attempt(.8),miss=attempt(1)
    assert.equal(skill.rank,1);assert.equal(skill.hits,0)
    assert(skill.time+5<plain.time&&miss.time>plain.time)
    assert(plain.rank>1&&miss.rank>plain.rank)
  }
})
