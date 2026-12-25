// Live relay, real hold across the gate. Only the approach distance and
// end boss HP are shortened. No synthetic input or injected results.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const browsers=[],errors=[],logs=[[],[]],dir=process.argv[2]
 const close=process.env.CLOSE
 try{
  const [h,g]=await Promise.all([0,1].map(async i=>{
   const b=await chromium.launch()
   browsers.push(b)
   const p=await b.newPage({viewport:i?{width:390,height:844}:{width:844,height:390},hasTouch:true,isMobile:true})
   p.setDefaultTimeout(9500)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',s=>s.on(i?'framereceived':'framesent',({payload})=>{
    const d=JSON.parse(payload).data
    if(d?.p)logs[i].push(d)
   }))
   await p.route('**/js/game.mjs',async r=>{
    const src=process.env.BASE?require('child_process').execFileSync('git',['show',process.env.BASE+':vesper/js/game.mjs'],{encoding:'utf8'}):await (await r.fetch()).text()
    await r.fulfill({contentType:'text/javascript',body:src.replace(' start(battle)',`
     start(battle)
     if(team.length>1){
      for(const p of battle.players)p.relics=[1,3]
      Object.assign(battle.run,{stage:3,lights:7})
      battle=retryCheckpoint(battle)
      hero=battle.players[0];battle.players[1].z=2.6
      openField()
     }
    `)+`
     window.probe=()=>[battle.run.stage,!!stick,attackID!==null,hero.action]
     window.paints=0
     const originalPaint=paint
     paint=(...args)=>{paints++;return originalPaint(...args)}
    `})
   })
   await p.route('**/js/carillon.mjs',async r=>r.fulfill({contentType:'text/javascript',body:(await (await r.fetch()).text()).replace('1920*','8*')}))
   await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   return p
  }))
  await h.click('#create')
  await h.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await g.click('#maul')
  await g.click('#join')
  await g.fill('#code',await h.innerText('#number'))
  await g.click('#enter')
  await h.click('#launch')
  await g.waitForFunction(()=>probe()[0]===3)
  const c=await g.context().newCDPSession(g)
  const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
  const box=await g.locator('#attack').boundingBox()
  const pad={id:1,x:49,y:468},attack={id:2,x:box.x+box.width/2,y:box.y+box.height/2}
  await touch('touchStart',pad)
  pad.y-=85
  await touch('touchMove',pad)
  await touch('touchStart',pad,attack)
  await g.waitForFunction(()=>probe()[0]===4)
  const state=await g.evaluate(()=>probe())
  console.log('on entry',state,'tick',logs[1].at(-1).t)
  if(process.env.BASE)return
  assert.deepEqual(state.slice(0,3),[4,true,true])
  await h.waitForSelector('#dawn')
  await touch('touchEnd')
  await g.waitForSelector('#dawn')
  for(const p of [h,g]){
   assert.deepEqual(await p.locator('#dawn .pilgrim').evaluateAll(nodes=>nodes.map(n=>n.dataset.arm)),['blade','maul'])
  }
  const frames=await g.evaluate(()=>paints),count=logs[1].length
  await g.evaluate(()=>Promise.all(document.querySelector('#dawn').getAnimations().map(a=>a.finished)))
  console.log('ended',logs[1].at(-1).t,'hidden paints',await g.evaluate(()=>paints)-frames,'heartbeats',logs[1].length-count)
  assert.equal(await g.evaluate(()=>paints),frames)
  assert.ok(logs[1].length>count)
  if(close){
   await h.tap('#leave')
   await g.waitForSelector('#dismissed')
   assert.doesNotMatch(await g.innerText('#dawn'),/대기/)
   if(dir)await g.screenshot({path:dir+'/closed.png'})
   await g.tap('#leave')
   await g.waitForSelector('#solo')
   assert.equal(await g.getAttribute('#maul','data-rank'),'1')
  }else{
   await h.tap('#again')
   await g.waitForFunction(()=>probe()[0]===3)
   assert.deepEqual(await g.evaluate(()=>probe()),[3,false,false,'idle'])
  }
  assert.deepEqual(errors,[])
 }catch(e){console.error(e.stack,errors,logs[0].at(-1)?.p);process.exitCode=1}
 finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
})
