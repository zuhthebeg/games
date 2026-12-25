// A full control path on mobile: real multi-touch J hold, toll and plunge.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
const out=process.argv[2]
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
  const tick=n=>p.evaluate(n=>tick(n),n)
  const shot=name=>out&&p.screenshot({path:out+'/rite-'+name+'.png'})
  await tick(1)
  const c=await p.context().newCDPSession(p)
  const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
  const point=async(sel,id)=>{
   const b=await p.locator(sel).boundingBox()
   return {id,x:b.x+b.width/2,y:b.y+b.height/2}
  }
  await touch('touchStart',await point('#solo',1));await touch('touchEnd')
  await p.waitForSelector('#exit')
  const j=await point('#attack',1),k=await point('#toll',2),l=await point('#rush',3)
  await touch('touchStart',j);await tick(87);await shot('mark')
  let n=87
  while(await p.isDisabled('#toll')&&n<440){await tick(5);n+=5}
  assert.ok(n<440,errors.join())
  await shot('ready')
  await touch('touchStart',j,k);await tick(19);await shot('draw')
  await touch('touchEnd',j)
  assert.ok(await p.isDisabled('#toll'))
  await tick(18);await shot('peal')
  await tick(22);await shot('glass')
  assert.ok(await p.isEnabled('#rush')&&await p.isHidden('#over'))
  await touch('touchStart',j,l);await tick(10);await shot('rush')
  assert.ok(await p.isDisabled('#rush'))
  await touch('touchEnd');await touch('touchStart',j);await tick(95)
  await touch('touchEnd');await tick(100)
  assert.deepEqual(errors,[])
  assert.equal(await p.textContent('h2',{timeout:500}),'회랑 확보')
  console.log('toll',n,await p.textContent('#label'),await p.$eval('#hp',e=>e.style.width))
  assert.match(await p.innerText('#altar small'),/2.*66/)
  for(let [width,height] of [[320,510],[844,390],[390,844]]){
   await p.setViewportSize({width,height});await tick(3)
   await shot('altar-'+width)
   assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#altar button')].every(e=>{
    let b=e.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight&&b.x>=0&&b.right<=innerWidth
   })))
  }
  await touch('touchStart',await point('[data-gift="2"]',1));await touch('touchEnd')
  await tick(6)
  assert.equal(await p.locator('#seals svg').count(),1)
  assert.match(await p.innerText('#label'),/공방.*19/)
  assert.equal(await p.$eval('#hp',e=>parseFloat(e.style.width).toFixed(1)),'80.8')
  await shot('forge');await tick(79);await shot('heat')
  await tick(27);await shot('blast')
  console.log('forge',await p.textContent('#label'),await p.$eval('#hp',e=>e.style.width))
  await tick(520)
  assert.equal(await p.textContent('h2',{timeout:800}),'종이 멎었다')
  await touch('touchStart',await point('#again',1));await touch('touchEnd')
  await tick(6)
  assert.equal(await p.locator('#seals svg').count(),0)
  assert.match(await p.innerText('#label'),/회랑.*14/)
  assert.equal(await p.textContent('#glass'),'')
  console.log('wipe and clean solo retry')
  assert.deepEqual(errors,[])
 }finally{if(browser)await browser.close();server.close()}
})
