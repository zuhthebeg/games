import test from 'node:test';import assert from 'node:assert/strict';
import {T,buildMonsterActor,ACTORS,pose} from './monster-weapon-fixture.mjs';
const {jaggedClip}=await import('../js/monster-weapon.js');const {GSTrail,trailStage}=await import('../js/gs-trail.js');
// Head break snaps the horns (stubs stay, upper segments fall); arm break snaps
// the weapon head (jagged stub stays in hand, upper piece falls). View only.
test('Mixamo monsters carry breakable horns and weapons that visibly snap once',async()=>{
 for(const[id,height]of ACTORS){const a=buildMonsterActor(id,height);await a.ready;assert.equal(a.status,'ready',a.error);const {crest,weapon}=a.motion;
  if(id==='boar'){assert.equal(crest.horns.length,0,'Maw wears no horns');const shards=crest.snap();assert.equal(shards.length,6);for(const s of shards)assert.ok(s.position.toArray().every(Number.isFinite)&&s.position.y>height*.4);assert.deepEqual(crest.snap(),[]);}
  else{assert.equal(crest.horns.length,2);for(const h of crest.horns)assert.equal(h.segs.length,3);
  const box=new T.Box3().setFromObject(crest.group);assert.ok(box.max.y<height*1.5&&box.max.y>height*.8,id+' horns sit on the head');
  const pieces=crest.snap();assert.equal(pieces.length,4);for(const h of crest.horns){assert.equal(h.segs[0].visible,true);assert.ok(h.segs[0].material.emissiveIntensity>0);assert.equal(h.segs[1].visible,false);assert.equal(h.segs[2].visible,false);}
  for(const piece of pieces)assert.ok(piece.matrix.elements.every(Number.isFinite)&&piece.position.y>height*.5);
  assert.deepEqual(crest.snap(),[]);}
  const span=g=>{g.computeBoundingBox();const z=g.boundingBox.getSize(new T.Vector3());return z.x+z.y;},whole=span(weapon.head.geometry),piece=weapon.shatter();assert.ok(piece?.isMesh);assert.ok(span(weapon.head.geometry)<whole*.8,id+' stub is shorter than the whole head');assert.equal(weapon.shatter(),null);
  for(const action of Object.values(a.motion.actions)){pose(a,action,40);assert.ok(Number.isFinite(weapon.minY));assert.ok(weapon.gripError<=.02);}
  a.dispose();}
});
test('practice dummy has no crest',async()=>{const a=buildMonsterActor('practice',3.7);await a.ready;assert.equal(a.motion.crest,null);a.dispose();});
test('jagged clip keeps one side of the cut with a zigzag edge',()=>{const sq=[[0,0],[1,0],[1,1],[0,1]];const below=jaggedClip(sq,.5,true,.1),above=jaggedClip(sq,.5,false,.1);
 assert.ok(below.every(([,y])=>y<=.55+1e-9));assert.ok(above.every(([,y])=>y>=.45-1e-9));assert.ok(below.length>4&&above.length>4);});
test('greatsword slash trail shows during the active window, fades after, tints by stage',()=>{
 const scene=new T.Scene(),trail=new GSTrail(scene),blade=new T.Mesh(new T.BoxGeometry(.2,.1,2));scene.add(blade);
 for(let i=0;i<6;i++){blade.rotation.y=i*.2;trail.update(1/60,blade,true,0);}assert.equal(trail.mesh.visible,true);assert.ok(trail.mesh.geometry.attributes.position.array.every(Number.isFinite));
 for(let i=0;i<30;i++)trail.update(1/60,blade,false,0);assert.equal(trail.mesh.visible,false);
 assert.equal(trailStage({combo:0,cur:{sw:'v'}}),0);assert.equal(trailStage({combo:4,cur:{sw:'spin'}}),4);assert.equal(trailStage({combo:-1,clv:2.4,cur:{charge:1}}),4);
});
