import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8821/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
 p.setDefaultTimeout(20000);
 p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
 p.on('response',r=>{if(r.url().includes('EclipseMoth.glb'))console.log('GLB',r.status())});
 await p.addInitScript(clears=>{if (!localStorage.beasthunt_save_v1) localStorage.beasthunt_save_v1=JSON.stringify({v:1,weapon:'gs',w:{gs:15,db:15,bow:15,ln:15,hm:15},armor:15,open:[],clears,mats:{},shards:0})},Object.fromEntries(QUESTS.slice(0,-1).map(q=>[q.id,{n:1,best:61}])));
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
 await p.tap('#title');await p.waitForSelector('#quests .sel[data-q=q23]');
 assert.equal(await p.locator('#heroName').textContent(),'월식나방');
 await p.tap('#depart');
 await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled);
 const result=await p.evaluate(()=>{
   const h=__bh.hunt,s=h.sim,m=s.m,w=h.G.motion;
   const poses=[];
   for(const key of ['eclipse','shuttle']){
     delete m.zones;s.startMonAtk(key);
     for(let i=0;i<100&&!m.zones;i++)s.step({});
     h.syncZones(); w.sync(m,1/60);
     poses.push([w.current.getClip().name,!!h.umbra.visible,m.zones?.length]);
     if(key==='eclipse'){
       s.updZones(1.04);h.syncZones();poses.push([m.zones[0].k,h.zonePool[0].d.visible]);
       s.breakPart('arms');h.syncZones();poses.push([m.broke.arms,h.zonePool[0].d.visible]);
     }
   }
   return poses;
 });
 assert.deepEqual(result,[['eclipse',true,1],['pupil',true],[true,false],['shuttle',false,13]]);
 await p.evaluate(()=>{const z=__bh.save;z.clears.q23={n:1,best:91};z.mats={y_tail:2,y_blade:2,y_gem:1};localStorage.beasthunt_save_v1=JSON.stringify(z)});
 await p.reload({waitUntil:'domcontentloaded'});await p.tap('#tabForge');await p.tap('[data-fk=armor]');
 await p.tap('[data-weave=moon]');await p.waitForSelector('[data-dye=eclipse].on');
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.beasthunt_save_v1);return [s.dye,s.moonSilk,s.mats.y_blade,s.mats.y_tail,s.mats.y_gem]}),['eclipse',true,0,0,0]);
 assert.deepEqual(errors,[]);console.log('PASS 390 hunt, GLB, eclipse, break, shuttle and forge');
}finally{await browser.close()}
