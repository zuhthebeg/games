import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8957/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('GaleQuill.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q57').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q57]');
 assert.equal(await p.locator('#heroName').textContent(),'풍금호저');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('reedFall');const call=n;
     a.sfx('reedSplit');const both=n;
     a.setSfxOn(false);a.sfx('reedSplit');return [call,both,n];
   }finally{a.setSfxOn(true);AudioContext.prototype.createOscillator=osc}
 }),[2,5,5]);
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
     const f=s.quillRows(),{group,lanes}=h.harrowFX;
     if(w.current.getClip().name!==(m.broke.tail?'hush':'harrow')||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     for(const {side,path,rim,rain} of lanes){
       const show=f.split||side===1;
       if(path.visible!==show||rim.visible!==show||rain.visible!==(show&&f.elapsed>-.16))throw Error('phase');
       if(!show)continue;
       if(rain.visible&&rain.count!==(f.reach>3?30:12))throw Error('count');
       for(const x of [-1,1])for(const z of [-1,1]){
         path.localToWorld(v.set(x,0,z));
         const u=f.x-x*f.reach*f.scale,w=f.z-(z*f.depth+side*f.gap)*f.scale;
         if(Math.hypot(v.x-u,v.z-w)>1e-5)throw Error('edge');
         v.project(h.cam);
         if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('offscreen '+v.toArray());
       }
     }
     return [+f.split,+f.hot,f.depth,f.reach];
   }
   s.startMonAtk('harrow');
   const a=[.68,1.79,2.31,3.03,3.51].map(sample);
   for(const id of ['head','arms','tail']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('harrow');
     a.push(sample(1.78),sample(2.96),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const a=[0,1,.63,5.36],b=[0,1,.63,2.16];
 assert.deepEqual(poses,[[0,0,1.23,5.36],[0,1,1.23,5.36],[1,0,1.23,5.36],[1,1,1.23,5.36],null,
   a,[1,1,.63,5.36],true,b,[1,1,.63,2.16],true,b,null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q57.n,s.shards,s.mats.gq_horn,s.mats.gq_blade,s.mats.gq_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=windcomb]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.gq_tail]}),['windcomb',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB cliff 2+3 mute harrow break forge');
}finally{await browser.close()}
