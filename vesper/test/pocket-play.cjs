// No simulated clock or replacement game data. Exercise the real animation
// loop, input and adaptive backing store, not just the fixed kiln scene.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({args:['--disable-gpu']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   Object.defineProperty(navigator,'deviceMemory',{value:2})
   window.times=[]
   const raf=requestAnimationFrame
   window.requestAnimationFrame=f=>raf(t=>{if(f.name==='frame')times.push(t);f(t)})
  })
  p.setDefaultTimeout(10000)
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.tap('#solo')
  await p.waitForSelector('#exit')
  await p.evaluate(()=>{times.length=0})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:330,y:780,id:1}]})
  await p.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0)
  await p.waitForFunction(()=>times.at(-1)-times[0]>=3200)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  const stats=await p.evaluate(()=>{
   const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
   return {width:document.querySelector('canvas').width,frames:times.length,ms:times.at(-1)-times[0],
    p95:intervals[Math.floor(intervals.length*.95)],label:document.querySelector('#label').textContent}
  })
  console.log(stats)
  assert.ok(stats.width>=390&&stats.width<=488)
  assert.deepEqual(errors,[])
  await p.setViewportSize({width:844,height:390})
  await p.waitForFunction(()=>document.querySelector('canvas').width>=844)
  assert.deepEqual(errors,[])
 }finally{await b.close();server.close()}
})
