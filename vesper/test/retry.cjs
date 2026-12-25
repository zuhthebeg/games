// Failure while loading the invitation must not leave a blank, inert gate.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},deviceScaleFactor:3,hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(8000)
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'deviceMemory',{value:2})
   window.createImageBitmap=undefined
  })
  await page.route('**/pocket/court.webp',r=>r.abort())
  await page.route('**/pocket/warden.json',r=>r.abort(),{times:1})
  await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/?room=ABCD34',{waitUntil:'commit'})
  await page.tap('#retry')
  await page.waitForSelector('#code')
  assert.equal(await page.inputValue('#code'),'ABCD34')
  await page.tap('#invited .back')
  await page.tap('#solo')
  await page.waitForSelector('#exit')
  await page.keyboard.down('j')
  await page.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0)
  assert.deepEqual(errors,[])
  console.log('320px compact: retry → invite preserved → fallback painter → first hit')
 }finally{await browser.close();server.close()}
})
