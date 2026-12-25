// Chrome path from a saved threshold through unlock. No modified game JS.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch(),errors=[]
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(6500)
  p.on('pageerror',e=>errors.push(e.message))
  const shot=async name=>{if(process.argv[2])await p.screenshot({path:process.argv[2]+'/'+name+'.png'})}
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.waitForSelector('#solo')
  const save={hp:105,charge:100,relics:[1,3],lights:7,tower:true}
  await p.evaluate(s=>localStorage.setItem('vesper.cairn.1.blade',JSON.stringify(s)),save)
  await p.reload()
  await p.waitForSelector('#resume')
  assert.equal(await p.isVisible('#modes'),false)
  await p.tap('#resume')
  await p.keyboard.down('j')
  await p.evaluate(()=>{
   let raf,now=performance.now()
   window.requestAnimationFrame=f=>raf=f
   window.turn=n=>{while(n-->0)raf(now+=1000/60)}
  })
  await p.waitForTimeout(70)
  for(let i=0;i<200&&!await p.isVisible('#leave');i++){
   if(!await p.isDisabled('#toll'))await p.keyboard.press('k')
   if(i%6===0)await p.keyboard.press('Space')
   if(!await p.isDisabled('#rush'))await p.keyboard.press('l')
   await p.evaluate(()=>turn(12))
  }
  await p.keyboard.up('j')
  console.log('tower',await p.textContent('h2'),errors)
  assert.ok(await p.isVisible('#dawn'))
  assert.match(await p.textContent('#dawn p'),/혈월 해금/)
  await p.evaluate(()=>document.querySelector('#leave').click())
  await p.reload()
  await p.waitForSelector('#moon')
  assert.equal(await p.getAttribute('#sword','data-rank'),'1')
  await p.tap('#moon')
  assert.ok(await p.isVisible('.counter'))
  assert.equal(await p.isVisible('#resume'),false)
  for(let [width,height] of [[320,568],[844,390],[740,320],[1366,768],[390,844]]){
   await p.setViewportSize({width,height})
   const overflow=await p.$eval('#gate',e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])
   await shot('blood-'+width)
   console.log('menu',width,overflow)
   assert.deepEqual(overflow,[0,0])
  }
  await p.tap('#pilgrim')
  assert.equal(await p.isVisible('#resume'),true)
  await p.tap('#moon')
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.evaluate(()=>{
   let raf,now=performance.now()
   window.requestAnimationFrame=f=>raf=f
   window.turn=n=>{while(n-->0)raf(now+=1000/60)}
  })
  await p.waitForTimeout(80)
  await p.evaluate(()=>turn(4))
  await p.evaluate(()=>document.querySelector('#solo').click())
  await p.evaluate(()=>turn(69))
  assert.equal(await p.textContent('#brand'),'혈월')
  await shot('first')
  await p.evaluate(()=>turn(29))
  await shot('late')
  await p.keyboard.press('Space')
  await p.evaluate(()=>turn(11))
  await shot('reflect')
  console.log('response',await p.innerText('#label'),await p.$eval('#mana',e=>e.style.width),errors)
  assert.ok(await p.$eval('#mana',e=>parseFloat(e.style.width))>0)
  assert.deepEqual(errors,[])
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser.close();server.close()}
})
