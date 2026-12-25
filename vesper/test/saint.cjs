// Skip to the altar, then use only keyboard events and RAF to solve the fight.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
  b=await chromium.launch()
  const p=await b.newPage({viewport:{width:390,height:844}})
  const errors=[],second=process.env.CROWN?11:3
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/js/game.mjs',async r=>{
   const original=await (await r.fetch()).text()
   await r.fulfill({contentType:'text/javascript',body:original.replace(' start(battle)',`
    start(battle)
    battle.foes=[]
    battle.run.stage=1;battle.run.altar=1;battle.run.glass=3;hero.relics=[1]
    progress(battle,{self:{stage:1,pick:${second}}})
    hero=battle.players[0];openField()
    window.observe=()=>battle
   `)})
  })
  await p.addInitScript(()=>{
   let raf,now=0
   window.requestAnimationFrame=f=>raf=f
   window.play=n=>{while(n-->0)raf(now+=1000/60);return observe()}
  })
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.waitForFunction(()=>window.observe!==undefined,null,{polling:30})
  await p.evaluate(()=>document.querySelector('#solo').click())
  const frames=n=>p.evaluate(n=>play(n),n)
  const seen=new Set()
  async function photo(name){
   if(seen.has(name))return
   seen.add(name)
   if(process.argv[2])await p.screenshot({path:process.argv[2]+'/'+name+'.png'})
  }
  for(let [width,height] of [[844,390],[320,540],[1120,690],[390,844]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>dispatchEvent(new Event('resize')))
   await frames(2);await photo('v'+width)
  }
  let keys=new Set(),w=await frames(1)
  while(w.tick<3300&&w.foes.length&&w.players[0].hp){
   let a=w.players[0],f=w.foes[1]||w.foes[0],d=Math.hypot(f.x-a.x,f.z-a.z)
   const next=new Set()
   if(d<2.4)next.add('j')
   if(d>2){
    if(Math.abs(a.x-f.x)>.6)next.add(a.x<f.x?'d':'a')
    if(Math.abs(a.z-f.z)>.6)next.add(a.z<f.z?'s':'w')
   }
   for(let k of keys)if(!next.has(k))await p.keyboard.up(k)
   for(let k of next)if(!keys.has(k))await p.keyboard.down(k)
   keys=next
   const body=w.foes[0]
   if(body.open)await photo('heart')
   if(body.phase==='wind'&&body.wait<=24)await photo('wind'+body.pattern)
   if(body.phase==='rest'&&body.pattern)await photo('hit'+body.pattern)
   if(w.foes.some(f=>f.phase==='wind'&&f.wait<11)&&!a.recover)await p.keyboard.press('Space')
   if(a.charge===100)await p.keyboard.press('k')
   w=await frames(5)
  }
  console.log('altar',w.tick,w.players[0].hp,w.foes.length,[...seen].join(),errors.slice(0,2))
  assert.equal(w.foes.length,0)
  await frames(12);await photo('death')
  await frames(16);await photo('glory');await frames(64)
  for(const k of keys)await p.keyboard.up(k)
  keys.clear()
  await photo('passage')
  const graves=[[-8,4],[8,4],[0,-8]]
  const order=[],pulses=new Set()
  let two
  w=await frames(1)
  while(w.tick<8000&&w.players[0].hp&&w.run.lights!==7){
   const r=w.run,a=w.players[0]
   const dest=r.stage===2?[0,-7]:graves.find((_,i)=>!(r.lights&(1<<i)))
   const distance=f=>Math.hypot(a.x-f.x,a.z-f.z)
   const priority=f=>distance(f)-(f.kind==='cantor'?4:0)
   const f=w.foes.slice().sort((f,g)=>priority(f)-priority(g))[0]||{x:dest[0],z:dest[1]}
   const d=distance(f),next=new Set()
   if(f.kind&&d<2.5)next.add('j')
   if(!f.kind||d>1.85){
    if(Math.abs(a.x-f.x)>.48)next.add(a.x<f.x?'d':'a')
    if(Math.abs(a.z-f.z)>.48)next.add(a.z<f.z?'s':'w')
   }
   for(let k of keys)if(!next.has(k))await p.keyboard.up(k)
   for(let k of next)if(!keys.has(k))await p.keyboard.down(k)
   keys=next
   if(r.stage===3){
    if(r.lights===3&&!two)two=await p.evaluate(()=>localStorage.getItem('vesper.cairn.1.blade'))
    if(!r.site)await photo('roam'+r.lights)
    else{
     if(!order.includes(r.site))order.push(r.site)
     pulses.add(r.site+':'+r.pulse)
     await photo('site'+r.site)
     if(w.foes.some(g=>g.kind==='wisp'&&g.phase==='wind'))await photo('fuse')
     if(a.charge===100)await p.keyboard.press('k')
     else if(d>3.6&&!a.cool)await p.keyboard.press('l')
     else if(w.foes.some(g=>g.phase==='wind'&&g.wait<10&&distance(g)<3)&&!a.recover)await p.keyboard.press('Space')
    }
   }
   w=await frames(6)
  }
  console.log('garden',w.tick,w.players[0].hp,w.run,order,pulses.size,errors)
  assert.equal(w.run.lights,7)
  assert.deepEqual(order,[1,2,3])
  assert.equal(pulses.size,6)
  for(let k of keys)await p.keyboard.up(k)
  keys.clear()
  await frames(30);await photo('summit')
  while(w.tick<12500&&w.players[0].hp&&(w.run.stage===3||w.foes.length)){
   const a=w.players[0],f=w.foes[0]||{x:0,z:0},next=new Set()
   const d=Math.hypot(a.x-f.x,a.z-f.z)
   if(f.kind&&d<2.55)next.add('j')
   if(!f.kind||d>1.9){
    if(Math.abs(a.x-f.x)>.46)next.add(a.x<f.x?'d':'a')
    if(Math.abs(a.z-f.z)>.46)next.add(a.z<f.z?'s':'w')
   }
   for(let k of keys)if(!next.has(k))await p.keyboard.up(k)
   for(let k of next)if(!keys.has(k))await p.keyboard.down(k)
   keys=next
   if(f.kind){
    if(f.phase==='wind'&&f.wait<14&&!a.recover)await p.keyboard.press('Space')
    else if(a.charge===100&&f.phase==='rest')await p.keyboard.press('k')
    else if(!a.cool&&d>3.7)await p.keyboard.press('l')
    if(f.phase==='wind'&&f.wait<23)await photo('bell-wind'+f.pattern)
    if(f.phase==='rest'&&f.wait>35)await photo('bell-'+f.open+'-'+f.pattern)
   }
   w=await frames(5)
  }
  console.log('bell',w.tick,w.players[0].hp,w.foes,errors)
  assert.equal(w.run.stage,4);assert.equal(w.foes.length,0)
  await frames(18);await photo('shatter');await frames(100) // 1.75 s sunrise before results
  assert.equal(await p.textContent('h2',{timeout:1000}),'만종이 울렸다')
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('vesper.cairn.1.blade')))
  assert.equal(saved.lights,7)
  assert.deepEqual(saved.relics,[1,second])
  await p.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='first-light').forEach(a=>a.finish()))
  await photo('dawn')
  await p.reload()
  await p.waitForFunction(()=>window.observe!==undefined,null,{polling:30})
  assert.equal(await p.textContent('#resume'),'종탑 계속')
  await p.evaluate(()=>document.querySelector('#resume').click())
  w=await frames(10)
  assert.equal(w.run.stage,4)
  for(let n=0;n<16&&w.players[0].hp;n++)w=await frames(60)
  assert.equal(w.players[0].hp,0)
  await frames(90)
  assert.equal(await p.textContent('#again'),'종탑에서 재도전')
  await p.evaluate(()=>document.querySelector('#again').click())
  w=await frames(3)
  assert.equal(w.run.stage,4)
  assert.equal(w.players[0].hp,120)
  assert.equal(w.foes[0].hp,w.foes[0].maxHP)
  console.log('tower save → reload → wipe → retry OK')
  await p.evaluate(s=>localStorage.setItem('vesper.cairn.1.blade',s),two)
  Object.assign(saved,JSON.parse(two))
  await p.reload()
  await p.waitForFunction(()=>window.observe!==undefined,null,{polling:30})
  await p.evaluate(()=>document.querySelector('#maul').click())
  assert.equal(await p.isVisible('#resume'),false)
  await p.evaluate(()=>document.querySelector('#sword').click())
  assert.equal(await p.textContent('#resume'),'묘지 계속 · 2/3')
  await p.setViewportSize({width:320,height:568})
  await p.evaluate(()=>dispatchEvent(new Event('resize')))
  await frames(2);await photo('resume320')
  await p.evaluate(()=>document.querySelector('#resume').click())
  w=await frames(12)
  assert.equal(w.run.lights,3)
  assert.equal(w.players[0].hp,saved.hp)
  assert.equal(w.players[0].charge,saved.charge)
  assert.deepEqual(w.players[0].relics,[1,second])
  await photo('cairn320')
  console.log('solo save → reload → resume',saved)
  await p.keyboard.down('w')
  w=await frames(234)
  await p.keyboard.up('w')
  assert.equal(w.run.site,3)
  for(let n=0;n<16&&w.players[0].hp;n++)w=await frames(60)
  assert.equal(w.players[0].hp,0)
  await frames(62)
  assert.equal(await p.textContent('#again',{timeout:900}),'묘지에서 재도전')
  await p.evaluate(()=>document.querySelector('#again').click())
  w=await frames(4)
  assert.equal(w.run.lights,3)
  assert.equal(w.players[0].hp,120)
  assert.equal(w.foes.length,0)
  assert.deepEqual(w.players[0].relics,[1,second])
  console.log('idle death → cairn retry OK')
  assert.deepEqual(errors,[])
 }finally{if(b)await b.close();server.close()}
})
