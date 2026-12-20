import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8959/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('PrismChameleon.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q59').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q59]');
 assert.equal(await p.locator('#heroName').textContent(),'꽃눈카멜레온');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('budFocus');const call=n;
     a.sfx('tongueCast');const both=n;
     a.sfx('pollenPop');const pop=n;
     a.setSfxOn(false);a.sfx('tongueCast');a.sfx('pollenPop');return [call,both,pop,n];
   }finally{a.setSfxOn(true);AudioContext.prototype.createOscillator=osc}
 }),[2,4,6,6]);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion;
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of s.mParts()){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen '+JSON.stringify(c));
   }
   function sample(t){
     m.t=t;h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();h.syncModels(0);h.syncZones();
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
     const f=s.nectarTrap(),{group,track,pool,rim,grains}=h.nectarFX;
     if(w.current.getClip().name!=='nectar'||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     if(grains.visible!==f.burst||pool.visible!==(f.radius>0)||track.visible!==(f.t<.811))throw Error('hot');
     for(const mesh of [track,rim]){
       if(!mesh.visible)continue;
       const a=mesh.geometry.attributes.position;
       for(let i=0;i<a.count;i++){
         mesh.localToWorld(v.fromBufferAttribute(a,i));
         const z=-v.z/f.scale,x=-v.x/f.scale;
         if(mesh===track){
           if(Math.abs(Math.abs(x)-f.half)>1e-5)throw Error('width');
           if(Math.min(Math.abs(z-f.from),Math.abs(z-(f.t<.2?f.to:f.tip)))>1e-5)throw Error('length');
         }else if(Math.hypot(x,z-f.center)>f.radius+1e-5)throw Error('radius');
         v.project(h.cam);
         if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('offscreen '+v.toArray());
       }
     }
     return [+f.lash,+f.burst,f.half,f.radius];
   }
   s.startMonAtk('nectar');
   const a=[.68,1.43,1.86,2.19,2.52,2.77,3.21].map(sample);
   for(const id of ['tail','arms','head']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('nectar');
     a.push(sample(1.93),sample(2.77),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const warn=[0,0,1.14,3.64],hot=[1,0,1.14,3.64];
 assert.deepEqual(poses,[warn,warn,hot,hot,warn,[0,1,1.14,3.64],null,
   [1,0,1.14,1.83],[0,1,1.14,1.83],true,[1,0,.57,1.83],[0,1,.57,1.83],true,[1,0,.57,0],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q59.n,s.shards,s.mats.pc_horn,s.mats.pc_blade,s.mats.pc_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=budcirclet]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.pc_tail]}),['budcirclet',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB forest 2+2+2 mute nectar break forge');
}finally{await browser.close()}
