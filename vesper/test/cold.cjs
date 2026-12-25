// Observe bytes and the actual actionable gate, not the HTML load event.
// Local uncompressed server, simulated 120 ms RTT, 4 Mbps.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
const out=process.argv[2]
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch(),errors=[]
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{value:2}))
  const c=await p.context().newCDPSession(p)
  await c.send('Network.enable')
  await c.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:500000,uploadThroughput:250000})
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/?room=ABC234',{waitUntil:'commit'})
  await p.waitForSelector('#lamps[aria-valuenow="1"],#lamps[aria-valuenow="2"],#lamps[aria-valuenow="3"],#lamps[aria-valuenow="4"]')
  if(out)await p.screenshot({path:out+'/cold.png'})
  await p.waitForSelector('#enter:enabled')
  const gate=await p.evaluate(()=>{
   const list=performance.getEntriesByType('resource')
   const shots=list.filter(r=>r.name.endsWith('.webp')&&r.name.includes('/pocket/'))
   return {gate:Math.round(performance.now()),first:Math.round(Math.min(...shots.map(r=>r.startTime))),
    sheets:shots.length,bytes:list.reduce((n,r)=>n+r.transferSize,0),maul:list.some(r=>r.name.includes('/maul0.webp'))}
  })
  console.log(gate)
  assert.equal(gate.sheets,5)
  assert.equal(gate.maul,false)
  assert.equal(await p.inputValue('#code'),'ABC234')
  assert.deepEqual(errors,[])
 }finally{await b.close();server.close()}
})
