import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8939/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('SickleDrake.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q39').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q39]');
 assert.equal(await p.locator('#heroName').textContent(),'설겸룡');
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
     const f=s.drakeIce(),o=h.floes[0];
     if(w.current.getClip().name!==(m.broke.arms?'blunt':'floe')||o.visible!==!!f)throw Error('wrong pose');
     if(!f)return null;
     if(h.iceSpikes.visible!==f.active||o.count!==f.cells.length||(o.material.opacity>.6)!==f.active)throw Error('wrong floes');
     f.cells.forEach((c,i)=>{
       const mat=h.floeMatrix;o.getMatrixAt(i,mat);
       if(Math.abs(mat.elements[12]-c.x)+Math.abs(mat.elements[14]-c.z)>.001)throw Error('tile offset');
     });
     return [f.active,f.flip,o.count];
   }
   s.startMonAtk('floe');
   const a=[sample(1.08),sample(1.41),sample(2.1),sample(2.56),sample(3.41)];
   for(const id of ['tail','head','arms']){
     s.breakPart(id);h.breakVisual(id);s.startMonAtk('floe');
     a.push(sample(1.57),sample(2.62),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   return a;
 });
 assert.deepEqual(poses,[[false,false,6],[true,false,6],[false,true,6],[true,true,6],null,
       [true,false,5],[true,true,4],true,[true,false,3],[true,true,3],true,[true,false,3],null,true]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q39={n:1,best:91};z.mats={sd_horn:2,sd_tail:2,sd_blade:2};z.shards=3200;localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=frostcomb]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.sd_tail]}),['frostcomb',0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB floe break forge');
}finally{await browser.close()}
