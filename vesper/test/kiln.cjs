// Chromium software raster, handheld viewport. Reproducible 4-keeper swarm;
// count RGBA storage for canvases and decoded atlases, not process RSS.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
const dir=process.argv[2],ram=+(process.env.RAM||2),rate=+(process.env.CPU||4)
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({args:['--disable-gpu']})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate})
  await page.addInitScript(ram=>{
   Object.defineProperty(navigator,'deviceMemory',{value:ram})
   Object.defineProperty(navigator,'hardwareConcurrency',{value:ram*2})
   const sheets=[],buffers=[],create=document.createElement.bind(document),decode=createImageBitmap
   document.createElement=(...args)=>{
    const el=create(...args)
    if(el instanceof HTMLCanvasElement)buffers.push(el)
    return el
   }
   window.createImageBitmap=async(...args)=>{
    const el=await decode(...args);sheets.push(el);return el
   }
   const sum=els=>+(els.reduce((n,x)=>n+x.width*x.height,0)/262144).toFixed(2)
   window.mem=()=>[sum(sheets),sum(buffers),sum([document.querySelector('canvas')])]
   const native=requestAnimationFrame
   window.stamps=[]
   window.requestAnimationFrame=f=>native(function(t){
    if(f.name==='frame')stamps.push(t)
    f(t)
   })
  },ram)
  await page.route('**/js/game.mjs',async route=>{
   const src=await (await route.fetch()).text()
   await route.fulfill({contentType:'text/javascript',body:src+`
import {ascend} from './carillon.mjs'
import {enterGarden} from './vigil.mjs'
import {spawn} from './battle.mjs'
window.drill=async(rounds)=>{
 hammer=await loadWarden('maul')
 moon=true
 reset(['a','b','c','d'])
 for(const [i,a] of battle.players.entries())a.maul=i%2===1
 window.boot=mem()
 const go=()=> {
  const keys=Object.fromEntries(battle.players.map(a=>[a.id,{attack:true}]))
  const events=progress(battle,keys)
  wall+=dt
  fx.tick(dt);play(events);stamp();paint(dt)
 }
 // Real RAF pacing at a fixed one sim tick per callback.
 active=false
 const samples=[]
 for(let i=0;i<148;i++){
  await new Promise(resolve=>requestAnimationFrame(resolve))
  const t=performance.now()
  go()
  samples.push(performance.now()-t)
  if(window.shoot&&(i===0||i===80))window.capture(i,canvas.toDataURL())
 }
 const end=stamps.slice(-148)
 const intervals=end.slice(1).map((t,i)=>t-end[i])
 const pct=a=>{a.sort((a,b)=>a-b);return [.5,.95,1].map(n=>+a[Math.ceil(a.length*n)-1].toFixed(2))}
 const levels=[mem()],loops=[]
 for(let round=0;round<rounds;round++){
  if(round){
   for(const [i,a] of battle.players.entries())a.maul=i%2===1
   const times=[]
   for(let n=0;n<148;n++){
    times.push(await new Promise(resolve=>requestAnimationFrame(resolve)))
    go()
   }
   loops.push({round,interval:pct(times.slice(1).map((t,i)=>t-times[i])),mem:mem()})
  }
  battle.foes=[]
  for(let i=1;i<=4;i++){
   if(i<3){
    battle.foes=[];battle.run.altar=battle.tick
    for(const a of battle.players)a.pick=i
    progress(battle,{})
   }else if(i===3){battle.foes=[];enterGarden(battle)}
   else ascend(battle,player,spawn)
   hero=battle.players[0];openField();active=false;paint(dt)
   levels.push(mem())
  }
  reset(['a','b','c','d']);active=false;paint(dt);levels.push(mem())
 }
 return {ready:window.loaded,boot,loops,levels,cpu:pct(samples),interval:pct(intervals),over25:intervals.filter(n=>n>25).length}
}
window.loaded=performance.now()
`})
  })
  await page.exposeFunction('capture',(i,src)=>{if(dir)require('fs').writeFileSync(dir+'/frame'+i+'.png',Buffer.from(src.split(',')[1],'base64'))})
  await page.addInitScript(arg=>{window.shoot=arg},!!dir)
  await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await page.waitForFunction(()=>!!window.drill)
  const result=await page.evaluate(async n=>({...await drill(n),webp:performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.webp')).reduce((s,r)=>s+r.encodedBodySize,0)}),+(process.env.SOAK||1))
  console.log(JSON.stringify({ram,rate,...result,errors}))
  assert.deepEqual(errors,[])
  if(!process.env.BASE){
   assert.ok(result.boot[0]<(ram<=4?66:148))
   assert.ok(Math.max(...result.levels.map(a=>a[1]))<20)
   for(let i=5;i<result.levels.length;i+=5)assert.ok(result.levels[i][1]<=result.levels[0][1]+.2)
   assert.ok(result.loops.every(x=>x.mem[0]===result.boot[0]))
  }
 }finally{await browser.close();server.close()}
})
