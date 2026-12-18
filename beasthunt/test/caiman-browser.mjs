import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8941/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('VoltCaiman.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q41').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q41]');
 assert.equal(await p.locator('#heroName').textContent(),'뇌전악어');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion;
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of [...s.mParts(),{x:4.89,y:1,z:-2},{x:-4.89,y:1,z:-2},{x:0,y:5.42,z:-1.6}]){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen '+JSON.stringify(c));
   }
   function sample(t){
     m.t=t;h.syncModels(0);h.syncZones();
     const f=s.liveChannels(),o=h.channels[0];
     if(w.current.getClip().name!==(m.broke.tail?'drained':'fork')||o.visible!==!!f)throw Error('wrong pose');
     if(!f)return null;
     if(o.geometry.drawRange.count!==84*f.lines.length)throw Error('wrong channels');
     const pos=o.geometry.attributes.position;
     f.lines.forEach((c,i)=>{
       const j=i*30+14;
       const err=Math.abs(pos.getX(j)+pos.getX(j+1)-c.x-c.ex)+Math.abs(pos.getZ(j)+pos.getZ(j+1)-c.z-c.ez);
       if(err>.001)throw Error('channel offset');
     });
     return [f.beat,f.lines.length];
   }
   s.startMonAtk('fork');
   const a=[sample(1.08),sample(1.41),sample(2.1),sample(2.56),sample(3.41)];
   for(const id of ['tail','head','arms']){
     s.breakPart(id);h.breakVisual(id);s.startMonAtk('fork');
     a.push(sample(1.57),sample(2.62),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   return a;
 });
 assert.deepEqual(poses,[[-1,12],[0,12],[1,9],[2,6],null,
       [0,10],[2,4],true,[0,9],[2,4],true,[0,7],[2,4],true]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q41={n:1,best:91};z.mats={vc_horn:2,vc_tail:2,vc_blade:2};z.shards=3200;localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=stormfin]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.vc_tail]}),['stormfin',0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB fork break forge');
}finally{await browser.close()}
