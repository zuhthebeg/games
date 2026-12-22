// White fox: rigid coloured shells follow the sampled hunter joints, not the sim.
// One vertex-colour draw per moving pivot; no texture, renderer or animation clock.
import * as T from 'three';
import {dyeById,NO_SCARF} from './dye.js?v=20261222bh217';
import {attachTrophy} from './trophy.js?v=20261222bh217';

function bake(root) {
 const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.58,metalness:.12,side:T.DoubleSide});
 const pivots=[];
 root.traverse(g=>{if(g.isGroup)pivots.push(g)});
 for(const g of pivots){
  const indices=[],positions=[],colors=[];
  for(const part of [...g.children]){
   if(!part.isMesh)continue;
   part.updateMatrix();
   const geo=part.geometry, p=geo.attributes.position, base=positions.length/3;
   p.applyMatrix4(part.matrix);
   for(let i=0;i<p.count;i++){
    positions.push(p.getX(i),p.getY(i),p.getZ(i));
    part.material.color.toArray(colors,colors.length);
   }
   if(geo.index)for(const i of geo.index.array)indices.push(base+i);
   else for(let i=0;i<p.count;i++)indices.push(base+i);
   g.remove(part);geo.dispose();
  }
  if(!positions.length)continue;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const m=new T.Mesh(geo,mat);m.castShadow=true;g.add(m);
 }
}

export function fitFox(H,tier,dye,trophy,armorColor){

 const V=(...x)=>new T.Vector3(...x),up=V(0,1,0),b=H.db.bones;
 const root=new T.Group();root.name='white-fox';H.root.add(root);
 H.db.model.traverse(o=>{if(o.isMesh){let k=o;while(k&&k!==H.db.blades.Right)k=k.parent;if(!k)o.visible=false}});
 const gold=0xf9b651,ink=0x111228, blue=0x25345e, wave=0x43668b, cloth=0x182042, red=0xe93232, darkred=0x9a162e, white=0xffefd5, hair=0xdddde8,shadow=0x8494b9,mint=0x77fffb;
 const scarf=dyeById(dye),scarfColor=!scarf||dye==='crimson'?red:scarf.col;
 const lacquer=tier<=1||tier===8?wave:armorColor;
 const materials=new Map();
 function mesh(g,geo,col,x=0,y=0,z=0){
  if(!materials.has(col))materials.set(col,new T.MeshStandardMaterial({color:col,flatShading:true,metalness:col===gold ? .34:.08,roughness:.63,side:T.DoubleSide}));
  const m=new T.Mesh(geo,materials.get(col));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;
 }
 function group(parent=root,x=0,y=0,z=0){const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
 function oval(g,c,x,y,z,w,h,d,n=12){const m=mesh(g,new T.SphereGeometry(1,n,8),c,x,y,z);m.scale.set(w,h,d);return m}
 function link(g,c,a,b,r,t,n=9){const A=V(...a),B=V(...b),dir=B.clone().sub(A);const m=mesh(g,new T.CylinderGeometry(t,r,dir.length(),n),c);m.position.lerpVectors(A,B,.5);m.quaternion.setFromUnitVectors(up,dir.normalize());return m}
 function rings(g,c,rows,n=12,pleat=0){
  const p=[],ix=[];for(const [y,w,d,x=0,z=0] of rows)for(let j=0;j<n;j++){const a=j*Math.PI*2/n,r=1-(j%2)*pleat;p.push(x+w*Math.sin(a)*r,y,z+d*Math.cos(a)*r)}
  for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
  for(let j=1;j<n-1;j++){let a=p.length/3-n;ix.push(0,j+1,j,a,a+j,a+j+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();return mesh(g,geo,c)
 }
 const chest=group(),waist=group(),head=group(),pony=group(head,0,.16,-.104);
 rings(chest,ink,[[-.28,.123,.11],[-.03,.193,.125],[.073,.19,.099],[.15,.068,.066]]);
 for(let i=0;i<4;i++){
  const y=-.22+i*.062,w=.158+i*.012;
  rings(chest,i===3?blue:cloth,[[y,w,.135],[y+.071,w-.017,.132]]);
  rings(chest,i===3?gold:wave,[[y,w+.002,.137],[y+.009,w+.001,.137]]);
 }
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)oval(chest,gold,s*(.104+i*.009),-.183+i*.062,.104,.009,.009,.01,6);
  link(chest,red,[s*.168,.074,.052],[s*.089,-.045,.122],.021,.015);
  link(chest,gold,[s*.147,.075,-.071],[s*.035,-.071,-.138],.015,.01);
 }
 for(const z of [.146,-.146]){
  const badge=mesh(chest,new T.TorusGeometry(.052,.011,6,16,Math.PI*1.59),gold,0,-.04,z);badge.rotation.z=-.68;
  mesh(chest,new T.OctahedronGeometry(.024),mint,0,-.04,z).scale.y=1.5;
 }
 rings(waist,cloth,[[-.15,.24,.196],[.035,.164,.119],[.12,.14,.11]],24,.06);
 for(let i=0;i<3;i++)rings(waist,i===1?darkred:red,[[.008+i*.032,.183,.153],[.045+i*.032,.18,.15]]);
 mesh(waist,new T.BoxGeometry(.087,.066,.029),gold,0,.053,.153).rotation.z=.24;
 mesh(waist,new T.OctahedronGeometry(.027),ink,0,.052,.177);
 const sheath=group(waist,.205,.05,.135);
 sheath.rotation.set(-.19,-.26,0);
 for(let i=0;i<9;i++){
  const a=i/9,d=(i+1)/9;
  link(sheath,i===0||i===8?gold:ink,[0,-.13*a*a,-1.23*a],[0,-.13*d*d,-1.23*d],.048-.017*a,.048-.017*d);
 }
 for(const z of [-.2,-.25,-.99])link(sheath,red,[0,-.088*z*z,z],[0,-.088*z*z,z-.022],.047,.047);
 oval(head,ink,0,.06,0,.137,.159,.144);
 oval(head,hair,0,.106,-.047,.159,.167,.161);
 for(let i=-3;i<=3;i++)link(head,i%2?hair:shadow,[i*.035,.145,-.11],[i*.05,-.06+Math.abs(i)*.016,-.163+Math.abs(i)*.02],.057,.003,5);
 rings(pony,darkred,[[0,.069,.062],[.11,.052,.052]]);
 rings(pony,gold,[[.057,.065,.065],[.078,.065,.065]]);
 for(let i=-2;i<=2;i++){
   const x=i*.033;
   link(pony,hair,[0,.08,0],[x,.156,-.115],.045,.057,6);
   link(pony,i%2?hair:shadow,[x,.158,-.11],[x*1.4,.015,-.225],.056,.035,6);
   link(pony,hair,[x*1.4,.02,-.219],[x*1.9,-.225+Math.abs(x),-.24],.041,.002,5);
 }
 // Mask: cheek ridges sweep inward from the temples; cinnabar eye stripes.
 rings(head,white,[[-.069,.036,.041,0,.108],[-.014,.094,.067,0,.101],[.054,.136,.074,0,.085],[.14,.135,.071,0,.064],[.208,.081,.049,0,.045]],16);
 for(const s of [-1,1]){
  rings(head,white,[[.118,.074,.061,s*.094,.053],[.191,.061,.04,s*.111,.038],[.319,.005,.006,s*.157,.01]],6);
  rings(head,darkred,[[.165,.041,.017,s*.107,.092],[.259,.003,.005,s*.145,.049]],5);
  const eye=group(head,s*.064,.064,.151);eye.rotation.y=s*.39;
  oval(eye,ink,0,0,0,.049,.013,.009).rotation.z=s*.43;
  oval(eye,red,0,.026,-.005,.051,.009,.009).rotation.z=s*.49;
  oval(eye,gold,0,0,.008,.01,.007,.004,8);
  for(let i=0;i<2;i++)oval(eye,red,s*.015,-.029-i*.016,.001,.029-i*.005,.006,.007).rotation.z=s*.36;
  link(head,gold,[s*.135,.058,.051],[s*.156,-.02,.063],.009,.007);
  link(head,red,[s*.156,-.02,.063],[s*.159,-.1,.069],.01,.017);
 }
 mesh(head,new T.OctahedronGeometry(.02),red,0,.126,.144).scale.set(.8,1.9,.42);
 oval(head,white,0,.009,.146,.049,.044,.048);
 oval(head,ink,0,.014,.19,.019,.012,.009,7);
 const stream=[];
 if(dye!==NO_SCARF){
 oval(chest,scarfColor,0,.137,0,.195,.075,.169);
 oval(chest,scarfColor,0,.173,0,.195,.06,.16).rotation.z=.09;
 for(let s=0;s<2;s++){
  let g=group(chest,.064,.167,-.1);
  for(let i=0;i<6-s;i++){
   const t=group(g,0,0,i?-.14:0);stream.push({s,i,t});
   mesh(t,new T.BoxGeometry(.123-i*.009,.016,.15),i===4-s?gold:scarfColor,0,0,-.07);g=t;
  }
 }
 }
 const limbs=[];
 for(const [key,s] of [['Left',1],['Right',-1]]){
  const arm=group(),wrist=group(),thigh=group(),shin=group(),boot=group(),hand=group(),pauldron=group();
  limbs.push({key,s,arm,wrist,thigh,shin,boot,hand,pauldron});
  rings(arm,blue,[[0,.077,.073],[.36,.102,.097],[1.09,.093,.091]],16,.08);
  rings(wrist,ink,[[-.14,.074,.069],[.3,.085,.078],[1.08,.051,.055]]);
  for(let i=0;i<3;i++)rings(wrist,i===0?gold:wave,[[i*.29,.087-.011*i,.083-.009*i],[i*.29+.07,.086-.011*i,.083-.009*i]]);
  oval(hand,ink,0,0,0,.067,.075,.06);
  for(let i=0;i<(s===1?3:2);i++){
   const y=-.061*i;
   rings(pauldron,i===0?lacquer:blue,[[y-.028,.131,.13],[y+.059,.08,.096]]);
   rings(pauldron,i===0?gold:ink,[[y-.031,.133,.131],[y-.015,.13,.129]]);
  }
  rings(thigh,cloth,[[-.16,.114,.136],[.35,.154,.157],[.98,.169,.166],[1.19,.125,.129]],24,.13);
  rings(thigh,blue,[[.9,.172,.17],[1,.17,.17]],24,.13);
  rings(thigh,gold,[[.984,.171,.169],[1.005,.171,.168]],24,.13);
  rings(shin,ink,[[0,.083,.085],[.43,.092,.095],[1.09,.053,.064]]);
  for(let i=0;i<4;i++)rings(shin,i===0?gold:wave,[[.38+i*.14,.095-i*.008,.097-i*.008],[.42+i*.14,.093-i*.008,.096-i*.008]]);
  oval(boot,ink,0,-.071,.049,.078,.067,.142);
  oval(boot,red,0,-.103,.05,.08,.024,.143);
  link(boot,gold,[-.065,-.08,.062],[.055,-.068,.116],.011,.009);
 }
 const flask=group();
 rings(flask,0x42dfb0,[[-.075,.05,.05],[-.008,.063,.063],[.04,.031,.031],[.08,.027,.027]]);
 rings(flask,gold,[[.061,.033,.033],[.089,.033,.033]]);
 bake(root);
 materials.forEach(m=>m.dispose());
 const crest=attachTrophy(H.db.model,'arissa',trophy);
 if(crest){
  head.add(crest);crest.quaternion.identity();crest.position.set(0,.024,0);crest.scale.set(1.69,1.3,1.48);
 }
 const inverse=new T.Matrix4(), basis=new T.Matrix4(), temp=V();
 const local={};
 function pos(k){return (local[k]??=V()).setFromMatrixPosition(b[k].matrixWorld).applyMatrix4(inverse)}
 function set(g,a,d){
  g.position.copy(a);temp.subVectors(d,a);g.scale.y=temp.length();
  g.quaternion.setFromUnitVectors(up,temp.normalize());
 }
 const x=V(),y=V(),z=V(),identity=new T.Quaternion();
 function frame(g,a,r,l,top,base){
  x.subVectors(l,r).normalize();y.subVectors(top,base).normalize();
  z.crossVectors(x,y).normalize();y.crossVectors(z,x).normalize();
  g.position.copy(a);g.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z));
 }
 return (p,t)=>{
  H.root.updateMatrixWorld(true);inverse.copy(H.root.matrixWorld).invert();
  // During the somersault the toes point skyward. Ground on the lowest
  // protected joint, not just the feet. Keep the blade sockets on that rig.
  const prone=['roll','dead','down'].includes(p.state);
  if(prone){
   let floor=Infinity;
   for(const [joint,radius] of [['Hips',.18],['Spine2',.18],['Head',.21],['RightFoot',.125],['LeftFoot',.125],['RightArm',.115],['LeftArm',.115],['RightLeg',.12],['LeftLeg',.12]]){
    floor=Math.min(floor,pos(joint).y-radius);
   }
   H.db.model.position.y-=floor;
   H.db.model.updateMatrixWorld(true);
  }
  const l=pos('LeftArm'),r=pos('RightArm'),hip=pos('Hips'),neck=pos('Neck');
  const tumble=prone,run=p.moving||0;
  frame(chest,pos('Spine2'),r,l,neck,pos('Spine'));
  frame(waist,hip,pos('RightUpLeg'),pos('LeftUpLeg'),pos('Spine1'),hip);
  head.position.copy(pos('Head'));head.quaternion.copy(chest.quaternion);
  if(!tumble)head.quaternion.slerp(identity,.56);
  flask.visible=p.state==='drink' && p.t>.13 && p.t<1.1;
  if(flask.visible){
   flask.position.copy(pos('LeftHand')).lerp(pos('LeftHandMiddle1'),.65);
   flask.quaternion.setFromUnitVectors(up,temp.subVectors(head.position,flask.position).normalize());
  }
  pony.rotation.x=.22*Math.sin(t*5)+run*.39;pony.rotation.y=.23*Math.cos(t*4);
  sheath.scale.z=tumble ? .38:1;
  for(const {i,s,t:g} of stream){
   g.rotation.set((i?-.12:-.24)+.14*Math.sin(t*5-i*.81+s)+run*.088,i ? .06*Math.cos(t*4-i):s ? .44:-.46,i ? .09:.4);
   if(!i)g.scale.z=tumble ? .48:1;
  }
  for(const {key,s,arm,wrist,thigh,shin,boot,hand,pauldron} of limbs){
   const a=pos(key+'Arm'),e=pos(key+'ForeArm'),h=pos(key+'Hand'),u=pos(key+'UpLeg'),k=pos(key+'Leg'),f=pos(key+'Foot'),toe=pos(key+'ToeBase');
   set(arm,a,e);set(wrist,e,h);set(thigh,u,k);set(shin,k,f);
   hand.position.copy(h);boot.position.copy(f);
   boot.position.y=Math.max(.124,f.y-.012);
   boot.rotation.set(0,Math.atan2(toe.x-f.x,toe.z-f.z),0);
   if(tumble)boot.quaternion.copy(waist.quaternion);
   pauldron.position.lerpVectors(a,e,.24);pauldron.quaternion.copy(chest.quaternion);pauldron.rotateZ(s*.32);
  }
 };
}
