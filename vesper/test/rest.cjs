// Freeze only the frame clock; no direct mutation of the player's state.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch(),errors=[],out=process.argv[2]
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(6000)
  await p.route('**/js/game.mjs',async r=>r.fulfill({contentType:'text/javascript',body:(await (await r.fetch()).text())+
   '\nwindow.readBattle=()=>[battle.tick,wall,hero.hp,hero.x,hero.z,hero.action,hero.charge,hero.cool,fx.stop,battle.foes.map(f=>[f.x,f.z,f.wait,f.hp])]'}))
  await p.addInitScript(()=>{
   let cb,now=0
   const raf=requestAnimationFrame
   window.requestAnimationFrame=f=>f.name==='frame'?(cb=f,1):raf(f)
   window.advance=n=>{while(n-->0)cb(now+=1000/60);return readBattle()}
  })
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  const step=n=>p.evaluate(n=>advance(n),n)
  await p.tap('#solo')
  await p.keyboard.down('d')
  const first=await step(12)
  await p.keyboard.press('Escape')
  await p.keyboard.down('j')
  await p.keyboard.press('l')
  const after=await step(300)
  console.log('5s away: tick',first[0],after[0],'hp',first[2],after[2],'charge',first[6],after[6])
  assert.deepEqual(after,first)
  const frame=()=>p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.5).length)
  const original=await frame()
  assert.ok(original>10000)
  for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
   await p.setViewportSize({width,height})
   assert.deepEqual(await step(2),first)
   assert.equal(await frame(),original)
   const b=await p.locator('#rest').boundingBox()
   assert.ok(b.y>=0&&b.x>=0&&b.y+b.height<=height&&b.x+b.width<=width)
   if(out)await p.screenshot({path:out+'/rest'+width+'.png'})
  }
  await p.tap('#continue')
  const resumed=await step(6)
  assert.equal(resumed[5],'idle')
  assert.equal(resumed[3],first[3])
  assert.ok(resumed[0]>after[0]&&resumed[0]<=after[0]+7)
  await p.keyboard.up('d');await p.keyboard.up('j')
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
  assert.deepEqual(await step(130),resumed)
  await p.keyboard.press('Escape')
  await p.keyboard.down('j')
  const hit=await step(65)
  assert.ok(hit[6]>0)
  await p.tap('#exit')
  assert.deepEqual(await step(70),hit)
  await p.tap('#retire')
  await p.waitForSelector('#solo')
  await p.tap('#solo')
  assert.equal((await step(8))[5],'idle')
  assert.deepEqual(errors,[])
  console.log('4 sizes, resume, blur, attack, pause and new run OK')
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser.close();server.close()}
})
