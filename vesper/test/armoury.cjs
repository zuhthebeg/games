const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
const out=process.argv[2]
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch(),errors=[]
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5500)
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  const shot=async name=>{if(out)await p.screenshot({path:out+'/'+name+'.png'})}
  await p.waitForSelector('#solo')
  await shot('sword')
  await p.tap('#maul')
  await p.reload()
  await p.waitForSelector('#maul[aria-pressed=true]')
  for(const [width,height] of [[320,568],[844,390],[1366,768],[390,844]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>document.querySelector('#portrait img').decode())
   await shot('maul-'+width)
   const overflow=await p.$eval('#gate',e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])
   assert.deepEqual(overflow,[0,0],''+width+' '+overflow)
  }
  assert.ok(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('/maul0.webp'))))
  await p.route('**/assets/maul.json',route=>route.abort(),{times:1})
  await p.tap('#solo')
  await p.waitForSelector('#solo:enabled:has-text("재시도")')
  assert.equal(await p.isVisible('#exit'),false)
  await p.evaluate(()=>{
   let frame,now=performance.now()
   window.requestAnimationFrame=f=>frame=f
   window.turn=n=>{while(n--)frame(now+=1000/60)}
  })
  await p.tap('#solo')
  await p.waitForSelector('#exit')
  assert.equal(await p.getAttribute('#attack','aria-label'),'강타 J')
  await p.evaluate(()=>turn(1))
  await shot('stance')
  const c=await p.context().newCDPSession(p)
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:330,y:780,id:1}]})
  for(let n of [15,34,22,21,7,6,210]){
   await p.evaluate(n=>turn(n),n)
   await shot('attack-'+n)
  }
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  const charge=await p.$eval('#mana',e=>parseFloat(e.style.width))
  assert.ok(charge>0)
  console.log('maul',charge,await p.innerText('#label'),errors)
  assert.deepEqual(errors,[])
 }finally{await browser.close();server.close()}
})
