// Render-only, bind-measured primary palm. No bone, clip, body or gameplay edits.
import * as T from 'three';
const V=()=>new T.Vector3();
export const MONSTER_WEAPON_FIT=Object.freeze({
 boar:Object.freeze({length:.9975,tilt:0,azimuth:0,roll:0,direction:1}),
 frost:Object.freeze({length:.85,tilt:0,azimuth:0,roll:180,direction:1}),
 ember:Object.freeze({length:.8925,tilt:12.5,azimuth:195,roll:180,direction:1})
});
// Same measured basis as Warrok: knuckle line, actual finger world direction
// transformed back to hand space, and their palm normal. All from bind pose.
export function measureMonsterPalm(model){
 const bones={};model.traverse(o=>{if(o.isBone)bones[o.name]=o;});
 const hand=bones.mixamorigRightHand,kn=['Index1','Middle1','Ring1','Pinky1'].map(n=>bones['mixamorigRightHand'+n]).filter(Boolean);
 // Maw has Index/Middle/Ring (no Pinky); Mutant has Index/Pinky only.
 // Use actual outer knuckles and an actual available proximal finger segment.
 const finger1=bones.mixamorigRightHandMiddle1||bones.mixamorigRightHandIndex1,finger2=bones.mixamorigRightHandMiddle2||bones.mixamorigRightHandIndex2;
 if(!hand||kn.length<2||!finger1||!finger2)throw Error('Missing measured weapon palm');
 const palm=kn.reduce((a,b)=>a.add(b.position),V()).multiplyScalar(.5/kn.length);
 const axis=kn[0].position.clone().sub(kn.at(-1).position).normalize();
 const finger=finger2.getWorldPosition(V()).sub(finger1.getWorldPosition(V())).normalize().applyQuaternion(hand.getWorldQuaternion(new T.Quaternion()).invert());
 const normal=axis.clone().cross(finger).normalize(),x=axis.clone().cross(normal).normalize();
 const scale=1/hand.getWorldScale(V()).x;
 return {bones,hand,palm,axis,normal,x,scale};
}
export function weaponSocketQuaternion(measure,fit){
 const rad=Math.PI/180,t=fit.tilt*rad,a=fit.azimuth*rad;
 const y=measure.axis.clone().multiplyScalar(Math.cos(t)).addScaledVector(measure.x,Math.sin(t)*Math.cos(a)).addScaledVector(measure.normal,Math.sin(t)*Math.sin(a)).multiplyScalar(fit.direction);
 const z=measure.normal.clone().addScaledVector(y,-measure.normal.dot(y)).normalize();
 const x=y.clone().cross(z).normalize();
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),fit.roll*rad));
}
// Pure pose-only R21b contract, with fixed-size head TRANSLATION instead of
// blade scaling. Reconstruct full head every call; never accumulate a fraction.
// If the palm/axis makes retraction infeasible, expose the residual, not a lift.
export function groundHeadRetraction(lowest,axisY,travel,floor=.02){
 return lowest<floor&&axisY< -1e-9 ? Math.min(travel,(floor-lowest)/-axisY) : 0;
}
export function attachMonsterWeapon(model,id,height,root){
 if(!MONSTER_WEAPON_FIT[id])return null;
 const measure=measureMonsterPalm(model),fit=MONSTER_WEAPON_FIT[id];
 const socket=new T.Group();socket.name='monster-right-palm';socket.position.copy(measure.palm);socket.scale.setScalar(measure.scale);socket.quaternion.copy(weaponSocketQuaternion(measure,fit));measure.hand.add(socket);
 const group=new T.Group();group.name='monster-heavy-'+id;socket.add(group);
 // Look only (2026-12-13): same outline/hull as the fitted head so torso
 // clearance can only improve. Blades get a chamfered edge that thins to the
 // original outline, with a bright honed rim over a darker face; the hammer is
 // an octagonal mallet inside the old box. Haft gets wood, wraps, collar, pommel.
 const look={boar:{face:0x5d544d,rim:0xe4ddd2,rough:.42,metal:.55},frost:{face:0x6fb6d8,rim:0xeefaff,rough:.18,metal:.1,emissive:0x2a7fb4,glow:.38},ember:{face:0x3b302b,rim:0x6a5a50,rough:.5,metal:.6}}[id];
 const wood=new T.MeshStandardMaterial({color:0x5a3d27,roughness:.88}),leather=new T.MeshStandardMaterial({color:0x271a13,roughness:.95}),iron=new T.MeshStandardMaterial({color:0x4b4540,roughness:.45,metalness:.6});
 const metal=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:look.rough,metalness:look.metal,emissive:look.emissive||0,emissiveIntensity:look.glow||0,flatShading:true});
 const points=id==='frost'?[[0,-.13],[.11,-.15],[.2,-.2],[.25,-.13],[.3,-.08],[.27,0],[.3,.13],[.22,.15],[.14,.22],[.08,.15],[0,.12]]:[[-.07,-.18],[.1,-.18],[.125,-.05],[.15,.08],[.08,.23],[-.06,.2],[-.045,.01]];
 // Builds the head (or, after an arm break, its jagged lower stub and the
 // falling upper piece). part: 'whole' | 'stub' | 'piece'.
 const build=(part='whole')=>{
  let g;
  if(id==='ember'){const len=part==='whole'?.25:.125;g=new T.CylinderGeometry(height*.065,height*.065,height*len,8);g.rotateZ(Math.PI/2);if(part!=='whole')g.translate(height*(part==='stub'?-.0625:.0625),0,0);}
  else{
   let poly=points;
   if(part!=='whole'){const ys=points.map(q=>q[1]),cut=Math.min(...ys)+(Math.max(...ys)-Math.min(...ys))*.45;poly=jaggedClip(points,cut,part==='stub',.035);}
   const shape=new T.Shape();shape.moveTo(poly[0][0]*height,poly[0][1]*height);for(const [x,y]of poly.slice(1))shape.lineTo(x*height,y*height);shape.closePath();
   const bevel=height*.0215,core=height*.012;g=new T.ExtrudeGeometry(shape,{depth:core,bevelEnabled:true,bevelThickness:bevel,bevelSize:height*.022,bevelOffset:-height*.022,bevelSegments:1});g.translate(0,0,-core/2);
  }
  const pos=g.attributes.position,c=new T.Color(),face=new T.Color(look.face),rim=new T.Color(look.rim),cols=new Float32Array(pos.count*3),hx=height*.125,hz=height*.0275;
  for(let i=0;i<pos.count;i++){const k=id==='ember'?Math.min(1,Math.abs(pos.getX(i))/hx):1-Math.min(1,Math.abs(pos.getZ(i))/hz);c.copy(face).lerp(rim,k*k);c.toArray(cols,i*3);}
  g.setAttribute('color',new T.BufferAttribute(cols,3));g.computeBoundingBox();return g;
 };
 const geometry=build();
 const head=new T.Mesh(geometry,metal);head.name='monster-weapon-head';head.frustumCulled=false;head.castShadow=true;group.add(head);
 const pommelY=-height*.18,headY=height*fit.length+pommelY-geometry.boundingBox.max.y;
 const shaftTop=headY,shaftLength=shaftTop-pommelY;
 const shaft=new T.Mesh(new T.CylinderGeometry(height*.022,height*.022,shaftLength,8),wood);shaft.position.y=(shaftTop+pommelY)/2;shaft.name='monster-weapon-haft';shaft.frustumCulled=false;shaft.castShadow=true;group.add(shaft);
 const trim=(geo,mat,parent,y,name)=>{const m=new T.Mesh(geo,mat);m.position.y=y;m.name=name;m.frustumCulled=false;m.castShadow=true;parent.add(m);return m;};
 // Grip wraps around the palm, a pommel cap, and a collar where head meets haft.
 const wrapGeo=new T.CylinderGeometry(height*.0255,height*.0255,height*.022,8,1,true);
 for(const y of[-.13,-.085,-.04,.005,.05])trim(wrapGeo,leather,group,height*y,'monster-weapon-wrap');
 trim(new T.CylinderGeometry(height*.025,height*.027,height*.04,6),iron,group,pommelY+height*.021,'monster-weapon-pommel');
 if(id==='ember'){
  const band=new T.CylinderGeometry(height*.0685,height*.0685,height*.026,8,1,true);band.rotateZ(Math.PI/2);
  const glow=new T.MeshStandardMaterial({color:0xff6a1a,emissive:0xff4a0c,emissiveIntensity:1.25,roughness:.6});
  for(const x of[-.085,.085])trim(band,glow,head,0,'monster-weapon-band').position.x=height*x;
  trim(new T.CylinderGeometry(height*.03,height*.03,height*.05,8),iron,head,geometry.boundingBox.min.y-height*.02,'monster-weapon-collar');
 }else trim(new T.CylinderGeometry(height*.03,height*.034,height*.05,8),iron,head,geometry.boundingBox.min.y-height*.022,'monster-weapon-collar');
 const fullTip=new T.Object3D();fullTip.name='monster-weapon-full-tip';fullTip.position.y=pommelY+height*fit.length;group.add(fullTip);
 const pommel=new T.Object3D();pommel.position.y=pommelY;group.add(pommel);
 // Left palm is information only. Mutant has no left fingers: explicitly null,
 // not a mirrored or guessed palm. Never constrain either limb.
 const leftHand=measure.bones.mixamorigLeftHand,leftKn=['Index1','Middle1','Ring1','Pinky1'].map(n=>measure.bones['mixamorigLeftHand'+n]).filter(Boolean);let left=null;
 if(leftHand&&leftKn.length>=2){left=new T.Object3D();left.position.copy(leftKn.reduce((a,b)=>a.add(b.position),V()).multiplyScalar(.5/leftKn.length));leftHand.add(left);}
 const p=V(),q=V(),axis=V(),worldScale=V();
 const weapon={group,socket,right:socket,left,shaft,head,fullTip,pommel,measure,fit,height,headY,shaftLength,totalLength:height*fit.length,retraction:0,unclampedMinY:Infinity,minY:Infinity,gripError:0};
 weapon.sync=()=>{
  head.position.set(0,headY,0);root.updateMatrixWorld(true);
  let lowest=Infinity;const pos=head.geometry.attributes.position;for(let i=0;i<pos.count;i++)lowest=Math.min(lowest,p.fromBufferAttribute(pos,i).applyMatrix4(head.matrixWorld).y);
  group.getWorldScale(worldScale);axis.set(0,1,0).transformDirection(group.matrixWorld);
  const travel=Math.max(0,headY)*worldScale.y;
  weapon.unclampedMinY=lowest;weapon.retraction=groundHeadRetraction(lowest,axis.y,travel);head.position.y=headY-weapon.retraction/worldScale.y;
  head.updateMatrixWorld(true);weapon.minY=Infinity;for(const mesh of [shaft,head]){const a=mesh.geometry.attributes.position;for(let i=0;i<a.count;i++)weapon.minY=Math.min(weapon.minY,p.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld).y);}
  weapon.gripError=socket.getWorldPosition(p).distanceTo(measure.hand.localToWorld(q.copy(measure.palm)));
 };
 // Arm break: the head snaps. The hand keeps a jagged stub; the upper piece
 // (with the hammer's far band) is handed back in world space to fall.
 weapon.broken=false;
 weapon.shatter=()=>{
  if(weapon.broken)return null;weapon.broken=true;root.updateMatrixWorld(true);
  const piece=new T.Mesh(build('piece'),metal);piece.name='monster-weapon-debris';piece.castShadow=true;head.matrixWorld.decompose(piece.position,piece.quaternion,piece.scale);
  const local=head.scale.clone().setScalar(1);for(const child of[...head.children])if(child.name==='monster-weapon-band'&&child.position.x>0){child.scale.copy(local);piece.add(child);}
  const old=head.geometry;head.geometry=build('stub');old.dispose();return piece;
 };
 return weapon;
}
// Clip a closed outline to one side of y=cut, replacing the straight cut with
// a zigzag so the break reads as snapped metal. Both halves share the teeth.
export function jaggedClip(points,cut,below,tooth){
 const inside=q=>below?q[1]<=cut:q[1]>=cut,out=[];
 for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if(inside(a))out.push(a);if(inside(a)!==inside(b)){const t=(cut-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*t,cut,true]);}}
 const result=[];for(let i=0;i<out.length;i++){const a=out[i],b=out[(i+1)%out.length];result.push([a[0],a[1]]);
  if(a[2]&&b[2]){const n=4;for(let k=1;k<n;k++){result.push([a[0]+(b[0]-a[0])*k/n,cut+(k%2?.5:-.5)*tooth]);}}}
 return result;
}
