const local=require('./local.cjs'),assert=require('node:assert/strict')
local(async(browser,url)=>{
 const p=await browser.newPage({viewport:{width:720,height:416}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{console.log(m.text().slice(0,1600));if(m.type()==='error')errors.push(m.text())})
 await p.route(url+'test/lamp',route=>route.fulfill({contentType:'text/html',body:'<script type=importmap>{"imports":{"three":"../../beasthunt/vendor/three.module.min.js"}}</script><canvas></canvas><canvas></canvas>'}))
 await p.goto(url+'test/lamp')
 for(const [w,h] of [[720,416],[360,740]]){
  await p.setViewportSize({width:w,height:h})
  const results=await p.evaluate(async()=>{
   const [a,b]=document.querySelectorAll('canvas')
   const {view}=await import('../view.mjs'),{create,step}=await import('../sim.mjs')
   const v=window.engine??=view(a,b)
   const gl=a.getContext('webgl2')
   const s=create(3);s.time=0
   for(let i=0;i<260;i++)step(s)
   const out=[]
   for(let i=0;i<3;i++){
    if(i===2){s.stage=3;s.draft=.01;step(s);step(s)}
    v.render(i?s:null,0,i===0?2.6:.133)
    // Sample individual points on a sparse grid. Keep aggregate numbers only.
    let sum=0,sq=0,warm=0,bright=0,dark=0,n=0
    const px=new Uint8Array(4)
    for(let x=8;x<a.width;x+=18)for(let y=7;y<a.height;y+=17){
     gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
     const l=px[0]*.25+px[1]*.6+px[2]*.15
     n++;sum+=l;sq+=l*l
     if(l<24)dark++
     if(px[0]>px[2]*1.4&&px[0]>116)warm++
     if(l>155)bright++
    }
    out.push({...v.stats(),luma:sum/n,sd:Math.sqrt(sq/n-(sum/n)**2),warm,bright,dark,n})
   }
   return out
  })
  console.log(results)
  assert(results.every(r=>r.luma>28&&r.luma<180&&r.sd>16&&r.warm&&r.bright))
 }
 assert.deepEqual(errors,[])
}).catch(e=>{console.error(e);process.exitCode=1})
