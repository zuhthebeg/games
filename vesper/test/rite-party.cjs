// Real relay. New mixed encounter; the guest must actually spend charge and
// interrupt a cast. Observe only wire frames, use normal keyboard controls.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/vesper/'
 const browsers=[],errors=[],logs=[[],[]]
 try{
  const [h,g]=await Promise.all([0,1].map(async i=>{
   const b=await chromium.launch()
   browsers.push(b)
   const p=await b.newPage({viewport:i?{width:390,height:844}:{width:844,height:390}})
   p.setDefaultTimeout(14000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',s=>s.on(i?'framereceived':'framesent',({payload})=>{
    const d=JSON.parse(payload).data
    if(d?.p)logs[i].push(d)
   }))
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
  await g.waitForSelector('#exit:visible')
  if(process.argv[2])await g.screenshot({path:process.argv[2]+"/mixed-guest.png"})
  await g.keyboard.down('j')
  await h.keyboard.down('j')
  await g.waitForSelector('#toll:enabled')
  await g.keyboard.press('k')
  await g.waitForSelector('#toll:disabled')
  await g.waitForFunction(()=>document.querySelector('#toll').style.getPropertyValue('--fill')==='0deg')
  const until=async check=>{
   let start=Date.now()
   while(!check(logs[1].at(-1))){
    if(Date.now()-start>12000)throw Error('missing state')
    await new Promise(r=>setTimeout(r,24))
   }
  }
  await until(d=>d.p[1][6]!==6)
  await g.keyboard.press('l')
  await until(d=>d.p[1][13]>0)
  const frame=logs[1].at(-1)
  if(process.env.MAUL){assert.deepEqual(frame.p.map(p=>p[14]),[0,1]);assert.ok(logs[1].some(d=>d.e.some(e=>e.key==='quake'&&e.id===frame.p[1][0])))}
  assert.deepEqual(frame,logs[0].find(d=>d.t===frame.t))
  for(let log of logs){
   assert.equal(log[0].f.filter(f=>f[9]==='cantor').length,3)
   assert.ok(log.some(d=>d.f.some(f=>f[9]==='cantor'&&f[5]===1)))
   assert.ok(log.some(d=>d.f.some(f=>f[9]==='cantor'?f[12]>0:f[10]>0)))
   assert.ok(log.some(d=>d.e.some(e=>e.key==='peal'&&e.id===frame.p[1][0])))
   assert.ok(log.some(d=>d.e.some(e=>e.key==='motion'&&e.action==='rush')))
  }
  assert.deepEqual(errors,[])
  console.log('guest toll + rush, synchronized at',frame.t,'remaining',frame.f.length,'peak bytes',Math.max(...logs[0].map(d=>JSON.stringify(d).length)))
 }catch(e){console.error(e.message,errors,logs.map(l=>[l.length,l.at(-1)?.t,l.at(-1)?.p,l.at(-1)?.f.length]));process.exitCode=1}
 finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
})
