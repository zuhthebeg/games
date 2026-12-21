import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8964/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('FrostLooper.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q64').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__bh);await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q64]');
 assert.equal(await p.locator('#heroName').textContent(),'서리자벌레');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('silkDraw');const call=n;
     a.sfx('silkSnap');const both=n;

     a.setSfxOn(false);a.sfx('silkSnap');return [call,both,n];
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
     const f=s.silkField(),{group,bed,edge,cord,knots}=h.silkFX;
     if(w.current.getClip().name!=='diamond'||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     if(knots.count!==4*bed.count||edge.count!==2*bed.count||cord.count!==bed.count||bed.count!==f.threads.length)throw Error('FX');
     const matrix=bed.matrix.clone();
     for(const [i,{side,offset,span}] of f.threads.entries()){
       bed.getMatrixAt(i,matrix);
       for(const x of [-.5,.5])for(const z of [-.5,.5]){
         bed.localToWorld(v.set(x,0,z).applyMatrix4(matrix));
         const u=2*span*x,d=offset+2*z*f.half;
         if(Math.hypot(v.x+f.scale*(u+side*d)*Math.SQRT1_2,v.z+f.scale*(d-side*u)*Math.SQRT1_2)>1e-5)throw Error('bounds');
       }
     }
     for(const x of [-3,0,3]){
       v.set(x*f.scale,0,-6*f.scale).project(h.cam);
       if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('safe cell offscreen');
     }
     return [+f.hot,bed.count];
   }
   s.startMonAtk('diamond');
   const a=[.68,1.43,1.912,2.41,2.69,3.41].map(sample);
   for(const id of ['tail','arms','head']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('diamond');
     a.push(sample(2.12),sample(2.41),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const warn=[0,10],hit=[1,10];
 assert.deepEqual(poses,[warn,warn,warn,hit,hit,null,
   [0,6],[1,6],true,[0,4],[1,4],true,null,null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q64.n,s.shards,s.mats.fl_horn,s.mats.fl_blade,s.mats.fl_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=rimeveil]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.fl_tail]}),['rimeveil',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB snow 3+4 mute diamond break forge');
}finally{await browser.close()}
