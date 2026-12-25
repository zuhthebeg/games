// Both the fast decode path and minimal browser fallback must support one
// complete key tap between RAFs. Check an actual WebAudio buffer starts.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch()
 try{
  for(const fallback of [false,true]){
   const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[]
   p.setDefaultTimeout(6000)
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(fallback=>{
    let fn,t=0
    window.requestAnimationFrame=f=>{fn=f}
    window.tick=()=>fn(t+=17)
    window.voices=[];window.ready=0
    if(fallback){
     window.createImageBitmap=undefined;window.Worker=undefined
    }else{
     window.Worker=class extends Worker{
      constructor(...args){
       super(...args)
       this.addEventListener('message',()=>window.ready++)
      }
     }
    }
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
     voices.push(this.buffer.sampleRate)
     return start.call(this,...args)
    }
   },fallback)
   await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await p.waitForSelector('#solo')
   if(!fallback)await p.waitForFunction(()=>window.ready>=22,null,{polling:30})
   await p.click('#solo');await p.evaluate(()=>tick())
   await p.keyboard.press('j')
   const voices=await p.evaluate(()=>{tick();return window.voices})
   assert.equal(voices.length,1)
   if(!fallback)assert.equal(voices[0],44100)
   assert.deepEqual(errors,[])
   console.log('fallback',fallback,'tap voices',voices,'warm',await p.evaluate(()=>window.ready))
   await p.close()
  }
 }finally{await browser.close();server.close()}
})
