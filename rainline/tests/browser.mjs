import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder=new URL('../qa/',import.meta.url)
await mkdir(folder,{recursive:true})
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  if(!/^\/(rainline\/(?:tests\/drive.js|[a-z0-9.]*)|beasthunt\/vendor\/three\.(module|core)\.min\.js)$/.test(path)){res.writeHead(404);res.end();return}
  const file=path==='/rainline/'?'/rainline/index.html':path
  try{
    const body=await readFile(new URL('../..'+file,import.meta.url))
    res.writeHead(200,{'Content-Type':file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'})
    // Let the browser run the complete race without drawing 2,200 software GPU frames.
    if(file==='/rainline/render.js'&&opt==='race'){
      res.end(body.toString().replace('function draw(race,t,title,dt){',
        'function draw(race,t,title,dt){if(window.skipDraw)return;'))
    }else res.end(body)
  }catch{res.writeHead(404);res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const origin='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--disable-background-networking']})
const errors=[]
const opt=process.argv[2]||'desktop'
const phone=opt==='touch'
try{
  const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone,isMobile:phone})
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){console.log(m.text().slice(0,2800));if(m.type()==='error')errors.push(m.text())}})
  page.on('pageerror',e=>{errors.push(e);console.error(e)})
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort())
  // A deterministic RAF clock only in the Playwright context. The game has no test switches.
  if(opt!=='live')await page.addInitScript(()=>{
    const create=AudioContext.prototype.createOscillator
    window.oscillators=[]
    AudioContext.prototype.createOscillator=function(){
      const oscillator=create.call(this)
      oscillators.push(oscillator)
      return oscillator
    }
    let f,now=0
    window.requestAnimationFrame=cb=>{f=cb;return 1}
    window.tick=(steps=1,ms=100)=>{
      if(!now)now=performance.now()
      for(let i=0;i<steps;i++)f(now+=ms)
    }
  })
  const state=()=>page.evaluate(()=>window.rainlineState())
  async function shot(label){
    const s=await state()
    console.log(label,s.mode,s.time.toFixed(2),s.render)
    const png=await page.screenshot({path:new URL(opt+'-'+label+'.png',folder).pathname,timeout:60000})
    assert(png.length>page.viewportSize().width*page.viewportSize().height*.16,label+' looks blank')
  }
  const tick=(n,ms)=>page.evaluate(([n,ms])=>window.tick(n,ms),[n,ms])
  const click=id=>page.evaluate(id=>document.getElementById(id).click(),id)
  await page.goto(origin+'/rainline/'+(opt==='low'?'?lowfx=1':''),{timeout:60000})
  assert.equal((await state()).mode,'title')
  await page.evaluate(()=>{window.rainlineState().cars[0].s=500})
  assert.equal((await state()).cars[0].s,0)
  const metrics=()=>page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('button, #time, #dial, #rankBox, #map, h1, .how')].map(el=>{
    const {x,y,width:w,height:h}=el.getBoundingClientRect()
    return [el.id||el.dataset.key||el.tagName,{x,y,w,h}]
  }).filter(([,b])=>b.w)))
  async function bounds(){
    const {width,height}=page.viewportSize(),boxes=await metrics()
    console.log(JSON.stringify(boxes,(_,n)=>typeof n==='number'?Math.round(n):n))
    for(const [key,{x,y,w,h}] of Object.entries(boxes)){
      assert(x>=-1&&y>=-1&&x+w<=width+1&&y+h<=height+1,key+' exceeds viewport')
    }
    const touch=['left','right','gas','brake','dial'].filter(k=>boxes[k])
    for(let i=1;i<touch.length;i++)for(const k of touch.slice(0,i)){
      const a=boxes[touch[i]],b=boxes[k]
      assert(a.x+a.w<=b.x||a.x>=b.x+b.w||a.y+a.h<=b.y||a.y>=b.y+b.h,k+' overlaps '+touch[i])
    }
  }
  await bounds()
  assert.equal((await state()).render.low,phone||opt==='low')
  if(opt==='live'){
    await shot('title')
    await page.locator('#start').click()
    await page.waitForFunction(()=>rainlineState().time>1,null,{polling:150,timeout:90000})
    await shot('moving')
    const a=await state()
    await page.waitForFunction(s=>rainlineState().cars[0].s>s+3,a.cars[0].s,{polling:200})
    await page.keyboard.press('Escape')
    assert.equal((await state()).mode,'pause')
    console.log('Natural clock advanced',await state().then(s=>s.time),'seconds')
  }else{
    if(opt==='race')await page.evaluate(()=>{window.skipDraw=true})
    else await shot('title')
    await click('start')
    await tick(1,200)
    if(opt!=='race')await shot('start')
    await tick(12,250)
    await tick(8,140)
    await bounds()
    if(opt!=='race')await shot('chase')
    assert.equal((await state()).mode,'race')
    assert(await page.evaluate(()=>oscillators.length>=8))
    if(opt==='race'){
      await page.evaluate(async()=>{
        const {driver}=await import('./tests/drive.js')
        let prev={}
        window.driveUntil=distance=>{
          for(let i=0;i<3500;i++){
            const s=rainlineState(),me=s.cars[0]
            if(me.s>=distance||s.mode==='finish')return
            const {steer}=driver({...s,me})
            const next={ArrowRight:steer>0,ArrowLeft:steer<0,ArrowUp:true}
            for(const code in next)if(next[code]!==prev[code])window.dispatchEvent(new KeyboardEvent(next[code]?'keydown':'keyup',{code}))
            prev=next
            window.skipDraw=me.s<distance-3
            tick(1,50)
          }
          throw Error('race timeout')
        }
      })
      for(const distance of [85,145,356,383,558,759,825,1065,1258,3077]){
        await page.evaluate(d=>window.driveUntil(d),distance)
        await page.evaluate(()=>{window.skipDraw=false;tick(1,1)})
        await shot('s'+distance)
      }
      const final=await state()
      console.log('race result',final.time,final.lapTimes,final.routes,final.rank,final.hits)
      assert.equal(final.mode,'finish');assert.equal(final.rank,1);assert.equal(final.lapTimes.length,2)
      assert.equal(final.time,final.best)
      await bounds();await click('retry')
      assert.equal((await state()).mode,'ready');assert.equal((await state()).hits,0)
      await page.reload();assert.equal((await state()).best,final.time)
    }else{
      await tick(4,140)
      if(phone){
        const cdp=await page.context().newCDPSession(page)
        const boxes=await metrics()
        const touch=(type,ids)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:ids.map(key=>{
          const {x,y,w,h}=boxes[key];return {x:x+w/2,y:y+h/2,id:key==='right'?1:2}
        })})
        await touch('touchStart',['right'])
        await touch('touchStart',['right','brake'])
        await tick(4,85)
        assert.equal((await state()).drift,1)
        assert.deepEqual((await state()).keys.sort(),['brake','right'])
        await touch('touchEnd',[]);await tick(1)
        assert.deepEqual((await state()).keys,[])
        await page.setViewportSize({width:844,height:390})
        await page.waitForFunction(()=>rainlineState().render.width===844,null,{polling:50})
        await tick(2)
        await bounds();await shot('landscape')
      }else{
        await page.keyboard.down('ArrowRight');await page.keyboard.down('Space')
        await tick(4,100)
        assert.equal((await state()).drift,1)
        await page.keyboard.up('ArrowRight')
        await tick(16,112)
        const drift=await state()
        assert(drift.charge>=.76&&drift.charge<1)
        await shot('drift')
        await page.keyboard.up('Space');await tick(3,112)
        const boost=await state()
        assert.equal(boost.turbos,1);assert(boost.cars[0].boost>1.8)
        await shot('turbo')
      }
      await page.keyboard.press('Escape')
      const frozen=await state()
      assert.equal(frozen.mode,'pause');await tick(2);assert.equal((await state()).time,frozen.time)
      await click('resume');await tick(1)
      assert.equal((await state()).mode,'race')
      await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true});document.dispatchEvent(new Event('visibilitychange'))})
      assert.equal((await state()).mode,'pause')
      await click('sound');await page.reload();assert.equal((await state()).muted,true)
      if(phone){
        await page.setViewportSize({width:320,height:568})
        await page.waitForFunction(()=>rainlineState().render.width===320,null,{polling:50})
        await tick(1);await bounds();await shot('small')
        await click('start');await tick(1);await bounds()
      }
    }
  }
  assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}
