// Start with a real storage checkpoint. Observe state but drive the run only
// through the DOM / keyboard and the production frame loop.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true})
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/js/game.mjs',async route=>{
   const src=await (await route.fetch()).text()
   await route.fulfill({contentType:'text/javascript',body:src+`
window.probe=()=>({r:battle.run,hp:hero.hp,x:hero.x,z:hero.z,action:hero.action,t:battle.tick,ward:hero.ward,charge:hero.charge,foes:battle.foes.length})
`})
  })
  await page.addInitScript(()=>{
   const raf=requestAnimationFrame
   let cb,t=0
   window.requestAnimationFrame=fn=>fn.name==='frame'?(cb=fn,1):raf(fn)
   window.framesOf=n=>{while(n-->0)cb(t+=1000/60);return window.probe()}
  })
  await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await page.waitForFunction(()=>!!window.probe)
  await page.evaluate(async()=>{
   const {world,player}=await import('./js/battle.mjs')
   const {enterGarden}=await import('./js/vigil.mjs')
   const {mark}=await import('./js/cairn.mjs')
   const w=world()
   player(w,'self').relics=[1,5]
   enterGarden(w)
   Object.assign(w.players[0],{hp:1,charge:91,ward:1})
   w.run.lights=6
   mark(w)
  })
  const run=n=>page.evaluate(n=>framesOf(n),n)
  const save=()=>page.evaluate(()=>localStorage.getItem('vesper.cairn.1.blade'))
  const old=await save()
  await page.reload()
  await page.tap('#maul')
  assert.ok(await page.isHidden('#resume'))
  await page.tap('#sword')
  assert.match(await page.innerText('#resume'),/2\/3/)
  await page.tap('#resume')
  let a=await run(2)
  assert.deepEqual([a.r.lights,a.hp,a.ward,a.charge],[6,1,1,91])
  async function approach(){
   await page.keyboard.down('a');await page.keyboard.down('w')
   await run(95);await page.keyboard.up('w')
   const p=await run(39);await page.keyboard.up('a')
   assert.equal(p.r.site,1,JSON.stringify(p))
   return p
  }
  a=await approach()
  await run(225)
  assert.equal(await save(),old)
  assert.match(await page.innerText('#again'),/묘지/)
  await page.tap('#again')
  a=await run(4)
  assert.deepEqual([a.r.lights,a.r.site,a.hp,a.charge,a.foes,a.r.chime],[6,0,120,50,0,undefined])
  a=await approach()
  a=await run(a.r.chime+60-a.t)
  await page.tap('#dodge')
  a=await run(5)
  assert.equal(a.r.answer,a.r.chime+62)
  assert.equal(a.action,'roll')
  assert.equal(await save(),old)
  await page.tap('#exit')
  assert.equal(await page.locator('#rest section').count(),2)
  if(process.argv[2])await page.screenshot({path:process.argv[2]+'/held.png'})
  await page.tap('#retire')
  await page.tap('#resume')
  const b=await run(2)
  assert.deepEqual([b.r.lights,b.hp,b.charge,b.ward,b.r.site],[6,1,91,1,0])
  assert.deepEqual(errors,[])
  console.log('320: 2/3 save → death → retry → touch parry',a.r.answer,'hp',a.hp,'→ exit → 2/3 untouched')
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser.close();server.close()}
})
