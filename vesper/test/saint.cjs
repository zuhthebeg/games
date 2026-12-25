// Skip to the altar, then use only keyboard events and RAF to solve the fight.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
  b=await chromium.launch()
  const p=await b.newPage({viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/js/game.mjs',async r=>{
   const original=await (await r.fetch()).text()
   await r.fulfill({contentType:'text/javascript',body:original.replace(' start(battle)',`
    start(battle)
    battle.foes=[]
    battle.run.stage=1;battle.run.altar=1;hero.relics=[1]
    progress(battle,{self:{stage:1,pick:3}})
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
  assert.equal(await p.textContent('h2',{timeout:1000}),'순교자의 제단 확보')
  assert.deepEqual(errors,[])
 }finally{if(b)await b.close();server.close()}
})
