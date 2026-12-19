import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8948/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('StarMole.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q48').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q48]');
 assert.equal(await p.locator('#heroName').textContent(),'별코굴착수');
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
     const f=s.faultLines();
     if(w.current.getClip().name!==(m.broke.tail?'hollow':'furrow'))throw Error('pose');
     for(const [i,{tile,rim,timer,picks,ahead,arrows}] of h.seamFX.entries()){
       const d=f?.rows[i];
       if(tile.visible!==!!d||rim.visible!==!!d||timer.visible!==(!!d&&!f.hot)||picks.visible!==(!!d&&f.hot))throw Error('visibility');
       if(ahead.visible!==(!!d&&f.beat===1&&f.hot&&d.lo>f.stop))throw Error('remaining warning');
       if(arrows.visible!==(!!d&&f.beat===1&&(!f.hot||d.lo-f.stop>1.25)))throw Error('return cue');
       if(!d)continue;
       for(const o of [tile,rim]){
         if(o.scale.x!==2*d.width*f.scale||o.rotation.y!==f.yaw||o.scale.z!==(d.hi-d.lo)*f.scale)throw Error('zone');
         for(const x of [-.5,.5])for(const z of [-.5,.5]){
           o.localToWorld(v.set(x,0,z));
           if(Math.abs(v.x+f.scale*(d.u+2*x*d.width))>1e-6||Math.abs(v.z+f.scale*(z>0?d.hi:d.lo))>1e-6)throw Error('bounds');
           v.project(h.cam);
           if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('furrow offscreen '+v.toArray());
         }
       }
     }
     return f?[f.hot,f.beat,f.rows.length,f.rows[0].width,Number(f.rows[0].lo.toFixed(2))]:null;
   }
   s.startMonAtk('furrow');
   const a=[1.32,1.81,2.47,3.05,3.46].map(sample);
   for(const id of ['arms','head','tail']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('furrow');
     a.push(sample(1.81),sample(3.05),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 assert.deepEqual(poses,[[false,0,2,1.37,2.26],[true,0,2,1.37,2.26],[false,1,1,1.63,3.14],[true,1,1,1.63,6.21],null,
       [true,0,2,.78,2.26],[true,1,1,1.63,6.21],true,[true,0,2,.78,2.26],[true,1,1,1.63,6.85],true,[true,0,2,.78,2.26],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q48.n,s.shards,s.mats.st_horn,s.mats.st_blade,s.mats.st_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=lodestar]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.st_tail]}),['lodestar',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB furrow break forge');
}finally{await browser.close()}
