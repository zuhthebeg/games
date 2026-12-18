import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8938/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('ChordBat.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.filter(q=>q.id!=='q38').map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q38]');
 assert.equal(await p.locator('#heroName').textContent(),'종유익');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const poses=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion;
   Object.assign(s.p,{x:0,z:-6});Object.assign(m,{x:0,z:0,yaw:Math.PI});
   h.cy=0;h.updCam(1/60,true);h.cam.updateMatrixWorld();
   for(const c of [...s.mParts(),{x:4.89,y:1,z:-2},{x:-4.89,y:1,z:-2},{x:0,y:5.42,z:-1.6}]){
     const v=h.cam.position.clone().set(c.x,c.y??1.5,c.z).project(h.cam);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('part offscreen '+JSON.stringify(c));
   }
   function sample(t){
     m.t=t;h.syncModels(0);h.syncZones();
     const f=s.batCall(),lanes=h.batCones.filter(g=>g[0].visible);
     if(w.current.getClip().name!==(m.broke.head?'muted':'sonar')||lanes.length!==Number(!!f))throw Error('wrong pose');
     if(!f)return null;
     const o=lanes[0][0];
     if(o.scale.z!==f.reach || Math.abs(o.position.z-f.z)>.0001 ||
        o.rotation.y!==f.yaw||o.geometry.parameters.thetaLength!==2*f.angle||
        (o.material.opacity>.6)!==f.active)throw Error('wrong sound cone');
     return [f.active,f.echo,f.angle,f.reach];
   }
   s.startMonAtk('sonar');
   const a=[sample(1.08),sample(1.41),sample(2.1),sample(2.56),sample(3.41)];
   for(const id of ['arms','tail','head']){
     s.breakPart(id);h.breakVisual(id);s.startMonAtk('sonar');
     a.push(sample(1.57),sample(2.62),w.breaks.parts[id].tips.every(o=>!o.visible));
   }
   return a;
 });
 const normal=[true,false,.62,14],echo=[true,true,.62,14],thin=[true,false,.31,14],
       bounce=[true,true,.31,14],short=[true,false,.31,8];
 assert.deepEqual(poses,[[false,false,.62,14],normal,[false,true,.62,14],echo,null,
       thin,bounce,true,short,bounce,true,short,null,true]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q38={n:1,best:91};z.mats={cb_horn:2,cb_tail:2,cb_blade:2};z.shards=3200;localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-trom=echowing]');await p.waitForSelector('[data-tro=off]');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.tro.on,s.shards,s.mats.cb_tail]}),['echowing',0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt GLB sonar break forge');
}finally{await browser.close()}
