// Inspect the in-game sprites at the same position and heading on each atlas.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
const out=process.argv[2]
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch()
 try{
  for(const ram of [8,2]){
   const page=await b.newPage({viewport:{width:390,height:844},hasTouch:true}),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(ram=>{
    Object.defineProperty(navigator,'deviceMemory',{value:ram})
    let fn,t=0
    window.requestAnimationFrame=f=>{fn=f}
    window.tick=n=>{while(n-->0)fn(t+=1000/60)}
   },ram)
   await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await page.waitForSelector('#solo')
   await page.locator('#solo').dispatchEvent('click');await page.evaluate(()=>tick(1))
   await page.keyboard.down('j');await page.evaluate(()=>tick(107))
   if(out)await page.screenshot({path:out+'/pack'+ram+'.png'})
   const result=await page.evaluate(async()=>{
    const {choir,cel}=await import('./js/choir.mjs')
    const {masks}=await import('./js/visors.mjs')
    const tile=masks(),p=tile.getContext('2d')
    const cell=tile.width/8
    let border=0,heads=0
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
     const bytes=p.getImageData(i*cell,j*cell,cell,cell).data
     let n=0
     for(let k=3;k<bytes.length;k+=4)if(bytes[k]){
      const x=(k>>2)%cell,y=Math.floor(k/4/cell)
      if(!x||!y||x===cell-1||y===cell-1)border++
      n++
     }
     if(n>500)heads++
    }
    const draw=await choir(),canvas=document.createElement('canvas')
    canvas.width=8*158;canvas.height=6*160
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#363345';ctx.fillRect(0,0,canvas.width,canvas.height)
    const frames=new Set()
    for(let d=0;d<8;d++)for(let id=1;id<=3;id++)for(let i=0;i<35;i++){
     const a={id,kind:'thrall',x:0,z:0,heading:d*Math.PI/4,phase:'track'}
     if(i>=28)Object.assign(a,{dead:true,time:(i-27.9)/18})
     else if(i>=24)Object.assign(a,{stun:7,struck:100-3*(i-24)})
     else if(i>=18)Object.assign(a,{phase:'rest',wait:44-(i-18)*4})
     else if(i>=10)Object.assign(a,{phase:'wind',wait:i>=16?4-(i-16)*2:35-(i-10)*4})
     const tick=i<10?4*i+40-id*13:100
     if(cel(a,tick)===i)frames.add(d*105+(id-1)*35+i)
     const row=[2,15,17,18,24,31].indexOf(i)
     ctx.save();ctx.translate(row>=0&&id===1+(d+row)%2?79+d*158:-190,125+row*160)
     draw(ctx,a,tick,54,{x:3,z:3},false,navigator.deviceMemory===2&&a.dead)
     ctx.restore()
    }
    return {border,heads,count:frames.size,image:canvas.toDataURL().split(',')[1]}
   })
   if(out)require('node:fs').writeFileSync(out+'/heads'+ram+'.png',Buffer.from(result.image,'base64'))
   delete result.image
   console.log({ram,...result})
   assert.deepEqual(result,{border:0,heads:32,count:840})
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await b.close();server.close()}
})
