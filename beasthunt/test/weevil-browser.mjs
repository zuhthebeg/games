import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8955/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('ScrollWeevil.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q55').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q55]');
 assert.equal(await p.locator('#heroName').textContent(),'단풍거위벌레');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('leafRip');const call=n;
     a.sfx('leafRustle');const both=n;
     a.setSfxOn(false);a.sfx('leafRustle');return [call,both,n];
   }finally{a.setSfxOn(true);AudioContext.prototype.createOscillator=osc}
 }),[3,7,7]);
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
     const f=s.leafPath(),{group,lanes}=h.leafFX;
     if(w.current.getClip().name!=='leafroll'||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     for(const [i,{roll,mark,path,arrow}] of lanes.entries()){
       if(path.visible!==!!f.lanes[i])throw Error('lane');
       if(!path.visible){if(roll.visible||mark.visible||arrow.visible)throw Error('ghost');continue}
       if(mark.visible!==f.hot||arrow.visible===f.hot||roll.visible!==(f.hot||f.charge>.45))throw Error('visibility');
       const [lo,hi]=f.lanes[i];
       for(const o of f.hot?[path,mark]:[path])for(const j of [-1,1])for(const k of [-1,1]){
         o.localToWorld(v.set(.5*j,0,.5*k));
         const [x,z]=s.mPt(j===1?hi:lo,k===-1?f.v-f.d:(o===mark?f.v:f.end)+f.d);
         if(Math.hypot(v.x-x,v.z-z)>1e-5)throw Error('edge');
         v.project(h.cam);
         if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('offscreen '+v.toArray());
       }
     }
     return [f.hot,f.lanes[0][1],f.lanes.length,f.end];
   }
   s.startMonAtk('leafroll');
   const a=[.68,1.79,2.31,2.89,3.26].map(sample);
   for(const id of ['head','tail','arms']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('leafroll');
     a.push(sample(1.78),sample(2.85),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const a=[true,.48,2,11.31];
 assert.deepEqual(poses,[[false,.48,2,11.31],a,a,a,null,
   [true,-.61,2,11.31],[true,-.61,2,11.31],true,
   [true,-.61,2,7.44],null,true,[true,-.61,1,7.44],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q55.n,s.shards,s.mats.lw_horn,s.mats.lw_blade,s.mats.lw_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=maple]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.lw_tail]}),['maple',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB forest 3+4 mute leafroll break forge');
}finally{await browser.close()}
