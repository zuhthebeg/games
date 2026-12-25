// Read only the perimeter of the offscreen boss composite. The hero cutout
// is outside the buffer. Death fragments intentionally leave the frame.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  const page=await browser.newPage()
  await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await page.waitForSelector('#solo')
  const result=await page.evaluate(async()=>{
   const {seraph,release}=await import('./js/seraph.mjs')
   const {moves}=await import('./js/martyr.mjs')
   const ctx=document.createElement('canvas').getContext('2d')
   let target
   const draw=ctx.drawImage
   ctx.drawImage=function(img,...coords){target=img;draw.call(this,img,...coords)}
   const cuts=[0,0,0,0],sample={}
   let count=0
   for(let reduced of [false,true])for(let pattern=6;pattern<=10;pattern++)for(let phase of ['wind','rest']){
    const span=moves[pattern][phase]
    for(let t=0;t<span;t++){
     const snap=phase==='rest'&&!reduced&&t<24?Math.sin(t*.24)*(1-t/24)**2*1.6:0
     const f={phase,pattern,open:2,wait:span-t,x:0,z:0,heading:0,snap}
     seraph(ctx,f,t+pattern*73,30,{x:100,z:100},false,reduced)
     const c=target.getContext('2d'),w=target.width,h=target.height
     const edges=[[0,0,w,1],[w-1,0,1,h],[0,h-1,w,1],[0,0,1,h]]
     edges.forEach((box,i)=>{
      if(c.getImageData(...box).data.some((a,k)=>k%4===3&&a>40)){
       cuts[i]++;sample[i]??=[pattern,phase,t,reduced]
      }
     })
     count++
    }
   }
   release()
   return {cuts,sample,count}
  })
  console.log(result)
  assert.deepEqual(result.cuts,[0,0,0,0])
 }finally{await browser.close();server.close()}
})
