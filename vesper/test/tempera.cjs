// A synthetic host clock isolates hit-stop from transport jitter. Four
// keepers in separate lanes. All damage and rendering use the live loop.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),server=require('./serve.cjs')
const dir=process.argv[2]
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch(),errors=[]
 try{
  for(const [width,height,maul,quiet] of [[390,844,false,false],[844,390,true,false],[320,568,false,true]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:quiet?'reduce':'no-preference'})
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>{window.requestAnimationFrame=f=>{window.fn=f}})
   const base=process.env.BASE
   // Historical comparison: swap only the host logic. Today's assets
   // remain installed, so screenshots of the historical art are separate.
   const old=file=>require('node:child_process').execFileSync('git',['show',base+':vesper/js/'+file],{encoding:'utf8'})
   if(base)for(const file of ['burst.mjs','echo.mjs','battle.mjs','foley.mjs','party.mjs']){
    await p.route('**/js/'+file,r=>r.fulfill({contentType:'text/javascript',body:old(file)}))
   }
   await p.route('**/js/game.mjs',async r=>{
    const src=base?old('game.mjs'):await (await r.fetch()).text()
    await r.fulfill({contentType:'text/javascript',body:src+`
import {spawn} from './battle.mjs'
window.lanes=async(maul,quiet)=>{
 hammer=await loadWarden('maul')
 const ids=['a','b','c','d']
 party={host:true,connected:true,live:new Set(ids),mauls:new Set(maul?['a','c']:['b','d']),
  ctrl:{take:(id,t,n)=>({attack:n>=(id.charCodeAt(0)-97)*7})},transmit(){}}
 reset(ids)
 battle.foes=[]
 for(const [i,p] of battle.players.entries()){
  p.x=[0,8,-8,0][i];p.z=i===3?8:0
  const f=spawn(battle,p.x,p.z+1.56,i||quiet?'anvil':'thrall')
  if(!i)f.hp=9999
 }
 if(!quiet)held.add('KeyJ')
 last=1000
 let observed=-1
 const report={hits:0,stall:0,shake:0,holds:0}
 window.sample=frame=>{
  fn(1000+frame*1000/60)
  report.stall+=+(fx.stop>0)
  report.shake+=+(fx.shake>0)
  report.holds+=+(fx.hold?.time>0)
  const key=battle.events.find(e=>e.by==='a'&&e.key==='cut')?.action
  if(key&&observed!==battle.tick)report.hits++
  observed=battle.tick
  return {...report,tick:battle.tick,key}
 }
}`})
   })
   await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
   await p.waitForSelector('#solo')
   await p.evaluate(args=>lanes(...args),[maul,quiet])
   const seen=new Set()
   let data
   for(let i=1;i<=300;i++){
    data=await p.evaluate(i=>sample(i),i)
    if(dir&&data.key&&!seen.has(data.key)){
     seen.add(data.key)
     await p.screenshot({path:dir+'/'+width+'-'+data.key+'.png',clip:{x:Math.floor(width/2)-150,y:Math.floor(height/2)-130,width:300,height:260}})
    }
   }
   console.log(width,JSON.stringify(data))
   if(!process.env.BASE){
    assert.ok(data.tick>=299)
    if(quiet)assert.equal(data.shake,0)
    else assert.ok(data.holds>=12)
   }
   assert.deepEqual(errors,[])
   await p.close()
  }
 }finally{await browser.close();server.close()}
})
