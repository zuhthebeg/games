// Snapshot the same two-keeper response on both bosses on the real canvas.
// BASE=... substitutes committed modules via Playwright, not a second checkout.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
const folder=process.argv[2],scar=!!process.env.SCAR
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  for(const stage of scar?[4]:[2,4])for(const [width,height,moon,reduced] of [[844,390,false,false],[390,844,true,false],[320,568,true,true],[1366,768,false,false]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.route('**/js/*.mjs',async route=>{
    const file=route.request().url().split('/').pop()
    if(file!=='game.mjs'&&!process.env.BASE)return route.continue()
    const src=process.env.BASE?require('child_process').execFileSync('git',['show',process.env.BASE+':vesper/js/'+file],{encoding:'utf8'}):await (await route.fetch()).text()
    await route.fulfill({contentType:'text/javascript',body:src+(file==='game.mjs'?`
window.pulse=([stage,moon,scar,breakSeal])=>{
 if(scar){
  reset(['a','b','c','d'])
  battle.moon=moon
  for(let p of battle.players)p.relics=[1,3]
  battle.run.stage=4
  battle=retryCheckpoint(battle)
  if(moon&&innerWidth===390)battle.run.nextMoon=103
  hero=battle.players[0];openField();party={host:true}
  const f=battle.foes[0]
  Object.assign(f,{x:0,z:0,tx:0,tz:0,phase:'wind',wait:40,pattern:6,heading:0})
  for(const [i,p] of battle.players.entries())Object.assign(p,{x:[1.2,-1.2,-.7,1][i],z:[1,1,-1,-1][i]})
  const events=[]
  window.walk=n=>{
   while(battle.tick<n){
    const t=battle.tick
    const out=progress(battle,{b:{dodge:breakSeal&&t===34},a:{attack:t===60}})
    wall+=dt;fx.tick(dt);play(out);stamp()
    for(let e of out)if(['stain','perfect','unison','hurt','slam'].includes(e.key))events.push([t+1,e.key,e.amount])
   }
   paint(dt)
   return events
  }
  window.swap=()=>{hero=battle.players[1];paint(dt)}
  return
 }
 reset(['a','b'])
 battle.moon=moon
 for(let p of battle.players)p.relics=[1,3]
 battle.run.stage=stage
 if(stage===4)battle=retryCheckpoint(battle)
 else{
  battle.foes=[];battle.tick=battle.run.altar=1;battle.run.stage=1
  for(let p of battle.players)p.relics=[1]
  progress(battle,{a:{pick:3,stage:1},b:{pick:3,stage:1}})
 }
 hero=battle.players[0];openField();party={host:true}
 battle.foes.length=1
 const f=battle.foes[0],mate=battle.players[1]
 Object.assign(f,{x:0,z:0,tx:0,tz:0,phase:'wind',wait:40,pattern:stage===2?5:7,heading:0,open:1})
 Object.assign(hero,{x:stage===2?1.75:2.08,z:stage===2?1.75:1.2})
 Object.assign(mate,{x:0,z:1.65,heading:Math.PI})
 const start=battle.tick,events=[]
 window.walk=n=>{
  while(battle.tick-start<n){
   const t=battle.tick-start
   const out=progress(battle,{b:{dodge:t===34},a:{attack:t>=55}})
   wall+=dt;fx.tick(dt);play(out);stamp()
   for(let e of out)if(['perfect','cut','unison','hurt'].includes(e.key))events.push([t+1,e.key,e.amount])
  }
  paint(dt)
  return events
 }
 window.swap=()=>{hero=mate;paint(dt)}
}
`:'')})
   })
   await page.addInitScript(()=>{const raf=requestAnimationFrame;window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)})
   await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await page.waitForFunction(()=>!!window.pulse)
   await page.evaluate(m=>pulse(m),[stage,moon,scar,!!process.env.BREAK])
   let trace=[]
   for(let t of scar?[45,58,65,74,81,86,94,104]:[34,48,58,65,74,88]){
    trace=await page.evaluate(n=>walk(n),t)
    if(folder)await page.screenshot({path:folder+'/'+stage+'_'+width+'_'+t+'.png'})
   }
   if(folder){
    await page.evaluate(()=>swap())
    await page.screenshot({path:folder+'/'+stage+'_'+width+'_mate.png'})
   }
   console.log(stage,width,JSON.stringify(trace))
   if(!process.env.BASE){
    if(scar){
     assert.equal(trace.filter(e=>e[1]==='stain').length,width===320?0:1)
     assert.equal(trace.filter(e=>e[0]===83&&e[1]==='hurt').length,process.env.BREAK||width===320?0:4)
    }
    assert.equal(trace.filter(e=>e[1]==='unison').length,scar&&!process.env.BREAK?0:1)
   }
   assert.deepEqual(errors,[])
   await page.close()
  }
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser.close();server.close()}
})
