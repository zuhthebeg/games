// Serve the repo root on a transient loopback socket. Run from repo root.
// node vesper/test/field.cjs <optional proof-directory>
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'..'),out=process.argv[2]
const server=http.createServer((req,res)=>{
 let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/^\/vesper/,'').replace(/\/$/,'/index.html'))
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.webp':'image/webp','.json':'application/json'})[path.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
  b=await chromium.launch()
  const url='http://127.0.0.1:'+server.address().port+'/vesper/'
  for(let [width,height] of [[390,844],[1120,680],[844,390],[320,640]]){
   const page=await b.newPage({viewport:{width,height},hasTouch:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(String(e)))
   await page.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start
    window.sounds=0
    AudioBufferSourceNode.prototype.start=function(...args){window.sounds++;return start.call(this,...args)}
    let fn,now=0
    window.requestAnimationFrame=f=>{fn=f}
    window.ticks=n=>{while(n-->0)fn(now+=1000/60)}
   })
   await page.goto(url)
   await page.waitForSelector('#over[hidden]',{state:'attached',timeout:6000})
   const tick=n=>page.evaluate(n=>ticks(n),n)
   async function shot(name){
    if(!out)return
    let png=await page.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1])
    fs.writeFileSync(path.join(out,'field-'+width+'-'+name+'.png'),Buffer.from(png,'base64'))
   }
   await tick(1);await shot('start')
   await page.keyboard.down('j');await tick(107);await shot('pack')
   await tick(310)
   let text=await page.locator('#label').innerText(),charge=await page.$eval('#mana',e=>parseFloat(e.style.width))
   assert.ok(charge>0&&parseInt(text.match(/\d+/)[0])<14)
   if(width===390){
    assert.ok(await page.evaluate(()=>sounds>0))
    await page.locator('#sound').dispatchEvent('click')
    await page.reload();await page.waitForSelector('#over[hidden]',{state:'attached'})
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true')
    await page.keyboard.down('w');await tick(175);await shot('north')
    assert.equal(await page.evaluate(()=>sounds),0)
   }
   assert.deepEqual(errors,[])
   console.log(width,text,charge)
   await page.close()
  }
 }finally{if(b)await b.close();server.close()}
})
