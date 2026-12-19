import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8944/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('SunCobra.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q44').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q44]');
 assert.equal(await p.locator('#heroName').textContent(),'사금코브라');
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
     const f=s.sunDial(),o=h.sunFans[0];
     if(w.current.getClip().name!==(m.broke.arms?'shaded':'sundial')||o.visible!==!!f)throw Error('wrong pose');
     if(!f)return null;
     if(o.geometry.drawRange.count!==144*f.axes.length||o.rotation.y!==f.yaw)throw Error('bounds');
     const pos=o.geometry.attributes.position;
     f.axes.forEach((axis,i)=>{
       for(const [j,a] of [[i*96+2,axis-f.half],[i*96+95,axis+f.half]]){
         if(Math.abs(pos.getX(j)-Math.sin(a)*f.radius)+Math.abs(pos.getZ(j)-Math.cos(a)*f.radius)>.001)throw Error('wrong angle');
       }
     });
     return [f.hot,f.beat,+f.half.toFixed(2)];
   }
   s.startMonAtk('sundial');
   const a=[.48,1.41,1.87,2.26,2.63,3.11,3.41].map(sample);
   for(const id of ['tail','head','arms']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('sundial');
     a.push(sample(1.47),sample(2.23),sample(3.03),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 assert.deepEqual(poses,[[false,0,.79],[true,0,.79],[false,1,.79],[true,1,.79],[false,2,.79],[true,2,.79],null,
       [true,0,.79],[true,1,.79],null,true,[true,0,.38],[true,1,.79],null,true,[true,0,.38],null,null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q44.n,s.shards,s.mats.sun_horn,s.mats.sun_blade,s.mats.sun_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=suneye]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.sun_tail]}),['suneye',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB sundial break forge');
}finally{await browser.close()}
