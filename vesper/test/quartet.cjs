// Four isolated storage partitions share only the live relay, fifth must not join.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
const live=process.env.LIVE==='1'
async function run(url){
 if(live){
  assert.ok(process.env.MIXED&&!process.env.MOON,'Use fresh profiles and the public campaign')
  console.log('live',url)
 }
 let browser,errors=[],packets=[],initial=[]
 const rites=Array.from({length:4},()=>new Map())
 const links=[[],[],[],[]]
 const scars=[[],[],[],[]]
 const vents=[[],[],[],[]]
 const rescues=[[],[],[],[]]
 const prism=process.env.PRISM
 const crowns=process.env.CROWNS
 const picks=crowns?[[4,5,3,6],[11,12,13,13]]:prism?[[4,5,3,6],[1,2,6,5]]:[[1,2,3,1],[3,1,1,3]]
 const procs=Array.from({length:4},()=>new Set())
 try{
  browser=await chromium.launch()
  const pages=await Promise.all([320,390,844,390,320].map(async(width,i)=>{
   const p=await browser.newPage({viewport:{width,height:width===844?390:640}})
   if(process.env.POCKET)await p.addInitScript(ram=>{
    Object.defineProperty(navigator,'deviceMemory',{value:ram})
   },[2,8,8,4,2][i])
   p.setDefaultTimeout(13000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('websocket',ws=>ws.on(i?'framereceived':'framesent',({payload})=>{
    let d=JSON.parse(payload).data
    if(d?.p){
     if(d.run?.site&&i<4){
      const {site,chime,answer}=d.run
      const item=rites[i].get(site)||{chime,frames:0,impacts:0}
      if(item.chime!==chime)errors.push('rite restarted')
      if(answer)item.answer=answer
      item.frames++
      if(d.t>=chime+62)item.impacts++
      rites[i].set(site,item)
     }
     if(i<4&&d.run?.unison?.hit){
      const {at,hit,mask,from,by}=d.run.unison
      if(links[i].at(-1)?.[2]!==hit)links[i].push([d.run.stage,at,hit,mask,from,by])
     }
     if(i<4&&d.run?.scar){
      const {at,broken}=d.run.scar
      if(scars[i].at(-1)?.[0]!==at||scars[i].at(-1)?.[1]!==broken)scars[i].push([at,broken])
     }
     if(i<4)for(const e of d.e)if(e.key==='rekindle')rescues[i].push([e.t,d.p.findIndex(p=>p[0]===e.id),d.aid])
     if(i<4&&d.e.some(e=>e.key==='quench'))vents[i].push([d.run.vent,d.run.valves])
     initial[i]??=d;packets[i]=d
     for(const e of d.e)if(['aegis','arc','mirror',...(crowns?['thorn','returning','chalice','mercy']:[])].includes(e.key))procs[i].add(e.key)
    }
   }))
   if(!process.env.MIXED)await require('./melee.cjs')(p)
   await p.goto(url)
   return p
  }))
  const [host,...guests]=pages
  if(process.env.MAUL)await Promise.all([host,pages[2]].map(p=>p.click('#maul')))
  if(process.env.MOON){
   await host.evaluate(()=>localStorage.setItem('vesper.honor.blade','1'))
   await host.reload()
   await host.click('#moon')
  }
  await host.click('#create')
  await host.waitForSelector('#number')
  const code=await host.innerText('#number')
  await host.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('1 / 4'))
  for(let [i,p] of guests.entries()){
   await p.click('#join')
   await p.fill('#code',code)
   await p.click('#enter')
   if(i<3)await host.waitForFunction(n=>document.querySelector('#waiting').textContent.includes(n+' / 4'),i+2)
   else await p.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('자리'))
  }
  console.log('lobby full, fifth rejected')
  const squad=pages.slice(0,4)
  const formation=process.env.MAUL?'1010':'0000'
  await Promise.all(squad.map(async(p,i)=>{
   await p.waitForFunction(order=>document.querySelector('#company').dataset.order===order,formation+':'+i)
   assert.equal(await p.getAttribute('#company [aria-current]','data-seat'),String(i+1))
   assert.equal(await p.isEnabled('#copy'),true)
  }))
  assert.equal(await pages[4].isEnabled('#copy'),false)
  console.log('lobby seats 1–4',formation)
  if(process.env.MOON)await Promise.all(squad.map(p=>p.waitForFunction(()=>document.querySelector('#waiting').textContent.includes('혈월'))))
  await host.click('#launch')
  await Promise.all(squad.map(async p=>{
   await p.waitForSelector('#exit:visible')
   await p.keyboard.down('j')
   await p.waitForFunction(()=>parseFloat(document.querySelector('#mana').style.width)>0)
  }))
  for(const d of initial)assert.ok(d.f.length&&d.p.length===4)
  console.log('first snapshots',initial.map(d=>[d.t,d.f.length]))
  if(process.env.POCKET){
   const sheets=await Promise.all(squad.map(p=>p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/pocket/')&&r.name.endsWith('.webp')).length)))
   assert.deepEqual(sheets,[8,0,0,8])
   console.log('pocket assets',sheets)
  }
  async function fight(){
   // Drive only the public keyboard from each peer's last received positions.
   const keys=squad.map(()=>new Set()),deadline=Date.now()+45000
   const acts=new Set()
   while(packets[0].f.length&&packets[0].p.some(a=>a[4])&&Date.now()<deadline){
    await Promise.all(squad.map(async(p,i)=>{
     let player=packets[i].p[i]
     if(!player[4])return
     if(!acts.has(7)&&player[6]===7&&process.argv[2]&&i===0)await p.screenshot({path:process.argv[2]+'/mixed-host.png'})
     acts.add(player[6])
     const dist=f=>Math.hypot(f[1]-player[1],f[2]-player[2])
     const weight=f=>dist(f)-(f[9]==='cantor'?5000:f[9]==='censer'?50000:0)
     const f=packets[i].f.slice().sort((a,b)=>weight(a)-weight(b))[0]
     if(!f)return
     const d=dist(f),next=new Set()
     if(d>1600){
      if(Math.abs(player[1]-f[1])>600)next.add(player[1]<f[1]?'d':'a')
      if(Math.abs(player[2]-f[2])>600)next.add(player[2]<f[2]?'s':'w')
     }
     for(let k of keys[i])if(!next.has(k))await p.keyboard.up(k)
     for(let k of next)if(!keys[i].has(k))await p.keyboard.down(k)
     keys[i]=next
     // Let the first bell strike the party together. Only the host rolls,
     // leaving the others to answer with a basic swing before detonation.
     if(process.env.SCAR&&f[9]==='azrael'&&f[13]<=6&&!scars[i].length){
      if(!i&&f[5]===1&&f[6]<=8&&!player[10])await p.keyboard.press('Space')
      return
     }
     const e=packets[i].run.eclipse
     if(e&&e.at>=packets[i].t&&e.at-packets[i].t<=11&&!player[10]&&e.marks.some(m=>Math.hypot(m.x-player[1]/1000,m.z-player[2]/1000)<2.1))await p.keyboard.press('Space')
     else if([2,4].includes(packets[i].run.stage)&&packets[i].f.some(a=>a[5]===1&&a[6]<=(process.env.UNISON&&i%2===0?8:15))&&!player[10])await p.keyboard.press('Space')
     if(player[9]===100)await p.keyboard.press('k')
     else if(!player[13]&&d>3200)await p.keyboard.press('l')
    }))
    await new Promise(r=>setTimeout(r,process.env.SCAR&&packets[0].run.stage===4&&!scars[0].length?14:80))
   }
   console.log('mixed actions',Array.from(acts),'foes',packets[0].f.length)
   assert.equal(packets[0].f.length,0)
   for(const [i,p] of squad.entries()){
    await p.keyboard.up('j')
    for(let k of keys[i])await p.keyboard.up(k)
   }
  }
  if(process.env.MIXED)await fight()
  await Promise.all(squad.map(p=>p.waitForSelector('#leave',{timeout:30000})))
  assert.deepEqual(errors,[]);assert.equal(packets.length,4)
  assert.equal(packets[0].p.length,4)
  if(!process.env.MIXED)assert.ok(packets[0].p.every(a=>a[9]>0))
  for(let d of packets){
   if(process.env.MAUL)assert.deepEqual(d.p.map(p=>p[14]),[1,0,1,0])
   assert.deepEqual(d.p,packets[0].p)
   assert.equal(d.f.length,0)
  }
  console.log('quartet clear',packets.map(d=>d.t),packets[0].p.map(a=>[a[4],a[9]]))
  if(process.env.MIXED){
   let count=packets[0].run.glass
   assert.equal(count,5)
   for(const [i,p] of squad.entries()){
    assert.equal(packets[i].run.glass,count)
    await p.keyboard.up('j')
    if(i!==3)await p.click('[data-gift="'+picks[0][i]+'"]')
   }
   await guests[2].waitForFunction(()=>document.querySelector('#vow').textContent.includes('초'))
   await host.waitForFunction(()=>document.querySelector('#vow').textContent.includes('3/4'))
   await guests[2].waitForFunction(()=>document.querySelectorAll('#council svg').length===3)
   assert.equal(await host.locator('#council svg').count(),2)
   if(process.argv[2])await guests[2].screenshot({path:process.argv[2]+'/roster.png'})
   await guests[2].click('[data-gift="'+picks[0][3]+'"]')
   await Promise.all(squad.map(p=>p.waitForSelector('#seals svg')))
   for(const d of packets){
    assert.deepEqual(d.g,picks[0].map(v=>[0,v]))
    assert.equal(d.run.stage,1)
    assert.equal(d.f.length,process.env.MOON?38:34)
   }
   console.log('relics',packets[0].g,'foundry',packets.map(d=>d.run.since))
   if(process.env.SLUICE){
    const runner=guests[2]
    await runner.keyboard.down('d')
    await runner.waitForFunction(()=>document.querySelector('#glass').textContent==='◆ 1',{timeout:4000})
    await runner.keyboard.up('d')
   }
   await Promise.all(squad.map(p=>p.keyboard.down('j')))
   await fight()
   await Promise.all(squad.map(p=>p.waitForSelector('#leave')))
   for(let d of packets){
    if(process.env.MAUL)assert.deepEqual(d.p.map(p=>p[14]),[1,0,1,0])
    assert.deepEqual(d.p,packets[0].p)
    assert.equal(d.run.glass,6+[1,2,4].filter(bit=>d.run.valves&bit).length)
    assert.deepEqual(d.run,packets[0].run)
    assert.equal(d.f.length,0)
   }
   assert.deepEqual(errors,[])
   if(process.env.SLUICE){
    assert.equal(vents[0][0][1],2)
    for(const logs of vents)assert.deepEqual(logs,vents[0])
    console.log('valves',vents[0])
   }
   const ward=(packets[0].run.glass-6)*6
   console.log('foundry cleared',packets[0].run.valves,packets.map(d=>d.t),packets[0].p.map(a=>a[4]))
   for(const [i,p] of squad.entries()){
    assert.equal(await p.locator('[data-gift]').count(),6)
    assert.equal(await p.locator('.crown').getAttribute('aria-keyshortcuts'),String(picks[0][i]))
    if(process.argv[2])await p.screenshot({path:process.argv[2]+'/crown'+i+'.png'})
    await p.click('[data-gift="'+picks[1][i]+'"]')
   }
   await Promise.all(squad.map(p=>p.waitForFunction(()=>document.querySelectorAll('#seals svg').length===2)))
   for(const d of packets){
    if(ward)assert.deepEqual(d.ward,[ward,ward,ward,ward])
    assert.equal(d.run.stage,2)
    assert.deepEqual(d.f.map(a=>a[9]),['verena','censer','censer'])
    assert.deepEqual(d.g,picks[0].map((v,i)=>[0,v,picks[1][i]]))
   }
   console.log('Verena',packets.map(d=>d.t),packets[0].f.map(a=>a[4]))
   await Promise.all(squad.map(p=>p.keyboard.down('j')))
   await fight()
   console.log('altar clear',packets[0].t,packets[0].p.map(a=>a[4]))
   async function walk(x,z,arrived){
    const keys=squad.map(()=>new Set()),until=Date.now()+10000
    while(!arrived(packets[0])&&Date.now()<until){
     await Promise.all(squad.map(async(p,i)=>{
      const a=packets[i].p[i],next=new Set()
      if(Math.abs(a[1]-x)>450)next.add(a[1]<x?'d':'a')
      if(Math.abs(a[2]-z)>450)next.add(a[2]<z?'s':'w')
      for(let k of keys[i])if(!next.has(k))await p.keyboard.up(k)
      for(let k of next)if(!keys[i].has(k))await p.keyboard.down(k)
      keys[i]=next
     }))
     await new Promise(r=>setTimeout(r,64))
    }
    assert.ok(arrived(packets[0]))
    for(const [i,p] of squad.entries())for(const k of keys[i])await p.keyboard.up(k)
   }
   await walk(0,-7000,d=>d.run.stage===3)
   await Promise.all(squad.map(p=>p.waitForFunction(()=>document.querySelector('#label').textContent.includes('묘지'))))
   for(const [x,z,index,lights] of [[8000,4000,2,2],[0,-8000,3,6],[-8000,4000,1,7]]){
    await walk(x,z,d=>!!d.f.length)
    assert.equal(packets[0].run.site,index)
    await Promise.all(squad.map(p=>p.keyboard.down('j')))
    await fight()
    assert.equal(packets[0].run.lights,lights)
    for(const m of rites){
     const sample=m.get(index)
     assert.ok(Number.isSafeInteger(sample?.chime)&&sample.impacts)
     assert.equal(sample.chime,rites[0].get(index).chime)
     assert.equal(sample.answer,rites[0].get(index).answer)
    }
    console.log('knell',index,rites[0].get(index))
    console.log('vigil',index,packets[0].t,packets[0].p.map(a=>a[4]))
   }
   await walk(0,0,d=>d.run.stage===4)
   await Promise.all(squad.map(p=>p.waitForFunction(()=>document.querySelector('#label').textContent.includes('심부'))))
   console.log('tower',packets.map(d=>d.t),packets[0].f.map(f=>f[4]))
   await Promise.all(squad.map(p=>p.keyboard.down('j')))
   await fight()
   await Promise.all(squad.map(p=>p.waitForSelector('#leave:visible')))
   for(const d of packets){
    if(process.env.MAUL)assert.deepEqual(d.p.map(p=>p[14]),[1,0,1,0])
    assert.deepEqual(d.p,packets[0].p)
    assert.equal(d.run.stage,4)
    assert.equal(d.f.length,0)
   }
   assert.deepEqual(errors,[])
   if(process.env.MOON){
    for(const [i,p] of squad.entries()){
     assert.equal(packets[i].moon,1)
     assert.equal(await p.getAttribute('#dawn','class'),'crimson')
     assert.equal(await p.evaluate(k=>localStorage.getItem('vesper.honor.'+k),packets[i].p[i][14]?'maul':'blade'),'2')
    }
   }
   console.log('prism',procs)
   if(crowns)for(const set of procs)for(const name of ['thorn','returning','chalice','mercy'])assert.ok(set.has(name),name)
   if(prism&&!crowns)for(const set of procs)assert.deepEqual(set,new Set(['arc','aegis','mirror']))
   console.log('unison',JSON.stringify(links[0]))
   for(const l of links)assert.deepEqual(l,links[0])
   if(process.env.UNISON)assert.ok(links[0].some(a=>a[4]!==a[5]))
   if(process.env.SCAR){
    console.log('scar',scars[0])
    assert.ok(scars[0].length)
    for(const rows of scars)assert.deepEqual(rows,scars[0])
    assert.ok(scars[0].some(([at,broken])=>broken&&broken<=at))
   }
   console.log('rescues',JSON.stringify(rescues[0]))
   for(const log of rescues)assert.deepEqual(log,rescues[0])
   for(const [i,p] of squad.entries()){
    const arms=await p.locator('#dawn .pilgrim').evaluateAll(nodes=>nodes.map(n=>n.dataset.arm))
    assert.deepEqual(arms,packets[i].p.map(a=>a[14]?'maul':'blade'))
   }
   if(process.argv[2]){
    await host.locator('#dawn').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
    await Promise.all(squad.map((p,i)=>p.screenshot({path:process.argv[2]+'/rise'+i+'.png'})))
   }
   console.log('tower cleared',packets.map(d=>d.t),packets[0].p.map(a=>a[4]))
   if(process.env.REMATCH){
    await host.click('#again')
    await Promise.all(squad.map(p=>p.waitForFunction(()=>document.querySelector('#label').textContent.includes('회랑')&&document.querySelector('#over').hidden)))
    for(const d of packets){
     assert.equal(d.r,2)
     assert.equal(d.run.stage,0)
     assert.equal(d.p.length,4)
     assert.ok(d.f.length)
     assert.deepEqual(d.g,[[0],[0],[0],[0]])
    }
    console.log('rematch',packets.map(d=>[d.r,d.t]))
   }
  }
 }catch(e){console.error(e.stack,errors.slice(0,2),packets[0]?.p.map(a=>a.slice(1,6)),packets[0]?.f.slice(0,3));process.exitCode=1}
 finally{if(browser)await browser.close();if(!live)server.close()}
}
if(live)run('https://game.cocy.io/vesper/')
else server.listen(0,'127.0.0.1',()=>run('http://127.0.0.1:'+server.address().port+'/vesper/'))
