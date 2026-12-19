import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8951/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('HarpSteed.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q51').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q51]');
 assert.equal(await p.locator('#heroName').textContent(),'파현해마');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 assert.deepEqual(await p.evaluate(async()=>{
   const a=await import('bh/audio'),osc=AudioContext.prototype.createOscillator;
   let n=0;AudioContext.prototype.createOscillator=function(){n++;return osc.call(this)};
   try{
     a.initAudio();a.sfx('harpCall');const call=n;
     a.sfx('harpReply');const both=n;
     a.setSfxOn(false);a.sfx('harpReply');return [call,both,n];
   }finally{a.setSfxOn(true);AudioContext.prototype.createOscillator=osc}
 }),[4,7,7]);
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
     const f=s.tideStrings();
     if(w.current.getClip().name!==(m.broke.arms?'unplugged':'arpeggio'))throw Error('pose');
     for(const [i,{strip,wire,wave,borders}] of h.loomFX.entries()){
       const d=f?.offsets[i];
       if(strip.visible!==(d!=null)||wire.visible!==strip.visible||wave.visible!==(d!=null&&f.hot)||
          !borders.every(o=>o.visible===strip.visible))throw Error('visibility');
       if(d==null)continue;
       if(Math.abs(strip.scale.x-2*f.r)>1e-5||Math.abs(strip.scale.y-f.far+f.near)>1e-5)throw Error('width');
       for(const x of [d-f.r,d+f.r])for(const z of [f.near,f.far]){
         v.set(-x,.074,-z).project(h.cam);
         if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('offscreen '+v.toArray());
       }
     }
     return f?[f.hot,f.beat,Number((f.r/s.def.scale).toFixed(2)),Math.round(f.far/s.def.scale*10)]:null;
   }
   s.startMonAtk('arpeggio');
   const a=[1.32,1.81,2.47,2.67,2.87,3.06].map(sample);
   for(const id of ['tail','head','arms']){
     s.hitMonster(id,3100,0,0,1);h.breakVisual(id);s.startMonAtk('arpeggio');
     a.push(sample(1.81),sample(2.72),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   s.hitMonster('body',m.maxHp*2,0,0,1);
   return a;
 });
 assert.deepEqual(poses,[[false,0,.91,115],[true,0,.91,115],[false,1,.91,115],[true,1,.91,115],[true,1,.91,115],null,
       [true,0,.91,70],[true,1,.91,70],true,[true,0,.51,70],[true,1,.51,70],true,[true,0,.51,70],null,true]);
 await p.waitForSelector('#result.win');
 const loot=await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.clears.q51.n,s.shards,s.mats.hs_horn,s.mats.hs_blade,s.mats.hs_tail]});
 assert.deepEqual(loot.slice(2),[2,2,2]);assert.equal(loot[0],1);
 await p.tap('#resBack');await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=lyre]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.hs_tail]}),['lyre',loot[1]-3200,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB harp 4+3 mute arpeggio break forge');
}finally{await browser.close()}
