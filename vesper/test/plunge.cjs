// Capture a locked leap across the arena in the actual renderer, tick for tick.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
const folder=process.argv[2]
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  for(const [width,height,moon,reduced] of [[844,390,false,false],[390,844,true,false],[320,568,true,true],[1366,768,false,false]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.route('**/js/game.mjs',async route=>{
    const src=await (await route.fetch()).text()
    await route.fulfill({contentType:'text/javascript',body:src+`
import {ascend} from './carillon.mjs'
import {spawn} from './battle.mjs'
window.enterTower=dark=>{
 reset()
 battle.moon=dark
 battle.foes=[]
 ascend(battle,player,spawn)
 hero=battle.players[0];openField()
 const f=battle.foes[0]
 Object.assign(f,{x:-4.5,z:1.6,phase:'wind',pattern:9,open:2,tx:hero.x,tz:hero.z,wait:32,heading:Math.atan2(1.8,4.5)})
 // Paint the initial state and advance only at the harness's request.
 paint(dt)
 window.finishTower=age=>{
  if(!done){
   f.hp=1
   hero.charge=100
   for(let j=0;j<48&&battle.foes.length;j++){
    const events=progress(battle,{[hero.id]:{toll:true}})
    wall+=dt;fx.tick(dt);play(events);stamp()
   }
   checkRoom()
  }
  if(!sunriseAt)throw Error('no dawn')
  fx.tick(age-(wall-sunriseAt.start));wall=sunriseAt.start+age
  if(overAt&&wall>=overAt){overAt=0;results()}
  paint(dt)
 }
 window.nextCel=n=>{
  while(battle.tick<32-n){
   const events=progress(battle,{})
   wall+=dt
   fx.tick(dt);play(events);stamp()
  }
  paint(dt)
  return [f.x,f.z,f.wait,hero.hp]
 }
}
`})
   })
   await page.addInitScript(()=>{const raf=requestAnimationFrame;window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)})
   await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await page.waitForFunction(()=>!!window.enterTower)
   await page.evaluate(m=>enterTower(m),moon)
   const trace=[]
   for(const n of [26,18,12,7,3,1,0,-5,-14]){
    const [x,z,wait,hp]=await page.evaluate(n=>nextCel(n),n)
    if(n>0)assert.equal(wait,n)
    trace.push(+x.toFixed(2))
    assert.equal(hp===120,n>0)
    if(n<=0)assert.deepEqual([x,z],[0,3.4])
    if(folder)await page.screenshot({path:folder+'/'+width+'_'+n+'.png'})
   }
   assert.deepEqual(errors,[])
   console.log(width,trace.join(' '))
   assert.ok(trace[0]<trace[1]&&trace[1]<trace[2]&&trace[2]<trace[3]&&trace[4]===0)
   for(const t of [.2,.55,.95,1.63,1.8]){
    await page.evaluate(t=>finishTower(t),t)
    // A host can restart while a slower guest is still seeing the sunrise.
    if(t===.2)assert.equal(await page.evaluate(()=>localStorage.getItem('vesper.honor.blade')),moon?'2':'1')
    if(folder)await page.screenshot({path:folder+'/'+width+'_'+t+'.png'})
   }
   await page.waitForSelector('#dawn')
   await page.evaluate(()=>document.querySelector('#again').click())
   assert.equal(await page.isVisible('#attack'),true)
   assert.ok(!await page.evaluate(()=>document.body.classList.contains('sunrise')))
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close();server.close()}
})
