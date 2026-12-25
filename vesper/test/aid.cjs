// Freeze a four-player corridor and inspect the rescue ring/edge needles.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const perf=!!process.env.PERF
 const b=await chromium.launch({args:perf?['--disable-gpu']:[]}),errors=[]
 try{
  const p=await b.newPage(perf?{deviceScaleFactor:3,hasTouch:true}:{})
  if(perf){
   await p.addInitScript(()=>{
    Object.defineProperty(navigator,'deviceMemory',{value:2})
    const raf=requestAnimationFrame
    window.times=[]
    window.requestAnimationFrame=f=>raf(t=>{if(f.name==='frame')times.push(t);f(t)})
   })
   const c=await p.context().newCDPSession(p)
   await c.send('Emulation.setCPUThrottlingRate',{rate:4})
  }
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/js/game.mjs',async r=>{
   const src=await (await r.fetch()).text()
   await r.fulfill({contentType:'text/javascript',body:src+`
   window.aid=(scene)=>{
    party=null
    reset(['one','two','three','four'])
    party={host:true,connected:false}
    const [a,b,c,d]=battle.players
    a.x=a.z=0
    Object.assign(b,{x:1.1,z:.1,hp:0,revive:44,aid:1})
    Object.assign(c,{x:11,z:11,hp:0})
    Object.assign(d,{x:10,z:10,hp:0})
    if(scene==='wait'){b.x=-2.4;b.revive=b.aid=0;c.x=-9;c.z=-9}
    if(scene==='wake'){Object.assign(b,{hp:54,grace:82,revive:0,aid:0});c.away=d.away=true}
    if(scene==='stack'){Object.assign(c,{x:.95,z:.1,revive:36,aid:1});d.away=true}
    size();paint(0)
   }`})
  })
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.waitForFunction(()=>!!window.aid)
  if(perf){
   await p.setViewportSize({width:390,height:844})
   for(const scene of ['wake','stack','aid']){
    await p.evaluate(s=>{aid(s);times.length=0},scene)
    await p.waitForFunction(()=>times.at(-1)-times[0]>=2000)
    console.log(scene,await p.evaluate(()=>{
     const dt=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
     return {frames:times.length,p95:dt[Math.floor(dt.length*.95)].toFixed(1),width:document.querySelector('canvas').width}
    }))
   }
   assert.deepEqual(errors,[])
   return
  }
  for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
   await p.setViewportSize({width,height})
   await p.emulateMedia({reducedMotion:width===320?'reduce':'no-preference'})
   for(const scene of ['wait','aid','stack','wake']){
    await p.evaluate(s=>aid(s),scene)
    if(process.argv[2])await p.screenshot({path:process.argv[2]+'/'+scene+width+'.jpg'})
   }
  }
  assert.deepEqual(errors,[])
  console.log('rescue x16')
 }finally{await b.close();server.close()}
})
