import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8965/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('ReedDarter.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q65').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__bh);await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q65]');
 assert.equal(await p.locator('#heroName').textContent(),'비단왕잠자리');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('reedBuzz');const call=n;
     a.sfx('reedPop');const both=n;

     a.setSfxOn(false);a.sfx('reedPop');return [call,both,n];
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
     const f=s.skipField(),{group,bed,rim,pulse,spark}=h.skipFX;
     if(w.current.getClip().name!=='skimmer'||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     if(rim.count!==bed.count||pulse.count!==bed.count||bed.count!==f.marks.length||spark.count!==f.marks.filter(a=>a.i===f.beat).length)throw Error('FX');
     const matrix=bed.matrix.clone();
     for(const [i,{x,z,r}] of f.marks.entries()){
       bed.getMatrixAt(i,matrix);
       for(const sign of [-1,1]){
         bed.localToWorld(v.set(sign,0,0).applyMatrix4(matrix));
         if(Math.hypot(v.x+f.scale*(x+sign*r),v.z+f.scale*z)>1e-5)throw Error('bounds');
       }
     }
     for(const x of [-2.2,0,2.2]){
       v.set(x*f.scale,0,-6.5*f.scale).project(h.cam);
       if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('safe step offscreen');
     }
     return [+f.hot,bed.count];
   }
   s.startMonAtk('skimmer');
   const a=[.52,1.51,1.91,2.11,2.44,2.87,3.61].map(sample);
   for(const id of ['tail','arms','head']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('skimmer');
     a.push(sample(1.51),sample(1.91),sample(2.44),sample(2.87),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const warn=[0,9],hit=[1,9];
 assert.deepEqual(poses,[warn,warn,hit,[0,6],[1,6],[1,3],null,
   [0,6],[1,6],[1,3],null,true,[0,2],[1,2],[1,1],null,true,null,null,null,null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q65.n,s.shards,s.mats.rd_horn,s.mats.rd_blade,s.mats.rd_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=reedpin]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.rd_tail]}),['reedpin',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB swamp 3+4 mute skimmer break forge');
}finally{await browser.close()}
