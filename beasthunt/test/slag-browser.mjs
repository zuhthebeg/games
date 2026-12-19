import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8950/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('CinderSpine.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q50').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q50]');
 assert.equal(await p.locator('#heroName').textContent(),'화로검룡');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion;
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of s.mParts()){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen '+JSON.stringify(c));
   }
   function sample(t){
     m.t=t;h.syncModels(0);h.syncZones();
     // Use the articulated model, not its bind-pose bounding box.
     h.G.root.updateMatrixWorld(true);
     const v=h.cam.position.clone();
     for(const part of Object.values(w.breaks.parts))for(const tip of part.tips){
       if(!tip.visible)continue;
       tip.traverse(o=>{
         if(!o.isMesh)return;
         for(let i=0;i<o.geometry.attributes.position.count;i++){
           o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld).project(h.cam);
           if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error(tip.name+' offscreen '+v.toArray());
         }
       });
     }
     const f=s.splitCinder();
     if(w.current.getClip().name!==(m.broke.tail?'vent':'caldera'))throw Error('pose');
     for(const [i,{disk,edge,clock,trail,mark}] of h.slagFX.entries()){
       const d=f?.dots[i];
       if(disk.visible!==!!d||edge.visible!==!!d||clock.visible!==(!!d&&!f.hot)||
          trail.visible!==(!!f?.beat&&!f.hot)||mark.visible!==trail.visible)throw Error('visibility');
       if(!d)continue;
       if(Math.hypot(disk.position.x-d.x,disk.position.z-d.z)>1e-5||Math.abs(disk.scale.x-f.r)>1e-5)throw Error('circle');
       for(let j=0;j<48;j++){
         const a=j*Math.PI/24;
         v.set(d.x+f.r*Math.sin(a),.079,d.z+f.r*Math.cos(a)).project(h.cam);
         if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('offscreen '+v.toArray());
       }
     }
     return f?[f.hot,f.beat,Number((f.r/s.def.scale).toFixed(2))]:null;
   }
   s.startMonAtk('caldera');
   const a=[1.32,1.81,2.47,3.05,3.36,3.46].map(sample);
   for(const id of ['arms','head','tail']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('caldera');
     a.push(sample(1.81),sample(3.05),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 assert.deepEqual(poses,[[false,0,2.32],[true,0,2.32],[false,1,1.16],[true,1,1.16],[true,1,1.16],null,
       [true,0,2.32],[true,1,.69],true,[true,0,1.54],[true,1,.69],true,[true,0,1.54],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q50.n,s.shards,s.mats.sl_horn,s.mats.sl_blade,s.mats.sl_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=crownfire]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.sl_tail]}),['crownfire',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB caldera break forge');
}finally{await browser.close()}
