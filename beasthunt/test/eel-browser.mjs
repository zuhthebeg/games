import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8967/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('LanternEel.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q67').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__bh);await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q67]');
 assert.equal(await p.locator('#heroName').textContent(),'등롱장어');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('eelDraw');const call=n;
     a.sfx('eelBite');a.sfx('eelGulp');const both=n;

     a.setSfxOn(false);a.sfx('eelBite');return [call,both,n];
   }finally{a.setSfxOn(true);AudioContext.prototype.createOscillator=osc}
 }),[3,9,9]);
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
     const f=s.mawField(),{group,teeth,sectors,pool}=h.mawFX;
     if(w.current.getClip().name!==(m.broke.tail?'ebb':'undertow')||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     if(pool.visible!==f.throat||teeth.count!==(f.throat?0:16*(+f.head+ +f.arms)))throw Error('FX');
     for(const [i,{bed}] of sectors.entries()){
       if(bed.visible!==(!f.throat&&(i%2?f.head:f.arms)))throw Error('missing teeth');
     }
     for(const o of [pool,...sectors.map(x=>x.bed)])if(o.visible){
       const points=o.geometry.attributes.position;
       for(let i=0;i<points.count;i++){
         o.localToWorld(v.fromBufferAttribute(points,i));
         const d=Math.hypot(v.x/f.scale/f.rx,(v.z/f.scale+f.center)/f.rz);
         if(Math.min(Math.abs(d-f.inner),Math.abs(d-(f.throat?0:1)))>1e-5)throw Error('bounds');
         v.project(h.cam);
         if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('offscreen '+v.toArray());
       }
     }
     return [+f.hot,teeth.count];
   }
   s.startMonAtk('undertow');
   const a=[.52,1.61,1.91,2.11,2.44,3.19,3.61].map(sample);
   for(const id of ['arms','tail','head']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('undertow');
     a.push(sample(1.51),sample(1.91),sample(2.44),sample(3.19),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const warn=[0,32],hit=[1,32];
 assert.deepEqual(poses,[warn,warn,hit,hit,[0,0],[1,0],null,
   [0,16],[1,16],[0,0],[1,0],true,[0,16],[1,16],null,null,true,null,null,null,null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q67.n,s.shards,s.mats.ge_horn,s.mats.ge_blade,s.mats.ge_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=lurepin]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.ge_tail]}),['lurepin',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB abyss 3+4+2 mute undertow break forge');
}finally{await browser.close()}
