// From the games root: serve on port 18279, then node skywake/test/play.cjs [optional deployed URL]. Requires Playwright + Chromium.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:18279/skywake/';
(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(let [width,height] of [[390,844],[320,568],[844,390],[1366,768]]){
 const portrait=width<height;
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:portrait})
 let errors=[];
 p.on('pageerror',e=>errors.push(String(e).slice(0,256)));
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon'))errors.push(m.text().slice(0,180))})
 p.setDefaultTimeout(9000);
 await p.goto(url,{waitUntil:'load'});await p.waitForFunction(()=>document.getElementById('loading').hidden);
 if(width===390){
  let sizes=await p.evaluate(async()=>Promise.all(['index.html','world.js','flight.js','display.js','combat.js','style.css','models.js','pursuit.js','tide.js','flight.mp3'].map(async path=>{
   let r=await fetch(path);let data=await r.arrayBuffer();return [path,r.status,data.byteLength,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).map(x=>x.toString(16).padStart(2,'0')).join('')]
  })));
  for(let [path,status,len,digest] of sizes){assert.equal(status,200);assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync('skywake/'+path)).digest('hex'),digest,path)}
  console.log('asset matches',sizes.length)
 }
 let px=await p.evaluate(()=>{
  function uiCheck(){
   let r=[];let ns=Array.from(document.querySelectorAll('button,.mast,#pilot,#enemy,.brand,.launch p')).filter(n=>n.offsetWidth);
   for(let [i,n] of ns.entries()){
    let a=n.getBoundingClientRect(),name=n.id||n.className;
    if(a.left<-.1||a.right>innerWidth+.1||a.top<-.1||a.bottom>innerHeight+.1)r.push('out:'+name)
    for(let m of ns.slice(i+1)){
     let b=m.getBoundingClientRect();
     if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3)r.push('overlap:'+name+':'+m.id)
    }
   }
   return r
  }
  window.uiCheck=uiCheck;
  window.visualCheck=()=>{
   draw();let gl=renderer.getContext(),a=new Uint8Array(4),v=[];
   for(let y=0;y<10;y++)for(let x=0;x<10;x++){gl.readPixels((x+.5)*gl.drawingBufferWidth/10,(y+.5)*gl.drawingBufferHeight/10,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);v.push(a[0]+a[1]+a[2])}
   return [new Set(v).size,Math.round(v.reduce((a,b)=>a+b)/100),gl.getError()]
  }
  return [visualCheck(),uiCheck()]});
 assert(px[0][0]>40&&px[0][2]===0);
 assert.deepEqual(px[1],[]);console.log(width,'render',px[0]);
 if(width===390){
  await p.tap('#guide');await p.tap('#options button');await p.tap('#sound');assert(await p.evaluate(()=>save.mute));await p.tap('#sound');
 }
 await p.tap('#start');await p.waitForFunction(()=>state==='fight');
 if(portrait){
  const cdp=await p.context().newCDPSession(p)
  for(let [type,pts] of [['touchStart',[{x:width*.43,y:height*.58}]],['touchMove',[{x:width*.74,y:height*.45}]],['touchEnd',[]]])await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
  await p.waitForFunction(()=>G.px>.4&&G.py>5.1);await p.tap('#dodge')
 }else{
  await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>G.px>.5);await p.keyboard.up('ArrowRight');await p.keyboard.press('Space')
 }
 assert(await p.evaluate(()=>G.cool>0));
 assert.deepEqual(await p.evaluate(()=>uiCheck()),[]);
 await p.tap('#pause');await p.waitForTimeout(420);assert.equal(await p.evaluate(()=>state),'pause');await p.tap('#options button:first-child');
 const runs=await p.evaluate(()=>{
 save.mute=true;track.pause();if(master)master.gain.value=0;
 const log=[];
 const inspect=()=>{const r=uiCheck();if(r.length)throw Error(JSON.stringify([G.stage,r]))};
 startRun(true);
 for(let i=0;i<3600&&state!=='lost';i++)tick(1/60)
 if(state!=='lost')throw Error('idle not lost');$('options').firstChild.click();
 if(G.retries!==1||G.hp!==100)throw Error('retry');
 for(let variant=0;variant<=1;variant++){
 hard=!!variant;startRun(true);
 let seen={},specials=0,damage=0,shots=0,pl=0;
 for(let i=0;i<21000;i++){
  if(state==='lost')throw Error('autopilot crashed '+G.act);
  if(state==='end')break;
  if(state==='pick'){$('options').children[variant].click();if(save[key()].act!==G.act)throw Error('progress')}
  let k=G.act+G.stage;
  if(!seen[k]){seen[k]=true;if(G.stage==='special')specials++;draw();if(G.stage==='boss'||G.stage==='chase')inspect()}
  if(state==='fight'){
   if(G.stage==='chase'&&G.mark){G.tx=G.mark.x;G.ty=G.mark.y}
   else if(G.target?.active)G.tx=clamp(G.target.pos.x,-halfX,halfX);
   if(shells.some(q=>q.life-q.t<.22&&q.b.distanceTo(hero.position)<1.36)||warnings.some(q=>q.life-q.t<.24&&!q.fired))roll();
   if(G.energy===100&&G.stage==='boss'){pulse();shots++}
   if(G.stage==='special'&&G.sub>1.93&&!seen[k+'test']){seen[k+'test']=true;draw()}
  }
  tick(1/60)
 }
 log.push({variant,state,score:G.score,specials,rings:G.rings,shots,perfect:G.perfect,dmg:G.damage});
 if(state!=='end'||save[key()]||save[key()+'Best']!==G.score||specials!==3||G.rings!==21||shots<3)throw Error(JSON.stringify(log));
 }
 if(!save.unlocked||!crow.visible)throw Error('crow missing');
 title();$('hangar').click();if(crow.visible)throw Error('change ship');$('hangar').click();draw();
 hard=false;startRun(true);
 for(let i=0;i<10000&&state!=='pick';i++){
  if(shells.some(q=>q.life-q.t<.21&&q.b.distanceTo(hero.position)<1.6)||warnings.some(q=>q.life-q.t<.23&&!q.fired))roll();
  tick(1/60)
 }
 if(state!=='pick')throw Error('retry path');
 $('options').children[1].click();return log
 });
 console.log(JSON.stringify(runs));
 await p.reload({waitUntil:'load'});await p.tap('#start');assert.deepEqual(await p.evaluate(()=>[G.act,G.hp,crow.visible,G.perks]),[1,140,true,['armor']]);
 assert.deepEqual(errors,[]);await p.close()
 }
 }finally{await b.close()}
})()
