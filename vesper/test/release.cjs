// No injected state, route interception or mocked lobby. LIVE=1 verifies
// the deployed site. Only the loopback default needs the local server.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const server=require('./serve.cjs'),browsers=[],errors=[],seen=[[],[]],out=process.argv[2]
const live=process.env.LIVE==='1'
const target='https://game.cocy.io/vesper/'
async function run(url){
 async function open(i,link){
  const b=await chromium.launch()
  browsers.push(b)
  const p=await b.newPage({viewport:i?{width:390,height:844}:{width:1366,height:768},hasTouch:!!i})
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{
   if(!r.ok()&&r.url().startsWith(url))errors.push([r.status(),new URL(r.url()).pathname])
  })
  p.on('websocket',s=>s.on(i?'framereceived':'framesent',({payload})=>{
   const d=JSON.parse(payload).data
   if(d?.p)seen[i].push(d)
  }))
  const r=await p.goto(link,{waitUntil:'domcontentloaded'})
  assert.equal(r.status(),200)
  assert.equal(await p.title(),'만종 · 침묵의 성당')
  await p.waitForSelector(i?'#enter':'#solo')
  return p
 }
 try{
  const host=await open(0,url)
  assert.equal(await host.locator('[property="og:image"]').getAttribute('content'),target+'assets/invitation.jpg')
  for(const file of ['assets/invitation.jpg','party.css','js/votive.mjs','js/game.mjs','js/battle.mjs','js/party.mjs','js/choir.mjs','js/tempera.mjs']){
   const r=await host.request.get(url+file)
   assert.equal(r.status(),200,file)
   assert.ok((await r.body()).equals(fs.readFileSync(__dirname+'/../'+file)),file)
  }
  if(out)await host.screenshot({path:out+'/home.png'})
  await host.click('#solo')
  await host.keyboard.down('j')
  const charged=p=>p.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0)
  await charged(host)
  await host.keyboard.up('j')
  const leave=async()=>{
   host.once('dialog',d=>d.accept())
   await host.click('#exit')
   await host.waitForSelector('#solo')
  }
  await host.keyboard.press('Escape')
  await host.click('#continue')
  await host.click('#exit')
  await host.click('#retire')
  await host.click('#create')
  await host.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  const code=await host.innerText('#number')
  const g=await open(1,url+'?room='+code)
  assert.equal(await g.inputValue('#code'),code)
  await g.tap('#maul');await g.tap('#enter')
  await host.waitForSelector('#company[data-order="01:0"]')
  await g.waitForSelector('#company[data-order="01:1"]')
  await host.click('#launch')
  await g.waitForSelector('#exit')
  await host.keyboard.press('Escape')
  assert.equal(await host.locator('#rest').count(),0)
  await host.keyboard.down('j')
  const c=await g.context().newCDPSession(g)
  const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
  const stick={x:51,y:719,id:1},attack={x:334,y:779,id:2}
  await touch('touchStart',stick,attack)
  await touch('touchMove',{...stick,x:104},attack)
  await Promise.all([charged(g),charged(host)])
  if(out)await g.screenshot({path:out+'/guest.png'})
  await touch('touchEnd');await host.keyboard.up('j')
  const d=seen[1].at(-1)
  assert.ok(d.p[1][1]>675&&d.p[1][9]>0&&d.p[1][14]===1)
  assert.deepEqual(seen[0].find(x=>x.t===d.t),d)
  await leave()
  await g.waitForSelector('#dismissed')
  await g.tap('#leave')
  await g.waitForSelector('#solo')
  assert.deepEqual(errors,[])
  console.log({url,solo:true,disband:true,t:d.t,hp:d.p.map(x=>x[4]),charge:d.p.map(x=>x[9]),foes:d.f.length})
 }finally{await Promise.all(browsers.map(b=>b.close()));if(!live)server.close()}
}
if(live)run(target)
else server.listen(0,'127.0.0.1',()=>run('http://127.0.0.1:'+server.address().port+'/vesper/'))
