import test from 'node:test';
import assert from 'node:assert/strict';
import './monster-weapon-fixture.mjs';
const {buildArena}=await import('../js/models.js');

// bh370 arena-only baselines: indexed + unindexed, multiplied by instance count.
const limits={
  forest:[35302,17360,9],snow:[23084,15142,9],volcano:[20080,13640,8],
  crystal:[22212,14706,9],swamp:[23912,15556,9],cliff:[31828,15510,9],
  dune:[21120,14174,8],shore:[23156,15226,10],abyss:[38308,17650,10]
};
for(const [biome,[full,reduced,batches]] of Object.entries(limits)){
  for(const low of [false,true]) test(biome+' landscape: flat hunt disk, scenery and budget, low='+low,()=>{
    const R=50, {group}=buildArena(biome,R,low);
    const meshes=group.children.filter(m=>m.isMesh);
    const floor=meshes.find(m=>m.geometry.type==='PlaneGeometry');
    const pos=floor.geometry.attributes.position;
    const margin=Math.SQRT2*190/floor.geometry.parameters.widthSegments;
    let relief=false,triangles=0;
    for(let i=0;i<pos.count;i++){
      if(Math.hypot(pos.getX(i),pos.getZ(i))<=R+margin) assert.equal(pos.getY(i),0);
      else if(pos.getY(i)>2) relief=true;
    }
    assert.ok(relief);
    assert.equal(meshes.find(m=>m.userData.tufts).count,low?320:640);
    for(const m of meshes){
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      if(m.isInstancedMesh) assert.ok(m.instanceMatrix.array.every(Number.isFinite));
      triangles+=(m.geometry.index??m.geometry.attributes.position).count/3*(m.isInstancedMesh?m.count:1);
    }
    assert.ok(meshes.length<=batches);
    assert.ok(triangles<=(low?reduced:full)*1.06,triangles+' triangles');
    if(['forest','snow','cliff','swamp'].includes(biome)) {
      const grove=group.getObjectByName('grove-'+biome);
      assert.ok(grove.isInstancedMesh && grove.geometry.attributes.color);
    }
    let disposed=false;
    floor.material.map.addEventListener('dispose',()=>{disposed=true;});
    floor.material.dispose();
    assert.ok(disposed);
  });
}
