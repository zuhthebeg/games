// Guest reacts only to a painted signal. The authority and the relay must
// agree on roll timing and the cantor's first real hit, not a mocked event.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
const browsers=[],errors=[],logs=[[],[]]
const delay=Number(process.env.DELAY||0)
server.listen(0,'127.0.0.1',async()=>{
 try{
  const [h,g]=await Promise.all([0,1].map(async i=>{
   const b=await chromium.launch()
   browsers.push(b)
   const p=await b.newPage({viewport:i?{width:390,height:844}:{width:844,height:390},hasTouch:true})
   p.setDefaultTimeout(13000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',s=>s.on(i?'framereceived':'framesent',({payload})=>{
    const d=JSON.parse(payload).data
    if(d?.p)logs[i].push(d)
   }))
   await p.route('**/js/encounter.mjs',r=>r.fulfill({contentType:'text/javascript',body:`
    import {spawn} from './battle.mjs'
    export function populate(w){
     w.players[0].x=-7
     spawn(w,.625,3,'cantor').delay=40
    }
   `}))
   await p.route('**/js/game.mjs',async r=>{
    const src=await (await r.fetch()).text()
    await r.fulfill({contentType:'text/javascript',body:src.replace('afterglass(ctx,fx.glint','window.glass++;afterglass(ctx,fx.glint').replace("paint.cue=cue","paint.cue=cue;window.cues.push([battle.tick,cue,echo.lead])")})
   })
   await p.addInitScript(({delay})=>{
    window.cues=[];window.glass=0
    const Native=WebSocket
    window.WebSocket=class extends Native{
     send(msg){
      if(!delay||!JSON.parse(msg).data?.n)return super.send(msg)
      setTimeout(()=>{if(this.readyState===1)super.send(msg)},delay)
     }
    }
   },{delay:i*delay})
   if(process.env.RAW)await p.route('**/js/echo.mjs',async r=>r.fulfill({contentType:'text/javascript',
    body:(await (await r.fetch()).text()).replace(/this\.lead=marker\?.*/, 'this.lead=0')}))
   await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   return p
  }))
  await h.click('#create')
  await h.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await g.click('#join')
  await g.fill('#code',await h.innerText('#number'));await g.click('#enter')
  const c=await g.context().newCDPSession(g)
  await h.click('#launch')
  await g.waitForFunction(()=>document.querySelector('#dodge').dataset.beat==='parry')
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:237,y:789,id:1}]})
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await g.waitForFunction(()=>cues.some(e=>e[1]==='parry')&&cues.at(-1)[1]==='')
  await g.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0||
    parseFloat(document.querySelector('#hp').style.width)<100,null,{timeout:3500})
  const trace=await Promise.all([h,g].map(p=>p.evaluate(()=>cues)))
  const visible=await Promise.all([h,g].map(p=>p.evaluate(()=>glass)))
  const beats=logs.map(log=>{
   const hit=log.find(d=>d.e.some(e=>e.key==='impale'))
   const roll=log.flatMap(d=>d.e).find(e=>e.action==='roll')
   return {roll:roll?.t,hit:hit?.e.find(e=>e.key==='impale').t,hp:hit?.p[1][4],charge:hit?.p[1][9]}
  })
  console.log(JSON.stringify({delay,trace,beats,visible,errors}))
  assert.deepEqual(errors,[]);assert.deepEqual(beats[0],beats[1])
  assert.ok(!trace[0].some(e=>e[1]))
  if(!process.env.RAW){
   assert.equal(visible[0],0);assert.ok(visible[1]>0)
   assert.equal(beats[0].hp,120)
   assert.equal(beats[0].charge,25)
   assert.ok(beats[0].hit-beats[0].roll>=0&&beats[0].hit-beats[0].roll<=8)
  }
  await h.evaluate(()=>{window.confirm=()=>true;document.querySelector('#exit').click()})
 }finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
})
