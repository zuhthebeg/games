// Enter at the actual tower checkpoint. Only the two touchscreens issue
// commands; host and guest must both draw the opening and the same payout.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const clients=[],errors=[],packets=[[],[]]
 try{
  const url='http://127.0.0.1:'+server.address().port+'/vesper/'
  const [host,guest]=await Promise.all([320,390].map(async(width,i)=>{
   const b=await chromium.launch();clients.push(b)
   const p=await b.newPage({viewport:{width,height:i?844:568},hasTouch:true})
   p.setDefaultTimeout(10000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',ws=>ws.on(i?'framereceived':'framesent',({payload})=>{
    const d=JSON.parse(payload).data
    if(d?.p)packets[i].push(d)
   }))
   await p.addInitScript(()=>{
    window.tags=[]
    const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText
    proto.fillText=function(label,...args){
     if(typeof label==='string'&&label.includes('아즈라엘')&&tags.at(-1)!==label)tags.push(label)
     return draw.call(this,label,...args)
    }
   })
   await p.route('**/js/game.mjs',async route=>{
    const src=await (await route.fetch()).text()
    await route.fulfill({contentType:'text/javascript',body:src.replace(' start(battle)',`
     start(battle)
     if(team.length>1){
      for(const p of battle.players)p.relics=[1,3]
      battle.run.stage=4
      battle=retryCheckpoint(battle);hero=battle.players[0];openField()
     }
     window.left=()=>battle.foes[0]?.phase==='wind'?battle.foes[0].wait:999
    `)})
   })
   await p.goto(url)
   return p
  }))
  if(process.env.MAUL)await guest.click('#maul')
  await host.click('#create')
  await host.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await guest.click('#join')
  await guest.fill('#code',await host.innerText('#number'))
  await guest.click('#enter')
  await host.click('#launch')
  const tap=async(p,s)=>{
   const {x,y,width,height}=await p.locator(s).boundingBox()
   return ()=>p.touchscreen.tap(x+width/2,y+height/2)
  }
  await guest.waitForSelector('#rush:visible')
  const roll=await tap(host,'#dodge'),rush=await tap(guest,'#rush')
  await host.waitForFunction(()=>left()<=8)
  await roll()
  await guest.waitForFunction(()=>tags.some(t=>t.endsWith('협공 기회')))
  await rush()
  await Promise.all([host,guest].map(p=>p.waitForFunction(()=>tags.some(t=>t.endsWith('협공 +88')))))
  assert.ok(await host.evaluate(()=>tags.some(t=>t.endsWith('동료 차례'))))
  const [a,b]=packets.map(ds=>ds.find(d=>d.e.some(e=>e.key==='unison')))
  assert.deepEqual(a,b)
  assert.deepEqual(a.p.map(p=>p[14]),[0,+!!process.env.MAUL])
  const {at,hit,from,by}=a.run.unison
  assert.deepEqual([from,by],[0,1])
  assert.ok(hit-at<=54&&hit>at)
  assert.deepEqual(errors,[])
  console.log('touch',a.p[1][14]?'hammer':'blade',at,hit,'both HUDs +88')
 }catch(e){
  console.error(e.message,errors,packets.map(ds=>ds.filter(d=>d.t>138&&d.t<=160).map(d=>[d.t,d.p[0][6],d.p[0][7],d.run.unison])))
  process.exitCode=1
 }finally{for(const b of clients)await b.close();server.close()}
})
