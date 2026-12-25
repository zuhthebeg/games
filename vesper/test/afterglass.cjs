// A real roll against a locked cantor, stopped at specific simulation ages.
// Keep the battlefield, cel timings and render stack unmodified.
const {chromium}=require('playwright'),server=require('./serve.cjs'),assert=require('node:assert/strict')
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>{})
  await p.route('**/js/game.mjs',async r=>{
   const src=await (await r.fetch()).text()
   await r.fulfill({contentType:'text/javascript',body:src+`
    window.parryTrial=(age,dir,late)=>{
     reset()
     battle.foes=battle.foes.filter(f=>f.kind==='cantor').slice(0,1)
     const f=battle.foes[0]
     Object.assign(f,{phase:'wind',wait:6,tx:0,tz:0,x:0,z:-3.2})
     for(let i=1;i<=age;i++){
      wall=i/60
      fx.tick(1/60)
      play(progress(battle,{self:{dodge:i===(late?7:1),x:dir}}));stamp()
     }
     paint(0)
     return [hero.hp,hero.charge,!!fx.glint]
    }
   `})
  })
  await p.goto('http://127.0.0.1:'+server.address().port+'/vesper/')
  await p.waitForFunction(()=>!!window.parryTrial,null,{polling:30})
  for(const reduced of [false,true]){
   await p.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'})
   for(const age of [6,10,15,22,39]){
    const [hp,charge,visible]=await p.evaluate(n=>parryTrial(n,1,false),age)
    assert.deepEqual([hp,charge],[120,25])
    if(!process.env.BASELINE)assert.equal(visible,age<39)
    if(process.argv[2])await p.screenshot({path:process.argv[2]+'/evade'+(reduced?'r':'')+age+'.png'})
   }
  }
  assert.deepEqual(await p.evaluate(()=>parryTrial(12,-1,true)),[99,0,false])
  assert.deepEqual(errors,[])
  console.log('10 perfect poses, late roll rejected')
 }finally{await b.close();server.close()}
})
