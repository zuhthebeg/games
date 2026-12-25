// Enter at the actual tower checkpoint. Only the two touchscreens issue
// commands; host and guest must both draw the opening and the same payout.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const trio=!!process.env.TRIO
 const widths=trio?[320,390,414]:[320,390]
 const clients=[],errors=[],packets=widths.map(()=>[])
 try{
  const url='http://127.0.0.1:'+server.address().port+'/vesper/'
  const team=await Promise.all(widths.map(async(width,i)=>{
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
    window.fades=0
    const ramp=AudioParam.prototype.setTargetAtTime
    AudioParam.prototype.setTargetAtTime=function(v,t,k){
     if(v===0&&k===.019)window.fades++
     return ramp.call(this,v,t,k)
    }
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
     window.untilEcho=()=>battle.run?.scar?battle.run.scar.at-battle.tick:999
     window.currentTick=()=>battle.tick
     window.left=()=>battle.foes[0]?.phase==='wind'?battle.foes[0].wait:999
    `)})
   })
   await p.goto(url)
   return p
  }))
  const [host,guest]=team
  if(process.env.MAUL)await guest.click('#maul')
  await host.click('#create')
  await host.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  for(const [i,p] of team.slice(1).entries()){
   await p.click('#join')
   await p.fill('#code',await host.innerText('#number'))
   await p.click('#enter')
   await host.waitForFunction(n=>document.querySelector('#waiting').textContent.includes(n+' / 4'),i+2)
  }
  await host.click('#launch')
  const tap=async(p,s)=>{
   const {x,y,width,height}=await p.locator(s).boundingBox()
   return ()=>p.touchscreen.tap(x+width/2,y+height/2)
  }
  await guest.waitForSelector('#rush:visible')
  if(process.env.SCAR&&!trio){
   const dodge=await tap(guest,'#dodge')
   await guest.waitForFunction(()=>untilEcho()<=13)
   await dodge()
   await guest.waitForFunction(()=>untilEcho()<=-12)
   const [a,b]=packets.map(ds=>ds.find(d=>d.run.scar&&d.e.some(e=>e.key==='stain')))
   assert.deepEqual(a,b)
   const {at}=a.run.scar
   assert.deepEqual(a.p.map(p=>p[4]),[88,88])
   for(const [i,p] of [host,guest].entries()){
    assert.ok(await p.evaluate(()=>tags.some(t=>t.endsWith('피의 잔향'))))
    const final=packets[i].find(d=>d.t>=at+10)
    assert.deepEqual(final.p.map(p=>p[4]),[66,88])
    const dist=Math.hypot(final.p[0][1]-a.p[0][1],final.p[0][2]-a.p[0][2])
    assert.ok(dist>2700&&dist<=2887)
    console.log('echo',i,a.t,at,final.t,Math.round(dist),final.p.map(p=>p[4]))
   }
   assert.deepEqual(errors,[])
   return
  }
  const roll=await tap(host,'#dodge'),rush=await tap(guest,'#rush')
  await host.waitForFunction(()=>left()<=8)
  await roll()
  await guest.waitForFunction(label=>tags.some(t=>t.endsWith(label)),trio?'협공으로 차단':'협공 기회')
  await rush()
  await Promise.all(team.map(p=>p.waitForFunction(()=>tags.some(t=>t.endsWith('협공 +88')))))
  assert.ok(await host.evaluate(()=>tags.some(t=>t.endsWith('동료 차례'))))
  const payouts=packets.map(ds=>ds.find(d=>d.e.some(e=>e.key==='unison')))
  const [a]=payouts
  for(const d of payouts)assert.deepEqual(d,a)
  if(trio){
   assert.equal(a.run.scar.broken,a.t)
   await guest.waitForFunction(t=>currentTick()>t+4,a.run.scar.at)
   assert.deepEqual(a.p.map(p=>p[4]),[120,88,88])
   for(const ds of packets)assert.deepEqual(ds.find(d=>d.t>=a.run.scar.at+1).p.map(p=>p[4]),[120,88,88])
   const fades=await Promise.all(team.map(p=>p.evaluate(()=>window.fades)))
   console.log('cancelled scar',a.run.scar,'fades',fades)
   assert.deepEqual(fades,[1,1,1])
  }
  assert.deepEqual(a.p.map(p=>p[14]),[0,+!!process.env.MAUL,...(trio?[0]:[])])
  const {at,hit,from,by}=a.run.unison
  assert.deepEqual([from,by],[0,1])
  assert.ok(hit-at<=54&&hit>at)
  assert.deepEqual(errors,[])
  console.log('touch',a.p[1][14]?'hammer':'blade',at,hit,'all HUDs +88')
 }catch(e){
  console.error(e.message,errors,packets.map(ds=>ds.filter(d=>d.t>(process.env.SCAR?178:138)&&d.t<=(process.env.SCAR?208:160)).map(d=>[d.t,d.p[0][6],d.p[0][7],d.run.unison])))
  process.exitCode=1
 }finally{for(const b of clients)await b.close();server.close()}
})
