// Use the main renderer, real control edges and a fixture at the first altar.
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
    start(battle);battle.foes=[];battle.run.glass=2
    window.observe=()=>[hero,battle.run,prism.rays]
    window.scene=id=>{
     battle.foes=[]
     Object.assign(hero,{action:'idle',x:0,z:0,age:0,charge:100,recover:0,iframes:0,heading:0,buffer:0})
     if(id==='altar')return
     battle.run={stage:0,since:battle.tick,glass:0,altar:0,deadline:0}
     if(id==='mirror'){
      hero.relics=[4,5];hero.cool=60
      Object.assign(spawn(battle,0,1.45),{phase:'wind',heading:Math.PI,wait:2})
      spawn(battle,-2,-2,'anvil')
     }else if(id==='arc'){
      hero.link=22;hero.chain=1
      for(const [x,z] of [[0,1.5],[2.4,1.3],[2,-1.5],[-1,-2.4],[-3,-1]])spawn(battle,x,z,'anvil')
     }else if(id==='shield'){
      hero.relics=[4,6];spawn(battle,1,2,'anvil')
     }else{
      hero.relics=[6,4]
      Object.assign(spawn(battle,0,1.3,'smith'),{hp:12})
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
  await tick(70)
  const dims=[[320,480],[320,568],[375,641],[844,390],[568,320],[480,320],[1366,768],[390,844]]
  for(const [width,height] of dims){
   await p.setViewportSize({width,height});await tick(1)
   const errors=await p.evaluate(()=>[...document.querySelectorAll('#altar button')].filter(e=>{
    const r=e.getBoundingClientRect()
    return r.top<0||r.bottom>innerHeight||r.x<0||r.right>innerWidth||e.scrollWidth>e.clientWidth+1||
     e!==document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')
   }).map(e=>e.innerText))
   await shot('grid'+width+'x'+height)
   if(errors.length)console.log(width,height,errors)
   assert.deepEqual(errors,[])
  }
  assert.equal(await p.locator('[data-gift]').count(),6)
  const tap=async id=>{
   const r=await p.locator('[data-gift="'+id+'"]').boundingBox()
   await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
   await tick(6)
  }
  await tap(4)
  await p.evaluate(()=>scene('altar'))
  await tick(85)
  await shot('owned')
  assert.equal(await p.locator('[data-gift]').count(),5)
  assert.equal(await p.locator('.owned:disabled').count(),1)
  await p.keyboard.press('4')
  await tick(3)
  assert.equal(await p.locator('[data-gift]:enabled').count(),5)
  await p.keyboard.press('6')
  await tick(6)
  assert.deepEqual((await tick(1))[0].relics,[4,6])
  for(const [id,button,n] of [['arc','j',18],['mirror','Space',5],['drop','j',14],['shield','k',37]]){
   await p.evaluate(id=>scene(id),id)
   await p.keyboard.press(button)
   const [hero,,rays]=await tick(n)
   await shot(id)
   console.log(id,hero.ward,hero.cool,rays.map(a=>a.key))
   if(id==='mirror')assert.equal(hero.cool,0)
   if(id==='arc')assert.equal(rays.filter(a=>a.key==='arc').length,4)
   if(id==='drop')assert.equal(hero.ward,10)
   if(id==='shield')assert.equal(hero.ward,18)
   assert.equal(await p.locator('#ward').textContent(),String(hero.ward||''))
   await tick(50)
   await shot(id+'-after')
  }
  assert.deepEqual(errors,[])
 }catch(e){console.error(e);process.exitCode=1}
 finally{if(b)await b.close();server.close()}
})
