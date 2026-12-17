import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8895/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('JadePeacock.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q33').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q33]');
 assert.equal(await p.locator('#heroName').textContent(),'비취공작');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion,vis=()=>[h.quills[0].visible?h.quills[0].count:0,h.quills[3].visible];
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of [...s.mParts().filter(c=>['arms','head','tail'].includes(c.n)),{x:3.62,y:5,z:1},{x:-3.62,y:5,z:1},{x:0,y:6.35,z:1}]){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen');
   }
   const sample=t=>{m.t=t;h.syncZones();w.sync(m,1/60);return [w.current.getClip().name,...vis()]};
   s.startMonAtk('plumage');
   const a=[sample(.5),sample(1.85),sample(2.88),sample(3.52)];
   s.breakPart('tail');h.breakVisual('tail');s.startMonAtk('plumage');
   a.push(sample(1.84),w.breaks.parts.tail.tips.every(o=>!o.visible));
   s.breakPart('arms');h.breakVisual('arms');s.startMonAtk('plumage');
   a.push(sample(1.85),[0,1].map(i=>Math.sign(h.quills[2].instanceMatrix.array[16*i+12])));
   return a;
 });
 assert.deepEqual(poses,[['plumage',5,false],['plumage',5,true],['plumage',5,true],['plumage',0,false],
   ['moult',4,true],true,['moult',2,true],[-1,1]]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q33={n:1,best:91};z.mats={jp_horn:2,jp_tail:2,jp_blade:2};z.shards=3200;localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=ocelli]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.jp_tail]}),['ocelli',0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB plumage break forge');
}finally{await browser.close()}
