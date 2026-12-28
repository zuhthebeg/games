import test from 'node:test'
import assert from 'node:assert/strict'
import {Race} from '../race.js'
import {L,path,point,laps,limit,gates,pickups,pickupRadius} from '../course.js'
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
test('throttle pulls away immediately, turbo accelerates again and lift-off returns to cruise',()=>{
  const coast=new Race(),gas=new Race()
  for(const r of [coast,gas])r.cars=[r.me]
  advance(coast,120)
  advance(gas,120,{gas:true})
  assert(gas.me.s>coast.me.s+2&&gas.me.v>coast.me.v+4)
  advance(coast,360)
  advance(gas,360,{gas:true})
  assert(Math.abs(coast.me.v-25.6)<.1&&Math.abs(gas.me.v-35)<.1)
  gas.turbo(1.1,'')
  advance(gas,1)
  assert(gas.me.v>35&&gas.me.v<35.3)
  advance(gas,59)
  assert(gas.me.v>45&&gas.me.v<48)
  advance(gas,360)
  assert(Math.abs(gas.me.v-coast.me.v)<.1)
})
test('a steering tap turns promptly and settles without a long sideways slide',()=>{
  const r=new Race()
  r.cars=[r.me]
  r.me.v=28.2
  advance(r,24,{gas:true,steer:1})
  const turn=r.me.d
  assert(turn>.4)
  advance(r,60,{gas:true})
  assert(r.me.d>turn&&r.me.d-turn<.9)
  assert(Math.abs(r.me.heading)<.01)
})
test('drifting cannot preserve expired turbo speed by holding the brake',()=>{
  function exit(brake){
    const r=new Race()
    r.cars=[r.me]
    r.me.v=48
    advance(r,12,{brake,steer:1,gas:true})
    advance(r,108,{brake,gas:true})
    assert.equal(r.hits,0)
    return r
  }
  const slide=exit(true),grip=exit(false)
  assert.equal(slide.drift,1)
  assert(slide.me.v<grip.me.v-.5&&slide.me.v>30)
})
test('clean throttle driving beats cruise on both routes with genuine passes and no wall contacts',()=>{
  for(const inside of [true,false]){
    const r=run(r=>driver(r,inside))
    const cruise=run(r=>({...driver(r,inside),gas:false}))
    assert(r.rank<cruise.rank)
    assert(r.time+20<cruise.time)
    assert.equal(r.hits,0)
    assert(r.passes>0)
    assert.deepEqual(r.routes,Array(laps*gates.length).fill(inside?'inside':'outside'))
    assert.equal(r.turbos,inside?0:6)
    assert.equal(r.lapTimes.length,laps)
    assert.equal(r.me.finish,r.time)
    assert(r.time>75&&r.time<95)
    assert.equal(r.lapTimes.reduce((a,b)=>a+b),r.time)
    const result=structuredClone(r)
    advance(r,120)
    assert.deepEqual(structuredClone(r),result)
  }
})
test('both standard routes have early counter-passes and a competitive second lap',()=>{
  for(const inside of [true,false]){
    const r=new Race(),ahead=r.cars.map(()=>true)
    let input,alone=0,passedBack=false,secondLapPass=false,secondLapTraffic=0
    for(let i=0;!r.me.finish&&i<120*120;i++){
      if(i%6===0)input=driver(r,inside)
      r.step(input,dt)
      const gaps=r.cars.slice(1).map(c=>c.s-r.me.s)
      if(gaps.every(g=>Math.abs(g)>30))alone+=dt
      if(r.me.s>=L&&gaps.some(g=>g>0&&g<30))secondLapTraffic+=dt
      // Require a full kart of clearance on each side of a change in order.
      gaps.forEach((gap,j)=>{
        if(Math.abs(gap)<1.85||ahead[j+1]===(gap>0))return
        ahead[j+1]=gap>0
        if(r.time<=30&&gap>0)passedBack=true
        if(r.me.s>=L)secondLapPass=true
      })
    }
    assert(r.me.finish)
    assert(passedBack,'a rival must retake a position lost to the player by 30 s')
    assert(alone<40,`isolated for ${alone}s`)
    assert(secondLapPass&&secondLapTraffic>5,'lap two needs passing and rivals in view')
  }
})
test('pickup gates require line placement, refill next lap and never stack or fire on held input',()=>{
  for(const gate of pickups)for(const lap of [0,1]){
    for(const offset of [0,pickupRadius+.25]){
      const r=new Race()
      r.cars=[r.me]
      Object.assign(r.me,{s:lap*L+gate.s-.1,d:gate.d+offset,v:35})
      advance(r,2,{gas:true,use:true})
      assert.equal(r.me.item,offset?null:gate.item)
      assert.equal(r.itemUses,0)
      assert.equal(r.me.boost,0)
    }
  }
  const r=new Race()
  advance(r,450,{use:true})
  assert.equal(r.me.item,'boost')
  assert.equal(r.itemUses,0)
  advance(r,1)
  advance(r,1,{use:true})
  assert.equal(r.me.item,null)
  assert.equal(r.me.boost,1.2)
  advance(r,160,{use:true})
  assert.equal(r.itemUses,1)
  assert.equal(r.me.boost,0)
  const full=run(driver)
  assert.equal(full.events.filter(e=>e==='pickup').length,1)
  assert.equal(full.me.item,'boost')
  assert.equal(full.itemUses,0)
})
test('saving the opening boost for a counter-pass gains real distance over instant use',()=>{
  function opening(when){
    const r=new Race()
    let input
    for(let i=0;i<8*120;i++){
      if(i%6===0)input=driver(r)
      r.step({...input,use:i===Math.round(when*120)},dt)
      if(i===320)assert.equal(r.me.item,'boost')
    }
    assert.equal(r.hits,0)
    return r
  }
  const saved=opening(Infinity),early=opening(2.7),counter=opening(6.1)
  assert.equal(saved.itemUses,0)
  assert.equal(early.itemUses,1)
  assert.equal(counter.itemUses,1)
  assert(early.me.s>saved.me.s+5&&counter.me.s>early.me.s+5)
  assert(counter.rank<early.rank&&early.rank<saved.rank)
  assert(counter.cars.slice(1).every(c=>counter.me.s>c.s+2))
})
test('both drivers gain speed in a wake, with no bonus for a distant player',()=>{
  function straight(s,d=0){
    const r=new Race()
    r.cars.length=2
    Object.assign(r.me,{s,d,v:35})
    Object.assign(r.cars[1],{s:12,v:35})
    advance(r,120,{gas:true})
    return r
  }
  const aligned=straight(0),offset=straight(0,5),following=straight(24)
  assert(aligned.me.v>offset.me.v+2)
  assert.equal(offset.me.draft,0)
  assert(following.cars[1].v>aligned.cars[1].v+2)
  assert.deepEqual(straight(124).cars[1],straight(-100).cars[1])
  aligned.cars.length=1
  advance(aligned,1,{gas:true})
  assert(aligned.me.draft>0)
  advance(aligned,120,{gas:true})
  assert.equal(aligned.me.draft,0)
})
test('a photo finish within one physics step goes to whoever crossed first',()=>{
  for(const playerFirst of [true,false]){
    const r=new Race()
    r.cars.length=2
    Object.assign(r.me,{s:L*laps-(playerFirst?.08:.12),v:25,d:-2})
    Object.assign(r.cars[1],{s:L*laps-.14,v:35,d:2})
    r.step({gas:true},dt)
    assert.equal(r.me.finish,dt)
    assert.equal(r.cars[1].finish,dt)
    assert.equal(r.rank,playerFirst?1:2)
  }
})
test('unattended throttle assist and held gas both lose, without a stuck race',()=>{
  for(const gas of [false,true]){
    const r=run(()=>({gas}))
    assert.equal(r.rank,5)
    assert(r.hits>10)
    const clean=run(r=>({...driver(r),gas}))
    assert(r.me.finish>clean.time+7&&r.me.finish<180)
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
  const fast=new Race()
  Object.assign(fast.me,r.me)
  advance(fast,120,{gas:true})
  assert(fast.me.v>30&&fast.me.d<limit-.7)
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
      assert(Math.abs(c.d)<=limit&&c.v>=0&&c.v<=48)
      assert(Number.isFinite(c.s+c.heading+c.slip+c.roll))
    }
  }
  assert(r.me.finish>0)
})
function slideRace(pro,inside,aim,items){
  let last=0,tick=0
  return run(r=>{
    r.pro=pro
    const c=r.me,s=c.s%L,a=driver(r,inside)
    if(!aim)return a
    if(r.drift){
      a.brake=r.charge<aim
      if(!a.brake)last=r.time
    }else if(c.v>25&&r.time-last>3&&point(s+6).k*a.steer>.012&&gates.every(g=>Math.abs(g.s-s)>65))a.brake=true
    // The baseline driver samples every 50 ms. Compare the same tap cadence.
    const tap=tick++%4===0
    if(items==='tap')a.use=tap
    if(items==='timed'){
      const shot=r.pulses.find(p=>p.target===0)
      if(shot)a.shield=shot.left<.36
      else a.use=tap&&(c.item==='pulse'||!a.brake&&c.boost<.08)
    }
    return a
  })
}

test('expert rewards timed slides, punishes overheating and allows either line',()=>{
  for(const inside of [true,false]){
    const plain=slideRace(true,inside,0),skill=slideRace(true,inside,.8),miss=slideRace(true,inside,1)
    assert.equal(skill.rank,1);assert.equal(skill.hits,0)
    assert(skill.time+5<plain.time&&miss.time>plain.time)
    assert(plain.rank>1&&miss.rank>plain.rank)
  }
})

test('timed items beat repeated taps with the same drift strategy on both difficulties',()=>{
  for(const pro of [false,true])for(const inside of [true,false]){
    const taps=slideRace(pro,inside,.8,'tap'),timed=slideRace(pro,inside,.8,'timed')
    assert(taps.itemUses>0&&timed.events.includes('block'))
    assert(timed.time+.5<taps.time)
    assert.equal(timed.hits,0)
    assert.equal(timed.rank,1)
  }
})

// Same opening for both outcomes. Only change the item tap or steer out of
// the locked lane for 400 ms after a 200 ms reaction time.
function pulseOpening(fire,dodge=false,shieldAt=Infinity){
  const r=new Race()
  let input,warning,impact
  for(let i=0;i<11*120;i++){
    if(i%6===0)input=driver(r)
    if(i===996&&shieldAt<i){
      assert.equal(r.me.item,null)
      assert(r.me.shield>0&&!r.target(r.me))
    }else if(i===996){
      assert.equal(r.me.item,'pulse')
      assert.equal(r.target(r.me)?.id,4)
    }
    const steer=dodge&&i-warning>=24&&i-warning<72?-1:input.steer
    r.step({...input,steer,use:i===324||fire&&i===996,shield:i>=shieldAt},dt)
    if(warning===undefined&&r.pulses.some(p=>p.target===0))warning=i
    if(i===1037&&fire){
      const shot=r.pulses.find(p=>p.from===0)
      assert(shot.s>r.me.s&&shot.s<r.cars[4].s,'shot must travel in view between moving karts')
      assert(shot.left>.4&&shot.left<shot.duration)
      assert.equal(r.cars[4].shock,0)
    }
    if(warning!==undefined&&!impact&&!r.pulses.some(p=>p.target===0))
      impact={speed:r.me.v,notice:(i-warning)*dt,immune:r.me.immune,item:r.me.item,boost:r.me.boost}
  }
  return {r,impact}
}
test('a manually fired pulse travels to the locked rival and enables a real pass',()=>{
  const held=pulseOpening(false).r,fired=pulseOpening(true).r
  assert.equal(held.itemUses,1)
  assert.equal(fired.itemUses,2)
  assert(fired.events.includes('strike')&&fired.cars[4].immune>0)
  assert(held.cars[4].s-held.me.s>2&&fired.me.s-fired.cars[4].s>1.85)
  assert(fired.rank<held.rank&&fired.hits===0)
})
test('AI earns and fires a telegraphed shot, steering across the lane dodges it',()=>{
  const hit=pulseOpening(false),dodge=pulseOpening(false,true)
  assert.equal(hit.impact.notice,dodge.impact.notice)
  assert(hit.impact.notice>.9&&hit.impact.notice<1.3)
  assert(hit.r.events.includes('shock')&&dodge.r.events.includes('evade'))
  assert(dodge.impact.speed-hit.impact.speed>9.9)
  assert.equal(hit.impact.immune,5)
  assert(hit.r.me.v>34&&!hit.r.me.shock&&hit.r.me.immune>2)
  assert.equal(hit.r.events.filter(e=>e==='incoming').length,1)
})
test('spend the pulse on a timed block, risk an early expiry, or dodge and keep it',()=>{
  const saved=pulseOpening(false),early=pulseOpening(false,false,948)
  const guarded=pulseOpening(false,false,996),dodge=pulseOpening(false,true)
  assert.equal(guarded.impact.notice,saved.impact.notice)
  assert.equal(early.impact.speed,saved.impact.speed)
  assert.equal(early.impact.item,null)
  assert(early.r.events.includes('shock')&&!early.r.events.includes('block'))
  assert.equal(guarded.impact.item,null)
  assert.equal(guarded.r.itemUses,2)
  assert(guarded.r.events.includes('block')&&!guarded.r.events.includes('fire'))
  assert(guarded.impact.speed>saved.impact.speed+9.9&&guarded.impact.immune===5)
  assert(guarded.impact.boost>0&&guarded.impact.boost<.5)
  assert(guarded.r.me.s>saved.r.me.s+5&&guarded.r.rank<saved.r.rank)
  assert.equal(dodge.impact.item,'pulse')
  assert.equal(dodge.impact.boost,0)
  const wasted=pulseOpening(false,true,996)
  assert.equal(wasted.impact.item,null)
  assert.equal(wasted.impact.boost,0,'a shot that misses the shield cannot give turbo')
})
test('a boost can be saved or converted once, holding defense cannot auto-block a later shot',()=>{
  function attempt(hold){
    const r=new Race()
    let input
    for(let i=0;i<31*120;i++){
      if(i%6===0)input=driver(r)
      const shot=r.pulses.find(p=>p.target===0)
      r.step({...input,shield:hold||shot?.left<.36},dt)
      if(r.me.shock||r.me.block)return r
    }
    assert.fail('expected a direct hit or block')
  }
  const saved=attempt(true),guarded=attempt(false)
  assert.equal(saved.time,guarded.time)
  assert.equal(saved.me.item,'boost')
  assert.equal(saved.itemUses,0)
  assert.equal(guarded.me.item,null)
  assert.equal(guarded.itemUses,1)
  assert(saved.me.shock&&guarded.me.block&&!guarded.me.shock)
  assert(guarded.me.v>saved.me.v+9.9)
})
test('a rival can counter the same shot only with a ready pickup and time to react',()=>{
  function shoot(item,ready=0){
    const r=new Race()
    r.cars.length=2
    Object.assign(r.me,{v:35,item:'pulse'})
    const rival=r.cars[1]
    Object.assign(rival,{s:12,d:-.8,v:35,item,ready})
    advance(r,1,{gas:true,use:true})
    assert.equal(r.pulses[0].target,1)
    advance(r,95,{gas:true})
    assert.equal(rival.shield,0,'no instant response')
    advance(r,23,{gas:true})
    const active=rival.shield>0
    advance(r,4,{gas:true})
    assert.equal(r.pulses.length,0)
    return {r,rival,active}
  }
  const bare=shoot(null),waiting=shoot('pulse',2),guarded=shoot('pulse')
  assert(bare.rival.shock&&waiting.rival.shock&&waiting.rival.item==='pulse')
  assert(guarded.active&&guarded.rival.block&&!guarded.rival.shock)
  assert.equal(guarded.rival.item,null)
  assert(guarded.r.events.includes('denied')&&!guarded.r.events.includes('strike'))
  assert.equal(guarded.rival.s,bare.rival.s)
  assert(guarded.rival.v>bare.rival.v+9.9&&guarded.rival.boost>0)
})
test('a pending lock or recovery excludes duplicate attacks, and the same kart becomes eligible again',()=>{
  const r=new Race()
  r.cars.length=3
  Object.assign(r.me,{s:12,v:35})
  for(const c of r.cars.slice(1))Object.assign(c,{s:0,v:35,item:'pulse'})
  advance(r,1,{gas:true})
  assert.equal(r.pulses.length,1)
  assert.equal(r.pulses[0].target,0)
  assert.equal(r.cars[2].item,'pulse')
  advance(r,125,{gas:true})
  assert(r.me.shock>0&&r.me.immune>4.9)
  assert.equal(r.pulses.length,0)
  assert.notEqual(r.target(r.cars[2]),r.me)
  advance(r,600,{gas:true})
  assert.equal(r.me.immune,0)
  assert.equal(r.target(r.cars[2]),r.me)
  assert(r.events.filter(e=>e==='incoming').length===1)
})
test('no lock spends nothing and an unarmed pulse can trade for boost at a lime gate',()=>{
  const r=new Race()
  r.cars.length=1
  const gate=pickups.find(p=>p.item==='boost')
  Object.assign(r.me,{s:gate.s-2,d:gate.d,v:35,item:'pulse'})
  advance(r,1,{gas:true,use:true})
  assert.equal(r.me.item,'pulse')
  assert.equal(r.itemUses,0)
  assert.equal(r.pulses.length,0)
  advance(r,10,{gas:true,use:true})
  assert.equal(r.me.item,'boost')
  assert.equal(r.itemUses,0)
})

test('kart contact marks the struck side briefly without counting as a barrier hit',()=>{
  for(const side of [-1,1]){
    const r=new Race()
    r.cars.length=2
    Object.assign(r.cars[1],{s:1,d:side*1.45,v:30})
    r.me.v=30
    advance(r,1,{gas:true})
    assert.equal(Math.sign(r.me.contact),side)
    assert.equal(r.hits,0)
    advance(r,30,{gas:true})
    assert.equal(r.me.contact,0)
    assert.equal(r.events.filter(e=>e==='bump').length,1)
  }
})

test('turbo wake depends on line, throttle and a real boosted leader for either driver',()=>{
  function chase(id,offset,gap=30,boost=2){
    const r=new Race()
    r.cars.length=2
    const follower=r.cars[id],lead=r.cars[1-id]
    Object.assign(lead,{s:gap,v:48,d:0,boost})
    Object.assign(follower,{s:0,v:35,d:offset})
    advance(r,60,{gas:true})
    return {r,follower}
  }
  for(const id of [0,1]){
    const {r,follower}=chase(id,0)
    assert(follower.tow>.8&&follower.v>39)
    assert.equal(follower.boost,0)
    assert.equal(chase(id,0,30,0).follower.tow,0)
    assert.equal(chase(id,0,50).follower.tow,0)
    assert(chase(id,6.6).follower.tow<follower.tow*.5)
    advance(r,400,{brake:true})
    assert.equal(follower.tow,0)
  }
})

test('sliding past a kart banks a single exit bonus that contact can spoil',()=>{
  function slide(d,bump=false){
    const r=new Race()
    r.cars.length=bump?3:2
    Object.assign(r.me,{v:35,item:'boost'})
    Object.assign(r.cars[1],{s:.04,d,v:24})
    if(bump)Object.assign(r.cars[2],{s:2,d:-1,v:24})
    r.drift=1
    r.charge=.8
    advance(r,1,{brake:true})
    assert.equal(r.me.boost,0)
    advance(r,3,{brake:true})
    advance(r,1,{gas:true})
    return r
  }
  const close=slide(2),wide=slide(3),bumped=slide(2,true)
  assert.equal(close.me.boost,2.75)
  assert.equal(wide.me.boost,2.25)
  assert.equal(bumped.passes,1)
  assert(bumped.events.includes('bump'))
  assert.equal(bumped.me.boost,wide.me.boost)
  assert(!close.lineBonus)
})

test('drift the inside or charge the outside, save the pickup for the exit',()=>{
  function attempt(inside,tap){
    const r=new Race()
    let input,exit=0
    const duration=inside?2.75:1.4
    for(let i=0;i<120*17;i++){
      if(i%6===0){
        input=driver(r,inside)
        if(inside&&r.me.s>335&&!exit)input.brake=r.charge<.8
      }
      const use=!r.itemUses&&exit&&(tap==='early'||tap==='link'&&r.canLink||tap==='late'&&r.time-exit>duration+.45)
      r.step({...input,use:!!use},dt)
      if(!exit&&r.routes.length&&!r.drift){
        assert.equal(r.me.boost,duration)
        assert(!r.canLink)
        exit=r.time
      }
      if(use){
        assert.equal(r.me.item,null)
        if(tap==='link')assert(r.me.boost>1.9)
        if(tap==='late')assert.equal(r.me.boost,1.2)
      }
      // Compare both lines at the same point in their respective cooldowns.
      if(exit&&r.time-exit>=duration+1.95)break
    }
    assert.equal(r.hits,0)
    assert.equal(r.itemUses,1)
    return r.me.s
  }
  for(const inside of [true,false]){
    const linked=attempt(inside,'link')
    assert(linked>attempt(inside,'early')+10)
    assert(linked>attempt(inside,'late')+3)
  }
})

// Identical steering and 200 ms item cadence. Optionally hold only the last
// pickup until the final straight, or reserve each threatened pickup for E.
function sprint(inside,{seed=0,pro=false,guard=false,saveUntil=Infinity,items=true}={}){
  const r=new Race(pro,seed),lastGate=(laps-1)*L+pickups.at(-1).s
  let input,alone=0,late=0,lateDeficit=0
  for(let i=0;!r.me.finish&&i<120*100;i++){
    if(i%6===0)input=driver(r,inside)
    const threat=guard&&r.pulses.find(p=>p.target===0)
    const hold=r.me.s>=lastGate&&L*laps-r.me.s>saveUntil
    r.step({...input,use:items&&!hold&&!threat&&i%24===0,shield:threat&&threat.left<.36},dt)
    const gaps=r.cars.slice(1).map(c=>c.s-r.me.s)
    if(gaps.every(g=>Math.abs(g)>30))alone+=dt
    else if(r.me.s>1.5*L)late+=dt
    if(r.me.s>lastGate)lateDeficit=Math.max(lateDeficit,...gaps)
  }
  assert(r.me.finish)
  return {r,alone,late,lateDeficit}
}

test('repeated item taps and defensive timing keep standard rivals in the late fight',()=>{
  for(const inside of [true,false])for(const guard of [false,true]){
    for(let seed=0;seed<6;seed++){
      const {r,alone,late}=sprint(inside,{guard,seed})
      assert(r.itemUses>=5)
      assert.equal(r.hits,0)
      if(guard)assert(r.events.includes('block'))
      assert(alone<30&&late>5,`seed ${seed}, isolated ${alone}s, late traffic ${late}s`)
    }
  }
})

test('saving the final boost for a counterpass beats immediate and too-late use on either line',()=>{
  for(const inside of [true,false]){
    const early=sprint(inside).r,late=sprint(inside,{saveUntil:30}).r
    const {r,lateDeficit}=sprint(inside,{saveUntil:100})
    assert.equal(r.itemUses,early.itemUses)
    assert.equal(r.itemUses,late.itemUses)
    assert(lateDeficit>1.85,'must actually fall behind after the final gate')
    assert.equal(r.rank,1)
    assert(r.rank<early.rank&&r.rank<late.rank)
    assert.equal(r.hits,0)
    assert(r.cars.slice(1).every(c=>!c.finish&&c.s<L*laps))
  }
})

test('rematches vary rival trajectories while identical seeds reproduce racing and item choices',()=>{
  for(const pro of [false,true])for(const inside of [true,false]){
    const plain=sprint(inside,{pro,items:false}).r
    const armed=sprint(inside,{pro,seed:1,guard:true}).r
    const replay=sprint(inside,{pro,seed:1,guard:true}).r
    const rematch=sprint(inside,{pro,seed:1,items:false}).r
    assert.deepEqual(armed,replay)
    assert.equal(plain.itemUses,0)
    assert.notDeepEqual(plain.cars.slice(1),rematch.cars.slice(1))
    assert(armed.itemUses>0&&armed.time<rematch.time)
  }
  assert.equal(new Race().seed,0)
  assert.equal(new Race(false,6).seed,0)
})
