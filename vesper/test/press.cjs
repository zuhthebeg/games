// A live thrall steps through the keeper's silhouette. Check frozen ages
// independently from screenshot timing or Playwright input latency.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
const dir=process.argv[2]
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  for(const [width,height] of [[390,844],[320,568],[844,390],[1366,768]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>window.requestAnimationFrame=()=>{})
   await page.route('**/js/game.mjs',async r=>{
    const src=await (await r.fetch()).text()
    await r.fulfill({contentType:'text/javascript',body:src+`
     window.trial=(at,side)=>{
      reset()
      const f=battle.foes[0]
      Object.assign(f,{phase:'rest',wait:26,x:0,z:.14*side})
      battle.foes=[f];hero.heading=side<0?Math.PI:0
      let edges=[]
      for(let i=1;i<=at;i++){
       wall=i/60
       fx.tick(1/60)
       const es=progress(battle,{self:{attack:true}})
       edges.push(...es.filter(e=>e.hilt).map(e=>e.edge))
       play(es);stamp()
      }
      paint(0)
      return [hero.charge,f.hp,edges,fx.marks.length]
     }
    `})
   })
   await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await page.waitForFunction(()=>!!window.trial,null,{polling:30})
   for(let side of [1,-1])for(let t of [7,10,14,19,24]){
    const state=await page.evaluate(([t,s])=>trial(t,s),[t,side])
    assert.deepEqual(state,t<10?[0,81,[],0]:[5,55,[10],t<22?1:0])
    if(dir)await page.screenshot({path:dir+'/press'+width+'_'+side+'_'+t+'.png',clip:{x:Math.floor(width/2-122),y:Math.floor(height/2-152),width:244,height:224}})
   }
   assert.deepEqual(errors,[])
   console.log(width,'both bearings ok')
   await page.close()
  }
 }finally{await browser.close();server.close()}
})
