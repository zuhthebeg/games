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
 p.on('response',r=>{if(r.url().includes('InkSepia.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q58').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q58]');
 assert.equal(await p.locator('#heroName').textContent(),'묵필갑오징어');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('inkDraw');const call=n;
     a.sfx('inkJet');const both=n;
     a.setSfxOn(false);a.sfx('inkJet');return [call,both,n];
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
     const f=s.inkStroke(),{group,path,pool,spray,crest}=h.inkFX;
     if(w.current.getClip().name!=='inkwash'||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     if(pool.visible!==f.hot||crest.visible!==f.hot||spray.visible!==f.hot)throw Error('hot');
     for(const mesh of f.hot?[path,pool]:[path]){
       const a=mesh.geometry.attributes.position;
       for(let i=0;i<a.count;i++){
         mesh.localToWorld(v.fromBufferAttribute(a,i));
         const z=-v.z/f.scale,x=-v.x/f.scale;
         if(Math.abs(x-s.inkX(z)-(i%2?1:-1)*f.half)>1e-5)throw Error('edge');
         const [lo,hi]=mesh===path?[f.front,f.end]:[f.back,f.front];
         if(z<lo-1e-5||z>hi+1e-5)throw Error('length');
         v.project(h.cam);
         if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('offscreen '+v.toArray());
       }
     }
     return [+f.hot,+(f.front-f.back).toFixed(2),f.half,f.end];
   }
   s.startMonAtk('inkwash');
   const a=[.68,1.43,2.16,2.77,3.21,3.77].map(sample);
   for(const id of ['head','arms','tail']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('inkwash');
     a.push(sample(2.23),sample(3.04),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const warn=[0,0,2.23,14.8],hot=[1,2.4,2.23,14.8],short=[1,1.12,2.23,14.8],thin=[1,1.12,.97,14.8];
 assert.deepEqual(poses,[warn,warn,hot,hot,hot,null,short,short,true,thin,thin,true,[1,1.12,.97,8.8],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q58.n,s.shards,s.mats.is_horn,s.mats.is_blade,s.mats.is_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=inkbrush]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.is_tail]}),['inkbrush',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB abyss 2+3 mute inkwash break forge');
}finally{await browser.close()}
