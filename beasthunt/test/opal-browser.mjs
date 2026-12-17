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
 p.on('response',r=>{if(r.url().includes('OpalNautilus.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q34').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q34]');
 assert.equal(await p.locator('#heroName').textContent(),'나선패');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion,vis=()=>[h.prisms[0].visible?h.prisms[0].geometry.drawRange.count:0,h.prisms[3].visible && s.opalSweep().active];
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of [...s.mParts().filter(c=>['arms','head','tail'].includes(c.n)),{x:3.62,y:5,z:1},{x:-3.62,y:5,z:1},{x:0,y:6.35,z:1}]){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen');
   }
   const sample=t=>{m.t=t;h.syncZones();w.sync(m,1/60);return [w.current.getClip().name,...vis()]};
   s.startMonAtk('helix');
   const a=[sample(.5),sample(1.85),sample(2.88),sample(3.52)];
   s.breakPart('tail');h.breakVisual('tail');s.startMonAtk('helix');
   a.push(sample(1.84),w.breaks.parts.tail.tips.every(o=>!o.visible));
   s.breakPart('arms');h.breakVisual('arms');s.startMonAtk('helix');
   a.push(sample(1.85),Math.round(Math.max(...h.prisms[0].geometry.attributes.position.array.slice(0,288*3))/s.def.scale));
   return a;
 });
 assert.deepEqual(poses,[['helix',576,false],['helix',576,true],['helix',576,true],['helix',0,false],
   ['dimcoil',288,true],true,['dimcoil',288,true],10]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q34={n:1,best:91};z.mats={on_horn:2,on_tail:2,on_blade:2};z.shards=3200;localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=whorl]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.on_tail]}),['whorl',0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB helix break forge');
}finally{await browser.close()}
