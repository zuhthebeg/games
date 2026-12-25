// Cold phone, one bad chunk, then a failed atlas while its siblings succeed.
// Compare the action bottom with a conservative bound for space above a software keyboard.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
const out=process.argv[2],before=!!process.env.BEFORE
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch(),errors=[]
 const url='http://127.0.0.1:'+server.address().port+'/vesper/'
 try{
  for(const [width,height,usable] of [[320,568,240],[390,844,400],[568,320,152],[844,390,175],[1366,768,768]]){
   const p=await b.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,reducedMotion:width===320?'reduce':'no-preference'})
   p.setDefaultTimeout(5000)
   p.on('pageerror',e=>errors.push(e.message))
   const shot=name=>out&&p.screenshot({path:out+'/'+width+'-'+name+'.png'})
   await p.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{value:2}))
   if(width===320){
    await p.route('**/js/choir.mjs',r=>r.abort(),{times:1})
    await p.goto(url+'?room=ABC234')
    await p.waitForTimeout(350)
    await shot('module')
    const restart=await p.isVisible('#reload')
    console.log('module retry',restart)
    if(!before)assert.ok(restart)
    if(restart){
     await p.click('#reload')
     await p.waitForSelector('#code')
     assert.equal(await p.inputValue('#code'),'ABC234')
    }
   }
   if(!before&&width===568){
    await p.route('**/party.css',r=>r.abort(),{times:1})
    await p.goto(url+'?room=DEF567')
    await p.waitForSelector('#reload')
    await shot('stylesheet')
    await p.tap('#reload')
    await p.waitForSelector('#code')
    assert.equal(await p.inputValue('#code'),'DEF567')
    console.log('stylesheet retry, preserved invitation')
   }
   if(!before&&width===844){
    // Non-critical module + one weapon sheet fail in the same document:
    // only the full refresh may be offered.
    await p.route('**/js/echo.mjs',r=>r.abort(),{times:1})
    await p.route('**/pocket/warden.json',r=>r.abort(),{times:1})
    await p.goto(url+'?room=ABC234')
    await p.waitForSelector('#reload')
    await p.waitForFunction(()=>document.querySelectorAll('#lamps .lit').length>=2)
    assert.equal(await p.isVisible('#retry'),false)
    await p.tap('#reload')
    await p.waitForSelector('#code')
    assert.equal(await p.inputValue('#code'),'ABC234')
    console.log('combined failure → reload')
   }
   const seen={}
   let block=true
   if(width===390){
    await p.route('**/pocket/warden*.webp',r=>{
     const s=r.request().url().split('/').pop()
     seen[s]=(seen[s]||0)+1
     if(block&&s==='warden1.webp')return r.abort()
     return r.continue()
    })
   }
   await p.goto(url)
   if(width===390){
    await p.waitForSelector('#retry')
    if(before)await p.waitForTimeout(350)
    else await p.waitForSelector('#lamps[aria-valuenow="4"]')
    await shot('failed')
    block=false
    await p.click('#retry')
   }
   await p.waitForSelector('#solo')
   if(width===390){
    console.log('sheet requests',seen)
    if(!before)assert.equal(seen['warden0.webp']+seen['warden2.webp'],2)
   }
   await shot('home')
   await p.click('#join')
   await p.fill('#code','AB')
   await p.press('#code','Enter')
   await shot('editing')
   const bottom=await p.$eval('#enter',e=>e.getBoundingClientRect().bottom)
   await p.evaluate(link=>{
    const data=new DataTransfer()
    data.setData('text/plain',link)
    const e=document.querySelector('#code');e.select()
    if(e.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,cancelable:true})))document.execCommand('insertText',false,link)
   },url+'?room=aBC234')
   const value=await p.inputValue('#code')
   console.log(width,'controls',Math.ceil(bottom),'visible',usable,'paste',value)
   if(!before){
    assert.ok(bottom<=usable)
    assert.equal(value,'ABC234')
    assert.equal(await p.getAttribute('#code','aria-invalid'),'false')
   }
   await p.click('#invited .back')
   await p.click('#solo')
   await p.waitForSelector('#exit')
   await p.waitForTimeout(220)
   await shot('start')
   await p.close()
  }
  assert.deepEqual(errors,[])
 }finally{await b.close();server.close()}
})
