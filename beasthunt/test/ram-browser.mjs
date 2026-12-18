import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8924/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('GaleRam.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q35').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q35]');
 assert.equal(await p.locator('#heroName').textContent(),'벼랑산군');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion,vis=()=>h.gusts.map(o=>o.visible?o.geometry.drawRange.count:0);
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of [...s.mParts(),{x:2.69,y:5,z:-2},{x:-2.69,y:5,z:-2},{x:0,y:6.2,z:-1}]){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen');
   }
   function sample(t){
     m.t=t;h.syncModels(0);h.syncZones();
     const f=s.galeFront(),[area,,front]=h.gusts;
     if(area.visible){
       const x=i=>front.geometry.attributes.position.getX(i);
       if(Math.abs(x(2)+f.offset+f.half)>.0001)throw Error('wrong impact strip');
       if(Math.abs(area.geometry.attributes.position.getX(0)+f.gap)>.0001)throw Error('wrong gap');
     }
     return [w.current.getClip().name,vis()[3]];
   }
   s.startMonAtk('crosswind');
   const a=[sample(.62),sample(1.4),sample(2.56),sample(3.44)];
   for(const id of ['head','tail','arms']){
     s.breakPart(id);h.breakVisual(id);s.startMonAtk('crosswind');
     a.push(sample(1.72),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   a.push(sample(2.54));
   return a;
 });
 const cut=['breeze',120];
 assert.deepEqual(poses,[['crosswind',24],['crosswind',120],['crosswind',120],['crosswind',0],cut,true,cut,true,cut,true,['breeze',0]]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q35={n:1,best:91};z.mats={grm_horn:2,grm_tail:2,grm_blade:2};z.shards=3200;localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=windcrest]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.grm_tail]}),['windcrest',0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB crosswind break forge');
}finally{await browser.close()}
