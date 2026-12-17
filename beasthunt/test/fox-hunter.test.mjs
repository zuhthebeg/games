import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
import {createCanvasElement} from './canvas-stub.mjs';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};globalThis.matchMedia=()=>({matches:false});
globalThis.document={hidden:false,createElement:createCanvasElement};globalThis.window={};
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
const path=n=>new URL('../assets/'+n,import.meta.url);
async function parse(n){const b=fs.readFileSync(path(n)),loader=new GLTFLoader();loader.register(()=>({name:'CPU_TEXTURE_PLACEHOLDER',loadTexture:async()=>new T.Texture()}));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}
const rig=await parse('hunter-arissa-db.glb');
GLTFLoader.prototype.loadAsync=async url=>String(url).includes('arissa')?rig:null;
const {buildHunter,syncHunterDb}=await import('bh/models');
const {WTYPES}=await import('bh/data');
for(const dye of ['none','eclipse','crimson'])test('white fox rig samples and detaches: '+dye,async()=>{
 const h=buildHunter('kt',12,8,dye,'tusks');await h.ready;
 const root=h.root.getObjectByName('white-fox');
 assert.ok(root?.getObjectByName('hunter-trophy'));
 assert.ok(h.root.getObjectByName('moon-reed'));
 let batches=0;root.traverse(o=>{if(o.isMesh&&o.geometry.attributes.color)batches++});
 assert.equal(batches,dye==='none'?22:33);
 const world=new T.Scene();world.add(h.root);
 for(const state of ['idle','guard','roll','charge','atk','drink','down','dead','idle']){
  for(let i=0;i<=12;i++){
   const p={weapon:'kt',state,t:i/12,x:20,z:-8,yaw:1.7,spin:0,inv:0,moving:0,cur:WTYPES.kt.heavy,combo:-1};
   assert.ok(syncHunterDb(p,h,.016,i/12));
   h.root.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(root,true);
   assert.ok(box.min.x>17&&box.max.x<23&&box.min.z>-11&&box.max.z<-5&&box.max.y<3.1,state);
  }
 }
 world.remove(h.root);assert.equal(h.skinState,'disposed');
});
test('dual blade appearance remains isolated',async()=>{
 const h=buildHunter('db',1,1);await h.ready;
 assert.equal(h.root.getObjectByName('white-fox'),undefined);assert.ok(h.db.blades.Left.children.length);h.dispose();
});
test('katana draw stays low, sweeps through the front and finishes high without popping',async()=>{
 const h=buildHunter('kt',1,1);await h.ready;new T.Scene().add(h.root);
 const pts=[];
 for(let i=-75;i<=30;i++){
  const p={weapon:'kt',state:i<0?'charge':'atk',t:i<0?(75+i)/60:i/60,x:0,z:0,yaw:0,spin:0,inv:0,moving:0,cur:WTYPES.kt.heavy,combo:-1,frac:1};
  syncHunterDb(p,h,1/60,i/60);h.root.updateMatrixWorld(true);
  if(i>=0)pts.push({...h.db.dance.tips.R.tip,hip:h.db.bones.Hips.getWorldPosition(new T.Vector3()).y});
 }
 const span=k=>Math.max(...pts.map(p=>p[k]))-Math.min(...pts.map(p=>p[k]));
 assert.ok(span('x')>3.6 && span('y')>1.75 && span('hip')>.24);
 assert.ok(pts[9].z>1.9);
 for(let i=1;i<pts.length;i++){
   const p=pts[i],q=pts[i-1];assert.ok(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<1);
 }
 h.dispose();
});
