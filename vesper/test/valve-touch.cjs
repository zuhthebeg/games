// A long, shallow drag used to turn toward the diagonal despite the thumb
// knob still pointing at the valve. Exercise real pointer capture at 60 Hz.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  for(const [width,height] of [[320,568],[390,844],[844,390]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/js/game.mjs',async r=>{
    const game=await (await r.fetch()).text()
    await r.fulfill({contentType:'text/javascript',body:game+`
window.forge=()=>{
 reset();battle.foes=[];battle.tick=battle.run.altar=1
 progress(battle,{self:{pick:2,stage:0}})
 hero=battle.players[0];openField()
}
window.pos=()=>[hero.x,hero.z,battle.run.valves,battle.tick,hero.action]
`})
   })
   await p.addInitScript(()=>{
    let fn,now=0
    window.requestAnimationFrame=f=>{fn=f}
    window.tick=n=>{while(n-->0)fn(now+=1000/60);return pos()}
   })
   await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await p.waitForFunction(()=>!!window.forge,null,{polling:25,timeout:4500})
   await p.evaluate(()=>{forge();tick(1)})
   const c=await p.context().newCDPSession(p)
   const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
   for(const sign of [1,-1]){
    await p.evaluate(()=>forge())
    const pad={id:1,x:sign===1?48:width-48,y:Math.round(height*.56)}
    await touch('touchStart',pad)
    pad.x+=sign*160;pad.y+=35
    await touch('touchMove',pad)
    const [x,z,v,t]=await p.evaluate(()=>tick(50))
    const error=Math.hypot(x-sign*3.65,z-3.4)
    console.log(width,sign,t,'miss',error.toFixed(3),'valve',v)
    if(process.argv[2]&&sign===1)await p.screenshot({path:process.argv[2]+'/touch'+width+'.png'})
    if(!process.env.BEFORE){
     assert.ok(error<.14);assert.equal(v,sign===1?2:1)
     assert.equal(await p.textContent('#glass'),'◆ 1')
    }
    await touch('touchEnd')
   }
   assert.deepEqual(errors,[])
   await p.close()
  }
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser.close();server.close()}
})
