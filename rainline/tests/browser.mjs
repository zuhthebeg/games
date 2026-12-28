import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder=new URL('../qa/pass10/',import.meta.url)
await mkdir(folder,{recursive:true})
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  if(!/^\/(rainline\/(?:tests\/drive.js|[a-z0-9.]*)|beasthunt\/vendor\/three\.(module|core)\.min\.js)$/.test(path)){res.writeHead(404);res.end();return}
  const file=path==='/rainline/'?'/rainline/index.html':path
  try{
    const body=await readFile(new URL('../..'+file,import.meta.url))
    res.writeHead(200,{'Content-Type':file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'})
    // Let the browser run the complete race without drawing 2,200 software GPU frames.
    if(file==='/rainline/render.js'&&(opt==='race'||pulse||opt==='thumb')){
      // Keep the chase camera moving between captures.
      res.end(body.toString().replace('showPulses(race,cam)','if(window.skipDraw)return;showPulses(race,cam)'))
    }else res.end(body)
  }catch{res.writeHead(404);res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const origin='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--disable-background-networking']})
const errors=[]
const opt=process.argv[2]||'desktop'
const pulse=opt==='pulse'||opt==='pulse-touch'
const phone=opt==='touch'||opt==='pulse-touch'||opt==='thumb'
try{
  const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone,isMobile:phone})
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){console.log(m.text().slice(0,2800));if(m.type()==='error')errors.push(m.text())}})
  page.on('pageerror',e=>{errors.push(e);console.error(e)})
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort())
  // A deterministic RAF clock only in the Playwright context. The game has no test switches.
  if(opt!=='live')await page.addInitScript(()=>{
    const create=AudioContext.prototype.createOscillator
    window.Audio=class extends Audio{
      constructor(){super();window.music=this}
    }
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
  const metrics=()=>page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('button, #time, #dial, #rankBox, #map, #flash, h1, .how')].map(el=>{
    const {x,y,width:w,height:h}=el.getBoundingClientRect()
    return [el.id||el.dataset.key||el.tagName,{x,y,w,h}]
  }).filter(([,b])=>b.w)))
  async function bounds(){
    const {width,height}=page.viewportSize(),boxes=await metrics()
    console.log(JSON.stringify(boxes,(_,n)=>typeof n==='number'?Math.round(n):n))
    for(const [key,{x,y,w,h}] of Object.entries(boxes)){
      assert(x>=-1&&y>=-1&&x+w<=width+1&&y+h<=height+1,key+' exceeds viewport')
    }
    if(boxes.start)assert(boxes.start.y+boxes.start.h<=boxes.DIV.y,'start covers instructions')
    const touch=['left','right','gas','brake','dial','item','shield','flash','map','time','rankBox'].filter(k=>boxes[k])
    for(let i=1;i<touch.length;i++)for(const k of touch.slice(0,i)){
      const a=boxes[touch[i]],b=boxes[k]
      assert(a.x+a.w<=b.x||a.x>=b.x+b.w||a.y+a.h<=b.y||a.y>=b.y+b.h,k+' overlaps '+touch[i])
    }
  }
  await bounds()
  assert.equal((await state()).render.low,phone||opt==='low')
  if(pulse||opt==='race')await page.evaluate(async()=>{
    window.skipDraw=true
    const {driver}=await import('./tests/drive.js')
    window.driveUntil=(distance,seconds=Infinity,inside=true)=>{
      for(let i=0;i<3500;i++){
        const s=rainlineState(),me=s.cars[0]
        if(me.s>=distance||s.time>=seconds-.001||s.mode==='finish')return
        const {steer}=driver({...s,me},inside)
        // Pause and retry clear held keys, so compare against the game's input state.
        for(const [code,key,pressed] of [['ArrowRight','right',steer>0],['ArrowLeft','left',steer<0],['ArrowUp','gas',true]]){
          if(pressed!==s.keys.includes(key))window.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code}))
        }
        window.skipDraw=me.s<distance-3
        tick(1,50)
      }
      throw Error('race timeout')
    }
  })
  // Use the production sound module, including its cache key.
  if(pulse||opt==='audio')await page.evaluate(async()=>{
    const url=performance.getEntriesByType('resource').find(r=>r.name.includes('/sound.js')).name
    window.AudioRig=(await import(url)).AudioRig
  })
  if(opt==='thumb'){
    // Real contacts only, one at a time. Never inject steering or item keys.
    const cdp=await page.context().newCDPSession(page)
    const tap=async key=>{
      const {x,y,w,h}=(await metrics())[key]
      await page.touchscreen.tap(x+w/2,y+h/2)
    }
    const snap=async label=>{
      await page.evaluate(()=>{window.skipDraw=false;tick(1,0);window.skipDraw=true})
      await bounds();await shot(label)
    }
    for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[768,1024]]){
      await page.setViewportSize({width,height})
      await page.reload()
      await page.evaluate(()=>{window.skipDraw=true})
      assert.match(await page.locator('.how').innerText(),/위로 밀어/)
      await bounds()
      await tap('start')
      const {left,right}=await metrics()
      const drag=(type,x,dy=0)=>cdp.send('Input.dispatchTouchEvent',{type,
        touchPoints:x?[{id:1,x,y:left.y+left.h/2+dy}]:[]})
      const a=left.x+left.w/2,b=right.x+right.w/2
      await drag('touchStart',a)
      await drag('touchMove',b)
      await page.waitForFunction(()=>rainlineState().keys.includes('right'),null,{polling:20,timeout:2000})
      assert.deepEqual((await state()).keys,['right'])
      await drag('touchCancel')
      assert.deepEqual((await state()).keys,[])
      await tap('gas');await tap('gas')
      assert.deepEqual((await state()).keys,['gas'])
      await tick(12,250)
      await tick(34,100)
      assert.equal((await state()).cars[0].item,'boost')
      await drag('touchStart',b);await tick(1,50)
      await drag('touchMove',b,-45)
      await page.waitForFunction(()=>rainlineState().keys.includes('brake'),null,{polling:20,timeout:2000})
      await tick(3,50)
      assert.equal((await state()).drift,1)
      await drag('touchMove',(a+b)/2,-45)
      await page.waitForFunction(()=>!rainlineState().keys.includes('right'),null,{polling:20,timeout:2000})
      assert.deepEqual((await state()).keys,['gas','brake'])
      await page.evaluate(()=>{for(let n=0;n<50&&rainlineState().charge<.79;n++)tick(1,50)})
      assert.match(await page.locator('#flash').innerText(),/지금 놓기/)
      await snap(width+'-release')
      await drag('touchEnd');await tick(1,50)
      assert.equal(await page.locator('#action').innerText(),'연계 준비')
      await page.evaluate(()=>{for(let n=0;n<60&&!rainlineState().canLink;n++)tick(1,50)})
      await snap(width+'-link')
      assert(await page.locator('#item.link').isVisible())
      await tap('item');await tick(1,50)
      const linked=await state()
      console.log('one thumb',width,linked.time,linked.cars[0].boost,linked.itemUses,linked.hits)
      assert(linked.cars[0].boost>1.8&&linked.itemUses===1&&!linked.hits)
      await tap('gas')
      assert.deepEqual((await state()).keys,[])
      await tap('gas');await tap('gas')
      await tap('pause')
      assert.deepEqual((await state()).keys,[])
      assert.match(await page.locator('#guide').innerText(),/실드/)
      await tap('retry')
      assert.equal((await state()).itemUses,0)
      assert.equal(await page.locator('#flash').textContent(),'')
      assert.equal(await page.locator('#count').textContent(),'3')
    }
  }else if(opt==='audio'){
    // Render real PCM without a speaker or the music element in the signal path.
    const mix=await page.evaluate(async()=>{
      const result={}
      for(const mode of ['cruise','gas','turbo','pass','overlap','mute']){
        const ctx=new OfflineAudioContext(2,48000,48000)
        window.AudioContext=function(){return ctx}
        const rig=new AudioRig(mode==='mute')
        rig.start()
        const c=rainlineState().cars[0]
        c.v=25.6
        if(mode==='turbo'||mode==='overlap')c.boost=1
        rig.update(c,1,mode!=='cruise')
        const pause=ctx.suspend(.5),render=ctx.startRendering()
        await pause
        const hz=rig.eng.src.frequency.value
        if(mode==='pass')rig.cue('whoosh',-.82)
        if(mode==='overlap'||mode==='mute')
          for(const event of ['turbo','bump','hit','incoming','shock','lock','block','strike'])rig.cue(event)
        await ctx.resume()
        const buffer=await render
        const [l,r]=[0,1].map(i=>buffer.getChannelData(i).subarray(24000))
        const peak=a=>Math.max(...a.map(Math.abs))
        result[mode]={hz,peak:Math.max(peak(l),peak(r)),stereo:peak(l.map((x,i)=>x-r[i]))}
      }
      return result
    })
    console.log('Web Audio',mix)
    assert(mix.cruise.hz+12<mix.gas.hz&&mix.gas.hz+20<mix.turbo.hz)
    assert(mix.pass.stereo>.05&&mix.gas.stereo===0)
    assert(mix.overlap.peak>.25&&mix.overlap.peak<.55)
    assert.equal(mix.mute.peak,0)
  }else if(pulse){
    await page.evaluate(()=>{
      const cue=AudioRig.prototype.cue
      window.cues=[]
      AudioRig.prototype.cue=function(name,...args){
        cues.push({name,pan:args[0],time:rainlineState().time})
        return cue.call(this,name,...args)
      }
    })
    const drive=seconds=>page.evaluate(t=>window.driveUntil(Infinity,t),seconds)
    async function checkpoint(seconds,label){
      await drive(seconds)
      await page.evaluate(()=>{window.skipDraw=false;tick(1,0);window.skipDraw=true})
      await shot(label)
    }
    async function use(action='item'){
      if(phone){
        const {x,y,w,h}=(await metrics())[action]
        await page.touchscreen.tap(x+w/2,y+h/2)
      }else await page.keyboard.press(action==='shield'?'e':'Shift')
    }
    await click('start')
    await tick(12,250)
    const grid=(await state()).render
    assert.equal(grid.rush,0)
    await checkpoint(2.25,'pass')
    const close=(await state()).render
    assert(close.eyeHeight<grid.eyeHeight&&close.fov>grid.fov+4)
    assert(close.rush>0&&close.rush<.6)
    await drive(2.7)
    await use()
    await checkpoint(3.1,'turbo')
    const turbo=await state()
    assert(turbo.render.fov>close.fov+4&&turbo.render.rush>.85)
    await checkpoint(3.25,'contact')
    assert((await state()).cars[0].contact<0)
    await checkpoint(6.2,'gate')
    await checkpoint(7,'held')
    assert.equal((await state()).cars[0].item,'pulse')
    await checkpoint(8.3,'warning')
    const armed=await state()
    assert(armed.target&&armed.pulses.some(p=>p.target===0))
    assert(armed.render.eyeHeight>close.eyeHeight&&armed.render.rush<turbo.render.rush)
    assert.match(await page.locator('#flash').textContent(),/펄스 접근/)
    const opening=await page.evaluate(()=>cues.slice())
    const passes=opening.filter(c=>c.name==='whoosh')
    assert(passes[0].pan<0&&passes[1].pan>0)
    assert(opening.some(c=>c.name==='bump'&&c.pan<0))
    assert.deepEqual(opening.map(c=>c.name).filter(n=>['boost','pulse','incoming','lock','counter'].includes(n)),
      ['boost','pulse','incoming','lock','counter'])
    const incoming=armed.pulses.find(p=>!p.target)
    const remaining=armed.time+incoming.left-opening.find(c=>c.name==='counter').time
    assert(remaining<=.62&&remaining>.56,'shield prompt should sound on the first actionable frame')
    await bounds()
    if(phone){
      const original=page.viewportSize()
      await page.setViewportSize({width:320,height:568})
      await bounds()
      await page.setViewportSize(original)
    }
    await use()
    await checkpoint(8.65,'flight')
    const flight=await state()
    assert.equal(flight.itemUses,2)
    assert(flight.pulses.some(p=>p.from===0&&p.target===armed.target))
    await checkpoint(8.85,'shock')
    const exposed=(await state()).cars[0]
    assert(exposed.shock>0)
    await checkpoint(9.35,'strike')
    assert((await state()).cars[armed.target].shock>0)
    assert.match(await page.locator('#flash').textContent(),/명중/)
    await drive(11)
    assert((await state()).rank<armed.rank)
    await click('pause');await click('retry')
    assert.deepEqual((await state()).pulses,[])
    assert.equal((await state()).cars[0].immune,0)
    // Replay the same attack. Convert the pulse instead of firing it.
    await page.emulateMedia({reducedMotion:'reduce'})
    await tick(12,250)
    const steady=(await state()).render
    assert.equal(steady.rush,0)
    await drive(2.7)
    await use()
    await checkpoint(3.1,'reduced')
    const reduced=await state()
    assert.deepEqual(reduced.cars,turbo.cars)
    assert.equal(reduced.render.fov,steady.fov)
    assert.equal(reduced.render.eyeHeight,steady.eyeHeight)
    assert.equal(reduced.render.rush,0)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await drive(8)
    assert.match(await page.locator('#flash').textContent(),/실드 준비/)
    await drive(8.3)
    assert.deepEqual((await state()).pulses,armed.pulses)
    assert.match(await page.locator('#flash').textContent(),/지금 실드/)
    await use('shield')
    await checkpoint(8.5,'shield')
    const guarded=await state()
    assert.equal(guarded.itemUses,2)
    assert.equal(guarded.cars[0].item,null)
    assert(guarded.cars[0].shield>0)
    // Other karts may be trading shots at the same time.
    assert.deepEqual(guarded.pulses.filter(p=>p.target===0).map(p=>p.from),[incoming.from])
    assert(!guarded.pulses.some(p=>p.from===0))
    assert(await page.locator('#shield').isHidden())
    await click('pause');await tick(3)
    assert.equal((await state()).cars[0].shield,guarded.cars[0].shield)
    await click('resume')
    await checkpoint(8.85,'block')
    const blocked=(await state()).cars[0]
    assert(!blocked.shock&&blocked.block>0&&blocked.boost>0&&blocked.v>exposed.v+9)
    assert.match(await page.locator('#flash').textContent(),/방어/)
    await click('pause');await click('retry')
    const signals=await page.evaluate(()=>cues.map(c=>c.name))
    assert.deepEqual(signals.filter(n=>['fire','shock','strike','counter','shield','block'].includes(n)),
      ['counter','fire','shock','strike','counter','shield','block'])
    const reset=await state()
    assert(!reset.cars[0].block&&!reset.cars[0].shield&&!reset.itemUses)
    // Carry the first boost through the outside gate, then chain it on the prompt.
    await tick(12,250)
    await page.evaluate(()=>window.driveUntil(400,Infinity,false))
    assert.deepEqual((await state()).routes,['outside'])
    assert(!(await state()).canLink)
    await page.evaluate(()=>{
      for(let i=0;i<32&&!rainlineState().canLink;i++)window.driveUntil(Infinity,rainlineState().time+.05,false)
      window.skipDraw=false;tick(1,0)
    })
    assert((await state()).canLink)
    assert.match(await page.locator('#flash').textContent(),/연계 부스트/)
    await shot('link')
    await use()
    await tick(1,50)
    const linked=await state()
    assert(linked.cars[0].boost>1.8&&!linked.canLink)
    assert.equal(linked.itemUses,1)
    assert.equal(linked.cars[0].item,null)
    if(phone){
      await click('pause');await click('retry')
      await tick(12,250);await drive(2.7);await use();await drive(8.3)
      assert(await page.locator('#shield.ready').isVisible())
      for(const [width,height] of [[568,320],[844,390],[768,1024],[320,568]]){
        await page.setViewportSize({width,height})
        await bounds()
      }
      await click('pause');await click('retry')
      assert(await page.locator('#shield').isHidden()&&await page.locator('#item').isHidden())
      assert.equal(await page.locator('#flash').textContent(),'')
      assert.deepEqual((await state()).pulses,[])
    }
  }else if(opt==='live'){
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
    if(opt!=='race')await shot('title')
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
      let firstSplit
      for(const distance of [85,145,356,383,558,759,825,1065,1258,3077]){
        await page.evaluate(d=>window.driveUntil(d),distance)
        await page.evaluate(()=>{window.skipDraw=false;tick(1,1)})
        if(distance===383)firstSplit=(await state()).cars.slice(1).map(c=>c.split)
        await shot('s'+distance)
      }
      const final=await state()
      console.log('race result',final.time,final.lapTimes,final.routes,final.rank,final.hits)
      assert.equal(final.mode,'finish');assert.equal(final.lapTimes.length,2)
      assert.equal(final.time,final.best)
      await bounds();await click('retry')
      assert.equal((await state()).mode,'ready');assert.equal((await state()).hits,0)
      // Replay the same launch and steering policy. The new rivals' decisions
      // must change on the road, not just in the snapshot's seed.
      assert.equal(final.seed,0)
      assert.equal((await state()).seed,1)
      await page.evaluate(()=>{
        window.skipDraw=true
        tick(1,200);tick(12,250);tick(8,140)
        window.driveUntil(383)
      })
      const nextSplit=(await state()).cars.slice(1).map(c=>c.split)
      assert.notDeepEqual(nextSplit,firstSplit)
      await page.evaluate(()=>window.driveUntil(3077))
      const rematch=await state()
      console.log('rematch',firstSplit,nextSplit,rematch.time,rematch.rank,rematch.hits)
      assert.equal(rematch.mode,'finish')
      assert.equal(rematch.best,Math.min(final.time,rematch.time))
      await page.keyboard.press('Enter')
      assert.equal((await state()).seed,2)
      await click('pause');await click('retry')
      assert.equal((await state()).seed,2)
      // Same throttle on retry, but no steering. Compare real runs and retain the better record.
      await page.evaluate(()=>{window.skipDraw=true})
      await page.keyboard.down('ArrowUp')
      await tick(13,250)
      await tick(1200,150)
      await page.keyboard.up('ArrowUp')
      const straight=await state()
      console.log('unsteered retry',straight.time,straight.lapTimes,straight.rank,straight.hits)
      assert.equal(straight.mode,'finish')
      assert(straight.rank>final.rank&&straight.hits>final.hits&&straight.time>final.time+5)
      assert.equal(straight.best,rematch.best)
      await page.reload();assert.equal((await state()).best,rematch.best)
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
      await page.waitForFunction(()=>music.paused&&oscillators[0].context.state==='suspended',null,{polling:50})
      await click('resume');await tick(1)
      assert.equal((await state()).mode,'race')
      await page.waitForFunction(()=>!music.paused&&oscillators[0].context.state==='running',null,{polling:50})
      await click('sound')
      assert(await page.evaluate(()=>music.paused&&rainlineState().muted))
      await click('sound')
      assert(await page.evaluate(()=>!music.paused&&!rainlineState().muted))
      // Start clean so drift and near-pass turbo cannot account for the speed gain.
      await click('pause');await click('retry')
      await tick(13,250)
      if(!phone)await page.keyboard.down('Shift')
      await tick(24,140)
      const held=await state()
      assert.equal(held.cars[0].item,'boost')
      assert.equal(held.itemUses,0)
      assert.equal(held.cars[0].boost,0)
      await bounds()
      if(!phone)await page.keyboard.up('Shift')
      await click('pause');await page.keyboard.press('Shift')
      await click('resume');await tick(1)
      assert.equal((await state()).cars[0].item,'boost')
      if(phone){
        await page.setViewportSize({width:320,height:568})
        await page.waitForFunction(()=>{
          const {width,height,scale}=rainlineState().render
          return width===Math.round(320*scale)&&height===Math.round(568*scale)
        },null,{polling:50})
        await bounds()
      }
      await shot('item')
      if(phone){
        const {x,y,w,h}=(await metrics()).item
        await page.touchscreen.tap(x+w/2,y+h/2)
      }else await page.keyboard.press('Shift')
      await tick(4,140)
      const spent=await state()
      assert.equal(spent.itemUses,1)
      assert.equal(spent.cars[0].item,null)
      assert(spent.cars[0].boost>.5&&spent.cars[0].v>held.cars[0].v+14)
      assert(await page.locator('#item').isHidden())
      await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})
      assert.equal((await state()).mode,'pause')
      await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})
      await click('retry')
      assert.equal((await state()).itemUses,0)
      assert.equal((await state()).cars[0].item,null)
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
