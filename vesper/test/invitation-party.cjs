// Two Chromium processes. Isolate the OS clipboard only; the share URL,
// relay lobby, dual-touch input and snapshots are the real browser paths.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
const out=process.argv[2],browsers=[],errors=[],frames=[[],[]],requests=[]
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/vesper/'
 let offline=true
 async function page(i){
  const b=await chromium.launch()
  browsers.push(b)
  const p=await b.newPage({viewport:i?{width:320,height:568}:{width:844,height:390},hasTouch:true,isMobile:true})
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('websocket',ws=>ws.on(i?'framereceived':'framesent',({payload})=>{
   const d=JSON.parse(payload).data
   if(d?.p)frames[i].push(d)
  }))
  await p.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})
   Object.defineProperty(navigator,'deviceMemory',{value:2})
  })
  if(i){
   await p.route('**/lib/multiplayer.js',r=>offline?r.abort():r.continue())
   await p.route('**/pocket/maul*.webp',r=>{
    const file=r.request().url().split('/').pop()
    requests.push(file)
    return file==='maul2.webp'&&offline?r.abort():r.continue()
   })
  }
  await p.goto(url)
  await p.waitForSelector('#solo')
  return p
 }
 const shot=(p,name)=>out&&p.screenshot({path:out+'/'+name+'.png'})
 try{
  const [h,g]=await Promise.all([page(0),page(1)])
  await h.tap('#create')
  await h.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  await h.tap('#copy')
  const link=await h.evaluate(()=>window.copied)
  const code=await h.innerText('#number')
  assert.equal(link,url+'?room='+code)
  await g.tap('#join')
  await g.tap('#maul')
  await g.tap('#code')
  const paste=link=>g.evaluate(link=>{
   const clipboardData=new DataTransfer()
   clipboardData.setData('text/plain',link)
   document.querySelector('#code').dispatchEvent(new ClipboardEvent('paste',{clipboardData,cancelable:true}))
  },link)
  await paste(link+'9')
  assert.equal(await g.inputValue('#code'),'')
  await paste(link)
  assert.equal(await g.inputValue('#code'),code)
  await g.tap('#enter')
  await g.waitForSelector('#enter:enabled:has-text("재시도")')
  await g.waitForFunction(()=>performance.getEntriesByType('resource').filter(x=>x.name.includes('pocket/maul')&&x.name.endsWith('.webp')).length>=4)
  await shot(g,'repeat')
  offline=false
  await g.tap('#enter')
  await h.waitForSelector('#launch:enabled')
  for(const [i,p] of [h,g].entries()){
   await p.waitForSelector("#company [aria-current]")
   assert.equal(await p.getAttribute("#company [aria-current]","data-seat"),String(i+1))
   assert.equal(await p.getAttribute("#company","data-order"),"01:"+i)
  }
  await shot(h,"host")
  await shot(g,'joined')
  assert.equal(requests.filter(i=>i!=='maul2.webp').length,2)
  await g.tap('#room .back')
  await h.waitForSelector('#launch:disabled')
  assert.equal(await h.getAttribute('#company','data-order'),'0:0')
  await g.tap('#sword')
  await g.tap('#join')
  await paste(link)
  await g.press('#code','Enter')
  await h.waitForSelector('#launch:enabled')
  assert.equal(await h.getAttribute('#company','data-order'),'00:0')
  await g.waitForSelector('#company[data-order="00:1"]')
  await g.tap('#room .back')
  await h.waitForSelector('#launch:disabled')
  await g.tap('#maul')
  await g.tap('#join')
  await paste(link)
  await g.tap('#enter')
  await h.waitForSelector('#company[data-order="01:0"]')
  await g.waitForSelector('#company[data-order="01:1"]')
  console.log('rejoin lobby 01 → 0 → 00 → 0 → 01')
  await h.tap('#launch')
  await g.waitForSelector('#exit')
  const c=await g.context().newCDPSession(g)
  const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
  const left={x:60,y:482,id:1},right={x:266,y:504,id:2}
  await touch('touchStart',left,right)
  left.x+=42;left.y-=10
  await touch('touchMove',left,right)
  await g.waitForFunction(()=>localStorage.getItem('vesper.drag'))
  await g.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0)
  await shot(g,'maul-touch')
  await touch('touchEnd')
  const d=frames[1].at(-1)
  assert.deepEqual(frames[0].find(f=>f.t===d.t).p,d.p)
  assert.equal(d.p[1][14],1)
  assert.ok(d.p[1][1]>730)
  assert.deepEqual(errors,[])
  console.log('copy → paste → relay + maul retry → live 2 seats; sheets',requests,'tick',d.t,'guest x/charge',d.p[1][1],d.p[1][9])
 }finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
})
