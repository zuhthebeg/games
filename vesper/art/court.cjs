// Bake both resolutions along with the exact candle anchors and phases.
const {chromium}=require('playwright'),server=require('../test/serve.cjs')
const fs=require('node:fs'),path=require('node:path')
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage()
  await p.route('**/vesper/',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}))
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  const {flames,full,small}=await p.evaluate(async()=>{
   const {arena}=await import('./js/court.mjs')
   const {canvas,flames}=arena()
   const dest=document.createElement('canvas')
   dest.width=1800;dest.height=1272
   const c=dest.getContext('2d')
   c.imageSmoothingQuality='high'
   c.drawImage(canvas,0,0,1800,1272)
   const encode=img=>img.toDataURL('image/webp',.94).split(',')[1]
   return {flames,full:encode(canvas),small:encode(dest)}
  })
  const save=(name,data)=>fs.writeFileSync(path.join(__dirname,'../assets',name),data)
  save('flames.json',JSON.stringify(flames))
  save('court.webp',Buffer.from(full,'base64'))
  save('pocket/court.webp',Buffer.from(small,'base64'))
 }finally{await b.close();server.close()}
})
