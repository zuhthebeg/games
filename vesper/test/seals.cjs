// Visual fixture only: four keepers in one collision radius on a paused frame.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  const p=await browser.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/js/game.mjs',async r=>{
   const src=await (await r.fetch()).text()
   await r.fulfill({contentType:'text/javascript',body:src+`
    window.cluster=spread=>{
     party=null
     reset(['me','a','b','c'])
     party={host:true,connected:false}
     for(const [i,a] of battle.players.entries()){
      a.hp-=23*i
      a.x=[0,-.3,.3,.42][i]*spread
      a.z=[0,.03,.1,-.19][i]*spread
      a.heading=i*1.57
     }
     size();paint(0)
    }`})
  })
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.waitForFunction(()=>!!window.cluster)
  for(const [width,height,spread] of [[320,568,1],[390,844,0],[844,390,4]]){
   await p.setViewportSize({width,height})
   await p.evaluate(k=>cluster(k),spread)
   if(process.argv[2])await p.screenshot({path:process.argv[2]+'/seal'+width+'.png'})
  }
  assert.deepEqual(errors,[])
  console.log('stacked seals, 3 sizes')
 }finally{await browser.close();server.close()}
})
