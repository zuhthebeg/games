import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {createCanvasElement} from './canvas-stub.mjs';
import {MONSTERS} from '../js/data.js';
register('./offline-loader.mjs',import.meta.url);
globalThis.location={search:''};globalThis.document={hidden:false,createElement:createCanvasElement};globalThis.window={};
const {buildMonster}=await import('bh/models'),T=await import('three');
for(const id of ['bramble','legacy_frost','legacy_ember']){
 test(id+' painted surfaces follow break and gait pivots at every size',()=>{
  for(const size of [.8,1,1.25]){
   const g=buildMonster(id,size),k=MONSTERS[id].scale*size;
   const bb=new T.Box3().setFromObject(g.root,true);
   assert.ok(Math.abs(bb.min.y/k)<.04, 'floor '+bb.min.y/k);
   assert.ok(g.head.getObjectByName('wild-face'));
   assert.ok(g.jaw.getObjectByName('wild-jaw'));
   assert.equal(g.horns.length,2);
   for(const h of g.horns){assert.equal(h.parent,g.head);assert.ok(h.userData.breakable);}
   let calls=0,triangles=0;
   g.root.traverse(o=>{
    if(!o.isMesh)return;
    calls++;triangles+=o.geometry.index.count/3;
    const a=o.geometry.attributes;
    for(const attr of [a.position,a.normal,a.color].filter(Boolean))assert.ok(attr.array.every(Number.isFinite));
    if(o.material.vertexColors)assert.equal(a.color.count,a.position.count);
   });
   assert.ok(calls<30 && triangles<10000);
   for(const knee of g.knees)assert.ok(knee.getObjectByName('wild-foot'));
   assert.equal(g.tail[1].parent,g.tail[0]);assert.equal(g.tail.at(-1).children[0].name,'wild-tail');
   for(const w of g.wings)assert.ok(w.getObjectByName('ember-fan'));
  }
 });
}
