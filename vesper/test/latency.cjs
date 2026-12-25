// Real relay, two processes, fixed empty practice lane with a distant anchor.
// Observe actual game paint and raw incoming snapshots on the guest's clock.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
const dir=process.argv[2],browsers=[],errors=[]
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/vesper/'
 try{
  const [h,g]=await Promise.all([0,1].map(async i=>{
   const b=await chromium.launch()
   browsers.push(b)
   const p=await b.newPage({viewport:i?{width:390,height:844}:{width:844,height:390},hasTouch:!!i})
   p.setDefaultTimeout(15000)
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.route('**/js/encounter.mjs',r=>r.fulfill({contentType:'text/javascript',body:`
    import {spawn} from './battle.mjs'
    export function populate(w){spawn(w,${process.env.CONTACT?'0.625,1.45':'11,11'},'anvil');w.run=null}
   `}))
   await p.route('**/js/game.mjs',async r=>{
    const src=await (await r.fetch()).text()
    await r.fulfill({contentType:'text/javascript',body:src.replace('paint(elapsed);request','paint(elapsed);window.observe?.(fx.pose(hero),battle.tick,fx.marks.length);request')})
   })
   await p.addInitScript(delay=>{
    window.trace=[]
    window.observe=(a,t,m)=>trace.push([performance.now(),'draw',a.action,a.x,a.z,t,a.age,m])
    for(const name of ['keydown','keyup','pointerdown','pointerup'])addEventListener(name,e=>trace.push([performance.now(),name,e.code||e.target.closest('button')?.id]),true)
    const Native=WebSocket
    window.WebSocket=class extends Native{
     constructor(...args){
      super(...args)
      this.addEventListener('message',e=>{
       const d=JSON.parse(e.data).data
       if(d?.p)for(const a of d.e)if(a.key==='cut')trace.push([performance.now(),'cut',a.action,d.p[1][7]])
       if(d?.p&&d.p.length===2)trace.push([performance.now(),'wire',d.p[1][6],d.p[1][1]/1000,d.p[1][2]/1000,d.t])
      })
     }
     send(msg){
      if(!delay||!JSON.parse(msg).data?.n)return super.send(msg)
      setTimeout(()=>{if(this.readyState===1)super.send(msg)},delay)
     }
    }
   },i*Number(process.env.DELAY||0))
   await p.goto(url);return p
  }))
  await h.click('#create')
  await h.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await g.goto(url+'?room='+await h.innerText('#number'))
  if(process.env.MAUL)await g.click('#maul')
  await g.click('#enter');await h.click('#launch')
  await g.waitForSelector('#exit:visible')
  await g.waitForFunction(()=>trace.filter(e=>e[1]==='wire').length>=4)
  await g.evaluate(()=>trace.length=0)
  if(process.env.CONTACT){
   await g.keyboard.down('j')
   await g.waitForFunction(()=>trace.filter(e=>e[1]==='cut').length>=4)
   if(dir)await g.screenshot({path:dir+'/contact.png'})
   await g.waitForFunction(()=>trace.filter(e=>e[1]==='cut').length>=6)
   await g.keyboard.up('j')
   const trace=await g.evaluate(()=>trace)
   const cuts=trace.filter(e=>e[1]==='cut').map(([t,_,act,age])=>{
    const pose=trace.find(e=>e[0]>=t&&e[1]==='draw')
    return [act,age,pose?.[2],pose?.[6],pose?.[7]]
   }).filter(c=>c[2])
   console.log('strike at confirmation vs pose',cuts)
   if(dir)require('fs').writeFileSync(dir+'/contact.json',JSON.stringify(trace))
   assert.deepEqual(errors,[])
   if(!process.env.BASELINE)assert.ok(cuts.filter(([a,n,b,m])=>a===b&&Math.abs(m-n)<6).length>=4)
   return
  }
  for(const k of ['d','a','d','a']){
   await g.keyboard.down(k);await g.waitForTimeout(400);await g.keyboard.up(k);await g.waitForTimeout(360)
  }
  await g.tap('#dodge')
  if(dir)await g.screenshot({path:dir+'/roll.png'})
  await g.waitForTimeout(700);await g.keyboard.press('l')
  await g.waitForTimeout(720);await g.tap('#attack')
  await g.waitForTimeout(980)
  const trace=await g.evaluate(()=>trace)
  if(dir)require('fs').writeFileSync(dir+'/trace.json',JSON.stringify(trace))
  const frames=trace.filter(e=>e[1]==='draw'),wire=trace.filter(e=>e[1]==='wire')
  const stats=a=>[.5,.95,1].map(q=>Math.round(a.sort((a,b)=>a-b)[Math.ceil(a.length*q)-1]*100)/100)
  const diff=(a,n)=>a.slice(1).map((e,i)=>Math.abs(e[n]-a[i][n]))
  const timings=[]
  for(let [t,type,k] of trace){
   if(k==='KeyL'&&type==='keyup')continue
   if(!['keydown','keyup','pointerdown'].includes(type))continue
   const action=type==='keyup'?'idle':k==='KeyL'?'rush':k==='attack'?'slash':k==='dodge'?'roll':'run'
   const id=['idle','run','slash','backhand','cleave','roll','toll','rush'].indexOf(action)
   const draw=frames.find(e=>e[0]>=t&&e[2]===action),host=wire.find(e=>e[0]>=t&&e[2]===id)
   assert.ok(draw&&host,k+' '+action)
   timings.push([action,Math.round(draw[0]-t),Math.round(host[0]-t)])
  }
  console.log('action: paint / wire ms',JSON.stringify(timings),'paint delays',stats(timings.map(e=>e[1])),'frame gaps',stats(diff(frames,0)),'packet gaps',stats(diff(wire,0)))
  let runs=frames.filter(e=>e[0]<trace.find(e=>e[1]==='pointerdown')[0])
  console.log('walk step',stats(diff(runs,3)),'frozen run frames',runs.filter((e,i)=>i&&e[2]==='run'&&e[3]===runs[i-1][3]).length,'of',runs.filter(e=>e[2]==='run').length)
  assert.ok(Math.abs(frames.at(-1)[3]-wire.at(-1)[3])<.002&&Math.abs(frames.at(-1)[4]-wire.at(-1)[4])<.002)
  assert.deepEqual(errors,[])
  if(!process.env.BASELINE)assert.ok(stats(timings.map(e=>e[1]))[0]<40)
 }catch(e){console.error(e);process.exitCode=1}
 finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
})
