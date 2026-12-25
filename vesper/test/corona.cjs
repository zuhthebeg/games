// Force only the room setup. Use actual UI picks, controls and rendered effects.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
  b=await chromium.launch()
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/js/game.mjs',async r=>{
   const original=await (await r.fetch()).text()
   await r.fulfill({contentType:'text/javascript',body:"import {spawn} from './battle.mjs'\n"+original.replace(' start(battle)',`
    start(battle)
    window.observe=()=>[hero,battle.run,prism.filigree.marks]
    window.scene=i=>{
     battle.foes=[]
     if(i){
      battle.run={stage:1,since:battle.tick,glass:3,altar:battle.tick,deadline:0}
      hero.relics=[i]
     }else{
      battle.run={stage:0,since:battle.tick,glass:0,altar:0,deadline:0}
      Object.assign(hero,{x:0,z:2,heading:Math.PI-.26,charge:100,chain:1,link:20,hp:67})
      for(const d of [1.65,4.8])spawn(battle,d*.26,2-d*.96,'anvil')
     }
     openField()
    }
   `)})
  })
  await p.addInitScript(()=>{
   let raf,now=0
   window.requestAnimationFrame=f=>raf=f
   window.tick=n=>{while(n-->0)raf(now+=1000/60);return window.observe()}
  })
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.waitForFunction(()=>window.observe!==undefined,null,{polling:30})
  await p.evaluate(()=>document.querySelector('#solo').click())
  const tick=n=>p.evaluate(n=>tick(n),n),shot=name=>process.argv[2]&&p.screenshot({path:process.argv[2]+'/'+name+'.png'})
  await tick(5)
  for(let i=1;i<=6;i++){
   await p.evaluate(i=>scene(i),i)
   await tick(80)
   for(const [width,height] of [[320,480],[320,568],[375,641],[844,390],[568,320],[480,320],[1366,768],[390,844]]){
    await p.setViewportSize({width,height});await tick(1)
    const bad=await p.evaluate(()=>[...document.querySelectorAll('#altar button,#altar small')].filter(e=>{
     const r=e.getBoundingClientRect()
     return r.top<0||r.bottom>innerHeight||r.x<0||r.right>innerWidth||e.scrollWidth>e.clientWidth+1||
      e.tagName==='BUTTON'&&e!==document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')
    }).map(e=>e.innerText))
    if(bad.length||i===2&&width===568)await shot('grid'+width+'x'+height)
    assert.deepEqual(bad,[],[width,height,i,bad].join(':'))
   }
   const j=(i-1)%3
   if(i>3)await p.keyboard.press(String(i))
   else{
    const r=await p.locator('.crown').boundingBox()
    await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
   }
   assert.deepEqual((await tick(5))[0].relics,[i,11+j])
   await p.evaluate(()=>scene(0))
   await p.keyboard.press(['j','l','k'][j])
   let [a,,marks]=await tick([28,22,48][j])
   await shot('cast'+i)
   console.log(a.relics,a.action,a.age,a.hp,marks.map(m=>m.key))
   assert.equal(marks[0]?.key,['thorn','returning','chalice'][j])
   assert.equal((await tick(57))[2].length,0)
  }
  assert.deepEqual(errors,[])
 }catch(e){console.error(e);process.exitCode=1}
 finally{if(b)await b.close();server.close()}
})
