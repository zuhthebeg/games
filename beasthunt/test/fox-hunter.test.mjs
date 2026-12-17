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
