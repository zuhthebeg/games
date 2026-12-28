import * as T from 'three'
export const PI=Math.PI,TAU=PI*2,V=T.Vector3
export const rgb=c=>[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]
export function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
const library=new Map()
function primitive(name,build){
 if(!library.has(name))library.set(name,build())
 return library.get(name)
}
const mat=new T.Matrix4(),normal=new T.Matrix3(),vec=new V(),q=new T.Quaternion(),angles=new T.Euler(),Y=new V(0,1,0)
export function transform(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
 return mat.makeRotationFromEuler(angles.set(rx,ry,rz,'YXZ')).scale(vec.set(sx,sy,sz)).setPosition(x,y,z)
}
// Each model or rigid limb is one indexed vertex-coloured mesh. The fourth
// attribute channel stores emissive strength, or negative specular strength.
export class Forge{
 constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 add(g,m,c,f){
  const base=this.p.length/3,cl=rgb(c),attr=g.attributes
  normal.getNormalMatrix(m)
  for(let i=0;i<attr.position.count;i++){
   vec.fromBufferAttribute(attr.position,i).applyMatrix4(m)
   this.p.push(vec.x,vec.y,vec.z)
   vec.fromBufferAttribute(attr.normal,i).applyMatrix3(normal).normalize()
   this.n.push(vec.x,vec.y,vec.z)
   this.c.push(...cl,f||0)
  }
  if(g.index)for(const i of g.index.array)this.i.push(i+base)
  else for(let i=0;i<attr.position.count;i++)this.i.push(base+i)
 }
 box(c,x,y,z,w,h,d,f=0,rx=0,ry=0,rz=0){
  this.add(primitive('cube',()=>new T.BoxGeometry()),transform(x,y,z,rx,ry,rz,w,h,d),c,f)
 }
 ball(c,x,y,z,w,h=w,d=w,f=0,n=10,rx=0,ry=0,rz=0){
  this.add(primitive('s'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.63))),transform(x,y,z,rx,ry,rz,w,h,d),c,f)
 }
 cyl(c,x,y,z,r,h,b=r,f=0,n=16,rx=0,ry=0,rz=0){
  this.add(primitive('c'+n+'_'+r/b,()=>new T.CylinderGeometry(r/b,1,1,n)),transform(x,y,z,rx,ry,rz,b,h,b),c,f)
 }
 rod(c,a,b,r,end=r,f=0,n=8){
  const v=vec.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=v.length()
  if(!len)return
  q.setFromUnitVectors(Y,v.normalize())
  mat.makeRotationFromQuaternion(q).scale(vec.set(r,len,r)).setPosition((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
  this.add(primitive('c'+n+'_'+end/r,()=>new T.CylinderGeometry(end/r,1,1,n)),mat,c,f)
 }
 hoop(c,x,y,z,r,t,f=0,rx=PI/2,ry=0,n=32){
  this.add(primitive('t'+n+'_'+t/r,()=>new T.TorusGeometry(1,t/r,6,n)),transform(x,y,z,rx,ry,0,r),c,f)
 }
 tube(c,pts,r,f=0,n=18){
  const path=new T.CatmullRomCurve3(pts.map(a=>new V(...a)))
  const g=new T.TubeGeometry(path,n,r,6,false)
  this.add(g,mat.identity(),c,f);g.dispose()
 }
 finish(){
  const g=new T.BufferGeometry()
  for(const [k,a,size] of [['position',this.p,3],['normal',this.n,3],['paint',this.c,4]])
   g.setAttribute(k,new T.Float32BufferAttribute(a,size))
  g.setIndex(this.i)
  return g
 }
}
export const air=`
 uniform float clock,flash,on;
 uniform vec3 lamp,beam;
 varying vec3 wp;
 float sat(float v){return clamp(v,0.,1.);}
 float cone(vec3 pos){
  vec3 v=pos-lamp;float l=length(v);
  return pow(abs(dot(v/max(.01,l),beam)),85.)*sat(1.-l*.014);
 }
 vec3 fog(vec3 c){
  float d=distance(cameraPosition,wp);
  vec3 mist=mix(vec3(.026,.12,.175),vec3(.12,.39,.43),sat(.55-wp.y*.06));
  mist+=flash*vec3(.32,.43,.52);
  float v=1.-exp(-max(d-18.,0.)*(.012+sat(-wp.y*.31)*.017));
  return mix(c,mist,v)+cone(wp)*vec3(.58,.31,.09)*on;
 }
`
const vertexShader=`
 attribute vec4 paint;
 varying vec4 albedo;
 varying vec3 wp,N;
 void main(){
  mat4 world=modelMatrix;
  #ifdef USE_INSTANCING
   world=world*instanceMatrix;
  #endif
  wp=(world*vec4(position,1.)).xyz;
  N=mat3(world)*normal;
  albedo=paint;
  #ifdef SHADE
   wp.xz+=vec2(.48,.21)*wp.y;
   wp.y=.018;
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`
const fragmentShader=air+`
 varying vec3 N;
 varying vec4 albedo;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-wp);
  vec3 key=normalize(vec3(-.48,.92,-.21)),fill=normalize(vec3(.36,.54,.68));
  vec3 l=lamp-wp;
  float amber=(.12+on*.7)*pow(sat(1.-length(l)*.053),1.5);
  float shine=max(0.,-albedo.a);
  float rim=pow(1.-abs(dot(v,n)),3.);
  float high=sat(n.y+.15);
  vec3 light=vec3(.22,.29,.39)+vec3(.46,.72,.84)*max(0.,dot(n,key))
    +vec3(.71,.5,.31)*max(0.,dot(n,fill))+vec3(1.,.59,.21)*amber*max(0.,dot(normalize(l),n));
  light+=high*(flash*.86+.07);
  vec3 c=albedo.rgb*light;
  c+=vec3(.24,.72,.92)*rim*(.35+.39*high);
  c+=vec3(.56,.87,1.)*(.23+shine*.93)*pow(sat(dot(n,normalize(key+v))),28.);
  c+=vec3(1.,.76,.46)*(.1+shine*.72)*pow(sat(dot(n,normalize(fill+v))),50.);
  c+=vec3(.08,.32,.4)*shine*pow(high,5.);
  c=mix(c,albedo.rgb*(1.05+.12*sin(clock*5.+wp.y*3.)),sat(albedo.a));
  gl_FragColor=vec4(fog(c),1.);
 }`
export function factory(scene,uniforms){
 const steel=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader})
 const shade=new T.ShaderMaterial({defines:{SHADE:1},vertexShader,
  fragmentShader:'varying vec3 wp; void main(){if(length(wp.xz)>17.)discard;gl_FragColor=vec4(.018,.045,.06,.53);}',
  transparent:true,depthWrite:true,depthFunc:T.LessDepth,side:T.DoubleSide,forceSinglePass:true})
 function build(fn){const b=new Forge();fn(b);return b.finish()}
 function fixed(fn){
  const m=new T.Mesh(build(fn),steel)
  scene.add(m);return m
 }
 const sets=[]
 function part(fn,capacity=64,shadow=true){
  const g=build(fn),mesh=new T.InstancedMesh(g,steel,capacity)
  mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh)
  let cast
  if(shadow){
   cast=new T.InstancedMesh(g,shade,capacity)
   cast.frustumCulled=false;cast.count=0;cast.instanceMatrix=mesh.instanceMatrix;cast.renderOrder=-3
   scene.add(cast)
  }
  sets.push([mesh,cast])
  const local=new T.Matrix4()
  return (parent,...args)=>{
   if(mesh.count>=capacity)return
   local.copy(parent)
   if(args.length)local.multiply(transform(...args))
   mesh.setMatrixAt(mesh.count++,local)
   return local
  }
 }
 return {fixed,part,reset(){for(const [m] of sets)m.count=0},flush(shadows){
  for(const [m,c] of sets){m.visible=m.count>0
   if(c){c.visible=shadows&&m.visible;c.count=m.count}
   if(m.visible)m.instanceMatrix.needsUpdate=true
  }
 }}
}
