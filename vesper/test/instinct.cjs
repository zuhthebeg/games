// Freeze the same authority frame on each viewport. Record the *painted*
// seat numbers, not the layout helpers, including their final transform.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch(),errors=[]
 try{
  const page=await browser.newPage({hasTouch:true})
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/js/game.mjs',async r=>{
   const code=await (await r.fetch()).text()
   await r.fulfill({contentType:'text/javascript',body:code+`
    const text=ctx.fillText
    let seats=[]
    ctx.fillText=function(s,x,y,...rest){
     if(this.font.includes('12px')&&/^[234]$/.test(s)){
      const t=this.getTransform()
      seats.push([+s,Math.round(t.e/D),Math.round(t.f/D)])
     }
     return text.call(this,s,x,y,...rest)
    }
    window.poseTrial=which=>{
     party=null
     reset(['h','b','c','d'])
     party={host:true,connected:false}
     battle.tick=85
     const [a,...peers]=battle.players
     if(which==='north'||which==='south'||which==='rescue'){
      a.x=a.z=which==='north'?10:-10
      for(const [i,p] of peers.entries())Object.assign(p,{x:-a.x,z:-a.z,hp:which==='rescue'&&i===2?0:100})
     }else{
      for(const [i,p] of battle.players.entries())Object.assign(p,{x:[0,.1,-.1,.22][i],z:[0,-.1,-.12,.01][i],heading:i*1.57,hp:110-i*21})
      const f=battle.foes[0]
      Object.assign(f,{phase:'wind',heading:0,x:0,z:-1.22,wait:which==='early'?20:8})
      if(which==='safe')f.heading=Math.PI
      if(which==='spent')hero.recover=21
      if(which==='lunar'){
       battle.moon=true
       battle.run.eclipse={at:battle.tick+12,marks:[{x:0,z:0}]}
      }
     }
     size();seats=[];paint(0)
     return {seats,cue:$('#dodge').dataset.beat||'-'}
    }
   `})
  })
  await page.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await page.waitForFunction(()=>!!window.poseTrial)
  let overlaps=0,blocked=0,cues=0
  for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768],[568,320]]){
   await page.setViewportSize({width,height})
   await page.emulateMedia({reducedMotion:width===320?'reduce':'no-preference'})
   for(const kind of ['north','south','rescue','early','bite','lunar','spent','safe']){
    const {seats,cue}=await page.evaluate(s=>poseTrial(s),kind)
    if(process.argv[2])await page.screenshot({path:process.argv[2]+'/'+kind+width+'.png'})
    if(['north','south','rescue'].includes(kind)){
     assert.equal(seats.length,kind==='rescue'?2:3)
     for(const [i,[,x,y]] of seats.entries()){
      if(seats.slice(0,i).some(([,a,b])=>Math.hypot(x-a,y-b)<37))overlaps++
      if(x>width*.95-166&&y>height-(height<=450?186:205)||x<width*.05+89&&y<142)blocked++
     }
    }else if(cue===({early:'wind',bite:'parry',lunar:'parry',spent:'-',safe:'-'})[kind])cues++
   }
  }
  console.log({overlaps,blocked,cues,errors})
  assert.deepEqual(errors,[])
  if(!process.env.BASELINE)assert.deepEqual([overlaps,blocked,cues],[0,0,25])
 }finally{await browser.close();server.close()}
})
