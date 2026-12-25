const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
  b=await chromium.launch()
  const p=await b.newPage({reducedMotion:'reduce'})
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.waitForSelector('#solo')
  for(const [width,height] of [[320,480],[390,844],[844,390],[1366,768],[740,320],[412,915],[320,640],[568,320],[2560,1080]]){
   await p.setViewportSize({width,height})
   for(const count of [1,2,3,4])for(const guest of [true,false]){
    const r=await p.evaluate(async ([guest,count])=>{
     const {dawn}=await import('./js/daybreak.mjs')
     document.querySelector('#gate').hidden=true
     const node=document.querySelector('#over')
     node.hidden=false
     const team=Array.from({length:count},(_,i)=>({maul:i%2===0,hp:i===1?0:45}))
     dawn(node,guest,false,true,team)
     const heads=[...node.querySelectorAll('.pilgrim')].map(n=>n.getBoundingClientRect())
     const text=node.querySelector('section').getBoundingClientRect()
     const buttons=[...node.querySelectorAll('button')]
     return [heads.length,heads.every(r=>r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.top+.49*r.height<text.top),buttons.length,buttons.every(b=>{
      const r=b.getBoundingClientRect()
      return r.top>0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b
     }),node.querySelector('#dawn').getAnimations({subtree:true}).length]
    },[guest,count])
    assert.deepEqual(r,[count,true,guest?1:2,true,0],[width,height,count,guest].join("/"))
    if(process.argv[2]&&!guest)await p.screenshot({path:process.argv[2]+'/'+count+'-end-'+width+'.png'})
   }
  }
  console.log('daybreak keyboard / touch surfaces reachable, reduced motion: 72 layouts')
 }catch(e){console.error(e);process.exitCode=1}
 finally{if(b)await b.close();server.close()}
})
