// Two independent browsers. Skip the corridor encounter, then choose and
// spend through actual input and the external relay. No injected peer data.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/vesper/'
 const browsers=[],errors=[],logs=[[],[]]
 try{
  const [h,g]=await Promise.all([0,1].map(async i=>{
   const b=await chromium.launch()
   browsers.push(b)
   const p=await b.newPage({hasTouch:!!process.env.SLUICE,viewport:i?{width:390,height:844}:{width:844,height:390}})
   p.setDefaultTimeout(7500)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',s=>s.on(i?'framereceived':'framesent',({payload})=>{
    const d=JSON.parse(payload).data
    if(d?.p)logs[i].push(d)
   }))
   if(i&&process.env.SLUICE)await p.addInitScript(()=>{
    const Native=WebSocket
    window.WebSocket=class extends Native{constructor(...args){super(...args);window.relay=this}}
   })
   if(!i)await p.route('**/js/game.mjs',async r=>{
    const game=await (await r.fetch()).text()
    await r.fulfill({contentType:'text/javascript',body:game.replace(' start(battle)',`
     start(battle)
     battle.foes=[];battle.tick=1;battle.run.altar=1
     battle.run.glass=3
     for(const p of battle.players)p.charge=100
    `)})
   })
   await p.goto(url)
   return p
  }))
  await h.click('#create')
  await h.waitForSelector('#number')
  const code=await h.innerText('#number')
  await h.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await g.goto(url+'?room='+code)
  if(process.env.MAUL)await g.click('#maul')
  await g.click('#enter')
  await h.click('#launch')
  await g.waitForSelector('#exit:visible')

  await Promise.all([h,g].map(p=>p.waitForSelector('[data-gift="6"]')))
  assert.equal(await h.locator('#council i').count(),1)
  assert.equal(await h.locator('#council i').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)')
  await g.keyboard.press('6')
  await g.keyboard.press('4')
  await g.waitForFunction(()=>document.querySelector('[data-gift="6"]').classList.contains('chosen'))
  await h.waitForFunction(()=>document.querySelector('#vow').textContent.includes('축복'))
  await h.waitForSelector('#council svg')
  assert.equal(await h.locator('#council b').getAttribute('title'),'2P · 태양의 인장')
  if(process.argv[2])await g.screenshot({path:process.argv[2]+'/waiting.png'})
  await h.click('[data-gift="4"]')
  await g.waitForFunction(()=>document.querySelector('#label').textContent.includes('공방'))
  await g.waitForSelector('#toll:enabled:visible')
  if(process.env.SLUICE){
   const c=await g.context().newCDPSession(g)
   const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
   const until=async test=>{
    const end=Date.now()+5500
    while(Date.now()<end){
     if(test())return
     await new Promise(r=>setTimeout(r,25))
    }
    throw Error('relay timeout')
   }
   await touch('touchStart',{id:1,x:49,y:562})
   await touch('touchMove',{id:1,x:209,y:604})
   await until(()=>logs[1].at(-1)?.run.valves===2)
   await touch('touchEnd')
   const d=logs[1].find(d=>d.e.some(e=>e.key==='quench'))
   assert.deepEqual(d,logs[0].find(a=>a.t===d.t))
   assert.equal(d.run.glass,1)
   await g.evaluate(()=>relay.close())
   await until(()=>logs[0].at(-1).p[1][12])
   const prev=logs[1].at(-1).t
   await until(()=>logs[1].at(-1).t>prev&&!logs[1].at(-1).p[1][12])
   const back=logs[1].at(-1)
   assert.equal(back.run.valves,2);assert.equal(back.run.vent,d.run.vent)
   await g.keyboard.press('Space')
   await until(()=>logs[1].at(-1).p[1][10]>0)
   await until(()=>logs[1].at(-1).t>=d.run.since+147)
   for(const a of logs){
    assert.equal(a.filter(u=>u.e.some(e=>e.key==='quench')).length,1)
    assert.equal(a.at(-1).run.valves,2)
   }
   if(process.argv[2])await g.screenshot({path:process.argv[2]+'/rejoin.png'})
   assert.deepEqual(errors,[])
   console.log('guest opened right sluice at',d.run.vent,'rejoined',prev,back.t,'roll OK, no duplicate',logs[1].at(-1).t)
   return
  }
  await g.keyboard.press('k')
  await Promise.all([h,g].map(p=>p.waitForFunction(()=>document.querySelector('#ward').textContent==='18')))
  if(process.argv[2])await g.screenshot({path:process.argv[2]+'/guest-ward.png'})
  const d=logs[1].find(d=>d.ward?.every(x=>x===18))
  assert.deepEqual(d.g,[[0,4],[0,6]])
  assert.deepEqual(d,logs[0].find(a=>a.t===d.t))
  assert.equal(d.e.filter(e=>e.key==='aegis').length,2)
  await Promise.all([h,g].map(p=>p.waitForFunction(()=>document.querySelector('#ward').textContent==='')))
  assert.deepEqual(errors,[])
  console.log('two peers chose 4/6, guest cast ward +18 x2 at',d.t,'shield consumed on both screens')
 }catch(e){console.error(e.stack,errors,logs.map(l=>[l.length,l.at(-1)?.t,JSON.stringify(l.at(-1)?.g),l.filter(a=>a.ward).length,l.at(-1)?.p[1][9]]));process.exitCode=1}
 finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
})
