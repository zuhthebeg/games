import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8971/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('LodestoneRhino.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q71').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__bh);await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q71]');
 assert.equal(await p.locator('#heroName').textContent(),'자철코뿔소');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('orePull');const call=n;
     a.sfx('oreCast');const both=n;

     a.setSfxOn(false);a.sfx('oreCast');return [call,both,n];
   }finally{a.setSfxOn(true);AudioContext.prototype.createOscillator=osc}
 }),[3,5,5]);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion;
   Object.assign(s.p,{x:0,z:-10});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of s.mParts()){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen '+JSON.stringify(c));
   }
   function sample(t){
     m.t=t;s.updMonAtk(1/60,10,Math.PI,0,0);h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();h.syncModels(0);h.syncZones();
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
     const f=s.oreField(),{group,lanes}=h.oreFX;
     if(w.current.getClip().name!=='polarity'||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     for(const [i,{bed,spot,stone,lip}] of lanes.entries()){
       const r=f.rocks[i];
       if([bed,spot,stone,lip].some(o=>o.visible!==!!r))throw Error('visibility');
       if(!r)continue;
       for(const o of [spot,lip]){
         const points=o.geometry.attributes.position;
         for(let j=0;j<points.count;j++){
           o.localToWorld(v.fromBufferAttribute(points,j));
           const x=-v.x/f.scale,z=-v.z/f.scale;
           if(Math.hypot(x-r.x,z-r.z)>f.radius+.0001)throw Error('bounds');
           v.project(h.cam);
           if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('offscreen '+v.toArray());
         }
       }
     }
     return [+f.hot,+f.out,f.rocks.length,f.radius];
   }
   s.startMonAtk('polarity');
   const a=[.53,1.19,1.91,2.64,3.14,3.65,4.12].map(sample);
   for(const id of ['tail','arms','head']){
     s.setMon('chase');m.z=0;s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('polarity');
     a.push(sample(1.51),sample(3.72),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const warn=[0,0,3,1.06];
 assert.deepEqual(poses,[warn,warn,warn,[1,0,3,1.06],[0,1,2,1.06],[1,1,2,1.06],null,
   [0,0,3,.58],[1,1,2,.58],true,[0,0,1,.58],[1,1,2,.58],true,[0,0,1,.58],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q71.n,s.shards,s.mats.lr_horn,s.mats.lr_blade,s.mats.lr_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=fluxhelm]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.lr_tail]}),['fluxhelm',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB volcano 3+2 mute polarity break forge');
}finally{await browser.close()}
