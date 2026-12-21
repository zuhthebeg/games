import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8963/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('KilnPelican.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q63').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__bh);await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q63]');
 assert.equal(await p.locator('#heroName').textContent(),'노을사다새');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('gularCall');const call=n;
     a.sfx('clinkerFall');const both=n;
     a.sfx('ashGust');const pop=n;
     a.setSfxOn(false);a.sfx('clinkerFall');a.sfx('ashGust');return [call,both,pop,n];
   }finally{a.setSfxOn(true);AudioContext.prototype.createOscillator=osc}
 }),[4,6,8,8]);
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
     const f=s.kilnField(),{group,beds,lee,embers}=h.kilnFX;
     if(w.current.getClip().name!=='kilnwind'||group.visible!==!!f)throw Error('phase');
     if(!f)return null;
     if(embers.visible!==f.hot||lee.visible!==(f.stone&&f.gust))throw Error('FX');
     const arcs=f.gust?f.sectors:[[0,2*Math.PI,f.impact]];
     for(const [i,[bed]] of beds.entries()){
       if(bed.visible!==!!arcs[i])throw Error('arc');
       if(!bed.visible)continue;
       const [a,b,r]=arcs[i];
       for(const [j,angle] of [[1,a],[190,b]]){
         bed.localToWorld(v.fromBufferAttribute(bed.geometry.attributes.position,j));
         if(Math.hypot(v.x+f.scale*r*Math.sin(angle),v.z+f.scale*(r*Math.cos(angle)+(f.gust?0:f.rock)))>1e-5)throw Error('bounds');
       }
     }
     if(lee.visible)for(const j of [1,190]){
       lee.localToWorld(v.fromBufferAttribute(lee.geometry.attributes.position,j)).project(h.cam);
       if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('shelter offscreen');
     }
     return [+f.gust,+f.hot,arcs.length];
   }
   s.startMonAtk('kilnwind');
   const a=[.68,1.43,1.912,2.69,3.41,3.99].map(sample);
   for(const id of ['tail','arms','head']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('kilnwind');
     a.push(sample(2.12),sample(3.41),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 const warn=[0,0,1],first=[0,1,1];
 assert.deepEqual(poses,[warn,warn,first,[1,0,6],[1,1,6],null,
   first,[1,1,5],true,first,[1,1,3],true,null,null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q63.n,s.shards,s.mats.kp_horn,s.mats.kp_blade,s.mats.kp_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=afterglow]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.kp_tail]}),['afterglow',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB volcano 4+2+2 mute kilnwind break forge');
}finally{await browser.close()}
