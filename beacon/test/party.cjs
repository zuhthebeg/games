const assert=require('node:assert/strict'),local=require('./local.cjs')
const {setup,click,info,check,errors}=require('./browser.cjs')
local(async(browser,url)=>{
 const sockets=new Map(),ids=[],rooms=new Set()
 let opens=0,peak=0,packets=0
 const send=(ws,o)=>ws.send(JSON.stringify(o))
 const roster=()=>{for(const ws of sockets.values())send(ws,{type:'roster',hostUser:ids[0],players:[...sockets.keys()].map(user=>({user}))})}
 const relay=async p=>{
  await p.routeWebSocket('**/*',ws=>{
   const u=new URL(ws.url()),id=u.searchParams.get('u')
   assert.match(u.pathname,/^\/room\/LB-[A-F0-9]{6}$/)
   assert.equal(u.searchParams.get('g'),'beacon')
   rooms.add(u.pathname);opens++
   if(!ids.includes(id))ids.push(id)
   sockets.set(id,ws)
   ws.onMessage(data=>{
    const d=JSON.parse(data)
    if(d.type!=='rt')return
    if(d.data.b){packets++;peak=Math.max(peak,data.length)}
    for(const [from,other] of sockets)if(from!==id)send(other,{type:'rt',from:id,data:d.data})
   })
   ws.onClose(()=>{sockets.delete(id);roster()})
   roster()
  })
 }
 const wait=(p,fn)=>p.waitForFunction(fn,null,{polling:55,timeout:9500})
 const h=await setup(browser,url,false,'',relay)
 await click(h,'friends');await click(h,'action')
 await wait(h,()=>beaconState().connected)
 const code=(await info(h)).room
 const g=await setup(browser,url,true,'#join='+code,relay)
 await wait(g,()=>document.querySelector('#action:enabled')&&beaconState().me===1)
 await check(h);await check(g)
 if(process.argv.includes('--four')){
  const c=await setup(browser,url,false,'',relay)
  await click(c,'friends');await c.fill('#pin',code.toLowerCase());await click(c,'join')
  await wait(c,()=>beaconState().me===2)
  const d=await setup(browser,url,true,'#join='+code,relay)
  await wait(d,()=>beaconState().me===3)
  const fifth=await setup(browser,url,false,'#join='+code,relay)
  await wait(fifth,()=>document.querySelector('#note')?.textContent.includes('가득'))
  await fifth.close()
  await check(h)
  for(const peer of [g,c,d])await click(peer,'action')
  await wait(h,()=>!document.querySelector('#action').disabled)
  await click(c,'action')
  await wait(h,()=>document.querySelector('#action').disabled)
  await click(c,'action')
  await wait(h,()=>!document.querySelector('#action').disabled)
  await click(h,'action')
  for(const peer of [g,c,d])await wait(peer,()=>beaconState().screen==='count')
  await h.evaluate(()=>tick(16,220))
  await check(h)
  await h.evaluate(()=>tick(1420,240))
  for(const peer of [g,c,d])await wait(peer,()=>beaconState().screen==='result')
  const end=await Promise.all([h,g,c,d].map(info))
  assert(end.every(v=>v.game.players.length===4&&v.game.over===-1&&v.game.score===end[0].game.score))
  await check(g);await check(h)
  assert.deepEqual(errors,[])
  console.log('four slots, manual entry, fifth rejected, unready and shared results PASS')
  return
 }
 const ready=async()=>{
  await click(g,'action',true)
  await wait(h,()=>!document.querySelector('#action').disabled)
  await click(h,'action')
  await wait(g,()=>beaconState().screen==='count')
 }
 await ready()
 const ticks=(p,n,ms=200)=>p.evaluate(([n,ms])=>tick(n,ms),[n,ms])
 await ticks(h,18);await h.waitForTimeout(160);await ticks(h,1)
 await wait(g,()=>beaconState().game?.time>=0)
 await ticks(g,1);await g.keyboard.down('KeyD');await g.keyboard.press('Space')
 await ticks(g,1,65)
 const predicted=(await info(g)).game.players[1].x
 await g.waitForTimeout(160);await ticks(h,2)
 const approved=(await info(h)).game.players[1].x
 console.log('local/owner x',predicted,approved)
 assert(predicted>1.25&&approved>3)
 await g.keyboard.up('KeyD')
 await sockets.get(ids[1]).close({code:1001})
 await wait(g,()=>!beaconState().connected)
 await wait(g,()=>beaconState().connected)
 assert.equal(ids.length,2);assert.equal(opens,3);assert.equal((await info(g)).me,1)
 await ticks(g,1)
 console.log('reconnected')
 await h.waitForTimeout(100)
 await ticks(h,1500)
 await wait(g,()=>beaconState().screen==='result')
 await check(g);await check(h)
 const a=await info(h),b=await info(g)
 assert.equal(a.game.over,-1);assert.equal(b.game.over,-1);assert.equal(a.game.score,b.game.score)
 assert.equal(a.game.players[1].kills,b.game.players[1].kills)
 console.log('shared defeat',a.game.time,a.game.score)
 await ready()
 await ticks(h,19);await h.waitForTimeout(120);await ticks(h,1)
 await wait(g,()=>beaconState().round===2&&beaconState().game?.time>=0)
 await ticks(g,1)
 assert.equal((await info(g)).screen,'play')
 assert.equal(rooms.size,1);assert.equal((await info(h)).room,code)
 // Advance both clients through the rematch. Speed only the test clocks.
 for(const p of [h,g])await p.evaluate(async()=>{
  const {drive}=await import('./test/pilot.mjs')
  let virtual=performance.now()
  Object.defineProperty(performance,'now',{value:()=>virtual})
  window.turn=()=>{
   virtual+=160
   const state=beaconState()
   if(state.screen!=='result'){drive(state);tick(1,160)}
   return [state.screen,state.game.stage]
  }
 })
 const stages=[new Set(),new Set()]
 for(let i=0;i<3900;i++){
  const [a,b]=await Promise.all([h.evaluate(()=>turn()),g.evaluate(()=>turn())])
  stages[0].add(a[1]);stages[1].add(b[1])
  if(a[0]==='result')break
 }
 await wait(g,()=>beaconState().screen==='result')
 const win=await info(h),mirror=await info(g)
 console.log('shared ending',stages,win.game.over,win.game.time,win.game.score)
 assert.equal(win.game.over,1);assert.equal(mirror.game.over,1)
 assert.equal(win.game.score,mirror.game.score);assert.equal(stages[1].size,5)
 assert(win.game.players[1].kills>10)
 await click(h,'back')
 await wait(g,()=>beaconState().screen==='friends')
 assert.deepEqual(errors,[])
 console.log('rematch and host leave PASS',packets,peak)
}).catch(e=>{console.error(e);process.exitCode=1})
