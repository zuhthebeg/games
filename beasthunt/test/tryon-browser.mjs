import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://127.0.0.1:19874/beasthunt/';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
for(const [wt,w,h] of [['gs',390,844],['ln',320,670],['bow',768,960],['db',1280,800],['kt',390,800],['hm',844,390]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,locale:'ko-KR'}),p=await ctx.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.text().startsWith('[beasthunt]'))errors.push(e.text())});
 p.setDefaultTimeout(16000);
 await p.addInitScript(wt=>{const key='beasthunt_save_v1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:1,weapon:wt,w:{gs:1,db:1,bow:1,hm:1,ln:1,kt:1},armor:1,clears:{q12:{n:1}},tro:{own:['crown','sundog'],on:''},shards:300,mats:{}}))},wt);
 await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded',timeout:35000});await p.waitForFunction(()=>window.__bh);
 await p.evaluate(async()=>{
   const T=await import('three'),orig=T.Scene.prototype.onAfterRender;
   window.fits=[];
   T.Scene.prototype.onAfterRender=function(renderer,scene,cam){
     orig.call(this,renderer,scene,cam);
     if(!cam.isOrthographicCamera || !document.querySelector('#tryView'))return;
     const g=scene.getObjectByName('hunter-trophy');if(!g)return;
     const cv=renderer.domElement.getBoundingClientRect(),r=document.querySelector('#tryView').getBoundingClientRect();
     let minX=1e6,maxX=0,minY=1e6,maxY=0;
     const v=new T.Vector3();g.traverse(o=>{if(!o.isMesh)return;
       const a=o.geometry.attributes.position;
       for(let i=0;i<a.count;i++){
         v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).project(cam);
         const x=cv.x+(1+v.x)*cv.width/2,y=cv.y+(1-v.y)*cv.height/2;
         minX=Math.min(x,minX);minY=Math.min(y,minY);maxX=Math.max(x,maxX);maxY=Math.max(y,maxY)
       }
     });
     const outside=Math.max(r.left-minX,r.top-minY,maxX-r.right,maxY-r.bottom);
     const cast=new T.Raycaster();
     let hits=0,total=0;
     if(g.userData.id==='crown'&&!fits.length){
       const shapes=[];scene.traverseVisible(o=>{if(o.isMesh)shapes.push(o)});
       g.traverse(o=>{if(o.geometry?.type!=='OctahedronGeometry')return;
         total++;cast.setFromCamera(o.getWorldPosition(v).project(cam),cam);
         const obj=cast.intersectObjects(shapes,false)[0]?.object;
         if(obj?.name==='trophy-piece')hits++;
       });
     }
     fits.push({id:g.userData.id,outside:Math.round(outside),span:Math.round(maxX-minX),calls:renderer.info.render.calls,hits,total});
   };
 });
 const tap=s=>p.locator(s).first().tap();
 await tap('#title');await tap('#tabForge');await tap('[data-bench=trophy]');
 const before=await p.evaluate(()=>JSON.stringify(__bh.save));
 await tap('[data-try=crown]');await p.waitForSelector('#tryOn[data-loaded="1"]',{timeout:30000});
 const fit=await p.evaluate(()=>fits[0]); console.log(wt,w,JSON.stringify(fit));
 assert.ok(fit.hits>=2&&fit.total===7&&fit.span>28&&fit.outside<=1);
 const ov=await p.evaluate(()=>['#tryOn','#panelForge'].map(s=>{const el=document.querySelector(s);return el.scrollWidth-el.clientWidth}));
 assert.ok(ov.every(x=>x<=2),JSON.stringify(ov));
 const rect=await p.locator('#tryView').boundingBox();
 const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+86,y+15,{steps:4});await p.mouse.up();
 await p.waitForFunction(()=>fits.length>=2);
 await tap('#tryTurn');await tap('#tryZoom');await tap('#tryNext');assert.ok(await p.isDisabled('#tryWear'));
 await tap('#tryClose');assert.equal(before,await p.evaluate(()=>JSON.stringify(__bh.save)));
 await tap('[data-try=crown]');await p.waitForSelector('#tryOn[data-loaded="1"]');
 if(wt==='gs'){
   await p.evaluate(async()=>{
     for(let i=0;i<49;i++){
       document.querySelector('#tryNext').click();
       await new Promise(r=>requestAnimationFrame(r));
     }
   });
   const all=await p.evaluate(()=>fits.slice(-49));
   assert.equal(new Set(all.map(a=>a.id)).size,49);
   assert.deepEqual(all.filter(f=>f.outside>1),[]);
 }
 await tap('#tryWear');await p.waitForFunction(()=>__bh.save.tro.on==='crown');
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('beasthunt_save_v1')).tro.on),'crown');
 await tap('#depart');await p.waitForFunction(()=>__bh.hunt?.G.status==='ready'&&__bh.hunt.H.root.getObjectByName('hunter-trophy'),null,{timeout:32000});
 const placed=await p.evaluate(async()=>{
    const T=await import('three'),r=__bh.hunt.H.root;
    r.updateMatrixWorld(true);const g=r.getObjectByName('hunter-trophy');
    const bone=k=>r.getObjectsByProperty('isBone',true).find(o=>o.name.endsWith(k)).getWorldPosition(new T.Vector3());
    const center=new T.Box3().setFromObject(g,true).getCenter(new T.Vector3());
    return {id:g.userData.id,above:Math.round(1000*(center.y-bone('Head').y)),chest:Math.round(1000*(center.y-bone('Spine2').y))};
 });
 console.log(wt,placed,errors.slice(0,2));assert.ok(placed.above>90&&placed.chest>250&&placed.id==='crown');
 assert.deepEqual(errors,[]);await ctx.close();
}
} finally {await b.close()}
