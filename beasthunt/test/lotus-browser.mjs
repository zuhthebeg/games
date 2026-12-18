import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8936/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('MireLotus.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q36').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q36]');
 assert.equal(await p.locator('#heroName').textContent(),'늪아귀꽃');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion,bed=h.beds[0];
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of [...s.mParts(),{x:2.84,y:3.4,z:-2},{x:-2.84,y:3.4,z:-2},{x:0,y:6.24,z:-1.6}]){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen '+JSON.stringify(c));
   }
   function sample(t){
     m.t=t;h.syncModels(0);h.syncZones();
     const f=s.lotusTraps(),[disc,,,stem]=bed;
     if(f?.root && (!stem.visible || stem.scale.x!==f.half || stem.scale.z!==6))throw Error('wrong root');
     if(f&&!f.root && (!disc.visible || disc.scale.x!==f.r || disc.position.z!==-6))throw Error('wrong circle');
     return [w.current.getClip().name,Number(((disc.visible?disc.scale.x:stem.visible?-stem.scale.x:0)/s.def.scale).toFixed(3))];
   }
   s.startMonAtk('germinate');
   const a=[sample(.72),sample(1.4),sample(2.6),sample(3.41)];
   for(const id of ['head','arms','tail']){
     s.breakPart(id);h.breakVisual(id);s.startMonAtk('germinate');
     a.push(sample(.71),sample(2.61),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   return a;
 });
 const normal=x=>['germinate',x],cut=x=>['sterile',x];
 assert.deepEqual(poses,[normal(2.48),normal(2.48),normal(-1.34),normal(0),
   normal(1.56),normal(-1.34),true,normal(1.56),normal(-.68),true,cut(1.56),cut(0),true]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q36={n:1,best:91};z.mats={ml_horn:2,ml_tail:2,ml_blade:2};z.shards=3200;localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=dawnseed]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.ml_tail]}),['dawnseed',0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB germinate break forge');
}finally{await browser.close()}
