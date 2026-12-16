import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
const T=await import('three'), {PetView}=await import('../js/pet-view.js');
const {PETS}=await import('../js/pets.js');
const pet=(id,k)=>({id,k,x:0,z:0,yaw:0,st:'idle',t:0});
for(const k of Object.keys(PETS)) test(k+' whelp has a grounded, independent pose and bounded render cost',()=>{
  const v=new PetView(new T.Scene()), row=pet(0,k);
  v.update([row],0);
  const actor=v.pets.get(0).actor, r=actor.root;
  const box=()=>{ r.updateMatrixWorld(true); return new T.Box3().setFromObject(r,true); };
  assert.ok(Math.abs(box().max.y-PETS[k].h)<.08);
  assert.ok(k==='lantern'?box().min.y>.05:Math.abs(box().min.y)<.001);
  let count=0,triangles=0;
  r.traverse(o=>{if(o.isMesh){count++;triangles+=o.geometry.index.count/3;}});
  assert.ok(count<=10&&triangles<13000);
  for(const [st,mv] of [['move'],['atk',k==='reaper'?'bite':'zap'],['cast',({lantern:'heal',reaper:'combo',pangolin:'skill'})[k]],['down'],['idle']]){
    for(let i=0;i<=24;i++){
      const snapshot=Object.freeze({...row,st,mv,t:i/20});
      v.update([snapshot],.05,true);
      assert.ok(box().min.y>=-.001,st);
    }
    if(st==='down')assert.ok(r.getObjectByName('blink').scale.y<.1);
    if(st==='idle')assert.ok(r.getObjectByName('bounce').scale.y>.99);
  }
  v.dispose(); assert.equal(v.scene.children.length,0);
});
test('party whelps do not share a pose and release replaced geometry',()=>{
  const v=new PetView(new T.Scene()),rows=['lantern','reaper','pangolin','reaper'].map((k,id)=>pet(id,k));
  rows[1].st='down';v.update(rows,.1,true);
  const first=v.pets.get(1).actor.root;
  assert.notEqual(first.getObjectByName('blink').scale.y,v.pets.get(3).actor.root.getObjectByName('blink').scale.y);
  let disposed=false;
  first.getObjectByName('face').children.find(o=>o.isMesh).geometry.addEventListener('dispose',()=>disposed=true);
  rows[1].k='lantern';v.update(rows,.1,true);assert.ok(disposed);assert.equal(first.parent,null);
  v.update([],.1);assert.equal(v.scene.children.length,0);
});
