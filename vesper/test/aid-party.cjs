// Live common relay. Seed a fallen guest and a distant, slow enemy.
// Then only use touch and one disconnect. Observe on both sides.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const defend=!!process.env.DEFEND
 const clients=[],errors=[],packets=[[],[]],proof=process.argv[2],reverse=!!process.env.REVERSE
 try{
  const url='http://127.0.0.1:'+server.address().port+'/vesper/'
  const team=await Promise.all([320,390].map(async(width,i)=>{
   const b=await chromium.launch();clients.push(b)
   const p=await b.newPage({viewport:{width,height:i?844:568},hasTouch:true,isMobile:true})
   p.setDefaultTimeout(12000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',ws=>ws.on(i?'framereceived':'framesent',({payload})=>{
    const d=JSON.parse(payload).data
    if(d?.p)packets[i].push(d)
   }))
   await p.addInitScript(()=>{
    const Native=WebSocket,start=AudioBufferSourceNode.prototype.start
    window.WebSocket=class extends Native{constructor(...args){super(...args);window.relay=this}}
    window.cues=0
    AudioBufferSourceNode.prototype.start=function(...args){
     if(Math.abs(this.buffer.duration-1.4)<.001)window.cues++
     return start.call(this,...args)
    }
   })
   await p.route('**/js/encounter.mjs',r=>r.fulfill({contentType:'text/javascript',body:`
    import {spawn} from './battle.mjs'
    export function populate(w){
     w.run=null
     if(w.players.length!==2)return
     spawn(w,11,-11,'cantor').delay=2000
     w.players[0].x=-1.8;w.players[1].x=1.8
     if(${defend}){
      const side=${reverse?1:-1}
      w.players[0].x=-.79;w.players[1].x=.79
      spawn(w,side*2.59,0,'anvil')
     }
     w.players[${reverse?0:1}].hp=0
    }`}))
   await p.goto(url)
   return p
  }))
  const [host,guest]=team
  await guest.click('#maul')
  await host.click('#create')
  await host.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await guest.click('#join')
  await guest.fill('#code',await host.innerText('#number'))
  await guest.click('#enter')
  await host.click('#launch')
  const idx=reverse?0:1,fall=team[idx],helper=team[1-idx]
  if(!defend)await fall.waitForFunction(()=>document.querySelector('#rescue').textContent.includes('기다리는'))
  await helper.waitForSelector("#exit:visible")
  const c=await helper.context().newCDPSession(helper)
  const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
  const sign=reverse?-1:1,pad={id:1,x:145,y:344}
  const start=async(dir=1)=>{
   await touch('touchStart',pad)
   await touch('touchMove',{...pad,x:pad.x+sign*dir*86})
  }
  const until=async(fn,n=1)=>{
   const stop=Date.now()+12000
   while(!packets[n].length||!fn(packets[n].at(-1))){
    if(Date.now()>stop)throw Error('timeout '+fn)
    await new Promise(r=>setTimeout(r,12))
   }
  }
  if(defend){
   const box=await helper.locator('#attack').boundingBox()
   await touch('touchStart',{id:2,x:box.x+box.width/2,y:box.y+box.height/2})
   await until(d=>d.aid?.[idx]>0)
   await touch('touchEnd')
   const payout=packets[1].find(d=>d.e.some(e=>e.key==='rekindle'))
   assert.equal(payout.e.find(e=>e.key==='rekindle').t,72)
   const edge=packets[1].find(d=>d.t<=72&&d.e.some(e=>e.key==='cut'))
   assert.ok(edge)
   for(const d of [edge,payout])assert.deepEqual(packets[0].find(h=>h.t===d.t),d)
   assert.ok(packets[1].filter(d=>d.t<=72).every(d=>Math.abs(d.p[0][1]-d.p[1][1])<1650))
   assert.deepEqual(errors,[])
   console.log('seal held',reverse?'maul':'sword',edge.t,payout.t,payout.p.map(a=>a[4]))
   return
  }
  await start()
  await until(d=>d.p[idx][11]>=4)
  await touch('touchEnd')
  await fall.waitForFunction(()=>document.querySelector('#rescue').textContent==='구출 중')
  const first=packets[1].at(-1)
  assert.equal(first.aid[idx],-(1<<(1-idx)))
  let away
  if(reverse){
   // The last living keeper must not disconnect: that is a party wipe.
   await start(-1)
   await until(d=>!d.aid?.[idx]&&d.p[1][1]>800)
   await touch('touchEnd')
   away=packets[1].at(-1)
   await until(d=>!d.p[idx][11])
   if(!defend)await fall.waitForFunction(()=>document.querySelector('#rescue').textContent.includes('기다리는'))
   await start()
   await until(d=>d.p[idx][11]>=4)
   await touch('touchEnd')
  }else{
   await guest.evaluate(()=>relay.close())
   await until(d=>d.p[1][12],0)
   away=packets[0].at(-1)
   assert.ok(!away.aid?.[idx])
   assert.equal(away.p[idx][11],0)
  }
  await until(d=>d.t>away.t&&!d.p[1][12]&&d.p[idx][11]>10)
  const resume=packets[1].at(-1)
  if(proof)await Promise.all(team.map((p,i)=>p.screenshot({path:proof+'/link'+i+'.jpg'})))
  await until(d=>d.aid?.[idx]>0)
  await fall.locator(reverse?'#rush':'#dodge').tap()
  await until(d=>d.p[idx][6]===(reverse?7:5))
  const action=packets[1].at(-1)
  assert.ok(action.aid[idx]>60)
  if(proof)await fall.screenshot({path:proof+'/wings.jpg'})
  const restored=packets[1].find(d=>d.e.some(e=>e.key==='rekindle'))
  await until(d=>d.t>=restored.t+100)
  const end=packets[1].at(-1)
  for(const d of [first,resume,restored,action,end])assert.deepEqual(packets[0].find(h=>h.t===d.t),d)
  assert.equal(end.p[idx][4],54);assert.ok(!end.aid)
  assert.equal(await fall.innerText('#rescue'),'')
  assert.deepEqual(await Promise.all(team.map(p=>p.evaluate(()=>cues))),[1,1])
  assert.deepEqual(errors,[])
  console.log('helper',1-idx,'start/away/resume/revive/action/end',first.t,away.t,resume.t,restored.t,action.t,end.t,'protection',action.aid[idx],'hp',end.p[idx][4])
 }catch(e){console.error(e.stack.slice(0,500),errors,packets.map(ds=>[ds.at(-1)?.t,ds.at(-1)?.p,ds.at(-1)?.aid]));process.exitCode=1}
 finally{for(const b of clients)await b.close();server.close()}
})
