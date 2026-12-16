import assert from 'node:assert/strict';
import test from 'node:test';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {clearEase,settleHunter} from '../js/hunter-ease.js';
const {buildArena}=await import('../js/models.js');
const {ElemFx}=await import('../js/elem-fx.js');
for(const [id,h,n] of [['stag',4.25,[18,6,5]],['gale',5.13,[5,10,5]],['lantern',5.08,[27,8,7]]]){
  test(id+' loads its mantle and each named break detaches once',async()=>{
    const actor=buildMonsterActor(id,h);
    await actor.ready;
    assert.equal(actor.status,'ready', actor.error);
    const w=actor.motion;
    assert.ok(w.model.getObjectByName('Mantle_Head'));
    const box=new T.Box3().setFromObject(actor.root,true);
    assert.ok(Math.abs(box.max.y-box.min.y-h)<.1);
    ['head','arms','tail'].forEach((part,i)=>{
      assert.equal(w.breaks.snap(part).length,n[i],part);
      assert.equal(w.breaks.snap(part).length,0);
    });
    actor.dispose();
  });
}
for(const biome of ['forest','cliff','abyss']){
  test(biome+' single rim mesh stays outside hunt and has a reduced budget',()=>{
    const check=(low)=>{
      const arena=buildArena(biome,42,low);
      arena.update(.01,1);
      const rim=arena.group.getObjectByName('habitat-'+biome);
      const pos=rim.geometry.attributes.position;
      assert.equal(rim.children.length,0);
      for(let i=0;i<pos.count;i++) assert.ok(Math.hypot(pos.getX(i),pos.getZ(i))>42);
      return rim.geometry.index.count/3;
    };
    const full=check(false);assert.ok(check(true)<full && full<6000);
  });
}
test('turn via the short arc; upper body settles and restores before IK, never on attack, reduced or resync',()=>{
  const bone=new T.Bone(),H={gs:{bones:{Spine:bone}},root:new T.Group()};
  const p={x:0,z:0,yaw:3.04,state:'idle',moving:1};
  settleHunter(H,p,1/60,1,false);
  p.yaw=-3.04;p.moving=0;bone.rotation.x=1;
  settleHunter(H,p,1/60,1,false);
  assert.ok(Math.abs(Math.sin(H.root.rotation.y-p.yaw))<.1 && bone.rotation.x<.2);
  clearEase(H); assert.ok(Math.abs(bone.rotation.x-1)<.001);
  p.yaw=0;settleHunter(H,p,1/60,1,false);assert.ok(Math.abs(H.root.rotation.y)>1.5);
  clearEase(H);p.state='atk';H.root.rotation.y=.55;settleHunter(H,p,1/60,1,false);
  assert.equal(H.root.rotation.y,.55);
  p.state='idle';p.yaw=-1;settleHunter(H,p,1/60,2,false);assert.equal(H.root.rotation.y,-1);
  settleHunter(H,p,1/60,2,true);assert.equal(H.ease,null);
});
test('element geometry reuses one mesh per effect, fades out and skips reduced motion',()=>{
  const h={m:{x:0,z:0,yaw:0},gsImpacts:{low:true},burst(){}};
  const scene=new T.Scene(),fx=new ElemFx(scene,h);
  for(const name of ['fire','thunder','crystal','ice','poison']){
    fx.bloom(name,fx.body());fx.updateBlooms(.1);
    const o=scene.getObjectByName('bloom-'+name);
    assert.ok(o.visible&&o.material.opacity>0&&o.geometry.index.count>0);
    fx.bloom(name,fx.body());assert.equal(fx.blooms.get(name).mesh,o);
    fx.updateBlooms(1.1);assert.equal(o.visible,false);
    h.reducedMotion=true;fx.bloom(name,fx.body());assert.equal(o.visible,false);h.reducedMotion=false;
  }
});
