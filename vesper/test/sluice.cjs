// Snapshot the same cooperative interception and discharge on the real canvas.
// BASE=... substitutes committed modules via Playwright, not a second checkout.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
const folder=process.argv[2]
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  for(const [width,height,moon,reduced] of [[844,390,false,false],[390,844,true,false],[320,568,true,true],[1366,768,false,false]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.route('**/js/*.mjs',async route=>{
    const file=route.request().url().split('/').pop()
    if(file!=='game.mjs'&&!process.env.BASE)return route.continue()
    const src=process.env.BASE?require('child_process').execFileSync('git',['show',process.env.BASE+':vesper/js/'+file],{encoding:'utf8'}):await (await route.fetch()).text()
    await route.fulfill({contentType:'text/javascript',body:src+(file==='game.mjs'?`
window.heat=moon=>{
 reset(['a','b'])
 battle.moon=moon
 battle.foes=[];battle.tick=battle.run.altar=1
 progress(battle,{a:{pick:1,stage:0},b:{pick:2,stage:0}})
 hero=battle.players[0];openField()
 hero.x=0
 window.walk=n=>{
  const r=battle.run
  while(battle.tick-r.since<n){
   const t=battle.tick-r.since
   const events=progress(battle,{b:t>=35&&t<75?{x:1}:{}})
   wall+=dt;fx.tick(dt);play(events);stamp()
  }
  paint(dt)
  return [hero.hp,r.valves,r.vent,r.glass,battle.foes.length]
 }
}
`:'')})
   })
   await page.addInitScript(()=>{const raf=requestAnimationFrame;window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)})
   await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await page.waitForFunction(()=>!!window.heat)
   await page.evaluate(m=>heat(m),moon)
   let trace=[]
   for(let t of [41,77,105,119,146]){
    const state=await page.evaluate(n=>walk(n),t)
    trace.push(state)
    if(!process.env.BASE&&t===77)assert.equal(state[1],2)
    if(folder)await page.screenshot({path:folder+'/'+width+'_'+t+'.png'})
   }
   console.log(width,JSON.stringify(trace))
   assert.deepEqual(errors,[])
   await page.close()
  }
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser.close();server.close()}
})
