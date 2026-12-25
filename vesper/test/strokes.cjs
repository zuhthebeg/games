// Hold, release during the second stroke and deliberately spend its link.
// A plunge should prime the same third stone, even on a reduced-motion phone.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch()
 try{
  for(let [width,height,maul] of [[320,568,true],[390,844,false],[844,390,true],[1366,768,false]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:width===320?'reduce':'no-preference'})
   let errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/js/encounter.mjs',r=>r.fulfill({contentType:'text/javascript',body:`
    import {spawn} from './battle.mjs'
    export function populate(w){spawn(w,10,10,'anvil')}
   `}))
   await p.addInitScript(()=>{
    let cb,t=0
    window.requestAnimationFrame=f=>{cb=f}
    window.advance=n=>{
     while(n-->0)cb(t+=1000/60)
     return +document.querySelector('#attack').dataset.stroke
    }
   })
   await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await p.waitForSelector('#solo')
   if(maul)await p.click('#maul')
   await p.click('#solo')
   await p.waitForSelector('#exit:visible')
   const trace=[],expect=async(n,val)=>{
    trace.push(await p.evaluate(n=>advance(n),n))
    assert.equal(trace.at(-1),val,trace.join(','))
   }
   await expect(1,0)
   await p.keyboard.down('j')
   await expect(6,1)
   await expect(maul?35:25,2)
   await p.keyboard.up('j')
   await expect(maul?39:28,2)
   await p.keyboard.press('j')
   await expect(6,3)
   if(process.argv[2])await p.screenshot({path:process.argv[2]+'/third'+width+'.png'})
   if(width===320)assert.equal(await p.$eval('#attack svg',el=>getComputedStyle(el).animationName),'none')
   await expect(50,0)
   await p.keyboard.press('l')
   await expect(16,2)
   await p.keyboard.down('j')
   await expect(12,3)
   console.log({width,maul,trace})
   assert.deepEqual(errors,[])
   await p.close()
  }
 }finally{await b.close();server.close()}
})
