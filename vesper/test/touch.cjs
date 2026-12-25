// Real multi-pointer dispatch via CDP, not synthetic pointer events.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
  browser=await chromium.launch()
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   let fn,now=0
   window.requestAnimationFrame=f=>{fn=f}
   window.tick=n=>{while(n-->0)fn(now+=1000/60)}
  })
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.waitForSelector('#solo')
  await p.evaluate(()=>tick(1))
  const c=await p.context().newCDPSession(p)
  const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
  const point=async(sel,id)=>{
   const b=await p.locator(sel).boundingBox()
   return {id,x:b.x+b.width/2,y:b.y+b.height/2}
  }
  await touch('touchStart',await point('#solo',1));await touch('touchEnd')
  await p.waitForSelector('#exit')
  const left={id:1,x:65,y:721},right=await point('#attack',2),roll=await point('#dodge',3)
  await touch('touchStart',left)
  left.x+=50
  await touch('touchMove',left)
  await p.evaluate(()=>tick(27))
  await touch('touchStart',left,right)
  await p.evaluate(()=>tick(17))
  const charge=await p.$eval('#mana',e=>parseFloat(e.style.width))
  assert.ok(charge>0)
  await touch('touchStart',left,right,roll)
  await p.evaluate(()=>tick(2))
  assert.equal(await p.$eval('#dodge',e=>e.style.opacity),'0.46')
  await touch('touchCancel')
  await p.evaluate(()=>tick(120))
  assert.equal(await p.$eval('#dodge',e=>e.style.opacity),'1')
  assert.equal(await p.$eval('#mana',e=>parseFloat(e.style.width)),charge)
  assert.deepEqual(errors,[])
  console.log('390: stick + strike + cancel into roll, touchCancel released all; charge',charge)
  await p.evaluate(()=>{
   localStorage.setItem('vesper.maul','1')
   localStorage.setItem('vesper.cairn.1.maul',JSON.stringify({hp:92,charge:100,relics:[2,3],lights:3}))
  })
  await p.reload()
  await p.waitForSelector('#resume')
  await touch('touchStart',await point('#resume',1));await touch('touchEnd')
  await p.waitForSelector('#exit')
  assert.equal(await p.getAttribute('#attack','aria-label'),'강타 J')
  left.x=65
  await touch('touchStart',left)
  left.y-=55
  await touch('touchMove',left)
  await p.evaluate(()=>tick(222))
  await touch('touchEnd')
  assert.match(await p.textContent('#label'),/묘지 2.3 · 잔당 9/)
  await touch('touchStart',await point('#toll',1));await touch('touchEnd')
  await p.evaluate(()=>tick(46))
  assert.equal(await p.$eval('#mana',e=>parseFloat(e.style.width)),0)
  assert.deepEqual(errors,[])
  console.log('390: resume maul, walk to final tomb, toll',await p.textContent('#label'))
 }finally{if(browser)await browser.close();server.close()}
})
