// Real relay: drop a guest in the council while the host confirms a gift.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/vesper/'
 const browsers=[],errors=[],logs=[[],[]]
 try{
  const [h,g]=await Promise.all([0,1].map(async i=>{
   const b=await chromium.launch()
   browsers.push(b)
   const p=await b.newPage({hasTouch:true,viewport:i?{width:390,height:844}:{width:320,height:568}})
   p.setDefaultTimeout(14000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',s=>s.on(i?'framereceived':'framesent',({payload})=>{
    const d=JSON.parse(payload).data
    if(d?.p)logs[i].push(d)
   }))
   await p.addInitScript(()=>{
    const Native=WebSocket
    window.WebSocket=class extends Native{constructor(...args){super(...args);window.relay=this}}
   })
   await p.route('**/js/encounter.mjs',r=>r.fulfill({contentType:'text/javascript',body:`
    import {spawn} from './battle.mjs'
    export function populate(w){spawn(w,0,1.3,'thrall').hp=1}`}))
   await p.goto(url)
   return p
  }))
  await h.click('#create')
  await h.waitForSelector('#number')
  const code=await h.innerText('#number')
  await h.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await g.goto(url+'?room='+code)
  if(process.env.MAUL)await g.click('#maul')
  await g.click('#enter')
  await h.click('#launch')
  await Promise.all([g,h].map(p=>p.waitForSelector('#exit:visible')))
  await h.keyboard.down('j')
  await Promise.all([g,h].map(p=>p.waitForSelector('#altar')))
  await h.keyboard.up('j')
  if(process.env.DISBAND){
   await h.tap('#leave')
   await g.waitForSelector('#dismissed',{timeout:5000})
   assert.equal(await g.locator('[data-gift]').count(),0)
   await g.keyboard.press('1')
   if(process.argv[2])await g.screenshot({path:process.argv[2]+'/disband.png'})
   await g.tap('#leave')
   await g.waitForSelector('#solo')
   assert.deepEqual(errors,[])
   console.log('altar disband → home')
   return
  }
  await g.evaluate(()=>relay.close())
  await h.waitForFunction(()=>!document.querySelector('#council svg')&&!document.querySelector('#council i'))
  await h.tap('[data-gift="4"]')
  await h.waitForFunction(()=>document.querySelector('#over').hidden||document.querySelector('#vow').innerText.includes('재접속'))
  const stop=Date.now()+3000
  while(!logs[0].at(-1).run.stage&&!logs[0].at(-1).g[0][0]){
   if(Date.now()>stop)throw Error('missing host vote')
   await new Promise(resolve=>setTimeout(resolve,12))
  }
  const edge=logs[0].at(-1)
  console.log('host selected',edge.t,edge.run.stage,edge.seats,edge.g)
  if(edge.run.stage)throw Error('lost choice')
  if(process.argv[2])await h.screenshot({path:process.argv[2]+'/altar.jpg'})
  await h.waitForFunction(()=>document.querySelector('#council i'))
  await g.tap('[data-gift="6"]')
  await Promise.all([h,g].map(p=>p.waitForFunction(()=>document.querySelector('#label').textContent.includes('공방'))))
  const enter=logs.map(row=>row.find(d=>d.run.stage===1))
  assert.deepEqual(enter[0],enter[1])
  assert.deepEqual(enter[0].g,[[0,4],[0,6]])
  assert.deepEqual(enter[0].p.map(a=>a[12]),[0,0])
  assert.deepEqual(errors,[])
  console.log('foundry',enter[0].t,enter[0].g,enter[0].f.length)
 }catch(e){console.error(e.stack,errors,logs.map(l=>[l.length,l.at(-1)?.t,l.at(-1)?.p,l.at(-1)?.f.length]));process.exitCode=1}
 finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
})
