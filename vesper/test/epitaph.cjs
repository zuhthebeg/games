// Snapshot the same approach, windup, impact and next wave on the real canvas.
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
import {enterGarden,tombs} from './vigil.mjs'
window.tomb=(i,moon)=>{
 reset()
 battle.moon=moon
 hero.relics=[2,5]
 battle.foes=[]
 enterGarden(battle)
 hero=battle.players[0];openField()
 const s=tombs[i]
 hero.x=s.x;hero.z=s.z+2.6
 paint(dt)
 window.visit=n=>{
  if(!battle.tick)hero.z=s.z+1
  while(battle.tick<n){
   const events=progress(battle,{})
   wall+=dt;fx.tick(dt);play(events);stamp()
  }
  paint(dt)
  return [battle.run.site,hero.hp,hero.ward||0,battle.run.answer]
 }
}
`:'')})
   })
   await page.addInitScript(()=>{const raf=requestAnimationFrame;window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)})
   await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await page.waitForFunction(()=>!!window.tomb)
   const trace=[]
   for(let i=0;i<3;i++){
    await page.evaluate(([i,m])=>tomb(i,m),[i,moon])
    for(let t of [0,40,60,66,135]){
     if(t){
      const [site,hp,ward,at]=await page.evaluate(n=>visit(n),t)
      assert.equal(site,i+1)
      if(t===66){
       trace.push([hp,ward])
       if(!process.env.BASE&&i===1)assert.equal(at,63)
      }
     }
     if(folder)await page.screenshot({path:folder+'/'+width+'_'+i+'_'+t+'.png'})
    }
   }
   assert.deepEqual(errors,[])
   console.log(width,trace)
   await page.close()
  }
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser.close();server.close()}
})
