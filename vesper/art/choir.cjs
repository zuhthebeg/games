// node vesper/art/choir.cjs — bake independently of the game server
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch()
 try{
  const page=await b.newPage()
  const {rig}=await import('../js/choir-rig.mjs')
  await page.addScriptTag({content:'const {sin,cos,PI,abs}=Math;'+rig.toString()})
  await page.addScriptTag({path:path.join(__dirname,'penitent.js')})
  const {atlas,frames,proof}=await page.evaluate(()=>{
   const canvas=(w,h)=>{let s=document.createElement('canvas');s.width=w;s.height=h;return s.getContext('2d',{willReadFrequently:true})}
   const p=canvas(440,400),out=canvas(3072,2432),proof=canvas(1120,680)
   proof.fillStyle='#313745';proof.fillRect(0,0,1120,680)
   let x=2,y=2,h=0,frames=[]
   for(let i=0;i<8;i++)for(let j=0;j<35;j++){
    p.resetTransform();p.clearRect(0,0,440,400);p.setTransform(1.5,0,0,1.5,220,280)
    penitent(p,i*Math.PI/4,j)
    let a=p.getImageData(0,0,440,400).data,l=440,t=400,r=0,d=0
    for(let k=3;k<a.length;k+=4)if(a[k]){
     let u=(k>>2)%440,v=(k/1760)|0;l=Math.min(u,l);r=Math.max(u,r);t=Math.min(v,t);d=Math.max(v,d)
    }
    if(l<2||r>=438||t<2||d>=398||l>r)throw Error([i,j,l,t,r,d])
    let w=r-l+3,z=d-t+3
    if(x+w>3070){x=2;y+=h+3;h=0}
    if(y+z>2432)throw Error('overflow')
    out.drawImage(p.canvas,l-1,t-1,w,z,x,y,w,z)
    frames.push([x,y,w,z,l-221,t-281])
    h=Math.max(h,z);x+=w+3
    let row=[2,15,18,30].indexOf(j)
    if(row>=0)proof.drawImage(p.canvas,140*i+70-154,row*170+132-196,308,280)
   }
   return {frames,atlas:out.canvas.toDataURL('image/webp',.94),proof:proof.canvas.toDataURL()}
  })
  const save=(f,url)=>fs.writeFileSync(f,Buffer.from(url.split(',')[1],'base64'))
  save(path.join(__dirname,'../assets/choir.webp'),atlas)
  fs.writeFileSync(path.join(__dirname,'../assets/choir.json'),JSON.stringify(frames)+'\n')
  if(process.argv[2])save(process.argv[2],proof)
  console.log(frames.length,'unclipped, packed to',Math.max(...frames.map(a=>a[1]+a[3])))
 }finally{await b.close()}
})()
