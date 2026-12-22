import {createRequire} from 'node:module';import assert from 'node:assert/strict';const{chromium}=createRequire(process.cwd()+'/test/rhino-coop.mjs')('playwright');const base=process.argv[2]||'http://127.0.0.1:8971/beasthunt/';const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});const pages=[],errors=[];
try{for(let i=0;i<2;i++){const c=await b.newContext({viewport:{width:i?390:800,height:760},deviceScaleFactor:0.5,isMobile:!!i,hasTouch:!!i, reducedMotion:'reduce'}),p=await c.newPage();pages.push(p);p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>localStorage.setItem('beasthunt_save_v1',JSON.stringify({v:1,weapon:'gs',w:{gs:1,db:1,bow:1,hm:1,ln:1},armor:15,clears:{q26:{n:1},q23:{n:1}},mats:{},shards:0})));p.setDefaultTimeout(95000);await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__bh);await p.click('#title');await p.click('#coop');await p.waitForSelector('#mpl-mode');}
await pages[0].evaluate(()=>__bh.coop.lobby._enterRoom());await pages[0].waitForFunction(()=>__bh.coop.roster.players.length===1);const room=await pages[0].evaluate(()=>__bh.coop.lobby.room);await pages[1].evaluate(room=>__bh.coop.lobby._enterRoom(room),room);await Promise.all(pages.map(p=>p.waitForFunction(()=>__bh.coop.roster.players.length===2)));await pages[0].selectOption('#bh-quest','q71');await pages[1].click('#mpl-ready');await pages[0].waitForFunction(()=>!document.querySelector('#mpl-start').disabled);await pages[0].click('#mpl-start');await Promise.all(pages.map(p=>p.waitForFunction(()=>__bh.hunt?.session?.initialized&&__bh.input.enabled)));

await Promise.all(pages.map(p=>p.waitForFunction(()=>__bh.hunt?.G.status==='ready'&&__bh.hunt.sim.q.id==='q71')));
for(const p of pages)await p.evaluate(()=>{
 window.beats=[];window.phases=[];
 // Observe rendered frames, not wall-clock polling: a background tab
 // can otherwise skip a return volley or merge two different casts.
 const original=__bh.hunt.syncZones.bind(__bh.hunt);
 __bh.hunt.syncZones=(...args)=>{
  original(...args);
  const h=__bh.hunt,m=h?.sim.m;
  const item=[m?.state,m?.ak,h.G.motion?.current?.getClip().name,h.session.recovery?.phase];
  if(item.join('/')!==phases.at(-1)?.key)phases.push({key:item.join('/'),tick:h.sim.tick,t:m.t});
  if(m?.ak!=='polarity'||m.state!=='atk'||h.G.motion?.current?.getClip().name!=='polarity')return;
  const f=h.sim.oreField();
  if(!f)return;
  // Each peer may render a different tick. Check its actual vertices above
  // the same phase and compare the full locked trajectory, not wall time.
  const key=f.out?(f.hot?2:-1):Number(f.hot);
  if(key<0)return;
  const {group,lanes}=h.oreFX;
  if(!group.visible||lanes.filter(l=>l.spot.visible).length!==f.rocks.length)return;
  const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
  for(const [i,r] of f.rocks.entries()){
    const o=lanes[i].lip, points=o.geometry.attributes.position;
    for(let j=0;j<points.count;j++){
      const v=o.localToWorld(o.position.clone().fromBufferAttribute(points,j));
      const dx=(v.x-f.x)/f.scale,dz=(v.z-f.z)/f.scale;
      const radius=Math.hypot(dx*c-dz*s-r.x,dx*s+dz*c-r.z);
      if(Math.min(Math.abs(radius-f.radius),Math.abs(radius-.93*f.radius))>1e-5)return;
    }
  }
  if(beats.at(-1)?.key!==key||beats.at(-1)?.seed!==m.seed){
    beats.push({key,seed:m.seed,marks:[f.x,f.z,f.yaw,f.scale,[f.hot,f.reach,f.radius,f.origin,f.wind,f.rocks.map(r=>r.angle)],f.rage]});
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
  const ids=await Promise.all(pages.map(p=>p.evaluate(()=>beats.filter(f=>f.key===2&&[0,1].every(k=>beats.some(g=>g.seed===f.seed&&g.key===k))).map(f=>f.seed))));
  if(ids[0].some(id=>ids[1].includes(id))) break;
  await new Promise(r=>setTimeout(r,300));
}
const logs=await Promise.all(pages.map(p=>p.evaluate(()=>({beats,phases:phases.slice(-12),tick:__bh.hunt?.sim.tick,quest:__bh.hunt?.sim.q.id}))));
console.log(logs.map(v=>v.beats.map(f=>[f.seed,f.key])),errors);
assert.equal(errors.length,0);
const match=logs[0].beats.find(f=>f.key===1&&logs.every(l=>
  [0,1,2].every(key=>l.beats.some(g=>g.key===key&&g.seed===f.seed&&
    g.marks.length===6&&logs.every(other=>other.beats.some(b=>b.seed===g.seed&&b.key===key&&JSON.stringify(g.marks)===JSON.stringify(b.marks)))))));
if(!match)console.log(JSON.stringify(logs));
assert.ok(match);
console.log("PASS peer q71",match.seed,match.marks.slice(0,4));
}finally{for(const p of pages)await p.evaluate(()=>__bh?.coop?.close()).catch(()=>{});await b.close();}
