// Four isolated storage partitions share only the live relay, fifth must not join.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 let browser,errors=[],packets=[]
 const url='http://127.0.0.1:'+server.address().port+'/vesper/'
 try{
  browser=await chromium.launch()
  const pages=await Promise.all([320,390,844,390,320].map(async(width,i)=>{
   const p=await browser.newPage({viewport:{width,height:width===844?390:640}})
   p.setDefaultTimeout(13000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',ws=>ws.on(i?'framereceived':'framesent',({payload})=>{
    let d=JSON.parse(payload).data
    if(d?.p)packets[i]=d
   }))
   await p.goto(url)
   return p
  }))
  const [host,...guests]=pages
  await host.click('#create')
  const code=await host.innerText('#number')
  await host.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  for(let [i,p] of guests.entries()){
   await p.click('#join')
   await p.fill('#code',code)
   await p.click('#enter')
   if(i<3)await host.waitForFunction(n=>document.querySelector('#waiting').textContent.includes(n+' / 4'),i+2)
   else await p.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('자리'))
  }
  console.log('lobby full, fifth rejected')
  const squad=pages.slice(0,4)
  await host.click('#launch')
  await Promise.all(squad.map(async p=>{
   await p.waitForSelector('#exit:visible')
   await p.keyboard.down('j')
   await p.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0)
  }))
  await Promise.all(squad.map(p=>p.waitForSelector('#leave',{timeout:30000})))
  assert.deepEqual(errors,[]);assert.equal(packets.length,4)
  assert.equal(packets[0].p.length,4)
  assert.ok(packets[0].p.every(a=>a[9]>0))
  for(let d of packets){
   assert.deepEqual(d.p,packets[0].p)
   assert.equal(d.f.length,0)
  }
  console.log('quartet clear',packets.map(d=>d.t),packets[0].p.map(a=>[a[4],a[9]]))
 }catch(e){console.error(e.message,errors.slice(0,2));process.exitCode=1}
 finally{if(browser)await browser.close();server.close()}
})
