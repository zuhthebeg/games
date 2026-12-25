// Exercise the pocket cache in every direction. No alpha may touch its border.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage()
  await p.route('**/vesper/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  const result=await p.evaluate(async()=>{
   Object.defineProperty(navigator,'deviceMemory',{value:2})
   const {articulated,clearCels}=await import('./js/cels.mjs')
   let tile,count=0,fail=[]
   const ctx={save(){},restore(){},drawImage(img){tile=img}}
   for(const kind of ['smith','cantor']){
    clearCels()
    for(let angle=0;angle<24;angle++){
     for(const phase of ['wind','rest','track']){
      for(let wait=12;wait<=56;wait+=4){
       articulated(ctx,{id:1,x:0,z:0,kind,heading:angle*Math.PI/12,phase,wait,hp:100},count++*7,54,{x:20,z:0})
       const {width:w,height:h}=tile,c=tile.getContext('2d')
       for(const [x,y,a,b] of [[0,0,w,1],[0,h-1,w,1],[0,0,1,h],[w-1,0,1,h]]){
        if(c.getImageData(x,y,a,b).data.some((v,i)=>i%4===3&&v>4))fail.push([kind,angle,phase,wait,x,y,a,b])
       }
      }
     }
    }
   }
   clearCels()
   return {count,edges:fail.length,first:fail.slice(0,3),released:tile.width===0}
  })
  console.log(result)
  assert.equal(result.edges,0);assert.ok(result.released)
 }finally{await b.close();server.close()}
})
