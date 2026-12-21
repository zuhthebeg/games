import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8960/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('HourglassCamel.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q60').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q60]');
 assert.equal(await p.locator('#heroName').textContent(),'모래시계낙타');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('saltChime');const call=n;
     a.sfx('duneDraw');const both=n;
     a.sfx('duneCast');const pop=n;
     a.setSfxOn(false);a.sfx('duneDraw');a.sfx('duneCast');return [call,both,pop,n];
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
     const f=s.sandFlow(),{group,fans,dust}=h.dialFX;
     if(w.current.getClip().name!=='hourglass'||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     if(h.dialFX.arrows.visible===f.hot||dust.visible!==f.hot)throw Error('dust');
     for(const {sign,bed,crest} of fans){
       if(bed.visible!==(sign>0?f.plus:f.minus)||crest.visible!==(bed.visible&&f.hot))throw Error('fan');
       if(!bed.visible)continue;
       for(const mesh of [bed,crest]){
         if(!mesh.visible)continue;
         const a=mesh.geometry.attributes.position;
         for(let i=0;i<a.count;i++){
           mesh.localToWorld(v.fromBufferAttribute(a,i));
           const z=-v.z/f.scale,x=-v.x/f.scale,r=(f.out?x:z)*sign;
           if(Math.abs(Math.abs(f.out?z:x)-f.slope*r)>1e-5)throw Error('fan edge');
           if(mesh===crest&&Math.abs(r-(i<2?f.lo:f.hi))>1e-5)throw Error('moving lip');
           if(r<7&&Math.abs(v.project(h.cam).x)>=1)throw Error('near lip offscreen');
         }
       }
     }
     return [+f.out,+f.hot,+f.plus,+f.minus];
   }
   s.startMonAtk('hourglass');
   const a=[.68,1.43,2.12,2.69,3.41,3.99].map(sample);
   for(const id of ['tail','arms','head']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('hourglass');
     a.push(sample(2.12),sample(3.41),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const warn=[0,0,1,1],out=[1,1,1,1],front=[0,1,1,0];
 assert.deepEqual(poses,[warn,warn,[0,1,1,1],[1,0,1,1],out,null,
   front,out,true,front,null,true,null,null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q60.n,s.shards,s.mats.hc_horn,s.mats.hc_blade,s.mats.hc_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=saltdial]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.hc_tail]}),['saltdial',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB dune 2+2+2 mute hourglass break forge');
}finally{await browser.close()}
