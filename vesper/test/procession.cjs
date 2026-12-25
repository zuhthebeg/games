// Walk through both open thresholds without lifting either thumb.
// Use the real input handlers, room entry, paint, and victory UI.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<1000,reducedMotion:width===320?'reduce':'no-preference'})
   p.setDefaultTimeout(3000);const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/js/game.mjs',async r=>{
    const game=await (await r.fetch()).text()
    await r.fulfill({contentType:'text/javascript',body:game+`
import {enterGarden} from './vigil.mjs'
window.cross=(tower)=>{
 reset()
 hero.relics=[1,2];battle.foes=[]
 battle.tick=110
 if(tower){
  enterGarden(battle);battle.run.lights=7
  hero=battle.players[0];hero.z=1.8
 }else{
  Object.assign(battle.run,{stage:2,passage:1});hero.z=-5.2
 }
 openField();paint(dt)
}
window.pos=()=>[battle.run.stage,+!!stick,+(attackID!=null),hero.action,hero.z,battle.tick]
window.win=()=>{battle.foes=[];checkRoom()}
`})
   })
   await p.addInitScript(()=>{
    let fn,now=0
    const raf=requestAnimationFrame
    window.requestAnimationFrame=f=>f.name==='frame'?(fn=f):raf(f)
    window.tick=n=>{while(n-->0)fn(now+=1000/60);return pos()}
   })
   await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await p.waitForFunction(()=>!!window.cross)
   const c=await p.context().newCDPSession(p)
   const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
   for(const tower of [false,true]){
    await p.evaluate(t=>{cross(t);tick(1)},tower)
    const box=await p.locator('#attack').boundingBox()
    const pad={id:1,x:49,y:Math.round(height*.56)},attack={id:2,x:box.x+box.width/2,y:box.y+box.height/2}
    await touch('touchStart',pad)
    pad.y-=75
    await touch('touchMove',pad)
    await touch('touchStart',pad,attack)
    const a=await p.evaluate(()=>tick(20))
    console.log(width,...a)
    if(!process.env.BEFORE){
     assert.deepEqual(a.slice(0,4),[tower?4:3,1,1,'slash'])
     assert.ok(a[4]<(tower?3.4:9))
    }
    if(process.argv[2])await p.screenshot({path:process.argv[2]+'/step'+a[0]+'-'+width+'.jpg'})
    await touch('touchEnd')
    assert.deepEqual((await p.evaluate(()=>tick(2))).slice(1,3),[0,0])
   }
   await p.keyboard.down('j')
   await p.evaluate(()=>{win();tick(185)})
   await p.waitForSelector('#dawn')
   await p.tap('#again')
   await p.keyboard.down('j')
   assert.deepEqual((await p.evaluate(()=>tick(10))).slice(0,4),[0,0,0,'idle'])
   await p.keyboard.up('j')
   await p.keyboard.press('j')
   assert.equal((await p.evaluate(()=>tick(2)))[3],'slash')
   assert.deepEqual(errors,[])
   await p.close()
  }
 }catch(e){console.error(e.stack);process.exitCode=1}
 finally{await browser.close();server.close()}
})
