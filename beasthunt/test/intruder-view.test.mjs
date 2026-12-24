// The intruder and the held quarry drawn on the real models: finite, on the ground, facing each other.
import {createCanvasElement} from './canvas-stub.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {register} from 'node:module';register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:8,height:8});globalThis.location={search:''};globalThis.document={hidden:false,createElement:createCanvasElement};globalThis.window={};
const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=async function(url){const name=decodeURIComponent(String(url).split('?')[0].split('/').pop());const b=fs.readFileSync(new URL('../assets/monsters/'+name,import.meta.url));return new Promise((ok,no)=>this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',ok,no));};
const {IntruderView,quarryView}=await import('../js/intruder-view.js');const {buildMonster}=await import('bh/models');const {MONSTERS}=await import('bh/data');
const {INTRUDE,INTRUDERS,BEATS,startIntrude,lockIntrude,leaveIntrude,intruderGone,brawling,provoke,nextAct,actOver,fellIntruder,flinchIntruder}=await import('../js/intruder.js');
const {bramblePose}=await import('../js/bramble-motion.js'),{emberPose}=await import('../js/emberhorn-motion.js'),{frostPose}=await import('../js/frostmane-motion.js');
function bounds(root){root.updateMatrixWorld(true);const box=new T.Box3(),v=new T.Vector3();root.traverse(o=>{if(o.isMesh){const n=o.geometry.attributes.position.count,k=Math.max(1,n>>9);for(let i=0;i<n;i+=k){o.getVertexPosition(i,v);box.expandByPoint(v.applyMatrix4(o.matrixWorld));}}});return box;}
const quarry=(o={})=>({x:3,y:0,z:-4,yaw:0,spin:0,walk:0,moving:0,state:'chase',t:0,dur:0,hp:50,maxHp:100,broke:{},enr:false,...o});
const visit=(k,f,m,step,each)=>{const iv=m.iv=startIntrude(k,m,{x:3,z:-14},50);let last=null;
  for(let i=0;i<60*20;i+=step){iv.t+=step/60;if(iv.c==null&&iv.t>INTRUDE.ready){lockIntrude(iv,m,5);m.state='flinch';m.hold='brawl';m.dur=9;}
    if(iv.c!=null&&iv.e==null&&iv.t-iv.c-INTRUDE.wind-iv.d>=BEATS.at(-1)){iv.f=f;leaveIntrude(iv,m,f,50);m.state=f==='l'?'topple':'chase';m.hold=undefined;}
    if(intruderGone(iv))return;each(iv,last);last=structuredClone(iv);}
  assert.fail(k+' never left');};
for(const [biome,list] of Object.entries(INTRUDERS))test('intruders of '+biome+': whole visit on the real model',async()=>{
  for(const k of list){const sc=new T.Scene(),V=new IntruderView(sc,k);await V.G.ready;assert.ok(V.ready,k+' '+V.G.error);
    const m=quarry(),phases=new Set(),h=MONSTERS[k].dims.h*2*MONSTERS[k].scale;let n=0;
    visit(k,k.length%2?'l':'w',m,9,(iv,prev)=>{const p=V.update(prev,iv,m,m,1,.15);if(p)phases.add(p);const b=bounds(V.G.root),v=[...b.min.toArray(),...b.max.toArray()];assert.ok(v.every(Number.isFinite),k);assert.ok(b.max.y-b.min.y<h*2,k+' height '+(b.max.y-b.min.y)+' '+V.m.state+' '+V.m.ak);
      if(V.G.root.position.y<.01&&V.G.root.scale.x===1)assert.ok(b.min.y>-.9&&b.min.y<1.6,k+' floor '+b.min.y+' '+V.m.state+' '+V.m.ak+' '+iv.t);n++;});
    assert.ok(n>60);assert.deepEqual([...phases].filter(p=>p!=='in'),['land','clash',k.length%2?'l':'w']);V.dispose();assert.equal(sc.children.length,0,k+' leaves nothing behind');}
});
test('every elite quarry plays its half of the fight on its own model',async()=>{
  const {ELITE_QUESTS}=await import('bh/data');
  for(const id of new Set(ELITE_QUESTS.map(q=>q.mon))){const G=buildMonster(id,1);await G.ready;const m=quarry(),d=MONSTERS[id].dims,h=d.h*2*MONSTERS[id].scale;let atk=0,hit=0;
    visit('jade','w',m,12,iv=>{if(!brawling(iv))return;const q=quarryView(m,id);assert.ok(q&&q.state!==undefined,id);if(q.state==='atk')atk++;if(q.state==='flinch')hit++;assert.equal(m.state,'flinch','the sim state is untouched');
      if(id==='warrok')return;
      if(G.motion)G.motion.sync(q,.2,.85);else ({bramble:bramblePose,legacy_ember:emberPose,legacy_frost:frostPose})[id](G,q,d,iv.t,null,.85);
      const b=bounds(G.root);assert.ok([...b.min.toArray(),...b.max.toArray()].every(Number.isFinite),id);assert.ok(b.max.y-b.min.y<h*3,id+' '+(b.max.y-b.min.y)/h);});
    assert.ok(atk>=4&&hit>=2,id+' '+atk+' '+hit);G.dispose?.();}
});

test('a hunted intruder on its real model: every move finite, standing, and down when it falls',async()=>{
  for(const k of Object.values(INTRUDERS).flat()){
    const sc=new T.Scene(),V=new IntruderView(sc,k);await V.G.ready;const m=quarry(),d=MONSTERS[k],iv=m.iv=startIntrude(k,m,{x:3,z:-14},50),h=d.dims.h*2*d.scale;iv.hp=iv.mhp=100;iv.t=3;
    const foe={id:'p1',x:iv.lx+4,z:iv.lz};provoke(iv,m,foe);const seen=new Set(),phases=new Set();let last=null,tall=0;
    for(let i=0;i<260;i++){iv.t+=.1;if(i===120)flinchIntruder(iv,m,foe);if(i===200)fellIntruder(iv,m);
      if(!iv.dead&&actOver(iv)){if(i%40<8)foe.x=-foe.x;nextAct(iv,m,foe,d,false,(x,z)=>({x,z}));}
      seen.add(iv.act.k);if(intruderGone(iv))break;const p=V.update(last,iv,m,m,1,.1);if(p)phases.add(p);last=structuredClone(iv);
      if(i%3)continue;const b=bounds(V.G.root),v=[...b.min.toArray(),...b.max.toArray()];assert.ok(v.every(Number.isFinite),k+iv.act.k);assert.ok(b.max.y-b.min.y<h*2.1,k+' '+iv.act.k+' '+(b.max.y-b.min.y)/h);
      if(iv.dead){if(iv.t-iv.act.t0>3.2&&iv.t-iv.act.t0<3.9)assert.ok(b.max.y-b.min.y<tall*1.02,k+' lies down');}else tall=Math.max(tall,b.max.y-b.min.y);
      if(V.G.root.scale.x===1)assert.ok(b.min.y>-1&&b.min.y<1.7,k+' floor '+iv.act.k+' '+b.min.y);}
    for(const a of ['roar','bite','flinch','die'])assert.ok(seen.has(a),k+' '+a+' '+[...seen]);assert.deepEqual([...phases],['prov','dead']);V.dispose();assert.equal(sc.children.length,0);
  }
});
