import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8946/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('AmberEater.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q46').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q46]');
 assert.equal(await p.locator('#heroName').textContent(),'호박핥개');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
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
     const f=s.resinThread(),o=h.filament[0];
     if(w.current.getClip().name!==(m.broke.tail?'sheared':m.sap.side<0?'southpaw':'resin')||o.visible!==!!f)throw Error('wrong pose');
     if(!f)return null;
     if(o.geometry.drawRange.count!==6*(f.rows.length-1)||o.rotation.y!==f.yaw)throw Error('bounds');
     for(const layer of h.filament){
       if(layer.geometry.drawRange.count>layer.geometry.index.count)throw Error('overflow');
     }
     const pos=o.geometry.attributes.position;
     for(let i=0;i<f.rows.length-1;i++){
       if(Math.abs(pos.getX(i*4)-f.rows[i]+f.half)+Math.abs(pos.getX(i*4+3)-f.rows[i+1]-f.half)>.001||
          pos.getZ(i*4)!==f.back+i*f.step||pos.getZ(i*4+3)!==f.back+(i+1)*f.step)throw Error('wrong bow');
     }
     return [f.hot,f.beat,f.half];
   }
   s.startMonAtk('resin');
   const a=[1.32,1.81,2.47,2.92,3.21].map(sample);
   for(const id of ['arms','head','tail']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('resin');
     a.push(sample(1.81),sample(2.92),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 assert.deepEqual(poses,[[false,0,1.9],[true,0,1.9],[false,1,1.32],[true,1,1.32],null,
       [true,0,1.9],[true,1,.66],true,[true,0,.85],[true,1,.66],true,[true,0,.85],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q46.n,s.shards,s.mats.ae_horn,s.mats.ae_blade,s.mats.ae_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=copal]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.ae_tail]}),['copal',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB resin break forge');
}finally{await browser.close()}
