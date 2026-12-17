import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8891/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('RimeLynx.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q31').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q31]');
 assert.equal(await p.locator('#heroName').textContent(),'설흔표');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion,vis=()=>h.prints.map(pair=>pair[0].visible);
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of [...s.mParts().filter(c=>['arms','head','tail'].includes(c.n)),{x:1.55,y:5.1,z:-1},{x:-1.55,y:5.1,z:-1}]){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen');
   }
   const sample=t=>{m.t=t;h.syncZones();w.sync(m,1/60);return [w.current.getClip().name,...vis()]};
   s.p.trail=Array.from({length:8},(_,i)=>[i*.45,-6+.35*i]);
   s.startMonAtk('trace');
   const a=[sample(.5),sample(1.45),sample(2.16),sample(2.86),sample(3.5)];
   s.breakPart('tail');h.breakVisual('tail');s.startMonAtk('trace');
   a.push(sample(2.46),w.breaks.parts.tail.tips.every(o=>!o.visible));
   return a;
 });
 assert.deepEqual(poses,[['trace',true,false,false],['trace',true,true,true],['trace',false,true,true],
   ['trace',false,false,true],['trace',false,false,false],['tracecut',false,false,false],true]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q31={n:1,best:91};z.mats={rl_horn:1,rl_tail:2,rl_blade:2};z.shards=3200;localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=earfrost]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.rl_tail]}),['earfrost',0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB trace break forge');
}finally{await browser.close()}
