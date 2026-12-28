import * as T from 'three';
export const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
export function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
export function paint(parent,g,material,x=0,y=0,z=0){
 const m=new T.Mesh(g,material);parent.add(m);m.position.set(x,y,z);return m
}
export const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
export const lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const axis=V(),mat=new T.Matrix4(),p=V(),norm=V(),rot=new T.Quaternion(),tint=new T.Color(),scale=V();
const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,9),rod=new T.CylinderGeometry(1,1,1,8);
export class Batch{
 v=[];c=[];i=[];n=[];
 add(geo,col,pos,sz,angle){
  if(angle?.isQuaternion) rot.copy(angle);else rot.setFromEuler(new T.Euler(...(angle||[0,0,0])));
  mat.compose(p.fromArray(pos),rot,scale.fromArray(sz));tint.set(col);
  const base=this.v.length/3,{position,normal}=geo.attributes;
  for(let j=0;j<position.count;j++){
   p.fromBufferAttribute(position,j).applyMatrix4(mat);this.v.push(p.x,p.y,p.z);
   norm.fromBufferAttribute(normal,j).divide(scale).normalize().applyQuaternion(rot);this.n.push(norm.x,norm.y,norm.z);
   this.c.push(tint.r,tint.g,tint.b);
  }
  if(geo.index)for(const k of geo.index.array)this.i.push(base+k);
  else for(let k=0;k<position.count;k++)this.i.push(base+k)
 }
 box(c,x,y,z,w,h,d,r){this.add(box,c,[x,y,z],[w,h,d],r)}
 oval(c,x,y,z,w,h,d,r){this.add(ball,c,[x,y,z],[w,h,d],r)}
 tube(c,a,b,w,g=rod){
  axis.fromArray(b).sub(p.fromArray(a));const l=axis.length();
  this.add(g,c,a.map((n,j)=>(n+b[j])/2),[w,l,w],rot.setFromUnitVectors(up,axis.normalize()))
 }
 // Smooth elliptical cross-sections. y, width, depth, longitudinal offset, lateral offset.
 loft(c,rows,m=12){
  const geo=new T.BufferGeometry(),v=[],ind=[];
  rows.forEach(([y,w,d,z=0,x=0],i)=>{
   for(let j=0;j<m;j++){
    let a=j*2*Math.PI/m;v.push(x+w*Math.sin(a),y,z+d*Math.cos(a));
    const k=i*m+j,l=i*m+(j+1)%m;
    if(i)ind.push(k-m,l-m,k,k,l-m,l)
   }
  });
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ind);geo.computeVertexNormals();
  this.add(geo,c,[0,0,0],[1,1,1])
 }
 face(c,...pts){
  const k=this.v.length/3;tint.set(c);
  const n=V(...pts[1]).sub(V(...pts[0])).cross(V(...pts[2]).sub(V(...pts[0]))).normalize();
  for(const v of pts){this.v.push(...v);this.c.push(tint.r,tint.g,tint.b);this.n.push(n.x,n.y,n.z)}
  this.i.push(k,k+1,k+2);if(pts.length===4)this.i.push(k,k+2,k+3)
 }
 build(parent,m=lit){
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',this.v],['color',this.c],['normal',this.n]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(this.i);return paint(parent,g,m)
 }
}

// Each rigid piece follows one transform. Upload a matrix palette instead
// of sending a separate draw for every glove, boot and lock of hair.
export function batchRider(scene,root){
 const pieces=[];
 root.traverse(o=>{if(o.isMesh&&(o.material===lit||o.material===flat))pieces.push(o)});
 const skeleton=new T.Skeleton(pieces,pieces.map(()=>new T.Matrix4()));
 for(const material of [lit,flat]){
  const v=[],n=[],c=[],indices=[],bones=[],weights=[];
  pieces.forEach((o,id)=>{
   if(o.material!==material)return;
   const geo=o.geometry,offset=v.length/3;
   const {position,normal,color}=geo.attributes;
   v.push(...position.array);n.push(...normal.array);c.push(...color.array);
   for(const k of geo.index.array)indices.push(k+offset);
   for(let j=0;j<position.count;j++){bones.push(id,0,0,0);weights.push(1,0,0,0)}
   o.visible=false
  });
  const g=new T.BufferGeometry();
  for(const [key,x] of [['position',v],['color',c],['normal',n]])g.setAttribute(key,new T.Float32BufferAttribute(x,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setIndex(indices);
  const m=new T.SkinnedMesh(g,material);m.frustumCulled=false;
  m.bind(skeleton,new T.Matrix4());scene.add(m)
 }
}
