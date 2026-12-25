const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
  b=await chromium.launch()
  const p=await b.newPage({reducedMotion:'reduce'})
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.waitForSelector('#solo')
  for(const [width,height] of [[320,480],[390,844],[844,390],[1366,768],[740,320]]){
   await p.setViewportSize({width,height})
   for(const guest of [true,false]){
    const r=await p.evaluate(async guest=>{
     const {dawn}=await import('./js/daybreak.mjs')
     document.querySelector('#gate').hidden=true
     const node=document.querySelector('#over')
     node.hidden=false;dawn(node,guest)
     const buttons=[...node.querySelectorAll('button')]
     return [buttons.length,buttons.every(b=>{
      const r=b.getBoundingClientRect()
      return r.top>0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b
     }),node.querySelector('#dawn').getAnimations({subtree:true}).length]
    },guest)
    assert.deepEqual(r,[guest?1:2,true,0])
    if(process.argv[2]&&!guest)await p.screenshot({path:process.argv[2]+'/end-'+width+'.png'})
   }
  }
  console.log('daybreak keyboard / touch surfaces reachable, reduced motion: 10 layouts')
 }catch(e){console.error(e);process.exitCode=1}
 finally{if(b)await b.close();server.close()}
})
