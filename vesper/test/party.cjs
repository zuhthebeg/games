// Live common relay; no mock sockets or local data channel. Two separate Chromiums.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
const proof=process.argv[2],browsers=[],errors=[],sent=[],got=[],cmd=[]
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/vesper/'
 async function tab(i){
  let b=await chromium.launch()
  browsers.push(b)
  let p=await b.newPage({viewport:i?{width:390,height:844}:{width:844,height:390}})
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>{console.error(e.message);errors.push(String(e))})
  p.on('websocket',s=>{
   console.log('rt',i,new URL(s.url()).host)
   s.on('socketerror',e=>console.error(e))
   function record({payload},out){
    let m=JSON.parse(payload),d=m.data
    if(m.type==='error')console.error(m)
    if(m.type!=='rt')return
    if(d.p)(out?sent:got).push(d)
    if(!out&&!i&&d.n)cmd.push(d)
   }
   s.on('framesent',f=>record(f,true));s.on('framereceived',f=>record(f,false))
  })
  await p.addInitScript(()=>{
   const Native=WebSocket
   window.WebSocket=class extends Native{constructor(...args){super(...args);window.relay=this}}
  })
  await require('./melee.cjs')(p)
  await p.goto(url)
  return p
 }
 const shot=(p,name)=>proof&&p.screenshot({path:proof+'/vs-'+name+'.png'})
 let h,g
 try{
  ;[h,g]=await Promise.all([tab(0),tab(1)])
  await g.waitForSelector('#solo')
  await shot(g,'home')
  await h.click('#create')
  await h.waitForSelector('#number')
  const code=await h.innerText('#number')
  await h.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await g.goto(url+'?room='+code)
  await g.waitForSelector('#code')
  assert.equal(await g.inputValue('#code'),code)
  await g.click('#enter');await h.waitForSelector('#launch:enabled')
  await shot(g,'lobby')
  await h.click('#launch')
  await g.waitForSelector('#exit:visible')
  // Observe normal host frames; no access to the simulation or clock.
  async function until(check){
   let stop=Date.now()+15000
   while(!check()){
    if(Date.now()>stop)throw Error('no matching live packet: '+sent.at(-1)?.t)
    await new Promise(r=>setTimeout(r,25))
   }
  }
  if(!process.env.QUICK){
   await g.keyboard.down('d');await g.keyboard.press('Space')
   await g.waitForFunction(()=>document.querySelector('#dodge').style.opacity==='0.46')
   await g.keyboard.up('d');await g.keyboard.down('j')
   await g.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0)
   await shot(g,'guest');await shot(h,'host')
   assert.ok(cmd.some(d=>d.dodge)&&cmd.some(d=>d.attack))
   assert.ok(got.some(d=>d.p[1][1]>2000))
   assert.ok(got.some(d=>d.p[1][9]>0))
   console.log('guest impact',got.at(-1).p[1].slice(1,10),'frames',got.length,'max bytes',Math.max(...sent.map(d=>JSON.stringify(d).length)))
   await g.keyboard.up('j')
   await Promise.all([h.waitForSelector('#again',{timeout:30000}),g.waitForSelector('#leave',{timeout:30000})])
   await shot(h,'defeat')
   await shot(g,'defeat-guest')
   const end=sent.at(-1)
   assert.deepEqual(got.at(-1).p,end.p);assert.deepEqual(got.at(-1).f,end.f)
   assert.equal(await h.innerText('h2'),await g.innerText('h2'))
   console.log('sync',end.t,end.p.map(a=>a[4]),end.f.length,await h.innerText('h2'))
   await h.click('#again')
   await g.waitForSelector('#over',{state:'hidden'})
   assert.equal(got.at(-1).r,2)
   assert.deepEqual(errors,[])
   console.log('restart',got.at(-1).r,'packets',sent.length,got.length)
   await until(()=>sent.at(-1).t>=215)
   await h.keyboard.down('j')
   await until(()=>got.at(-1).p[1][11]>10)
   await shot(g,'revive')
   await until(()=>got.at(-1).p[1][4]>0)
   await g.waitForSelector('#leave')
   await h.waitForSelector('#again')
   assert.equal(await g.innerText('h2'),'회랑 확보')
   assert.deepEqual(got.at(-1).p,sent.at(-1).p)
   assert.equal(got.at(-1).f.length,0)
   console.log('rescue + victory',got.at(-1).t,got.at(-1).p.map(p=>p[4]))
   await h.keyboard.up('j')
   await h.click('#again')
   await until(()=>got.at(-1).r===3)
  }else await until(()=>got.length>3)
  if(process.env.HOST){
   const t=got.at(-1).t,edge=sent.length
   await h.evaluate(()=>relay.close())
   await h.waitForFunction(()=>document.querySelector('#notice').textContent.includes('다시 연결'))
   await h.waitForFunction(()=>document.querySelector('#notice').textContent==='')
   await until(()=>got.at(-1).t>t+10)
   assert.equal(got.at(-1).r,sent.at(-1).r)
   assert.deepEqual(got.at(-1).p,sent.find(d=>d.r===got.at(-1).r&&d.t===got.at(-1).t).p)
   const gap=sent[edge].t-sent[edge-1].t
   console.log('host disconnected at',t,'returned',got.at(-1).t,'wire gap',gap)
   assert.ok(gap<=10)
  }
  await g.evaluate(()=>relay.close())
  await until(()=>sent.at(-1).p[1][12]);console.log('away')
  let last=got.at(-1).t
  await until(()=>got.at(-1).t>last&&!got.at(-1).p[1][12])
  console.log('present');await g.keyboard.press('Space')
  await until(()=>got.at(-1).p[1][10]>0)
  console.log('rejoined + dodge',last,got.at(-1).t)
  h.once('dialog',d=>d.accept())
  await h.click('#exit')
  await g.waitForFunction(()=>document.querySelector('#notice').textContent.includes('종료'))
  assert.deepEqual(errors,[])
  await g.waitForSelector('#dismissed')
  await g.click('#leave')
  await g.waitForSelector('#solo')
  console.log('host exit ok')
 }catch(e){
  console.error(e.message, sent.length,got.length,cmd.length)
  for(let p of [h,g])if(p)console.error(await p.innerText('body'))
  process.exitCode=1
 }finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
})
