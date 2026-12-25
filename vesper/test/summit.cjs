// Short real-relay regression: start at the final threshold, then let the
// squad wipe. The rematch and subsequent win must use live keyboard inputs.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 let b
 const errors=[],packets=[],dive=[[],[]],wing=[0,0],cue=[0,0]
 try{
  b=await chromium.launch()
  const pages=await Promise.all([0,1].map(async i=>{
   const p=await b.newPage({viewport:i?{width:320,height:568}:{width:844,height:390}})
   if(process.env.POCKET&&i)await p.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{value:2}))
   p.setDefaultTimeout(18000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',ws=>ws.on(i?'framereceived':'framesent',({payload})=>{
    const d=JSON.parse(payload).data
    if(d?.p){
     packets[i]=d
     const f=d.f[0]
     if(d.r===1&&f?.[13]===6&&f[5]===1&&f[6]<24&&f[6]>4)dive[i].push([d.t,f[1],f[2]])
     if(d.run.wings)wing[i]=d.run.wings
     if(d.e.some(e=>e.key==='swoop'))cue[i]++
    }
   }))
   await p.route('**/js/game.mjs',async route=>{
    const original=await (await route.fetch()).text()
    await route.fulfill({contentType:'text/javascript',body:original.replace(' start(battle)',`
     start(battle)
     if(team.length>1){
      for(let p of battle.players)p.relics=[1,3]
      battle.run.stage=4
      battle=retryCheckpoint(battle);hero=battle.players[0];openField()
     }
    `)})
   })
   await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   return p
  }))
  const [h,g]=pages
  if(process.env.MOON){
   await h.evaluate(()=>localStorage.setItem('vesper.honor.blade','1'))
   await h.reload()
   await h.click('#moon')
  }
  await h.click('#create')
  await h.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await g.click('#maul')
  await g.click('#join')
  await g.fill('#code',await h.innerText('#number'))
  await g.click('#enter')
  await h.click('#launch')
  const shot=async name=>{
   if(process.argv[2])for(let [i,p] of pages.entries())await p.screenshot({path:process.argv[2]+'/'+name+i+'.png'})
  }
  await g.waitForFunction(()=>document.querySelector('#label').textContent.includes('심부'))
  await shot('landing')
  await Promise.all(pages.map(p=>p.waitForSelector('#leave:visible',{timeout:33000})))
  assert.deepEqual(packets[0].p,packets[1].p)
  assert.ok(packets[1].p.every(p=>!p[4]))
  assert.equal(await h.textContent('#again'),'종탑에서 재도전')
  console.log('wipe',packets[1].t,'dive',JSON.stringify(dive))
  assert.deepEqual(dive[0],dive[1])
  assert.ok(new Set(dive[0].map(a=>a[2])).size>=2)
  await h.click('#again')
  await g.waitForSelector('#over',{state:'hidden'})
  assert.equal(packets[1].r,2)
  assert.equal(!!packets[1].moon,!!process.env.MOON)
  assert.equal(packets[1].run.stage,4)
  assert.deepEqual(packets[1].p.map(p=>[p[4],p[14]]),[[120,0],[120,1]])
  await Promise.all(pages.map(p=>p.keyboard.down('j')))
  const until=Date.now()+50000
  while(Date.now()<until&&packets[0].f.length&&packets[0].p.some(p=>p[4])){
   await Promise.all(pages.map(async(p,i)=>{
    const a=packets[i].p[i],f=packets[i].f[0]
    if(!f||!a[4])return
    const dist=Math.hypot(f[1]-a[1],f[2]-a[2])
    const e=packets[i].run.eclipse
    if(e&&e.at-packets[i].t<=11&&e.at>=packets[i].t&&!a[10]&&e.marks.some(m=>Math.hypot(a[1]/1000-m.x,a[2]/1000-m.z)<=2.04))await p.keyboard.press('Space')
    else if(f[5]===1&&f[6]<=13&&!a[10])await p.keyboard.press('Space')
    else if(a[9]===100)await p.keyboard.press('k')
    else if(!a[13]&&dist>2700)await p.keyboard.press('l')
   }))
   await new Promise(r=>setTimeout(r,60))
  }
  assert.equal(packets[0].f.length,0)
  await Promise.all(pages.map(p=>p.waitForSelector('#dawn')))
  await h.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.animationName==='first-light').map(a=>a.finished)))
  await shot('dawn')
  for(let p of pages)assert.equal(await p.textContent('h2'),'만종이 울렸다')
  assert.deepEqual(packets[0].p,packets[1].p)
  assert.deepEqual(errors,[])
  console.log('tower retry → dawn',packets.map(p=>p.t),packets[0].p.map(a=>a[4]))
  console.log('wings',wing,'swoop',cue)
  assert.ok(wing[0]>0&&wing[0]===wing[1]&&cue[0]>0&&cue[0]===cue[1])
  await h.click('#again')
  await g.waitForSelector('#over',{state:'hidden'})
  for(const p of pages)assert.equal(await p.isVisible('#attack'),true)
  assert.equal(packets[1].r,3)
  assert.equal(!!packets[1].moon,!!process.env.MOON)
  for(const [i,p] of pages.entries()){
   assert.equal(await p.evaluate(k=>localStorage.getItem('vesper.honor.'+k),i?'maul':'blade'),process.env.MOON?'2':'1')
  }
 }catch(e){console.error(e.stack,errors.slice(0,2),packets[0]?.f,packets[0]?.p);process.exitCode=1}
 finally{if(b)await b.close();server.close()}
})
