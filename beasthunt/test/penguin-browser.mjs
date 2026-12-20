import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8953/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('RimePenguin.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q53').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q53]');
 assert.equal(await p.locator('#heroName').textContent(),'쇄빙황제');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('shelfCrack');const call=n;
     a.sfx('iceRow');const both=n;
     a.setSfxOn(false);a.sfx('iceRow');return [call,both,n];
   }finally{a.setSfxOn(true);AudioContext.prototype.createOscillator=osc}
 }),[4,6,6]);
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
     const f=s.floeDrive();
     if(w.current.getClip().name!=='calving')throw Error('pose');
     for(const {group,side,trail,base,edge,crystal,arrow} of h.iceRails){
       if(group.visible!==!!f)throw Error('visibility');
       if(!f)continue;
       if(crystal.visible!==f.hot||arrow.visible!==(!f.hot&&f.outer>0))throw Error('phase');
       if(Math.abs(base.scale.x-f.width)>1e-6||Math.abs(base.scale.z-2*f.depth)>1e-6)throw Error('extent');
       if(Math.abs(trail.geometry.attributes.position.getX(6)-f.outer)>1e-5)throw Error('channel');
       for(const i of [-1,1])for(const j of [-1,1]){
         base.localToWorld(v.set(i*.5,0,j*.5));
         const [x,z]=s.mPt(side*(f.inner+(i+1)*f.width/2),f.z0+j*f.depth);
         if(Math.hypot(v.x-x,v.z-z)>1e-5)throw Error('corner');
         v.project(h.cam);
         if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('offscreen '+v.toArray());
       }
     }
     return f?[f.hot,f.open,f.width,Number(f.last.toFixed(2))]:null;
   }
   s.startMonAtk('calving');
   const a=[.68,1.31,1.71,2.31,2.69,3.26].map(sample);
   for(const id of ['head','tail','arms']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('calving');
     a.push(sample(1.78),sample(2.72),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 assert.deepEqual(poses,[[false,false,2.94,12.9],[false,false,2.94,12.9],[true,false,2.94,12.9],
   [true,true,2.94,12.9],[true,true,2.94,12.9],null,
   [true,false,1.82,12.9],[true,true,1.82,12.9],true,[true,false,1.82,9.6],null,true,[true,false,1.82,5.76],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q53.n,s.shards,s.mats.rp_horn,s.mats.rp_blade,s.mats.rp_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=austral]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.rp_tail]}),['austral',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB ice 4+2 mute calving break forge');
}finally{await browser.close()}
