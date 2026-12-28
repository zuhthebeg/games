const local=require('./local.cjs'),assert=require('node:assert/strict')
const errors=[]
const sizes=[[320,568],[568,320],[360,740],[844,390],[768,1024],[1280,720]]
async function setup(browser,url,hasTouch=false,invite='',relay){
 const p=await browser.newPage({viewport:hasTouch?{width:360,height:740}:{width:720,height:408},hasTouch})
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,800))}})
 if(relay)await relay(p)
 await p.addInitScript(()=>{
  let time=0,queue=[]
  window.requestAnimationFrame=cb=>queue.push(cb)
  window.tick=(n=1,ms=100)=>{
   for(let i=0;i<n;i++){
    time+=ms
    const tasks=queue;queue=[]
    for(const cb of tasks)cb(time)
   }
  }
  // Throttle rasterization in long CPU-only SwiftShader playthroughs.
  // The simulation, animation, state reader, HUD and inputs still run every frame.
  const proto=WebGL2RenderingContext.prototype
  for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear']){
   const orig=proto[k]
   proto[k]=function(...args){if(time<160||window.raster)return orig.apply(this,args)}
  }
  window.bounds=()=>{
   const active=[...document.querySelectorAll('button,input,h1,#panel,#goal,#vitals,#instruction,#cue,#minor,#note,#grid')]
   return active.filter(el=>{
    const r=el.getBoundingClientRect()
    return r.width&&(r.x<-.2||r.right>innerWidth+.2||r.top<-.2||r.bottom>innerHeight+.2||
     (el.tagName==='BUTTON'&&(r.height<43.85||r.width<43.85||el.scrollWidth>el.clientWidth+1)))
   }).map(el=>[el.id,el.outerHTML.slice(0,66),JSON.stringify(el.getBoundingClientRect())])
  }
 })
 await p.goto(url+invite)
 await p.waitForFunction(()=>window.beaconState!==undefined,null,{polling:100,timeout:10000})
 await p.evaluate(()=>tick())
 return p
}
const info=p=>p.evaluate(()=>beaconState())
const click=async(p,id,touch=false)=>{
 const pos=await p.evaluate(id=>{
  const el=document.querySelector('#'+id),r=el.getBoundingClientRect()
  if(!r.width||el.disabled)throw Error(id+' unavailable '+document.body.dataset.state)
  return [r.x+r.width*.5,r.y+r.height*.5]
 },id)
 if(touch)await p.touchscreen.tap(...pos);else await p.mouse.click(...pos)
}
async function check(p,all=sizes){
 for(const [width,height] of all){
  await p.setViewportSize({width,height})
  const bad=await p.evaluate(()=>{tick(1,35);return bounds()})
  assert.deepEqual(bad,[],width+'x'+height+' '+(await info(p)).screen+' '+JSON.stringify(bad))
 }
}
async function solo(browser,url){
 const p=await setup(browser,url)
 await check(p);await click(p,'how');await check(p);await click(p,'back')
 await click(p,'settings');await check(p);await click(p,'quality');await click(p,'reduce');await click(p,'audio');await click(p,'back')
 await click(p,'friends');await p.fill('#pin','xyz');await click(p,'join');await check(p);await click(p,'back')
 await click(p,'solo');await p.evaluate(()=>tick(34))
 await check(p);await p.keyboard.down('ArrowLeft');await p.evaluate(()=>tick(5))
 await p.keyboard.press('Space');await p.keyboard.press('Shift');await p.evaluate(()=>tick())
 await p.keyboard.up('ArrowLeft')
 const a=await info(p)
 assert(a.game.players[0].x< -3&&a.game.players[0].cd>0&&a.game.players[0].ult>0)
 await click(p,'pause');await check(p);assert.equal((await info(p)).game.time,a.game.time)
 await click(p,'action')
 await p.setViewportSize({width:640,height:360})
 const drafts=[],seen=new Set()
 let r
 for(let k=0;k<=3;k++){
  r=await p.evaluate(async()=>{
   const {drive}=await import('./test/pilot.mjs')
   const seen=new Set(),bad=[]
   for(let i=0;i<2200;i++){
    const state=beaconState()
    seen.add(state.game.stage)
    if(state.screen==='result'||state.screen==='draft')break
    if(i%25===0)bad.push(...bounds())
    drive(state);window.raster=i%490===0;tick(1,150)
   }
   const {game:g,screen}=beaconState()
   window.raster=false
   return {seen:[...seen],bad:bad.slice(0,3),screen,over:g.over,time:g.time,score:g.score,stage:g.stage}
  })
  r.seen.forEach(i=>seen.add(i));assert.deepEqual(r.bad,[])
  if(r.screen==='result')break
  assert.equal(r.screen,'draft')
  drafts.push(r.stage)
  await check(p)
  await p.setViewportSize({width:640,height:360})
  await p.evaluate(async()=>{(await import('./test/pilot.mjs')).drive(beaconState());tick()})
 }
 r.seen=[...seen];r.drafts=drafts
 console.log('keyboard',r)
 assert.deepEqual(r.bad,[]);assert.equal(r.screen,'result');assert.equal(r.over,1)
 assert.deepEqual(r.drafts,[1,2,3]);await check(p)
 await click(p,'action');assert.equal((await info(p)).screen,'count')
 await p.reload();assert.match(await p.innerText('#record'),/최고/)
 assert.equal(await p.getAttribute('#sound','aria-pressed'),'false')
 await p.close()
}
async function touch(browser,url){
 const p=await setup(browser,url,true)
 await click(p,'solo',true);await p.evaluate(()=>tick(35))
 const cdp=await p.context().newCDPSession(p)
 const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 await send('touchStart',[{x:145,y:570,id:1}]);await send('touchMove',[{x:69,y:570,id:1}])
 await p.evaluate(()=>tick(6))
 const pos=await p.evaluate(()=>{const r=document.querySelector('#dash').getBoundingClientRect();return {x:r.x+24,y:r.y+24,id:2}})
 await send('touchStart',[{x:69,y:570,id:1},pos]);await p.evaluate(()=>tick())
 await send('touchEnd',[])
 await click(p,'ult',true);await p.evaluate(()=>tick())
 const a=(await info(p)).game.players[0]
 assert(a.x< -4&&a.cd>0&&a.ult>0)
 console.log('touch',a.x,a.cd,a.ult)
 await click(p,'pause',true);await click(p,'back',true)
 assert.equal((await info(p)).screen,'title')
 await p.close()
}
if(require.main===module)local(async(browser,url)=>{
 await touch(browser,url);await solo(browser,url)
 assert.deepEqual(errors,[]);console.log('solo PASS')
}).catch(e=>{console.error(e);process.exitCode=1})
module.exports={setup,click,info,check,errors}
