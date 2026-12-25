// Both fingers on the guest: steer toward the farther of two resting
// opponents. Only the encounter is fixed; compare actual relay cut events.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
const hilt=!!process.env.HILT
const browsers=[],errors=[],logs=[[],[]]
const base=process.env.BASE,maul=!!process.env.MAUL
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
     if(${hilt}){
      Object.assign(spawn(w,.625,.14),{phase:'rest',wait:44})
      return
     }
     for(const x of [-.30,2.54])Object.assign(spawn(w,x,0),{phase:'rest',wait:44,heading:x<0?1.57:-1.57})
    }
   `}))
   if(base)await p.route('**/js/battle.mjs',r=>r.fulfill({contentType:'text/javascript',
    body:require('node:child_process').execFileSync('git',['show',base+':vesper/js/battle.mjs'])}))
   await p.route('**/js/game.mjs',async r=>r.fulfill({contentType:'text/javascript',
    body:(await (await r.fetch()).text()).replace('function paint(elapsed){',`function paint(elapsed){
     if(fx.marks.some(e=>${maul} ? e.maul : e.hilt))window.braced=true
     if(hero.action==='slash')window.first??=[hero.heading,hero.age]
    `)}))
   await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   return p
  }))
  await h.click('#create')
  await h.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  if(maul)await g.click('#maul')
  await g.click('#join')
  await g.fill('#code',await h.innerText('#number'));await g.click('#enter')
  const c=await g.context().newCDPSession(g)
  await h.click('#launch')
  await g.waitForSelector('#exit:visible')
  const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
  const right={x:104,y:719,id:1},key={x:334,y:779,id:2}
  if(hilt){
   await touch('touchStart',key)
   await g.waitForFunction(()=>window.first)
   await touch('touchEnd')
   await g.waitForFunction(()=>window.braced)
   if(process.argv[2])await g.screenshot({path:process.argv[2]+'/braced.png'})
   await g.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0)
   const hits=logs.map(log=>{
    const marker=e=>maul?e.key==='cut'&&e.edge:e.hilt
    const snap=log.find(d=>d.e.some(marker))
    const e=snap.e.find(marker)
    return [e.t,e.action,e.edge,e.amount,snap.f[0][4],snap.p[1][9]]
   })
   console.log('bracer',hits,errors)
   assert.deepEqual(hits[0],hits[1])
   assert.deepEqual(hits[0].slice(1),maul?['slash',13,37,44,5]:['slash',10,26,55,5])
   assert.deepEqual(errors,[])
   await h.evaluate(()=>{window.confirm=()=>true;document.querySelector('#exit').click()})
   return
  }
  await touch('touchStart',{...right,x:51})
  await touch('touchMove',right)
  await touch('touchStart',right,key)
  await g.waitForFunction(()=>window.first?.length===2)
  const [heading,age]=await g.evaluate(()=>window.first)
  if(process.argv[2])await g.screenshot({path:process.argv[2]+'/focus'+Number(maul)+'.png'})
  await touch('touchEnd')
  await g.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0,null,{timeout:3500})
  const cuts=logs.map(log=>{
   const hit=log.find(d=>d.e.some(e=>e.key==='cut'))
   const e=hit.e.find(e=>e.key==='cut')
   return {id:e.id,t:e.t,damage:e.amount,hp:hit.f.map(f=>f[4]),heading:hit.p[1][3]}
  })
  console.log({base,maul,heading,age,cuts,errors})
  assert.deepEqual(errors,[])
  assert.deepEqual(cuts[0],cuts[1])
  assert.equal(cuts[0].id,base?1:2)
  assert.equal(Math.sign(heading),base?-1:1)
  assert.equal(cuts[0].hp[base?1:0],81)
  await h.evaluate(()=>{window.confirm=()=>true;document.querySelector('#exit').click()})
 }finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
})
