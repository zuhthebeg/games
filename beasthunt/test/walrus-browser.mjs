import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8937/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('ReefWalrus.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q37').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q37]');
 assert.equal(await p.locator('#heroName').textContent(),'암초수염');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion,group=h.breakers[0];
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of [...s.mParts(),{x:3.85,y:1,z:-2},{x:-3.85,y:1,z:-2},{x:0,y:5.42,z:-1.6}]){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen '+JSON.stringify(c));
   }
   function sample(t){
     m.t=t;h.syncModels(0);h.syncZones();
     const f=s.breakerFront(),[lane,arrows,curl]=group;
     if(w.current.getClip().name!=='breaker'||lane.visible!==!!f)throw Error('wrong pose');
     if(!f)return null;
     if(curl.scale.z!==f.front-f.back||arrows.visible===f.active||lane.scale.x!==(f.span-f.gap)/2||
        Math.abs(lane.position.z+f.back)>.00001||Math.abs(lane.position.x-(f.span+f.gap)/2)>.00001)
        throw Error('incorrect breaker');
     return [f.active,...[f.gap,f.span].map(x=>+(x/s.def.scale).toFixed(3)),f.limit];
   }
   s.startMonAtk('breaker');
   const a=[sample(1.08),sample(1.4),sample(2.6),sample(3.41)];
   for(const id of ['head','arms','tail']){
     s.breakPart(id);h.breakVisual(id);s.startMonAtk('breaker');
     a.push(sample(1.57),sample(2.62),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   return a;
 });
 const full=[true,0,6.5,19],split=[true,1.71,6.5,19],thin=[true,1.71,3.63,19];
 assert.deepEqual(poses,[[false,0,6.5,19],full,full,null,split,split,true,thin,thin,true,[true,1.71,3.63,10],null,true]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q37={n:1,best:91};z.mats={rw_horn:2,rw_tail:2,rw_blade:2};z.shards=3200;localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=reefcrown]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.rw_tail]}),['reefcrown',0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB breaker break forge');
}finally{await browser.close()}
