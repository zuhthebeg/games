import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8942/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('SporeMandrill.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q42').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q42]');
 assert.equal(await p.locator('#heroName').textContent(),'북채원');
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
     const f=s.sporeDrums(),o=h.drums[0];
     if(w.current.getClip().name!==(m.broke.arms?'damped':'drum')||o.visible!==!!f)throw Error('wrong pose');
     if(!f)return null;
     if(o.geometry.drawRange.count!==384*f.rings.length)throw Error('wrong rings');
     const pos=o.geometry.attributes.position;
     f.rings.forEach((c,i)=>{
       const j=i*130;
       if(Math.abs(pos.getX(j)-c.lo-c.x)+Math.abs(pos.getX(j+1)-c.hi-c.x)+Math.abs(pos.getZ(j)-c.z)>.001)throw Error('ring offset');
     });
     return [f.hot,f.rings.length,+(f.rings[0].hi/s.def.scale).toFixed(3)];
   }
   s.startMonAtk('drum');
   const a=[sample(1.08),sample(1.41),sample(2.1),sample(2.56),sample(3.41)];
   for(const id of ['tail','head','arms']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('drum');
     a.push(sample(1.57),sample(2.62),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 assert.deepEqual(poses,[[false,2,5.65],[true,2,5.65],[false,3,2.9],[true,3,2.9],null,
       [true,2,5.65],[true,2,2.9],true,[true,2,4.19],[true,2,2.9],true,[true,2,4.19],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q42.n,s.shards,s.mats.sm_horn,s.mats.sm_blade,s.mats.sm_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=bracket]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.sm_tail]}),['bracket',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB drum break forge');
}finally{await browser.close()}
