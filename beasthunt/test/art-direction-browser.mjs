import assert from 'node:assert/strict';
import {QUESTS} from '../js/data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.argv[2]||'http://127.0.0.1:8823/beasthunt/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const [id,name,biome,low] of [['q23','MossStag','forest',1],['q14','GaleWing','cliff',0],['q17','SourceLantern','abyss',1]]){
  const p=await browser.newPage({viewport:{width:390,height:760},hasTouch:true,locale:'ko-KR'});
  const errors=[],urls=[];
  p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
  p.on('response',r=>{if(r.url().includes(name+'.glb'))urls.push([r.status(),r.url().split('?')[1]])});
  await p.addInitScript(clears=>localStorage.setItem('beasthunt_save_v1',JSON.stringify({
    v:1,weapon:'gs',w:{gs:12,db:12,bow:12,ln:12,hm:12},armor:12,open:[],clears,mats:{},shards:0
  })),Object.fromEntries(QUESTS.slice(0,QUESTS.findIndex(q=>q.id===id)).map(q=>[q.id,{n:1,best:61}])));
  await p.goto(base+'?lowfx='+low,{waitUntil:'domcontentloaded'});
  await p.tap('#title'); await p.waitForSelector('#quests .sel[data-q='+id+']');
  await p.tap('#depart');
  await p.waitForFunction(()=>window.__bh?.hunt?.G?.status==='ready'&&__bh.input.enabled&&__bh.hunt.H.ease?.joints.length);
  const res=await p.evaluate(biome=>{
    const h=__bh.hunt,g=h.G.motion,rim=h.arena.group.getObjectByName('habitat-'+biome);
    const visible=[];
    for (const elem of ['thunder','ice','crystal','fire','poison']){
      h.elemFx.proc({elem,delay:.12,dur:.8,grade:3,n:1,playerId:'ally'});
      h.elemFx.update(.14);
      if(h.elemFx.blooms.get(elem)?.mesh.visible)visible.push(elem);
    }
    h.r.render(h.scene,h.cam);
    const summary=[h.r.info.render.calls,h.r.info.render.triangles];
    const pose={...h.p,x:0,z:0,yaw:0,state:'idle',spin:0,moving:1};
    h.syncHunter(pose,h.H,1/60);
    pose.yaw=Math.PI; h.syncHunter(pose,h.H,1/60);
    const turn=h.H.root.rotation.y;
    pose.moving=0;
    for(let i=0;i<16;i++)h.syncHunter(pose,h.H,1/60);
    const settled=h.H.root.rotation.y;
    return {joints:h.H.ease.joints.length,turn,settled,visible,summary,mesh:!!g.model.getObjectByName('Mantle_Head'),rim:rim?.geometry.index.count,gl:h.r.getContext().getError()};
  },biome);
  console.log(id,urls,res);
  assert.ok(urls.some(([status])=>status===200));
  assert.ok(res.turn>0 && res.turn<Math.PI && Math.abs(res.settled-Math.PI)<.0001);
  assert.ok(res.mesh&&res.rim&&res.visible.length===5); assert.equal(res.gl,0);
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log('PASS art, 3 hunts, motion, 5 elements');
}finally{await browser.close()}
