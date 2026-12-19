import {createRequire} from 'node:module';import assert from 'node:assert/strict';const{chromium}=createRequire(process.cwd()+'/test/mole-coop.mjs')('playwright');const base=process.argv[2]||'http://127.0.0.1:8948/beasthunt/';const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});const pages=[],errors=[];
try{for(let i=0;i<2;i++){const c=await b.newContext({viewport:{width:i?390:800,height:760},deviceScaleFactor:0.5,isMobile:!!i,hasTouch:!!i, reducedMotion:'reduce'}),p=await c.newPage();pages.push(p);p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>localStorage.setItem('beasthunt_save_v1',JSON.stringify({v:1,weapon:'gs',w:{gs:1,db:1,bow:1,hm:1,ln:1},armor:15,clears:{q26:{n:1},q23:{n:1}},mats:{},shards:0})));p.setDefaultTimeout(95000);await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__bh);await p.click('#title');await p.click('#coop');await p.waitForSelector('#mpl-mode');}
await pages[0].evaluate(()=>__bh.coop.lobby._enterRoom());await pages[0].waitForFunction(()=>__bh.coop.roster.players.length===1);const room=await pages[0].evaluate(()=>__bh.coop.lobby.room);await pages[1].evaluate(room=>__bh.coop.lobby._enterRoom(room),room);await Promise.all(pages.map(p=>p.waitForFunction(()=>__bh.coop.roster.players.length===2)));await pages[0].selectOption('#bh-quest','q48');await pages[1].click('#mpl-ready');await pages[0].waitForFunction(()=>!document.querySelector('#mpl-start').disabled);await pages[0].click('#mpl-start');await Promise.all(pages.map(p=>p.waitForFunction(()=>__bh.hunt?.session?.initialized&&__bh.input.enabled)));

await Promise.all(pages.map(p=>p.waitForFunction(()=>__bh.hunt?.G.status==='ready'&&__bh.hunt.sim.q.id==='q48')));
for(const p of pages)await p.evaluate(()=>{
 window.beats=[];
 // Observe rendered frames, not wall-clock polling: a background tab
 // can otherwise skip an entire stroke or merge two different casts.
 const original=__bh.hunt.syncZones.bind(__bh.hunt);
 __bh.hunt.syncZones=(...args)=>{
  original(...args);
  const h=__bh.hunt,m=h?.sim.m;
  if(m?.ak!=='furrow'||m.state!=='atk'||h.G.motion?.current?.getClip().name!=='furrow')return;
  const f=h.sim.faultLines();
  if(!f)return;
  const key=2*f.beat+Number(f.hot);
  for(const [i,{tile,rim,timer,picks}] of h.seamFX.entries()){
    const d=f.rows[i];
    if(tile.visible!==!!d||rim.visible!==!!d||timer.visible!==(!!d&&!f.hot)||picks.visible!==(!!d&&f.hot))return;
    if(!d)continue;
    const c=Math.cos(f.yaw),s=Math.sin(f.yaw),v=(d.lo+d.hi)/2;
    for(const o of [tile,rim]){
      if(o.rotation.y!==f.yaw||o.scale.x!==2*d.width*f.scale||o.scale.z!==(d.hi-d.lo)*f.scale)return;
      if(o.position.x!==f.x+f.scale*(c*d.u+s*v)||o.position.z!==f.z+f.scale*(c*v-s*d.u))return;
    }
    if((tile.material.color.getHex()===0xff500b)!==f.hot)return;
  }
  // The two render loops sample different ticks. Check the live edge at
  // each local time, then compare both waves at the same elapsed time.
  let marks=f.rows;
  if(key===3){
    const age=m.t-1.75*(m.seam.rage?.85:1)-1;
    const front=10.65-9.61*age/.65;
    if(Math.abs(f.rows[0].lo-Math.max(front,3.14))>1e-6||Math.abs(f.rows[0].hi-Math.min(10.65,front+2.1))>1e-6)return;
    const snap={...m,t:m.t-age+.3};
    marks=h.sim.faultLines.call({m:snap,q:h.sim.q}).rows.map(r=>[r.u,r.width,+r.lo.toFixed(6),+r.hi.toFixed(6)]);
  }
  if(beats.at(-1)?.key!==key||beats.at(-1)?.seed!==m.seed){
    beats.push({key,seed:m.seed,marks:[f.x,f.z,f.yaw,f.scale,marks,m.seam.rage]});
  }
 };
});
await pages[0].bringToFront();
await pages[0].waitForFunction(()=>__bh.hunt.sim.tick>100&&!__bh.hunt.session.recovery);
// Wait for both the local input gate and the lobby handoff before walking.
const host=pages[0];
await host.waitForFunction(()=>__bh.input.enabled && !__bh.hunt.paused);
for(let i=0;i<12;i++){
  await host.keyboard.down('w');
  const awake=await host.waitForFunction(()=>__bh.hunt.sim.m.state!=='idle',null,{timeout:2500}).then(()=>true,()=>false);
  if(awake)break;
  const state=await host.evaluate(()=>{
    const {sim,session,paused}=__bh.hunt;
    return [sim.tick,sim.p.x,sim.p.z,sim.m.x,sim.m.z,sim.m.state,paused,session.recovery?.phase,__bh.input.enabled,document.activeElement.tagName];
  });
  console.log('approach',state,errors.slice(0,2));
  await host.keyboard.up('w');
}
assert.notEqual(await host.evaluate(()=>__bh.hunt.sim.m.state),'idle');
await pages[0].keyboard.up('w');
const end=Date.now()+105000;
while(Date.now()<end){
  const ids=await Promise.all(pages.map(p=>p.evaluate(()=>beats.filter(f=>f.key===3&&[0,1,2].every(k=>beats.some(g=>g.seed===f.seed&&g.key===k))).map(f=>f.seed))));
  if(ids[0].some(id=>ids[1].includes(id))) break;
  await new Promise(r=>setTimeout(r,300));
}
const logs=await Promise.all(pages.map(p=>p.evaluate(()=>({beats,tick:__bh.hunt?.sim.tick,quest:__bh.hunt?.sim.q.id}))));
console.log(logs.map(v=>v.beats.map(f=>[f.seed,f.key])),errors);
assert.equal(errors.length,0);
const match=logs[0].beats.find(f=>f.key===3&&logs.every(l=>
  [0,1,2,3].every(key=>l.beats.some(g=>g.key===key&&g.seed===f.seed&&
    g.marks.length===6&&logs.every(other=>other.beats.some(b=>b.seed===g.seed&&b.key===key&&JSON.stringify(g.marks)===JSON.stringify(b.marks)))))));
assert.ok(match);
console.log("PASS peer q48",match.seed,match.marks.slice(0,4));
}finally{for(const p of pages)await p.evaluate(()=>__bh?.coop?.close()).catch(()=>{});await b.close();}
